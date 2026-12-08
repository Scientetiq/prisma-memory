// Intake of connections from the edge: bridge back channel events → memory_control functions (schema files 09 and 10).
// Runs in memory-intake next to the log intake (intake.ts), in its own loop:
//   POST /v1/backchannel/pull {max: 500} → events in seq order → handled one by one → POST /v1/backchannel/ack.
// Event kinds and what is done with them:
//   - connection_created → edge_accept_connection (program kind and label from anchors by client_id, issuer: the sign-in
//     address of the anchors whose resources include the event resource):
//       accepted       — log external {op: connection_accepted}, banner and mail connection_new (program,
//                        time, network /24) in the same transaction as the intake;
//       already        — a repeated event: nothing;
//       rejected       — no connection grant inside (a forgery in the edge database): revoke on the edge
//                        POST /v1/revoke {type: connection} and alarm connection_without_grant (high);
//       grant_revoked  — grant revoked earlier (the person disconnected all, turned access off): revoke and alarm
//                        connection_after_revoke (medium);
//   - connection_revoked → edge_revoke_connection(id, reason); reason refresh_reuse and the connection was live: banner
//     connection_revoked_reuse;
//   - connection_used → edge_connection_used (last_used_at only forward, not after intake, not before creation);
//   - refresh_reuse: revoked — as connection_revoked{refresh_reuse}; rejected — banner and mail refresh_reuse_rejected
//     (a mail per connection and moment). The edge (edge-auth) writes the refresh_reuse alarm itself; not repeated here;
//   - person_revoke_all → edge_revoke_person(person, 'account_page'); over 5 an hour: alarm person_revoke_all_burst
//     (medium, at most once an hour).
// The edge is untrusted: an event body is checked by the closed schema of its kind (as bridge-api.yaml); a bad event is
// not handled but acknowledged and dropped (backchannel_event_dropped), else it would stay forever. The edge can only narrow:
// it cannot accept a connection without a grant inside (edge_accept_connection checks the grant), revokes and usage
// marks only narrow. Only what was handled is acknowledged, in order: a database failure on an event leaves it
// and the next ones on the edge (the edge resends them in 60 s). A data failure (SQLSTATE class 22, 23) on an event: it
// is dropped; such an unaccepted connection is revoked on the edge (better reconnect than live with no record inside).
// Alarms that a captured edge itself could raise are thinned: at most 10 audit log rows per minute per code
// (the revoke is always done), how many were skipped: the number suppressed in the service log line.
// The channel is polled whenever the bridge address is set (edge_backchannel_wanted), whatever sign-in from outside and
// live connections are: else a connection made or forged in the edge database as sign-in went off would miss the receiver
// and would not be revoked. The bridge holds the dark start: without role edge_backchannel it answers 503 login_lane_off,
// the receiver writes a log line once (no repeat every 2 s) and stays silent. Logs hold codes and ids, no mail,
// full names or texts.
import { commitOrThrow } from "@memory/shared/db-pool";   // a COMMIT answered with ROLLBACK is an error
import { createHash } from "node:crypto";
import type pg from "pg";
import { noticeTime, queueExternalNotice, type NoticeKind, type NoticeVars } from "@memory/shared/external-notices";
import type { AnchorsClient, AnchorsHost, RevokeItem } from "@memory/wire/common";
import { BridgeError, type Bridge } from "../lib/bridge-client.ts";
import { errorCode, type Log } from "../lib/log.ts";
import { runLoop } from "../lib/loop.ts";
import type { InnerSettings } from "../lib/settings.ts";

/** Events per poll (bridge-api.yaml BackchannelPull.max ≤ 500). */
export const BACKCHANNEL_MAX = 500;
/** Pause between polls: a forged connection is revoked within a few seconds (acceptance: ≤ 5 s). */
export const BACKCHANNEL_INTERVAL_MS = 2_000;
/** "Disconnect all" more than this many times an hour: alarm. */
export const REVOKE_ALL_BURST = 5;
/** At most this many audit log rows per alarm code per minute. */
export const ALERTS_PER_MIN = 10;

// ---------------------------------------------------------------- events and checks (bridge-api.yaml BackchannelEvent)

export interface ConnectionCreated {
  seq: number; at: string; kind: "connection_created"; connection_id: string; grant_id: string; person_id: string; client_id: string;
  resource: string; challenge_hash: string; mfa_level: string; consent_version: number; created_at: string; expires_at: string;
  ip_prefix: string | null;
}
export interface ConnectionRevoked { seq: number; at: string; kind: "connection_revoked"; connection_id: string; reason: string }
export interface ConnectionUsed { seq: number; at: string; kind: "connection_used"; items: { connection_id: string; at: string }[] }
export interface RefreshReuse { seq: number; at: string; kind: "refresh_reuse"; connection_id: string; action: "revoked" | "rejected" }
export interface PersonRevokeAll { seq: number; at: string; kind: "person_revoke_all"; person_id: string }
export type EdgeConnEvent = ConnectionCreated | ConnectionRevoked | ConnectionUsed | RefreshReuse | PersonRevokeAll;

// uuid and time as the edge accepts them (edge_backchannel_body_problem): any letter case, second fractions ≤ 9 digits;
// further the events go in lower case and ISO time with milliseconds (the functions inside check only that form)
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_TIME = /^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(\.\d{1,9})?([Zz]|[+-]\d{2}:\d{2})$/;
const GRANT = /^[A-Za-z0-9_-]{22}$/;
const CLIENT_ID = /^[a-z0-9][a-z0-9-]{1,63}$/;
const CHALLENGE = /^[A-Za-z0-9_-]{43}$/;
// as the edge (edge_backchannel_body_problem): only the https:// prefix, length ≤ 2048. No stricter than the edge, else
// a connection the edge accepted would not parse at the receiver and would stay live on the edge without a record inside.
const RESOURCE = /^https:\/\//;
/** Sign-in network in the banner: only the address prefix, nothing a mail program turns into a link. */
const IP_PREFIX = /^(?:\d{1,3}(?:\.\d{1,3}){3}|[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){2,7})\/\d{1,3}$/;
const MFA = new Set(["none", "totp", "recovery", "radius_otp", "push", "passkey"]);
const REVOKE_REASONS = new Set(["oauth_revoke", "account_page", "refresh_reuse", "code_reuse", "evicted", "expired_idle"]);

const FIELDS: Readonly<Record<EdgeConnEvent["kind"], readonly string[]>> = {
  connection_created: ["connection_id", "grant_id", "person_id", "client_id", "resource", "challenge_hash", "mfa_level", "consent_version",
                       "created_at", "expires_at", "ip_prefix"],
  connection_revoked: ["connection_id", "reason"],
  connection_used: ["items"],
  refresh_reuse: ["connection_id", "action"],
  person_revoke_all: ["person_id"],
};

const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
const timeMs = (v: string): number => Date.parse(v.toUpperCase().replace(/(\.\d{3})\d+/, "$1"));
const isTime = (v: unknown): v is string => typeof v === "string" && DATE_TIME.test(v) && Number.isFinite(timeMs(v));
const isStr = (re: RegExp) => (v: unknown): v is string => typeof v === "string" && re.test(v);
const iso = (v: string): string => new Date(timeMs(v)).toISOString();
const UUID_FIELDS = ["connection_id", "person_id"] as const;
const TIME_FIELDS = ["at", "created_at", "expires_at"] as const;

/** A valid event in one form: uuid in lower case, time ISO UTC with milliseconds. */
function normalized<T extends EdgeConnEvent>(e: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...e };
  for (const f of UUID_FIELDS) if (typeof out[f] === "string") out[f] = (out[f] as string).toLowerCase();
  for (const f of TIME_FIELDS) if (typeof out[f] === "string") out[f] = iso(out[f] as string);
  if (Array.isArray(out.items))
    out.items = (out.items as { connection_id: string; at: string }[]).map((it) => ({ connection_id: it.connection_id.toLowerCase(), at: iso(it.at) }));
  return out as T;
}

/** An event by the closed schema of its kind, or null (extra field, missing field, wrong format). */
export function parseEvent(v: unknown): EdgeConnEvent | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const e = v as Record<string, unknown>;
  const kind = e.kind as EdgeConnEvent["kind"];
  const fields = typeof kind === "string" ? FIELDS[kind] : undefined;
  if (!fields || !Number.isSafeInteger(e.seq) || (e.seq as number) < 1 || !isTime(e.at)) return null;
  const allowed = new Set(["seq", "at", "kind", ...fields]);
  if (Object.keys(e).some((k) => !allowed.has(k)) || fields.some((k) => !Object.hasOwn(e, k))) return null;
  switch (kind) {
    case "connection_created": {
      const ok = isUuid(e.connection_id) && isStr(GRANT)(e.grant_id) && isUuid(e.person_id) && isStr(CLIENT_ID)(e.client_id)
        && typeof e.resource === "string" && e.resource.length <= 2048 && RESOURCE.test(e.resource) && isStr(CHALLENGE)(e.challenge_hash)
        && typeof e.mfa_level === "string" && MFA.has(e.mfa_level) && Number.isSafeInteger(e.consent_version)
        && (e.consent_version as number) >= 1 && (e.consent_version as number) <= 32767 && isTime(e.created_at) && isTime(e.expires_at)
        && (e.ip_prefix === null || (typeof e.ip_prefix === "string" && e.ip_prefix.length <= 64));
      return ok ? normalized<ConnectionCreated>(e) : null;
    }
    case "connection_revoked":
      return isUuid(e.connection_id) && typeof e.reason === "string" && REVOKE_REASONS.has(e.reason) ? normalized<ConnectionRevoked>(e) : null;
    case "connection_used": {
      const items = e.items;
      const ok = Array.isArray(items) && items.length >= 1 && items.length <= 500 && items.every((it) => it && typeof it === "object"
        && !Array.isArray(it) && Object.keys(it).length === 2 && isUuid((it as Record<string, unknown>).connection_id) && isTime((it as Record<string, unknown>).at));
      return ok ? normalized<ConnectionUsed>(e) : null;
    }
    case "refresh_reuse":
      return isUuid(e.connection_id) && (e.action === "revoked" || e.action === "rejected") ? normalized<RefreshReuse>(e) : null;
    case "person_revoke_all":
      return isUuid(e.person_id) ? normalized<PersonRevokeAll>(e) : null;
  }
  return null;
}

// ---------------------------------------------------------------- anchors: program kind, label, issuer

/** issuer of the sign-in address: from the anchors or https://<host> (as in edge-auth and authcheck). */
const issuerOf = (h: AnchorsHost): string => h.issuer ?? `https://${h.host}`;

/** issuer that grants access to this resource: the sign-in address (role auth) whose resources include resource. */
export function issuerFor(hosts: readonly AnchorsHost[], resource: string): string | null {
  for (const h of hosts) {
    if (!h.roles.includes("auth")) continue;
    const iss = issuerOf(h);
    if (hosts.some((x) => x.roles.includes("mcp") && x.resource === resource && (x.issuer === undefined || x.issuer === iss))) return iss;
  }
  return null;
}

/** Program from the anchors: kind (default local_other) and label for the banner (default client_id). */
export function clientOf(clients: readonly AnchorsClient[], clientId: string): { kind: string; title: string } | null {
  const c = clients.find((x) => x.client_id === clientId);
  return c ? { kind: c.kind ?? "local_other", title: (c.title ?? c.client_id).slice(0, 200) } : null;
}

// ---------------------------------------------------------------- store

export type AcceptResult = "accepted" | "already" | "rejected" | "grant_revoked" | "consent_mismatch";
export interface NoticeReq { person: string; kind: NoticeKind; vars: NoticeVars; mail?: boolean; dedupeKey?: string }
export type AuditType = "external" | "edge_alert";

export interface EdgeConnStore {
  /** whether to poll the channel (edge_backchannel_wanted) */
  wanted(): Promise<boolean>;
  /** edge_accept_connection; accepted: banner and mail in one transaction (text failure keeps the intake: noticeFailed) */
  accept(p: Record<string, unknown>, notice: () => NoticeReq | null): Promise<{ result: AcceptResult; noticeFailed: boolean }>;
  revokeConnection(id: string, reason: string): Promise<boolean>;
  revokePerson(id: string, reason: string): Promise<number>;
  used(items: { connection_id: string; at: string }[]): Promise<number>;
  owner(id: string): Promise<{ person_id: string; client_id: string; revoked: boolean } | null>;
  notice(n: NoticeReq): Promise<void>;
  audit(type: AuditType, instanceId: string, details: Record<string, string | number | boolean | null>): Promise<void>;
}

const DATA_ERROR = /^(22|23)/;
const pgCode = (e: unknown): string => String((e as { code?: unknown } | null)?.code ?? "");

export class PgEdgeConnStore implements EdgeConnStore {
  constructor(private readonly control: pg.Pool, private readonly auditDb: pg.Pool) {}

  async wanted(): Promise<boolean> {
    const { rows } = await this.control.query<{ w: boolean }>("SELECT edge_backchannel_wanted() AS w");
    return rows[0]?.w === true;
  }

  async accept(p: Record<string, unknown>, notice: () => NoticeReq | null): Promise<{ result: AcceptResult; noticeFailed: boolean }> {
    const c = await this.control.connect();
    let noticeFailed = false;
    try {
      await c.query("BEGIN");
      const { rows } = await c.query<{ r: AcceptResult }>("SELECT edge_accept_connection($1::jsonb) AS r", [JSON.stringify(p)]);
      const result = rows[0]?.r ?? "rejected";
      const n = result === "accepted" ? notice() : null;
      if (n) {
        await c.query("SAVEPOINT notice");
        try {
          await queueExternalNotice(c, n.person, n.kind, n.vars, { mail: n.mail, dedupeKey: n.dedupeKey });
          await c.query("RELEASE SAVEPOINT notice");
        } catch {
          await c.query("ROLLBACK TO SAVEPOINT notice");
          noticeFailed = true;
        }
      }
      await commitOrThrow(c);
      return { result, noticeFailed };
    } catch (e) {
      await c.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      c.release();
    }
  }

  async revokeConnection(id: string, reason: string): Promise<boolean> {
    const { rows } = await this.control.query<{ r: boolean }>("SELECT edge_revoke_connection($1::uuid, $2) AS r", [id, reason]);
    return rows[0]?.r === true;
  }

  async revokePerson(id: string, reason: string): Promise<number> {
    const { rows } = await this.control.query<{ n: number }>("SELECT edge_revoke_person($1::uuid, $2) AS n", [id, reason]);
    return Number(rows[0]?.n ?? 0);
  }

  async used(items: { connection_id: string; at: string }[]): Promise<number> {
    const { rows } = await this.control.query<{ n: number }>("SELECT edge_connection_used($1::jsonb) AS n", [JSON.stringify(items)]);
    return Number(rows[0]?.n ?? 0);
  }

  async owner(id: string): Promise<{ person_id: string; client_id: string; revoked: boolean } | null> {
    const { rows } = await this.control.query<{ person_id: string; client_id: string; revoked: boolean }>(
      "SELECT person_id::text AS person_id, client_id, revoked FROM edge_connection_owner($1::uuid)", [id]);
    return rows[0] ?? null;
  }

  async notice(n: NoticeReq): Promise<void> {
    await queueExternalNotice(this.control, n.person, n.kind, n.vars, { mail: n.mail, dedupeKey: n.dedupeKey });
  }

  async audit(type: AuditType, instanceId: string, details: Record<string, string | number | boolean | null>): Promise<void> {
    await this.auditDb.query("INSERT INTO audit_events (instance_id, event_type, principal_type, details) VALUES ($1, $2, 'system', $3::jsonb)",
      [instanceId, type, JSON.stringify(details)]);
  }
}

// ---------------------------------------------------------------- receiver

export interface EdgeConnDeps {
  store: EdgeConnStore;
  bridge: (url: string) => Bridge;
  settings: () => Promise<InnerSettings>;
  anchors: { hosts: readonly AnchorsHost[]; clients: readonly AnchorsClient[] };
  log: Log;
  now?: () => number;
}

/** Event key for the memory "handled, not acknowledged": seq and content (after an edge reset seq may repeat). */
const eventKey = (e: unknown): string => createHash("sha256").update(JSON.stringify(e)).digest("hex");

export class EdgeConnections {
  private bridgeUrl = "";
  private bridgeInst: Bridge | null = null;
  /** handled, ack not passed yet: a repeated issue by the edge does not double the banners */
  private done = new Set<string>();
  /** "connection:day" → when the key reuse banner was sent: the banner external_notices is not deduplicated in the DB (mail
   *  is, by dedupe_key), so a captured edge would otherwise flood the person with banners. */
  private reuseNotified = new Map<string, number>();
  private laneOff = false;
  private revokeAll: number[] = [];
  private burstAt = -Infinity;
  private alerts = new Map<string, { start: number; n: number; suppressed: number }>();

  constructor(private readonly d: EdgeConnDeps) {}

  private now(): number {
    return (this.d.now ?? Date.now)();
  }

  private bridge(url: string): Bridge {
    if (!this.bridgeInst || url !== this.bridgeUrl) {
      this.bridgeInst?.close();
      this.bridgeInst = this.d.bridge(url);
      this.bridgeUrl = url;
    }
    return this.bridgeInst;
  }

  /** Alarm to the audit log (edge_alert) thinned: at most ALERTS_PER_MIN rows per minute per code. */
  private async alert(instanceId: string, code: string, level: "high" | "medium", details: Record<string, string | number | null>): Promise<void> {
    const t = this.now();
    let w = this.alerts.get(code);
    if (!w || t - w.start >= 60_000) {
      w = { start: t, n: 0, suppressed: w?.suppressed ?? 0 };
      this.alerts.set(code, w);
    }
    if (w.n >= ALERTS_PER_MIN) {
      w.suppressed++;
      return;
    }
    w.n++;
    const suppressed = w.suppressed;
    w.suppressed = 0;
    this.d.log(level === "high" ? "error" : "warn", code, { ...details, alert_level: level, ...(suppressed ? { suppressed } : {}) });
    await this.d.store.audit("edge_alert", instanceId, { code, level, ...details });
  }

  private async revokeOnEdge(b: Bridge, connectionId: string, reason: string): Promise<void> {
    const item: RevokeItem = { type: "connection", id: connectionId, reason };
    await b.revoke([item]);
  }

  /** One event. A database or bridge failure: an exception (the event and the following ones stay on the edge). */
  private async handle(e: EdgeConnEvent, b: Bridge, inst: string): Promise<void> {
    switch (e.kind) {
      case "connection_created": {
        const client = clientOf(this.d.anchors.clients, e.client_id);
        const issuer = issuerFor(this.d.anchors.hosts, e.resource);
        const p = { ...e, client_kind: client?.kind ?? null, issuer };
        const network = e.ip_prefix && IP_PREFIX.test(e.ip_prefix.toLowerCase()) ? e.ip_prefix.toLowerCase() : undefined;
        let r: { result: AcceptResult; noticeFailed: boolean };
        try {
          r = await this.d.store.accept(p, () => ({ person: e.person_id, kind: "connection_new",
            vars: { program: client?.title ?? e.client_id, time: noticeTime(new Date(e.created_at)), network } }));
        } catch (err) {
          // a connection that cannot be recorded inside does not live on the edge (then the event is dropped: pullOnce)
          if (DATA_ERROR.test(pgCode(err))) await this.revokeOnEdge(b, e.connection_id, "intake_failed");
          throw err;
        }
        if (r.result === "accepted") {
          await this.d.store.audit("external", inst, { op: "connection_accepted", connection_id: e.connection_id, client_id: e.client_id, person_id: e.person_id });
          this.d.log("info", "connection_accepted", { connection_id: e.connection_id, client_id: e.client_id });
          if (r.noticeFailed) this.d.log("warn", "notice_failed", { kind: "connection_new", connection_id: e.connection_id });
        } else if (r.result === "rejected") {
          await this.revokeOnEdge(b, e.connection_id, "connection_without_grant");
          await this.alert(inst, "connection_without_grant", "high", { connection_id: e.connection_id, client_id: e.client_id });
        } else if (r.result === "grant_revoked") {
          await this.revokeOnEdge(b, e.connection_id, "connection_after_revoke");
          await this.alert(inst, "connection_after_revoke", "medium", { connection_id: e.connection_id });
        } else if (r.result === "consent_mismatch") {
          // the event names another consent version than the grant the sign-in check wrote (calls.md 12.3)
          await this.revokeOnEdge(b, e.connection_id, "consent_mismatch");
          await this.alert(inst, "edge_consent_mismatch", "high", { connection_id: e.connection_id, client_id: e.client_id });
        }
        return;
      }
      case "connection_revoked":
        await this.revoked(e.connection_id, e.reason, e.at);
        return;
      case "refresh_reuse":
        if (e.action === "revoked") await this.revoked(e.connection_id, "refresh_reuse", e.at);
        else await this.reuseRejected(e);
        return;
      case "connection_used":
        await this.d.store.used(e.items);
        return;
      case "person_revoke_all": {
        await this.d.store.revokePerson(e.person_id, "account_page");
        const t = this.now();
        this.revokeAll = [...this.revokeAll.filter((x) => t - x < 3_600_000), t];
        if (this.revokeAll.length > REVOKE_ALL_BURST && t - this.burstAt >= 3_600_000) {
          this.burstAt = t;
          await this.alert(inst, "person_revoke_all_burst", "medium", { count: this.revokeAll.length });
        }
        return;
      }
    }
  }

  /** Connection revoked on the edge: inside too; a refresh key reuse and a live connection: a banner to the owner. */
  private async revoked(id: string, reason: string, at: string): Promise<void> {
    const was = await this.d.store.revokeConnection(id, reason);
    if (!was || reason !== "refresh_reuse") return;
    const o = await this.d.store.owner(id);
    if (!o) return;
    await this.noticeSafe({ person: o.person_id, kind: "connection_revoked_reuse",
      vars: { program: clientOf(this.d.anchors.clients, o.client_id)?.title ?? o.client_id, time: noticeTime(new Date(at)) } });
  }

  /** Refresh key reuse rejected: banner and mail, one per connection a day by the receiver clock. The reuse
   *  key is by inside data (not by time from the edge): a captured edge cannot flood the person by changing at.
   *  No reuse mails to an already revoked connection. */
  private async reuseRejected(e: RefreshReuse): Promise<void> {
    const o = await this.d.store.owner(e.connection_id);
    if (!o) {
      this.d.log("warn", "backchannel_event_dropped", { count: 1, kind: e.kind, reason: "unknown_connection" });
      return;
    }
    if (o.revoked) return;
    const now = this.now();
    const day = new Date(now).toISOString().slice(0, 10);
    const key = `${e.connection_id}:${day}`;
    if (this.reuseNotified.has(key)) return;
    for (const [k, t] of this.reuseNotified) if (now - t > 2 * 86_400_000) this.reuseNotified.delete(k);
    this.reuseNotified.set(key, now);
    await this.noticeSafe({ person: o.person_id, kind: "refresh_reuse_rejected",
      vars: { program: clientOf(this.d.anchors.clients, o.client_id)?.title ?? o.client_id, time: noticeTime(new Date(e.at)), network: "unknown" },
      dedupeKey: `refresh_reuse_rejected:${e.connection_id}:${day}` });
  }

  /** Banner and mail: a text failure (a link in the program label, no person) does not stop the channel. */
  private async noticeSafe(n: NoticeReq): Promise<void> {
    try {
      await this.d.store.notice(n);
    } catch (err) {
      if (!DATA_ERROR.test(pgCode(err))) throw err;
      this.d.log("warn", "notice_failed", { kind: n.kind, error_code: errorCode(err) });
    }
  }

  /** One pass: fetch, handle in order, acknowledge the handled. The number acknowledged. */
  async pullOnce(): Promise<number> {
    const s = await this.d.settings();
    const url = s.str("edge.bridge_url");
    if (!url || !(await this.d.store.wanted())) return 0;
    const b = this.bridge(url);
    let reply: unknown;
    try {
      reply = await b.backchannelPull(BACKCHANNEL_MAX);
    } catch (err) {
      if (err instanceof BridgeError && (err.code === "login_lane_off" || err.code === "not_implemented")) {
        if (!this.laneOff) this.d.log("info", "backchannel_lane_off", { error_code: err.code });
        this.laneOff = true;
        return 0;
      }
      throw err;
    }
    this.laneOff = false;
    const items = (reply as { items?: unknown } | null)?.items;
    if (!Array.isArray(items)) throw new BridgeError("bridge_reply_invalid");
    if (!items.length) return 0;
    const inst = s.instanceId ?? "core";
    const acks: number[] = [];
    let dropped = 0;
    let failure: unknown = null;
    for (const raw of items) {
      const seq = (raw as { seq?: unknown } | null)?.seq;
      if (!Number.isSafeInteger(seq) || (seq as number) < 1) {
        dropped++;                                   // no number, no ack: the edge returns it, but it will not be handled
        continue;
      }
      const e = parseEvent(raw);
      if (!e) {
        // an unparsed connection_created with a fit connection id is still revoked on the edge: else the connection would
        // live there without a record inside: not seen in "My connections", not revocable, the person not warned.
        // Revoke failed: the event is not acknowledged, retried in the next pass.
        const r = raw as Record<string, unknown>;
        if (r.kind === "connection_created" && isUuid(r.connection_id)) {
          try {
            await this.revokeOnEdge(b, (r.connection_id as string).toLowerCase(), "intake_failed");
          } catch (err) {
            if (!DATA_ERROR.test(pgCode(err))) { failure = err; break; }
          }
        }
        dropped++;
        acks.push(seq as number);
        continue;
      }
      const key = eventKey(raw);
      if (!this.done.has(key)) {
        try {
          await this.handle(e, b, inst);
        } catch (err) {
          if (!DATA_ERROR.test(pgCode(err))) {
            failure = err;
            break;
          }
          // the database does not and will not accept the event data: a retry would stand in the channel forever
          this.d.log("warn", "backchannel_event_dropped", { count: 1, kind: e.kind, error_code: errorCode(err) });
        }
        this.done.add(key);
      }
      acks.push(e.seq);
    }
    if (dropped) this.d.log("warn", "backchannel_event_dropped", { count: dropped });
    if (acks.length) {
      await b.backchannelAck(acks);
      this.done.clear();
    }
    if (failure) throw failure;
    return acks.length;
  }

  async run(signal: AbortSignal): Promise<void> {
    await runLoop(() => this.pullOnce(), {
      intervalMs: BACKCHANNEL_INTERVAL_MS, signal, again: (n) => n === BACKCHANNEL_MAX,
      onError: (e) => this.d.log("warn", "backchannel_failed", { error_code: errorCode(e) }),
    });
    this.bridgeInst?.close();
  }
}
