// The security keys page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
    stepup_required: "Confirmez d’abord votre identité en touchant une clé enregistrée (« Confirmer par un toucher »)",
    admin_webauthn_missing: "Vous n’avez encore aucune clé : enregistrez votre première clé",
    webauthn_failed: "La clé n’a pas confirmé l’action. Réessayez",
};

export const TRANSPORT_TITLES: Messages<typeof en.TRANSPORT_TITLES> = {
    usb: "USB", nfc: "NFC", ble: "Bluetooth", internal: "intégrée", hybrid: "téléphone", "smart-card": "carte à puce",
};

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = { memory_admin: "administrateur", security_auditor: "auditeur de sécurité" };

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  notSso: "Les clés de sécurité sont liées à une session de connexion de l’entreprise : connectez-vous à la console par la connexion de l’entreprise",
  notCompletedResponseValue1: (value1: string | number): string => `Non abouti : réponse ${value1}`,
  keyRegistered: "Clé enregistrée",
  touchAcceptedYouCanRemoveAKeyOrAdd: "Toucher accepté : vous pouvez retirer une clé ou en ajouter une nouvelle pendant quelques minutes",
  noKeyID: "Aucun identifiant de clé",
  keyRemovedItCanNoLongerBeUsedTo: "Clé retirée : elle ne peut plus servir à se connecter",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Une clé de sécurité (USB, NFC ou empreinte digitale) confirme par un toucher la connexion à la console et les actions importantes. Gardez au moins deux clés : votre clé principale et une clé de secours dans un endroit sûr. Ajouter une deuxième clé ou en retirer une exige le toucher d’une clé enregistrée.",
  webauthnKeys: "Clés WebAuthn",
  noActiveKeysAddYourFirstKeyBelowIt: "Aucune clé active. Ajoutez votre première clé ci-dessous : elle n’exige pas de toucher.",
  label: "Libellé",
  connection: "Connexion",
  added: "Ajoutée",
  lastSignIn: "Dernière connexion",
  label2: "Libellé",
  unlabelled: "sans libellé",
  canBeCopied: "copiable",
  thisKeyCanBeCopiedBetweenDevicesPasswordManager: "Cette clé peut être copiée entre appareils (gestionnaire de mots de passe ou cloud)",
  disabled: "désactivée",
  thisKeyCanNoLongerSignInItWas: "Cette clé ne peut plus servir à se connecter : elle a été désactivée (copie suspectée, ou retirée par vous ou par un collègue)",
  connection2: "Connexion",
  added2: "Ajoutée",
  lastSignIn2: "Dernière connexion",
  noSignInsYet: "aucune connexion pour l’instant",
  sinceValue1: "depuis {value1}",
  delete: "Supprimer",
  unlabelled2: "sans libellé",
  deleteKeyValue1ItCanNoLongerSignIn: (value1: string | number): string => `Supprimer la clé « ${value1} » ? Elle ne pourra plus servir à se connecter ; la rétablir exige un nouvel enregistrement.`,
  nobodyHasAnAdministratorOrSecurityAuditorRole: "Personne n’a le rôle d’administrateur ou d’auditeur de sécurité.",
  who: "Qui",
  role: "Rôle",
  keys: "Clés",
  enoughKeys: "Assez de clés ?",
  who2: "Qui",
  role2: "Rôle",
  keys2: "Clés",
  enoughKeys2: "Assez de clés ?",
  enough: "assez",
  fewerThanValue1: "moins de {value1}",
  noKeys: "aucune clé",
  webauthnKeys2: "Clés WebAuthn",
  myKeys: "Mes clés",
  yourSessionDetails: "détails de votre session",
  securityKeysBelongToCompanySignInYouSigned: "Les clés de sécurité sont liées à la connexion de l’entreprise. Votre session utilise admin@local : déconnectez-vous et utilisez la connexion de l’entreprise pour ajouter vos clés.",
  yourKeys: "vos clés",
  emergencyAccessIsOpenANewKeyCanBe: "L’accès d’urgence est ouvert : une nouvelle clé peut être ajoutée sans toucher une ancienne, pour se remettre d’une perte de clés. Cela est signalé dans « Alertes ».",
  everyoneSKeys: "Clés de tout le monde",
  activeKeysHeldByEachAdministratorAndSecurityAuditor: "Clés actives de chaque personne de l’équipe d’administration et de chaque auditeur de sécurité. Une personne qui a perdu une clé doit la retirer elle-même avec sa clé de secours. S’il ne reste aucune clé, utilisez l’accès d’urgence.",
  everyoneSKeys2: "clés de tout le monde",
};

export const REGISTER_CLIENT_TEXT: Messages<typeof en.REGISTER_CLIENT_TEXT> = {
  noWebauthn: "Ce navigateur ne peut pas utiliser de clés de sécurité à cette adresse : ouvrez la console en HTTPS (localhost pour les tests)",
  theKeyDidNotRespondTryAgain: "La clé n’a pas répondu : réessayez",
  touchYourSecurityKey: "Touchez votre clé de sécurité…",
  couldNotCompleteTheActionTryAgain: "Action impossible : réessayez",
  waitingForKey: "En attente de la clé…",
  confirmWithATouch: "Confirmer par un toucher",
  touchTheNewSecurityKey: "Touchez la nouvelle clé de sécurité…",
  theKeyDidNotRespondTryAgain2: "La clé n’a pas répondu : réessayez",
  couldNotCompleteTheActionTryAgain2: "Action impossible : réessayez",
  forExampleMainKeySpareInSafe: "Par exemple : clé principale, clé de secours dans le coffre",
  tag1KeyLabelTag1Value2: "<tag1>Libellé de la clé</tag1>{value2}",
  waitingForKey2: "En attente de la clé…",
  addKey: "Ajouter une clé",
};
