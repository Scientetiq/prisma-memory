// German problems of the upload limit settings (upload-limits.ts) (table ../setting-problems-upload-limits.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_UPLOAD_LIMITS } from "../setting-problems-upload-limits.ts";

export default overlay<typeof SP_UPLOAD_LIMITS>()({
  expectedValuesForFilesAndMib: "erwartet werden Werte für files und mib",
  unexpectedFieldsInTheSettingKeep: "unerwartete Felder in der Einstellung. Behalten Sie nur files und mib",
  filesPerDayMustBeAn: "Dateien pro Tag müssen eine ganze Zahl von 1 bis 1 000 000 sein",
  dailyVolumeInMibMustBe: "Das Tagesvolumen in MiB muss eine ganze Zahl von 1 bis 10 485 760 sein",
  expectedRateLimitBucketsNameCount: "erwartet werden Rate-Limit-Buckets: Name → Anzahl pro Minute",
  eachBucketMustBeAnInteger: "Jeder Bucket muss eine ganze Zahl von 1 bis 100 000 pro Minute sein. Der Wert 0 würde stillschweigend alles blockieren (ungültig: {bad})",
  expectedASetOfValues: "erwartet wird eine Gruppe von Werten",
  lowDiskSpaceCanBeSimulated: "Wenig Speicherplatz lässt sich nur in der Testinstallation simulieren",
  unexpectedFieldsInTheSettingKeep2: "unerwartete Felder in der Einstellung. Behalten Sie nur free_percent, unreadable und path",
  specifyOneFreePercentPercentageFree: "genau eines angeben: free_percent (Prozent frei) oder unreadable: true (der Pfad ist nicht lesbar)",
  freeSpaceMustBeAPercentage: "Der freie Platz muss ein Prozentwert von 0 bis 100 sein",
  unreadableMustBeTrue: "unreadable muss true sein",
  pathMustBeInMemoryDisk: "path muss in MEMORY_DISK_GUARD_PATHS stehen und mit „/“ beginnen",
});
