// German texts of ../open-check-health.ts (the open check's line in the health check of the admin panel). {lane}, {lanes}, {at}, {threads}, {sec}, {busy}, {timeouts} stay as in the table; the lane code names (short, long) stay as they are.
import { overlay } from "../../i18n-overlay.ts";
import type { OPEN_CHECK_HEALTH } from "../open-check-health.ts";

export default overlay<typeof OPEN_CHECK_HEALTH>()({
  lane_failure: "{lane} – letzter Fehler {at}",
  paused: "Der Thread der Freigabeprüfung konnte nicht starten (Warteschlangen: {lanes}). Schreibvorgänge in die offene Klasse werden mit „Prüfserver ausgelastet“ abgelehnt. Der nächste Schreibvorgang versucht den Start nach {sec} s erneut. Geschlossenes Schreiben, Lesen und Suche funktionieren weiterhin",
  retry: "der Prüf-Thread konnte beim letzten Mal nicht starten. Der nächste Schreibvorgang versucht es erneut (Warteschlangen: {lanes})",
  running: "Laufende Threads: {threads}; Warteschlange voll: {busy} abgelehnt, {timeouts} mit Zeitüberschreitung (seit dem Start)",
  test_failing: "„Text testen“ in der Admin-Konsole: Der Thread konnte beim letzten Mal nicht starten. Die nächste Prüfung versucht es erneut (Einträge sind nicht betroffen)",
});
