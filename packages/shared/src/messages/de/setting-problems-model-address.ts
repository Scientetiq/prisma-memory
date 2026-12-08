// German problems of the model address (models/address.ts) (table ../setting-problems-model-address.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_ADDRESS } from "../setting-problems-model-address.ts";

export default overlay<typeof SP_MODEL_ADDRESS>()({
  modelAddress: "Modelladresse: {problem}{detail}{hint}",
  detail: " ({detail})",
  unspecifiedHint: "; 0.0.0.0 und :: sind Bind-Adressen, keine Ziele: 127.0.0.1 oder den Dienstnamen verwenden",
  notAUrl: "keine gültige URL (höchstens 2048 Zeichen; Leerzeichen und Steuerzeichen sind nicht erlaubt)",
  scheme: "nur Adressen mit http:// und https:// sind erlaubt",
  userinfo: "Benutzername oder Passwort in der Adresse sind nicht erlaubt; den Schlüssel in das Feld „API-Schlüssel“ eintragen",
  query: "ein Query-String (?…) ist in einer Basisadresse nicht erlaubt",
  fragment: "ein Fragment (#…) ist in einer Basisadresse nicht erlaubt",
  path: "der Pfad darf keine Segmente „.“ oder „..“, keine Backslashes und keine kodierten Schrägstriche enthalten",
  host: "die Adresse hat keinen Host",
  port: "der Port muss zwischen 1 und 65535 liegen",
  refusedAddress: "diese Adresse ist für ein Modell nie erlaubt (Link-Local, Cloud-Metadaten, unspezifiziert, Multicast, Broadcast oder reserviert)",
});
