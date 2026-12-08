// Client of sign-in check requests: a request is signed with the edge-auth key and sealed
// to the public key of memory-authcheck from the anchors (request.ts), stored as a login.checks row (NOTIFY wakes the bridge), the answer
// is awaited by LISTEN login_answer for at most edge.login_check_timeout_sec and opened with the key of THIS request. Order:
//   1. no free slots (200 pending) — retry; the password step reserves a slot in advance (reserve), BEFORE the login is
//      looked up among those who opted in: otherwise with full slots an opted-in person would get "try later" and
//      everyone else the generic refusal (an oracle of "who opted in");
//   2. no valid authcheck key or signing key — retry, the "unhealthy" flag (no_key), check_signer_missing
//      {kind: authcheck_key | signer} — which of the two keys is unusable;
//   3. the request write failed — retry (oauth_store_failed {kind: "check"}) and the "unhealthy" flag (store) until the first
//      successful probe write (health poll): only opted-in people can write requests, and without the flag the answers would differ again;
//   4. no answer in time — retry, check_timeout, "unhealthy" for 2 minutes; the untaken request is withdrawn (nobody waits
//      for it: no reason to spend a directory account attempt after the person got "try later");
//   5. the answer does not open with the request key or breaks the contract (ok lacks required fields) — retry,
//      login_answer_bad (high), "unhealthy" for 2 minutes: a foreign, old or forged answer never grants a sign-in;
//   6. retry_scope "all" — "unhealthy" for retry_after_ms (pause, global bind limit, directory unavailable).
// The liveness signal (ping; login-check.md) takes the same path with the common fields PING_COMMON; while it waits for
// an answer it is marked in the flag (stalled — longer than the floor), an ok answer without person fields means the path is live (and clears the retry_all deadline of earlier pings),
// retry of any scope — "unhealthy" until the next ok on a ping (no shorter than retry_after_ms and pingRetryHoldMs), fail or ok with
// person fields — login_answer_bad; not written — store until the next ping is written, oauth_store_failed — on change.
// At most one ping at a time.
// The edge NEVER repeats a password check by itself: one password entry — at most one request and one directory bind
// (a repeat of the same form is joined by routes/flights.ts). The answer key is wiped on any outcome.
import { randomBytes, randomUUID } from "node:crypto";
import type { EdgeEvents } from "@memory/edge-core";
import type { EdgeAnchors } from "@memory/wire/common";
import { LoginWireError, openAnswer, pickAuthcheckKey, type EdgeAuthSigner, type LoginAnswerPayload, type SealedRequest } from "@memory/wire/login-edge";
import { pingRetryHoldMs, type CheckHealth } from "./health.ts";
import type { PendingChecks, Waiter } from "./pending.ts";
import { sealCheck, type CheckCommon, type CheckRequest } from "./request.ts";
import { chooseSigner } from "./signer.ts";
import type { CheckStore } from "./store.ts";

export type CheckResult =
  | { verdict: "ok"; answer: LoginAnswerPayload }
  | { verdict: "fail"; answer: LoginAnswerPayload }
  /** why — for the step log, not for the person */
  | { verdict: "retry"; why: "pending_full" | "no_key" | "store" | "timeout" | "answer_bad" | "answer" | "closed" | "payload" };

/** A waiting slot reserved in advance (the password step — before the login lookup among opted-in people). release — if no request follows. */
export interface CheckSlot { id: string; waiter: Waiter; release(): void }

/** Common fields of the liveness signal: service fields, memory-authcheck does not compare them with the anchors (login-check.md). */
export const PING_COMMON: Omit<CheckCommon, "txId"> = { clientId: "edge-auth", ip: "127.0.0.1", host: "localhost" };

/** Which key is unusable: encryption (memory-authcheck in the anchors) or request signing (service key directory and anchors). */
export type KeyProblem = "authcheck_key" | "signer";

export interface CheckClientDeps {
  store: CheckStore;
  pending: PendingChecks;
  health: CheckHealth;
  events: Pick<EdgeEvents, "emit">;
  anchors: Pick<EdgeAnchors, "authcheck_keys" | "edge_auth_sign_keys">;
  signers: readonly EdgeAuthSigner[];
  /** how many signing key files in the directory have a wrong format (for the check_signer_missing event) */
  badSigners?: number;
  /**
   * Sign-in is on (the edge is enabled from inside and edge.login_enabled): the check_signer_missing event only then. On a
   * dark start keys may be missing by plan, an alarm would be noise. Absent — treated as on.
   */
  loginOn?: () => boolean;
  now(): number;
  uuid?: () => string;
}

/**
 * The ok answer has what was asked for: for sign-in — person and session, for account — person, for authorize — a grant,
 * for the code step — a ticket and the next step password (a code answer has no person).
 */
function okComplete(r: CheckRequest, a: LoginAnswerPayload): boolean {
  if (r.kind === "ping") return a.person_id === undefined && a.session === undefined && a.grant_id === undefined && a.ticket === undefined;
  if (r.kind === "code") return a.next === "password" && typeof a.ticket === "string";
  if (r.kind === "authorize") return typeof a.grant_id === "string" && typeof a.person_id === "string";
  if (r.kind === "password" && r.purpose === "account") return typeof a.person_id === "string";
  return typeof a.person_id === "string" && !!a.session;
}

export class CheckClient {
  /** Which key loss was already reported (report again when the key came back and was lost again, or another was lost) */
  private reported: KeyProblem | null = null;
  /** a liveness signal is in progress (at most one at a time) */
  private pinging = false;

  constructor(private readonly d: CheckClientDeps) {
    d.health.attachPinger((ms) => this.ping(ms));
  }

  /** Liveness signal: one ping request; one already in progress — null without a new one. Outcome as for submit. */
  async ping(timeoutMs: number): Promise<CheckResult | null> {
    if (this.pinging) return null;
    this.pinging = true;
    try {
      return await this.submit({ kind: "ping" }, { ...PING_COMMON, txId: `ping-${randomBytes(12).toString("base64url")}` }, timeoutMs);
    } finally {
      this.pinging = false;
    }
  }

  /** Reserve a waiting slot in advance; no slots or the process is closing — null ("try later" for any login). */
  reserve(): CheckSlot | null {
    const id = (this.d.uuid ?? randomUUID)();
    const waiter = this.d.pending.reserve(id);
    return waiter ? { id, waiter, release: () => waiter.done() } : null;
  }

  /** Send a request and wait for the answer; timeoutMs — edge.login_check_timeout_sec; slot — a slot reserved in advance. */
  async submit(request: CheckRequest, common: CheckCommon, timeoutMs: number, slot?: CheckSlot): Promise<CheckResult> {
    const { d } = this;
    const own = slot ?? this.reserve();
    if (!own) return { verdict: "retry", why: "pending_full" };
    const { id, waiter } = own;
    const ping = request.kind === "ping";
    let sealed: SealedRequest | null = null;
    try {
      try {
        sealed = sealCheck({ anchors: d.anchors, signers: d.signers, id, request, common, now: d.now() });
      } catch (e) {
        if (e instanceof LoginWireError) return { verdict: "retry", why: "payload" };
        throw e;
      }
      if (!sealed) {
        this.noteKeys(this.keyProblem());
        return { verdict: "retry", why: "no_key" };
      }
      try {
        await d.store.insertCheck(id, sealed.kind, sealed.blob);
      } catch {
        if (ping) {
          // the edge database does not accept ping (no kind 7, read only): flag until a ping write succeeds, event on change
          if (d.health.notePingStoreFailure()) d.events.emit("error", "oauth_store_failed", { kind: "check" });
        } else {
          d.health.noteStoreFailure();
          d.events.emit("error", "oauth_store_failed", { kind: "check" });
        }
        return { verdict: "retry", why: "store" };
      }
      if (ping) d.health.pingSent();
      const blob = await this.awaitAnswer(id, waiter, timeoutMs);
      if (blob === "closed") {
        await this.withdraw(id);
        return { verdict: "retry", why: "closed" };
      }
      if (!blob) {
        d.health.noteTimeout();
        d.events.emit("info", "check_timeout", { kind: request.kind });
        await this.withdraw(id);
        return { verdict: "retry", why: "timeout" };
      }
      let answer: LoginAnswerPayload;
      try {
        answer = openAnswer(sealed.pending, blob);
      } catch {
        return this.bad("open");
      }
      if (answer.verdict === "ok" && !okComplete(request, answer)) return this.bad("fields");
      if (ping && answer.verdict === "fail") return this.bad("fields");
      if (answer.verdict === "retry") {
        if (ping) d.health.retryAll(Math.max(answer.retry_after_ms ?? 1, pingRetryHoldMs(timeoutMs)), "ping");
        else if (answer.retry_scope === "all") d.health.retryAll(answer.retry_after_ms ?? 1);
        return { verdict: "retry", why: "answer" };
      }
      if (ping) d.health.pingOk();
      return answer.verdict === "ok" ? { verdict: "ok", answer } : { verdict: "fail", answer };
    } finally {
      if (ping) d.health.pingDone();
      waiter.done();
      sealed?.pending.key.fill(0);
    }
  }

  /** Withdraw a request nobody waits for any more if the bridge has not taken it yet (a taken one cannot be returned). A failure does not matter. */
  private async withdraw(id: string): Promise<void> {
    try {
      await this.d.store.withdrawCheck(id);
    } catch { /* the cleanup removes it within 30 s */ }
  }

  /**
   * Whether a request can be sealed and signed now (an authcheck key with not_after in the future and a signing key from
   * the service key directory matching the anchors). Polled once a second (with the queue): a key may expire at runtime.
   */
  keysReady(): boolean {
    const problem = this.keyProblem();
    this.noteKeys(problem);
    return problem === null;
  }

  /** Which key is unusable now (the authcheck key first), or null. */
  private keyProblem(): KeyProblem | null {
    const now = this.d.now();
    try {
      pickAuthcheckKey(this.d.anchors.authcheck_keys, now);
    } catch (e) {
      if (!(e instanceof LoginWireError)) throw e;
      return "authcheck_key";
    }
    return chooseSigner(this.d.anchors, this.d.signers, now) ? null : "signer";
  }

  /**
   * The "no key" flag lives in the check health; the event check_signer_missing — once per loss and only while sign-in is
   * on (sign-in switched on without a key — the event at the next poll), with kind: which key is unusable (the on-call
   * engineer looks either for the authcheck key in the anchors or for the edge-auth-sign key in the service key directory).
   */
  private noteKeys(problem: KeyProblem | null): void {
    this.d.health.noKey(problem !== null);
    if (!problem) {
      this.reported = null;
      return;
    }
    if (this.reported === problem || !(this.d.loginOn?.() ?? true)) return;
    this.reported = problem;
    this.d.events.emit("warn", "check_signer_missing", { kind: problem, count: problem === "signer" ? this.d.badSigners ?? 0 : 0 });
  }

  private bad(reason: "open" | "fields"): CheckResult {
    this.d.health.noteBadAnswer();
    this.d.events.emit("error", "login_answer_bad", { reason });
    return { verdict: "retry", why: "answer_bad" };
  }

  /** Wait for the wake-up and read the answer row; a false wake-up — wait on until the deadline; at the deadline — read once more. */
  private async awaitAnswer(id: string, waiter: { wait(ms: number): Promise<string> }, timeoutMs: number): Promise<Buffer | null | "closed"> {
    const deadline = this.d.now() + timeoutMs;
    for (;;) {
      const why = await waiter.wait(deadline - this.d.now());
      if (why === "closed") return "closed";
      let blob: Buffer | null = null;
      try {
        blob = await this.d.store.checkAnswer(id);
      } catch {
        blob = null;
      }
      if (blob) return blob;
      if (why === "timeout" || this.d.now() >= deadline) return null;
    }
  }
}
