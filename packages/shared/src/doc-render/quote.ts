// The text of a table cell in the stored text of a document: the cleaning of the source text, and the quoting that
// keeps it from passing for structure. The cell stands inside a table row, after a generated bar, so what is protected
// is what a reader finds inside a line: the bar itself, a wiki link, a note reference, a link and a page mark.
import { nf } from "../nf.ts";

const BACKSLASH = 0x5c, BAR = 0x7c, OPEN = 0x5b, CLOSE = 0x5d, CARET = 0x5e, PAREN = 0x28, LESS = 0x3c, BANG = 0x21;

/** Whether a code unit becomes a space, or is one: U+0000-U+0020, U+007F-U+009F, U+2028, U+2029. */
const blank = (c: number): boolean => c <= 0x20 || (c >= 0x7f && c <= 0x9f) || c === 0x2028 || c === 0x2029;

/** A text cleaned: control characters and line separators as spaces, a run of spaces as one, none at the ends, NFC. */
export function sourceText(raw: string): string {
  let out = "";
  let i = 0;
  while (i < raw.length) {
    while (i < raw.length && blank(raw.charCodeAt(i))) i += 1;
    const from = i;
    while (i < raw.length && !blank(raw.charCodeAt(i))) i += 1;
    if (i > from) out += out === "" ? raw.slice(from, i) : ` ${raw.slice(from, i)}`;
  }
  return nf(out, "NFC");
}

/**
 * A cleaned text as a table cell. It adds and never removes: a backslash before every `|`, before a `[` that `[` or `^`
 * follows, unless a backslash of the source already protects it, inside `](` before the parenthesis and inside `<!--`
 * before the exclamation mark; and a space after a last backslash, which would otherwise protect the closing bar.
 */
export function quoteCell(text: string): string {
  let out = "";
  let from = 0;
  let slashes = 0; // backslashes of the source directly before i
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c === BACKSLASH) {
      slashes += 1;
      continue;
    }
    const next = text.charCodeAt(i + 1);
    if (c === BAR
      || (c === OPEN && slashes % 2 === 0 && (next === OPEN || next === CARET))
      || (c === PAREN && text.charCodeAt(i - 1) === CLOSE)
      || (c === BANG && text.charCodeAt(i - 1) === LESS && text.startsWith("--", i + 1))) {
      out += `${text.slice(from, i)}\\`;
      from = i;
    }
    slashes = 0;
  }
  return out + text.slice(from) + (slashes > 0 ? " " : "");
}
