// The project mark of a meeting (attrs.project_mark): the organiser's statement that a meeting belongs to a project. It
// feeds the project filter and labels of "Meetings with me" and the preselected project of the form that hands the
// meeting's decisions over; it changes nobody's access — the meeting stays closed in the organiser's personal space.
// Set by the organiser in the workplace (my-meetings.ts setProjectMark) and by the `project` of memory_meeting_upload.
import type { DataClass } from "@memory/shared";
import type { App, Caller } from "../context.ts";
import { readableSpaces, type SpaceAccess } from "../access.ts";
import { audit } from "../audit.ts";

/** A project the caller reads now (active, not archived) by its slug; null for a slug that is absent, archived or not theirs. */
export async function callerProject(app: App, caller: Caller, slug: string): Promise<SpaceAccess | null> {
  return [...(await readableSpaces(app, caller)).values()].find((s) => s.kind === "project" && s.slug === slug) ?? null;
}

export interface MarkedMeeting { id: string; owner_id: string; class: DataClass; source_kind: string | null; source_ref: string | null }

/**
 * Writes the mark (null clears it) on every root version of the meeting of the same organiser and source, in the
 * meeting's class, and journals it. Returns the ids it wrote.
 */
export async function writeProjectMark(app: App, caller: Caller, rec: MarkedMeeting, project: Pick<SpaceAccess, "id" | "slug"> | null): Promise<string[]> {
  const ids = (await app.db.recordsForWrite(rec.class, caller.scope).query(
    `UPDATE records SET attrs = CASE WHEN $3::text IS NULL THEN attrs - 'project_mark' ELSE attrs || jsonb_build_object('project_mark', $3::text) END
      WHERE parent_id IS NULL AND owner_id = $2 AND (id = $1 OR ($4::text IS NOT NULL AND source_kind = $5 AND source_ref = $4)) RETURNING id`,
    [rec.id, rec.owner_id, project?.id ?? null, rec.source_ref ?? null, rec.source_kind])).rows.map((r) => r.id as string);
  await audit(app, caller, { event_type: "write", class: rec.class, record_ids: ids, details: { op: "meeting_project_mark", space: project?.slug ?? null, versions: ids.length } });
  return ids;
}
