// Health line `embedding_index`: the re-embedding as the worker last saw it. Reads
// only the registry (memory_control.embedders) and the worker's progress row `rebuild:embed` — the index-state helper of
// the records databases is granted to the worker alone, so the worker stores what it found (index_valid, counts, the
// stop). Degraded (`ok: false`) for the stops that need an administrator: `config`, `stalled`, `disk`. A warning for a
// candidate, stored counts that leave chunks to fill, stored counts of chunks not included or parked, and the
// passing stops `provider` and `lock`. Counts and names only.
import { adoptionShown, contractDateTime, EMBEDDER_ID_RE, progressAfterChange, readRebuildProgress, REBUILD_DATABASES, REBUILD_STOP_REASONS, rebuildDbCounted,
  rebuildDiskMode, recomputeStaleOn, sourceRebuilding, storedCount, utcMinute, vectorSourceKey, type RebuildDb,
  type RebuildProgress, type RebuildStop, type VectorSourceState } from "@memory/shared";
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
  if (d.stale) parts.push(tr(H.withStaleVectorsCount, { count: d.stale }));
  if (d.index_valid === false) parts.push(tr(H.vectorIndexMissing));
  return parts.join(", ");
};

// A rebuilding row whose stored count of stale vectors is not exactly 0 has a stale line: the model and its role (the
// search model, or a candidate, which search does not use), the count the worker stored with the moment it was
// recorded, and whether a recomputation is requested: not requested (with the setting that requests it), requested
// with no progress recorded after that moment, or requested. The line states no cause and never says that computing
// goes on: the stored state shows neither. The causes are in the contract (`changed_at`) and in docs/models.md.
// The one-time adoption of the vectors stored before this version is shown with its count and what to do if
// the connection had changed before the upgrade, until acknowledged or recomputed.
// The lever is one-shot (the worker recomputes what is stale when it records the request, then turns the
// setting off); the adoption line ends when acknowledged (retrieval.reembed.adoption_seen), recomputed, or
// no such vector is left
const LEVER = (): string => tr(H.toRecomputeStaleVectors);
const SEEN = (): string => tr(H.ifItWasNotSetRetrieval);
const sourceText = (id: string, v: Partial<VectorSourceState>, candidate: boolean, state: string): string => {
  const recorded = utcMinute(v.changed_at);
  const at = recorded === null ? "" : tr(H.recordedUtc, { moment: recorded });
  const count = storedCount(v.stale);
  const n = count === null ? tr(H.anUnknownNumberOfStaleVectors) : tr(H.staleVectorCount, { count });
  return tr(candidate ? H.staleVectorsOfTheCandidate : H.staleVectorsOfTheSearchModel, { id, n, at, state });
};
/** No progress is recorded for row `id` after its rebuilding moment: there is no stored progress, it is of another row,
 *  or it was stored at or before that moment. A moment that is no contract date-time proves nothing: false. */
const noProgressAfter = (id: string, v: Partial<VectorSourceState> | undefined, p: RebuildProgress | null): boolean =>
  !p || p.to !== id || (contractDateTime(v?.changed_at) && contractDateTime(p.at)
    && Date.parse(p.at) <= Date.parse(v.changed_at));
const adoptionText = (id: string, v: Partial<VectorSourceState>): string => {
  const count = storedCount(v.adopted_vectors);
  return count === null
    ? tr(H.theVectorsOfStoredBeforeThisVersion, { id: id, LEVER: LEVER(), SEEN: SEEN() })
    : tr(H.vectorsOfStoredBeforeThisVersionCount, { count, id: id, LEVER: LEVER(), SEEN: SEEN() });
};

type EmbeddingApp = Pick<App, "db" | "instanceId" | "settings">;
type EmbeddingFacts = { rows: Rows; progress: RebuildProgress | null; sources: SourceFacts[] };
type SourceFacts = { id: string; state: Partial<VectorSourceState>; adopted: boolean; rebuilding: boolean };

/** What the worker stored about the re-embedding, with the two rules applied to every active or candidate row that has a
 *  vector source state. The health line and the panel's view read it here, so they cannot disagree. One difference: a
 *  rebuilding row whose stored count is exactly 0 has no stale line (there is nothing to request) and stays listed in
 *  the view. */
async function embeddingFacts(app: EmbeddingApp): Promise<EmbeddingFacts> {
  const rows = (await app.db.control.query(
    "SELECT e.id, e.active, e.candidate, e.retire_at, e.closed_at FROM embedders e WHERE e.active OR e.candidate OR (e.retire_at > now() AND e.closed_at IS NULL) ORDER BY e.id")).rows as Rows;
  const progress = await readRebuildProgress(app.db.control, app.instanceId, "embed");
  const keys = rows.filter((r) => r.active || r.candidate).map((r) => vectorSourceKey(r.id));
  if (!keys.length) return { rows, progress, sources: [] };
  const states = (await app.db.control.query(
    "SELECT key, value FROM maintenance_state WHERE instance_id = $1 AND key = ANY($2::text[]) ORDER BY key",
    [app.instanceId, keys])).rows as Array<{ key: string; value: Partial<VectorSourceState> | null }>;
  return { rows, progress, sources: states.map((st) => {
    const id = st.key.slice("embedder_source:".length), state = st.value ?? {};
    // rebuilding ends once progress stored after the rebuilding moment shows every chunk of the row covered
    return { id, state, adopted: adoptionShown(state, app.settings), rebuilding: sourceRebuilding(id, state, progress) };
  }) };
}

export async function embeddingIndexCheck(app: EmbeddingApp): Promise<Check> {
  const { rows, progress, sources } = await embeddingFacts(app);
  const result = await indexLine(app, rows, progress, sources);
  const requested = recomputeStaleOn(app.settings);
  const notes: string[] = [];
  for (const { id, state: v, adopted, rebuilding } of sources) {
    if (adopted) notes.push(adoptionText(id, v));
    if (rebuilding && v.stale !== 0) notes.push(sourceText(id, v, rows.some((r) => r.id === id && r.candidate),
      tr(!requested ? H.recomputationNotRequested
        : noProgressAfter(id, v, progress) ? H.recomputationRequestedNoProgress : H.recomputationRequested)));
  }
  if (!notes.length) return result;
  // every note stands whole: the contract sets no length for `detail`, and no reader of the health answer assumes one
  return { ok: result.ok, ...(result.ok ? { level: "warn" as const } : {}),
    detail: `${result.detail}; ${notes.join("; ")}` };
}

/** The stale vectors as the panel shows them: embedder ids (built from the model's name) and counts only — no address, key
 *  or source fingerprint, and of a stop its reason code without the detail. A source whose id does not follow the
 *  identifier rule is not listed. `progress.current` — `to` is returned and the numbers were stored after its
 *  rebuilding moment (`changed_at`): a comparison of two stored times, which does not establish that the vectors were
 *  counted after that moment. `progress.chunks` and `progress.done` are sums over the records databases `open` and
 *  `closed` only (another stored entry is not read); both are null when one of them has no stored entry, its entry has
 *  no counts or more done chunks than chunks (a sum of the others is not the whole), or either sum is too large to be
 *  exact: the two are known together or not at all. */
export interface StaleVectorsView {
  recompute_stale: boolean;
  sources: Array<{ id: string; rebuilding: boolean; stale: number | null; changed_at: string | null; adopted: boolean; adopted_vectors: number | null }>;
  progress: { to: string | null; at: string; current: boolean; chunks: number | null; done: number | null; stop: RebuildStop["reason"] | null } | null;
}

// The rows of maintenance_state are JSON without a schema: only what has the declared shape is passed on.
const moment = (s: unknown): string | null => (contractDateTime(s) ? s : null);
const stopCode = (s: unknown): RebuildStop["reason"] | null => REBUILD_STOP_REASONS.find((r) => r === (s as Partial<RebuildStop> | null)?.reason) ?? null;

/** The same reads and rules as the health line `embedding_index`; the caller refreshes the settings first. */
export async function staleVectorsView(app: EmbeddingApp): Promise<StaleVectorsView> {
  const { rows, progress: p, sources } = await embeddingFacts(app);
  const at = moment(p?.at);
  // the totals are known only when both records databases, `open` and `closed`, have an entry with counts; another
  // stored entry is not read, and an entry with more done chunks than chunks has no counts
  const stored: Partial<Record<string, unknown>> = p?.databases ?? {};
  const entries: unknown[] = REBUILD_DATABASES.map((c) => stored[c]);
  const dbs = entries.every(rebuildDbCounted) ? entries as RebuildDb[] : null;
  // a sum beyond the safe integers is rounded: it is not known either, and then neither total is shown, so that a
  // number of done chunks never stands beside an unknown number of chunks to cover
  const sum = (k: "chunks" | "done"): number | null => (dbs ? dbs.reduce((s, d) => s + d[k], 0) : null);
  const chunks = sum("chunks"), done = sum("done");
  const exact = Number.isSafeInteger(chunks) && Number.isSafeInteger(done);
  // the target only as the id of a registry row read now: a stored string is never passed on as it is
  const to = typeof p?.to === "string" && EMBEDDER_ID_RE.test(p.to) && rows.some((r) => r.id === p.to) ? p.to : null;
  // an id outside the identifier rule (a legacy row) is not listed, and freshness is decided only for a returned target
  const listed = sources.filter((s) => EMBEDDER_ID_RE.test(s.id));
  return {
    recompute_stale: recomputeStaleOn(app.settings),
    sources: listed.filter((s) => s.rebuilding || s.adopted).map(({ id, state, rebuilding, adopted }) => ({
      id, rebuilding, stale: rebuilding ? storedCount(state.stale) : null,
      changed_at: moment(state.changed_at),
      adopted, adopted_vectors: adopted ? storedCount(state.adopted_vectors) : null,
    })),
    progress: p && at ? { to, at, current: to !== null && listed.some((s) => s.id === to && progressAfterChange(s.id, s.state, p)),
      chunks: exact ? chunks : null, done: exact ? done : null, stop: stopCode(p.stop) } : null,
  };
}

type Rows = Array<{ id: string; active: boolean; candidate: boolean; retire_at: string | Date | null; closed_at: string | Date | null }>;

async function indexLine(app: EmbeddingApp, rows: Rows, p: RebuildProgress | null,
  sources: SourceFacts[]): Promise<Check> {
  const active = rows.find((r) => r.active) ?? null, candidate = rows.find((r) => r.candidate) ?? null;
  const retained = rows.find((r) => !r.active && !r.candidate) ?? null;
  const notes: string[] = [];
  if (p?.stop) {
    const text = `${p.stop.reason}: ${p.stop.detail}`;
    if (p.stop.reason === "config" || p.stop.reason === "stalled" || p.stop.reason === "disk") return { ok: false, detail: tr(H.reEmbeddingStopped, { text: text }) };
    notes.push(tr(H.reEmbeddingPaused, { text: text }));
  }
  // the progress describes the target it names; one of another target (an older run), or one stored at or before the
  // target's rebuilding moment, is not shown as its numbers
  const target = candidate ?? active;
  const current = target && !noProgressAfter(target.id, sources.find((s) => s.id === target.id)?.state, p) ? p : null;
  // only the records databases: another stored entry is neither printed nor read for the notes below
  const dbs = current ? Object.entries(current.databases).filter((e): e is [string, RebuildDb] =>
    (REBUILD_DATABASES as readonly string[]).includes(e[0]) && !!e[1]) : [];
  const counts = dbs.map(([cls, d]) => dbLine(cls, d)).join("; ");
  // what a run could still fill, as the worker decides it (embed-backfill.ts, `left`): a chunk that has only stale
  // vectors waits for a request and a chunk of a moving record waits for the move, so neither is work left. The
  // worker asks `not_included === 0` first; the term here gives the same answer, because the worker stores 0 or all
  // chunks of the database there
  const workLeft = dbs.some(([, d]) =>
    d.done + d.parked + d.not_included + (d.waiting ?? 0) + (d.stale ?? 0) < d.chunks);
  if (candidate) notes.unshift(tr(H.reEmbeddingSearchStaysOnUntil, { value: active?.id ?? tr(H.noModelInParentheses), id: candidate.id, value2: counts ? tr(H.countsSuffix, { counts }) : "", value3: active?.id ?? tr(H.keywordSearchOnly) }));
  else if (dbs.some(([, d]) => d.not_included > 0 || d.parked > 0)) notes.unshift(tr(H.chunksNotIncludedOrParked, { counts: counts }));
  // the counts alone: this line names no activity; a pause, a waiting move and a request are said by the notes
  // that know them
  else if (workLeft || dbs.some(([, d]) => d.waiting || d.stale)) notes.unshift(`${active?.id}: ${counts}`);
  // a retained model kept past its retention: the search model lacks some of its vectors and no switch confirmed that
  for (const h of p?.purge_held ?? [])
    notes.push(tr(H.thePreviousModelIsKeptPast, { id: h.id, value: h.chunks ? tr(H.chunksHaveOnlyItsVectorsCount, { count: h.chunks }) : tr(H.thereIsNoSearchModel) }));
  // a candidate whose stored counts show every chunk covered. The switch rule (shared `narrowing`, `switchEmbedder`)
  // asks for a confirmation when chunks of a class the candidate may see are parked. In the stored row an entry with
  // `not_included` 0 and parked chunks is such a class: a class it may not see is stored with all its chunks not
  // included. For chunks not included the rule reads the search model's data policy and its vectors in the records
  // databases, which this check does not read: their count is given and nothing is claimed
  if (candidate && current?.phase === "ready") {
    const parked = dbs.reduce((n, [, d]) => n + (d.not_included === 0 ? d.parked : 0), 0);
    const out = dbs.reduce((n, [, d]) => n + d.not_included, 0);
    if (parked > 0) notes.push(tr(H.switchNeedsConfirmationParked, { id: candidate.id, count: String(parked) }));
    if (out > 0) notes.push(tr(H.chunksNotIncludedForCandidate, { id: candidate.id, count: String(out) }));
  }
  // records whose preparation for search has waited long for a class move (index_held_long): not searchable by
  // meaning until the move settles — the records and the move are on "Unprocessed" and "Class moves"
  const heldLong = dbs.reduce((n, [, d]) => n + (d.held_long ?? 0), 0);
  if (heldLong) notes.push(tr(H.recordsWaitLongForAClassMove, { count: heldLong }));
  if (candidate && current?.truncated) notes.push(tr(H.inputsCutToTheInputLimitCount, { count: current.truncated }));
  // the disk is not guarded while vectors are being added: a visible note, not degraded
  const filling = !!candidate || workLeft;
  const mode = rebuildDiskMode(app.settings);
  if (filling && mode === "skip") notes.push(tr(H.freeSpaceNotCheckedProcessingRebuild));
  else if (filling && mode === "auto" && diskGuardList().length === 0) notes.push(tr(H.freeSpaceNotCheckedTheGateway));
  if (notes.length) return { ok: true, level: "warn", detail: notes.join("; ") };
  if (retained) {
    const until = retained.retire_at ? tr(H.untilDate, { date: new Date(retained.retire_at).toISOString().slice(0, 10) }) : "";
    return { ok: true, detail: tr(H.isTheSearchModelThePrevious, { value: active?.id ?? tr(H.noModel), id: retained.id, until: until }) };
  }
  if (!active) return { ok: true, detail: tr(H.noEmbeddingModelKeywordSearchOnly) };
  return { ok: true, detail: counts ? `${active.id}: ${counts}` : tr(H.noProgressRecorded, { id: active.id }) };
}
