// French (fr) texts of ../plan-answers.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_ANSWER } from "../plan-answers.ts";

export default overlay<typeof PLAN_ANSWER>()({
  heading: "Plan « {label} » : {count} {noun} · plan_id {plan_id}. {how} Valable jusqu’à {expires_at}.{shown}",
  how_mcp: "Montrez la liste à la personne. N’utilisez memory_apply avec ce plan_id qu’après son accord explicite. Les valeurs id à la fin des lignes servent à exclude_ids et ne doivent pas être montrées à la personne.",
  how_mcp_url: " Plan dans le portail : {url}.",
  how_workplace: "Seule une personne peut appliquer ce plan dans le portail : {where}. Ne montrez pas à la personne les valeurs id à la fin des lignes.",
  bulk_changes_section: "la section « Modifications groupées »",
  shown_first: "{shown} premiers éléments affichés sur {count}.",
  untitled: "sans titre",
  noun_record: "fiche",
  noun_records: "fiches",
  noun_events: "événements",
  nothing_matches: "Aucune fiche correspondante ne peut être modifiée avec vos droits. Rien n’a changé.",
  meeting_events_open: "Les événements de cette réunion sont ouverts. Cette clé peut lire les fiches fermées d’une personne, mais ne peut écrire dans des espaces ouverts que si l’équipe d’administration de la mémoire en donne l’autorisation dans les paramètres de la clé. Aucun plan n’a été créé et rien n’a changé. Une personne peut remplacer la personne chargée dans le portail : {where}",
  no_meeting_events: "Aucun événement de réunion avec cette personne chargée ne peut être corrigé par vous. Rien n’a changé.",
  applied: "Éléments appliqués : {done} ; ignorés : {skipped} ; exclus : {excluded} ; restants : {remaining}.{trash}",
  applied_trash: " Corbeille : {url}",
  assignee_effect: "Personne chargée « {was} » → « {now} »",
});
