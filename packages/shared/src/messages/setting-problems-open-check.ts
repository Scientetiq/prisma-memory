// Setting problems of open-check-packs.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_OPEN_CHECK = defineMessages("shared.setting-problems-open-check", {
  expectedAListOfRulePacks: {
    en: "expected a list of rule packs: {all}",
    ru: "ожидается список пакетов правил: {all}",
  },
  unknownRulePacksKnown: {
    en: "unknown rule packs: {unknown}{value}; known: {all}",
    ru: "неизвестные пакеты правил: {unknown}{value}; известные: {all}",
  },
  aRulePackIsListedTwice: {
    en: "a rule pack is listed twice",
    ru: "пакет правил указан дважды",
  },
  thePackCoreCannotBeRemoved: {
    en: "the pack core cannot be removed",
    ru: "пакет core удалить нельзя",
  },
  theNameMustBeANon: {
    en: "the name must be a non-empty string of up to 200 characters",
    ru: "имя должно быть непустой строкой не длиннее 200 символов",
  },
  aCompanyLegalFormOnIts: {
    en: "a company legal form on its own, without a name",
    ru: "одна организационно-правовая форма без названия",
  },
  shorterThanThreeLettersWithoutA: {
    en: "shorter than three letters without a company legal form — such a name would match ordinary words and abbreviations, give the full name",
    ru: "короче трёх букв без организационно-правовой формы — такое название совпало бы с обычными словами и сокращениями, укажите полное название",
  },
  moreThan12WordsGiveA: {
    en: "more than 12 words — give a shorter name",
    ru: "больше 12 слов — укажите название короче",
  },
  expectedAListOfRuleNames: {
    en: "expected a list of rule names",
    ru: "ожидается список имён правил",
  },
  noSuchBuiltInRulesAvailable: {
    en: "no such built-in rules: {unknown}; available: {list}",
    ru: "таких встроенных правил нет: {unknown}; доступны: {list}",
  },
  expectedAListOfCustomerNames: {
    en: "expected a list of customer names",
    ru: "ожидается список названий заказчиков",
  },
  noMoreThan1000Names: {
    en: "no more than 1000 names",
    ru: "не более 1000 названий",
  },
  expectedAListOfRules: {
    en: "expected a list of rules {name, kind, pattern, reason}",
    ru: "ожидается список правил {name, kind, pattern, reason}",
  },
  noMoreThan100CustomRules: {
    en: "no more than 100 custom rules",
    ru: "не более 100 собственных правил",
  },
  expectedAnObject: {
    en: "{at}: expected an object",
    ru: "{at}: ожидается объект",
  },
  unexpectedFields: {
    en: "{at}: unexpected fields {extra}",
    ru: "{at}: лишние поля {extra}",
  },
  nameMustBe2To64: {
    en: "{at}: name must be 2 to 64 Latin letters, digits or “_”",
    ru: "{at}: name — от 2 до 64 латинских букв, цифр или «_»",
  },
  theBuiltInRuleAlreadyUses: {
    en: "{at}: the built-in rule already uses the name {name}",
    ru: "{at}: встроенное правило уже использует имя {name}",
  },
  nameIsDuplicated: {
    en: "{at}: name {name} is duplicated",
    ru: "{at}: имя {name} повторяется",
  },
  kindMustBeOneOf: {
    en: "{at}: kind must be one of {list}",
    ru: "{at}: kind должно быть одним из {list}",
  },
  reasonMustBeARefusalReason: {
    en: "{at}: reason must be a refusal reason of up to 200 characters",
    ru: "{at}: reason — причина отказа не длиннее 200 символов",
  },
  patternMustBeARegularExpression: {
    en: "{at}: pattern must be a regular expression of up to 1000 characters",
    ru: "{at}: pattern — регулярное выражение не длиннее 1000 символов",
  },
  couldNotParseThePattern: {
    en: "{at}: could not parse the pattern — {message}",
    ru: "{at}: не удалось разобрать pattern — {message}",
  },
  expectedTrueOrFalse: {
    en: "expected true or false",
    ru: "ожидается true или false",
  },
  expectedAWholeNumberOfSeconds: {
    en: "expected a whole number of seconds from 1 to 120",
    ru: "ожидается целое число секунд от 1 до 120",
  },
  riskNested: {
    en: "nested repetition such as (a+)+, (\\w+\\s?)+, (a{1,30}){1,30} or (a?){30}: on text with no match the backtracking grows exponentially, and a {0,N} limit does not help — remove the outer or the inner repetition",
    ru: "вложенный повтор, например (a+)+, (\\w+\\s?)+, (a{1,30}){1,30} или (a?){30}: на тексте без совпадения перебор растёт экспоненциально, а ограничение {0,N} не помогает — уберите внешний или внутренний повтор",
  },
  riskAlternation: {
    en: "repetition of a group containing “|” such as (a|b)* or (a|b){1,40}: the alternatives are tried exponentially — move the alternation out of the repetition or replace it with a character class ([ab])",
    ru: "повтор группы с «|», например (a|b)* или (a|b){1,40}: варианты перебираются экспоненциально — вынесите выбор из повтора или замените его классом символов ([ab])",
  },
  riskEmptyString: {
    en: "the pattern matches an empty string — an empty match is not a finding, make at least one part mandatory",
    ru: "шаблон совпадает с пустой строкой — пустое совпадение не считается находкой, сделайте обязательной хотя бы одну часть",
  },
  riskEmptyOnly: {
    en: "the pattern finds an empty position (lookahead or lookbehind only, \\b, or an alternation with no mandatory characters): an empty match is not a finding, and the rule would never fire — add the actual characters you are looking for",
    ru: "шаблон находит пустую позицию (только проверка вперёд или назад, \\b или выбор без обязательных символов): пустое совпадение не считается находкой, и правило никогда не сработает — добавьте символы, которые вы ищете на самом деле",
  },
  riskSlow: {
    en: "the pattern is slow on a long string without spaces (“aaaa…”, “0000…”, JSON without spaces): the time grows faster than the text length, and a large record will not finish within timeout_sec — put a boundary before the repetition ((?<![\\w.-]) or \\b) and bound the repetition ({1,64} instead of + and *); matching is case-insensitive: [A-Z] also matches lowercase",
    ru: "шаблон медленно работает на длинной строке без пробелов («aaaa…», «0000…», JSON без пробелов): время растёт быстрее длины текста, и большая запись не уложится в timeout_sec — поставьте границу перед повтором ((?<![\\w.-]) или \\b) и ограничьте повтор ({1,64} вместо + и *); сопоставление не учитывает регистр: [A-Z] подходит и для строчных",
  },
  riskChain: {
    en: "the pattern is slow: adjacent repetitions of the same characters such as \\w*\\w*, a?a?…a{30} or (?:a|a)(?:a|a)… split the string between them in many ways, and on text with no match the backtracking grows as a power of the length or exponentially — keep one repetition or separate the repetitions with a character that is in neither of them",
    ru: "шаблон медленный: соседние повторы одних и тех же символов, например \\w*\\w*, a?a?…a{30} или (?:a|a)(?:a|a)…, делят строку между собой многими способами, и на тексте без совпадения перебор растёт как степень длины или экспоненциально — оставьте один повтор или разделите повторы символом, которого нет ни в одном из них",
  },
  riskWide: {
    en: "the pattern is slow: a long repetition with no boundary before it (for example, [^!]{0,440}) is scanned from every position in the text — limit it to a hundred characters ({1,100}) or put a boundary before it (\\b, (?<![\\w.-]) or a word)",
    ru: "шаблон медленный: длинный повтор без границы перед ним (например, [^!]{0,440}) проверяется с каждой позиции текста — ограничьте его сотней символов ({1,100}) или поставьте перед ним границу (\\b, (?<![\\w.-]) или слово)",
  },
  patternRisk: {
    en: "{at}: {risk}",
    ru: "{at}: {risk}",
  },
  packsUnset: {
    en: "the rule packs cannot be unset: list them, core included",
    ru: "пакеты правил нельзя сбросить: перечислите их, включая core",
  },
});
