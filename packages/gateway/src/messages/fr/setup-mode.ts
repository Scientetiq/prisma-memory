// French (fr) texts of ../setup-mode.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { SETUP_MODE } from "../setup-mode.ts";

export default overlay<typeof SETUP_MODE>()({
  advanced: "Le mode de configuration n’existe que dans le mode de sécurité basic",
  hours: "hours est un nombre entier de 1 à {max}",
  session: "Seule une personne de l’équipe d’administration connectée en session personnelle via le fournisseur d’identité ouvre le mode de configuration",
  extend: "Le mode de configuration est ouvert et, pendant cette période, la clé système ou provision a modifié la connexion de l’équipe d’administration ou votre rôle d’administration : il n’est donc pas prolongé. Fermez d’abord le mode de configuration ; il pourra ensuite être rouvert",
  extendUnread: "Le mode de configuration est ouvert et ce que l’automatisation a modifié pendant cette période n’a pas pu être lu : il n’est donc pas prolongé. Réessayez ou fermez d’abord le mode de configuration",
  revoke: "revoke_system_keys vaut true ou est absent",
});
