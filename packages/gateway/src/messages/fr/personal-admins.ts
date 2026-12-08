// French texts of ../personal-admins.ts.
import { overlay } from "@memory/shared/i18n-overlay";
import type { PERSONAL_ADMIN } from "../personal-admins.ts";

export default overlay<typeof PERSONAL_ADMIN>()({
  confirmed: "Administrateur personnel confirmé : {login} ({how})",
  ended: "Administrateur personnel retiré : {login} ({how})",
  viaCli: "en ligne de commande sur le serveur",
  viaPanel: "dans le panneau, par {by}",
  directoryOff:
    "L’annuaire a été désactivé{who} : désormais, un administrateur personnel est confirmé sur le serveur (memory-admin personal-admin confirm)",
  outsideFactorReset:
    "Le second facteur pour la connexion depuis l’extérieur de {login} a été réinitialisé en ligne de commande sur le serveur ; sessions de la personne depuis l’extérieur terminées : {revoked}",
});
