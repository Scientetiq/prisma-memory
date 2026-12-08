// The key fingerprint errors in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const FINGERPRINT_TEXT: Messages<typeof en.FINGERPRINT_TEXT> = {
  invalidJson: "Empreinte : collez la seconde ligne complète de la sortie de la commande : {\"key_sha256\": …, \"key_prefix\": …}",
  secretEntered: "Cela ressemble au secret de la clé. Collez uniquement son empreinte dans la console d’administration (la seconde ligne de la sortie de la commande)",
  shaRequired: "Empreinte : indiquez le hachage SHA-256 du secret : 64 caractères hexadécimaux",
  prefixRequired: "Empreinte : indiquez le préfixe de la clé : les 8 premiers caractères du secret (mem_s_ et deux caractères)",
};
