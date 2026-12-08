// Setting problems of upload-limits.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_UPLOAD_LIMITS = defineMessages("shared.setting-problems-upload-limits", {
  expectedValuesForFilesAndMib: {
    en: "expected values for files and mib",
    ru: "ожидаются значения для files и mib",
  },
  unexpectedFieldsInTheSettingKeep: {
    en: "unexpected fields in the setting. Keep only files and mib",
    ru: "в настройке есть лишние поля. Оставьте только files и mib",
  },
  filesPerDayMustBeAn: {
    en: "files per day must be an integer from 1 to 1 000 000",
    ru: "files в день должно быть целым числом от 1 до 1 000 000",
  },
  dailyVolumeInMibMustBe: {
    en: "daily volume in MiB must be an integer from 1 to 10 485 760",
    ru: "суточный объём в MiB должен быть целым числом от 1 до 10 485 760",
  },
  expectedRateLimitBucketsNameCount: {
    en: "expected rate limit buckets: name → count per minute",
    ru: "ожидаются лимиты по группам: имя → число в минуту",
  },
  eachBucketMustBeAnInteger: {
    en: "each bucket must be an integer from 1 to 100 000 per minute. A value of 0 would silently block everything (invalid: {bad})",
    ru: "каждый лимит должен быть целым числом от 1 до 100 000 в минуту. Значение 0 молча заблокировало бы всё (недопустимо: {bad})",
  },
  expectedASetOfValues: {
    en: "expected a set of values",
    ru: "ожидается набор значений",
  },
  lowDiskSpaceCanBeSimulated: {
    en: "low disk space can be simulated only on the test installation",
    ru: "малый остаток места на диске можно имитировать только на тестовой установке",
  },
  unexpectedFieldsInTheSettingKeep2: {
    en: "unexpected fields in the setting. Keep only free_percent, unreadable and path",
    ru: "в настройке есть лишние поля. Оставьте только free_percent, unreadable и path",
  },
  specifyOneFreePercentPercentageFree: {
    en: "specify one: free_percent (percentage free) or unreadable: true (the path cannot be read)",
    ru: "укажите одно из: free_percent (процент свободного места) или unreadable: true (путь прочитать нельзя)",
  },
  freeSpaceMustBeAPercentage: {
    en: "free space must be a percentage from 0 to 100",
    ru: "свободное место должно быть процентом от 0 до 100",
  },
  unreadableMustBeTrue: {
    en: "unreadable must be true",
    ru: "unreadable должно быть true",
  },
  pathMustBeInMemoryDisk: {
    en: "path must be in MEMORY_DISK_GUARD_PATHS and start with “/”",
    ru: "path должен быть в MEMORY_DISK_GUARD_PATHS и начинаться с «/»",
  },
});
