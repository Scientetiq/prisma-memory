// French (fr) texts of ../bulk-open.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { BULK_OPEN } from "../bulk-open.ts";

export default overlay<typeof BULK_OPEN>()({
  label: "Montrer aux agents",
  effect: "Montrer aux agents après la vérification des mots de passe, des clés et des données personnelles",
  effect_derived: "Montrer aux agents avec ses parties ({n}) après la vérification des mots de passe, des clés et des données personnelles",
  human_only: "Seule une personne connectée au portail peut montrer ses fiches aux agents en une seule fois.",
  disabled: "L’équipe d’administration a désactivé l’affichage de plusieurs fiches aux agents en une seule fois ; vous pouvez toujours les montrer une par une sur la page de la fiche.",
  check_disabled: "La vérification des mots de passe, des clés et des données personnelles est désactivée : les fiches ne peuvent donc pas être montrées aux agents en une seule fois pour le moment.",
  types_invalid: "types : une liste non vide de « document » et « note », sans répétition.",
  space_invalid: "space : le nom technique de l’un de vos espaces.",
  body_invalid: "La requête doit être un objet JSON avec les champs facultatifs space et types.",
  unknown_fields: "Champs inconnus : {fields} ; seuls space et types sont acceptés.",
  space_org: "Les fiches de l’espace de l’entreprise sont montrées aux agents une par une, sur la page de la fiche.",
  ids_only: "Un plan qui montre des fiches aux agents n’accepte qu’une liste d’identifiants de fiches.",
});
