// German texts of document versions (table ../doc-versions.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { DOC_VERSION } from "../doc-versions.ts";

export default overlay<typeof DOC_VERSION>()({
  bad_id: "replaces: die Kennung des Dokuments, dessen neue Version diese Datei ist (eine Eintragskennung)",
  not_versionable:
    "Nur ein hochgeladenes Dokument kann eine neue Version bekommen: Besprechungen, Notizen, abgeleitete Einträge, Verzeichniskarten, Arbeitsprofile und Leitfäden von Bereichen können es nicht",
  not_current:
    "Das ist nicht die aktuelle Version des Dokuments: Laden Sie die neue Version mit replaces auf die aktuelle Version hoch",
  version_denied: "Nur wer das Dokument verfasst hat, kann eine neue Version davon hochladen",
  version_denied_key:
    "Nur wer das Dokument verfasst hat, kann mit einem Schlüssel eine neue Version davon hochladen; die verantwortliche Person des Bereichs kann ein fremdes Dokument am Arbeitsplatz ersetzen",
  version_space:
    "Eine neue Version bleibt im Bereich des Dokuments: Lassen Sie space weg oder nennen Sie den eigenen Bereich des Dokuments",
  version_format_org:
    "Im Unternehmenswissen kann eine PDF- oder Office-Datei noch keine neue Version werden: Laden Sie den Text (.md, .txt) als neue Version hoch oder laden Sie die Datei als eigenes Dokument hoch",
  original_not_stored:
    "Die Datei konnte nicht gespeichert werden und lässt sich deshalb nicht als neue Version verarbeiten: Versuchen Sie es später erneut",
  read_only: "Dieser Bereich ist für Sie nur lesbar: Hier kann keine neue Version hochgeladen werden",
  open_check_hint:
    "Das Dokument ist für Agenten sichtbar, deshalb muss seine neue Version die Prüfung auf Geheimnisse bestehen. Entfernen Sie diese Angaben aus der Datei oder verbergen Sie das Dokument vor Agenten („Vor Agenten verbergen“) und laden Sie dann die neue Version hoch",
  same_bytes: "Diese Datei ist bereits die aktuelle Version des Dokuments",
  older_version:
    "Diese Daten sind Version {n} dieses Dokuments; die aktuelle Version ist {m}. Um sie zurückzuholen, laden Sie die Datei mit replaces={id} hoch",
  older_version_workspace:
    "Diese Daten sind Version {n} dieses Dokuments; die aktuelle Version ist {m}. Um sie zurückzuholen, laden Sie die Datei am Arbeitsplatz als neue Version des Dokuments hoch",
  known_older: "Diese Datei ist bereits im Gedächtnis: {path} · {note}",
  head_converting: "Die aktuelle Version dieses Dokuments wird noch verarbeitet: Versuchen Sie es in einer Minute erneut",
  head_not_converted:
    "Die aktuelle Version dieses Dokuments konnte nicht verarbeitet werden und kann deshalb keine neue Version bekommen: Laden Sie die Datei als eigenes Dokument hoch",
  placements_dropped:
    "Die neue Version wird in {count} anderen Bereich(en) nicht angezeigt, in denen die vorherige Version abgelegt war: Sie können dort nicht mehr schreiben",
  accepted:
    "Neue Version {v} des Dokuments angenommen: {path} · Klasse {cls} · Indexierung gestartet; die vorherige Version bleibt über ihre Kennung lesbar",
  accepted_pending:
    "Neue Version {v} des Dokuments angenommen: {path} · Klasse {cls} · sie ersetzt die aktuelle Version, sobald sie umgewandelt und geprüft ist; bis dahin findet die Suche die aktuelle Version",
  pending_same_bytes: "Diese Datei wird bereits als neue Version {v} des Dokuments verarbeitet",
  placements_dropped_pending:
    "Nach der Verarbeitung wird die neue Version in {count} anderen Bereich(en) nicht angezeigt, in denen die vorherige Version abgelegt ist: Sie können dort nicht mehr schreiben",
  pending_conversion_failed:
    "Die neue Version konnte nicht umgewandelt werden, deshalb bleibt die vorherige Version die aktuelle",
  pending_open_check:
    "Die neue Version hat die Prüfung auf Geheimnisse nicht bestanden, deshalb bleibt die vorherige Version die aktuelle",
  pending_head_gone:
    "Das Dokument wurde gelöscht, während diese Datei als seine neue Version verarbeitet wurde: Die Datei wurde nicht hinzugefügt, und nur Sie sehen sie. Löschen Sie sie oder laden Sie sie als eigenes Dokument hoch",
  pending_head_moved:
    "Das Dokument wurde in einen anderen Bereich verschoben oder vor Agenten verborgen bzw. Agenten gezeigt, während diese Datei als seine neue Version verarbeitet wurde: Die Datei wurde nicht hinzugefügt, und nur Sie sehen sie. Laden Sie sie erneut als neue Version des Dokuments hoch, dort, wo es jetzt liegt, oder löschen Sie sie",
  pending_head_changed:
    "Die verantwortliche Person oder der Kreis der Lesenden des Dokuments hat sich geändert, während diese Datei als seine neue Version verarbeitet wurde: Die Datei wurde nicht hinzugefügt, und nur Sie sehen sie. Laden Sie sie erneut als neue Version hoch oder löschen Sie sie",
  pending_head_newer:
    "Nachdem die Verarbeitung dieser Datei fehlgeschlagen war, wurde eine neuere Version des Dokuments hinzugefügt; deshalb wurde die Datei nicht hinzugefügt, und nur Sie sehen sie. Laden Sie sie erneut als neue Version hoch, falls sie noch gebraucht wird, oder löschen Sie sie",
});
