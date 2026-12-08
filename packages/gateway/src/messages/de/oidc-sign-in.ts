// German refusals of the sign-in through the identity provider (table ../oidc-sign-in.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { OIDC_SIGN_IN } from "../oidc-sign-in.ts";

export default overlay<typeof OIDC_SIGN_IN>()({
  email_unverified_password_open: "Der Identitätsanbieter bestätigt Ihre E-Mail-Adresse nicht, die das Gedächtnis zum Anlegen Ihres Profils braucht. Melden Sie sich einmal mit Ihrem Unternehmenskonto (AD) an oder wenden Sie sich an die Administration des Gedächtnisses",
  email_unverified_password_closed: "Der Identitätsanbieter bestätigt Ihre E-Mail-Adresse nicht, die das Gedächtnis zum Anlegen Ihres Profils braucht. Wenden Sie sich an die Administration des Gedächtnisses",
});
