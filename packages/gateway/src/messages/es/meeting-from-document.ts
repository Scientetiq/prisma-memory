// Spanish texts of saving a document as a meeting in the workspace (table ../meeting-from-document.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { MEETING_FROM_DOCUMENT } from "../meeting-from-document.ts";

export default overlay<typeof MEETING_FROM_DOCUMENT>()({
  meeting_id_reserved: "meeting_id: los identificadores que empiezan por «document:» pertenecen a reuniones creadas a partir de un documento en el espacio de trabajo. Use otro identificador",
  owner_only: "Solo quien subió el documento puede guardarlo como reunión",
  not_a_document: "Solo un documento subido puede guardarse como reunión",
  not_current: "Esta no es la versión actual del documento, o su nueva versión todavía se está procesando. Abra la versión actual e inténtelo de nuevo",
  text_not_ready: "El texto del documento aún no está listo. Inténtelo de nuevo cuando termine su procesamiento",
  text_empty: "El documento no tiene texto con el que crear una reunión",
  not_meeting_like: "El documento no parece el registro de una reunión. Confirme en el formulario que lo es para guardarlo como reunión de todos modos",
  started_at_invalid: "started_at: la fecha y la hora en que empezó la reunión",
  title_invalid: "title: el nombre de la reunión, hasta 300 caracteres",
  participants_invalid: "participants: una lista de hasta {max} inicios de sesión o nombres de los participantes",
  body_not_object: "El cuerpo de la solicitud debe ser un objeto JSON",
  unknown_fields: "Campos desconocidos: {fields}",
  force_invalid: "force: true o false",
});
