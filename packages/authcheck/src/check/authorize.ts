// Step authorize: Allow on the consent page → a one-time grant grant_id. Does not reach the directory:
// AD facts: last reconcile (login or sweep), at most edge.ad_state_max_age_hours old. Terms:
//   external login on (edge.login_enabled), anchors and keys present, settings protection lists whole — else fail:
//   the switch also acts on open login sessions, not only at the edge; an external login pause — retry all;
//   login session by secret hash: not expired or revoked, person active; factor level fits the inside mode
//   (mfa-steps.ts noneAllowed over mfaModeNow, as at the password step): a factorless session under required, or
//   optional for a person with an active factor — fail with next: login (the edge starts a new login with code);
//   external access on, ad_ok, fresh reconcile; confirmed AD link exists now (without a directory, anchors agents: NO
//   verified active directory identity now — people.ts accountKey; the card active is liveSession's); v9.ts admin rule; program on (checked in dispatch); resource — from the resources of the
//   anchor issuer.
// The sign-in link was checked before (dispatch.ts); the session must have been made through the same link, and the
// grant carries it (the connection made from the grant does too: edge_accept_connection).
// The grant lives edge.grant_ttl_min and is used once (edge_accept_connection on accepting the connection).
import { noticeNetwork } from "@memory/shared/external-notices";
import type { LoginRequestPayload } from "@memory/wire/login-inner";
import { authHost, issuerOf, resourcesOf } from "../anchors.ts";
import { livePauseUntil } from "../budget/spray.ts";
import type { Core } from "../core.ts";
import { createGrant } from "../grants.ts";
import type { RequestLink } from "../links.ts";
import { accessOn, accountKey, externalAccess, isAgents } from "../people.ts";
import { liveSession } from "../sessions.ts";
import { adminWithoutWebauthn } from "../v9.ts";
import { FAIL, type Answer } from "./answer.ts";
import { noneAllowed } from "./mfa-steps.ts";
import { pauseLeftMs, pauseRetry } from "./pause.ts";

/** Lasting closed reasons under which no grants are given for open sessions either. */
const AUTHORIZE_CLOSED = new Set(["anchors_invalid", "no_keys", "login_disabled", "settings_invalid"]);

function refuse(core: Core, reason: string, f: Record<string, unknown> = {}): Answer {
  core.log.info("authorize_refused", { reason, ...f });
  return FAIL;
}

export async function authorizeStep(core: Core, req: LoginRequestPayload, link: RequestLink): Promise<Answer> {
  const edge = core.settings.edge(), other = core.settings.other();
  const now = core.now();
  const closed = core.staticClosed();
  if (closed && AUTHORIZE_CLOSED.has(closed)) return refuse(core, "closed", { closed });
  const pauseUntil = await livePauseUntil(core.db, core.instanceId, now);
  if (pauseUntil !== null) {
    core.log.info("authorize_paused", { until_ms: pauseLeftMs(pauseUntil, now) });
    return pauseRetry(pauseUntil, now);
  }
  const session = await liveSession(core.db, core.instanceId, req.session ?? "", now);
  if (!session) return refuse(core, "no_session");
  if (session.linkId !== link.id) return refuse(core, "other_link", { person_id: session.personId });
  const ipPrefix = noticeNetwork(req.ip) || null;
  const event = (verdict: "ok" | "fail") => core.alerts.login(
    { person_id: session.personId, kind: "authorize", verdict, mfa_level: session.mfaLevel, ip_prefix: ipPrefix },
    verdict === "fail" ? { every: 60_000, key: `authorize:${session.personId}` } : {});

  if (session.mfaLevel === "none") {
    const no = await noneAllowed(core, core.db, session.personId);
    if (no) {
      await event("fail");
      refuse(core, "mfa_level", { person_id: session.personId, mode: no.mode });
      return { verdict: "fail", next: "login" };
    }
  }
  const access = await externalAccess(core.db, session.personId);
  if (!accessOn(access)) { await event("fail"); return refuse(core, "access_off", { person_id: session.personId }); }
  if (!access!.adOk || access!.adCheckedAt === null || now - access!.adCheckedAt > edge.ad_state_max_age_hours * 3_600_000) {
    await event("fail");
    return refuse(core, "ad_stale", { person_id: session.personId });
  }
  // with a directory: the confirmed AD link exists now; without one (people.ts accountKey): NO directory identity now
  if (!(await accountKey(core, session.personId))) {
    await event("fail");
    return refuse(core, isAgents(core) ? "source_conflict" : "no_ad_link", { person_id: session.personId });
  }
  if (await adminWithoutWebauthn(core.db, session.personId, other)) { await event("fail"); return refuse(core, "admin_no_webauthn", { person_id: session.personId }); }
  const anchors = core.anchors;
  const host = anchors ? authHost(anchors, req.host) : null;
  if (!anchors || !host || !req.resource || !resourcesOf(anchors, issuerOf(host)).includes(req.resource)) {
    await event("fail");
    return refuse(core, "resource", { person_id: session.personId });
  }
  // consent 2 (reading and writing) only while writing from outside is on inside (calls.md 12.3): the edge showed it, the
  // inside decides; the grant carries the version and the connection takes it from there
  const consent = req.consent ?? 1;
  if (consent === 2 && !core.settings.writingFromOutside()) { await event("fail"); return refuse(core, "consent_writing_off", { person_id: session.personId }); }
  const grant = await createGrant(core.db, {
    instanceId: core.instanceId, session, clientId: req.client_id, resource: req.resource, challengeHash: req.challenge_hash ?? "", now,
    ttlMin: edge.grant_ttl_min, random: core.random, consentVersion: consent,
  });
  await event("ok");
  core.log.info("authorize_ok", { person_id: session.personId, grant: grant.id });
  return { verdict: "ok", person_id: session.personId, grant_id: grant.grantId };
}
