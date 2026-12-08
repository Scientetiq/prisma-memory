// Check answers (login-check.md, the Answer section): ok — with person, session or grant; fail — without the
// person's name (refusing a known login hides that the person opted in to external access); retry — one request or all
// (pause, overall limit, directory down) — then with a term.
import type { LoginAnswerPayload } from "@memory/wire/login-inner";

export type Answer = Omit<LoginAnswerPayload, "v">;

export const FAIL: Answer = Object.freeze({ verdict: "fail" }) as Answer;

/** How long to wait before retrying one request (answer retry): as long as the default login step floor. */
export const RETRY_ONE_MS = 1500;
/** Directory down — everyone retries in 30 s. */
export const RETRY_DIRECTORY_MS = 30_000;

const clampMs = (ms: number): number => Math.min(600_000, Math.max(1, Math.ceil(ms)));

export const retryOne = (ms: number = RETRY_ONE_MS): Answer => ({ verdict: "retry", retry_after_ms: clampMs(ms), retry_scope: "one" });
export const retryAll = (ms: number): Answer => ({ verdict: "retry", retry_after_ms: clampMs(ms), retry_scope: "all" });
