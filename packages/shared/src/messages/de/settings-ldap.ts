// German descriptions of the ldap.* settings (table ../settings-ldap.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-ldap.ts";

export default overlay<typeof M>()({
  enabled:
    "Anmeldung am Arbeitsplatz mit dem Unternehmenskonto (LDAP-Verzeichnis, Active Directory). Schalten Sie sie ein, wenn die Controller, das Dienstkonto, der Base-DN und die Zugriffsgruppe ausgefüllt sind; führen Sie zuerst „Verbindung testen“ aus",
  servers:
    "Verzeichniscontroller: Hostnamen (dc1.example.com oder example.com – dann wird jede Adresse des Namens geprüft) oder IP-Adressen. Der Port ist ein eigenes Feld",
  port: "Port des Verzeichnisses; 0 – je nach Modus: 636 für LDAPS, 389 für StartTLS und ohne Verschlüsselung",
  tls_mode:
    "Verschlüsselung: ldaps (TLS ab dem ersten Byte), starttls (TLS über 389) oder none – keine Verschlüsselung, Passwörter werden im Klartext übertragen (nur zusammen mit insecure_ack)",
  insecure_ack:
    "Die Administration versteht, dass Passwörter von Personen ohne Verschlüsselung im Klartext über das Netz laufen. Ohne diese Markierung wird der Modus none nicht gespeichert",
  ca_cert:
    "Stammzertifikat des Verzeichnisses (PEM, eine Kette ist in Ordnung): Das Zertifikat des Controllers wird dagegen geprüft. Leer – die eingebaute Liste von Stammzertifikaten von Node.js (eine Firmen-CA ist darin meist nicht enthalten)",
  tls_server_name:
    "Name für die Zertifikatsprüfung, wenn die Controller als IP-Adressen angegeben sind (zum Beispiel, wenn der Domainname vom Gedächtnis-Server aus nicht aufgelöst wird): example.com oder dc1.example.com",
  bind_dn:
    "DN des Dienstkontos des Gedächtnisses im Verzeichnis (nur Lesezugriff): Es sucht die Person, bevor das Passwort geprüft wird",
  bind_password: "Passwort des Dienstkontos: verschlüsselt gespeichert, wird nie an die Admin-Konsole zurückgegeben",
  base_dn: "Wo nach Personen gesucht wird: DC=example,DC=com oder OU=…,DC=example,DC=com",
  user_filter:
    "Suchfilter für eine Person: {account} – der kurze Kontoname, {upn} – der Name, wie er eingegeben wurde (jsmith@example.com). Die Ersetzungen werden maskiert; wird mehr als ein Eintrag gefunden, wird die Anmeldung abgelehnt",
  login_groups:
    "Gruppen, die Zugriff auf das Gedächtnis geben: ein DN oder ein Name (CN). Ein Mitglied erhält bei der ersten Anmeldung eine Personenkarte; ohne Gruppe meldet sich niemand an. Eine Gruppe gibt nur die Anmeldung – Rollen vergibt die Administration",
  nested_groups:
    "Verschachtelte Gruppen mitzählen (die Regel der transitiven Mitgliedschaft von Active Directory) – nur für Gruppen, die per DN angegeben sind. Aus – direkte Mitgliedschaft (memberOf) ist erforderlich",
  domains:
    "Im Anmeldenamen erlaubte Domains (example.com, corp.test, EXAMPLE für EXAMPLE\\jsmith); leer – jede Domain, die Person wird über den Filter gefunden",
  attributes:
    "Namen der Verzeichnisattribute: Kurzname, E-Mail-Adresse (wird zum Benutzernamen im Gedächtnis), vollständiger Name, Abteilung, Gruppen, stabile Kennung (objectGUID – die Verknüpfung mit der Personenkarte), Personalnummer, Stellenbezeichnung (Verzeichnissuche), Vorname (wie der Arbeitsplatz die Person anspricht; wird bei jeder Anmeldung aktualisiert)",
  connect_timeout_sec:
    "Zeitlimit für eine Verbindung zu einem Controller, in Sekunden (1–60): Auf jede Adresse wird bei der Verfügbarkeitsprüfung so lange gewartet",
  timeout_sec: "Zeitlimit für eine Verzeichnisoperation (Bind, Suche), in Sekunden (1–120)",
  max_failures_per_ip:
    "Fehlgeschlagene Anmeldungen von einer Adresse innerhalb der letzten ldap.failure_window_minutes Minuten, nach denen die Anmeldung von dort ausgesetzt wird (Antwort 429)",
  max_failures_per_login:
    "Fehlgeschlagene Anmeldungen in Folge für ein Konto (der Zähler wird zurückgesetzt, wenn seit dem letzten Fehlschlag ldap.failure_window_minutes vergangen sind) – halten Sie den Wert UNTER der Sperrschwelle des Verzeichnisses, mit einer Reserve für die Person (die Regel steht in der Beschreibung des Fensters), sonst sperrt Raten über das Gedächtnis das Konto in der Domäne. Solange die Schwelle des Verzeichnisses unbekannt ist – 2. Ein Konto hat einen Zähler, in welcher Form der Name auch eingegeben wird (Kurzname, E-Mail-Adresse, Name mit Domain): Gezählt wird nach dem gefundenen Verzeichniseintrag; auch ein Versuch, den das Verzeichnis nicht beantwortet hat, zählt; ein Neustart des Gateways setzt den Zähler nicht zurück",
  failure_window_minutes:
    "Fenster fehlgeschlagener Verzeichnisanmeldungen, in Minuten (5–1.440). Pro Konto werden Fehlschläge in Folge gezählt, so wie Active Directory sie zählt: Der Zähler wird zurückgesetzt, wenn seit dem letzten Fehlschlag das Fenster vergangen ist; pro Adresse – innerhalb der letzten Minuten des Fensters. Setzen Sie das Fenster nicht kürzer als das Fenster, nach dem das Verzeichnis seinen Zähler für falsche Passwörter zurücksetzt, und die Fehlschläge pro Konto (max_failures_per_login) auf höchstens T − R, wobei T die Sperrschwelle des Verzeichnisses ist und R = max(2, T/3 aufgerundet) die Reserve an Versuchen für die Person: Schwelle 5 – höchstens 3, Schwelle 10 – höchstens 6. Solange Schwelle und Fenster des Verzeichnisses unbekannt sind – 2 Fehlschläge und 30 Minuten. Wirkt ab dem nächsten Versuch, ohne Neustart; eine Änderung des Fensters löscht bereits erfasste Fehlschläge nicht",
  group_sync_minutes:
    "Wie oft das Gateway die Mitgliedschaft in Verzeichnisgruppen prüft, die an Bereiche gebunden sind, in Minuten (0–1.440): Wer einer Gruppe beigetreten ist, wird Mitglied, wer sie verlassen hat, verliert die Mitgliedschaft. 0 – nur über die Schaltfläche („Gruppen jetzt prüfen“ in der Admin-Konsole, „Jetzt aktualisieren“ für die verantwortliche Person) und bei der Anmeldung einer Person; dann läuft die Gruppenmitgliedschaft außerdem nie ab (ldap.group_stale_hours gilt nicht), und „Betriebsbereitschaft“ warnt. Ein fehlgeschlagener Abgleich erscheint im Bericht und im Systemzustand; eine Mitgliedschaft, die ldap.group_stale_hours lang nicht bestätigt wurde, wird entfernt, bis das Verzeichnis antwortet",
  group_max_members:
    "Größte Verzeichnisgruppe, die an einen Bereich gebunden werden kann (1–5.000): Eine größere wird abgelehnt; eine Gruppe, die nach dem Binden über das Limit gewachsen ist, wird nicht mehr abgeglichen – ihre Mitgliedschaft friert ein, mit einer Zeile im Morgenbericht",
  project_groups_base:
    "Wo nach Gruppen für Bereiche gesucht wird: der DN eines Verzeichniszweigs (OU=Projects,DC=example,DC=com). Leer – jede Gruppe unter ldap.base_dn; eine Gruppe außerhalb des Zweigs kann nicht gebunden werden",
  password_login:
    "Personen können sich auf der eigenen Anmeldeseite des Arbeitsplatzes mit dem Verzeichnispasswort anmelden. false – Personen melden sich nur über den Identitätsanbieter an (ausschalten, wenn der Identitätsanbieter einen zweiten Faktor verlangt): Die Seite zeigt nur die Schaltfläche des Identitätsanbieters und lehnt das Passwort ab. Wirkt nur, solange die Anmeldung über den Identitätsanbieter eingeschaltet ist, und wird abgelehnt, solange sie aus oder nicht ausgefüllt ist; der Identitätsanbieter kann nicht ausgeschaltet werden, solange hier false steht. Personensuche, Gruppen und die Passwortprüfung der Anmeldung von außen nutzen weiterhin das Verzeichnis",
  group_stale_hours:
    "Stunden nach der letzten erfolgreichen Prüfung einer Verzeichnisgruppe, nach denen ihre Mitglieder die Mitgliedschaft verlieren, die sie über diese Gruppe haben (0–720; 0 – nie, wie bisher). Gilt bei einem nicht erreichbaren oder ausgeschalteten Verzeichnis und bei einer im Verzeichnis gelöschten Gruppe; die nächste erfolgreiche Synchronisierung stellt die Mitgliedschaft wieder her, außer bei einer Gruppe über ldap.group_max_members (eine Synchronisierung füllt sie nicht wieder auf: Erhöhen Sie das Limit oder heben Sie die Verknüpfung auf). Nicht kürzer als zwei Synchronisierungsperioden (ldap.group_sync_minutes) plus eine Stunde; solange das Verzeichnis eingeschaltet und die periodische Synchronisierung aus ist (0), läuft nichts ab, und die Betriebsbereitschaft warnt",
});
