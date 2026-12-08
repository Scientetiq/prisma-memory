// German problems of the SMTP settings (smtp.ts) (table ../setting-problems-smtp.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_SMTP } from "../setting-problems-smtp.ts";

export default overlay<typeof SP_SMTP>()({
  serverANameMailExampleCom: "server — ein Name (mail.example.com) oder eine IPv4-Adresse, ohne Schema und Port",
  portMustBe165535587: "Der Port muss 1–65535 sein (587 für STARTTLS, 465 für TLS)",
  encryptionMustBeStarttlsTlsOr: "Die Verschlüsselung muss STARTTLS, TLS oder keine Verschlüsselung sein",
  withoutEncryptionMailLoginAndPassword: "Ohne Verschlüsselung gehen E-Mails, Benutzername und Passwort im Klartext durch das Netzwerk; bestätigen Sie das Risiko oder wählen Sie STARTTLS",
  couldNotParseTheRootCertificate: "Das Stammzertifikat konnte nicht gelesen werden: {message}",
  loginMustBeOneLineAt: "Der Benutzername muss eine Zeile mit höchstens 254 Zeichen sein",
  senderAddressAnEMailMemory: "Absenderadresse — eine E-Mail-Adresse (memory@example.com)",
  senderNameMustBeOneLine: "Der Absendername muss eine Zeile mit höchstens 100 Zeichen sein, ohne Anführungszeichen und spitze Klammern",
  administratorEmailMustBeAnEmail: "Die E-Mail-Adresse der Administration muss eine gültige E-Mail-Adresse sein",
  timeoutMustBe1120Seconds: "Das Zeitlimit muss 1–120 Sekunden betragen",
  attemptsMustBe120: "Die Anzahl der Versuche muss 1–20 betragen",
  retryDelayMustBe13600: "Die Wartezeit vor einem erneuten Versuch muss 1–3600 Sekunden betragen",
  mailLogRetentionMustBe1: "Die Aufbewahrung des E-Mail-Protokolls muss 1–365 Tage betragen",
  aServerIsRequiredMailExample: "Ein Server ist erforderlich (mail.example.com)",
  aSenderAddressIsRequired: "Eine Absenderadresse ist erforderlich",
  aLoginIsSetWithoutA: "Ein Benutzername ist ohne Passwort gesetzt; setzen Sie ein Passwort oder leeren Sie den Benutzernamen, um ohne Anmeldung zu senden",
});
