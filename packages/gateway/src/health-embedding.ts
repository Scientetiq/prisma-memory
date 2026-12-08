// Health line `embedding_index`: the re-embedding as the worker last saw it. Reads
// only the registry (memory_control.embedders) and the worker's progress row `rebuild:embed` — the index-state helper of
// the records databases is granted to the worker alone, so the worker stores what it found (index_valid, counts, the
// stop). Degraded (`ok: false`) for the stops that need an administrator: `config`, `stalled`, `disk`. A warning for a
// rebuild in progress, chunks not included or parked (keyword-only), and the passing stops `provider` and `lock`.
// Counts and names only.
import { adoptionShown, readRebuildProgress, rebuildDiskMode, sourceRebuilding, vectorSourceKey, type RebuildDb, type VectorSourceState } from "@memory/shared";
import type { App } from "./context.ts";
import { diskGuardList } from "./limits.ts";
import { tr } from "@memory/i18n/context";
import { H } from "./messages/health.ts";
import { classWord } from "./class-word.ts";

type Check = { ok: boolean; level?: "warn"; detail: string };

const dbLine = (cls: string, d: RebuildDb): string => {
  const parts = [`${classWord(cls)} ${d.done}/${d.chunks}`];
  if (d.not_included) parts.push(tr(H.notIncludedChunksCount, { count: d.not_included }));
  if (d.parked) parts.push(tr(H.parkedChunks, { count: String(d.parked) }));
  if (d.waiting) parts.push(tr(H.waitingForAClassMoveChunksCount, { count: d.waiting }));
  if (d.stale) parts.push(tr(H.vectorsOfAnOldSourceNotCount, { count: d.stale }));
  if (d.index_valid === false) parts.push(tr(H.vectorIndexMissing));
  return parts.join(", ");
};

// A change of a row's vector source — another address, model, space or vector
// generation (maintenance_state `embedder_source:<id>`, written by the worker with the vectors left of the old source) —
// is shown with that number and what search does meanwhile, until the backfill has recomputed them. A warning: search by
// meaning covers only the recomputed chunks until then. The backfill recomputes them only when the operator
// allowed it (`retrieval.reembed.recompute_stale`, until the admin page has its recompute button): the line names that lever.
// The one-time adoption of the vectors stored before this version is shown with its count and what to do if
// the connection had changed before the upgrade, until acknowledged (on the admin page) or recomputed.
// The lever is one-shot (it recomputes what is stale when it is set, then turns itself off); the adoption line
// ends when acknowledged (retrieval.reembed.adoption_seen until the admin page has it), recomputed, or no such vector is left
const LEVER = (): string => tr(H.toRecomputeThemPressRecomputeVectors);
const SEEN = (): string => tr(H.ifItWasNotSetRetrieval);
const sourceText = (id: string, v: Partial<VectorSourceState>, lever: boolean): string => {
  const at = typeof v.changed_at === "string" ? tr(H.sinceUtc, { replace: v.changed_at.slice(0, 16).replace("T", " ") }) : "";
  const n = typeof v.stale === "number" ? tr(H.vectorCount, { count: v.stale }) : tr(H.anUnknownNumberOfVectors);
  return tr(H.theVectorSourceOfChangedAddress, { id: id, at: at, n: n, value: lever ? tr(H.theBackfillRecomputesThem) : tr(H.theyAreNotRecomputedAutomatically, { LEVER: LEVER() }) });
};
const adoptionText = (id: string, v: Partial<VectorSourceState>): string =>
  typeof v.adopted_vectors === "number"
    ? tr(H.vectorsOfStoredBeforeThisVersionCount, { count: v.adopted_vectors, id: id, LEVER: LEVER(), SEEN: SEEN() })
    : tr(H.theVectorsOfStoredBeforeThisVersion, { id: id, LEVER: LEVER(), SEEN: SEEN() });

export async function embeddingIndexCheck(app: Pick<App, "db" | "instanceId" | "settings">): Promise<Check> {
  const rows = (await app.db.control.query(
    "SELECT e.id, e.active, e.candidate, e.retire_at, e.closed_at FROM embedders e WHERE e.active OR e.candidate OR (e.retire_at > now() AND e.closed_at IS NULL) ORDER BY e.id")).rows as Rows;
  const p = await readRebuildProgress(app.db.control, app.instanceId, "embed");
  const result = await indexLine(app, rows, p);
  const served = rows.filter((r) => r.active || r.candidate);
  if (!served.length) return result;
  const states = (await app.db.control.query(
    "SELECT key, value FROM maintenance_state WHERE instance_id = $1 AND key = ANY($2::text[]) ORDER BY key",
    [app.instanceId, served.map((r) => vectorSourceKey(r.id))])).rows as Array<{ key: string; value: Partial<VectorSourceState> | null }>;
  const notes: string[] = [];
  for (const st of states) {
    const id = st.key.slice("embedder_source:".length), v = st.value ?? {};
    if (adoptionShown(v, app.settings)) notes.push(adoptionText(id, v));
    // done once the backfill, after the change, found every chunk of the row with a vector of its source; «recomputed»
    // only by the operator's word for this source (the lever on alone is not the word yet)
    if (sourceRebuilding(id, v, p)) notes.push(sourceText(id, v, typeof v.print === "string" && v.recompute_for === v.print));
  }
  if (!notes.length) return result;
  return { ok: result.ok, ...(result.ok ? { level: "warn" as const } : {}), detail: `${result.detail}; ${notes.join("; ")}`.slice(0, 900) };
}

type Rows = Array<{ id: string; active: boolean; candidate: boolean; retire_at: string | Date | null; closed_at: string | Date | null }>;

async function indexLine(app: Pick<App, "db" | "instanceId" | "settings">, rows: Rows, p: Awaited<ReturnType<typeof readRebuildProgress>>): Promise<Check> {
  const active = rows.find((r) => r.active) ?? null, candidate = rows.find((r) => r.candidate) ?? null;
  const retained = rows.find((r) => !r.active && !r.candidate) ?? null;
  const notes: string[] = [];
  if (p?.stop) {
    const text = `${p.stop.reason}: ${p.stop.detail}`;
    if (p.stop.reason === "config" || p.stop.reason === "stalled" || p.stop.reason === "disk") return { ok: false, detail: tr(H.reEmbeddingStopped, { text: text }) };
    notes.push(tr(H.reEmbeddingPaused, { text: text }));
  }
  // the progress describes the target it names; one of another target (an older run) is not shown as its numbers
  const current = p && p.to === (candidate ?? active)?.id ? p : null;
  const dbs = current ? Object.entries(current.databases).filter((e): e is [string, RebuildDb] => !!e[1]) : [];
  const counts = dbs.map(([cls, d]) => dbLine(cls, d)).join("; ");
  if (candidate) notes.unshift(tr(H.reEmbeddingSearchStaysOnUntil, { value: active?.id ?? tr(H.noModelInParentheses), id: candidate.id, value2: counts ? tr(H.countsSuffix, { counts }) : "", value3: active?.id ?? tr(H.keywordSearchOnly) }));
  else if (dbs.some(([, d]) => d.not_included > 0 || d.parked > 0)) notes.unshift(tr(H.keywordOnlyForPartOfThe, { counts: counts }));
  else if (dbs.some(([, d]) => d.done + d.parked + d.not_included < d.chunks)) notes.unshift(tr(H.fillingVectorsOf, { id: String(active?.id), counts: counts }));
  // a retained model kept past its retention: the search model lacks some of its vectors and no switch confirmed that
  for (const h of p?.purge_held ?? [])
    notes.push(tr(H.thePreviousModelIsKeptPast, { id: h.id, value: h.chunks ? tr(H.chunksHaveOnlyItsVectorsCount, { count: h.chunks }) : tr(H.thereIsNoSearchModel) }));
  // a covered candidate the automatic switch may not take waits for a confirmation the panel has no control
  // for yet (the operator page comes later): say why, with the counts, instead of a silent stop
  if (candidate && current?.phase === "ready") {
    const left = dbs.reduce((n, [, d]) => n + d.not_included + d.parked, 0);
    if (left > 0) notes.push(tr(H.theSwitchToWaitsForAnCount, { id: candidate.id, count: left }));
  }
  // records whose preparation for search has waited long for a class move (index_held_long): not searchable by
  // meaning until the move settles — the records and the move are on «Unprocessed» and «Class moves»
  const heldLong = dbs.reduce((n, [, d]) => n + (d.held_long ?? 0), 0);
  if (heldLong) notes.push(tr(H.recordsWaitLongForAClassMove, { count: heldLong }));
  if (candidate && current?.truncated) notes.push(tr(H.inputsCutToTheInputLimitCount, { count: current.truncated, id: candidate.id }));
  // the disk is not guarded while vectors are being added: a visible note, not degraded
  const filling = !!candidate || dbs.some(([, d]) => d.done + d.parked + d.not_included < d.chunks);
  const mode = rebuildDiskMode(app.settings);
  if (filling && mode === "skip") notes.push(tr(H.freeSpaceNotCheckedProcessingRebuild));
  else if (filling && mode === "auto" && diskGuardList().length === 0) notes.push(tr(H.freeSpaceNotCheckedTheGateway));
  if (notes.length) return { ok: true, level: "warn", detail: notes.join("; ").slice(0, 600) };
  if (retained) {
    const until = retained.retire_at ? tr(H.untilDate, { date: new Date(retained.retire_at).toISOString().slice(0, 10) }) : "";
    return { ok: true, detail: tr(H.isTheSearchModelThePrevious, { value: active?.id ?? tr(H.noModel), id: retained.id, until: until }) };
  }
  if (!active) return { ok: true, detail: tr(H.noEmbeddingModelKeywordSearchOnly) };
  return { ok: true, detail: counts ? `${active.id}: ${counts}` : tr(H.noReEmbeddingInProgress, { id: active.id }) };
}
