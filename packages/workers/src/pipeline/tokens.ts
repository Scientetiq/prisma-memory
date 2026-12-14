/**
 * Memory pipeline · token counters for the chunker.
 *
 * A counter is a pure sync function `str -> int`. The chunker counts with `heuristicTokens` unless it is given another
 * counter; the indexing job (`jobs/indexing.ts`) gives none. `heuristicTokens` matches the reference `heuristic_tokens`
 * bit for bit; `tokenizerCounter` wraps an embedder's tokenizer for a caller that has one.
 */
import { pipelineText } from "./verify.ts";
const { pyLen } = pipelineText.pytext;

/** Token counter: how many tokens a text takes in the embedder. Must be deterministic and synchronous. */
export type TokenCounter = (text: string) => number;

/**
 * One token for every 4 chars, rounded up — a heuristic, not the count of an embedder's tokenizer.
 * Characters are code points (as `len()` in Python), not UTF-16 units: an emoji counts as one char.
 */
export function heuristicTokens(text: string): number {
  return text ? Math.max(1, Math.ceil(pyLen(text) / 4)) : 0;
}

/** Encoding text into token ids WITHOUT special tokens (`add_special_tokens=False` in the reference). */
export type EncodeIds = (text: string) => ArrayLike<number>;

/**
 * Exact counter over the embedder's tokenizer — like the reference `load_hf_counter`. Nothing in the product calls it
 * today: the package has no tokenizer dependency and loads no `tokenizer.json`, and the indexing job counts with
 * `heuristicTokens`. A caller that has a tokenizer passes a synchronous encode function:
 *
 *     const tok = loadTokenizerSomehow("/models/embedder/tokenizer.json");
 *     const counter = tokenizerCounter((text) => tok.encode(text, { addSpecialTokens: false }).ids);
 *     chunkTranscript(segments, counter, params);
 *
 * The function must be synchronous (the chunker calls it in a loop and awaits no promises) and count without special
 * tokens, with the same `tokenizer.json` as the reference (its tests take the path from `MEMORY_TOKENIZER_JSON`). A
 * library with only an async `encode` needs a synchronous wrapper or another tokenizer — the chunker is not rewritten
 * for promises, else it would split from the reference. Empty string — 0 tokens with no tokenizer call, as in the
 * reference.
 */
export function tokenizerCounter(encodeIds: EncodeIds): TokenCounter {
  return (text: string): number => (text ? encodeIds(text).length : 0);
}
