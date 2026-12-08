// Spanish texts of ../open-check-health.ts. {lanes} and {lane} are code names (short, long) and stay as they are; "Probar texto" is the label of the admin panel.
import { overlay } from "../../i18n-overlay.ts";
import type { OPEN_CHECK_HEALTH } from "../open-check-health.ts";

export default overlay<typeof OPEN_CHECK_HEALTH>()({
  lane_failure: "{lane}: último fallo {at}",
  paused: "no se pudo iniciar el worker de la comprobación previa a la apertura (colas: {lanes}). Las escrituras en la clase abierta se rechazan con «el servidor de comprobación está ocupado». La próxima escritura reintentará el inicio dentro de {sec} s. Las escrituras en clases cerradas, la lectura y la búsqueda siguen funcionando",
  retry: "la última vez el worker de la comprobación no se pudo iniciar. La próxima escritura lo intentará de nuevo (colas: {lanes})",
  running: "workers en marcha: {threads}; cola llena: {busy} rechazadas, {timeouts} por tiempo agotado (desde el inicio)",
  test_failing: "«Probar texto» en el panel de administración: la última vez el worker no se pudo iniciar. La próxima comprobación lo intentará de nuevo (los registros no se ven afectados)",
});
