// Service reading consents in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REVOKED_BY: Messages<typeof en.REVOKED_BY> = {
    person: "revocado por quien dio el consentimiento",
    admin: "revocado por la administración",
    service_off: "servicio desactivado o que ya no lee en nombre de otras personas",
    person_inactive: "cuenta de la persona inactiva",
    expired: "caducado",
};

export const STATE_BADGES: Messages<typeof en.STATE_BADGES> = {
    live: { title: "activo", tone: "ok" },
    expired: { title: "caducado", tone: "warn" },
    revoked: { title: "revocado", tone: "muted" },
    none: { title: "sin conceder", tone: "neutral" },
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noConsentID: "Falta el ID del consentimiento",
  consentRevoked: "Consentimiento revocado",
  theServiceCanNoLongerReadOnBehalfOf: "El servicio ya no puede leer en nombre de esta persona. La revocación aparecerá en su sección «Mi actividad»",
  consentAlreadyClosed: "El consentimiento ya está cerrado",
  notRevokedResponseValue1: (value1: string | number): string => `No se ha revocado. Respuesta: ${value1}`,
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  readConsentsOnBehalfOfPeople: "Consentimientos para leer en nombre de otras personas",
  readConsentsOnBehalfOfPeople2: "Consentimientos para leer en nombre de otras personas",
  consents: "Consentimientos",
  consents2: "consentimientos",
  noConsents: "No hay consentimientos.",
  service: "Servicio",
  colleague: "Persona",
  status: "Estado",
  expiry: "Caducidad",
  actions: "Acciones",
  service2: "Servicio",
  colleague2: "Persona",
  status2: "Estado",
  closed: "cerrado",
  expiry2: "Caducidad",
  grantedValue1: "concedido {value1}",
  untilValue1: "hasta {value1}",
  actions2: "Acciones",
  revoke: "Revocar",
  revokeConsent: "¿Revocar el consentimiento?",
  thisColleague: "esta persona",
  value1WillNoLongerBeAbleToReadOn: (value1: string | number, value2: string | number): string => `«${value1}» ya no podrá leer en nombre de ${value2}. Solo esa persona puede volver a dar su consentimiento en el portal.`,
  revoke2: "Revocar",
  consents3: "consentimientos",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  oboAdminLead: "Con access.obo_read_consent = consent, los servicios solo pueden leer en la memoria en nombre de otras personas si tienen su consentimiento. El valor «legacy» permite leer sin consentimiento y «off» desactiva la lectura en nombre de otras personas. El consentimiento se da en el portal, en «Acceso de servicios». La administración solo puede revocarlo. La duración se configura en access.obo_read_consent_days. Esta página muestra los consentimientos activos y los que se cerraron en los últimos 90 días.",
  theServiceCanReadMemoryOnYourBehalfOnly: "El servicio solo puede leer en la memoria en tu nombre mientras tu consentimiento esté activo. Sin consentimiento, solo puede escribir en tu nombre.",
  withoutConsentTheServiceCannotReadOnYourBehalf: "sin consentimiento, el servicio no puede leer en tu nombre",
  value1WillStopReadingMemoryOnYourBehalf: (value1: string | number): string => `«${value1}» dejará de leer en la memoria en tu nombre.`,
  consentRevokedTheServiceCanNoLongerReadOn: "Consentimiento revocado: el servicio ya no puede leer en tu nombre",
  consentIsCurrentlyOptionalServicesWithReadAccessCan: "Por ahora, el consentimiento es opcional. Los servicios con acceso de lectura pueden seguir leyendo en nombre de otras personas. Puedes dar tu consentimiento por adelantado para cuando la administración lo haga obligatorio.",
  noConsentWhileConsentIsOptionalTheServiceCan: "sin consentimiento: mientras sea opcional, el servicio puede leer sin él",
  consentWillBeClosedUntilAnAdministratorRequiresConsent: (value1: string | number): string => `Se cerrará el consentimiento. Hasta que la administración lo haga obligatorio, «${value1}» podrá seguir leyendo en nombre de otras personas sin consentimiento.`,
  consentRevokedUntilAnAdministratorRequiresConsentTheService: "Consentimiento revocado. Hasta que la administración lo haga obligatorio, el servicio podrá seguir leyendo en nombre de otras personas sin consentimiento",
  readingOnBehalfOfColleaguesIsCurrentlyDisabledFor: "Por ahora, la lectura en nombre de otras personas está desactivada para todos los servicios. Puedes dar tu consentimiento por adelantado.",
  noConsentReadingOnBehalfOfPeopleIsCurrently: "sin consentimiento: por ahora, la lectura en nombre de otras personas está desactivada para todos los servicios",
  consentWillBeClosedValue1AlreadyCannotReadOn: (value1: string | number): string => `Se cerrará el consentimiento. «${value1}» ya no puede leer en tu nombre: esta función está desactivada para todos los servicios.`,
  consentRevokedReadingOnBehalfOfColleaguesIsCurrently: "Consentimiento revocado. Por ahora, la lectura en nombre de otras personas está desactivada para todos los servicios",
};
