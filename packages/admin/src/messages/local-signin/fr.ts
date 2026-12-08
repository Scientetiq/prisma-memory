// Sign-in with e-mail and password, in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOCAL_SIGNIN: Messages<typeof en.LOCAL_SIGNIN> = {
  lead: "Connectez-vous avec votre adresse e-mail et votre mot de passe.",
  email: "E-mail",
  password: "Mot de passe",
  signIn: "Se connecter",
  signingIn: "Connexion…",
  enterBoth: "Saisissez votre adresse e-mail et votre mot de passe.",
  invalid: "E-mail ou mot de passe incorrect.",
  limited: (value1: string | number | null | undefined): string => `Trop de tentatives de connexion échouées. Réessayez dans ${value1} min.`,
  inFlight: "Une connexion est déjà en cours de vérification. Réessayez dans quelques secondes.",
  busy: "Le serveur est occupé à vérifier d’autres connexions. Réessayez dans quelques secondes.",
  badRequest: "Saisissez une adresse e-mail de 200 caractères au maximum et un mot de passe de 1024 caractères au maximum.",
  off: "La connexion par e-mail et mot de passe n’est pas activée ici.",
  helpPassword: "Utilisez l’adresse e-mail enregistrée par l’équipe d’administration et le mot de passe que vous avez défini depuis son lien. Si vous avez oublié le mot de passe, demandez un nouveau lien à l’équipe d’administration de la mémoire.",
};
