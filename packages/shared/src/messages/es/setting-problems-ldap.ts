import { overlay } from "../../i18n-overlay.ts";
import type { SP_LDAP } from "../setting-problems-ldap.ts";

export default overlay<typeof SP_LDAP>()({
  atMost8Controllers: "como máximo 8 controladores",
  isNeitherAHostnameNorAn:
    "“{h}” no es un nombre de host ni una dirección IP. Introduce el puerto por separado",
  portMustBeAnIntegerFrom:
    "port debe ser un entero de 1 a 65535; con 0 se usa el valor predeterminado del modo (636 para LDAPS, 389 para StartTLS o sin cifrado)",
  withoutEncryptionPasswordsTravelAsPlain:
    "sin cifrado, las contraseñas viajan en texto sin protección: confirma el riesgo o elige LDAPS o StartTLS",
  couldNotParseTheRootCertificate: "no se pudo interpretar el certificado raíz: {message}",
  theNameInTheCertificateA:
    "el nombre del certificado: un nombre de host (por ejemplo, dc1.example.com)",
  theServiceAccountDnMustBe:
    "el DN de la cuenta de servicio debe estar en una sola línea, de hasta 1024 caracteres",
  baseDnMustBeOneLine:
    "el DN base debe estar en una sola línea, de hasta 1024 caracteres",
  baseDnOfTheFormDc:
    "DN base: con la forma DC=example,DC=com u OU=Users,DC=example,DC=com",
  theFilterMustBeOneLdap:
    "el filtro debe ser una expresión LDAP con paréntesis equilibrados",
  theFilterNeedsAnShortName:
    "el filtro necesita un marcador {account} (nombre corto) o {upn} (nombre tal como se escribió)",
  atMost20AccessGroups: "como máximo 20 grupos de acceso",
  eachGroupMustBeADn:
    "cada grupo debe ser un DN o un nombre (CN) en una sola línea, de hasta 1024 caracteres",
  notADomainExampleComAnd:
    "“{d}”: no es un dominio (example.com) ni un nombre NetBIOS (EXAMPLE)",
  attributeMustBeAnLdapAttribute:
    "atributo {k}: “{v}” debe ser un nombre de atributo LDAP (letras latinas, dígitos y guiones)",
  connectionTimeoutMustBe160:
    "el tiempo de espera de conexión debe ser de 1 a 60 segundos",
  operationTimeoutMustBe1120:
    "el tiempo de espera de operación debe ser de 1 a 120 segundos",
  attemptsPerAddressMustBeAn:
    "los intentos por dirección deben ser un entero de 1 a 100 por intervalo de intentos fallidos",
  attemptsPerLoginMustBeAn:
    "los intentos por cuenta deben ser un entero de 1 a 20 por intervalo de intentos fallidos, por debajo del umbral de bloqueo de AD",
  failedSignInWindowAnInteger:
    "intervalo de intentos fallidos: un entero de {min} a {max} minutos, al menos tan largo como el intervalo de bloqueo de AD",
  groupVerificationMustBeAnInteger:
    "la comprobación de grupos debe ser un entero de 0 a 1440 minutos; con 0 solo se comprueba al iniciar sesión o con el botón",
  maximumGroupSizeMustBeAn:
    "el tamaño máximo del grupo debe ser un entero de 1 a 5000 personas",
  theGroupBranchMustBeOne:
    "la rama de grupos debe estar en una sola línea, de hasta 1024 caracteres",
  membershipExpiryWholeHours0Membership:
    "caducidad de la pertenencia: horas enteras de {min} a {max}; con 0, la pertenencia por grupos del directorio nunca caduca",
  membershipExpiryMustCoverTwoSync:
    "la caducidad de la pertenencia debe cubrir dos periodos de sincronización más una hora: {h} h es menos que 2 × ldap.group_sync_minutes = {m} min + 60 min (indica al menos {groupStaleMinHours} h, o 0 para que nunca caduque)",
  groupBranchADnLikeOu:
    "rama de grupos: un DN como OU=Projects,DC=example,DC=com; vacío: cualquier grupo bajo el DN base",
  atLeastOneControllerIsRequired: "hace falta al menos un controlador",
  theServiceAccountDnIsRequired: "el DN de la cuenta de servicio es obligatorio",
  theServiceAccountPasswordIsRequired:
    "la contraseña de la cuenta de servicio es obligatoria",
  baseDnIsRequired: "el DN base es obligatorio",
  anAccessGroupMemoryUsersIs:
    "hace falta un grupo de acceso (memory-users); sin él nadie puede iniciar sesión",
  passwordLoginNeedsSso:
    "la contraseña del directorio solo se puede cerrar mientras el inicio de sesión a través del proveedor de identidad esté activado y completo (oidc.enabled y el resto de ajustes de oidc); de lo contrario nadie podría entrar en el espacio de trabajo. Active primero el proveedor de identidad, en este guardado o antes",
  ssoNeededWhilePasswordClosed:
    "mientras la contraseña del directorio esté cerrada (ldap.password_login = false), el inicio de sesión a través del proveedor de identidad es la única forma de entrar en el espacio de trabajo: no se puede desactivar ni dejar incompleto. Permita primero de nuevo la contraseña del directorio y después cambie el proveedor de identidad",
});
