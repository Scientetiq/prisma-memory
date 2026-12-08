#!/usr/bin/env node
// Finds user-visible texts that have no way into the registry's languages, and texts that wait for a translator.
//
//   node tools/i18n/check-sources.mjs [--release] [--list] [--tighten] [--config <file>] [--root <dir>] [--quiet]
//
// Prints one tab-separated line per finding (level, rule, file, what); --quiet prints the errors only, --list adds the
// allowances that can go down, --tighten writes them down in the config.
// Errors: a producer of text for people (see sources.json) writing English outside the language mechanisms more often
// than sources.json allows for its file; a settings registry key without a description entry. Waiting texts (ru equal to
// en in a table, an interface file or a JSON catalogue overlay; a code, table or JSON catalogue entry no overlay gives;
// an interface area without a file for a language) are warnings, errors with --release.
// Exit code: 0 without errors, 1 with errors, 2 when the tool cannot run.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { REPO_ROOT, ToolError, loadTypeScript } from "./lib/catalogs.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_CONFIG = path.join(here, "sources.json");

/** The staging marker the first line of a not-yet-translated interface file carries. */
export const STAGING_MARKER = "// Not translated yet:";

export function parseArgs(argv) {
  const o = { release: false, list: false, tighten: false, config: DEFAULT_CONFIG, root: REPO_ROOT, quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => {
      const v = argv[++i];
      if (v === undefined) throw new ToolError(`${a} needs a value`);
      return v;
    };
    if (a === "--release") o.release = true;
    else if (a === "--list") o.list = true;
    else if (a === "--tighten") o.tighten = true;
    else if (a === "--config") o.config = path.resolve(val());
    else if (a === "--root") o.root = path.resolve(val());
    else if (a === "--quiet") o.quiet = true;
    else if (a === "-h" || a === "--help") o.help = true;
    else throw new ToolError(`unknown option: ${a}`);
  }
  return o;
}

// ---------- the English-text test ----------

const SQL = /^\s*(SELECT|INSERT|UPDATE|DELETE|WITH|CREATE|ALTER|DROP)\b|\b(FROM|WHERE|JOIN|COALESCE\(|CASE WHEN)\b|\$\d/;

/** True for a text a person reads as English words: three words of letters, not SQL, not a path or an identifier. */
export function isProse(s) {
  const t = s.replace(/\{[^{}]*\}/g, " ");
  if (SQL.test(t)) return false;
  return /[A-Za-z]{2,}[,;:]?\s+[A-Za-z]{2,}[,;:]?\s+[A-Za-z]{2,}/.test(t);
}

function literalText(ts, node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) return node.head.text + node.templateSpans.map((x) => "{}" + x.literal.text).join("");
  return null;
}

/** True for a text of two English words or more (the test of the alert summaries, which are short sentences). */
export function isWords(s) {
  const t = s.replace(/\{[^{}]*\}/g, " ");
  return !SQL.test(t) && /[A-Za-z]{2,}[,;:.]?\s+[A-Za-z]{2,}/.test(t);
}

// string methods that keep the text a person reads: `…`.slice(0, 300) is still that text
const TEXT_METHODS = /^(slice|substring|trim|trimEnd|trimStart|replace|replaceAll|padEnd|padStart|concat)$/;

/** The English literals inside an expression, through ?:, ||, ??, +, parentheses, templates and string methods. */
function proseIn(ts, node, out = [], test = isProse) {
  const s = literalText(ts, node);
  if (s !== null) {
    if (test(s)) out.push(node);
    if (ts.isTemplateExpression(node)) for (const sp of node.templateSpans) proseIn(ts, sp.expression, out, test);
    return out;
  }
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression?.(node)) return proseIn(ts, node.expression, out, test);
  if (ts.isConditionalExpression(node)) { proseIn(ts, node.whenTrue, out, test); proseIn(ts, node.whenFalse, out, test); return out; }
  if (ts.isBinaryExpression(node)) { proseIn(ts, node.left, out, test); proseIn(ts, node.right, out, test); return out; }
  if (ts.isArrayLiteralExpression(node)) { for (const e of node.elements) proseIn(ts, e, out, test); return out; }
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && TEXT_METHODS.test(node.expression.name.text)) {
    proseIn(ts, node.expression.expression, out, test);
    if (node.expression.name.text === "concat") for (const a of node.arguments) proseIn(ts, a, out, test);
    return out;
  }
  return out;
}

const ALERT_SINKS = /(^|\.)(raiseAlert|detectorAlert|groupAlert)$/;
// invalid(…) has a rule of its own (request-answer): a person causes most of these answers with what they type, choose
// or upload, so every one of them is a text of a table except the program-only shapes of cfg.program_only_answers
const INVALID_SINK = /^invalid$/;
/** A text of an invalid(…) answer: one English word or more ("q: 2 to 100 characters", "Space archived"). */
export function isAnswerText(s) {
  const t = s.replace(/\{[^{}]*\}/g, " ");
  // several words, a "field: …" text, or one plain word ("Required"): a code or a key (snake_case, dotted) is not a text
  return !SQL.test(t) && /[A-Za-z]{2,}/.test(t) && (/[\s:]/.test(t.trim()) || /^[A-Za-z][a-z]+$/.test(t.trim()));
}
const REFUSAL_SINKS = /(^|\.)(MemoryError|refuse|refusal|problem|fail|deny|errorResponse|tooLarge|conflict|classDenied|notEmpty|openCheckRefused)$/;
const JSON_SINK = /(^|\.)json$/;
const REFUSAL_FIELDS = new Set(["message", "error", "detail", "hint", "note", "text"]);

/** What a person reads of a page literal: no markup tags (also a tag cut by the literal's ends), no CSS rule bodies. */
export function pageVisible(s) {
  return s.replace(/^[^<>]*>/, " ").replace(/<[^>]*(>|$)/g, " ").replace(/[^{}]*\{[^{}]*:[^{}]*\}/g, " ");
}

/**
 * The functions of one file that hand a parameter named summary to an alert sink (a local wrapper such as
 * `const raise = (code, summary, …) => raiseAlert(…, { summary, … })`): name → index of that parameter.
 */
function alertWrappers(ts, sf) {
  const out = new Map();
  const consider = (name, fn) => {
    if (!name || !fn.parameters) return;
    const i = fn.parameters.findIndex((p) => ts.isIdentifier(p.name) && p.name.text === "summary");
    if (i < 0 || !fn.body) return;
    let sinks = false;
    const look = (n) => { if (ts.isCallExpression(n) && ALERT_SINKS.test(n.expression.getText(sf))) sinks = true; else n.forEachChild(look); };
    look(fn.body);
    if (sinks) out.set(name, i);
  };
  const visit = (node) => {
    if (ts.isFunctionDeclaration(node) && node.name) consider(node.name.text, node);
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))) consider(node.name.text, node.initializer);
    node.forEachChild(visit);
  };
  visit(sf);
  return out;
}

// ---------- files ----------

const SKIP_DIRS = new Set(["node_modules", "test", "tests", "__tests__", "dist", ".next", "messages"]);

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(p, acc); }
    else if (/\.(ts|tsx|mts)$/.test(e.name) && !/\.(test|spec|d|gen)\.tsx?$/.test(e.name)) acc.push(p);
  }
  return acc;
}

/** The source files the producer rules read: packages/<pkg>/src, without tests, catalogues and generated files. */
export function sourceFiles(root) {
  const pk = path.join(root, "packages");
  if (!fs.existsSync(pk)) return [];
  return fs.readdirSync(pk).sort().flatMap((p) => walk(path.join(pk, p, "src"))).map((f) => path.relative(root, f).split(path.sep).join("/"));
}

/** A path glob: * within one folder, **\/ any folders, a trailing ** anything. */
export function globRegExp(g) {
  const esc = g.replace(/[.+^$()|[\]\\]/g, "\\$&").replace(/\*\*\//g, "\u0000").replace(/\*\*$/, "\u0001").replace(/\*/g, "[^/]*");
  return new RegExp("^" + esc.replace(/\u0000/g, "(?:.*/)?").replace(/\u0001/g, ".*") + "$");
}
const matches = (file, globs) => (globs ?? []).some((g) => globRegExp(g).test(file));

// ---------- producer rules ----------

/**
 * Counts, per rule, the English literals one file hands to a producer of text for people.
 *   alert-summary   the summary of raiseAlert / detectorAlert / groupAlert({ … }) or of a local wrapper that passes its
 *                   parameter summary on to one of them (two English words count: summaries are short sentences)
 *   check-title     the title of an object with id and status (a readiness or health line outside the readiness file)
 *   readiness       the title and detail arguments of ok/warn/fail/skip(id, title, detail) in the readiness file
 *   health-detail   the detail of an object that also has a status (a health or readiness line)
 *   gate-title      the title of an object in the security-mode files (gate conditions)
 *   flat-catalogue  an exported object literal holding five or more English texts (a catalogue with one language)
 *   page-literal    in a page module of the two sign-in services (cfg.page_files): any literal or template text of two
 *                   English words or more a person can read on the page — markup tags, CSS rules and the values of
 *                   HTTP header properties ("content-type") are not read; the page text comes from its catalogue
 *   reader-refusal  in a file whose refusals reach the web app in the reader's language (cfg.reader_refusal_files): an
 *                   English literal handed to a refusal — new MemoryError(…), refuse / refusal / problem / fail / deny /
 *                   errorResponse(…), the refusal constructors of @memory/shared (tooLarge, conflict, classDenied, notEmpty,
 *                   openCheckRefused), or the message, error, detail, hint, note or text of an object given to …json(…);
 *                   also a constant of the same file passed there by name (NAME, NAME.key, NAME[key]), and the text
 *                   written into an error afterwards (e.message = "…"); invalid(…) is the next rule's.
 *                   Not seen: a text built by a call on a literal (["…", "…"].join(" "), "…".concat(…)); a text held in
 *                   a variable of a function and handed over later; a refusal built by a helper of another file
 *   setting-problem in a file of cfg.setting_problem_files (the setting validators of packages/shared/src): an English
 *                   sentence (two words) inside a function or variable named …Problem / …Problems / …problem, or
 *                   handed to new SettingsTypeError(…); also a module constant of the file used there by name. Not the
 *                   arguments of tr / t / trInstance; exempt only a file or a function of cfg.setting_problem_exempt
 *   request-answer  in a file of cfg.request_answer_files (every route file of the gateway): an English literal handed to
 *                   invalid(…) — the text, or the message, error, detail, hint, note or text of an object given with it —
 *                   also a constant of the same file passed by name; one word is enough. Exempt only a text that matches
 *                   one of the program-only shapes of cfg.program_only_answers (each with the reason no form produces it)
 *
 * cfg.agent_only_texts: in a file that also has refusals a person reads, the texts only an agent or a program reads, by
 * name — { path, texts, reason }: a text is the literal's value, or the source of a template or of a constant's name as
 * written; it exempts that text from reader-refusal and unsettled-answer only. A listed text the file no longer hands to a
 * refusal is the error agent-only-unused (producerFindings), so the list cannot outlive its texts. An entry exempts its
 * text at EVERY site of its file: the same words handed to a refusal a person reads, in the same file, pass unseen.
 *
 *   check-detail    in a producer of the health and readiness answers (cfg.check_detail_producers: a file and its
 *                   functions, "*" for every one): an English text of two words or more anywhere inside those functions
 *                   and inside the functions, classes and constants of the same file they use by name (followed through
 *                   any depth) — a detail, an error, a title, a returned or joined piece, a constant read by name.
 *                   Not counted: the arguments of tr / t / trInstance / logText and of the log calls and audit writers,
 *                   property names, the operands of a comparison, case labels, a token searched in a value
 *                   (.startsWith(…), .includes(…) …), types, SQL. Exempt only one site per entry of
 *                   cfg.check_detail_allowed (path, text as written, reason); an entry that exempts nothing is the error
 *                   check-detail-unused, a listed function the file does not have is the error check-detail-missing.
 *                   Not seen: a producer that is not listed (a new check in another file or function); a text of
 *                   another file reached through an import (unless that file's function is listed too); a text of one
 *                   word ("open", "reranker"); a text that arrives as data (stored rows, a server's or a library's
 *                   error message, settings); a text handed in as a parameter by a caller outside the listed functions.
 *                   A note a worker stores for people and a detail shows as stored (the embedder reconciliation notes,
 *                   the stop of the re-embedding, the outcome of the full-text language) is rendered from the tables in
 *                   the installation language when it is stored: a reader whose language differs from the
 *                   installation's reads it in the installation's language, as with stored alerts; a note stored
 *                   before an upgrade stays in the words it was stored with. The worker's texts are not producers of
 *                   this rule (the marked tests of those notes watch them)
 *   log-text        a clientText(…), a ….message or a tr(…) handed to a log call or an audit writer (LOG_SINKS)
 *                   outside logText(…): what is logged stays English for the operator. Exempt only an expression of
 *                   cfg.log_text_allowed (path, the expression as written, reason), at every site of its file. Not seen:
 *                   a text kept in a variable and logged later; String(e) or a template that holds e; trInstance(…); a
 *                   wrapper of a log call; console.*; a file of a stays_english entry without rules
 */
const AGENT_ONLY_RULES = new Set(["reader-refusal", "unsettled-answer"]);
/** The log calls and the audit writers: what they record is English for the operator (rule log-text). */
const LOG_SINKS = /^(log\.(debug|info|warn|error)|audit|adminAudit|auditEvent|writeAudit|auditInTx|auditMaint|auditWorker|auditWorkerStrict|auditWorkerStrictMany)$/;
const logAllowedUsed = new Set();
const agentOnlyUsed = new Set();
const agentOnlyId = (file, text) => `${file}\u0000${text}`;
export function scanFile(ts, file, text, cfg, root = null) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const hits = {};
  const agentOnly = new Set((cfg.agent_only_texts ?? []).filter((x) => globRegExp(x.path).test(file)).flatMap((x) => x.texts ?? []));
  const sourceForm = (n) => (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : n.getText(sf));
  const add = (rule, nodes) => {
    if (agentOnly.size && AGENT_ONLY_RULES.has(rule)) nodes = nodes.filter((n) => {
      const form = sourceForm(n);
      if (!agentOnly.has(form)) return true;
      agentOnlyUsed.add(agentOnlyId(file, form));
      return false;
    });
    if (!nodes.length) return;
    (hits[rule] ??= []).push(...nodes.map((n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1));
  };
  const propOf = (obj, name) => obj.properties.find((p) => ts.isPropertyAssignment(p) && p.name && (p.name.text ?? p.name.getText(sf)) === name);
  const readinessFile = matches(file, cfg.readiness_files);
  const gateFile = matches(file, cfg.gate_files);
  const pageFile = matches(file, cfg.page_files);
  const refusalFile = matches(file, cfg.reader_refusal_files);
  const answerFile = matches(file, cfg.request_answer_files);
  const exempt = (cfg.setting_problem_exempt ?? []).filter((x) => globRegExp(x.path).test(file));
  const problemFile = matches(file, cfg.setting_problem_files) && !exempt.some((x) => !x.functions);
  const exemptFns = new Set(exempt.flatMap((x) => x.functions ?? []));
  const programOnly = (cfg.program_only_answers ?? []).map((x) => new RegExp(x.pattern));
  const answerText = (s) => isAnswerText(s) && !programOnly.some((r) => r.test(s));
  // a constant of this file passed by name: NAME, NAME.key or NAME[key] of a top-level const whose value is a literal or
  // an object of literals (an object read by a computed key counts with every text it holds)
  const consts = new Map();
  for (const st of sf.statements) if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) {
    let init = d.initializer;
    while (init && (ts.isAsExpression(init) || ts.isParenthesizedExpression(init) || ts.isSatisfiesExpression?.(init))) init = init.expression;
    if (init && ts.isIdentifier(d.name)) consts.set(d.name.text, init);
  }
  const allProse = (o) => o.properties.flatMap((p) => !ts.isPropertyAssignment(p) ? [] : ts.isObjectLiteralExpression(p.initializer) ? allProse(p.initializer) : proseIn(ts, p.initializer));
  const byName = (x) => {
    if (ts.isIdentifier(x)) { const v = consts.get(x.text); return v && !ts.isObjectLiteralExpression(v) && literalText(ts, v) !== null ? proseIn(ts, v) : []; }
    if ((ts.isPropertyAccessExpression(x) || ts.isElementAccessExpression(x)) && ts.isIdentifier(x.expression)) {
      const v = consts.get(x.expression.text);
      if (!v || !ts.isObjectLiteralExpression(v)) return [];
      if (ts.isPropertyAccessExpression(x)) { const p = propOf(v, x.name.text); return p && !ts.isObjectLiteralExpression(p.initializer) ? proseIn(ts, p.initializer) : []; }
      return allProse(v);
    }
    return [];
  };
  const textOf = (x) => { const lit = proseIn(ts, x); return lit.length ? lit : byName(x); };
  const refusalArgs = (args) => args.flatMap((a) => {
    let x = a;
    while (ts.isParenthesizedExpression(x) || ts.isAsExpression(x) || ts.isSatisfiesExpression?.(x)) x = x.expression;
    if (ts.isObjectLiteralExpression(x)) return x.properties.filter((p) => ts.isPropertyAssignment(p) && REFUSAL_FIELDS.has(p.name?.text ?? "")).flatMap((p) => textOf(p.initializer));
    return textOf(x);
  });
  // the invalid(…) arguments: the same reading as refusalArgs, with the one-word test and the program-only shapes
  // a constant of any scope of this file (the first of its name), and a constant imported by a relative path: its file's
  // top-level constant, read the same way (a literal, or the English of a table, t("en", …))
  const inner = new Map();
  if (answerFile) {
    const walkDecl = (n) => { if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && !consts.has(n.name.text) && !inner.has(n.name.text)) {
      let init = n.initializer;
      while (ts.isAsExpression(init) || ts.isParenthesizedExpression(init) || ts.isSatisfiesExpression?.(init)) init = init.expression;
      inner.set(n.name.text, init);
    } n.forEachChild(walkDecl); };
    walkDecl(sf);
    if (root) for (const st of sf.statements) if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier) && st.moduleSpecifier.text.startsWith(".")
      && st.importClause?.namedBindings && ts.isNamedImports(st.importClause.namedBindings)) {
      const target = path.join(root, path.dirname(file), st.moduleSpecifier.text).replace(/\.js$/, ".ts");
      if (!fs.existsSync(target) || !/\.tsx?$/.test(target)) continue;
      const other = ts.createSourceFile(target, fs.readFileSync(target, "utf8"), ts.ScriptTarget.Latest, true);
      const top = new Map();
      for (const s2 of other.statements) if (ts.isVariableStatement(s2)) for (const d of s2.declarationList.declarations) if (ts.isIdentifier(d.name) && d.initializer) top.set(d.name.text, d.initializer);
      for (const el of st.importClause.namedBindings.elements) {
        const v = top.get((el.propertyName ?? el.name).text);
        if (v && !consts.has(el.name.text) && !inner.has(el.name.text)) inner.set(el.name.text, { imported: v, sf: other });
      }
    }
  }
  const isEnglishOfTable = (v, src = sf) => ts.isCallExpression(v) && v.expression.getText(src) === "t" && v.arguments[0] && literalText(ts, v.arguments[0]) === "en";
  const answerOf = (x, wide) => {
    const lit = proseIn(ts, x, [], (t) => answerText(t));
    if (lit.length) return lit;
    if (wide && isEnglishOfTable(x)) return [x];
    if (wide && ts.isIdentifier(x) && !consts.has(x.text) && inner.has(x.text)) {
      const v = inner.get(x.text);
      if (v.imported) {
        const s0 = literalText(ts, v.imported);
        return isEnglishOfTable(v.imported, v.sf) || (s0 !== null && answerText(s0)) ? [x] : [];
      }
      if (isEnglishOfTable(v)) return [x];
      return literalText(ts, v) !== null ? proseIn(ts, v, [], (t) => answerText(t)) : [];
    }
    if (ts.isIdentifier(x)) {
      const v = consts.get(x.text);
      // the English of a table kept for tests (t("en", TABLE.key)) is English to whoever reads the answer
      if (v && ts.isCallExpression(v) && v.expression.getText(sf) === "t" && v.arguments[0] && literalText(ts, v.arguments[0]) === "en") return [x];
      return v && !ts.isObjectLiteralExpression(v) && literalText(ts, v) !== null ? proseIn(ts, v, [], (t) => answerText(t)) : [];
    }
    return byName(x).filter((n) => answerText(literalText(ts, n) ?? ""));
  };
  const answerArgs = (args, wide = false) => args.flatMap((a) => {
    let x = a;
    while (ts.isParenthesizedExpression(x) || ts.isAsExpression(x) || ts.isSatisfiesExpression?.(x)) x = x.expression;
    if (ts.isObjectLiteralExpression(x)) return x.properties.filter((p) => ts.isPropertyAssignment(p) && REFUSAL_FIELDS.has(p.name?.text ?? "")).flatMap((p) => answerOf(p.initializer, wide));
    return answerOf(x, wide);
  });
  // the wider reading: what reaches invalid(…) or new MemoryError(…) another way — a constant
  // of an inner scope or imported, t("en", …) inline, an alias, a wrapper, MemoryError itself. Its findings are the rule
  // unsettled-answer: a warning, an error of the release check, until each is a table text or its file is recorded in
  // stays_english with the reason only an agent or a program reads it
  const wideHits = [];
  const addWide = (nodes) => { for (const n of nodes) wideHits.push(n); };
  const jsonFields = (args) => args.flatMap((a) => {
    const out = [];
    const deep = (o) => { for (const p of o.properties) if (ts.isPropertyAssignment(p)) {
      if (ts.isObjectLiteralExpression(p.initializer)) deep(p.initializer);
      else if (REFUSAL_FIELDS.has(p.name?.text ?? "")) out.push(...textOf(p.initializer));
    } };
    if (ts.isObjectLiteralExpression(a)) deep(a);
    return out;
  });
  // setting-problem: the texts of a …Problem(s) function or variable, and of new SettingsTypeError(…)
  const PROBLEM_NAME = /[Pp]roblems?$/;
  const problemTexts = [];
  const problemWalk = (n, inside) => {
    if (ts.isCallExpression(n) && /^(tr|t|trInstance)$/.test(n.expression.getText(sf))) return;
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    const name = (ts.isFunctionDeclaration(n) || ts.isVariableDeclaration(n) || ts.isMethodDeclaration(n) || ts.isPropertyAssignment(n)) && n.name && ts.isIdentifier(n.name) ? n.name.text : null;
    if (name && exemptFns.has(name)) return;
    const here = inside || (name !== null && PROBLEM_NAME.test(name));
    if (ts.isNewExpression(n) && n.expression.getText(sf) === "SettingsTypeError") { for (const a of n.arguments ?? []) problemWalk(a, true); return; }
    if (here) {
      if (ts.isPropertyAssignment(n)) { problemWalk(n.initializer, true); return; }
      const lit = literalText(ts, n);
      // a token searched in a value ("BEGIN CERTIFICATE" in .includes(…)) is not a text anybody reads
      const token = ts.isCallExpression(n.parent) && n.parent.arguments[0] === n && ts.isPropertyAccessExpression(n.parent.expression)
        && /^(includes|startsWith|endsWith|indexOf|split|replace|replaceAll|match|test)$/.test(n.parent.expression.name.text);
      if (lit !== null) { if (isWords(lit) && !token) problemTexts.push(n); if (ts.isTemplateExpression(n)) n.templateSpans.forEach((x) => problemWalk(x.expression, true)); return; }
      if (ts.isIdentifier(n) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n)) {
        const v = consts.get(n.text);
        if (v && v !== n && literalText(ts, v) !== null && isWords(literalText(ts, v))) problemTexts.push(v);
      }
    }
    n.forEachChild((c) => problemWalk(c, here));
  };
  if (problemFile) { problemWalk(sf, false); add("setting-problem", [...new Set(problemTexts)]); }
  const wrappers = alertWrappers(ts, sf);
  // invalid(…) under another name: an alias (const bad = invalid) or a wrapper that hands one of its parameters to
  // invalid(…) or to new MemoryError(code, text) — its calls are read as invalid(…) calls, at that argument
  const answerSinks = new Map([["invalid", 0]]);
  if (answerFile) for (let round = 0; round < 3; round++) {
    const seek = (n) => {
      if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && ts.isIdentifier(n.initializer) && answerSinks.has(n.initializer.text))
        answerSinks.set(n.name.text, answerSinks.get(n.initializer.text));
      const fn = ts.isFunctionDeclaration(n) && n.name ? [n.name.text, n]
        : ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer)) ? [n.name.text, n.initializer] : null;
      if (fn && !answerSinks.has(fn[0])) {
        const params = fn[1].parameters.map((q) => (ts.isIdentifier(q.name) ? q.name.text : null));
        const find = (m) => {
          let arg = null;
          if (ts.isCallExpression(m) && answerSinks.has(m.expression.getText(sf))) arg = m.arguments[answerSinks.get(m.expression.getText(sf))];
          if (ts.isNewExpression(m) && m.expression.getText(sf) === "MemoryError") arg = m.arguments?.[1];
          if (arg && ts.isIdentifier(arg) && params.includes(arg.text)) return params.indexOf(arg.text);
          let r = -1; m.forEachChild((c) => { if (r < 0) { const k = find(c); if (k >= 0) r = k; } }); return r;
        };
        const k = fn[1].body ? find(fn[1].body) : -1;
        if (k >= 0) answerSinks.set(fn[0], k);
      }
      n.forEachChild(seek);
    };
    seek(sf);
  }
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const callee = node.expression.getText(sf);
      if (ALERT_SINKS.test(callee)) {
        for (const a of node.arguments) if (ts.isObjectLiteralExpression(a)) { const p = propOf(a, "summary"); if (p) add("alert-summary", proseIn(ts, p.initializer, [], isWords)); }
      }
      if (wrappers.has(callee) && node.arguments[wrappers.get(callee)]) add("alert-summary", proseIn(ts, node.arguments[wrappers.get(callee)], [], isWords));
      if (readinessFile && /^(ok|warn|fail|skip)$/.test(callee)) add("readiness", node.arguments.slice(1).flatMap((a) => proseIn(ts, a)));
      if (refusalFile && REFUSAL_SINKS.test(callee)) add("reader-refusal", refusalArgs(node.arguments));
      if (refusalFile && JSON_SINK.test(callee)) add("reader-refusal", jsonFields(node.arguments));
      if (answerFile && INVALID_SINK.test(callee)) {
        const narrow = answerArgs(node.arguments);
        add("request-answer", narrow);
        addWide(answerArgs(node.arguments, true).filter((n) => !narrow.includes(n)));
      } else if (answerFile && answerSinks.has(callee)) {
        const k = answerSinks.get(callee);
        addWide(answerArgs(node.arguments.slice(k, k + 1), true));
      }
    }
    if (answerFile && ts.isNewExpression(node) && node.expression.getText(sf) === "MemoryError" && node.arguments?.[1]) addWide(answerArgs([node.arguments[1]], true));
    if (refusalFile && ts.isNewExpression(node) && REFUSAL_SINKS.test(node.expression.getText(sf))) add("reader-refusal", refusalArgs(node.arguments ?? []));
    // e.message = "…": the text of a refusal written into an error after it was built
    if (refusalFile && ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken
      && ts.isPropertyAccessExpression(node.left) && node.left.name.text === "message") add("reader-refusal", refusalArgs([node.right]));
    if (pageFile && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node))) {
      const parent = node.parent;
      const header = ts.isPropertyAssignment(parent) && parent.initializer === node && /^[a-z]+(-[a-z]+)+$/.test(parent.name?.text ?? "");
      const skip = ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || (ts.isPropertyAssignment(parent) && parent.name === node) || header
        || (ts.isLiteralTypeNode?.(parent));
      if (!skip && isWords(pageVisible(literalText(ts, node)))) add("page-literal", [node]);
    }
    if (ts.isObjectLiteralExpression(node)) {
      if (propOf(node, "status")) { const p = propOf(node, "detail"); if (p) add("health-detail", proseIn(ts, p.initializer)); }
      // a check line (id, status, title) anywhere: the title is read on the Readiness page or in a health answer
      if (propOf(node, "status") && node.properties.some((p) => p.name && (p.name.text ?? p.name.getText(sf)) === "id")) { const p = propOf(node, "title"); if (p) add("check-title", proseIn(ts, p.initializer)); }
      if (gateFile) { const p = propOf(node, "title"); if (p) add("gate-title", proseIn(ts, p.initializer)); }
    }
    if (ts.isVariableStatement(node) && node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) {
      for (const d of node.declarationList.declarations) {
        let init = d.initializer;
        while (init && (ts.isAsExpression(init) || ts.isParenthesizedExpression(init) || ts.isSatisfiesExpression?.(init))) init = init.expression;
        if (init && ts.isObjectLiteralExpression(init)) {
          const found = [];
          // an object keyed by language ({ en: …, ru: … }) already carries its languages
          const byLanguage = (o) => ["en", "ru"].every((k) => propOf(o, k));
          const deep = (o) => { if (!byLanguage(o)) for (const p of o.properties) if (ts.isPropertyAssignment(p)) {
            if (ts.isObjectLiteralExpression(p.initializer)) deep(p.initializer); else found.push(...proseIn(ts, p.initializer));
          } };
          deep(init);
          if (found.length >= 5) add("flat-catalogue", found);
        }
      }
    }
    node.forEachChild(visit);
  };
  visit(sf);
  add("unsettled-answer", [...new Set(wideHits)]);
  // log-text: what a log call or an audit writer records of an error goes through logText(…) (shared/src/log-text.ts):
  // clientText(…), ….message and tr(…) inside their arguments are the words of a reader, never a log's
  const logAllowed = new Set((cfg.log_text_allowed ?? []).filter((x) => globRegExp(x.path).test(file)).map((x) => x.text));
  const logHits = [];
  const inLog = (n) => {
    if (ts.isCallExpression(n) && n.expression.getText(sf) === "logText") return;
    const callee = ts.isCallExpression(n) ? n.expression.getText(sf) : "";
    const hit = (ts.isCallExpression(n) && (callee === "clientText" || callee === "tr")) || (ts.isPropertyAccessExpression(n) && n.name.text === "message");
    if (hit) { if (logAllowed.has(n.getText(sf))) logAllowedUsed.add(`${file}\u0000${n.getText(sf)}`); else logHits.push(n); return; }
    n.forEachChild(inLog);
  };
  const logVisit = (n) => {
    if (ts.isCallExpression(n) && LOG_SINKS.test(n.expression.getText(sf))) { for (const a of n.arguments) inLog(a); return; }
    n.forEachChild(logVisit);
  };
  logVisit(sf);
  add("log-text", logHits);
  return hits;
}

/** The calls whose arguments the rule check-detail does not read: table renders, log text and log sinks. */
const DETAIL_SKIP_CALLS = /^(tr|t|trInstance|logText|withLocale)$/;
const DETAIL_TOKEN_METHODS = /^(includes|startsWith|endsWith|indexOf|split|replace|replaceAll|match|test|has|get|set|delete)$/;
const COMPARISON = /^(===|!==|==|!=|<|>|<=|>=|in|instanceof)$/;

/**
 * The rule check-detail for one producer file: the English texts inside the named functions (or every function and
 * constant of the file for "*") and inside what they use of the same file by name. Returns the literal nodes and the
 * names the file does not declare.
 */
export function checkDetailNodes(ts, file, text, functions) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const decls = new Map();
  const declare = (n) => {
    if ((ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n) || ts.isMethodDeclaration(n)) && n.name && ts.isIdentifier(n.name) && !decls.has(n.name.text)) decls.set(n.name.text, n);
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && !decls.has(n.name.text)) decls.set(n.name.text, n.initializer);
    n.forEachChild(declare);
  };
  declare(sf);
  const all = functions === "*" || (Array.isArray(functions) && functions.includes("*"));
  const wanted = all ? [] : functions;
  const missing = wanted.filter((f) => !decls.has(f));
  const seen = new Set(), out = [];
  const isText = (n) => ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n);
  const skipped = (n) => {
    const parent = n.parent;
    if (!parent) return false;
    if ((ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration?.(parent) || ts.isMethodDeclaration(parent)) && parent.name === n) return true;
    if (ts.isComputedPropertyName(parent)) return true;
    if (ts.isBinaryExpression(parent) && COMPARISON.test(parent.operatorToken.getText(sf))) return true;
    if (ts.isCaseClause(parent) && parent.expression === n) return true;
    if (ts.isElementAccessExpression(parent) && parent.argumentExpression === n) return true;
    if (ts.isCallExpression(parent) && parent.arguments.includes(n) && ts.isPropertyAccessExpression(parent.expression) && DETAIL_TOKEN_METHODS.test(parent.expression.name.text)) return true;
    return false;
  };
  const walk = (n) => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n) || ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n)) return;
    if (ts.isCallExpression(n)) {
      const callee = n.expression.getText(sf);
      if (DETAIL_SKIP_CALLS.test(callee) || LOG_SINKS.test(callee)) return;
    }
    if (isText(n)) {
      const lit = literalText(ts, n);
      if (lit !== null && isWords(lit) && !skipped(n)) out.push(n);
      if (!ts.isTemplateExpression(n)) return;
    }
    if (ts.isIdentifier(n) && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n) && !(ts.isPropertyAssignment(n.parent) && n.parent.name === n)) {
      const d = decls.get(n.text);
      if (d && !seen.has(n.text)) { seen.add(n.text); walk(d); }
    }
    n.forEachChild(walk);
  };
  if (all) for (const st of sf.statements) walk(st);
  else for (const f of wanted) if (decls.has(f) && !seen.has(f)) { seen.add(f); walk(decls.get(f)); }
  return { nodes: [...new Set(out)], missing, sf };
}

/** The findings of check-detail for every listed producer: file -> { "check-detail": [lines], … }. */
export function checkDetailFindings(root, cfg, ts = loadTypeScript()) {
  const counts = {};
  const allowed = cfg.check_detail_allowed ?? [];
  for (const x of allowed)
    if (typeof x.path !== "string" || typeof x.text !== "string" || typeof x.reason !== "string" || !x.reason.trim())
      throw new ToolError(`check_detail_allowed: each entry needs path, text and its reason (${JSON.stringify(x.path)})`);
  const used = new Set();
  for (const p of cfg.check_detail_producers ?? []) {
    if (typeof p.path !== "string" || !(p.functions === "*" || (Array.isArray(p.functions) && p.functions.length)))
      throw new ToolError(`check_detail_producers: each entry needs path and functions (${JSON.stringify(p.path)})`);
    const f = path.join(root, p.path);
    if (!fs.existsSync(f)) { (counts[p.path] ??= {})["check-detail-missing"] = [0]; continue; }
    const { nodes, missing, sf } = checkDetailNodes(ts, p.path, fs.readFileSync(f, "utf8"), p.functions);
    if (missing.length) (counts[p.path] ??= {})["check-detail-missing"] = missing.map(() => 0);
    const form = (n) => (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : n.getText(sf));
    const lines = [];
    for (const n of nodes) {
      // one allowance exempts one site: the first literal of its text, in the order of the file
      const i = allowed.findIndex((x, k) => !used.has(k) && x.path === p.path && x.text === form(n));
      if (i >= 0) { used.add(i); continue; }
      lines.push(sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1);
    }
    if (lines.length) ((counts[p.path] ??= {})["check-detail"] ??= []).push(...lines.sort((a, b) => a - b));
  }
  allowed.forEach((x, k) => { if (!used.has(k)) ((counts[x.path] ??= {})["check-detail-unused"] ??= []).push(0); });
  return counts;
}

/** The texts of a JSON catalogue by JSON pointer (RFC 6901): every prose string under the keys cfg names, $comment left out. */
export function jsonCatalogueTexts(root, entry) {
  const f = path.join(root, entry.file);
  const out = new Map();
  if (!fs.existsSync(f)) return out;
  const keys = new Set(entry.keys);
  const esc = (k) => k.replace(/~/g, "~0").replace(/\//g, "~1");
  const deep = (v, ptr, k) => {
    if (typeof v === "string") { if (keys.has(k) && isProse(v)) out.set(ptr, v); }
    else if (Array.isArray(v)) v.forEach((x, i) => deep(x, `${ptr}/${i}`, k));
    else if (v && typeof v === "object") for (const [kk, vv] of Object.entries(v)) if (kk !== "$comment") deep(vv, `${ptr}/${esc(kk)}`, kk);
  };
  deep(JSON.parse(fs.readFileSync(f, "utf8")), "", "");
  return out;
}

/** The overlay of a JSON catalogue in a language (contracts/locales/<lang>/<file name>): its texts by pointer. */
export function jsonOverlayFile(entry, lang) {
  return `contracts/locales/${lang}/${path.basename(entry.file)}`;
}
function jsonOverlay(root, entry, lang) {
  const f = path.join(root, jsonOverlayFile(entry, lang));
  if (!fs.existsSync(f)) return {};
  const texts = JSON.parse(fs.readFileSync(f, "utf8")).texts;
  return texts && typeof texts === "object" && !Array.isArray(texts) ? texts : {};
}

/** JSON catalogues: the texts with no Russian entry in their overlay — English only, like a table entry without ru. */
function scanJson(root, entry) {
  const ru = jsonOverlay(root, entry, "ru");
  let n = 0;
  for (const ptr of jsonCatalogueTexts(root, entry).keys()) if (typeof ru[ptr] !== "string" || ru[ptr] === "") n++;
  return n;
}

export function producerFindings(root, cfg) {
  const ts = loadTypeScript();
  const counts = {}; // file -> rule -> [lines]
  for (const x of cfg.agent_only_texts ?? [])
    if (typeof x.path !== "string" || !Array.isArray(x.texts) || !x.texts.length || typeof x.reason !== "string" || !x.reason.trim())
      throw new ToolError(`agent_only_texts: each entry needs path, texts and its reason (${JSON.stringify(x.path)})`);
  agentOnlyUsed.clear();
  for (const x of cfg.log_text_allowed ?? [])
    if (typeof x.path !== "string" || typeof x.text !== "string" || typeof x.reason !== "string" || !x.reason.trim())
      throw new ToolError(`log_text_allowed: each entry needs path, text and its reason (${JSON.stringify(x.path)})`);
  logAllowedUsed.clear();
  for (const file of sourceFiles(root)) {
    // a stays_english entry with "rules" exempts the file from those rules only; without it, from every rule
    const stays = (cfg.stays_english ?? []).filter((s) => matches(file, [s.path]));
    if (stays.some((s) => !Array.isArray(s.rules))) continue;
    const hits = scanFile(ts, file, fs.readFileSync(path.join(root, file), "utf8"), cfg, root);
    for (const s of stays) for (const r of s.rules) delete hits[r];
    if (Object.keys(hits).length) counts[file] = hits;
  }
  // a listed agent-only text no refusal of its file carries any more: the list says something the code does not
  for (const x of cfg.agent_only_texts ?? []) {
    const unused = x.texts.filter((t) => ![...agentOnlyUsed].some((id) => id.endsWith(`\u0000${t}`) && globRegExp(x.path).test(id.slice(0, id.indexOf("\u0000")))));
    if (unused.length) (counts[x.path] ??= {})["agent-only-unused"] = unused.map(() => 0);
  }
  // an allowed log site the file no longer has
  for (const x of cfg.log_text_allowed ?? [])
    if (!logAllowedUsed.has(`${x.path}\u0000${x.text}`)) (counts[x.path] ??= {})["log-text-unused"] = [0];
  for (const [file, rules] of Object.entries(checkDetailFindings(root, cfg, ts))) Object.assign((counts[file] ??= {}), rules);
  for (const j of cfg.json_catalogues ?? []) {
    const n = scanJson(root, j);
    if (n) counts[j.file] = { "flat-catalogue": Array(n).fill(0) };
  }
  return counts;
}

/** Compares the counts with the allowance of sources.json ("pending": {file: {rule: n}}). */
export function compareWithPending(counts, pending) {
  const errors = [], lower = [], unsettled = [];
  const files = new Set([...Object.keys(counts), ...Object.keys(pending ?? {})]);
  for (const file of [...files].sort()) {
    const have = counts[file] ?? {};
    const allowed = pending?.[file] ?? {};
    for (const rule of new Set([...Object.keys(have), ...Object.keys(allowed)])) {
      const n = have[rule]?.length ?? 0, a = allowed[rule] ?? 0;
      if (rule === "unsettled-answer") { if (n) unsettled.push({ file, rule, n, lines: have[rule].filter(Boolean) }); continue; }
      if (n > a) errors.push({ file, rule, n, allowed: a, lines: have[rule].filter(Boolean) });
      else if (n < a) lower.push({ file, rule, n, allowed: a });
    }
  }
  return { errors, lower, unsettled };
}

// ---------- waiting texts ----------

const norm = (s) => s.replace(/\s+/g, " ").trim();

const DOTTED = /\b[a-z0-9_]+(?:\.[a-z0-9_]+)+\b/g;
/** A setting key with its value ("observability.audit_ship_mode = off"): the same in every language, not a text to translate. */
export function settingExpression(source) {
  const t = source.replace(/^["'`]|["'`]$/g, "").replace(/\{[^{}]*\}/g, " ");
  if (!new RegExp(DOTTED.source).test(t)) return false;
  const rest = t.replace(DOTTED, " ").match(/[A-Za-z]+/g) ?? [];
  return rest.length <= 1 && rest.every((w) => /^[a-z_]+$/.test(w));
}

/** Entries of the server tables (defineMessages(ns, {key: {en, ru}})) whose ru is the English text. */
export function tableStaging(root, cfg) {
  const ts = loadTypeScript();
  const out = [];
  for (const dir of cfg.table_dirs ?? []) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    for (const name of fs.readdirSync(abs).filter((n) => n.endsWith(".ts") && !/\.(gen|d)\.ts$/.test(n) && n !== "define.ts").sort()) {
      const file = `${dir}/${name}`;
      const sf = ts.createSourceFile(file, fs.readFileSync(path.join(abs, name), "utf8"), ts.ScriptTarget.Latest, true);
      const visit = (node) => {
        if (ts.isCallExpression(node) && node.expression.getText(sf) === "defineMessages" && node.arguments[1] && ts.isObjectLiteralExpression(node.arguments[1])) {
          for (const p of node.arguments[1].properties) {
            if (!ts.isPropertyAssignment(p) || !ts.isObjectLiteralExpression(p.initializer)) continue;
            const get = (k) => p.initializer.properties.find((q) => ts.isPropertyAssignment(q) && (q.name.text ?? q.name.getText(sf)) === k)?.initializer;
            const en = get("en"), ru = get("ru");
            if (!en || !ru) continue;
            const enText = norm(en.getText(sf));
            // a plural entry is a copy when every Russian form is one of the English forms
            const strings = (n) => { const acc = []; const v = (x) => { const t = literalText(ts, x); if (t !== null) acc.push(t); else x.forEachChild(v); }; v(n); return acc; };
            const enForms = new Set(strings(en)), ruForms = strings(ru);
            const copy = enText === norm(ru.getText(sf)) || (ruForms.length > 0 && ruForms.every((t) => enForms.has(t)));
            if (copy && !settingExpression(enText) && /[A-Za-z]/.test(enText.replace(/\{[^{}]*\}/g, ""))) out.push({ file, key: p.name.text ?? p.name.getText(sf) });
          }
        } else node.forEachChild(visit);
      };
      visit(sf);
    }
  }
  return out;
}

/** Keys of every server table and of its overlay per language: what no overlay gives yet. */
export function overlayGaps(root, cfg, langs) {
  const ts = loadTypeScript();
  const out = [];
  const keysOf = (file, call) => {
    if (!fs.existsSync(file)) return null;
    const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    let keys = null;
    const visit = (node) => {
      if (keys) return;
      if (ts.isCallExpression(node)) {
        const arg = node.arguments[call === "defineMessages" ? 1 : 0];
        const isIt = call === "defineMessages" ? node.expression.getText(sf) === "defineMessages" : ts.isCallExpression(node.expression) && /overlay/.test(node.expression.getText(sf));
        if (isIt && arg && ts.isObjectLiteralExpression(arg)) { keys = arg.properties.filter((p) => p.name).map((p) => p.name.text ?? p.name.getText(sf)); return; }
      }
      node.forEachChild(visit);
    };
    visit(sf);
    return keys;
  };
  for (const dir of cfg.table_dirs ?? []) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    for (const name of fs.readdirSync(abs).filter((n) => n.endsWith(".ts") && !/\.(gen|d)\.ts$/.test(n) && n !== "define.ts").sort()) {
      const keys = keysOf(path.join(abs, name), "defineMessages");
      if (!keys) continue;
      for (const l of langs) {
        const have = new Set(keysOf(path.join(abs, l, name), "overlay") ?? []);
        const missing = keys.filter((k) => !have.has(k));
        if (missing.length) out.push({ file: `${dir}/${name}`, lang: l, missing: missing.length, of: keys.length });
      }
    }
  }
  return out;
}

/**
 * Keys of the settings registry (contracts/settings/registry.json) that no description table
 * (packages/shared/src/messages/settings-<category>.ts) describes: the panel would show the database's English text in
 * every language. Always an error.
 */
export function settingDescriptionGaps(root) {
  const reg = path.join(root, "contracts/settings/registry.json");
  if (!fs.existsSync(reg)) return [];
  const ts = loadTypeScript();
  const dir = path.join(root, "packages/shared/src/messages");
  const described = new Map();
  const keysOf = (category) => {
    if (described.has(category)) return described.get(category);
    const file = path.join(dir, `settings-${category}.ts`);
    const keys = new Set();
    if (fs.existsSync(file)) {
      const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
      const visit = (node) => {
        if (ts.isCallExpression(node) && node.expression.getText(sf) === "defineMessages" && node.arguments[1] && ts.isObjectLiteralExpression(node.arguments[1])) {
          for (const p of node.arguments[1].properties) if (p.name) keys.add(p.name.text ?? p.name.getText(sf));
        } else node.forEachChild(visit);
      };
      visit(sf);
    }
    described.set(category, keys);
    return keys;
  };
  return Object.keys(JSON.parse(fs.readFileSync(reg, "utf8")).keys ?? {}).sort().filter((k) => {
    const dot = k.indexOf(".");
    return !keysOf(k.slice(0, dot)).has(k.slice(dot + 1));
  });
}

/** Codes of the code catalogues without a text in a language (contracts/locales/<lang>/), field by field. */
export function codeGaps(root, cfg, langs) {
  const out = [];
  for (const c of cfg.code_catalogues ?? []) {
    const f = path.join(root, c.file);
    if (!fs.existsSync(f)) continue;
    const codes = [];
    const deep = (v) => {
      if (Array.isArray(v)) v.forEach(deep);
      else if (v && typeof v === "object") { if (typeof v.code === "string" && c.fields.some((k) => typeof v[k] === "string")) codes.push(v); else Object.values(v).forEach(deep); }
    };
    deep(JSON.parse(fs.readFileSync(f, "utf8")));
    for (const l of langs) {
      const of = path.join(root, "contracts/locales", l, path.basename(c.file));
      const have = fs.existsSync(of) ? JSON.parse(fs.readFileSync(of, "utf8")).codes ?? {} : {};
      const missing = codes.filter((x) => c.fields.some((k) => typeof x[k] === "string" && !(typeof have[x.code]?.[k] === "string" && have[x.code][k] !== ""))).map((x) => x.code);
      if (missing.length) out.push({ file: c.file, lang: l, missing: missing.length, of: codes.length, codes: missing });
    }
  }
  return out;
}

/** JSON catalogue texts waiting for a translator: Russian entries equal to English, and per other language the texts its overlay lacks. */
export function jsonGaps(root, cfg, langs) {
  const ruEqual = [], missing = [];
  for (const j of cfg.json_catalogues ?? []) {
    const texts = jsonCatalogueTexts(root, j);
    if (!texts.size) continue;
    const ru = jsonOverlay(root, j, "ru");
    for (const [ptr, en] of texts) if (norm(ru[ptr] ?? "") === norm(en) && !settingExpression(en)) ruEqual.push({ file: jsonOverlayFile(j, "ru"), key: ptr });
    for (const l of langs.filter((x) => x !== "ru")) {
      const own = jsonOverlay(root, j, l);
      const lack = [...texts.keys()].filter((ptr) => typeof own[ptr] !== "string" || own[ptr] === "");
      if (lack.length) missing.push({ file: j.file, lang: l, missing: lack.length, of: texts.size });
    }
  }
  return { ruEqual, missing };
}

/** Interface areas (a folder of packages/admin/src/messages with en.ts) that have no file for a registry language: shown in English there. */
export function areaFileGaps(root, langs) {
  const dir = path.join(root, "packages/admin/src/messages");
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const area of fs.readdirSync(dir).sort()) {
    const d = path.join(dir, area);
    if (!fs.statSync(d).isDirectory() || !fs.existsSync(path.join(d, "en.ts"))) continue;
    for (const l of langs) if (!fs.existsSync(path.join(d, `${l}.ts`))) out.push({ file: `packages/admin/src/messages/${area}`, lang: l });
  }
  return out;
}

/** A language file of an area counts as not translated yet when at least this share of its texts equals the English. */
export const MOSTLY_ENGLISH = 0.5;

/**
 * Interface areas whose language file is not translated yet, and its texts equal to English: a file carrying the staging
 * marker, and — marker or no marker — a file in which at least half of the texts equal the English (MOSTLY_ENGLISH). In a
 * translated file a few texts equal to English (a product name, a code, a word that is the same) stay warnings of
 * check-catalogs.
 */
export async function areaStaging(root) {
  const dir = path.join(root, "packages/admin/src/messages");
  if (!fs.existsSync(dir)) return { areas: [], texts: [] };
  const marked = [], langs = new Set();
  for (const area of fs.readdirSync(dir).sort()) {
    const d = path.join(dir, area);
    if (!fs.statSync(d).isDirectory()) continue;
    for (const f of fs.readdirSync(d).filter((n) => /^[a-z]{2,3}\.ts$/.test(n) && n !== "en.ts" && n !== "index.ts")) {
      langs.add(f.slice(0, -3));
      if (fs.readFileSync(path.join(d, f), "utf8").startsWith(STAGING_MARKER)) marked.push({ area, lang: f.slice(0, -3) });
    }
  }
  if (!langs.size) return { areas: [], texts: [] };
  const { checkCatalogs } = await import("./check-catalogs.mjs");
  const texts = [], areas = [...marked];
  for (const lang of [...langs].sort()) {
    const res = await checkCatalogs({ dir, lang: [lang], area: null, allow: null, registry: false });
    const same = new Map();
    for (const i of res.issues) if (i.rule === "same-as-english") (same.get(i.area) ?? same.set(i.area, []).get(i.area)).push(i.key);
    for (const [area, keys] of [...same].sort()) {
      const isMarked = marked.some((m) => m.area === area && m.lang === lang);
      const mostly = !isMarked && keys.length / Math.max(1, res.enTexts?.[area] ?? keys.length) >= MOSTLY_ENGLISH;
      if (mostly) areas.push({ area, lang, mostly: true });
      if (isMarked || mostly) for (const key of keys) texts.push({ file: `packages/admin/src/messages/${area}/${lang}.ts`, key });
    }
  }
  return { areas, texts };
}

/** Empty texts: an entry of a server table, a table overlay or an interface area whose text is "" in any language. A
 *  producer that decides by a text being non-empty would accept what it should refuse; the release check refuses them. */
export function emptyTexts(root, cfg) {
  const out = [];
  const files = [];
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f); else if (/\.(ts|mts)$/.test(e.name)) files.push(f);
    }
  };
  for (const dir of cfg.table_dirs ?? []) walk(path.join(root, dir));
  walk(path.join(root, "packages/admin/src/messages"));
  for (const f of files) {
    const lines = fs.readFileSync(f, "utf8").split("\n");
    lines.forEach((l, i) => { if (/^\s*(?:"[^"]+"|[A-Za-z_$][\w$]*):\s*(?:""|''|``),?\s*$/.test(l)) out.push({ file: path.relative(root, f), line: i + 1 }); });
  }
  return out;
}

// ---------- run ----------

export function loadConfig(file) {
  if (!fs.existsSync(file)) throw new ToolError(`no config ${file}`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function registryLanguages(root) {
  const f = path.join(root, "contracts/i18n/languages.json");
  if (!fs.existsSync(f)) return ["ru"];
  return JSON.parse(fs.readFileSync(f, "utf8")).languages.map((l) => l.code).filter((c) => c !== "en");
}

export async function checkSources(opts) {
  const cfg = loadConfig(opts.config);
  const langs = registryLanguages(opts.root);
  const counts = producerFindings(opts.root, cfg);
  const { errors, lower, unsettled } = compareWithPending(counts, cfg.pending);
  const tables = tableStaging(opts.root, cfg);
  const areas = await areaStaging(opts.root);
  const areaFiles = areaFileGaps(opts.root, langs);
  const overlays = overlayGaps(opts.root, cfg, langs.filter((l) => l !== "ru"));
  const codes = codeGaps(opts.root, cfg, langs);
  const json = jsonGaps(opts.root, cfg, langs);
  const undescribed = settingDescriptionGaps(opts.root);
  const empty = emptyTexts(opts.root, cfg);
  return { cfg, counts, errors, lower, unsettled, tables, areas, areaFiles, overlays, codes, json, undescribed, empty };
}

export function report(res, opts) {
  const lines = [];
  const waitLevel = opts.release ? "error" : "warning";
  for (const e of res.errors) {
    lines.push(`error\t${e.rule}\t${e.file}\t${e.n} English texts, ${e.allowed} allowed${e.lines.length ? `; lines ${e.lines.slice(0, 12).join(", ")}${e.lines.length > 12 ? ", …" : ""}` : ""}`);
  }
  for (const k of res.undescribed ?? []) lines.push(`error\tno-setting-description\tpackages/shared/src/messages/settings-${k.split(".")[0]}.ts\t${k}`);
  for (const u of res.unsettled ?? []) lines.push(`${waitLevel}\tunsettled-answer\t${u.file}\t${u.n} English texts reach invalid(…) or MemoryError another way; lines ${u.lines.slice(0, 12).join(", ")}${u.lines.length > 12 ? ", …" : ""}`);
  for (const l of res.lower) lines.push(`note\t${l.rule}\t${l.file}\t${l.n} English texts, ${l.allowed} allowed: lower the number (--tighten)`);
  for (const t of res.tables) lines.push(`${waitLevel}\tru-equals-en\t${t.file}\t${t.key}`);
  for (const t of res.areas.texts) lines.push(`${waitLevel}\tru-equals-en\t${t.file}\t${t.key}`);
  for (const o of res.overlays) lines.push(`${waitLevel}\tno-overlay\t${o.file}\t${o.lang}: ${o.missing} of ${o.of} keys`);
  for (const c of res.codes) lines.push(`${waitLevel}\tno-code-text\t${c.file}\t${c.lang}: ${c.missing} of ${c.of} codes${c.missing <= 8 ? ` (${c.codes.join(", ")})` : ""}`);
  const json = res.json ?? { ruEqual: [], missing: [] };
  for (const t of json.ruEqual) lines.push(`${waitLevel}\tru-equals-en\t${t.file}\t${t.key}`);
  for (const m of json.missing) lines.push(`${waitLevel}\tno-json-text\t${m.file}\t${m.lang}: ${m.missing} of ${m.of} texts`);
  for (const e of res.empty ?? []) lines.push(`${waitLevel}\tempty-text\t${e.file}\tline ${e.line}`);
  const areaFiles = res.areaFiles ?? [];
  for (const a of areaFiles) lines.push(`${waitLevel}\tno-area-file\t${a.file}\t${a.lang}`);
  const unsettledTotal = (res.unsettled ?? []).reduce((a, u) => a + u.n, 0);
  const waiting = (res.unsettled ?? []).length + (res.empty ?? []).length + res.tables.length + res.areas.texts.length + res.overlays.length + res.codes.length + json.ruEqual.length + json.missing.length + areaFiles.length;
  const pendingTotal = Object.values(res.cfg.pending ?? {}).reduce((s, r) => s + Object.values(r).reduce((a, b) => a + b, 0), 0);
  const summary = [
    `check-sources: ${res.errors.length} producer errors, ${(res.undescribed ?? []).length} settings without a description; English texts still allowed by sources.json: ${pendingTotal} in ${Object.keys(res.cfg.pending ?? {}).length} files`,
    `  waiting for a translator (${waitLevel}s): ${res.tables.length} server table entries, ${res.areas.texts.length} interface texts and ${json.ruEqual.length} JSON catalogue texts with ru equal to en, `
      + `${res.overlays.length} table overlays, ${res.codes.length} code catalogues and ${json.missing.length} JSON catalogues incomplete, ${areaFiles.length} interface area files missing`,
    `  answers not settled (${waitLevel}s): ${unsettledTotal} English texts in ${(res.unsettled ?? []).length} route files reach invalid(…) or MemoryError other than as a literal`,
  ];
  return { lines, summary, failed: res.errors.length > 0 || (res.undescribed ?? []).length > 0 || (opts.release && waiting > 0) };
}

/** Rewrites the allowance of sources.json down to the counts found (never up). */
export function tighten(file, cfg, res) {
  for (const l of res.lower) {
    if (l.n === 0) delete cfg.pending[l.file][l.rule];
    else cfg.pending[l.file][l.rule] = l.n;
    if (!Object.keys(cfg.pending[l.file]).length) delete cfg.pending[l.file];
  }
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + "\n");
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      process.stdout.write(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 14).map((l) => l.replace(/^\/\/ ?/, "")).join("\n") + "\n");
      return;
    }
    const res = await checkSources(opts);
    const r = report(res, opts);
    const shown = opts.quiet ? r.lines.filter((l) => l.startsWith("error")) : opts.list ? r.lines : r.lines.filter((l) => !l.startsWith("note"));
    for (const l of shown) process.stdout.write(l + "\n");
    process.stderr.write(r.summary.join("\n") + "\n");
    if (opts.tighten && res.lower.length) { tighten(opts.config, res.cfg, res); process.stderr.write(`check-sources: ${res.lower.length} allowances lowered in ${opts.config}\n`); }
    process.exitCode = r.failed ? 1 : 0;
  } catch (e) {
    process.stderr.write(`check-sources: ${e instanceof ToolError ? e.message : e.stack}\n`);
    process.exitCode = 2;
  }
}

if ((() => { try { return fs.realpathSync(process.argv[1] ?? "") === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } })()) await main();
