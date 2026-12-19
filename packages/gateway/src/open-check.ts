// The check of a write into the open class: remember, upload, move, open;
// also the space metadata (name, description, slug) on creation and renaming, for open and closed spaces.
// The rules and the check: packages/shared/src/open-check.ts (the worker checks PDF text after the converter with the same code),
// it runs in a separate thread with a timeout (open-check-runner.ts); the full record texts are in open-check-texts.ts.
// A refusal is open_check (422) with reasons and a hint where to write; the match goes neither into the answer nor the journal.
import { acceptedSettings, despiteSettings, joinedTexts, log, MemoryError, OPEN_CHECK_MAX_FINDINGS, openCheckFaultHit, openCheckReasonsIn, openCheckRefused, openCheckUncheckedText, openCheckSettings,
         openCheckTimeoutUnchecked, openCheckTruncated, openTreeTexts, legacyCharsetOf, legacyScanCharsetsOf, OpenCheckTimeout, ruleOpenableByWord, runOpenCheck, sampleEveryRule, showAnywayPath, showAnywayWhere, strictOpenCheckSettings,
         sweepRules, CONVERTER_FORMAT_KIND, type ConverterFormat, type ConverterFormatKind, type DataClass, type FallbackFinding, type OpenCheckFinding, type OpenCheckSettings, type OpenCheckText, type OpenCheckUnchecked, type OpenTreeTexts, type TreeTextSources, logText } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import { canWrite, readableSpaces } from "./access.ts";
import { audit } from "./audit.ts";
import { QueueFull, Semaphore } from "./concurrency.ts";
import { isHumanSession } from "./workplace.ts";
import { textLocaleOf } from "./request-locale.ts";
import { OPEN_CHECK_REFUSAL } from "./messages/open-check.ts";
import { t, type Locale, type Message, type ParamsArg } from "@memory/i18n";
import { currentLocale } from "@memory/i18n/context";

export type OpenVia = "remember" | "upload" | "promote" | "open" | "space" | "open_word" | "link" | "correct" | "handover";

/**
 * Space metadata (via space) is checked under the record's field names: the name and
 * description as title and text (an agent sees them together in memory_me — the join catches "a name in the title, an email
 * in the description"), the slug with spaces for hyphens as the address (source): the case of an NDA-list name does not matter,
 * and "Acme" from the list finds acme-crm (a lowercase slug would never match an entry written "with a capital letter").
 * No transliteration: the administrator adds a client's Latin spelling to the list as a separate line. "About the space"
 * (readme) is like the summary: its own record field, so a finding comes back under its own name, and in the same
 * join "title + summary + text" — an agent reads the description and readme together in memory_list. Findings
 * come back under the space field names.
 */
export const SPACE_META_FIELDS: Readonly<Record<string, string>> = { name: "title", description: "text", readme: "summary", slug: "source" };

/** Texts under other field names (`as`: own → the checked field) and the reverse mapping of findings. */
export function aliasTexts(texts: OpenCheckText[], as: Readonly<Record<string, string>>): { texts: OpenCheckText[]; back: (f: OpenCheckFinding[]) => OpenCheckFinding[] } {
  const rev = new Map(Object.entries(as).map(([k, v]) => [v, k]));
  return { texts: texts.map((t) => ({ ...t, field: as[t.field] ?? t.field })), back: (found) => found.map((f) => ({ ...f, field: rev.get(f.field) ?? f.field })) };
}

/**
 * Findings by record fields with the current panel settings; a disabled check gives []. The timeout is OpenCheckTimeout.
 * The title, summary and text are also checked joined — as the reader sees them.
 * `force` — the panel's "Check text" (its own check lane); `owner` — the caller: the check queue
 * serves callers in turn (checkOwner).
 */
export async function openFindings(app: App, texts: OpenCheckText[], opts: { force?: boolean; owner?: string; as?: Readonly<Record<string, string>>; settings?: OpenCheckSettings } = {}): Promise<OpenCheckFinding[]> {
  const a = opts.as ? aliasTexts(texts, opts.as) : { texts, back: (f: OpenCheckFinding[]) => f };
  const j = joinedTexts(a.texts);
  return a.back(j.map(await runOpenCheck(opts.settings ?? openCheckSettings(app.settings), j.texts, { force: opts.force, owner: opts.owner })));
}

/**
 * The caller for the check queue: a person is one for all their keys and sessions, a service (also on behalf of
 * people) — by key. One key that filled the queue with uploads does not take it from others' documents.
 */
export const checkOwner = (c: Caller): string => (c.principalType === "person" && c.person ? `person:${c.person.id}` : `key:${c.keyId}`);

/**
 * The texts of a record and its derivatives for "Open" and for moving an open record into another space — the same set the
 * move worker checks (open-check-texts.ts). Read in the system context: the check is a server action.
 */
/** `textOnly` — showing a scan "as text only": the recognized text of a partly recognized document is checked as usual. */
export async function treeTexts(app: App, cls: DataClass, id: string, opts: { live: boolean; targetSpaceId?: string; control?: TreeTextSources["control"]; textOnly?: boolean }):
    Promise<OpenTreeTexts> {
  // at most TREE_PREP.max tree preparations at once: several "Open" over a huge edit history
  // do not keep several trees in gateway memory; queue full — "the check server is busy", as with the check's own queue
  try {
    return await treePrep.run(() => openTreeTexts({
      records: app.db.records(cls, { classes: ["open", "closed"] as const, tier: "system" as const }), control: opts.control ?? app.db.control,
      original: (key) => app.storage.get(cls, key), legacyCharset: legacyCharsetOf(app.settings),
      scanCharsets: legacyScanCharsetsOf(app.settings),
    }, id, opts));
  } catch (e) {
    if (e instanceof QueueFull) return { texts: [], unchecked: "busy" };
    throw e;
  }
}
/** Preparing trees for the open check: at most 4 at once, at most 32 waiting. */
export const TREE_PREP = Object.freeze({ max: 4, waiting: 32 });
const treePrep = new Semaphore(TREE_PREP.max, TREE_PREP.waiting);

/**
 * Moving and placing an open record do not change the class: conversion is not involved (the worker checks the document
 * text), and an unread or too large text original is a refusal without findings, as with "Open".
 */
export const originalUnchecked = (u: OpenCheckUnchecked | null): OpenCheckUnchecked | null =>
  // the tree is too large or tree preparation is busy — the texts are not read: also a refusal, not
  // a check of an empty list
  u === "original_unavailable" || u === "original_too_large" || u === "tree_too_large" || u === "busy" ? u : null;

/**
 * "Not checked" for moving and placing an open record: a record shown to agents "as text only"
 * (`attrs.original_closed`) got consent for its current space and readers — on moving and placing
 * its scans (`partial_text`) are not dropped, as for other open documents, but give a refusal: the author hides it from
 * agents, moves it and shows it again. Open PDFs with scans and without this
 * mark follow originalUnchecked.
 */
export const moveUnchecked = (u: OpenCheckUnchecked | null, originalClosed: boolean): OpenCheckUnchecked | null =>
  originalClosed && u === "partial_text" ? u : originalUnchecked(u);

/**
 * The words of a refusal for this caller, by the one rule of request-locale.ts: a person in the web app reads the
 * reader's language (the scope of the request), an agent-side key the agent language locale.mcp_language — at the
 * default English, byte for byte the text it got before the table existed —, the system key the installation language.
 */
type Say = <P>(m: Message<P>, ...params: ParamsArg<P>) => string;
const langFor = textLocaleOf;
const sayFor = (app: Pick<App, "settings">, caller: Caller | null | undefined): Say => {
  const lang = langFor(app, caller);
  return ((m, ...params) => t(lang, m, ...params)) as Say;
};
const EN: Say = ((m, ...params) => t("en", m, ...params)) as Say;
const T = OPEN_CHECK_REFUSAL;

/** A refusal with findings for someone who does not read the record: only the author sees what was found. */

/** The hint of a refusal on space metadata: where they go and what to do with a client from the NDA list. */
/**
 * The hint of a metadata refusal with a finding in "About the space": the field is named directly, so the hint does not
 * send one to the name and description, where the finding is not. No findings in readme — T.spaceHint
 * (messages/open-check.ts) byte for byte (disabled templates change nothing).
 */
const spaceHintIn = (say: Say, findings: readonly Pick<OpenCheckFinding, "field">[]): string =>
  !findings.some((f) => f.field === "readme") ? say(T.spaceHint) : findings.every((f) => f.field === "readme") ? say(T.spaceReadmeHint) : say(T.spaceHintWithReadme);
export const spaceHint = (findings: readonly Pick<OpenCheckFinding, "field">[]): string => spaceHintIn(EN, findings);

/** `settings` — own check settings instead of the panel's: rules accepted on a person's word are off (acceptedSettings). */
/**
 * `hideFindings` — the caller does not read the record (a space lead moves another's record): on a refusal
 * with findings — only the general text, without kinds, rules and positions.
 */
/**
 * `refusal` — own refusal text with findings (an edit or mark of a record shown to agents despite a
 * finding); null — the usual one. The journal event and `details.open_check` — as always.
 */
export interface GuardArgs { via: OpenVia; texts: OpenCheckText[]; spaceId?: string | null; recordId?: string; unchecked?: OpenCheckUnchecked | null; settings?: OpenCheckSettings;
                      hideFindings?: boolean; refusal?: (findings: readonly OpenCheckFinding[]) => { message: string; hint: string } | null;
                      /** Own advice in place of the general — only for refusals with findings (a PDF with a title finding). */
                      hint?: string;
                      /** An older version of a document chain has no checked text, whatever `unchecked` says (openTreeTexts). */
                      uncheckedVersion?: boolean;
                      /** The lead of a refusal in the common words, in place of the way's own (a profile, a guide: their own words). */
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a lead has no slots of its own (the product name is global)
                      lead?: Message<any> }
/**
 * `never` — the "never open" rules that fired: the refusal reason names them first, the journal gets their
 * kinds and rules. Not in `details.open_check.findings`: that is the OpenCheckFinding schema (content check kinds and fields).
 */
export interface Outcome { findings: OpenCheckFinding[]; unchecked: OpenCheckUnchecked | null; never?: readonly FallbackFinding[] }

/**
 * Findings and "not checked" — without the journal and without a refusal (the soft check of personal open and
 * guardOpen share it). The check did not fit in open_check.timeout_sec — `timeout`; the check server is busy or the thread
 * unavailable — `busy`; a failure — `check_failed`. The test hook processing.open_check_fault answers `busy` before
 * running the rules if the title or the file name holds its substring.
 */
export async function openCheckOutcome(app: App, caller: Caller, a: GuardArgs): Promise<Outcome> {
  let findings: OpenCheckFinding[] = [], unchecked: OpenCheckUnchecked | null = a.unchecked ?? null;
  const settings = a.settings ?? openCheckSettings(app.settings);
  // the check is off in the panel — "nothing to check" is not a refusal either: the record is written without a check
  if (unchecked && !settings.enabled) unchecked = null;
  if (!unchecked) {
    try {
      if (settings.enabled && openCheckFaultHit(app.settings.get("processing.open_check_fault", {}), a.texts)) throw new OpenCheckTimeout(settings.timeout_sec, "queue_full");
      findings = await openFindings(app, a.texts, { owner: checkOwner(caller), settings, ...(a.via === "space" ? { as: SPACE_META_FIELDS } : {}) });
    } catch (e) {
      // a check failure is a refusal with an explanation too, not a 500 without a hint and without a journal row.
      // It did not fit itself — timeout ("shorten the text"); the check server is busy or the thread is unavailable —
      // busy ("retry")
      if (e instanceof OpenCheckTimeout) unchecked = openCheckTimeoutUnchecked(e);
      else { unchecked = "check_failed"; log.warn("open_check_failed", { via: a.via, error: String(logText(e, "message") ?? e).slice(0, 200) }); }
    }
  }
  return { findings, unchecked };
}

/** Personal open, a refusal without findings: nothing is saved, neither open nor closed. */
const PERSONAL_LEAD: Partial<Record<OpenVia, Message<any>>> = { remember: T.personalLead_remember, upload: T.personalLead_upload, correct: T.personalLead_correct };

/**
 * "Show to agents" by a person in the workplace: the hint has no "T0 services" — they mean
 * nothing to a person. A finding, or a document that could not be checked in full (`partial_text`) while showing such
 * documents as text is on here: the hint sends the person to the record page, which shows what can be done (humanOpenHint, humanOpenScansHint) —
 * no button and no outcome are named, since the page decides (switches, findings never shown, the record's place).
 * Nothing to check — as text again.
 * A file from the workplace is not accepted: where to upload instead of open — without "T0" and space addresses (humanUploadClosed).
 * Showing despite a finding is turned off here by the administrator ("no button anywhere") — we do not name the button (humanOpenOffHint).
 */
/** Whose text is checked after processing — in plain words, as in intake refusals: no extensions and codes. */
const TEXT_LATER_OF: Readonly<Record<ConverterFormatKind, Message<any>>> = { pdf: T.textLaterPdf, word: T.textLaterWord, powerpoint: T.textLaterPowerpoint, excel: T.textLaterExcel };
/**
 * A person's file into an open team or project with a finding in the title or the file name: the text of PDF and
 * office files (for everyone now) is checked only after processing, and a shared space may not save unchecked content as closed —
 * the text may hold a password or a passport, and all the space's people would read it. The answer is a refusal with the advice to rename.
 * The format is named by what intake recognized (Word, PowerPoint, Excel, CSV); not recognized — "document".
 */
export const textLaterNameHint = (format?: ConverterFormat | null, say: Say = EN): string =>
  say(T.textLaterNameHint, { format: say(format === "csv" ? T.textLaterCsv : format ? TEXT_LATER_OF[CONVERTER_FORMAT_KIND[format]] : T.textLaterDocument), closed: say(T.humanUploadClosed) });

/**
 * Is there "Make available to agents" in this space (panel switches): all off — nowhere; off
 * "in teams and projects" — only in personal. Personal with readers or placement is decided by the preview (projects_disabled).
 */
async function despiteHere(app: App, spaceId: string | null | undefined): Promise<boolean> {
  const ds = despiteSettings(app.settings);
  if (!ds.enabled) return false;
  if (ds.projects || !spaceId) return true;
  return (await app.db.control.query("SELECT kind, owner_id FROM spaces WHERE id = $1", [spaceId])).rows[0]?.kind === "personal";
}

/**
 * The journal event `open_check_refused` (rules and kinds, no content) and the open_check refusal with a hint. `personal` —
 * personal open: there a refusal comes only without findings, and the hint is "retry", not "write into the closed
 * team space". Export — for "Show to agents" with consent:
 * the check server busy while the consent is compared — the same refusal as for the usual "Show".
 */
export async function refuseOpen(app: App, caller: Caller, a: GuardArgs, out: Outcome, personal = false): Promise<never> {
  const { findings, unchecked } = out;
  const never = unchecked ? [] : out.never ?? [];
  const kinds = [...new Set([...never, ...findings].map((f) => f.kind))], rules = [...new Set([...never, ...findings].map((f) => f.rule))];
  // space metadata is not an open-class record: for a closed project the class "open" in the event would be a lie
  await audit(app, caller, { event_type: "write", class: a.via === "space" ? null : "open", record_ids: a.recordId ? [a.recordId] : [], space_id: a.spaceId ?? null,
                             details: { op: "open_check_refused", via: a.via, kinds, rules, ...(unchecked ? { unchecked } : {}), ...(personal ? { personal_open: true } : {}) } });
  const lang = langFor(app, caller), say = sayFor(app, caller);
  const closedHere = say(T.humanUploadClosed);
  let hint: string;
  if (personal && unchecked) {
    hint = unchecked === "busy" || unchecked === "timeout"
      ? say(T.personalBusy, { nothingSaved: say(T.nothingSaved) })
      : say(T.personalFailed, { nothingSaved: say(T.nothingSaved) });
  }
  else if (unchecked === "tree_too_large") hint = say(T.treeTooLarge);
  else if (unchecked === "conversion_pending") hint = say(T.conversionPending);
  // moving or placing a document shown to agents "as text only" (moveUnchecked): the consent
  // was for the current readers — hide, move and show again. They have no other sources of partial_text
  else if (unchecked === "partial_text" && a.via === "promote")
    hint = say(T.promotePartial, { how: isHumanSession(caller) ? say(T.hideOnRecordPage) : "memory_close" });
  else if (unchecked === "partial_text" && a.via === "upload")
    hint = say(T.uploadPartial, { closed: closedHere });
  else if (unchecked === "busy") hint = say(T.tryMinute);
  else if (unchecked === "original_unavailable" || unchecked === "check_failed") hint = say(T.tryMinutes);
  // a document not checked in full, for a person in the workplace, showing such documents as text on: the record page shows
  // what can be done; otherwise, and for keys, the texts below. An older version not checked in full: "text only" relaxes
  // the head alone
  else if (unchecked === "partial_text" && a.via === "open" && !a.uncheckedVersion && isHumanSession(caller) && despiteSettings(app.settings).scansText && await despiteHere(app, a.spaceId))
    hint = say(T.humanOpenScansHint);
  // not checked in full: as a document without text — the original does not go to agents
  else if (unchecked === "conversion_failed" || unchecked === "empty_text" || unchecked === "partial_text" || (unchecked === "original_too_large" && (a.via === "open" || a.via === "open_word")))
    hint = a.via === "open" && isHumanSession(caller) ? say(T.humanOpenUncheckedHint) : say(T.closedUnchecked);
  // for a person in the workplace — the record page unless the administrator turned showing despite a finding off; keys: the texts below
  else if (a.via === "open" && isHumanSession(caller)) hint = await despiteHere(app, a.spaceId) ? say(T.humanOpenHint) : say(T.humanOpenOffHint);
  else if (a.via === "open" || a.via === "open_word") hint = say(T.openStaysClosed);
  else if (a.via === "promote") hint = say(T.promoteHint);
  else if (a.via === "link") hint = say(T.linkHint);
  else if (a.via === "space") hint = unchecked === "timeout" ? say(T.spaceTimeout, { spaceHint: say(T.spaceHint) }) : spaceHintIn(say, findings);
  // a correction falls into the class of the corrected record: it cannot be made closed — nothing is written
  else if (a.via === "correct") hint = unchecked ? say(T.correctUnchecked) : say(T.correctFound);
  // handing a meeting decision into an open project: the person in the workplace sees the refusal — only the form text is checked
  else if (a.via === "handover") hint = unchecked ? say(T.handoverUnchecked) : say(T.handoverFound);
  // a person's file from the workplace: in plain words — without key levels and space addresses
  else if (a.via === "upload" && isHumanSession(caller))
    hint = a.hint && !unchecked ? a.hint
      : say(T.uploadHuman, { action: unchecked === "timeout" || unchecked === "original_too_large" ? say(T.shortenFile) : say(T.removeFromFile), closed: closedHere });
  else {
    // closed team spaces and closed projects the caller may write to
    const closed = [...(await readableSpaces(app, caller)).values()]
      .filter((s) => (s.kind === "team" || s.kind === "project") && s.default_class === "closed" && canWrite(s)).map((s) => s.slug).sort().slice(0, 3);
    hint = say(T.saveClosed, { action: unchecked === "timeout" || unchecked === "original_too_large" ? say(T.shortenOrSave) : say(T.removeOrSave),
                               spaces: closed.length ? say(T.closedSpaces, { list: closed.join(", ") }) : "" });
  }
  if (unchecked === "timeout" || unchecked === "check_failed") hint += say(T.tailCustomRules);
  // on "Overview" the check is labeled "check of a write into the open class" (CHECK_TITLES of the panel) — the hint names it
  // the same way
  else if (unchecked === "busy" && a.via === "upload" && isHumanSession(caller)) hint += say(T.tailBusyUpload);
  else if (unchecked === "busy") hint += say(T.tailBusy);
  const lead = say((personal && PERSONAL_LEAD[a.via]) || a.lead || T[`lead_${a.via}`]);
  // the journal event above — as always; an answer to one who does not read the record has no kinds, rules or positions: by them
  // an administrator tuning the rules could work out the content of another's meeting
  if (a.hideFindings && findings.length) throw openCheckRefused(say(T.refusal, { lead: say(a.lead ?? T[`lead_${a.via}`]), why: say(T.hiddenFindings) }), say(T.hiddenFindingsHint), { via: a.via, findings: [] });
  // own refusal text (an edit or mark of a record shown despite a finding) — only with findings; "not checked" — as always
  const own = !unchecked && findings.length && a.refusal ? a.refusal(findings) : null;
  if (own) throw openCheckRefused(own.message, own.hint, { via: a.via, findings });
  // the "never open" rule — first and in its own words: "looks like a phone number" would say the wrong thing —
  // in a team or project a phone by itself keeps the file closed, it does not refuse
  const neverWhy = never.length ? say(T.neverWhy, { reasons: [...new Set(never.map((f) => f.reason))].join(", ") }) : null;
  // `partial_text`: the reader gives it without saying why (a page with text can fail too), so the live reason names no cause;
  // the worker's stored text and its lookups keep their own words (OPEN_CHECK_UNCHECKED)
  const why = unchecked === "partial_text" ? say(T.partialTextWhy) : unchecked ? openCheckUncheckedText(lang, unchecked)
    : [neverWhy, findings.length ? say(T.appearsToContain, { reasons: openCheckReasonsIn(lang, findings) }) : null].filter(Boolean).join("; ");
  throw openCheckRefused(say(T.refusal, { lead, why }), hint, { via: a.via, findings, ...(unchecked ? { unchecked } : {}) });
}

/**
 * A refusal of refuseOpen in the common words (not a route's own text, which comes only with findings) on the way `via`:
 * told by its code and details, never by its words, which follow the caller's language.
 */
export function commonOpenRefusal(e: unknown, via: OpenVia): e is MemoryError {
  if (!(e instanceof MemoryError) || e.code !== "open_check") return false;
  const oc = e.extra.details?.open_check as { via?: unknown; findings?: unknown } | undefined;
  return !!oc && oc.via === via && Array.isArray(oc.findings) && oc.findings.length === 0;
}

/**
 * A write into the open class: a finding — a journal event (rules and kinds, no content) and the open_check refusal with a hint.
 * The check did not fit in open_check.timeout_sec, the check server is busy (`busy`) or there is nothing to check
 * (`unchecked`) — also a refusal: only checked content is written into open. The hint names the closed team spaces the caller may write to: closed content
 * is not read by agents with personal keys; T0 services and people in the workplace read it. Space metadata (`space`)
 * is checked under record fields (SPACE_META_FIELDS), the hint is about the repository, the event has no class.
 */
export async function guardOpen(app: App, caller: Caller, a: GuardArgs): Promise<void> {
  const out = await openCheckOutcome(app, caller, a);
  if (!out.findings.length && !out.unchecked) return;
  await refuseOpen(app, caller, a, out);
}

/**
 * The soft check of personal open: findings are returned — the record is stored closed with a mark instead of
 * getting a refusal; "not checked" (busy, out of time, failure) — a refusal, nothing is saved. The list
 * of findings is cut (OPEN_CHECK_MAX_FINDINGS) — a second pass with only the secret, NDA and own rules:
 * `strict` — its findings, `null` — it did not run (the record then does not open on word). `personal` false — a record headed
 * for a shared open space that a finding sends to its author's personal space (records.ts admitRecord): "not checked" gets the
 * refusal of a shared space.
 */
export async function guardOpenSoft(app: App, caller: Caller, a: GuardArgs & { via: "remember" | "upload" | "correct" }, personal = true): Promise<{ findings: OpenCheckFinding[]; strict?: OpenCheckFinding[] | null }> {
  const out = await openCheckOutcome(app, caller, a);
  if (out.unchecked) await refuseOpen(app, caller, a, out, personal);
  if (!openCheckTruncated(out.findings)) return { findings: out.findings };
  const strict = await openFindings(app, a.texts, { owner: checkOwner(caller), settings: strictOpenCheckSettings(openCheckSettings(app.settings)) })
    .catch((e: unknown) => { log.warn("open_check_strict_failed", { via: a.via, error: String(logText(e, "message") ?? e).slice(0, 200) }); return null; });
  return { findings: out.findings, strict };
}

/**
 * A person's file upload in the workplace into an open team or project.
 * Returns the findings if all of them can be shown to agents "despite" in a team or
 * project (phone, email next to a name, tax ID, contract number, sum): the file is stored closed in the same space with a mark;
 * findings — the first 20 and one of each rule hidden past the list limit (sampleEveryRule: the mark's kind does not
 * carry rules); `more` — findings of later passes if the first list hit the limit (for the mark's kinds and rules). No findings
 * — [], the file is stored open. Everything else is the guardOpen refusal (a journal event and open_check, nothing
 * saved): "not checked" (busy, out of time, failure — retry); a secret, strict NDA, the administrator's own rule,
 * a passport, a social insurance or card number — also hidden past the 20-finding list (sweepRules: a password in a shared
 * project would be seen by all its people, there is no button for such findings); the "never open" rule by title, domain tag,
 * entity or space (`o.never` — its findings, the refusal reason names them first: such a record cannot be shown even
 * with the button). The "never open" rules are asked only on findings: a clean file is stored open
 * (an ordinary write into an open project does not ask them).
 * `o.textLater` — PDF or office: only the worker checks its text after processing. A finding in the title or file
 * name — a refusal with the advice to rename (textLaterNameHint, format `o.format`): a shared space stores no unchecked content closed —
 * all its people would read a password or passport in the text while processing runs; the worker does not check the closed copy.
 */
export async function guardOpenKeepClosed(app: App, caller: Caller, a: GuardArgs & { via: "upload" }, o: { never: () => Promise<FallbackFinding[]>; textLater?: boolean; format?: ConverterFormat | null })
    : Promise<{ findings: OpenCheckFinding[]; more?: OpenCheckFinding[] }> {
  const out = await openCheckOutcome(app, caller, a);
  if (out.unchecked) await refuseOpen(app, caller, a, out);
  if (!out.findings.length) return { findings: [] };
  const never = await o.never();
  if (o.textLater) await refuseOpen(app, caller, never.length ? a : { ...a, hint: textLaterNameHint(o.format, sayFor(app, caller)) }, { ...out, never });
  const base = a.settings ?? openCheckSettings(app.settings);
  const sweep = await sweepRules(out.findings, "shared", (accepted) => openCheckOutcome(app, caller, { ...a, settings: acceptedSettings(base, accepted) }));
  if (sweep.unchecked) await refuseOpen(app, caller, a, { findings: [], unchecked: sweep.unchecked });
  // "never" ones first: the refusal reason names the "never open" rule and what was hiding behind the phones
  if (never.length || sweep.never.length || !sweep.complete)
    await refuseOpen(app, caller, a, { findings: [...sweep.never.filter((f) => !out.findings.includes(f)), ...out.findings].slice(0, OPEN_CHECK_MAX_FINDINGS), unchecked: null, never });
  return { findings: sampleEveryRule(out.findings, sweep.more, OPEN_CHECK_MAX_FINDINGS), ...(openCheckTruncated(out.findings) ? { more: sweep.more } : {}) };
}

/** A finding that cannot be opened on a person's word: not a built-in rule of an openable kind — a secret, NDA, an own rule. */
export const neverByWord = (findings: readonly OpenCheckFinding[]): boolean => findings.some((f) => !ruleOpenableByWord(f.rule));

/**
 * The check when opening on a person's word: the texts of the record and derivatives — with fresh settings, with
 * the accepted rules OFF (acceptedSettings: the 20-finding limit does not hide a secret behind phones). A finding —
 * a journal event `open_check_refused` (`via: open_word`, rules and kinds, accepted rules) and the open_check refusal:
 * a secret, NDA, an own rule — `never_by_word: true`; a new finding of an openable kind (to the agent) — a link to the workplace:
 * `details.workplace_path` always (the agent passes the path even without a set address) and `details.workplace_url`,
 * if the workplace address is set; the person decides. Not checked (conversion, busy, out of time) — the refuseOpen refusal without findings.
 * The hint names the link to the record's panel, where the person sees what can be done; without a workplace address —
 * a relative path and "the administrator knows the address", as with the forbidden refusal.
 */
export async function guardOpenWord(app: App, caller: Caller, a: { texts: OpenCheckText[]; spaceId: string; recordId: string; unchecked: OpenCheckUnchecked | null;
                                                                     accepted: readonly string[]; workplaceUrl: string | null }): Promise<OpenCheckFinding[]> {
  const out = await openCheckOutcome(app, caller, { via: "open_word", texts: a.texts, spaceId: a.spaceId, recordId: a.recordId, unchecked: a.unchecked,
                                                    settings: acceptedSettings(openCheckSettings(app.settings), a.accepted) });
  if (!out.findings.length && !out.unchecked) return [];
  if (out.unchecked) await refuseOpen(app, caller, { via: "open_word", texts: a.texts, spaceId: a.spaceId, recordId: a.recordId }, out);
  const never = neverByWord(out.findings);
  const kinds = [...new Set(out.findings.map((f) => f.kind))], rules = [...new Set(out.findings.map((f) => f.rule))];
  await audit(app, caller, { event_type: "write", class: "closed", record_ids: [a.recordId], space_id: a.spaceId,
                             details: { op: "open_check_refused", via: "open_word", kinds, rules, accepted_rules: [...a.accepted], never_by_word: never } });
  const say = sayFor(app, caller);
  const why = say(T.appearsToContain, { reasons: openCheckReasonsIn(langFor(app, caller), out.findings) });
  const details: Record<string, unknown> = { open_check: { via: "open_word", findings: out.findings, never_by_word: never, ...(a.accepted.length ? { accepted: [...a.accepted] } : {}) },
                                             ...(!never ? { workplace_path: showAnywayPath(a.recordId) } : {}), ...(!never && a.workplaceUrl ? { workplace_url: a.workplaceUrl } : {}) };
  if (never) throw new MemoryError("open_check", say(T.wordNever, { why }), { hint: say(T.wordNeverHint), details });
  throw new MemoryError("open_check", say(T.wordMore, { why }), { hint: say(T.wordMoreHint, { where: showAnywayWhere(a.recordId, a.workplaceUrl) }), details });
}
