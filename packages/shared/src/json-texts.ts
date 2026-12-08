// Texts of the JSON catalogues for people (contracts/edge/notices.json: the workspace banners and the "External access"
// e-mails; contracts/edge/security-mails.json: the security e-mails) in every registered interface language. The
// catalogue carries English; every other language, Russian included, comes from one overlay file per language:
//   contracts/locales/<lang>/notices.json         { "format": "prisma-json-texts/1", "texts": { "<JSON pointer>": "<text>" } }
//   contracts/locales/<lang>/security-mails.json  (the same form)
// A pointer (RFC 6901) names a text of the catalogue, for example /notices/optin_enabled/banner/title. A text the
// overlay lacks, or an empty one, is English. validateJsonOverlay names every problem of an overlay (unknown pointer,
// a pointer to something that is not a text, a placeholder the English text lacks, a link); the loader skips the
// entries with problems and logs their pointers once. tools/i18n/check-sources.mjs lists the texts a language lacks.
import { existsSync, readFileSync } from "node:fs";
import { logText } from "./log-text.ts";
import { join } from "node:path";
import { localeOf, type Locale } from "@memory/i18n";
import { CONTRACTS_DIR } from "./contracts.ts";
import { log } from "./log.ts";

export const JSON_TEXTS_FORMAT = "prisma-json-texts/1";

/** The JSON catalogues an overlay may translate, with the keys whose string values are texts for people (the same keys as json_catalogues of tools/i18n/sources.json). */
export const JSON_CATALOGUES = {
  notices: { file: "edge/notices.json", keys: ["title", "body", "banner", "subject", "text", "action"] },
  "security-mails": { file: "edge/security-mails.json", keys: ["subject", "body", "text", "lines", "action"] },
} as const;
export type JsonCatalogue = keyof typeof JSON_CATALOGUES;

const escape = (k: string): string => k.replace(/~/g, "~0").replace(/\//g, "~1");

/** Every text of a catalogue document, by JSON pointer (the strings under the catalogue's text keys, $comment left out). */
export function jsonCatalogueTexts(catalogue: JsonCatalogue, doc: unknown): Map<string, string> {
  const keys: readonly string[] = JSON_CATALOGUES[catalogue].keys;
  const out = new Map<string, string>();
  const deep = (v: unknown, ptr: string, key: string): void => {
    if (typeof v === "string") { if (keys.includes(key)) out.set(ptr, v); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => deep(x, `${ptr}/${i}`, key)); return; }
    if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (k !== "$comment") deep(x, `${ptr}/${escape(k)}`, k);
  };
  deep(doc, "", "");
  return out;
}

const PLACEHOLDER = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
const namesIn = (s: string): Set<string> => new Set([...s.matchAll(PLACEHOLDER)].map((m) => m[1]!));
// the catalogues carry no links at all (see their $comment); a translation may not bring one in
const LINK = /https?:|www\.|[a-z0-9-]+\.[a-z]{2,}\//i;

/** Every problem of an overlay document against its catalogue, as "<pointer>: <what>" lines; [] when it is valid. */
export function validateJsonOverlay(texts: ReadonlyMap<string, string>, overlay: unknown): string[] {
  const problems: string[] = [];
  const doc = overlay as { format?: unknown; texts?: unknown };
  if (typeof doc !== "object" || doc === null || Array.isArray(doc)) return ["the overlay is not a JSON object"];
  if (doc.format !== JSON_TEXTS_FORMAT) problems.push(`format must be "${JSON_TEXTS_FORMAT}"`);
  for (const k of Object.keys(doc)) if (k !== "format" && k !== "texts" && k !== "$comment") problems.push(`unknown top-level field ${k}`);
  if (typeof doc.texts !== "object" || doc.texts === null || Array.isArray(doc.texts)) return [...problems, "texts must be an object keyed by JSON pointer"];
  for (const [ptr, text] of Object.entries(doc.texts as Record<string, unknown>)) {
    const en = texts.get(ptr);
    if (en === undefined) { problems.push(`${ptr}: not a text of the catalogue`); continue; }
    if (typeof text !== "string") { problems.push(`${ptr}: a text is a string`); continue; }
    const allowed = namesIn(en);
    for (const n of namesIn(text)) if (!allowed.has(n)) problems.push(`${ptr}: uses {${n}}, the English text lacks it`);
    if (LINK.test(text)) problems.push(`${ptr}: a link or an address`);
  }
  return problems;
}

/** Path of the overlay of a catalogue in a language. */
export const jsonOverlayPath = (lang: string, catalogue: JsonCatalogue, dir = CONTRACTS_DIR): string =>
  join(dir, "locales", lang, `${catalogue}.json`);

const loaded = new Map<string, ReadonlyMap<string, string>>();
let dirForTests: string | null = null;

/** Tests only: read the overlays from another contracts folder (null — the real one) and forget what was read. */
export function setJsonTextsDirForTests(dir: string | null): void {
  dirForTests = dir;
  loaded.clear();
}

function overlayTexts(lang: Locale, catalogue: JsonCatalogue): ReadonlyMap<string, string> {
  const id = `${lang}:${catalogue}`;
  const cached = loaded.get(id);
  if (cached) return cached;
  const out = new Map<string, string>();
  const dir = dirForTests ?? CONTRACTS_DIR;
  const path = jsonOverlayPath(lang, catalogue, dir);
  try {
    if (existsSync(path)) {
      const texts = jsonCatalogueTexts(catalogue, JSON.parse(readFileSync(join(dir, JSON_CATALOGUES[catalogue].file), "utf8")));
      const doc = JSON.parse(readFileSync(path, "utf8")) as { texts?: Record<string, unknown> };
      const problems = validateJsonOverlay(texts, doc);
      const bad = new Set(problems.map((p) => p.split(": ", 1)[0]!));
      if (problems.length) log.warn("json_texts_overlay_problems", { lang, catalogue, pointers: [...bad].slice(0, 20).join(",") });
      for (const [ptr, v] of Object.entries(doc.texts ?? {})) if (!bad.has(ptr) && typeof v === "string" && v !== "") out.set(ptr, v);
    }
  } catch (e) {
    log.warn("json_texts_overlay_unreadable", { lang, catalogue, error: (logText(e, "message") ?? String(e)).slice(0, 200) });
  }
  loaded.set(id, out);
  return out;
}

/** A text of a JSON catalogue in a language: the overlay's text at the pointer, else the English one given. */
export function jsonText(locale: Locale, catalogue: JsonCatalogue, pointer: string, english: string): string {
  const l = localeOf(locale);
  if (l === "en") return english;
  return overlayTexts(l, catalogue).get(pointer) ?? english;
}
