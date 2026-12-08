// Common parts of the service's second-factor methods: dependencies, the code check result and setup errors. The
// check result is more detailed than a plain verify(): the login step needs the level (app code
// or recovery code) and whether login is locked, and the workplace — until what time.
import type pg from "pg";
import type { CheckContext, EnrollConfirmResult, FactorProvider } from "@memory/shared/factor";
import type { KeyedMutex } from "../budget/lock.ts";
import type { Logger } from "../log.ts";
import type { FactorConfig } from "./config.ts";
import type { MfaKeys } from "./keys.ts";

export interface FactorDeps {
  /** control DB under role memory_authcheck */
  db: pg.Pool;
  instanceId: string;
  keys: MfaKeys;
  /** factor settings for now (factorConfig over AuthcheckSettings) */
  config: () => FactorConfig;
  log: Logger;
  /** randomness source for secrets and codes (checks); in work — randomBytes */
  random?: (n: number) => Buffer;
  /**
   * in-process queue of the code budget — service-wide (Core.mutex): one account's checks wait without
   * a pool connection; none — its own
   */
  mutex?: KeyedMutex;
  /** wait for the code budget row in the DB, ms (default budget.ts CODE_LOCK_WAIT_MS) */
  codeLockWaitMs?: number;
  /**
   * The outside account key of a person when a code check of scope edge carries none (people.ts accountKey by the
   * variant): with a directory — the AD link's objectGUID or null; without one — the derived outside key, never the
   * person id. None given — the AD link (adGuidOf), as before.
   */
  accountKey?: (q: Pick<pg.Pool, "query">, personId: string) => Promise<string | null>;
}

/**
 * Second-factor code check result:
 *   ok           — right; level — what confirmed it; recoveryLeft — how many recovery codes remain (after a recovery
 *                  code — already without it);
 *   bad          — wrong code, counted in the budget (login answers fail, no binding);
 *   locked       — code login locked until lockedUntil (code not checked);
 *   not_enrolled — the person has no active factor (not counted);
 *   unavailable  — the method is down now: no key, the secret did not open (not counted; login answers retry).
 */
export type CodeCheck =
  | { ok: true; level: "totp" | "recovery"; recoveryLeft: number }
  | { ok: false; reason: "bad" | "not_enrolled" | "unavailable" }
  | { ok: false; reason: "locked"; lockedUntil: string };

/** A method with a detailed code check — what registry.ts returns. */
export interface CheckingProvider extends FactorProvider {
  /**
   * conn — the caller's connection (e.g. the code step under the account lock withAccountLock): then the check runs
   * on it with no second pool connection. The connection is not in an open transaction.
   */
  check(personId: string, input: { code: string }, ctx: CheckContext, conn?: pg.PoolClient): Promise<CodeCheck>;
}

/**
 * Setup refusal: factor_unavailable — code in contracts/edge/error-codes.json (section 1f); person_unknown —
 * no person or an inactive one (socket answer 404 not_found, factorErrorAnswer).
 */
export class FactorError extends Error {
  constructor(readonly code: "factor_unavailable" | "person_unknown") {
    super(code === "factor_unavailable" ? "second factor unavailable: no keys" : "no such person or the person is inactive");
    this.name = "FactorError";
  }
}

/** Code check result → login answer (contracts/edge/login-check.md): unavailable — retry, anything else — fail. */
export function answerVerdict(r: CodeCheck | "ok" | "bad" | "unavailable"): "ok" | "fail" | "retry" {
  if (r === "ok") return "ok";
  if (r === "bad") return "fail";
  if (r === "unavailable") return "retry";
  if (r.ok) return "ok";
  return r.reason === "unavailable" ? "retry" : "fail";
}

/** memory-authcheck socket reply (contracts/edge/authcheck-socket.yaml): HTTP code, body. */
export interface SocketAnswer { status: 200 | 404 | 503; body: Record<string, unknown> }

/**
 * Setup confirm result → answer of /v1/factor/enroll/confirm (schema EnrollConfirm): {ok: true, recovery_codes} or
 * {ok: false, reason: bad_code | expired | locked}; «unavailable» (no key, secret did not open, row busy) — 503
 * factor_unavailable. replaced is not in the answer: the enroll flow picks factor_enrolled or factor_replaced by it.
 */
export function enrollConfirmAnswer(r: EnrollConfirmResult): SocketAnswer {
  if (r.ok) return { status: 200, body: { ok: true, recovery_codes: [...r.recoveryCodes] } };
  if (r.reason === "unavailable") return { status: 503, body: { code: "factor_unavailable" } };
  return { status: 200, body: { ok: false, reason: r.reason } };
}

/** Setup refusal → socket answer: factor_unavailable — 503 (Unavailable); person_unknown — 404 not_found. */
export function factorErrorAnswer(e: FactorError): SocketAnswer {
  return e.code === "factor_unavailable" ? { status: 503, body: { code: "factor_unavailable" } } : { status: 404, body: { code: "not_found" } };
}
