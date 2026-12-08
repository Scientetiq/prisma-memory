// French (fr) texts of ../mail-ops.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-ops.ts";

export default overlay<typeof M>()({
  testSubject: "{product} : message de test",
  testIntro: "Ceci est un message de test envoyé par {product} : la rubrique « E-mail (SMTP) » est configurée et les e-mails sont bien livrés.",
  testBy: "Envoyé par : {by}.",
  testWorkplace: "Portail : {url}",
  testNoWorkplace: "L’adresse du portail n’est pas définie (paramètre access.workplace_url) : les e-mails ne contiendront aucun lien.",
  testNoReply: "Inutile de répondre à ce message.",
  recheckSubject: "Nouvelle vérification selon la liste NDA",
  recheckSubjectNfd: "Nouvelle vérification avant ouverture : fiches enregistrées depuis un Mac",
  recheckIntro: "Nouvelle vérification des fiches ouvertes selon la liste des clients sous NDA strict : {checked} vérifiées, {held} masquées aux agents.",
  recheckIntroNfd: "Nouvelle vérification des fiches ouvertes enregistrées depuis un Mac (lettres sous forme décomposée) selon toutes les règles du contrôle avant ouverture : {checked} vérifiées, {held} masquées aux agents.",
  recheckUnchecked: "Vérification impossible en trois tentatives, fiches masquées également : {unchecked}.",
  recheckFailed: "Service occupé lors des trois tentatives, fiches toujours visibles par les agents : {failed}. Lancez « Contrôler tout de nouveau » plus tard.",
  recheckOnRestore: "Fiches dans la corbeille avec une correspondance : {onRestore}. Une fois restaurées, elles redeviendront fermées.",
  recheckNames: "Correspondances dans les noms ou descriptions d’espaces : {spaces} ; dans les noms d’entités : {entities}. Les agents les voient encore : renommez-les à la main.",
  recheckLook: "Consultez la liste dans la console d’administration, rubrique « Contrôle avant ouverture » : gardez les fiches masquées, ou précisez l’entrée de la liste et revérifiez les fiches masquées.",
  recheckLookNfd: "Consultez la liste dans la console d’administration, rubrique « Contrôle avant ouverture » : les fiches restent masquées jusqu’à ce que la personne qui les a créées les corrige et les montre aux agents avec le bouton habituel.",
  recheckNoText: "Ce message ne contient aucun nom de client ni titre de fiche.",
  recheckNoTextNfd: "Ce message ne contient ni texte ni titre de fiche.",
  downgradeSubject: "{product} : demande de retour au mode de sécurité basic",
  downgradeAsked: "{by}, de l’équipe d’administration, a demandé le retour du mode de sécurité advanced au mode basic.",
  downgradeWhen: "Il ne peut pas être appliqué avant {when}, et seulement après la signature d’une autre personne de l’équipe d’administration.",
  downgradeDelayEnd: "la fin du délai",
  downgradeCancel: "Si vous ne connaissez pas cette demande, annulez-la dans la console d’administration (rubrique « Mode de sécurité ») ou avec la commande security-mode cancel-downgrade.",
  setupOpenedSubject: "{product} : le mode de configuration a été ouvert",
  setupOpenedWhen: "{by}, de l’équipe d’administration, a ouvert le mode de configuration jusqu’à {until} UTC.",
  setupOpenedWhat: "Tant qu’il est ouvert, la clé système et la commande provision peuvent modifier ce que seule une personne de l’équipe d’administration en session personnelle modifie d’ordinaire : la connexion de l’équipe d’administration, l’e-mail d’alerte, les rôles d’administration.",
  setupOpenedCancel: "Si vous ne connaissez pas cette ouverture, fermez-la dans la console d’administration (rubrique « Mode de sécurité ») ou avec la commande setup-mode close, et consultez le journal d’audit.",
});
