// The name under which people see the system: a value an installation may set (setting locale.product_name), or the
// software's own name. One rule for what such a value may hold, shared by the setting's validator and by every reader:
// the same value lands in mail subjects ("<name>: …"), in the sender name of mail and in the labels of authenticator
// apps and security keys, so it is one line of plain text without the characters those places give a meaning to.
// Pure module: no dependencies, no I/O.

/** The software's own name: what people see while the installation gives none. */
export const DEFAULT_PRODUCT = "Prisma Memory";

/** At most this many code points. */
export const PRODUCT_NAME_MAX = 40;

/** Why a value is refused as the system's name; null — accepted (the empty string too: it means the software's name). */
export type ProductNameRefusal =
  | "not_text"    // not a string
  | "padded"      // spaces at the start or the end
  | "line_break"  // more than one line
  | "control"     // a control character (\p{Cc})
  | "format"      // an invisible format character (\p{Cf}), such as a direction override
  | "reserved"    // one of < > " :
  | "too_long";   // more than PRODUCT_NAME_MAX code points

/** The characters the places of the name give a meaning to: mail headers, HTML, the label of an otpauth URI. */
export const PRODUCT_NAME_RESERVED = ["<", ">", "\"", ":"] as const;

const LINE_BREAK = /[\n\r\u000b\u000c\u0085\u2028\u2029]/u;
const CONTROL = /\p{Cc}/u;
const FORMAT = /\p{Cf}/u;
const RESERVED = /[<>":]/u;

/** The class of refusal of a value of the system's name, or null when the value is accepted. */
export function productNameRefusal(value: unknown): ProductNameRefusal | null {
  if (typeof value !== "string") return "not_text";
  if (value === "") return null;
  if (LINE_BREAK.test(value)) return "line_break";
  if (CONTROL.test(value)) return "control";
  if (FORMAT.test(value)) return "format";
  if (value.trim() !== value) return "padded";
  if (RESERVED.test(value)) return "reserved";
  if ([...value].length > PRODUCT_NAME_MAX) return "too_long";
  return null;
}

/** The system's name a value gives: the value when it is accepted and not empty, else the software's name. */
export function productNameFrom(value: unknown): string {
  return typeof value === "string" && value !== "" && productNameRefusal(value) === null ? value : DEFAULT_PRODUCT;
}
