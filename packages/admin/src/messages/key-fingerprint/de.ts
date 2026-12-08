// The key fingerprint errors in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const FINGERPRINT_TEXT: Messages<typeof en.FINGERPRINT_TEXT> = {
  invalidJson: "Fingerabdruck: Fügen Sie die vollständige zweite Zeile der Befehlsausgabe ein – {\"key_sha256\": …, \"key_prefix\": …}",
  secretEntered: "Das sieht nach dem Geheimnis des Schlüssels aus. Fügen Sie in die Admin-Konsole nur seinen Fingerabdruck ein (die zweite Zeile der Befehlsausgabe)",
  shaRequired: "Fingerabdruck: Geben Sie den SHA-256-Hash des Geheimnisses an – 64 Hexadezimalzeichen",
  prefixRequired: "Fingerabdruck: Geben Sie das Präfix des Schlüssels an – die ersten 8 Zeichen des Geheimnisses (mem_s_ und zwei Zeichen)",
};
