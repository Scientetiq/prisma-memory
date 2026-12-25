// Spanish texts of ../edge-open.ts: what a person does next when the installer could not open a switch of the external access.
import { overlay } from "@memory/shared/i18n-overlay";
import type { EDGE_OPEN } from "../edge-open.ts";

export default overlay<typeof EDGE_OPEN>()({
  runModeUser:
    "Algunos servicios aún no han informado de que se ejecutan en sus contenedores: esto se resuelve solo pocos minutos después de un arranque, así que espere y vuelva a ejecutar el comando; si sigue igual, compruebe que todos los servicios de la instalación están en marcha",
  anchorsUnknown:
    "Los servicios aún no han confirmado los anclajes de confianza vigentes: esto se resuelve solo pocos minutos después de un arranque, así que espere y vuelva a ejecutar el comando; si sigue igual, compruebe que los anclajes están instalados en ambos servidores",
  reconcileDirty:
    "La última comparación del servidor externo con el interno no terminó limpia. La página «Exportación al perímetro externo» del panel de administración muestra los registros de más, los que faltan y un canary encontrado; si no muestra nada de esto, la propia comparación no se pudo llevar hasta el final: compruebe que el servidor externo y los servicios de conexión con él están en marcha",
  settingLdapChannel:
    "La conexión con el directorio de la empresa no está cifrada como permite este modo de seguridad: configure una conexión cifrada con el directorio en el panel de administración",
  settingLockoutThreshold:
    "No se ha indicado tras cuántas contraseñas incorrectas el directorio de la empresa bloquea una cuenta: indíquelo en los ajustes del inicio de sesión desde fuera del panel de administración",
  settingLockoutWindow:
    "No se ha indicado en qué intervalo de tiempo el directorio de la empresa cuenta las contraseñas incorrectas: indíquelo en los ajustes del inicio de sesión desde fuera del panel de administración",
  settingPdc:
    "El controlador de dominio principal no está indicado o no es uno de los servidores del directorio: indíquelo en los ajustes del inicio de sesión desde fuera del panel de administración",
  settingSprayAutoPause:
    "La pausa automática del inicio de sesión cuando se intentan adivinar contraseñas está desactivada: actívela en los ajustes del inicio de sesión desde fuera del panel de administración",
  settingDenyAdminCount:
    "Las cuentas de administración del directorio no tienen prohibido iniciar sesión desde fuera: active esta protección en los ajustes del inicio de sesión desde fuera del panel de administración",
  settingLoginGroups:
    "Todavía ningún grupo del directorio puede iniciar sesión desde fuera: elija los grupos cuyos miembros pueden hacerlo en los ajustes del inicio de sesión desde fuera del panel de administración",
  settingAdminSso:
    "La administración aún no inicia sesión en el panel de administración mediante el inicio de sesión único: configure primero el inicio de sesión único para la administración",
  settingC2LoginExport:
    "La escritura desde fuera necesita que estén activados tanto la exportación de registros abiertos como el inicio de sesión desde fuera: ábralos primero",
  settingC2QuotaEnforce:
    "Los límites de solicitudes para agentes desde fuera solo observan y todavía no detienen nada: haga que se apliquen en los ajustes del acceso desde fuera del panel de administración",
  settingC2Actions:
    "Todavía no se permite ningún tipo de escritura desde fuera: elija qué pueden escribir los agentes en los ajustes de la escritura desde fuera del panel de administración",
  settingC2Pause:
    "No están indicados todos los umbrales que pausan la escritura desde fuera tras muchas eliminaciones o cambios: indíquelos en los ajustes de la escritura desde fuera del panel de administración",
  alertMailStale:
    "Ningún correo de alerta ha llegado a la administración en los últimos 7 días: configure el correo en el panel de administración y envíe una alerta de prueba",
  authcheckNotReady:
    "El servicio que comprueba las contraseñas del inicio de sesión desde fuera no ha confirmado que esté listo: informa pocos minutos después de un arranque, así que espere y vuelva a ejecutar el comando; si sigue igual, compruebe su conexión con el directorio de la empresa",
  authcheckNoDirectory:
    "El inicio de sesión desde fuera comprueba las contraseñas con el directorio de la empresa, y no hay ninguno conectado: conecte primero el directorio de la empresa en el panel de administración",
  authcheckNotReadyAgents:
    "El servicio que comprueba las contraseñas para agentes no ha confirmado que esté listo: informa pocos minutos después de un arranque, así que espere y vuelva a ejecutar el comando; no hace falta un directorio de la empresa",
  adminListener:
    "La parte de administración de la pasarela no está en un socket propio: instale el servidor interno con su socket de administración separado, como indica la guía de instalación",
  callexecNotReady:
    "El servicio que realiza la escritura desde fuera no ha informado de que esté listo: espere unos minutos y vuelva a ejecutar el comando; si sigue igual, compruebe que está en marcha y tiene sus claves",
  callsListener:
    "La pasarela no ha abierto el canal por el que llega la escritura desde fuera: compruebe la instalación del servidor interno y reinicie la pasarela",
  profileUnconfirmed:
    "Algunos ajustes del acceso desde fuera son más débiles que los valores predeterminados del producto: una persona de la administración los confirma en la página de preparación del panel de administración; después vuelva a ejecutar el comando",
  writingInPanel:
    "El comando abre la escritura desde fuera por sí solo una única vez y solo donde nadie ha decidido todavía sobre ella, así que aquí queda como está: una persona de la administración la activa o la desactiva en el panel de administración, en la página «Acceso externo», pestaña «Llamadas desde fuera»",
  writingInPanelDetail: "Sobre la escritura desde fuera ya se decidió en esta instalación o ya se abrió antes: hay una marca de la decisión, acciones permitidas o el interruptor",
  badBody: "El cuerpo es un objeto JSON con exactamente el campo state = \"on\" y, de forma opcional, dry_run = true. No se ha cambiado nada",
  needsPerson:
    "Las propias reglas de esta instalación exigen que una persona abra el acceso desde fuera (el modo de seguridad no es basic, así que hace falta una segunda firma): una persona de la administración lo abre en el panel de administración. No se ha cambiado nada",
  needsPersonRace:
    "Un ajuste cambió mientras se ejecutaba el comando: vuelva a ejecutar el comando; si se repite, una persona de la administración abre el acceso desde fuera en el panel de administración. No se ha cambiado nada",
});
