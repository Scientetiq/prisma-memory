// In which language a caller reads the server's texts: one rule for REST, the admin listener and /mcp alike, except the
// health details on the admin listener, which every verified administrator session (a tool session too) reads in the
// reader's language (admin-plane/app.ts).
//   a person signed in through the web app (a workplace session, an administrator session, the panel's own session
//     token)                                                    — the reader's language: Accept-Language among the
//                                                                 offered languages (locale.languages), else
//                                                                 locale.language (the "rest" surface of shared/locale.ts);
//   a caller that holds an agent-side key: a personal, service or extended key, an agent connection, a service acting on
//     behalf of a person, the security auditor's key and the model arbiter's key on the admin listener
//                                                               — the agent language locale.mcp_language, whatever
//                                                                 Accept-Language says (the "mcp" surface);
//   the system key, provisioning, the administrator's command line (but for the health details above), a request before
//     authentication
//                                                               — the installation language locale.language (the
//                                                                 provisioning run itself answers in English as a whole:
//                                                                 admin-plane/cli.ts, like the installer's output);
//   a "View as" preview key                                     — on REST the web-app line (an administrator reads its
//                                                                 answers in the panel's "View as": the reader's language
//                                                                 from Accept-Language, which the web app sends with every
//                                                                 call), on /mcp the agent line (it shows what the agent
//                                                                 would be told).
// Stored texts (alerts, mail, notices) render with trInstance in the installation language and are not affected.
import type { MiddlewareHandler } from "hono";
import { currentLocale, withLocale } from "@memory/i18n/context";
import { instanceLocaleOf, resolveLocale, type Locale } from "@memory/shared";
import type { App, Caller } from "./context.ts";

/** A person signed in through the web app: a workplace session, an administrator session or the panel's own session token.
 *  The administrator's tool session (authMethod "tool", held by the administrator's command line) is not: it reads the
 *  installation language, whatever Accept-Language it sends, except the health details on the admin listener. */
export function isWebAppReader(caller: Caller | null | undefined): boolean {
  if (!caller) return false;
  if (caller.keyKind === "session" && caller.principalType === "person" && !caller.onBehalfOf) return true;
  const admin = caller.admin;
  return !!admin && admin.authMethod !== "tool" && (admin.sessionId !== null || admin.authMethod === "legacy_session");
}

/** The administrator's tool session: the administrator's command line, on the installation line. */
const isToolSession = (caller: Caller): boolean => caller.admin?.authMethod === "tool";

/** The line of the rule a caller falls under (see the header). */
export type ReaderLine = "web_app" | "agent" | "installation" | "preview";
export function readerLine(caller: Caller | null | undefined): ReaderLine {
  if (!caller) return "installation";
  if (isWebAppReader(caller)) return "web_app";
  if (isToolSession(caller) || caller.principalType === "system" || caller.keyKind === "system") return "installation";
  if (caller.preview) return "preview";
  return "agent";
}

/** Where the request came in: the preview key alone reads differently on /mcp (the agent line) and on REST (the web-app line). */
export type Listener = "rest" | "mcp";

/** The language of a caller (see the header); acceptLanguage counts only for a web-app reader. */
export function callerLocale(app: Pick<App, "settings">, caller: Caller | null | undefined, acceptLanguage: string | null | undefined, on: Listener = "rest"): Locale {
  switch (readerLine(caller)) {
    case "web_app": return resolveLocale(app.settings, "rest", acceptLanguage);
    case "agent": return resolveLocale(app.settings, "mcp");
    case "preview": return on === "mcp" ? resolveLocale(app.settings, "mcp") : resolveLocale(app.settings, "rest", acceptLanguage);
    default: return instanceLocaleOf(app.settings);
  }
}

/**
 * The caller's language for a text built inside the request: a web-app reader and a preview key on REST — the scope of
 * the request (set by readerLocale from its Accept-Language), every other line — callerLocale itself, on the listener
 * the caller came in.
 */
export function textLocaleOf(app: Pick<App, "settings">, caller: Caller | null | undefined): Locale {
  const on: Listener = caller?.transport === "mcp" ? "mcp" : "rest";
  const line = readerLine(caller);
  return line === "web_app" || (line === "preview" && on === "rest") ? currentLocale() : callerLocale(app, caller, null, on);
}

/** Run fn in the caller's language; the installation language is the process default, so its callers need no scope. */
export function inCallerLanguage<R>(app: Pick<App, "settings">, caller: Caller | null | undefined, acceptLanguage: string | null | undefined, fn: () => R, on: Listener = "rest"): R {
  const line = readerLine(caller);
  if (line === "installation") return fn();
  return withLocale(callerLocale(app, caller, acceptLanguage, on), fn);
}

/** Runs after the caller is known (the key check of either listener has set it). */
export function readerLocale(app: Pick<App, "settings">): MiddlewareHandler<{ Variables: { caller: Caller } }> {
  return (c, next) => inCallerLanguage(app, c.get("caller"), c.req.header("accept-language"), next);
}

/**
 * Run fn in the language of a web-app reader whose caller a route checks by itself (the health route is outside the key
 * check): the same rule as readerLocale for that line.
 */
export function inReaderLanguage<R>(app: Pick<App, "settings">, acceptLanguage: string | null | undefined, fn: () => R): R {
  return withLocale(resolveLocale(app.settings, "rest", acceptLanguage), fn);
}
