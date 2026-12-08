// Result order of memory_search at the edge, the same as the gateway's without a reranker (packages/gateway/src/ranking.ts,
// finalScores): the score is RRF (k = 60) over full-text chunks and title matches, and the boosts (confirmed, own,
// title match, freshness, current space) only break ties, by at most one RRF step. Multipliers of shared company
// knowledge (O) and summaries (D) are absent at the edge: what is held out of results is not exported, no summary reordering.
// The recent mode: by event time, newest first.

export const RRF_K = 60;
export const CANDIDATES = 150;
export const TITLE_CANDIDATES = 50;
export const RECENT_CANDIDATES = 400;
export const RRF_TIE_STEP = 1 / ((RRF_K + CANDIDATES) * (RRF_K + CANDIDATES + 1));
/** The gateway's default search.boosts (the setting does not reach the edge). */
export const DEFAULT_BOOSTS: Readonly<Record<string, number>> = { confirmed: 1.1, own_space: 1.05, title_match: 1.15, recency_weight: 0.1, recency_half_life_days: 180 };
/** search.current_space_boost by default. */
export const CURRENT_SPACE_BOOST = 1.2;

export interface Rankable {
  rec: { owner_id: string; title: string | null; confirmed: boolean; occurred_at: Date | string };
  rrf: number;
  score: number;
  inCurrent?: boolean;
}

export function generic(s: Rankable, b: Readonly<Record<string, number>>, words: readonly string[], me: string | null, nowMs: number): number {
  let m = 1;
  if (s.rec.confirmed) m *= b.confirmed ?? 1;
  if (s.rec.owner_id === me) m *= b.own_space ?? 1;
  const title = (s.rec.title ?? "").toLowerCase();
  if (words.some((w) => title.includes(w))) m *= b.title_match ?? 1;
  const ageDays = (nowMs - new Date(s.rec.occurred_at).getTime()) / 86_400_000;
  m *= 1 + (b.recency_weight ?? 0) * Math.pow(0.5, Math.max(0, ageDays) / (b.recency_half_life_days ?? 180));
  return m;
}

export const maxGeneric = (b: Readonly<Record<string, number>>): number =>
  (b.confirmed ?? 1) * (b.own_space ?? 1) * (b.title_match ?? 1) * (1 + (b.recency_weight ?? 0));

/** Query words for the title boost: as at the gateway, letters, digits and hyphen, at least 4 long. */
export const titleWords = (query: string | undefined): string[] => (query ?? "").toLowerCase().split(/[^\p{L}\p{N}-]+/u).filter((w) => w.length >= 4);

/** Final scores and order; the source objects do not change. */
export function finalScores<T extends Rankable>(scored: readonly T[], o: { mode: string; words: readonly string[]; me: string | null; nowMs: number; boost: number; boosts?: Readonly<Record<string, number>> }): T[] {
  const out = scored.map((s) => ({ ...s })).sort((x, y) => y.rrf - x.rrf);
  if (o.mode === "recent") return out.sort((x, y) => new Date(y.rec.occurred_at).getTime() - new Date(x.rec.occurred_at).getTime());
  const b = o.boosts ?? DEFAULT_BOOSTS;
  const boost = Math.max(1, Math.min(3, o.boost));
  const factor = (s: T): number => generic(s, b, o.words, o.me, o.nowMs) * (s.inCurrent ? boost : 1);
  const maxFactor = maxGeneric(b) * boost;
  for (const s of out) s.score = s.rrf + RRF_TIE_STEP * 0.999 * Math.max(0, Math.min(1, (factor(s) - 1) / Math.max(1e-9, maxFactor - 1)));
  return out.sort((x, y) => y.score - x.score);
}
