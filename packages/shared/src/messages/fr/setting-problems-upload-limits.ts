// French (fr) texts of ../setting-problems-upload-limits.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_UPLOAD_LIMITS } from "../setting-problems-upload-limits.ts";

export default overlay<typeof SP_UPLOAD_LIMITS>()({
  expectedValuesForFilesAndMib: "des valeurs pour files et mib sont attendues",
  unexpectedFieldsInTheSettingKeep: "le paramètre contient des champs inattendus. Conservez uniquement files et mib",
  filesPerDayMustBeAn: "le nombre de fichiers par jour doit être un entier de 1 à 1 000 000",
  dailyVolumeInMibMustBe: "le volume quotidien en Mio doit être un entier de 1 à 10 485 760",
  expectedRateLimitBucketsNameCount: "des compteurs de limitation de débit sont attendus : nom → nombre par minute",
  eachBucketMustBeAnInteger: "chaque compteur doit être un entier de 1 à 100 000 par minute. Une valeur de 0 bloquerait tout silencieusement (non valide : {bad})",
  expectedASetOfValues: "un ensemble de valeurs est attendu",
  lowDiskSpaceCanBeSimulated: "le manque d’espace disque ne peut être simulé que sur l’installation de test",
  unexpectedFieldsInTheSettingKeep2: "le paramètre contient des champs inattendus. Conservez uniquement free_percent, unreadable et path",
  specifyOneFreePercentPercentageFree: "indiquez l’un des deux : free_percent (pourcentage libre) ou unreadable: true (le chemin n’est pas lisible)",
  freeSpaceMustBeAPercentage: "l’espace libre doit être un pourcentage de 0 à 100",
  unreadableMustBeTrue: "unreadable doit valoir true",
  pathMustBeInMemoryDisk: "path doit figurer dans MEMORY_DISK_GUARD_PATHS et commencer par « / »",
});
