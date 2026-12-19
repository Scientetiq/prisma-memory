// Read-only report of completed document conversions (record type document, conversion status done) whose extraction
// state is ready or absent and whose text contains the fast-scan recognition marker (MASTER_FAST_OCR_NOTE_PG;
// normalizeConverterMarkdown does not cut it). The report includes record and space identifiers, class, trash status
// and flags derived from the record attributes. It does not perform an access check or determine whether the document
// would pass an open-data check.
//
// Records are not changed here. extraction_state = partial withholds the original file from agents for an open record and
// for a closed record with keep_closed_on_findings; other closed records follow their usual access rules; the extracted
// text stays. Output: record ids, class, space (address and
// kind), trash status and the flags; no text, no titles, no file names.
// Run: run-job.ts master_ocr_report (by hand).
import { MASTER_FAST_OCR_NOTE_PG, notReaderRecordSql, type DataClass } from "@memory/shared";
import { recordsDb, type DbCtx } from "../ctx.ts";

export interface MasterOcrRecord {
  id: string; class: DataClass; space_id: string; space: string | null; space_kind: string | null;
  /** Derived from class, `original_closed` and `keep_closed_on_findings`. */
  file_to_agents: boolean;
  /** True when the stored attribute `keep_closed_on_findings` has the text value `true`; a missing attribute gives false. */
  keep_closed_on_findings: boolean;
  in_trash: boolean;
}

export async function masterOcrReport(ctx: DbCtx): Promise<{ total: number; by_class: Record<DataClass, number>; records: MasterOcrRecord[] }> {
  const found: Array<Omit<MasterOcrRecord, "space" | "space_kind">> = [];
  for (const cls of ["open", "closed"] as const) {
    const rows = (await recordsDb(ctx, cls).query(
      `SELECT r.id, r.space_id, r.deleted_at IS NOT NULL AS in_trash,
              COALESCE(r.attrs->>'keep_closed_on_findings', '') = 'true' AS keep_closed,
              COALESCE(r.attrs->>'original_closed', '') = 'true' AS original_closed
         FROM records r JOIN record_content c ON c.record_id = r.id
        WHERE r.type = 'document' AND r.attrs->'conversion'->>'status' = 'done'
          AND COALESCE(r.attrs->'conversion'->>'extraction_state', 'ready') = 'ready'
          AND c.text ~ $1 AND ${notReaderRecordSql("r")}
        ORDER BY r.id`, [MASTER_FAST_OCR_NOTE_PG])).rows;
    for (const r of rows)
      found.push({ id: r.id, class: cls, space_id: r.space_id, in_trash: r.in_trash === true, keep_closed_on_findings: r.keep_closed === true,
                   file_to_agents: !r.original_closed && (cls === "open" || r.keep_closed === true) });
  }
  const spaceIds = [...new Set(found.map((r) => r.space_id))];
  const spaces = new Map<string, { slug: string; kind: string }>(spaceIds.length
    ? (await ctx.db.control.query("SELECT id, slug, kind FROM spaces WHERE id = ANY($1::uuid[])", [spaceIds])).rows.map((s) => [s.id as string, { slug: s.slug as string, kind: s.kind as string }])
    : []);
  const records = found.map((r) => ({ ...r, space: spaces.get(r.space_id)?.slug ?? null, space_kind: spaces.get(r.space_id)?.kind ?? null }));
  return { total: records.length, by_class: { open: records.filter((r) => r.class === "open").length, closed: records.filter((r) => r.class === "closed").length }, records };
}
