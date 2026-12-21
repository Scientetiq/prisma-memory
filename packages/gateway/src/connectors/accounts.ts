// The connections a person makes with their own provider account (the built-in kinds with `oauth`): the operations on
// the grant, the matrix of the person's operations and the listing of "My sources". The routes are
// ../meeting-sources.ts; the grant check, the attempt and the provider's three requests are in @memory/connectors.
//
// Every operation reads and changes the caller's own connection of a kind with `oauth` only (another person's answers
// not_found, as a connection that does not exist), under the lock of the connector row (FOR UPDATE) to its commit. The
// check of "complete" alone only reads, and the exchange of the code runs outside any transaction; its write then takes
// the connector row's lock and the owner's row's, and stores nothing unless the attempt is still exactly the one read.
// "Drop" runs inside the transaction of the person's delete, of the admin API's delete and of delivery's change to
// `revoked`; it needs no keyring. The one revocation request it leads to comes after the commit, only for a refresh
// token that can be read and a kind that is available, and its outcome is only logged (the event `auth.check`).
//
// Imports from the gateway follow the rule of this folder: no module that reads records.
import { randomUUID } from "node:crypto";
import {
  applyConfigDefaults, auditConnectorAdmin, authorizationAddress, bindDiag, builtinConnectors, checkGrant, completionAnswer, createEgressClient, createRedactor,
  deleteOAuthSecretIf, deleteOAuthSecrets, exchangeCode, failureClass, grantedScopes, loadGrantRecord, newAttempt, oauthKindAvailable, oauthProvider,
  openOAuthValue, readAttempt, readOAuthSecret, revokeRefreshToken, sameState, validateConfig, writeOAuthSecret, PENDING_TTL_SEC,
  type Connector, type ConnectorRegistry, type EgressClient, type EgressOptions, type GrantCode, type StoredSecret,
} from "@memory/connectors";
import type { SettingsKeyring } from "@memory/shared/crypto";
import { instanceLocaleOf, log, tx } from "@memory/shared";
import type { PoolClient } from "pg";
import { audit } from "../audit.ts";
import type { App, Caller, PersonRow } from "../context.ts";
import { consentText } from "../meetings.ts";
import { wakeDelivery } from "./deliver.ts";
import { connectorKeyring } from "./keyring.ts";
import { lockActivePerson, requeueHeldItems } from "./me.ts";

/** Connections of these kinds per person, in any status. */
export const SOURCES_MAX = 5;
/** Characters of `state` and of `code`. */
export const URL_MAX = 2048;
/** The days of runs whose skipped meetings the listing sums. */
const SKIPPED_DAYS = 30;
const MIB = 1024 * 1024;

/** What the operations take from their caller; every field has a default of the running gateway. */
export interface AccountsOptions {
  /** The registry for the packs listed in integrations.connectors_packs (default: the built-in connectors). */
  registry?: (packs: readonly string[]) => ConnectorRegistry;
  /** Builds the client of a kind's token and revocation requests (default: createEgressClient). */
  egress?: (o: EgressOptions) => EgressClient;
  /** The keyring of the token store (default: the gateway's keyring of connector secrets). */
  keyring?: SettingsKeyring;
}

export type AccountRefusalCode =
  | "not_found" | "status_conflict" | "consent_outdated" | "kind_invalid" | "name_invalid" | "language_invalid" | "source_limit"
  | GrantCode | "oauth_pending_absent" | "oauth_state_mismatch" | "oauth_exchange_refused" | "oauth_provider_unavailable";
export type AccountRefusal = { ok: false; code: AccountRefusalCode };
const refuse = (code: AccountRefusalCode): AccountRefusal => ({ ok: false, code });

/** The one statement that makes a connection active: failures and the error cleared, the next run now. */
const ACTIVATE = "UPDATE connectors SET status = 'active', failures = 0, last_error = NULL, updated_at = now(), next_run_at = now() WHERE id = $1";

const OWNED = "c.instance_id = $1 AND c.owner_id = $2 AND c.scope = 'person' AND c.kind = ANY($3::text[])";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029\u202a-\u202e\u2066-\u2069]/;
const VISIBLE = /[^\s\p{Cf}]/u;
/** More than `max` characters, counted in code points as JSON Schema and PostgreSQL count them; a long text is not counted. */
export const overChars = (v: string, max: number): boolean => v.length > max && (v.length > 2 * max || [...v].length > max);
/**
 * A one-line text with the white space around it removed: the one normalization of a connector's name at every write
 * of it (a person's create of a meeting source or of a webhook source, the administrator's create and change), after
 * the checks of the value as sent, and the one the administrator's view applies to a one-line field (`oneLine` of
 * admin.ts). The view of a name stored so is that name exactly, and sending it back changes nothing; a name stored
 * earlier with white space around it is viewed trimmed, so the first change that sends it back stores it trimmed.
 */
export function trimmedLine(v: string): string {
  return v.trim();
}
const ERROR_CODE = /^[a-z][a-z0-9_]*(?::[a-z0-9_]+)?$/;

interface Account { id: string; kind: string; status: string; consent_version: string | null }
type AuditEvent = ReturnType<typeof auditConnectorAdmin>;
const ref = (row: { id: string; kind: string }) => ({ id: row.id, kind: row.kind, scope: "person" });

function callerPerson(caller: Caller): PersonRow | null {
  return caller.principalType === "person" ? caller.person : null;
}

/** The registry of the packs listed in integrations.connectors_packs. */
function registryOf(app: App, o: AccountsOptions): ConnectorRegistry {
  const packs = app.settings.get<unknown>("integrations.connectors_packs", []);
  return (o.registry ?? builtinConnectors)(Array.isArray(packs) ? packs.filter((p): p is string => typeof p === "string") : []);
}

/** The kinds with `oauth` of a registry, in its order. */
function accountKinds(reg: ConnectorRegistry): Connector[] {
  return [...reg.kinds.values()].filter((k) => k.oauth !== undefined);
}

/** The kind with `oauth` of this name in the registry the gateway uses now, or null (with that registry). */
export function accountKind(app: App, name: string, o: AccountsOptions = {}): { reg: ConnectorRegistry; kind: Connector } | null {
  const reg = registryOf(app, o);
  const kind = reg.kinds.get(name);
  return kind?.oauth ? { reg, kind } : null;
}

/** The client of a kind's token and revocation requests: their two origins, an answer of at most 1 MiB. */
function kindClient(app: App, kind: Connector, o: AccountsOptions): EgressClient {
  const origins: string[] = [];
  for (const endpoint of [kind.oauth!.token_endpoint, kind.oauth!.revocation_endpoint]) {
    try { origins.push(new URL(endpoint).origin); } catch { /* no origin: its requests are refused */ }
  }
  return (o.egress ?? createEgressClient)({
    origins, privateNetworks: () => app.settings.get<string[]>("integrations.connectors_private_networks", []), maxResponseBytes: MIB,
  });
}

// ---------------------------------------------------------------- drop and the revocation request

/**
 * "Drop", inside the caller's transaction: locks the connector row; reads the row `refresh` as stored, without
 * decrypting it; deletes both rows of the store, whichever exist; where a grant record exists raises its generation and
 * clears its two scope lists and `granted_at`; clears the connection's lease. Returns the row `refresh` that was read.
 */
export async function dropGrant(q: PoolClient, connectorId: string): Promise<StoredSecret | null> {
  await q.query("SELECT 1 FROM connectors WHERE id = $1 FOR UPDATE", [connectorId]);
  const stored = await readOAuthSecret(q, connectorId, "refresh");
  await deleteOAuthSecrets(q, connectorId);
  await q.query(
    `UPDATE connector_oauth_grants SET generation = generation + 1, scopes_asked = NULL, scopes_granted = NULL, granted_at = NULL, updated_at = now()
      WHERE connector_id = $1`, [connectorId]);
  await q.query("UPDATE connectors SET lease_by = NULL, lease_until = NULL WHERE id = $1", [connectorId]);
  return stored ? { enc_kid: stored.enc_kid, value: stored.value } : null;
}

/** One revocation request for a refresh token when the kind is available; the outcome goes to the log alone. */
async function revokeToken(app: App, reg: ConnectorRegistry, kind: Connector, connectorId: string, token: string, o: AccountsOptions): Promise<void> {
  try {
    const provider = oauthProvider(kind, app.settings);
    if (!provider || !kind.oauth) return;
    const outcome = await revokeRefreshToken(kindClient(app, kind, o), kind.oauth, provider, token);
    bindDiag({ connectorId, kind: kind.manifest.kind, registry: reg, redact: createRedactor([token]) }).connector("auth.check", { outcome });
  } catch (e) {
    log.warn("connector_revocation_failed", { connector_id: connectorId, error: failureClass(e) });   // a class, never the exception
  }
}

/** After "drop" committed: the revocation request for the row that was read, when it can be decrypted. */
export async function revokeDropped(app: App, reg: ConnectorRegistry, kind: Connector, connectorId: string, stored: StoredSecret | null,
                                    o: AccountsOptions = {}): Promise<void> {
  if (!stored) return;
  const token = openOAuthValue(o.keyring ?? connectorKeyring(app), stored);
  if (token !== null) await revokeToken(app, reg, kind, connectorId, token, o);
}

// ---------------------------------------------------------------- one owned connection under its lock

type Change<T extends object> = AccountRefusal | { ok: true; value: T; event?: AuditEvent; wake?: boolean; after?: () => Promise<void> };

/** Reads the caller's own connection of a kind with `oauth` under its lock and changes it in the same transaction. */
async function changeOwned<T extends object>(
  app: App, caller: Caller, id: string, o: AccountsOptions,
  change: (q: PoolClient, row: Account, kind: Connector, person: PersonRow, reg: ConnectorRegistry) => Promise<Change<T>>,
): Promise<AccountRefusal | ({ ok: true } & T)> {
  const person = callerPerson(caller);
  if (!person || typeof id !== "string" || !UUID.test(id)) return refuse("not_found");
  const reg = registryOf(app, o);
  const kinds = accountKinds(reg).map((k) => k.manifest.kind);
  if (kinds.length === 0) return refuse("not_found");
  const out = await tx(app.db.control, async (q) => {
    const { rows } = await q.query<Account>(
      `SELECT c.id, c.kind, c.status, c.consent_version FROM connectors c WHERE ${OWNED} AND c.id = $4 FOR UPDATE`, [app.instanceId, person.id, kinds, id]);
    const row = rows[0];
    return row ? change(q, row, reg.kinds.get(row.kind)!, person, reg) : refuse("not_found");
  });
  if (!out.ok) return out;
  if (out.wake) wakeDelivery();
  try {
    if (out.event) await audit(app, caller, out.event);
  } finally {
    // the revocation request also when the audit event could not be written: the token read by "drop" is only in memory
    if (out.after) await out.after();
  }
  return { ok: true, ...out.value };
}

/** Whether the id is the caller's own connection of a kind with `oauth` (a read without a lock, before a body is read). */
export async function ownsMeetingSource(app: App, caller: Caller, id: string, o: AccountsOptions = {}): Promise<boolean> {
  const person = callerPerson(caller);
  const kinds = accountKinds(registryOf(app, o)).map((k) => k.manifest.kind);
  if (!person || typeof id !== "string" || !UUID.test(id) || kinds.length === 0) return false;
  const { rows } = await app.db.control.query(`SELECT 1 FROM connectors c WHERE ${OWNED} AND c.id = $4`, [app.instanceId, person.id, kinds, id]);
  return rows.length > 0;
}

/** An operation that can make the connection active: the caller is an active person and not a demo person. */
function activeCaller(caller: Caller): AccountRefusal | null {
  const person = callerPerson(caller);
  if (!person) return refuse("not_found");
  return person.active && !person.demo ? null : refuse("status_conflict");
}

// ---------------------------------------------------------------- the operations of the grant

/**
 * Start: writes the row `attempt` (a new state and PKCE verifier, the kind's scopes as the scopes asked, expiring
 * PENDING_TTL_SEC after the database clock) over any earlier one. Nothing else changes: no status, lease, cursor, record
 * or token. Refused for `revoked` and for a kind that is not available.
 */
export async function startAuthorization(app: App, caller: Caller, id: string, o: AccountsOptions = {}) {
  const no = activeCaller(caller);
  if (no) return no;
  const keyring = o.keyring ?? connectorKeyring(app);
  return changeOwned(app, caller, id, o, async (q, row, kind) => {
    if (row.status === "revoked") return refuse("status_conflict");
    const provider = oauthProvider(kind, app.settings);
    if (!provider) return refuse("oauth_app_missing");
    const attempt = newAttempt(kind.oauth!);
    await writeOAuthSecret(q, keyring, row.id, "attempt", JSON.stringify(attempt), PENDING_TTL_SEC);
    return {
      ok: true, value: { authorization_url: authorizationAddress(kind.oauth!, provider, attempt), state: attempt.state, expires_in: PENDING_TTL_SEC },
    };
  });
}

/**
 * Complete: the check (no transaction: `revoked`; the attempt absent, expired or unreadable; another state), the
 * exchange of the code (outside any transaction), the answer by the completion table, then the write: one transaction
 * that locks the connector row and the owner's row and stores the grant only while the attempt is exactly the one the
 * check read (it is deleted there). The strings of the answer are checked before anything is stored (a value the store
 * cannot hold makes the answer malformed). Tokens that are not stored are dropped from memory and nothing of them is
 * logged; a completion sends no revocation request on any path (a refused answer, a write that throws or is refused, a
 * COMMIT of unknown outcome): two completions may obtain the same refresh token, and a provider's revocation may end more
 * than one token. Only the removal of a grant revokes, and only the token the connection stored (revokeDropped). The
 * status follows the grant check with the kind's scopes of this moment, then the consent version.
 */
export async function completeAuthorization(app: App, caller: Caller, id: string, input: { state: string; code: string }, o: AccountsOptions = {}):
    Promise<AccountRefusal | { ok: true; status: string; reason: string | null }> {
  const no = activeCaller(caller);
  if (no) return no;
  const person = callerPerson(caller)!;
  if (typeof id !== "string" || !UUID.test(id)) return refuse("not_found");
  const reg = registryOf(app, o);
  const kinds = accountKinds(reg).map((k) => k.manifest.kind);
  if (kinds.length === 0) return refuse("not_found");
  const ctl = app.db.control;
  const { rows: [row] } = await ctl.query<Account>(
    `SELECT c.id, c.kind, c.status, c.consent_version FROM connectors c WHERE ${OWNED} AND c.id = $4`, [app.instanceId, person.id, kinds, id]);
  if (!row) return refuse("not_found");
  if (row.status === "revoked") return refuse("status_conflict");
  const kind = reg.kinds.get(row.kind)!;
  const { rows: [held] } = await ctl.query<{ enc_kid: string; value: StoredSecret["value"]; live: boolean }>(
    "SELECT enc_kid, value, expires_at > clock_timestamp() AS live FROM connector_oauth_secrets WHERE connector_id = $1 AND name = 'attempt'", [row.id]);
  if (!held || held.live !== true) return refuse("oauth_pending_absent");
  const keyring = o.keyring ?? connectorKeyring(app);
  const attempt = readAttempt(openOAuthValue(keyring, held));
  if (!attempt) return refuse("oauth_pending_absent");
  if (!sameState(attempt, input.state)) return refuse("oauth_state_mismatch");
  const provider = oauthProvider(kind, app.settings);
  if (!provider) return refuse("oauth_app_missing");

  const outcome = await exchangeCode({ q: ctl, keyring, http: kindClient(app, kind, o) }, kind.oauth!, provider, attempt, input.code);
  const answer = completionAnswer(outcome);
  const reply = "reply" in outcome && outcome.reply.ok ? outcome.reply : null;
  if (answer !== "write" || !reply?.refresh) return refuse(answer === "write" ? "oauth_exchange_refused" : answer);
  const refresh = reply.refresh;
  const granted = grantedScopes(reply.access.scope);

  // The write. What it throws goes to the caller unchanged; the obtained tokens are then only dropped, as when it is
  // refused (the connection removed or revoked, the owner not active, the attempt replaced or gone).
  const written = await tx(ctl, async (q) => {
    const { rows: [now] } = await q.query<{ status: string; consent_version: string | null; owner_id: string | null }>(
      "SELECT status, consent_version, owner_id FROM connectors WHERE id = $1 FOR UPDATE", [row.id]);
    if (!now || now.status === "revoked" || !now.owner_id) return null;
    if (!await lockActivePerson(q, app.instanceId, now.owner_id)) return null;
    if (!await deleteOAuthSecretIf(q, row.id, "attempt", { enc_kid: held.enc_kid, value: held.value })) return null;
    await writeOAuthSecret(q, keyring, row.id, "refresh", refresh);
    await q.query(
      `INSERT INTO connector_oauth_grants (connector_id, generation, scopes_asked, scopes_granted, granted_at, updated_at)
       VALUES ($1, 1, $2::text[], $3::text[], now(), now())
       ON CONFLICT (connector_id) DO UPDATE SET generation = connector_oauth_grants.generation + 1, scopes_asked = EXCLUDED.scopes_asked,
                                                scopes_granted = EXCLUDED.scopes_granted, granted_at = EXCLUDED.granted_at, updated_at = now()`,
      [row.id, attempt.scopes, granted]);
    const problem = checkGrant(kind, app.settings, { scopes_granted: granted });
    const status = problem ? "error" : now.consent_version === consentText(app).version ? "active" : "needs_reconfirm";
    await q.query(
      `UPDATE connectors SET cursor = NULL, state = '{}'::jsonb, next_run_at = now(), status = $2::text, last_error = $3::text,
              failures = CASE WHEN $2::text = 'active' THEN 0 ELSE failures END, lease_by = NULL, lease_until = NULL, updated_at = now()
        WHERE id = $1`, [row.id, status, problem ?? (status === "needs_reconfirm" ? "consent_outdated" : null)]);
    const requeued = status === "active" && await requeueHeldItems(q, row.id, null);
    return { status, problem, requeued };
  });
  if (!written) return refuse("oauth_pending_absent");
  if (written.requeued) wakeDelivery();
  await audit(app, caller, auditConnectorAdmin("connector_status", ref(row), { fields: ["authorization"], run_as: person.id, status: written.status }));
  return {
    ok: true, status: written.status,
    reason: written.status === "active" ? null : written.status === "needs_reconfirm" ? "consent_outdated" : written.problem,
  };
}

// ---------------------------------------------------------------- the matrix of the person's operations

/** Pause: `active` and `error` become `paused`; `paused` stays; every other status is refused. */
export function pauseMeetingSource(app: App, caller: Caller, id: string, o: AccountsOptions = {}) {
  return changeOwned(app, caller, id, o, async (q, row) => {
    if (row.status === "paused") return { ok: true, value: { status: "paused" } };
    if (row.status !== "active" && row.status !== "error") return refuse("status_conflict");
    await q.query("UPDATE connectors SET status = 'paused', updated_at = now() WHERE id = $1", [row.id]);
    return { ok: true, value: { status: "paused" }, event: auditConnectorAdmin("connector_status", ref(row), { status: "paused" }) };
  });
}

/**
 * Resume: `active` stays; `paused` and `error` become `active` when the grant check passes and the stored consent
 * version is current, else refused with the grant check's code or `consent_outdated`; `needs_reconfirm` is refused with
 * `consent_outdated`.
 * Releases every held item.
 */
export async function resumeMeetingSource(app: App, caller: Caller, id: string, o: AccountsOptions = {}) {
  const no = activeCaller(caller);
  if (no) return no;
  const person = callerPerson(caller)!;
  return changeOwned(app, caller, id, o, async (q, row, kind) => {
    if (row.status === "active") return { ok: true, value: { status: "active" } };
    if (row.status === "needs_reconfirm") return refuse("consent_outdated");
    if (row.status !== "paused" && row.status !== "error") return refuse("status_conflict");
    if (!await lockActivePerson(q, app.instanceId, person.id)) return refuse("status_conflict");
    const problem = checkGrant(kind, app.settings, await loadGrantRecord(q, row.id));
    if (problem) return refuse(problem);
    if (row.consent_version !== consentText(app).version) return refuse("consent_outdated");
    await q.query(ACTIVATE, [row.id]);
    const requeued = await requeueHeldItems(q, row.id, null);
    return {
      ok: true, value: { status: "active" }, wake: requeued,
      event: auditConnectorAdmin("connector_status", ref(row), { status: "active", run_as: person.id }),
    };
  });
}

/**
 * Reconfirm: stores the consent (version, time, person) in every status but `revoked` and releases the items held for
 * `consent_outdated`. A recorded `consent_outdated` is cleared. `needs_reconfirm` becomes `active` when the grant check
 * passes, and the activation clears whatever error was recorded; else `error` with the check's own code. A recorded
 * error of another code stays only where the status does not change.
 */
export async function reconfirmMeetingSource(app: App, caller: Caller, id: string, input: { consent_version: unknown }, o: AccountsOptions = {}) {
  const no = activeCaller(caller);
  if (no) return no;
  const person = callerPerson(caller)!;
  return changeOwned(app, caller, id, o, async (q, row, kind) => {
    const version = consentText(app).version;
    if (input.consent_version !== version) return refuse("consent_outdated");
    if (row.status === "revoked") return refuse("status_conflict");
    let status = row.status;
    let problem: GrantCode | null = null;
    if (row.status === "needs_reconfirm") {
      if (!await lockActivePerson(q, app.instanceId, person.id)) return refuse("status_conflict");
      problem = checkGrant(kind, app.settings, await loadGrantRecord(q, row.id));
      status = problem ? "error" : "active";
    }
    await q.query(
      `UPDATE connectors SET consent_version = $2, consent_at = now(), consent_by = $3,
              last_error = CASE WHEN last_error = 'consent_outdated' THEN NULL ELSE last_error END, updated_at = now() WHERE id = $1`,
      [row.id, version, person.id]);
    if (status === "active" && row.status !== "active") await q.query(ACTIVATE, [row.id]);
    if (problem) await q.query("UPDATE connectors SET status = 'error', last_error = $2 WHERE id = $1", [row.id, problem]);
    const requeued = await requeueHeldItems(q, row.id, "consent_outdated");
    return {
      ok: true, value: { status }, wake: requeued,
      event: auditConnectorAdmin("connector_status", ref(row), { fields: ["consent_version"], run_as: person.id, status }),
    };
  });
}

/** Delete, in every status: "drop" and the row's deletion in one transaction, then the revocation request. */
export function deleteMeetingSource(app: App, caller: Caller, id: string, o: AccountsOptions = {}) {
  return changeOwned(app, caller, id, o, async (q, row, kind, person, reg) => {
    const stored = await dropGrant(q, row.id);
    await q.query("DELETE FROM connectors WHERE id = $1", [row.id]);
    return {
      ok: true, value: {},
      event: auditConnectorAdmin("connector_deleted", ref(row), { run_as: person.id }),
      after: () => revokeDropped(app, reg, kind, row.id, stored, o),
    };
  });
}

/**
 * Create a connection of a kind with `oauth`: a `draft` with the consent stored and the configuration `{language}`
 * (absent: the installation's language). Refused for a kind without `oauth`, a name outside the rule of a source, a
 * language outside the kind's schema, an outdated consent version, a kind that is not available and a person with
 * SOURCES_MAX connections of these kinds (counted, then inserted, under the lock of the person's row).
 */
export async function createMeetingSource(app: App, caller: Caller,
                                          input: { kind: unknown; name: unknown; consent_version: unknown; language: unknown }, o: AccountsOptions = {}):
    Promise<AccountRefusal | { ok: true; id: string }> {
  const no = activeCaller(caller);
  if (no) return no;
  const person = callerPerson(caller)!;
  const reg = registryOf(app, o);
  const kinds = accountKinds(reg);
  const kind = kinds.find((k) => k.manifest.kind === input.kind);
  if (!kind) return refuse("kind_invalid");
  const given = input.name;
  if (typeof given !== "string" || given.length < 1 || overChars(given, 200) || CONTROL.test(given) || !VISIBLE.test(given)) return refuse("name_invalid");
  const name = trimmedLine(given);
  const language = input.language === undefined ? instanceLocaleOf(app.settings) : input.language;
  if (typeof language !== "string") return refuse("language_invalid");
  const config = applyConfigDefaults(kind.manifest, { language });
  if (validateConfig(kind.manifest, config).length > 0) return refuse("language_invalid");
  const version = consentText(app).version;
  if (input.consent_version !== version) return refuse("consent_outdated");
  if (!oauthKindAvailable(kind, app.settings)) return refuse("oauth_app_missing");

  const id = randomUUID();
  const out = await tx(app.db.control, async (q) => {
    if (!await lockActivePerson(q, app.instanceId, person.id)) return refuse("status_conflict");
    const { rows: [count] } = await q.query<{ total: number }>(
      `SELECT count(*)::int AS total FROM connectors c WHERE ${OWNED}`, [app.instanceId, person.id, kinds.map((k) => k.manifest.kind)]);
    if (count!.total >= SOURCES_MAX) return refuse("source_limit");
    await q.query(
      `INSERT INTO connectors (id, instance_id, kind, name, scope, owner_id, target_space_id, data_class, status,
                               config, consent_version, consent_at, consent_by, created_by)
       VALUES ($1,$2,$3,$4,'person',$5,NULL,'closed','draft',$6::jsonb,$7,now(),$5,$8)`,
      [id, app.instanceId, kind.manifest.kind, name, person.id, JSON.stringify(config), version, person.login]);
    return { ok: true as const };
  });
  if (!out.ok) return out;
  await audit(app, caller, auditConnectorAdmin("connector_created", ref({ id, kind: kind.manifest.kind }), {
    fields: ["name", "scope", "data_class", ...Object.keys(config).sort().map((key) => `config.${key}`), "consent_version"],
    run_as: person.id, status: "draft",
  }));
  return { ok: true, id };
}

// ---------------------------------------------------------------- the listing and the navigation

interface ListedRow extends Account {
  name: string; last_error: string | null; language: string | null; has_grant: boolean; scopes_granted: string[] | null;
  created_at: Date; updated_at: Date; consent_at: Date | null; last_run_at: Date | null; last_ok_at: Date | null; next_run_at: Date | null;
}

const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

/**
 * The listing of "My sources" for these kinds: each kind with `oauth` (title, whether it is available, its `verified`
 * value), the caller's connections newest first with the grant check's code as `problem` and the meetings
 * skipped by the pulls (`sync` and `backfill` runs, ended ok or failed) that finished in the last SKIPPED_DAYS days and
 * not after now (the kind's reasons only), the consent text and the limit. It makes no request to a provider.
 */
export async function listMeetingSources(app: App, caller: Caller, o: AccountsOptions = {}) {
  const person = callerPerson(caller);
  const reg = registryOf(app, o);
  const kinds = accountKinds(reg);
  const consent = consentText(app);
  const listing = {
    kinds: kinds.map((k) => ({ kind: k.manifest.kind, title: k.manifest.title, available: oauthKindAvailable(k, app.settings), verified: k.manifest.verified })),
    sources: [] as Array<Record<string, unknown>>,
    consent,
    limit: SOURCES_MAX,
  };
  if (!person || kinds.length === 0) return listing;
  return tx(app.db.control, async (q) => {
    // the connections and their runs from one snapshot
    await q.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY");
    const { rows } = await q.query<ListedRow>(
      `SELECT c.id, c.kind, c.name, c.status, c.consent_version, c.last_error, c.config->>'language' AS language, c.created_at, c.updated_at,
              c.consent_at, c.last_run_at, c.last_ok_at, c.next_run_at, g.connector_id IS NOT NULL AS has_grant, g.scopes_granted
         FROM connectors c LEFT JOIN connector_oauth_grants g ON g.connector_id = c.id
        WHERE ${OWNED} ORDER BY c.created_at DESC, c.id DESC`, [app.instanceId, person.id, kinds.map((k) => k.manifest.kind)]);
    const skipped = new Map<string, Map<string, number>>();
    if (rows.length > 0) {
      const { rows: sums } = await q.query<{ connector_id: string; reason: string; count: string }>(
        `SELECT r.connector_id, s.key AS reason, sum(CASE WHEN s.value ~ '^[0-9]{1,9}$' THEN s.value::bigint ELSE 0 END)::text AS count
           FROM connector_runs r
           CROSS JOIN LATERAL jsonb_each_text(CASE WHEN jsonb_typeof(r.detail->'skipped') = 'object' THEN r.detail->'skipped' ELSE '{}'::jsonb END) s
          WHERE r.connector_id = ANY($1::uuid[]) AND r.kind IN ('sync', 'backfill')
            AND r.finished_at IS NOT NULL AND r.finished_at <= now() AND r.finished_at >= now() - make_interval(days => $2)
          GROUP BY r.connector_id, s.key`, [rows.map((r) => r.id), SKIPPED_DAYS]);
      for (const s of sums) {
        const by = skipped.get(s.connector_id) ?? new Map<string, number>();
        by.set(s.reason, Number(s.count));
        skipped.set(s.connector_id, by);
      }
    }
    for (const row of rows) {
      const kind = reg.kinds.get(row.kind)!;
      const reasons = kind.skipReasons ?? [];
      const by = skipped.get(row.id);
      listing.sources.push({
        id: row.id, kind: row.kind, name: row.name, status: row.status,
        last_error: row.last_error === null || (row.last_error.length <= 64 && ERROR_CODE.test(row.last_error)) ? row.last_error : "internal",
        problem: checkGrant(kind, app.settings, row.has_grant ? { scopes_granted: row.scopes_granted } : null),
        language: row.language, consent: row.consent_version === consent.version,
        created_at: row.created_at.toISOString(), updated_at: row.updated_at.toISOString(), consent_at: iso(row.consent_at),
        last_run_at: iso(row.last_run_at), last_ok_at: iso(row.last_ok_at), next_run_at: iso(row.next_run_at),
        skipped: [...reasons].sort().flatMap((reason) => { const count = by?.get(reason) ?? 0; return count > 0 ? [{ reason, count }] : []; }),
      });
    }
    return listing;
  });
}

/**
 * Whether the navigation shows "My sources" for these kinds: a kind with `oauth` is available, or the person has a
 * connection of such a kind (one EXISTS query, made only when no kind is available).
 */
export async function meetingSourcesShown(app: App, personId: string, o: AccountsOptions = {}): Promise<boolean> {
  const kinds = accountKinds(registryOf(app, o));
  if (kinds.length === 0) return false;
  if (kinds.some((k) => oauthKindAvailable(k, app.settings))) return true;
  const { rows } = await app.db.control.query<{ shown: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM connectors c WHERE ${OWNED}) AS shown`, [app.instanceId, personId, kinds.map((k) => k.manifest.kind)]);
  return rows[0]?.shown === true;
}
