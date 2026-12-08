// German texts of document versions in the workspace. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const VERSIONS_TEXT: Messages<typeof en.VERSIONS_TEXT> = {
  title: "Versionen",
  hint: "Eine neue Version ersetzt die vorherige in der Suche und für Agenten. Frühere Versionen bleiben erhalten: Öffnen Sie eine, um sie zu lesen oder ihre Datei herunterzuladen.",
  version: (n: number): string => `Version ${n}`,
  current: "aktuell",
  thisPage: "Sie sind hier",
  open: "Öffnen",
  by: (who: string): string => `von ${who}`,
  unknownSize: "Größe unbekannt",
  processing: "wird verarbeitet",
  notAccepted: "nicht angenommen",
  olderNotice: "Das ist eine frühere Version des Dokuments. Suche und Agenten verwenden die aktuelle Version.",
  openCurrent: "Aktuelle Version öffnen",

  /** The page of a converted new version that the worker has not finished yet. */
  pendingLead: "Neue Version, wird verarbeitet.",
  pendingText: "Sie ersetzt die aktuelle Version, sobald die Datei umgewandelt und geprüft ist. Bis dahin verwenden Suche und Agenten die aktuelle Version.",
  /** A converted new version that did not replace the current one. */
  refusedLead: "Diese neue Version wurde nicht angenommen.",
  refusedFallback: "Die vorherige Version ist weiterhin die aktuelle.",
  forDocument: "Dokument öffnen",

  upload: {
    button: "Neue Version hochladen",
    summary: "Neue Version hochladen",
    hint: "Wählen Sie die aktualisierte Datei. Sie ersetzt dieses Dokument in der Suche; die aktuelle Version bleibt im Verlauf. Um eine frühere Version zurückzuholen, laden Sie sie herunter und hier wieder hoch.",
    file: "Datei",
    busy: "Wird hochgeladen …",
    noFile: "Wählen Sie zuerst eine Datei",
    accepted: (n: number): string => `Version ${n} ist hochgeladen und jetzt die aktuelle Version.`,
    acceptedPending: (n: number): string => `Version ${n} ist hochgeladen. Sie wird zur aktuellen Version, sobald die Datei verarbeitet ist; bis dahin bleibt die aktuelle Version in Gebrauch.`,
    same: "Diese Datei ist bereits die aktuelle Version des Dokuments.",
    samePending: (n: number): string => `Diese Datei wird bereits als Version ${n} verarbeitet. Sie wird zur aktuellen Version, sobald die Verarbeitung endet; bis dahin bleibt die vorherige Version in Gebrauch.`,
    failed: "Die neue Version wurde nicht hochgeladen.",
    notCurrent: "Es gibt eine neuere Version dieses Dokuments. Öffnen Sie die aktuelle Version und laden Sie die Datei dort hoch.",
    network: "Der Upload hat das Gedächtnis nicht erreicht. Prüfen Sie die Verbindung und versuchen Sie es erneut.",
  },

  /** "My records": a document with earlier versions, and a converted new version still waiting. */
  badge: (n: number): string => `${n} Versionen`,
  badgeTitle: "Dieses Dokument hat frühere Versionen: Sie sind auf seiner Seite aufgelistet",
  badgePending: "Neue Version · wird verarbeitet",
  badgeRefused: "Neue Version · nicht angenommen",

  /** Delete of a document with earlier versions: the whole chain goes to the trash and comes back together. */
  deleteConfirm: (n: number): string =>
    `Dieses Dokument mit ${n === 1 ? "seiner früheren Version" : `seinen ${n} früheren Versionen`} löschen? Sie verschwinden sofort aus Suche und Ansicht und kommen gemeinsam in den Papierkorb; Sie können sie gemeinsam wiederherstellen, bis die Aufbewahrungsfrist des Papierkorbs endet (30 Tage).`,

  /** Delete on the page of a new version still being processed or not accepted: only this upload goes, not the document. */
  deletePendingConfirm: "Diese hochgeladene neue Version löschen? Nur dieser Upload kommt in den Papierkorb; das Dokument und seine Versionen bleiben unverändert. Sie können sie wiederherstellen, bis die Aufbewahrungsfrist des Papierkorbs endet (30 Tage).",

  /** Stage hints of the worker's finisher (codes `version_wait:*` and `version_refused`). */
  stageWait: { title: "wartet auf die aktuelle Version des Dokuments", advice: "Nichts zu tun: Versuche werden nicht verbraucht; die neue Version wird abgeschlossen, sobald das Dokument frei ist." },
  stageRefused: { title: "die neue Version wurde dem Dokument nicht hinzugefügt", advice: "Ein erneuter Versuch führt zum selben Ergebnis. Öffnen Sie den Eintrag: Dort steht, warum und was mit der Datei zu tun ist." },

  badId: "Unbekanntes Dokument: Öffnen Sie das Dokument und laden Sie die neue Version auf seiner Seite hoch",
};
