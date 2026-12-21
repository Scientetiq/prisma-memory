// The listing of the meeting kinds: days of UTC, the cursor, and the one boundary around a meeting's examination.
//
// A meeting belongs to the UTC day its start lies in. A day is open until the clock — read once, at the start of the
// run — passes its end by CLOSE_SEC; days are worked oldest first, and none later than the clock's. The cursor is the
// JSON string {"v":1,"p":"<date>","a":[marks],"b":[marks]}: `p` the first day not left, `a` the marks of its decided
// meetings, `b` those of the day after; a mark is the first 12 hexadecimal characters of the SHA-256 of a meeting's id.
// Without a cursor the first day is the day of the grant's completion minus FIRST_DAYS.
//
// One day: its listing is read to the end (the kind's `list`, atomic: a failure fails the run and decides nothing);
// its marks are reduced to the meetings it lists; its meetings without a mark are examined in the order of start,
// then id. An item or a skip is yielded and then the cursor with the new mark. A temporary failure or a meeting that is
// not ready is nothing in an open day; past the closing a temporary failure is remembered and skipped
// `provider_unavailable` when the pass ends complete (the kind builds or skips a meeting that is not ready by then).
// The cursor leaves a day only at the end of a complete pass over a day past its closing, after the skips of the
// remembered failures and of the dropped listing entries (at most DROPPED_SKIPS_MAX). When `p` is still open after its
// pass, the day after it is worked the same way with `b`, and the run ends.
//
// The boundary: whatever an examination throws is the meeting's outcome (Skip: a skip with its reason; anything else:
// a temporary failure), except a stopped run (its signal aborted) and the two of call.ts that end the run (429, 401
// with the token): those pass. An examination that ends after its MEETING_SEC_MAX (counted from its first request on
// call.ts's clock, without the time of its optional requests that failed) is a temporary failure, whatever it reached.
// One day's list is held at a time and emptied before the next day is listed.
import { ConnectorError } from "../../sdk/errors.ts";
import type { ConnectorCtx, MeetingItem, PullEvent } from "../../sdk/types.ts";
import { Examination, endsRun, Skip } from "./call.ts";
import { addDays, dayEnd, dayOf, dayStart, instantOf, markOf } from "./fields.ts";

export const FIRST_DAYS = 30;
export const DROPPED_SKIPS_MAX = 100;
export const CLOSE_SEC = 86_400;
export const PART_MAX = 60;
export const PAGES_MAX = 20;
/** Transcripts of one meeting (Zoom files, Meet transcripts), in any state. */
export const FILES_MAX = 8;

const MARK = /^[0-9a-f]{12}$/;

/** A meeting of a day's listing as the kind keeps it: its usable id and start, and whatever else the kind keeps. */
export interface Listed {
  readonly id: string;
  readonly startMs: number;
}

/** A day's listing, read to its last page: the kept meetings (at most PART_MAX) and the number of dropped entries. */
export interface DayListing<M extends Listed> {
  meetings: M[];
  dropped: number;
}

/** How an examination ended without throwing: an item, a skip, or not ready in an open day. */
export type Examined = { item: MeetingItem } | { skip: string } | { wait: true };

export interface WindowSpec<M extends Listed> {
  /** The listing of one day, every page; throws to fail the run. */
  list(day: string): Promise<DayListing<M>>;
  /** One meeting: `closed` — its day is past its closing (a meeting not ready is built from what is finished or skipped). */
  examine(meeting: M, o: { closed: boolean; exam: Examination }): Promise<Examined>;
}

interface Cursor {
  p: string;
  a: Set<string>;
  b: Set<string>;
}

/** The cursor of a run, or `config_invalid` for any text that is not exactly of its form. */
export function parseCursor(text: string): Cursor {
  const bad = (): never => { throw new ConnectorError("config_invalid"); };
  let v: unknown;
  try { v = JSON.parse(text); } catch { return bad(); }
  if (typeof v !== "object" || v === null || Array.isArray(v)) return bad();
  const o = v as Record<string, unknown>;
  const keys = Object.keys(o).sort().join(",");
  if (keys !== "a,b,p,v" || o.v !== 1 || typeof o.p !== "string" || dayStart(o.p) === null) return bad();
  const marks = (x: unknown): Set<string> => {
    if (!Array.isArray(x) || x.length > PART_MAX || !x.every((m) => typeof m === "string" && MARK.test(m))) return bad();
    return new Set(x as string[]);
  };
  return { p: o.p as string, a: marks(o.a), b: marks(o.b) };
}

export const cursorText = (c: Cursor): string => JSON.stringify({ v: 1, p: c.p, a: [...c.a], b: [...c.b] });

/** The first day of a first reading: the day the grant was completed, FIRST_DAYS before. */
function firstDay(ctx: ConnectorCtx<unknown>): string {
  const at = instantOf(ctx.oauth?.grantedAt);
  if (at === null) throw new ConnectorError("oauth_refused");
  return addDays(dayOf(at), -FIRST_DAYS);
}

/** The order of examination: start time, then id. */
const byStart = (x: Listed, y: Listed): number => x.startMs - y.startMs || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0);

/** A pull of a meeting kind: the events of one run from the cursor it was given. */
export async function* runWindow<M extends Listed>(ctx: ConnectorCtx<unknown>, cursor: string | null, spec: WindowSpec<M>): AsyncGenerator<PullEvent> {
  const now = ctx.now().getTime();
  const today = dayOf(now);
  const cur: Cursor = cursor === null ? { p: firstDay(ctx), a: new Set(), b: new Set() } : parseCursor(cursor);
  let last = cursor;
  const changed = (): boolean => cursorText(cur) !== last;
  const save = (): PullEvent => { last = cursorText(cur); return { cursor: last }; };
  const closed = (day: string): boolean => now >= dayEnd(day) + CLOSE_SEC * 1000;

  /** One complete pass over a day with its marks; the remembered failures and the dropped entries of the listing. */
  async function* pass(day: string, marks: Set<string>, isClosed: boolean): AsyncGenerator<PullEvent, { failed: number; dropped: number }> {
    let listing: DayListing<M> | null = await spec.list(day);
    const listed = new Set(listing.meetings.map((m) => markOf(m.id)));
    for (const m of [...marks]) if (!listed.has(m)) marks.delete(m);
    const order = [...listing.meetings].sort(byStart);
    const dropped = listing.dropped;
    // the day's list is the window's alone from here: emptied now, the order above is what is examined
    listing.meetings.length = 0;
    listing = null;
    let failed = 0;
    for (let i = 0; i < order.length; i++) {
      const m = order[i]!;
      const mark = markOf(m.id);
      if (marks.has(mark)) continue;
      let out: Examined | { temporary: true };
      const exam = new Examination(ctx);
      try {
        out = await spec.examine(m, { closed: isClosed, exam });
      } catch (e) {
        if (ctx.signal.aborted || endsRun(e)) throw e;
        out = e instanceof Skip ? { skip: e.reason } : { temporary: true };
      }
      // the seconds of one examination hold through its end, the building of its item included
      if (exam.overtime()) out = { temporary: true };
      if ("item" in out) {
        yield { item: out.item };
        marks.add(mark);
        yield save();
      } else if ("skip" in out) {
        yield { skipped: { reason: out.skip } };
        marks.add(mark);
        yield save();
      } else if (isClosed) failed += 1;     // a temporary failure, or (never by the kinds) a wait past the closing
    }
    order.length = 0;
    return { failed, dropped };
  }

  while (cur.p <= today) {
    const isClosed = closed(cur.p);
    const done = yield* pass(cur.p, cur.a, isClosed);
    if (!isClosed) {
      if (changed()) yield save();
      const next = addDays(cur.p, 1);
      if (next <= today) {
        yield* pass(next, cur.b, closed(next));
        if (changed()) yield save();
      }
      return;
    }
    for (let i = 0; i < done.failed; i++) yield { skipped: { reason: "provider_unavailable" } };
    for (let i = 0; i < Math.min(done.dropped, DROPPED_SKIPS_MAX); i++) yield { skipped: { reason: "field_invalid" } };
    cur.p = addDays(cur.p, 1);
    cur.a = cur.b;
    cur.b = new Set();
    yield save();
  }
}
