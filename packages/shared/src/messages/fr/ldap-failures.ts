// French (fr) texts of ../ldap-failures.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_FAILURES } from "../ldap-failures.ts";

export default overlay<typeof LDAP_FAILURES>()({
  ldap_disabled: "La connexion par l’annuaire de l’entreprise est désactivée. L’équipe d’administration de la mémoire peut l’activer dans « Connexion et LDAP » de la console d’administration",
  ldap_not_configured: "La connexion par l’annuaire n’est pas entièrement configurée. L’équipe d’administration peut vérifier « Connexion et LDAP » dans la console d’administration",
  ldap_dns_failed: "Le serveur de la mémoire ne peut pas résoudre le nom d’hôte du contrôleur d’annuaire. Saisissez les adresses IP des contrôleurs et le nom de vérification du certificat, ou configurez le DNS sur le serveur de la mémoire",
  ldap_unreachable: "Le serveur de la mémoire ne peut pas joindre les contrôleurs d’annuaire. Vérifiez l’adresse, le port et l’accès réseau depuis le serveur de la mémoire",
  ldap_tls_failed: "Impossible d’établir une connexion sécurisée avec l’annuaire. Vérifiez le mode de chiffrement, le certificat racine et le nom du certificat",
  ldap_service_bind_failed: "L’annuaire a refusé le compte de service de la mémoire. Vérifiez son DN et son mot de passe dans « Connexion et LDAP »",
  ldap_base_dn_invalid: "Le DN de base configuré n’existe pas dans l’annuaire. Vérifiez-le dans « Connexion et LDAP »",
  ldap_search_failed: "L’annuaire n’a pas pu rechercher la personne. Vérifiez le filtre « Qui peut se connecter » et les droits du compte de service",
  ldap_timeout: "L’annuaire n’a pas répondu à temps. Vérifiez la disponibilité des contrôleurs et les délais dans « Connexion et LDAP »",
  ldap_attribute_missing: "L’annuaire n’a pas renvoyé un attribut obligatoire. Vérifiez les noms d’attributs dans « Connexion et LDAP »",
  checkAfterSuspension: "« Vérifier la connexion » ne peut pas être lancé pendant la suspension avant {at}",
  checkDuringSuspension: "pendant la suspension, seule une personne en session personnelle peut utiliser « Vérifier la connexion », au plus une fois toutes les 5 min. Les clés système, les sessions d’outil et les sessions d’urgence ne le peuvent pas",
  detailAndCheck: "{detail} ; {check}",
});
