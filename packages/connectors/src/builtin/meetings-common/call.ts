// The requests of a pull of the meeting kinds, and what an answer means. Two kinds of request:
//
// - A listing page (listPage): a run fails on anything but the expected JSON — 401 and 403 oauth_refused, 404
//   vendor_not_found (Zoom's 404 with code 3301 is an empty listing), 429 rate_limited, 5xx vendor_unavailable, no
//   answer, a time-out, an answer above the cap or a refusal by the client the client's own error, anything else
//   vendor_refused.
// - A request of one meeting's examination (Examination.send): inside the budgets of one meeting (requests, seconds,
//   the bytes of the answers that hold the transcript) and read by the table of the examination: a skip with its
//   reason (Skip), a temporary failure (Temporary), or one of the two that end the run (a ConnectorError
//   `rate_limited` or `oauth_refused`). The seconds are measured by a clock that does not go back (examClock), from
//   the first request to the end of the examination: an answer that arrives after them is a temporary failure (after
//   a 429 or a 401 with the token, which still end the run), and the window treats an examination that ends after
//   them the same way, whatever it reached (Examination.overtime). A request the kind marks optional (Meet's
//   participants) that fails leaves the item to be built without what it asked for, and the time it took is not
//   counted; everything else is, before it and after it. An optional request that is not made because the seconds
//   are spent or nearly so takes nothing out: an examination over its time stays over it.
//
// An error of the client is read by its status first, whatever its code: 429 is that 429 with its Retry-After, and a
// 401 on a request that carried the token is that 401. A stopped run (its signal aborted) comes before both: its error
// is given back as it is, and the runner ends the run as it does for any stop. The token travels in the Authorization
// header only, never in an address: an address about to be asked that holds the run's token, as it is or
// percent-encoded (a download address or a redirect, or a page token the provider gave), is not asked (carriesToken, a
// search on bytes that assumes nothing of the token's characters); a listing page fails the run with vendor_refused, a
// request of an examination is the skip its caller names.
import { tokenSearch, type TokenSearch } from "../../token-search.ts";
import { ConnectorError, retryAfterSec } from "../../sdk/errors.ts";
import type { ConnectorCtx, EgressResponse } from "../../sdk/types.ts";

export const LIST_PAGE_MAX_BYTES = 2_097_152;
export const LIST_TIMEOUT_MS = 15_000;
export const MEETING_REQ_MAX = 120;
export const MEETING_SEC_MAX = 20;
export const TRANSCRIPT_MAX_BYTES = 2_097_152;
/** Characters of a download address and of a page token. */
export const URL_MAX = 2048;
/** The least time-out worth a request: the client would round a smaller one up. */
export const MIN_TIMEOUT_MS = 100;

/**
 * The clock of an examination's seconds, in milliseconds: one that does not go back when the wall clock is set (the
 * process's monotonic clock). Tests replace `now` to control it, and put it back.
 */
export const examClock: { now(): number } = { now: () => performance.now() };

/** The meeting is decided without an item, for this reason. */
export class Skip extends Error {
  constructor(readonly reason: string) {
    super(reason);
    this.name = "Skip";
  }
}

/** The meeting could not be read this time (the default of the examination table). */
export class Temporary extends Error {
  constructor() {
    super("temporary");
    this.name = "Temporary";
  }
}

/** The two errors of an examination that end the run. */
export const endsRun = (e: unknown): e is ConnectorError =>
  e instanceof ConnectorError && (e.code === "rate_limited" || e.code === "oauth_refused");

const bearer = (token: string): Record<string, string> => ({ authorization: `Bearer ${token}` });

/** The status and the raw Retry-After an error of the client carries when it failed after the head of the answer. */
function headOf(e: unknown): { status: number | null; retryAfter: string | null } {
  if (typeof e !== "object" || e === null) return { status: null, retryAfter: null };
  const x = e as { status?: unknown; retryAfter?: unknown };
  return { status: typeof x.status === "number" ? x.status : null, retryAfter: typeof x.retryAfter === "string" ? x.retryAfter : null };
}

const codeOf = (e: unknown): unknown => (typeof e === "object" && e !== null ? (e as { code?: unknown }).code : undefined);

/** A 429 as the run's error, with the seconds of its Retry-After. */
const rateLimited = (raw: string | null | undefined, now: Date): ConnectorError =>
  new ConnectorError("rate_limited", { retryAfterSec: typeof raw === "string" ? retryAfterSec({ headers: { "retry-after": raw } }, now) : null });

/** The run's access token; a pull of these kinds always has one (the runner's start gives it). */
export function tokenOf(ctx: ConnectorCtx<unknown>): string {
  const t = ctx.oauth?.token;
  if (typeof t !== "string" || t === "") throw new ConnectorError("oauth_refused");
  return t;
}

/** The search for a run's token, kept with the run's context only (it goes with it). */
const searchByRun = new WeakMap<object, { token: string; search: TokenSearch }>();

/**
 * Whether a text holds the run's access token, as it is or percent-encoded, wholly or in part, in either case of the
 * hexadecimal digits: the search on bytes of token-search.ts, which assumes nothing of the token's characters and
 * is the one the egress client makes on every address of the run.
 */
export function carriesToken(ctx: ConnectorCtx<unknown>, text: string): boolean {
  const t = ctx.oauth?.token;
  if (typeof t !== "string" || t === "") return false;
  let kept = searchByRun.get(ctx);
  if (kept?.token !== t) {
    kept = { token: t, search: tokenSearch(t) };
    searchByRun.set(ctx, kept);
  }
  return kept.search(text);
}

/** The JSON object of an answer; null when the body is not one. */
export function objectOf(res: EgressResponse): Record<string, unknown> | null {
  let v: unknown;
  try { v = JSON.parse(res.text()); } catch { return null; }
  return typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

/**
 * One listing page: the JSON object of a 2xx, or null for an answer `empty` accepts as an empty listing (Zoom's 404
 * with code 3301). Every other answer and every failure ends the run.
 */
export async function listPage(ctx: ConnectorCtx<unknown>, url: string, o: { empty?: (res: EgressResponse) => boolean } = {}): Promise<Record<string, unknown> | null> {
  const token = tokenOf(ctx);
  // a page token that holds the run's token is not a page token this run sends
  if (carriesToken(ctx, url)) throw new ConnectorError("vendor_refused");
  let res: EgressResponse;
  try {
    res = await ctx.http.request({ method: "GET", url, headers: bearer(token), maxBytes: LIST_PAGE_MAX_BYTES, timeoutMs: LIST_TIMEOUT_MS });
  } catch (e) {
    if (ctx.signal.aborted) throw e;
    const head = headOf(e);
    if (head.status === 429) throw rateLimited(head.retryAfter, ctx.now());
    if (head.status === 401) throw new ConnectorError("oauth_refused");
    throw e;
  }
  const s = res.status;
  if (s === 401 || s === 403) throw new ConnectorError("oauth_refused");
  if (s === 429) throw rateLimited(res.headers["retry-after"], ctx.now());
  if (s >= 500 && s <= 599) throw new ConnectorError("vendor_unavailable", { retryAfterSec: retryAfterSec(res, ctx.now()) });
  if (s === 404) {
    if (o.empty?.(res)) return null;
    throw new ConnectorError("vendor_not_found");
  }
  if (s < 200 || s > 299) throw new ConnectorError("vendor_refused");
  const json = objectOf(res);
  if (!json) throw new ConnectorError("vendor_refused");
  return json;
}

/** One request of an examination: the address, whether it carries the token, whether its body holds the transcript. */
export interface ExamRequest {
  url: string;
  token: boolean;
  transcript: boolean;
  /** For a request that does not hold the transcript: its own cap of bytes. */
  maxBytes?: number;
  /** The skip when the address holds the run's token (default `transcript_unreadable`: a page token outside its rule). */
  carriesToken?: string;
  /**
   * A request whose failure the kind absorbs (Meet's participants: the item is built without names). The time an
   * optional request took is not counted in the examination's seconds when it fails (by the client, after the time
   * left, with an answer that is not the one expected, or by the kind's own reading: optionalFailed); when it is not
   * made (an address that holds the token, the requests or bytes spent, the seconds spent or under MIN_TIMEOUT_MS
   * left), nothing is taken out: neither time of its own nor that of an earlier request.
   */
  optional?: boolean;
}

/** The budgets of one meeting's examination, and its requests. */
export class Examination {
  private requests = 0;
  private bytes = 0;
  private startedAt: number | null = null;
  /** The milliseconds of failed optional requests, not counted in the seconds. */
  private excludedMs = 0;
  /**
   * The duration of the last optional request that was made, until it is known to have failed or another optional
   * request is asked for (made or not: one that is not made sets it to 0, so a later optionalFailed takes nothing).
   */
  private lastOptionalMs = 0;
  constructor(private readonly ctx: ConnectorCtx<unknown>) {}

  /**
   * The milliseconds left of the seconds at `at` on the examination's clock (all of them before the first request):
   * the time since the first request, without that of the optional requests that failed.
   */
  private msLeft(at: number): number {
    return this.startedAt === null ? MEETING_SEC_MAX * 1000 : MEETING_SEC_MAX * 1000 - (at - this.startedAt - this.excludedMs);
  }

  /**
   * The last optional request failed: its time is taken out of the seconds (once; a request that was not made took
   * none). The kind calls this when it cannot use an answer that send and json passed; their own failures call it.
   */
  optionalFailed(): void {
    this.excludedMs += this.lastOptionalMs;
    this.lastOptionalMs = 0;
  }

  /** The temporary failure of a request that was made; an optional one's time is taken out of the seconds. */
  private failed(r: ExamRequest, began: number, at: number): Temporary {
    if (r.optional) {
      this.lastOptionalMs = at - began;
      this.optionalFailed();
    }
    return new Temporary();
  }

  /** What is left of the transcript's bytes. */
  get bytesLeft(): number {
    return TRANSCRIPT_MAX_BYTES - this.bytes;
  }

  /** Whether a text holds the run's access token, as it is or percent-encoded. */
  carriesToken(text: string): boolean {
    return carriesToken(this.ctx, text);
  }

  /**
   * Whether the examination's seconds, counted from its first request without the time of the optional requests that
   * failed, are spent now.
   */
  overtime(): boolean {
    return this.msLeft(examClock.now()) < 0;
  }

  /**
   * The answer to one GET, any status (the caller reads it with `status` or follows a redirect). Before it is sent:
   * an address that holds the run's token is the skip `r.carriesToken`, a spent request or byte budget the skip
   * `transcript_too_large`, seconds that are spent or under 100 ms left a temporary failure (in each, the request is not
   * made: nothing is taken out of the seconds for it, nor for an earlier request). A failure of the client: a 429 or a
   * 401 with the token end the run, `egress_too_large` on a transcript is the skip, anything else is temporary. An
   * answer: a 429 or a 401 with the token end the run; one that arrived after the seconds were spent is a temporary
   * failure. The time of an optional request that fails here is taken out of the seconds.
   */
  async send(r: ExamRequest): Promise<EgressResponse> {
    const ctx = this.ctx;
    ctx.signal.throwIfAborted();
    // before any refusal: an optional request that is not made takes no time, and never an earlier request's
    if (r.optional) this.lastOptionalMs = 0;
    if (carriesToken(ctx, r.url)) throw new Skip(r.carriesToken ?? "transcript_unreadable");
    if (this.requests >= MEETING_REQ_MAX) throw new Skip("transcript_too_large");
    const left = r.transcript ? this.bytesLeft : null;
    if (left !== null && left <= 0) throw new Skip("transcript_too_large");
    const began = examClock.now();
    if (this.startedAt === null) this.startedAt = began;
    const timeoutMs = this.msLeft(began);
    if (timeoutMs < MIN_TIMEOUT_MS) throw new Temporary();
    this.requests += 1;
    let res: EgressResponse;
    try {
      res = await ctx.http.request({
        method: "GET", url: r.url, headers: r.token ? bearer(tokenOf(ctx)) : {}, timeoutMs,
        ...(left !== null ? { maxBytes: left } : r.maxBytes !== undefined ? { maxBytes: r.maxBytes } : {}),
      });
    } catch (e) {
      if (ctx.signal.aborted) throw e;
      const head = headOf(e);
      if (head.status === 429) throw rateLimited(head.retryAfter, ctx.now());
      if (head.status === 401 && r.token) throw new ConnectorError("oauth_refused");
      if (r.transcript && codeOf(e) === "egress_too_large") throw new Skip("transcript_too_large");
      throw this.failed(r, began, r.optional ? examClock.now() : began);
    }
    if (r.transcript) this.bytes += res.body.byteLength;
    if (res.status === 429) throw rateLimited(res.headers["retry-after"], ctx.now());
    if (res.status === 401 && r.token) throw new ConnectorError("oauth_refused");
    const at = examClock.now();
    if (this.msLeft(at) < 0) throw this.failed(r, began, at);
    if (r.optional) this.lastOptionalMs = at - began;
    return res;
  }

  /** The examination table for an answer that is not a redirect being followed: a 2xx passes, anything else throws. */
  static status(res: EgressResponse): void {
    const s = res.status;
    if (s >= 200 && s <= 299) return;
    if (s === 404 || s === 410) throw new Skip("provider_gone");
    if (s >= 400 && s <= 499) throw new Skip("download_refused");
    throw new Temporary();
  }

  /**
   * A 2xx of the examination whose body is a JSON object; another body is `transcript_unreadable`. An optional request
   * whose answer is not that has failed (optionalFailed).
   */
  async json(r: ExamRequest): Promise<Record<string, unknown>> {
    const res = await this.send(r);
    try {
      Examination.status(res);
      const json = objectOf(res);
      if (!json) throw new Skip("transcript_unreadable");
      return json;
    } catch (e) {
      if (r.optional) this.optionalFailed();
      throw e;
    }
  }
}
