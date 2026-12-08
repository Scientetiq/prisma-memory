// Review of company knowledge in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const orgReview: Messages<typeof en.orgReview> = {
  noCurators: (days: number | null): string => `Keine Kuration: Niemand sieht neue Einträge im Unternehmenswissen durch – sie gehen automatisch zurück${days ? ` nach ${pluralOf("de", days, { one: `${days} Tag`, other: `${days} Tagen` })}` : " nach Ablauf der Durchsichtsfrist"}, und niemand erhält die wöchentliche E-Mail.`,
  curatorsHint: (days: number | null, title: string): string => `Die Führungskraft des ersten Teams und 1–2 Vertretungen. Neue Einträge im Unternehmenswissen sind sofort für alle sichtbar, mit der Markierung „nicht bestätigt“; die Kuration bestätigt sie wöchentlich, gibt sie an ein Projekt zurück oder löscht sie am Arbeitsplatz (Abschnitt „${title}“). Jede Person der Kuration handelt für alle. Ohne Bestätigung geht ein Eintrag automatisch in seinen ursprünglichen Bereich zurück${days ? ` nach ${pluralOf("de", days, { one: `${days} Tag`, other: `${days} Tagen` })}` : ""}.`,
  confirmUsefulRecordsAndReturnTheRest: "Hilfreiche Einträge bestätigen und die übrigen zurückgeben – meist 10 Minuten pro Woche.",
  nothingToReview: "Nichts durchzusehen.",
  return: "Zurückgeben",
  showingOfTheRestAreOnLater: (value0: unknown, value1: unknown): string => `${value0} von ${value1} angezeigt: Die übrigen stehen auf weiteren Seiten oder erscheinen nach Entscheidungen zu diesen Einträgen.`,
  wasHereBeforeReview: "war vor der Durchsicht hier",
  fromAnotherSpace: "aus einem anderen Bereich",
  fromTheAuthorSPersonalSpace2: "aus dem persönlichen Bereich der verfassenden Person",
  from: (value0: unknown): string => `aus „${value0}“`,
  toTheAuthorSPersonalSpace: "in den persönlichen Bereich der verfassenden Person",
  toItsOriginalSpace: "in seinen ursprünglichen Bereich",
  to: (value0: unknown): string => `in „${value0}“`,
  returnTheRecordColleaguesWithoutAccessThere: (value0: unknown): string => `Eintrag ${value0} zurückgeben? Kolleginnen und Kollegen ohne Zugriff dort sehen ihn dann nicht mehr. Die verfassende Person sieht dies unter „Meine Aktivitäten“.`,
  forDays: (value0: unknown): string => ` für ${value0} Tage`,
  deleteTheRecordItWillReturnAnd: (value0: unknown, value1: unknown): string => `Eintrag löschen? Er geht ${value0} zurück und kommt dort sofort in den Papierkorb${value1}; die verfassende Person kann ihn dort wiederherstellen, nicht im „Unternehmenswissen“.`,
  wrong: "Falsch",
  notForEveryone: "Nicht für alle",
  hiddenFromAgents: "vor Agenten verborgen",
  peopleMarkedWrongNotForEveryoneAgents: "Personen haben ihn mit „Falsch / Nicht für alle“ markiert: Agenten finden ihn nicht, bis Sie entscheiden",
  marksRemovedAwaitingADecision: "Markierungen entfernt – wartet auf Entscheidung",
  everyoneWhoMarkedItHasRemovedTheir: "Alle, die ihn markiert haben, haben ihre Markierung entfernt: Agenten finden ihn wieder, aber die Kuration muss noch entscheiden",
  useful: (value0: unknown): string => `Hilfreich: ${value0}`,
  confirmedByTheCommunity: "vom Kollegium bestätigt",
  addedByAnAgentWithExtendedAccess: "von einem Agenten mit erweitertem Zugriff hinzugefügt",
  aCuratorReviewsTheseRecordsEvenWhen: "Die Kuration sieht diese Einträge auch dann durch, wenn das Kollegium sie bestätigt hat",
  authorHasLeftNowhereToReturnIt: "verfassende Person ausgeschieden – Rückgabe nicht möglich",
  confirmOrDeleteTheRecordItCannot: "Eintrag bestätigen oder löschen: Er kann nicht automatisch zurückgehen",
  reviewPeriodEnded: "Durchsichtsfrist abgelaufen",
  willReturnAtTheNextCheckUnless: "Geht bei der nächsten Prüfung zurück, wenn Sie ihn nicht bestätigen",
  readershipRestrictedTitleHidden: "Leserkreis eingeschränkt – Titel verborgen",
  youCannotSeeThisRecordACurator: "Sie können diesen Eintrag nicht sehen: Eine Person der Kuration aus seinem Leserkreis kann ihn öffnen und entscheiden.",
  willNotReturnAutomatically: "geht nicht automatisch zurück",
  willNotReturnUntilYouDecide: "geht nicht zurück, bevor Sie entscheiden",
  confirmedByTheCommunityWillNotReturn: "vom Kollegium bestätigt; geht nicht automatisch zurück",
  willReturnOn: (value0: unknown): string => `geht am ${value0} zurück`,
  noDeadline: "ohne Frist",
  curatorsHaveNotReviewedThisRecordYet: "Die Kuration hat diesen Eintrag noch nicht durchgesehen.",
  ifItContainsAnErrorOrInformation: "Enthält er einen Fehler oder Informationen, die nicht für alle bestimmt sind, markieren Sie ihn mit „Falsch / Nicht für alle“: KI-Agenten finden ihn dann nicht mehr, bis die Kuration entscheidet.",
  thisIsAnEarlierVersionMarkWrong: "Dies ist eine frühere Version: Markieren Sie die aktuelle Version mit „Falsch / Nicht für alle“.",
  theOrgTableFillsInColleagueCards: "Die Organisationstabelle befüllt die Profile von Kolleginnen und Kollegen: Die Kuration gibt sie nicht zurück; Fehler werden in der Organisationstabelle korrigiert.",
  markedWrongNotForEveryoneAgentsCannot: "Mit „Falsch / Nicht für alle“ markiert: Agenten finden ihn nicht, bis die Kuration entscheidet. Menschen sehen ihn mit dieser Markierung.",
  theWrongNotForEveryoneMarksHave: "Die Markierungen „Falsch / Nicht für alle“ wurden entfernt: Agenten finden ihn wieder, aber er wartet noch auf die Entscheidung der Kuration.",
  willReturnTo: (value0: unknown): string => `geht zurück in „${value0}“`,
  willReturnToYourPersonalSpace: "geht zurück in Ihren persönlichen Bereich",
  willReturnToTheAuthor: "geht zurück an die verfassende Person",
  ifItIsNotConfirmedByIt: (value0: unknown, value1: unknown): string => ` Ohne Bestätigung bis ${value0}: ${value1}.`,
  unconfirmedAllColleaguesAndTheirAgentsCan: (value0: unknown): string => `Nicht bestätigt: Alle Kolleginnen und Kollegen und ihre Agenten sehen den Eintrag, aber er steht in der Suche weiter unten. Die Kuration sieht ihn wöchentlich durch.${value0}`,
  confirmedByACuratorWillNotReturn: "Von der Kuration bestätigt: geht nicht automatisch zurück.",
  confirmedByTheCommunityColleaguesFromDepartments: (value0: unknown): string => `Vom Kollegium bestätigt: Kolleginnen und Kollegen aus ${value0} Abteilungen haben ihn mit „Hilfreich“ markiert. Er geht nicht automatisch zurück.`,
  addedByAnAiAgentWithExtended: "Von einem KI-Agenten mit erweitertem Zugriff hinzugefügt – die Kuration sieht ihn in jedem Fall durch.",
  to2: (value0: unknown): string => `in „${value0}“`,
  toYourPersonalSpace: "in Ihren persönlichen Bereich",
  removeTheRecordFromCompanyKnowledgeColleagues: (value0: unknown): string => `Eintrag aus dem „Unternehmenswissen“ entfernen und ${value0} zurückgeben? Kolleginnen und Kollegen ohne Zugriff dort sehen ihn dann nicht mehr.`,
  wrong2: "Falsch",
  notForEveryone2: "Nicht für alle",
  youMarked: (value0: unknown): string => `Ihre Markierung: „${value0}“.`,
  after: (value0: unknown, value1: unknown): string => `, nach ${value0} ${value1}`,
  nothingAwaitingReview: "Nichts wartet auf Durchsicht.",
  hiddenAsWrongNotForEveryone: (value0: unknown): string => ` · als „Falsch / Nicht für alle“ verborgen: ${value0}`,
  awaitingReviewNewThisWeek: (value0: unknown, value1: unknown, value2: unknown): string => `Wartet auf Durchsicht: ${value0} (neu in dieser Woche: ${value1})${value2}`,
  oldestSince: (value0: unknown): string => ` · ältester seit ${value0}`,
  returningAutomaticallyInTheNext7Days: (value0: unknown, value1: unknown): string => ` · automatische Rückgabe in den nächsten 7 Tagen: ${value0}${value1}.`,
  weeklyCuratorEmailIsDisabledInSettings: "Die wöchentliche E-Mail an die Kuration ist in den Einstellungen ausgeschaltet (Abschnitt „Zugriff“).",
  monday2: "Montag",
  onAt: (value0: unknown, value1: unknown, value2: unknown): string => `am ${value0} um ${value1} (${value2})`,
  curatorEmailWhenThereAreRecordsTo: (value0: unknown): string => `E-Mail an die Kuration – ${value0}, wenn Einträge durchzusehen sind: Anzahl und Link, ohne Eintragstitel.`,
  curatorEmailButEmailIsDisabledNothing: (value0: unknown): string => `E-Mail an die Kuration – ${value0}, aber E-Mail ist ausgeschaltet: Es wird nichts gesendet.`,
  lastReviewPeriodCheck: (value0: unknown): string => `Letzte Prüfung der Durchsichtsfrist – ${value0}`,
  returnedAutomatically: (value0: unknown): string => `automatisch zurückgegeben: ${value0}`,
  returnedAfterReadershipWasRestricted: (value0: unknown): string => `zurückgegeben, nachdem der Leserkreis eingeschränkt wurde: ${value0}`,
  emailForTheWeek: (value0: unknown): string => `E-Mail für die Woche ${value0}`,
  emailForWeek: (value0: unknown): string => `E-Mail für Woche ${value0}`,
  notSent: (value0: unknown): string => `${value0}: nicht gesendet`,
  reviewTitle: "Durchsicht Unternehmenswissen",
};

export const REVIEW_MORE: Messages<typeof en.REVIEW_MORE> = [
  "Hier erscheinen neue Einträge im „Unternehmenswissen“. Jede Person der Kuration handelt für alle.",
  "Ohne Bestätigung geht ein Eintrag mit Ablauf seiner Durchsichtsfrist in seinen ursprünglichen Bereich zurück.",
  "Mit „Falsch / Nicht für alle“ markierte Einträge sind vor Agenten verborgen, bis Sie entscheiden, und erscheinen zuerst.",
] as const;

export const REVIEW_FOR_EMPLOYEE: Messages<typeof en.REVIEW_FOR_EMPLOYEE> = {
  title: "Dieser Abschnitt ist für die Kuration des „Unternehmenswissens“",
  what: "Die Kuration sieht neue Einträge im „Unternehmenswissen“ einmal pro Woche durch: Sie bestätigt hilfreiche Einträge, und nicht bestätigte Einträge gehen automatisch in ihren ursprünglichen Bereich zurück.",
  you: "Auf der Seite eines Eintrags können Sie ihn mit „Hilfreich“ oder „Falsch / Nicht für alle“ markieren. Die zweite Markierung verbirgt ihn sofort vor Agenten, bis die Kuration entscheidet.",
  who: "Die Administration bestimmt die Kuration.",
  open: ((value0: unknown): string => `„${value0}“ öffnen`)("Unternehmenswissen"),
} as const;

export const FROM_KIND: Messages<typeof en.FROM_KIND> = { project: "aus einem Projekt", team: "aus einem Team", personal: "aus dem persönlichen Bereich der verfassenden Person" };

export const ORG_REVIEW_TEXT: Messages<typeof en.ORG_REVIEW_TEXT> = {
  confirmReview: "Eintrag für alle bestätigen? Die Markierung „nicht bestätigt“ wird entfernt, er geht mit Ablauf der Durchsichtsfrist nicht zurück, und Agenten finden ihn wieder.",

  orgNarrowHint: "Diese Besprechung liegt im „Unternehmenswissen“, wo alle Kolleginnen und Kollegen sie sehen. Nach der Änderung der Teilnehmendenliste sehen sie nur noch die Besprechungsleitung und die Teilnehmenden, und sie geht in ihren ursprünglichen Bereich zurück.",

  orgNarrowStayHint: "Diese Besprechung liegt im „Unternehmenswissen“, wo alle Kolleginnen und Kollegen sie sehen. Nach der Änderung der Teilnehmendenliste sehen sie nur noch die Besprechungsleitung und die Teilnehmenden.",
  usefulHint: "Zwei Markierungen „Hilfreich“ aus verschiedenen Abteilungen bestätigen den Eintrag durch das Kollegium: Er geht mit Ablauf der Durchsichtsfrist nicht zurück. Markierungen von Personen ohne Abteilung werden mitgezählt, tragen aber nicht zur Bestätigung bei.",
  wrongConfirm: "Agenten finden den Eintrag sofort nicht mehr, bis die Kuration entscheidet. Die Kuration sieht Ihre Markierung und Ihren Namen.",
  wrongHint: "Erklären Sie bei „Falsch“, was richtig ist: Das wird zu einer Korrektur des Eintrags. Bei „Nicht für alle“ ist eine Erklärung optional.",
};

export const VIEW_BADGE: Messages<typeof en.VIEW_BADGE> = {
  unreviewed: { text: "nicht bestätigt" },
  confirmed: { text: "von der Kuration bestätigt" },
  community: { text: "vom Kollegium bestätigt" },
  disputed: { text: "mit „Falsch / Nicht für alle“ markiert" },
};

export const WRONG_REASONS: Messages<typeof en.WRONG_REASONS> = [
  { label: "Falsch – der Eintrag enthält einen Fehler" },
  { label: "Nicht für alle – enthält vertrauliche Informationen" },
];

export const ORG_DONE: Messages<typeof en.ORG_DONE> = {
  useful: "Markierung „Hilfreich“ hinzugefügt.",
  unuseful: "Markierung „Hilfreich“ entfernt.",
  wrong: "Markierung hinzugefügt: Agenten finden den Eintrag nicht, bis die Kuration entscheidet.",
  unwrong: "Ihre Markierung wurde entfernt.",
  confirm: "Eintrag für alle bestätigt.",
  return: "Eintrag zurückgegeben.",
  delete: "Eintrag zurückgegeben und in den Papierkorb verschoben.",
};

export const ORG_PARTIAL: Messages<typeof en.ORG_PARTIAL> = {
  delete_partial: "Der Eintrag wurde an die verfassende Person zurückgegeben, ließ sich dort aber nicht löschen – die verfassende Person oder die verantwortliche Person dieses Bereichs kann ihn löschen.",
} as const;

export const WEEKDAYS: Messages<typeof en.WEEKDAYS> = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
