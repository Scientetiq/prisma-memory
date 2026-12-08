// Local account sign-in form in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const loginForm: Messages<typeof en.loginForm> = {
  login: "Nombre de usuario",
  password: "Contraseña",
  submit: "Iniciar sesión",
  pending: "Iniciando sesión…",
};
