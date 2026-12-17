// The trust anchors page of the admin panel in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const KIND_TITLES: Messages<typeof en.KIND_TITLES> = { inner: "Intern (Administration und Einstellungen)", edge: "Externer Perimeter (Edge und Brücke)" };

export const DRAFT_ERRORS: Messages<typeof en.DRAFT_ERRORS> = {
    stepup: "Ein Entwurf erfordert eine kürzliche Berührung des Sicherheitsschlüssels: Melden Sie sich erneut mit Ihrem Schlüssel an und versuchen Sie es noch einmal.",
    role: "Die Administration erstellt den Entwurf; das Sicherheitsaudit hat nur Lesezugriff.",
    failed: "Entwurf nicht erstellt: Das Gateway hat nicht geantwortet. Versuchen Sie es später erneut.",
    roles_not_split: "Entwurf nicht erstellt: Eine Untergrenze für den erweiterten Modus ist in dieser Version nicht verfügbar (roles_not_split). Das System kann noch nicht prüfen, ob jeder Dienst ein eigenes Datenbankpasswort hat. Erstellen Sie ein Dokument ohne diese Untergrenze: memory-admin anchors draft --floor basic.",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Vertrauensanker sind eine Datei, die von zwei von drei Unterzeichnenden signiert wird: Netzwerke und Konten der Administration, ihre Sicherheitsschlüssel und festgeschriebene Werte wichtiger Einstellungen. Solange die Anker gelten, lassen sich diese Einstellungen nur mit einer neuen signierten Datei ändern. Ohne Datei der Unterzeichnenden auf dem Server sind die Anker inaktiv, und die Einstellungen kommen aus der Datenbank.",
  trustAnchors: "Vertrauensanker",
  trustAnchors2: "Vertrauensanker",
  anchorStatus: "Status der Anker",
  status: "Status",
  theSettingsPolicyFileDoesNotMatchTheSigned: "Die Richtliniendatei der Einstellungen stimmt nicht mit der signierten Datei überein: Änderungen an den Einstellungen sind gesperrt, bis die Anker neu signiert sind.",
  theSettingsPolicyFileMatchesTheSignedFile: "Die Richtliniendatei der Einstellungen stimmt mit der signierten Datei überein.",
  tag1AnchorsAreInForceTag1Value2: "<tag1>Die Anker gelten.</tag1> {value2}",
  inactiveAnchors: "<tag1>Die Anker sind inaktiv</tag1> – die Einstellungen kommen aus der Datenbank (alter Stand). Anker gelten nur in einer Installation, die zum Laden der signierten Dateien eingerichtet ist.",
  unpinnedSettings: "Nicht festgeschrieben oder abweichend von der Datenbank: Diese Einstellungen gelten als nicht gesetzt, bis eine neue Ankerdatei sie festschreibt:",
  appliedDocuments: "Angewendete Dokumente",
  noAnchorsHaveBeenAppliedYet: "Es wurden noch keine Anker angewendet.",
  document: "Dokument",
  serial: "Seriennummer",
  applied: "Angewendet",
  signers: "Unterzeichnende",
  document2: "Dokument",
  serial2: "Seriennummer",
  applied2: "Angewendet",
  signers2: "Unterzeichnende",
  signerKeyFingerprint: "Fingerabdruck des Schlüssels der Unterzeichnenden",
  tag1Value2Tag1: "<tag1>{value2}</tag1>",
  newDocumentForSigning: "Neues Dokument zum Signieren",
  theDraftUsesTheCurrentStatePinnedAnchorSettings: "Der Entwurf verwendet den aktuellen Stand: festgeschriebene Ankereinstellungen (bei Geheimnissen nur ein HMAC-Fingerabdruck), Admin-Konten, ihre Sicherheitsschlüssel und Netzwerke der Konsole. Seine Seriennummer folgt auf das zuletzt angewendete Dokument. Zwei von drei Unterzeichnenden signieren offline: Jede Person führt ssh-keygen -Y sign -f KEY -n memory-anchors-inner trust-anchors-inner.json aus (KEY ist ihr ed25519-Schlüssel) und benennt die entstandene Datei trust-anchors-inner.json.sig in trust-anchors-inner.json.sig.N um (jede unterzeichnende Person verwendet ein anderes N). Prüfen Sie vor dem Anwenden mit memory-admin anchors verify <folder>; der Ordner muss im Gateway-Container lesbar sein.",
  aMemoryAdministratorPreparesTheDraft: "Die Administration erstellt den Entwurf.",
  downloadTrustAnchorsInnerJsonDraft: "Entwurf trust-anchors-inner.json herunterladen",
  serialNo: (value0: string | number): string => `Nr.\u00A0${value0}`,
};
