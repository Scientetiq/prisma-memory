// A document's own date after upload (stage `described`; the pass `document_dates`).
//
// The gateway marks a document whose caller gave no date: attrs.date_source = "upload" (shared document-date.ts). When the
// describe stage finds the document's date in its content (attrs.document_date) — a real day, not after the day of upload in
// the installation's zone — the record and its search fragments take that day (noon in the installation's zone) and the
// mark becomes "content". A date the caller gave carries no mark and is never changed; "content" is never changed either.
//
// Documents saved before the mark existed: the one-time pass documentDatesPass. A document whose date lies within a minute
// of its arrival and which carries no mark is taken for one whose date nobody gave: with a stored attrs.document_date it
// gets the same correction now; still waiting for its describe stage — it gets the mark "upload", so the stage corrects it
// later. Only documents that arrived before the pass first ran: a later one has its own mark (or the caller's date). No
// model call; batches by record id with the cursor in maintenance_state.document_dates; done in both databases — every
// later run reads the state and stops. Counters go to the log, no content.
import { documentDay, instanceTz, log, logText, type DataClass } from "@memory/shared";
import type pg from "pg";
import { recordsDb, type DbCtx } from "../ctx.ts";

/** Which documents a correction may touch: marked by the gateway, or old ones without a mark (the one-time pass). */
export type DateRule = "marked" | "unmarked";

const RULE_SQL: Record<DateRule, string> = {
  marked: "attrs ->> 'date_source' = 'upload'",
  unmarked: "NOT attrs ? 'date_source' AND abs(extract(epoch FROM occurred_at - ingested_at)) < 60",
};

/**
 * The document takes `day` as its date: records.occurred_at and the occurred_at of its fragments — noon of the day in `tz`
 * — and the mark "content". Nothing changes when the rule does not hold now (another mark, a caller's date) or the day is
 * after the day of arrival in `tz`. One statement: the record and its fragments move together.
 */
export async function applyContentDate(db: Pick<pg.Pool, "query">, recordId: string, day: string, tz: string, rule: DateRule): Promise<{ moved: boolean; chunks: number }> {
  const r = (await db.query(
    `WITH r AS (
       UPDATE records SET occurred_at = (($2::date + time '12:00') AT TIME ZONE $3::text), attrs = attrs || jsonb_build_object('date_source', 'content')
        WHERE id = $1 AND type = 'document' AND $2::date <= (ingested_at AT TIME ZONE $3::text)::date AND ${RULE_SQL[rule]}
       RETURNING id, occurred_at),
     c AS (UPDATE chunks SET occurred_at = r.occurred_at FROM r WHERE chunks.record_id = r.id RETURNING 1)
     SELECT (SELECT count(*) FROM r)::int AS records, (SELECT count(*) FROM c)::int AS chunks`, [recordId, day, tz])).rows[0];
  return { moved: Number(r?.records ?? 0) > 0, chunks: Number(r?.chunks ?? 0) };
}

/**
 * After the describe stage wrote attrs.document_date: a document marked "upload" takes the date found in it (the rule
 * above). Called with the record as the stage loaded it; the statement checks the mark again.
 */
export async function contentDateAfterDescribe(ctx: DbCtx, cls: DataClass, rec: { id: string; attrs: Record<string, unknown> | null }, found: unknown): Promise<boolean> {
  const day = documentDay(found);
  if (!day || rec.attrs?.date_source !== "upload") return false;
  const out = await applyContentDate(recordsDb(ctx, cls), rec.id, day, instanceTz(ctx.settings), "marked");
  if (out.moved) log.info("document_date_set", { class: cls, record_id: rec.id, chunks: out.chunks });
  return out.moved;
}

// ---------------------------------------------------------------- the one-time pass

const STATE_KEY = "document_dates";
const BATCH = 200, BATCHES_PER_RUN = 5;

type Cursor = string | "done";
interface DatesState { since: string; cursor: Partial<Record<DataClass, Cursor>>; totals: Counts; done_at?: string }
interface Counts { examined: number; moved: number; chunks: number; marked: number; kept: number }
export interface DocumentDatesResult extends Counts { first: boolean; done: boolean }

const zero = (): Counts => ({ examined: 0, moved: 0, chunks: 0, marked: 0, kept: 0 });
let finished = false;
let running: Promise<DocumentDatesResult> | null = null;

/** One run of the pass (at worker start, every 10 minutes until done, or run-job document_dates). Runs in a process do not overlap. */
export function documentDatesPass(ctx: DbCtx): Promise<DocumentDatesResult> {
  running ??= runPass(ctx).finally(() => { running = null; });
  return running;
}

/** Tests: forget the process-wide «done» (a new sandbox database). */
export function resetDocumentDatesForTests(): void { finished = false; }

async function runPass(ctx: DbCtx): Promise<DocumentDatesResult> {
  const out: DocumentDatesResult = { ...zero(), first: false, done: true };
  if (finished) return out;
  const saved = (await ctx.db.control.query("SELECT value FROM maintenance_state WHERE instance_id = $1 AND key = $2", [ctx.instanceId, STATE_KEY])).rows[0]?.value as DatesState | undefined;
  if (saved?.done_at) { finished = true; return out; }
  const since = saved?.since ?? new Date((await ctx.db.control.query("SELECT now() AS at")).rows[0].at).toISOString();
  const state: DatesState = { since, cursor: { ...saved?.cursor }, totals: { ...zero(), ...saved?.totals } };
  out.first = !saved;
  const save = async (): Promise<void> => {
    await ctx.db.control.query(
      `INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now())
       ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [ctx.instanceId, STATE_KEY, JSON.stringify(state)]);
  };
  const tz = instanceTz(ctx.settings);
  for (const cls of ["open", "closed"] as DataClass[]) {
    const db = recordsDb(ctx, cls);
    try {
      for (let b = 0; b < BATCHES_PER_RUN && state.cursor[cls] !== "done"; b++) {
        const after = state.cursor[cls] ?? null;
        const rows = (await db.query(
          `SELECT r.id, r.attrs ->> 'document_date' AS day,
                  EXISTS (SELECT 1 FROM record_stages s WHERE s.record_id = r.id AND s.stage = 'described' AND s.status NOT IN ('done', 'skipped')) AS waiting
             FROM records r
            WHERE r.type = 'document' AND r.deleted_at IS NULL AND r.is_current AND r.ingested_at < $2::timestamptz
              AND NOT r.attrs ? 'date_source' AND abs(extract(epoch FROM r.occurred_at - r.ingested_at)) < 60
              AND ($1::uuid IS NULL OR r.id > $1::uuid)
            ORDER BY r.id LIMIT ${BATCH}`, [after, since])).rows as Array<{ id: string; day: string | null; waiting: boolean }>;
        const n = zero();
        for (const row of rows) {
          n.examined++;
          const day = documentDay(row.day);
          const moved = day ? await applyContentDate(db, row.id, day, tz, "unmarked") : null;
          if (moved?.moved) { n.moved++; n.chunks += moved.chunks; }
          else if (!day && row.waiting) {
            // its describe stage is still to come: the mark lets the stage set the date it finds
            const m = await db.query("UPDATE records SET attrs = attrs || jsonb_build_object('date_source', 'upload') WHERE id = $1 AND NOT attrs ? 'date_source'", [row.id]);
            if (m.rowCount) n.marked++; else n.kept++;
          } else n.kept++;
          state.cursor[cls] = row.id;
        }
        if (rows.length < BATCH) state.cursor[cls] = "done";
        for (const k of Object.keys(n) as Array<keyof Counts>) { out[k] += n[k]; state.totals[k] += n[k]; }
        await save();
      }
    } catch (e) {
      log.warn("document_dates_failed", { class: cls, error: String(logText(e, "message") ?? e).slice(0, 200) });
    }
    if (state.cursor[cls] !== "done") out.done = false;
  }
  if (out.done) {
    state.done_at = new Date().toISOString();
    await save();
    finished = true;
  }
  if (out.examined || out.first || out.done) log.info("document_dates", { first: out.first, examined: out.examined, moved: out.moved, chunks: out.chunks, marked: out.marked, kept: out.kept, done: out.done });
  return out;
}
