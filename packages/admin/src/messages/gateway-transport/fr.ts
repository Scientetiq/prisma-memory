// Gateway transport errors in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TRANSPORT_TEXT: Messages<typeof en.TRANSPORT_TEXT> = {
  absoluteSocket: "L’adresse de la passerelle unix:/absolute/path exige un chemin absolu",
  addressScheme: "L’adresse de la passerelle doit être http(s)://… ou unix:/absolute/path",
  panelOnly: "La console d’administration (MEMORY_WEB_ROLE=panel) n’a pas accès à la passerelle du portail",
  workplaceOnly: "Le portail (MEMORY_WEB_ROLE=workplace) n’a pas accès à l’API d’administration de la passerelle",
  adminAddressRequired: "GATEWAY_ADMIN_URL est absent : la console d’administration (MEMORY_WEB_ROLE=panel) exige l’adresse du point d’écoute d’administration de la passerelle",
};
