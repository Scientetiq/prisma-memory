// /oauth/revoke (RFC 7009): any token of a connection — access or refresh — revokes the whole connection (RFC 7009 §2.1
// allows this): state = revoked and connection_revoked{oauth_revoke} into the back channel. Answer 200 — when the revocation
// is done or there is nothing to do: an unknown token or one of the wrong kind, a token of another client (another
// client's data is neither touched nor disclosed), an already revoked connection. A parameter twice, no token or no
// client_id (a public client names itself by client_id, otherwise it cannot be checked that the token is its own) —
// invalid_request (RFC 7009 §2.2.1). Revocation impossible now — wrong schema version or the database did not answer —
// 503 temporarily_unavailable with Retry-After (RFC 7009 §2.2.1): the client must treat the token as live and retry, not
// assume the connection is gone. An edge switched off from inside (enabled = false) does not block revocation: revocation
// only narrows. token_type_hint is not needed: the token is looked up by SHA-256 among both kinds.
// The sign-in link (contracts/edge/links.md 5–7): under a prefix a token of a connection made through another link is
// "not found" (the process's uniform 404). At the root the link is established FIRST: a well-formed revocation whose
// token belongs to a connection of a team link of a root-discovery kind serving the route, from a source its rule lets in;
// anything else — malformed, unknown token, another link — is "not found" before the address limit, the content type or
// any other check (the root says nothing without a link); a store failure before the link is known is the generic 503.
import { linkStoreDown, type LinkRefusalReason } from "@memory/edge-core";
import { linkScope } from "../link-scope.ts";
import type { AsDeps, RequestClient } from "./deps.ts";
import { rootLinkOk } from "./links.ts";
import { NO_STORE, tokenError } from "./errors.ts";
import { PARAM_LIMITS, parseParams } from "./params.ts";
import { ACCESS_PREFIX, isToken, REFRESH_PREFIX, sha256 } from "./tokens.ts";

export interface RevokeRequest { body: string; client: RequestClient; notFound: (reason: LinkRefusalReason) => Response; form: boolean }

const ok = () => new Response(null, { status: 200, headers: { ...NO_STORE } });

export async function revoke(d: AsDeps, r: RevokeRequest): Promise<Response> {
  const sc = linkScope();
  const p = parseParams(r.body, PARAM_LIMITS.form);
  const tok = p.get("token");
  const clientId = p.get("client_id");
  const shaped = !!tok && (isToken(ACCESS_PREFIX, tok) || isToken(REFRESH_PREFIX, tok));
  if (sc.root) {
    // the link of the token's connection (one read of the connection, one of the link)
    if (!d.rootKinds.size || p.problem || !clientId || !shaped) return r.notFound("no_link");
    try {
      const c = await d.store.tx((t) => t.tokenConnection(sha256(tok!)));
      const link = c?.linkId ? rootLinkOk(d, await d.links.byId(c.linkId), r.client.ip, { browser: false }) : null;
      if (!link) return r.notFound(c ? "token_link" : "no_link");
      sc.link = link;
    } catch {
      d.events.emit("error", "oauth_store_failed", { kind: "link" });
      return linkStoreDown();
    }
  }
  if (!sc.link) return r.notFound("no_link");
  const link = sc.link;
  const s = d.settings();
  if (!d.limits.take("token", r.client.ip, s.ipLimits.tokenPerMin, s.natCidrs, s.ipLimits.natMultiplier)) {
    d.events.emit("warn", "oauth_limited", { kind: "revoke", ip_prefix: r.client.ipPrefix });
    return tokenError("temporarily_unavailable", { "retry-after": "60" });
  }
  if (!r.form || p.problem || !tok || !clientId) return tokenError("invalid_request");
  if (!shaped) return ok();
  if (s.schemaOff) {
    d.events.emit("warn", "oauth_refused", { error_code: "temporarily_unavailable", reason: "schema", client_id: clientId, ip_prefix: r.client.ipPrefix });
    return tokenError("temporarily_unavailable", { "retry-after": "30" });
  }
  const now = new Date(d.now());
  let refused: LinkRefusalReason | null = null;
  try {
    await d.store.tx(async (t) => {
      const c = await t.tokenConnection(sha256(tok));
      if (c && (c.linkId ?? null) !== link.id) {
        refused = "token_link";
        return;
      }
      if (!c || c.clientId !== clientId || c.state !== "active") return;
      if (await t.revokeConnection(c.connectionId, "oauth_revoke", now)) {
        await t.backchannel({ kind: "connection_revoked", body: { connection_id: c.connectionId, reason: "oauth_revoke" } });
        d.events.emit("info", "connection_revoked", { connection_id: c.connectionId, client_id: clientId, reason: "oauth_revoke", ip_prefix: r.client.ipPrefix });
      }
    });
  } catch {
    // RFC 7009 §2.2.1: the server could not revoke — 503, the client will retry
    d.events.emit("error", "oauth_store_failed", { kind: "revoke" });
    return tokenError("temporarily_unavailable", { "retry-after": "30" });
  }
  return refused ? r.notFound(refused) : ok();
}
