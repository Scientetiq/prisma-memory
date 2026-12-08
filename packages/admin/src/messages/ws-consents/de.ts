// The "on behalf of" consents page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  noServiceSelected: "Kein Dienst ausgewählt",
  thisServiceNoLongerReadsOn: "Dieser Dienst liest nicht mehr im Auftrag von Kolleginnen und Kollegen",
  allowedCanReadMemoryOnYour: (value0: string | number | null | undefined): string => `Erlaubt: „${value0}“ darf das Gedächtnis in Ihrem Auftrag lesen`,
  untilRenewPermissionAfterwardsIfNeeded: (value0: string | number | null | undefined): string => `Bis ${value0} – verlängern Sie die Erlaubnis danach bei Bedarf`,
  noConsentId: "Keine Einwilligungs-ID",
  consentHasAlreadyEnded: "Die Einwilligung ist bereits beendet",
};

export const pageText: Messages<typeof en.pageText> = {
  companyServicesThatCanSearchAnd: "Unternehmensdienste, die das Gedächtnis in Ihrem Auftrag durchsuchen und lesen können, sehen dieselben Informationen wie Sie. Sie wählen, welche Dienste Sie zulassen, und können die Erlaubnis jederzeit widerrufen.",
  services: "Dienste",
  services2: "Dienste",
  noServicesCurrentlyReadOnBehalf: "Derzeit liest kein Dienst im Auftrag von Kolleginnen und Kollegen.",
  notAllowed: "nicht erlaubt",
  allowedUntil: "erlaubt bis <tag0/>",
  ended: "beendet",
  expired: "abgelaufen <tag0/>",
  renew: "Verlängern",
  withdraw: "Widerrufen",
  revokePermission: "Erlaubnis widerrufen?",
  allow: "Erlauben",
  allowToReadOnYourBehalf: (value0: string | number | null | undefined): string => `„${value0}“ erlauben, in Ihrem Auftrag zu lesen?`,
  withinItsPermissionsTheServiceCan: "Im Rahmen seiner Berechtigungen kann der Dienst Informationen durchsuchen und lesen, die Sie sehen können. Jeder Lesezugriff in Ihrem Auftrag erscheint unter „Meine Aktivitäten“.",
};
