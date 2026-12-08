import { overlay } from "../../i18n-overlay.ts";
import type { SM } from "../security-mode.ts";

export default overlay<typeof SM>()({
  noEncryption: "sin cifrado",
  theDirectoryConnectionDoesNotUse:
    "la conexión con el directorio no usa LDAPS, pero «Comprobar las contraseñas de inicio de sesión externo solo mediante LDAPS» está activado (edge.ldap_require_ldaps). Establece ldap.tls_mode = ldaps antes de activar el indicador o desactívalo",
  theDirectoryConnectionIsUnencryptedAnd:
    "la conexión con el directorio no está cifrada y la casilla «Entiendo que sin cifrado…» no está marcada (ldap.tls_mode = none sin ldap.insecure_ack)",
  advancedModeDisallowsAnUnencryptedDirectory:
    "el modo advanced no permite una conexión sin cifrar con el directorio (ldap.tls_mode = none)",
  alertEMailIsEnabledSmtp: "el correo electrónico de alertas está activado (smtp.enabled)",
  alertRecipientsAreSetAdminAlert: "los destinatarios de las alertas están indicados (admin.alert_recipients)",
  directoryUsesLdapsOnlyLdapTls: "el directorio usa solo LDAPS (ldap.tls_mode = ldaps)",
  externalSignInRequiresLdapsEdge: "el inicio de sesión externo exige LDAPS (edge.ldap_require_ldaps)",
  theDirectoryChannelIsAllowedBy:
    "el modo permite el canal con el directorio (ldap.tls_mode, ldap.insecure_ack, edge.ldap_require_ldaps)",
  theModeDoesNotAllowThe: "el modo no permite la conexión con el directorio",
  adLockoutThresholdIsSetEdge: "el umbral de bloqueo de AD está definido (edge.ad_lockout_threshold)",
  adLockoutWindowIsSetEdge: "el intervalo de bloqueo de AD está definido (edge.ad_lockout_window_min)",
  pdcIsSetAndMatchesA: "el PDC está definido y coincide con un controlador de ldap.servers (edge.ad_pdc)",
  pdcEdgeAdPdcDoesNot:
    "el PDC (edge.ad_pdc) no coincide con ningún controlador de ldap.servers (mismo nombre o IP). La comprobación de inicio de sesión no lo consultará y rechazará a todas las personas",
  pdcIsSetEdgeAdPdc: "el PDC está definido (edge.ad_pdc)",
  automaticPauseOnPasswordSprayingIs:
    "la pausa automática ante la prueba masiva de contraseñas está activada (edge.spray_auto_pause)",
  adAdministratorsCannotSignInFrom:
    "las cuentas de administración de AD no pueden iniciar sesión desde fuera (edge.deny_admin_count)",
  signInGroupsAreSetEdge: "los grupos con acceso al inicio de sesión están definidos (edge.login_groups)",
  singleSignOnIsEnabledFor: "el inicio de sesión único está activado para la administración (admin.sso_login_enabled)",
  signInCheckServiceReportsConnection: "el servicio de comprobación de inicio de sesión informa de esta conexión: {said}",
  signInCheckServiceReportsConnection2:
    "el servicio de comprobación de inicio de sesión informa de la conexión {value}, pero la configuración indica {value2}. Aún no ha aplicado la configuración (la recarga una vez por minuto) o no ha podido recargarla",
  theSignInCheckHasNot:
    "la comprobación de inicio de sesión no ha confirmado el emulador de PDC ni los límites (pdc_emulator, budgets_ok en la señal de actividad de memory-authcheck)",
  theSignInCheckSPdc:
    "la respuesta de la comprobación de inicio de sesión sobre el rol de PDC tiene más de 10 minutos o no indica su antigüedad (pdc_checked_age_sec en la señal de actividad de memory-authcheck más la antigüedad de la fila). El directorio no responde, la comprobación tardó demasiado o el servicio no responde",
  theSignInCheckReportsOn:
    "la comprobación de inicio de sesión informa de la conexión con el directorio para otro modo de seguridad o no indica ningún modo (security_mode en la señal de actividad de memory-authcheck). Aún no ha recargado la configuración",
  thisBatchAlsoChangesDirectoryPdc:
    "este lote también cambia la configuración del directorio, del PDC o de los límites. Guárdala primero, espera a que la comprobación de inicio de sesión la aplique (hasta un minuto y medio) y después activa el inicio de sesión",
  theSignInCheckHasNot2:
    "la comprobación de inicio de sesión aún no ha aplicado la configuración actual del directorio, del PDC o de los límites (settings_digest en la señal de actividad de memory-authcheck difiere de la huella de la configuración)",
  servicesAreOutsideTheContainerOr: "hay servicios fuera del contenedor o que no responden: {notContainer}",
  exporterHasNotConfirmedTheCurrent:
    "el exportador no ha confirmado las anclas actuales (anchors_serial en la señal de actividad debe ser como mínimo el número de serie aplicado)",
  edgeAndBridgeHaveNotConfirmed:
    "el perímetro externo y el puente no han confirmado las anclas actuales (las señales de actividad necesitan filas recientes de {side} y un anchors_serial igual o mayor que el número de serie aplicado)",
  theLatestEdgeReconciliationDidNot: "la última conciliación del perímetro externo no se completó sin diferencias",
  noHighAlertEMailWas: "en los últimos 7 días no se entregó correctamente ningún correo de alerta de gravedad alta",
  theAdminListenerIsNotIsolated:
    "el punto de escucha de administración no está aislado en un socket Unix (MEMORY_ADMIN_LISTEN)",
  internalAnchorsWithAnAdvancedSecurity: "Se han aplicado las anclas internas con modo de seguridad mínimo «advanced»",
  securityFloorInTheAnchors: "modo de seguridad mínimo de las anclas",
  ofInternalAnchorsWithAnAdvanced:
    "No se han aplicado 2 de las 3 anclas internas con modo de seguridad mínimo «advanced»",
  signTheDocumentOnTheInner:
    "Firma el documento en el perímetro interno con security_mode_min: advanced (memory-admin-cli anchors draft --floor advanced) y aplícalo",
  theTrustRootsForTheEdge:
    "Las raíces de confianza del perímetro externo, el puente, authcheck y edge-sync usan claves en manos de personas",
  trustRoots: "raíces de confianza",
  trustRootsHaveNotSwitchedTo: "Las raíces de confianza no han pasado a claves en manos de personas",
  servicesReportingARootFingerprintOf: "Servicios que informan de la huella de una raíz: {reportedCount} de {ROOT_SERVICES_MIN}",
  basicMachineKeysDestroyed: "Claves de máquina del modo «basic» destruidas",
  basicMachineKeys: "claves de máquina del modo «basic»",
  destructionOfTheBasicMachineKeys: "No se ha confirmado la destrucción de las claves de máquina del modo «basic»",
  accountsHaveBeenRemovedFromDocker:
    "Las cuentas se han retirado de docker y sudo, y el servidor no tiene ejecutor de despliegue",
  hostAccounts: "cuentas del equipo anfitrión",
  itHasNotConfirmedRemovalOf: "TI no ha confirmado que las cuentas se hayan retirado de docker y sudo",
  releasesAreSignedWithHumanHeld:
    "Las versiones se firman con claves en manos de personas y se rechazan las firmas de máquina",
  humanHeldReleaseKey: "clave de versión en manos de personas",
  switchingReleaseSigningToHumanHeld: "No se ha confirmado el cambio de la firma de versiones a claves en manos de personas",
  followTheReleaseSignersStepIn:
    "Pasa la firma de las versiones a las claves de personas y comprueba que se rechaza la antigua firma de máquina. Después confirma release_signers_human",
  alertMailWarning: "El correo electrónico de alertas no funciona: las alertas solo se muestran en el panel. Configure el correo y los destinatarios de las alertas para que los administradores se enteren a tiempo.",
  ldapPlainWarning: "las contraseñas de inicio de sesión desde el exterior llegan al controlador de dominio sin cifrar",
  ldapStarttlsWarning: "las contraseñas de inicio de sesión desde el exterior llegan al controlador de dominio por StartTLS y no por LDAPS: la opción «Exigir LDAPS para las contraseñas de inicio de sesión externo» (edge.ldap_require_ldaps) está desactivada",
  ldapReportedPlainWarning: "el servicio de comprobación de inicio de sesión informa de que las contraseñas de inicio de sesión desde el exterior llegan al controlador de dominio sin cifrar, aunque la configuración exige cifrado",
  ldapReportedStarttlsWarning: "el servicio de comprobación de inicio de sesión informa de que las contraseñas de inicio de sesión desde el exterior llegan al controlador de dominio por StartTLS, aunque la configuración indica LDAPS",
  channelUnrecognized: "no reconocido",
  ldapPlainRisk: "Sin cifrado, el servidor de la memoria envía en texto plano al controlador de dominio la contraseña con la que una persona del personal inicia sesión desde el exterior, de modo que cualquiera que vea el tráfico de ese tramo de la red interna puede leerla. Sin TLS, la memoria tampoco puede comprobar que el controlador sea auténtico. Esa misma persona podría sustituir la respuesta por una de «contraseña correcta» e iniciar sesión desde el exterior como otra persona del personal, porque el segundo factor está desactivado en el modo basic. La única protección es cifrar la conexión con el directorio: LDAPS o StartTLS.",
  c2NeedsLoginAndExport: "la escritura desde fuera necesita activados el inicio de sesión desde fuera y el envío de registros al edge (edge.login_enabled, edge.export_enabled)",
  c2NeedsQuotaEnforce: "los límites diarios desde fuera rechazan las llamadas que los superan (edge.quota_mode = enforce)",
  c2NeedsActions: "al menos una acción está permitida desde fuera (edge.c2_actions)",
  c2NeedsPause: "están definidos los cuatro umbrales de pausa de la escritura desde fuera (edge.c2_pause)",
  adviceQuotaObserve: "Las cuotas diarias desde fuera solo cuentan las búsquedas, lecturas y listas (edge.quota_mode = observe): una llamada así que supera su cuota se ejecuta igualmente; la escritura desde fuera mantiene sus propios límites diarios en ambos modos. Para rechazar esas llamadas, pon edge.quota_mode en enforce.",
  adviceC2PauseIncomplete: "No están definidos todos los umbrales de pausa de la escritura desde fuera (edge.c2_pause): para el que falta se aplica el umbral del producto. Define los cuatro umbrales de la escritura desde fuera.",
  adviceSprayAutoPauseOff: "La pausa automática ante la difusión de contraseñas está desactivada (edge.spray_auto_pause): cuando se prueban a la vez las contraseñas de muchas personas, el inicio de sesión desde fuera no se pausa, solo se envía una alerta. Para que se pause solo, activa edge.spray_auto_pause.",
  adviceProfileUnconfirmed: "Ajustes más débiles que su valor predeterminado que nadie ha confirmado desde su último cambio: {keys}. Confírmalos en la página «Preparación» o devuélvelos a su valor anterior.",
  c2CallexecNotReady: "el ejecutor de llamadas (memory-callexec) no ha confirmado una clave para las llamadas ni las claves de firma del edge",
  c2CallexecAnchorsOld: "el ejecutor de llamadas (memory-callexec) no ha confirmado los anclajes actuales del edge",
  c2CallsListenerClosed: "la pasarela no ha abierto el socket para las llamadas desde fuera o no tiene token para él",
  passwordSourceDisagrees:
    "la comprobación del inicio de sesión, los anclajes de borde de la pasarela y los anclajes de borde aplicados no indican la misma contraseña para el acceso desde fuera (password_source: la contraseña del directorio o la contraseña para agentes). Instale los mismos anclajes de borde firmados en ambos servidores y reinicie la comprobación del inicio de sesión",
  noPersonalAdmin:
    "Todavía no hay nadie confirmado como administrador personal: sin uno, no se puede cambiar en el panel nada de lo que solo puede cambiar una persona. En el servidor ejecute: memory-admin personal-admin confirm --login <inicio de sesión del panel>",
});
