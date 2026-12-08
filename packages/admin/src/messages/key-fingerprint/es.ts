// Key fingerprint messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const FINGERPRINT_TEXT: Messages<typeof en.FINGERPRINT_TEXT> = {
  invalidJson: "Huella de la clave: pega la segunda línea completa de la salida del comando ({\"key_sha256\": …, \"key_prefix\": …})",
  secretEntered: "Este valor parece ser el secreto de la clave. Pega solo su huella en el panel de administración (la segunda línea de la salida del comando)",
  shaRequired: "Huella de la clave: indica el resumen SHA-256 del secreto, de 64 caracteres hexadecimales",
  prefixRequired: "Huella de la clave: indica el prefijo de la clave, es decir, los primeros 8 caracteres del secreto (mem_s_ y dos caracteres)",
};
