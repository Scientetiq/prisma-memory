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
});
