// "Single flight" of a page step by transaction (one password entry — at most one request and one directory
// bind). Pages have no JavaScript: a button cannot be disabled after a click, and the floor holds the answer at least edge.login_step_floor_ms.
// A double click on "Sign in", "Allow", "Disconnect all" (or a form resubmission by the browser) sends a second POST with the same transaction cookie
// and the same CSRF; the browser shows the answer of the SECOND request. Therefore, while the first step of the transaction is in flight (until the end of its floor)
// and REPLAY_MS after:
//   - the same step of the same transaction with the same form fields waits for the first outcome and gets the same answer — status, headers,
//     Set-Cookie (session cookie, new <sign-in>/account transaction), body, the same Location with the same code; there is no second request;
//   - the same step of the same transaction with other fields while the first has not answered — busy() ("try later" or "link
//     is wrong" — the route decides) without a request; once the first has answered — an ordinary new step (a corrected password).
// A "try later" answer (the route marks it once) is joined only while the first has not answered (until the end of its floor):
// after the answer the person clicks again as a new attempt.
// The flight is looked up by the transaction cookie BEFORE the transaction is read from the database: the first step may have deleted it ("Allow" takes the transaction before the
// authorize request, <sign-in>/account issues a new one). So the flight remembers the CSRF and issuer of its transaction, and a repeat is joined only
// if the form passes the same check (parse, Origin, CSRF): another browser never gets someone else's answer. Form fields are kept in memory
// only as an HMAC with the process key, never the password itself. There is one edge-auth process: process memory is enough; the table
// is bounded — on overflow the step runs without joining, it is not refused.
import { linkScope } from "../link-scope.ts";
import { createHmac, randomBytes } from "node:crypto";
import { loginSecretHash } from "@memory/wire/common";
import { cookieSecret, TX_COOKIE } from "../cookies.ts";
import type { Clock } from "../floor.ts";

/** How long after the end of the first step's floor a repeat of the same form gets the same answer, ms. */
export const REPLAY_MS = 2_000;
/** Limit of the flight table (live steps and recent answers). */
export const MAX_FLIGHTS = 20_000;

export type FlightStep = "login" | "consent" | "account" | "account_revoke";

/** An answer that can be given several times. */
interface Frozen { status: number; headers: Array<[string, string]>; cookies: string[]; body: ArrayBuffer | null }

/** The flight's transaction: what to check a repeated form against. */
export interface FlightTx { csrf: Buffer; issuer: string | null }

interface Flight extends FlightTx { fp: string; done: boolean; until: number; res: Promise<Frozen & { once: boolean }> }

/** Answers that are not repeated after the flight ends ("try later"). */
const ONCE = new WeakSet<Response>();

/** Mark an answer: join it only while the first step is in flight, with no replay period after. */
export function once(r: Response): Response {
  ONCE.add(r);
  return r;
}

async function freeze(r: Response): Promise<Frozen & { once: boolean }> {
  const headers = [...r.headers].filter(([k]) => k.toLowerCase() !== "set-cookie");
  return { status: r.status, headers, cookies: r.headers.getSetCookie(), body: r.body === null ? null : await r.arrayBuffer(), once: ONCE.has(r) };
}

function thaw(f: Frozen): Response {
  const h = new Headers(f.headers);
  for (const c of f.cookies) h.append("set-cookie", c);
  return new Response(f.body === null ? null : f.body.slice(0), { status: f.status, headers: h });
}

/** Flight key: SHA-256 of this browser's transaction cookie secret (hex); no cookie or a wrong shape — null. */
export function flightKey(req: Request): string | null {
  const secret = cookieSecret(req.headers.get("cookie"), TX_COOKIE);
  if (!secret) return null;
  try {
    // the link the request came through is part of the key: a repeat under another link's prefix joins nothing
    return `${linkScope().link?.id ?? "-"}:${loginSecretHash(secret).toString("hex")}`;
  } catch {
    return null;
  }
}

export class StepFlights {
  private readonly m = new Map<string, Flight>();
  private readonly key = randomBytes(32);
  private sweptAt = Number.NEGATIVE_INFINITY;

  constructor(private readonly clock: Pick<Clock, "now">, private readonly max = MAX_FLIGHTS) {}

  get size(): number { return this.m.size; }

  /** Fingerprint of the step form fields (HMAC with the process key). */
  fingerprint(fields: ReadonlyArray<string | undefined>): string {
    const h = createHmac("sha256", this.key);
    for (const f of fields) h.update(f === undefined ? "\u0001" : `\u0000${f}\u0000`, "utf8");
    return h.digest("hex");
  }

  /**
   * Before the transaction is read: a live flight of step step for this cookie with the same fields exists and the form passes the check of its transaction
   * (valid) — the same answer; otherwise null: the step runs in the usual order (other fields while the first is in flight — busy in run).
   */
  async join(step: FlightStep, key: string | null, fp: string, valid: (tx: FlightTx) => boolean): Promise<Response | null> {
    if (!key) return null;
    const f = this.live(`${step}:${key}`);
    if (!f || f.fp !== fp || !valid(f)) return null;
    return thaw(await f.res);
  }

  /**
   * A transaction step (the form is already checked against it): join a flight that started while this transaction was being read, or run
   * work. floorUntil — the end of this request's floor: until then (and REPLAY_MS after) a repeat of the same form gets this answer.
   */
  async run(o: { step: FlightStep; key: string; fp: string; floorUntil: number; tx: FlightTx }, work: () => Promise<Response>, busy: () => Response): Promise<Response> {
    const k = `${o.step}:${o.key}`;
    const live = this.live(k);
    if (live) {
      if (live.fp === o.fp) return thaw(await live.res);
      if (!live.done) return busy();
    }
    if (this.m.size >= this.max && !live) return work();
    const f: Flight = { fp: o.fp, csrf: Buffer.from(o.tx.csrf), issuer: o.tx.issuer, done: false, until: o.floorUntil + REPLAY_MS, res: work().then(freeze) };
    this.m.set(k, f);
    let r: Frozen & { once: boolean };
    try {
      r = await f.res;
    } catch (e) {
      // the step failed: those joined to it got the same failure, nothing to replay afterwards
      f.done = true;
      f.until = Number.NEGATIVE_INFINITY;
      throw e;
    }
    f.done = true;
    // "try later" is joined while the first has not answered (until the end of its floor), everything else also REPLAY_MS after
    f.until = r.once ? o.floorUntil : Math.max(f.until, this.clock.now() + REPLAY_MS);
    return thaw(r);
  }

  /** A live flight by key (in flight or within the replay period); once a second — remove finished ones past their period. */
  private live(k: string): Flight | null {
    const now = this.clock.now();
    if (now - this.sweptAt >= 1_000 || this.m.size >= this.max) {
      this.sweptAt = now;
      for (const [key, f] of this.m) if (f.done && now >= f.until) this.m.delete(key);
    }
    const f = this.m.get(k);
    return f && (!f.done || now < f.until) ? f : null;
  }
}
