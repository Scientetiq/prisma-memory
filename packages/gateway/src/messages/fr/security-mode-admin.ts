// French (fr) texts of ../security-mode-admin.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { SM_ADMIN } from "../security-mode-admin.ts";

export default overlay<typeof SM_ADMIN>()({
  same: "Le mode est déjà {mode}",
  pending: "Une demande de retour au mode basic existe déjà. Signez-la ou annulez-la",
  notReady: "Le retour ne peut pas encore être exécuté : une autre personne de l’équipe d’administration doit signer et le délai doit être écoulé",
  notFound: "Introuvable",
  state: "La demande est déjà signée, annulée ou exécutée",
  retireMissing: "Les dernières ancres internes appliquées ne sont pas un « document de retrait ». Appliquez un document de retrait signé par 2 signataires sur 3 (rechargement des ancres)",
  retireStale: "Le document de retrait a été appliqué avant cette demande : il n’a donc pas été signé pour elle. Utilisez un nouveau document de retrait avec un numéro de série plus élevé",
  retireUnverified: "Le document de retrait de la base de données diffère de celui dont la passerelle a vérifié les signatures. Rechargez les ancres (memory-admin-cli anchors reload) et réessayez",
  retireUnconfirmed: "Les workers n’ont pas encore vérifié les signatures du document de retrait. Redémarrez les workers pour qu’ils rechargent les ancres, puis réessayez dans une minute",
  anchorsUnverified: "La base de données contient des ancres internes plus récentes que celles vérifiées par la passerelle. Rechargez les ancres (memory-admin-cli anchors reload) et réessayez",
  anchorsDisabled: "Le marqueur « ancres désactivées » a retiré les ancres internes. La passerelle n’a pas vérifié les signatures des ancres de la base de données. Retirez les ancres avec un document de retrait signé par 2 signataires sur 3 (memory-admin-cli anchors draft --retire) puis réessayez",
  rolesNotSplit: "{why}. Rien n’est écrit : le mode reste basic, les clés système et les sessions ne sont pas révoquées",
  reasonLength: "Le motif du retour doit comporter de {min} à 500 caractères",
  confirmationInvalid: "Confirmation : kind pris dans la liste, subjects avec 1 à 50 chaînes de 300 caractères au plus chacune, note de 300 caractères au plus, et digests associant chaque clé à son empreinte",
  fingerprintMissing: "Confirmez la valeur affichée. Une empreinte manque pour {keys}. Utilisez le bouton de confirmation dans « État de préparation » pour voir et confirmer la valeur",
  valueChanged: "La valeur a changé depuis que vous l’avez vue : {keys}. Actualisez la page et confirmez de nouveau",
  rolesNotSplitWhy: "Le mode advanced est fermé dans cette version (roles_not_split) : il ne peut pas encore vérifier que chaque service a son propre mot de passe de base de données — la passerelle et les workers peuvent encore dériver le leur du PG_APP_PASSWORD commun, et les workers ne peuvent alors pas confirmer la ligne des ancres indépendamment de la passerelle ; un plancher signé « advanced » activerait donc advanced sans cette frontière",
  rolesNotSplitWhyDb: "Le mode advanced est fermé dans cette version tant que la séparation des rôles n’est pas portée : la base de données ne peut pas encore vérifier que chaque service a son propre mot de passe de base de données, de sorte que les workers ne pourraient pas confirmer la ligne des ancres indépendamment de la passerelle",
});
