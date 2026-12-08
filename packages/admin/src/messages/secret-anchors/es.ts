// Secret re-entry hints in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const ANCHOR_MESSAGES: Messages<typeof en.ANCHOR_MESSAGES> = {
  oidc: "si cambias el emisor, el ID del cliente o el certificado raíz, vuelve a introducir el secreto del cliente",
  ldap: "si cambias los servidores del directorio, el puerto, el cifrado, el certificado o la cuenta, vuelve a introducir la contraseña de la cuenta de servicio",
  smtp: "si cambias el servidor de correo, el puerto, el cifrado, el certificado o el nombre de usuario, vuelve a introducir la contraseña de correo"
};
