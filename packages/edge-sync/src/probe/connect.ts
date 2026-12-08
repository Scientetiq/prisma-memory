// Connect address of the probe. The probe goes to the external listener of the shared proxy:
// edge.probe_connect_addr ("address[:port]", IP or name); the edge host name goes in SNI and Host, the certificate is
// checked by it (http.ts). Address rules:
//   - empty: the shared proxy has no external address; probe and synthetic sign-in do not run (no_connect_addr);
//   - outside a test setup not internal (private networks, loopback, link-local, CGNAT, "unspecified", NAT64, 6to4 may hide
//     an internal IPv4) and not a trusted proxy (access.trusted_proxies): else the probe would check the inner listener,
//     not the one seen from the internet. An address not parsing into bytes (IPv6 with zone "%eth0") is internal;
//   - a name resolves once per pass, all its addresses are checked, the connection uses the first (a DNS swap between
//     check and connection gains nothing).
// The stand (stand: true in the start settings file) allows internal addresses only if the edge host is a stand name
// (*.localhost, *.test): the flag, left on a server by mistake, does not lift the rules for a real host.
import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";
import { addressBytes, cidrContains } from "@memory/shared";

/** Internal networks: the external listener cannot look there. */
export const INNER_NETWORKS: readonly string[] = [
  "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12", "192.168.0.0/16",
  "::/96",                       // "unspecified", loopback and the obsolete IPv4-compatible ::a.b.c.d
  "fc00::/7", "fe80::/10",
  "64:ff9b::/96", "64:ff9b:1::/48", "2002::/16",   // NAT64 and 6to4: an IPv4 address inside, private too
];

export type ConnectReason = "no_connect_addr" | "connect_addr_invalid" | "connect_unresolved" | "connect_inner" | "connect_trusted_proxy";
/** Where to connect: address (always IP) and port. */
export interface ConnectPoint { address: string; port: number }
export type ConnectResult = { ok: true; point: ConnectPoint } | { ok: false; reason: ConnectReason };
/** Name resolution: all addresses (IPv4 and IPv6). */
export type Lookup = (host: string) => Promise<string[]>;

/** Connect address: "IP", "[IPv6]:port", "name", "name:port"; empty or garbled gives null (the panel bound lets none through). */
export function parseConnectAddress(v: string): { host: string; port: number | null } | null {
  const s = v.trim();
  if (!s) return null;
  const v6 = /^\[([0-9A-Fa-f:.]+)\](?::(\d{1,5}))?$/.exec(s);
  if (v6) return isIP(v6[1]!) === 6 && portOk(v6[2]) ? { host: v6[1]!, port: v6[2] ? Number(v6[2]) : null } : null;
  if (s.includes("%")) return null;                                    // IPv6 with a zone (fe80::1%eth0): not an external address
  if (isIP(s) === 6) return { host: s, port: null };
  const m = /^([A-Za-z0-9.-]{1,253})(?::(\d{1,5}))?$/.exec(s);
  if (!m || !portOk(m[2])) return null;
  return { host: m[1]!, port: m[2] ? Number(m[2]) : null };
}

const portOk = (p: string | undefined): boolean => p === undefined || (Number(p) >= 1 && Number(p) <= 65535);

/** Stand name: *.localhost and the testing names *.test (as standHost of the bridge). */
export function standName(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  return h.endsWith(".localhost") || h.endsWith(".test");
}

/** Internal address; one not parsing into bytes (zone, garbage) is internal too: the rule never opens on unknowns. */
export const isInnerAddress = (ip: string): boolean => addressBytes(ip) === null || INNER_NETWORKS.some((n) => cidrContains(n, ip));

const systemLookup: Lookup = async (host) => (await dnsLookup(host, { all: true, verbatim: true })).map((a) => a.address);

/**
 * Connect point by the setting. targetHost: edge host of the anchors (stand rule), defaultPort: edge host port
 * (an address without a port gets the same port). Address values are not returned in a refusal reason: only a code.
 */
export async function resolveConnect(o: {
  connect: string; defaultPort: number; stand: boolean; targetHost: string; trustedProxies: readonly string[]; lookup?: Lookup;
}): Promise<ConnectResult> {
  if (!o.connect.trim()) return { ok: false, reason: "no_connect_addr" };
  const c = parseConnectAddress(o.connect);
  if (!c) return { ok: false, reason: "connect_addr_invalid" };
  let addrs: string[];
  if (isIP(c.host)) addrs = [c.host];
  else {
    try {
      addrs = (await (o.lookup ?? systemLookup)(c.host)).filter((a) => isIP(a) !== 0);
    } catch {
      addrs = [];
    }
    if (!addrs.length) return { ok: false, reason: "connect_unresolved" };
  }
  if (!(o.stand && standName(o.targetHost))) {
    if (addrs.some(isInnerAddress)) return { ok: false, reason: "connect_inner" };
    if (addrs.some((a) => o.trustedProxies.some((n) => cidrContains(n, a)))) return { ok: false, reason: "connect_trusted_proxy" };
  }
  return { ok: true, point: { address: addrs[0]!, port: c.port ?? o.defaultPort } };
}
