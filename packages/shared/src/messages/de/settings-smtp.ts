// German descriptions of the smtp.* settings (table ../settings-smtp.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-smtp.ts";

export default overlay<typeof M>()({
  enabled:
    "Versand von E-Mails: Freigaben, Anträge auf Löschung von Besprechungen, die Zusammenfassung für die Kuration, eine neue Besprechung an ihre Teilnehmenden. Aus – E-Mails warten in der Warteschlange; die Testnachricht funktioniert auch bei ausgeschaltetem Versand",
  host: "Mailserver: ein Hostname (mail.example.com) oder eine IPv4-Adresse, ohne Schema und Port",
  port: "Port: 587 – STARTTLS, 465 – TLS ab dem ersten Byte, 25 – keine Verschlüsselung",
  security:
    "Verschlüsselung: starttls (TLS über 587), tls (TLS ab dem ersten Byte, 465) oder none – Benutzername und Passwort werden im Klartext übertragen (nur zusammen mit insecure_ack)",
  insecure_ack:
    "Die Administration versteht, dass Benutzername, Passwort und E-Mails ohne Verschlüsselung im Klartext über das Netz laufen. Ohne diese Markierung wird der Modus none nicht gespeichert",
  ca_cert:
    "Stammzertifikat des Mailservers (PEM, eine Kette ist in Ordnung), wenn es von einer internen CA ausgestellt ist. Leer – die eingebaute Liste von Stammzertifikaten von Node.js",
  username: "Benutzername des Absenderkontos; leer – der Server nimmt E-Mails ohne Anmeldung an (Relay nach Adresse)",
  password: "Passwort des Absenderkontos: verschlüsselt gespeichert, wird nie an die Admin-Konsole zurückgegeben",
  from_address: "Absenderadresse, zum Beispiel memory@example.com: Von ihr aus wird jede E-Mail des Gedächtnisses gesendet",
  from_name: "Absendername in E-Mails; leer – der Name des Systems (locale.product_name, sonst der Name der Software)",
  admin_email:
    "E-Mail-Adresse der Administration für Benachrichtigungen des Gedächtnisses (Störungen, Berichte); leer – Benachrichtigungen erscheinen nur in der Admin-Konsole",
  timeout_sec: "Zeitlimit der Verbindung zum Mailserver und seiner Antwort, in Sekunden (1–120)",
  max_attempts:
    "Versuche, eine E-Mail zu senden (1–20): Nach dem letzten Fehlschlag erhält die E-Mail den Status „error“ mit der Ursache",
  retry_base_sec: "Pause vor einem erneuten Versuch, in Sekunden (1–3.600): bei jedem Versuch verdoppelt, höchstens eine Stunde",
  keep_days:
    "Wie viele Tage die Warteschlange gesendete und aufgegebene E-Mails aufbewahrt (das Protokoll „E-Mail“), danach werden die Zeilen gelöscht (1–365)",
});
