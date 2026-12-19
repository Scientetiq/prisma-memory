// Stage timings and the trace of one memory_search call. The trace is an in-process object for
// the debug log and the `trace` option of search(): ids, ranks, scores, counts and timings — never a text, a title or the query.
// No endpoint returns it, and the answer carries no stage timings.
import type { DataClass, RetrievalTuning } from "@memory/shared";

/** Milliseconds per stage. keyword and vector are the wall time of the slowest data class (classes run in parallel). */
export interface SearchTimings { embed: number; keyword: number; vector: number; rerank: number; total: number }

/** One candidate of a list: rank from 1, in the order the index returned it. */
export interface TraceItem { chunk_id: string; record_id: string; rank: number }

/** HNSW parameters the vector query of a class ran with (null: no vector query). */
export interface TraceHnsw { iterative_scan: boolean; ef_search: number; max_scan_tuples: number | null }

export interface ClassTrace {
  class: DataClass;
  keyword: TraceItem[];
  title: TraceItem[];
  vector: TraceItem[];
  vector_failed: boolean;
  hnsw: TraceHnsw | null;
  /** Records after the fusion with their best chunk (null — a record represented by itself) and RRF, best first. */
  fused: Array<{ record_id: string; chunk_id: string | null; rrf: number }>;
  /** Records that passed the final rights check. */
  visible: number;
  timings_ms: { keyword: number; title: number; vector: number };
}

/**
 * Whether the vector part of a search ran — a structured signal for callers that must know it (the search by meaning
 * for agents connected from outside), never read back from the notes. used — a query vector was computed and every
 * vector query ran; no_model — no active embedder, or its connection is switched off or not set up; policy — the data
 * policy did not let the query go to the model for its class; unavailable — the vector part cannot run now for a reason
 * a repeat does not change (the money budget, a registry row or a model that does not match the stored vectors); failed
 * — the model or a vector query failed or timed out; not_asked — the mode has no vector part.
 */
export type VectorUse = "used" | "no_model" | "policy" | "unavailable" | "failed" | "not_asked";

export interface SearchTrace {
  mode: string;
  tuning: RetrievalTuning;
  embedder: { id: string; dims: number } | null;
  /** Whether the vector part ran (VectorUse). */
  vector_use: VectorUse;
  classes: ClassTrace[];
  /** The reranker pool: record ids of the passages sent, and how many candidates stayed outside. */
  pool: { top: string[]; rest: number } | null;
  /**
   * Scores of the reranker per record of the pool. `calibrated` equals `raw`.
   * Tokens are not reported by the reranker: `input_chars` and `tokens_estimate` (chars / 4) measure what was sent.
   */
  rerank: { texts: number; input_chars: number; tokens_estimate: number; calibration: "identity";
            scores: Array<{ record_id: string; raw: number; calibrated: number }> } | null;
  rerank_failed: string | null;
  /** The answer page: record, its chunk, class and final score, in the order returned. */
  chosen: Array<{ record_id: string; chunk_id: string | null; class: DataClass; score: number }>;
  timings_ms: SearchTimings;
}

/**
 * Internal options of search(): `trace` receives the trace of the call (in the process only); `scope` — when
 * the call names `filters.space`, the slug of that space (`me` and `org` resolved; null — not a space the caller reads);
 * `tools` — the tools the key may call (toolsFor): a note names only these; absent — it names none.
 */
export interface SearchOptions { trace?: (trace: SearchTrace) => void; scope?: (slug: string | null) => void; tools?: readonly string[] }

/** Milliseconds since `t0` (performance.now()), to 0.1 ms. */
export function since(t0: number): number {
  return Math.round((performance.now() - t0) * 10) / 10;
}

/** A list of candidates as trace items: ids and ranks only. */
export function traceList(list: ReadonlyArray<{ chunk_id: string; record_id: string }>): TraceItem[] {
  return list.map((c, i) => ({ chunk_id: c.chunk_id, record_id: c.record_id, rank: i + 1 }));
}

export function emptyTrace(mode: string, tuning: RetrievalTuning): SearchTrace {
  return { mode, tuning: { ...tuning }, embedder: null, vector_use: "not_asked", classes: [], pool: null, rerank: null, rerank_failed: null, chosen: [],
           timings_ms: { embed: 0, keyword: 0, vector: 0, rerank: 0, total: 0 } };
}
