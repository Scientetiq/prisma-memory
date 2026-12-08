// The morning note card in Spanish. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const cardText: Messages<typeof en.cardText> = {
  title: "Resumen de la mañana",
  since: "Desde el {weekday} a las {time}",

  meetings: (n: number): string => pluralOf("es", n, { one: "{n} reunión resumida", other: "{n} reuniones resumidas" }),
  "events.decision": (n: number): string => pluralOf("es", n, { one: "{n} decisión", other: "{n} decisiones" }),
  "events.action": (n: number): string => pluralOf("es", n, { one: "{n} tarea", other: "{n} tareas" }),
  "events.question_risk": (n: number): string => pluralOf("es", n, { one: "{n} pregunta abierta o riesgo", other: "{n} preguntas abiertas y riesgos" }),
  "events.fact": (n: number): string => pluralOf("es", n, { one: "{n} dato", other: "{n} datos" }),
  "documents.processed": (n: number): string => pluralOf("es", n, { one: "{n} documento procesado", other: "{n} documentos procesados" }),
  "documents.failed": (n: number): string => pluralOf("es", n, { one: "{n} documento no se pudo procesar", other: "{n} documentos no se pudieron procesar" }),
  waiting: "Pendiente de ti:",
  nothing_new: "En este resumen no hay nada nuevo para ti.",
  "waiting.plans": (n: number): string => pluralOf("es", n, { one: "{n} cambio por lotes por aplicar", other: "{n} cambios por lotes por aplicar" }),
  "waiting.deletion": (n: number): string => pluralOf("es", n, { one: "{n} solicitud para eliminar tu reunión", other: "{n} solicitudes para eliminar tus reuniones" }),
  "waiting.held": (n: number): string => pluralOf("es", n, { one: "{n} registro oculto por la comprobación de secretos", other: "{n} registros ocultos por la comprobación de secretos" }),
  "waiting.keys": (n: number): string => pluralOf("es", n, { one: "{n} clave de agente a punto de caducar", other: "{n} claves de agente a punto de caducar" }),

  email_on: "Este resumen también se te envía por correo a las {time} (hora de {tz}), {days}, cuando hay novedades.",
  email_off: "Has desactivado el correo de este resumen.",
  email_turn_on: "Enviarme este resumen por correo",
  email_turn_off: "No enviarme este resumen por correo",
  email_saving: "Guardando…",
  why_not_ready: "Esta instalación aún no puede enviar el resumen por correo.",
  why_no_smtp: "Esta instalación no envía correo, así que el resumen solo se muestra aquí.",
  why_admin_off: "La administración no ha activado los correos de la mañana, así que el resumen solo se muestra aquí.",
  why_no_days: "La administración no ha elegido ningún día para el correo, así que el resumen solo se muestra aquí.",
  why_no_address: "Tu nombre de usuario no es una dirección de correo, así que el resumen solo se muestra aquí.",
  why_excluded: "Las cuentas de prueba y de demostración no reciben este correo, así que el resumen solo se muestra aquí.",
  days_every: "todos los días",
  days_weekdays: "de lunes a viernes",
  days_list: "los {list}",

  saved_on: "El correo del resumen de la mañana está activado.",
  saved_on_line: "Llega las mañanas en que hay novedades; si no hay nada que contar, no se envía nada. Si ahora el correo no puede llegarte, la tarjeta explica el motivo.",
  saved_off: "El resumen de la mañana no se te enviará por correo.",
  saved_off_line: "La tarjeta de la Visión general se mantiene; aquí puedes volver a activar el correo.",
  switch_invalid: "Elige si quieres recibir este resumen por correo.",
  not_saved: "No se ha guardado: {message}",
};

// The words of the days of the e-mail: "Desde el viernes a las 08:00", "los lunes, miércoles y viernes".
export const dayText: Messages<typeof en.dayText> = {
  weekdays: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"],
  weekdaysSince: ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"],
  list: (head: string, last: string): string => `${head} y ${last}`,
};
