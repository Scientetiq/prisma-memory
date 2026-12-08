// German descriptions of the security.* settings (table ../settings-security.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-security.ts";

export default overlay<typeof M>()({
  mode:
    "Sicherheitsmodus: basic – Agenten arbeiten ohne menschliche Gegenzeichnung, Abschwächungen wirken sofort mit einer Warnmeldung; advanced – Gegenzeichnungen, gerätegebundene Schlüssel, Offline-Signaturen. Wird nur mit der Schaltfläche „Gehärteten Modus einschalten“ und zurück nur durch die Anfrage von zwei Personen geändert",
  downgrade_delay_hours:
    "Wie viele Stunden nach der Signatur die Rückkehr von advanced zu basic wirksam wird (24–168). Eine Senkung ist eine Abschwächung",
});
