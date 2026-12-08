// "My sources" in the workspace: a person connects their own signed webhook sources, whose items go to the person's
// personal space as closed records. Only a person in the workspace (a session; not a key, not on behalf, not a preview);
// every operation reads and changes the caller's own sources only, and another person's source answers the same 404 as a
// source that does not exist.
//
//   GET    /api/v1/me/connectors                                the sources, the current consent text, the switch, the limit
//   POST   /api/v1/me/connectors                                {name, accepted: true, consent_version} → 201 with the secret once
//   DELETE /api/v1/me/connectors/{id}                           records already received stay
//   POST   /api/v1/me/connectors/{id}/webhook-secret/rotate     a new secret once; the previous one keeps working for a while
//   POST   /api/v1/me/connectors/{id}/pause | resume
//   POST   /api/v1/me/connectors/{id}/reconfirm                 {accepted: true, consent_version} of the text shown
import type { Context, Hono } from "hono";
import { invalid, MemoryError, notFound } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import {
  createMySource, deleteMySource, listMySources, MY_SOURCES_MAX, pauseMySource, reconfirmMySource, resumeMySource, rotateMySourceSecret,
} from "./connectors/me.ts";
import { hooksReceiving } from "./connectors/hooks.ts";
import { rejectUnknownFields } from "./key-kind.ts";
import { consentText } from "./meetings.ts";
import { isUuidParam } from "./paging.ts";
import { requireHuman } from "./workplace.ts";
import { tr } from "@memory/i18n/context";
import { MY_SOURCES } from "./messages/my-sources.ts";

/** Refusal texts of the page, in the reader's language. */
export const mySourcesText = (id: keyof typeof MY_SOURCES): string => tr(MY_SOURCES[id]);

type Refusal = { ok: false; code: "not_found" | "consent_outdated" | "status_conflict" | "name_invalid" };

const WHERE = { path: "/sources", section: "My sources" };

async function person(app: App, c: Context, what: string): Promise<Caller> {
  const caller = c.get("caller") as Caller;
  await requireHuman(app, caller, what, WHERE);
  return caller;
}

function refused(app: App, r: Refusal, create = false): never {
  if (r.code === "not_found") throw notFound();
  if (r.code === "name_invalid") throw invalid(mySourcesText("name_invalid"));
  if (r.code === "consent_outdated") throw new MemoryError("conflict", mySourcesText("consent_outdated"), { details: { consent_version: consentText(app).version } });
  throw new MemoryError("conflict", create ? mySourcesText("create_conflict") : mySourcesText("status_conflict"));
}

async function objectBody(c: Context, allowed: readonly string[]): Promise<Record<string, unknown>> {
  const raw: unknown = await c.req.json().catch(() => null);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw invalid(mySourcesText("body"));
  const body = raw as Record<string, unknown>;
  rejectUnknownFields(body, allowed);
  if (body.accepted !== true) throw invalid(mySourcesText("accepted"));
  if (typeof body.consent_version !== "string" || !body.consent_version || body.consent_version.length > 200) throw invalid(mySourcesText("consent_version"));
  return body;
}

const sourceId = (c: Context): string => {
  const id = c.req.param("id") ?? "";
  if (!isUuidParam(id)) throw notFound();
  return id;
};

export function registerMySources(r: Hono<any>, app: App): void {
  r.get("/api/v1/me/connectors", async (c) => {
    const caller = await person(app, c, "View your sources");
    app.limiter.check(caller, "me_keys_view");
    const sources = await listMySources(app, caller);
    c.header("Cache-Control", "no-store");
    return c.json({ sources, consent: consentText(app), receiving: hooksReceiving(app), limit: MY_SOURCES_MAX });
  });

  r.post("/api/v1/me/connectors", async (c) => {
    const caller = await person(app, c, "Add a source");
    app.limiter.check(caller, "me_keys");
    const body = await objectBody(c, ["name", "accepted", "consent_version"]);
    if (!hooksReceiving(app)) throw new MemoryError("conflict", mySourcesText("receiving_off"), { details: { receiving: false } });
    const out = await createMySource(app, caller, { name: body.name, consent_version: body.consent_version });
    if (!out.ok) refused(app, out, true);
    c.header("Cache-Control", "no-store");
    return c.json({ id: out.id, hook_path: out.hook_path, webhook_secret: out.webhook_secret }, 201);
  });

  r.delete("/api/v1/me/connectors/:id", async (c) => {
    const caller = await person(app, c, "Remove a source");
    app.limiter.check(caller, "me_keys");
    const out = await deleteMySource(app, caller, sourceId(c));
    if (!out.ok) refused(app, out);
    return c.body(null, 204);
  });

  r.post("/api/v1/me/connectors/:id/webhook-secret/rotate", async (c) => {
    const caller = await person(app, c, "Change the signing secret of a source");
    app.limiter.check(caller, "me_keys");
    const out = await rotateMySourceSecret(app, caller, sourceId(c));
    if (!out.ok) refused(app, out);
    c.header("Cache-Control", "no-store");
    return c.json({ webhook_secret: out.webhook_secret, previous_valid_until: out.previous_valid_until });
  });

  r.post("/api/v1/me/connectors/:id/pause", async (c) => {
    const caller = await person(app, c, "Pause a source");
    app.limiter.check(caller, "me_keys");
    const out = await pauseMySource(app, caller, sourceId(c));
    if (!out.ok) refused(app, out);
    return c.body(null, 204);
  });

  r.post("/api/v1/me/connectors/:id/resume", async (c) => {
    const caller = await person(app, c, "Resume a source");
    app.limiter.check(caller, "me_keys");
    const out = await resumeMySource(app, caller, sourceId(c));
    if (!out.ok) refused(app, out);
    return c.body(null, 204);
  });

  r.post("/api/v1/me/connectors/:id/reconfirm", async (c) => {
    const caller = await person(app, c, "Confirm the consent text for a source");
    app.limiter.check(caller, "me_keys");
    const id = sourceId(c);
    const body = await objectBody(c, ["accepted", "consent_version"]);
    const out = await reconfirmMySource(app, caller, id, { consent_version: body.consent_version });
    if (!out.ok) refused(app, out);
    return c.body(null, 204);
  });
}
