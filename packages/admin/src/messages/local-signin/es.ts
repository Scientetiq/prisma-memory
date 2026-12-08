// Local account sign-in in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_SIGNIN: Messages<typeof en.LOCAL_SIGNIN> = {
  lead: "Inicia sesión con tu dirección de correo electrónico y tu contraseña.",
  email: "Correo",
  password: "Contraseña",
  signIn: "Iniciar sesión",
  signingIn: "Iniciando sesión…",
  enterBoth: "Introduce tu dirección de correo electrónico y tu contraseña.",
  invalid: "El correo electrónico o la contraseña no son correctos.",
  limited: (value1: string | number | null | undefined): string => `Demasiados intentos de inicio de sesión sin éxito. Inténtalo de nuevo en ${value1} min.`,
  inFlight: "Ya se está comprobando un inicio de sesión. Inténtalo de nuevo en unos segundos.",
  busy: "El servidor está comprobando otros inicios de sesión. Inténtalo de nuevo en unos segundos.",
  badRequest: "Introduce una dirección de correo electrónico de hasta 200 caracteres y una contraseña de hasta 1024 caracteres.",
  off: "El inicio de sesión con correo electrónico y contraseña no está activado aquí.",
  helpPassword: "Usa la dirección de correo electrónico que registró la administración y la contraseña que configuraste con su enlace. Si olvidaste la contraseña, pide un enlace nuevo a la administración de la memoria.",
};
