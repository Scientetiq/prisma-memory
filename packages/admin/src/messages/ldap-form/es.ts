// LDAP form messages in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const LDAP_GROUPS: Messages<typeof en.LDAP_GROUPS> = [
    { title: "Controladores", fields: [
            { key: "servers", kind: "hosts", label: "Controladores de directorio", placeholder: "dc1.example.test\ndc2.example.test",
                hint: "Un valor por línea: un nombre de controlador o de dominio (se comprueban todas las direcciones de example.test), o una dirección IP. Introduce el puerto por separado." },
            { key: "port", kind: "number", label: "Puerto", hint: "Con 0 se usa el puerto predeterminado del modo: 636 para LDAPS y 389 para StartTLS o sin cifrado." },
            { key: "connect_timeout_sec", kind: "number", label: "Tiempo de espera de conexión, s", hint: "1–60: cuánto se espera por cada dirección antes de probar la siguiente." },
            { key: "timeout_sec", kind: "number", label: "Tiempo de espera de operación, s", hint: "1–120: se aplica a la autenticación y a la búsqueda." },
        ] },
    { title: "Cifrado", fields: [
            { key: "tls_mode", kind: "tls", label: "Modo", hint: "LDAPS usa TLS desde el primer byte en el puerto 636. StartTLS activa TLS en el puerto 389. En el modo «basic», si los controladores no admiten LDAPS, se puede prescindir del cifrado tras aceptar el riesgo. Las contraseñas del personal para el inicio de sesión externo pasan por el mismo canal. El modo «advanced» requiere LDAPS para el inicio de sesión externo." },
            { key: "insecure_ack", kind: "bool", label: "Entiendo que sin cifrado las contraseñas se transmiten en claro por la red, incluidas las del inicio de sesión externo" },
            { key: "ca_cert", kind: "multiline", label: "Certificado raíz del directorio (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Se admite una cadena de certificados. En blanco, se usa el almacén de confianza del sistema del servidor de la memoria, que normalmente no incluye las autoridades de certificación de la empresa." },
            { key: "tls_server_name", kind: "text", label: "Nombre del servidor en el certificado", placeholder: "dc1.example.test",
                hint: "Es obligatorio si los controladores usan direcciones IP. Se comprueba el certificado con este nombre y se establece la conexión con la dirección IP." },
        ] },
    { title: "Cuenta de servicio y búsqueda", fields: [
            { key: "bind_dn", kind: "text", label: "DN de la cuenta de servicio", placeholder: "CN=svc-memory,OU=Service Accounts,DC=corp,DC=example",
                hint: "Acceso de solo lectura al directorio para encontrar a una persona antes de comprobar su contraseña." },
            { key: "bind_password", kind: "secret", label: "Contraseña de la cuenta de servicio" },
            { key: "base_dn", kind: "text", label: "Dónde buscar personas (DN base)", placeholder: "DC=corp,DC=example" },
            { key: "user_filter", kind: "multiline", label: "Filtro de búsqueda de personas",
                hint: "{account} es el nombre corto (user en CORP\\user o user@example.com) y {upn} es el nombre tal como se introdujo. Los valores se escapan según RFC 4515." },
            { key: "attributes", kind: "json", label: "Nombres de atributos", hint: "Atributos del directorio para el nombre de usuario, el nombre completo, el departamento, los grupos, objectGUID, el ID de personal, el puesto (title, para la búsqueda en el directorio) y el nombre de pila (given_name, givenName en AD, para el saludo del portal)." },
        ] },
    { title: "Quién puede iniciar sesión", fields: [
            { key: "password_login", kind: "bool", label: "Contraseña del directorio en la página de inicio de sesión del portal",
                hint: "Desactivado: las personas inician sesión solo a través del proveedor de identidad. Desactívalo cuando el proveedor de identidad pida un segundo factor. Solo tiene efecto mientras el inicio de sesión a través del proveedor de identidad esté activado y completo. El inicio de sesión desde fuera, la búsqueda de personas y los grupos siguen usando el directorio." },
            { key: "login_groups", kind: "lines", label: "Grupos de acceso", placeholder: "CN=memory-users,OU=Groups,DC=corp,DC=example",
                hint: "Un DN o nombre (CN) por línea. Solo quienes forman parte de un grupo de acceso pueden iniciar sesión. Su ficha de persona se crea al iniciar sesión por primera vez." },
            { key: "nested_groups", kind: "bool", label: "Incluir grupos anidados", hint: "Se aplica la regla de pertenencia transitiva de AD solo a los grupos indicados por DN." },
            { key: "domains", kind: "hosts", label: "Dominios permitidos para iniciar sesión", placeholder: "example.com\nCORP",
                hint: "En blanco, se admite cualquier dominio, aunque la búsqueda de personas sigue limitada al DN base. CORP permite iniciar sesión como CORP\\user." },
        ] },
    { title: "Pertenencia a espacios mediante grupos", hint: "La persona titular de un proyecto vincula un grupo del directorio y sus integrantes pasan a formar parte del espacio. Si el grupo no se puede comprobar durante el plazo indicado abajo, ya sea porque el directorio no está disponible, está desactivado o se eliminó el grupo, sus integrantes dejan de formar parte del espacio hasta que la sincronización vuelva a completarse. El error aparece en el informe y en el estado de salud.", fields: [
            { key: "group_sync_minutes", kind: "number", label: "Intervalo de comprobación de grupos, minutos", hint: "0–1440: al incorporarse a un grupo se pasa a formar parte del espacio y al salir se deja de pertenecer a él. Con 0 solo se comprueba al iniciar sesión o al pulsar el botón." },
            { key: "group_stale_hours", kind: "number", label: "Caducidad de la pertenencia sin comprobación, horas",
                hint: "0–720, como mínimo dos intervalos de sincronización más una hora. Con 0 nunca caduca, como antes. Si la sincronización periódica está desactivada (0 arriba) pero el directorio sigue activo, la pertenencia no caduca y aparece un aviso en «Preparación»." },
            { key: "group_max_members", kind: "number", label: "Tamaño máximo del grupo", hint: "1–5000 cuentas activas. No se pueden vincular grupos más grandes. Si un grupo vinculado supera el límite, deja de comprobarse y su lista de integrantes se mantiene intacta." },
            { key: "project_groups_base", kind: "text", label: "Rama de grupos para espacios", placeholder: "OU=Projects,DC=corp,DC=example",
                hint: "En blanco, se admite cualquier grupo bajo el DN base. No se pueden encontrar ni vincular grupos fuera de esa rama." },
        ] },
    { title: "Sesión del portal", hint: "La configuración se aplica a todos los métodos de inicio de sesión. Los cambios no cierran las sesiones existentes. La nueva duración se aplica a las sesiones que se abran después y el nuevo límite de inactividad se aplica de inmediato.", fields: [
            { key: "session_days", category: "access", kind: "number", label: "Duración de la sesión, días", hint: "1–30: al terminar este plazo hay que iniciar sesión de nuevo. No se puede prorrogar." },
            { key: "session_idle_hours", category: "access", kind: "number", label: "Límite de inactividad, horas", hint: "La sesión se cierra tras este número de horas sin peticiones. Con 0 se desactiva el límite de inactividad. El máximo es 720." },
        ] },
    { title: "Ayuda para iniciar sesión", hint: "Se muestra en la página de inicio de sesión del portal, bajo «¿Problemas para iniciar sesión?», y cuando se deniega el acceso por el grupo, tanto con contraseña como con inicio de sesión único (SSO). Si se deja en blanco, se muestra «Consulta con el soporte técnico de tu empresa».", fields: [
            { key: "support_contact", category: "access", kind: "text", label: "Contacto de soporte técnico", placeholder: "Soporte técnico: help@example.com",
                hint: "Hasta 300 caracteres en una sola línea. Introduce un correo electrónico o teléfono de soporte técnico sin datos personales del personal: cualquier persona puede leerlo en la página de inicio de sesión sin iniciar sesión." },
        ] },
    { title: "Límites de intentos fallidos de inicio de sesión", hint: "Los intentos fallidos desde una dirección se cuentan durante el intervalo más reciente. Para los fallos consecutivos de una cuenta se sigue la regla de AD: el contador se pone a cero cuando transcurre el intervalo desde el último fallo. Al alcanzar el límite se suspende el inicio de sesión, se muestra «Inténtalo de nuevo en N minutos» y no se contacta con el directorio. Cada cuenta tiene un único contador, sea cual sea el formato del nombre (nombre corto, correo o nombre de dominio). También se cuentan los intentos sin respuesta del directorio. Reiniciar la memoria no pone los contadores a cero. Los cambios se aplican de inmediato sin reiniciar.", fields: [
            { key: "failure_window_minutes", kind: "number", label: "Intervalo de intentos fallidos, minutos",
                hint: "5–1440. El intervalo debe durar al menos tanto como el tiempo que espera AD antes de poner a cero el contador de contraseñas incorrectas. Hasta que el equipo de TI indique el umbral y el intervalo de bloqueo de AD, usa 30 minutos y dos intentos fallidos por cuenta." },
            { key: "max_failures_per_login", kind: "number", label: "Por cuenta",
                hint: "1–20 fallos consecutivos. Mantén el límite por debajo del umbral de bloqueo de AD y deja intentos disponibles para la persona: como máximo T − R, donde T es el umbral de bloqueo de AD y R = max(2, ceil(T/3)). Con un umbral de 5, usa como máximo 3. Con un umbral de 10, usa como máximo 6." },
            { key: "max_failures_per_ip", kind: "number", label: "Por dirección", hint: "1–100 por intervalo." },
        ] },
];

export const LDAP_ENABLED: Messages<typeof en.LDAP_ENABLED> = { key: "enabled", kind: "bool", label: "Inicio de sesión en el portal con la cuenta de la empresa activado",
    hint: "Activa esta opción tras indicar los controladores, la cuenta de servicio, el DN base y el grupo de acceso. De lo contrario, la puerta de enlace no guardará la configuración." };

export const TLS_MODES: Messages<typeof en.TLS_MODES> = [
    { value: "ldaps", title: "LDAPS (636)" },
    { value: "starttls", title: "StartTLS (389)" },
    { value: "none", title: "Sin cifrado" },
];

export const SMTP_SECURITY_MODES: Messages<typeof en.SMTP_SECURITY_MODES> = [
    { value: "starttls", title: "STARTTLS (587)" },
    { value: "tls", title: "TLS (465)" },
    { value: "none", title: "Sin cifrado" },
];

export const LDAP_STEP_TITLES: Messages<typeof en.LDAP_STEP_TITLES> = {
    config: "configuración",
    dns: "DNS",
    tcp: "TCP",
    addresses: "direcciones",
    tls: "TLS",
    service_bind: "autenticación de la cuenta de servicio",
    base_dn: "DN base",
    groups: "grupos de acceso",
    user_search: "búsqueda de la persona",
    user_bind: "comprobación de contraseña",
    group_check: "pertenencia a grupos",
    failure: "error",
    unexpected: "respuesta inesperada",
};

export const TEST_LOGIN_OUTCOMES: Messages<typeof en.TEST_LOGIN_OUTCOMES> = {
    create_card: "Se podrá iniciar sesión: se creará la ficha de la persona al iniciar sesión por primera vez",
    login: "Se podrá iniciar sesión: se encontró la ficha de la persona",
    not_in_group: "Se denegará el inicio de sesión: la persona no pertenece a ningún grupo de acceso (ldap.login_groups)",
    no_mail: "Se denegará el inicio de sesión: la cuenta no tiene correo electrónico y ese dato es obligatorio como nombre de usuario en la memoria",
    conflict: "Se denegará el inicio de sesión: coinciden dos fichas de persona. Combínalas o corrige el ID de personal o el correo electrónico.",
    person_inactive: "Se denegará el inicio de sesión: la ficha de la persona está desactivada en la memoria",
    not_found: "El filtro no encontró ningún registro",
    ambiguous: "El filtro encontró más de un registro. Se denegará el inicio de sesión antes de comprobar la contraseña",
    bad_password: "El directorio rechazó la contraseña",
    empty_password: "No se comprueban las contraseñas vacías",
    account_state: "El directorio denegó el inicio de sesión debido al estado de la cuenta",
    domain_not_allowed: "El dominio no está permitido (ldap.domains)",
    guid_conflict: "Se denegará el inicio de sesión: la ficha ya está vinculada a otra cuenta del directorio",
    guid_link_unconfirmed: "Se denegará el inicio de sesión: el vínculo entre la cuenta y la ficha está sin confirmar",
    ldap_attribute_missing: "Se denegará el inicio de sesión: el directorio no proporcionó el atributo objectGUID de la cuenta",
};

export const MATCHED_BY: Messages<typeof en.MATCHED_BY> = {
    guid: "por objectGUID (inicio de sesión anterior)", guid_confirmed: "por objectGUID de la tabla organizativa, con confirmación por ID de personal o correo electrónico",
    guid_restored: "por objectGUID, con confirmación por ID de personal o correo electrónico", guid_unconfirmed: "por objectGUID, con vínculo sin confirmar",
    employee_id: "por ID de personal", mail: "por correo",
};

export const TEXT: Messages<typeof en.TEXT> = {
  membershipExpiry: "caducidad de la pertenencia: de 0 a 720 horas enteras. Con 0, la pertenencia mediante grupos del directorio nunca caduca",
  chooseEncryption: "Elegir cifrado",
  chooseAnEncryptionMode: "Elige un modo de cifrado",
  invalidJSON: (value1: string | number | null | undefined): string => `JSON no válido: ${value1}`,
  aJSONObjectIsRequired: "Se requiere un objeto JSON: { … }",
  enterANumber: "Introduce un número",
  enterANumber2: "Introduce un número",
  anAccessGroupMemoryUsersIsRequired: "se requiere un grupo de acceso (memory-users). Sin él, nadie puede iniciar sesión",
  baseDNIsRequired: "el DN base es obligatorio",
  theServiceAccountPasswordIsRequired: "la contraseña de la cuenta de servicio es obligatoria",
  theServiceAccountDNIsRequired: "el DN de la cuenta de servicio es obligatorio",
  atLeastOneControllerIsRequired: "se requiere al menos un controlador",
  theGroupBranchMustBeADN: "la rama de grupos debe ser un DN como OU=Projects,DC=corp,DC=example. En blanco, se admite cualquier grupo bajo el DN base",
  theGroupBranchMustBeOneLine: "la rama de grupos debe ocupar una sola línea de hasta 1024 caracteres",
  maximumGroupSizeMustBeAnInteger: "el tamaño máximo del grupo debe ser un número entero de 1 a 5000 personas",
  groupVerificationMustBeAnIntegerFrom: "el intervalo de comprobación de grupos debe ser un número entero de 0 a 1440 minutos. Con 0 solo se comprueba al iniciar sesión o al pulsar el botón",
  theFailedSignInWindowMustBe: "el intervalo de intentos fallidos de inicio de sesión debe ser un número entero de 5 a 1440 minutos y durar al menos tanto como el intervalo de bloqueo de AD",
  attemptsPerLoginMustBeAnInteger: "los intentos por cuenta deben ser un número entero de 1 a 20 por intervalo de intentos fallidos, por debajo del umbral de bloqueo de AD",
  attemptsPerAddressMustBeAnInteger: "los intentos por dirección deben ser un número entero de 1 a 100 por intervalo de intentos fallidos",
  operationTimeoutMustBeSeconds: "el tiempo de espera de operación debe ser de 1 a 120 segundos",
  connectionTimeoutMustBeSeconds: "el tiempo de espera de conexión debe ser de 1 a 60 segundos",
  attributeMustBeAnLDAPAttributeName: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `atributo ${value1}: «${value2}» debe ser un nombre de atributo LDAP (letras latinas, cifras y guiones)`,
  isNotADomainExampleComOr: (value1: string | number | null | undefined): string => `«${value1}» no es un dominio (example.com) ni un nombre NetBIOS (CORP)`,
  eachGroupMustBeADNOr: "cada grupo debe ser un DN o un nombre (CN) en una sola línea de hasta 1024 caracteres",
  atMostAccessGroups: "20 grupos de acceso como máximo",
  theFilterNeedsAnShortNameOr: "el filtro requiere el marcador {account} (nombre corto) o {upn} (nombre tal como se introdujo)",
  theFilterMustBeOneLDAPExpression: "el filtro debe ser una sola expresión LDAP con los paréntesis equilibrados",
  baseDNMustLookLikeDCCorp: "el DN base debe tener un formato como DC=corp,DC=example o OU=Users,DC=corp,DC=example",
  baseDNMustBeOneLineAt: "el DN base debe ocupar una sola línea de hasta 1024 caracteres",
  theServiceAccountDNMustBeOne: "el DN de la cuenta de servicio debe ocupar una sola línea de hasta 1024 caracteres",
  theCertificateNameMustBeAHost: "el nombre del certificado debe ser un nombre de servidor, por ejemplo dc1.example.test",
  theRootCertificateCouldNotBeParsed: "no se pudo interpretar el certificado raíz: falta el bloque -----BEGIN CERTIFICATE-----",
  withoutEncryptionPasswordsTravelAsPlainText: "sin cifrado, las contraseñas se transmiten en claro. Acepta el riesgo o elige LDAPS o StartTLS",
  portMustBeAnIntegerFromTo: "el puerto debe ser un número entero de 1 a 65535. Con 0 se usa el puerto predeterminado del modo (636 para LDAPS y 389 para StartTLS o sin cifrado)",
  isNotAHostNameOrIP: (value1: string | number | null | undefined): string => `«${value1}» no es un nombre de servidor ni una dirección IP (introduce el puerto por separado)`,
  atMostControllers: "8 controladores como máximo",
  noSessionWasCreatedNoPersonS: "No se abrió ninguna sesión, no se modificó ninguna ficha de persona y no se guardó ninguna contraseña",
  memberOfSpaces: (value1: string | number | null | undefined): string => `Espacios a los que pertenece: ${value1}`,
  rolesNone: (value1: string | number | null | undefined): string => `Roles: ninguno${value1}`,
  roles: (value1: string | number | null | undefined): string => `Roles: ${value1}`,
  defaultPermissions: (value1: string | number | null | undefined): string => `Permisos predeterminados: ${value1}`,
  thePreviousDirectoryLinkWasDisabledSign: "El vínculo anterior con el directorio se desactivó. Se restaurará al iniciar sesión",
  theCardSLoginWillChangeTo: (value1: string | number | null | undefined): string => `El nombre de usuario de la ficha pasará a ser ${value1} (cambió el correo electrónico en el directorio)`,
  noPersonSCardExistsOneWill: "No existe una ficha para esta persona. Se creará al iniciar sesión por primera vez",
  cardMatched: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Ficha: ${value1}. Coincide ${value2}`,
  matchingCardsConflict: (value1: string | number | null | undefined): string => `Conflicto entre las fichas que coinciden: ${value1}`,
  none: "ninguno",
  matchingAccessGroups: (value1: string | number | null | undefined): string => `Grupos de acceso que coinciden: ${value1}`,
  noEmail: "sin correo",
  fromFullName: "— (a partir del nombre completo)",
  memoryLoginEmailFullNameGivenName: (value1: string | number | null | undefined, value2: string | number | null | undefined, value3: string | number | null | undefined, value4: string | number | null | undefined, value5: string | number | null | undefined): string => `Nombre de usuario en la memoria (correo electrónico): ${value1}. Nombre completo: ${value2}. Nombre de pila: ${value3}. Departamento: ${value4}. ID de personal: ${value5}`,
  directoryRecord: (value1: string | number | null | undefined): string => `Registro del directorio: ${value1}`,
  adSubcodeThePersonSeesOnlyIncorrect: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Subcódigo de AD ${value1}${value2} (la persona solo ve «El nombre de usuario o la contraseña no son correctos»)`,
  notSpecified: "sin especificar",
  outcome: (value1: string | number | null | undefined): string => `Resultado: ${value1}`,
  membershipExpiryTooShort: (value1: string | number | null | undefined, value2: string | number | null | undefined, value3: string | number | null | undefined): string => `la caducidad de la pertenencia debe cubrir dos periodos de sincronización más una hora: ${value1} h es menos que 2 × ldap.group_sync_minutes = ${value2} min + 60 min (indica al menos ${value3} h, o 0 para que nunca caduque)`,
};
