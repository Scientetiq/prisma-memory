import { tr } from "@memory/i18n/context";
import { H } from "./messages/health.ts";

/** A data class as the health checks show it, in the reader's language ("open", "closed"); any other value as it is. */
export const classWord = (cls: string): string => (cls === "open" ? tr(H.classOpen) : cls === "closed" ? tr(H.classClosed) : cls);
