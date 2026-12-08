// French (fr) texts of ../ldap-sign-in.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { LDAP_SIGN_IN } from "../ldap-sign-in.ts";

export default overlay<typeof LDAP_SIGN_IN>()({
  too_many_failed_attempts_for: "Trop de tentatives échouées pour ce compte. Réessayez dans {minutes} min. (La limite ldap.max_failures_per_login protège le compte contre le verrouillage dans AD)",
  the_audit_log_is_unavailable: "Le journal d’audit est indisponible : la connexion n’a pas abouti. Réessayez plus tard",
  too_many_failed_sign_in: "Trop de tentatives de connexion échouées. Réessayez dans {minutes} min.",
  the_password_is_longer_than: "Le mot de passe dépasse 1024 caractères",
  the_installation_is_not_serving: "L’installation ne traite pas les requêtes (fail-closed) : voir /api/v1/health",
  sign_in_with_a_company: "La connexion avec un compte professionnel n’est acceptée que depuis le serveur du portail",
  incorrect_login_or_password: "Identifiant ou mot de passe incorrect",
  in_flight_account: "Une connexion pour ce compte est déjà en cours de vérification. Réessayez dans quelques secondes",
  in_flight_address: "Trop de tentatives de connexion depuis cette adresse. Réessayez dans quelques secondes",
  unanswered_bind: "l’annuaire n’a pas répondu à la vérification du mot de passe. La tentative compte dans la limite d’échecs de connexion du compte, car l’annuaire l’a peut-être comptée aussi",
  password_login_off: "La connexion avec le mot de passe du compte professionnel est fermée sur cette installation. Utilisez « Se connecter avec l’authentification unique de l’entreprise » sur la page de connexion",
  name_rules: "Nom de connexion, comme dans l’entreprise : jsmith, jsmith@example.com ou EXAMPLE\\jsmith (lettres latines, sans espaces)",
});
