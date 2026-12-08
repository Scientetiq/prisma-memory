// French (fr) texts of ../mail-meetings.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-meetings.ts";

export default overlay<typeof M>()({
  untitled: "réunion",
  recordLine: "Fiche : {id}. Inutile de répondre à ce message.",
  meetingPlace: "La réunion se trouve dans le portail, rubrique « Mes réunions ».",
  ownerSubject: "{product} : demande de suppression de la réunion « {title} »",
  ownerAsks: "{who} ({login}), qui participe à votre réunion « {title} » du {date}, demande sa suppression.",
  ownerWho: { one: "La réunion peut être supprimée par la personne qui l’organise (vous) ou par l’équipe d’administration {product} : la réunion, avec son compte rendu et ses événements, va dans la corbeille pour {count} jour.", other: "La réunion peut être supprimée par la personne qui l’organise (vous) ou par l’équipe d’administration {product} : la réunion, avec son compte rendu et ses événements, va dans la corbeille pour {count} jours." },
  ownerOpen: "Ouvrir la réunion : {url}",
  ownerNotThere: "Si cette personne n’était pas à la réunion, retirez-la de la liste des participants (« Retirer {who} de la liste des participants », au même endroit) : la réunion est conservée.",
  ownerKeep: "Si la réunion doit être conservée, utilisez « Conserver la réunion » au même endroit : l’équipe d’administration tranchera alors.",
  adminSubject: "{product} : demande de suppression d’une réunion",
  adminAsks: "Une personne qui participe à une réunion ({login}) demande la suppression de la réunion du {date}, organisée par {owner}.",
  adminWho: { one: "La personne qui organise la réunion ou l’équipe d’administration peut la supprimer ; elle va dans la corbeille pour {count} jour.", other: "La personne qui organise la réunion ou l’équipe d’administration peut la supprimer ; elle va dans la corbeille pour {count} jours." },
  adminPanel: "Demandes de suppression dans la console d’administration : {url}",
  adminPanelPlace: "Les demandes de suppression se trouvent dans la console d’administration, rubrique « Demandes de suppression ».",
  keptSubject: "{product} : décision sur votre demande de suppression d’une réunion",
  kept: "L’équipe d’administration {product} a examiné votre demande de suppression de la réunion et a décidé de la conserver.",
  keptDated: "L’équipe d’administration {product} a examiné votre demande de suppression de la réunion du {date} et a décidé de la conserver.",
  keptLink: "Réunion : {url}",
  keptQuestions: "Si vous avez encore des questions, contactez l’équipe d’administration {product}. Vous ne pouvez pas redemander la suppression de cette réunion.",
  participantSubject: "{product} : vous participez à la réunion « {title} »",
  participantIntro: "Vous participez à la réunion « {title} » du {date} (organisation : {who}). La transcription, le compte rendu et les décisions de la réunion sont désormais disponibles dans la mémoire, pour vous et pour vos agents IA.",
  participantDelay: "Le compte rendu et les décisions apparaissent quelques minutes après l’envoi. Si le modèle est occupé en journée, ils apparaissent après le traitement de nuit.",
  participantDelete: "Pour demander la suppression, sélectionnez « Demander la suppression de la réunion » sur la page de la réunion.",
  participantRecord: "Fiche : {id}. Inutile de répondre à ce message.",
  organizerUnknown: "personne non identifiée",
});
