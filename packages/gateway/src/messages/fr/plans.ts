// French (fr) texts of ../plans.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_TEXT } from "../plans.ts";

export default overlay<typeof PLAN_TEXT>()({
  label_delete: "Mettre à la corbeille",
  label_close: "Masquer aux agents",
  label_promote: "Déplacer",
  label_move_space: "Déplacer entre espaces",
  label_purge: "Supprimer définitivement",
  label_correct_bulk: "Corriger la personne chargée dans les événements de réunion",
  effect_return: "Retour dans l’espace personnel",
  effect_to: "{label} vers {target}",
  effect_derived: "{effect} avec les fiches dérivées ({count})",
  effect_trash: "{effect} ; dans la corbeille pendant {days} jours.",
  effect_purge: "{effect} ; impossible à restaurer",
  effect_close: "{effect} ; les agents avec une clé personnelle ne verront plus la fiche",
  correct_sent: "Envoyé pour confirmation",
  correct_done: "Personne chargée corrigée",
  correct_pending: "Corriger la personne chargée",
  correct_change: "Personne chargée « {was} » → « {now} »",
  space_title: "« {name} »",
});
