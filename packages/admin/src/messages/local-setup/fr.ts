// The local account password setup page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_SETUP: Messages<typeof en.LOCAL_SETUP> = {
  title: "Définir votre mot de passe",
  lead: "Choisissez le mot de passe qui vous servira à vous connecter avec votre adresse e-mail.",
  needsLink: "Cette page s’ouvre depuis le lien que l’équipe d’administration vous a transmis. Ouvrez de nouveau ce lien, ou demandez-en un nouveau à l’équipe d’administration.",
  newPassword: "Nouveau mot de passe",
  repeatPassword: "Répétez le mot de passe",
  rules: "12 caractères au minimum. Ni votre adresse e-mail, ni un seul caractère répété, ni un mot de passe courant.",
  save: "Définir le mot de passe",
  saving: "Enregistrement…",
  done: "Votre mot de passe est défini. Connectez-vous avec votre adresse e-mail et le nouveau mot de passe.",
  toSignIn: "Aller à la connexion",
  mismatch: "Les deux mots de passe sont différents.",
  enterBoth: "Saisissez le nouveau mot de passe deux fois.",
  linkInvalid: "Ce lien n’est plus valide. Demandez-en un nouveau à l’équipe d’administration.",
  tooShort: "Le mot de passe doit comporter au moins 12 caractères.",
  tooLong: "Le mot de passe ne doit pas dépasser 1 024 caractères.",
  sameAsLogin: "Le mot de passe ne doit être ni votre adresse e-mail ni sa première partie.",
  oneCharacter: "Le mot de passe ne doit pas être un seul caractère répété.",
  common: "Ce mot de passe est trop courant. Choisissez-en un autre.",
  rejected: "Ce mot de passe ne peut pas être utilisé. Choisissez-en un autre.",
  limited: (value1: string | number | null | undefined): string => `Trop de tentatives échouées. Réessayez dans ${value1} min.`,
  busy: "Le serveur est occupé. Réessayez dans quelques secondes.",
  off: "Les comptes locaux ne sont pas activés ici.",
  unavailable: "Impossible de définir le mot de passe pour le moment. Réessayez plus tard.",
  details: "Détails pour l’équipe d’administration",
};
