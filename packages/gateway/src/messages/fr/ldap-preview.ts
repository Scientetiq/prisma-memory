// French (fr) texts of ../ldap-preview.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { LDAP_PREVIEW } from "../ldap-preview.ts";

export default overlay<typeof LDAP_PREVIEW>()({
  attribute_missing: "{failure} (objectGUID ne fait pas 16 octets)",
  guid_conflict: "La connexion sera refusée : le profil portant cette adresse e-mail ou ce matricule est déjà lié à un autre compte de l’annuaire (un autre objectGUID lié par une connexion ou par le tableau de l’organisation). Une correspondance ne change pas le lien",
  guid_link_unconfirmed: "La connexion sera refusée : le lien entre cet objectGUID et le profil n’est pas confirmé (provisoire d’après le tableau de l’organisation, ou désactivé), et le matricule et l’adresse e-mail de l’annuaire désignent une autre personne",
  rights_base: "membre du personnel : son espace personnel, « Connaissances de l’entreprise », ses équipes et l’espace de son département (d’après le tableau de l’organisation)",
  rights_note: "le profil est créé à la première connexion ; l’équipe d’administration de la mémoire attribue les rôles",
  own_only: "Vous ne pouvez tester la connexion qu’avec votre propre compte ou un identifiant de test (domaine .test ou corp.test). La console d’administration ne vérifie pas le mot de passe d’une autre personne",
  empty_password: "Un mot de passe vide ne sera pas vérifié, car l’annuaire l’accepterait comme une connexion anonyme",
  domain_not_allowed: "Le domaine « {domain} » est hors de ldap.domains",
  ambiguous: "Le filtre a trouvé plus d’une correspondance. La connexion serait refusée avant la vérification du mot de passe",
  not_found: "Le filtre n’a trouvé aucune entrée",
  bad_password: "L’annuaire a rejeté le mot de passe (la personne verrait « Identifiant ou mot de passe incorrect »)",
});
