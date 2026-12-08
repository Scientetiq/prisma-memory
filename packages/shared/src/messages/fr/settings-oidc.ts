// French (fr) texts of ../settings-oidc.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-oidc.ts";

export default overlay<typeof M>()({
  enabled: "Connexion au portail par le fournisseur d’identité (OpenID Connect), la seconde voie après l’annuaire. À activer quand l’émetteur, le client, le secret, l’adresse de redirection et le groupe d’accès sont définis ; lancez d’abord « Vérifier le fournisseur »",
  issuer: "Émetteur : l’adresse HTTPS du fournisseur (pour Keycloak, l’adresse du realm) : https://auth.example.com/realms/main. Les métadonnées sont lues depuis …/.well-known/openid-configuration ; l’émetteur qu’elles contiennent et celui des jetons doivent être égaux à cette adresse",
  client_id: "Client ID du client confidentiel du portail chez le fournisseur. Vide par défaut : un nom d’exemple ne devient pas une valeur fonctionnelle",
  client_secret: "Secret du client : stocké chiffré, jamais renvoyé à la console, envoyé uniquement au fournisseur lors de l’échange du code",
  redirect_uri: "Adresse de redirection : http(s)://adresse-du-portail/auth/oidc/callback, par exemple https://memory.example.com/auth/oidc/callback. La même adresse va dans les URI de redirection valides du client",
  scopes: "Portées séparées par des espaces ; openid est obligatoire",
  ca_cert: "Certificat racine du fournisseur (PEM, une chaîne convient) quand son certificat est émis par une autorité interne. Vide : la liste de racines intégrée de Node.js",
  login_groups: "Groupes d’accès dans la revendication groups (le mapper Group Membership de Keycloak) : un nom de groupe, sensible à la casse (Memory-Users correspond aussi à /Memory-Users), ou un chemin complet. Sans groupe, personne ne se connecte ; un groupe donne la connexion seulement : les rôles sont attribués par l’équipe d’administration",
  claims: "Noms des revendications : identifiant stable (LDAP_ID : objectGUID de l’annuaire, le lien avec la fiche de la personne et avec la connexion par l’annuaire), e-mail (l’identifiant dans la mémoire), vérification de l’e-mail, nom complet, département, numéro de salarié, groupes, nom de connexion, prénom (la façon dont le portail s’adresse à la personne ; actualisé à chaque connexion)",
  timeout_sec: "Délai d’une requête vers le fournisseur, en secondes (1–60) : métadonnées, clés, échange du code",
  private_networks: "Réseaux privés du fournisseur : IP ou CIDR séparés par des espaces ou des retours à la ligne. Une adresse privée hors de la liste est bloquée ; vide : toutes les adresses privées sont bloquées. Les adresses loopback, link-local et de métadonnées cloud sont toujours interdites. Une seule règle pour la connexion au portail et pour OAuth MCP",
});
