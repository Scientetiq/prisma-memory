// The search for a token in a text, on bytes, assuming nothing of the token's characters. The text as written is
// searched first (a token may hold a `%` of its own); then the text as bytes, every well-formed `%XX` one byte and all
// other text its UTF-8 (a `%` that does not begin a well-formed escape is text; a lone half of a surrogate pair is
// U+FFFD's bytes), is searched for the token's UTF-8 and, when every character of the token is at or below U+00FF, for
// its Latin-1 too. A token is found wholly or in part encoded, in either case of the hexadecimal digits. The egress
// client refuses an address that carries the run's access token with it (EgressOptions.token); the meeting kinds
// search their addresses, page tokens and item texts with it (meetings-common/call.ts). A pure function: no I/O.

const UTF8 = new TextEncoder();
const ESCAPE = /%[0-9A-Fa-f]{2}/g;
const ASCII = /^[\x00-\x7f]*$/;

/**
 * The bytes of a text as the search for the token reads it: every well-formed `%XX` one byte, all other text its UTF-8
 * (a `%` that does not begin a well-formed escape is text; a lone half of a surrogate pair is U+FFFD's bytes).
 */
function bytesOf(s: string): Uint8Array {
  // UTF-8 takes at most 3 bytes for one UTF-16 unit (4 for the two of a pair); an escape of 3 units gives 1
  const out = new Uint8Array(s.length * 3);
  let n = 0;
  let from = 0;
  for (const m of s.matchAll(ESCAPE)) {
    const at = m.index!;
    if (at > from) n += UTF8.encodeInto(s.slice(from, at), out.subarray(n)).written;
    out[n++] = Number.parseInt(m[0].slice(1), 16);
    from = at + 3;
  }
  if (from < s.length) n += UTF8.encodeInto(s.slice(from), out.subarray(n)).written;
  return out.subarray(0, n);
}

/** A byte sequence to search for, with its table of the longest proper prefix that is also a suffix (KMP). */
interface Needle { bytes: Uint8Array; table: Int32Array }

function needleOf(bytes: Uint8Array): Needle {
  const table = new Int32Array(bytes.length);
  for (let i = 1, k = 0; i < bytes.length; i++) {
    while (k > 0 && bytes[i] !== bytes[k]) k = table[k - 1]!;
    if (bytes[i] === bytes[k]) k++;
    table[i] = k;
  }
  return { bytes, table };
}

/** Whether `hay` holds the needle's bytes; a time linear in both lengths. */
function holds(hay: Uint8Array, { bytes, table }: Needle): boolean {
  if (bytes.length === 0 || bytes.length > hay.length) return false;
  for (let i = 0, k = 0; i < hay.length; i++) {
    while (k > 0 && hay[i] !== bytes[k]) k = table[k - 1]!;
    if (hay[i] === bytes[k]) k++;
    if (k === bytes.length) return true;
  }
  return false;
}

/** Whether a text carries the token, as it is or percent-encoded, wholly or in part. */
export type TokenSearch = (text: string) => boolean;

/**
 * The search for one token (an empty token is never found). The token's forms as bytes (its UTF-8, and its Latin-1
 * when every character is at or below U+00FF) are made once, when they are first needed, and kept with the search: a
 * search goes with the run whose token it holds.
 */
export function tokenSearch(token: string): TokenSearch {
  if (token === "") return () => false;
  const ascii = ASCII.test(token);
  let needles: Needle[] | null = null;
  return (text) => {
    if (text.includes(token)) return true;
    // without an escape the bytes are the text's UTF-8, where an ASCII token's bytes stand only for its own characters
    if (!text.includes("%") && ascii) return false;
    needles ??= [needleOf(UTF8.encode(token)),
      ...(!ascii && [...token].every((c) => c.codePointAt(0)! <= 0xff) ? [needleOf(Uint8Array.from(token, (c) => c.charCodeAt(0)))] : [])];
    const hay = bytesOf(text);
    return needles.some((n) => holds(hay, n));
  };
}
