// Strict parsing of the query string and the form body (RFC 6749 §3.1): a parameter twice — invalid_request; a parameter
// without a value — as if it were absent; control characters in a name or value — invalid_request; a string over the
// limit — refused whole. Parsing never throws (params.fuzz.test.ts holds this).

/** Value limits: state — up to 512, login_hint — up to 254, scope — up to 512; the whole string — up to 4 KiB. */
export const PARAM_LIMITS = { text: 4096, form: 8192, state: 512, login_hint: 254, scope: 512 } as const;

export type ParamsProblem = "too_long" | "control" | "duplicate";

export interface Params {
  /** null — the parse is clean; otherwise the first problem found */
  problem: ParamsProblem | null;
  /** parameter value; repeated, empty or absent — undefined */
  get(name: string): string | undefined;
  /** the parameter occurred more than once */
  duplicated(name: string): boolean;
}

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/;

const empty = (problem: ParamsProblem): Params => ({ problem, get: () => undefined, duplicated: () => false });

/** Parsing of application/x-www-form-urlencoded (a query string without "?" or a form body). */
export function parseParams(text: string, limit: number = PARAM_LIMITS.text): Params {
  if (typeof text !== "string" || text.length > limit) return empty("too_long");
  const values = new Map<string, string>();
  const dup = new Set<string>();
  let problem: ParamsProblem | null = null;
  for (const [k, v] of new URLSearchParams(text)) {
    if (CONTROL.test(k) || CONTROL.test(v)) {
      problem ??= "control";
      dup.add(k);
      continue;
    }
    // RFC 6749 §3.1: a parameter without a value counts as absent (and is not a repetition)
    if (v === "") continue;
    if (values.has(k) || dup.has(k)) {
      dup.add(k);
      values.delete(k);
      problem ??= "duplicate";
      continue;
    }
    values.set(k, v);
  }
  return { problem, get: (name) => (dup.has(name) ? undefined : values.get(name)), duplicated: (name) => dup.has(name) };
}

/** Scopes from the request: unknown ones are dropped silently, mcp:memory is always issued. */
export const GRANTED_SCOPE = "mcp:memory";
