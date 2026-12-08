// The change-password page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_CHANGE: Messages<typeof en.LOCAL_CHANGE> = {
  title: "Changer le mot de passe",
  lead: "Pour un compte qui se connecte au portail avec une adresse e-mail et un mot de passe.",
  current: "Mot de passe actuel",
  newPassword: "Nouveau mot de passe",
  repeatPassword: "Répéter le nouveau mot de passe",
  rules: "12 caractères au minimum. Ni votre adresse e-mail, ni un seul caractère répété, ni un mot de passe courant.",
  save: "Changer le mot de passe",
  saving: "Enregistrement…",
  done: (value1: string | number | null | undefined): string => `Votre mot de passe est modifié. Autres sessions du portail fermées : ${value1}.`,
  enterAll: "Saisissez le mot de passe actuel, puis le nouveau mot de passe deux fois.",
  mismatch: "Les deux nouveaux mots de passe sont différents.",
  wrongCurrent: "Le mot de passe actuel est incorrect.",
  sameAsCurrent: "Le nouveau mot de passe doit être différent de l’actuel.",
  tooShort: "Le mot de passe doit contenir au moins 12 caractères.",
  tooLong: "Le mot de passe doit contenir au plus 1 024 caractères.",
  sameAsLogin: "Le mot de passe ne doit être ni votre adresse e-mail, ni sa première partie.",
  oneCharacter: "Le mot de passe ne doit pas être un seul caractère répété.",
  common: "Ce mot de passe est trop courant. Choisissez-en un autre.",
  rejected: "Ce mot de passe ne peut pas être utilisé. Choisissez-en un autre.",
  noAccount: "Ce compte n’a pas de mot de passe propre ici : il se connecte autrement.",
  changed: "Le compte a changé pendant la vérification du mot de passe. Rien n’a été modifié. Réessayez.",
  limited: (value1: string | number | null | undefined): string => `Trop de tentatives incorrectes. Réessayez dans ${value1} min.`,
  inFlight: "Un changement de mot de passe est déjà en cours de vérification. Réessayez dans quelques secondes.",
  busy: "Le serveur est occupé. Réessayez dans quelques secondes.",
  unavailable: "Le mot de passe n’a pas pu être modifié pour le moment. Réessayez plus tard.",
  details: "Détails pour l’équipe d’administration",
  agentsNote: "Ce mot de passe sert uniquement à l’espace de travail. Les agents se connectent avec le mot de passe pour les agents (<connect>Connecter un agent</connect>).",
};
