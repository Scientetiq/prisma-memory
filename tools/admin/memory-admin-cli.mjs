#!/usr/bin/env node
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REASONS = ["keys_lost", "sso_down", "directory_down", "incident", "drill"];
/** Format of a provisioning file (POST /cli/provision): settings only. */
export const PROVISION_FORMAT = "prisma-provision/1";
/** The format that also declares objects (people, services, service keys, connectors, spaces, role grants). */
export const PROVISION_FORMAT_2 = "prisma-provision/2";

/** Parse CSV text (RFC 4180: quoted fields, doubled quotes, line breaks inside quotes) into rows of cells. */
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  const src = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c !== "")) rows.push(row);
  return rows;
}

/**
 * The people rows of a CSV file: the first row names the columns (login and display_name are required; `active` is
 * true or false; a column `attrs.<name>` goes into attrs; every other column is sent under its own name). Empty cells
 * are left out. Throws an Error whose message names the problem.
 */
export function peopleFromCsv(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error("the people file needs a header row and at least one person");
  const header = rows[0].map((h) => h.trim());
  if (!header.includes("login") || !header.includes("display_name")) throw new Error("the people file needs the columns login and display_name");
  if (header.some((h) => !/^(attrs\.)?[a-z][a-z0-9_]{0,63}$/.test(h)) || new Set(header).size !== header.length) throw new Error("the people file has an unnamed, repeated or badly named column");
  return rows.slice(1).map((cells, n) => {
    const person = {};
    for (const [i, name] of header.entries()) {
      const value = (cells[i] ?? "").trim();
      if (value === "") continue;
      if (name === "active") {
        if (value !== "true" && value !== "false") throw new Error(`row ${n + 2}: active is true or false`);
        person.active = value === "true";
      } else if (name.startsWith("attrs.")) { person.attrs = { ...(person.attrs ?? {}), [name.slice(6)]: value === "true" ? true : value === "false" ? false : value }; }
      else person[name] = value;
    }
    if (!person.login) throw new Error(`row ${n + 2}: login is empty`);
    return person;
  });
}

/**
 * The objects of a prisma-provision/2 file as the gateway takes them: a people object given as CSV gets its rows here.
 * The CSV is either text inside the file ({"object": "people", "csv": "login,display_name\n…"} — the form that works
 * through standard input, so also through the wrapper of a container install) or a file
 * ({"object": "people", "file": "people.csv"} — a plain file name in the folder of the provisioning file, where this
 * program can read that folder). `readFile(name)` reads it; null when the provisioning file came from standard input.
 */
export function resolveObjects(objects, readFile) {
  return objects.map((o, n) => {
    if (!o || typeof o !== "object" || Array.isArray(o) || o.object !== "people" || (o.file === undefined && o.csv === undefined)) return o;
    if (o.csv !== undefined) {
      if (typeof o.csv !== "string" || o.csv.length > 5_000_000) throw new Error(`object ${n + 1} (people): csv is the text of a CSV file (at most 5 MB)`);
      if (o.people !== undefined || o.file !== undefined) throw new Error(`object ${n + 1} (people): give one of csv, file and people`);
      try { return { object: "people", people: peopleFromCsv(o.csv) }; } catch (e) { throw new Error(`object ${n + 1} (people), csv: ${e.message}`); }
    }
    if (typeof o.file !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,120}\.csv$/.test(o.file)) throw new Error(`object ${n + 1} (people): file is the name of a .csv file next to the provisioning file, without a folder`);
    if (o.people !== undefined) throw new Error(`object ${n + 1} (people): give either file or people, not both`);
    if (!readFile) throw new Error(`object ${n + 1} (people): a people file needs a provisioning file on disk, not standard input`);
    let text;
    try { text = readFile(o.file); } catch { throw new Error(`object ${n + 1} (people): cannot read ${o.file} next to the provisioning file`); }
    try { return { object: "people", people: peopleFromCsv(text) }; } catch (e) { throw new Error(`object ${n + 1} (people), ${o.file}: ${e.message}`); }
  });
}

/** One stderr line about a provisioning answer: counts and the kept keys with their reasons (names only, no values). */
export function provisionSummary(report) {
  if (!report || typeof report !== "object" || !Array.isArray(report.written)) return null;
  const kept = Array.isArray(report.kept) ? report.kept : [];
  const via = Array.isArray(report.through_recovery) ? report.through_recovery.length : 0;
  const head = `${report.dry_run ? "Dry run, nothing written — would write" : "Written"}: ${report.written.length}${via ? ` (${via} through the checks of recover set)` : ""}; kept: ${kept.length}`;
  const lifted = Array.isArray(report.setup_mode) && report.setup_mode.length ? `; accepted because setup mode is open: ${report.setup_mode.join(", ")}` : "";
  const objects = Array.isArray(report.objects) && report.objects.length
    ? `\nObjects: ${report.objects.map((o) => `${o.object} ${o.key} — ${String(o.result).replace("_", " ")}${o.object === "people" ? ` (new ${o.created ?? 0}, existing ${o.kept ?? 0})` : ""}${o.setup_mode ? " [setup mode]" : ""}`).join("; ")}` : "";
  return `${kept.length ? `${head} — ${kept.map((k) => `${k.key} (${k.reason})`).join(", ")}` : head}${lifted}${objects}`;
}
/** Why the command line does not open setup mode. */
export const SETUP_MODE_OPEN_REFUSAL = "setup mode is not opened from the command line: a memory administrator in a personal session opens it in the admin panel (Security mode page)";

/** One stderr line about the setup-mode state (GET /cli/setup-mode, POST /cli/setup-mode/close). */
export function setupModeSummary(state) {
  if (!state || typeof state !== "object" || typeof state.open !== "boolean") return null;
  const head = state.closed === true ? "Setup mode closed now. " : state.closed === false ? "Nothing to close. " : "";
  if (state.open) return `${head}Setup mode is OPEN until ${state.until}: the system key and provisioning may change what otherwise only a person in a personal session changes. Close it when setup is finished: setup-mode close`;
  if (!state.closed_by?.kind && !state.opened_by?.kind) return `${head}Setup mode has not been opened yet: it opens for 72 hours when the first administrator is created`;
  const by = state.closed_by?.kind ? ` (closed: ${state.closed_by.kind}${state.closed_at ? `, ${state.closed_at}` : ""})` : "";
  const key = typeof state.fingerprint === "string" ? `. The system key was replaced (${state.fingerprint}); every earlier copy of it no longer works` : "";
  return `${head}Setup mode is closed${by}${key}`;
}
const ANCHOR_FILE = /^(anchor-signers\.pub|trust-anchors(-inner)?\.json(\.sig\.\d{1,3})?)$/;

export function socketPath(env = process.env) {
  if (env.MEMORY_CLI_SOCKET) return env.MEMORY_CLI_SOCKET;
  if (env.XDG_RUNTIME_DIR) {
    const p = join(env.XDG_RUNTIME_DIR, "memory-cli", "cli.sock");
    if (existsSync(p)) return p;
  }
  const home = env.MEMORY_HOME || join(env.HOME || homedir(), "memory");
  const compose = join(home, "run", "cli", "cli.sock");
  if (existsSync(compose)) return compose;
  return "/run/memory-cli/cli.sock";
}

export const GATEWAY_UID = 61004;

export function socketOwnerProblem(socket, env = process.env) {
  const home = env.MEMORY_HOME || join(env.HOME || homedir(), "memory");
  const real = (p) => { try { return realpathSync(p); } catch { return resolve(p); } };
  if (real(dirname(socket)) !== real(join(home, "run", "cli"))) return null;
  let st;
  try { st = lstatSync(socket); } catch { return null; }
  const want = env.MEMORY_CLI_SOCKET_UID !== undefined && env.MEMORY_CLI_SOCKET_UID !== "" ? Number(env.MEMORY_CLI_SOCKET_UID) : GATEWAY_UID;
  if (!st.isSocket()) return `${socket} is not a socket: the command line does not connect (was the gateway socket replaced?)`;
  if (st.uid !== want) return `socket ${socket} is owned by uid ${st.uid}, not by the gateway (uid ${want}): the command line does not connect, as something other than the gateway may have replaced the socket; check the folder ${dirname(socket)} and restart the gateway`;
  return null;
}

export function edgeFloorLine(edge) {
  if (!edge || typeof edge !== "object") return null;
  if (edge.status === "applied") return `Edge anchors: the second-factor boundary is written, document number ${edge.serial}`;
  if (edge.status === "same") return `Edge anchors: document number ${edge.serial} is already written, the boundary is unchanged`;
  if (edge.status === "none") return "Edge anchors: the gateway's anchor folder holds no edge document (or the database is too old for edge anchors), the boundary is unchanged";
  if (edge.status === "failed") return `ERROR: the edge anchors are refused (${edge.code ?? "?"}): the second-factor boundary is not written from them, the previous anchors_applied row of kind edge stays in force; details are in the alert anchors_rejected`;
  return `Edge anchors: unknown outcome (${String(edge.status).slice(0, 40)})`;
}

export function call(socket, method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const req = request({ socketPath: socket, method, path, headers: { ...headers, ...(data ? { "content-type": "application/json", "content-length": data.length } : {}) } }, (res) => {
      const chunks = [];
      res.on("error", reject); // an answer that breaks off behind its headers
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        let parsed = text;
        try { parsed = text ? JSON.parse(text) : null; } catch { }
        resolve({ status: res.statusCode ?? 0, body: parsed, headers: res.headers });
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

export function promptHidden(questions, { input = process.stdin, output = process.stderr } = {}) {
  return new Promise((resolve, reject) => {
    const answers = [];
    const rl = createInterface({ input, output, terminal: Boolean(input.isTTY) });
    rl._writeToOutput = (s) => { if (s.includes("\n") || s.includes("\r")) output.write("\n"); };
    output.write(questions[0]);
    rl.on("line", (line) => {
      answers.push(line);
      if (answers.length < questions.length) output.write(questions[answers.length]);
      else rl.close();
    });
    rl.once("close", () => (answers.length === questions.length ? resolve(answers) : reject(new Error("input closed"))));
  });
}

export function anchorFiles(dir, { withRoot = true } = {}) {
  const files = {};
  for (const name of readdirSync(dir)) if (ANCHOR_FILE.test(name) && (withRoot || name !== "anchor-signers.pub")) files[name] = readFileSync(join(dir, name), "utf8");
  return files;
}

export function readAll(input) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    input.on("data", (c) => chunks.push(Buffer.from(c)));
    input.once("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    input.once("error", reject);
  });
}

const EDGE_SWITCHES = ["export", "sign_in", "writing"];
const plainLine = (v) => String(v ?? "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
/**
 * The lines of a 200 answer of POST /cli/edge (memory-admin edge on): the first line always, exactly
 * "external: export=on|off sign_in=on|off writing=on|off directory=yes|no links=<total>"; then "opened: <switches>"
 * when something opened; then "advice:" and its items as "  - <text> [<code>]" when the answer carries advice (what
 * opened although weaker than the product recommends; never a value); then "waiting for a required second factor:
 * <titles>" when the answer names client kinds whose company address waits for a required second factor
 * (links.waiting); then per closed switch "not open: <switch>" and its reasons as "  - <text> [<code>]", the
 * same line once per switch. A check (`check`: --check was given, or the answer is a dry run): "would open:" in place
 * of "opened:", and the last line "check only: nothing was changed".
 * Only these fields are printed: no link code, address or id reaches the output.
 */
export function edgeOnLines(body, { check = false } = {}) {
  const b = body && typeof body === "object" ? body : {};
  const dry = check === true || b.dry_run === true;
  const st = b.state && typeof b.state === "object" ? b.state : {};
  const onOff = (k) => (st[k] === true ? "on" : "off");
  const total = Number.isInteger(b.links?.total) ? b.links.total : 0;
  const lines = [`external: export=${onOff("export")} sign_in=${onOff("sign_in")} writing=${onOff("writing")} directory=${b.directory === true ? "yes" : "no"} links=${total}`];
  const opened = (Array.isArray(b.opened) ? b.opened : []).filter((x) => EDGE_SWITCHES.includes(x));
  if (opened.length) lines.push(`${dry ? "would open" : "opened"}: ${opened.join(" ")}`);
  const advice = Array.isArray(b.advice) ? b.advice : [];
  if (advice.length) {
    lines.push("advice:");
    const said = new Set();
    for (const a of advice) {
      const code = plainLine(a?.code).replace(/[^a-z0-9_]/g, "") || "unknown";
      const line = `  - ${plainLine(a?.text) || code} [${code}]`;
      if (said.has(line)) continue;
      said.add(line);
      lines.push(line);
    }
  }
  // the client kinds whose company address is made only once the second-factor mode in force is required
  const waiting = (Array.isArray(b.links?.waiting) ? b.links.waiting : []).filter((t) => typeof t === "string").map((t) => plainLine(t).slice(0, 100)).filter(Boolean);
  if (waiting.length) lines.push(`waiting for a required second factor: ${waiting.join(", ")}`);
  for (const n of Array.isArray(b.not_opened) ? b.not_opened : []) {
    if (!EDGE_SWITCHES.includes(n?.switch)) continue;
    lines.push(`not open: ${n.switch}`);
    const said = new Set();
    for (const r of Array.isArray(n.reasons) ? n.reasons : []) {
      const code = plainLine(r?.code).replace(/[^a-z0-9_]/g, "") || "unknown";
      const line = `  - ${plainLine(r?.text) || code} [${code}]`;
      if (said.has(line)) continue;
      said.add(line);
      lines.push(line);
    }
  }
  if (dry) lines.push("check only: nothing was changed");
  return lines;
}

/** A list of text search configurations as one word group; "" — none. */
const configList = (v) => (Array.isArray(v) ? v : []).map(plainLine).filter(Boolean).join(" + ");
/**
 * The lines of GET /cli/search-language (memory-admin search-language status), in this order, each only when it
 * applies: "state:", "last progress entry:", "open:" and "closed:" (the applied list; the pending one, its step and
 * the estimate of the pass), "preference:", "request:", "stopped:", "defect:", "last result:". With
 * `steps_known: false` the answer has no databases, and its preference may be older than the request beside it: these
 * lines are left out. An answer without a `state` is incomplete: the command prints that alone, exit 1.
 */
export function searchLanguageLines(body) {
  const b = body && typeof body === "object" ? body : {};
  const phase = b.phase ? `, ${plainLine(b.phase)}` : "";
  const lines = [`state: ${plainLine(b.state)}${phase}${b.steps_known === false ? " (changing; read it again)" : ""}`];
  if (b.progress_at) lines.push(`last progress entry: ${plainLine(b.progress_at)}`);
  for (const cls of ["open", "closed"]) {
    const d = b.databases?.[cls];
    if (!d) continue;
    const known = Number.isInteger(d.done) && Number.isInteger(d.total);
    const pending = configList(d.pending);
    const step = [pending, plainLine(d.step), known ? `about ${d.done} of ${d.total} passages` : ""].filter(Boolean);
    lines.push(`${cls}: ${configList(d.applied) || "none"}${pending ? ` -> ${step.join(", ")}` : ""}`);
  }
  const p = b.preference;
  if (p && b.steps_known !== false) {
    const from = p.source === "setting" ? "from the setting" : `from the language ${plainLine(b.language)}`;
    const not = p.applied === false ? "; not applied" : "";
    lines.push(`preference: ${configList(p.stored) || "none"}; wanted: ${configList(p.wanted)} (${from})${not}`);
  }
  const r = b.request;
  if (r) {
    const before = r.before ? `${configList(r.before.open)} / ${configList(r.before.closed)}` : "not known";
    lines.push(`request: ${plainLine(r.id)}, to ${configList(r.target)}, `
      + `accepted: ${plainLine(r.accepted_at) || "time not known"}, used before: ${before}`);
  }
  if (b.stop) lines.push(`stopped: ${plainLine(b.stop.text)}`);
  if (b.defect) lines.push(`defect: ${plainLine(b.defect.text)}`);
  if (b.last) {
    const what = b.last.outcome === "switched" ? `switched to ${configList(b.last.target)}` : "not changed";
    lines.push(`last result: ${what}${b.last.done_at ? ` on ${plainLine(b.last.done_at)}` : ""}`);
  }
  return lines;
}

/** The words of `search-language set`: 1 to 3 names and at most one --check; null — a wrong call. */
function searchLanguageSetArgs(rest) {
  const configs = rest.filter((x) => x !== "--check");
  if (configs.length < 1 || configs.length > 3 || configs.some((x) => x.startsWith("--"))) return null;
  return rest.length - configs.length > 1 ? null : { configs, check: rest.length > configs.length };
}

const named = (v) => Array.isArray(v) && v.length > 0;
/** What an answer to `search-language set` lacks of what its result needs, by name; none — it is whole. */
function searchLanguageLacks(b, check) {
  const needed = {
    running: b.recovering === true && !b.request ? {}
      : { "request.id": b.request?.id, "request.target": named(b.request?.target) },
    nothing_to_rebuild: { target: named(b.target) },
    rebuild_needed: {
      target: named(b.target), "estimate.bytes": Number.isFinite(b.estimate?.bytes),
      "space.ok": typeof b.space?.ok === "boolean",
      "space.text": typeof b.space?.text === "string" && b.space.text,
      ...(check ? {} : { started: b.started === true, request_id: b.request_id }),
    },
  };
  const known = typeof b.result === "string" && Object.hasOwn(needed, b.result);
  const fields = known ? needed[b.result] : { result: false };
  return Object.keys(fields).filter((name) => !fields[name]);
}

/**
 * The lines of a 200 answer of POST /cli/search-language (memory-admin search-language set), each only when it
 * applies, and its exit code: 0 — started, nothing to rebuild, or a rebuild to the list asked for is open; with
 * --check also a needed rebuild that has the free space. An answer that lacks what its result needs gives one line
 * that names it, and exit code 1.
 */
export function searchLanguageSetResult(body, { configs, check }) {
  const b = body && typeof body === "object" ? body : {};
  const lacks = searchLanguageLacks(b, check);
  if (lacks.length) {
    const made = check ? "" : "; the change may have been made, see memory-admin search-language status";
    return { lines: [`incomplete answer: no ${lacks.join(", ")}${made}`], code: 1 };
  }
  const target = configList(b.target);
  const lines = [];
  let code = 0;
  if (b.result === "running") {
    const r = b.request;
    if (r) lines.push(`a rebuild to ${configList(r.target)} is open (request ${plainLine(r.id)})`);
    else lines.push("an interrupted rebuild is being picked up; look again in a minute");
    if (!r || JSON.stringify(r.target) !== JSON.stringify(configs)) code = 1;
  } else if (b.result === "nothing_to_rebuild") lines.push(`nothing to rebuild: both databases already use ${target}`);
  else {
    const { passages, bytes, seconds } = b.estimate;
    lines.push(`rebuild needed: about ${passages ?? "an unknown number of"} passages, `
      + `about ${(bytes / 1024 ** 3).toFixed(1)} GiB more, `
      + (Number.isFinite(seconds) ? `about ${Math.max(1, Math.ceil(seconds / 60))} min` : "time not known"));
    lines.push(`free space: ${plainLine(b.space.text)}`);
    if (check && !b.space.ok) code = 1;
  }
  if (b.preference_saved === true) lines.push("search.fts_configs saved");
  if (b.started === true) lines.push(`accepted: a rebuild to ${target} (request ${plainLine(b.request_id)})`);
  if (b.woken === false)
    lines.push("the wake of the worker was not confirmed; it finds the request when it next looks for work");
  if (check) lines.push("check only: nothing was changed");
  return { lines, code };
}

const optAll = (rest, name) => rest.flatMap((x, i) => (x === name && rest[i + 1] !== undefined ? [rest[i + 1]] : []));

const USAGE = `usage: memory-admin <command>
  health
  anchors verify [<folder>] [--root]   (default: MEMORY_ANCHORS_DIR or ~/memory/anchors)
  anchors reload
  anchors draft [--out <file>] [--signers <file|->] [--accept k1,k2] [--set <name>[=JSON]]… [--floor basic|advanced] [--retire]
  sessions revoke-all
  breakglass open --reason ${REASONS.join("|")}
  breakglass close
  breakglass status
  edge on [--check]                       (opens the export of open records and sign-in from outside — writing with it — where the
                     readiness gate allows; --check only says what would open; exit 0 when both are on, 1 when not)
  edge off                               (answers 501 not_implemented)
  system-key issue|rotate                (returns the new key as JSON on standard output and refuses terminal output)
  security-mode status
  security-mode cancel-downgrade
  setup-mode status
  setup-mode close [--rotate-system-key]   (opening it is done only by an administrator in a personal session, in the admin panel;
                     --rotate-system-key replaces the system key in the same step and returns the new one as JSON on standard output; terminal output is refused)
  search-language status   (the language of the keyword search: what each database applies, a change under way or why it
                     stopped, the last result; changes nothing)
  search-language set <config> [<config> [<config>]] [--check]   (changes it to these text search configurations of
                     PostgreSQL, basic mode: saves search.fts_configs and starts a rebuild when one is needed; --check
                     only says what would happen)
  recover keys
  recover set <name>[=JSON]… [--confirm-clear]   (without =JSON the value is asked without echo; null for a required setting needs --confirm-clear)
  recover grant --login <login> --role memory_admin|security_auditor --basis <number of the request or decision>
  recover revoke <grant>
  provision apply <file|-> [--dry-run]   (prisma-provision/1 or prisma-provision/2; - — the file from standard input)
  personal-admin confirm --login <login>   (without a directory, basic mode: this panel login, linked to a person and signed in
                     with its own code, makes the changes only a person may make; no session, no setting)
  personal-admin list
  personal-admin end --login <login>
  outside-factor reset --login <login>   (without a directory: removes the person's second factor for the sign-in from outside
                     and ends their outside sessions; they set it up again in the workplace after a fresh sign-in)`;

export async function main(argv, io = {}) {
  const env = io.env ?? process.env;
  const out = io.stdout ?? process.stdout, err = io.stderr ?? process.stderr;
  const input = io.stdin ?? process.stdin;
  const [cmd, sub, ...rest] = argv;
  const opt = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };
  const socket = socketPath(env);
  const owner = socketOwnerProblem(socket, env);
  if (owner) { err.write(`${owner}\n`); return 3; }
  const headers = env.SSH_CONNECTION ? { "x-memory-ssh-from": String(env.SSH_CONNECTION).slice(0, 200) } : {};
  const usage = () => { err.write(`${USAGE}\n`); return 2; };

  let method, path, body;
  if (cmd === "health" && sub === undefined) [method, path] = ["GET", "/cli/health"];
  else if (cmd === "anchors" && sub === "verify") {
    const dir = rest.find((x) => !x.startsWith("--")) ?? env.MEMORY_ANCHORS_DIR ?? join(homedir(), "memory", "anchors");
    const withRoot = rest.includes("--root");
    let files;
    try { files = anchorFiles(dir, { withRoot }); } catch { err.write(`no anchor folder: ${dir}\n`); return 2; }
    if (!Object.keys(files).some((n) => /^trust-anchors(-inner)?\.json$/.test(n))) { err.write(`the folder ${dir} holds neither trust-anchors-inner.json nor trust-anchors.json\n`); return 2; }
    if (withRoot && !files["anchor-signers.pub"]) { err.write(`--root: the folder ${dir} holds no anchor-signers.pub\n`); return 2; }
    [method, path, body] = ["POST", "/cli/anchors/verify", withRoot ? { files, root: "files" } : { files }];
  } else if (cmd === "anchors" && sub === "reload") [method, path, body] = ["POST", "/cli/anchors/reload", {}];
  else if (cmd === "anchors" && sub === "draft") {
    const signers = opt("--signers"), accept = opt("--accept"), sets = optAll(rest, "--set"), floor = opt("--floor"), retire = rest.includes("--retire");
    if (floor !== undefined && floor !== "basic" && floor !== "advanced") { err.write("--floor is basic or advanced\n"); return 2; }
    if (retire && floor === "advanced") { err.write("--retire and --floor advanced cannot go together: a retirement document sets no floor\n"); return 2; }
    if (!signers && !accept && !sets.length && !floor && !retire) [method, path] = ["GET", "/cli/anchors/draft"];
    else {
      const hidden = sets.filter((x) => !x.includes("="));
      if (signers === "-" && hidden.length) { err.write("--signers - and --set without a value both read stdin: give the signers file by its path\n"); return 2; }
      const draftBody = {};
      if (signers) {
        try { draftBody.signers_pub = signers === "-" ? await readAll(input) : readFileSync(signers, "utf8"); }
        catch { err.write(`cannot read the signers file: ${signers}\n`); return 2; }
      }
      if (accept) draftBody.accept = accept.split(",").map((x) => x.trim()).filter(Boolean);
      if (sets.length) {
        draftBody.set = {};
        for (const x of sets.filter((y) => y.includes("="))) {
          const i = x.indexOf("=");
          try { draftBody.set[x.slice(0, i)] = JSON.parse(x.slice(i + 1)); } catch { err.write(`--set ${x.slice(0, i)}=…: the value is JSON (a string in quotes)\n`); return 2; }
        }
        if (hidden.length) {
          let answers;
          try { answers = await promptHidden(hidden.map((k) => `New value of ${k} (not shown): `), { input, output: err }); }
          catch { err.write("value input interrupted\n"); return 2; }
          hidden.forEach((k, i) => { draftBody.set[k] = answers[i]; });
        }
      }
      if (floor) draftBody.security_mode_min = floor;
      if (retire) draftBody.retire = true;
      [method, path, body] = ["POST", "/cli/anchors/draft", draftBody];
    }
  }
  else if (cmd === "recover" && sub === "keys") [method, path] = ["GET", "/cli/recover/keys"];
  else if (cmd === "recover" && sub === "set") {
    const args = rest.filter((x) => !x.startsWith("--"));
    if (!args.length) return usage();
    const items = [];
    for (const x of args.filter((y) => y.includes("="))) {
      const i = x.indexOf("="), path = x.slice(0, i), dot = path.indexOf(".");
      if (dot < 1) { err.write(`${path}: the setting is <section>.<name>\n`); return 2; }
      try { items.push({ category: path.slice(0, dot), key: path.slice(dot + 1), value: JSON.parse(x.slice(i + 1)) }); }
      catch { err.write(`${path}=…: the value is JSON (a string in quotes, null for the default)\n`); return 2; }
    }
    const hidden = args.filter((y) => !y.includes("="));
    if (hidden.some((p) => p.indexOf(".") < 1)) { err.write("the setting is <section>.<name>\n"); return 2; }
    if (hidden.length) {
      let answers;
      try { answers = await promptHidden(hidden.map((k) => `New value of ${k} (not shown): `), { input, output: err }); }
      catch { err.write("value input interrupted\n"); return 2; }
      hidden.forEach((p, i) => { const dot = p.indexOf("."); items.push({ category: p.slice(0, dot), key: p.slice(dot + 1), value: answers[i] }); });
    }
    if (rest.includes("--confirm-clear")) for (const it of items) if (it.value === null) it.confirm_clear = true;
    [method, path, body] = ["POST", "/cli/recover/settings", { items }];
  } else if (cmd === "recover" && sub === "grant") {
    const login = opt("--login"), role = opt("--role"), basis = opt("--basis");
    if (!login || !["memory_admin", "security_auditor"].includes(role ?? "") || !basis) return usage();
    [method, path, body] = ["POST", "/cli/recover/grant", { login, role_code: role, basis_ref: basis }];
  } else if (cmd === "personal-admin" && (sub === "confirm" || sub === "end")) {
    const login = opt("--login");
    if (!login) return usage();
    [method, path, body] = ["POST", `/cli/personal-admin/${sub}`, { login }];
  } else if (cmd === "personal-admin" && sub === "list") [method, path] = ["GET", "/cli/personal-admin/list"];
  else if (cmd === "outside-factor" && sub === "reset") {
    const login = opt("--login");
    if (!login) return usage();
    [method, path, body] = ["POST", "/cli/outside-factor/reset", { login }];
  } else if (cmd === "recover" && sub === "revoke") {
    const id = rest.find((x) => !x.startsWith("--"));
    if (!id) return usage();
    [method, path, body] = ["POST", "/cli/recover/revoke", { grant_id: id }];
  }
  else if (cmd === "provision" && sub === "apply") {
    // exactly one file: a second one would be ignored silently (a typo in a setup call)
    const files = rest.filter((x) => !x.startsWith("--"));
    const src = files[0];
    if (files.length !== 1 || rest.some((x) => x.startsWith("--") && x !== "--dry-run")) return usage();
    let text;
    try { text = src === "-" ? await readAll(input) : readFileSync(src, "utf8"); } catch { err.write(`cannot read the provisioning file: ${src}\n`); return 2; }
    let doc;
    try { doc = JSON.parse(text); } catch { err.write(`${src}: not JSON\n`); return 2; }
    const two = !!doc && typeof doc === "object" && !Array.isArray(doc) && doc.format === PROVISION_FORMAT_2;
    const shapeOk = two ? (doc.items === undefined || Array.isArray(doc.items)) && (doc.objects === undefined || Array.isArray(doc.objects))
      : !!doc && typeof doc === "object" && !Array.isArray(doc) && doc.format === PROVISION_FORMAT && Array.isArray(doc.items);
    if (!shapeOk) {
      err.write(`${src}: expected {"format": "${PROVISION_FORMAT}", "items": [{"category", "key", "value"}, …]} or {"format": "${PROVISION_FORMAT_2}", "items"?: […], "objects"?: [{"object", …}, …]}\n`);
      return 2;
    }
    if (!two && doc.objects !== undefined) { err.write(`${src}: objects need the format "${PROVISION_FORMAT_2}"\n`); return 2; }
    // only the format, the items and the objects go to the gateway ("$comment" and other fields of the file stay here)
    const dry = rest.includes("--dry-run") ? { dry_run: true } : {};
    if (!two) [method, path, body] = ["POST", "/cli/provision", { format: doc.format, items: doc.items, ...dry }];
    else {
      let objects;
      try { objects = resolveObjects(doc.objects ?? [], src === "-" ? null : (name) => readFileSync(join(dirname(resolve(src)), name), "utf8")); }
      catch (e) { err.write(`${src}: ${e.message}\n`); return 2; }
      [method, path, body] = ["POST", "/cli/provision", { format: doc.format, ...(doc.items?.length ? { items: doc.items } : {}), ...(objects.length ? { objects } : {}), ...dry }];
    }
  }
  else if (cmd === "sessions" && sub === "revoke-all") [method, path, body] = ["POST", "/cli/sessions/revoke-all", {}];
  else if (cmd === "breakglass" && sub === "open") {
    const reason = opt("--reason");
    if (!REASONS.includes(reason ?? "")) return usage();
    let halfA, halfB;
    try { [halfA, halfB] = await promptHidden(["Half A (holder A): ", "Half B (holder B): "], { input, output: err }); }
    catch { err.write("half input interrupted\n"); return 2; }
    [method, path, body] = ["POST", "/cli/breakglass/open", { half_a: halfA, half_b: halfB, reason_code: reason, ssh_connection: env.SSH_CONNECTION ?? null }];
  } else if (cmd === "breakglass" && sub === "close") [method, path, body] = ["POST", "/cli/breakglass/close", {}];
  else if (cmd === "breakglass" && (sub === "status" || sub === undefined)) [method, path] = ["GET", "/cli/breakglass"];
  else if (cmd === "edge" && sub === "on") {
    if (rest.some((x) => x !== "--check") || rest.length > 1) return usage();
    [method, path, body] = ["POST", "/cli/edge", rest.includes("--check") ? { state: "on", dry_run: true } : { state: "on" }];
  }
  else if (cmd === "edge" && sub === "off") [method, path, body] = ["POST", "/cli/edge", { state: "off" }];
  else if (cmd === "system-key" && (sub === "issue" || sub === "rotate")) {
    if (out.isTTY) {
      err.write(sub === "issue"
        ? "This command returns a new system key as JSON. Standard output must not be a terminal. Save the response in a new private file or pass it to a trusted program. Example: umask 077; keydir=$(mktemp -d) && memory-admin system-key issue > \"$keydir/system-key.json\"\n"
        : "This command returns a new system key as JSON. Standard output must not be a terminal. Save the response in a new private file or pass it to a trusted program. Example: umask 077; keydir=$(mktemp -d) && memory-admin system-key rotate > \"$keydir/system-key.json\"\n");
      return 2;
    }
    [method, path, body] = ["POST", `/cli/system-key/${sub}`, {}];
  }
  else if (cmd === "security-mode" && (sub === "status" || sub === undefined)) [method, path] = ["GET", "/cli/security-mode"];
  else if (cmd === "security-mode" && sub === "cancel-downgrade") [method, path, body] = ["POST", "/cli/security-mode/cancel-downgrade", {}];
  else if (cmd === "setup-mode" && (sub === "status" || sub === undefined)) [method, path] = ["GET", "/cli/setup-mode"];
  else if (cmd === "setup-mode" && sub === "close" && rest.includes("--rotate-system-key")) {
    if (out.isTTY) { err.write("This command returns a new system key as JSON. Standard output must not be a terminal. Save the response in a new private file or pass it to a trusted program. Example: umask 077; keydir=$(mktemp -d) && memory-admin setup-mode close --rotate-system-key > \"$keydir/system-key.json\"\n"); return 2; }
    [method, path, body] = ["POST", "/cli/setup-mode/close", { rotate_system_key: true }];
  }
  else if (cmd === "setup-mode" && sub === "close") [method, path, body] = ["POST", "/cli/setup-mode/close", {}];
  else if (cmd === "setup-mode" && sub === "open") {
    err.write(`${SETUP_MODE_OPEN_REFUSAL}\n`);
    return 2;
  }
  else if (cmd === "search-language" && sub === "status" && !rest.length)
    [method, path] = ["GET", "/cli/search-language"];
  else if (cmd === "search-language" && sub === "set") {
    const args = searchLanguageSetArgs(rest);
    if (!args) return usage();
    [method, path] = ["POST", "/cli/search-language"];
    body = { configs: args.configs, ...(args.check ? { check: true } : {}) };
  }
  else return usage();

  let res;
  try { res = await call(socket, method, path, body, headers); }
  catch (e) {
    const why = `(${socket}): ${e.code ?? e.message}`;
    const start = cmd === "search-language" && sub === "set" && !body.check;
    // a start was sent unless the socket could not be opened at all
    err.write(start && !["ENOENT", "ECONNREFUSED", "EACCES"].includes(e.code)
      ? `no answer from the command-line socket ${why}; the change may have been made, see `
        + "memory-admin search-language status\n"
      : `command-line socket not reachable ${why}\n`);
    return 3;
  }
  // edge on: plain lines, not JSON; 0 only when the export and sign-in are both on (with --check: would be)
  if (cmd === "edge" && sub === "on" && res.status === 200) {
    out.write(`${edgeOnLines(res.body, { check: rest.includes("--check") }).join("\n")}\n`);
    return res.body?.state?.export === true && res.body?.state?.sign_in === true ? 0 : 1;
  }
  if (cmd === "search-language" && sub === "set" && res.status === 200) {
    const { lines, code } = searchLanguageSetResult(res.body, searchLanguageSetArgs(rest));
    out.write(`${lines.join("\n")}\n`);
    return code;
  }
  if (cmd === "search-language" && res.status === 200) {
    if (typeof res.body?.state !== "string" || !res.body.state) {
      out.write("incomplete answer: no state\n");
      return 1;
    }
    out.write(`${searchLanguageLines(res.body).join("\n")}\n`);
    return 0;
  }
  if (res.status >= 200 && res.status < 300) {
    const text = `${JSON.stringify(res.body, null, 2)}\n`;
    const changed = res.headers?.["x-memory-anchors-changed-in-db"], proposed = res.headers?.["x-memory-anchors-proposed"];
    if (changed) err.write(`WARNING: the database holds another value than the anchors (the draft keeps the previous pin, except for --accept): ${changed}\n`);
    if (proposed) err.write(`New pins (--set), which the signers check against the change request: ${proposed}\n`);
    if (cmd === "anchors" && sub === "verify" && res.body?.root) err.write(`Checked against the root: ${res.body.root === "files" ? "anchor-signers.pub from the folder (--root)" : "the gateway's installed anchor-signers.pub"}\n`);
    const edgeLine = cmd === "anchors" && sub === "reload" ? edgeFloorLine(res.body?.edge) : null;
    if (edgeLine) err.write(`${edgeLine}\n`);
    const summary = cmd === "provision" ? provisionSummary(res.body) : cmd === "setup-mode" ? setupModeSummary(res.body) : null;
    if (summary) err.write(`${summary}\n`);
    const file = cmd === "anchors" && sub === "draft" ? opt("--out") : undefined;
    if (file) {
      try { writeFileSync(file, text, { flag: "wx" }); } catch (e) { err.write(`${e.code === "EEXIST" ? "the file exists already, not overwritten" : "cannot write the file"}: ${file}\n`); return 2; }
      err.write(`draft written: ${file} (number ${res.body?.serial})\n`);
    }
    else out.write(text);
    return 0;
  }
  const b = res.body && typeof res.body === "object" ? res.body : { code: `http_${res.status}`, message: String(res.body ?? "") };
  err.write(`${b.code ?? `http_${res.status}`}: ${b.message ?? ""}${b.details?.reason ? ` (${b.details.reason})` : ""}\n`);
  // provisioning refused: the keys and reasons; what was already written before the refusal (the group "always" goes first)
  if (cmd === "provision") {
    for (const r of Array.isArray(b.details?.refused) ? b.details.refused : []) err.write(`refused: ${r.key} (${r.reason})\n`);
    for (const o of Array.isArray(b.details?.objects) ? b.details.objects : []) err.write(`object ${o.n}: ${o.object} ${o.key} — ${o.result}${o.code ? ` (${o.code})` : ""}\n`);
    if (Array.isArray(b.details?.written) && b.details.written.length) err.write(`written before the refusal: ${b.details.written.join(", ")}\n`);
  }
  const edgeLine = cmd === "anchors" && sub === "reload" ? edgeFloorLine(b.details?.edge) : null;
  if (edgeLine) err.write(`${edgeLine}\n`);
  return 1;
}

const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (e) => { process.stderr.write(`${e?.message ?? e}\n`); process.exitCode = 1; });
}
