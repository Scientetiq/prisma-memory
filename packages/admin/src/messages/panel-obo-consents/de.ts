// On-behalf-of consents admin page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REVOKED_BY: Messages<typeof en.REVOKED_BY> = {
    person: "von der Person widerrufen",
    admin: "von der Administration widerrufen",
    service_off: "Dienst ausgeschaltet oder liest nicht mehr im Auftrag von Personen",
    person_inactive: "Person inaktiv",
    expired: "abgelaufen",
};

export const STATE_BADGES: Messages<typeof en.STATE_BADGES> = {
    live: { title: "aktiv", tone: "ok" },
    expired: { title: "abgelaufen", tone: "warn" },
    revoked: { title: "widerrufen", tone: "muted" },
    none: { title: "nicht erteilt", tone: "neutral" },
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noConsentID: "Keine Einwilligungs-ID",
  consentRevoked: "Einwilligung widerrufen",
  theServiceCanNoLongerReadOnBehalfOf: "Der Dienst kann nicht mehr im Auftrag dieser Person lesen; die Person sieht den Widerruf unter „Meine Aktivitäten“",
  consentAlreadyClosed: "Einwilligung bereits beendet",
  notRevokedResponseValue1: (value1: string | number): string => `Nicht widerrufen: Antwort ${value1}`,
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  readConsentsOnBehalfOfPeople: "Einwilligungen „im Auftrag von“",
  readConsentsOnBehalfOfPeople2: "Einwilligungen „im Auftrag von“",
  consents: "Einwilligungen",
  consents2: "Einwilligungen",
  noConsents: "Keine Einwilligungen.",
  service: "Dienst",
  colleague: "Person",
  status: "Status",
  expiry: "Ablauf",
  actions: "Aktionen",
  service2: "Dienst",
  colleague2: "Person",
  status2: "Status",
  closed: "beendet",
  expiry2: "Ablauf",
  grantedValue1: "erteilt {value1}",
  untilValue1: "bis {value1}",
  actions2: "Aktionen",
  revoke: "Widerrufen",
  revokeConsent: "Einwilligung widerrufen?",
  thisColleague: "dieser Person",
  value1WillNoLongerBeAbleToReadOn: (value1: string | number, value2: string | number): string => `„${value1}“ kann nicht mehr im Auftrag von ${value2} lesen. Nur die Person selbst kann die Einwilligung am Arbeitsplatz wiederherstellen.`,
  revoke2: "Widerrufen",
  consents3: "Einwilligungen",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  oboAdminLead: "Dienste können das Gedächtnis nur mit Einwilligung im Auftrag von Personen lesen, wenn access.obo_read_consent = consent gilt (legacy verlangt keine Einwilligung; off schaltet das Lesen im Auftrag von allen aus). Personen erteilen die Einwilligung am Arbeitsplatz unter „Dienstzugriff“; die Administration kann sie nur widerrufen. Die Dauer legt access.obo_read_consent_days fest. Diese Seite zeigt aktive Einwilligungen und die in den letzten 90 Tagen beendeten.",
  theServiceCanReadMemoryOnYourBehalfOnly: "Der Dienst kann das Gedächtnis nur in Ihrem Auftrag lesen, solange Ihre Einwilligung aktiv ist. Ohne Einwilligung kann er in Ihrem Auftrag nur schreiben.",
  withoutConsentTheServiceCannotReadOnYourBehalf: "ohne Einwilligung kann der Dienst nicht in Ihrem Auftrag lesen",
  value1WillStopReadingMemoryOnYourBehalf: (value1: string | number): string => `„${value1}“ liest das Gedächtnis nicht mehr in Ihrem Auftrag.`,
  consentRevokedTheServiceCanNoLongerReadOn: "Einwilligung widerrufen: Der Dienst kann nicht mehr in Ihrem Auftrag lesen",
  consentIsCurrentlyOptionalServicesWithReadAccessCan: "Die Einwilligung ist derzeit freiwillig: Dienste mit Lesezugriff können auch ohne sie im Auftrag von Personen lesen. Sie können die Einwilligung vorab erteilen, für den Fall, dass die Administration sie verpflichtend macht.",
  noConsentWhileConsentIsOptionalTheServiceCan: "keine Einwilligung – solange sie freiwillig ist, kann der Dienst auch ohne sie lesen",
  consentWillBeClosedUntilAnAdministratorRequiresConsent: (value1: string | number): string => `Die Einwilligung wird beendet. Solange die Administration sie nicht verpflichtend macht, kann „${value1}“ weiterhin ohne sie im Auftrag von Personen lesen.`,
  consentRevokedUntilAnAdministratorRequiresConsentTheService: "Einwilligung widerrufen. Solange die Administration sie nicht verpflichtend macht, kann der Dienst weiterhin ohne sie im Auftrag von Personen lesen",
  readingOnBehalfOfColleaguesIsCurrentlyDisabledFor: "Das Lesen im Auftrag von Personen ist derzeit für alle Dienste ausgeschaltet. Sie können die Einwilligung vorab erteilen.",
  noConsentReadingOnBehalfOfPeopleIsCurrently: "keine Einwilligung – das Lesen im Auftrag von Personen ist derzeit für alle ausgeschaltet",
  consentWillBeClosedValue1AlreadyCannotReadOn: (value1: string | number): string => `Die Einwilligung wird beendet. „${value1}“ kann bereits nicht in Ihrem Auftrag lesen: Das Lesen im Auftrag von Personen ist für alle Dienste ausgeschaltet.`,
  consentRevokedReadingOnBehalfOfColleaguesIsCurrently: "Einwilligung widerrufen. Das Lesen im Auftrag von Personen ist derzeit für alle Dienste ausgeschaltet",
};
