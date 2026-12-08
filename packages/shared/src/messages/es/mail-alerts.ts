import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-alerts.ts";

export default overlay<typeof M>()({
  timeUnknown: "hora desconocida",
  where: "el apartado «Alertas» del panel de administración de {product}",
  footer:
    "Este mensaje solo contiene el código del evento, la hora y una línea con datos técnicos. No incluye texto de registros, consultas, contraseñas ni claves. {product} lo envió automáticamente.",
  all: "Todas las alertas y la marca «Vista» se encuentran en {where}.",
  levelPage: "urgente",
  levelHigh: "alto",
  levelMedium: "medio",
  levelMetric: "contador",

  subject: "{product}: {kind}{again} · {title}",
  kindAlert: "alerta",
  kindPage: "alerta urgente",
  again: " (repetida)",
  intro: "Alerta para la administración de {product} (instancia {instance}). Nivel: {level}.",
  what: "Qué pasó: {title} (código {code}).",
  whatCode: "Qué pasó: evento con código {code}.",
  when: "Cuándo: {time}.",
  whenLast: "Cuándo: {time} (la última vez).",
  repeated: "Repeticiones: {count}. Marca la alerta como «Vista» cuando termines de gestionarla.",
  repeatedSince:
    "Repeticiones: {count}. Primera vez: {first}. Marca la alerta como «Vista» cuando termines de gestionarla.",
  about: "Asunto (identificador): {subject}.",
  details: "Detalles: {summary}",
  todo: "Qué hacer: {hint}",

  catchupSubject: "{product}: alertas de nivel alto con el envío desactivado ({count})",
  catchupIntro: {
    one: "Alerta para la administración de {product} (instancia {instance}). No se envió por correo {count} alerta de nivel alto porque el envío de alertas estaba desactivado (el correo estaba desactivado o no se había indicado quién debía recibirlo). Si tú no desactivaste el envío, averigua quién lo hizo y por qué.",
    other:
      "Alertas para la administración de {product} (instancia {instance}). No se enviaron por correo {count} alertas de nivel alto porque el envío de alertas estaba desactivado (el correo estaba desactivado o no se había indicado quién debía recibirlo). Si tú no desactivaste el envío, averigua quién lo hizo y por qué.",
  },
  catchupMore: "• y {count} más",

  digestSubject: "{product}: resumen periódico de alertas ({day}, total: {total})",
  digestSubjectOpen:
    "{product}: resumen periódico de alertas ({day}, total: {total}, de seguridad pendientes: {open})",
  digestIntro:
    "Resumen periódico de alertas de nivel medio para la administración de {product} (instancia {instance}). Fecha: {day}. Total: {total}.",
  digestByKind: "Por tipo:",
  digestGroup: "• {name} · {total} · última vez: {time}",
  digestRecent: "Más recientes:",
  digestRecentOf: "Alertas más recientes ({shown} de {total}):",
  digestMore: {
    one: "Hay {count} alerta de nivel medio más en el panel de administración. Se incluirá en el próximo resumen periódico.",
    other:
      "Hay {count} alertas de nivel medio más en el panel de administración. Se incluirán en el próximo resumen periódico.",
  },
  digestOpen:
    "Alertas pendientes de seguridad y de modo de seguridad. Ya se han enviado por correo. Márcalas como «Vista» cuando termines de gestionarlas:",
  digestOpenRow: "• {name} · {alerts} · última vez: {time}",
  digestOpenRowRepeats: "• {name} · {alerts} · repeticiones: {repeats} · última vez: {time}",
  digestOpenMore: "• y {count} más",
  digestHostFacts:
    "Se actualizaron los datos del equipo anfitrión sobre el modo de seguridad (quién forma parte del grupo docker, sudo sin contraseña, el ejecutor y el puente). Momento de la actualización: {time}. Consulta el apartado «Alertas» del panel de administración.",

  transportSubject: "{product}: cambio en el envío de alertas por correo",
  transportNow: "Está cambiando el medio de envío de los correos de alerta: {keys}.",
  transportNowWho: "Está cambiando el medio de envío de los correos de alerta: {keys} ({who}).",
  transportOld:
    "Este mensaje se envió por el medio anterior, antes del cambio. Si no estás haciendo este cambio y no está previsto, consulta el apartado «Correo (SMTP)» y el historial de auditoría.",
  transportNext: "Los próximos correos de alerta se enviarán por el nuevo medio.",
});
