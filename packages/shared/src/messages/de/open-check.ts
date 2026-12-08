// German texts of the open check that people read: why a text was not checked and the reasons of the built-in rules
// (table ../open-check.ts). The reasons stand in the accusative without an article: they continue "scheint … zu enthalten".
import { overlay } from "../../i18n-overlay.ts";
import type { OPEN_CHECK_TEXT } from "../open-check.ts";

export default overlay<typeof OPEN_CHECK_TEXT>()({
  unchecked_timeout: "Zeitlimit der Inhaltsprüfung überschritten",
  unchecked_conversion_pending: "Das Dokument wird noch umgewandelt. Sein Text kann noch nicht geprüft werden",
  unchecked_conversion_failed: "Die Umwandlung des Dokuments ist fehlgeschlagen. Es gibt keinen Text zum Prüfen",
  unchecked_empty_text: "Im Dokument wurde kein Text erkannt, deshalb kann es nicht geprüft werden",
  unchecked_partial_text: "Einige Seiten sind Scans oder Bilder und konnten nicht geprüft werden",
  unchecked_original_unavailable:
    "Die Originaldatei kann gerade nicht aus dem Speicher gelesen werden, deshalb kann sie nicht geprüft werden",
  unchecked_original_too_large: "Das Textoriginal ist größer als {mb} MB und kann nicht vollständig geprüft werden",
  unchecked_tree_too_large:
    "Der Eintrag und der Verlauf seiner Änderungen sind zu groß für eine vollständige Prüfung",
  unchecked_check_failed: "Die Inhaltsprüfung wurde nicht abgeschlossen",
  unchecked_busy: "Der Prüfserver ist ausgelastet. Versuchen Sie es in einer Minute erneut",
  reason_memory_key: "Gedächtnisschlüssel (mem_…)",
  reason_gitlab_token: "GitLab-Token",
  reason_api_key_sk: "API-Schlüssel (sk-…)",
  reason_service_token: "Dienst-Token oder -Schlüssel (GitHub, Slack, Telegram, Google, Schlüssel von Cloud-Anbietern …)",
  reason_private_key: "privaten Schlüssel (BEGIN … PRIVATE KEY)",
  reason_aws_key: "AWS-Zugriffsschlüssel",
  reason_jwt: "JWT-Token",
  reason_bearer_token: "Autorisierungs-Token (Bearer …)",
  reason_password: "Passwort",
  reason_token_assignment: "Wert eines Schlüssels, Geheimnisses oder Tokens",
  reason_phone: "Telefonnummer",
  reason_email_near_name: "E-Mail-Adresse neben einem vollständigen Namen",
  reason_passport: "Passdaten",
  reason_inn: "Steuer-ID",
  reason_snils: "SNILS",
  reason_card: "Bankkartennummer",
  reason_amount: "Preis oder Betrag",
  reason_contract_number: "Vertragsnummer",
  reason_nda: "Kunden von der strengen NDA-Liste",
  reason_cloud_key: "Schlüssel eines Cloud-Anbieters oder Dienstes",
  reason_high_entropy_secret: "zufällig wirkendes Geheimnis (hohe Entropie)",
  reason_bank_account: "Bankkontonummer",
  reason_national_id: "Nummer eines Ausweisdokuments",
  reason_phone_intl: "Telefonnummer",
  reason_date_of_birth: "Geburtsdatum",
});
