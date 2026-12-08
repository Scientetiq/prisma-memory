// The morning note card on the workspace Overview, in French. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const cardText: Messages<typeof en.cardText> = {
  title: "Note du matin",
  since: "Depuis {weekday} {time}",

  meetings: (n: number): string => pluralOf("fr", n, { one: "{n} réunion résumée", other: "{n} réunions résumées" }),
  "events.decision": (n: number): string => pluralOf("fr", n, { one: "{n} décision", other: "{n} décisions" }),
  "events.action": (n: number): string => pluralOf("fr", n, { one: "{n} tâche", other: "{n} tâches" }),
  "events.question_risk": (n: number): string => pluralOf("fr", n, { one: "{n} question ouverte ou risque", other: "{n} questions ouvertes et risques" }),
  "events.fact": (n: number): string => pluralOf("fr", n, { one: "{n} fait", other: "{n} faits" }),
  "documents.processed": (n: number): string => pluralOf("fr", n, { one: "{n} document traité", other: "{n} documents traités" }),
  "documents.failed": (n: number): string => pluralOf("fr", n, { one: "{n} document n’a pas pu être traité", other: "{n} documents n’ont pas pu être traités" }),
  waiting: "Ce qui vous attend :",
  nothing_new: "Rien de nouveau pour vous dans cette note.",
  "waiting.plans": (n: number): string => pluralOf("fr", n, { one: "{n} modification groupée à appliquer", other: "{n} modifications groupées à appliquer" }),
  "waiting.deletion": (n: number): string => pluralOf("fr", n, { one: "{n} demande de suppression de votre réunion", other: "{n} demandes de suppression de vos réunions" }),
  "waiting.held": (n: number): string => pluralOf("fr", n, { one: "{n} fiche gardée masquée par la vérification des secrets", other: "{n} fiches gardées masquées par la vérification des secrets" }),
  "waiting.keys": (n: number): string => pluralOf("fr", n, { one: "{n} clé d’agent bientôt expirée", other: "{n} clés d’agent bientôt expirées" }),

  email_on: "Cette note vous est aussi envoyée par e-mail à {time} (fuseau horaire : {tz}) quand il y a du nouveau ; jours d’envoi : {days}.",
  email_off: "Vous avez désactivé l’e-mail de cette note.",
  email_turn_on: "Recevoir cette note par e-mail",
  email_turn_off: "Ne plus recevoir cette note par e-mail",
  email_saving: "Enregistrement…",
  why_not_ready: "Cette installation ne peut pas encore envoyer la note par e-mail.",
  why_no_smtp: "Cette installation n’envoie pas d’e-mails : la note n’est donc affichée qu’ici.",
  why_admin_off: "L’équipe d’administration n’a pas activé les e-mails du matin : la note n’est donc affichée qu’ici.",
  why_no_days: "L’équipe d’administration n’a choisi aucun jour d’envoi : la note n’est donc affichée qu’ici.",
  why_no_address: "Votre identifiant de connexion n’est pas une adresse e-mail : la note n’est donc affichée qu’ici.",
  why_excluded: "Les comptes de test et de démonstration ne reçoivent pas cet e-mail : la note n’est donc affichée qu’ici.",
  days_every: "tous les jours",
  days_weekdays: "du lundi au vendredi",
  days_list: "{list}",

  saved_on: "L’e-mail de la note du matin est activé.",
  saved_on_line: "Il arrive les matins où il y a du nouveau ; rien n’est envoyé quand il n’y a rien à dire. Si l’e-mail ne peut pas vous parvenir pour le moment, la carte en donne la raison.",
  saved_off: "La note du matin ne vous sera plus envoyée par e-mail.",
  saved_off_line: "La carte de la vue d’ensemble reste ; vous pouvez réactiver l’e-mail ici.",
  switch_invalid: "Choisissez si vous voulez recevoir cette note par e-mail.",
  not_saved: "Non enregistré : {message}",
};

// The words of the days of the e-mail: "Since Friday 08:00", "on Monday, Wednesday and Friday".
export const dayText: Messages<typeof en.dayText> = {
  weekdays: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"],
  weekdaysSince: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"],
  list: (head: string, last: string): string => `${head} et ${last}`,
};
