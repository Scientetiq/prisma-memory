// French (fr) texts of ../edge-open.ts: what a person does next when the installer could not open a switch of the external access.
import { overlay } from "@memory/shared/i18n-overlay";
import type { EDGE_OPEN } from "../edge-open.ts";

export default overlay<typeof EDGE_OPEN>()({
  runModeUser:
    "Certains services n’ont pas encore signalé qu’ils tournent dans leurs conteneurs : cela se règle de soi-même quelques minutes après un démarrage, attendez et relancez la commande ; si cela persiste, vérifiez que tous les services de l’installation tournent",
  anchorsUnknown:
    "Les services n’ont pas encore confirmé les ancres de confiance en vigueur : cela se règle de soi-même quelques minutes après un démarrage, attendez et relancez la commande ; si cela persiste, vérifiez que les ancres sont installées sur les deux serveurs",
  reconcileDirty:
    "La dernière comparaison du serveur externe avec le serveur interne ne s’est pas terminée proprement. La page « Export vers le périmètre externe » du panneau d’administration montre les fiches en trop, celles qui manquent et un canari trouvé ; si elle ne montre rien de tout cela, la comparaison elle-même n’a pas pu aller jusqu’au bout : vérifiez que le serveur externe et les services de liaison avec lui tournent",
  settingLdapChannel:
    "La connexion à l’annuaire de l’entreprise n’est pas chiffrée comme ce mode de sécurité l’exige : configurez une connexion chiffrée à l’annuaire dans le panneau d’administration",
  settingLockoutThreshold:
    "Le nombre de mots de passe erronés après lequel l’annuaire de l’entreprise verrouille un compte n’est pas renseigné : renseignez-le dans les paramètres de la connexion depuis l’extérieur du panneau d’administration",
  settingLockoutWindow:
    "La durée pendant laquelle l’annuaire de l’entreprise compte les mots de passe erronés n’est pas renseignée : renseignez-la dans les paramètres de la connexion depuis l’extérieur du panneau d’administration",
  settingPdc:
    "Le contrôleur de domaine principal n’est pas renseigné, ou ce n’est pas l’un des serveurs de l’annuaire : renseignez-le dans les paramètres de la connexion depuis l’extérieur du panneau d’administration",
  settingSprayAutoPause:
    "La pause automatique de la connexion lorsque des mots de passe sont devinés est désactivée : activez-la dans les paramètres de la connexion depuis l’extérieur du panneau d’administration",
  settingDenyAdminCount:
    "Les comptes d’administration de l’annuaire ne sont pas empêchés de se connecter depuis l’extérieur : activez cette protection dans les paramètres de la connexion depuis l’extérieur du panneau d’administration",
  settingLoginGroups:
    "Aucun groupe de l’annuaire ne peut encore se connecter depuis l’extérieur : choisissez les groupes dont les membres le peuvent dans les paramètres de la connexion depuis l’extérieur du panneau d’administration",
  settingAdminSso:
    "L’équipe d’administration ne se connecte pas encore au panneau d’administration par authentification unique : configurez d’abord l’authentification unique pour l’administration",
  settingC2LoginExport:
    "L’écriture depuis l’extérieur exige que l’export des enregistrements ouverts et la connexion depuis l’extérieur soient tous deux activés : ouvrez-les d’abord",
  settingC2QuotaEnforce:
    "Les limites de requêtes des agents externes ne font qu’observer et n’arrêtent encore rien : faites-les appliquer dans les paramètres de l’accès depuis l’extérieur du panneau d’administration",
  settingC2Actions:
    "Aucun type d’écriture depuis l’extérieur n’est encore autorisé : choisissez ce que les agents peuvent écrire dans les paramètres de l’écriture depuis l’extérieur du panneau d’administration",
  settingC2Pause:
    "Les seuils qui suspendent l’écriture depuis l’extérieur après de nombreuses suppressions ou modifications ne sont pas tous renseignés : renseignez-les dans les paramètres de l’écriture depuis l’extérieur du panneau d’administration",
  alertMailStale:
    "Aucun e-mail d’alerte n’est parvenu à l’équipe d’administration au cours des 7 derniers jours : configurez l’e-mail dans le panneau d’administration et envoyez une alerte de test",
  authcheckNotReady:
    "Le service qui vérifie les mots de passe de la connexion depuis l’extérieur n’a pas confirmé qu’il est prêt : il se signale quelques minutes après un démarrage, attendez et relancez la commande ; si cela persiste, vérifiez sa connexion à l’annuaire de l’entreprise",
  authcheckNoDirectory:
    "La connexion depuis l’extérieur vérifie les mots de passe dans l’annuaire de l’entreprise, et aucun n’est connecté : connectez d’abord l’annuaire de l’entreprise dans le panneau d’administration",
  authcheckNotReadyAgents:
    "Le service qui vérifie les mots de passe pour agents n’a pas confirmé qu’il est prêt : il se signale quelques minutes après un démarrage, attendez et relancez la commande ; aucun annuaire de l’entreprise n’est nécessaire",
  adminListener:
    "La partie administration de la passerelle n’est pas sur un socket qui lui est propre : installez le serveur interne avec son socket d’administration séparé, comme l’indique le guide d’installation",
  callexecNotReady:
    "Le service qui exécute l’écriture depuis l’extérieur n’a pas signalé qu’il est prêt : attendez quelques minutes et relancez la commande ; si cela persiste, vérifiez qu’il tourne et qu’il dispose de ses clés",
  callsListener:
    "La passerelle n’a pas ouvert le canal par lequel arrive l’écriture depuis l’extérieur : vérifiez l’installation du serveur interne et redémarrez la passerelle",
  profileUnconfirmed:
    "Certains paramètres de l’accès depuis l’extérieur sont plus faibles que les valeurs par défaut du produit : une personne de l’équipe d’administration les confirme sur la page de préparation du panneau d’administration, puis relancez la commande",
  writingInPanel:
    "La commande n’ouvre d’elle-même l’écriture depuis l’extérieur qu’une seule fois, et seulement là où personne n’en a encore décidé, elle reste donc ici telle quelle : une personne de l’équipe d’administration l’active ou la désactive dans le panneau d’administration, sur la page « Accès externe », onglet « Appels depuis l’extérieur »",
  writingInPanelDetail: "L’écriture depuis l’extérieur a déjà été décidée ou ouverte sur cette installation : une marque de la décision, des actions autorisées ou l’interrupteur",
  badBody: "Le corps est un objet JSON avec exactement le champ state = \"on\" et, en option, dry_run = true. Rien n’a été modifié",
  needsPerson:
    "Les règles propres à cette installation exigent qu’une personne ouvre l’accès depuis l’extérieur (le mode de sécurité n’est pas basic, une seconde signature est donc nécessaire) : une personne de l’équipe d’administration l’ouvre dans le panneau d’administration. Rien n’a été modifié",
  needsPersonRace:
    "Un paramètre a changé pendant l’exécution de la commande : relancez la commande ; si cela se répète, une personne de l’équipe d’administration ouvre l’accès depuis l’extérieur dans le panneau d’administration. Rien n’a été modifié",
});
