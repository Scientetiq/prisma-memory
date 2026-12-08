// German texts of the refusals of the second-factor routes (table ../factor.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { FACTOR_TEXT } from "../factor.ts";

export default overlay<typeof FACTOR_TEXT>()({
  adminPlaneRequired:
    "Zum Zurücksetzen eines zweiten Faktors ist die Verwaltungsebene (admin plane) nötig; sie ist nicht eingerichtet",
  notFound: "Keine Person hat diese Kennung",
  securityModeChanged:
    "Der Sicherheitsmodus wurde während des Zurücksetzens auf „Gehärtet“ (advanced) gestellt. Der zweite Faktor wurde nicht zurückgesetzt. Versuchen Sie es erneut mit einer Gegenzeichnung",
  profileMissing: "Das Profil der Person fehlt oder ist nicht aktiv",
});
