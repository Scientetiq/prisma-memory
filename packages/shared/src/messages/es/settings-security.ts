import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-security.ts";

export default overlay<typeof M>()({
  mode:
    "Modo de seguridad. En «basic», los agentes funcionan sin que una persona tenga que firmar también. Los cambios que debilitan la seguridad se aplican de inmediato y generan una alerta. En «advanced» se usan segundas firmas, claves vinculadas al dispositivo y mecanismos de firma sin conexión. Solo se puede pasar a «advanced» con el botón «Activar «advanced»» y volver a «basic» mediante una solicitud de dos personas",
  downgrade_delay_hours:
    "Horas que deben pasar tras la firma para que se aplique el cambio de «advanced» a «basic» (24–168). Reducir este plazo debilita la seguridad",
});
