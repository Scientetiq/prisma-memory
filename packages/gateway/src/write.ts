import { createHash } from "node:crypto";
import { connectionExpiryWarning } from "./oauth.ts";
// Writing: memory_remember, memory_upload, memory_process_now and memory_me.
// A write without a space goes into the personal one, never into a shared one.
import { acceptedFormatsList, archivedDenied, binder, classDenied, CLOUD_AGENT_BASE_SETTING, CONVERSION_ROUTE_OFFICE, CONVERTER_FAST_PROFILE, CONVERTER_OFFICE_TEST_HOOK, converterConfigured as converterConfiguredBySettings, converterFormatsNeedCaps, convertibleFormats, convertibleMime, decodeVariants, legacyScanCharsetsOf, legacyCharsetOf,
         declaredTextLooksLikeDocument, CHAIN_HEAD, isShowcaseLogin, isTestDomainLogin, readConverterGate, recordText, sniffDocument, sniffRefusalText, textCharset, type ConverterCaps, type ConverterFormat, type UploadFormat, inProgress, invalid, jsonTextVariants, log, MemoryError, notFound, openCheckAdvice, openCheckSentence, openCheckWhy, visibleSql,
         newId, parseOpenCheckFallback, pendingConversionMark, publicBaseUrl, tooLarge, recordPath, checkDerivation, instanceTz, showAnywayPath, showAnywayWhere, versionPendingOf, type DataClass, type Derivation, type DerivedKind, type OpenCheckFallback,
         type OpenCheckView, logText, uploadAction, documentDayInstant, dayNotAfter, frontMatterDay, type DateSource } from "@memory/shared";
import type { App, Caller, PersonRow } from "./context.ts";
import { archivedWithRecords, canWrite, locate, readableSpaces, resolveSpace, serviceWriteSpace, spaceArchived, type SpaceAccess, type SpaceKind } from "./access.ts";
import { classAllowed, hiddenClosedSql, listingSpec, recordVisible, SPACE_SCOPE_SQL } from "./visibility.ts";
import { heldIds, orgSpace } from "./org-hold.ts";
import { admitRecord, checkDomains, checkEntityList, checkText, createRecord, keepClosedHere, markViewFor, originalKey, parseWhen, queueOf, resolveEntities, SERVICE_SPACE_ONLY, sourceHash, stagesOf,
         uploadHashes, type NewRecord, type StageView } from "./records.ts";
import { audit, recentActions } from "./audit.ts";
import { recordPageLink, workplaceUrl, workplaceWhere } from "./workplace.ts";
import { personKeyWarning } from "./key-expiry.ts";
import { guardOpen, moveUnchecked, openCheckOutcome, refuseOpen, treeTexts } from "./open-check.ts";
import { keyCanSave, keyHasTool } from "./key-tools.ts";
import { shortDescription } from "./spaces.ts";
import { extendedOpenGate, JOURNAL_TAIL, MARKED_TAIL, markEvent, openWriteLine, openWriteMode, type ExtendedMark, type OpenWriteMode } from "./extended-open.ts";
import { chainEnds, derivationGate, linkActorOf, linkDerived, LINKS_PARTIAL_NOTE, loadSources } from "./derivation.ts";
import { derivedRepeatKey, sameFileKey, sameRecordKey, underControlLock, withKeyLock } from "./control-lock.ts";
import { meProfile, rememberProfile } from "./profile.ts";
import { meGuidePaths } from "./space-guide.ts";
import { isExternal } from "./channel.ts";
import { meText, type McpTexts, type MeFirstMinute, type MeView } from "@memory/mcp-core";
import { meFirstMinuteView, recentNotes, recentNotesView } from "./me-first-minute.ts";
import { textsOf } from "./mcp-texts.ts";
import { checkDiskForUpload, withUploadDaily } from "./limits.ts";
import { documentEstimate, intakeLane, type IntakeLane } from "./intake-lane.ts";
import { humanOpenDefault } from "./upload-default.ts";
import { uploadDefaultText } from "./upload-default.messages.ts";
import { chainFacts, markVersionRetried, olderVersionHit, olderVersionNote, sameBytes, uploadVersion } from "./doc-versions.ts";
import { docVersionText } from "./doc-versions.messages.ts";
import { originalPut } from "./original-storage.ts";
import { originalNote, originalRefusal } from "./original-storage.messages.ts";
import { WORKPLACE_REQUEST } from "./messages/workplace-requests.ts";
import { tr } from "@memory/i18n/context";
import { cmp, nf } from "@memory/shared";

const TEXT_MIME = new Set(["text/markdown", "text/plain", "text/x-markdown"]);

/**
 * A call from outside (contracts/edge/calls.md 9.2): the action of memory_upload is the kind the bytes are (`converting` —
 * a document, else a text file), never the declared type alone. A declared type of the other kind is invalid_argument; a
 * kind whose action the installation does not allow is refused (the route refused the declared one already).
 */
function edgeUploadKind(caller: Caller, declared: string, converting: boolean): void {
  const kind = converting ? "document" : "text_file";
  if (uploadAction(declared) !== kind)
    throw invalid(tr(converting ? WORKPLACE_REQUEST.edge_upload_is_document : WORKPLACE_REQUEST.edge_upload_is_text));
  if (!caller.edgeCall!.actions.has(kind)) throw new MemoryError("forbidden", tr(WORKPLACE_REQUEST.edge_action_off), { reason: "action_off" });
}

/**
 * A repeat of an own record closed by the check: outside own personal (view `foreign`) — no reasons or positions, only that it
 * is hidden and who can show it; otherwise — the reason too.
 */
const repeatMarkTail = (view: OpenCheckView | null, mark: OpenCheckFallback | null, closedWord: string): string =>
  !mark || !view ? "" : !view.kinds ? " · hidden from agents; only the author can show it to agents, in the workspace" : ` · ${closedWord} by the open check: ${openCheckWhy(mark)}`;

/** A closed-class record the key itself does not read (personal T2): where the person goes to open it for agents. */
function closedHint(app: App, caller: Caller, cls: string, id: string): string {
  if (cls !== "closed" || caller.scope.classes.includes("closed")) return "";
  return ` · this key cannot read the record. Only a person can show it to agents in the workspace: ${workplaceWhere(app, `/records/${id}`, "Record")}`;
}

/** Personal mode for an agent's write: open — the notebook (open), off — the person turned it off, script — a script key. */
export type PersonalMode = "open" | "off" | "script";
/** Why the personal space is so (memory_me `key.personal_class_reason`). */
export type PersonalReason = "notebook" | "notebook_off" | "script" | "reads_closed" | "service";

/**
 * Personal mode by the key alone, without a space (memory_me). The personal notebook
 * applies only to the key of a person who does not see the closed class (personal key T2; further on — a connection through
 * the browser): a session and an extended key read closed themselves, services (T0, T1) are not a person, null for them. Next —
 * the key program: a script or local program key writes past the model, the argument
 * "the agent has already seen it" does not fit it — `script` comes before the switch. Last — the person's notebook switch.
 */
export function personalModeForKey(caller: Caller): PersonalMode | null {
  if (caller.principalType !== "person" || !caller.person || caller.scope.classes.includes("closed")) return null;
  if (caller.clientKind === "script") return "script";
  return caller.person.notebook === false ? "off" : "open";
}

/**
 * A cloud agent: it gets the `access.cloud_agent_base_url` address. Exactly those whose personal mode
 * personalModeForKey is `open` or `off`, and not the panel preview: a personal T2 key of the program claude_code, codex, cursor,
 * cloud_other or without a program (old keys are cloud ones) and an OAuth connection. Not cloud: a script key, an agent with
 * extended access (any program), a workplace session, services T0 and T1, including "on behalf of" a person.
 */
export const cloudAgentCaller = (caller: Caller): boolean => {
  const mode = personalModeForKey(caller);
  return (mode === "open" || mode === "off") && !caller.preview;
};

/** The `access.cloud_agent_base_url` setting value without edge spaces; not set — null (memory_me.cloud_agent_base_url). */
export function cloudAgentBaseUrl(app: App): string | null {
  return app.settings.str(CLOUD_AGENT_BASE_SETTING)?.trim() || null;
}

/**
 * The memory address for this caller — one function for the "Skill archive" line, the install-skill prompt and
 * memory_me.public_base_url: to a cloud agent (cloudAgentCaller) — `access.cloud_agent_base_url`, to everyone else and with
 * an empty setting — `access.public_base_url`. It lives here, next to personalModeForKey, not in workplace.ts:
 * workplace.ts is imported by auth.ts and a score of modules, and write.ts itself imports workplace.ts — no import cycle.
 */
export function agentBaseUrl(app: App, caller: Caller): string | null {
  const cloud = cloudAgentCaller(caller) ? cloudAgentBaseUrl(app) : null;
  // access.public_base_url empty — the origin of MEMORY_PUBLIC_URL
  return cloud ?? (app.settings.str("access.public_base_url") || publicBaseUrl());
}

/**
 * Personal mode for a write into a space. A note of a key from personalModeForKey into its own personal space of the closed
 * class lands open (`open`): otherwise the agent reads it neither now nor in the next session. Only the owner sees it —
 * nobody else reads the personal space; after the person leaves, the custodian reads it — the manager, in the work
 * place and without agents (custody.ts routes are outside the visibility core). The order of checks matters: first the key and
 * the space, then the program — a script key's write into a project or team is described as an ordinary one, not "closed:
 * script". null — does not apply to the write: another's personal, a team, a project, org, a personal space of the open class.
 */
export function personalMode(caller: Caller, space: Pick<SpaceAccess, "kind" | "owner_id" | "default_class">): PersonalMode | null {
  const mode = personalModeForKey(caller);
  if (mode === null || space.kind !== "personal" || space.owner_id !== caller.person!.id || space.default_class !== "closed") return null;
  return mode;
}

/**
 * Open write places for the instructions. Rights come from the common readableSpaces, the personal class — from the same
 * personalMode as the write. To an agent that reads closed (an extended key) without the administrator's permission —
 * nothing: it does not write into open; with permission (marked) — the open spaces it may write into, without the personal one:
 * such a key's personal space is closed. A service has only its assigned space, never the person's list from
 * X-On-Behalf-Of.
 */
export async function openWriteTargets(app: App, caller: Caller): Promise<Array<{ slug: string; kind: SpaceKind }>> {
  const openMode = openWriteMode(caller);
  if (caller.principalType === "system" || openMode === "denied") return [];
  if (caller.principalType === "service") {
    const fixed = await serviceWriteSpace(app, caller);
    return fixed?.default_class === "open" ? [{ slug: fixed.slug, kind: fixed.kind }] : [];
  }
  if (!caller.person?.active) return [];
  const rank: Record<SpaceKind, number> = { personal: 0, project: 1, team: 2, org: 3 };
  return [...(await readableSpaces(app, caller)).values()]
    .filter((s) => canWrite(s) && (personalMode(caller, s) === "open" || s.default_class === "open") && !(openMode === "marked" && s.kind === "personal")
      // An administrator could have given the demo persona a manual membership in a real project by mistake. The new instructions
      // channel is limited to the showcase: demo- is reserved for it; one's own personal space shows only under the alias me.
      && (!caller.person!.demo || (s.kind === "personal" && s.owner_id === caller.person!.id) || s.slug.startsWith("demo-")))
    .map((s) => ({ slug: s.kind === "personal" ? "me" : s.slug, kind: s.kind }))
    .sort((a, b) => rank[a.kind] - rank[b.kind] || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}

/** Notes class in one's own personal space and the reason — for memory_me (`key.personal_class`, `key.personal_class_reason`). */
export function personalClassForKey(caller: Caller): { personal_class: DataClass; personal_class_reason: PersonalReason } {
  const mode = personalModeForKey(caller);
  if (mode === "open") return { personal_class: "open", personal_class_reason: "notebook" };
  const reason: PersonalReason = mode === "off" ? "notebook_off" : mode === "script" ? "script" : caller.principalType === "person" ? "reads_closed" : "service";
  return { personal_class: "closed", personal_class_reason: reason };
}

/** A hint to a script key: why its write into the personal space is closed. */
export const SCRIPT_HINT = "the key was issued for a script or a local program: in the personal space its records are closed (a script writes without the model)";

/**
 * The external agents' address says nothing about closed, but one can write into closed through it:
 * a decision into a team's closed space, a note of a script key or with the notebook off, a note that
 * the open check saved closed — otherwise all of this would be silently lost for every agent connected by OAuth.
 * The answer is only about the record the agent made now. An external call does not look up an existing own closed record
 * as a repeat: the same text lands as a new record, not as already_known with the earlier id — otherwise the answer would show
 * whether such a closed record exists. The check mark — without `by_word` (no memory_open outside), the advice — "remove this and
 * write it again"; a person in the workplace can show the record to agents. Inside — no change.
 */
const closedRepeatsHidden = (caller: Pick<Caller, "channel">): boolean => isExternal(caller);
/** The open-check mark in a write answer: outside one cannot open by word (no memory_open there) — by_word: false. */
const outsideView = (caller: Pick<Caller, "channel">, view: OpenCheckView | null): OpenCheckView | null =>
  view && isExternal(caller) && view.by_word ? { ...view, by_word: false } : view;

/** The first two sentences about a record the open-data check sent to its author's personal space (contracts/edge/calls.md 11). */
export const REDIRECT_LEAD = "The record did not pass the open-data check. It was saved closed in your personal space: colleagues and agents, this one included, do not see it.";

/**
 * The answer about a record that was headed for a shared open space and that a finding of the open-data check sent closed to
 * its author's personal space (calls.md 11). A call from outside: `class: "closed"`, `space: "me"` and `saved_closed` with the
 * one address it may carry — the record's page in the workplace (none without a workplace address: the text names the section);
 * the answer names no finding, rule or position (the edge schema drops open_check). Inside: the open_check mark stays, the text
 * has the same first two sentences, the path and the closed-record hint.
 */
export function redirectedAnswer<R extends Record<string, unknown>>(app: App, caller: Caller, created: { id: string; path: string; class: DataClass; intended?: { slug: string } | null },
                                                                    result: R): { result: R & Record<string, unknown>; text: string } {
  if (!caller.edgeCall) return { result, text: `${REDIRECT_LEAD} ${created.path}${closedHint(app, caller, created.class, created.id)}` };
  // the one allowed link is built past the call's "no workplace address" scope (workplace.ts): the filter lets this value alone through
  const link = recordPageLink(app, created.id);
  const { open_check: _view, ...rest } = result as Record<string, unknown>;
  const out = { ...rest, space: "me", class: "closed",
                saved_closed: { reason: "open_check", ...(created.intended ? { intended_space: created.intended.slug } : {}), ...(link ? { link } : {}) } } as unknown as R & Record<string, unknown>;
  return { result: out, text: link ? `${REDIRECT_LEAD} Give the person this link to look at it and change its status: ${link}`
                                   : `${REDIRECT_LEAD} The person finds it in the workplace, under "Record".` };
}

/**
 * The write space. Resolved by the map with the archive: an archived one the caller reads — refusal class_denied with
 * details.archived (no writing "next door": the agent asks the person, as the refusal hint says); another's and a missing one —
 * not_found. One point for memory_remember (a repeat of the same text included), memory_upload (including
 * "the same file") and /ingest/documents — before idempotency and placement.
 * A service with a write space — refusal forbidden for any other space right here, before the search for "the same
 * file": otherwise a known document of the person was placed in another of their spaces bypassing admitRecord.
 */
async function spaceForWrite(app: App, caller: Caller, ref: string | undefined): Promise<SpaceAccess> {
  if (!caller.person) throw notFound();
  const space = await resolveSpace(app, caller, ref ?? "me", await readableSpaces(app, caller, { archived: true }));
  if (!space) throw notFound();
  if (space.archived_at) throw archivedDenied(space.slug, space.archived_at);
  serviceSpaceOnly(caller, space);
  return space;
}

/** The place the connector delivery approved before it called the writer; a separate argument, never part of a request. */
export interface ExpectedPlace { spaceId: string; closedOnly: boolean }

/**
 * The space the writer resolved is the one the delivery approved and, under "closed only", not open by default — checked
 * before anything is searched, stored or written. The id first; the refusal carries the cause in details.expected.
 */
function checkExpected(space: Pick<SpaceAccess, "id" | "default_class">, expected: ExpectedPlace | undefined): void {
  if (!expected) return;
  const cause = space.id !== expected.spaceId ? "space_denied" : expected.closedOnly && space.default_class === "open" ? "class_gate" : null;
  if (cause) throw new MemoryError("class_denied", "The resolved space is not the place the delivery approved", { details: { expected: cause } });
}

/** A service with a write space writes only there; the second line — admitRecord (records.ts), with the same text. */
export function serviceSpaceOnly(caller: Pick<Caller, "service">, space: Pick<SpaceAccess, "id">): void {
  if (caller.service?.write_space_id && space.id !== caller.service.write_space_id)
    throw new MemoryError("forbidden", SERVICE_SPACE_ONLY);
}

type RememberArgs = { text: string; title?: string; space?: string; kind?: string; entities?: string[]; occurred_at?: string; origin?: "agent" | "human"; domains?: string[];
                      derived_from?: string[]; derivation?: Derivation; section?: string; mode?: string };

/**
 * The memory_remember tool: a write into the work profile (`kind: profile`) — its own path in profile.ts
 * (sections, versions, "private life", a strict open check, only one's own profile); the rest — remember.
 */
export async function rememberTool(app: App, caller: Caller, a: RememberArgs) {
  // the work profile is not written from outside (calls.md 9.8): the edge input schema has no such kind, and the tool says so too
  if (caller.edgeCall && a.kind === "profile") throw new MemoryError("forbidden", tr(WORKPLACE_REQUEST.edge_action_off), { reason: "action_off" });
  return a.kind === "profile" ? rememberProfile(app, caller, a) : remember(app, caller, a);
}

/** Text tail for explicit entities that did not link (memory_remember, memory_upload): empty when all linked. */
const unresolvedTail = (u: string[]): string => (u.length ? ` · entities not found in the registry: ${u.join(", ")}` : "");

export async function remember(app: App, caller: Caller, a: RememberArgs, expected?: ExpectedPlace) {
  // section and mode — only for a profile write (rememberTool); a note and an event have none
  if (a.kind === "profile") throw invalid(tr(WORKPLACE_REQUEST.to_write_to_the_work), { field: "kind" });
  if (a.section !== undefined || a.mode !== undefined)
    throw invalid(tr(WORKPLACE_REQUEST.section_and_mode_are_for), { field: a.section !== undefined ? "section" : "mode" });
  checkText(app, a.text);
  const entityKeys = checkEntityList(a.entities);
  // the origin input — before the space (a kind and list conflict is an input error, not a rights one)
  const derivedIn = checkDerivation(a.derived_from, a.derivation);
  const space = await spaceForWrite(app, caller, a.space);
  checkExpected(space, expected);
  const kind = a.kind ?? "note", origin = a.origin ?? "agent";
  const title = a.title?.trim() || firstLine(a.text);
  const type = kind === "note" ? "note" : "event";
  // Idempotency: the same record (text, title, kind) in the same space from the same owner —
  // is not a duplicate but `already_known` with the old id, as memory_upload. The match is sought by locator in the control DB,
  // so a personal T2 key gets it for a closed space too, without opening the closed database.
  const hash = sourceHash(Buffer.from(a.text, "utf8"), { title, kind, type });
  // the "already there" search and the write — in one queue by the record key (withKeyLock in process memory, holds no
  // connections): a parallel repeat waits for the first call, gets already_known with the same id, not a copy. The key is shared
  // with the hand-over to a project (handover.ts) — a parallel "remember" (kind=decision) and hand-over of one text queue up too
  const out = await withKeyLock(sameRecordKey(caller.person!.id, space.id, type, hash), async () => {
  // the external agents' address does not look for its own closed one as a repeat — the answer does not tell whether it exists
  const known = (await app.db.control.query(
    "SELECT record_id, class, CASE WHEN class = 'closed' THEN open_check END AS open_check FROM record_locations WHERE owner_id = $1 AND source_hash = $2 AND space_id = $3 AND type = $4 AND NOT deleted AND (class = 'open' OR NOT $5::boolean) ORDER BY created_at LIMIT 1",
    [caller.person!.id, hash, space.id, type, closedRepeatsHidden(caller)])).rows[0];
  if (known) {
    const db = app.db.recordsForWrite(known.class, caller.scope);   // own record metadata: date and stages
    const rec = (await db.query("SELECT id, occurred_at, method, confirmed_at FROM records WHERE id = $1 AND deleted_at IS NULL", [known.record_id])).rows[0];
    if (rec) {
      // own record closed by the open check: the reason — from the locator, to the author only (the search is by owner_id anyway)
      const mark = parseOpenCheckFallback(known.open_check);
      const view = mark ? await markViewFor(app, caller, { id: rec.id, spaceId: space.id, ownerId: caller.person!.id, raw: known.open_check }) : null;
      const path = recordPath(space.slug, type, rec.occurred_at, rec.id);
      // a repeat with derived_from: the gate — against the found record, then add the links
      const again = derivedIn ? await derivedRepeat(app, caller, { id: rec.id, path, cls: known.class as DataClass, space }, derivedIn) : null;
      const result = { id: rec.id, path, type: type as "note" | "event", space: space.slug, class: known.class as DataClass,
                       origin, already_known: true, occurred_at: new Date(rec.occurred_at).toISOString(), stages: await stagesOf(db, rec.id), entities_unresolved: [] as string[], ...(view ? { open_check: view } : {}),
                       ...(again ? { derivation: again.derivation, ...(again.notes.length ? { notes: again.notes } : {}) } : {}) };
      return { result, text: `This is already in memory: ${result.path}${repeatMarkTail(view, mark, "closed")}${again ? derivedText(again) : ""}` };
    }
  }
  // a repeat of a note the open-data check saved closed in the author's personal space: the earlier record, not another copy
  const again = derivedIn ? null : await closedRepeat(app, caller, { hash, type, target: space });
  if (again && caller.edgeCall) {
    const result = { id: again.id, path: again.path, type: type as "note" | "event", space: again.slug, class: "closed" as DataClass, origin, already_known: true,
                     occurred_at: again.occurredAt, stages: again.stages, entities_unresolved: [] as string[],
                     // the shape of the other answers of the tool: a repeat from outside carries no links and no mark
                     ...({} as { notes?: string[]; derivation?: { kind: DerivedKind; declared: number; linked: number }; open_check?: OpenCheckView; extended_write?: true }) };
    const r = redirectedAnswer(app, caller, { id: again.id, path: again.path, class: "closed", intended: again.intended }, result);
    return { result: r.result as typeof result, text: r.text };
  }
  if (again) {
    // inside: as the repeat of an own closed record above — the record in the personal space, its mark to the author
    const mark = parseOpenCheckFallback(again.openCheck);
    const view = mark ? await markViewFor(app, caller, { id: again.id, spaceId: again.spaceId, ownerId: caller.person!.id, raw: again.openCheck }) : null;
    const result = { id: again.id, path: again.path, type: type as "note" | "event", space: again.slug, class: "closed" as DataClass, origin, already_known: true,
                     occurred_at: again.occurredAt, stages: again.stages, entities_unresolved: [] as string[], ...(view ? { open_check: view } : {}),
                     ...({} as { notes?: string[]; derivation?: { kind: DerivedKind; declared: number; linked: number }; extended_write?: true }) };
    return { result, text: `This is already in memory: ${result.path}${repeatMarkTail(view, mark, "closed")}` };
  }
  const mode = personalMode(caller, space);
  // a person in the workspace whose default for the own personal space is open takes the same "personal open" path
  const humanOpen = mode === null && await humanOpenDefault(app, caller, space);
  // into the open class — only what passed the content check: createRecord does it after checking the right
  // to write. Personal open is checked too, but a finding there is not a refusal but a closed record with a mark
  const entities = await resolveEntities(app, entityKeys, caller);
  const draft: NewRecord = {
    type, eventKind: kind === "note" ? null : kind, space, title, text: a.text, sourceHash: hash, ...(mode === "open" || humanOpen ? { classOverride: "open" as const, personalOpen: true } : {}),
    // "said by a person" — only when the agent passes on a person's words; else an agent's record with the "from an agent" flag
    method: origin === "human" ? "stated_by_human" : "inferred_by_agent", origin, confirmed: origin === "human",
    sourceKind: "agent", occurredAt: parseWhen(a.occurred_at, instanceTz(app.settings)), domains: checkDomains(app, a.domains), entities, ownerId: caller.person!.id,
    ...(derivedIn ? { derivation: derivedIn } : {}),
  };
  const created = await createRecord(app, caller, draft);
  // note → source links after the write (no cross-database transaction; not written — notes, a repeat adds them)
  const links = derivedIn ? await firstLinks(app, caller, created, derivedIn.ids) : null;
  const derivedOut = derivedIn && links
    ? { derivation: { kind: derivedIn.kind, declared: derivedIn.ids.length, linked: links.linked }, notes: links.failed.length ? [LINKS_PARTIAL_NOTE] : [] } : null;
  const view = outsideView(caller, created.openCheck);
  const result = { id: created.id, path: created.path, type: created.type as "note" | "event", space: created.space, class: created.class, origin, already_known: false,
                   occurred_at: draft.occurredAt.toISOString(), stages: created.stages,
                   entities_unresolved: entities.unresolved, ...(view ? { open_check: view } : {}),
                   // a write by an agent with extended access by the administrator's permission: marked and in the log
                   ...(created.extended ? { extended_write: true as const } : {}),
                   ...(derivedOut ? { derivation: derivedOut.derivation, ...(derivedOut.notes.length ? { notes: derivedOut.notes } : {}) } : {}) };
  const unresolved = unresolvedTail(entities.unresolved) + (derivedOut ? derivedText(derivedOut) : "");
  // headed for a shared open space, a finding sent it closed to the author's personal space (calls.md 11)
  if (created.intended) { const r = redirectedAnswer(app, caller, created, result); return { result: r.result as typeof result, text: caller.edgeCall ? r.text : `${r.text}${unresolved}` }; }
  // a call from outside whose note a finding saved closed in its own personal space: the answer of calls.md 11 —
  // saved_closed and the link, no finding, rule or position
  if (mode === "open" && caller.edgeCall && created.fallback) { const r = redirectedAnswer(app, caller, created, result); return { result: r.result as typeof result, text: r.text }; }
  // personal open: passed — open; a finding — closed with the reason. The texts do not promise to open the record:
  // "Show to agents" would refuse on the same finding
  if (mode === "open") return { result, text: `${personalOpenText(created.path, created.fallback, "note", undefined, adviceFor(caller))}${unresolved}` };
  if (humanOpen) return { result, text: `${uploadDefaultText(created.fallback ? "saved_hidden_by_check" : "saved_open", created.path)}${unresolved}` };
  // a script key: the class is not overridden — closed; the answer explains why and who opens it
  const hint = mode === "off" ? `${closedHint(app, caller, created.class, created.id)} · ${OFF_HINT}: ${workplaceWhere(app, "/keys", "Keys and agents")}`
    : mode === "script" ? ` · ${SCRIPT_HINT}${closedHint(app, caller, created.class, created.id)}`
    : closedHint(app, caller, created.class, created.id);
  return { result, text: `Saved: ${created.path} · class ${created.class}${hint}${unresolved}${created.extended ? MARKED_TAIL : ""}` };
  });
  // the event time the agent passed comes back as stored (UTC): a time it read wrongly shows at once; without one — no line
  return a.occurred_at === undefined ? out : { result: out.result, text: `${out.text}\n${EVENT_TIME_LINE}${out.result.occurred_at}` };
}

/** The line of memory_remember's text answer with the stored event time, when the agent passed one (followed by the UTC instant). */
export const EVENT_TIME_LINE = "Event time stored (UTC): ";

/** How long a repeat from outside finds its earlier closed record: as long as the stored answer of a call is kept (calls.md 8.2). */
export const EDGE_REPEAT_WINDOW = "24 hours";

/**
 * The earlier record of a note the open-data check saved closed in its author's personal space (calls.md 11), for a repeat of
 * the same text, title and kind towards the same target — so that repeats do not pile up closed copies. The record is the
 * person's own, not deleted, closed by the check, in their own personal space, and meant for this target
 * (`attrs.intended_space`, or the personal space itself).
 * - Inside: for a shared target (the personal one is the repeat search above); not for an external caller that does not look
 *   for its own closed records (closedRepeatsHidden).
 * - A call from outside: only a record this same connection wrote from outside (`attrs.edge.connection_id`) within
 *   EDGE_REPEAT_WINDOW — the answer tells the connection nothing it was not told when it wrote it; any other record stays
 *   unseen and the call goes on as new.
 */
async function closedRepeat(app: App, caller: Caller, a: { hash: Buffer; type: string; target: SpaceAccess })
  : Promise<{ id: string; path: string; slug: string; spaceId: string; openCheck: unknown; stages: StageView[]; intended: { slug: string } | null; occurredAt: string } | null> {
  const edge = caller.edgeCall !== undefined;
  if (!edge && (closedRepeatsHidden(caller) || a.target.kind === "personal")) return null;
  const rows = (await app.db.control.query(
    `SELECT l.record_id, l.space_id, l.open_check, s.slug FROM record_locations l JOIN spaces s ON s.id = l.space_id
      WHERE l.owner_id = $1 AND l.source_hash = $2 AND l.type = $3 AND l.class = 'closed' AND NOT l.deleted
        AND s.kind = 'personal' AND s.owner_id = $1 AND ($4::interval IS NULL OR l.created_at > now() - $4::interval)
      ORDER BY l.created_at DESC LIMIT 5`, [caller.person!.id, a.hash, a.type, edge ? EDGE_REPEAT_WINDOW : null])).rows as
    Array<{ record_id: string; space_id: string; open_check: unknown; slug: string }>;
  if (!rows.length) return null;
  const db = app.db.recordsForWrite("closed", caller.scope);   // own record metadata, as the repeat search above
  for (const loc of rows) {
    const rec = (await db.query("SELECT id, occurred_at, attrs FROM records WHERE id = $1 AND deleted_at IS NULL", [loc.record_id])).rows[0];
    const attrs = (rec?.attrs ?? {}) as { edge?: { connection_id?: string }; intended_space?: { id?: string; slug?: string }; open_check_fallback?: unknown };
    if (!rec || !attrs.open_check_fallback || (edge && attrs.edge?.connection_id !== caller.keyId)) continue;
    const intended = attrs.intended_space?.id ? { id: attrs.intended_space.id, slug: String(attrs.intended_space.slug ?? "") } : null;
    if ((intended?.id ?? loc.space_id) !== a.target.id) continue;
    return { id: rec.id, path: recordPath(loc.slug, a.type, rec.occurred_at, rec.id), slug: loc.slug, spaceId: loc.space_id, openCheck: loc.open_check,
             stages: await stagesOf(db, rec.id), intended: intended ? { slug: intended.slug } : null, occurredAt: new Date(rec.occurred_at).toISOString() };
  }
  return null;
}

/**
 * The links of the first write — under the chain lock: the record is already visible by its fingerprint, and a repeat
 * of the same text with other sources at this moment waits for the lock and then reads the first write's links — the count
 * matches, whoever is first. The open check and the write (createRecord) — before the lock: the lock pool waits on no slow check.
 * The record already carries the declared |ids| and all source fingerprints in derived_pending (createRecord): under the lock
 * the inserted ones are only subtracted. Any failure here (lock wait timed out, pool, database) — the record exists already,
 * the basis is "incomplete" (the safe side); the answer is the same line as for unfinished links: a repeat of the same call
 * adds them by the repeat path.
 */
async function firstLinks(app: App, caller: Caller, rec: { id: string; class: DataClass }, ids: readonly string[]): Promise<{ linked: number; created: number; failed: number[] }> {
  try {
    return await underControlLock(app, derivedRepeatKey(rec.id), async () => linkDerived(app, rec.id, rec.class, ids, linkActorOf(caller)));
  } catch (e) {
    log.warn("derived_links_deferred", { record_id: rec.id, positions: ids.length,
                                         error: e instanceof MemoryError ? e.code : String(logText(e, "message") ?? e).slice(0, 120) });
    return { linked: 0, created: 0, failed: ids.map((_, i) => i) };
  }
}

/** The answer tail of a retelling: over how many records and what about the links. */
function derivedText(d: { derivation: { declared: number; linked: number }; notes: string[] }): string {
  const n = d.derivation.declared, word = n % 10 === 1 && n % 100 !== 11 ? "record" : "records";
  return ` · retelling based on ${n} memory ${word}${d.notes.length ? ` · ${d.notes.join(" · ")}` : ""}`;
}

/**
 * A repeat of the same record with derived_from: links are added only for one who still writes into the space; the gate —
 * against the found record (its space and class), a refusal — with details.already_known. Passed — the record's declared count
 * is raised before the links (clearing any source later means "basis incomplete"), then
 * the links. After the links the locator is reread: if the record moved meanwhile — the gate for the new place.
 * Its own id in derived_from — refusal before the gate (no self link, and the declared count would include it); raising the count
 * and inserting links — under the chain lock in the control lock pool (a parallel repeat would otherwise undercount the basis).
 */
async function derivedRepeat(app: App, caller: Caller, rec: { id: string; path: string; cls: DataClass; space: SpaceAccess }, d: { ids: string[]; kind: DerivedKind })
  : Promise<{ derivation: { kind: DerivedKind; declared: number; linked: number }; notes: string[] }> {
  const declared = d.ids.length;
  const self = d.ids.flatMap((x, i) => (x === rec.id ? [i] : []));
  if (self.length) throw invalid(tr(WORKPLACE_REQUEST.derived_from_a_record_is), { field: "derived_from", reason: "self", positions: self });
  if (!canWrite(rec.space)) return { derivation: { kind: d.kind, declared, linked: 0 }, notes: ["Links were not added because you can no longer write to this space"] };
  const sources = await loadSources(app, caller, d.ids);
  await derivationGate(app, caller, { space: rec.space, cls: rec.cls, sources, declared, already: { id: rec.id, path: rec.path } });
  // the chain lock: the key is the root of the version chain of one's own note; under the lock the record class and the current
  // version (head) are reread: a repeat that found the earlier version before memory_correct writes into
  // the current one and counts over the whole chain
  const { root } = await chainEnds(app.db.recordsForWrite(rec.cls, "system"), rec.id);
  const links = await underControlLock(app, derivedRepeatKey(root), async () => linkDerived(app, rec.id, rec.cls, d.ids, linkActorOf(caller)));
  const now = await locate(app, rec.id);
  if (now && (now.space_id !== rec.space.id || now.class !== rec.cls)) {
    const moved = (await readableSpaces(app, caller)).get(now.space_id);
    if (moved) await derivationGate(app, caller, { space: moved, cls: now.class, sources, declared, already: { id: rec.id, path: rec.path } });
  }
  return { derivation: { kind: d.kind, declared, linked: links.linked }, notes: links.failed.length ? [LINKS_PARTIAL_NOTE] : [] };
}

/** The person turned agents' writes off in the personal space: who turns them on and where. */
export const OFF_HINT = "the person has turned off agent writes to the personal space, so they are saved closed without the open check; the person turns them back on in the same place";

/** The name of a built-in reader in the answers: the format it reads. */
const READER_NAME: Readonly<Partial<Record<ConverterFormat, string>>> = { pdf: "PDF", csv: "CSV" };

/**
 * The personal open answer: passed — "Saved to open" and who sees it; a finding — "Saved closed",
 * the reason (kind, field, position — without the match), what to do. A document before conversion — "accepted to open",
 * text later: `pdf` for the external converter, `reader` for a document that a built-in reader takes, `readerName` being
 * the format this reader reads (the open check of its text can be switched off, so it is named conditionally).
 */
function personalOpenText(path: string, fallback: OpenCheckFallback | null, what: "note" | "document" | "pdf" | "reader", profile?: string, advice: { tool?: boolean } = {},
                          describe: string = DESCRIBE_AT_NIGHT, readerName: string | null = null): string {
  if (fallback) return `Saved as closed: ${path} · ${openCheckSentence(fallback, advice)}${what === "pdf" ? ` · the document will be converted in the closed class (profile ${profile})`
                                                                                         : what === "reader" ? ` · the built-in ${readerName} reader will read its text in the closed class` : ""}`;
  // an open record: the person decides whether to keep it open — an offer to close it in every answer ("If it should be
  // closed — say so"); the agent closes it on their word (memory_close, rule 7 of SKILL.md)
  if (what === "pdf") return `Document accepted as open: ${path} · it will be converted to markdown (profile ${profile}); its text is checked after that: if anything resembling personal data or a secret turns up, the document becomes closed (memory_read shows the reason). Until the check there is no link to the original. ${CLOSE_OFFER}`;
  if (what === "reader") return `Document accepted as open: ${path} · its text will be read by the built-in ${readerName} reader; if the open check is enabled, it runs after extraction: if anything resembling personal data or a secret turns up, the document becomes closed (memory_read shows the reason). A link to the original of an open document can be provided only after conversion finishes. ${CLOSE_OFFER}`;
  // after the person leaves, the custodian reads the personal space — the manager, in the workplace, without agents
  const who = "visible to you and your agents (including agents of other programs); not to colleagues; if you leave the company, to your manager, in person and without agents";
  return what === "document"
    ? `Document saved as open: ${path} · ${who}; indexing has started, ${describe}. ${CLOSE_OFFER}`
    : `Saved as open: ${path} · ${who}. ${CLOSE_OFFER}`;
}

/**
 * Advice for a record closed by the check: the "show to agents?" question names memory_open, so it is offered only to a key
 * that may call it (keyHasTool, key-tools.ts) — not outside, not to a script key, not to a key whose operations leave it out.
 */
const adviceFor = (caller: Caller): { tool?: boolean } => ({ tool: keyHasTool(caller, "memory_open") });

/**
 * When the description of a new document comes: in the day lane — soon, without a hint to
 * memory_process_now (an agent that calls it gives the document the priority of meetings, above the documents that
 * entered the day lane at upload); otherwise — in the night lane, or when an agent calls memory_process_now.
 */
const DESCRIBE_AT_NIGHT = "the description comes in the night lane (or memory_process_now)";
const DESCRIBE_SOON = "the description comes soon after the upload";
const describeWhen = (lane: IntakeLane): string => ("process_now_at" in lane ? DESCRIBE_SOON : DESCRIBE_AT_NIGHT);

/** An offer to the person after a write into personal open. */
const CLOSE_OFFER = "If it should be closed, say so (memory_close)";

const firstLine = (text: string): string => { const l = text.trim().split("\n")[0]!.replace(/^#+\s*/, "").trim(); return l.length > 120 ? l.slice(0, 117) + "…" : l; };

export interface UploadArgs { filename: string; mime: string; bytes: Buffer; space?: string; title?: string; occurred_at?: string; entities?: string[]; domains?: string[]; sourceRef?: string;
                             /** id of the document this file is a new version of (REST only: memory_upload has no such argument). */
                             replaces?: string }

/** How long the gateway remembers the converter fast-lane sign from the switch row, ms (the worker refreshes it every 10 min). */
export const CONVERTER_CAPS_CACHE_MS = 30_000;
const capsCache = new Map<string, { at: number; caps: ConverterCaps | null }>();
/** Clears the process-wide cache of the fast-lane sign. */
export const resetConverterCapsCache = (): void => capsCache.clear();

/**
 * The converter fast-lane sign (`converter_gate.caps`; the worker writes it from `GET /api/contract`): the gateway does not
 * call the converter. Remembered 30 s per process. The control database did not answer — unknown (office is not accepted,
 * PDF — as always).
 */
async function converterCaps(app: App): Promise<ConverterCaps | null> {
  const hit = capsCache.get(app.instanceId);
  if (hit && Date.now() - hit.at < CONVERTER_CAPS_CACHE_MS) return hit.caps;
  let caps: ConverterCaps | null = null;
  try { caps = (await readConverterGate(app.db.control, app.instanceId)).gate.caps; }
  catch (e) { log.warn("converter_caps_read_failed", { error: logText(e, "message").slice(0, 120) }); }
  capsCache.set(app.instanceId, { at: Date.now(), caps });
  return caps;
}

/**
 * The one decision about document formats for a request: which converter formats are accepted now, which of them only
 * by the test hook (`viaTestHook` — into the upload log, no file name), and the reading of "a converter is configured"
 * (address, login and password filled) that made them. The three converter settings are read once, at the start, and
 * the captured value is handed to every format calculation. Without a converter the formats of BUILT_IN_FORMATS are
 * accepted (the built-in readers take them) and the office test hook is not asked; with one, PDF always and the others
 * from `integrations.converter_formats` only with the converter fast lane (the switch row is read only if the setting
 * holds something besides PDF). The acceptance, the refusal, the capability list and the pending mark of the request all
 * use this one value.
 */
export interface FormatDecision { formats: ConverterFormat[]; viaTestHook: ConverterFormat[]; converterConfigured: boolean }

async function converterFormatsFor(app: App, caller?: Caller): Promise<FormatDecision> {
  const converterConfigured = converterConfiguredBySettings(app.settings);
  if (!converterConfigured) return { formats: convertibleFormats(app.settings, null, { converterConfigured: false }), viaTestHook: [], converterConfigured };
  const testOffice = await officeTestCaller(app, caller);
  const caps = testOffice || converterFormatsNeedCaps(app.settings) ? await converterCaps(app) : null;
  const formats = convertibleFormats(app.settings, caps, { allOffice: testOffice, converterConfigured: true });
  const usual = testOffice ? convertibleFormats(app.settings, caps, { converterConfigured: true }) : formats;
  return { formats, viaTestHook: formats.filter((f) => !usual.includes(f)), converterConfigured };
}

/** The live office check test hook is on — off by default; when on — health degraded. */
export const officeTestHookOn = (app: Pick<App, "settings">): boolean => app.settings.get<unknown>(CONVERTER_OFFICE_TEST_HOOK, false) === true;

/**
 * Office is accepted for the caller by the test hook (CONVERTER_OFFICE_TEST_HOOK): the hook is on and this is a test person
 * themselves (a personal or extended key, a session; not a service "on behalf of", not a preview), active, attrs.test = true,
 * a login on a test domain, not a showcase persona and without an AD link, as with the other test hooks (test sessions, links).
 * A real employee does not get office this way before it is on for all. The hook is off — the database is not read.
 */
async function officeTestCaller(app: App, caller: Caller | undefined): Promise<boolean> {
  if (!caller || !officeTestHookOn(app)) return false;
  const p = caller.person;
  if (!p || caller.principalType !== "person" || caller.onBehalfOf || caller.preview || !isTestDomainLogin(p.login) || isShowcaseLogin(p.login)) return false;
  const row = (await app.db.control.query(
    `SELECT p.active, p.attrs, EXISTS (SELECT 1 FROM person_identities i WHERE i.person_id = p.id AND i.system = 'ad' AND i.active) AS ad
       FROM people p WHERE p.id = $1 AND p.instance_id = $2`, [p.id, app.instanceId])).rows[0] as { active: boolean; attrs: Record<string, unknown> | null; ad: boolean } | undefined;
  return !!row && row.active === true && row.attrs?.test === true && row.attrs?.demo !== true && row.ad !== true;
}

/**
 * What exactly a document upload accepts — one source of truth for the check in upload(), the refusal text and the
 * `upload` field in memory_me: markdown, text and PDF always; without a converter the formats of BUILT_IN_FORMATS, which
 * the built-in readers take, and no other document; with one, office formats by the setting and the fast-lane sign.
 * `converter_configured` — the captured sign of the same decision (converterFormatsFor): address, login and password are
 * filled. The function reads no converter setting itself: upload() hands it the decision it already has, and a caller
 * without one makes one call of converterFormatsFor. There is no sign-in to the converter here and must not be: a sign-in
 * on every memory_me with a wrong password would lock the account. An open converter breaker does not close intake — the
 * document is accepted and waits.
 */
export async function uploadCapabilities(app: App, decision?: Pick<FormatDecision, "formats" | "converterConfigured">, caller?: Caller):
  Promise<{ accepted_mime: string[]; accepted_formats: UploadFormat[]; max_bytes: number; converter_configured: boolean }> {
  const d = decision ?? await converterFormatsFor(app, caller);
  return {
    accepted_mime: [...TEXT_MIME, ...convertibleMime(d.formats)],
    // the exact list for the agent and the workplace: extension and kind — from the same decision as intake
    accepted_formats: acceptedFormatsList(d.formats),
    max_bytes: app.settings.get("limits.upload_max_bytes", 20_971_520),
    converter_configured: d.converterConfigured,
  };
}

/** Own locator of "the same file": record, space, class by locator and the check mark (for a closed one). */
interface OwnCandidate { record_id: string; space_id: string; class: DataClass; open_check: unknown; other: boolean; at: string }
/** Own record row for the "same file" answer: date, conversion state (dead — a check refusal after it). */
interface OwnRow { id: string; occurred_at: Date; conv: string | null; conv_error: string | null; process_now_at: string | null; process_now_by: string | null; deferred_reason: string | null; version?: number; supersedes_id?: string | null; is_current?: boolean;
                  source_hash?: Buffer | null; attrs?: unknown;
                  /** the hit was this older version of the document; the row is its current version (chain head). */
                  older?: number }
/** Own live record of "the same file": locator, the class where the row really lies, that class's database and the row. */
interface OwnLive { own: OwnCandidate; cls: DataClass; db: ReturnType<typeof ownDb>; rec: OwnRow }

/** A page of own "same file" candidates. */
const OWN_PAGE = 50;
const OWN_ROW_SQL = "SELECT id, occurred_at, attrs -> 'conversion' ->> 'status' AS conv, attrs -> 'conversion' ->> 'error_kind' AS conv_error, attrs ->> 'process_now_at' AS process_now_at, attrs ->> 'process_now_by' AS process_now_by, attrs ->> 'deferred_reason' AS deferred_reason, version, supersedes_id, is_current, source_hash,"
  + " jsonb_build_object('version_pending', attrs -> 'version_pending', 'conversion', attrs -> 'conversion') AS attrs FROM records WHERE id = ANY($1::uuid[]) AND deleted_at IS NULL";
/**
 * A dead record by its attributes — a document the worker refused by a check after conversion: not "the same file"; and a version the worker refused.
 * A version refused for good is known by its own mark too: another failure may have taken the place of the refusal in the conversion mark.
 */
const deadRecord = (attrs: unknown): boolean => {
  const conv = (attrs as { conversion?: { status?: unknown; error_kind?: unknown } | null } | null | undefined)?.conversion;
  return (conv?.status === "failed" && (conv.error_kind === "open_check" || conv.error_kind === "version_refused")) || versionPendingOf(attrs)?.final === true;
};
const deadOwn = (r: OwnRow): boolean => deadRecord(r.attrs);
/** The class database for one's own record: a class the key reads — the ordinary context, otherwise — for writing (own record metadata). */
const ownDb = (app: App, caller: Caller, cls: DataClass) => caller.scope.classes.includes(cls) ? app.db.records(cls, caller.scope) : app.db.recordsForWrite(cls, caller.scope);
const ownRows = async (app: App, caller: Caller, cls: DataClass, ids: readonly string[]): Promise<OwnRow[]> =>
  ids.length ? (await ownDb(app, caller, cls).query(OWN_ROW_SQL, [[...ids]])).rows as OwnRow[] : [];

/**
 * No row where the locator says: a class move deletes the source rows before it
 * switches the locator — the record is not lost, it is mid-move. The locator is reread: deleted — no record; the class
 * changed (the move has just finished) — the row is in the new class. Otherwise a move is running — in_progress (retry in
 * a few seconds), not a second document. No move, but the row is in another class's database — the move failed after deleting
 * the source: it is the same record. Nowhere — null (the record is deleted).
 */
async function movedOwn(app: App, caller: Caller, own: OwnCandidate): Promise<{ cls: DataClass; rec: OwnRow } | null> {
  const loc = (await app.db.control.query("SELECT class, deleted FROM record_locations WHERE record_id = $1", [own.record_id])).rows[0] as { class: DataClass; deleted: boolean } | undefined;
  if (!loc || loc.deleted) return null;
  if (loc.class !== own.class) {
    const [rec] = await ownRows(app, caller, loc.class, [own.record_id]);
    if (rec) return { cls: loc.class, rec };
  }
  if ((await app.db.control.query("SELECT 1 FROM class_moves WHERE record_id = $1 AND status IN ('pending','copying','verifying') LIMIT 1", [own.record_id])).rows.length)
    throw inProgress(10);
  const other: DataClass = loc.class === "open" ? "closed" : "open";
  const [rec] = await ownRows(app, caller, other, [own.record_id]);
  return rec ? { cls: other, rec } : null;
}

/**
 * The current version (chain head) of an older own document version `rec` found as "the same file" — its locator and
 * row in the same class database (a chain lives in one class and one space, and has one owner). null — no newer live version.
 */
async function ownHead(app: App, caller: Caller, cls: DataClass, own: OwnCandidate, rec: OwnRow, hashes: Buffer[]): Promise<OwnLive | null> {
  const db = ownDb(app, caller, cls);
  const headId = (await db.query(CHAIN_HEAD, [rec.id])).rows[0]?.id as string | undefined;
  if (!headId || headId === rec.id) return null;
  const [head] = await ownRows(app, caller, cls, [headId]);
  if (!head || head.is_current === false || deadOwn(head)) return null;
  const loc = (await app.db.control.query(
    "SELECT record_id, space_id, class, CASE WHEN class = 'closed' THEN open_check END AS open_check FROM record_locations WHERE record_id = $1 AND owner_id = $2 AND NOT deleted",
    [headId, caller.person!.id])).rows[0] as Pick<OwnCandidate, "record_id" | "space_id" | "class" | "open_check"> | undefined;
  if (!loc || loc.class !== cls) return null;
  // after a revert the head carries these very bytes again: it is simply the current version, no note about the older one
  return { own: { ...own, ...loc }, cls, db, rec: sameBytes(hashes, head.source_hash) ? head : { ...head, older: rec.version } };
}

/**
 * The first own live record of "the same file": the owner's locators with this fingerprint (`onlyHere` — only
 * in this space; otherwise this space first; `only` — only of this class), in order, in pages of OWN_PAGE — the rows of each page in one
 * query per class. Dead ones are skipped; a full page does not mean "no live one" (ten old
 * refusals hid the saved copy, and every repeat made one more document) — then the next page by
 * key (other space, updated_at, id). The key time — as text from the database: Date loses microseconds.
 */
async function firstLiveOwn(app: App, caller: Caller, a: { hashes: Buffer[]; spaceId: string; onlyHere: boolean; only?: DataClass | undefined }): Promise<OwnLive | null> {
  let after: OwnCandidate | null = null;
  for (;;) {
    const page = (await app.db.control.query(
      `SELECT record_id, space_id, class, CASE WHEN class = 'closed' THEN open_check END AS open_check, space_id <> $3 AS other, updated_at::text AS at
         FROM record_locations
        WHERE owner_id = $1 AND source_hash = ANY($2::bytea[]) AND type = 'document' AND NOT deleted${a.onlyHere ? " AND space_id = $3" : ""}${a.only ? " AND class = $7" : ""}
          AND ($4::boolean IS NULL OR (space_id <> $3, updated_at, record_id) > ($4::boolean, $5::timestamptz, $6::uuid))
        ORDER BY space_id <> $3, updated_at, record_id LIMIT ${OWN_PAGE}`,
      [caller.person!.id, a.hashes, a.spaceId, after ? after.other : null, after?.at ?? null, after?.record_id ?? null, ...(a.only ? [a.only] : [])])).rows as OwnCandidate[];
    const found = new Map<string, { cls: DataClass; rec: OwnRow }>();
    for (const cls of ["open", "closed"] as const)
      for (const rec of await ownRows(app, caller, cls, page.filter((c) => c.class === cls).map((c) => c.record_id))) found.set(String(rec.id), { cls, rec });
    for (const own of page) {
      const hit = found.get(own.record_id) ?? await movedOwn(app, caller, own);
      if (!hit || deadOwn(hit.rec) || (a.only && hit.cls !== a.only)) continue;   // mid-move into another class — not "the same" either
      // the bytes of an older version of a document answer with its current version (the locator knows no versions)
      if (hit.rec.is_current === false) { const head = await ownHead(app, caller, hit.cls, own, hit.rec, a.hashes); if (head) return head; continue; }
      return { own, cls: hit.cls, db: ownDb(app, caller, hit.cls), rec: hit.rec };
    }
    if (page.length < OWN_PAGE) return null;
    after = page[page.length - 1]!;
  }
}

/**
 * The same file into the same open team or project from the workplace. A record saved closed is unknown to
 * the open database, so one's own record is sought by locator — owner, fingerprint, this space, whatever the class,
 * as in one's own personal space: a closed one (saved closed or hidden by the author) — already_known with the full mark view (a
 * session reads closed) and "already uploaded here and hidden from agents"; an open one — already_known, as a search in the open
 * database would too. A dead one (the worker refused it after conversion) — not "the same file"; awaiting a move retry — said so.
 * No own one — null: then the earlier search in the open database (another's file, placement). The search — firstLiveOwn: all own
 * candidates page by page, a record mid-move — in_progress, not a new document.
 */
async function ownFileHere(app: App, caller: Caller, space: SpaceAccess, hashes: Buffer[], bytes: number) {
  const hit = await firstLiveOwn(app, caller, { hashes, spaceId: space.id, onlyHere: true });
  if (hit) {
    const { own, cls: ownCls, db, rec } = hit;
    const mark = parseOpenCheckFallback(own.open_check);
    const view = mark ? await markViewFor(app, caller, { id: rec.id, spaceId: space.id, ownerId: caller.person!.id, raw: own.open_check }) : null;
    const older = olderVersionNote(rec, caller.scope.classes.includes(ownCls));
    const result = { id: rec.id as string, path: recordPath(space.slug, "document", rec.occurred_at, rec.id), type: "document", space: space.slug, class: ownCls, already_known: true, bytes,
                     placed: true, note: older, stages: await stagesOf(db, rec.id), queue: await queueOf(app, rec),
                     ...(view ? { open_check: view } : {}) };
    const tail = older ? ` · ${older}` : "", chain = chainFacts(rec);
    if (ownCls === "closed") return { result, text: `This file was already uploaded here and is hidden from agents: ${result.path}${repeatMarkTail(view, mark, "closed")}${tail}`, chain };
    // in a team or project, a file with its attempts used up is not deleted — it is saved, "Retry" moves it
    const held = rec.conv === "failed" && rec.conv_error === "open_check_fallback_failed"
      ? " · the document is waiting to move to the closed class. It has been saved and is unavailable to everyone until the memory administrator retries the move with “Retry”" : "";
    // the bytes of an older version — the English template of the session branch
    return { result, text: older ? `${docVersionText("known_older", { path: result.path, note: older })}${held}` : `This file is already in memory: ${result.path}${held}${tail}`, chain };
  }
  return null;
}

/** The slug of a space by id (a space the caller may not read: the home of a record it sees through another space). */
const spaceSlug = async (app: App, id: string): Promise<string | undefined> =>
  (await app.db.control.query("SELECT slug FROM spaces WHERE id = $1", [id])).rows[0]?.slug;

/**
 * `note` and the text of the same file uploaded into another space where it now shows as a placement: one record, not a copy.
 * Plain words an agent or the workplace passes on as they are: where the record lives, where it shows now, and what being one
 * record means — the title and author it has stay (said outright when the caller sent another title), and the trash takes
 * it out of both spaces.
 */
export const placedNote = (o: { path: string; home: string; target: string; titleKept: boolean }): string =>
  `This file is already in memory as ${o.path} (space ${o.home}). It is now also shown in ${o.target}: the list and the search of ${o.target} find it there. `
  + `It is one record, not a copy: ${o.titleKept ? "the title you sent is not applied, the record keeps its own title and author" : "its title and author stay as they are"}, `
  + `and moving it to the trash removes it from both spaces`;

export async function upload(app: App, caller: Caller, a: UploadArgs, headCaller?: Caller, expected?: ExpectedPlace) {
  const max = app.settings.get("limits.upload_max_bytes", 20_971_520);
  if (a.bytes.length > max) throw tooLarge(tr(WORKPLACE_REQUEST.file_exceeds, { mb: Math.floor(max / 1_048_576) }));
  if (!a.bytes.length) throw invalid(tr(WORKPLACE_REQUEST.the_file_is_empty));
  // name and title — in NFC: Finder gives them in NFD, and a title like "Résumé" was not found by the search
  // "résumé", and the name in the key and download got "_" mid-word. It is the common entry of MCP, REST and the workplace; the
  // fingerprint below — by the NFC name, and "the same file" is also sought by the name as sent (uploadHashes)
  const sentName = a.filename;
  a = { ...a, filename: nf(a.filename, "NFC"), ...(typeof a.title === "string" ? { title: nf(a.title, "NFC") } : {}) };
  // a stop on space: the database or storage disk is low on space or the path is unreadable — the file is not
  // accepted at all, before parsing and the "same file" search; reading and search are not affected
  await checkDiskForUpload(app);
  const entityKeys = checkEntityList(a.entities);
  let mime = a.mime.split(";")[0]!.trim().toLowerCase();
  // Text goes into the record as is; any other file takes the format path. A document format gets the `converted` stage
  // and has no text before it: a document of BUILT_IN_FORMATS uploaded while no converter is configured is read by the
  // built-in reader of its format, every other accepted document by the external converter (the route is stored in the
  // pending mark, once, from the same decision that accepted the format). A PDF is never indexed as "text".
  // The format is decided by the name and bytes (sniffDocument), the type is only a hint; intake — by
  // the list accepted now (the setting and the converter fast lane), a refusal — in plain words listing what is allowed.
  // `original_mime` holds the normalized type of the recognized format, not the one the browser sent.
  let converting = false, format: ConverterFormat | undefined;
  // "a converter is configured" as the format decision of this request read it (false for a text file, which takes no route)
  let converterConfigured = false;
  // A declared text is only a hint too: bytes with a document signature (PDF, ZIP, OLE, RTF) or binary ones
  // take the document path — otherwise `contract.rtf` typed text/plain would land as raw markup past the refusals (macros,
  // `.xls`, a format not enabled) and the converter-text open check, and the original without `attrs.conversion` went to agents
  if (!TEXT_MIME.has(mime) || declaredTextLooksLikeDocument(a.bytes)) {
    const sniff = sniffDocument(a.bytes, a.filename, mime);
    if (sniff.ok && sniff.kind === "text") mime = sniff.mime;          // text without a type (`octet-stream` named .txt or .md)
    else {
      const decision = await converterFormatsFor(app, caller);
      const { formats, viaTestHook } = decision;
      converterConfigured = decision.converterConfigured;
      const { accepted_mime: accepted } = await uploadCapabilities(app, decision);
      if (!sniff.ok) {
        // only codes and the extension the uploader named: neither the file name nor the content
        log.info("upload_format_refused", { refusal: sniff.refusal, ext: sniff.ext, declared: mime.slice(0, 100) });
        throw invalid(sniffRefusalText(sniff, formats), { accepted, refusal: sniff.refusal });
      }
      if (!formats.includes(sniff.format)) {
        log.info("upload_format_refused", { refusal: "not_enabled", format: sniff.format });
        // the format that was recognised goes along only without a converter: with one its settings decide what is accepted
        throw invalid(sniffRefusalText({ refusal: "unsupported", ...(converterConfigured ? {} : { format: sniff.format }) }, formats), { accepted, refusal: "not_enabled" });
      }
      // accepted only by the test hook: a trace in the log — the format, without the file name and content
      if (viaTestHook.includes(sniff.format)) log.info("upload_office_test_hook", { format: sniff.format });
      mime = sniff.mime;
      converting = true;
      format = sniff.format;
    }
  }
  // a call from outside: the action is the kind the bytes are, decided above — before anything is stored or converted
  if (caller.edgeCall) edgeUploadKind(caller, a.mime, converting);
  // a new version of an existing document — its own path (doc-versions.ts); without `replaces` nothing below changes
  // (`expected` is not handed on: the version path keeps the class of the version it replaces)
  if (a.replaces !== undefined && a.replaces !== "")
    return uploadVersion(app, caller, a, { mime, converting, ...(format ? { format } : {}), converterConfigured, hashes: uploadHashes(a.bytes, sentName), entityKeys }, headCaller);
  const space = await spaceForWrite(app, caller, a.space);
  checkExpected(space, expected);
  const cls: DataClass = space.default_class;
  // the first — by the NFC name (the new record writes it), the others — by the name as sent and in NFD: a record whose
  // fingerprint was taken over an NFD name (a file from a Mac) is recognized
  const hashes = uploadHashes(a.bytes, sentName), hash = hashes[0]!;
  const mode = personalMode(caller, space);
  // a person in the workspace whose default for the own personal space is open takes the same "personal open" path;
  // decided once per call, before the lock (a choice changed meanwhile applies to the next upload)
  const humanOpen = mode === null && await humanOpenDefault(app, caller, space);
  // a person in the workplace uploads a file into an open team or project — a finding that may be shown
  // "despite" — the file survives closed in the same space (the server derives the decision: keepClosedHere)
  const keep = keepClosedHere(app, caller, space);
  // the "same file" search, the check, saving the original and the write — in one queue by the file fingerprint: a parallel
  // second upload waits for the first and gets already_known (or a placement) with the same id. Dead records (a refusal after
  // conversion) are still skipped — a repeat after such a refusal makes a new record, but only one
  return withKeyLock(sameFileKey(hash), async () => {

  // the same file into the same team or project: one's own record here — by locator, whatever the class (one saved closed
  // is unknown to the open database); no own one — the earlier search below (another's file, placement)
  // with the open default the person's own file in this personal space is found the same way, whatever its class
  const again = (keep || humanOpen) ? await ownFileHere(app, caller, space, hashes, a.bytes.length) : null;
  if (again) return again;

  // the same file is not a duplicate but a placement. The match is sought only among records the caller sees anyway:
  // otherwise the already_known answer would reveal that another's file exists. A placement is a write into the space: it needs
  // the right to write there (an org reader cannot "place" a document for the whole company), and it goes into the log.
  const spaces = await readableSpaces(app, caller);
  if (mode !== null) {
    // one's own personal space with a personal key (personal open, script, off): "the same file"
    // is sought by locator among OWN records whatever the class — it is one for open and closed; the answer class is the class
    // of the found record. The closed database is read only for one's own closed record (date and stages)
    // A dead record — a document the worker refused after conversion (busy, too slow, a check failure: the original is deleted,
    // conversion failed / open_check) — is not "the same file": otherwise the repeat the refusal asks for would forever hit
    // already_known. So there are several candidates, and the first live one is taken — among all, page by page;
    // a record mid-move — in_progress, not a second document
    // the external agents' address does not look for its own closed file as "the same" — the answer does not tell if it exists
    const hit = await firstLiveOwn(app, caller, { hashes, spaceId: space.id, onlyHere: false, only: closedRepeatsHidden(caller) ? "open" : undefined });
    if (hit) {
      const { own, cls: ownCls, db, rec } = hit;
      const slug = spaces.get(own.space_id)?.slug ?? (await app.db.control.query("SELECT slug FROM spaces WHERE id = $1", [own.space_id])).rows[0]?.slug ?? space.slug;
      const placeNote = own.space_id === space.id ? null
        : ownCls === "closed" ? `a personal key cannot place a closed record in ${space.slug}. Promote the record with memory_promote or upload through a T0 service`
        : `the file already exists in space ${slug}. It is already visible to you, so no placement is created in your personal space`;
      const note = [placeNote, olderVersionNote(rec, caller.scope.classes.includes(ownCls))].filter(Boolean).join(" · ") || null;
      const mark = parseOpenCheckFallback(own.open_check);
      // `by_word` — by the record itself: the document is no longer only in one's own personal space — false
      const view = mark ? await markViewFor(app, caller, { id: rec.id, spaceId: own.space_id, ownerId: caller.person!.id, raw: own.open_check }) : null;
      const result = { id: rec.id, path: recordPath(slug, "document", rec.occurred_at, rec.id), type: "document", space: slug, class: ownCls, already_known: true, bytes: a.bytes.length,
                       placed: placeNote === null, note, stages: await stagesOf(db, rec.id), queue: await queueOf(app, rec),
                       ...(view ? { open_check: view } : {}) };
      // the fallback path used up its move attempts: the document is hidden and waits for the administrator — say so
      const held = rec.conv === "failed" && rec.conv_error === "open_check_fallback_failed"
        ? " · the document is waiting to move to the closed class. It has run out of attempts, and the administrator can retry the move" : "";
      // the bytes of an older version — the English template of the session branch
      const lead = rec.older !== undefined && note ? docVersionText("known_older", { path: result.path, note }) : `This file is already in memory: ${result.path}${note ? ` · ${note}` : ""}`;
      return { result, text: `${lead}${repeatMarkTail(view, mark, "closed")}${held}`, chain: chainFacts(rec) };
    }
  } else if (caller.scope.classes.includes(cls)) {
    const db = app.db.records(cls, caller.scope);
    let placeMark: ExtendedMark | null = null;
    for (const rec of (await db.query("SELECT * FROM records_live WHERE source_hash = ANY($1::bytea[]) AND type = 'document'", [hashes])).rows) {
      if (!(await recordVisible(db, caller, rec, spaces))) continue;
      // not "the same file", as in the personal branch above: otherwise the repeat the refusal asks for hit already_known with an empty card
      if (deadRecord(rec.attrs)) continue;
      if (rec.space_id !== space.id) {
        if (!canWrite(space)) throw classDenied(tr(WORKPLACE_REQUEST.space_read_only));
        // a document of an archived space is not placed into another: its reader circle only narrows. One already
        // placed here — the already_known answer
        const home = await spaceArchived(app, rec.space_id as string);
        if (home && !(await db.query("SELECT 1 FROM record_placements WHERE record_id = $1 AND space_id = $2", [rec.id, space.id])).rowCount)
          throw archivedDenied(home.slug, home.archived_at, `This file is already in the archived space ${home.slug} (archived on ${home.archived_at.toISOString().slice(0, 10)}). An archived document cannot be placed in other spaces. The space owner or memory administrator can restore the space.`);
        // placing an open document in another space widens its reader circle — its texts pass the open-class check
        // under the current rules: the document may have reached open before the rules or before the NDA list
        if (cls === "open" && !(await db.query("SELECT 1 FROM record_placements WHERE record_id = $1 AND space_id = $2", [rec.id, space.id])).rowCount) {
          // an agent that reads closed does not place a file in open without permission: before reading the texts;
          // with permission — the placement is logged (extended_open), the record itself is neither changed nor marked
          placeMark = await extendedOpenGate(app, caller, { attempt: "placement", space: { id: space.id, slug: space.slug }, recordId: rec.id });
          // the original is unreadable or over the limit — a refusal without findings; conversion is unrelated to placement.
          // A document shown to agents "as text only" (original_closed) — scans are not dropped: the consent was for the reader
          // circle of that space
          const tree = await treeTexts(app, "open", rec.id, { live: true });
          const guard = { via: "upload" as const, spaceId: space.id, recordId: rec.id, texts: tree.texts, unchecked: moveUnchecked(tree.unchecked, rec.attrs?.original_closed === true) };
          if (keep) {
            // a person in the workplace uploads a file into an open team or project: an open
            // copy from another space with a finding (shown there "despite" or opened by word) or one shown there
            // "as text only" is not placed here — the consent was for its circle. The file lands as a new record here, as if
            // there were no first copy: a finding that may be shown — closed with a mark (admitRecord → guardOpenKeepClosed),
            // the rest — the ordinary refusal; the worker checks a PDF. The source record and its placements stay, there is no
            // open_check_refused event for another's record. "Not checked" (busy, the original unreadable) — the ordinary refusal
            const out = await openCheckOutcome(app, caller, guard);
            if (out.unchecked && out.unchecked !== "partial_text") await refuseOpen(app, caller, guard, out);
            if (out.unchecked || out.findings.length) { placeMark = null; continue; }
          } else await guardOpen(app, caller, guard);
        }
        const placed = await db.query("INSERT INTO record_placements (record_id, space_id, placed_by) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING", [rec.id, space.id, caller.person!.id]);
        if (placed.rowCount) await audit(app, caller, { event_type: "write", class: cls, record_ids: [rec.id], space_id: space.id,
          details: { op: "placement", type: "document", from_space: rec.space_id, ...markEvent(placeMark), ...(caller.transport ? { via: caller.transport } : {}) } });
        else placeMark = null;
      }
      // the record's home space by its own slug, also when the caller reads the record through another space: the path then
      // is the one memory_search and memory_read give for it
      const here = rec.space_id === space.id;
      const slug = here ? space.slug : spaces.get(rec.space_id)?.slug ?? await spaceSlug(app, rec.space_id as string) ?? space.slug;
      const path = recordPath(slug, "document", rec.occurred_at, rec.id);
      const note = here ? null
        : placedNote({ path, home: slug, target: space.slug, titleKept: typeof a.title === "string" && a.title.trim() !== "" && a.title.trim() !== (rec.title ?? "") });
      const result = { id: rec.id, path, type: "document", space: slug, class: cls, already_known: true, bytes: a.bytes.length,
                       placed: true, note, stages: await stagesOf(db, rec.id), queue: await queueOf(app, rec.attrs) };
      return { result, text: `${note ?? `This file is already in memory: ${path} · it is already in ${slug}, so nothing new was saved`}${placeMark ? JOURNAL_TAIL : ""}`, chain: chainFacts(rec) };
    }
    // no current document has these bytes, an older version of one does — the answer is its current version, not a new record
    const older = await olderVersionHit(db, caller, cls, hashes, spaces);
    if (older) {
      const { head, version } = older;
      const slug = spaces.get(head.space_id)?.slug ?? space.slug;
      const note = olderVersionNote({ ...head, older: version })!;
      const result = { id: head.id, path: recordPath(slug, "document", head.occurred_at, head.id), type: "document", space: slug, class: cls, already_known: true, bytes: a.bytes.length,
                       placed: head.space_id === space.id, note, stages: await stagesOf(db, head.id), queue: await queueOf(app, head.attrs) };
      return { result, text: docVersionText("known_older", { path: result.path, note }), chain: chainFacts(head) };
    }
  } else if (!closedRepeatsHidden(caller)) {
    // the space class is unavailable to the key (a T2 key → closed): "the same file" is sought by locator among OWN records
    // (the external agents' address does not look: the document lands as a new record)
    // (owner = the caller). Of the closed database only the metadata of the caller's own records is read: the date, the version,
    // the file's fingerprint, the conversion, version and queue marks, the stages; no text and no file. The contract's already_known
    // promise is kept; a placement into another closed space is not made for a key that does not read the class — the answer text says so honestly.
    // Dead ones are passed over and the next candidate is taken, and the bytes of an older version of an own document answer
    // with its current version, as in the branches above
    const hit = await firstLiveOwn(app, caller, { hashes, spaceId: space.id, onlyHere: false, only: cls });
    if (hit) {
      const { own, db, rec } = hit;   // db — own record metadata (date, stages), as for memory_remember into closed
      const slug = spaces.get(own.space_id)?.slug ?? (await app.db.control.query("SELECT slug FROM spaces WHERE id = $1", [own.space_id])).rows[0]?.slug ?? space.slug;
      // no placement into the requested space was made — we say so in both MCP and REST:
      // otherwise the client gets 200 and a link to ANOTHER space, and nobody knows the request was not done
      const placeNote = own.space_id !== space.id
        ? `a personal key cannot place a closed record in ${space.slug}. Promote the record with memory_promote or upload through a T0 service` : null;
      // the key does not read this class: the note sends it to the workspace, not to "replaces" (which would answer not_found)
      const note = [placeNote, olderVersionNote(rec, false)].filter(Boolean).join(" · ") || null;
      const result = { id: rec.id, path: recordPath(slug, "document", rec.occurred_at, rec.id), type: "document", space: slug, class: cls, already_known: true, bytes: a.bytes.length,
                       placed: placeNote === null, note, stages: await stagesOf(db, rec.id), queue: await queueOf(app, rec) };
      // the bytes of an older version — the English template of the session branch
      const text = rec.older !== undefined && note ? docVersionText("known_older", { path: result.path, note }) : `This file is already in memory: ${result.path}${note ? ` · ${note}` : ""}`;
      return { result, text, chain: chainFacts(rec) };
    }
  }
  // A file for conversion has no text yet: the `converted` stage brings the markdown and fills record_content.text.
  // A text file in UTF-16 or in the configured legacy code page (locale.legacy_charset) is read as such, not as "\uFFFD"
  const profile = CONVERTER_FAST_PROFILE;   // memory works with the converter in fast mode only
  // the pending mark with the route of this record, chosen from the captured decision; a reader record is a document of
  // BUILT_IN_FORMATS that a built-in reader takes (no converter was configured when its format was accepted)
  const pending = converting ? pendingConversionMark({ profile, format, converterConfigured }) : null;
  const reader = pending?.route !== undefined && format ? READER_NAME[format] ?? null : null;
  // a UTF-8 file with broken bytes is checked in both readings: the first is stored. JSON text with non-Latin
  // letters as "\uXXXX" codes — decoded as well: the agent reads the codes, the rules would not
  // the record text — in NFC with LF: a Mac file in NFD, with CRLF or only CR is found by a "résumé" search, and the outline and
  // section reads work; the original is stored byte for byte, the fingerprint is by bytes. Other readings are checked alike
  const legacy = legacyCharsetOf(app.settings);
  const readings = converting ? [""] : decodeVariants(a.bytes, legacy, legacyScanCharsetsOf(app.settings)).map(recordText);
  const [text = "", ...otherReadings] = readings;
  const jsonReadings = [...new Set(readings.flatMap((r) => jsonTextVariants(r, mime)))];
  const { occurredAt, dateSource } = uploadDate(a.occurred_at, converting ? null : text, mime, instanceTz(app.settings));
  const entities = await resolveEntities(app, entityKeys, caller);
  // the record id — in advance: it is part of the original's key, and the original goes into storage before the rows are written
  const recordId = newId();
  // processing lane of the new document: set here, by the upload path, never inside createRecord — copies made by
  // hand-over, custody or the work profile keep their own lane
  const lane = await intakeLane(app, documentEstimate(app, text, converting));
  const draft: NewRecord = {
    id: recordId, type: "document", space, title: a.title?.trim() || a.filename, text, method: "source_document", origin: "human", sourceKind: "upload", sourceRef: a.sourceRef ?? a.filename,
    sourceHash: hash, occurredAt, domains: checkDomains(app, a.domains), entities, ownerId: caller.person!.id, needsConversion: converting, convertFormat: format,
    // a PDF into a team or project from the workplace: the worker lets a finding in the converted text survive
    // closed in the same space, not as a final refusal (convert.ts)
    // the text original's encoding — for charset on output (originals.ts): the parameter is not written into original_mime —
    // the type goes to the edge too, where the bridge accepts only "type/subtype" (x-mime in bridge-api.yaml)
    // an office document of a built-in reader: the charset its bytes are read in, and the digest of the bytes as stored — the
    // first read compares the original with it, so an object exchanged since the upload is not taken for the original
    attrs: { filename: a.filename, ...(pending ? { conversion: pending } : { original_charset: textCharset(a.bytes, legacy) }),
             ...(pending?.route === CONVERSION_ROUTE_OFFICE
               ? { original_charset: textCharset(a.bytes, legacy), source_sha256: createHash("sha256").update(a.bytes).digest("hex") } : {}),
             ...(keep && converting ? { keep_closed_on_findings: true } : {}), ...lane, ...(dateSource ? { date_source: dateSource } : {}) },
    openCheckExtra: [...otherReadings, ...jsonReadings].map((value) => ({ field: "text", value })),
    // personal open: a document into one's own personal space — open after the check, a finding — closed with a mark
    ...(mode === "open" || humanOpen ? { classOverride: "open" as const, personalOpen: true } : {}),
    ...(keep ? { keepClosed: true } : {}),
  };
  // the right to write, the class and the open check (title, file name, text; the text of a converter format
  // the worker checks at the converted stage) — before saving the original: a refused file does not land in open storage, and
  // a file with a finding in the personal space goes straight to closed — the open bucket is not touched
  // the person's daily volume (limits.upload_daily): only a new file spends it — a repeat and a placement have answered above;
  // a check refusal, an unsaved original or a write failure give the room back
  const { created, original } = await withUploadDaily(app, caller, a.bytes.length, async () => {
  const admitted = await admitRecord(app, caller, draft);
  // each record has its own key: an identical file of another person lands next to it, not under the same key
  const key = originalKey(app.instanceId, occurredAt, hash, recordId, a.filename);
  // storage down — the document is accepted (it has the text), but the lost original goes to the log and health, not swallowed
  const original = await originalPut(app, admitted.cls, () => app.storage.put(admitted.cls, key, a.bytes, mime));
  // …except a document for conversion: nothing to convert if the original is not saved — the converter reads it from storage
  if (converting && !original.ok) throw invalid(originalRefusal(original.reason));
  draft.original = { key: original.ok ? key : null, mime, bytes: a.bytes.length, pages: (text.match(/<!--\s*page:\s*\d+\s*-->/g) ?? []).length || null, language: null };
  return { created: await createRecord(app, caller, draft, admitted), original };
  });
  const note = original.ok ? null : originalNote(original.reason), originalTail = note ? ` · ${note}` : "";
  const result = { id: created.id, path: created.path, type: "document", space: created.space, class: created.class, already_known: false, bytes: a.bytes.length,
                   placed: true, note, original_stored: original.ok, ...(!original.ok ? { original_reason: original.reason } : {}),
                   stages: created.stages, queue: await queueOf(app, lane, created.stages.length),
                   ...(outsideView(caller, created.openCheck) ? { open_check: outsideView(caller, created.openCheck)! } : {}),
                   // an upload by an agent with extended access by the administrator's permission: marked and in the log
                   ...(created.extended ? { extended_write: true as const } : {}),
                   // explicit entities of the call: what did not link — as in memory_remember
                   ...(entityKeys?.length ? { entities_unresolved: entities.unresolved } : {}) };
  const marked = created.extended ? MARKED_TAIL : "", unresolved = unresolvedTail(entities.unresolved) + originalTail;
  // headed for a shared open space, a finding in the name or the text sent it closed to the author's personal space (calls.md 11)
  if (created.intended) { const r = redirectedAnswer(app, caller, created, result); return { result: r.result as typeof result, text: caller.edgeCall ? r.text : `${r.text}${unresolved}` }; }
  // a call from outside whose file a finding saved closed in its own personal space: the answer of calls.md 11
  if (mode === "open" && caller.edgeCall && created.fallback) { const r = redirectedAnswer(app, caller, created, result); return { result: r.result as typeof result, text: r.text }; }
  // personal open: open, a PDF before the text check, or closed with the reason. The REST answer (IngestResult) carries no text
  if (mode === "open") return { result, text: `${personalOpenText(created.path, created.fallback, reader ? "reader" : converting ? "pdf" : "document", profile, adviceFor(caller), describeWhen(lane), reader)}${unresolved}` };
  if (humanOpen)
    return { result, text: `${uploadDefaultText(created.fallback ? "saved_hidden_by_check" : converting && created.class === "open" ? "saved_open_pending_conversion" : "saved_open", created.path)}${unresolved}` };
  // saved closed in a team or project — the reason (this is the author and their own file) and where to show it to agents
  if (keep && created.fallback)
    return { result, text: `Document saved, but agents cannot see it yet: ${created.path} · ${openCheckWhy(created.fallback)}. People of the space see it in the workspace. `
                           + `Its author can show it to agents with the button “Make available to agents”: ${showAnywayWhere(created.id, workplaceUrl(app, showAnywayPath(created.id)))}${unresolved}` };
  // to a script key and with agents' writes off, the MCP answer says why the document in the personal space is closed
  const hint = `${mode === "script" && created.class === "closed" ? ` · ${SCRIPT_HINT}` : ""}${closedHint(app, caller, created.class, created.id)}${mode === "off" ? ` · ${OFF_HINT}: ${workplaceWhere(app, "/keys", "Keys and agents")}` : ""}`;
  return { result, text: converting
    ? `Document accepted: ${created.path} · class ${created.class} · ${reader ? `its text will be read by the built-in ${reader} reader` : `it will be converted to markdown (profile ${profile})`}, then indexed and described — follow the stage converted${hint}${unresolved}${marked}`
    : `Document accepted: ${created.path} · class ${created.class} · indexing has started, ${describeWhen(lane)}${hint}${unresolved}${marked}` };
  });
}

/** Text uploads whose front matter may carry the document's own date. */
const FRONT_MATTER_MIME = new Set(["text/markdown", "text/x-markdown", "text/plain"]);

/**
 * The date of a new document and its mark (attrs.date_source). The caller's `occurred_at` — as given, no mark: nothing
 * changes it later. Without it: a full date in the front matter of a Markdown or text file (`date:`, `created:`), not after
 * today — noon of that day in the installation's zone, `content`; otherwise the moment of upload, `upload` — the describe
 * stage may set the date it finds in the content (workers jobs/document-dates.ts). `text` — the record text of a text
 * upload, null for a file the converter reads (its date comes from the describe stage only).
 */
export function uploadDate(given: string | undefined, text: string | null, mime: string, tz: string, now = new Date()): { occurredAt: Date; dateSource: DateSource | null } {
  if (given) return { occurredAt: parseWhen(given, tz), dateSource: null };
  const day = text !== null && FRONT_MATTER_MIME.has(mime) ? frontMatterDay(text) : null;
  return day && dayNotAfter(day, now, tz) ? { occurredAt: documentDayInstant(day, tz), dateSource: "content" } : { occurredAt: now, dateSource: "upload" };
}

/** "Process now": the right — as for reading; a T2 key and a closed record — class_denied without reading the closed DB. */
export async function processNow(app: App, caller: Caller, id: string) {
  const loc = await locate(app, id);
  if (!loc || loc.deleted) throw notFound();
  // the external agents' address: one's own closed record — as a missing one, without hints about it
  if (isExternal(caller) && loc.class === "closed") throw notFound();
  const spaces = await readableSpaces(app, caller, { archived: true });   // processing is not content: for an archive member — as reading
  const mine = loc.owner_id === caller.person?.id || spaces.has(loc.space_id);
  if (!mine) throw notFound();
  // another's closed record to an extended key — "no such record": decided by locator, the closed database is not opened
  if (!classAllowed(caller, loc.class, loc.owner_id)) throw notFound();   // vis-ok: the gate from visibility.ts
  // own closed record with a T2 key: ownership comes from the locator, no closed database needed — an honest class_denied, not "no record"
  if (!caller.scope.classes.includes(loc.class)) {
    // one's own record closed by the open check: the reason from the locator — to the author only; the person cannot open it
    // (the same mark), so the advice is the one of the mark (openCheckAdvice), not "open it"
    const mark = loc.owner_id === caller.person?.id ? parseOpenCheckFallback(loc.open_check) : null;
    const view = mark ? await markViewFor(app, caller, { id, spaceId: loc.space_id, ownerId: loc.owner_id, raw: loc.open_check }) : null;
    // outside own personal space (view `foreign`): no reasons — else "process now" would probe a closed record's findings
    if (mark && view && !view.kinds)
      throw new MemoryError("class_denied", `The record is hidden from agents. It is processed automatically, and this key cannot process it. Only the author can show it to agents in the workspace: ${showAnywayWhere(id, workplaceUrl(app, showAnywayPath(id)))}`,
                            { details: { open_check: view } });
    if (mark && view) throw new MemoryError("class_denied", `The open check closed the record: ${openCheckWhy(mark)}. It is processed automatically, and this key cannot process it. ${openCheckAdvice(mark, { tool: keyHasTool(caller, "memory_open"), byWord: view.by_word, write: keyCanSave(caller) })}`,
                                    { details: { open_check: view } });
    throw classDenied("A T2 key cannot process closed records. Use a T0 service or ask the person to show the record to agents in the workspace");
  }
  const db = app.db.records(loc.class, caller.scope);
  const rec = (await db.query("SELECT id, type, class, token_count, space_id, audience, owner_id FROM records_live WHERE id = $1", [id])).rows[0];
  if (!rec || !(await recordVisible(db, caller, rec, spaces))) throw notFound();
  app.limiter.check(caller, "memory_process_now");

  // a long transcript runs in the day too — in parts, one long meeting at a time (not only at night).
  // The button is an explicit request: the daily token cap does not apply, the earlier night move (deferred_*) is lifted
  const before = await stagesOf(db, id);
  const raised = Boolean((await db.query("SELECT 1 FROM records WHERE id = $1 AND attrs ? 'process_now_at'", [id])).rowCount);
  // wake_requested_at — "now" for the pass running this minute: its converter wait (StageWait) ends with a retry
  // at once, not at the term; process_now_at gives the place in the converter queue
  // an explicit request outranks documents that entered the day lane by default: the intake mark goes
  await db.query("UPDATE records SET attrs = (attrs - 'deferred_reason' - 'deferred_to_night_at' - 'process_now_by') || jsonb_build_object('process_now_at', now(), 'wake_requested_at', now()) WHERE id = $1", [id]);
  // a failed conversion: the cycle counters start anew (run retries, generations,
  // document errors), but `action_seq` and `gen` never do: the keys of the new run and upload are fresh, the converter processes
  // the document anew instead of repeating the earlier answer. What to do next is decided by `next_action` (the worker)
  await db.query(
    `UPDATE records SET attrs = jsonb_set(attrs, '{conversion}', (attrs -> 'conversion')
              || '{"reruns": 0, "gen_bumps": 0, "doc_errors": 0, "ocr_reruns": 0, "failed_reruns": 0, "doc_error_limit_at": null, "first_doc_error_at": null}'::jsonb)
      WHERE id = $1 AND jsonb_typeof(attrs -> 'conversion') = 'object'
        AND EXISTS (SELECT 1 FROM record_stages s WHERE s.record_id = $1 AND s.stage = 'converted' AND s.status = 'failed')`, [id]);
  await markVersionRetried(db, id);   // a failed converted version is a retry for the worker (head_newer), before the reset below
  // failed ones, ones waiting for the model and ones waiting for the converter (`converter_wait:*`): the retry term and the
  // "busy"/"slow" counters start anew, the job moves to now (kick → schedule, the "now" lane); the model pause and fallback,
  // the converter pause and switch still apply — the button does not bypass them, waiting spends no attempts
  await db.query(
    `UPDATE record_stages SET status = 'pending', attempts = CASE WHEN status = 'failed' THEN 0 ELSE attempts END, last_error = NULL,
            retry_at = NULL, first_busy_at = NULL, busy_retries = 0, slow_retries = 0, updated_at = now()
      WHERE record_id = $1 AND (status = 'failed'
            OR (status = 'pending' AND (busy_retries > 0 OR slow_retries > 0 OR retry_at IS NOT NULL OR COALESCE(last_error, '') LIKE 'model_%'
                                        OR COALESCE(last_error, '') LIKE 'converter_wait:%')))`, [id]);
  await app.queue.kick({ instance: app.instanceId, class: loc.class, record_id: id, lane: "now" });
  const pending = before.filter((s) => s.status !== "done" && s.status !== "skipped").length;
  const queue = await queueOf(app, { process_now_at: true }, pending);
  const result = { id, stages: await stagesOf(db, id), queue, priority_raised: raised };
  await audit(app, caller, { event_type: "processing", class: loc.class, record_ids: [id], details: { tool: "memory_process_now", lane: queue.lane } });
  return { result, slugPath: { space_id: rec.space_id as string, type: rec.type as string }, text: `Added to the “now” queue. Jobs ahead: ${queue.position ?? "?"}` };
}

/**
 * The person in memory_me and GET /me. given_name — the name to address them by (people.attrs.given_name: the directory,
 * the identity provider or the org table) — only when known: the workplace greets by it, else takes a name from the full name (display_name).
 */
export function mePerson(p: PersonRow, instance: string) {
  const given = p.given_name?.replace(/\s+/g, " ").trim().slice(0, 100);
  return { login: p.login, display_name: p.display_name, ...(given ? { given_name: given } : {}), department: p.department, role: p.role, instance };
}

/**
 * key.expires_warning of memory_me: 14 days before the end of a person's key; none for a service acting on
 * behalf of a person (not about its key), a preview key and a workplace session (the person just signs in again). An
 * agent connection from outside gets the connection's own text (connectionExpiryWarning); a key — the page "Keys and
 * agents" only.
 */
export function meExpiresWarning(app: App, caller: Caller, now = Date.now()): string | null {
  if (caller.onBehalfOf || caller.preview || caller.keyKind === "session") return null;
  if (caller.keyKind === "connection" && caller.expiresAt) return connectionExpiryWarning(caller.expiresAt, now, caller.connectionOrigin ?? "keycloak");
  return personKeyWarning(app, caller.expiresAt, now);
}

/**
 * `o.mcp` — the answer of tools/call memory_me: the text gets the first-minute lines in the words of `texts`, and the
 * latest personal notes are read (their ids join the read event; `recent_notes` goes into a lean answer, mcp-shape.ts).
 * Without it (REST GET /me) — the plain answer, journal and text, without those lines and notes.
 */
export async function me(app: App, caller: Caller, tools: string[], o: { mcp?: { texts: McpTexts } } = {}) {
  if (!caller.person) throw notFound();
  // spaces — only active ones (with their counts); archived_spaces — readable archived ones with records
  const all = [...(await readableSpaces(app, caller, { archived: true })).values()];
  const spaces = all.filter((s) => !s.archived_at);
  const archivedSpaces = (await archivedWithRecords(app, all.filter((s) => s.archived_at).map((s) => s.id))).size;
  const spaceIds = spaces.map((s) => s.id);
  // The count is what the person sees in the space: before, only records of the
  // "space" scope counted, and meetings with their summaries and decisions ("people" scope) did not — "Personal: 0 records" with
  // 18 in "My records". Now — the same builder and the same selection as the space list (memory_list /spaces/<slug>,
  // list.ts): the selection visibility rule (listingSpec: the "space" scope, the author by access.author_rule, the people list),
  // the class gate (an extended key in closed — own ones only), the record's home or a placement in the space; those held in "Company
  // common knowledge" are not counted. Others' records the person does not read are not counted.
  const counts = await spaceRecordCounts(app, caller, spaceIds);
  // "hidden by the closed class": the person must tell "empty" from "there, but not visible".
  // Counted by control DB locators — the closed DB is not queried. To the external agents' address — 0 (hiddenClosedSql — null)
  const hidden = new Map<string, number>();
  // the department code — only for department spaces: the workplace does not promise AD groups, a name and
  // ownership transfer there — the org table sets them. Others have no field: the answer at each agent session start stays lean
  const unitIds = [...new Set(spaces.map((s) => s.org_unit_id).filter((x): x is string => Boolean(x)))];
  const unitCode = new Map<string, string>(unitIds.length
    ? (await app.db.control.query("SELECT id, code FROM org_units WHERE id = ANY($1::uuid[])", [unitIds])).rows.map((r) => [r.id as string, r.code as string]) : []);
  const hiddenCond = hiddenClosedSql(caller);
  if (hiddenCond && spaceIds.length) {
    const args: unknown[] = hiddenCond.includes("$me") ? [spaceIds, caller.person.id] : [spaceIds];
    const { rows } = await app.db.control.query(
      `SELECT l.space_id, count(*)::int AS n FROM record_locations l
       WHERE l.space_id = ANY($1::uuid[]) AND l.class = 'closed' AND NOT l.deleted AND ${hiddenCond.replace("$me", "$2")} GROUP BY l.space_id`, args);
    for (const r of rows) hidden.set(r.space_id, r.n);
  }
  // the work profile: only to the person's agent with its own key and with the switch on — otherwise no field
  const prof = await meProfile(app, caller, new Map(all.map((s) => [s.id, s])));
  // the "How we work" map: the path of a map visible to the caller — with the switch on and not for a workplace
  // session; otherwise no guide_path field
  const guides = await meGuidePaths(app, caller, spaces);
  const result = {
    person: mePerson(caller.person, app.instanceId),
    key: { kind: caller.keyKind, tier: caller.tier, client_label: caller.clientLabel,
           // the key program and the personal mode: null — not set (cloud), for a session and a service
           client_kind: caller.clientKind, ...personalClassForKey(caller),
           // writing into open: allowed — as usual; denied — the agent reads closed and does not write into open;
           // marked — writes with a mark and a log entry by the administrator's permission
           open_write_mode: openWriteMode(caller),
           expires_at: caller.expiresAt ? new Date(caller.expiresAt).toISOString() : null,
           on_behalf_of: caller.onBehalfOf ? caller.person.login : null, preview: caller.preview,
           // 14 days before the end of a person's key term; to a service key "on behalf of" — not about its key; a workplace
           // session is not a key: when it ends the person just signs in again
           expires_warning: meExpiresWarning(app, caller) },
    // the memory address for this key: to a cloud agent — access.cloud_agent_base_url, otherwise (and to a workplace
    // session) — access.public_base_url; empty — the panel takes it from the request URL. The "Skill archive" line uses it too
    public_base_url: agentBaseUrl(app, caller),
    // the cloud agents' address setting value: the workplace builds connection commands from it; not set — null
    cloud_agent_base_url: cloudAgentBaseUrl(app),
    // the person's workplace address: "Meetings with me" — <address>/meetings; not set — no field
    ...(workplaceUrl(app) ? { workplace_url: workplaceUrl(app)! } : {}),
    // the agent's personal notebook: on — notes of a key without the closed class into personal are open, the owner sees them
    notebook: caller.person.notebook !== false,
    // "what to write here" — trimmed: the answer at the start of every agent session stays lean;
    // in full — memory_list of the space and the card GET /me/spaces/{slug}
    spaces: spaces.sort((a, b) => cmp(a.slug, b.slug)).map((s) => ({ slug: s.slug, kind: s.kind, name: s.name, description: shortDescription(s.description),
      role: s.role, default_class: s.default_class, counts: counts.get(s.id) ?? { records: 0, unprocessed: 0 }, hidden_closed: hidden.get(s.id) ?? 0,
      ...(s.org_unit_id && unitCode.has(s.org_unit_id) ? { org_unit: unitCode.get(s.org_unit_id)! } : {}),
      ...(guides ? { guide_path: guides.get(s.id)?.path ?? null } : {}) })),
    // archived ones (read only, outside the default search): the list — memory_list /spaces with filters.archived: true
    archived_spaces: archivedSpaces,
    limits: app.limiter.snapshot(caller, tools),
    // what a document upload accepts — from the same place in the code as the check in upload()
    upload: await uploadCapabilities(app, undefined, caller),
    // the client program — as a short line and only for one's own actions (actor "me"): the full object — GET /me/audit;
    // the agent does not see a colleague's program, the answer at the start of every agent session stays lean; without
    // the workplace's automatic lists and without widened_by_human: the recent_actions schema is strict
    // to the external agents' address — without record_ids
    recent_actions: await recentActions(app, caller.person.id, { noRecordIds: isExternal(caller) }),
    ...(prof ? { profile: prof.profile } : {}),
    // the memory's clock: the agent has none of its own — times in answers are UTC, a local time the person names is read
    // in their zone, and when that is unknown, in the memory's (locale.timezone, as the server reads such a time itself)
    now: new Date().toISOString(),
    timezone: instanceTz(app.settings),
  };
  // the latest personal notes of the open class — only for the MCP answer (me-first-minute.ts)
  const notes = o.mcp ? await recentNotes(app, caller, spaces, tools) : [];
  // the shown profile — in the read event: the record id, no text; the ids of the shown notes, in the same event
  const shown = [...(prof?.recordId ? [prof.recordId] : []), ...notes.map((n) => n.id)];
  await audit(app, caller, { event_type: "read", ...(shown.length ? { class: "open" as const, record_ids: shown } : {}), details: { tool: "memory_me" } });
  const hiddenTotal = [...hidden.values()].reduce((a, b) => a + b, 0);
  return { result, text: meResultText(result, archivedSpaces, hiddenTotal, prof?.line ?? "", o.mcp?.texts ?? textsOf(app), o.mcp ? meFirstMinuteView(result, notes, tools) : undefined),
           ...(o.mcp ? { lean: { recent_notes: recentNotesView(notes) } } : {}) };
}

/**
 * The parts both counts below share, per class: the visibility rule and the held ids (a class whose gate is none is not
 * queried), and two selections of the records the caller sees in the spaces. `home` — a record whose own space is one of
 * them; `placed` — a record of the "space" scope (as the visibility rule reads placements) placed into one of them from
 * another space, one row per placement. Each stays on the index by space: a space without placements costs what it cost
 * before placements were listed (an OR with the placements per record makes the planner scan the whole table).
 */
async function* countParts(app: App, caller: Caller, spaceIds: string[], classes: readonly DataClass[]) {
  const spec = listingSpec(app, caller, spaceIds);
  const org = await orgSpace(app);
  const orgShown = !!org && spaceIds.includes(org.id);
  for (const cls of classes) {
    const args: unknown[] = [], bind = binder(args);
    const vis = visibleSql(spec, cls, bind);
    if (vis === null) continue;                                 // gate none: the class is not queried
    const held = orgShown ? await heldIds(app, caller, cls) : [];
    const spaces = bind(spaceIds), notHeld = held.length ? ` AND r.id <> ALL(${bind(held)}::uuid[])` : "";
    yield {
      db: app.db.records(cls, caller.scope), args,
      home: `FROM records_live r WHERE ${vis} AND r.space_id = ANY(${spaces}::uuid[])${notHeld}`,
      placed: `FROM records_live r JOIN record_placements pl ON pl.record_id = r.id
                WHERE ${vis} AND ${SPACE_SCOPE_SQL} AND pl.space_id = ANY(${spaces}::uuid[]) AND pl.space_id <> r.space_id${notHeld}`,
    };
  }
}

const UNPROCESSED_SQL = "count(*) FILTER (WHERE EXISTS (SELECT 1 FROM record_stages s WHERE s.record_id = r.id AND s.status IN ('pending','running','failed')))";

/**
 * Records per space that the caller sees there: memory_me `spaces[].counts` (the rule is described in me()), and "What my
 * agent sees" with a personal key's caller of the same person and the open class only. `classes` — the classes to
 * count; by default the caller's. The space of a record: its home and every space it is placed in — the same records the
 * list of the space shows (list.ts inSpaceSql), each counted once per space. A sum over spaces counts a record placed into
 * a second space twice: a total over spaces is recordTotal.
 */
export async function spaceRecordCounts(app: App, caller: Caller, spaceIds: string[], classes: readonly DataClass[] = caller.scope.classes)
  : Promise<Map<string, { records: number; unprocessed: number }>> {
  const counts = new Map<string, { records: number; unprocessed: number }>();
  for await (const p of countParts(app, caller, spaceIds, classes)) {
    const { rows } = await p.db.query(
      `SELECT space_id, sum(n)::int AS n, sum(u)::int AS u FROM (
         SELECT r.space_id, count(*) AS n, ${UNPROCESSED_SQL} AS u ${p.home} GROUP BY r.space_id
         UNION ALL
         SELECT pl.space_id, count(*) AS n, ${UNPROCESSED_SQL} AS u ${p.placed} GROUP BY pl.space_id) t GROUP BY space_id`, p.args);
    for (const r of rows) { const c = counts.get(r.space_id) ?? { records: 0, unprocessed: 0 }; c.records += r.n; c.unprocessed += r.u; counts.set(r.space_id, c); }
  }
  return counts;
}

/** The records the caller sees in the spaces, each once however many of them it shows in (spaceRecordCounts per space). */
export async function recordTotal(app: App, caller: Caller, spaceIds: string[], classes: readonly DataClass[] = caller.scope.classes): Promise<number> {
  let n = 0;
  for await (const p of countParts(app, caller, spaceIds, classes))
    n += (await p.db.query(`SELECT count(*)::int AS n FROM (SELECT r.id ${p.home} UNION SELECT r.id ${p.placed}) t`, p.args)).rows[0]?.n ?? 0;
  return n;
}

/** The memory_me answer fields its text shows. */
export interface MeTextResult {
  person: { display_name: string; login: string };
  key: { kind: string; tier: string; client_kind: string | null; on_behalf_of: string | null; open_write_mode: OpenWriteMode; expires_warning: string | null };
  spaces: { length: number };
  /** The memory's clock (absent in a result of an older shape: no line). */
  now?: string; timezone?: string;
}

/** The gateway part of the line for meText: strips a leading " · " from the open-write and profile fragments; meText joins the nonempty fragments. */
const mePart = (s: string): string => s.replace(/^ · /, "");

/**
 * The view and gateway parts for the memory_me text (@memory/mcp-core meText): the key — kind and level, script key, service
 * on behalf, writing into open; after the space count — hidden by the closed class (not in mcp-core views) and the profile.
 */
export function meTextArgs(result: MeTextResult, archivedSpaces: number, hiddenTotal: number, profileLine: string, firstMinute?: MeFirstMinute): [MeView, string[]] {
  const k = result.key;
  return [{
    display_name: result.person.display_name, login: result.person.login,
    key_marks: [`${k.kind}/${k.tier} key`, k.client_kind === "script" ? "script key: writes to your personal space are closed" : "", k.on_behalf_of ? `service on behalf of ${k.on_behalf_of}` : "",
                mePart(openWriteLine(k.open_write_mode))],
    spaces: result.spaces.length, archived_spaces: archivedSpaces, warning: k.expires_warning, ...(firstMinute ? { first_minute: firstMinute } : {}),
    // the memory's clock: a line of the MCP answer (with the first-minute part); REST keeps its one line
    ...(firstMinute && result.now ? { clock: { now: result.now, timezone: result.timezone ?? null } } : {}),
  }, [hiddenTotal ? `hidden by the closed class: ${hiddenTotal}` : "", mePart(profileLine)]];
}

/**
 * The memory_me answer text: the summary line about the person, key and spaces is followed by the optional expiry
 * warning, the optional memory clock and the first-minute lines when supplied. `profileLine` — the profile line from
 * meProfile (with " · " first) or empty. `firstMinute` — the first-minute lines (the MCP answer); absent — no such lines.
 */
export function meResultText(result: MeTextResult, archivedSpaces: number, hiddenTotal: number, profileLine: string, texts: McpTexts, firstMinute?: MeFirstMinute): string {
  return meText(...meTextArgs(result, archivedSpaces, hiddenTotal, profileLine, firstMinute), texts);
}
