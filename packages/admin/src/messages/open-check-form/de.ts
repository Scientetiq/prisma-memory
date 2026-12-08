// The open-check rules form in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { OpenCheckPackName } from "../../lib/open-check-form";

export const REGEXP_PROBLEMS: Messages<typeof en.REGEXP_PROBLEMS> = {
  "Unterminated group": "nicht geschlossene „(“",
  "Unmatched ')'": "überzählige „)“",
  "Unterminated character class": "nicht geschlossene „[“",
  "Lone quantifier brackets": "einzelne „{“, „}“ oder „]“ – maskieren Sie sie: \\{",
  "Nothing to repeat": "Vor dem Quantor (*, +, ?, {n}) steht nichts, was wiederholt werden könnte",
  "Incomplete quantifier": "unvollständiger Quantor {…}",
  "numbers out of order in {} quantifier": "im Quantor {n,m} ist n größer als m",
  "Range out of order in character class": "der Zeichenbereich in […] ist umgekehrt",
  "Invalid escape": "überzähliges „\\“: Mit dem Flag u maskieren Sie nur Sonderzeichen",
  "\\ at end of pattern": "„\\“ am Ende des Musters",

  "Invalid group": "ungültige Gruppe (?…); der Server unterstützt keine Modifikatoren wie (?s:…) oder (?i:…) – die Suche ignoriert die Groß- und Kleinschreibung ohnehin",
};

export const OPEN_CHECK_PACK_TITLES: Messages<typeof en.OPEN_CHECK_PACK_TITLES> = {
  core: /* i18n */ "core – Geheimnisse, Schlüssel, Tokens, Passwörter, Karten, Telefonnummern, E-Mail-Adressen neben einem Namen, Vertragsnummern, Beträge (immer aktiv)",
  ru: /* i18n */ "ru – russische Kennungen: Pass, INN, SNILS",
  intl: /* i18n */ "intl – internationale personenbezogene Daten",
};

export const TEXT: Messages<typeof en.TEXT> = {
  unknownRulePack: (name: string): string => `Unbekanntes Regelpaket: ${name}`,
  upTo200Characters: "bis zu 200 Zeichen",
  aLegalFormWithoutAName: "eine Rechtsform ohne Namen",
  atLeast3LettersOr2CharactersIncluding: "mindestens 3 Buchstaben (oder 2 Zeichen einschließlich einer Ziffer), ohne die Rechtsform",
  customerNamesMustContain3LettersOr2: (p0: string | number): string => `Kundennamen müssen 3 Buchstaben (oder 2 Zeichen einschließlich einer Ziffer, z. B. X5) bis 200 Zeichen enthalten: ${p0}`,
  atMostNamesTheListHas: (p0: string | number, p1: string | number): string => `Höchstens ${p0} Namen; die Liste enthält ${p1}`,
  matchedInAnyLetterCaseForNames: "Treffer unabhängig von Groß- und Kleinschreibung",
  matchedInAnyLetterCase: "Treffer unabhängig von Groß- und Kleinschreibung",
  matchedExactlyAsWrittenUseLowercaseToAlso: (p0: string | number): string => `Treffer nur bei exakter Schreibweise; schreiben Sie klein, um auch „${p0}“ zu finden`,
  matchedInUppercaseOnly: "Treffer nur in Großbuchstaben",
  abbreviationMatchedInAnyLetterCase: "Abkürzung – Treffer unabhängig von Groß- und Kleinschreibung",
  matchedAs: (p0: string | number): string => `gefunden als „${p0}“`,
  ruleNameLatinLettersDigitsAndFrom2: "Regelname: lateinische Buchstaben, Ziffern und „_“, 2 bis 64 Zeichen",
  theNameNdaIsReservedForTheRule: "Der Name nda ist für die Regel reserviert, die aus der strengen NDA-Kundenliste erzeugt wird",
  ruleAlreadyExistsDeleteItOrChooseAnother: (p0: string | number): string => `Die Regel ${p0} gibt es bereits – löschen Sie sie oder wählen Sie einen anderen Namen`,
  ruleKindMustBeOneOf: (p0: string | number): string => `Die Art der Regel muss eine der folgenden sein: ${p0}`,
  patternAJavaScriptRegularExpression: "Muster: ein regulärer JavaScript-Ausdruck",
  patternMustBeAtMost1000Characters: "Das Muster darf höchstens 1000 Zeichen lang sein",
  patternCouldNotBeParsed: (p0: string | number): string => `Das Muster konnte nicht ausgewertet werden: ${p0}`,
  reasonTheRecordSAuthorSeesItIn: "Grund: Wer den Eintrag verfasst hat, sieht ihn in der Ablehnung („sieht aus wie …“)",
  reasonMustBeAtMost200Characters: "Der Grund darf höchstens 200 Zeichen lang sein",
  atMostCustomRules: (p0: string | number): string => `Höchstens ${p0} eigene Regeln`,
  ruleFieldFromCharacter: (p0: string | number, p1: string | number, p2: string | number, p3: string | number): string => `${p0} – Regel ${p1}, Feld „${p2}“, ab Zeichen ${p3}`,
  textInsideImagesAndScannedPagesIsNot: "Text in Bildern und gescannten Seiten wird nicht geprüft.",
  ndaProblemEntry: (name: string, reason: string): string => `„${name.slice(0, 40)}${name.length > 40 ? "…" : ""}“ – ${reason}`,
  ndaProblems: (problems: readonly string[]): string => problems.join("; "),
  ruleKinds: (kinds: readonly string[]): string => kinds.join(", "),
};

// Compatibility for consumers outside this area; request-scoped UI reads TEXT.
export const OPEN_CHECK_MEDIA_NOTE: Messages<typeof en.OPEN_CHECK_MEDIA_NOTE> = "Text in Bildern und gescannten Seiten wird nicht geprüft.";
