// French (fr) texts of ../my-sources.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { MY_SOURCES } from "../my-sources.ts";

export default overlay<typeof MY_SOURCES>()({
  consent_outdated: "Le texte du consentement a changé. Lisez le texte actuel et confirmez-le",
  status_conflict: "La source ne peut pas le faire dans son état actuel",
  create_conflict: "Aucune source n’a été ajoutée : la limite de sources est atteinte, ou votre compte ne peut pas en ajouter",
  name_invalid: "name : de 1 à 200 caractères, pas uniquement des espaces, sans caractères de contrôle",
  body: "Le corps de la requête doit être un objet JSON",
  accepted: "accepted : true, une fois que la personne a confirmé le texte du consentement qui lui a été présenté",
  consent_version: "consent_version : la version du texte du consentement présenté à la personne",
  receiving_off: "La réception depuis des sources est désactivée sur cette installation",
  kind_invalid: "kind\u202f: un type de compte que chacun connecte lui-même sur cette installation",
  language_invalid: "language\u202f: un code de langue comme en ou en-US",
  oauth_body: "state et code\u202f: des chaînes de 1 à 2048 caractères",
  source_limit:
    "Aucune source n’a été ajoutée\u202f: la limite de sources de réunions est atteinte, y compris celles qui ne sont pas encore connectées",
  oauth_app_missing: "La connexion de ce type de compte n’est pas configurée ici, ou le fournisseur refuse l’application",
  oauth_scope_missing: "Le fournisseur n’a pas accordé une autorisation dont cette source a besoin. Reconnectez le compte et autorisez-la",
  oauth_refused: "Le compte n’est pas connecté. Reconnectez-le",
  oauth_attempt_invalid: "Cette connexion n’est plus valide. Recommencez",
  oauth_exchange_refused: "Le fournisseur n’a pas terminé la connexion. Recommencez",
  oauth_provider_unavailable: "Le fournisseur n’a donné aucune réponse exploitable. Réessayez plus tard",
});
