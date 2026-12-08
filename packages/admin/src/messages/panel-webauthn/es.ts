// The WebAuthn panel in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
    stepup_required: "Primero confirma tu identidad tocando una llave de seguridad registrada («Confirmar con un toque»)",
    admin_webauthn_missing: "Aún no tienes llaves de seguridad. Registra la primera",
    webauthn_failed: "La llave de seguridad no confirmó la acción. Inténtalo de nuevo",
};

export const TRANSPORT_TITLES: Messages<typeof en.TRANSPORT_TITLES> = {
    usb: "USB", nfc: "NFC", ble: "Bluetooth", internal: "integrada", hybrid: "teléfono", "smart-card": "tarjeta inteligente",
};

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = { memory_admin: "administración", security_auditor: "auditoría de seguridad" };

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  notSso: "Las llaves de seguridad se vinculan a una sesión iniciada con la cuenta de la empresa. Inicia sesión en el panel con esa cuenta",
  notCompletedResponseValue1: (value1: string | number): string => `La operación no se completó. Respuesta: ${value1}`,
  keyRegistered: "Llave de seguridad registrada",
  touchAcceptedYouCanRemoveAKeyOrAdd: "Toque aceptado. Durante unos minutos puedes eliminar una llave de seguridad o añadir una nueva",
  noKeyID: "Falta el ID de la llave",
  keyRemovedItCanNoLongerBeUsedTo: "Llave de seguridad eliminada. Ya no se puede usar para iniciar sesión",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Con una llave de seguridad (USB, NFC o huella dactilar), puedes confirmar con un toque el inicio de sesión en el panel y las acciones importantes. Ten al menos dos llaves de seguridad: la principal y una de repuesto en un lugar seguro. Para añadir una segunda llave o eliminar una, hay que tocar una llave de seguridad registrada.",
  webauthnKeys: "Llaves de seguridad WebAuthn",
  noActiveKeysAddYourFirstKeyBelowIt: "No hay llaves de seguridad activas. Añade la primera abajo. Para ello no hace falta tocar ninguna llave.",
  label: "Etiqueta",
  connection: "Conexión",
  added: "Añadida",
  lastSignIn: "Último inicio de sesión",
  label2: "Etiqueta",
  unlabelled: "sin etiqueta",
  canBeCopied: "se puede copiar",
  thisKeyCanBeCopiedBetweenDevicesPasswordManager: "Esta llave de seguridad se puede copiar entre dispositivos mediante un gestor de contraseñas o la nube",
  disabled: "desactivada",
  thisKeyCanNoLongerSignInItWas: "Esta llave de seguridad ya no sirve para iniciar sesión. Se desactivó porque se sospecha que se copió o porque la eliminaste tú u otra persona",
  connection2: "Conexión",
  added2: "Añadida",
  lastSignIn2: "Último inicio de sesión",
  noSignInsYet: "aún sin inicios de sesión",
  sinceValue1: "desde {value1}",
  delete: "Eliminar",
  unlabelled2: "sin etiqueta",
  deleteKeyValue1ItCanNoLongerSignIn: (value1: string | number): string => `¿Eliminar la llave de seguridad «${value1}»? Ya no se podrá usar para iniciar sesión. Para volver a usarla, habrá que registrarla de nuevo.`,
  nobodyHasAnAdministratorOrSecurityAuditorRole: "Nadie tiene un rol de administración ni de auditoría de seguridad.",
  who: "Persona",
  role: "Rol",
  keys: "Llaves",
  enoughKeys: "¿Llaves suficientes?",
  who2: "Persona",
  role2: "Rol",
  keys2: "Llaves",
  enoughKeys2: "¿Llaves suficientes?",
  enough: "suficientes",
  fewerThanValue1: "menos de {value1}",
  noKeys: "sin llaves",
  webauthnKeys2: "Llaves de seguridad WebAuthn",
  myKeys: "Mis llaves",
  yourSessionDetails: "detalles de tu sesión",
  securityKeysBelongToCompanySignInYouSigned: "Las llaves de seguridad se vinculan al inicio de sesión con la cuenta de la empresa. Has iniciado sesión con admin@local. Para añadir tus llaves, cierra sesión e inicia sesión con la cuenta de la empresa.",
  yourKeys: "tus llaves",
  emergencyAccessIsOpenANewKeyCanBe: "El acceso de emergencia está activo. Para recuperar el acceso si has perdido tus llaves de seguridad, puedes añadir una nueva sin tocar una anterior. Esto aparece en «Alertas».",
  everyoneSKeys: "Todas las llaves de seguridad",
  activeKeysHeldByEachAdministratorAndSecurityAuditor: "Llaves de seguridad activas de cada persona de administración y de auditoría de seguridad. Quien haya perdido una llave debe eliminarla por su cuenta con la de repuesto. Si no le queda ninguna, debe usar el acceso de emergencia.",
  everyoneSKeys2: "todas las llaves de seguridad",
};

export const REGISTER_CLIENT_TEXT: Messages<typeof en.REGISTER_CLIENT_TEXT> = {
  noWebauthn: "Este navegador no puede usar llaves de seguridad en esta dirección. Abre el panel por HTTPS o usa localhost para las pruebas",
  theKeyDidNotRespondTryAgain: "La llave de seguridad no respondió. Inténtalo de nuevo",
  touchYourSecurityKey: "Toca tu llave de seguridad…",
  couldNotCompleteTheActionTryAgain: "No se pudo completar la acción. Inténtalo de nuevo",
  waitingForKey: "Esperando la llave de seguridad…",
  confirmWithATouch: "Confirmar con un toque",
  touchTheNewSecurityKey: "Toca la nueva llave de seguridad…",
  theKeyDidNotRespondTryAgain2: "La llave de seguridad no respondió. Inténtalo de nuevo",
  couldNotCompleteTheActionTryAgain2: "No se pudo completar la acción. Inténtalo de nuevo",
  forExampleMainKeySpareInSafe: "Por ejemplo: principal, repuesto en la caja fuerte",
  tag1KeyLabelTag1Value2: "<tag1>Etiqueta de la llave de seguridad</tag1>{value2}",
  waitingForKey2: "Esperando la llave de seguridad…",
  addKey: "Añadir llave",
};
