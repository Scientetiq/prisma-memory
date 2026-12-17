// The trust anchors catalog in Spanish.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const KIND_TITLES: Messages<typeof en.KIND_TITLES> = { inner: "Internas (administración y configuración)", edge: "Perímetro externo (copia de solo lectura y puente)" };

export const DRAFT_ERRORS: Messages<typeof en.DRAFT_ERRORS> = {
    stepup: "Para preparar un borrador, hace falta haber tocado la llave de seguridad hace poco. Inicia sesión de nuevo con la llave e inténtalo otra vez.",
    role: "La administración de la memoria prepara el borrador. La auditoría de seguridad tiene acceso de solo lectura.",
    failed: "No se pudo preparar el borrador porque la puerta de enlace no respondió. Inténtalo de nuevo más tarde.",
    roles_not_split: "No se pudo preparar el borrador. Esta versión no admite «advanced» como modo de seguridad mínimo (roles_not_split). El sistema aún no puede comprobar que cada servicio tenga su propia contraseña para la base de datos. Prepara un documento sin ese mínimo con memory-admin anchors draft --floor basic.",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Las anclas de confianza se guardan en un archivo que firman dos de las tres personas firmantes. El archivo contiene las redes y las cuentas de administración, sus llaves de seguridad y los valores fijados para los parámetros de configuración importantes. Mientras las anclas estén en vigor, estos parámetros solo se pueden cambiar con un nuevo archivo firmado. Si no hay un archivo de firmantes en el servidor, las anclas están inactivas y la configuración se toma de la base de datos.",
  trustAnchors: "Anclas de confianza",
  trustAnchors2: "Anclas de confianza",
  anchorStatus: "estado de las anclas",
  status: "Estado",
  theSettingsPolicyFileDoesNotMatchTheSigned: "El archivo de política de configuración no coincide con el archivo firmado. Los cambios de configuración quedan bloqueados hasta que se vuelvan a firmar las anclas.",
  theSettingsPolicyFileMatchesTheSignedFile: "El archivo de política de configuración coincide con el archivo firmado.",
  tag1AnchorsAreInForceTag1Value2: "<tag1>Las anclas están en vigor.</tag1> {value2}",
  inactiveAnchors: "<tag1>Las anclas están inactivas</tag1>. Se usa la configuración de la base de datos (método anterior). Las anclas solo entran en vigor en una instalación configurada para cargar los archivos firmados.",
  unpinnedSettings: "Parámetros sin fijar o que no coinciden con la base de datos. Se consideran sin definir hasta que se fijen en un nuevo archivo de anclas:",
  appliedDocuments: "Documentos aplicados",
  noAnchorsHaveBeenAppliedYet: "Aún no se han aplicado anclas.",
  document: "Documento",
  serial: "Número de serie",
  applied: "Aplicado",
  signers: "Firmantes",
  document2: "Documento",
  serial2: "Número de serie",
  applied2: "Aplicado",
  signers2: "Firmantes",
  signerKeyFingerprint: "Huella de la clave de firma",
  tag1Value2Tag1: "<tag1>{value2}</tag1>",
  newDocumentForSigning: "Nuevo documento para firmar",
  theDraftUsesTheCurrentStatePinnedAnchorSettings: "El borrador parte del estado actual. Incluye los parámetros fijados por las anclas (de los secretos solo se incluye una huella HMAC), las cuentas de administración, sus llaves de seguridad y las redes del panel. El número de serie es el siguiente al del último documento aplicado. Dos de las tres personas firmantes firman sin conexión. Cada una ejecuta ssh-keygen -Y sign -f KEY -n memory-anchors-inner trust-anchors-inner.json (KEY es su clave ed25519) y cambia el nombre del archivo resultante de trust-anchors-inner.json.sig a trust-anchors-inner.json.sig.N (cada persona usa un valor de N distinto). Antes de aplicar el documento, verifícalo con memory-admin anchors verify <folder>; la carpeta debe poder leerse dentro del contenedor de la puerta de enlace.",
  aMemoryAdministratorPreparesTheDraft: "La administración de la memoria prepara el borrador.",
  downloadTrustAnchorsInnerJsonDraft: "Descargar borrador de trust-anchors-inner.json",
  serialNo: (value0: string | number): string => `n.º\u00A0${value0}`,
};
