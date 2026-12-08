// French (fr) texts of ../local-accounts-admin.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { LOCAL_ACCOUNTS } from "../local-accounts-admin.ts";

export default overlay<typeof LOCAL_ACCOUNTS>()({
  link_invalid: "Ce lien n’est plus valide. Demandez-en un nouveau à l’équipe d’administration.",
  setup_bad_request: "Envoyez le lien et le nouveau mot de passe.",
  too_short: "Le mot de passe doit comporter au moins 12 caractères.",
  too_long: "Le mot de passe doit comporter au plus 1024 caractères.",
  same_as_login: "Le mot de passe ne doit pas être votre adresse e-mail ni la première partie de celle-ci.",
  one_character: "Le mot de passe ne doit pas être un seul caractère répété.",
  common: "Ce mot de passe est trop courant. Choisissez-en un autre.",
  security_mode_advanced: "Les comptes locaux ne sont gérés qu’en mode de sécurité basic.",
  directory_person: "Cette personne se connecte par l’annuaire de l’entreprise : aucun compte local n’est donc créé pour elle.",
  account_exists: "Cette personne a déjà un compte local avec un mot de passe. Utilisez la réinitialisation du mot de passe.",
  account_disabled: "Le compte local de cette personne est désactivé.",
  person_inactive: "La fiche de cette personne est inactive.",
  login_case_conflict: "Cet identifiant de connexion ne diffère de celui d’une personne existante que par la casse.",
  bad_login: "L’identifiant de connexion doit être une adresse e-mail de 200 caractères au plus.",
  bad_name: "Indiquez le nom de la personne, de 1 à 200 caractères.",
});
