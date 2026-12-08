// French (fr) texts of ../open-check-health.ts. Placeholders stay as in the table; the lane code names (short, long) stay as they are.
import { overlay } from "../../i18n-overlay.ts";
import type { OPEN_CHECK_HEALTH } from "../open-check-health.ts";

export default overlay<typeof OPEN_CHECK_HEALTH>()({
  lane_failure: "{lane} — dernier échec {at}",
  paused: "le fil du contrôle avant ouverture n’a pas pu démarrer (files d’attente : {lanes}). Les écritures dans la classe ouverte sont refusées avec « le serveur de contrôle est occupé ». La prochaine écriture retentera le démarrage dans {sec} s. Les écritures fermées, la lecture et la recherche fonctionnent toujours",
  retry: "le fil de contrôle n’a pas pu démarrer la dernière fois. La prochaine écriture réessaiera (files d’attente : {lanes})",
  running: "fils actifs : {threads} ; file pleine : {busy} refusés, {timeouts} expirés (depuis le démarrage)",
  test_failing: "« Texte de test » dans la console d’administration : le fil n’a pas pu démarrer la dernière fois. Le prochain contrôle réessaiera (les fiches ne sont pas concernées)",
});
