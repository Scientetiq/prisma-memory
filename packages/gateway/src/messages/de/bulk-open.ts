// German texts of bulk "show to agents" in the workspace (table ../bulk-open.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { BULK_OPEN } from "../bulk-open.ts";

export default overlay<typeof BULK_OPEN>()({
  label: "Agenten zeigen",
  effect: "Agenten zeigen, nach der Prüfung auf Passwörter, Schlüssel und personenbezogene Daten",
  effect_derived:
    "Agenten zeigen, zusammen mit den zugehörigen Teilen ({n}), nach der Prüfung auf Passwörter, Schlüssel und personenbezogene Daten",
  human_only: "Nur Sie selbst können nach der Anmeldung am Arbeitsplatz Ihre Einträge gesammelt Agenten zeigen.",
  disabled:
    "Die Administration hat das gesammelte Zeigen von Einträgen für Agenten ausgeschaltet; einzeln können Sie sie weiterhin auf der Seite des Eintrags zeigen.",
  check_disabled:
    "Die Prüfung auf Passwörter, Schlüssel und personenbezogene Daten ist ausgeschaltet, deshalb können Einträge jetzt nicht gesammelt Agenten gezeigt werden.",
  types_invalid: "types: eine nicht leere Liste aus \"document\" und \"note\" ohne Wiederholungen.",
  space_invalid: "space: das Kürzel eines Ihrer Bereiche.",
  body_invalid: "Die Anfrage muss ein JSON-Objekt mit den optionalen Feldern space und types sein.",
  unknown_fields: "Unbekannte Felder: {fields}; angenommen werden nur space und types.",
  space_org: "Einträge aus dem Unternehmenswissen werden Agenten einzeln gezeigt, auf der Seite des Eintrags.",
  ids_only: "Ein Plan, der Einträge Agenten zeigt, nimmt nur eine Liste von Eintragskennungen an.",
});
