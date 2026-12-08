import { overlay } from "../../i18n-overlay.ts";
import type { SP_ADMIN } from "../setting-problems-admin.ts";

export default overlay<typeof SP_ADMIN>()({
  isNotACidrNetworkExample: "“{raw}” no es una red CIDR (ejemplo: 10.20.30.0/24)",
  isWiderThanEnterTheAdministrators:
    "“{raw}” es más amplia que /{widest}. Indica la subred de la administración",
  isNotAUrl: "“{raw}” no es una URL",
  useHttpsOnlyHttpIsFor:
    "“{raw}”: usar solo https:// (http es solo para localhost en una instalación de prueba)",
  omitTheUsernameAndPasswordFrom: "“{raw}”: omitir el nombre de usuario y la contraseña de la URL",
  omitTheQueryAndFragment: "“{raw}”: omitir la consulta y el fragmento",
  useAnOriginWithoutAPath:
    "“{raw}”: usar un origen sin ruta ni «/» final (https://host[:port])",
  useTheCanonicalOrigin: "“{raw}”: usar el origen canónico: {origin}",
  theFileTargetAcceptsOnlyFile: "el destino de tipo archivo solo admite file_dir",
  fileDirMustBeAnAbsolute:
    "file_dir debe ser una ruta de directorio absoluta sin «..» (hasta 1024 caracteres)",
  unexpectedFields: "campos no esperados: {extra}",
  hostReceiverHostnameOrAddress: "host: nombre de host o dirección del receptor",
  portAnIntegerFrom1To: "port: un entero de 1 a 65535",
  caCertTheReceiverSCa:
    "ca_cert: el certificado de la CA del receptor en PEM (hasta 64 KB). Es obligatorio porque no se usa la lista de CA predeterminada",
  tlsServerNameTheNameOn: "tls_server_name: el nombre que figura en el certificado del receptor",
  enterTheFullGroupDnCn:
    "“{v}”: introduce el DN completo del grupo (CN=…,OU=…,DC=…) en lugar de solo el nombre",
  enterAGroupNameWithoutCommas:
    "“{v}”: introduce un nombre de grupo sin comas (hasta 256 caracteres) o un DN completo (CN=…,OU=…,DC=…)",
  isNotAnEMailAddress: "“{x}” no es una dirección de correo electrónico",
  callbackUrlPathHttpsPanel:
    "ruta de la dirección de redirección: {adminOidcCallbackPath} (https://panel{adminOidcCallbackPath})",
  adminPanelHostnameWithoutAScheme:
    "nombre de host del panel de administración sin esquema ni puerto (por ejemplo, admin.example.test, o localhost en una instalación de prueba)",
  aLine: "línea",
  auditShipObject: "objeto: {empty}, {fileDir} o {remote}",
  localLoginNotReady:
    "Todavía no se puede desactivar el inicio de sesión admin@local. Al guardar los ajustes no se comprueba la preparación, por lo que el panel de administración perdería el acceso de inicio de sesión",
  secondSignatureNotReady:
    "Todavía no se puede activar la segunda firma. No está conectada a las acciones condicionadas ni al guardado de ajustes",
});
