// The trust anchors page of the admin panel in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const KIND_TITLES: Messages<typeof en.KIND_TITLES> = { inner: "Internes (administrateurs et paramètres)", edge: "Périmètre externe (serveur externe et pont)" };

export const DRAFT_ERRORS: Messages<typeof en.DRAFT_ERRORS> = {
    stepup: "Un brouillon exige une confirmation récente avec la clé de sécurité : reconnectez-vous avec votre clé, puis réessayez.",
    role: "L’administrateur de la mémoire prépare le brouillon ; les auditeurs de sécurité ont un accès en lecture seule.",
    failed: "Brouillon non préparé : la passerelle n’a pas répondu. Réessayez plus tard.",
    roles_not_split: "Brouillon non préparé : le plancher du mode advanced n’est pas disponible dans cette version (roles_not_split). Le système ne peut pas encore vérifier que chaque service a son propre mot de passe de base de données. Préparez un document sans ce plancher : memory-admin anchors draft --floor basic.",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  lead: "Les ancres de confiance sont un fichier signé par deux signataires sur trois : réseaux et comptes des administrateurs, leurs clés de sécurité et les valeurs épinglées de paramètres importants. Tant que les ancres sont en vigueur, ces paramètres ne peuvent être modifiés qu’avec un nouveau fichier signé. Sans fichier des signataires sur le serveur, les ancres sont inactives et c’est la base de données qui fournit les paramètres.",
  trustAnchors: "Ancres de confiance",
  trustAnchors2: "Ancres de confiance",
  anchorStatus: "état des ancres",
  status: "État",
  theSettingsPolicyFileDoesNotMatchTheSigned: "Le fichier de politique des paramètres ne correspond pas au fichier signé : les modifications de paramètres sont bloquées tant que les ancres ne sont pas signées de nouveau.",
  theSettingsPolicyFileMatchesTheSignedFile: "Le fichier de politique des paramètres correspond au fichier signé.",
  tag1AnchorsAreInForceTag1Value2: "<tag1>Les ancres sont en vigueur.</tag1> {value2}",
  inactiveAnchors: "<tag1>Les ancres sont inactives</tag1> : la base de données fournit les paramètres (ancien fonctionnement). Les ancres ne prennent effet que dans une installation configurée pour charger les fichiers signés.",
  unpinnedSettings: "Non épinglés ou incohérents avec la base de données : ces paramètres sont traités comme non définis tant qu’un nouveau fichier d’ancres ne les épingle pas :",
  appliedDocuments: "Documents appliqués",
  noAnchorsHaveBeenAppliedYet: "Aucune ancre n’a encore été appliquée.",
  document: "Document",
  serial: "Numéro de série",
  applied: "Appliqué",
  signers: "Signataires",
  document2: "Document",
  serial2: "Numéro de série",
  applied2: "Appliqué",
  signers2: "Signataires",
  signerKeyFingerprint: "Empreinte de la clé du signataire",
  tag1Value2Tag1: "<tag1>{value2}</tag1>",
  newDocumentForSigning: "Nouveau document à signer",
  theDraftUsesTheCurrentStatePinnedAnchorSettings: "Le brouillon reprend l’état actuel : paramètres d’ancres épinglés (les secrets n’y figurent que sous forme d’empreinte HMAC), comptes d’administration, leurs clés de sécurité et réseaux de la console. Son numéro de série suit celui du dernier document appliqué. Deux signataires sur trois signent hors ligne : chacun exécute ssh-keygen -Y sign -f KEY -n memory-anchors-inner trust-anchors-inner.json (KEY est sa clé ed25519) et renomme le fichier trust-anchors-inner.json.sig obtenu en trust-anchors-inner.json.sig.N (chaque signataire utilise un N différent). Avant d’appliquer, vérifiez avec memory-admin anchors verify <folder> ; le dossier doit être lisible dans le conteneur de la passerelle.",
  aMemoryAdministratorPreparesTheDraft: "L’administrateur de la mémoire prépare le brouillon.",
  downloadTrustAnchorsInnerJsonDraft: "Télécharger le brouillon trust-anchors-inner.json",
  serialNo: (value0: string | number): string => `n°\u00A0${value0}`,
};
