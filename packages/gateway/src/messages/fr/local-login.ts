// French (fr) texts of ../local-login.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_LOGIN } from "../local-login.ts";

export default overlay<typeof LOCAL_LOGIN>()({
  invalid: "E-mail ou mot de passe incorrect.",
  limited: "Trop de tentatives de connexion échouées. Réessayez dans {minutes} min.",
  in_flight: "Une connexion est déjà en cours de vérification. Réessayez dans quelques secondes.",
  busy: "Le serveur est occupé à vérifier d’autres connexions. Réessayez dans quelques secondes.",
  workplace_only: "La connexion par e-mail et mot de passe n’est acceptée que depuis le serveur du portail.",
  bad_request: "Envoyez l’e-mail (200 caractères au plus) et le mot de passe (1024 caractères au plus).",
  audit_down: "Le journal d’audit est indisponible : la connexion n’a pas abouti. Réessayez plus tard.",
  changed: "Le compte a changé pendant la vérification de la connexion. Connectez-vous à nouveau.",
  internal: "La connexion n’a pas abouti à cause d’une erreur interne. Réessayez plus tard.",
});
