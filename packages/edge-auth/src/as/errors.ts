// OAuth errors: /oauth/token and /oauth/revoke answers are JSON per RFC 6749 §5.2 without details (the description is a
// short ASCII text from contracts/edge/error-codes.json), with Cache-Control: no-store; /oauth/authorize errors after the
// client and address checks are a redirect to redirect_uri with error, state and iss (RFC 9207).
import { EDGE_AUTH_TEXTS } from "../texts.gen.ts";

export type TokenErrorCode = "invalid_request" | "invalid_client" | "invalid_grant" | "invalid_target" | "unsupported_grant_type" | "temporarily_unavailable";
export type AuthorizeErrorCode = "invalid_request" | "unsupported_response_type" | "invalid_target" | "access_denied" | "temporarily_unavailable";

/** Response headers of the token endpoint (RFC 6749 §5.1). */
export const NO_STORE = { "cache-control": "no-store", pragma: "no-cache" } as const;

const STATUS: Record<TokenErrorCode, number> = {
  invalid_request: 400, invalid_client: 401, invalid_grant: 400, invalid_target: 400, unsupported_grant_type: 400, temporarily_unavailable: 503,
};

/** Error description from the contract (oauth_<code>), ASCII only. */
export function errorDescription(code: TokenErrorCode | AuthorizeErrorCode): string | undefined {
  return EDGE_AUTH_TEXTS[`oauth_${code}`]?.text;
}

/** Error response of the token or revocation endpoint. */
export function tokenError(code: TokenErrorCode, extra: Record<string, string> = {}): Response {
  const description = errorDescription(code);
  return new Response(JSON.stringify({ error: code, ...(description ? { error_description: description } : {}) }), {
    status: STATUS[code],
    headers: { "content-type": "application/json", ...NO_STORE, ...extra },
  });
}

/**
 * Redirect address with the authorization response parameters. The address is already checked by the redirect rules
 * and carries no query: the parameters are appended after "?". iss always (RFC 9207), state if it was in the request.
 */
export function withParams(redirectUri: string, params: Record<string, string | undefined>): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) q.set(k, v);
  return `${redirectUri}?${q.toString()}`;
}
