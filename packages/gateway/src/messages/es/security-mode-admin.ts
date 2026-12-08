import { overlay } from "@memory/shared/i18n-overlay";
import type { SM_ADMIN } from "../security-mode-admin.ts";

export default overlay<typeof SM_ADMIN>()({
  same: "El modo ya es {mode}",
  pending: "Ya existe una solicitud de vuelta al modo basic. Fírmala o cancélala",
  notReady:
    "Todavía no se puede ejecutar la vuelta: otra persona de la administración debe firmar y el plazo de espera debe terminar",
  notFound: "No encontrado",
  state: "La solicitud ya está firmada, cancelada o ejecutada",
  retireMissing:
    "Las últimas anclas internas aplicadas no son un «documento de retirada». Aplica un documento de retirada firmado por 2 de 3 firmantes (las anclas se recargan)",
  retireStale:
    "El documento de retirada se aplicó antes de esta solicitud, por lo que no se firmó para ella. Usa un documento de retirada nuevo con un número de serie mayor",
  retireUnverified:
    "El documento de retirada de la base de datos es distinto del que la puerta de enlace comprobó por sus firmas. Recarga las anclas (memory-admin-cli anchors reload) e inténtalo de nuevo",
  retireUnconfirmed:
    "Los workers aún no han comprobado las firmas del documento de retirada. Reinicia los workers para que recarguen las anclas e inténtalo de nuevo en un minuto",
  anchorsUnverified:
    "La base de datos tiene anclas internas más recientes que las que la puerta de enlace comprobó. Recarga las anclas (memory-admin-cli anchors reload) e inténtalo de nuevo",
  anchorsDisabled:
    "La marca de anclas desactivadas retiró las anclas internas. La puerta de enlace no comprobó las firmas de las anclas de la base de datos. Retira las anclas con un documento de retirada firmado por 2 de 3 firmantes (memory-admin-cli anchors draft --retire) e inténtalo de nuevo",
  rolesNotSplit:
    "{why}. No se escribe nada: el modo sigue siendo basic y no se revocan las claves del sistema ni las sesiones",
  reasonLength: "El motivo de la vuelta debe tener de {min} a 500 caracteres",
  confirmationInvalid:
    "Confirmación: kind de la lista, subjects con 1–50 cadenas de hasta 300 caracteres cada una, note de hasta 300 caracteres y digests que asocie cada clave con su huella",
  fingerprintMissing:
    "Confirma el valor mostrado. Falta una huella para {keys}. Usa el botón de confirmación de «Preparación» para ver y confirmar el valor",
  valueChanged:
    "El valor cambió desde que lo viste: {keys}. Actualiza la página y confirma de nuevo",
  rolesNotSplitWhy:
    "advanced está cerrado en esta versión (roles_not_split): todavía no puede comprobar que cada servicio tenga su propia contraseña de base de datos; la puerta de enlace y los workers aún pueden derivar las suyas de la PG_APP_PASSWORD compartida y, en ese caso, los workers no pueden confirmar la fila de anclas con independencia de la puerta de enlace, de modo que un mínimo firmado advanced activaría advanced sin ese límite",
  rolesNotSplitWhyDb:
    "advanced está cerrado en esta versión hasta que se incorpore la separación de roles: la base de datos todavía no puede comprobar que cada servicio tenga su propia contraseña de base de datos, por lo que los workers no podrían confirmar la fila de anclas con independencia de la puerta de enlace",
});
