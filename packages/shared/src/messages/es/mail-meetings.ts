import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-meetings.ts";

export default overlay<typeof M>()({
  untitled: "reunión",
  recordLine: "Registro: {id}. No hace falta responder a este mensaje.",
  meetingPlace: "La reunión está en el portal, en la sección «Reuniones en las que participo».",

  ownerSubject: "{product}: solicitud de eliminación de la reunión «{title}»",
  ownerAsks: "{who} ({login}) participó en tu reunión «{title}» ({date}) y te pide que la elimines.",
  ownerWho: {
    one: "Puede eliminarla quien la organizó (tú) o la administración de {product}. La reunión, su resumen y sus eventos pasarán a la papelera durante {count} día.",
    other:
      "Puede eliminarla quien la organizó (tú) o la administración de {product}. La reunión, su resumen y sus eventos pasarán a la papelera durante {count} días.",
  },
  ownerOpen: "Abrir la reunión: {url}",
  ownerNotThere:
    "Si esta persona no asistió, selecciona «Quitar a {who} de la lista de participantes» en esa misma página. La reunión se conservará.",
  ownerKeep:
    "Si la reunión debe conservarse, selecciona «Conservar la reunión» en esa misma página. La administración decidirá qué hacer.",

  adminSubject: "{product}: solicitud de eliminación de una reunión",
  adminAsks:
    "Una persona participante ({login}) ha solicitado eliminar la reunión organizada por {owner} ({date}).",
  adminWho: {
    one: "Puede eliminarla quien la organizó o la administración. La reunión permanecerá en la papelera durante {count} día.",
    other:
      "Puede eliminarla quien la organizó o la administración. La reunión permanecerá en la papelera durante {count} días.",
  },
  adminPanel: "Solicitudes de eliminación en el panel de administración: {url}",
  adminPanelPlace: "Las solicitudes de eliminación están en el apartado «Solicitudes de eliminación» del panel de administración.",

  keptSubject: "{product}: decisión sobre tu solicitud de eliminar una reunión",
  kept: "La administración de {product} ha revisado tu solicitud de eliminar la reunión y ha decidido conservarla.",
  keptDated:
    "La administración de {product} ha revisado tu solicitud de eliminar la reunión ({date}) y ha decidido conservarla.",
  keptLink: "Reunión: {url}",
  keptQuestions:
    "Si aún tienes preguntas, contacta con la administración de {product}. No puedes volver a solicitar la eliminación de esta reunión.",

  participantSubject: "{product}: participas en «{title}»",
  participantIntro:
    "Has participado en la reunión «{title}» ({date}), organizada por {who}. La transcripción, el resumen y las decisiones de la reunión ya están disponibles en la memoria para ti y para tus agentes de IA.",
  participantDelay:
    "El resumen y las decisiones aparecen unos minutos después del envío. Si durante el día el modelo está ocupado, aparecen tras el procesamiento nocturno.",
  participantDelete: "Para solicitar la eliminación, selecciona «Solicitar la eliminación de la reunión» en la página de la reunión.",
  participantRecord: "Registro: {id}. No hace falta responder a este mensaje.",
  organizerUnknown: "una persona",
});
