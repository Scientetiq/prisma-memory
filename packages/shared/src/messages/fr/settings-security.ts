// French (fr) texts of ../settings-security.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-security.ts";

export default overlay<typeof M>()({
  mode: "Mode de sécurité : basic : les agents travaillent sans cosignataires humains, les affaiblissements prennent effet tout de suite avec une alerte ; advanced : secondes signatures, clés liées à l’appareil, signataires hors ligne. Ne se modifie que par le bouton « Activer le mode advanced » et, pour revenir en arrière, par une demande de deux personnes",
  downgrade_delay_hours: "Combien d’heures après la signature le retour de advanced à basic prend effet (24–168). Le réduire est un affaiblissement",
});
