// Of a meeting's summary, at most the lines under the actions heading come from cards. An events prompt with
// `summary_actions: events` in its header makes code build the lines under the summary's actions heading from the
// current action cards (with people's corrections). A summary stage that runs after such an events stage puts them
// into the summary it writes. After the events stage they are put into the current summary: a new summary record is
// written only when its text changes, and none when the open check refuses it. Both replace only what follows
// the first line that is the actions heading, up to the next line break followed by "## " (or to the end).
// After the events stage the heading is sought and the lines are written in the words of the stored
// attrs.frame_language when it is the code of an interface language, else in English; the settings are not read for it.
import { ENGLISH_FRAME, frameTextsOf, type DataClass, type FrameTexts } from "@memory/shared";
import { recordsDb, type Ctx, type DbCtx } from "../ctx.ts";
import { loadPromptVersion, replaceActionsSection, summaryActionLines } from "../pipeline/index.ts";
import { replaceDerived, type Rec } from "./common.ts";

export function summaryFromCards(version: unknown): boolean {
  if (typeof version !== "string" || !version) return false;
  try { return loadPromptVersion(version).meta.summary_actions === "events"; } catch { return false; }
}

export const extractedWith = (rec: Pick<Rec, "attrs">): unknown => rec.attrs?.extraction?.prompt;

const num = (v: unknown): number | null => (v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v)) ? Number(v) : null);

export async function cardActionLines(ctx: DbCtx, cls: DataClass, meetingId: string,
                                      words: FrameTexts = ENGLISH_FRAME): Promise<string[]> {
  const rows = (await recordsDb(ctx, cls).query(
    `SELECT title, attrs->'actors' AS actors, attrs->>'due' AS due, locator->>'time_from' AS time_from FROM records
      WHERE parent_id = $1 AND type = 'event' AND event_kind = 'action' AND is_current AND deleted_at IS NULL AND hidden_at IS NULL
      ORDER BY created_at, id`, [meetingId])).rows;
  const cards = rows.map((r) => ({
    title: r.title, actors: Array.isArray(r.actors) ? r.actors : [], due: r.due, time_from: num(r.time_from),
  }));
  return summaryActionLines(cards, words);
}

export async function withCardActions(ctx: DbCtx, cls: DataClass, rec: Pick<Rec, "id" | "attrs">, md: string,
                                      words: FrameTexts = ENGLISH_FRAME): Promise<string> {
  if (!summaryFromCards(extractedWith(rec))) return md;
  return replaceActionsSection(md, await cardActionLines(ctx, cls, rec.id, words), words);
}

/** The meeting's current summary written by the pipeline; undefined — there is none. */
export async function currentSummary(
  ctx: DbCtx, cls: DataClass, meetingId: string): Promise<Record<string, any> | undefined> {
  return (await recordsDb(ctx, cls).query(
    `SELECT r.title, r.summary_line, r.processor, r.attrs, c.text FROM records r JOIN record_content c ON c.record_id = r.id
      WHERE r.parent_id = $1 AND r.type = 'summary' AND r.source_kind = 'pipeline' AND r.is_current AND r.deleted_at IS NULL AND r.hidden_at IS NULL
      ORDER BY r.created_at DESC, r.id LIMIT 1`, [meetingId])).rows[0];
}

export async function rebuildSummaryActions(ctx: Ctx, cls: DataClass, rec: Rec): Promise<boolean> {
  const cur = await currentSummary(ctx, cls, rec.id);
  if (!cur || typeof cur.text !== "string") return false;
  const words = frameTextsOf(cur.attrs?.frame_language);
  const text = replaceActionsSection(cur.text, await cardActionLines(ctx, cls, rec.id, words), words);
  if (text === cur.text) return false;
  const res = await replaceDerived(ctx, rec, "summary", [{
    // the summary stage always stores a title; the English word is only for a stored row without one
    type: "summary", title: cur.title ?? "Summary", text, summaryLine: cur.summary_line ?? null,
    processor: { ...(cur.processor ?? {}), actions_from: "events" }, attrs: cur.attrs ?? {},
  }], { keepWhenRefused: true });
  return res.ids.length > 0;
}
