// French (fr) texts of ../custody-read.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { CUSTODY_READ } from "../custody-read.ts";

export default overlay<typeof CUSTODY_READ>()({
  off: "Personne ne peut actuellement lire les fiches personnelles des personnes qui ont quitté l’entreprise, selon la configuration de l’équipe d’administration de la mémoire. Les fiches sont conservées.",
  notCopyable: "Vous pouvez copier une note ou une décision. Pour un document, téléchargez le fichier ; pour une réunion, lisez-la ici.",
  tooBig: "Cette fiche est trop volumineuse pour être copiée. Téléchargez le fichier ou enregistrez les parties dont vous avez besoin.",
  confirm: "Confirmez avant de copier cette fiche fermée.",
  empty: "Cette fiche ne contient aucun texte à copier.",
  activeAgain: "{name} est de retour dans l’entreprise. Ces fiches lui appartiennent de nouveau.",
});
