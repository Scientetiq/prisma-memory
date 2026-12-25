// Processing errors in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { StageErrorInfo } from "../../lib/stage-errors";
import { CONVERSION_ERROR_TITLES } from "../labels/es";

const RETRY = "Selecciona «Reintentar» en el registro o vuelve a intentar todas las etapas con error.";
const DEV = "Si el error persiste, facilita el código al equipo de desarrollo.";
export const STAGE_ERROR_INFO: Messages<typeof en.STAGE_ERROR_INFO> = {
    converter_rejected: { title: "el documento no se procesó", advice: "El motivo varía de un registro a otro. Haz clic en «mostrar estos registros» y pasa el cursor sobre un motivo para leerlo completo." },
    converter_too_large: { title: CONVERSION_ERROR_TITLES.converter_too_large!, advice: "Posibles causas: el tamaño del archivo, el número de sus páginas, la cantidad de su texto, el volumen de datos tras la descompresión, el tamaño del resultado o la falta de memoria. Dividir el archivo puede ayudar. Si este documento se envió a un conversor externo, su administración puede revisar el límite de tamaño." },
    converter_unsupported: { title: CONVERSION_ERROR_TITLES.converter_unsupported!, advice: "Un nuevo intento dará el mismo error. Pide a quien creó el registro que guarde el archivo en PDF o DOCX." },
    converter_no_text: { title: "no se encontró texto en el archivo", advice: "Sube un archivo que contenga texto o, si es un escaneo, una versión con el texto reconocido." },
    office_index_bound: { title: "la preparación para la búsqueda se detuvo: los fragmentos del documento superan el límite de cantidad o de longitud total", advice: `El documento se puede leer, pero quizá la búsqueda no encuentre su texto. ${DEV}` },
    converter_auth: { title: CONVERSION_ERROR_TITLES.converter_auth!, advice: "Comprueba la clave del conversor en «Configuración» y vuelve a intentarlo." },
    converter_timeout: { title: CONVERSION_ERROR_TITLES.converter_timeout!, advice: `El conversor estaba ocupado o el archivo es grande. ${RETRY}` },
    converter_network: { title: "no se pudo acceder al conversor por la red", advice: `Comprueba que el conversor esté en funcionamiento y vuelve a intentarlo. ${RETRY}` },
    converter_http: { title: "la conversión ha terminado con un error", advice: `${RETRY} ${DEV}` },
    converter_run_gone: { title: CONVERSION_ERROR_TITLES.converter_run_gone!, advice: "Pide a quien creó el registro que vuelva a subir el archivo con otro nombre." },
    converter_assurance_conflict: { title: "el conversor no devolvió una exportación para esta ejecución", advice: `${RETRY} Si el error persiste, facilita el código al equipo de desarrollo. La vía rápida tampoco devolvió texto.` },
    converter_wait: { title: "en espera del conversor de documentos", advice: "No hace falta intervenir. La espera no cuenta como intento y el procesamiento se reanudará automáticamente cuando el conversor acepte el documento." },
    open_check: { title: "el documento no superó la comprobación para datos abiertos a los agentes", advice: "Un nuevo intento dará el mismo error. Consulta el motivo en la página del registro." },
    open_check_fallback_failed: { title: "no se pudo cambiar a acceso cerrado tras la comprobación", advice: "Reintenta el cambio en «Cambios de clase de datos», más abajo. El procesamiento continuará automáticamente con acceso cerrado." },
    model_busy: { title: "el modelo estaba ocupado", advice: "No hace falta intervenir. La etapa se reintentará automáticamente cuando el modelo esté disponible." },
    model_slow: { title: "el modelo no respondió a tiempo", advice: "No hace falta intervenir. La etapa se reintentará automáticamente." },
    model_config: { title: "el modelo no está disponible debido a su configuración", advice: "Comprueba cómo está configurado el modelo en «Configuración». La etapa está en espera y se reintentará automáticamente." },
    llm_too_slow: { title: "el modelo no puede responder a tiempo para este registro", advice: "Inténtalo de nuevo por la noche, cuando el modelo esté disponible. Si vuelve a fallar, ponte en contacto con el equipo de desarrollo." },
    llm_timeout: { title: "el modelo no respondió a tiempo", advice: RETRY },
    schema_error: { title: "la respuesta del modelo no tenía el formato requerido", advice: `${RETRY} ${DEV}` },
    platform_http: { title: "la puerta de enlace de modelos devolvió un error", advice: `Consulta la sección «Modelo» al principio de la página. ${RETRY}` },
    platform_gate: { title: "la puerta de enlace de modelos rechazó la petición", advice: "Consulta la sección «Modelo» al principio de la página y comprueba la clave de la puerta de enlace en «Configuración»." },
    platform_busy: { title: "el modelo estaba ocupado", advice: RETRY },
    platform_bad_response: { title: "el modelo devolvió una respuesta que no se pudo reconocer", advice: `${RETRY} ${DEV}` },
    platform_aborted: { title: "se interrumpió la petición al modelo", advice: RETRY },
    aborted: { title: "interrupción por un reinicio", advice: "No hace falta intervenir. La etapa se reanudará automáticamente." },
    stuck_running: { title: "la etapa no terminó a tiempo", advice: RETRY },
    worker_restart: { title: "la etapa se interrumpió por el reinicio de un worker", advice: RETRY },
    handoff: { title: "el registro cambió entre acceso abierto y cerrado durante el procesamiento", advice: "No hace falta intervenir. La etapa continuará en la nueva ubicación." },
    index_held_long: { title: "la preparación para la búsqueda lleva tiempo a la espera de un cambio entre acceso abierto y cerrado", advice: "Comprueba en la pestaña «Cambios de clase de datos» por qué sigue pendiente el cambio del registro. La etapa se reintenta automáticamente como máximo una vez cada 30 min." },
    index_source_check_failed: { title: "no se pudo comprobar el registro antes de llamar al modelo por un error de base de datos", advice: `Comprueba las bases de datos de la memoria. ${RETRY} ${DEV}` },
    index_store_locked: { title: "no se guardó el resultado de la preparación para la búsqueda porque otra operación bloqueó el registro en el último intento", advice: `Esta etapa no se reintentará automáticamente. Comprueba si hay alguna operación larga en curso en la base de datos de la memoria, como la reconstrucción del índice de búsqueda o el cambio de ubicación de un registro. Si la hay, espera a que termine. ${RETRY} ${DEV}` },
    index_wait: { title: "preparación para la búsqueda en espera porque otra operación usa el registro o el índice de búsqueda", advice: `No hace falta intervenir. La etapa se reintentará automáticamente en un minuto. Solo se consume un intento si el modelo se ejecuta y no se puede guardar el resultado. Al agotarse los intentos, la espera pasa a ser un error. Consulta entonces las indicaciones de ese error. Si la etapa ya figura con error por este motivo, no se reintentará automáticamente. ${RETRY}` },
    error: { title: "error de procesamiento", advice: `${RETRY} ${DEV}` },
    superseded: { title: "se está procesando una nueva versión del registro", advice: "No hace falta intervenir. El procesamiento de la nueva versión está en curso." },
    open_check_fallback: { title: "el documento está pasando a acceso cerrado", advice: "No hace falta intervenir. El cambio es automático y se puede consultar en la pestaña «Cambios de clase de datos»." },
    version_wait: { title: "en espera de la versión actual del documento", advice: "No hace falta intervenir. La espera no cuenta como intento y la nueva versión se completará cuando el documento quede libre." },
    version_refused: { title: "no se añadió la nueva versión al documento", advice: "Un nuevo intento dará el mismo resultado. Abre el registro para ver el motivo y qué hacer con el archivo." },
};

export const text: Messages<typeof en.text> = {
  retry: RETRY,
  fallback: `${RETRY} ${DEV}`,
  missing: "motivo sin registrar",
  failed: "con error",
};
