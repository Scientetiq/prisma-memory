// The open check rule form texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REGEXP_PROBLEMS: Messages<typeof en.REGEXP_PROBLEMS> = {
  "Unterminated group": "parenthèse « ( » non fermée",
  "Unmatched ')'": "parenthèse « ) » en trop",
  "Unterminated character class": "crochet « [ » non fermé",
  "Lone quantifier brackets": "« { », « } » ou « ] » isolé : échappez-le avec \\{",
  "Nothing to repeat": "le quantificateur (*, +, ?, {n}) n’a rien à répéter",
  "Incomplete quantifier": "quantificateur {…} incomplet",
  "numbers out of order in {} quantifier": "dans le quantificateur {n,m}, n est supérieur à m",
  "Range out of order in character class": "la plage de caractères dans […] est inversée",
  "Invalid escape": "« \\ » en trop : avec l’indicateur u, n’échappez que les caractères spéciaux",
  "\\ at end of pattern": "« \\ » à la fin du motif",

  "Invalid group": "groupe (?…) non valide ; le serveur ne prend pas en charge les modificateurs comme (?s:…) ou (?i:…), car la correspondance ignore déjà la casse",
};

export const OPEN_CHECK_PACK_TITLES: Messages<typeof en.OPEN_CHECK_PACK_TITLES> = {
  core: /* i18n */ "core : secrets, clés, jetons, mots de passe, cartes, téléphones, e-mail à côté d’un nom, numéros de contrat, montants (toujours actif)",
  ru: /* i18n */ "ru : identifiants russes (passeport, INN, SNILS)",
  intl: /* i18n */ "intl : données personnelles internationales",
};

export const TEXT: Messages<typeof en.TEXT> = {
  unknownRulePack: (name: string): string => `Lot de règles inconnu : ${name}`,
  upTo200Characters: "200 caractères au maximum",
  aLegalFormWithoutAName: "une forme juridique sans nom",
  atLeast3LettersOr2CharactersIncluding: "au moins 3 lettres (ou 2 caractères dont un chiffre), hors forme juridique",
  customerNamesMustContain3LettersOr2: (p0: string | number): string => `Les noms de clients doivent comporter de 3 lettres (ou 2 caractères dont un chiffre, comme X5) à 200 caractères : ${p0}`,
  atMostNamesTheListHas: (p0: string | number, p1: string | number): string => `${p0} noms au maximum ; la liste en compte ${p1}`,
  matchedInAnyLetterCaseForNames: "reconnu quelle que soit la casse",
  matchedInAnyLetterCase: "reconnu quelle que soit la casse",
  matchedExactlyAsWrittenUseLowercaseToAlso: (p0: string | number): string => `reconnu exactement tel qu’écrit ; utilisez des minuscules pour reconnaître aussi « ${p0} »`,
  matchedInUppercaseOnly: "reconnu en majuscules uniquement",
  abbreviationMatchedInAnyLetterCase: "abréviation : reconnue quelle que soit la casse",
  matchedAs: (p0: string | number): string => `reconnu comme « ${p0} »`,
  ruleNameLatinLettersDigitsAndFrom2: "Nom de la règle : lettres latines, chiffres et « _ », de 2 à 64 caractères",
  theNameNdaIsReservedForTheRule: "Le nom nda est réservé à la règle construite à partir de la liste stricte des clients sous accord de confidentialité",
  ruleAlreadyExistsDeleteItOrChooseAnother: (p0: string | number): string => `La règle ${p0} existe déjà : supprimez-la ou choisissez un autre nom`,
  ruleKindMustBeOneOf: (p0: string | number): string => `Le type de règle doit être l’un de : ${p0}`,
  patternAJavaScriptRegularExpression: "Motif : une expression régulière JavaScript",
  patternMustBeAtMost1000Characters: "Le motif ne doit pas dépasser 1 000 caractères",
  patternCouldNotBeParsed: (p0: string | number): string => `Le motif n’a pas pu être analysé : ${p0}`,
  reasonTheRecordSAuthorSeesItIn: "Motif : la personne qui a créé la fiche le voit dans le refus (« ressemble à… »)",
  reasonMustBeAtMost200Characters: "Le motif ne doit pas dépasser 200 caractères",
  atMostCustomRules: (p0: string | number): string => `${p0} règles personnalisées au maximum`,
  ruleFieldFromCharacter: (p0: string | number, p1: string | number, p2: string | number, p3: string | number): string => `${p0} : règle ${p1}, champ « ${p2} », à partir du caractère ${p3}`,
  textInsideImagesAndScannedPagesIsNot: "Le texte à l’intérieur des images et des pages numérisées n’est pas contrôlé.",
  ndaProblemEntry: (name: string, reason: string): string => `« ${name.slice(0, 40)}${name.length > 40 ? "…" : ""} » : ${reason}`,
  ndaProblems: (problems: readonly string[]): string => problems.join(" ; "),
  ruleKinds: (kinds: readonly string[]): string => kinds.join(", "),
};

// Compatibility for consumers outside this area; request-scoped UI reads TEXT.
export const OPEN_CHECK_MEDIA_NOTE: Messages<typeof en.OPEN_CHECK_MEDIA_NOTE> = "Le texte à l’intérieur des images et des pages numérisées n’est pas contrôlé.";
