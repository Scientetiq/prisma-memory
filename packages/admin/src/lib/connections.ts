import type { ClientKind, Page } from "./types";

/** An agent connection of the person (`GET /api/v1/me/connections`): made from outside (`edge`), or one made inside
 *  the company network (`keycloak`, `builtin`; such a connection does not work). */
export type OAuthClientKind = Exclude<ClientKind, "script">;
export interface OAuthConnection { id: string; client_id: string; client_kind: OAuthClientKind; created_at: string; last_used_at: string | null; expires_at: string; revoked_at: string | null; expires_warning: string | null; status: "active" | "expired" | "revoked"; origin?: "keycloak" | "edge" | "builtin" }
export type OAuthConnectionsPage = Page<OAuthConnection>;
