// German texts of the steps of the OIDC check (Single Sign-on page) (table ../oidc-check.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { OIDC_CHECK } from "../oidc-check.ts";

export default overlay<typeof OIDC_CHECK>()({
  configProblems: "Einstellungen fehlen oder sind ungültig: {problems}",
  configProblem: "{key} — {message}",
  configComplete: "Die Einstellungen sind vollständig",
  metadataReceived: "Metadaten empfangen: {url}",
  failure: "{message}. {detail}",
  issuerMatches: "Der Aussteller stimmt überein: {issuer}",
  endpointsOk: "Anmeldeseite, Code-Austausch und Schlüssel verwenden HTTPS auf dem Host des Ausstellers; PKCE S256{pkceNote}; Client-Geheimnis — {method}",
  pkceNotAdvertised: " (nicht angekündigt; der Identitätsanbieter muss es unterstützen)",
  signingKeys: "Signaturschlüssel: {n} ({algs})",
  noSigningKeys: "JWKS enthält keine RSA- oder EC-Signaturschlüssel",
  redirectMissing: "Die Redirect-URI fehlt (…{path}). Sie muss auch im Client beim Identitätsanbieter eingetragen sein",
  redirectHttp: "Die Rücksprung-URL verwendet HTTP und wird ausnahmsweise akzeptiert: {uri}. Sie muss unter den Redirect-URIs des Clients beim Identitätsanbieter stehen (in Keycloak: Valid redirect URIs)",
  redirectOk: "Redirect-URI: {uri}. Tragen Sie dieselbe URI in den Valid redirect URIs des Clients ein",
  clientOk: "Client {client}: Das Geheimnis ist gesetzt (es wird bei der ersten Anmeldung geprüft, weil die Anbieterprüfung keine Token ausstellt)",
  clientNoSecret: "Das Client-Geheimnis fehlt",
  groupsBare: "Zugriffsgruppen ohne Pfad ({groups}) passen auch auf eine verschachtelte Gruppe mit demselben Namen. Bitten Sie die IAM-Stelle, den Group Membership mapper des Clients mit dem vollen Pfad (full.path) einzurichten, und geben Sie dann /{first} an",
  groupsOk: "Zugriffsgruppen verwenden volle Pfade: {groups}",
});
