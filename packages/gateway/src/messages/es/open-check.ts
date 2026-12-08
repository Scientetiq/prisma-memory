import { overlay } from "@memory/shared/i18n-overlay";
import type { OPEN_CHECK_REFUSAL } from "../open-check.ts";

export default overlay<typeof OPEN_CHECK_REFUSAL>()({
  lead_remember: "El registro no se aceptó en la clase abierta",
  lead_upload: "El documento no se aceptó en la clase abierta",
  lead_promote: "El registro no se movió porque está en la clase abierta",
  lead_open: "Este registro no se puede mostrar a los agentes",
  lead_space: "El espacio no se guardó",
  lead_open_word: "La confirmación de una persona no puede pasar este registro a la clase abierta",
  lead_link: "No se añadió el enlace. La cita o la justificación no superó la comprobación previa a la apertura",
  lead_correct: "La corrección no se aceptó en la clase abierta",
  lead_handover: "La decisión no se entregó al proyecto",
  personalLead_remember: "La nota no se guardó",
  personalLead_upload: "El documento no se guardó",
  personalLead_correct: "La nota no se sustituyó",
  refusal: "{lead}: {why}",
  neverWhy: "regla «nunca abierto»: {reasons}",
  appearsToContain: "parece contener {reasons}",
  hiddenFindings:
    "el registro contiene información que los agentes no pueden ver. Quien lo creó puede ver los detalles",
  hiddenFindingsHint:
    "El registro se quedó donde estaba. Pide a quien lo creó que quite la información o que mueva el registro",
  spaceHint:
    "Los agentes en la nube de las personas integrantes del espacio pueden ver el título, la descripción y el identificador del espacio. El identificador también aparece en los archivos del repositorio (CLAUDE.md, AGENTS.md). Quita esta información de esos campos. Para clientes de la lista de NDA estricto, usa el nombre en clave del proyecto",
  spaceReadmeHint:
    "Los agentes en la nube de las personas integrantes pueden leer «Sobre este espacio». Quita esta información y guarda de nuevo; para clientes de la lista de NDA estricto, usa el nombre en clave del proyecto",
  spaceHintWithReadme:
    "Los agentes en la nube de las personas integrantes pueden ver el título, la descripción, «Sobre este espacio» y el identificador del espacio, y el identificador también aparece en los archivos del repositorio (CLAUDE.md, AGENTS.md). Quita esta información de esos campos; para clientes de la lista de NDA estricto, usa el nombre en clave del proyecto",
  spaceTimeout: "Acorta la descripción. {spaceHint}",
  nothingSaved: "el registro no se guardó ni en la clase abierta ni en la cerrada",
  personalBusy:
    "El servidor de comprobación estaba ocupado o se quedó sin tiempo. Inténtalo de nuevo en un minuto con el mismo texto: {nothingSaved}",
  personalFailed:
    "La comprobación falló. Inténtalo de nuevo más tarde con el mismo texto: {nothingSaved}",
  humanOpenHint:
    "El registro sigue cerrado: los agentes no pueden verlo, pero las personas del portal sí. Si los agentes lo necesitan, selecciona «Hacer accesible a los agentes» en la página del registro. La memoria mostrará lo que encontró y te pedirá confirmación",
  humanOpenUncheckedHint:
    "El registro sigue cerrado: los agentes no pueden verlo, pero las personas del portal sí. Pon lo que los agentes necesitan en una nota de texto nueva",
  humanOpenScansHint:
    "El registro sigue cerrado: los agentes no pueden verlo, pero las personas del portal sí. Si los agentes lo necesitan, selecciona «Hacer accesible a los agentes» en la página del registro. Los agentes solo recibirán el texto extraído que la memoria comprobó. El archivo y las páginas escaneadas solo las verán las personas",
  humanOpenOffHint:
    "El registro sigue cerrado: los agentes no pueden verlo, pero las personas del portal sí. Pon lo que los agentes necesitan en una nota nueva sin esta información",
  humanUploadClosed: "allí solo lo pueden ver las personas",
  textLaterPdf: "un PDF",
  textLaterWord: "un documento de Word",
  textLaterPowerpoint: "una presentación de PowerPoint",
  textLaterExcel: "una hoja de cálculo de Excel",
  textLaterCsv: "una hoja de cálculo CSV",
  textLaterDocument: "un documento",
  textLaterNameHint:
    "El texto de {format} solo se comprueba después del procesamiento, por lo que aquí no se puede guardar un archivo con esta información en el título. Quítala del título y del nombre del archivo y vuelve a subir el archivo. También puedes subirlo a un espacio de equipo cerrado: {closed}",
  treeTooLarge:
    "Pon lo que los agentes necesitan en una nota nueva. La comprobación no puede leer todo el registro cuando su historial de cambios es tan largo",
  conversionPending: "Espera a que termine la conversión (etapa converted) y vuelve a abrir el registro",
  promotePartial:
    "Los agentes solo ven el texto del documento y el consentimiento era para su público actual. Para moverlo, ocúltalo primero a los agentes ({how}). Muévelo y vuelve a mostrarlo. La memoria preguntará quién puede verlo",
  hideOnRecordPage: "«Ocultar a los agentes» en la página del registro",
  uploadPartial:
    "Los agentes ya ven el texto de este archivo solo en otro espacio y el consentimiento era para ese público. Para ponerlo aquí, quien lo creó puede ocultarlo a los agentes, subirlo aquí y volver a mostrarlo. También puedes subirlo a un espacio de equipo cerrado: {closed}",
  tryMinute: "Inténtalo de nuevo en un minuto",
  tryMinutes: "Inténtalo de nuevo en unos minutos",
  closedUnchecked:
    "El registro sigue cerrado. Los servicios T0 y las personas del portal pueden leerlo. Pon lo que los agentes necesitan en una nota de texto nueva",
  openStaysClosed:
    "El registro sigue cerrado. Los servicios T0 y las personas del portal pueden leerlo. Pon lo que los agentes necesitan en una nota nueva sin esta información",
  promoteHint:
    "El registro sigue abierto en su ubicación actual. Para moverlo, ciérralo primero (memory_close). Un registro cerrado se puede mover sin esta comprobación. También puedes poner lo que necesitas en una nota nueva sin esta información",
  linkHint:
    "Quita esto de la justificación. Una cita debe coincidir exactamente con un fragmento del registro. Si alguno de los dos registros está cerrado, las citas del enlace se guardan en la base de datos cerrada",
  correctUnchecked: "Inténtalo de nuevo en un minuto con el mismo texto. No se guardó nada",
  correctFound:
    "La corrección se queda junto al registro corregido en la clase abierta. Reescríbela sin datos personales, números de contrato ni secretos. No se guardó nada",
  handoverUnchecked: "Inténtalo de nuevo en un minuto con el mismo texto. No se envió nada al proyecto",
  handoverFound:
    "Quita esto del texto y envíalo de nuevo. Solo este texto va al proyecto, y la reunión sigue cerrada",
  shortenFile: "Acorta el archivo",
  removeFromFile: "Quita esto del archivo",
  uploadHuman: "{action} o súbelo a un espacio de equipo cerrado: {closed}",
  shortenOrSave: "Acorta el texto o guárdalo",
  removeOrSave: "Quita esto del texto o guárdalo",
  saveClosed:
    "{action} en un espacio de equipo cerrado{spaces}. Los agentes con claves personales no pueden leer los registros cerrados. Los servicios T0 y las personas del portal sí pueden leerlos",
  closedSpaces: " (espacio: {list})",
  tailCustomRules:
    ". Si ocurre con todos los registros, pide a la administración que revise las reglas personalizadas en «Comprobación previa a la apertura» del panel de administración",
  tailBusyUpload: ". Si sigue ocurriendo, avisa a la administración de la memoria",
  tailBusy:
    ". Si sigue ocurriendo, avisa a la administración. El estado de los workers de comprobación está en la página «Visión general» del panel de administración (comprobación previa a la apertura de registros) y en /api/v1/health",
  wordNever: "Esta confirmación no puede pasar este registro a la clase abierta: {why}",
  wordNeverHint:
    "Quita esto y vuelve a guardar el registro. Los agentes no pueden dejar accesibles los secretos, los clientes de la lista de NDA estricto ni la información prohibida por las reglas personalizadas de la administración",
  wordMore: "Esta confirmación no puede pasar el registro a la clase abierta. La nueva comprobación encontró más: {why}",
  wordMoreHint:
    "La persona no aprobó este hallazgo. Puede mostrar el registro a los agentes seleccionando «Hacer accesible a los agentes» en el portal: {where}. No abras el enlace ni selecciones el botón en su nombre",
});
