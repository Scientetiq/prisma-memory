// Service access in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  noServiceSelected: "No se ha seleccionado ningún servicio",
  thisServiceNoLongerReadsOn: "Este servicio ya no lee en nombre de colegas",
  allowedCanReadMemoryOnYour: (value0: string | number | null | undefined): string => `Permiso concedido. «${value0}» puede leer la memoria en tu nombre`,
  untilRenewPermissionAfterwardsIfNeeded: (value0: string | number | null | undefined): string => `Hasta ${value0}. Después puedes renovar el permiso si hace falta`,
  noConsentId: "Falta el ID del consentimiento",
  consentHasAlreadyEnded: "El consentimiento ya ha finalizado",
};

export const pageText: Messages<typeof en.pageText> = {
  companyServicesThatCanSearchAnd: "Los servicios de la empresa autorizados a buscar y leer en la memoria en tu nombre ven la misma información que tú. Puedes elegir qué servicios autorizar y revocar el permiso en cualquier momento.",
  services: "servicios",
  services2: "Servicios",
  noServicesCurrentlyReadOnBehalf: "Por ahora, ningún servicio lee en nombre de colegas.",
  notAllowed: "sin permiso",
  allowedUntil: "con permiso hasta <tag0/>",
  ended: "permiso finalizado",
  expired: "permiso caducado (<tag0/>)",
  renew: "Renovar",
  withdraw: "Revocar",
  revokePermission: "¿Revocar el permiso?",
  allow: "Permitir",
  allowToReadOnYourBehalf: (value0: string | number | null | undefined): string => `¿Permitir que «${value0}» lea en tu nombre?`,
  withinItsPermissionsTheServiceCan: "Dentro de los límites de su permiso, el servicio puede buscar y leer la información que tú puedes ver. Cada lectura en tu nombre aparece en «Mi actividad».",
};
