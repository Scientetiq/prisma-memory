// Secret anchor messages in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ANCHOR_MESSAGES: Messages<typeof en.ANCHOR_MESSAGES> = {
  oidc: "si vous modifiez l’émetteur, l’Client ID ou le certificat racine, saisissez à nouveau le secret client",
  ldap: "si vous modifiez les serveurs d’annuaire, le port, le chiffrement, le certificat ou le compte, saisissez à nouveau le mot de passe du compte de service",
  smtp: "si vous modifiez le serveur e-mail, le port, le chiffrement, le certificat ou l’identifiant, saisissez à nouveau le mot de passe de la messagerie"
};
