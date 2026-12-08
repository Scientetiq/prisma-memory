// Authorization server metadata (RFC 8414) of an issuer, fields verbatim. Not announced: offline_access and client
// metadata documents (CIMD: explicit false). registration_endpoint only when a registration through the link can find
// a client (as/register.ts: a lookup in the anchors, never a new client); never at the root.

export const SCOPES_SUPPORTED = ["mcp:memory"] as const;

/** Metadata document of a sign-in host's issuer. */
export function asMetadata(issuer: string, o: { registration?: boolean } = {}): Record<string, unknown> {
  return {
    issuer,
    authorization_endpoint: `${issuer}/oauth/authorize`,
    token_endpoint: `${issuer}/oauth/token`,
    revocation_endpoint: `${issuer}/oauth/revoke`,
    ...(o.registration ? { registration_endpoint: `${issuer}/oauth/register` } : {}),
    response_types_supported: ["code"],
    response_modes_supported: ["query"],
    grant_types_supported: ["authorization_code", "refresh_token"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
    revocation_endpoint_auth_methods_supported: ["none"],
    scopes_supported: [...SCOPES_SUPPORTED],
    authorization_response_iss_parameter_supported: true,
    client_id_metadata_document_supported: false,
  };
}
