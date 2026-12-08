// German texts of the mail about linked accounts (table ../mail-identity.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-identity.ts";

export default overlay<typeof M>()({
  subjectBoth: "Die mit Ihrem Profil in {product} verknüpften Konten haben sich geändert",
  subjectAdded: "Ein Konto wurde mit Ihrem Profil in {product} verknüpft",
  subjectRemoved: "Die Verknüpfung eines Kontos mit Ihrem Profil in {product} wurde aufgehoben",
  intro:
    "Die Administration von {product} hat geändert, welche Konten mit Ihrem Profil in {product} verknüpft sind.",
  added: "Verknüpft: {account} {id}.",
  removed: "Verknüpfung aufgehoben: {account} {id}.",
  agents:
    "Ein verknüpftes Konto dient der Anmeldung bei {product}, und Agenten handeln darüber in Ihrem Auftrag, auch mit Ihren persönlichen Einträgen.",
  unexpected: "Falls Sie das nicht erwartet haben, wenden Sie sich umgehend an die Administration von {product}.",
  keys: "Ihre Schlüssel und Verbindungen: {where}",
  keysPlace: "am Arbeitsplatz von {product}",
  systemAd: "Konto im Firmenverzeichnis",
  systemSap: "SAP-Konto",
  systemTelegram: "Telegram-Konto",
  systemHub: "Konto im internen Portal",
  systemSso: "Single-Sign-on-Konto",
  systemOther: "Konto",
});
