#!/usr/bin/env node
// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory (tree tool). The cut tool for pdfjs-dist 6.5.438: freeze, apply, verify.
// Dependency-free and offline: Node.js built-ins only. It prints lengths, offsets, counts, hashes and verdicts; it never
// prints bytes of any input file.
//
// Commands:
//   freeze  --pristine <pkg> --triples <file> --brotli-license <file> --publisher <name> --date <YYYY-MM-DD>
//           --out <CUT-SPEC.json> [--provisional]
//   apply   <pristine> <out> --variant <name> [--lab] [--spec <file>] [--spec-sha256 <hex>]
//   verify  --root <converter package dir> [--workspace <workspace root>] [--against-pristine <pkg>] [--mode release]
//           (both modes run every check; release is the product's command; development is the default)
//   pins    --root <converter package dir> --variant <V> --out <file>   (generates src/pdf/vendored-pins.mjs)
//   provenance --root <converter package dir> --variant <V> --archive <pdfjs-dist-6.5.438.tgz> --pristine <pkg> --out <file>
//           (generates vendor/pdfjs/PROVENANCE.json; the format is described at the command)
//   lines   --variant <name> --from <pristine line> --to <pristine line> [--spec <file>]
//           (maps a pristine worker line range to the cut worker's own lines)
//   runtime-manifest --spec <CUT-SPEC.json> --root <converter package dir> --version <n> --out <file>
//           [--workspace <workspace root>] [--draft [--pending <rel,rel>]]
//           (a release version is an integer >= 1; a candidate is c<n>; a draft is never accepted by verify)
// Order for a product tree, after the dependencies are installed: runtime-manifest, then PROVENANCE.json, then pins, then
// verify. runtime-manifest and pins refuse to overwrite an existing output.
//   gen-bidi-types --check <bidi-types.mjs> --input <UnicodeData.txt> --license <licence text>
// verify reads src/pdf/vendored-pins.mjs without executing it and accepts it only if its bytes equal the text that pins
// generates (the comment header and one line)
//   export const VENDORED_PINS = Object.freeze({"variant":...,"cut_spec_sha256":...,"runtime_manifest_sha256":...,
//   "runtime_manifest_version":...,"provenance_sha256":...,"runtime_shims_sha256":...});
// <pkg> is the unpacked pdfjs-dist package root (the folder holding build/ and cmaps/), or a folder holding the two
// build files directly.

import { readFileSync, writeFileSync, existsSync, mkdirSync, lstatSync, readdirSync, realpathSync, statSync } from "node:fs";
import { createHash, hash as cryptoHash } from "node:crypto";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------------------------------------------
// Small utilities

class Refusal extends Error {
  constructor(check, detail) {
    super(`${check}: ${detail}`);
    this.check = check;
    this.detail = detail;
  }
}
const refuse = (check, detail) => { throw new Refusal(check, detail); };
const sha256 = buf => createHash("sha256").update(buf).digest("hex");
const asBuf = s => Buffer.from(s, "latin1");

/** Canonical JSON: sorted keys, no insignificant whitespace, final line feed. */
function canonicalJSON(value) {
  const enc = v => {
    if (v === null || typeof v === "boolean") return JSON.stringify(v);
    if (typeof v === "number") {
      if (!Number.isFinite(v)) throw new Error("non-finite number in canonical JSON");
      return JSON.stringify(v);
    }
    if (typeof v === "string") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(enc).join(",") + "]";
    const keys = Object.keys(v).filter(k => v[k] !== undefined).sort();
    return "{" + keys.map(k => JSON.stringify(k) + ":" + enc(v[k])).join(",") + "}";
  }
  return enc(value) + "\n";
}

function countOf(buf, needle) {
  let n = 0, i = -1;
  while ((i = buf.indexOf(needle, i + 1)) !== -1) n++;
  return n;
}
function lineStarts(buf) {
  const s = [0];
  for (let i = 0; i < buf.length; i++) if (buf[i] === 10) s.push(i + 1);
  return s;
}
function lineOf(starts, off) {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= off) lo = mid; else hi = mid - 1;
  }
  return lo + 1;
}
function linesOfText(lines) { return lines.map(l => l + "\n").join(""); }

// ---------------------------------------------------------------------------------------------------------------
// A small JavaScript tokenizer, enough to find module-scope declarations and identifier references in the two
// pdf.js build files and in our insertions. Offsets are byte offsets (the source is decoded as latin1).

const EXPR_KEYWORDS = new Set(["return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case",
  "do", "else", "yield", "await", "extends"]);
const reIdent = new RegExp("[A-Za-z_$\\u0080-\\u{10FFFF}][\\w$\\u0080-\\u{10FFFF}]*", "uy");
const reNumber = /(?:0[xXoObB][0-9a-fA-F_]+n?|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?n?)/y;

function tokenize(src) {
  const toks = [];
  const stack = [];
  const n = src.length;
  let i = 0, prev = null;
  const push = (t, s, e, v) => { const tok = { t, s, e, d: stack.length, v }; toks.push(tok); prev = tok; return tok; };
  const fail = (what, at) => refuse("tokenizer", `${what} at offset ${at}`);
  const regexAllowed = () => {
    if (!prev) return true;
    switch (prev.t) {
      case "num": case "str": case "re": case "priv": return false;
      case "tpl": return prev.v === "open";
      case "id": return EXPR_KEYWORDS.has(prev.v);
      case "p": return !(prev.v === ")" || prev.v === "]" || prev.v === "}");
      default: return true;
    }
  };
  const scanTemplate = j => {
    while (j < n) {
      const c = src.charCodeAt(j);
      if (c === 92) { j += 2; continue; }
      if (c === 96) return { end: j + 1, open: false };
      if (c === 36 && src.charCodeAt(j + 1) === 123) return { end: j + 2, open: true };
      j++;
    }
    return fail("unterminated template", j);
  };
  while (i < n) {
    const c = src.charCodeAt(i);
    if (c === 32 || c === 10 || c === 9 || c === 13 || c === 11 || c === 12 || c === 0xa0) { i++; continue; }
    if (c === 47) {
      const c2 = src.charCodeAt(i + 1);
      if (c2 === 47) { const j = src.indexOf("\n", i); i = j === -1 ? n : j; continue; }
      if (c2 === 42) { const j = src.indexOf("*/", i + 2); if (j === -1) fail("unterminated comment", i); i = j + 2; continue; }
      if (regexAllowed()) {
        let j = i + 1, inClass = false;
        for (;;) {
          if (j >= n) fail("unterminated regular expression", i);
          const d = src.charCodeAt(j);
          if (d === 10 || d === 13) fail("line break in regular expression", i);
          if (d === 92) { j += 2; continue; }
          if (inClass) { if (d === 93) inClass = false; } else if (d === 91) inClass = true; else if (d === 47) break;
          j++;
        }
        j++;
        while (j < n && /[A-Za-z]/.test(src[j])) j++;
        push("re", i, j);
        i = j;
        continue;
      }
      push("p", i, i + 1, "/");
      i++;
      continue;
    }
    if (c === 39 || c === 34) {
      let j = i + 1;
      for (;;) {
        if (j >= n) fail("unterminated string", i);
        const d = src.charCodeAt(j);
        if (d === 92) { j += 2; continue; }
        if (d === c) break;
        if (d === 10) fail("line break in string", i);
        j++;
      }
      push("str", i, j + 1);
      i = j + 1;
      continue;
    }
    if (c === 96 || (c === 125 && stack.length && stack[stack.length - 1] === "T")) {
      if (c === 125) stack.pop();
      const r = scanTemplate(i + 1);
      push("tpl", i, r.end, r.open ? "open" : "close");
      if (r.open) stack.push("T");
      i = r.end;
      continue;
    }
    if (c === 40 || c === 91 || c === 123) { push("p", i, i + 1, src[i]); stack.push(src[i]); i++; continue; }
    if (c === 41 || c === 93 || c === 125) {
      const want = c === 41 ? "(" : c === 93 ? "[" : "{";
      push("p", i, i + 1, src[i]);
      if (stack.pop() !== want) fail("unbalanced bracket", i);
      i++;
      continue;
    }
    if ((c >= 48 && c <= 57) || (c === 46 && src.charCodeAt(i + 1) >= 48 && src.charCodeAt(i + 1) <= 57)) {
      reNumber.lastIndex = i;
      const m = reNumber.exec(src);
      if (!m) fail("bad number", i);
      push("num", i, i + m[0].length);
      i += m[0].length;
      continue;
    }
    if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36 || c >= 0x80) {
      reIdent.lastIndex = i;
      const m = reIdent.exec(src);
      push("id", i, i + m[0].length, m[0]);
      i += m[0].length;
      continue;
    }
    if (c === 35) {
      reIdent.lastIndex = i + 1;
      const m = reIdent.exec(src);
      if (!m) fail("bad private name", i);
      push("priv", i, i + 1 + m[0].length, "#" + m[0]);
      i += 1 + m[0].length;
      continue;
    }
    if (c === 46) {
      if (src.startsWith("...", i)) { push("p", i, i + 3, "..."); i += 3; continue; }
      push("p", i, i + 1, ".");
      i++;
      continue;
    }
    if (c === 63 && src.charCodeAt(i + 1) === 46 && !(src.charCodeAt(i + 2) >= 48 && src.charCodeAt(i + 2) <= 57)) {
      push("p", i, i + 2, "?.");
      i += 2;
      continue;
    }
    if (c === 92) fail("escape outside a literal", i);
    push("p", i, i + 1, src[i]);
    i++;
  }
  if (stack.length) fail("unclosed bracket or template", n);
  return toks;
}

/** Module-scope declarations and identifier references. */
function analyseModule(buf) {
  const src = buf.toString("latin1");
  const toks = tokenize(src);
  const isId = (t, v) => t && t.t === "id" && (v === undefined || t.v === v);
  const isP = (t, v) => t && t.t === "p" && t.v === v;
  // statement starts at module scope
  const starts = [];
  let prevTok = null;
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.d === 0) {
      let start = prevTok === null || (isP(prevTok, ";") && prevTok.d === 0);
      if (!start) {
        const ls = src.lastIndexOf("\n", t.s - 1) + 1;
        const lead = src.charCodeAt(ls);
        if (prevTok.e <= ls && lead !== 32 && lead !== 9) start = true;
      }
      if (start) starts.push(k);
    }
    prevTok = t;
  }
  const decls = []; // { name, s }
  const imports = []; // { s, e, names, specifier }
  for (let q = 0; q < starts.length; q++) {
    const k0 = starts[q];
    const end = q + 1 < starts.length ? starts[q + 1] : toks.length;
    let j = k0;
    const add = t => decls.push({ name: t.v, s: t.s });
    if (isId(toks[j], "export")) { j++; if (isId(toks[j], "default")) j++; }
    if (isId(toks[j], "async") && isId(toks[j + 1], "function")) j++;
    if (isId(toks[j], "function")) {
      j++;
      if (isP(toks[j], "*")) j++;
      if (isId(toks[j])) add(toks[j]);
    } else if (isId(toks[j], "class")) {
      j++;
      if (isId(toks[j]) && toks[j].v !== "extends") add(toks[j]);
    } else if (isId(toks[j], "const") || isId(toks[j], "let") || isId(toks[j], "var")) {
      j++;
      for (;;) {
        const t = toks[j];
        if (isId(t)) add(t);
        else if (isP(t, "{") || isP(t, "[")) {
          // a binding pattern; closers carry the inner depth, so the matching closer is at depth base + 1
          const base = t.d;
          let m = j + 1;
          while (m < end && !(toks[m].t === "p" && (toks[m].v === "}" || toks[m].v === "]") && toks[m].d === base + 1)) {
            const x = toks[m];
            if (x.t === "id" && !isP(toks[m + 1], ":") && !isP(toks[m - 1], ".")) add(x);
            m++;
          }
        }
        let m = j + 1;
        while (m < end && !(toks[m].d === 0 && toks[m].t === "p" && (toks[m].v === "," || toks[m].v === ";"))) m++;
        if (m >= end || toks[m].v === ";") break;
        j = m + 1;
      }
    } else if (isId(toks[j], "import") && !isP(toks[j + 1], "(") && !isP(toks[j + 1], ".")) {
      const names = [];
      let spec = null;
      j++;
      while (j < end) {
        const t = toks[j];
        if (t.t === "str") { spec = src.slice(t.s + 1, t.e - 1); break; }
        if (isId(t) && t.v !== "as" && t.v !== "from" && !isId(toks[j + 1], "as")) { names.push(t.v); add(t); }
        j++;
      }
      imports.push({ s: toks[k0].s, names, specifier: spec });
    }
  }
  // nested declarations in statement position (function, const, let, var), each shadowing its name inside the
  // innermost enclosing block; used only to discount references that a local declaration captures
  const shadows = new Map(); // name -> [[blockStart, blockEnd], ...]
  {
    const braceStack = [];
    const pending = [];
    const closeOf = new Map();
    const stmtPos = p => !p || (p.t === "p" && (p.v === ";" || p.v === "{" || p.v === "}"));
    for (let k = 0; k < toks.length; k++) {
      const t = toks[k];
      if (t.t === "p" && t.v === "{") { braceStack.push(k); continue; }
      if (t.t === "p" && t.v === "}") { const o = braceStack.pop(); closeOf.set(o, t.e); continue; }
      if (t.t !== "id" || !braceStack.length) continue;
      const encl = braceStack[braceStack.length - 1];
      if (t.v === "function") {
        let p = toks[k - 1];
        if (isId(p, "async")) p = toks[k - 2];
        if (!stmtPos(p)) continue;
        let j = k + 1;
        if (isP(toks[j], "*")) j++;
        if (isId(toks[j])) pending.push({ name: toks[j].v, encl });
      } else if ((t.v === "const" || t.v === "let" || t.v === "var") && stmtPos(toks[k - 1])) {
        const base = t.d;
        let j = k + 1, expectName = true;
        for (; j < toks.length; j++) {
          const x = toks[j];
          if (x.t === "p" && (x.v === "}" || x.v === ")" || x.v === "]") && x.d <= base) break;
          if (x.d !== base) continue;
          if (expectName && x.t === "id") { pending.push({ name: x.v, encl }); expectName = false; continue; }
          expectName = false;
          if (x.t === "p" && x.v === ",") expectName = true;
          if (x.t === "p" && x.v === ";") break;
        }
      }
    }
    for (const { name, encl } of pending) {
      let a = shadows.get(name);
      if (!a) shadows.set(name, (a = []));
      a.push([toks[encl].s, closeOf.get(encl)]);
    }
  }
  // references: identifier tokens not used as a property name after "." or "?." and not captured by a nested
  // declaration of the same name
  const refs = new Map();
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.t !== "id") continue;
    const p = toks[k - 1];
    if (p && p.t === "p" && (p.v === "." || p.v === "?.")) continue;
    const sh = shadows.get(t.v);
    if (sh && sh.some(([s, e]) => t.s > s && t.s < e)) continue;
    let a = refs.get(t.v);
    if (!a) refs.set(t.v, (a = []));
    a.push(t.s);
  }
  const dynamicImports = [];
  for (let k = 0; k + 1 < toks.length; k++) {
    if (isId(toks[k], "import") && isP(toks[k + 1], "(") && !(k > 0 && (isP(toks[k - 1], ".") || isP(toks[k - 1], "?.")))) {
      dynamicImports.push(toks[k].s);
    }
  }
  return { decls, imports, refs, dynamicImports, tokens: toks.length };
}

// ---------------------------------------------------------------------------------------------------------------
// The frozen data of the cut: spans, replacement bodies, variants and notices. Used by `freeze` only; `apply` and `verify` read the specification.

const PKG = { name: "pdfjs-dist", version: "6.5.438", build: "0a4153349",
  archive_sha256: "7461aefcd27c4ef0dd76f9ca5760f09466eb6b3f934432670c12132e7b3d6faa" };
const MARKER_TOKEN = "PRISMA-MEMORY-CHANGE-";
const MARKER_BEGIN = "/* PRISMA-MEMORY-CHANGE-BEGIN <id> - region changed for Prisma Memory; whose lines these are: see the change notice at the head of this file */";
const MARKER_END = "/* PRISMA-MEMORY-CHANGE-END <id> */";
const IMPORT_SPECIFIER = "../../src/pdf/pdfjs-bindings.mjs";
const BANNER_LENGTH = 853;

const PRISTINE = {
  worker: { path: "build/pdf.worker.mjs", size: 2248830, lines: 65454,
    sha256: "43710009ea26bfbcb615524946e46e3aaf8ad927514f5e465e8ff6d18044ffe9" },
  main: { path: "build/pdf.mjs", size: 891540, lines: 29224,
    sha256: "cbabeebf4df66f3fe736f2fa2792d332e019a878b0aa88d5e2be17d439079de4" },
};

const S3_NAMES = ["CalibriBoldFactors", "CalibriBoldMetrics", "CalibriBoldItalicFactors", "CalibriBoldItalicMetrics",
  "CalibriItalicFactors", "CalibriItalicMetrics", "CalibriRegularFactors", "CalibriRegularMetrics",
  "HelveticaBoldFactors", "HelveticaBoldMetrics", "HelveticaBoldItalicFactors", "HelveticaBoldItalicMetrics",
  "HelveticaItalicFactors", "HelveticaItalicMetrics", "HelveticaRegularFactors", "HelveticaRegularMetrics",
  "LiberationSansBoldWidths", "LiberationSansBoldMapping", "LiberationSansBoldItalicWidths",
  "LiberationSansBoldItalicMapping", "LiberationSansItalicWidths", "LiberationSansItalicMapping",
  "LiberationSansRegularWidths", "LiberationSansRegularMapping", "MyriadProBoldFactors", "MyriadProBoldMetrics",
  "MyriadProBoldItalicFactors", "MyriadProBoldItalicMetrics", "MyriadProItalicFactors", "MyriadProItalicMetrics",
  "MyriadProRegularFactors", "MyriadProRegularMetrics", "SegoeuiBoldFactors", "SegoeuiBoldMetrics",
  "SegoeuiBoldItalicFactors", "SegoeuiBoldItalicMetrics", "SegoeuiItalicFactors", "SegoeuiItalicMetrics",
  "SegoeuiRegularFactors", "SegoeuiRegularMetrics"];
const QCMS_SIX = ["qcms_convert_array", "qcms_convert_four", "qcms_convert_one", "qcms_convert_three",
  "qcms_drop_transformer", "qcms_transformer_from_memory"];

// The removed spans with their replacement bodies (null body = pure removal). Bodies are indented like the code they replace.
const SPANS = [
  { id: "S7", file: "worker", lines: [1801, 1995], start: 48928, end: 55008,
    sha256: "febfde9796e308012471037c18c236d8f26afbd0514ca05f5e3dc7f3a576fb2c", optional: false,
    body: ["const DataType = Object.freeze({}), Intent = Object.freeze({});",
      "function qcms_unavailable() { throw new Error(\"ICC colour conversion is not available in this build.\"); }",
      "const " + QCMS_SIX.map(n => `${n} = qcms_unavailable`).join(", ") + ";"] },
  { id: "S8", file: "worker", lines: [2788, 2806], start: 83694, end: 84247,
    sha256: "d8772b86dd37a729d658c447033888ffee1e886ffa104386b29d35b667972a85", optional: false,
    body: ["  static get isUsable() { return shadow(this, \"isUsable\", false); }"] },
  { id: "S12", file: "worker", lines: [4213, 5299], start: 125829, end: 160082,
    sha256: "c216ee09ab086fa6e1e93a784a9f71cb0a244acbde49cc1dd333608b1a0707d5", optional: false, body: null },
  { id: "S4", file: "worker", lines: [5355, 5370], start: 161545, end: 162010,
    sha256: "3e58514dbecb3b9ee5070eb5f697c8cb02eafffe44615dd90bd4c28386566ecc", optional: false,
    body: ["    throw new JpegError(\"JPEG decoding is not available in this build.\");"] },
  { id: "S13", file: "worker", lines: [5376, 5420], start: 162137, end: 163623,
    sha256: "077670b410223c77ef50021a38c4bd7d12fb3668998c1442b3d85c82fe2f5861", optional: false,
    body: ["    return null;"] },
  { id: "S5", file: "worker", lines: [8446, 8719], start: 392831, end: 400917,
    sha256: "2d4e3ae7ade29152576a6452ad63a03920028738f26c8003dcfb953961d3f6a3", optional: false,
    body: ["async function JBig2(moduleArg = {}) { return null; }"] },
  { id: "S10", file: "worker", lines: [8922, 9211], start: 406384, end: 420577,
    sha256: "382e51eef811fd7ceb34f1d344e0699e6341d6e9d5ab56b2bb938fd2a03883bd", optional: false, flate: true,
    body: ["const FlateStream = defineFlateStream({ DecodeStream, FormatError, warn });"] },
  { id: "S6", file: "worker", lines: [9267, 9544], start: 422181, end: 430888,
    sha256: "69da55b1bd71924e5d86e007bba6dab59051404f4fc22fc22ce0d8814919745d", optional: false,
    body: ["async function OpenJPEG(moduleArg = {}) { return null; }"] },
  { id: "S11", file: "worker", lines: [16210, 16244], start: 634927, end: 635721,
    sha256: "95071f68b45fae4aeff102d21806b4e14739b822ca5248e7692995013ad87611", optional: false,
    body: ["const getVerticalPresentationForm = getLookupTableFactory(t => {});"] },
  { id: "S15", file: "worker", lines: [20929, 23952], start: 779210, end: 841000,
    sha256: "e00a47b8aabcd96a4ac8f725a16293ab31c921d087ee0fad484e85eb327f9124", optional: true,
    body: ["/* getMetrics and getFontBasicMetrics: imported from the product's bindings module, see the region import. */"] },
  { id: "S3", file: "worker", lines: [28790, 28885], start: 1003244, end: 1112154,
    sha256: "9b509d0dbdece7f339da6b6cc3088044f4d560899dbc7afa58901ec011211e3c", optional: false,
    body: S3_NAMES.map(n => `const ${n} = ${n.endsWith("Metrics") ? "null" : "[]"};`) },
  { id: "S14", file: "worker", lines: [32442, 32443], start: 1214185, end: 1217222,
    sha256: "b70d98666b7f86caebe3f5974cf77607f3f80cad586568ae66abaa563bae7cb8", optional: false,
    body: ["/* baseTypes and arabicTypes: imported from the product's bindings module, see the region import. */"] },
  { id: "S16", file: "worker", lines: [32930, 32930], start: 1230810, end: 1231235,
    sha256: "1d54b190f4a53b69819fdf87eb71e85d2d05b23a4c2a08cc30f41dc14e33c5d9", optional: true,
    body: ["  const keywords = new Set();"] },
  { id: "S9", file: "worker", lines: [65454, 65454], start: 2248791, end: 2248830,
    sha256: "dc709537eddc2a8eaf8dd59d0c8ea1fbf4cd283c69c8ab774c38de496e171be0", optional: false, body: null },
  { id: "M1", file: "main", lines: [12906, 12992], start: 400221, end: 404968,
    sha256: "396e5dbdec3bbec53d5c7386fe7378064609102ffe6520b7258f998836fdc623", optional: false,
    body: ["    throw new Error(\"The font load test is not available in this build.\");"] },
  { id: "M2", file: "main", lines: [13223, 13347], start: 410706, end: 414542,
    sha256: "5e4688ad1ea221cde51e57af22d9b44b4e92a45388d3fb241e36e1c58703fbbe", optional: false,
    body: ["function getFilenameFromContentDispositionHeader(contentDisposition) { return \"\"; }"] },
  { id: "M4", file: "main", lines: [16114, 16116], start: 493632, end: 493763,
    sha256: "ca908cefaf3f11dc70f3d29fb7a893eeb685ed7c18e76b9ea695329379d7e28a", optional: false,
    body: ["    return size;"] },
  { id: "M3", file: "main", lines: [29224, 29224], start: 891508, end: 891540,
    sha256: "025e357afcc6315b572ff553e371a369160e2bb79bc1816ff1e7acb063081798", optional: false, body: null },
];

const EXPR = {
  C: "Apache-2.0 AND MIT AND BSD-3-Clause AND APAFML AND LicenseRef-Prisma-Memory AND LicenseRef-fontconfig-fcname",
  C16: "Apache-2.0 AND MIT AND BSD-3-Clause AND APAFML AND LicenseRef-Prisma-Memory",
  Cm: "Apache-2.0 AND MIT AND BSD-3-Clause AND LicenseRef-Prisma-Memory AND LicenseRef-fontconfig-fcname",
  Cm16: "Apache-2.0 AND MIT AND BSD-3-Clause AND LicenseRef-Prisma-Memory",
};
const MAIN_EXPR = "Apache-2.0 AND LicenseRef-Prisma-Memory";
const COMMON_INTRODUCED = ["JBig2", "OpenJPEG", ...S3_NAMES, "DataType", "Intent", ...QCMS_SIX, "qcms_unavailable",
  "getVerticalPresentationForm"];
// The variant matrix.
const VARIANTS = [
  { name: "C", kind: "shippable", flate: true, s15: false, s16: false, notice: "N-C", expr: EXPR.C,
    removed: 186603, regions: 12 },
  { name: "C+S16", kind: "shippable", flate: true, s15: false, s16: true, notice: "N-C16", expr: EXPR.C16,
    removed: 187028, regions: 13 },
  { name: "C-m", kind: "shippable", flate: true, s15: true, s16: false, notice: "N-Cm", expr: EXPR.Cm,
    removed: 248393, regions: 13 },
  { name: "C-m+S16", kind: "shippable", flate: true, s15: true, s16: true, notice: "N-Cm16", expr: EXPR.Cm16,
    removed: 248818, regions: 14 },
  { name: "K", kind: "laboratory", flate: false, s15: false, s16: false, notice: "N-K", expr: EXPR.C,
    removed: 172410, regions: 11 },
  { name: "K+S16", kind: "laboratory", flate: false, s15: false, s16: true, notice: "N-K16", expr: EXPR.C16,
    removed: 172835, regions: 12 },
  { name: "K+S15", kind: "laboratory", flate: false, s15: true, s16: false, notice: "N-Km", expr: EXPR.Cm,
    removed: 234200, regions: 12 },
  { name: "K+S15+S16", kind: "laboratory", flate: false, s15: true, s16: true, notice: "N-Km16", expr: EXPR.Cm16,
    removed: 234625, regions: 13 },
];
const WORKER_REGION_ORDER = ["notice", "import", "S7", "S8", "S4", "S13", "S5", "S10", "S6", "S11", "S15", "S3", "S14", "S16"];

// The worker's change notice, verbatim; <publisher> and <date> are substituted from the specification's fixed fields.
const N_C = String.raw`/* PRISMA-MEMORY-CHANGE-BEGIN notice - region changed for Prisma Memory; whose lines these are: see the change notice at the head of this file */
/*
 * MODIFIED FILE. This is not the file published by the pdf.js project.
 *
 * Derived from build/pdf.worker.mjs of pdfjs-dist 6.5.438 (pdfjsBuild 0a4153349; 65454 lines, 2248830 bytes,
 * SHA-256 43710009ea26bfbcb615524946e46e3aaf8ad927514f5e465e8ff6d18044ffe9), which is licensed under the
 * Apache License, Version 2.0. The publisher's notice above is unchanged; it speaks for the pdf.js material only.
 *
 * Changed by <publisher> on <date>. Line numbers are those of the published file. "out" is what was removed;
 * "in" counts the lines put in its place, the two marker lines of each region included.
 *   lines 1801-1995    out 195 lines, 6080 bytes     in 5    colour-management binding: replaced by stubs
 *   lines 2788-2806    out 19 lines, 553 bytes       in 3    IccColorSpace.isUsable getter: replaced by a stub
 *   lines 4213-5299    out 1087 lines, 34253 bytes   in 0    JPEG decoder, except the class JpegError: removed
 *   lines 5355-5370    out 16 lines, 465 bytes       in 3    body of JpegStream.decodeImage: replaced by a stub
 *   lines 5376-5420    out 45 lines, 1486 bytes      in 3    body of JpegStream.getTransferableImage: replaced by
 *                                                            a stub
 *   lines 8446-8719    out 274 lines, 8086 bytes     in 3    generated JBIG2 loader: replaced by a stub
 *   lines 8922-9211    out 290 lines, 14193 bytes    in 3    Flate decoder: replaced by one binding line that passes
 *                                                            three names of this file (DecodeStream, FormatError,
 *                                                            warn) to a factory of Prisma Memory, which the import
 *                                                            line below this notice brings in from a separate file
 *   lines 9267-9544    out 278 lines, 8707 bytes     in 3    generated OpenJPEG loader: replaced by a stub
 *   lines 16210-16244  out 35 lines, 794 bytes       in 3    table of vertical presentation forms: replaced by an
 *                                                            empty table of the same name
 *   lines 28790-28885  out 96 lines, 108910 bytes    in 42   forty font tables for form rendering - glyph widths,
 *                                                            glyph mappings, scale factors and line metrics:
 *                                                            replaced by empty declarations of the same names
 *   lines 32442-32443  out 2 lines, 3037 bytes       in 3    bidirectional character-type tables: replaced by a
 *                                                            comment; the import line below this notice binds the
 *                                                            same two names to tables generated by Prisma Memory
 *                                                            from the Unicode Character Database 15.1.0, in a
 *                                                            separate file under the Unicode License V3
 *   line 65454         out 1 line, 39 bytes          in 0    source-map directive: removed
 *   after line 25      out nothing                   in 69   this notice
 *   after line 25      out nothing                   in 3    one import line, directly below this notice: it takes
 *                                                            the names the lines above say come from Prisma
 *                                                            Memory, all from one module of Prisma Memory
 * No source map accompanies this file.
 *
 * Font metrics. The advance widths and basic metrics of the fourteen standard PDF fonts in this file (published
 * lines 20929-23952) are data from Adobe's Core 14 AFM files, re-encoded as program tables by the pdf.js project
 * and left unchanged by <publisher>. Against those files the re-encoding differs as follows: only advance widths
 * and four basic metrics are kept; the x-height of Courier is stored as -426 (file: 426); the x-height of
 * Courier-BoldOblique is stored as 426 (file: 439). The notice that accompanies the AFM files (MustRead.html,
 * verbatim), the files' copyright and Notice lines, and this note are reproduced in THIRD-PARTY-NOTICES.md and
 * in third_party_licenses/ of Prisma Memory.
 *
 * Font-style keywords. The set of style words on published line 32930 follows the order of a table in
 * fontconfig's src/fcname.c. The copyright and permission notice of that file (its lines 4-22) applies to
 * these words; it is reproduced in THIRD-PARTY-NOTICES.md and in third_party_licenses/ of Prisma Memory.
 *
 * This file holds two kinds of material side by side. This is a division of the file, not a choice of licence.
 *   1. Everything outside the marked regions comes from the pdf.js project and stays under the terms its parts
 *      carry: the Apache License, Version 2.0; the MIT license for the Brotli decoder, and - as a precaution
 *      only - for any part of the 2011 JPEG decoder's work that may remain; the terms of the font metrics, of
 *      the glyph lists and of the font-style keywords. Each part, with its credits and notices, is listed in
 *      THIRD-PARTY-NOTICES.md of Prisma Memory.
 *      Nothing in this notice or in the Prisma Memory License restricts any right those terms give in it.
 *   2. A marked region runs from a comment line of the form of the first line of this notice to the next
 *      comment line of the form of its last line. Inside the marked regions, the original contributions of
 *      <publisher>, this notice included, are part of Prisma Memory under the Prisma Memory License 1.0 and are
 *      not offered under the Apache License. Names and signatures repeated there from the pdf.js material, kept
 *      so that the rest of the file still links, remain pdf.js material under its terms.
 * SPDX-License-Identifier: Apache-2.0 AND MIT AND BSD-3-Clause AND APAFML AND LicenseRef-Prisma-Memory AND LicenseRef-fontconfig-fcname
 * Licence texts: LICENSE and LICENSE_BROTLI beside this file; LICENSE, NOTICE, THIRD-PARTY-NOTICES.md and
 * third_party_licenses/ at the root of Prisma Memory.
 * How this file was produced and how to check it: CUT-SPEC.json beside this file.
 */
/* PRISMA-MEMORY-CHANGE-END notice */`.split("\n");

// The main file's notice: the worker notice's form with these changes: its own figures; no import line, no metrics or
// keyword paragraph, the first division item naming the Apache License only, its own SPDX line, no LICENSE_BROTLI.
const N_MAIN = String.raw`/* PRISMA-MEMORY-CHANGE-BEGIN notice - region changed for Prisma Memory; whose lines these are: see the change notice at the head of this file */
/*
 * MODIFIED FILE. This is not the file published by the pdf.js project.
 *
 * Derived from build/pdf.mjs of pdfjs-dist 6.5.438 (pdfjsBuild 0a4153349; 29224 lines, 891540 bytes,
 * SHA-256 cbabeebf4df66f3fe736f2fa2792d332e019a878b0aa88d5e2be17d439079de4), which is licensed under the
 * Apache License, Version 2.0. The publisher's notice above is unchanged; it speaks for the pdf.js material only.
 *
 * Changed by <publisher> on <date>. Line numbers are those of the published file. "out" is what was removed;
 * "in" counts the lines put in its place, the two marker lines of each region included.
 *   lines 12906-12992  out 87 lines, 4747 bytes      in 3    body of FontLoader.#testFontLoaded: replaced by a stub
 *   lines 13223-13347  out 125 lines, 3836 bytes     in 3    content-disposition header parser: replaced by a stub
 *   lines 16114-16116  out 3 lines, 131 bytes        in 3    body of the text layer's font-size quantisation method:
 *                                                            replaced by a stub that returns its argument
 *   line 29224         out 1 line, 32 bytes          in 0    source-map directive: removed
 *   after line 25      out nothing                   in 34   this notice
 * No source map accompanies this file.
 *
 * This file holds two kinds of material side by side. This is a division of the file, not a choice of licence.
 *   1. Everything outside the marked regions comes from the pdf.js project and stays under the terms its parts
 *      carry: the Apache License, Version 2.0. Each part, with its credits and notices, is listed in
 *      THIRD-PARTY-NOTICES.md of Prisma Memory.
 *      Nothing in this notice or in the Prisma Memory License restricts any right those terms give in it.
 *   2. A marked region runs from a comment line of the form of the first line of this notice to the next
 *      comment line of the form of its last line. Inside the marked regions, the original contributions of
 *      <publisher>, this notice included, are part of Prisma Memory under the Prisma Memory License 1.0 and are
 *      not offered under the Apache License. Names and signatures repeated there from the pdf.js material, kept
 *      so that the rest of the file still links, remain pdf.js material under its terms.
 * SPDX-License-Identifier: Apache-2.0 AND LicenseRef-Prisma-Memory
 * Licence texts: LICENSE beside this file; LICENSE, NOTICE, THIRD-PARTY-NOTICES.md and
 * third_party_licenses/ at the root of Prisma Memory.
 * How this file was produced and how to check it: CUT-SPEC.json beside this file.
 */
/* PRISMA-MEMORY-CHANGE-END notice */`.split("\n");

const COL = 62; // description column of the change lines
const CONT = " *" + " ".repeat(COL - 2);
const S15_LINES = [
  " *   lines 20929-23952  out 3024 lines, 61790 bytes   in 3    font metrics of the fourteen standard fonts: replaced by",
  CONT + "a comment; the import line below this notice binds the two names to tables of Prisma Memory that hold no metric data, except the",
  CONT + "single monospace width 600 of the Courier family",
];
const S16_LINE = changeLine("line 32930", "out 1 line, 425 bytes", 3, "font-style keyword set: replaced by an empty set");
const K_LINE = " *   lines 8922-9211    unchanged: the Flate decoder of the pdf.js project is kept in this laboratory build";

/** Derives each variant's worker notice from the base notice by exactly the variant's listed changes; recomputes its own line count. */
function deriveNotice(v) {
  const L = N_C.slice();
  const at = prefix => {
    const k = L.findIndex(l => l.startsWith(prefix));
    if (k < 0) throw new Error("notice template: line not found");
    return k;
  };
  const entryEnd = k => { let m = k + 1; while (m < L.length && L[m].startsWith(CONT) && L[m].length > CONT.length) m++; return m; };
  if (!v.flate) { // K: the S10 entry becomes the one "unchanged" line
    const k = at(" *   lines 8922-9211");
    L.splice(k, entryEnd(k) - k, K_LINE);
  }
  if (v.s15) {
    const k = at(" *   lines 28790-28885");
    L.splice(k, 0, ...S15_LINES);
    const p = at(" * Font metrics.");
    L.splice(p, 8); // the paragraph (7 lines) and the separator line after it
    const q = at(" *      only - for any part of the 2011 JPEG decoder's work");
    if (!L[q].endsWith("; the terms of the font metrics, of")) throw new Error("notice template: item 1");
    L[q] = L[q].slice(0, -" the font metrics, of".length);
    const sp = at(" * SPDX-License-Identifier:");
    L[sp] = L[sp].replace(" AND APAFML", "");
  }
  if (v.s16) {
    const k = at(" *   lines 32442-32443");
    L.splice(entryEnd(k), 0, S16_LINE);
    const p = at(" * Font-style keywords.");
    L.splice(p, 4); // the paragraph (3 lines) and the separator line after it
    const q = at(" *      the glyph lists and of the font-style keywords.");
    L[q] = L[q].replace(" and of the font-style keywords", "");
    const sp = at(" * SPDX-License-Identifier:");
    L[sp] = L[sp].replace(" AND LicenseRef-fontconfig-fcname", "");
  }
  const own = at(" *   after line 25      out nothing                   in 69   this notice");
  L[own] = changeLine("after line 25", "out nothing", L.length, "this notice");
  return L;
}
function changeLine(range, out, inCount, desc) {
  return " *   " + range.padEnd(19) + out.padEnd(30) + ("in " + inCount).padEnd(8) + desc;
}

// ---------------------------------------------------------------------------------------------------------------
// Reading inputs

function pristineFiles(dir) {
  const a = path.join(dir, "build", "pdf.worker.mjs");
  if (existsSync(a)) return { worker: a, main: path.join(dir, "build", "pdf.mjs"), root: dir };
  return { worker: path.join(dir, "pdf.worker.mjs"), main: path.join(dir, "pdf.mjs"), root: null };
}

function readTriples(file) {
  const out = [];
  const text = readFileSync(file, "utf8");
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const f = line.split(/\s+/);
    if (f.length !== 6 || !/^\d+$/.test(f[2]) || f[3] !== "24" || !/^[0-9a-f]{64}$/.test(f[4])) {
      refuse("triples-file", "malformed line");
    }
    out.push({ span: f[0], file: f[1], offset: Number(f[2]), length: 24, sha256: f[4], source: f[5] });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Building one file of one variant from the pristine bytes and the specification. Used by freeze (record) and by
// apply/verify (compare). Every refusal names its check.

function markerLine(kind, id) { return (kind === "begin" ? MARKER_BEGIN : MARKER_END).replace("<id>", id); }

function regionLines(spec, id, bodyLines) {
  return [spec.markers.begin.replace("<id>", id), ...bodyLines, spec.markers.end.replace("<id>", id)];
}

/** Returns { out: Buffer, record } for file fileKey of variant vName. mode "freeze" records; "apply" compares. */
function buildFile(spec, vName, fileKey, pristine, analysisCache, mode) {
  const P = spec.pristine[fileKey];
  const V = spec.variants[vName];
  if (!V) refuse("variant", "unknown variant");
  const F = V.files[fileKey];
  // pristine size and hash
  if (pristine.length !== P.size || sha256(pristine) !== P.sha256) refuse("pristine-hash", `${fileKey} size or SHA-256 differs`);
  if (pristine.indexOf(spec.markers.token) !== -1) refuse("pristine-token", `${fileKey} contains the marker token`);
  const starts = lineStarts(pristine);
  if (starts.length !== P.lines) refuse("pristine-hash", `${fileKey} line count differs`);
  if (sha256(pristine.subarray(0, P.banner.length)) !== P.banner.sha256) refuse("banner", `${fileKey} banner differs`);
  // the spans this variant removes in this file
  const removed = V.spans.filter(id => spec.spans[id].file === fileKey).map(id => ({ id, ...spec.spans[id] }));
  if (fileKey === "worker") {
    for (const req of ["S12", "S13"]) if (!V.spans.includes(req)) refuse("mandatory-spans", `variant lacks ${req}`);
  }
  for (const sp of removed) {
    if (!(sp.start >= 0 && sp.end <= pristine.length && sp.start < sp.end)) refuse("span-bounds", `${sp.id} outside the file`);
    if (sha256(pristine.subarray(sp.start, sp.end)) !== sp.sha256) refuse("span-hash", `${sp.id}`);
    const okStart = sp.start === 0 || pristine[sp.start - 1] === 10;
    const okEnd = sp.end === pristine.length || pristine[sp.end] === 10;
    if (!okStart || !okEnd) refuse("span-line-boundary", `${sp.id}`);
    if (sp.end - sp.start !== sp.length || lineOf(starts, sp.start) !== sp.lines[0] || lineOf(starts, sp.end - 1) !== sp.lines[1]) {
      refuse("span-record", `${sp.id}: length or lines disagree with the offsets`);
    }
    if (!sp.triples || sp.triples.length === 0) refuse("span-triple-missing", `${sp.id}`);
  }
  const ordered = removed.slice().sort((a, b) => a.start - b.start);
  for (let k = 0; k < ordered.length; k++) {
    if (ordered[k].id !== removed[k].id) refuse("span-order", `${removed[k].id} out of order`);
    if (k > 0 && ordered[k].start <= ordered[k - 1].end) refuse("span-order", `${ordered[k - 1].id} and ${ordered[k].id} overlap or touch`);
  }
  if (ordered.length && ordered[0].start < spec.insert_offset) refuse("span-order", "a span precedes the insertion offset");
  // insertions: [{ id, at, del: [s, e] | null, lines: [...] | null, trailingLF }]
  const edits = [];
  edits.push({ id: "notice", at: spec.insert_offset, del: null, lines: F.notice, trailingLF: true });
  if (F.import) edits.push({ id: "import", at: spec.insert_offset, del: null, lines: F.import, trailingLF: true });
  for (const sp of ordered) {
    edits.push({ id: sp.id, at: sp.start, del: [sp.start, sp.end], lines: sp.replacement, trailingLF: false });
  }
  // insertion rules
  const insertedIds = new Set();
  for (const ed of edits) {
    if (!ed.lines) continue;
    if (!Array.isArray(ed.lines) || ed.lines.length < 2 || ed.lines.some(l => typeof l !== "string")) {
      refuse("marker-missing", `region ${ed.id}: fewer than two lines`);
    }
    if (insertedIds.has(ed.id)) refuse("marker-identifier", "an identifier occurs twice");
    insertedIds.add(ed.id);
    for (const line of ed.lines) {
      for (let k = 0; k < line.length; k++) {
        const c = line.charCodeAt(k);
        if (c === 13) refuse("insertion-cr", `region ${ed.id} contains a carriage return`);
        if (c < 0x20 || c > 0x7e) refuse("insertion-ascii", `region ${ed.id} is not printable ASCII`);
      }
    }
    for (const [line, kind] of [[ed.lines[0], "begin"], [ed.lines[ed.lines.length - 1], "end"]]) {
      if (line === markerLine(kind, ed.id)) continue;
      if (!line.includes(spec.markers.token)) refuse("marker-missing", `region ${ed.id}: no ${kind} marker`);
      if (/^\s/.test(line)) refuse("marker-indented", `region ${ed.id}: ${kind} marker indented`);
      const re = kind === "begin"
        ? /^\/\* PRISMA-MEMORY-CHANGE-BEGIN (\S+) - region changed for Prisma Memory; whose lines these are: see the change notice at the head of this file \*\/$/
        : /^\/\* PRISMA-MEMORY-CHANGE-END (\S+) \*\/$/;
      const m = re.exec(line);
      if (m && m[1] !== ed.id) refuse("marker-identifier", `region ${ed.id}: ${kind} marker names another region`);
      refuse("marker-text", `region ${ed.id}: ${kind} marker differs from the fixed text`);
    }
    for (let k = 1; k < ed.lines.length - 1; k++) {
      if (ed.lines[k].includes(spec.markers.token)) refuse("insertion-token", `region ${ed.id} has the marker token inside`);
    }
  }
  // apply: cut from the highest offset down; the two insertions at the banner offset go in import first, then
  // notice, so the notice precedes the import region.
  let out = Buffer.from(pristine);
  const desc = edits.map((e, k) => ({ e, k })).sort((a, b) => b.e.at - a.e.at || b.k - a.k);
  for (const { e } of desc) {
    const ins = e.lines ? asBuf(linesOfText(e.lines).slice(0, e.trailingLF ? undefined : -1)) : Buffer.alloc(0);
    const s = e.at, end = e.del ? e.del[1] : e.at;
    out = Buffer.concat([out.subarray(0, s), ins, out.subarray(end)]);
  }
  // region offsets in the result (ascending pass)
  const regions = [];
  const retained = {};
  let shift = 0;
  const asc = edits.map((e, k) => ({ e, k })).sort((a, b) => a.e.at - b.e.at || a.k - b.k);
  for (const { e } of asc) {
    const ins = e.lines ? Buffer.byteLength(linesOfText(e.lines)) - (e.trailingLF ? 0 : 1) : 0;
    const rs = e.at + shift;
    if (e.lines) {
      regions.push({ id: e.id, pristine_offset: e.at, replaces: e.del ? [e.del[0], e.del[1]] : null,
        result_start: rs, result_end: rs + ins, lines: e.lines.length, own_line_feed: e.trailingLF,
        sha256: sha256(out.subarray(rs, rs + ins)) });
    }
    shift += ins - (e.del ? e.del[1] - e.del[0] : 0);
  }
  const removedLen = edits.reduce((a, e) => a + (e.del ? e.del[1] - e.del[0] : 0), 0);
  // retained spans' positions in the result
  for (const id of Object.keys(spec.spans)) {
    const sp = spec.spans[id];
    if (sp.file !== fileKey || V.spans.includes(id)) continue;
    let sh = 0;
    for (const { e } of asc) {
      if (e.at > sp.start) break;
      if (e.del && e.del[0] < sp.end && e.del[1] > sp.start) refuse("span-order", "retained span overlaps an edit");
      sh += (e.lines ? Buffer.byteLength(linesOfText(e.lines)) - (e.trailingLF ? 0 : 1) : 0) - (e.del ? e.del[1] - e.del[0] : 0);
    }
    retained[id] = sp.start + sh;
  }
  // marker scan must find exactly the regions by offset
  const scan = scanRegions(out, spec);
  if (scan.length !== regions.length) refuse("marker-scan", `${fileKey}: ${scan.length} regions by scan, ${regions.length} by offset`);
  for (let k = 0; k < scan.length; k++) {
    const a = scan[k], b = regions[k];
    const endByScan = a.end + (b.own_line_feed ? 1 : 0);
    if (a.id !== b.id || a.start !== b.result_start || endByScan !== b.result_end) refuse("marker-scan", `${fileKey}: region ${b.id}`);
    if (b.own_line_feed && out[a.end] !== 10) refuse("marker-scan", `${fileKey}: region ${b.id} lacks its line feed`);
  }
  if (countOf(out, asBuf(spec.markers.token)) !== 2 * regions.length) refuse("marker-scan", `${fileKey}: token count`);
  // banner kept
  if (!out.subarray(0, P.banner.length).equals(pristine.subarray(0, P.banner.length))) refuse("banner", `${fileKey}`);
  // introduced-name rule and the import line
  checkNames(spec, vName, fileKey, pristine, out, removed, regions, analysisCache);
  // notice line counts against the bytes
  checkNoticeCounts(spec, vName, fileKey, F.notice, removed, regions, F.import);
  // signature rule: no recorded triple of the pristine file occurs in an insertion
  checkTriples(spec, vName, fileKey, pristine, out, retained);
  // identifier counts
  const counts = identifierCounts(out, fileKey, regions);
  const record = {
    result: { size: out.length, sha256: sha256(out), lines: lineStarts(out).length },
    regions, removals: ordered.filter(s => !s.replacement).map(s => s.id), removed_bytes: removedLen,
    retained_positions: retained, marker_tokens: 2 * regions.length, identifier_counts: counts,
  };
  if (mode === "apply") {
    if (record.result.size !== F.result.size || record.result.sha256 !== F.result.sha256) refuse("result-hash", `${fileKey} result differs`);
    const cmp = (a, b) => canonicalJSON(a) === canonicalJSON(b);
    if (!cmp(regions, F.regions)) refuse("region-inventory", `${fileKey}`);
    if (!cmp(retained, F.retained_positions)) refuse("region-inventory", `${fileKey} retained positions`);
    if (!cmp(counts, F.identifier_counts)) refuse("identifier-counts", `${fileKey}`);
    if (removedLen !== F.removed_bytes) refuse("region-inventory", `${fileKey} removed bytes`);
  }
  return { out, record };
}

function scanRegions(buf, spec) {
  const text = buf.toString("latin1");
  const res = [];
  const re = /^\/\* PRISMA-MEMORY-CHANGE-BEGIN (\S+) - region changed for Prisma Memory; whose lines these are: see the change notice at the head of this file \*\/$/gm;
  let m;
  while ((m = re.exec(text))) {
    const id = m[1];
    const endLine = spec.markers.end.replace("<id>", id);
    const k = text.indexOf("\n" + endLine, m.index);
    if (k < 0) refuse("marker-scan", "missing end marker");
    const after = k + 1 + endLine.length;
    if (!(after === text.length || text[after] === "\n")) refuse("marker-scan", "end marker not a whole line");
    res.push({ id, start: m.index, end: after });
  }
  for (let k = 1; k < res.length; k++) if (res[k].start < res[k - 1].end) refuse("marker-scan", "nested regions");
  return res;
}

function checkNames(spec, vName, fileKey, pristine, out, removed, regions, cache) {
  const V = spec.variants[vName];
  const key = fileKey + ":pristine";
  if (!cache.has(key)) cache.set(key, analyseModule(pristine));
  const A = cache.get(key);
  const B = analyseModule(out);
  // the import line first: worker exactly one, inside the import region, with the frozen names and specifier;
  // main none
  if (A.imports.length !== 0) refuse("import-line", `${fileKey}: the pristine file has an import`);
  if (fileKey === "main") {
    if (B.imports.length !== 0) refuse("import-line", "an import line in the main file");
  } else {
    if (B.imports.length !== 1) refuse("import-line", "the worker must have exactly one import line");
    const imp = B.imports[0];
    const reg = regions.find(r => r.id === "import");
    if (!reg || imp.s < reg.result_start || imp.s >= reg.result_end) refuse("import-line", "import outside its region");
    if (imp.specifier !== spec.import_specifier) refuse("import-line", "import specifier differs");
    if (canonicalJSON(imp.names) !== canonicalJSON(V.import_names)) refuse("import-line", "import names differ");
  }
  const inSpan = off => removed.some(s => off >= s.start && off < s.end);
  const inRegion = off => regions.some(r => off >= r.result_start && off < r.result_end);
  const removedDeclared = new Set(A.decls.filter(d => inSpan(d.s)).map(d => d.name));
  const required = new Set();
  for (const name of removedDeclared) {
    const refs = A.refs.get(name) || [];
    if (refs.some(off => !inSpan(off))) required.add(name);
  }
  const introducedList = B.decls.filter(d => inRegion(d.s)).map(d => d.name);
  const introduced = new Set(introducedList);
  if (introduced.size !== introducedList.length) refuse("introduced-names", `${fileKey}: a name introduced twice`);
  const frozen = new Set(V.introduced_names[fileKey]);
  if (frozen.size !== introduced.size || [...frozen].some(n => !introduced.has(n))) {
    refuse("introduced-names", `${fileKey}: introduced set differs from the frozen set (${introduced.size} vs ${frozen.size})`);
  }
  const pristineText = pristine.toString("latin1");
  for (const name of introduced) {
    if (removedDeclared.has(name)) continue;
    if (new RegExp(`(?<![\\w$])${name.replace(/\$/g, "\\$")}(?![\\w$])`).test(pristineText)) {
      refuse("introduced-names", `${fileKey}: an introduced name is neither removed nor new`);
    }
  }
  for (const name of required) {
    if (!introduced.has(name)) refuse("introduced-names", `${fileKey}: a removed name still referenced is not introduced again`);
  }
  // each module-scope name declared once in the result
  const seen = new Map();
  for (const d of B.decls) seen.set(d.name, (seen.get(d.name) || 0) + 1);
  for (const name of introduced) if (seen.get(name) !== 1) refuse("introduced-names", `${fileKey}: a name declared more than once`);
}

function checkNoticeCounts(spec, vName, fileKey, notice, removed, regions, importLines) {
  const P = spec.pristine[fileKey];
  const re = /^ \*   (?:lines (\d+)-(\d+)|line (\d+)|after line 25)\s+(?:out (?:nothing|(\d+) lines?, (\d+) bytes)\s+in (\d+)\s+(.+)|(unchanged: .+))$/;
  const seen = new Set();
  let ownSeen = false, importSeen = false;
  for (const line of notice) {
    const m = re.exec(line);
    if (!m) continue;
    const a = m[1] ? Number(m[1]) : m[3] ? Number(m[3]) : null;
    const b = m[2] ? Number(m[2]) : a;
    if (!m[8]) { // the columns of a change line
      const range = a === null ? "after line 25" : m[1] ? `lines ${a}-${b}` : `line ${a}`;
      const outF = m[4] === undefined ? "out nothing" : `out ${m[4]} ${Number(m[4]) === 1 ? "line" : "lines"}, ${m[5]} bytes`;
      if (line !== changeLine(range, outF, m[6], m[7])) refuse("notice-format", `${fileKey}: a change line is not in the column form`);
    }
    if (m[8]) { // unchanged line (K): the span must be retained
      const sp = Object.entries(spec.spans).find(([, s]) => s.file === fileKey && s.lines[0] === a && s.lines[1] === b);
      if (!sp || removed.some(r => r.id === sp[0])) refuse("notice-line-counts", "an unchanged line names a removed span");
      continue;
    }
    const inN = Number(m[6]);
    if (a === null) {
      if (m[7].startsWith("this notice")) { if (inN !== notice.length) refuse("notice-line-counts", `${fileKey}: own line count`); ownSeen = true; }
      else if (m[7].startsWith("one import line")) {
        if (!importLines || inN !== importLines.length) refuse("notice-line-counts", "import line count");
        importSeen = true;
      } else refuse("notice-line-counts", "unknown insertion line");
      continue;
    }
    const sp = removed.find(s => s.lines[0] === a && s.lines[1] === b);
    if (!sp) refuse("notice-line-counts", `${fileKey}: a change line names no removed span`);
    if (seen.has(sp.id)) refuse("notice-line-counts", `${fileKey}: two change lines for one span`);
    seen.add(sp.id);
    const outLines = b - a + 1;
    if (Number(m[4]) !== outLines || Number(m[5]) !== sp.length) refuse("notice-line-counts", `${fileKey}: ${sp.id} out figures`);
    const reg = regions.find(r => r.id === sp.id);
    if (inN !== (reg ? reg.lines : 0)) refuse("notice-line-counts", `${fileKey}: ${sp.id} in figure`);
  }
  if (!ownSeen) refuse("notice-line-counts", `${fileKey}: no line for the notice itself`);
  if (fileKey === "worker" && !importSeen) refuse("notice-line-counts", "no line for the import region");
  if (fileKey === "main" && importSeen) refuse("notice-line-counts", "an import line entry in the main notice");
  for (const sp of removed) if (!seen.has(sp.id)) refuse("notice-line-counts", `${fileKey}: no change line for ${sp.id}`);
  const derived = notice.find(l => l.startsWith(" * Derived from "));
  const want = ` * Derived from ${P.path} of pdfjs-dist ${spec.package.version} (pdfjsBuild ${spec.package.build}; ${P.lines} lines, ${P.size} bytes,`;
  if (derived !== want) refuse("notice-line-counts", `${fileKey}: the derivation line differs from the pristine figures`);
  const shaLine = notice.find(l => l.startsWith(" * SHA-256 "));
  if (!shaLine || !shaLine.startsWith(` * SHA-256 ${P.sha256})`)) refuse("notice-line-counts", `${fileKey}: the pristine hash line differs`);
}

/** The signature rule. Triple bytes are taken from the pristine file at the recorded offset (after the hash matched). */
function checkTriples(spec, vName, fileKey, pristine, out, retained) {
  const V = spec.variants[vName];
  for (const [id, sp] of Object.entries(spec.spans)) {
    if (sp.file !== fileKey) continue;
    for (const t of sp.triples) {
      const win = pristine.subarray(t.offset, t.offset + t.length);
      if (t.length !== 24 || sha256(win) !== t.sha256) refuse("triple-hash", `${id}@${t.offset}: hash differs in the pristine file`);
      if (t.offset < sp.start || t.offset + 24 > sp.end) refuse("triple-inside", `${id}@${t.offset}: outside its span`);
      if (countOf(pristine, win) !== 1) refuse("triple-unique", `${id}@${t.offset}: matches more than one window of the pristine file`);
      const n = countOf(out, win);
      if (V.spans.includes(id)) {
        if (n !== 0) refuse("triple-removed", `${id}@${t.offset}: removed span still matched`);
      } else {
        const pos = retained[id] + (t.offset - sp.start);
        if (n !== 1 || out.indexOf(win) !== pos) refuse("triple-retained", `${id}@${t.offset}: retained span not matched exactly once at its position`);
      }
    }
  }
}

/** Triples never match a window of any insertion of any variant. */
function checkTriplesAgainstInsertions(spec, pristines) {
  const wins = [];
  for (const [id, sp] of Object.entries(spec.spans)) {
    for (const t of sp.triples) wins.push({ id, t, win: pristines[sp.file].subarray(t.offset, t.offset + 24) });
  }
  const texts = new Set();
  for (const V of Object.values(spec.variants)) {
    for (const F of Object.values(V.files)) {
      texts.add(linesOfText(F.notice));
      if (F.import) texts.add(linesOfText(F.import));
    }
  }
  for (const sp of Object.values(spec.spans)) if (sp.replacement) texts.add(linesOfText(sp.replacement));
  for (const text of texts) {
    const b = asBuf(text);
    for (const w of wins) if (b.indexOf(w.win) !== -1) refuse("triple-insertion", `${w.id}@${w.t.offset}: matches a window of an insertion`);
  }
}

function identifierCounts(out, fileKey, regions) {
  const text = out.toString("latin1");
  const notice = regions.find(r => r.id === "notice");
  const noticeText = text.slice(notice.result_start, notice.result_end);
  const word = (t, w) => (t.match(new RegExp(`(?<![\\w$])${w}(?![\\w$])`, "g")) || []).length;
  const lit = (t, s) => t.split(s).length - 1;
  const res = {};
  if (fileKey === "worker") {
    for (const w of ["FlateStream", "DOMMatrix", "getVerticalPresentationForm", "JpegImage", "DNLMarkerError",
      "EOIMarkerError", "JpegError", "getTransferableImage", "baseTypes", "arabicTypes", "defineFlateStream",
      "getMetrics", "getFontBasicMetrics"]) {
      res[w] = { file: word(text, w), notice: word(noticeText, w) };
    }
    res["lines with WebAssembly."] = { file: text.split("\n").filter(l => l.includes("WebAssembly.")).length,
      notice: noticeText.split("\n").filter(l => l.includes("WebAssembly.")).length };
  } else {
    res["atob("] = { file: lit(text, "atob("), notice: lit(noticeText, "atob(") };
    res["#quantizeFontSize"] = { file: lit(text, "#quantizeFontSize"), notice: lit(noticeText, "#quantizeFontSize") };
  }
  res[MARKER_TOKEN] = { file: lit(text, MARKER_TOKEN), notice: lit(noticeText, MARKER_TOKEN) };
  return res;
}

// ---------------------------------------------------------------------------------------------------------------
// freeze

function freeze(opts) {
  for (const k of ["pristine", "triples", "brotli-license", "publisher", "date", "out"]) {
    if (!opts[k]) refuse("usage", `freeze needs --${k}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(opts.date)) refuse("usage", "--date must be YYYY-MM-DD");
  if (!/^[\x20-\x7e]+$/.test(opts.publisher) || opts.publisher.includes(MARKER_TOKEN)) refuse("insertion-ascii", "publisher must be printable ASCII");
  const files = pristineFiles(opts.pristine);
  if (!files.root) refuse("usage", "--pristine must be the package root");
  const pr = { worker: readFileSync(files.worker), main: readFileSync(files.main) };
  const triples = readTriples(opts.triples);
  const fill = lines => lines.map(l => l.replaceAll("<publisher>", opts.publisher).replaceAll("<date>", opts.date));
  const spec = {
    format: "prisma-memory/pdfjs-cut-spec",
    format_version: 1,
    license: "LicenseRef-Prisma-Memory",
    package: PKG,
    notice_fields: { publisher: opts.publisher, date: opts.date },
    markers: { begin: MARKER_BEGIN, end: MARKER_END, token: MARKER_TOKEN },
    import_specifier: IMPORT_SPECIFIER,
    insert_offset: BANNER_LENGTH,
    pristine: {},
    spans: {},
    variants: {},
  };
  if (opts.provisional) spec.provisional = true;
  for (const k of ["worker", "main"]) {
    spec.pristine[k] = { ...PRISTINE[k], banner: { length: BANNER_LENGTH, lines: 25, sha256: sha256(pr[k].subarray(0, BANNER_LENGTH)) } };
  }
  for (const sp of SPANS) {
    const ts = triples.filter(t => t.span === sp.id);
    if (ts.some(t => t.file !== sp.file)) refuse("triples-file", `${sp.id}: wrong file`);
    spec.spans[sp.id] = { file: sp.file, lines: sp.lines, start: sp.start, end: sp.end, length: sp.end - sp.start,
      sha256: sp.sha256, optional: sp.optional, replacement: sp.body ? regionLines(spec, sp.id, sp.body) : null,
      triples: ts.map(t => ({ offset: t.offset, length: 24, sha256: t.sha256 })) };
  }
  for (const t of triples) if (!spec.spans[t.span]) refuse("triples-file", "a triple names an unknown span");
  const mainNotice = fill(N_MAIN);
  for (const v of VARIANTS) {
    const spans = SPANS.filter(s => {
      if (s.id === "S10") return v.flate;
      if (s.id === "S15") return v.s15;
      if (s.id === "S16") return v.s16;
      return true;
    }).map(s => s.id);
    const workerSpans = SPANS.filter(s => s.file === "worker" && spans.includes(s.id)).map(s => s.id);
    const mainSpans = SPANS.filter(s => s.file === "main").map(s => s.id);
    const importNames = [...(v.flate ? ["defineFlateStream"] : []), "baseTypes", "arabicTypes",
      ...(v.s15 ? ["getMetrics", "getFontBasicMetrics"] : [])];
    const introduced = [...importNames, ...(v.flate ? ["FlateStream"] : []), ...COMMON_INTRODUCED];
    const notice = fill(deriveNotice(v));
    const importLine = `import { ${importNames.join(", ")} } from "${IMPORT_SPECIFIER}";`;
    spec.variants[v.name] = {
      kind: v.kind,
      notice_name: v.notice,
      license_expression: { worker: v.expr, main: MAIN_EXPR },
      spans: [...workerSpans, ...mainSpans],
      retained: SPANS.filter(s => !spans.includes(s.id)).map(s => s.id),
      import_names: importNames,
      introduced_names: { worker: introduced.slice().sort(), main: ["getFilenameFromContentDispositionHeader"] },
      files: {
        worker: { notice, import: regionLines(spec, "import", [importLine]) },
        main: { notice: mainNotice, import: null },
      },
    };
  }
  // build every variant, record results
  const cache = new Map();
  for (const v of VARIANTS) {
    for (const k of ["worker", "main"]) {
      const { record } = buildFile(spec, v.name, k, pr[k], cache, "freeze");
      Object.assign(spec.variants[v.name].files[k], record);
    }
    const W = spec.variants[v.name].files.worker;
    if (W.removed_bytes !== v.removed) refuse("variant-matrix", `${v.name}: removed bytes ${W.removed_bytes}, text ${v.removed}`);
    if (W.regions.length !== v.regions) refuse("variant-matrix", `${v.name}: ${W.regions.length} regions, text ${v.regions}`);
    const order = W.regions.map(r => r.id);
    const want = WORKER_REGION_ORDER.filter(id => order.includes(id));
    if (canonicalJSON(order) !== canonicalJSON(want)) refuse("variant-matrix", `${v.name}: region order`);
    const M = spec.variants[v.name].files.main;
    if (M.removed_bytes !== 8746 || M.regions.length !== 4) refuse("variant-matrix", `${v.name}: main file inventory`);
  }
  checkTriplesAgainstInsertions(spec, pr);
  // the folder allow-list
  spec.allow_list = allowList(files.root, opts["brotli-license"]);
  const text = canonicalJSON(spec);
  writeFileSync(opts.out, text);
  writeFileSync(opts.out + ".sha256", `${sha256(Buffer.from(text))}  CUT-SPEC.json\n`);
  console.log(`freeze: ${opts.provisional ? "PROVISIONAL " : ""}specification written, ${Buffer.byteLength(text)} bytes, sha256 ${sha256(Buffer.from(text))}`);
  for (const v of VARIANTS) {
    const F = spec.variants[v.name].files;
    console.log(`  ${v.name.padEnd(10)} worker ${F.worker.result.size} ${F.worker.result.sha256}  main ${F.main.result.size} ${F.main.result.sha256}`);
  }
}

function allowList(root, brotliLicense) {
  const files = [];
  const add = (rel, abs) => {
    const st = lstatSync(abs);
    if (!st.isFile() || st.nlink !== 1) refuse("allow-list", `${rel} is not a regular file with one link`);
    const b = readFileSync(abs);
    files.push({ path: rel, size: b.length, sha256: sha256(b) });
  };
  add("LICENSE", path.join(root, "LICENSE"));
  add("LICENSE_BROTLI", brotliLicense);
  const cm = path.join(root, "cmaps");
  const names = readdirSync(cm).sort();
  for (const n of names) add("cmaps/" + n, path.join(cm, n));
  const lic = files.find(f => f.path === "LICENSE");
  if (lic.size !== 10174 || lic.sha256 !== "0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594") refuse("allow-list", "LICENSE differs");
  const br = files.find(f => f.path === "LICENSE_BROTLI");
  if (br.size !== 1083 || br.sha256 !== "2a57418d6b10947fe0dfbec3a600269e2745136c125cbf15b256e5ae18af23cb") refuse("allow-list", "LICENSE_BROTLI differs");
  const cl = files.find(f => f.path === "cmaps/LICENSE");
  if (!cl || cl.size !== 2080 || cl.sha256 !== "aa92ab5a472974865a96fd4a4e9c13bb41bf6fe1b309cb6b8da48bc9e19839a2") refuse("allow-list", "cmaps/LICENSE differs");
  const maps = files.filter(f => f.path.startsWith("cmaps/") && f.path !== "cmaps/LICENSE");
  const total = maps.reduce((a, f) => a + f.size, 0);
  if (maps.length !== 168 || total !== 1165667) refuse("allow-list", `maps: ${maps.length} files, ${total} bytes`);
  files.sort((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)));
  return {
    directories: ["vendor/pdfjs", "vendor/pdfjs/cmaps"],
    files,
    variant_files: ["pdf.worker.mjs", "pdf.mjs"],
    metadata: ["CUT-SPEC.json", "RUNTIME-MANIFEST.json", "PROVENANCE.json"],
  };
}

// ---------------------------------------------------------------------------------------------------------------
// apply

function loadSpec(opts) {
  const file = opts.spec || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "vendor", "pdfjs", "CUT-SPEC.json");
  const bytes = readFileSync(file);
  if (opts["spec-sha256"] && sha256(bytes) !== opts["spec-sha256"]) refuse("spec-hash", "the specification's SHA-256 differs from the given value");
  const spec = JSON.parse(bytes.toString("utf8"));
  if (canonicalJSON(spec) !== bytes.toString("utf8")) refuse("spec-format", "the specification is not canonical JSON");
  if (spec.format !== "prisma-memory/pdfjs-cut-spec" || spec.format_version !== 1) refuse("spec-format", "unknown format");
  return { spec, sha: sha256(bytes) };
}

function insideProductTree(dir) {
  let d = path.resolve(dir);
  for (;;) {
    if (existsSync(path.join(d, "vendor", "pdfjs")) || existsSync(path.join(d, "pnpm-lock.yaml")) ||
      existsSync(path.join(d, ".git")) || existsSync(path.join(d, "pnpm-workspace.yaml"))) return true;
    const up = path.dirname(d);
    if (up === d) return false;
    d = up;
  }
}

function apply(opts, pos) {
  const [pristineDir, outDir] = pos;
  if (!pristineDir || !outDir || !opts.variant) refuse("usage", "apply <pristine> <out> --variant <name>");
  const { spec, sha } = loadSpec(opts);
  const V = spec.variants[opts.variant];
  if (!V) refuse("variant", "unknown variant");
  if (V.kind !== "shippable" && !opts.lab) refuse("lab-only", "a variant that is not shippable needs --lab");
  if (opts.lab && insideProductTree(outDir)) refuse("lab-only", "--lab output must lie outside any product tree");
  const files = pristineFiles(pristineDir);
  const pr = { worker: readFileSync(files.worker), main: readFileSync(files.main) };
  const cache = new Map();
  const outs = {};
  for (const k of ["worker", "main"]) outs[k] = buildFile(spec, opts.variant, k, pr[k], cache, "apply").out;
  checkTriplesAgainstInsertions(spec, pr);
  mkdirSync(outDir, { recursive: true });
  for (const [k, name] of [["worker", "pdf.worker.mjs"], ["main", "pdf.mjs"]]) {
    const p = path.join(outDir, name);
    if (existsSync(p)) refuse("output-exists", `${name} already exists in the output folder`);
    writeFileSync(p, outs[k]);
  }
  console.log(`apply: variant ${opts.variant} against specification ${sha}`);
  console.log(`  pdf.worker.mjs ${outs.worker.length} ${sha256(outs.worker)}`);
  console.log(`  pdf.mjs        ${outs.main.length} ${sha256(outs.main)}`);
}

// ---------------------------------------------------------------------------------------------------------------
// lines: pristine worker lines -> the cut worker's own lines

function mapLines(opts) {
  const { spec } = loadSpec(opts);
  const V = spec.variants[opts.variant];
  if (!V) refuse("variant", "unknown variant");
  const from = Number(opts.from), to = Number(opts.to);
  const F = V.files.worker;
  // line delta before a pristine line: sum over edits that end before that line
  let delta = 0;
  const events = [];
  for (const r of F.regions) {
    const sp = r.replaces ? Object.values(spec.spans).find(s => s.file === "worker" && s.start === r.replaces[0]) : null;
    events.push({ line: sp ? sp.lines[0] : 26, out: sp ? sp.lines[1] - sp.lines[0] + 1 : 0, in: r.lines });
  }
  for (const id of F.removals) { const sp = spec.spans[id]; events.push({ line: sp.lines[0], out: sp.lines[1] - sp.lines[0] + 1, in: 0 }); }
  const map = L => {
    let d = 0;
    for (const e of events) {
      if (e.out && L >= e.line && L < e.line + e.out) refuse("lines", "the range touches a removed span");
      if (e.line <= L) d += e.in - e.out;
    }
    return L + d;
  };
  console.log(`lines ${from}-${to} -> ${map(from)}-${map(to)}`);
}

// ---------------------------------------------------------------------------------------------------------------
// The runtime manifest and the module graph

// Five runtime modules; the wrapper's one bare edge "fflate" is the
// graph's only exception, resolved under the node and import conditions and checked by its resolved path, never the specifier.
const RUNTIME_MODULES = ["src/pdf/flate-stream.mjs", "src/pdf/flate-limits.mjs", "src/pdf/pdfjs-bindings.mjs",
  "src/pdf/bidi-types.mjs", "src/pdf/fallback-metrics.mjs"];
const W_MODULES = ["src/pdf/flate-stream.mjs", "src/pdf/flate-limits.mjs"]; // the Flate wrapper's two files
const FFLATE_EDGE = "fflate";
// The frozen import graph among the five runtime modules (the worker's one edge is cut data: the import line).
const FROZEN_GRAPH = {
  "src/pdf/pdfjs-bindings.mjs": ["src/pdf/bidi-types.mjs", "src/pdf/fallback-metrics.mjs", "src/pdf/flate-stream.mjs"],
  "src/pdf/flate-stream.mjs": [FFLATE_EDGE, "src/pdf/flate-limits.mjs"],
  "src/pdf/flate-limits.mjs": [], "src/pdf/bidi-types.mjs": [], "src/pdf/fallback-metrics.mjs": [],
};
// The fflate pin. The hashes come from the registry tarball; the lock integrity is a reference only.
const FFLATE_PIN = Object.freeze({
  version: "0.8.3",
  entry: Object.freeze({ size: 91765, sha256: "8d75534a30a0580608e1271c13d70943ed4cd3589fddff7b1197748036a5116e" }),
  package_json: Object.freeze({ size: 3543, sha256: "5922d8150b307bc0e4e441491c779c45379e9913d348848fca8d5cf02db4d134" }),
  lock_integrity: "sha512-tbZNuJrLwGUp3zshBtdy4W+ORxZuIh8a5ilyIEQDC5rY1f3U20JMry0Ll3WBzU58EZKsEuJFXhb5gwv8CsPvgA==",
});
const RESOLVE_CONDITIONS = ["node", "import"]; // `import` without `node` would select the browser build
// Format 3 of the runtime manifest records the fflate declaration and lock records by name and exact value, with no line
// numbers; the tool writes format 3 and refuses any other.
const RM_FORMAT_VERSION = 3;
const RM_KEYS = ["format", "format_version", "license", "version", "cut_spec_sha256", "modules", "import_graph", "fflate"];
const FFLATE_KEYS = ["specifier", "version", "entry", "package_json", "lock_integrity_reference", "offline"];
const SPEC_KEYS = ["format", "format_version", "license", "package", "notice_fields", "markers", "import_specifier", "insert_offset",
  "pristine", "spans", "variants", "allow_list", "provisional"];

/** Static edges of a module: import declarations and export-from declarations; dynamic import( is reported. */
function moduleEdges(buf) {
  const toks = tokenize(buf.toString("latin1"));
  const src = buf.toString("latin1");
  const edges = [];
  let dynamic = 0;
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.t !== "id" || (t.v !== "import" && t.v !== "export")) continue;
    const p = toks[k - 1];
    if (p && p.t === "p" && (p.v === "." || p.v === "?.")) continue;
    const n = toks[k + 1];
    if (t.v === "import" && n && n.t === "p" && n.v === "(") { dynamic++; continue; }
    if (t.v === "import" && n && n.t === "p" && n.v === ".") continue; // import.meta
    if (t.d !== 0) continue;
    let j = k + 1;
    if (t.v === "export") {
      if (!(n && n.t === "p" && (n.v === "{" || n.v === "*"))) continue;
      while (j < toks.length && !(toks[j].t === "p" && toks[j].v === ";" && toks[j].d === 0)) {
        if (toks[j].t === "id" && toks[j].v === "from" && toks[j + 1] && toks[j + 1].t === "str") {
          edges.push(src.slice(toks[j + 1].s + 1, toks[j + 1].e - 1));
          break;
        }
        j++;
      }
      continue;
    }
    while (j < toks.length && toks[j].t !== "str") j++;
    if (j < toks.length) edges.push(src.slice(toks[j].s + 1, toks[j].e - 1));
  }
  return { edges, dynamic };
}

function resolveEdge(fromRel, spec) {
  if (!spec.startsWith("./") && !spec.startsWith("../")) refuse("import-graph", "a bare or absolute specifier");
  const r = path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec));
  if (r.startsWith("../") || r === "..") refuse("path-escape", "an import resolves outside the package");
  return r;
}

/** A runtime module's resolved edges: relative edges inside the package, and "fflate" from the wrapper only. */
function graphEdges(rel, buf) {
  const { edges, dynamic } = moduleEdges(buf);
  if (dynamic) refuse("dynamic-import", rel);
  const resolved = edges.map(e => (e === FFLATE_EDGE && rel === "src/pdf/flate-stream.mjs" ? FFLATE_EDGE : resolveEdge(rel, e))).sort();
  if (canonicalJSON(resolved) !== canonicalJSON(FROZEN_GRAPH[rel])) refuse("import-graph", `${rel} differs from the frozen graph`);
  return resolved;
}

/** The version of a runtime manifest: a candidate "c<n>" (n >= 1) or a release integer >= 1. */
function parseVersion(v) {
  if (/^c[1-9][0-9]*$/.test(String(v))) return String(v);
  const n = Number(v);
  if (Number.isSafeInteger(n) && n >= 1) return n;
  return refuse("usage", "--version must be c<n> or an integer >= 1");
}

/**
 * The two fflate files resolved from the workspace's node_modules: every path component from the workspace root to the file
 * is a real directory and the file is a regular file, not a symbolic link. Hard links are accepted here (package managers link
 * installed files from their store); the file's size and SHA-256, compared by the caller with the pin, decide.
 */
function workspaceFile(workspace, abs, check) {
  const rel = path.relative(workspace, abs);
  if (rel.startsWith("..") || path.isAbsolute(rel)) refuse("path-escape", `${check}: outside the workspace`);
  let cur = workspace;
  const parts = rel.split(path.sep);
  for (let k = 0; k < parts.length; k++) {
    cur = path.join(cur, parts[k]);
    let st;
    try { st = lstatSync(cur); } catch { refuse(`${check}-missing`, rel.split(path.sep).join("/")); }
    if (st.isSymbolicLink()) refuse(`${check}-link`, `${rel.split(path.sep).join("/")}: a symbolic link`);
    if (k < parts.length - 1 ? !st.isDirectory() : !st.isFile()) refuse(`${check}-link`, `${rel.split(path.sep).join("/")}`);
  }
  return { rel: rel.split(path.sep).join("/"), bytes: readFileSync(abs) };
}

/** Node's package resolution of "fflate" from a folder, under RESOLVE_CONDITIONS, read from package.json without evaluating. */
function resolveFflate(fromDir, workspace) {
  let dir = fromDir;
  for (;;) {
    const pj = path.join(dir, "node_modules", "fflate", "package.json");
    if (existsSync(pj)) {
      const pkgJson = workspaceFile(workspace, pj, "fflate-file");
      let pkg;
      try { pkg = JSON.parse(pkgJson.bytes.toString("utf8")); } catch { refuse("fflate-resolution", "package.json is not JSON"); }
      const pick = t => {
        if (typeof t === "string") return t;
        if (t && typeof t === "object" && !Array.isArray(t)) {
          for (const k of Object.keys(t)) if ([...RESOLVE_CONDITIONS, "default"].includes(k)) { const r = pick(t[k]); if (r) return r; }
        }
        return null;
      };
      const exp = pkg.exports && typeof pkg.exports === "object" && "." in pkg.exports ? pkg.exports["."] : pkg.exports;
      const target = pick(exp);
      if (!target || !target.startsWith("./")) refuse("fflate-resolution", "no export target under node and import");
      const pkgDir = path.dirname(pj);
      const entryAbs = path.resolve(pkgDir, target);
      if (path.relative(pkgDir, entryAbs).startsWith("..")) refuse("fflate-resolution", "the target leaves the package");
      return { pkgJson, entry: workspaceFile(workspace, entryAbs, "fflate-file"), version: pkg.version };
    }
    if (path.resolve(dir) === path.resolve(workspace)) return null;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

/**
 * The key and value of a mapping line of the lock at exactly `indent` spaces: `name:`, `name: value`, or the name in single
 * or double quotes. Null for any other line (a blank line, a deeper or shallower line, a list item).
 */
function lockKeyAt(line, indent) {
  if (line.length <= indent || line.slice(0, indent) !== " ".repeat(indent) || line[indent] === " ") return null;
  const m = /^(?:'([^']*)'|"([^"]*)"|([^\s'"#-][^:]*)):(?: (.*))?$/.exec(line.slice(indent));
  if (!m) return null;
  return { key: m[1] ?? m[2] ?? m[3], value: m[4] ?? null };
}

/**
 * The entries of the mapping at `indent` spaces within `lines`, in order: each entry's key, value and the lines below it up
 * to the next line of that indentation or less (blank lines included).
 */
function lockEntries(lines, indent) {
  const out = [];
  for (let k = 0; k < lines.length; k++) {
    const kv = lockKeyAt(lines[k], indent);
    if (!kv) continue;
    let e = k + 1;
    while (e < lines.length && (lines[e].trim() === "" || /^ */.exec(lines[e])[0].length > indent)) e++;
    out.push({ ...kv, body: lines.slice(k + 1, e) });
    k = e - 1;
  }
  return out;
}

/** The single entry of `entries` with the given key, or null when there is none or more than one. */
function lockOne(entries, key) {
  const hit = entries ? entries.filter(e => e.key === key) : [];
  return hit.length === 1 ? hit[0] : null;
}

/**
 * The records the fflate check reads, each identified by where it belongs and by its exact values, never by a line number:
 * the declaration in the `dependencies` of the converter's package.json; the record of fflate in the `dependencies` block of
 * the converter's importer in pnpm-lock.yaml (specifier and version); and the integrity under the key fflate@<pinned
 * version> of the lock's `packages:` section. Another fflate version in the `packages:` section is refused (an entry of the
 * pinned version in `snapshots:` is the same version, not another one).
 */
function readFflateFacts(workspace, converterRel) {
  const facts = {};
  const pkgFile = `${converterRel}/package.json`;
  const pkg = JSON.parse(readFileSync(path.join(workspace, ...pkgFile.split("/")), "utf8"));
  const deps = pkg && typeof pkg.dependencies === "object" && pkg.dependencies !== null ? pkg.dependencies : {};
  const decl = Object.hasOwn(deps, FFLATE_EDGE) ? deps[FFLATE_EDGE] : null;
  facts.declaration = { file: pkgFile, block: "dependencies", name: FFLATE_EDGE, value: decl, ok: decl === FFLATE_PIN.version };
  const sections = lockEntries(readFileSync(path.join(workspace, "pnpm-lock.yaml"), "utf8").split("\n"), 0);
  const importers = lockOne(sections, "importers");
  const importer = importers && lockOne(lockEntries(importers.body, 2), converterRel);
  const block = importer && lockOne(lockEntries(importer.body, 4), "dependencies");
  const dep = block && lockOne(lockEntries(block.body, 6), FFLATE_EDGE);
  const fields = dep ? lockEntries(dep.body, 8) : null;
  const field = name => { const f = lockOne(fields, name); return f ? f.value : null; };
  const spec = field("specifier"), ver = field("version");
  facts.lock_importer = { file: "pnpm-lock.yaml", importer: converterRel, block: "dependencies", name: FFLATE_EDGE,
    specifier: spec, version: ver, ok: spec === FFLATE_PIN.version && ver === FFLATE_PIN.version };
  const packages = lockOne(sections, "packages");
  const entries = packages ? lockEntries(packages.body, 2) : [];
  const others = entries.filter(e => e.key.startsWith(`${FFLATE_EDGE}@`) && e.key !== `${FFLATE_EDGE}@${FFLATE_PIN.version}`);
  if (others.length) {
    refuse("fflate-second-version", `the packages section of pnpm-lock.yaml holds ${others.map(e => e.key).join(", ")} beside ` +
      `${FFLATE_EDGE}@${FFLATE_PIN.version}`);
  }
  const key = `${FFLATE_EDGE}@${FFLATE_PIN.version}`;
  const entry = lockOne(entries, key);
  const resolution = entry ? lockOne(lockEntries(entry.body, 4), "resolution") : null;
  const m = resolution && resolution.value !== null ? /^\{integrity: ([^},\s]+)\}$/.exec(resolution.value) : null;
  facts.lock_integrity = { file: "pnpm-lock.yaml", section: "packages", key, value: m ? m[1] : null,
    ok: Boolean(m) && m[1] === FFLATE_PIN.lock_integrity };
  return facts;
}

/** The entry imports only the built-in `module` and contains no import(. */
function checkFflateEntry(buf) {
  const { edges, dynamic } = moduleEdges(buf);
  const ok = dynamic === 0 && edges.length === 1 && ["module", "node:module"].includes(edges[0]);
  return { imports: edges, dynamic_imports: dynamic, ok };
}

function fflateRecord(opts, root) {
  const workspace = path.resolve(opts.workspace || path.join(root, "..", ".."));
  const draft = Boolean(opts.draft);
  const inside = !path.relative(workspace, path.resolve(root)).startsWith("..");
  if (!inside && !draft) refuse("path-escape", "the converter package lies outside the workspace");
  if (opts["converter-rel"] && !draft) refuse("usage", "--converter-rel only with --draft");
  // a draft may read the declaration and lock records of another workspace (for example the exported repository tree)
  const converterRel = opts["converter-rel"] || path.relative(workspace, path.resolve(root)).split(path.sep).join("/");
  const offline = {};
  const facts = existsSync(path.join(workspace, "pnpm-lock.yaml")) ? readFflateFacts(workspace, converterRel) : null;
  if (facts) Object.assign(offline, facts);
  else if (!draft) refuse("fflate-lock", "no pnpm-lock.yaml in the workspace");
  else offline.declaration = offline.lock_importer = offline.lock_integrity = { status: "pending", reason: "no workspace given" };
  const r = inside ? resolveFflate(path.join(path.resolve(root), "src", "pdf"), workspace) : null;
  let entry, packageJson;
  if (r) {
    entry = { path: r.entry.rel, size: r.entry.bytes.length, sha256: sha256(r.entry.bytes) };
    packageJson = { path: r.pkgJson.rel, size: r.pkgJson.bytes.length, sha256: sha256(r.pkgJson.bytes) };
    offline.files = { ok: true, rule: "node_modules/fflate/package.json and the entry it resolves to: each a regular file, not a symbolic link, " +
      "every path component below the workspace root a real directory; hard links accepted; size and SHA-256 compared with the pin" };
    offline.entry_module = checkFflateEntry(r.entry.bytes);
    offline.pin = { ok: entry.size === FFLATE_PIN.entry.size && entry.sha256 === FFLATE_PIN.entry.sha256 &&
      packageJson.size === FFLATE_PIN.package_json.size && packageJson.sha256 === FFLATE_PIN.package_json.sha256 && r.version === FFLATE_PIN.version };
  } else if (draft) {
    // the hoisted linker (.npmrc, line 1) places the package at the workspace root; "fflate" resolves to esm/index.mjs
    entry = { path: "node_modules/fflate/esm/index.mjs", ...FFLATE_PIN.entry, observed: false };
    packageJson = { path: "node_modules/fflate/package.json", ...FFLATE_PIN.package_json, observed: false };
    offline.files = offline.entry_module = offline.pin = { status: "pending",
      reason: inside ? "fflate is not installed in the workspace given" : "the modules' folder is not inside the workspace given" };
  } else refuse("fflate-resolution", "\"fflate\" does not resolve from src/pdf");
  if (!draft) {
    for (const k of ["declaration", "lock_importer", "lock_integrity", "files", "entry_module", "pin"]) {
      if (!offline[k] || offline[k].ok !== true) refuse(`fflate-${k.replace(/_/g, "-")}`, JSON.stringify(offline[k]));
    }
  }
  return { specifier: FFLATE_EDGE, version: FFLATE_PIN.version, entry, package_json: packageJson,
    lock_integrity_reference: FFLATE_PIN.lock_integrity, offline };
}

// runtime-manifest --spec <CUT-SPEC.json> --root <converter package dir> --version c<n>|<n> --out <file>
//   [--workspace <workspace root, default root/../..>] [--draft [--pending <rel,rel>]]
// A draft (key `draft`) may hold the wrapper's modules as named placeholders and offline checks that could not run; verify refuses it.
function runtimeManifest(opts) {
  for (const k of ["spec", "root", "version", "out"]) if (!opts[k]) refuse("usage", `runtime-manifest needs --${k}`);
  const { sha } = loadSpec(opts);
  const version = parseVersion(opts.version);
  const pending = new Set(opts.pending ? String(opts.pending).split(",") : []);
  if (pending.size && !opts.draft) refuse("usage", "--pending only with --draft");
  for (const p of pending) if (!W_MODULES.includes(p)) refuse("usage", `${p} is not a wrapper module`);
  const root = path.resolve(opts.root);
  refuseUnlistedModules(root);
  const modules = {};
  const graph = {};
  for (const rel of RUNTIME_MODULES) {
    if (pending.has(rel)) {
      modules[rel] = { pending: `${rel.split("/").pop()}: pending` };
      graph[rel] = FROZEN_GRAPH[rel];
      continue;
    }
    const abs = path.join(root, ...rel.split("/"));
    if (!existsSync(abs)) refuse("runtime-module-missing", `${rel} (a draft may name pending modules with --pending)`);
    const b = readFileSync(abs);
    graph[rel] = graphEdges(rel, b);
    modules[rel] = { size: b.length, sha256: sha256(b) };
  }
  const rm = { format: "prisma-memory/pdfjs-runtime-manifest", format_version: RM_FORMAT_VERSION, license: "LicenseRef-Prisma-Memory", version,
    cut_spec_sha256: sha, modules, import_graph: graph, fflate: fflateRecord(opts, root) };
  if (opts.draft) rm.draft = { pending: [...pending].sort(), note: "a draft: not a candidate; verify refuses it" };
  if (existsSync(opts.out)) refuse("output-exists", "the runtime manifest exists");
  const text = canonicalJSON(rm);
  writeFileSync(opts.out, text, { flag: "wx" });
  console.log(`runtime-manifest: version ${version}${opts.draft ? " (draft)" : ""}, ${Buffer.byteLength(text)} bytes, sha256 ${sha256(Buffer.from(text))}`);
}

// ---------------------------------------------------------------------------------------------------------------
// verify (in the tree) and verify --against-pristine

// Every module file of src/pdf/: the five runtime modules, the shims, the result channel, the generated pins, the child, its
// CMap factory and the parent side. A module file of src/pdf/ that this list does not hold is refused.
const SRC_PDF_MODULES = [...RUNTIME_MODULES, "src/pdf/runtime-shims.mjs", "src/pdf/result-channel.mjs", "src/pdf/vendored-pins.mjs",
  "src/pdf/child.mjs", "src/pdf/cmap-factory.mjs", "src/pdf/extract.ts", "src/pdf/launch.ts"];
const MODULE_FILE = /\.(?:[cm]?js|[cm]?ts)$/;

/** Refuses a module file under src/pdf/ that SRC_PDF_MODULES does not list; the message names the file that was found. */
function refuseUnlistedModules(root) {
  const dir = path.join(root, "src", "pdf");
  if (!existsSync(dir)) return;
  for (const e of listTree(dir)) {
    const rel = `src/pdf/${e.rel}`;
    if (!e.dir && MODULE_FILE.test(e.rel) && !SRC_PDF_MODULES.includes(rel)) refuse("unlisted-module", `${rel} is not a module this tool lists`);
  }
}

/**
 * Reads src/pdf/vendored-pins.mjs without executing it: one `export const VENDORED_PINS = Object.freeze(<JSON>);`. verify then
 * requires the whole file to equal pinsText() of the authenticated values.
 */
function readPins(root) {
  const text = readFileSync(path.join(root, "src", "pdf", "vendored-pins.mjs"), "utf8");
  const m = /^export const VENDORED_PINS = Object\.freeze\((\{[^\n]*\})\);$/m.exec(text);
  if (!m) refuse("pins-format", "vendored-pins.mjs has no VENDORED_PINS line");
  let pins;
  try { pins = JSON.parse(m[1]); } catch { refuse("pins-format", "the pins are not JSON"); }
  const keys = ["variant", "cut_spec_sha256", "runtime_manifest_sha256", "runtime_manifest_version", "provenance_sha256", "runtime_shims_sha256"];
  if (Object.keys(pins).sort().join() !== keys.slice().sort().join()) refuse("pins-format", "pin keys differ");
  return pins;
}

function regularFile(root, rel, check) {
  const abs = path.join(root, ...rel.split("/"));
  let st;
  try { st = lstatSync(abs); } catch { refuse(`${check}-missing`, rel); }
  if (!st.isFile() || st.nlink !== 1) refuse(`${check}-link`, `${rel} is not a regular file with one link`);
  if (realpathSync(abs) !== path.join(realpathSync(root), ...rel.split("/"))) refuse("path-escape", rel);
  return readFileSync(abs);
}

function realDirectoryChain(root, rel) {
  let cur = root;
  for (const part of rel.split("/")) {
    cur = path.join(cur, part);
    let st;
    try { st = lstatSync(cur); } catch { refuse("allow-list-missing", `directory ${rel}`); }
    if (st.isSymbolicLink() || !st.isDirectory()) refuse("allow-list-link", `${rel} is not a real directory`);
  }
}

function listTree(dir, rel = "") {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory() && !e.isSymbolicLink()) out.push({ rel: r, dir: true }, ...listTree(path.join(dir, e.name), r));
    else out.push({ rel: r, dir: false });
  }
  return out;
}

/** Hashes every 24-byte window of a file and reports the positions whose hash is one of the wanted hashes. */
function windowMatches(buf, wanted) {
  const hit = new Map();
  const one = typeof cryptoHash === "function" ? b => cryptoHash("sha256", b) : b => sha256(b);
  for (let i = 0; i + 24 <= buf.length; i++) {
    const h = one(buf.subarray(i, i + 24));
    if (wanted.has(h)) { let a = hit.get(h); if (!a) hit.set(h, (a = [])); a.push(i); }
  }
  return hit;
}

function verifyShippedFile(spec, vName, fileKey, buf) {
  const V = spec.variants[vName];
  const F = V.files[fileKey];
  const P = spec.pristine[fileKey];
  if (buf.length !== F.result.size || sha256(buf) !== F.result.sha256) refuse("shipped-hash", `${fileKey} differs from the pinned variant's result`);
  if (sha256(buf.subarray(0, P.banner.length)) !== P.banner.sha256) refuse("banner", fileKey);
  const scan = scanRegions(buf, spec);
  if (scan.length !== F.regions.length) refuse("region-inventory", `${fileKey}: marker scan count`);
  scan.forEach((a, k) => {
    const b = F.regions[k];
    const end = a.end + (b.own_line_feed ? 1 : 0);
    if (a.id !== b.id || a.start !== b.result_start || end !== b.result_end) refuse("region-inventory", `${fileKey}: region ${b.id}`);
    if (sha256(buf.subarray(b.result_start, b.result_end)) !== b.sha256) refuse("region-inventory", `${fileKey}: region ${b.id} bytes`);
  });
  if (countOf(buf, asBuf(spec.markers.token)) !== F.marker_tokens) refuse("region-inventory", `${fileKey}: token count`);
  const A = analyseModule(buf);
  if (fileKey === "main") {
    if (A.imports.length !== 0 || moduleEdges(buf).edges.length !== 0) refuse("import-line", "the main file imports");
  } else {
    if (A.imports.length !== 1 || A.imports[0].specifier !== spec.import_specifier) refuse("import-line", "the worker's import line");
    if (canonicalJSON(A.imports[0].names) !== canonicalJSON(V.import_names)) refuse("import-line", "import names");
  }
  if (canonicalJSON(identifierCounts(buf, fileKey, F.regions)) !== canonicalJSON(F.identifier_counts)) refuse("identifier-counts", fileKey);
  const wanted = new Set();
  for (const sp of Object.values(spec.spans)) if (sp.file === fileKey) for (const t of sp.triples) wanted.add(t.sha256);
  const hits = windowMatches(buf, wanted);
  for (const [id, sp] of Object.entries(spec.spans)) {
    if (sp.file !== fileKey) continue;
    for (const t of sp.triples) {
      const at = hits.get(t.sha256) || [];
      if (V.spans.includes(id)) { if (at.length !== 0) refuse("triple-removed", `${id}@${t.offset}`); }
      else if (at.length !== 1 || at[0] !== F.retained_positions[id] + (t.offset - sp.start)) refuse("triple-retained", `${id}@${t.offset}`);
    }
  }
}

function verifyTree(opts) {
  const root = opts.root;
  if (!root) refuse("usage", "verify --root <converter package dir> [--workspace <workspace root>] [--against-pristine <pristine package>]");
  if (opts.mode !== undefined && !["development", "release"].includes(opts.mode)) refuse("usage", "--mode development|release");
  const pins = readPins(root);
  // authenticate the three authorities against the pins before trusting anything they say
  const specBytes = regularFile(root, "vendor/pdfjs/CUT-SPEC.json", "allow-list");
  if (sha256(specBytes) !== pins.cut_spec_sha256) refuse("spec-pin", "CUT-SPEC.json differs from its pin");
  const { spec } = loadSpec({ spec: path.join(root, "vendor", "pdfjs", "CUT-SPEC.json") });
  if (Object.keys(spec).some(k => !SPEC_KEYS.includes(k))) refuse("spec-content", "the specification holds a value that is not cut data");
  if (spec.provisional) refuse("spec-provisional", "a provisional specification in a product tree");
  const rmBytes = regularFile(root, "vendor/pdfjs/RUNTIME-MANIFEST.json", "allow-list");
  if (sha256(rmBytes) !== pins.runtime_manifest_sha256) refuse("runtime-pin", "RUNTIME-MANIFEST.json differs from its pin");
  const rm = JSON.parse(rmBytes.toString("utf8"));
  if (canonicalJSON(rm) !== rmBytes.toString("utf8") || rm.format !== "prisma-memory/pdfjs-runtime-manifest") refuse("runtime-format", "format");
  if (Object.keys(rm).sort().join() !== RM_KEYS.slice().sort().join()) refuse("runtime-content", "the runtime manifest holds other data");
  if (rm.version !== pins.runtime_manifest_version) refuse("runtime-pin", "version differs from its pin");
  // verify refuses a candidate (c<n>) in a product tree; a release version is an integer >= 1; no placeholder
  if (!Number.isSafeInteger(rm.version) || rm.version < 1) refuse("runtime-candidate", "not a release version in a product tree");
  if (rm.format_version !== RM_FORMAT_VERSION) refuse("runtime-format", `not a runtime manifest of format version ${RM_FORMAT_VERSION}`);
  if (Object.values(rm.modules).some(m => !m || typeof m !== "object" || "pending" in m)) refuse("runtime-pending", "a placeholder in a product tree");
  if (rm.cut_spec_sha256 !== pins.cut_spec_sha256) refuse("runtime-citation", "the runtime manifest cites another specification");
  const provBytes = regularFile(root, "vendor/pdfjs/PROVENANCE.json", "allow-list");
  if (sha256(provBytes) !== pins.provenance_sha256) refuse("provenance-pin", "PROVENANCE.json differs from its pin");
  const shimsSha = sha256(regularFile(root, "src/pdf/runtime-shims.mjs", "runtime-module"));
  if (shimsSha !== pins.runtime_shims_sha256) refuse("shims-pin", "runtime-shims.mjs");
  const V = spec.variants[pins.variant];
  if (!V || V.kind !== "shippable") refuse("variant", "the pinned variant is not a shippable variant of the specification");
  // the pins file as a whole: its bytes must equal the text `pins` generates from the files just authenticated and the current
  // manifest's version, header included; an extra or changed byte anywhere in the file is refused
  const pinsWant = Buffer.from(pinsText({ variant: pins.variant, cut_spec_sha256: sha256(specBytes), runtime_manifest_sha256: sha256(rmBytes),
    runtime_manifest_version: rm.version, provenance_sha256: sha256(provBytes), runtime_shims_sha256: shimsSha }));
  if (Buffer.compare(readFileSync(path.join(root, "src", "pdf", "vendored-pins.mjs")), pinsWant) !== 0) {
    refuse("pins-format", "vendored-pins.mjs differs from the text that pins generates");
  }
  // the folder allow-list: directories, files, metadata
  realDirectoryChain(root, "vendor/pdfjs/cmaps");
  const expected = new Map();
  for (const f of spec.allow_list.files) expected.set(f.path, f);
  expected.set("pdf.worker.mjs", { size: V.files.worker.result.size, sha256: V.files.worker.result.sha256 });
  expected.set("pdf.mjs", { size: V.files.main.result.size, sha256: V.files.main.result.sha256 });
  for (const m of spec.allow_list.metadata) expected.set(m, null);
  const vendorDir = path.join(root, "vendor", "pdfjs");
  const seen = new Set();
  for (const e of listTree(vendorDir)) {
    if (e.dir) { if (e.rel !== "cmaps") refuse("allow-list-extra", `directory ${e.rel}`); continue; }
    if (!expected.has(e.rel)) refuse("allow-list-extra", e.rel);
    const b = regularFile(root, `vendor/pdfjs/${e.rel}`, "allow-list");
    const want = expected.get(e.rel);
    if (want && (b.length !== want.size || sha256(b) !== want.sha256)) refuse("allow-list-hash", e.rel);
    seen.add(e.rel);
  }
  for (const k of expected.keys()) if (!seen.has(k)) refuse("allow-list-missing", k);
  // the five runtime modules: file rule, hashes, graph, no import(
  if (Object.keys(rm.modules).sort().join() !== RUNTIME_MODULES.slice().sort().join()) refuse("runtime-content", "module list");
  refuseUnlistedModules(root);
  for (const rel of RUNTIME_MODULES) {
    const b = regularFile(root, rel, "runtime-module");
    const m = rm.modules[rel];
    if (!m || b.length !== m.size || sha256(b) !== m.sha256) refuse("runtime-module-hash", rel);
    if (canonicalJSON(graphEdges(rel, b)) !== canonicalJSON(rm.import_graph[rel])) refuse("import-graph", rel);
  }
  // the fflate exception: offline checks again, and the record must equal the manifest's pin and the pin in this file
  if (!rm.fflate || Object.keys(rm.fflate).sort().join() !== FFLATE_KEYS.slice().sort().join()) refuse("runtime-content", "fflate record");
  const ff = fflateRecord({ workspace: opts.workspace }, root);
  if (canonicalJSON(ff) !== canonicalJSON(rm.fflate)) refuse("fflate-record", "the workspace's fflate differs from the runtime manifest");
  // fflate is never copied into the product tree: no file of the tree equals the entry
  for (const e of listTree(root)) {
    if (e.dir || e.rel.split("/")[0] === "node_modules") continue;
    const st = lstatSync(path.join(root, ...e.rel.split("/")));
    if (st.isFile() && st.size === FFLATE_PIN.entry.size && sha256(readFileSync(path.join(root, ...e.rel.split("/")))) === FFLATE_PIN.entry.sha256) {
      refuse("fflate-copied", e.rel);
    }
  }
  // the two shipped files
  const shipped = { worker: regularFile(root, "vendor/pdfjs/pdf.worker.mjs", "allow-list"), main: regularFile(root, "vendor/pdfjs/pdf.mjs", "allow-list") };
  for (const k of ["worker", "main"]) verifyShippedFile(spec, pins.variant, k, shipped[k]);
  checkProvenance(provBytes, spec, pins.cut_spec_sha256, pins.variant, shipped);
  if (resolveEdge("vendor/pdfjs/pdf.worker.mjs", spec.import_specifier) !== "src/pdf/pdfjs-bindings.mjs") refuse("import-graph", "worker edge");
  // Other builds are found by content, in the whole package, test/ included: a file whose size and SHA-256 equal a pristine
  // file or the result of a variant other than the pinned one is refused.
  const foreign = new Map();
  for (const k of ["worker", "main"]) foreign.set(`${spec.pristine[k].size}:${spec.pristine[k].sha256}`, `pristine ${k}`);
  for (const [name, W] of Object.entries(spec.variants)) {
    if (name === pins.variant) continue;
    for (const k of ["worker", "main"]) {
      const r = W.files[k].result;
      if (k === "main" && r.sha256 === V.files.main.result.sha256) continue; // the main file is shared by variants
      foreign.set(`${r.size}:${r.sha256}`, `${name} ${k}`);
    }
  }
  const foreignSizes = new Set([...foreign.keys()].map(s => Number(s.split(":")[0])));
  for (const e of listTree(root)) {
    if (e.dir) continue;
    const abs = path.join(root, ...e.rel.split("/"));
    const st = lstatSync(abs);
    if (st.isFile() && foreignSizes.has(st.size)) {
      const hit = foreign.get(`${st.size}:${sha256(readFileSync(abs))}`);
      if (hit) refuse("lab-file-in-tree", `${e.rel} is the ${hit} file`);
    }
  }
  console.log(`verify: variant ${pins.variant}; specification ${pins.cut_spec_sha256}; runtime manifest v${rm.version}`);
  if (opts["against-pristine"]) {
    const files = pristineFiles(opts["against-pristine"]);
    const pr = { worker: readFileSync(files.worker), main: readFileSync(files.main) };
    const cache = new Map();
    for (const k of ["worker", "main"]) {
      const { out } = buildFile(spec, pins.variant, k, pr[k], cache, "apply");
      if (Buffer.compare(out, shipped[k]) !== 0) refuse("against-pristine", `${k}: the rebuilt bytes differ`);
    }
    if (files.root) {
      for (const f of spec.allow_list.files) {
        if (f.path === "LICENSE_BROTLI") continue; // not in the package; authenticated by its size and hash above
        const a = readFileSync(path.join(files.root, ...f.path.split("/")));
        const b = readFileSync(path.join(vendorDir, ...f.path.split("/")));
        if (Buffer.compare(a, b) !== 0) refuse("against-pristine", f.path);
      }
    }
    console.log("verify --against-pristine: every byte equal");
  }
  // Both modes run every check above; release mode is the product's command. The converter's own files outside these pins
  // (its entry module, result-channel.mjs) are outside these pins, and this tool does not compare their bytes with any record.
  console.log(`verify: every check passed (${opts.mode === "release" ? "release" : "development"} mode)`);
}

// pins: generates src/pdf/vendored-pins.mjs (the format documented with the runtime manifest)
const PINS_HEADER = "// SPDX-License-Identifier: LicenseRef-Prisma-Memory\n" +
  "// Prisma Memory: the pins of the vendored pdf.js cut. Generated by pdfjs-cut.mjs pins; never edited by hand.\n" +
  "// One line, read without executing it by `pdfjs-cut.mjs verify` and by the converter's start-up check: the variant and the\n" +
  "// hashes of the specification, the runtime manifest (with its version), the provenance record and runtime-shims.mjs.\n";

/** The whole text of src/pdf/vendored-pins.mjs for the given pins; `pins` writes it and `verify` requires the file to equal it. */
function pinsText(pins) {
  return `${PINS_HEADER}export const VENDORED_PINS = Object.freeze(${canonicalJSON(pins).replace(/\n$/, "")});\n`;
}

function writePins(opts) {
  const root = opts.root;
  if (!root || !opts.variant || !opts.out) refuse("usage", "pins --root <converter package dir> --variant <V> --out <file>");
  if (!VARIANTS.some(v => v.name === opts.variant && v.kind === "shippable")) refuse("variant", "pins name a shippable variant only");
  if (existsSync(opts.out)) refuse("usage", "the output exists");
  const rmBytes = regularFile(root, "vendor/pdfjs/RUNTIME-MANIFEST.json", "allow-list");
  const rm = JSON.parse(rmBytes.toString("utf8"));
  const pins = {
    variant: opts.variant,
    cut_spec_sha256: sha256(regularFile(root, "vendor/pdfjs/CUT-SPEC.json", "allow-list")),
    runtime_manifest_sha256: sha256(rmBytes),
    runtime_manifest_version: rm.version,
    provenance_sha256: sha256(regularFile(root, "vendor/pdfjs/PROVENANCE.json", "allow-list")),
    runtime_shims_sha256: sha256(regularFile(root, "src/pdf/runtime-shims.mjs", "runtime-module-missing")),
  };
  const text = pinsText(pins);
  writeFileSync(opts.out, text, { flag: "wx" });
  console.log(`vendored-pins.mjs ${Buffer.byteLength(text)} ${sha256(Buffer.from(text))}`);
}

// provenance: writes vendor/pdfjs/PROVENANCE.json, the record of where the two shipped files come from. It authenticates the
// registry archive and the unpacked pristine files against the specification, rebuilds the pinned variant from them and
// requires the result to equal the shipped files byte for byte. Deterministic: no dates, paths of this machine or versions of
// the runtime. Format (canonical JSON):
//   { format: "prisma-memory/pdfjs-provenance", format_version: 1, license: "LicenseRef-Prisma-Memory",
//     source: { registry: "npm", name, version, build, archive: { name, size, sha256, integrity } },
//     pristine: { worker: { path, size, sha256 }, main: { path, size, sha256 } },
//     cut: { tool: "tools/licenses/pdfjs-cut.mjs", cut_spec_sha256, variant, rebuilt_from_pristine: true,
//            worker: { path, size, sha256 }, main: { path, size, sha256 } },
//     vendored: { files: [{ path, size, sha256 }] (every allow-list file of the specification: licence texts and CMaps) } }
const PROVENANCE_KEYS = ["format", "format_version", "license", "source", "pristine", "cut", "vendored"];

function provenanceRecord(root, spec, specSha, variant, archive, pristineDir) {
  const V = spec.variants[variant];
  if (!V || V.kind !== "shippable") refuse("variant", "provenance names a shippable variant only");
  const tgz = readFileSync(archive);
  if (sha256(tgz) !== spec.package.archive_sha256) refuse("provenance-archive", "the archive differs from the specification's archive hash");
  const files = pristineFiles(pristineDir);
  const pr = { worker: readFileSync(files.worker), main: readFileSync(files.main) };
  const cache = new Map();
  const out = {};
  for (const k of ["worker", "main"]) {
    out[k] = buildFile(spec, variant, k, pr[k], cache, "apply").out; // refuses unless the pristine bytes are the specification's
    const shipped = regularFile(root, `vendor/pdfjs/${k === "worker" ? "pdf.worker.mjs" : "pdf.mjs"}`, "allow-list");
    if (Buffer.compare(out[k], shipped) !== 0) refuse("provenance-rebuild", `${k}: the rebuilt bytes differ from the shipped file`);
  }
  const entry = (p, b) => ({ path: p, size: b.length, sha256: sha256(b) });
  return {
    format: "prisma-memory/pdfjs-provenance", format_version: 1, license: "LicenseRef-Prisma-Memory",
    source: { registry: "npm", name: spec.package.name, version: spec.package.version, build: spec.package.build,
      archive: { name: `${spec.package.name}-${spec.package.version}.tgz`, size: tgz.length, sha256: sha256(tgz),
        integrity: `sha512-${createHash("sha512").update(tgz).digest("base64")}` } },
    pristine: { worker: entry(spec.pristine.worker.path, pr.worker), main: entry(spec.pristine.main.path, pr.main) },
    cut: { tool: "tools/licenses/pdfjs-cut.mjs", cut_spec_sha256: specSha, variant, rebuilt_from_pristine: true,
      worker: entry("vendor/pdfjs/pdf.worker.mjs", out.worker), main: entry("vendor/pdfjs/pdf.mjs", out.main) },
    vendored: { files: spec.allow_list.files.map(f => ({ path: `vendor/pdfjs/${f.path}`, size: f.size, sha256: f.sha256 })) },
  };
}

function writeProvenance(opts) {
  for (const k of ["root", "variant", "archive", "pristine", "out"]) if (!opts[k]) refuse("usage", `provenance needs --${k}`);
  const root = opts.root;
  const specBytes = regularFile(root, "vendor/pdfjs/CUT-SPEC.json", "allow-list");
  const { spec } = loadSpec({ spec: path.join(root, "vendor", "pdfjs", "CUT-SPEC.json") });
  if (spec.provisional) refuse("spec-provisional", "a provisional specification in a product tree");
  if (existsSync(opts.out)) refuse("output-exists", "the provenance record exists");
  const rec = provenanceRecord(root, spec, sha256(specBytes), opts.variant, opts.archive, opts.pristine);
  const text = canonicalJSON(rec);
  writeFileSync(opts.out, text, { flag: "wx" });
  console.log(`provenance: variant ${opts.variant}, ${Buffer.byteLength(text)} bytes, sha256 ${sha256(Buffer.from(text))}`);
}

/** verify's reading of PROVENANCE.json: its form, and that it names this specification, this variant and the shipped files. */
function checkProvenance(provBytes, spec, specSha, variant, shipped) {
  let p;
  try { p = JSON.parse(provBytes.toString("utf8")); } catch { refuse("provenance-format", "not JSON"); }
  if (canonicalJSON(p) !== provBytes.toString("utf8") || p.format !== "prisma-memory/pdfjs-provenance" || p.format_version !== 1 ||
    Object.keys(p).sort().join() !== PROVENANCE_KEYS.slice().sort().join()) refuse("provenance-format", "format");
  const s = p.source || {}, c = p.cut || {};
  if (s.name !== spec.package.name || s.version !== spec.package.version || !s.archive || s.archive.sha256 !== spec.package.archive_sha256) {
    refuse("provenance-content", "the source differs from the specification's package");
  }
  for (const k of ["worker", "main"]) {
    if (!p.pristine || !p.pristine[k] || p.pristine[k].sha256 !== spec.pristine[k].sha256) refuse("provenance-content", `pristine ${k}`);
    if (!c[k] || c[k].size !== shipped[k].length || c[k].sha256 !== sha256(shipped[k])) refuse("provenance-content", `cut ${k}`);
  }
  if (c.cut_spec_sha256 !== specSha || c.variant !== variant || c.rebuilt_from_pristine !== true) refuse("provenance-content", "cut");
}

async function genBidiCheck(argv) {
  const gen = await import(new URL("./gen-bidi-types.mjs", import.meta.url).href);
  const code = gen.main(argv);
  if (code !== 0) refuse("gen-bidi-types", "the check did not pass");
}

// ---------------------------------------------------------------------------------------------------------------
// CLI

function parseArgs(argv) {
  const opts = {}, pos = [];
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      if (["lab", "provisional", "draft"].includes(key)) opts[key] = true;
      else { opts[key] = argv[k + 1]; k++; }
    } else pos.push(a);
  }
  return { opts, pos };
}

export const internals = { tokenize, analyseModule, buildFile, canonicalJSON, sha256, scanRegions, loadSpec, pristineFiles,
  identifierCounts, lineStarts, countOf, checkTriplesAgainstInsertions, N_C, N_MAIN, deriveNotice, VARIANTS, SPANS, moduleEdges,
  RUNTIME_MODULES, FROZEN_GRAPH, FFLATE_PIN, resolveFflate, readFflateFacts, graphEdges };

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [cmd, ...rest] = process.argv.slice(2);
  const { opts, pos } = parseArgs(rest);
  try {
    if (cmd === "freeze") freeze(opts);
    else if (cmd === "apply") apply(opts, pos);
    else if (cmd === "verify") verifyTree(opts);
    else if (cmd === "pins") writePins(opts);
    else if (cmd === "provenance") writeProvenance(opts);
    else if (cmd === "lines") mapLines(opts);
    else if (cmd === "runtime-manifest") runtimeManifest(opts);
    else if (cmd === "gen-bidi-types") await genBidiCheck(rest);
    else refuse("usage", "commands: freeze, apply, verify, pins, provenance, lines, runtime-manifest, gen-bidi-types");
    console.log("PASS");
  } catch (e) {
    if (e instanceof Refusal) {
      console.log(`REFUSED ${e.check}: ${e.detail}`);
      process.exitCode = 2;
    } else {
      console.log(`ERROR ${e && e.name}: ${e && e.message}`);
      process.exitCode = 1;
    }
  }
}
export { Refusal };
