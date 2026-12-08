// edge-auth HTTP: first the edge-core hygiene (Host — only anchor hosts with the auth role, otherwise 404; paths and
// methods — only from routes.yaml; Cookie — only the route's names of cookies.ours there; Origin; body limits), then the route:
//   GET  /.well-known/oauth-authorization-server — RFC 8414 metadata of this host's issuer;
//   GET  /oauth/authorize — the core; a client or address error — a page without a redirect; otherwise the sign-in or
//        consent screen (routes/login.ts);
//   POST /oauth/login, /oauth/consent — sign-in steps (routes/login.ts, routes/consent.ts), the floor on every outcome;
//   GET  /account, POST /account/login, /account/revoke — "My connections from outside" (routes/account.ts);
//   POST /oauth/token, /oauth/revoke — an application/x-www-form-urlencoded form, a JSON answer without caching.
// Every route lives under a sign-in link (contracts/edge/links.md 5): P = /k/<code> or /t/<code>, or the link inserted
// after the well-known name; the hygiene resolves it (one read) and refuses anything else with the uniform "not found"
// (LinkRefusals: the build 404, counted, never a row). The link goes into the request's scope (link-scope.ts): issuer
// = the host's issuer + P, the page forms post under P, the transaction, session, code and connection carry the link id.
//   GET  /.well-known/openid-configuration — the same metadata document (the OpenID path forms some clients try);
//   POST P/oauth/register — a lookup of an anchors client with registration (as/register.ts), otherwise "not found";
//   the root fallback (5.2): the root forms answer at all only while a root-discovery client kind exists (the hygiene,
//        rootOpen); metadata only while a team link of such a kind lets the source in; authorize and token name their
//        link by resource, login and consent continue a root transaction, revoke by the token's connection. Each root
//        handler establishes its link FIRST: until then every refusal is the uniform "not found" and a store failure
//        the generic 503 of a link store that does not answer (no JSON, no page). No registration at the root.
// Whatever throws in a page route under a link — the "try later" page and oauth_store_failed, not a plain-text 500.
// The language of the page texts: per request, among the fixed list of pages/catalog.ts (pageLangOf): the person's choice
// (the cookie __Host-mll of the language switch, routes/language.ts), else Accept-Language, else English — the external part
// does not know the installation's language (null below); nothing else of the request changes, and the JSON answers
// (metadata, token, revoke) do not use it. The switch itself is a form of POST /oauth/login and /account/login.
import { build404, hygiene, linkStoreDown, type EdgeAnchorsView, type EdgeEvents, type EdgeFetch, type HygieneResult, type LinkRefusals, type LinkResolver } from "@memory/edge-core";
import { rootServed } from "./as/links.ts";
import { linkScope, withLinkScope } from "./link-scope.ts";
import type { AsCore } from "./as/core.ts";
import { tokenError } from "./as/errors.ts";
import { tokenResponse } from "./as/token.ts";
import { cookieValue, LANG_COOKIE, SESSION_COOKIE } from "./cookies.ts";
import { pageLangOf, withPageLang } from "./pages/catalog.ts";
import { textPage } from "./pages/error.ts";
import { redirectResponse } from "./pages/layout.ts";
import { retryPage } from "./pages/retry.ts";
import { returnLinkPage } from "./pages/return-link.ts";
import { accountGet, accountLogin, accountRevoke } from "./routes/account.ts";
import { programTitle, txOf, type PagesDeps } from "./routes/common.ts";
import { consentStep } from "./routes/consent.ts";
import { authorizeScreen, loginStep } from "./routes/login.ts";

export { cookieValue } from "./cookies.ts";

export const PROCESS = "edge-auth";

export interface EdgeAuthHttp {
  core: AsCore;
  view: Pick<EdgeAnchorsView, "hosts" | "originOf" | "proxyCidrs">;
  events: EdgeEvents;
  /** the link store (edge_link_resolve) and the uniform "not found" of the process */
  links: LinkResolver;
  refusals: LinkRefusals;
  /** sign-in pages: the check-request client, its health, step limits, the floor clock */
  pages: PagesDeps;
}

const isForm = (req: Request) => /^application\/x-www-form-urlencoded(\s*;|$)/i.test(req.headers.get("content-type") ?? "");

export function edgeAuthFetch(o: EdgeAuthHttp): EdgeFetch {
  const p = o.pages;
  /** No link is established yet: at the root, before the handler found one. */
  const linkless = (): boolean => linkScope().link === null;
  /**
   * Page safety net: a database or code failure — "try later" (503) and an event, no details go out. At the root before
   * the link is established — the generic 503 of a link store that does not answer: the root shows no page without a link.
   */
  const guard = async (kind: string, fn: () => Promise<Response>): Promise<Response> => {
    try {
      return await fn();
    } catch {
      o.events.emit("error", "oauth_store_failed", { kind: linkless() ? "link" : kind });
      return linkless() ? linkStoreDown() : retryPage(30);
    }
  };
  const notFound = o.refusals.notFound.bind(o.refusals);
  const dispatch = async ({ req, route, client, via }: Extract<HygieneResult, { ok: true }>): Promise<Response> => {
    const url = new URL(req.url);
    switch (route.path) {
      case "/.well-known/oauth-authorization-server":
      case "/.well-known/openid-configuration": {
        // the root document only while a team link of a root-discovery kind lets this source in
        if (!via) {
          let served: boolean;
          try {
            served = await rootServed(p.as, client.ip, p.as.now());
          } catch {
            o.events.emit("error", "oauth_store_failed", { kind: "link" });
            return linkStoreDown();
          }
          if (!served) return notFound("no_link");
        }
        const doc = o.core.metadata(client.host);
        if (!doc) return build404(PROCESS);
        return new Response(JSON.stringify(doc), { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" } });
      }
      case "/oauth/register": {
        // a lookup of an anchors client with registration; nothing found — case 7 of links.md 6
        if (!via) return notFound("no_link");
        try {
          const r = await o.core.register({ body: await req.text(), contentType: req.headers.get("content-type"), client });
          return r.ok ? r.res : notFound(r.reason);
        } catch {
          o.events.emit("error", "oauth_store_failed", { kind: "register" });
          return linkStoreDown();
        }
      }
      case "/oauth/authorize":
        return guard("authorize", async () => {
          const step = await o.core.authorize({ host: client.host, query: url.search.slice(1), sessionCookie: cookieValue(req.headers.get("cookie"), SESSION_COOKIE), client });
          if (step.kind === "not_found") return notFound(step.reason);
          if (step.kind === "page") return textPage(step.code, { status: step.status, headers: step.status === 429 ? { "retry-after": "60" } : {} });
          if (step.kind === "redirect") {
            // an error after the client and redirect address checks: the request's client_id is already checked against the anchors
            return step.mode === "link" ? returnLinkPage(step.location, programTitle(p, url.searchParams.get("client_id") ?? "")) : redirectResponse(step.location);
          }
          return authorizeScreen(p, step);
        });
      case "/oauth/login":
      case "/oauth/consent": {
        const kind = route.path === "/oauth/login" ? "login" : "consent";
        return guard(kind, async () => {
          // at the root only a step continuing a transaction the root fallback started (5.2); anything else — "not found"
          if (!via && !(await txOf(p, req, client.ip))) return notFound("no_link");
          return kind === "login" ? loginStep(p, req, client) : consentStep(p, req, client);
        });
      }
      case "/account":
        return guard("account", () => accountGet(p, req, client));
      case "/account/login":
        return guard("account", () => accountLogin(p, req, client));
      case "/account/revoke":
        return guard("account", () => accountRevoke(p, req, client));
      case "/oauth/token":
      case "/oauth/revoke": {
        // the content type is checked by the core after the link is established (at the root nothing answers before it)
        // the core itself turns database failures into temporarily_unavailable; this is the last safety net: whatever throws, the client
        // gets JSON per RFC 6749 §5.2 (503, Retry-After), not a plain-text 500 from edge-core — or, before a link is known,
        // the generic 503 of a link store that does not answer
        try {
          const body = await req.text();
          if (route.path === "/oauth/revoke") return await o.core.revoke({ body, client, notFound, form: isForm(req) });
          const r = await o.core.token({ body, authorization: req.headers.get("authorization"), client, form: isForm(req) });
          if (!r.ok && r.storeDown) return linkStoreDown();
          return !r.ok && r.notFound ? notFound(r.notFound) : tokenResponse(r);
        } catch {
          o.events.emit("error", "oauth_store_failed", { kind: linkless() ? "link" : route.path === "/oauth/revoke" ? "revoke" : "token" });
          return linkless() ? linkStoreDown() : tokenError("temporarily_unavailable", { "retry-after": "30" });
        }
      }
      default:
        return build404(PROCESS);
    }
  };
  return async (raw, peer) => {
    const h = await hygiene(raw, peer, { proc: PROCESS, anchors: o.view, events: o.events, links: o.links, refusals: o.refusals, rootOpen: () => p.as.rootKinds.size > 0 });
    if (!h.ok) return h.res;
    const scope = h.via ? { link: h.via.link, prefix: h.via.prefix, root: false } : { link: null, prefix: "", root: true };
    const lang = pageLangOf(h.req.headers.get("accept-language"), null, cookieValue(h.req.headers.get("cookie"), LANG_COOKIE));
    return withLinkScope(scope, () => withPageLang(lang, () => dispatch(h)));
  };
}
