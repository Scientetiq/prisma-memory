// Setting problems of connector-settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_CONNECTORS = defineMessages("shared.setting-problems-connectors", {
  aListIsExpected: {
    en: "a list is expected",
    ru: "ожидается список",
  },
  atMostEntries: {
    en: "at most {maxList} entries",
    ru: "не более {maxList} записей",
  },
  isNotAString: {
    en: "{shown} is not a string",
    ru: "{shown} — не строка",
  },
  isListedTwice: {
    en: "{shown} is listed twice",
    ru: "{shown} указан дважды",
  },
  isACloudMetadataAddressConnectors: {
    en: "{shown} is a cloud metadata address: connectors never reach it, so the entry would have no effect",
    ru: "{shown} — адрес метаданных облака: коннекторы к нему не обращаются, поэтому запись ничего не изменит",
  },
  isNotAnAddressOrA: {
    en: "{shown} is not an address or a CIDR inside a private range (RFC 1918, 100.64.0.0/10 or fc00::/7): public addresses need no entry, other kinds are never reachable",
    ru: "{shown} — не адрес и не CIDR из частного диапазона (RFC 1918, 100.64.0.0/10 или fc00::/7): публичным адресам запись не нужна, остальные виды недоступны всегда",
  },
  holdsAControlOrDirectionCharacter: {
    en: "{shown} holds a control or direction character",
    ru: "{shown} содержит управляющий символ или символ направления письма",
  },
  isLongerThan1024Characters: {
    en: "{shown} is longer than 1024 characters",
    ru: "{shown} длиннее 1024 символов",
  },
  isNotAnAbsolutePath: {
    en: "{shown} is not an absolute path",
    ru: "{shown} — не абсолютный путь",
  },
  holdsOrWriteTheDirectoryItself: {
    en: "{shown} holds \".\" or \"..\" — write the directory itself",
    ru: "{shown} содержит «.» или «..» — укажите сам каталог",
  },
  wouldOpenTheWholeFileSystem: {
    en: "\"/\" would open the whole file system",
    ru: "«/» открыл бы всю файловую систему",
  },
  isNotNormalisedWriteItAs: {
    en: "{shown} is not normalised — write it as {shown2}",
    ru: "{shown} не нормализован — запишите его как {shown2}",
  },
  isASystemDirectoryAFolder: {
    en: "{shown} is a system directory ({system}) — a folder connector never reads {connectorForbiddenRoots}",
    ru: "{shown} — системный каталог ({system}): коннектор папки никогда не читает {connectorForbiddenRoots}",
  },
  isNotAPackIdLowercase: {
    en: "{shown} is not a pack id (lowercase letters, digits and _, 2–32 characters)",
    ru: "{shown} — не идентификатор пакета (строчные буквы, цифры и _, от 2 до 32 символов)",
  },
  isNotAPackOfThis: {
    en: "{shown} is not a pack of this build ({value})",
    ru: "{shown} — не пакет этой сборки ({value})",
  },
  aWholeNumberFromToIs: {
    en: "a whole number from {range} to {range2} is expected",
    ru: "ожидается целое число от {range} до {range2}",
  },
  thisBuildHasNoPacks: {
    en: "this build has no packs",
    ru: "в этой сборке нет пакетов",
  },
  knownPacks: {
    en: "known: {list}",
    ru: "известные: {list}",
  },
});
