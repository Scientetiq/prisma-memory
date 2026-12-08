// Browser security key errors in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const BROWSER_TEXT: Messages<typeof en.BROWSER_TEXT> = {
  notBase64url: "No está en formato base64url",
  theKeyDidNotConfirmTheRequestTimedOut: "La llave de seguridad no confirmó la operación: se agotó el tiempo de espera de la petición o se canceló la confirmación táctil. Inténtalo de nuevo",
  thisKeyIsAlreadyRegistered: "Esta llave de seguridad ya está registrada",
  theBrowserBlockedTheKeyAtThisAddressThe: "El navegador bloqueó la llave de seguridad en esta dirección: el nombre del servidor del panel no coincide con admin.webauthn_rp_id en «Configuración»",
  thisBrowserOrKeyDoesNotSupportTheRequired: "Este navegador o esta llave de seguridad no admiten el método de firma requerido",
  couldNotCommunicateWithTheKeyCheckThatIt: "No se pudo establecer comunicación con la llave de seguridad. Comprueba que esté conectada e inténtalo de nuevo",
};
