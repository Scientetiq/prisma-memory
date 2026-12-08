import { overlay } from "../../i18n-overlay.ts";
import type { SP_UPLOAD_LIMITS } from "../setting-problems-upload-limits.ts";

export default overlay<typeof SP_UPLOAD_LIMITS>()({
  expectedValuesForFilesAndMib: "se esperaban valores para files y mib",
  unexpectedFieldsInTheSettingKeep:
    "campos no esperados en el ajuste. Deja solo files y mib",
  filesPerDayMustBeAn: "los archivos por día deben ser un entero de 1 a 1 000 000",
  dailyVolumeInMibMustBe: "el volumen diario en MiB debe ser un entero de 1 a 10 485 760",
  expectedRateLimitBucketsNameCount:
    "se esperaban grupos de límite de frecuencia: nombre → cantidad por minuto",
  eachBucketMustBeAnInteger:
    "cada grupo debe ser un entero de 1 a 100 000 por minuto. Un valor 0 bloquearía todo sin avisar (no válido: {bad})",
  expectedASetOfValues: "se esperaba un conjunto de valores",
  lowDiskSpaceCanBeSimulated:
    "la falta de espacio en disco solo se puede simular en la instalación de prueba",
  unexpectedFieldsInTheSettingKeep2:
    "campos no esperados en el ajuste. Deja solo free_percent, unreadable y path",
  specifyOneFreePercentPercentageFree:
    "indica uno: free_percent (porcentaje libre) o unreadable: true (no se puede leer la ruta)",
  freeSpaceMustBeAPercentage: "el espacio libre debe ser un porcentaje de 0 a 100",
  unreadableMustBeTrue: "unreadable debe ser true",
  pathMustBeInMemoryDisk: "path debe estar en MEMORY_DISK_GUARD_PATHS y empezar por «/»",
});
