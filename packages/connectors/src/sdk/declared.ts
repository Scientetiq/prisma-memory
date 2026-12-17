// The marks of ConnectorErrors: the ConnectorError constructor (errors.ts) records here the code and the Retry-After it
// checked, and the core's classification of exceptions (failure.ts) reads them back. The marks are keyed by identity: a
// WeakMap lookup runs no code of the object, and the object's own, mutable `code` is never read. Inside the package only:
// the package root does not export this module.

/** The code and the vendor's Retry-After that the ConnectorError constructor checked; frozen, so a reader cannot change it. */
export interface DeclaredMark { readonly code: string; readonly retryAfterSec: number | null }

/** ConnectorErrors built by the SDK's constructor, with the code the constructor checked (module-internal). */
const DECLARED = new WeakMap<object, DeclaredMark>();

/** A Retry-After of 0 … 86 400 whole seconds, or null. */
const retry = (v: unknown): number | null => (typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v <= 86_400 ? v : null);

/** Called only by the ConnectorError constructor of the SDK. */
export function markDeclared(e: object, code: string, retryAfterSec: number | null): void {
  DECLARED.set(e, Object.freeze({ code, retryAfterSec: retry(retryAfterSec) }));
}

/** The frozen mark the ConnectorError constructor left on this value, or undefined (a lookup by identity only). */
export function declaredMark(e: unknown): DeclaredMark | undefined {
  return (typeof e === "object" && e !== null) || typeof e === "function" ? DECLARED.get(e as object) : undefined;
}
