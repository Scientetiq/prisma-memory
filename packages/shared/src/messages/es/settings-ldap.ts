import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-ldap.ts";

export default overlay<typeof M>()({
  enabled:
    "Inicio de sesión en el portal con la cuenta de la empresa (directorio LDAP, Active Directory). Activar tras indicar los controladores, la cuenta de servicio, el DN base y el grupo de acceso. Usar primero «Comprobar conexión»",
  servers:
    "Controladores del directorio: nombres de servidor (dc1.example.com o example.com, en cuyo caso se comprueban todas las direcciones del nombre) o direcciones IP. El puerto se indica en otro campo",
  port: "Puerto del directorio. Con 0, se selecciona el puerto según el modo de cifrado: 636 para LDAPS y 389 para StartTLS o sin cifrado",
  tls_mode:
    "Cifrado: ldaps (TLS desde el primer byte), starttls (TLS por el puerto 389) o none, que solo se admite junto con insecure_ack y envía las contraseñas en texto sin cifrar",
  insecure_ack:
    "La administración confirma que entiende que, en el modo none, las contraseñas de las personas viajan por la red en texto sin cifrar. Sin marcar esta casilla no se guarda ese modo",
  ca_cert:
    "Certificado raíz del directorio (PEM, admite una cadena de certificados). Se usa para comprobar el certificado del controlador. Si se deja vacío, se usa la lista de certificados raíz de Node.js, que normalmente no incluye la CA de la empresa",
  tls_server_name:
    "Nombre que se usa para comprobar el certificado si se indican los controladores por sus direcciones IP, por ejemplo, si el nombre de dominio no se resuelve desde el servidor de la memoria: example.com o dc1.example.com",
  bind_dn:
    "DN de la cuenta de servicio de la memoria en el directorio (solo lectura). Se usa para buscar a la persona antes de comprobar la contraseña",
  bind_password: "Contraseña de la cuenta de servicio. Se guarda cifrada y nunca se devuelve al panel de administración",
  base_dn: "Dónde buscar a las personas: DC=example,DC=com u OU=…,DC=example,DC=com",
  user_filter:
    "Filtro para buscar a una persona: {account} es el nombre corto de la cuenta y {upn}, el nombre tal como se escribe (jsmith@example.com). Se escapan los valores antes de sustituirlos. Si se encuentra más de una entrada, se rechaza el inicio de sesión",
  login_groups:
    "Grupos que dan acceso a la memoria: un DN o un nombre (CN). Se crea el perfil de la persona en su primer inicio de sesión. Pertenecer a uno de estos grupos solo permite iniciar sesión. Sin grupo no hay acceso. La administración asigna los roles",
  nested_groups:
    "Incluir grupos anidados (regla de pertenencia transitiva de Active Directory), solo para los grupos indicados por DN. Si se desactiva, se requiere pertenencia directa (memberOf)",
  domains:
    "Dominios permitidos en el nombre de usuario (example.com, corp.test, EXAMPLE para EXAMPLE\\jsmith). Si se deja vacío, se admite cualquier dominio y se busca a la persona mediante el filtro",
  attributes:
    "Nombres de los atributos del directorio: nombre corto, correo electrónico (pasa a ser el nombre de usuario en la memoria), nombre completo, departamento, grupos, identificador estable (objectGUID, que vincula con el perfil de la persona), número de identificación del personal, puesto (para buscar en el directorio) y nombre de pila (el que usa el portal para dirigirse a la persona, actualizado en cada inicio de sesión)",
  connect_timeout_sec:
    "Tiempo de espera para conectar con un controlador, en segundos (1–60). El tiempo se aplica a cada dirección al comprobar la disponibilidad",
  timeout_sec: "Tiempo de espera para una operación del directorio (bind, search), en segundos (1–120)",
  max_failures_per_ip:
    "Número de intentos fallidos de inicio de sesión desde una misma dirección en los últimos ldap.failure_window_minutes minutos a partir del cual se suspende el inicio de sesión desde esa dirección (respuesta 429)",
  max_failures_per_login:
    "Número de intentos fallidos consecutivos de inicio de sesión por cuenta. El contador se reinicia al pasar ldap.failure_window_minutes minutos desde el último fallo. Debe quedar por debajo del umbral de bloqueo del directorio, con un margen de intentos para la persona (la regla se explica en el intervalo de recuento). De otro modo, los intentos de adivinar la contraseña a través de la memoria bloquean la cuenta en el dominio. Si se desconoce el umbral del directorio, usar 2. Cada cuenta tiene un solo contador, sin importar cómo se introduzca el nombre (nombre corto, correo electrónico o nombre con dominio). Se cuenta según la entrada encontrada en el directorio y también cuentan los intentos a los que el directorio no responde. Reiniciar la puerta de enlace no pone el contador a cero",
  failure_window_minutes:
    "Intervalo de recuento de intentos fallidos de inicio de sesión en el directorio, en minutos (5–1440). Por cuenta, se cuentan los fallos consecutivos, como en Active Directory: el contador se reinicia al transcurrir el intervalo desde el último fallo. Por dirección, se cuentan solo los fallos ocurridos durante ese intervalo hasta el momento actual. El intervalo debe ser al menos tan largo como el que usa el directorio para poner a cero el contador de contraseñas incorrectas. Establecer los fallos por cuenta (max_failures_per_login) en T − R como máximo, donde T es el umbral de bloqueo del directorio y R = max(2, T/3 redondeado hacia arriba) es el margen de intentos para la persona. Con umbral 5, máximo 3. Con umbral 10, máximo 6. Si se desconocen el umbral y el intervalo del directorio, usar 2 fallos y 30 minutos. Se aplica desde el siguiente intento sin reiniciar. Cambiar el intervalo conserva los fallos ya registrados",
  group_sync_minutes:
    "Frecuencia, en minutos (0–1440), con la que la puerta de enlace comprueba quién pertenece a los grupos del directorio vinculados a espacios. Quien se incorpora a un grupo pasa a formar parte del espacio y quien sale deja de pertenecer a él. Con 0, se comprueba solo al pulsar el botón («Sincronizar grupos ahora» en el panel de administración o «Actualizar ahora» para la persona titular) y al iniciar sesión. En ese caso, la pertenencia al grupo tampoco caduca (ldap.group_stale_hours no se aplica) y aparece un aviso en «Preparación». Los errores de sincronización aparecen en el informe y en el estado de salud. Si no se puede comprobar la pertenencia durante ldap.group_stale_hours horas, se retira hasta que el directorio responda",
  group_max_members:
    "Tamaño máximo de un grupo del directorio que se puede vincular a un espacio (1–5000). Se rechazan los grupos de mayor tamaño. Si un grupo supera el límite tras vincularlo, se deja de actualizar su lista de integrantes y se indica en una línea del informe de la mañana",
  project_groups_base:
    "Dónde buscar los grupos para espacios: DN de una rama del directorio (OU=Projects,DC=example,DC=com). Si se deja vacío, se admite cualquier grupo bajo ldap.base_dn. No se puede vincular un grupo fuera de la rama",
  password_login:
    "Las personas pueden iniciar sesión en el espacio de trabajo con la contraseña del directorio en su propia página de inicio de sesión. false: las personas inician sesión solo a través del proveedor de identidad (desactívelo cuando el proveedor de identidad pida un segundo factor); la página muestra solo el botón del proveedor de identidad y rechaza la contraseña. Solo tiene efecto mientras el inicio de sesión a través del proveedor de identidad esté activado, y se rechaza mientras esté desactivado o incompleto; el proveedor de identidad no se puede desactivar mientras aquí haya false. La búsqueda de personas, los grupos y la comprobación de la contraseña del inicio de sesión desde fuera siguen usando el directorio",
  group_stale_hours:
    "Horas desde la última verificación correcta de un grupo del directorio tras las cuales sus integrantes pierden la pertenencia que tienen a través de él (0–720; 0: nunca, como hasta ahora). Cubre un directorio inaccesible o desactivado y un grupo eliminado en el directorio; la siguiente sincronización correcta restablece la pertenencia, salvo en un grupo que supere ldap.group_max_members (una sincronización no lo vuelve a llenar: hay que subir el límite o desvincularlo). No menos de dos periodos de sincronización (ldap.group_sync_minutes) más una hora; mientras el directorio esté activado y la sincronización periódica desactivada (0), nada caduca y Preparación lo advierte",
});
