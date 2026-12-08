// Clean reconciliation after a full sync (the step "edge inventory → revoke the extra"): the reconciler does this step:
// the exporter certificate has no inventory call. The exporter sends the first watermark enabled=true only after the
// reconciler result of the same full sync; one rule for both is here.

/** Result of a reconciler run (edge_export_status.reconcile_result): only codes, numbers and time. */
export type SweepResult = Record<string, unknown> | null;

/**
 * The result fits the first watermark: a run over this full sync (full_sync_at is its time in ms), without a skip
 * or an error, the extra revoked (revoke is neither waiting nor failed).
 */
export function sweepClean(r: SweepResult, fullSyncAtMs: number | null): boolean {
  if (!r || fullSyncAtMs === null) return false;
  if (r.full_sync_at !== fullSyncAtMs) return false;
  if (r.skipped || r.error_code) return false;
  return r.revoke !== "pending" && r.revoke !== "failed";
}
