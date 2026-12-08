import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-ops.ts";

export default overlay<typeof M>()({
  testSubject: "{product}: mensaje de prueba",
  testIntro:
    "Este es un mensaje de prueba de {product}. El apartado «Correo (SMTP)» está configurado y los mensajes se entregan.",
  testBy: "Enviado por: {by}.",
  testWorkplace: "Portal: {url}",
  testNoWorkplace:
    "La dirección del portal no está configurada (ajuste access.workplace_url), así que los mensajes no incluirán enlaces.",
  testNoReply: "No hace falta responder a este mensaje.",

  recheckSubject: "Nueva comprobación con la lista de NDA",
  recheckSubjectNfd: "Nueva comprobación previa a la apertura: registros guardados desde un Mac",
  recheckIntro:
    "Se han vuelto a comprobar los registros abiertos con la lista de clientes con NDA estricto. Comprobados: {checked}. Ocultos para los agentes: {held}.",
  recheckIntroNfd:
    "Se han vuelto a comprobar los registros abiertos guardados desde un Mac (con letras en forma descompuesta) con todas las reglas de la comprobación previa a la apertura. Comprobados: {checked}. Ocultos para los agentes: {held}.",
  recheckUnchecked: "También se ocultaron los registros que no se pudieron comprobar tras tres intentos ({unchecked}).",
  recheckFailed:
    "Estos registros siguen visibles para los agentes tras tres intentos en los que el servicio estaba ocupado: {failed}. Selecciona «Volver a comprobar todo» más tarde.",
  recheckOnRestore:
    "Registros en la papelera con coincidencias: {onRestore}. Si se restauran, volverán como registros cerrados.",
  recheckNames:
    "Coincidencias en nombres o descripciones de espacios: {spaces}. Coincidencias en nombres de entidades: {entities}. Siguen visibles para los agentes. Cambia esos nombres y descripciones manualmente.",
  recheckLook:
    "Consulta la lista en el apartado «Comprobación previa a la apertura» del panel de administración. Puedes mantener ocultos los registros o precisar la entrada de la lista y volver a comprobar los registros ocultos.",
  recheckLookNfd:
    "Consulta la lista en el apartado «Comprobación previa a la apertura» del panel de administración. Los registros seguirán ocultos hasta que las personas que los crearon los corrijan y los muestren a los agentes con el botón habitual.",
  recheckNoText: "Este mensaje no contiene nombres de clientes ni títulos de registros.",
  recheckNoTextNfd: "Este mensaje no contiene texto ni títulos de registros.",

  downgradeSubject: "{product}: solicitud para volver al modo de seguridad «basic»",
  downgradeAsked: "La administración ({by}) ha solicitado volver del modo de seguridad «advanced» al modo «basic».",
  downgradeWhen:
    "El cambio podrá aplicarse una vez que llegue el momento indicado ({when}) y otra persona de la administración haya firmado la solicitud.",
  downgradeDelayEnd: "el final del plazo de espera",
  downgradeCancel:
    "Si desconoces esta solicitud, cancélala en el apartado «Modo de seguridad» del panel de administración o con el comando security-mode cancel-downgrade.",
  setupOpenedSubject: "{product}: se abrió el modo de configuración inicial",
  setupOpenedWhen:
    "La administración ({by}) abrió el modo de configuración inicial hasta las {until} UTC.",
  setupOpenedWhat:
    "Mientras esté abierto, la clave de sistema y el comando de aprovisionamiento pueden cambiar lo que, por lo demás, solo cambia una persona de la administración con una sesión personal: el inicio de sesión de la administración, el correo de las alertas y los roles de administración.",
  setupOpenedCancel:
    "Si desconoces esto, ciérralo en el apartado «Modo de seguridad» del panel de administración o con el comando setup-mode close, y revisa el historial de auditoría.",
});
