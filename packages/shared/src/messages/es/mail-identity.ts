import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-identity.ts";

export default overlay<typeof M>()({
  subjectBoth: "Cambios en las cuentas vinculadas a tu perfil de {product}",
  subjectAdded: "Cuenta vinculada a tu perfil de {product}",
  subjectRemoved: "Cuenta desvinculada de tu perfil de {product}",
  intro: "La administración de {product} ha cambiado las cuentas vinculadas a tu perfil en {product}.",
  added: "Vinculada: {account} {id}.",
  removed: "Desvinculada: {account} {id}.",
  agents:
    "Una cuenta vinculada sirve para iniciar sesión en {product}. A través de ella, los agentes pueden actuar en tu nombre, también con tus registros personales.",
  unexpected: "Si no esperabas este cambio, contacta de inmediato con la administración de {product}.",
  keys: "Tus claves y conexiones: {where}",
  keysPlace: "en el portal de {product}",
  systemAd: "cuenta del directorio de la empresa",
  systemSap: "cuenta de SAP",
  systemTelegram: "cuenta de Telegram",
  systemHub: "cuenta del portal interno",
  systemSso: "cuenta de inicio de sesión único (SSO)",
  systemOther: "cuenta",
});
