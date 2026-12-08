// Browser-side security key messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const BROWSER_TEXT: Messages<typeof en.BROWSER_TEXT> = {
  notBase64url: "base64url non valide",
  theKeyDidNotConfirmTheRequestTimedOut: "La clé de sécurité n’a pas confirmé : le délai est écoulé ou le contact a été annulé. Réessayez",
  thisKeyIsAlreadyRegistered: "Cette clé de sécurité est déjà enregistrée",
  theBrowserBlockedTheKeyAtThisAddressThe: "Le navigateur a bloqué la clé de sécurité à cette adresse : le nom d’hôte de la console ne correspond pas à admin.webauthn_rp_id dans les paramètres",
  thisBrowserOrKeyDoesNotSupportTheRequired: "Ce navigateur ou cette clé de sécurité ne prend pas en charge la méthode de signature requise",
  couldNotCommunicateWithTheKeyCheckThatIt: "Impossible de communiquer avec la clé de sécurité. Vérifiez qu’elle est branchée, puis réessayez",
};
