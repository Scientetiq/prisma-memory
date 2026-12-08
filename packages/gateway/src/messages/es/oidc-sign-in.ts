// Spanish refusals of the sign-in through the identity provider (table ../oidc-sign-in.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { OIDC_SIGN_IN } from "../oidc-sign-in.ts";

export default overlay<typeof OIDC_SIGN_IN>()({
  email_unverified_password_open:
    "El proveedor de identidad no confirma tu dirección de correo electrónico, que la memoria necesita para crear tu perfil. Inicia sesión una vez con tu cuenta de la empresa (AD) o ponte en contacto con la administración de la memoria",
  email_unverified_password_closed:
    "El proveedor de identidad no confirma tu dirección de correo electrónico, que la memoria necesita para crear tu perfil. Ponte en contacto con la administración de la memoria",
});
