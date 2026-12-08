// Comparison of one translated catalogue with the English one: structure, function probes and text rules.
//
// An issue is { key, level: "error" | "warning", rule, en, text }. Rules (see README.md for the list):
//   errors   — load, missing, extra, kind, length, plural-forms, arity, throws, returns, marker-missing,
//              product-unused, number-missing, placeholders, unbalanced-braces, cyrillic, empty
//
// The parameter named `product` of an English function carries the name of the system. A translation may leave it out
// (no marker-missing for it): a language whose grammar cannot put an arbitrary name after a preposition says the
// sentence without the name. English must show it (product-unused otherwise), or the parameter would be dead.
//   warnings — same-as-english, english-words, length-ratio, end-punctuation, edge-space, double-space, number-word,
//              typography-fr-space, typography-fr-guillemets, typography-quotes, typography-es-inverted, ellipsis

import fs from "node:fs";

export const NUMBER_PROBES = [0, 1, 2, 5, 21, 1.5];
/** Numbers that a translation may spell as a word ("one record", "no records"). */
const SOFT_NUMBERS = new Set([0, 1]);
export const MARKERS = ["zqxa", "zqxb", "zqxc", "zqxd", "zqxe", "zqxf", "zqxg", "zqxh"];
const MARKER_RE = /zqx[a-h]/gi;
/** The parameter of a catalogue function that carries the name of the system; a translation may leave it out. */
export const PRODUCT_PARAM = "product";
const PLURAL_CATEGORIES = new Set(["zero", "one", "two", "few", "many", "other"]);
/** True for a language whose likely script is Cyrillic: a Cyrillic letter is no error there. */
function writtenInCyrillic(lang) {
  try {
    return new Intl.Locale(lang).maximize().script === "Cyrl";
  } catch {
    return false;
  }
}

const CYR = /[\u0400-\u04FF\u0500-\u052F]/;
const PLACEHOLDER = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;
const ENGLISH_WORDS = new Set(["the", "and", "with", "your", "you", "this", "that", "from", "not", "for", "of", "to", "is", "are", "will", "has", "have", "been", "which", "there", "here", "when", "can", "cannot", "should"]);

/** Terms that stay English; one per line, # starts a comment. Matching ignores case. */
export function loadAllowList(file) {
  if (!file || !fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split("\n").map((l) => l.replace(/#.*/, "").trim()).filter(Boolean)
    .sort((a, b) => b.length - a.length);
}

export function kindOf(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  if (typeof v === "object") return isPlural(v) ? "plural" : "object";
  return typeof v;
}

function isPlural(v) {
  const keys = Object.keys(v);
  return keys.length === 1 && keys[0] === "plural" && v.plural && typeof v.plural === "object" && !Array.isArray(v.plural);
}

function placeholders(s) {
  return [...s.matchAll(PLACEHOLDER)].map((m) => m[1]).sort();
}

function stripForWords(s, allow) {
  let t = s.replace(PLACEHOLDER, " ");
  for (const a of allow) t = t.split(new RegExp(escapeRe(a), "gi")).join(" ");
  return t;
}

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function endPunct(s) {
  const t = s.trimEnd().replace(/[\u00a0\u202f]+$/, "");
  if (t.endsWith("...") || t.endsWith("…")) return "…";
  const c = t.slice(-1);
  return ".:?".includes(c) && c !== "" ? c : "";
}

function numberToken(n) {
  if (Number.isInteger(n)) return new RegExp(`(?<![\\d.,])${n}(?![\\d]|[.,]\\d)`);
  const [a, b] = String(n).split(".");
  return new RegExp(`(?<![\\d.,])${a}[.,\\u066b]${b}(?!\\d)`);
}

/** Text rules for one pair of strings. */
export function textIssues(lang, en, tr, allow, key) {
  const out = [];
  const add = (level, rule) => out.push({ key, level, rule, en, text: tr });
  if (typeof tr !== "string") return out;
  if (en.trim() !== "" && tr.trim() === "") add("error", "empty");
  const pe = placeholders(en), pt = placeholders(tr);
  if (pe.join(",") !== pt.join(",")) add("error", "placeholders");
  const bal = (s) => (s.match(/\{/g) || []).length - (s.match(/\}/g) || []).length;
  if (bal(tr) !== bal(en)) add("error", "unbalanced-braces");
  if (CYR.test(tr) && !writtenInCyrillic(lang)) add("error", "cyrillic");
  if (lang === "en" || tr.trim() === "") return out;

  // Warnings.
  const letters = (s) => (s.match(/\p{L}/gu) || []).length;
  if (tr === en && letters(en) > 3 && letters(stripForWords(en, allow).replace(MARKER_RE, "").replace(/\bundefined\b|\bnull\b/g, "").replace(/\b[a-z0-9]+(?:[._/-][a-z0-9]+)+\b/g, "")) > 3
    && !/^[a-z0-9_.:/-]+$/.test(en)) add("warning", "same-as-english");
  if (tr !== en && letters(tr) >= 40) {
    const words = new Set(stripForWords(tr, allow).toLowerCase().match(/\p{L}+/gu) || []);
    const hits = [...words].filter((w) => ENGLISH_WORDS.has(w));
    if (hits.length >= 2) add("warning", "english-words");
  }
  const le = en.length, lt = tr.length;
  if (le > 0 && lt / le > (le <= 25 ? 2.5 : 1.8)) add("warning", "length-ratio");
  if (endPunct(en) !== endPunct(tr)) add("warning", "end-punctuation");
  // French puts a space before ; : ! ? — whether a text that starts so has a leading space is not compared.
  const frLead = lang === "fr" && /^\s[;:!?]/.test(tr);
  const lead = (s) => /^\s/.test(s), trail = (s) => /\s$/.test(s);
  if ((!frLead && lead(en) !== lead(tr)) || trail(en) !== trail(tr)) add("warning", "edge-space");
  if (/\S {2,}\S/.test(tr) && !/\S {2,}\S/.test(en)) add("warning", "double-space");
  if (en.includes("…") && tr.includes("...")) add("warning", "ellipsis");

  const prose = tr.replace(PLACEHOLDER, "").replace(/[a-z][a-z0-9+.-]*:\/\/\S*/gi, "");
  if (tr === en) return out;
  if (lang === "fr") {
    // A no-break space (U+00A0 or U+202F) goes before : ; ! ? and inside « ».
    const bad = /(?:[^\s\u00a0\u202f\d:/]|^)[;!?](?![\w/=&])|[^\s\u00a0\u202f\d:/][:](?=\s|$)| [:;!?](?!\S)/;
    if (bad.test(prose.replace(/\s[:;!?](?=\S)/g, ""))) add("warning", "typography-fr-space");
    if (/«(?![\u00a0\u202f])|(?<![\u00a0\u202f])»/.test(prose)) add("warning", "typography-fr-guillemets");
    if (straight(prose) > straight(en)) add("warning", "typography-quotes");
  } else if (lang === "de") {
    if (straight(prose) > straight(en) || (prose.match(/“/g) || []).length > (prose.match(/„/g) || []).length) add("warning", "typography-quotes");
  } else if (lang === "es") {
    const q = (prose.match(/\?/g) || []).length, qi = (prose.match(/¿/g) || []).length;
    const x = (prose.match(/!/g) || []).length, xi = (prose.match(/¡/g) || []).length;
    if (q > qi || x > xi) add("warning", "typography-es-inverted");
  }
  return out;
}

/** Straight double quotes; code samples that keep the English ones are not counted against the translation. */
function straight(s) {
  return (s.match(/"/g) || []).length;
}

function flatStrings(v, acc = []) {
  if (typeof v === "string") acc.push(v);
  else if (Array.isArray(v)) v.forEach((x) => flatStrings(x, acc));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => flatStrings(x, acc));
  return acc;
}

function argList(params, mode, n) {
  const args = [];
  // In a number pass the first number parameter and every number-only parameter take n; a later parameter that also
  // takes strings gets a marker, so that two adjacent values cannot merge into one number ("2" + "2" = "22").
  let numbered = false;
  for (let i = 0; i < params.length; i++) {
    const p = params[i];
    if (!p.probeable) return null;
    if (mode === "number") {
      if (p.number && (!numbered || !p.string)) { args.push(n); numbered = true; }
      else if (p.string) args.push(MARKERS[i % MARKERS.length]);
      else if (p.array) args.push(arrayProbe(p.array, i, n));
      else if (p.literals) args.push(p.literals[0]);
      else args.push(true);
    } else {
      if (p.string) args.push(MARKERS[i % MARKERS.length]);
      else if (p.number) args.push(5);
      else if (p.array) args.push(arrayProbe(p.array, i, 5));
      else if (p.literals) args.push(p.literals[0]);
      else args.push(true);
    }
  }
  return args;
}

function arrayProbe(kind, i, n) {
  if (kind === "number") return [n, n];
  return [MARKERS[i % MARKERS.length], MARKERS[(i + 1) % MARKERS.length]];
}

function fmtArgs(args) {
  return args.map((a) => (typeof a === "string" || Array.isArray(a) ? JSON.stringify(a) : String(a))).join(", ");
}

/**
 * Compares one translated catalogue (module namespace object) with the English one.
 * params: Map from functionParams(); stats is updated with keys, functions, probed, unprobed.
 */
export function compareCatalog({ lang, en, tr, params, allow, stats }) {
  const issues = [];
  const seen = new Set();
  const push = (i) => {
    const id = `${i.key.replace(/\(.*\)$/, "")}\u0000${i.rule}`;
    if (seen.has(id)) return;
    seen.add(id);
    issues.push(i);
  };
  const err = (key, rule, e, t) => push({ key, level: "error", rule, en: show(e), text: show(t) });

  const walk = (e, t, key, inResult) => {
    const ke = kindOf(e), kt = kindOf(t);
    if (e === undefined && t === undefined) return;
    if (t === undefined) {
      err(key, "missing", e, "");
      if (!inResult) issues[issues.length - 1].texts = countLeaves(e);
      return;
    }
    if (ke !== kt) return err(key, "kind", `${ke}: ${show(e)}`, `${kt}: ${show(t)}`);
    if (!inResult) stats.keys++;
    switch (ke) {
      case "string":
        for (const i of textIssues(lang, e, t, allow, key)) push(i);
        return;
      case "array":
        if (e.length !== t.length) err(key, "length", `${e.length} items`, `${t.length} items`);
        for (let i = 0; i < Math.min(e.length, t.length); i++) walk(e[i], t[i], `${key}[${i}]`, inResult);
        return;
      case "plural": {
        const ef = e.plural, tf = t.plural;
        const bad = Object.keys(tf).filter((k) => !PLURAL_CATEGORIES.has(k));
        if (typeof tf.other !== "string" || bad.length) err(`${key}.plural`, "plural-forms", Object.keys(ef).join(","), Object.keys(tf).join(","));
        const enText = ef.other ?? Object.values(ef)[0] ?? "";
        for (const [k, v] of Object.entries(tf)) if (typeof v === "string") for (const i of textIssues(lang, String(enText), v, allow, `${key}.plural.${k}`)) push(i);
        return;
      }
      case "object": {
        for (const k of Object.keys(e)) walk(e[k], t[k], `${key}.${k}`, inResult);
        for (const k of Object.keys(t)) if (!Object.hasOwn(e, k)) err(`${key}.${k}`, "extra", "", t[k]);
        return;
      }
      case "function":
        if (!inResult) return probe(e, t, key);
        return;
      default:
        return;
    }
  };

  const probe = (e, t, key) => {
    stats.functions++;
    if (e.length !== t.length) err(key, "arity", `${e.length} parameters`, `${t.length} parameters`);
    const ps = params.get(key) ?? Array.from({ length: e.length }, () => ({ number: true, string: true, boolean: false, literals: null, probeable: true }));
    const passes = [];
    for (const n of NUMBER_PROBES) passes.push({ mode: "number", n });
    passes.push({ mode: "marker", n: null });
    let probed = false;
    const productAt = ps.findIndex((p) => p.name === PRODUCT_PARAM);
    let productPassed = false, productShown = false;
    for (const { mode, n } of passes) {
      const args = argList(ps, mode, n);
      if (!args) break;
      if (mode === "number" && !ps.some((p) => p.number) && n !== NUMBER_PROBES[0]) continue;
      let re, rt;
      try { re = e(...args); } catch { continue; }
      probed = true;
      // the marker that went to `product` only, when it went there and to no other parameter
      const productMarker = productAt >= 0 && typeof args[productAt] === "string" && MARKERS.includes(args[productAt])
        && args.filter((a) => a === args[productAt]).length === 1 ? args[productAt] : null;
      if (productMarker) {
        productPassed = true;
        if (flatStrings(re).join("\n").toLowerCase().includes(productMarker)) productShown = true;
      }
      const callKey = `${key}(${fmtArgs(args)})`;
      try { rt = t(...args); } catch (x) { err(callKey, "throws", show(re), String(x?.message ?? x)); continue; }
      if (typeof re === "string" && typeof rt !== "string") { err(callKey, "returns", show(re), `${kindOf(rt)}: ${show(rt)}`); continue; }
      walk(re, rt, callKey, true);
      const se = flatStrings(re).join("\n"), st = flatStrings(rt).join("\n");
      for (const m of MARKERS) if (m !== productMarker && se.toLowerCase().includes(m) && !st.toLowerCase().includes(m)) err(callKey, "marker-missing", se, st);
      if (mode === "number" && ps.some((p) => p.number)) {
        const tok = numberToken(n);
        if (tok.test(se) && !tok.test(st)) {
          if (SOFT_NUMBERS.has(n)) push({ key: callKey, level: "warning", rule: "number-word", en: se, text: st });
          else err(callKey, "number-missing", se, st);
        }
      }
    }
    if (productPassed && !productShown) err(key, "product-unused", `parameter ${PRODUCT_PARAM} never shown`, "");
    if (probed) stats.probed++;
    else {
      stats.unprobed++;
      (stats.unprobedKeys ??= []).push(key);
    }
  };

  for (const name of Object.keys(en)) walk(en[name], tr[name], name, false);
  for (const name of Object.keys(tr)) if (!Object.hasOwn(en, name)) err(name, "extra", "", tr[name]);
  return issues;
}

/** Texts of a catalogue: strings, functions and plural objects, counted as leaves. */
export function countLeaves(v) {
  const k = kindOf(v);
  if (k === "string" || k === "function" || k === "plural") return 1;
  if (k === "array") return v.reduce((n, x) => n + countLeaves(x), 0);
  if (k === "object") return Object.values(v).reduce((n, x) => n + countLeaves(x), 0);
  return 0;
}

function show(v) {
  if (typeof v === "string") return v;
  if (typeof v === "function") return `function/${v.length}`;
  try {
    return JSON.stringify(v) ?? String(v);
  } catch {
    return String(v);
  }
}
