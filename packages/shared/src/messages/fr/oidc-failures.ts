// French (fr) texts of ../oidc-failures.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { OIDC_FAILURES } from "../oidc-failures.ts";

export default overlay<typeof OIDC_FAILURES>()({
  oidc_disabled: "La connexion via le fournisseur d’identité est désactivée. L’équipe d’administration de la mémoire peut l’activer dans « Authentification unique » de la console d’administration",
  oidc_not_configured: "La configuration de la connexion via le fournisseur d’identité est incomplète. L’équipe d’administration peut la terminer dans « Authentification unique » de la console d’administration",
  oidc_dns_failed: "Le serveur de la mémoire ne peut pas résoudre le nom d’hôte du fournisseur d’identité. Vérifiez l’adresse de l’émetteur et le DNS du serveur de la mémoire",
  oidc_unreachable: "Le serveur de la mémoire ne peut pas joindre le fournisseur d’identité. Vérifiez l’adresse de l’émetteur et l’accès réseau depuis le serveur de la mémoire (port 443)",
  oidc_tls_failed: "Impossible d’établir une connexion sécurisée avec le fournisseur d’identité. Vérifiez le certificat racine dans « Authentification unique »",
  oidc_timeout: "Le fournisseur d’identité n’a pas répondu à temps. Vérifiez sa disponibilité et le délai dans « Authentification unique »",
  oidc_bad_response: "Le fournisseur d’identité n’a pas renvoyé de réponse OpenID Connect valide. Vérifiez l’adresse de l’émetteur (dans Keycloak : …/realms/ suivi du nom du realm)",
  oidc_address_blocked: "Une règle réseau du serveur de la mémoire bloque l’adresse du fournisseur d’identité. Vérifiez « Réseaux privés du fournisseur » dans « Authentification unique »",
  oidc_discovery_invalid: "Les métadonnées du fournisseur d’identité ne sont pas valides pour la connexion. Consultez « Vérifier le fournisseur » dans « Authentification unique »",
  oidc_client_rejected: "Le fournisseur d’identité a refusé le client de la mémoire. Vérifiez le Client ID et le secret du client dans « Authentification unique »",
  oidc_code_invalid: "La connexion n’a pas abouti. Le code de connexion a expiré ou a déjà été utilisé. Recommencez",
  oidc_token_invalid: "Le fournisseur d’identité a renvoyé un jeton qui n’a pas passé la validation. La connexion a été refusée",
  oidc_claim_missing: "Le jeton du fournisseur d’identité ne contient pas une revendication obligatoire. Vérifiez les revendications émises par le client (LDAP_ID, email, groups) et leurs noms dans « Authentification unique »",
  oidc_claim_invalid: "Les données de compte du fournisseur d’identité contiennent des caractères non valides. Contactez l’équipe d’administration de la mémoire",
  oidc_state_invalid: "La tentative de connexion a expiré ou a déjà abouti. Recommencez",
  oidc_provider_error: "Le fournisseur d’identité n’a pas pu terminer la connexion",
  oidc_rate_limited: "Trop de tentatives de connexion via le fournisseur d’identité. Patientez une minute",
  oidc_request_invalid: "La réponse de connexion du fournisseur d’identité a un format non valide. Recommencez",
  oidc_internal: "La connexion via le fournisseur d’identité a échoué à cause d’une erreur interne de la mémoire. Réessayez ou connectez-vous avec votre nom d’utilisateur et votre mot de passe",
});
