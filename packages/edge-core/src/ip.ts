// Addresses and networks for edge HTTP hygiene: "via the proxy?" (anchors' proxy_cidrs) and the client log network
// (/24 for IPv4, /48 for IPv6 — as the connections' ip_prefix). Own parsing: the edge may not use the node:net module.

/** Address bytes: 4 for IPv4, 16 for IPv6; IPv4 in IPv6 (::ffff:a.b.c.d) as IPv4. Not an address — null. */
export function parseIp(raw: string): Uint8Array | null {
  let s = raw.trim();
  if (s.startsWith("[") && s.endsWith("]")) s = s.slice(1, -1);
  const zone = s.indexOf("%");
  if (zone >= 0) s = s.slice(0, zone);
  const v4 = parseV4(s);
  if (v4) return v4;
  const v6 = parseV6(s);
  if (!v6) return null;
  // ::ffff:a.b.c.d — IPv4 on an IPv6 socket
  if (v6.slice(0, 10).every((b) => b === 0) && v6[10] === 0xff && v6[11] === 0xff) return v6.slice(12);
  return v6;
}

function parseV4(s: string): Uint8Array | null {
  const parts = s.split(".");
  if (parts.length !== 4) return null;
  const out = new Uint8Array(4);
  for (let i = 0; i < 4; i++) {
    const p = parts[i]!;
    if (!/^\d{1,3}$/.test(p) || (p.length > 1 && p.startsWith("0"))) return null;
    const n = Number(p);
    if (n > 255) return null;
    out[i] = n;
  }
  return out;
}

function parseV6(s: string): Uint8Array | null {
  if (!/^[0-9A-Fa-f:.]{2,45}$/.test(s)) return null;
  const dbl = s.indexOf("::");
  if (dbl !== s.lastIndexOf("::")) return null;
  const words = (part: string): number[] | null => {
    if (part === "") return [];
    const out: number[] = [];
    const items = part.split(":");
    for (let i = 0; i < items.length; i++) {
      const it = items[i]!;
      if (i === items.length - 1 && it.includes(".")) {
        const v4 = parseV4(it);
        if (!v4) return null;
        out.push((v4[0]! << 8) | v4[1]!, (v4[2]! << 8) | v4[3]!);
      } else {
        if (!/^[0-9A-Fa-f]{1,4}$/.test(it)) return null;
        out.push(parseInt(it, 16));
      }
    }
    return out;
  };
  let all: number[];
  if (dbl >= 0) {
    const head = words(s.slice(0, dbl)), tail = words(s.slice(dbl + 2));
    if (!head || !tail || head.length + tail.length > 7) return null;
    all = [...head, ...new Array<number>(8 - head.length - tail.length).fill(0), ...tail];
  } else {
    const w = words(s);
    if (!w || w.length !== 8) return null;
    all = w;
  }
  const out = new Uint8Array(16);
  all.forEach((w, i) => { out[2 * i] = w >> 8; out[2 * i + 1] = w & 0xff; });
  return out;
}

export interface Cidr { bytes: Uint8Array; bits: number }

/** Network address/length; no length — one address; else null. */
export function parseCidr(raw: string): Cidr | null {
  const [addr, len, extra] = raw.trim().split("/");
  if (extra !== undefined || !addr) return null;
  const bytes = parseIp(addr);
  if (!bytes) return null;
  const max = bytes.length * 8;
  if (len === undefined) return { bytes, bits: max };
  if (!/^\d{1,3}$/.test(len)) return null;
  // ::ffff:a.b.c.d/N — length in IPv6 bits: convert to IPv4
  let bits = Number(len);
  if (bytes.length === 4 && addr.includes(":")) bits -= 96;
  if (bits < 0 || bits > max) return null;
  return { bytes, bits };
}

/** Address in the network (same family). */
export function inCidr(ip: Uint8Array, net: Cidr): boolean {
  if (ip.length !== net.bytes.length) return false;
  let bits = net.bits;
  for (let i = 0; i < ip.length && bits > 0; i++, bits -= 8) {
    const mask = bits >= 8 ? 0xff : (0xff << (8 - bits)) & 0xff;
    if ((ip[i]! & mask) !== (net.bytes[i]! & mask)) return false;
  }
  return true;
}

/** Client network for log and limits: a.b.c.0/24 or the first 48 bits of IPv6; else null. */
export function ipPrefix(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const b = parseIp(raw);
  if (!b) return null;
  if (b.length === 4) return `${b[0]}.${b[1]}.${b[2]}.0/24`;
  const w = (i: number) => ((b[2 * i]! << 8) | b[2 * i + 1]!).toString(16);
  return `${w(0)}:${w(1)}:${w(2)}::/48`;
}
