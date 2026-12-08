// French (fr) texts of ../local-password-change.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_PASSWORD } from "../local-password-change.ts";

export default overlay<typeof LOCAL_PASSWORD>()({
  session_only: "Seule la personne concernée, connectée au portail, peut changer son mot de passe.",
  bad_request: "Envoyez le mot de passe actuel et le nouveau (1024 caractères au plus chacun).",
  no_account: "Ce compte n’a pas de mot de passe propre ici : il n’y a rien à changer.",
  wrong_current: "Le mot de passe actuel est incorrect.",
  limited: "Trop de tentatives incorrectes. Réessayez dans {minutes} min.",
  in_flight: "Un changement de mot de passe est déjà en cours de vérification. Réessayez dans quelques secondes.",
  busy: "Le serveur est occupé à vérifier d’autres connexions. Réessayez dans quelques secondes.",
  same_as_current: "Le nouveau mot de passe doit être différent de l’actuel.",
  too_short: "Le mot de passe doit comporter au moins 12 caractères.",
  too_long: "Le mot de passe doit comporter au plus 1024 caractères.",
  same_as_login: "Le mot de passe ne doit pas être votre adresse e-mail ni la première partie de celle-ci.",
  one_character: "Le mot de passe ne doit pas être un seul caractère répété.",
  common: "Ce mot de passe est trop courant. Choisissez-en un autre.",
  audit_down: "Le journal d’audit est indisponible : le mot de passe n’a pas été changé. Réessayez plus tard.",
  changed: "Le compte a changé pendant la vérification du mot de passe. Rien n’a été modifié. Réessayez.",
  internal: "Le mot de passe n’a pas été changé à cause d’une erreur interne. Réessayez plus tard.",
});
