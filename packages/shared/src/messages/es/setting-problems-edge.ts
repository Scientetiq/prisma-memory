import { overlay } from "../../i18n-overlay.ts";
import type { SP_EDGE } from "../setting-problems-edge.ts";

export default overlay<typeof SP_EDGE>()({
  yesOrNoTrueOrFalse: "sí o no (true o false)",
  anIntegerFromTo: "un entero de {min} a {max}{value}",
  allowedValues: "valores permitidos: {values}",
  atMostCharacters: "como máximo {max} caracteres",
  onOneLine: "en una sola línea",
  listOfStrings: "lista de cadenas de texto",
  atMostValues: "como máximo {max} valores",
  valuesUpToCharactersLong: "valores de hasta {itemMax} caracteres",
  objectWithFields: "objeto con los campos {names}",
  unexpectedFields: "campos no esperados: {extra}",
  anIntegerFromTo2: "{k}: un entero de {min} a {max}",
  useAddressLengthNotationWithNo:
    "usar la notación dirección/longitud sin bits de host activados más allá de la máscara",
  broaderThan: "más amplia que /{widest}",
  theAutomaticPauseThresholdIsLower:
    "el umbral de pausa automática ({pause}) es menor que el umbral de alerta ({alert}), por lo que la pausa llegaría antes que la alerta",
  tzAnIanaTimeZoneName: "tz: un nombre de zona horaria IANA como UTC o Area/City",
  tzUnknownTimeZone: "tz: zona horaria desconocida {tz}",
  anIntegerFrom0To: "{k}: un entero de 0 a {quotaDailyMax}",
  weekdays09001900Start: "weekdays: «09:00-19:00»; el inicio debe ser anterior al final",
  nonemptyName: "nombre no vacío",
  noColonsOrControlCharacters: "sin dos puntos ni caracteres de control",
  theSharedProxyHasNoExternal:
    "El servidor intermediario compartido no tiene dirección externa. No se puede borrar su dirección mientras la sonda o el inicio de sesión de prueba automático estén activados. Desactívalos primero",
  theSharedProxyHasNoExternal2:
    "El servidor intermediario compartido no tiene dirección externa. Indica «Punto de escucha externo del servidor intermediario compartido» (fila 13 de la lista de TI) para activar la sonda y el inicio de sesión de prueba automático. Sin ella, ejecuta las sondas desde un equipo externo",
  theModeCannotBeLowerThan:
    "el modo no puede ser inferior a {value}. Las anclas firmadas del perímetro externo fijan ese mínimo",
  alertMailRefused:
    "{value}: usa una dirección de correo electrónico que acepte la cola de correo (sin «:», «\\», «[» ni «]»)",
  probeBaseUrlOrEmpty:
    "una URL https://… sin nombre de usuario ni contraseña, o dejar vacío",
  recordLinkBaseOrEmpty:
    "una dirección https://… simple del espacio de trabajo (https://memory.example.com, puede seguir el inicio de una ruta) sin barra al final, nombre de usuario, «?» ni «#», o dejar vacío",
  connectAddressOrEmpty:
    "dirección IP o nombre de host con el puerto tras dos puntos (203.0.113.10, [2001:db8::1]:443, proxy.example.test:8443), o dejar vacío",
  loginAccountOrEmpty:
    "la dirección de correo electrónico o el nombre de usuario de la cuenta, o dejar vacío",
  absolutePathOrEmpty: "ruta de archivo absoluta (/…), sin «..», o dejar vacío",
  domainNameOrEmpty: "nombre de dominio (example.test), o dejar vacío",
  controllerHostOrEmpty: "nombre de host o dirección IP del controlador, o dejar vacío",
  dnsHostname: "nombre de host DNS con un punto, sin dirección IP ni puerto",
  objectGuid: "objectGUID como 01234567-89ab-cdef-0123-456789abcdef",
  programClientId:
    "client_id del programa tomado de las anclas (letras latinas, dígitos y guiones)",
  c2Action: "una acción de escritura desde fuera (note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members)",
  c2MembersWithoutCreate: "project_members (nombrar a colegas de un proyecto nuevo) solo funciona junto con project_create (crear proyectos): permita también project_create o quite project_members",
  c2PauseField: "{k}: un número entero de 1 a 100000",
  listItemExpected: "{value}: se esperaba {what}",
  duplicateValue: "{value}: valor duplicado",
  networkRefused:
    "{value}: {why} (usa una red como 192.0.2.0/24, no más amplia que /{ipv4}, o 2001:db8::/48, no más amplia que /{ipv6})",
  nullValue:
    "no se permite un valor vacío. Establece el valor predeterminado para restablecerlo",
  orOffDisabled: " o {off} (desactivado)",
  aLine: "línea",
  objectWhat: "objeto: {what}",
  whatQuotaDaily:
    "campos enteros search, read, list, text_tokens, originals, originals_mib, c2_items y c2_mib, además de tz para la zona horaria",
  whatWorkHours: "campos weekdays («09:00-19:00») y tz (zona horaria)",
  runModeUser:
    "el servicio que activa este ajuste se ejecuta en modo de usuario o lleva un tiempo sin responder. El acceso externo exige ejecutar los servicios en contenedores (servicio {service})",
  ldapTlsOpenLdapsRequired:
    "El inicio de sesión desde fuera no está disponible mientras «Comprobar las contraseñas de inicio de sesión externo solo mediante LDAPS» (edge.ldap_require_ldaps) esté activado y el inicio de sesión en el directorio no use LDAPS. Activa LDAPS en «Inicio de sesión y LDAP» o desactiva «Comprobar las contraseñas de inicio de sesión externo solo mediante LDAPS»",
  ldapTlsOpenPlainUnacknowledged:
    "El inicio de sesión desde fuera no está disponible mientras el inicio de sesión en el directorio no esté cifrado y la casilla «Entiendo que sin cifrado…» no esté marcada. Activa LDAPS o StartTLS en «Inicio de sesión y LDAP», o confirma el riesgo",
  ldapTlsOpenPlainInAdvanced:
    "En advanced, el inicio de sesión desde fuera exige un inicio de sesión cifrado en el directorio. Activa LDAPS en «Inicio de sesión y LDAP»",
  ldapTlsKeepLdapsRequired:
    "Mientras estén activados el inicio de sesión desde fuera y «Comprobar las contraseñas de inicio de sesión externo solo mediante LDAPS» (edge.ldap_require_ldaps), el inicio de sesión en el directorio exige LDAPS. Desactiva primero el inicio de sesión desde fuera o «Comprobar las contraseñas de inicio de sesión externo solo mediante LDAPS»",
  ldapTlsKeepPlainUnacknowledged:
    "Mientras el inicio de sesión desde fuera esté activado, hay que confirmar el riesgo para usar el inicio de sesión en el directorio sin cifrar. Confírmalo o desactiva primero el inicio de sesión desde fuera",
  ldapTlsKeepPlainInAdvanced:
    "En advanced, el inicio de sesión desde fuera exige un inicio de sesión cifrado en el directorio. Desactiva primero el inicio de sesión desde fuera",
  externalGateWouldBreak:
    "mientras el perímetro externo esté abierto, este cambio debilitaría una condición para abrirlo. Cierra primero el perímetro ({flag}, condición {condition})",
  mfaOff: "«off»",
  mfaOptional: "«optional»",
  mfaRequired: "«required»",
});
