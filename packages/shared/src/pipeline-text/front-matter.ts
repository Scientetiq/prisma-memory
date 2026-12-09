// The flat YAML header `--- … ---` at the start of a Markdown or text record: the chunker and the describe stage of the
// workers read it, and the gateway reads a document's own date out of it at upload. One reader for all of them.
import { PY_WS_CLASS, pySplitOnce, pySplitlines, pyStrip, pyStripChars } from "./pytext.ts";

const FRONT = new RegExp(`^---[${PY_WS_CLASS}]*\\n([\\s\\S]*?)\\n---[${PY_WS_CLASS}]*\\n`, "u");

/** Flat YAML header `--- … ---` at the text start: pairs and header length; `null` — no header. */
export function matchFrontMatter(text: string): { block: string; end: number } | null {
  const m = FRONT.exec(text);
  return m ? { block: m[1] as string, end: m[0].length } : null;
}

/** Strips the YAML header (flat `name: value`), returns [meta, body]. */
export function splitFrontMatter(md: string): [Record<string, string>, string] {
  const fm = matchFrontMatter(md);
  if (!fm) return [{}, md];
  const entries: Array<[string, string]> = [];
  for (const line of pySplitlines(fm.block)) {
    if (line.includes(":") && !line.startsWith(" ")) {
      const [k, v] = pySplitOnce(line, ":") as [string, string];
      entries.push([pyStrip(k), pyStripChars(pyStrip(v), "'\"")]);
    }
  }
  return [Object.fromEntries(entries), md.slice(fm.end)];
}
