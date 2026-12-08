// French (fr) texts of ../settings-oauth.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-oauth.ts";

export default overlay<typeof M>()({
  enabled: "Connexion des agents MCP par le navigateur avec un fournisseur d’identité externe (OpenID Connect) ; à activer une fois configurés les clients publics du fournisseur et l’adresse HTTPS de la ressource",
  issuer: "Émetteur du fournisseur en HTTPS, correspondance exacte avec iss du jeton d’accès ; distinct du client confidentiel du portail",
  resource_url: "URL HTTPS canonique de la ressource avec le chemin /mcp, égale à aud du jeton ; HTTP n’est autorisé que sur le loopback, pour les tests. Quand access.cloud_agent_base_url est définie : exactement <cette adresse>/mcp. Une modification révoque toutes les connexions : les personnes se reconnectent",
  ca_cert: "PEM de l’autorité racine du fournisseur ; vide : les racines du système. C’est un certificat, pas un secret",
  allowed_clients: "azp autorisés → application : codex, claude_code, cursor, cloud_other. Les clients inconnus et script sont refusés",
  scope: "Portée requise du jeton d’accès : mcp:memory ; offline_access n’est pas publié dans les métadonnées de la ressource",
  timeout_sec: "Délai de chargement des métadonnées et du JWKS du fournisseur, 1–60 secondes ; les redirections ne sont pas suivies",
  connection_days: "Durée de vie d’une connexion à partir de la première connexion, 1–90 jours ; un renouvellement ne la prolonge pas, un avertissement arrive 14 jours avant la fin",
});
