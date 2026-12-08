// German descriptions of the agent_auth.* settings (table ../settings-agent_auth.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-agent_auth.ts";

export default overlay<typeof M>()({
  mode:
    "Wer Agenten über den Browser hereinlässt: external – ein externer OAuth-Anbieter (der Abschnitt „Agent-Anmeldung (OAuth)“, wie bisher), builtin – das Gedächtnis selbst (ein eingebauter Anmeldeserver auf der Agentenadresse, Einwilligung am Arbeitsplatz), off – niemand (nur persönliche Schlüssel). Ein Moduswechsel widerruft die Verbindungen des vorherigen Modus; builtin schaltet sich erst ein, wenn es bereit ist",
  clients:
    "Vorregistrierte Programme (Client-IDs): client_id, die Art des Programms, die Beschriftung auf dem Einwilligungsbildschirm, ob es eingeschaltet ist, Weiterleitungsadressen (wie bei den Edge-Ankern; {\"uri\"} – das eigene Schema des Programms). Ein Programm auszuschalten oder zu entfernen widerruft seine Verbindungen; das Entfernen einer Weiterleitungsadresse trennt niemanden – neue Anmeldungen darüber schlagen fehl, während bereits darüber erhaltene Verbindungen bestehen bleiben (zum Trennen: „Trennen“ durch die beschäftigte Person, auf der Personenkarte in der Admin-Konsole, oder das Programm ausschalten)",
  cimd_hosts:
    "Woher das Gedächtnis den „Pass“ eines Programms (das CIMD-Dokument) bezieht: Einträge der Form host/prefix/, zum Beispiel claude.ai/oauth/. Ein Dokument von einem anderen Host oder Pfad wird nicht geladen. Das Entfernen eines Eintrags widerruft die Verbindungen von Programmen von dieser Adresse",
  cimd_any_https:
    "Den „Pass“ eines Programms von jeder HTTPS-Adresse akzeptieren (außer IP-Adressen und IDN-Namen). Ein solches Programm wird auf dem Einwilligungsbildschirm als „nicht in der Liste bekannter Programme“ gekennzeichnet",
  dcr_enabled:
    "Automatische Client-Registrierung (DCR): Ein Programm bezieht eine Client-ID selbst. Standardmäßig aus; auf dem Einwilligungsbildschirm wird ein solches Programm als „nicht in der Liste bekannter Programme“ gekennzeichnet. Das Ausschalten widerruft alle solchen Verbindungen",
  dcr_limits:
    "Limits der automatischen Registrierung: per_day – Registrierungen pro Tag für das gesamte Gedächtnis (1–10.000), per_day_net – aus einem Netz (1–1.000), per_day_trusted – der Anteil des Tages für alle Egress-Netze von Cloud-Programmen (agent_auth.dcr_trusted_egress) zusammen, kleiner als per_day (0–9.999; andere Netze behalten immer per_day − per_day_trusted; standardmäßig die Hälfte), max_clients – aktive Programme (1–10.000), unused_hours – nach wie vielen Stunden ein Programm ohne eine einzige Anmeldung gelöscht wird (1–2.160)",
  dcr_trusted_egress:
    "Egress-Netze von Cloud-Programmen für die automatische Registrierung (CIDR): Der Betrieb trägt hier die veröffentlichten Egress-Bereiche von Anthropic (claude.ai) und OpenAI (ChatGPT) ein – sie registrieren pro beschäftigter Person ein Programm von wenigen gemeinsamen Adressen aus. Eine Registrierung von einer Adresse in diesen Netzen wird nicht auf per_day_net („aus einem Netz“) angerechnet, sondern auf den Anteil per_day_trusted von dcr_limits (gemeinsam für alle diese Netze, kleiner als das tägliche per_day); per_day, max_clients und das Limit pro Minute und Adresse gelten für alle. Verglichen wird die Verbindungsadresse (X-Forwarded-For nur von einem vertrauenswürdigen Proxy aus access.trusted_proxies), nicht das, was das Programm gesendet hat. Bis zu 256 Netze, höchstens /16 (IPv4) und /32 (IPv6) breit, ohne „das ganze Internet“, ohne Überschneidungen und ohne Sondernetze (Loopback, private und Dienstnetze, Link-Local, Multicast, Dokumentation, 6to4, Teredo, NAT64 und andere Übergangsbereiche). Ein Netz, das sich mit einem vertrauenswürdigen Proxy überschneidet, löst auf der Seite „Agentenanmeldung“ eine Warnung aus. Leer – das Limit pro Netz gilt für alle",
  connection_days:
    "Gültigkeitsdauer einer Agentenverbindung über die eingebaute Anmeldung, in Tagen (1–90); das Erneuern des Tokens verlängert sie nicht",
  idle_days: "Nach wie vielen Tagen ohne Nutzung eine Agentenverbindung abläuft (1–90)",
});
