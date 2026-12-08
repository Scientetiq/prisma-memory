// Setting problems of fts-config.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_FTS = defineMessages("shared.setting-problems-fts", {
  aListOfTextSearchConfiguration: {
    en: "{ftsConfigsSetting}: a list of text search configuration names is expected, such as [\"english\"] or [\"english\",\"russian\"]",
    ru: "{ftsConfigsSetting}: ожидается список имён конфигураций полнотекстового поиска, например [\"english\"] или [\"english\",\"russian\"]",
  },
  atMostConfigurations: {
    en: "{ftsConfigsSetting}: at most {ftsConfigsMax} configurations",
    ru: "{ftsConfigsSetting}: не более {ftsConfigsMax} конфигураций",
  },
  isNotAConfigurationNameLower: {
    en: "{ftsConfigsSetting}: \"{v}\" is not a configuration name (lower-case letters and \"_\", such as \"english\", \"german\", \"simple\")",
    ru: "{ftsConfigsSetting}: «{v}» — не имя конфигурации (строчные буквы и «_», например «english», «german», «simple»)",
  },
  isListedTwice: {
    en: "{ftsConfigsSetting}: \"{name}\" is listed twice",
    ru: "{ftsConfigsSetting}: «{name}» указано дважды",
  },
});
