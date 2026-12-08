// German descriptions of the meetings.* settings (table ../settings-meetings.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-meetings.ts";

export default overlay<typeof M>()({
  consent_version:
    "Version des Einwilligungstextes der Teilnehmenden: Eine Besprechung wird nur mit consent.version gleich diesem Wert akzeptiert. Ändern Sie sie zusammen mit dem Text – die vorherige Version wird dann nicht mehr akzeptiert. v0 – ein Entwurf, bis Ihre Rechts- und Personalabteilung den Text freigeben",
  consent_text:
    "Einwilligungstext, den die sendende Seite einer Besprechung mit einem Häkchen bestätigt (ein Transkriptionsdienst, ein Agent, ein Skript); ein Agent sieht ihn in der 400-Antwort und unter GET /api/v1/meetings/consent",
  upload_ticket_ttl_sec:
    "Wie viele Sekunden ein einmaliger Upload-Link für Besprechungen funktioniert (POST /api/v1/meetings/uploads, das Tool memory_meeting_upload): Danach nimmt der Link keine Datei mehr an (404), und der Agent fordert einen neuen an",
  upload_max_mb:
    "Größtes Transkript über einen einmaligen Link, in MB (1–50): gilt für Links, die nach dem Speichern ausgestellt werden; größer – 413, und der Link wird nicht verbraucht",
  notify_participants:
    "E-Mail an Teilnehmende über eine Besprechung: eine neue Besprechung – an die erkannten Teilnehmenden außer der Besprechungsleitung; hat die Besprechungsleitung eine Person hinzugefügt – an diese Person. Titel, Datum, Besprechungsleitung und ein Link, ohne den Text der Besprechung. Wird nur gesendet, wenn E-Mail eingeschaltet ist (smtp.enabled)",
});
