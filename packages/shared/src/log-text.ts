// What a log line or an audit detail records of a caught error or a problem result. The words of a MemoryError and of an
// LdapFailure are rendered for a reader, in the reader's language: a log line never carries them. It records the code
// (and the reason the error gives in details.reason), the LDAP failure's code with the library's own English detail, and
// for every other error exactly what the site recorded before: clientText(e) — the default — or the error's message.
// clientText (ldap.ts) stays for what its name says: the text of an answer to the client. The rule log-text of
// tools/i18n/check-sources.mjs keeps clientText(…) and ….message out of log calls and audit writers outside logText(…).

/** clientText of ldap.ts, byte for byte: control characters dropped, white space collapsed, at most 500 characters. */
const cleaned = (v: unknown): string =>
  String((v as Error)?.message ?? v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, 500);

/** A MemoryError (mcp-core) told by its shape — a code, the extra of its body and body() — so this file imports no package:
 * the fingerprint of the document engine's outcome code reads every module the outcome code reaches, this one too. */
const memoryError = (e: unknown): e is Error & { code: string; extra: { details?: unknown } } =>
  e instanceof Error && typeof (e as unknown as { code?: unknown }).code === "string"
  && typeof (e as unknown as { extra?: unknown }).extra === "object" && (e as unknown as { extra?: unknown }).extra !== null
  && typeof (e as unknown as { body?: unknown }).body === "function";

/** An LdapFailure (ldap.ts) told by its shape: a code ldap_… and the detail of the library, so this file imports no LDAP. */
const ldapFailure = (e: unknown): e is Error & { code: string; detail: string } =>
  e instanceof Error && typeof (e as unknown as { code?: unknown }).code === "string"
  && (e as unknown as { code: string }).code.startsWith("ldap_") && typeof (e as unknown as { detail?: unknown }).detail === "string";

/**
 * The text of `e` for a log line or an audit detail.
 * - MemoryError: `code`, or `code:reason` when details.reason is a string — never its words.
 * - LdapFailure: `code: detail` (the detail is the library's English text, cleaned as clientText cleans it).
 * - anything else: `how` "client" (default) — clientText(e); "message" — the value of `e?.message` as the site read it
 *   (undefined when there is none, so `logText(e, "message") ?? String(e)` keeps its meaning).
 */
export function logText(e: unknown, how: "client" | "message" = "client"): string {
  if (memoryError(e)) {
    const reason = (e.extra.details as { reason?: unknown } | undefined)?.reason;
    return typeof reason === "string" ? `${e.code}:${reason}` : e.code;
  }
  if (ldapFailure(e)) return `${e.code}: ${cleaned(e.detail)}`;
  if (how === "message") return (e as { message?: string } | null | undefined)?.message as string;
  return cleaned(e);
}
