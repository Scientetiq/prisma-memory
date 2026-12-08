// Security keys (WebAuthn) in the admin console, in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
    stepup_required: "Bestätigen Sie zuerst Ihre Identität durch Berühren eines registrierten Schlüssels („Durch Berührung bestätigen“)",
    admin_webauthn_missing: "Sie haben noch keine Schlüssel – registrieren Sie Ihren ersten Schlüssel",
    webauthn_failed: "Der Schlüssel hat die Aktion nicht bestätigt. Versuchen Sie es erneut",
};

export const TRANSPORT_TITLES: Messages<typeof en.TRANSPORT_TITLES> = {
    usb: "USB", nfc: "NFC", ble: "Bluetooth", internal: "integriert", hybrid: "Telefon", "smart-card": "Smartcard",
};

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = { memory_admin: "Administration", security_auditor: "Sicherheitsaudit" };

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  notSso: "Sicherheitsschlüssel gehören zu einer Sitzung mit Unternehmensanmeldung: Melden Sie sich an der Konsole über die Unternehmensanmeldung an",
  notCompletedResponseValue1: (value1) => `Nicht abgeschlossen: Antwort ${value1}`,
  keyRegistered: "Schlüssel registriert",
  touchAcceptedYouCanRemoveAKeyOrAdd: "Berührung akzeptiert: Sie können einige Minuten lang einen Schlüssel entfernen oder einen neuen hinzufügen",
  noKeyID: "Keine Schlüssel-ID",
  keyRemovedItCanNoLongerBeUsedTo: "Schlüssel entfernt: Er kann nicht mehr zur Anmeldung verwendet werden",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Ein Sicherheitsschlüssel (USB, NFC oder Fingerabdruck) bestätigt die Anmeldung an der Konsole und wichtige Aktionen per Berührung. Bewahren Sie mindestens zwei Schlüssel auf: Ihren Hauptschlüssel und einen Ersatzschlüssel an einem sicheren Ort. Zum Hinzufügen eines zweiten Schlüssels oder zum Entfernen eines Schlüssels müssen Sie einen registrierten Schlüssel berühren.",
  webauthnKeys: "WebAuthn-Schlüssel",
  noActiveKeysAddYourFirstKeyBelowIt: "Keine aktiven Schlüssel. Fügen Sie unten Ihren ersten Schlüssel hinzu – dafür ist keine Berührung nötig.",
  label: "Bezeichnung",
  connection: "Verbindung",
  added: "Hinzugefügt",
  lastSignIn: "Letzte Anmeldung",
  label2: "Bezeichnung",
  unlabelled: "ohne Bezeichnung",
  canBeCopied: "kopierbar",
  thisKeyCanBeCopiedBetweenDevicesPasswordManager: "Dieser Schlüssel kann zwischen Geräten kopiert werden (Passwortmanager oder Cloud)",
  disabled: "ausgeschaltet",
  thisKeyCanNoLongerSignInItWas: "Dieser Schlüssel kann sich nicht mehr anmelden: Er wurde ausgeschaltet (Kopie vermutet oder von Ihnen oder einer anderen Person entfernt)",
  connection2: "Verbindung",
  added2: "Hinzugefügt",
  lastSignIn2: "Letzte Anmeldung",
  noSignInsYet: "noch keine Anmeldungen",
  sinceValue1: "seit {value1}",
  delete: "Löschen",
  unlabelled2: "ohne Bezeichnung",
  deleteKeyValue1ItCanNoLongerSignIn: (value1) => `Schlüssel „${value1}“ löschen? Er kann sich dann nicht mehr anmelden; zur Wiederherstellung ist eine erneute Registrierung nötig.`,
  nobodyHasAnAdministratorOrSecurityAuditorRole: "Niemand hat die Rolle Administration oder Sicherheitsaudit.",
  who: "Wer",
  role: "Rolle",
  keys: "Schlüssel",
  enoughKeys: "Genug Schlüssel?",
  who2: "Wer",
  role2: "Rolle",
  keys2: "Schlüssel",
  enoughKeys2: "Genug Schlüssel?",
  enough: "genug",
  fewerThanValue1: "weniger als {value1}",
  noKeys: "keine Schlüssel",
  webauthnKeys2: "WebAuthn-Schlüssel",
  myKeys: "Meine Schlüssel",
  yourSessionDetails: "Details Ihrer Sitzung",
  securityKeysBelongToCompanySignInYouSigned: "Sicherheitsschlüssel gehören zur Unternehmensanmeldung. Sie haben sich mit admin@local angemeldet – melden Sie sich ab und nutzen Sie die Unternehmensanmeldung, um Ihre Schlüssel hinzuzufügen.",
  yourKeys: "Ihre Schlüssel",
  emergencyAccessIsOpenANewKeyCanBe: "Der Notfallzugriff ist geöffnet: Ein neuer Schlüssel kann ohne Berührung eines alten hinzugefügt werden, um verlorene Schlüssel zu ersetzen. Das wird unter „Warnmeldungen“ angezeigt.",
  everyoneSKeys: "Schlüssel aller",
  activeKeysHeldByEachAdministratorAndSecurityAuditor: "Aktive Schlüssel aller Personen mit der Rolle Administration oder Sicherheitsaudit. Wer einen Schlüssel verloren hat, entfernt ihn selbst mit dem Ersatzschlüssel. Bleibt kein Schlüssel übrig, nutzen Sie den Notfallzugriff.",
  everyoneSKeys2: "Schlüssel aller",
};

export const REGISTER_CLIENT_TEXT: Messages<typeof en.REGISTER_CLIENT_TEXT> = {
  noWebauthn: "Dieser Browser kann Sicherheitsschlüssel unter dieser Adresse nicht verwenden: Öffnen Sie die Konsole über HTTPS (zum Testen über localhost)",
  theKeyDidNotRespondTryAgain: "Der Schlüssel hat nicht geantwortet – versuchen Sie es erneut",
  touchYourSecurityKey: "Berühren Sie Ihren Sicherheitsschlüssel …",
  couldNotCompleteTheActionTryAgain: "Die Aktion konnte nicht abgeschlossen werden – versuchen Sie es erneut",
  waitingForKey: "Warten auf Schlüssel …",
  confirmWithATouch: "Durch Berührung bestätigen",
  touchTheNewSecurityKey: "Berühren Sie den neuen Sicherheitsschlüssel …",
  theKeyDidNotRespondTryAgain2: "Der Schlüssel hat nicht geantwortet – versuchen Sie es erneut",
  couldNotCompleteTheActionTryAgain2: "Die Aktion konnte nicht abgeschlossen werden – versuchen Sie es erneut",
  forExampleMainKeySpareInSafe: "Zum Beispiel: Hauptschlüssel, Ersatz im Tresor",
  tag1KeyLabelTag1Value2: "<tag1>Bezeichnung des Schlüssels</tag1>{value2}",
  waitingForKey2: "Warten auf Schlüssel …",
  addKey: "Schlüssel hinzufügen",
};
