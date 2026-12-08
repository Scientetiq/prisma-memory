import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONVERTER_FAULT } from "../setting-problems-converter-fault.ts";

export default overlay<typeof SP_CONVERTER_FAULT>()({
  expectedASetOfValues: "se esperaba un conjunto de valores",
  conversionFaultsCanBeRequestedOnly:
    "los fallos de conversión solo se pueden solicitar en una instalación de prueba",
  theSettingContainsUnexpectedFieldsRemove:
    "el ajuste contiene campos no esperados. Quítalos",
  faultLocationAfterUploadStartsAfter:
    "ubicación del fallo: tras empezar la subida, tras terminar la subida, antes de registrar el envío, tras recibir el texto, antes de guardar el resultado o durante la consulta al conversor",
  faultTypeWorkerShutdownConverterUnavailable:
    "tipo de fallo: apagado del worker, conversor no disponible, error del conversor o petición interrumpida",
  repeatCountFrom1To: "número de repeticiones: de 1 a {conversionFaultMaxTimes}",
  recordTitleSubstring4To200:
    "fragmento del título del registro: de 4 a 200 caracteres, o vacío para coincidir con cualquier registro",
});
