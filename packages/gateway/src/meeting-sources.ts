// "My sources" in the workspace, second part: the sources a person connects with their own provider account (the
// built-in kinds with `oauth`). Only a person in the workspace (a session; not a key, not on behalf, not a preview);
// every route acts on the caller's own connection of such a kind only, and any other id (another person's, a webhook
// source's, none) answers the same 404. The webhook sources keep their routes (my-sources.ts).
//
//   GET    /api/v1/me/meeting-sources                        the kinds, the connections, the consent text, the limit
//   POST   /api/v1/me/meeting-sources                        {kind, name, accepted: true, consent_version, language?} → 201 {id}
//   POST   /api/v1/me/meeting-sources/{id}/oauth/start       → {authorization_url, state, expires_in}
//   POST   /api/v1/me/meeting-sources/{id}/oauth/complete    {state, code} → {status, reason}
//   POST   /api/v1/me/meeting-sources/{id}/pause | resume    → {status}
//   POST   /api/v1/me/meeting-sources/{id}/reconfirm         {accepted: true, consent_version} → {status}
//   DELETE /api/v1/me/meeting-sources/{id}                   → 204
//
// The defaults of every route, in this order: a person in the workspace; the rate bucket (me_keys_view for the GET,
// me_keys for the rest); the id; the body (exactly the named fields; a route without a body ignores one). A refusal of
// the routes' own names its cause in `details.reason` (a 400 of a field also its pointer in `details.problems`); one
// the route does not name is a 409 `status_conflict`. The answers of the key check, of requireHuman, of the rate, of
// fail-closed and the opaque 404 of an id are those of the whole API, without a reason. Every answer is no-store:
// also the answers of the gates in front of these routes (the channel gate, the body limit, the Origin gate, the key
// check, fail-closed), by meetingSourcesNoStore at the head of http.ts and of buildRest.
import type { Context, Hono, MiddlewareHandler } from "hono";
import { invalid, MemoryError, notFound } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import {
  completeAuthorization, createMeetingSource, deleteMeetingSource, listMeetingSources, overChars, ownsMeetingSource, pauseMeetingSource,
  reconfirmMeetingSource, resumeMeetingSource, startAuthorization, URL_MAX, type AccountRefusal, type AccountsOptions,
} from "./connectors/accounts.ts";
import { rejectUnknownFields } from "./key-kind.ts";
import { consentText } from "./meetings.ts";
import { mySourcesText } from "./my-sources.ts";
import { isUuidParam } from "./paging.ts";
import { requireHuman } from "./workplace.ts";

const WHERE = { path: "/sources", section: "My sources" };

/** The paths of these routes, compared case-insensitively and without repeated slashes (any spelling of them). */
const FAMILY = /^\/api\/v1\/me\/meeting-sources(?:\/|$)/;
const inFamily = (path: string): boolean => FAMILY.test(path.toLowerCase().replace(/\/{2,}/g, "/"));

/**
 * `Cache-Control: no-store` on every answer to a path of these routes, whoever gave it: set after the rest of the chain,
 * so a refusal of a gate in front of the routes, a thrown error and the route's own answer all carry it.
 */
export const meetingSourcesNoStore: MiddlewareHandler = async (c, next) => {
  if (!inFamily(c.req.path)) return next();
  await next();
  c.header("Cache-Control", "no-store");
};

async function person(app: App, c: Context, what: string): Promise<Caller> {
  const caller = c.get("caller") as Caller;
  await requireHuman(app, caller, what, WHERE);
  return caller;
}

const field400 = (reason: string, text: string, pointer: string): MemoryError =>
  invalid(text, { reason, problems: [{ pointer, keyword: "pattern" }] });
const conflict = (reason: string, text: string, details: Record<string, unknown> = {}): MemoryError =>
  new MemoryError("conflict", text, { details: { reason, ...details } });

/** The refusal of an operation as the Error shape of the contract, its cause in details.reason. */
function refused(app: App, r: AccountRefusal): never {
  switch (r.code) {
    case "not_found": throw notFound();
    case "kind_invalid": throw field400(r.code, mySourcesText("kind_invalid"), "/kind");
    case "name_invalid": throw field400(r.code, mySourcesText("name_invalid"), "/name");
    case "language_invalid": throw field400(r.code, mySourcesText("language_invalid"), "/language");
    case "consent_outdated": throw conflict(r.code, mySourcesText("consent_outdated"), { consent_version: consentText(app).version });
    case "source_limit": throw conflict(r.code, mySourcesText("source_limit"));
    case "oauth_app_missing": case "oauth_scope_missing": case "oauth_refused": case "oauth_exchange_refused": case "oauth_provider_unavailable":
      throw conflict(r.code, mySourcesText(r.code));
    case "oauth_pending_absent": case "oauth_state_mismatch": throw conflict(r.code, mySourcesText("oauth_attempt_invalid"));
    default: throw conflict("status_conflict", mySourcesText("status_conflict"));
  }
}

/** A field's JSON pointer (RFC 6901). */
const pointerOf = (field: string): string => `/${field.replace(/~/g, "~0").replace(/\//g, "~1")}`;

/**
 * What is wrong with a string field of 1 to `max` characters, as the keyword of its schema; null when it is right. The
 * characters are code points, as the schema's `maxLength` counts them (a character outside the basic plane is one).
 */
const stringFault = (v: unknown, max: number): "type" | "minLength" | "maxLength" | null =>
  typeof v !== "string" ? "type" : v.length < 1 ? "minLength" : overChars(v, max) ? "maxLength" : null;

/**
 * The structural 400s of the bodies, each with its stable cause in `details.reason` and, for a field, its pointer in
 * `details.problems`: `body_invalid` (not a JSON object), `field_unknown` (a field outside the named ones; also
 * `details.unknown`), `accepted_invalid`, `consent_version_invalid`, `state_invalid`, `code_invalid`.
 */
function bodyFault(reason: string, text: string, problems: Array<{ pointer: string; keyword: string }> = []): MemoryError {
  return invalid(text, { reason, ...(problems.length ? { problems } : {}) });
}

/** The body: a JSON object of exactly these fields; `accepted` and `consent_version` as the webhook sources check them. */
async function objectBody(c: Context, allowed: readonly string[]): Promise<Record<string, unknown>> {
  const raw: unknown = await c.req.json().catch(() => null);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw bodyFault("body_invalid", mySourcesText("body"));
  const body = raw as Record<string, unknown>;
  try { rejectUnknownFields(body, allowed); } catch (e) {
    const unknown = Object.keys(body).filter((k) => !allowed.includes(k));
    throw invalid((e as Error).message, { reason: "field_unknown", unknown, problems: unknown.map((k) => ({ pointer: pointerOf(k), keyword: "additionalProperties" })) });
  }
  if (allowed.includes("accepted") && body.accepted !== true)
    throw bodyFault("accepted_invalid", mySourcesText("accepted"), [{ pointer: "/accepted", keyword: "const" }]);
  const version = allowed.includes("consent_version") ? stringFault(body.consent_version, 200) : null;
  if (version) throw bodyFault("consent_version_invalid", mySourcesText("consent_version"), [{ pointer: "/consent_version", keyword: version }]);
  return body;
}

const sourceId = (c: Context): string => {
  const id = c.req.param("id") ?? "";
  if (!isUuidParam(id)) throw notFound();
  return id;
};

export function registerMeetingSources(r: Hono<any>, app: App, o: AccountsOptions = {}): void {
  /** The first two defaults of every route; the header comes first, so a refusal is no-store also where these routes are mounted alone. */
  const route = (what: string, bucket: "me_keys" | "me_keys_view", run: (c: Context, caller: Caller) => Promise<Response>) =>
    async (c: Context): Promise<Response> => {
      c.header("Cache-Control", "no-store");
      const caller = await person(app, c, what);
      app.limiter.check(caller, bucket);
      return run(c, caller);
    };
  /** The id of a route with a body: not the caller's own connection → 404 before the body is read. */
  const ownId = async (c: Context, caller: Caller): Promise<string> => {
    const id = sourceId(c);
    if (!await ownsMeetingSource(app, caller, id, o)) throw notFound();
    return id;
  };

  r.get("/api/v1/me/meeting-sources", route("View your sources", "me_keys_view", async (c, caller) =>
    c.json(await listMeetingSources(app, caller, o))));

  r.post("/api/v1/me/meeting-sources", route("Add a source", "me_keys", async (c, caller) => {
    const body = await objectBody(c, ["kind", "name", "accepted", "consent_version", "language"]);
    const out = await createMeetingSource(app, caller, { kind: body.kind, name: body.name, consent_version: body.consent_version, language: body.language }, o);
    if (!out.ok) refused(app, out);
    return c.json({ id: out.id }, 201);
  }));

  r.post("/api/v1/me/meeting-sources/:id/oauth/start", route("Connect the account of a source", "me_keys", async (c, caller) => {
    const out = await startAuthorization(app, caller, sourceId(c), o);
    if (!out.ok) refused(app, out);
    return c.json({ authorization_url: out.authorization_url, state: out.state, expires_in: out.expires_in });
  }));

  r.post("/api/v1/me/meeting-sources/:id/oauth/complete", route("Connect the account of a source", "me_keys", async (c, caller) => {
    const id = await ownId(c, caller);
    const body = await objectBody(c, ["state", "code"]);
    for (const field of ["state", "code"] as const) {
      const fault = stringFault(body[field], URL_MAX);
      if (fault) throw bodyFault(`${field}_invalid`, mySourcesText("oauth_body"), [{ pointer: `/${field}`, keyword: fault }]);
    }
    const out = await completeAuthorization(app, caller, id, { state: body.state as string, code: body.code as string }, o);
    if (!out.ok) refused(app, out);
    return c.json({ status: out.status, reason: out.reason });
  }));

  r.post("/api/v1/me/meeting-sources/:id/pause", route("Pause a source", "me_keys", async (c, caller) => {
    const out = await pauseMeetingSource(app, caller, sourceId(c), o);
    if (!out.ok) refused(app, out);
    return c.json({ status: out.status });
  }));

  r.post("/api/v1/me/meeting-sources/:id/resume", route("Resume a source", "me_keys", async (c, caller) => {
    const out = await resumeMeetingSource(app, caller, sourceId(c), o);
    if (!out.ok) refused(app, out);
    return c.json({ status: out.status });
  }));

  r.post("/api/v1/me/meeting-sources/:id/reconfirm", route("Confirm the consent text for a source", "me_keys", async (c, caller) => {
    const id = await ownId(c, caller);
    const body = await objectBody(c, ["accepted", "consent_version"]);
    const out = await reconfirmMeetingSource(app, caller, id, { consent_version: body.consent_version }, o);
    if (!out.ok) refused(app, out);
    return c.json({ status: out.status });
  }));

  r.delete("/api/v1/me/meeting-sources/:id", route("Remove a source", "me_keys", async (c, caller) => {
    const out = await deleteMeetingSource(app, caller, sourceId(c), o);
    if (!out.ok) refused(app, out);
    return c.body(null, 204);
  }));
}
