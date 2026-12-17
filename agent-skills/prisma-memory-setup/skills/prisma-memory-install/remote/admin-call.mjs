// admin-call.mjs — the calls the installation skill makes to the product's own admin API and MCP endpoint.
// It runs inside the gateway container (admin.sh starts it there with `node -e`), where the admin socket, the
// install code file and the agents' port are at hand. Secrets arrive on standard input only, as two parts separated
// by one NUL byte: the system key file (may be empty), then the payload (a password, an API key, a personal key or
// JSON). A secret that the product hands out (the system key, a personal key, an invite link) leaves on standard
// output only, which admin.sh sends into a file or straight to the helper on the person's computer; everything meant
// for reading goes to standard error and never contains a secret.
import { readFileSync } from "node:fs";
import { request } from "node:http";

// the paths inside the gateway container; PM_ADMIN_SOCKET and PM_CODE_FILE, when set, replace them
const ADMIN_SOCKET = process.env.PM_ADMIN_SOCKET || "/run/memory-admin/api.sock";
const CODE_FILE = process.env.PM_CODE_FILE || "/run/credentials/first-run-code";
const MCP_URL = process.env.PM_MCP_URL || "http://127.0.0.1:8080/mcp";
// the memory skill of this installation (the routes stand before the key check: rules and made-up examples only)
const SKILL_URL = process.env.PM_SKILL_URL || "http://127.0.0.1:8080/api/v1/skill/prisma-memory";

const say = (line) => process.stderr.write(`${line}\n`);
const oneLine = (s) => String(s ?? "").replace(/\s+/g, " ").slice(0, 300);

function stdinParts() {
  return new Promise((resolve, reject) => {
    const chunks = [];
    process.stdin.on("data", (c) => chunks.push(c));
    process.stdin.once("end", () => {
      const all = Buffer.concat(chunks);
      const cut = all.indexOf(0);
      const head = cut < 0 ? "" : all.subarray(0, cut).toString("utf8");
      const tail = (cut < 0 ? all : all.subarray(cut + 1)).toString("utf8");
      resolve([head, tail]);
    });
    process.stdin.once("error", reject);
  });
}

function admin(method, path, body, systemKey) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const headers = { ...(systemKey ? { authorization: `Bearer ${systemKey}` } : {}), ...(data ? { "content-type": "application/json", "content-length": data.length } : {}) };
    const req = request({ socketPath: ADMIN_SOCKET, method, path, headers }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        let parsed = null;
        try { parsed = text ? JSON.parse(text) : null; } catch { parsed = { message: text.slice(0, 300) }; }
        resolve({ status: res.statusCode ?? 0, body: parsed });
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

function systemKeyOf(head) {
  const text = head.trim();
  if (!text) throw new Error("no system key: the first administrator is not created yet, or the key file is missing (see references/install.md, the first administrator)");
  let key = "";
  try { key = JSON.parse(text).system_key ?? ""; } catch { key = ""; }
  if (!/^mem_sys_/.test(key)) throw new Error("the system key file does not hold a system key");
  return key;
}

const refusal = (res) => `refused ${res.status} ${oneLine(res.body?.code)}: ${oneLine(res.body?.message)}`;

async function mcpCall(key, session, id, method, params) {
  const headers = { authorization: `Bearer ${key}`, "content-type": "application/json", accept: "application/json, text/event-stream" };
  if (session) headers["mcp-session-id"] = session;
  const res = await fetch(MCP_URL, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", ...(id === null ? {} : { id }), method, params }) });
  const text = await res.text();
  let message = null;
  for (const block of (res.headers.get("content-type") ?? "").includes("text/event-stream") ? text.split(/\r?\n\r?\n/) : [text]) {
    const data = (res.headers.get("content-type") ?? "").includes("text/event-stream")
      ? block.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trimStart()).join("\n") : block;
    if (!data) continue;
    try { const m = JSON.parse(data); if (id === null || m.id === id) message = m; } catch { /* not a message */ }
  }
  return { status: res.status, session: res.headers.get("mcp-session-id") ?? session, message };
}

const toolText = (m) => (m?.result?.content ?? []).filter((c) => c.type === "text").map((c) => c.text).join("\n");

const actions = {
  // The first administrator: login from the argument, password from standard input, the install code from its file.
  async "first-run"([login], [, payload]) {
    const password = payload.replace(/\r?\n$/, "");
    if (!login) throw new Error("first-run needs a login");
    if (password.length < 12) { say("result: refused — the password is shorter than 12 characters"); return 1; }
    const state = await admin("GET", "/api/v1/first-run");
    if (state.status === 200 && state.body?.needed === false) { say("result: already-exists — the first administrator was created before; first-run works once"); return 4; }
    let code = "";
    try { code = readFileSync(CODE_FILE, "utf8").trim(); } catch { throw new Error(`cannot read the install code (${CODE_FILE})`); }
    const res = await admin("POST", "/api/v1/first-run", { code, login, password });
    if (res.status !== 201) {
      if (res.status === 403 && res.body?.code === "forbidden") { say("result: already-exists — the first administrator was created before; first-run works once"); return 4; }
      say(`result: ${refusal(res)}`); return 1;
    }
    if (typeof res.body?.system_key === "string") process.stdout.write(`${JSON.stringify({ system_key: res.body.system_key })}\n`);
    say(`result: created — administrator ${oneLine(login)}; setup mode ${res.body?.setup_mode?.open ? `open until ${res.body.setup_mode.until}` : "not opened"}; system key ${res.body?.system_key ? "saved" : "not issued"}`);
    return 0;
  },

  // Plain settings: the payload is {"items":[{"category","key","value"}]}; values are not secrets.
  async settings(_args, [head, payload]) {
    const key = systemKeyOf(head);
    let doc;
    try { doc = JSON.parse(payload); } catch { throw new Error("the settings payload is not JSON"); }
    if (!Array.isArray(doc?.items) || !doc.items.length) throw new Error("the settings payload needs items");
    const res = await admin("PUT", "/api/v1/admin/settings", { items: doc.items }, key);
    if (res.status < 200 || res.status > 299) { say(`result: ${refusal(res)}`); return 1; }
    say(`result: saved ${doc.items.map((i) => `${i.category}.${i.key}`).join(", ")}`);
    return 0;
  },

  // One secret setting (an API key): the value is the payload and is never echoed.
  async "secret-setting"([category, name], [head, payload]) {
    const key = systemKeyOf(head);
    const value = payload.replace(/\r?\n$/, "");
    if (!/^[a-z0-9_]{1,64}$/.test(category ?? "") || !/^[a-z0-9_]{1,64}$/.test(name ?? "")) throw new Error("secret-setting needs a category and a key");
    if (!value) { say("result: refused — the value is empty"); return 1; }
    const res = await admin("PUT", "/api/v1/admin/settings", { items: [{ category, key: name, value }] }, key);
    if (res.status < 200 || res.status > 299) { say(`result: ${refusal(res)}`); return 1; }
    say(`result: saved ${category}.${name} (${value.length} characters, stored encrypted by the product)`);
    return 0;
  },

  // A person with a sign-in by e-mail and password; the one-time invite value leaves on standard output only.
  async "local-account"([login, ...name], [head]) {
    const key = systemKeyOf(head);
    const res = await admin("POST", "/api/v1/admin/local-accounts", { login, display_name: name.join(" ") }, key);
    if (res.status !== 201) { say(`result: ${refusal(res)}`); return res.status === 409 ? 4 : 1; }
    process.stdout.write(`${res.body.link.value}\n`);
    say(`result: created — person ${oneLine(res.body.person?.login)}; the invite works once, until ${oneLine(res.body.link?.expires_at)}`);
    return 0;
  },

  // A test person and a personal key for the proof; the key leaves on standard output only.
  async "test-key"([login], [head]) {
    const key = systemKeyOf(head);
    if (!/^[^\s@]+@[^\s@]+\.test$/.test(login ?? "")) throw new Error("the test person's login is an address under .test");
    const people = await admin("PUT", "/api/v1/admin/people", { people: [{ login, display_name: "Installation check", active: true, attrs: { test: true } }] }, key);
    if (people.status !== 200) { say(`result: ${refusal(people)}`); return 1; }
    const expires = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
    const issued = await admin("POST", "/api/v1/admin/keys", { kind: "personal", principal: login, client_label: "installation check", basis: "installation check", expires_at: `${expires}T00:00:00Z` }, key);
    if (issued.status !== 201 || typeof issued.body?.secret !== "string") { say(`result: ${refusal(issued)}`); return 1; }
    process.stdout.write(`${issued.body.secret}\n`);
    say(`result: created — test person ${login} with a personal key until ${expires}`);
    return 0;
  },

  // The proof: one note is saved through MCP and found again, the way an agent would do it.
  async "mcp-proof"(_args, [, payload]) {
    const key = payload.trim();
    if (!/^mem_p_/.test(key)) throw new Error("mcp-proof needs a personal key on standard input");
    const init = await mcpCall(key, null, 1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "prisma-memory-install", version: "1" } });
    if (init.status !== 200 || !init.message?.result) { say(`proof: FAILED at connect (HTTP ${init.status} ${oneLine(JSON.stringify(init.message?.error ?? ""))})`); return 1; }
    say(`proof: connected to ${oneLine(init.message.result.serverInfo?.name)} ${oneLine(init.message.result.serverInfo?.version)}`);
    const session = init.session;
    await mcpCall(key, session, null, "notifications/initialized", {}).catch(() => null);
    const word = `heron${Date.now().toString(36)}`;
    const saved = await mcpCall(key, session, 2, "tools/call", { name: "memory_remember", arguments: { text: `Installation check ${word}: the first note of this installation, saved by the installation skill.`, title: "Installation check" } });
    if (saved.status !== 200 || saved.message?.error || saved.message?.result?.isError) { say(`proof: FAILED at saving (${oneLine(toolText(saved.message) || JSON.stringify(saved.message?.error ?? saved.status))})`); return 1; }
    say("proof: note saved");
    for (let attempt = 1; attempt <= 20; attempt++) {
      const found = await mcpCall(key, session, 2 + attempt, "tools/call", { name: "memory_search", arguments: { query: word, limit: 5 } });
      const text = toolText(found.message);
      if (found.status === 200 && !found.message?.result?.isError && text.includes(word)) {
        say(`proof: note found by search (attempt ${attempt})`);
        say(`proof: search by meaning ${/keyword-only/i.test(text) ? "is NOT active yet (keyword-only: no embedding model answers)" : "is not reported as off by this answer; whether an embedding model answers is the line embedder of health"}`);
        say("proof: PASSED");
        return 0;
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
    say("proof: FAILED — the note was saved but the search did not find it within a minute");
    return 1;
  },

  // Health: the status, then the checks that failed or warn; a check is {ok, detail?, level?}. No setting values.
  async health(_args, [head]) {
    const key = systemKeyOf(head);
    const res = await admin("GET", "/api/v1/health?force=1", undefined, key);
    const checks = Object.entries(res.body?.checks ?? {});
    say(`health: HTTP ${res.status}, status ${oneLine(res.body?.status)}, ${checks.length} checks`);
    let quiet = 0;
    for (const [name, check] of checks) {
      const detail = check?.detail ? ` — ${oneLine(typeof check.detail === "string" ? check.detail : JSON.stringify(check.detail))}` : "";
      if (check?.ok === false || check?.level === "fail") say(`check ${name}: FAILED${detail}`);
      else if (check?.level === "warn") say(`check ${name}: warning${detail}`);
      else if (name === "embedder" || name === "llm") say(`check ${name}: ok${detail}`);
      else quiet++;
    }
    say(`health: ${quiet} more checks are ok`);
    return res.status === 200 ? 0 : 1;
  },

  // The product's own probe of the saved model connections, role by role, before the step is marked done: one line
  // per role with the model's name (and, for search by meaning, the vector size) or the product's code of the check
  // that failed. Nothing of the provider's reply and never a key: only the name, a size and a one-word code.
  async "models-test"(_args, [head]) {
    const key = systemKeyOf(head);
    const view = await admin("GET", "/api/v1/admin/models", undefined, key);
    if (view.status !== 200 || !Array.isArray(view.body?.roles)) { say(`models: ${refusal(view)}`); return 3; }
    // a code is one of the product's words (lowercase words joined by _, as model_not_found); anything else, which a
    // hostile endpoint might have put there, is not repeated
    const word = (v) => (/^[a-z]+(_[a-z]+)*$/.test(String(v ?? "")) && String(v).length <= 40 ? String(v) : "unknown");
    const name = (v) => String(v ?? "").replace(/[^A-Za-z0-9._:/@+-]/g, "").slice(0, 120) || "unknown";
    let configured = 0, failed = 0;
    for (const role of ["chat", "embeddings"]) {
      const saved = view.body.roles.find((r) => r?.role === role);
      const missing = Array.isArray(saved?.missing) ? saved.missing : [];
      // off and disabled, or nothing chosen at all (no provider): the role is not configured
      if (!saved || saved.reason === "disabled" || (saved.state === "off" && missing.some((k) => /provider$/.test(String(k))))) { say(`${role}: not configured`); continue; }
      configured++;
      if (saved.state === "off") { failed++; say(`${role}: failed incomplete`); continue; }
      const res = await admin("POST", "/api/v1/admin/models/test", { role }, key);
      if (res.status === 429) { failed++; say(`${role}: failed rate-limited`); continue; }
      if (res.status !== 200 || !Array.isArray(res.body?.checks)) { failed++; say(`${role}: failed ${res.body?.code ? word(res.body.code) : `http-${res.status}`}`); continue; }
      const last = res.body.checks.at(-1);
      if (res.body.ok === true && last?.ok === true) {
        const dims = role === "embeddings" && Number.isSafeInteger(last.dims) ? ` dims=${last.dims}` : "";
        say(`${role}: ok model=${name(saved.connection?.model)}${dims}`);
      } else {
        failed++;
        // the first check that failed names the cause (a missing model name comes before the call that it spoils)
        const bad = res.body.checks.find((c) => c?.ok === false) ?? last;
        say(`${role}: failed ${word(bad?.code)}`);
      }
    }
    if (!configured) return 4;
    return failed ? 1 : 0;
  },

  // The memory skill of this installation, as its own routes serve it: the manifest (JSON) or the archive (bytes),
  // on standard output only.
  async "skill-file"([which]) {
    const path = which === "manifest" ? "/manifest.json" : which === "archive" ? ".zip" : null;
    if (!path) throw new Error("skill-file needs manifest or archive");
    const res = await fetch(`${SKILL_URL}${path}`);
    if (res.status !== 200) { say(`skill-file: HTTP ${res.status}`); return 1; }
    const bytes = Buffer.from(await res.arrayBuffer());
    await new Promise((resolve, reject) => process.stdout.write(bytes, (e) => (e ? reject(e) : resolve())));
    say(`skill-file: ${which} ${bytes.length} bytes`);
    return 0;
  },

  async readiness(_args, [head]) {
    const key = systemKeyOf(head);
    const res = await admin("GET", "/api/v1/admin/readiness", undefined, key);
    if (res.status !== 200) { say(`readiness: ${refusal(res)}`); return 1; }
    const items = Array.isArray(res.body?.items) ? res.body.items : Array.isArray(res.body?.checks) ? res.body.checks : [];
    // The list is the product's "checks before the strict (advanced) mode". In basic mode it marks the lines that
    // only advanced needs; those are counted here, not printed as problems.
    const mode = typeof res.body?.mode === "string" ? res.body.mode : "";
    const open = items.filter((it) => it?.status && it.status !== "ok");
    const later = open.filter((it) => it.advanced_only === true);
    say(`readiness: ${oneLine(res.body?.status ?? "answered")} (${items.length} lines${mode ? `, mode ${oneLine(mode)}` : ""})`);
    for (const it of open) {
      if (it.advanced_only === true) continue;
      say(`line ${oneLine(it.id ?? it.code ?? it.name)}: ${oneLine(it.status)} — ${oneLine(it.title ?? it.message ?? "")}`);
    }
    if (later.length > 0) say(`readiness: ${later.length} more lines are needed only for the advanced mode (${later.map((it) => oneLine(it.id)).join(", ")})`);
    return 0;
  },
};

const [action, ...args] = process.argv.slice(1).filter((a) => a !== "--");
if (!actions[action]) {
  say(`admin-call: unknown action ${oneLine(action)} (${Object.keys(actions).join(", ")})`);
  process.exitCode = 2;
} else {
  stdinParts().then((parts) => actions[action](args, parts)).then(
    (code) => { process.exitCode = code; },
    (e) => { say(`admin-call: ${oneLine(e?.message ?? e)}`); process.exitCode = 3; },
  );
}
