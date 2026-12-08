// "My sources": the read model of GET /api/v1/me/connectors and the paths of its operations. The gateway decides who
// owns what; the workspace only forwards the person's own session.
export const MY_SOURCES_API = "/api/v1/me/connectors";
export const SOURCE_NAME_MAX = 200;

export type MySourceStatus = "draft" | "active" | "paused" | "error" | "needs_reconfirm" | "revoked";
export interface MySource {
  id: string; name: string; status: MySourceStatus; hook_path: string; fingerprint: string | null;
  consent: "current" | "outdated"; previous_valid_until: string | null; last_error: string | null;
  created_at: string; updated_at: string; consent_at: string | null;
  next_run_at: string | null; last_run_at: string | null; last_ok_at: string | null;
}
export interface MySources {
  sources: MySource[];
  consent: { version: string; text: string };
  receiving: boolean;
  limit: number;
}
export interface MySourceCreated { id: string; hook_path: string; webhook_secret: string }
export interface MySourceRotated { webhook_secret: string; previous_valid_until: string }

export const SOURCE_OPS = ["pause", "resume", "rotate", "remove", "reconfirm"] as const;
export type SourceOp = (typeof SOURCE_OPS)[number];
export const isSourceOp = (s: string): s is SourceOp => (SOURCE_OPS as readonly string[]).includes(s);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The gateway path and method of one operation on one source; null for an id that is not a source id. */
export function sourceOpPath(id: string, op: SourceOp): { path: string; method: "POST" | "DELETE" } | null {
  if (!UUID.test(id)) return null;
  const base = `${MY_SOURCES_API}/${id}`;
  if (op === "remove") return { path: base, method: "DELETE" };
  return { path: op === "rotate" ? `${base}/webhook-secret/rotate` : `${base}/${op}`, method: "POST" };
}

/** Which actions a source offers in its state (the gateway refuses the others). */
export function sourceActions(s: Pick<MySource, "status" | "consent">): { pause: boolean; resume: boolean; rotate: boolean; reconfirm: boolean } {
  const live = s.status !== "revoked";
  return {
    pause: s.status === "active" || s.status === "error",
    resume: s.status === "paused",
    rotate: live,
    reconfirm: live && (s.consent === "outdated" || s.status === "needs_reconfirm"),
  };
}
