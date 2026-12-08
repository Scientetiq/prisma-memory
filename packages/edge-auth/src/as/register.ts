// P/oauth/register — constrained registration under a sign-in link (contracts/edge/links.md 5.1): a stateless lookup
// that creates nothing. Clients that can only connect by registering (RFC 7591) get the anchors' own client_id of a
// client whose redirect rules take every address they ask for; no row is written, nothing is bound, expires or can be
// revoked, and inside still sees a client it knows.
//   - only under the prefix of a link that serves the route (the hygiene: active, never paused; a team link's source
//     rule; never at the root);
//   - turned on per client by the anchors' client field registration: { names: [...] }; absent — the client cannot be
//     found by registration, so the default stays closed;
//   - the candidates: the enabled clients with registration (not disabled by the edge setting); a team link — only those
//     of the link's client kind; of them the ones whose redirect rules match EVERY requested address; exactly one — it;
//     several — the one whose registration.names holds the request's client_name (trimmed, case-folded, exact); none or
//     still several — "not found". The name decides only that tie: it is never stored, echoed or shown;
//   - the body: JSON only, an object; redirect_uris 1…MAX_REDIRECTS strings; token_endpoint_auth_method absent or none;
//     grant_types within authorization_code and refresh_token; response_types within code. Everything else is ignored and
//     never echoed. No secret, no registration access token, no management endpoint;
//   - the address limit comes after the link, the shape and the lookup, before the one read (edge_client_blocks); every
//     refusal is the uniform "not found".
import type { AnchorsClient } from "@memory/wire/common";
import type { EdgeLink, LinkRefusalReason } from "@memory/edge-core";
import { clientKind, type AuthSite } from "./clients.ts";
import type { AsDeps, RequestClient } from "./deps.ts";
import { NO_STORE } from "./errors.ts";
import { matchRedirect } from "./redirect.ts";

/** At most this many redirect addresses in one registration. */
export const MAX_REDIRECTS = 4;
/** The longest client_name looked at for the tie-break. */
const NAME_MAX = 200;

const GRANTS = new Set(["authorization_code", "refresh_token"]);

export interface RegisterRequest { body: string; contentType: string | null; client: RequestClient }
export type RegisterResult = { ok: true; res: Response } | { ok: false; reason: LinkRefusalReason };

/** A name as the tie-break compares it: trimmed, case-folded. */
export const foldName = (s: string): string => s.trim().toLowerCase();

/** The clients a registration through this link may find (no read): enabled, with registration, of a team link's kind. */
export function registrable(site: Pick<AuthSite, "clientIds" | "client">, disabled: ReadonlySet<string>, link: Pick<EdgeLink, "kind" | "clientKind">): AnchorsClient[] {
  const out: AnchorsClient[] = [];
  for (const id of site.clientIds()) {
    const c = site.client(id);
    if (!c || !c.registration || disabled.has(id)) continue;
    if (link.kind === "team" && clientKind(c) !== link.clientKind) continue;
    out.push(c);
  }
  return out;
}

/** The one client a registration names: every address matches its redirect rules; a tie is broken by client_name only. */
export function pickClient(candidates: readonly AnchorsClient[], redirectUris: readonly string[], clientName: string | null): AnchorsClient | null {
  const matching = candidates.filter((c) => redirectUris.every((u) => matchRedirect(c, u).ok));
  if (matching.length === 1) return matching[0]!;
  if (matching.length === 0 || clientName === null) return null;
  const want = foldName(clientName);
  const named = matching.filter((c) => (c.registration?.names ?? []).some((n) => foldName(n) === want));
  return named.length === 1 ? named[0]! : null;
}

type Body = { redirectUris: string[]; clientName: string | null };

/** The body's shape: the fields that matter, checked; everything else ignored. Anything wrong — null. */
export function registrationBody(raw: string, contentType: string | null): Body | null {
  if (!/^application\/json(\s*;|$)/i.test(contentType ?? "")) return null;
  let b: unknown;
  try {
    b = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!b || typeof b !== "object" || Array.isArray(b)) return null;
  const o = b as Record<string, unknown>;
  const uris = o.redirect_uris;
  if (!Array.isArray(uris) || uris.length < 1 || uris.length > MAX_REDIRECTS || !uris.every((u) => typeof u === "string" && u.length > 0 && u.length <= 2048)) return null;
  if (o.token_endpoint_auth_method !== undefined && o.token_endpoint_auth_method !== "none") return null;
  if (o.grant_types !== undefined && !(Array.isArray(o.grant_types) && o.grant_types.every((g) => typeof g === "string" && GRANTS.has(g)))) return null;
  if (o.response_types !== undefined && !(Array.isArray(o.response_types) && o.response_types.every((r) => r === "code"))) return null;
  const name = typeof o.client_name === "string" && o.client_name.length <= NAME_MAX ? o.client_name : null;
  return { redirectUris: uris as string[], clientName: name };
}

/** Registration under the request's link (link — the link of the path; the hygiene already refused anything else). */
export async function register(d: AsDeps, link: EdgeLink | null, r: RegisterRequest): Promise<RegisterResult> {
  if (!link) return { ok: false, reason: "no_link" };
  const body = registrationBody(r.body, r.contentType);
  if (!body) return { ok: false, reason: "route" };
  const s = d.settings();
  const chosen = pickClient(registrable(d.site, s.disabledClients, link), body.redirectUris, body.clientName);
  if (!chosen) return { ok: false, reason: "client" };
  if (!d.limits.take("register", r.client.ip, s.ipLimits.authorizePerMin, s.natCidrs, s.ipLimits.natMultiplier)) {
    d.events.emit("warn", "oauth_limited", { kind: "register", ip_prefix: r.client.ipPrefix });
    return { ok: false, reason: "route" };
  }
  if (await d.store.clientBlocked(chosen.client_id)) return { ok: false, reason: "client" };
  const answer = {
    client_id: chosen.client_id,
    redirect_uris: body.redirectUris,
    token_endpoint_auth_method: "none",
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
  };
  return { ok: true, res: new Response(JSON.stringify(answer), { status: 201, headers: { "content-type": "application/json", ...NO_STORE } }) };
}

/** Some client can be found by registration through this link (the metadata names registration_endpoint only then). */
export const registrationOpen = (d: Pick<AsDeps, "site" | "settings">, link: Pick<EdgeLink, "kind" | "clientKind"> | null): boolean =>
  link !== null && registrable(d.site, d.settings().disabledClients, link).length > 0;
