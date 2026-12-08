// German descriptions of the limits.* settings (table ../settings-limits.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-limits.ts";

export default overlay<typeof M>()({
  personal_per_minute:
    "Limits pro Minute eines persönlichen Schlüssels nach Bucket: Namen von MCP-Tools und REST-Buckets (me_audit, me_keys, ingest, status, original, directory – Verzeichnissuche, pro Sitzung am Arbeitsplatz oder Dienstschlüssel; deletion_requests – die Liste der Anträge auf Löschung von Besprechungen, die jede Seite des Arbeitsplatzes abfragt). Dienstlasten des Arbeitsplatzes haben eigene Buckets, standardmäßig 120: session_me – das Profil per Sitzung (berührt nicht das memory_me der Agenten), me_keys_view – Listen von Schlüsseln und Verbindungen per Sitzung (Ausstellen und Widerrufen – me_keys), nav – die Zusammenfassung des Menüs; open_preview – „Für Agenten freigeben“: was die Prüfung gefunden hat und wer den Eintrag sehen wird (standardmäßig 30), show_anyway – ob diese Aktion eingeschaltet ist, für die Eintragsseite (standardmäßig 120); ein Dienstschlüssel erhält × limits.service_key_multiplier. Jeder Bucket ist eine ganze Zahl von 1 bis 100.000: 0 würde stillschweigend alles verbieten und wird deshalb nicht gespeichert",
  process_now_per_hour:
    "Wie oft pro Stunde eine Person die sofortige Verarbeitung einer Besprechung anfordern darf (memory_process_now), 1–1.000",
  directory_cache_sec:
    "Verzeichnissuche (GET /api/v1/directory/search): wie viele Sekunden die Antwort des Verzeichnisses für dieselbe Abfrage wiederverwendet wird, 0–3.600; 0 – kein Cache",
  personal_keys_max:
    "Wie viele aktive persönliche Schlüssel eine Person für sich ausstellen darf (der Arbeitsplatz, POST /api/v1/me/keys)",
  projects_per_person:
    "Wie viele Bereiche eine Person selbst anlegen darf: Projekte am Arbeitsplatz und Teambereiche über einen Agenten (memory_space_create), archivierte ausgenommen. Gezählt werden Bereiche, die die Person angelegt hat, nicht die, für die sie verantwortlich ist: Die Übergabe der Verantwortung verbraucht das Limit nicht. Die Administration legt ohne Limit an",
  service_key_multiplier:
    "Um das Wievielfache die Limits pro Minute aus limits.personal_per_minute für einen Dienstschlüssel höher sind",
  upload_max_bytes:
    "Größte Größe einer hochgeladenen Datei, in Bytes: von 1 MiB (1048576) bis 20 MiB (20971520). Das Upload-Schema lehnt eine Datei über 20 MiB ohnehin ab",
  upload_daily:
    "Wie viele neue Dateien (Dokumente und Besprechungstranskripte) und Mebibyte eine Person pro Tag hochladen darf – mit allen ihren Schlüsseln, Agenten und dem Arbeitsplatz zusammen: files (1–1.000.000), mib (1–10.485.760). Der Tag folgt der Zeitzone des Nachtfensters. Das erneute Hochladen einer bereits hochgeladenen Datei oder desselben Besprechungstextes verbraucht nichts; Transkripte, die der Besprechungsdienst im Namen einer Person sendet, werden nicht gezählt. Über dem Limit wird ein Upload in klaren Worten abgelehnt („Sie können morgen weitermachen oder die Administration bitten, das Limit anzuheben“); Lesen und Suchen funktionieren wie gewohnt",
  remember_max_tokens:
    "Längster Text einer Notiz (memory_remember und andere Textschreibvorgänge), in Tokens; ein längerer Text wird mit dem Rat abgelehnt, ihn als Dokument hochzuladen",
  read_default_tokens:
    "Wie viel von einem Eintrag ein memory_read zurückgibt, wenn der Agent max_tokens nicht setzt, in geschätzten Tokens (eine ganze Zahl von 1.000 bis 64.000, höchstens limits.read_max_tokens). Die Schätzung zählt nach Schrift: etwa 0,35 Token pro lateinischem Buchstaben, 0,45 pro kyrillischem Buchstaben, 1,1 pro chinesischem oder japanischem Zeichen, sodass ein Teil eines russischen Eintrags in Zeichen kürzer ist als der eines englischen. Ein längerer Eintrag wird mit next_range fortgesetzt",
  read_max_tokens:
    "Höchste Anzahl Tokens eines Eintrags, die ein Lesevorgang zurückgeben darf, welches max_tokens die Anfrage auch nennt",
  preauth:
    "Anfragelimits pro Minute vor der Schlüsselprüfung – vor der Datenbank und dem Audit-Protokoll; die Zähler liegen im Speicher des Gateways (ein Neustart setzt sie zurück). per_address_per_minute – von einer Client-Adresse (die Adresse nach X-Forwarded-For von einem vertrauenswürdigen Proxy), 60–100.000; proxy_per_minute – wenn die Client-Adresse der vertrauenswürdige Proxy selbst war (er hat kein X-Forwarded-For hinzugefügt, deshalb teilen sich alle darüber eine Adresse), 600–1.000.000; global_per_minute – alle Anfragen zusammen, getrennt je Kanal (intern, Agenten-Hosts, extern – Verkehr zur externen Adresse zehrt nicht am Limit interner Dienste), 1.000–10.000.000; auth_failures_per_minute – fehlgeschlagene Schlüsselprüfungen von einer Adresse, 5–10.000: Darüber erhalten Anfragen mit unbekanntem oder falschem Schlüssel von dieser Adresse bis zum Ende der Minute 429 (ein Schlüssel, der die Prüfung von dieser Adresse in den letzten 15 Minuten bestanden hat, wird durchgelassen), und das Audit-Protokoll erhält ein Ereignis statt eines pro Fehlschlag. Eine IPv6-Adresse wird nach ihrem /64-Netz gezählt. Der Server der Admin-Konsole und des Arbeitsplatzes (die Netze, aus denen der Systemschlüssel akzeptiert wird, und der Server des Arbeitsplatzes) wird nicht gezählt. Abwägung: Solange der Proxy X-Forwarded-For hinzufügt, gilt das Limit für jeden Client; ohne ihn teilen sich alle hinter dem Proxy proxy_per_minute (etwa 100 Anfragen pro Sekunde), und ein lauter Client kann es den anderen für eine Minute wegnehmen; Fehlschläge von der eigenen Adresse des Proxys sperren niemanden aus, sie gelangen nur nicht mehr in das Audit-Protokoll. 0 in einem Feld schaltet dieses Limit aus",
  plan_max_items:
    "Größte Anzahl von Einträgen in einem Plan für Sammeländerungen (1–2.000); darüber das Kriterium eingrenzen. Abgeleitete Einträge werden als Folgen gesondert gezählt",
  export_daily:
    "Wie viele Bereichsexporte eine Person innerhalb von 24 Stunden starten darf (1–1.000), gezählt aus dem Audit-Protokoll",
});
