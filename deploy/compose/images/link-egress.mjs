// link-egress — the one way out of the external-server link when the external server is another host (service
// link-egress of compose.edge-link-address.yaml, in the relay image). memory-relay sits on an internal network with no
// way out; this process is the only other member. It accepts TCP connections only from the relay's fixed address and
// joins each one to exactly one target, the external server's database at the address and port the operator gave,
// as raw bytes: the TLS session (client certificate per role, the server certificate pinned by the anchors) runs
// end to end between the relay and edge-pg, so this process sees only ciphertext and holds no key.
//
// Settings (environment, all required, IPv4 literals — no name is ever resolved):
//   LINK_LISTEN_IP   its own address on the link network (it listens there on 5432 only)
//   LINK_PEER_IP     the relay's address on the link network: every other source is closed at once
//   LINK_TARGET      IPv4:port of the external server's database
// Wrong or missing settings: exit 78 (no restart loop with restart on-failure). Logs: one JSON line per event, no data.
import { realpathSync } from "node:fs";
import { connect, createServer, isIPv4 } from "node:net";
import { fileURLToPath } from "node:url";

const MAX_OPEN = 32;
const CONNECT_MS = 10_000;
const IDLE_MS = 15 * 60_000;
const LISTEN_PORT = 5432;

const log = (event, extra = {}) => process.stdout.write(`${JSON.stringify({ ts: new Date().toISOString(), service: "link-egress", event, ...extra })}\n`);

export function parseSettings(env) {
  const listen = env.LINK_LISTEN_IP, peer = env.LINK_PEER_IP;
  const m = /^([0-9.]{7,15}):([1-9][0-9]{0,4})$/.exec(env.LINK_TARGET ?? "");
  if (!isIPv4(listen ?? "") || !isIPv4(peer ?? "") || !m || !isIPv4(m[1]) || Number(m[2]) > 65535) return null;
  if (listen === peer) return null;
  return { listen, peer, host: m[1], port: Number(m[2]) };
}

export function startEgress(s, { connectTo = connect, listenPort = LISTEN_PORT } = {}) {
  let open = 0;
  const server = createServer({ pauseOnConnect: true, noDelay: true }, (inbound) => {
    const from = String(inbound.remoteAddress ?? "").replace(/^::ffff:/, "");
    if (from !== s.peer) { inbound.destroy(); log("refused_source", { from }); return; }
    if (open >= MAX_OPEN) { inbound.destroy(); log("refused_busy", { open }); return; }
    open++;
    let closed = false;
    const outbound = connectTo({ host: s.host, port: s.port, noDelay: true });
    const end = (why) => {
      if (closed) return;
      closed = true;
      open--;
      inbound.destroy();
      outbound.destroy();
      if (why) log("closed", { why });
    };
    const opening = setTimeout(() => end("connect_timeout"), CONNECT_MS);
    outbound.once("connect", () => {
      clearTimeout(opening);
      inbound.setTimeout(IDLE_MS);
      outbound.setTimeout(IDLE_MS);
      inbound.pipe(outbound);
      outbound.pipe(inbound);
      inbound.resume();
    });
    for (const sock of [inbound, outbound]) {
      sock.on("error", (e) => end(e?.code ?? "error"));
      sock.on("timeout", () => end("idle"));
      sock.on("close", () => { clearTimeout(opening); end(null); });
    }
  });
  server.on("error", (e) => { log("listen_failed", { code: e?.code ?? "error" }); process.exitCode = 1; server.close(); });
  server.listen({ host: s.listen, port: listenPort }, () => log("ready", { listen: `${s.listen}:${server.address()?.port}`, target: `${s.host}:${s.port}` }));
  return server;
}

const runAsMain = () => { try { return realpathSync(process.argv[1] ?? "") === realpathSync(fileURLToPath(import.meta.url)); } catch { return false; } };
if (runAsMain()) {
  const s = parseSettings(process.env);
  if (!s) { log("config_invalid"); process.exit(78); }
  const server = startEgress(s);
  const stop = () => { server.close(); setTimeout(() => process.exit(0), 2000).unref(); };
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}
