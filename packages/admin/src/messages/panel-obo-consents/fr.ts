// The on-behalf-of consents page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REVOKED_BY: Messages<typeof en.REVOKED_BY> = {
    person: "révoqué par la personne concernée",
    admin: "révoqué par l’équipe d’administration",
    service_off: "service désactivé ou qui ne lit plus au nom de personnes",
    person_inactive: "personne inactive",
    expired: "expiré",
};

export const STATE_BADGES: Messages<typeof en.STATE_BADGES> = {
    live: { title: "actif", tone: "ok" },
    expired: { title: "expiré", tone: "warn" },
    revoked: { title: "révoqué", tone: "muted" },
    none: { title: "non accordé", tone: "neutral" },
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noConsentID: "Identifiant du consentement manquant",
  consentRevoked: "Consentement révoqué",
  theServiceCanNoLongerReadOnBehalfOf: "Le service ne peut plus lire au nom de cette personne, qui verra la révocation dans « Mon activité »",
  consentAlreadyClosed: "Consentement déjà clos",
  notRevokedResponseValue1: (value1: string | number): string => `Non révoqué : réponse ${value1}`,
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  readConsentsOnBehalfOfPeople: "Consentements pour lire au nom de personnes",
  readConsentsOnBehalfOfPeople2: "Consentements pour lire au nom de personnes",
  consents: "Consentements",
  consents2: "consentements",
  noConsents: "Aucun consentement.",
  service: "Service",
  colleague: "Collègue",
  status: "Statut",
  expiry: "Expiration",
  actions: "Actions",
  service2: "Service",
  colleague2: "Collègue",
  status2: "Statut",
  closed: "clos",
  expiry2: "Expiration",
  grantedValue1: "accordé : {value1}",
  untilValue1: "jusqu’au {value1}",
  actions2: "Actions",
  revoke: "Révoquer",
  revokeConsent: "Révoquer le consentement ?",
  thisColleague: "cette personne",
  value1WillNoLongerBeAbleToReadOn: (value1: string | number, value2: string | number): string => `« ${value1} » ne pourra plus lire la mémoire pour ${value2}. Seule la personne concernée pourra rétablir le consentement dans le portail.`,
  revoke2: "Révoquer",
  consents3: "consentements",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  oboAdminLead: "Les services ne peuvent lire la mémoire au nom des personnes qu’avec leur consentement lorsque access.obo_read_consent = consent (legacy n’exige aucun consentement ; off désactive la lecture au nom de quiconque). Les personnes accordent leur consentement dans le portail, sous « Accès des services » ; l’équipe d’administration ne peut que le révoquer. La durée est définie par access.obo_read_consent_days. Cette page montre les consentements actifs et ceux clos au cours des 90 derniers jours.",
  theServiceCanReadMemoryOnYourBehalfOnly: "Le service ne peut lire la mémoire en votre nom que tant que votre consentement est actif. Sans consentement, il peut seulement écrire en votre nom.",
  withoutConsentTheServiceCannotReadOnYourBehalf: "sans consentement, le service ne peut pas lire en votre nom",
  value1WillStopReadingMemoryOnYourBehalf: (value1: string | number): string => `« ${value1} » ne lira plus la mémoire en votre nom.`,
  consentRevokedTheServiceCanNoLongerReadOn: "Consentement révoqué : le service ne peut plus lire en votre nom",
  consentIsCurrentlyOptionalServicesWithReadAccessCan: "Le consentement est actuellement facultatif : les services dotés d’un accès en lecture peuvent lire au nom des personnes comme avant. Vous pouvez accorder votre consentement dès maintenant, pour le jour où l’équipe d’administration le rendra obligatoire.",
  noConsentWhileConsentIsOptionalTheServiceCan: "aucun consentement : tant qu’il est facultatif, le service peut lire sans lui",
  consentWillBeClosedUntilAnAdministratorRequiresConsent: (value1: string | number): string => `Le consentement sera clos. Tant que l’équipe d’administration n’exige pas de consentement, « ${value1} » peut toujours lire au nom des personnes sans lui.`,
  consentRevokedUntilAnAdministratorRequiresConsentTheService: "Consentement révoqué. Tant que l’équipe d’administration n’exige pas de consentement, le service peut toujours lire au nom des personnes sans lui",
  readingOnBehalfOfColleaguesIsCurrentlyDisabledFor: "La lecture au nom des personnes est actuellement désactivée pour tous les services. Vous pouvez accorder votre consentement dès maintenant.",
  noConsentReadingOnBehalfOfPeopleIsCurrently: "aucun consentement : la lecture au nom des personnes est actuellement désactivée pour tous",
  consentWillBeClosedValue1AlreadyCannotReadOn: (value1: string | number): string => `Le consentement sera clos. « ${value1} » ne peut déjà pas lire en votre nom : la lecture au nom des personnes est désactivée pour tous les services.`,
  consentRevokedReadingOnBehalfOfColleaguesIsCurrently: "Consentement révoqué. La lecture au nom des personnes est actuellement désactivée pour tous les services",
};
