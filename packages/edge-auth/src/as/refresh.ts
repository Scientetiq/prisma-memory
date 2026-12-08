// /oauth/token, grant_type=refresh_token: rotation and reuse.
//   - "Single flight": parallel requests with one key (and the same client and resource) are joined in the process by
//     sha256(rt) and get ONE AND THE SAME answer — a laptop waking up and several windows do not race;
//   - the current key — in a transaction, the key row and the connection row locked (FOR UPDATE): the connection is live,
//     idle time and lifetime not over, the person active and "Access from outside" on (otherwise invalid_grant); directory
//     data older than allowed — temporarily_unavailable (a temporary policy refusal, not "sign in again"); resource, if given, the same;
//     the grace of a connection without a second factor is over (mode required, pages/mfa-policy.ts) — invalid_grant and
//     the event mfa_grace_expired: the client sends the person to a new sign-in, this time with a code.
//     Successor rt[n+1] = "edge_rt_" + base64url(HMAC-SHA256(k_rt[kid], rt[n])), a new access token; the old key gets
//     rotated_at, successor_hash and the kid of the HMAC key; last_used_at and the idle deadline — at most once a minute;
//   - a rotated key within edge.refresh_reuse_grace_sec, its successor still current and at most 5 replays — the same
//     successor (computed again with the same kid and checked against successor_hash) and a new access token, replays + 1.
//     The window does not revive old generations: the successor's successor is no longer current;
//   - otherwise — reuse: edge.refresh_reuse_action = revoke_connection — the connection is revoked, connection_revoked
//     {refresh_reuse} and refresh_reuse{revoked}; reject_only — only invalid_grant and refresh_reuse{rejected} (inside —
//     a mail and a banner). The log event refresh_reuse — in both cases.
// k_rt: issuing uses the highest kid (the new key's row stores it), rotation and reuse use the row's kid (key change
// without losing chains). The row's kid no longer exists — invalid_grant without revocation.
import { refreshGraceOver } from "../pages/mfa-policy.ts";
import type { AsDeps, RequestClient } from "./deps.ts";
import { GRANTED_SCOPE } from "./params.ts";
import type { TokenResult } from "./token.ts";
import { ACCESS_PREFIX, newToken, sha256, successor } from "./tokens.ts";

/** How many replays in the window get the same successor; the next one is reuse outside the rules. */
export const MAX_REPLAYS = 5;

/** Refresh requests in flight: key — sha256(rt), client and resource. */
export type RefreshFlights = Map<string, Promise<TokenResult>>;

export interface RefreshInput {
  refreshToken: string; clientId: string; resource?: string | undefined; client: RequestClient;
  /** the sign-in link of the request: a key of a connection made through another link is "not found", nothing is touched */
  linkId: string;
}

/** Refresh with "single flight". */
export function refreshGrant(d: AsDeps, flights: RefreshFlights, i: RefreshInput): Promise<TokenResult> {
  const key = `${sha256(i.refreshToken).toString("hex")}|${i.clientId}|${i.resource ?? ""}|${i.linkId}`;
  const inFlight = flights.get(key);
  if (inFlight) return inFlight;
  const p = refreshOnce(d, i).finally(() => flights.delete(key));
  flights.set(key, p);
  return p;
}

async function refreshOnce(d: AsDeps, i: RefreshInput): Promise<TokenResult> {
  const s = d.settings();
  const now = new Date(d.now());
  const hash = sha256(i.refreshToken);
  const deny = (reason: string, connectionId?: string): TokenResult => {
    d.events.emit("info", "oauth_refused", { error_code: "invalid_grant", client_id: i.clientId, reason, ...(connectionId ? { connection_id: connectionId } : {}), ip_prefix: i.client.ipPrefix });
    return { ok: false, error: "invalid_grant" };
  };
  return d.store.tx(async (t): Promise<TokenResult> => {
    const row = await t.lockRefresh(hash);
    if (!row) return deny("unknown");
    if (row.linkId !== i.linkId) return { ok: false, error: "invalid_request", notFound: "token_link" };
    const id = row.connectionId;
    if (row.clientId !== i.clientId) return deny("client", id);
    if (i.resource !== undefined && i.resource !== row.resource) return { ok: false, error: "invalid_target" };
    if (row.state !== "active") return deny("revoked", id);
    if (row.expiresAt <= now || row.idleExpiresAt <= now || row.tokenExpiresAt <= now) return deny("expired", id);
    if (row.personActive !== true || row.externalAccess !== true) return deny("person", id);
    if (refreshGraceOver(s, row.mfaLevel, now.getTime())) {
      d.events.emit("warn", "mfa_grace_expired", { connection_id: id, person_id: row.personId });
      return deny("mfa_grace", id);
    }
    if (row.adOkUntil !== null && row.adOkUntil <= now) {
      d.events.emit("info", "oauth_refused", { error_code: "temporarily_unavailable", reason: "ad_stale", connection_id: id });
      return { ok: false, error: "temporarily_unavailable" };
    }

    const issueAccess = async (generation: number): Promise<{ at: string; expiresIn: number }> => {
      const at = newToken(ACCESS_PREFIX, d.random);
      const atExpires = new Date(Math.min(now.getTime() + s.accessTokenMin * 60_000, row.expiresAt.getTime()));
      await t.insertToken({ hash: sha256(at), kind: "at", connectionId: id, generation, kRtKid: null, expiresAt: atExpires });
      if (await t.touchConnection(id, now, s.connectionIdleDays)) await t.backchannel({ kind: "connection_used", body: { items: [{ connection_id: id, at: now.toISOString() }] } });
      return { at, expiresIn: Math.round((atExpires.getTime() - now.getTime()) / 1000) };
    };
    const ok = (at: { at: string; expiresIn: number }, rt: string): TokenResult =>
      ({ ok: true, body: { access_token: at.at, token_type: "Bearer", expires_in: at.expiresIn, refresh_token: rt, scope: GRANTED_SCOPE } });

    if (row.rotatedAt === null) {
      // current key: rotation
      const kid = row.kRtKid !== null && d.rtKeys.byKid(row.kRtKid) ? row.kRtKid : d.rtKeys.current.kid;
      const next = successor(i.refreshToken, d.rtKeys.byKid(kid)!);
      const nextHash = sha256(next);
      await t.markRotated(hash, nextHash, kid, now);
      await t.insertToken({ hash: nextHash, kind: "rt", connectionId: id, generation: row.generation + 1, kRtKid: d.rtKeys.current.kid, expiresAt: row.expiresAt });
      return ok(await issueAccess(row.generation + 1), next);
    }

    // rotated key: replay within the window or reuse outside the rules
    const inWindow = now.getTime() - row.rotatedAt.getTime() <= s.refreshReuseGraceSec * 1000;
    const successorCurrent = row.successorHash !== null && (await t.refreshIsCurrent(row.successorHash));
    if (inWindow && successorCurrent && row.replays < MAX_REPLAYS) {
      const key = row.kRtKid !== null ? d.rtKeys.byKid(row.kRtKid) : null;
      if (!key) return deny("k_rt_missing", id);
      const next = successor(i.refreshToken, key);
      if (!sha256(next).equals(row.successorHash!)) return deny("successor", id);
      await t.bumpReplays(hash);
      return ok(await issueAccess(row.generation + 1), next);
    }
    if (s.refreshReuseAction === "revoke_connection") {
      if (await t.revokeConnection(id, "refresh_reuse", now)) await t.backchannel({ kind: "connection_revoked", body: { connection_id: id, reason: "refresh_reuse" } });
      await t.backchannel({ kind: "refresh_reuse", body: { connection_id: id, action: "revoked" } });
      d.events.emit("warn", "refresh_reuse", { connection_id: id, person_id: row.personId, action: "revoked", ip_prefix: i.client.ipPrefix });
    } else {
      await t.backchannel({ kind: "refresh_reuse", body: { connection_id: id, action: "rejected" } });
      d.events.emit("warn", "refresh_reuse", { connection_id: id, person_id: row.personId, action: "rejected", ip_prefix: i.client.ipPrefix });
    }
    return { ok: false, error: "invalid_grant" };
  });
}
