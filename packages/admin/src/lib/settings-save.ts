// What a settings save says beyond the settings the administrator changed: the settings the product saved together with
// the batch, the conditions that kept writing from outside closed when the save opened sign-in from outside, and the
// advice the save went through with (basic). The fields are optional in the gateway's answer; a field that is absent,
// empty or not of its shape says nothing.
import { settingLabel } from "@/lib/setting-labels";
import { PAGE_TEXT as READINESS_TEXT } from "@/messages/panel-readiness";
import { ACTION_TEXT } from "@/messages/settings-actions";

const PATH_RE = /^([a-z0-9_]{1,40})\.([a-z0-9_]{1,80})$/;
/** A title for a person: one line, not empty, of a sane length; anything else is dropped rather than shown. */
const TITLE_RE = /^[^\u0000-\u001f\u007f]{1,300}$/;

/** The labels of the `category.key` names the product also saved, in their order, each once. */
export function alsoChangedLabels(answer: unknown): string[] {
  const list = (answer as { also_changed?: unknown } | null)?.also_changed;
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of list) {
    const m = typeof v === "string" ? PATH_RE.exec(v) : null;
    if (!m || seen.has(v as string)) continue;
    seen.add(v as string);
    out.push(settingLabel(m[1]!, m[2]!));
  }
  return out;
}

/** The titles of the conditions that kept writing from outside closed, as the gateway words them. */
export function writingNotOpenedTitles(answer: unknown): string[] {
  const list = (answer as { writing_not_opened?: unknown } | null)?.writing_not_opened;
  if (!Array.isArray(list)) return [];
  return list.map((x) => (x && typeof x === "object" ? (x as { title?: unknown }).title : null))
    .filter((t): t is string => typeof t === "string" && TITLE_RE.test(t.trim()))
    .map((t) => t.trim().replace(/[.。]$/, ""));
}

/** A sentence of the gateway for a person: not empty, no control character but a line break, of a sane length. */
const SENTENCE_RE = /^[^\u0000-\u0009\u000b-\u001f\u007f]{1,2000}$/;

/**
 * The gateway's sentences in a list of objects (their `title`), trimmed, each once, in their order; `dropped` counts the
 * distinct titles that are not shown (too long, a control character), so that a caller can say there were more. Never
 * a value.
 */
export function gatewaySentences(list: unknown): { sentences: string[]; dropped: number } {
  if (!Array.isArray(list)) return { sentences: [], dropped: 0 };
  const sentences: string[] = [];
  const dropped = new Set<string>();
  for (const x of list) {
    const t = x && typeof x === "object" ? (x as Record<string, unknown>).title : null;
    if (typeof t !== "string") continue;
    const s = t.trim();
    if (!s) continue;
    if (!SENTENCE_RE.test(s)) dropped.add(s);
    else if (!sentences.includes(s)) sentences.push(s);
  }
  return { sentences, dropped: dropped.size };
}

/** The page "Readiness" as a link: where the keys of an unconfirmed profile are confirmed. */
export const readinessLink = (): { href: string; label: string } => ({ href: "/admin/readiness", label: READINESS_TEXT.readiness });

/**
 * The advice a save went through with (basic, contracts/edge/calls.md 12.2): its sentences in the gateway's words, one
 * each, and the page "Readiness" as a link when one of them is the unconfirmed profile.
 */
export function saveAdvice(answer: unknown): { lines: string[]; link?: { href: string; label: string } } {
  const list = (answer as { advice?: unknown } | null)?.advice;
  if (!Array.isArray(list)) return { lines: [] };
  const lines = gatewaySentences(list).sentences;
  const profile = list.some((a) => a && typeof a === "object" && (a as { code?: unknown }).code === "external_profile_unconfirmed");
  return profile ? { lines, link: readinessLink() } : { lines };
}

/** The lines a save answer adds: "also saved: …", "writing from outside was not opened: …" and the advice the save went
 *  through with, each only when it has something to say. */
export function saveAnswerLines(answer: unknown): string[] {
  const also = alsoChangedLabels(answer);
  const closed = writingNotOpenedTitles(answer);
  return [
    ...(also.length ? [ACTION_TEXT.alsoSaved(also.join(", "))] : []),
    ...(closed.length ? [ACTION_TEXT.writingNotOpened(closed.join("; "))] : []),
    ...saveAdvice(answer).lines,
  ];
}
