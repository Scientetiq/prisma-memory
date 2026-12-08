// German texts of the original-storage notes (table ../original-storage.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { ORIGINAL_STORAGE } from "../original-storage.ts";

export default overlay<typeof ORIGINAL_STORAGE>()({
  storage_not_configured:
    "Der Text wurde ohne die Originaldatei gespeichert: Für diese Klasse ist kein Objektspeicher eingerichtet.",
  storage_unavailable: "Der Text wurde ohne die Originaldatei gespeichert: Der Objektspeicher ist nicht erreichbar.",
  storage_refused: "Der Text wurde ohne die Originaldatei gespeichert: Der Objektspeicher hat die Datei abgelehnt.",
  conversion_not_configured:
    "Das Dokument wurde nicht angenommen: Sein Original konnte nicht gespeichert werden, weil für diese Klasse kein Objektspeicher eingerichtet ist.",
  conversion_unavailable:
    "Das Dokument wurde nicht angenommen: Sein Original konnte nicht gespeichert werden, weil der Objektspeicher nicht erreichbar ist.",
  conversion_refused: "Das Dokument wurde nicht angenommen: Der Objektspeicher hat seine Originaldatei abgelehnt.",
  health_not_configured:
    "Der Originalspeicher (Klasse: {cls}) ist nicht eingerichtet; beim letzten Upload wurde das Original nicht gespeichert.",
  health_unavailable: "Der Originalspeicher (Klasse: {cls}) war beim letzten Upload nicht erreichbar.",
  health_refused: "Der Originalspeicher (Klasse: {cls}) hat den letzten Upload abgelehnt.",
  state_unavailable: "Das Ergebnis des Uploads des Originals konnte nicht gelesen werden.",
});
