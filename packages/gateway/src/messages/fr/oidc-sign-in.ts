// French refusals of the sign-in through the identity provider (table ../oidc-sign-in.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { OIDC_SIGN_IN } from "../oidc-sign-in.ts";

export default overlay<typeof OIDC_SIGN_IN>()({
  email_unverified_password_open: "Le fournisseur d’identité ne confirme pas votre adresse e-mail, dont la mémoire a besoin pour créer votre profil. Connectez-vous une fois avec votre compte professionnel (AD) ou contactez l’équipe d’administration de la mémoire",
  email_unverified_password_closed: "Le fournisseur d’identité ne confirme pas votre adresse e-mail, dont la mémoire a besoin pour créer votre profil. Contactez l’équipe d’administration de la mémoire",
});
