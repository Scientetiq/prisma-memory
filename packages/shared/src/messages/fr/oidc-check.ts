// French (fr) texts of ../oidc-check.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { OIDC_CHECK } from "../oidc-check.ts";

export default overlay<typeof OIDC_CHECK>()({
  configProblems: "paramètres manquants ou non valides : {problems}",
  configProblem: "{key} : {message}",
  configComplete: "les paramètres sont complets",
  metadataReceived: "métadonnées reçues : {url}",
  failure: "{message}. {detail}",
  issuerMatches: "l’émetteur correspond : {issuer}",
  endpointsOk: "la page de connexion, l’échange du code et les clés utilisent HTTPS sur l’hôte de l’émetteur ; PKCE S256{pkceNote} ; secret du client : {method}",
  pkceNotAdvertised: " (non annoncé ; le fournisseur d’identité doit le prendre en charge)",
  signingKeys: "clés de signature : {n} ({algs})",
  noSigningKeys: "JWKS ne contient aucune clé de signature RSA ou EC",
  redirectMissing: "l’adresse de retour est absente (…{path}). Elle doit aussi être définie dans le client chez le fournisseur d’identité",
  redirectHttp: "l’adresse de retour utilise HTTP, accepté à titre d’exception : {uri}. Elle doit figurer parmi les URI de redirection du client chez le fournisseur d’identité (dans Keycloak : Valid redirect URIs)",
  redirectOk: "adresse de retour : {uri}. Utilisez la même adresse dans les Valid redirect URIs du client",
  clientOk: "client {client} : le secret est défini (vérifié à la première connexion, car la vérification du fournisseur n’émet aucun jeton)",
  clientNoSecret: "le secret du client est absent",
  groupsBare: "les groupes d’accès sans chemin ({groups}) correspondent aussi à un groupe imbriqué du même nom. Demandez à l’équipe IAM de configurer le mapper Group Membership du client avec le chemin complet (full.path), puis indiquez /{first}",
  groupsOk: "les groupes d’accès utilisent des chemins complets : {groups}",
});
