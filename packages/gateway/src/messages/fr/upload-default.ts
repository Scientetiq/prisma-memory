// French (fr) texts of ../upload-default.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { UPLOAD_DEFAULT } from "../upload-default.ts";

export default overlay<typeof UPLOAD_DEFAULT>()({
  saved_open: "Enregistrée et visible par vos agents : {path}. Vos collègues ne la voient pas. Vous pouvez la masquer de nouveau sur la page de la fiche.",
  saved_open_pending_conversion: "Acceptée : {path}. Le texte est vérifié (mots de passe, clés et données personnelles) après la conversion ; d’ici là, les agents ne voient pas le fichier. Si la vérification trouve quelque chose, le document reste masqué aux agents.",
  saved_hidden_by_check: "Enregistrée, mais masquée aux agents : {path}. La vérification des secrets a trouvé quelque chose que les agents ne doivent pas voir ; la page de la fiche indique ce qui a été trouvé.",
  human_only: "Seule une personne connectée au portail peut voir cette page et modifier ce choix.",
  human_only_hint: "Ouvrir le portail",
  choice_disabled: "L’équipe d’administration a défini un réglage unique pour tout le monde ; un choix personnel n’est pas disponible.",
  value_invalid: "value : « closed », « open » ou null (le réglage de l’équipe d’administration).",
  unknown_fields: "Champs inconnus : {fields} ; seul value est accepté.",
});
