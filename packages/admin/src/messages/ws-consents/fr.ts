// The service consents page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  noServiceSelected: "Aucun service sélectionné",
  thisServiceNoLongerReadsOn: "Ce service ne lit plus au nom des collègues",
  allowedCanReadMemoryOnYour: (value0: string | number | null | undefined): string => `Autorisé : « ${value0} » peut lire la mémoire en votre nom`,
  untilRenewPermissionAfterwardsIfNeeded: (value0: string | number | null | undefined): string => `Échéance : ${value0}. Renouvelez ensuite l’autorisation si nécessaire`,
  noConsentId: "Identifiant du consentement manquant",
  consentHasAlreadyEnded: "Le consentement a déjà pris fin",
};

export const pageText: Messages<typeof en.pageText> = {
  companyServicesThatCanSearchAnd: "Les services connectés de l’entreprise qui peuvent chercher et lire dans la mémoire en votre nom voient les mêmes informations que vous. Vous choisissez les services à autoriser et vous pouvez révoquer l’autorisation à tout moment.",
  services: "services",
  services2: "Services",
  noServicesCurrentlyReadOnBehalf: "Aucun service ne lit actuellement au nom des collègues.",
  notAllowed: "non autorisé",
  allowedUntil: "autorisé jusqu’au <tag0/>",
  ended: "terminé",
  expired: "expiré <tag0/>",
  renew: "Renouveler",
  withdraw: "Révoquer",
  revokePermission: "Révoquer l’autorisation ?",
  allow: "Autoriser",
  allowToReadOnYourBehalf: (value0: string | number | null | undefined): string => `Autoriser « ${value0} » à lire en votre nom ?`,
  withinItsPermissionsTheServiceCan: "Dans la limite de ses droits, le service peut chercher et lire les informations que vous voyez. Chaque lecture effectuée en votre nom apparaît dans « Mon activité ».",
};
