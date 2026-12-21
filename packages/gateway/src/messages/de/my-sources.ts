// German texts of the refusals of the page My sources (table ../my-sources.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { MY_SOURCES } from "../my-sources.ts";

export default overlay<typeof MY_SOURCES>()({
  consent_outdated: "Der Text der Einwilligung hat sich geändert. Lesen Sie den aktuellen Text und bestätigen Sie ihn",
  status_conflict: "Die Quelle kann das in ihrem jetzigen Zustand nicht tun",
  create_conflict:
    "Es wurde keine Quelle hinzugefügt: Sie haben die Höchstzahl an Quellen erreicht, oder Ihr Konto kann keine hinzufügen",
  name_invalid: "name: 1 bis 200 Zeichen, nicht nur Leerzeichen, ohne Steuerzeichen",
  body: "Der Anfragetext muss ein JSON-Objekt sein",
  accepted: "accepted: true, nachdem die Person den ihr gezeigten Text der Einwilligung bestätigt hat",
  consent_version: "consent_version: die Version des Einwilligungstextes, der der Person gezeigt wurde",
  receiving_off: "Der Empfang von Quellen ist in dieser Installation ausgeschaltet",
  kind_invalid: "kind: eine Kontoart, die Personen in dieser Installation selbst verbinden",
  language_invalid: "language: ein Sprachcode wie en oder en-US",
  oauth_body: "state und code: Zeichenketten mit 1 bis 2048 Zeichen",
  source_limit:
    "Es wurde keine Quelle hinzugefügt: Sie haben die Höchstzahl an Besprechungsquellen erreicht, noch nicht verbundene mitgezählt",
  oauth_app_missing: "Das Verbinden dieser Kontoart ist hier nicht eingerichtet, oder der Anbieter lehnt die Anwendung ab",
  oauth_scope_missing:
    "Der Anbieter hat eine Berechtigung nicht erteilt, die diese Quelle braucht. Verbinden Sie das Konto erneut und erlauben Sie sie",
  oauth_refused: "Das Konto ist nicht verbunden. Verbinden Sie es erneut",
  oauth_attempt_invalid: "Diese Anmeldung ist nicht mehr gültig. Beginnen Sie erneut",
  oauth_exchange_refused: "Der Anbieter hat die Anmeldung nicht abgeschlossen. Beginnen Sie erneut",
  oauth_provider_unavailable: "Der Anbieter hat keine verwertbare Antwort gegeben. Versuchen Sie es später erneut",
});
