// Local password change in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_CHANGE: Messages<typeof en.LOCAL_CHANGE> = {
  title: "Cambiar contraseña",
  lead: "Para cuentas que inician sesión en el portal con correo electrónico y contraseña.",
  current: "Contraseña actual",
  newPassword: "Contraseña nueva",
  repeatPassword: "Repetir la contraseña nueva",
  rules: "Al menos 12 caracteres. No uses tu dirección de correo electrónico, un solo carácter repetido ni una contraseña común.",
  save: "Cambiar contraseña",
  saving: "Guardando…",
  done: (value1: string | number | null | undefined): string => `Se ha cambiado la contraseña. Otras sesiones del portal que se han cerrado: ${value1}.`,
  enterAll: "Introduce la contraseña actual y escribe dos veces la nueva.",
  mismatch: "Las dos contraseñas nuevas no coinciden.",
  wrongCurrent: "La contraseña actual no es correcta.",
  sameAsCurrent: "La contraseña nueva debe ser distinta de la actual.",
  tooShort: "La contraseña debe tener al menos 12 caracteres.",
  tooLong: "La contraseña debe tener como máximo 1024 caracteres.",
  sameAsLogin: "La contraseña no puede ser tu dirección de correo electrónico ni la parte anterior a la arroba.",
  oneCharacter: "La contraseña no puede consistir en un solo carácter repetido.",
  common: "Esta contraseña es demasiado común. Elige otra.",
  rejected: "Esta contraseña no se puede usar. Elige otra.",
  noAccount: "Esta cuenta no tiene una contraseña propia aquí. El inicio de sesión se hace de otra forma.",
  changed: "La cuenta cambió mientras se comprobaba la contraseña. No se aplicó el cambio. Inténtalo de nuevo.",
  limited: (value1: string | number | null | undefined): string => `Demasiados intentos fallidos. Inténtalo de nuevo en ${value1} min.`,
  inFlight: "Ya se está comprobando un cambio de contraseña. Inténtalo de nuevo en unos segundos.",
  busy: "El servidor está ocupado. Inténtalo de nuevo en unos segundos.",
  unavailable: "No se pudo cambiar la contraseña en este momento. Inténtalo más tarde.",
  details: "Detalles para la administración",
  agentsNote: "Esta contraseña es solo para el espacio de trabajo. Los agentes inician sesión con la contraseña para agentes (<connect>Conectar un agente</connect>).",
};
