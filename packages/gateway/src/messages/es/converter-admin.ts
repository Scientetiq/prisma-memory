import { overlay } from "@memory/shared/i18n-overlay";
import type { CONV } from "../converter-admin.ts";

export default overlay<typeof CONV>()({
  theConverterIsNotConfiguredIn:
    "No hay ningún conversor conectado: la memoria lee por sí misma el texto de los archivos PDF y CSV. Para reconocer escaneos y leer archivos de Word, PowerPoint y Excel se necesita un servicio de conversión de documentos del tipo que admite esta versión, y ese servicio no está disponible públicamente en esta versión. Si dispones de uno, indica su dirección, su cuenta y su contraseña en «Configuración», apartado «Integraciones».",
  theConverterAccountChangedTheNew:
    "La cuenta del conversor ha cambiado. La cuenta nueva no ve los documentos enviados por la anterior, por lo que no se crean copias nuevas. Si el cambio fue intencionado, marca «Cambio de cuenta intencional» y selecciona «Comprobar conexión» para reenviar los documentos.",
  theConverterIsNotConfiguredEnter:
    "El conversor no está configurado. Introduce su dirección, su cuenta y su contraseña en «Configuración» y selecciona «Comprobar conexión».",
  theConverterDeniedAccessToThe:
    "El conversor ha denegado el acceso a la cuenta de la memoria. Revisa el nombre de usuario y la contraseña en «Configuración» y selecciona «Comprobar conexión». Los documentos están en espera.",
  signInsAreBlockedUntil: " — inicios de sesión bloqueados hasta las {hhmm}",
  theConverterTemporarilyLockedTheMemory:
    "El conversor ha bloqueado temporalmente la cuenta de la memoria tras varios inicios de sesión fallidos{value}. Los documentos están en espera.",
  theConverterWasNotRespondingWe:
    "El conversor no respondía. Se está comprobando si responde ahora. Los documentos están en espera y se reanudarán automáticamente.",
  nextCheckAt: "; próxima comprobación a las {hhmm}",
  theConverterHasNotRespondedDocuments:
    "El conversor no ha respondido{value}. Los documentos están en espera y se reanudarán automáticamente{value2}.",
  anAdministratorPausedAllConversionSelect:
    "La administración ha pausado toda la conversión, incluida la lectura integrada de archivos PDF y CSV. Selecciona «Reanudar» para continuar.",
  anAdministratorPausedNewDocumentsDocuments:
    "La administración ha pausado los documentos nuevos. Los documentos que ya se enviaron al conversor terminarán de procesarse; la lectura integrada de archivos PDF y CSV también está en pausa. Selecciona «Reanudar» para levantar la pausa.",
  anAdministratorPausedNewDocumentsNoConverter:
    "La administración ha pausado los documentos nuevos; la lectura integrada de archivos PDF y CSV también está en pausa. Selecciona «Reanudar» para levantar la pausa.",
  newDocumentsArePausedBecauseThe:
    "Los documentos nuevos no se envían al conversor porque este devolvió respuestas inesperadas varias veces seguidas. Es posible que se haya actualizado. Los documentos que ya se enviaron terminarán de procesarse. Revisa el conversor y selecciona «Reanudar».",
  newDocumentsArePausedBecauseThe2:
    "Los documentos nuevos no se envían al conversor porque este no ha devuelto ningún resultado en más de 3 horas. Selecciona «Reanudar» para volver a enviarlos durante 3 horas.",
  runningAgainTheConverterIsResponding:
    "Funcionando de nuevo. El conversor responde y recibirá los documentos de uno en uno hasta que el primero esté listo.",
  theDocumentConverterIsNotConfigured: "no hay ningún conversor conectado; la memoria lee por sí misma el texto de los archivos PDF y CSV; para reconocer escaneos y leer archivos de Word, PowerPoint y Excel se necesita un conversor",
  theConverterAccountChangedAndNeeds:
    "la cuenta del conversor ha cambiado y necesita la confirmación de la administración («Procesamiento», «Comprobar conexión»){waitTail}",
  theConverterDeniedAccessToThe2:
    "el conversor ha denegado el acceso a la cuenta de la memoria. Revisa la configuración y selecciona «Comprobar conexión»{waitTail}",
  theConverterLockedTheMemoryS: "el conversor ha bloqueado la cuenta de la memoria{value}{waitTail}",
  newDocumentsAreOnHoldBecause:
    "los documentos nuevos no se envían al conversor porque este devolvió una respuesta inesperada. Revísalo y selecciona «Reanudar»{waitTail}",
  theConverterHasBeenUnresponsiveFor:
    "el conversor no responde desde hace más de {GATE_ALERT_AFTER_HOURS} horas (desde las {hhmm}){waitTail}",
  aDocumentHasBeenWaitingFor: "un documento espera al conversor desde hace más de un día{waitTail}",
  theDocumentConverterIsNotConfigured2: "no hay ningún conversor conectado; los documentos que necesitan el conversor externo no se pueden procesar{waitTail}",
  theConverterHasBeenUnresponsiveDocuments: "el conversor no responde{value}. Los documentos están en espera{waitTail}",
  aDocumentHasBeenWaitingFor2:
    "un documento espera al conversor desde hace más de {CONVERTER_WAIT_WARN_HOURS} horas{waitTail}",
  theConverterHasReturnedNoResults: "el conversor no ha devuelto resultados en más de {value} horas{waitTail}",
  documentsAcceptedByTheConverterBut:
    "documentos que el conversor aceptó pero que tardan demasiado en empezar a procesarse: {suspect}{waitTail}",
  anAdministratorPausedConversion: "la administración ha pausado la conversión, incluida la lectura integrada de archivos PDF y CSV",
  anAdministratorPausedNewDocuments: "la administración ha pausado los documentos nuevos y la lectura integrada de archivos PDF y CSV",
  runningWaiting: "en funcionamiento; en espera: {waiting}",
  theRequestBodyIsNotJson: "El cuerpo de la petición no es JSON",
  theRequestBodyMustBeA: "El cuerpo de la petición debe ser un objeto JSON",
  theDatabaseDoesNotContainProcessing: "La base de datos no contiene processing.converter_holds",
  liveOr: "live: 0 o 1",
  scopeNewNewDocumentsWaitAnd:
    "scope: new (los documentos nuevos esperan y los ya enviados terminan) o all (se detiene todo el procesamiento)",
  recordIdRecordUuid: "record_id: UUID del registro",
  confirmNewPrincipalTrueOrFalse: "confirm_new_principal: true o false",
  theDocumentConverterIsNotConfigured3: "El conversor de documentos no está configurado. Define integrations.converter_url",
  sinceTime: " desde las {hhmm}",
  untilTime: " hasta las {hhmm}",
  waitingSuffix: "; en espera: {waiting}",
  runningSentence: "En funcionamiento.",
  runningWord: "en funcionamiento",
  waitKind_queue: "en cola",
  waitKind_at_converter: "en el conversor",
  waitKind_doc_error: "el conversor aún no ha devuelto el resultado de este documento",
  waitKind_unavailable: "conversor no disponible",
  waitKind_config: "el conversor ha denegado el acceso a la cuenta de la memoria",
  waitKind_config_none: "no hay ningún conversor de documentos conectado",
  waitKind_hold: "en pausa por la administración",
  waitKind_ocr_rerun: "repitiendo el reconocimiento",
  waitKind_shaky: "el conversor funciona de forma intermitente",
  waitKind_storage: "almacenamiento no disponible",
  waitKind_other: "otros",
  probe_not_configured:
    "El conversor no está configurado. Indica su dirección, la cuenta y la contraseña en «Configuración».",
  probe_unavailable:
    "El conversor no responde. Falló la comprobación de la conexión sin inicio de sesión. Los documentos esperan y se reanudarán solos cuando responda.",
  probe_rejected:
    "El conversor ha denegado el acceso a la cuenta de la memoria. Comprueba el nombre de usuario y la contraseña en «Configuración».",
  probe_locked:
    "El conversor bloqueó temporalmente la cuenta de la memoria tras varios inicios de sesión fallidos. Inténtalo de nuevo más tarde.",
  probe_failed:
    "La comprobación de la conexión falló. El conversor devolvió una respuesta inesperada.",
  probe_needs_confirm:
    "El inicio de sesión se completó, pero la cuenta del conversor ha cambiado y no ve los documentos enviados con la cuenta anterior. Si el cambio fue intencional, marca «Cambio de cuenta intencional» y vuelve a comprobar para reenviar los documentos.",
  probe_ok: "La conexión funciona.",
});
