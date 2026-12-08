// Texts of the code catalogues in every registered interface language. The catalogues (contracts/edge/audit-codes.json:
// title, hint; contracts/edge/error-codes.json: text) carry English. Every other language, Russian among them, comes
// from one overlay file per language and catalogue:
//   contracts/locales/<lang>/audit-codes.json  { "format": "prisma-code-texts/1", "codes": { "<code>": { "title"?, "hint"? } } }
//   contracts/locales/<lang>/error-codes.json  { "format": "prisma-code-texts/1", "codes": { "<code>": { "text" } } }
// A code the overlay lacks, or an empty text, is English. validateCodeOverlay names every problem of an overlay (unknown
// code, unknown field, a placeholder the English text lacks, non-ASCII text of an ascii code); the loader skips the
// entries with problems and logs their codes once.
import { existsSync, readFileSync } from "node:fs";
import { logText } from "./log-text.ts";
import { join } from "node:path";
import { LOCALES, localeOf, type Locale } from "@memory/i18n";
import { alertCodeInfo, type AlertCodeInfo } from "./alert-codes.ts";
import { CONTRACTS_DIR } from "./contracts.ts";
import { log } from "./log.ts";

export const CODE_TEXTS_FORMAT = "prisma-code-texts/1";

/** The catalogues an overlay may translate, with the fields of a code it may give. */
export const CODE_CATALOGUES = {
  "audit-codes": { file: "edge/audit-codes.json", fields: ["title", "hint"] },
  "error-codes": { file: "edge/error-codes.json", fields: ["text"] },
} as const;
export type CodeCatalogue = keyof typeof CODE_CATALOGUES;

/** Languages whose texts come from overlays: every registered one except en (the catalogue). */
export const CODE_OVERLAY_LOCALES: readonly Locale[] = Object.freeze(LOCALES.filter((l) => l !== "en"));

type Code = Readonly<Record<string, unknown>>;

/** The codes of a catalogue document, by code. */
export function catalogueCodes(doc: unknown): Map<string, Code> {
  const out = new Map<string, Code>();
  const sections = (doc as { sections?: unknown })?.sections;
  if (!Array.isArray(sections)) return out;
  for (const s of sections) for (const c of (s as { codes?: unknown })?.codes as unknown[] ?? [])
    if (typeof (c as Code)?.code === "string") out.set((c as Code).code as string, c as Code);
  return out;
}

const PLACEHOLDER = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
const namesIn = (s: string): Set<string> => new Set([...s.matchAll(PLACEHOLDER)].map((m) => m[1]!));

/** Every problem of an overlay document against its catalogue, as "<code>: <what>" lines; [] when it is valid. */
export function validateCodeOverlay(catalogue: CodeCatalogue, codes: ReadonlyMap<string, Code>, overlay: unknown): string[] {
  const problems: string[] = [];
  const doc = overlay as { format?: unknown; codes?: unknown };
  if (typeof doc !== "object" || doc === null || Array.isArray(doc)) return ["the overlay is not a JSON object"];
  if (doc.format !== CODE_TEXTS_FORMAT) problems.push(`format must be "${CODE_TEXTS_FORMAT}"`);
  for (const k of Object.keys(doc)) if (k !== "format" && k !== "codes" && k !== "$comment") problems.push(`unknown top-level field ${k}`);
  if (typeof doc.codes !== "object" || doc.codes === null || Array.isArray(doc.codes)) return [...problems, "codes must be an object keyed by code"];
  const fields: readonly string[] = CODE_CATALOGUES[catalogue].fields;
  for (const [code, entry] of Object.entries(doc.codes as Record<string, unknown>)) {
    const source = codes.get(code);
    if (source === undefined) { problems.push(`${code}: not a code of ${CODE_CATALOGUES[catalogue].file}`); continue; }
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) { problems.push(`${code}: an entry is an object of texts`); continue; }
    for (const [field, text] of Object.entries(entry)) {
      if (!fields.includes(field)) { problems.push(`${code}: unknown field ${field} (allowed: ${fields.join(", ")})`); continue; }
      if (typeof text !== "string") { problems.push(`${code}.${field}: a text is a string`); continue; }
      const en = typeof source[field] === "string" ? (source[field] as string) : "";
      const allowed = namesIn(en);
      for (const n of namesIn(text)) if (!allowed.has(n)) problems.push(`${code}.${field}: uses {${n}}, the English text lacks it`);
      if (source.ascii === true && !/^[\x20-\x7e]*$/.test(text)) problems.push(`${code}.${field}: the code is ascii, the text is not`);
    }
  }
  return problems;
}

/** Path of the overlay of a catalogue in a language. */
export const codeOverlayPath = (lang: string, catalogue: CodeCatalogue, dir = CONTRACTS_DIR): string =>
  join(dir, "locales", lang, `${catalogue}.json`);

type Texts = ReadonlyMap<string, Readonly<Record<string, string>>>;
const loaded = new Map<string, Texts>();
let catalogueDirForTests: string | null = null;

/** Tests only: read catalogues and overlays from another contracts folder (null — the real one) and forget what was read. */
export function setCodeTextsDirForTests(dir: string | null): void {
  catalogueDirForTests = dir;
  loaded.clear();
}

function overlayTexts(lang: Locale, catalogue: CodeCatalogue): Texts {
  const id = `${lang}:${catalogue}`;
  const cached = loaded.get(id);
  if (cached) return cached;
  const out = new Map<string, Readonly<Record<string, string>>>();
  const dir = catalogueDirForTests ?? CONTRACTS_DIR;
  const path = codeOverlayPath(lang, catalogue, dir);
  try {
    if (existsSync(path)) {
      const codes = catalogueCodes(JSON.parse(readFileSync(join(dir, CODE_CATALOGUES[catalogue].file), "utf8")));
      const doc = JSON.parse(readFileSync(path, "utf8")) as { codes?: Record<string, Record<string, unknown>> };
      const problems = validateCodeOverlay(catalogue, codes, doc);
      const bad = new Set(problems.map((p) => p.split(/[.:]/, 1)[0]!));
      if (problems.length) log.warn("code_texts_overlay_problems", { lang, catalogue, codes: [...bad].slice(0, 20).join(",") });
      for (const [code, entry] of Object.entries(doc.codes ?? {})) {
        if (bad.has(code) || typeof entry !== "object" || entry === null) continue;
        const texts: Record<string, string> = {};
        for (const [k, v] of Object.entries(entry)) if (typeof v === "string" && v !== "") texts[k] = v;
        out.set(code, Object.freeze(texts));
      }
    }
  } catch (e) {
    log.warn("code_texts_overlay_unreadable", { lang, catalogue, error: (logText(e, "message") ?? String(e)).slice(0, 200) });
  }
  loaded.set(id, out);
  return out;
}

/** A text of a code of a catalogue in a language: the overlay text, else English; null if none. */
export function codeText(locale: Locale, catalogue: CodeCatalogue, code: string, field: string, english: string | undefined): string | null {
  const l = localeOf(locale);
  if (l !== "en") {
    const own = overlayTexts(l, catalogue).get(code)?.[field];
    if (own) return own;
  }
  return english || null;
}

/** Title and hint of an alert code in a language (English for a language without a text); null when there is none. */
export function alertCodeTexts(locale: Locale, code: string): { title: string | null; hint: string | null } {
  const info: AlertCodeInfo | null = alertCodeInfo(code);
  return {
    title: codeText(locale, "audit-codes", code, "title", info?.title),
    hint: codeText(locale, "audit-codes", code, "hint", info?.hint),
  };
}

let errorCodes: Map<string, Code> | undefined;

/** The text of an error code (contracts/edge/error-codes.json) in a language, English when it has none; null for an unknown code. */
export function errorCodeText(locale: Locale, code: string): string | null {
  if (!errorCodes || catalogueDirForTests !== null) {
    try {
      errorCodes = catalogueCodes(JSON.parse(readFileSync(join(catalogueDirForTests ?? CONTRACTS_DIR, CODE_CATALOGUES["error-codes"].file), "utf8")));
    } catch {
      errorCodes = new Map();
    }
  }
  const c = errorCodes.get(code);
  if (c === undefined) return null;
  const s = (k: string): string | undefined => (typeof c[k] === "string" ? (c[k] as string) : undefined);
  return codeText(locale, "error-codes", code, "text", s("text"));
}
