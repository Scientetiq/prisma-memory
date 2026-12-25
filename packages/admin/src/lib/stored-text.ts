// A text the memory stored in English (the last error of a stage, the error of a class move), shown in the reader's
// language: the code before the colon stays as stored (it is a code, the panel explains it elsewhere), the text after it
// is matched against the stored English of the area stored-texts — the whole text, then its known pieces — and what is
// recognised is shown in the reader's language. Whatever is not recognised (a name, a number, a system error, a text of
// another release, a truncated text) is shown as stored.
//
// Text a person chose: the reason an administrator entered for a “never open” rule and the reason of every custom rule of
// open_check.extra_rules (free text, any characters) reach these columns too. So the rule is all or nothing: a stored text
// is shown translated only when the whole of it is recognised; one piece that is not, and the whole text is shown exactly
// as stored. A text with a never-open rule's frame is always shown as stored. A built-in reason label that holds ", "
// (“key, secret or token value”) is one reason: it is matched before the reasons are cut at ", ". Three cases stay
// indistinguishable from product text and are shown translated: a custom reason written word for word as a built-in
// reason label; a custom reason made of built-in labels joined by ", " (“password, JWT token” shows as two translated
// reasons); a custom reason written word for word as another product text (“the text original exceeds 9 MB and cannot
// be checked in full”). File names, titles and logins are never written into
// last_error or class_moves.error.
import { STORED_TEXT } from "../messages/stored-texts";
import { STORED_TEXT as EN } from "../messages/stored-texts/en";

type Key = keyof typeof EN;
/** How a slot is read back: one — matched again as one piece, pieces — split by "; ", reasons — split by ", ", list — a shortened list, data — as stored. */
type Kind = "one" | "pieces" | "reasons" | "list" | "data" | "cls";
const KIND: Readonly<Record<string, Kind>> = { unchecked: "one", file: "one", why: "one", reason: "one", findings: "pieces", reasons: "reasons", missing: "list", cls: "cls" };
/** Slots of one entry that are shown as stored whatever their name says (text an administrator entered). */
const AS_STORED: Readonly<Record<string, readonly string[]>> = { never_rule: ["reasons"] };
/** The frame of a never-open rule's reasons: a piece list that starts with it is shown as stored from there on (read on use, never at module load). */
const neverFrame = (): string => EN.never_rule.slice(0, EN.never_rule.indexOf("{"));
/** Entries that are only ever a slot of another one (never a whole stored text by themselves). */
const SLOT_ONLY = (k: string) => k === "more" || k === "skew_unknown" || k === "cls_open" || k === "cls_closed";

interface Pattern { key: Key; re: RegExp; slots: string[] }
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
let cache: readonly Pattern[] | null = null;
/** Every entry as an anchored pattern, the longest English first; built on first use (never at module load). */
const patterns = (): readonly Pattern[] => cache ??= (Object.keys(EN) as Key[]).map((key) => {
  const slots: string[] = [];
  const re = new RegExp(`^${EN[key].split(/(\{[a-z_]+\})/).map((p) => {
    const m = /^\{([a-z_]+)\}$/.exec(p);
    if (!m) return escape(p);
    slots.push(m[1]!);
    return "([\\s\\S]+?)";
  }).join("")}$`);
  return { key, re, slots };
}).sort((a, b) => EN[b.key].length - EN[a.key].length);

/** Entries without slots whose English holds ", " (built-in reasons such as “key, secret or token value”), the longest first. */
let commaCache: readonly string[] | null = null;
const commaLabels = (): readonly string[] =>
  commaCache ??= (Object.values(EN) as string[]).filter((x) => !x.includes("{") && x.includes(", ")).sort((a, b) => b.length - a.length);

/**
 * A reasons slot cut into its reasons: at each place a known label that holds ", " wins (it is one reason), else the
 * piece runs to the next ", ". Without such a label the cut is v.split(", ") exactly.
 */
function reasonPieces(v: string): string[] {
  const out: string[] = [];
  for (let i = 0; ;) {
    const rest = v.slice(i);
    const label = commaLabels().find((l) => rest === l || rest.startsWith(`${l}, `));
    const comma = rest.indexOf(", ");
    const end = label !== undefined ? i + label.length : comma < 0 ? v.length : i + comma;
    out.push(v.slice(i, end));
    if (end >= v.length) return out;
    i = end + 2;
  }
}

const fill = (template: string, slots: Record<string, string>): string =>
  template.replace(/\{([a-z_]+)\}/g, (all, name: string) => (Object.hasOwn(slots, name) ? slots[name]! : all));

/**
 * A slot read back, or null when it is not recognised — and then the whole stored text is shown as stored. A piece that
 * came out of a split ("; " or ", ") must itself be, whole, a known entry (it is never split again by itself); only the
 * slots of that entry are read in their turn.
 */
function slot(key: Key, name: string, v: string, depth: number): string | null {
  if (AS_STORED[key]?.includes(name)) return null;
  switch (KIND[name] ?? "data") {
    case "one": return whole(v, depth + 1);
    case "pieces": case "reasons": {
      const parts = KIND[name] === "pieces" ? v.split("; ") : reasonPieces(v);
      const shown = parts.map((p) => (p ? whole(p, depth + 1) : null));
      return shown.every((x): x is string => x !== null) ? shown.join(KIND[name] === "pieces" ? "; " : ", ") : null;
    }
    case "list": {
      if (v === EN.skew_unknown) return STORED_TEXT.skew_unknown;
      const m = /^([\s\S]+) and (\d+) more$/.exec(v);
      return m ? fill(STORED_TEXT.more, { list: m[1]!, count: m[2]! }) : v;
    }
    case "cls": return v === "open" ? STORED_TEXT.cls_open : v === "closed" ? STORED_TEXT.cls_closed : null;
    default: return v;
  }
}

/** The text in the reader's language when ALL of it is recognised (the frame and every slot), else null. */
function whole(s: string, depth: number): string | null {
  if (depth > 3) return null;
  for (const p of patterns()) {
    if (depth === 0 && SLOT_ONLY(p.key)) continue;
    const m = p.re.exec(s);
    if (!m) continue;
    const slots: Record<string, string> = {};
    let ok = true;
    p.slots.forEach((name, i) => { const v = ok ? slot(p.key, name, m[i + 1]!, depth) : null; if (v === null) ok = false; else slots[name] = v; });
    if (ok) return fill(STORED_TEXT[p.key], slots);
  }
  return null;
}

/** The code prefix of a stored text: "open_check:gate=space: ", "never_open:", "record_deleted: ", "tree_changed: ". */
const PREFIX = /^([a-z][a-z0-9_]{2,40}(?::gate=[a-z_]+)?:) ?/;

/**
 * What older releases wrote in other words: “Class transfers” is the tab “Data class moves”; a version refused because a
 * newer one stands was “added after this file failed to process”; a version that was not added was one “only you can see”;
 * a document the check refused was said to have failed it with “its text” and “document text”. An old record is read as
 * if it carried today's words, so every reader (English too) is pointed at the tab on screen and reads today's sentence.
 */
const RENAMED: ReadonlyArray<readonly [string, string]> = [
  ["“Class transfers”", "“Data class moves”"],
  ["was added after this file failed to process", "was added before this file was processed"],
  [": it was not added, only you can see it. Upload", ": it was not added. Upload"],
  ["because its text was not checked or failed the check", "because it was not checked or failed the check"],
  ["document text did not pass the open check", "the document did not pass the open check"],
];
// (never inside an administrator's never-open reason: a text that carries one is not renamed)

/**
 * A stored text in the reader's language, all or nothing: shown translated only when the whole of it is recognised (the
 * frame is a known entry and every slot a typed value or, piece by piece, an exact known product text); one piece that is
 * not recognised — an administrator's reason of a custom rule, a name, a text of another release — and the whole text is
 * shown exactly as stored, with no renaming either.
 */
export function storedText(stored: string | null | undefined): string {
  if (typeof stored !== "string" || !stored) return stored ?? "";
  // the error of a class move refused by a never-open rule is the rule's reason as the administrator wrote it
  if (stored.startsWith("never_open:") || stored.includes(neverFrame())) return stored;
  const raw = RENAMED.reduce((s, [was, now]) => s.split(was).join(now), stored);
  const m = PREFIX.exec(raw);
  const shown = whole(m ? raw.slice(m[0].length) : raw, 0);
  return shown === null ? stored : `${m ? raw.slice(0, m[0].length) : ""}${shown}`;
}
