// The "Connect an agent" page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  connectionIdIsMissing: "Identifiant de connexion manquant",
  connectionWasNotDisconnected: (value0: string | number | null | undefined): string => `La connexion n’a pas été déconnectée : ${value0}`,
  disconnectedTheAgentSNextRequest: "Déconnexion effectuée : la prochaine requête de l’agent sera refusée",
};

export const copyButtonText: Messages<typeof en.copyButtonText> = {
  copied: "Copié",
  copied2: (value0: string | number | null | undefined): string => `Copié : ${value0}`,
  couldNotCopySelectTheText: "Copie impossible : sélectionnez le texte dans la fenêtre et copiez-le manuellement.",
};

export const liveLineText: Messages<typeof en.liveLineText> = {
  isConnected: "{value0} : connexion active",
  check: "Vérifier",
};

export const pageText: Messages<typeof en.pageText> = {
  connectAnAgent: "Connecter un agent",
};

export const stepText: Messages<typeof en.stepText> = {
  step: "Étape {value0}. ",
};

export const outsideText: Messages<typeof en.outsideText> = {
  lead: "Votre agent ne lit que les enregistrements ouverts. Les enregistrements fermés, vous seul les lisez, ici dans l’espace de travail.",
  leadWriting: "Votre agent ne lit que les enregistrements ouverts et peut enregistrer dans la mémoire. Les enregistrements fermés, vous seul les lisez, ici dans l’espace de travail.",
  notOpen: "La connexion des agents n’est pas encore ouverte. C’est l’administrateur qui l’ouvre.",
  orgTitle: "Le connecteur de votre organisation",
  claudeTeam: "Claude (offres Team et Enterprise)",
  orgOpenClaude: "Ouvrez la liste des connecteurs dans Claude (dans les versions actuelles : Customize → Connectors).",
  orgOpen: (title: string): string => `Ouvrez la liste des connecteurs dans ${title}.`,
  orgFind: (name: string): string => `Trouvez « ${name} » et appuyez sur Connect.`,
  signInPlain: "Connectez-vous sur la page qui s’ouvre : votre e-mail professionnel et votre mot de passe.",
  signInCode: "Connectez-vous sur la page qui s’ouvre : votre e-mail professionnel, puis le code de l’application sur votre téléphone, puis votre mot de passe.",
  signInNoFactor: "Connectez-vous sur la page qui s’ouvre : votre e-mail professionnel ; quand un code est demandé, indiquez que vous n’avez pas configuré de second facteur ; puis votre mot de passe.",
  otherTitle: "Tout autre agent",
  chooseTitle: "Choisissez votre agent",
  agent: "Agent",
  noneSetUp: "L’administrateur n’a pas encore configuré la connexion.",
  notSetUp: (titles: string): string => `Pas encore configuré : ${titles}. Demandez à votre administrateur.`,
  guideMissing: "Les étapes pour cet agent n’ont pas pu être affichées pour l’instant. Actualisez la page. Si cela se reproduit, prévenez votre administrateur.",
  sayTitle: "Dites ceci à votre agent",
  sayLead: "Copiez la phrase et envoyez-la à l’agent dans sa discussion. Elle contient tout ce dont l’agent a besoin.",
  copySentence: "Copier la phrase",
  sentenceFor: (title: string): string => `Phrase pour ${title}`,
  agentSentence: (url: string, clientId: string): string => `Connecte ce serveur MCP avec authentification dans le navigateur (OAuth) : ${url} — client ID : ${clientId}, pas de secret client.`,
  approveTitle: "Autorisez et connectez-vous",
  approveLead: "L’agent peut demander l’autorisation d’ajouter le serveur : accordez-la. Une fenêtre du navigateur s’ouvre ensuite.",
  askTitle: "Demandez à l’agent : que vois-tu dans la mémoire ?",
  askLead: "L’agent répond avec ce qu’il trouve. La ligne ci-dessous change dès que l’agent est connecté.",
  manual: "Configurer à la main",
  manualLead: "Si vous préférez, exécutez-les vous-même dans un terminal, l’une après l’autre :",
  commandsFor: (title: string): string => `Commandes pour ${title}`,
  cursorTitle: "Ajoutez la mémoire à Cursor",
  cursorLead: "Ouvrez la liste des serveurs MCP dans Cursor (dans les versions actuelles : Cursor Settings → Tools & MCP → New MCP Server). Le fichier mcp.json s’ouvre : ajoutez-y ce serveur et enregistrez.",
  vscodeTitle: "Ajoutez la mémoire à VS Code",
  vscodeLead: "Ouvrez votre configuration MCP dans VS Code (dans les versions actuelles : la commande « MCP: Open User Configuration »). Ajoutez ce serveur au fichier et enregistrez.",
  snippetNote: "Si le fichier contient déjà d’autres serveurs, ajoutez seulement cette entrée à côté d’eux.",
  settingsFor: (title: string): string => `Paramètres pour ${title}`,
  editorSignInTitle: "Connectez-vous",
  editorSignInLead: "L’agent indique que le serveur demande une connexion : appuyez sur Connect (ou Sign in) à côté. Une fenêtre du navigateur s’ouvre.",
  clicksTitle: (title: string): string => `Ajoutez un connecteur dans ${title}`,
  clicksOpenChatgpt: "Ouvrez l’endroit où ChatGPT ajoute des connecteurs (dans les versions actuelles : Plugins → Add → Add custom MCP server) et donnez au nouveau un nom que vous reconnaîtrez.",
  clicksOpenClaude: "Ouvrez la liste des connecteurs dans Claude (dans les versions actuelles : Customize → Connectors → Add custom connector) et donnez au nouveau un nom que vous reconnaîtrez.",
  clicksOpen: (title: string): string => `Ouvrez l’endroit où ${title} ajoute des connecteurs (il peut s’appeler « custom connector » ou « MCP server ») et donnez au nouveau un nom que vous reconnaîtrez.`,
  addressTitle: "Collez l’adresse",
  addressLead: "Dans le champ de l’adresse du serveur (il peut s’appeler Server URL), collez :",
  addressFor: (title: string): string => `Adresse pour ${title}`,
  clientIdTitle: "Configurez la connexion",
  clientIdLead: "Choisissez OAuth comme mode de connexion. Dans les paramètres de connexion (client OAuth) du connecteur, collez cet identifiant client et laissez le secret client vide :",
  clientIdLeadClaude: "Dans « Sign-in method », choisissez « OAuth ». Dans « OAuth client », choisissez « Your own OAuth client » — c’est obligatoire : avec tout autre choix, Claude ne peut pas se connecter. Collez ceci dans « Client ID » et laissez « Client secret » vide :",
  claudeFormLabel: (clientId: string): string => `Le formulaire du connecteur dans Claude, une fois rempli : « Sign-in method » vaut « OAuth » ; « OAuth client » vaut « Your own OAuth client », ce qui est obligatoire ; « Client ID » contient ${clientId} ; « Client secret » est vide.`,
  claudeFormCaption: "Voici à quoi ressemble le formulaire une fois rempli.",
  clientIdFor: (title: string): string => `Identifiant client pour ${title}`,
  connectTitle: "Enregistrez et connectez",
  connectLead: "Enregistrez le connecteur (confirmez si on vous le demande), puis appuyez sur Connect. Une fenêtre du navigateur s’ouvre.",
  paragraphTitle: (title: string): string => `Ajoutez la mémoire à ${title}`,
  paragraphLead: "Ajoutez un serveur MCP distant avec le transport Streamable HTTP et l’adresse ci-dessous. Si l’agent demande un identifiant client, donnez celui ci-dessous et laissez le secret client vide. Quand il demande de vous connecter, une fenêtre du navigateur s’ouvre.",
  yourConnections: "Vos connexions",
  apTitle: "Votre connexion pour les agents",
  apLead: "Quand un agent vous demande de vous connecter à la mémoire, utilisez cet identifiant et ce mot de passe.",
  apLogin: "Identifiant",
  apLoginNote: "Saisissez-le dans le champ e-mail de la page de connexion.",
  apCopyLogin: "Copier l’identifiant",
  apPassword: "Mot de passe pour les agents",
  apHidden: "Masqué",
  apShow: "Afficher",
  apShowing: "Affichage…",
  apHide: "Masquer",
  apCopyPassword: "Copier le mot de passe",
  apMadeAt: "Créé {value1}.",
  apNotMadeYet: "Pas encore créé : le premier « Afficher » le crée.",
  apOnlyHere: "Utilisez-le uniquement là où un agent vous demande de vous connecter à la mémoire. Il n’ouvre pas l’espace de travail, et votre mot de passe professionnel n’y est jamais demandé.",
  apRenew: "Créer un nouveau mot de passe",
  apRenewing: "Création d’un nouveau mot de passe…",
  apRenewQuestion: "Créer un nouveau mot de passe pour les agents ?",
  apRenewChange: "L’ancien mot de passe cesse de fonctionner immédiatement, et vos agents vous demanderont de vous reconnecter.",
  apDisconnected: (n: number): string => `Déconnectées : ${n}`,
  apFresh: "Le mot de passe pour les agents ne s’affiche que peu après une connexion. Reconnectez-vous, puis revenez sur cette page.",
  apTooMany: "Trop de tentatives pour le moment. Réessayez dans quelques minutes.",
  apNotShown: "Le mot de passe n’a pas pu être affiché pour le moment. Réessayez dans une minute.",
  apUnknown: "Votre connexion pour les agents n’a pas pu être lue pour le moment. Actualisez la page dans une minute.",
  apNoKeyring: "Le mot de passe pour les agents ne peut être ni affiché ni créé pour le moment : la mémoire n’a pas la clé qui protège les mots de passe enregistrés. Adressez-vous à votre administrateur.",
  apUnreadable: "Votre mot de passe pour les agents ne peut plus être lu. Créez un nouveau mot de passe et adressez-vous à votre administrateur si cela se reproduit.",
  signInAgents: "Connectez-vous sur la page qui s’ouvre : votre identifiant (ci-dessus) dans le champ e-mail, puis le code de l’application de votre téléphone, puis le mot de passe pour les agents de cette page.",
};

export const notSetUpText: Messages<typeof en.notSetUpText> = {
  heading: "La connexion des agents n’est pas encore configurée",
  text: (product: string): string => `Les agents se connectent par la partie externe de ${product}, et cette installation ne l’a pas encore. Adressez-vous à votre administrateur.`,
  admin: "Installez d’abord la partie externe : guide d’installation, section « Serveur externe » (un serveur ou deux).",
};
