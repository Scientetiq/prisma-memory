import { overlay } from "../../i18n-overlay.ts";
import type { OIDC_CHECK } from "../oidc-check.ts";

export default overlay<typeof OIDC_CHECK>()({
  configProblems: "faltan ajustes o no son válidos: {problems}",
  configProblem: "{key}: {message}",
  configComplete: "los ajustes están completos",
  metadataReceived: "metadatos recibidos: {url}",
  failure: "{message}. {detail}",
  issuerMatches: "el emisor coincide: {issuer}",
  endpointsOk:
    "la página de inicio de sesión, el intercambio de código y las claves usan HTTPS en el host del emisor; PKCE S256{pkceNote}; secreto del cliente: {method}",
  pkceNotAdvertised: " (no anunciado; el proveedor de identidad debe admitirlo)",
  signingKeys: "claves de firma: {n} ({algs})",
  noSigningKeys: "JWKS no contiene claves de firma RSA ni EC",
  redirectMissing:
    "falta la dirección de redirección (…{path}). También debe definirse en el cliente del proveedor de identidad",
  redirectHttp:
    "la dirección de redirección usa HTTP, aceptado como excepción: {uri}. Debe figurar entre las URI de redirección del cliente en el proveedor de identidad (en Keycloak: Valid redirect URIs)",
  redirectOk:
    "dirección de redirección: {uri}. Usa la misma URI en Valid redirect URIs del cliente",
  clientOk:
    "cliente {client}: el secreto está definido (se verifica en el primer inicio de sesión, porque la comprobación del proveedor no emite tokens)",
  clientNoSecret: "falta el secreto del cliente",
  groupsBare:
    "los grupos de acceso sin ruta ({groups}) también coinciden con un grupo anidado del mismo nombre. Pide a IAM que configure el mapper Group Membership del cliente con la ruta completa (full.path) e indica /{first}",
  groupsOk: "los grupos de acceso usan rutas completas: {groups}",
});
