// Texts of the person's default for new records in the personal space, in the reader's language (table
// messages/upload-default.ts). Slots: {path} — the record path, {fields} — the names of refused body fields. No tool
// names: these answers go to the workspace, not to an agent.
import type { Message } from "@memory/i18n";
import { tr } from "@memory/i18n/context";
import { UPLOAD_DEFAULT } from "./messages/upload-default.ts";

export type UploadDefaultMessage = keyof typeof UPLOAD_DEFAULT;
type Slots = Partial<Record<"path" | "fields", string>>;

/** The text of a message with its slots filled in; a string is the {path} (a slot value is inserted as is, never as a pattern). */
export const uploadDefaultText = (id: UploadDefaultMessage, slots: string | Slots = ""): string =>
  tr(UPLOAD_DEFAULT[id] as unknown as Message<Slots>, typeof slots === "string" ? { path: slots } : slots);
