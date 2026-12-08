// French (fr) texts of ../setting-problems-converter-fault.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONVERTER_FAULT } from "../setting-problems-converter-fault.ts";

export default overlay<typeof SP_CONVERTER_FAULT>()({
  expectedASetOfValues: "un ensemble de valeurs est attendu",
  conversionFaultsCanBeRequestedOnly: "les pannes de conversion ne peuvent être demandées que sur une installation de test",
  theSettingContainsUnexpectedFieldsRemove: "le paramètre contient des champs inattendus. Retirez-les",
  faultLocationAfterUploadStartsAfter: "emplacement de la panne : après le début de l’import, après la fin de l’import, avant l’enregistrement de la soumission, après la réception du texte, avant l’enregistrement du résultat ou pendant l’interrogation du convertisseur",
  faultTypeWorkerShutdownConverterUnavailable: "type de panne : arrêt du worker, convertisseur indisponible, erreur du convertisseur ou requête interrompue",
  repeatCountFrom1To: "nombre de répétitions : de 1 à {conversionFaultMaxTimes}",
  recordTitleSubstring4To200: "fragment du titre de la fiche : de 4 à 200 caractères, ou vide pour correspondre à n’importe quelle fiche",
});
