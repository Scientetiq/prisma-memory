// Open-check form messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { OpenCheckPackName } from "../../lib/open-check-form";

export const REGEXP_PROBLEMS: Messages<typeof en.REGEXP_PROBLEMS> = {
  "Unterminated group": "falta cerrar «(»",
  "Unmatched ')'": "sobra «)»",
  "Unterminated character class": "falta cerrar «[»",
  "Lone quantifier brackets": "«{», «}» o «]» sin pareja. Escápalo así: \\{",
  "Nothing to repeat": "el cuantificador (*, +, ?, {n}) no tiene nada que repetir",
  "Incomplete quantifier": "cuantificador incompleto {…}",
  "numbers out of order in {} quantifier": "en el cuantificador {n,m}, n es mayor que m",
  "Range out of order in character class": "el intervalo de caracteres en […] está invertido",
  "Invalid escape": "sobra «\\». Con el indicador u solo se escapan los caracteres especiales",
  "\\ at end of pattern": "«\\» al final del patrón",

  "Invalid group": "grupo no válido (?…). El servidor no admite modificadores como (?s:…) o (?i:…). La búsqueda de coincidencias ya ignora la diferencia entre mayúsculas y minúsculas",
};

export const OPEN_CHECK_PACK_TITLES: Messages<typeof en.OPEN_CHECK_PACK_TITLES> = {
  core: /* i18n */ "core: secretos, claves, tokens, contraseñas, tarjetas, teléfonos, direcciones de correo electrónico junto a un nombre, números de contrato e importes (siempre activo)",
  ru: /* i18n */ "ru: identificadores de Rusia (pasaporte, INN, SNILS)",
  intl: /* i18n */ "intl: datos personales internacionales",
};

export const TEXT: Messages<typeof en.TEXT> = {
  unknownRulePack: (name: string): string => `Paquete de reglas desconocido: ${name}`,
  upTo200Characters: "hasta 200 caracteres",
  aLegalFormWithoutAName: "forma jurídica sin nombre",
  atLeast3LettersOr2CharactersIncluding: "al menos 3 letras (o 2 caracteres, uno de ellos un dígito), sin contar la forma jurídica",
  customerNamesMustContain3LettersOr2: (p0: string | number): string => `Los nombres de clientes deben tener al menos 3 letras (o 2 caracteres, uno de ellos un dígito, como X5) y hasta 200 caracteres: ${p0}`,
  atMostNamesTheListHas: (p0: string | number, p1: string | number): string => `Máximo de nombres: ${p0}. Nombres en la lista: ${p1}`,
  matchedInAnyLetterCaseForNames: "coincide sin distinguir mayúsculas de minúsculas",
  matchedInAnyLetterCase: "coincide sin distinguir mayúsculas de minúsculas",
  matchedExactlyAsWrittenUseLowercaseToAlso: (p0: string | number): string => `solo coincide tal como está escrito. Usa minúsculas para que también coincida con «${p0}»`,
  matchedInUppercaseOnly: "solo coincide en mayúsculas",
  abbreviationMatchedInAnyLetterCase: "abreviatura: coincide sin distinguir mayúsculas de minúsculas",
  matchedAs: (p0: string | number): string => `coincide como «${p0}»`,
  ruleNameLatinLettersDigitsAndFrom2: "Nombre de la regla: de 2 a 64 caracteres (letras latinas, dígitos y «_»)",
  theNameNdaIsReservedForTheRule: "El nombre nda está reservado para la regla creada a partir de la lista estricta de clientes con NDA",
  ruleAlreadyExistsDeleteItOrChooseAnother: (p0: string | number): string => `La regla ${p0} ya existe. Elimínala o elige otro nombre`,
  ruleKindMustBeOneOf: (p0: string | number): string => `Tipos de regla permitidos: ${p0}`,
  patternAJavaScriptRegularExpression: "Patrón: una expresión regular de JavaScript",
  patternMustBeAtMost1000Characters: "El patrón admite hasta 1000 caracteres",
  patternCouldNotBeParsed: (p0: string | number): string => `No se pudo interpretar el patrón: ${p0}`,
  reasonTheRecordSAuthorSeesItIn: "Motivo: quien creó el registro lo verá en el mensaje de rechazo («posible coincidencia: …»)",
  reasonMustBeAtMost200Characters: "El motivo admite hasta 200 caracteres",
  atMostCustomRules: (p0: string | number): string => `Máximo de reglas personalizadas: ${p0}`,
  ruleFieldFromCharacter: (p0: string | number, p1: string | number, p2: string | number, p3: string | number): string => `${p0}. Regla ${p1}, campo «${p2}», a partir del carácter ${p3}`,
  textInsideImagesAndScannedPagesIsNot: "El texto dentro de imágenes y de páginas escaneadas no se comprueba.",
  ndaProblemEntry: (name: string, reason: string): string => `«${name.slice(0, 40)}${name.length > 40 ? "…" : ""}»: ${reason}`,
  ndaProblems: (problems: readonly string[]): string => problems.join("; "),
  ruleKinds: (kinds: readonly string[]): string => kinds.join(", "),
};

// Compatibility for consumers outside this area.
export const OPEN_CHECK_MEDIA_NOTE: Messages<typeof en.OPEN_CHECK_MEDIA_NOTE> = "El texto dentro de imágenes y de páginas escaneadas no se comprueba.";
