// French names of the workspace sections an answer points to (table ../workplace-where.ts): the web app's own labels.
import { overlay } from "@memory/shared/i18n-overlay";
import type { WORKPLACE_WHERE } from "../workplace-where.ts";

export default overlay<typeof WORKPLACE_WHERE>()({
  section_trash: "Corbeille",
  section_record: "Fiche",
  in_section: "dans l’espace de travail, sous « {section} »",
});
