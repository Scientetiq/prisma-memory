// The second signatures page of the admin panel in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DONE: Messages<typeof en.DONE> = {
    approve: "Demande signée : la personne qui l’a faite peut l’exécuter",
    reject: "Demande refusée",
    execute: "Demande exécutée",
    cancel: "Demande annulée",
};

export const STATE_FILTERS: Messages<typeof en.STATE_FILTERS> = [
    { value: "pending", title: "En attente de signature" }, { value: "approved", title: "Signées, en attente d’exécution" }, { value: "executed", title: "Exécutées" },
    { value: "rejected", title: "Refusées" }, { value: "expired", title: "Expirées" }, { value: "cancelled", title: "Annulées" }, { value: "all", title: "Toutes" },
];

export const STATE_BADGES: Messages<typeof en.STATE_BADGES> = {
    pending: { title: "en attente de signature", tone: "info" },
    approved: { title: "signée : la personne qui l’a faite peut l’exécuter", tone: "warn" },
    executed: { title: "exécutée", tone: "ok" },
    rejected: { title: "refusée", tone: "danger" },
    expired: { title: "expirée", tone: "muted" },
    cancelled: { title: "annulée", tone: "muted" },
};

export const APPROVAL_ERRORS: Messages<typeof en.APPROVAL_ERRORS> = {
    approval_self: "Vous ne pouvez pas signer votre propre demande : une autre personne doit signer",
    approval_role: "Cette demande doit être signée par une personne ayant un autre rôle",
    approval_state: "Demande déjà signée, refusée, annulée ou exécutée : actualisez la page",
    approval_expired: "Demande expirée : renvoyez l’action",
    approval_mismatch: "La demande ne correspond pas à l’action : exécution annulée ; renvoyez l’action",
    approval_not_found: "Demande introuvable",
    stepup_required: "Touchez votre clé de sécurité : la signature exige un contact récent (reconnectez-vous avec votre clé)",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noRequestID: "Identifiant de la demande manquant",
  keySecret: "Secret de la clé",
  sessionToken: "Jeton de session",
  actionReturnedValue1: (value1: string | number): string => `Réponse de l’action : ${value1}`,
  shownOnceCopyItNowNobodyCanViewIt: "Affiché une seule fois : copiez-le maintenant, personne ne pourra le consulter ensuite",
  responseValue1: (value1: string | number): string => `réponse ${value1}`,
  requestedActionFailedValue1: (value1: string | number): string => `Échec de l’action demandée : ${value1}`,
  requestClosedSubmitTheActionAgainIfNeeded: "Demande close : renvoyez l’action si nécessaire",
  notCompletedResponseValue1: (value1: string | number): string => `Non terminé : réponse ${value1}`,
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "En mode de sécurité advanced, les actions qui élargissent les accès exigent la signature d’une autre personne, membre de l’équipe d’administration ou de l’audit de sécurité. La personne qui a fait la demande exécute la demande signée. Les signatures expirent après admin.second_signature_ttl_hours (24 heures). En mode basic, les actions s’exécutent immédiatement, sans demande ; le journal d’audit indique quand une signature du mode advanced aurait été nécessaire.",
  secondSignatures: "Secondes signatures",
  request: "Demande",
  actionAdminAPIRoute: "Action (route de l’API d’administration)",
  tag1Value2Tag1Tag3NoValue4Tag3: "<tag1>{value2}</tag1> · <tag3>n° {value4}</tag3>",
  status: "Statut",
  rejectedBy: "refusée par",
  signedBy: "signée par",
  executedValue1: "exécutée {value1}",
  requestedBy: "Demandée par",
  expiry: "Expiration",
  actions: "Actions",
  sign: "Signer",
  signThisRequest: "Signer cette demande ?",
  value1SigningAllowsTheRequesterToExecuteTheAction: (value1: string | number): string => `${value1}. Une fois signée, la demande peut être exécutée par la personne qui l’a faite.`,
  sign2: "Signer",
  reject: "Refuser",
  execute: "Exécuter",
  executeTheSignedRequest: "Exécuter la demande signée ?",
  execute2: "Exécuter",
  cancel: "Annuler",
  request2: "Demande",
  status2: "Statut",
  requestedBy2: "Demandée par",
  signBy: "À signer avant",
  actions2: "Actions",
  secondSignatures2: "Secondes signatures",
  linkedRequest: "Demande liée",
  request3: "demande",
  requestsByStatus: "Demandes par statut",
  requests: "Demandes",
  requests2: "demandes",
  noRequests: "Aucune demande.",
};
