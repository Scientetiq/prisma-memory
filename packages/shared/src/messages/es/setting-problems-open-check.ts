import { overlay } from "../../i18n-overlay.ts";
import type { SP_OPEN_CHECK } from "../setting-problems-open-check.ts";

export default overlay<typeof SP_OPEN_CHECK>()({
  expectedAListOfRulePacks: "se esperaba una lista de paquetes de reglas: {all}",
  unknownRulePacksKnown: "paquetes de reglas desconocidos: {unknown}{value}; conocidos: {all}",
  aRulePackIsListedTwice: "un paquete de reglas aparece dos veces en la lista",
  thePackCoreCannotBeRemoved: "el paquete core no se puede quitar",
  theNameMustBeANon:
    "el nombre debe ser una cadena de texto no vacía de hasta 200 caracteres",
  aCompanyLegalFormOnIts: "una forma jurídica de empresa sin nombre",
  shorterThanThreeLettersWithoutA:
    "menos de tres letras sin forma jurídica de empresa: un nombre así coincidiría con palabras y abreviaturas comunes; indica el nombre completo",
  moreThan12WordsGiveA: "más de 12 palabras: indica un nombre más corto",
  expectedAListOfRuleNames: "se esperaba una lista de nombres de reglas",
  noSuchBuiltInRulesAvailable:
    "no existen esas reglas incorporadas: {unknown}; disponibles: {list}",
  expectedAListOfCustomerNames: "se esperaba una lista de nombres de clientes",
  noMoreThan1000Names: "no más de 1000 nombres",
  expectedAListOfRules: "se esperaba una lista de reglas {name, kind, pattern, reason}",
  noMoreThan100CustomRules: "no más de 100 reglas propias",
  expectedAnObject: "{at}: se esperaba un objeto",
  unexpectedFields: "{at}: campos no esperados {extra}",
  nameMustBe2To64: "{at}: name debe tener de 2 a 64 letras latinas, dígitos o «_»",
  theBuiltInRuleAlreadyUses: "{at}: la regla incorporada ya usa el nombre {name}",
  nameIsDuplicated: "{at}: el nombre {name} está duplicado",
  kindMustBeOneOf: "{at}: kind debe ser uno de {list}",
  reasonMustBeARefusalReason:
    "{at}: reason debe ser un motivo de rechazo de hasta 200 caracteres",
  patternMustBeARegularExpression:
    "{at}: pattern debe ser una expresión regular de hasta 1000 caracteres",
  couldNotParseThePattern: "{at}: no se pudo interpretar el patrón: {message}",
  expectedTrueOrFalse: "se esperaba true o false",
  expectedAWholeNumberOfSeconds: "se esperaba un número entero de segundos de 1 a 120",
  riskNested:
    "repetición anidada como (a+)+, (\\w+\\s?)+, (a{1,30}){1,30} o (a?){30}: en un texto sin coincidencia, el retroceso crece de forma exponencial, y un límite {0,N} no ayuda: quita la repetición exterior o la interior",
  riskAlternation:
    "repetición de un grupo que contiene «|» como (a|b)* o (a|b){1,40}: las alternativas se prueban de forma exponencial: saca la alternancia de la repetición o sustitúyela por una clase de caracteres ([ab])",
  riskEmptyString:
    "el patrón coincide con una cadena vacía: una coincidencia vacía no es una detección; haz obligatoria al menos una parte",
  riskEmptyOnly:
    "el patrón encuentra una posición vacía (solo lookahead o lookbehind, \\b, o una alternancia sin caracteres obligatorios): una coincidencia vacía no es una detección y la regla nunca se activaría: añade los caracteres concretos que buscas",
  riskSlow:
    "el patrón es lento con una cadena larga sin espacios («aaaa…», «0000…», JSON sin espacios): el tiempo crece más rápido que la longitud del texto, y un registro grande no terminará dentro de timeout_sec: pon un delimitador antes de la repetición ((?<![\\w.-]) o \\b) y acota la repetición ({1,64} en lugar de + y *); la coincidencia no distingue mayúsculas de minúsculas: [A-Z] también coincide con minúsculas",
  riskChain:
    "el patrón es lento: repeticiones adyacentes de los mismos caracteres como \\w*\\w*, a?a?…a{30} o (?:a|a)(?:a|a)… reparten la cadena entre ellas de muchas maneras, y en un texto sin coincidencia el retroceso crece como una potencia de la longitud o de forma exponencial: deja una sola repetición o sepáralas con un carácter que no esté en ninguna de las dos",
  riskWide:
    "el patrón es lento: una repetición larga sin delimitador antes de ella (por ejemplo, [^!]{0,440}) se examina desde cada posición del texto: límitala a un centenar de caracteres ({1,100}) o pon antes un delimitador (\\b, (?<![\\w.-]) o una palabra)",
  patternRisk: "{at}: {risk}",
  packsUnset: "los paquetes de reglas no se pueden dejar sin definir: indícalos, incluido core",
});
