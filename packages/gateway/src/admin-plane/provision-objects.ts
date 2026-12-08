// Provisioning beyond settings: the objects an unattended setup needs, declared in a provisioning file of the format
// prisma-provision/2 next to (or instead of) its settings:
//
//   {"format": "prisma-provision/2", "items": [ …settings… ], "objects": [
//     {"object": "people", "people": [{"login": "…", "display_name": "…", …}]},
//     {"object": "service", "name": "…", "kind": "…", "tier": "T0", …},
//     {"object": "service_key", "principal": "<service name>", "key_sha256": "…", "key_prefix": "mem_s_…", …},
//     {"object": "connector", "kind": "…", "name": "…", "scope": "instance", "config": {…}, "secrets": {"<name>": {"file": "connector-…"}}},
//     {"object": "space", "kind": "project", "name": "…", "slug": "…", "owner": "<login>", "members": [{"login": "…", "role": "…"}]},
//     {"object": "grant", "login": "…", "role_code": "…", "scope_kind": "…", "basis_source": "manual", "basis_ref": "…"}
//   ]}
//
// Rule of authority. Provisioning has no rights of its own here: every object is created by the SAME route of the admin
// API that the system key would call (the routes are run in this process, with their checks, side effects, log events
// and alerts), under an automation caller that no code treats better than the system key. So an object is accepted
// exactly when the system key would be accepted at that moment — the administrator roles, for one, only while setup
// mode is open.
//
// Create-only and idempotent. Each object has a natural key (people: login, employee ID or a linked account; service:
// name; service key: the key fingerprint; connector: kind and name; space: slug; grant: person, role and scope). An object
// that exists under its key is kept and reported, never modified; of a people list only the new people are sent, and an
// existing department is used as it is (createOnlyPeople in admin.ts: the same answer for the dry run and the apply).
//
// No secret in the file. A service key is registered by the fingerprint of a key made on the server with the key
// helper; a connector secret is the NAME of a file in the gateway's credentials directory, and only a file whose name
// starts with `connector-` is read. A secret written into the file is refused before anything is done.
//
// Where the system key is switched off for the admin API (admin.system_key_admin = false) or the security mode is
// advanced, no object is created. Besides the routes' own log events, one event `provision` (via cli) lists what a run
// created.
//
// Objects are applied in file order, after the settings of the same file; the first refusal stops the run (what was
// created before stays and is `kept` on the next run). A dry run checks the shape, the natural keys and what the rule of
// authority would answer now for the kinds that need a person; the routes' own checks run only at the real apply.
import { Hono } from "hono";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import { credentialsDir, effectiveMode, readCredentialText } from "@memory/shared";
import type { App, Caller } from "../context.ts";
import { adminRoutes, createOnlyPeople, type CreateOnlyPeople } from "../admin.ts";
import { scopeFor } from "../auth.ts";
import { errorResponse } from "../rest.ts";
import { approvalGate } from "./approvals.ts";
import { humanSessionsHere } from "./human-only.ts";
import { routeGate, type AdminEnv } from "./middleware.ts";
import { routeOf } from "./registry.ts";
import { setupModeUntil } from "./setup-mode.ts";

export const PROVISION_FORMAT_2 = "prisma-provision/2";
export const PROVISION_MAX_OBJECTS = 200;
export const PROVISION_MAX_PEOPLE = 5000;
/** A connector secret is read only from a credentials file of this name form. */
export const CONNECTOR_SECRET_FILE = /^connector-[a-z0-9][a-z0-9._-]{0,100}$/;

export const OBJECT_KINDS = ["people", "service", "service_key", "connector", "space", "grant"] as const;
export type ObjectKind = (typeof OBJECT_KINDS)[number];
export type ObjectResult = "created" | "kept" | "would_create" | "refused";
export interface ObjectReport {
  /** Position in `objects`, from 1. */
  n: number;
  object: ObjectKind;
  /** The natural key, never a secret. */
  key: string;
  result: ObjectResult;
  /** people: how many of the list were new and how many exist already. */
  created?: number;
  kept?: number;
  /** A refusal: the code and the text of the route (or of this module). */
  code?: string;
  message?: string;
  /** The object was accepted only because setup mode was open. */
  setup_mode?: boolean;
}
export interface ObjectSpec { n: number; object: ObjectKind; body: Record<string, unknown> }
export interface ObjectsRefusal { status: 400 | 403 | 404 | 409; code: string; message: string; details?: Record<string, unknown> }

const NIL = "00000000-0000-0000-0000-000000000000";
const ADMIN_ROLES = ["memory_admin", "security_auditor"];
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown): string => (typeof x === "string" ? x.trim() : "");

/** Parse `objects`: the list or a 400 refusal. Values are never echoed. */
export function parseObjects(raw: unknown): ObjectSpec[] | ObjectsRefusal {
  const bad = (message: string): ObjectsRefusal => ({ status: 400, code: "invalid_argument", message: `${message}: nothing was done` });
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > PROVISION_MAX_OBJECTS) return bad(`objects is a list of at most ${PROVISION_MAX_OBJECTS} objects {object, …}`);
  const out: ObjectSpec[] = [];
  const seen = new Set<string>();
  for (const [i, it] of raw.entries()) {
    const n = i + 1;
    if (!isObj(it) || typeof it.object !== "string" || !(OBJECT_KINDS as readonly string[]).includes(it.object))
      return bad(`Object ${n}: object is one of ${OBJECT_KINDS.join(", ")}`);
    const object = it.object as ObjectKind;
    const { object: _object, ...body } = it;
    if (object === "people") {
      if (!Array.isArray(body.people) || body.people.length < 1 || body.people.length > PROVISION_MAX_PEOPLE || !body.people.every((p) => isObj(p) && str(p.login) !== ""))
        return bad(`Object ${n} (people): people is a list of 1 to ${PROVISION_MAX_PEOPLE} rows {login, display_name, …}`);
      if (Object.keys(body).some((k) => k !== "people")) return bad(`Object ${n} (people): only the field people — a people list never deactivates or confirms anything here`);
    } else if (object === "service") {
      if (!str(body.name)) return bad(`Object ${n} (service): name is required`);
    } else if (object === "service_key") {
      if (!str(body.principal)) return bad(`Object ${n} (service_key): principal is the service name`);
      if (typeof body.key_sha256 !== "string" || !/^[0-9a-f]{64}$/i.test(body.key_sha256.trim()))
        return bad(`Object ${n} (service_key): key_sha256 is the fingerprint of a key made with the service key helper — the file never carries a key`);
      if (body.kind !== undefined && body.kind !== "service") return bad(`Object ${n} (service_key): only a service key is provisioned`);
    } else if (object === "connector") {
      if (!str(body.kind) || !str(body.name)) return bad(`Object ${n} (connector): kind and name are required`);
      if (body.secrets !== undefined) {
        if (!isObj(body.secrets)) return bad(`Object ${n} (connector): secrets maps a secret name to {"file": "connector-…"}`);
        for (const [name, v] of Object.entries(body.secrets)) {
          if (!isObj(v) || Object.keys(v).some((k) => k !== "file") || typeof v.file !== "string" || !CONNECTOR_SECRET_FILE.test(v.file))
            return bad(`Object ${n} (connector), secret ${name.slice(0, 60)}: {"file": "connector-…"} — the name of a file in the gateway's credentials directory; a secret is never written into the provisioning file`);
        }
      }
    } else if (object === "space") {
      if (!str(body.slug) || !/^[a-z0-9][a-z0-9-]{1,62}$/.test(str(body.slug))) return bad(`Object ${n} (space): slug is required (Latin letters, digits and hyphens): it is the key the space is found by`);
      if (body.members !== undefined && (!Array.isArray(body.members) || body.members.length > 500 || !body.members.every((m) => isObj(m) && str(m.login) !== "")))
        return bad(`Object ${n} (space): members is a list of at most 500 rows {login, role}`);
    } else if (object === "grant") {
      if (!str(body.login) || !str(body.role_code)) return bad(`Object ${n} (grant): login and role_code are required`);
    }
    const key = `${object}:${naturalKey({ n, object, body })}`;
    if (object !== "people" && seen.has(key)) return bad(`Object ${n}: ${key} is declared twice`);
    seen.add(key);
    out.push({ n, object, body });
  }
  return out;
}

/** The natural key of an object, as the report names it. */
export function naturalKey(o: ObjectSpec): string {
  const b = o.body;
  if (o.object === "people") return `${(b.people as unknown[]).length} rows`;
  if (o.object === "service") return str(b.name);
  if (o.object === "service_key") return `${str(b.principal)}/sha256:${str(b.key_sha256).toLowerCase().slice(0, 16)}`;
  if (o.object === "connector") return `${str(b.kind)}/${str(b.name)}`;
  if (o.object === "space") return str(b.slug);
  return `${str(b.login).toLowerCase()}/${str(b.role_code)}/${str(b.scope_kind) || "own"}${b.scope_ref ? `:${String(b.scope_ref)}` : ""}`;
}

/** The caller the routes see: the provisioning command of the server command line — treated as the system key, named as itself. */
export function provisionCaller(ssh: string | null): Caller {
  return { keyId: NIL, keyKind: "system", tier: "T0", principalType: "system", person: null, service: null, onBehalfOf: false,
           admin: { sessionId: null, personId: null, login: "provision", role: "memory_admin", authMethod: "provision", uvAt: null, breakglassWindowId: null },
           allowedOps: new Set(["admin"]), clientLabel: "cli-provision", clientKind: null, expiresAt: null, ip: ssh, netBound: false, preview: false,
           scope: scopeFor("system", "T0"), baseUrl: "" };
}

/** The admin API in this process, with the route gate and the approval gate of the admin listener, for one caller. */
function automationPlane(app: App, caller: Caller): Hono<AdminEnv> {
  const h = new Hono<AdminEnv>();
  h.onError((e, c) => errorResponse(c, e, app));
  h.use("*", async (c, next) => { c.set("adminRoute", routeOf(c.req.method, c.req.path)); c.set("caller", caller); await next(); });
  h.use("*", routeGate(app, () => h.routes));
  h.use("*", approvalGate(app));
  h.route("/api/v1/admin", adminRoutes(app) as unknown as Hono<AdminEnv>);
  return h;
}

interface Answer { status: number; body: Record<string, unknown> }
type Call = (method: "POST" | "PUT", path: string, body: unknown) => Promise<Answer>;

async function exists(app: App, o: ObjectSpec): Promise<boolean> {
  const q = app.db.control, b = o.body, inst = app.instanceId;
  const one = async (sql: string, args: unknown[]): Promise<boolean> => ((await q.query(sql, args)).rowCount ?? 0) > 0;
  if (o.object === "service") return one("SELECT 1 FROM services WHERE name = $1", [str(b.name)]);
  if (o.object === "service_key") return one("SELECT 1 FROM api_keys WHERE key_hash = $1", [Buffer.from(str(b.key_sha256).toLowerCase(), "hex")]);
  if (o.object === "connector") return one("SELECT 1 FROM connectors WHERE instance_id = $1 AND kind = $2 AND name = $3", [inst, str(b.kind), str(b.name)]);
  if (o.object === "space") return one("SELECT 1 FROM spaces WHERE instance_id = $1 AND slug = $2", [inst, str(b.slug)]);
  if (o.object === "grant")
    return one(
      `SELECT 1 FROM role_grants g JOIN people p ON p.id = g.person_id
        WHERE g.instance_id = $1 AND p.login = $2 AND g.role_code = $3 AND g.scope_kind = $4 AND g.scope_ref IS NOT DISTINCT FROM $5 AND g.revoked_at IS NULL`,
      [inst, str(b.login).toLowerCase(), str(b.role_code), str(b.scope_kind) || "own", b.scope_ref ? String(b.scope_ref) : null]);
  return false;
}

/**
 * A connector secret: the text of a plain file of the credentials directory whose name matched CONNECTOR_SECRET_FILE,
 * never a symbolic link (a link could point at any file the gateway can read). null — missing, empty, a link or not a file.
 */
function connectorSecret(file: string): string | null {
  const dir = credentialsDir();
  if (!dir || !CONNECTOR_SECRET_FILE.test(file)) return null;
  try { if (!lstatSync(join(dir, file)).isFile()) return null; } catch { return null; }
  try { return readCredentialText(file); } catch { return null; }
}

/** A people list sorted as the create-only import sorts it: new people, people kept (matched by login, employee ID or a linked account), refused rows. */
const peoplePlan = (app: App, rows: readonly unknown[]): Promise<CreateOnlyPeople> =>
  createOnlyPeople(app.db.control, app.instanceId, rows, { requireCode: app.settings.get<boolean>("access.require_department_code", true) !== false });

const peopleRefused = (base: { n: number; object: ObjectKind; key: string }, plan: CreateOnlyPeople): ObjectReport =>
  ({ ...base, result: "refused", code: "people_rows_refused", created: 0, kept: plan.kept.length,
     message: plan.refused.slice(0, 5).map((e) => `${e.login || `row ${e.row}`}: ${e.message}`).join("; ").slice(0, 400) });

const refusedOf = (o: ObjectSpec, a: Answer): ObjectReport =>
  ({ n: o.n, object: o.object, key: naturalKey(o), result: "refused", code: String(a.body.code ?? `http_${a.status}`), message: String(a.body.message ?? "").slice(0, 400) });

async function createOne(app: App, call: Call, caller: Caller, o: ObjectSpec): Promise<ObjectReport> {
  const base = { n: o.n, object: o.object, key: naturalKey(o) };
  const b = o.body;
  const done = (extra: Partial<ObjectReport> = {}): ObjectReport => ({ ...base, result: "created", ...extra, ...(caller.admin?.setupMode ? { setup_mode: true } : {}) });
  if (o.object === "people") {
    const plan = await peoplePlan(app, b.people as unknown[]);
    if (plan.refused.length) return peopleRefused(base, plan);
    if (!plan.fresh.length) return { ...base, result: "kept", created: 0, kept: plan.kept.length };
    // the route imports create-only for this caller as well: a row that came to match someone meanwhile is kept there
    const a = await call("PUT", "/people", { people: plan.fresh });
    if (a.status < 200 || a.status >= 300) return refusedOf(o, a);
    const created = Number(a.body.created ?? 0), kept = plan.kept.length + Number(a.body.kept ?? 0);
    // the people route answers 200 with the refused rows inside: a refused row is a refusal of the object
    const errors = Array.isArray(a.body.errors) ? a.body.errors as Array<{ row?: number; login?: string; message?: string }> : [];
    if (errors.length)
      return { ...base, result: "refused", code: "people_rows_refused", created, kept,
               message: errors.slice(0, 5).map((e) => `${e.login ?? `row ${e.row ?? "?"}`}: ${e.message ?? "refused"}`).join("; ").slice(0, 400) };
    return done({ created, kept });
  }
  if (await exists(app, o)) return { ...base, result: "kept" };
  if (o.object === "service") { const a = await call("POST", "/services", b); return a.status === 201 || a.status === 200 ? done() : refusedOf(o, a); }
  if (o.object === "service_key") { const a = await call("POST", "/keys", { ...b, kind: "service" }); return a.status === 201 || a.status === 200 ? done() : refusedOf(o, a); }
  if (o.object === "grant") { const a = await call("POST", "/grants", b); return a.status === 201 ? done() : refusedOf(o, a); }
  if (o.object === "space") {
    const { members, ...space } = b;
    const a = await call("POST", "/spaces", space);
    if (a.status !== 201 && a.status !== 200) return refusedOf(o, a);
    const add = Array.isArray(members) ? members : [];
    if (add.length) {
      const m = await call("PUT", `/spaces/${encodeURIComponent(str(b.slug))}/members`, { add });
      if (m.status < 200 || m.status >= 300) return { ...refusedOf(o, m), message: `the space was created, its members were not added: ${String(m.body.message ?? "").slice(0, 300)}` };
    }
    return done();
  }
  // connector: the secrets are read first, so a missing file refuses before anything is created
  const { secrets, ...connector } = b;
  const values = new Map<string, string>();
  for (const [name, v] of Object.entries((secrets ?? {}) as Record<string, { file: string }>)) {
    const value = connectorSecret(v.file);
    if (value === null) return { ...base, result: "refused", code: "connector_secret_file", message: `secret ${name}: the file ${v.file} is not a plain file of the gateway's credentials directory, or is empty` };
    values.set(name, value);
  }
  const a = await call("POST", "/connectors", connector);
  if (a.status !== 201 && a.status !== 200) return refusedOf(o, a);
  const id = String((a.body.id ?? (a.body.connector as { id?: unknown } | undefined)?.id) ?? "");
  for (const [name, value] of values) {
    const s = await call("PUT", `/connectors/${encodeURIComponent(id)}/secrets/${encodeURIComponent(name)}`, { value });
    if (s.status < 200 || s.status >= 300) return { ...refusedOf(o, s), message: `the connector was created, its secret ${name} was not stored: ${String(s.body.message ?? "").slice(0, 300)}` };
  }
  return done();
}

/** What a dry run answers for one object: kept, or would be created, or refused by the rule of authority as it stands now. */
async function previewOne(app: App, o: ObjectSpec, setupOpen: boolean): Promise<ObjectReport> {
  const base = { n: o.n, object: o.object, key: naturalKey(o) };
  if (o.object === "people") {
    const plan = await peoplePlan(app, o.body.people as unknown[]);
    if (plan.refused.length) return peopleRefused(base, plan);
    return { ...base, result: plan.fresh.length ? "would_create" : "kept", created: plan.fresh.length, kept: plan.kept.length };
  }
  if (await exists(app, o)) return { ...base, result: "kept" };
  if (o.object === "connector") {
    for (const [name, v] of Object.entries((o.body.secrets ?? {}) as Record<string, { file: string }>)) {
      if (connectorSecret(v.file) === null) return { ...base, result: "refused", code: "connector_secret_file", message: `secret ${name}: the file ${v.file} is not a plain file of the gateway's credentials directory, or is empty` };
    }
  }
  if (o.object === "grant" && ADMIN_ROLES.includes(str(o.body.role_code)) && humanSessionsHere()) {
    if (!setupOpen) return { ...base, result: "refused", code: "human_session_required", message: "This role is granted only by an administrator in a personal session, or while setup mode is open" };
    return { ...base, result: "would_create", setup_mode: true };
  }
  return { ...base, result: "would_create" };
}

/**
 * Apply the objects of a provisioning file, in order. Answers the report of every object reached; `refusal` — the run
 * stopped at a refused object (the last report). Basic security mode only (the caller checked it).
 */
export async function provisionObjects(app: App, objects: readonly ObjectSpec[], o: { dryRun: boolean; ssh: string | null }): Promise<{ reports: ObjectReport[]; refusal?: ObjectsRefusal }> {
  const reports: ObjectReport[] = [];
  if (!objects.length) return { reports };
  if (effectiveMode(app.settings) !== "basic")
    return { reports, refusal: { status: 409, code: "provision_advanced", message: "Advanced mode: the server command line provisions nothing" } };
  // the rule of authority: where the system key is switched off for the admin API, provisioning creates no objects either
  if (app.settings.get<boolean>("admin.system_key_admin", true) === false)
    return { reports, refusal: { status: 403, code: "provision_system_key_off",
      message: "The system key is switched off for the admin API (admin.system_key_admin): provisioning creates objects under the same rule, so it creates none. Create them in the panel" } };
  if (o.dryRun) {
    const setupOpen = (await setupModeUntil(app)) !== null;
    for (const spec of objects) reports.push(await previewOne(app, spec, setupOpen));
    return { reports };
  }
  const caller = provisionCaller(o.ssh);
  const plane = automationPlane(app, caller);
  const call: Call = async (method, path, body) => {
    const r = await plane.request(new Request(`http://provision.invalid/api/v1/admin${path}`, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
    const parsed = await r.json().catch(() => ({})) as unknown;
    return { status: r.status, body: isObj(parsed) ? parsed : {} };
  };
  for (const spec of objects) {
    // the marker is per object: each object says for itself whether it needed an open setup mode
    if (caller.admin) delete caller.admin.setupMode;
    const report = await createOne(app, call, caller, spec);
    reports.push(report);
    if (report.result === "refused") {
      const status = report.code === "human_session_required" || report.code === "forbidden" || report.code === "role_forbidden" ? 403 : report.code === "conflict" ? 409 : 400;
      return { reports, refusal: { status, code: "provision_object_refused",
        message: `Object ${report.n} (${report.object} ${report.key}) was refused — ${report.code}: ${report.message ?? ""}. The objects before it are done; nothing after it was tried`.slice(0, 900),
        details: { objects: reports } } };
    }
  }
  return { reports };
}
