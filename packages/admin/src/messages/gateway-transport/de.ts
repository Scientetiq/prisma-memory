// Gateway transport errors in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TRANSPORT_TEXT: Messages<typeof en.TRANSPORT_TEXT> = {
  absoluteSocket: "Die Gateway-Adresse unix:/absolute/path verlangt einen absoluten Pfad",
  addressScheme: "Die Gateway-Adresse muss http(s)://… oder unix:/absolute/path lauten",
  panelOnly: "Die Admin-Konsole (MEMORY_WEB_ROLE=panel) darf nicht auf das Arbeitsplatz-Gateway zugreifen",
  workplaceOnly: "Der Arbeitsplatz (MEMORY_WEB_ROLE=workplace) darf nicht auf die Admin-API des Gateways zugreifen",
  adminAddressRequired: "GATEWAY_ADMIN_URL fehlt: Die Admin-Konsole (MEMORY_WEB_ROLE=panel) braucht die Adresse des Admin-Listeners des Gateways",
};
