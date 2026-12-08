// Local password setup in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_SETUP: Messages<typeof en.LOCAL_SETUP> = {
  title: "Establecer contraseña",
  lead: "Elige la contraseña que usarás para iniciar sesión con tu dirección de correo electrónico.",
  needsLink: "Para abrir esta página se necesita el enlace que te dio la administración. Vuelve a abrir ese enlace o pídele otro.",
  newPassword: "Nueva contraseña",
  repeatPassword: "Repetir contraseña",
  rules: "Al menos 12 caracteres. No se admiten tu dirección de correo electrónico, un solo carácter repetido ni una contraseña común.",
  save: "Establecer contraseña",
  saving: "Guardando…",
  done: "Contraseña establecida. Inicia sesión con tu dirección de correo electrónico y la nueva contraseña.",
  toSignIn: "Iniciar sesión",
  mismatch: "Las contraseñas no coinciden.",
  enterBoth: "Introduce la nueva contraseña dos veces.",
  linkInvalid: "Este enlace ya no es válido. Pide uno nuevo a la administración.",
  tooShort: "La contraseña debe tener al menos 12 caracteres.",
  tooLong: "La contraseña debe tener como máximo 1024 caracteres.",
  sameAsLogin: "La contraseña debe ser distinta de tu dirección de correo electrónico y de la parte anterior a la arroba.",
  oneCharacter: "La contraseña debe contener al menos dos caracteres distintos.",
  common: "Esta contraseña es demasiado común. Elige otra.",
  rejected: "No se puede usar esta contraseña. Elige otra.",
  limited: (value1: string | number | null | undefined): string => `Demasiados intentos fallidos. Inténtalo de nuevo en ${value1} min.`,
  busy: "El servidor está ocupado. Inténtalo de nuevo en unos segundos.",
  off: "Las cuentas locales están desactivadas aquí.",
  unavailable: "No se pudo establecer la contraseña en este momento. Inténtalo más tarde.",
  details: "Detalles para la administración",
};
