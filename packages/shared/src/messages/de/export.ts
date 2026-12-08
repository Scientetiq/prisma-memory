// German texts of the memory export that people read (table ../export.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { EXPORT_TEXT } from "../export.ts";

export default overlay<typeof EXPORT_TEXT>()({
  readme: "# Export des Gedächtnisses\n\nDieses Archiv ist ein Export des Unternehmensgedächtnisses in offenen Formaten (Format `prisma-memory-export/1`).\n\n- `spaces/<slug>/space.json` beschreibt einen Bereich: Name, Art, Standardklasse, Beschreibung, verantwortliche Person und was exportiert wurde.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.md` ist ein Eintrag: YAML-Kopfteil, danach der Text in Markdown.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.json` enthält die vollständigen Metadaten desselben Eintrags.\n- `spaces/<slug>/originals/<id>/<file name>` ist die Originaldatei, Byte für Byte so, wie sie gespeichert war.\n- `index.jsonl` listet jeden Eintrag mit seinem Pfad und dem SHA-256 seiner Markdown-Datei und seines Originals auf.\n- `manifest.json` ist der letzte Eintrag: was exportiert wurde, von wem, wann, die Anzahlen und was übersprungen wurde.\n\nDer Pfad eines Eintrags in diesem Archiv ist der Pfad, den Agenten zitieren (`/spaces/<slug>/<type>/<yyyy>/<mm>/<id>`); ein\nZitat führt also zu einer Datei hier. Frühere Versionen eines Eintrags sind mit `is_current: false` enthalten; der\nPapierkorb nicht. Suchindizes, Embeddings und Interna der Zugriffssteuerung gehören nicht zum Export.\n\n**Ein Archiv ohne `manifest.json` ist unvollständig**: Der Export wurde vorzeitig beendet, und `EXPORT-INCOMPLETE.txt` nennt den Grund.\n\nDas Archiv besteht aus reinen Daten: Wer die Datei besitzt, kann jeden darin enthaltenen Eintrag lesen, auch die, die\nvor KI-Agenten verborgen waren. Bewahren Sie es so auf wie die Datenbank selbst.\n",
  incomplete: "Dieser Export ist UNVOLLSTÄNDIG: Er wurde vor dem Ende abgebrochen, und manifest.json wurde nicht geschrieben.\nGrund: {reason}\nZuletzt geschriebener Eintrag: {last}\nGeschriebene Einträge: {records}\nFühren Sie den Export erneut aus, um ein vollständiges Archiv zu erhalten.\n",
  disabled: "Der Export von Bereichen ist von der Administration ausgeschaltet",
  humanOnly: "Nur eine Person am Arbeitsplatz kann einen Bereich exportieren",
  roleOwner: "Nur die verantwortliche Person dieses Bereichs kann ihn exportieren",
  roleMember: "Nur die verantwortliche Person oder ein Mitglied dieses Bereichs kann ihn exportieren",
  personalOwner: "Nur die verantwortliche Person eines persönlichen Bereichs kann ihn exportieren",
  dailyLimit: "Sie haben die Zahl der pro Tag erlaubten Exporte erreicht ({limit}); versuchen Sie es später erneut",
  busyPerson: "Ein Export von Ihnen läuft bereits; warten Sie, bis er fertig ist",
  busyTotal: "Es laufen gerade zu viele Exporte; versuchen Sie es in einer Minute erneut",
  auditUnavailable: "Das Audit-Protokoll ist nicht verfügbar, deshalb kann der Export nicht starten; versuchen Sie es später erneut",
});
