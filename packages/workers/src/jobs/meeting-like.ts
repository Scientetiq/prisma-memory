// The meeting-like mark of a document (attrs.meeting_like, shared pipeline-text/meeting-like.ts): the describe stage
// writes it from the whole stored text and the document kind it found (the model call sees a bounded head; the line
// detector sees all of it), and the one-time pass meetingLikePass marks the documents described before the mark existed —
// the same detector and the stored doc_type, no model call. The gateway offers the owner of a marked document to save it
// as a meeting; the mark itself changes nothing else.
//
// The pass: current root documents whose describe stage is done and whose mark is absent or of an older detector (it
// writes a mark only on a document that qualifies: a write of attrs republishes an open record externally); batches
// by record id with the cursor in maintenance_state.meeting_like; done in both databases — every later run reads the state
// and stops. A second run, or a run over documents the stage already marked, changes nothing. Counters go to the log, no
// content.
import { log, logText, pipelineText, type DataClass } from "@memory/shared";
import type pg from "pg";
import { recordsDb, type DbCtx } from "../ctx.ts";

const { meetingLikeMark, MEETING_LIKE_DETECTOR } = pipelineText;

/**
 * The pass writes the mark of one document only when it is like a meeting: every write of attrs republishes an open
 * record to the external copy, and a document without a mark offers nothing — the same as kind null. Returns the kind.
 */
export async function writeMeetingLike(db: Pick<pg.Pool, "query">, recordId: string, text: string, docType: unknown): Promise<string | null> {
  const mark = meetingLikeMark(text, docType);
  if (mark.kind) await db.query("UPDATE records SET attrs = attrs || jsonb_build_object('meeting_like', $2::jsonb) WHERE id = $1 AND type = 'document'", [recordId, JSON.stringify(mark)]);
  return mark.kind;
}

// ---------------------------------------------------------------- the one-time pass

const STATE_KEY = "meeting_like";
const BATCH = 50, BATCHES_PER_RUN = 10;

type Cursor = string | "done";
interface LikeState { detector: number; cursor: Partial<Record<DataClass, Cursor>>; totals: Counts; done_at?: string }
interface Counts { examined: number; transcript: number; minutes: number; none: number }
export interface MeetingLikeResult extends Counts { first: boolean; done: boolean }

const zero = (): Counts => ({ examined: 0, transcript: 0, minutes: 0, none: 0 });
let finished = false;
let running: Promise<MeetingLikeResult> | null = null;

/** One run of the pass (at worker start, every 10 minutes until done, or run-job meeting_like). Runs in a process do not overlap. */
export function meetingLikePass(ctx: DbCtx): Promise<MeetingLikeResult> {
  running ??= runPass(ctx).finally(() => { running = null; });
  return running;
}

/** Tests: forget the process-wide «done» (a new sandbox database). */
export function resetMeetingLikeForTests(): void { finished = false; }

async function runPass(ctx: DbCtx): Promise<MeetingLikeResult> {
  const out: MeetingLikeResult = { ...zero(), first: false, done: true };
  if (finished) return out;
  const saved = (await ctx.db.control.query("SELECT value FROM maintenance_state WHERE instance_id = $1 AND key = $2", [ctx.instanceId, STATE_KEY])).rows[0]?.value as LikeState | undefined;
  const same = saved?.detector === MEETING_LIKE_DETECTOR;
  if (same && saved?.done_at) { finished = true; return out; }
  // a new detector version starts the pass again from the first record
  const state: LikeState = { detector: MEETING_LIKE_DETECTOR, cursor: same ? { ...saved?.cursor } : {}, totals: { ...zero(), ...(same ? saved?.totals : {}) } };
  out.first = !same;
  const save = async (): Promise<void> => {
    await ctx.db.control.query(
      `INSERT INTO maintenance_state (instance_id, key, value, updated_at) VALUES ($1, $2, $3::jsonb, now())
       ON CONFLICT (instance_id, key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [ctx.instanceId, STATE_KEY, JSON.stringify(state)]);
  };
  for (const cls of ["open", "closed"] as DataClass[]) {
    const db = recordsDb(ctx, cls);
    try {
      for (let b = 0; b < BATCHES_PER_RUN && state.cursor[cls] !== "done"; b++) {
        const after = state.cursor[cls] ?? null;
        const ids = (await db.query(
          `SELECT r.id FROM records r
            WHERE r.type = 'document' AND r.parent_id IS NULL AND r.deleted_at IS NULL AND r.is_current
              AND ($1::uuid IS NULL OR r.id > $1::uuid)
            ORDER BY r.id LIMIT ${BATCH}`, [after])).rows.map((x) => x.id as string);
        const n = zero();
        for (const id of ids) {
          state.cursor[cls] = id;
          // the stage marks what it describes later; a mark of this detector is already the answer
          const row = (await db.query(
            `SELECT r.attrs ->> 'doc_type' AS doc_type, c.text
               FROM records r JOIN record_content c ON c.record_id = r.id
              WHERE r.id = $1 AND COALESCE((r.attrs -> 'meeting_like' ->> 'detector')::int, 0) < $2
                AND EXISTS (SELECT 1 FROM record_stages s WHERE s.record_id = r.id AND s.stage = 'described' AND s.status = 'done')`,
            [id, MEETING_LIKE_DETECTOR])).rows[0] as { doc_type: string | null; text: string | null } | undefined;
          if (!row) continue;
          n.examined++;
          const kind = await writeMeetingLike(db, id, row.text ?? "", row.doc_type);
          if (kind === "transcript") n.transcript++; else if (kind === "minutes") n.minutes++; else n.none++;
        }
        if (ids.length < BATCH) state.cursor[cls] = "done";
        for (const k of Object.keys(n) as Array<keyof Counts>) { out[k] += n[k]; state.totals[k] += n[k]; }
        await save();
      }
    } catch (e) {
      log.warn("meeting_like_failed", { class: cls, error: String(logText(e, "message") ?? e).slice(0, 200) });
    }
    if (state.cursor[cls] !== "done") out.done = false;
  }
  if (out.done) {
    state.done_at = new Date().toISOString();
    await save();
    finished = true;
  }
  if (out.examined || out.first || out.done) log.info("meeting_like", { first: out.first, examined: out.examined, transcript: out.transcript, minutes: out.minutes, none: out.none, done: out.done });
  return out;
}
