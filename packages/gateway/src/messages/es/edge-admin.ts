import { overlay } from "@memory/shared/i18n-overlay";
import type { EDGEA } from "../edge-admin.ts";

export default overlay<typeof EDGEA>()({
  thisRequiresTheAdminPlaneWhich:
    "Se requiere el plano de administración, que está sin configurar. El rol memory_admin_plane no tiene contraseña en el directorio de claves de la puerta de enlace",
  signInFromOutsideIsEnabled:
    "el inicio de sesión desde fuera está activado, pero el servicio de comprobación de inicio de sesión está cerrado: {closedReasonText}",
  signInFromOutsideWorksThe:
    "el inicio de sesión desde fuera funciona; la última lectura del directorio falló y el servicio la repetirá automáticamente",
  signInFromOutsideWorksThe2:
    "el inicio de sesión desde fuera funciona: el servicio de comprobación de inicio de sesión responde",
  signInFromOutsideIsEnabled2:
    "el inicio de sesión desde fuera está activado, pero el servicio de comprobación no responde. El inicio de sesión desde fuera no está disponible",
  sprayAlertOutOfReach:
    "la alerta de rociado de contraseñas no puede saltar: necesita más de {threshold} cuentas con fallos en 10 minutos, y el grupo de acceso tiene {group} personas. Baje edge.spray_alert_accounts_10min por debajo del tamaño del grupo",
  sprayPauseOutOfReach:
    "la pausa automática por rociado de contraseñas no puede empezar: necesita más de {threshold} cuentas con fallos en 10 minutos, y el grupo de acceso tiene {group} personas. Baje edge.spray_pause_accounts_10min por debajo del tamaño del grupo",
  youCannotAllowYourOwnAccess:
    "No puede volver a permitir su propio acceso externo; debe hacerlo otra persona de la administración",
  anInactiveCardCannotBeAllowed:
    "La ficha de la persona está inactiva: el acceso externo no puede volver a permitirse hasta que la ficha esté activa",
  stateOnOffOrAll: "state: on, off o all",
  idRequestIdentifier: "id: identificador de la solicitud",
  youCannotConfirmYourOwnRequest:
    "No puedes confirmar tu propia solicitud: otra persona del equipo de soporte comprueba quién eres",
  minutesAnIntegerFromTo: "minutes: un número entero de 1 a 1440",
  companyLinkNeedsReissue:
    "Un enlace pasa a ser visible para los empleados solo al crearlo o volver a emitirlo: su dirección ya no se guarda. Vuelve a emitir el enlace y elige que lo usen los empleados",
  staffVisibleTrueOrFalse: "staff_visible: true o false",
  defaultLinkCloudOther: "Otro agente en la nube",
  defaultLinkLocalOther: "Otro agente local",
  mfaNeededForRootLinks:
    "Claude y ChatGPT se conectan mediante direcciones que responden en la raíz del nombre de host; solo se ofrecen con un segundo factor obligatorio. Primero bloquea o elimina estas direcciones en «Acceso externo» → «Enlaces de la empresa»: {names}.",
  mfaNeededAnchorsUnreadable:
    "Ahora no se pueden leer los anclajes de confianza de la parte externa, así que no se sabe qué direcciones creadas por el producto responden en la raíz del nombre de host; esas direcciones solo se ofrecen con un segundo factor obligatorio. Primero bloquea o elimina estas direcciones en «Acceso externo» → «Enlaces de la empresa», o vuelve a guardar cuando los anclajes se puedan leer: {names}.",
});
