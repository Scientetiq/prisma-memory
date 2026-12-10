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
  otp_required: "Saisissez le code de votre application d’authentification.",
  bad_code: "Le code est incorrect ou a déjà été utilisé. Saisissez un nouveau code.",
  factor_locked: "Trop de codes incorrects. La saisie du code est bloquée pour un temps. Réessayez plus tard.",
  setup_required: "Pour vous connecter, configurez un second facteur : une application d’authentification sur votre téléphone.",
  setup_invalid: "Cette étape de configuration a expiré ou a déjà été utilisée. Connectez-vous à nouveau.",
  setup_ended: "Trop de codes incorrects. La configuration a été annulée. Connectez-vous à nouveau pour recommencer.",
  factor_session_only: "Seule la personne connectée au portail peut gérer son second facteur.",
  factor_no_account: "Vous ne vous connectez pas par e-mail et mot de passe : il n’y a pas de second facteur à gérer.",
  factor_bad_request: "Envoyez votre mot de passe et, si demandé, un code de l’application ou un code de secours.",
  factor_wrong_password: "Le mot de passe est incorrect.",
  factor_already_active: "Un second facteur est déjà configuré. Pour le transférer sur un autre téléphone, choisissez le remplacement.",
  factor_not_active: "Aucun second facteur n’est configuré.",
  factor_required_on: "L’administrateur exige un second facteur de tous : il ne peut pas être désactivé.",
  factor_nothing_pending: "Aucune configuration n’attend de code, ou elle a expiré. Recommencez.",
});
