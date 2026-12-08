// French (fr) texts of ../ldap-check.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_CHECK } from "../ldap-check.ts";

export default overlay<typeof LDAP_CHECK>()({
  config_incomplete: "les paramètres sont incomplets ou contiennent des erreurs",
  config_complete: "les paramètres sont complets",
  config_disabled: "les paramètres sont complets, mais la connexion par l’annuaire est désactivée (ldap.enabled)",
  tls_plain: "sans chiffrement, les mots de passe circulent en clair sur le réseau (la prise en compte par l’équipe d’administration est enregistrée : ldap.insecure_ack)",
  dns_failed: "{failure}. Résolution impossible : {hosts}",
  dns_ok: "les noms d’hôte des contrôleurs sont résolus depuis le serveur de la mémoire",
  tcp_responding: "répondent : {addresses}",
  tcp_skipped: "{responding} ; ignorés : {addresses}",
  ldaps_ok: "LDAPS : certificat « {subject} » émis par « {issuer} » vérifié ({protocol})",
  tls_failed: "{failure} : {reason}",
  tls_altname: "le certificat est établi pour {names}, et le nom vérifié était « {checked} ». Utilisez un nom de contrôleur figurant dans le certificat ou renseignez « Nom d’hôte du certificat » ({error})",
  tls_untrusted: "le certificat « {subject} » a été émis par « {issuer} », que la mémoire ne reconnaît pas. Collez le certificat racine de l’annuaire dans « Certificat racine de l’annuaire (PEM) » ({error})",
  tls_expired: "le certificat « {subject} » a expiré le {date} ({error})",
  tls_other_names: "d’autres noms",
  starttls_ok: "StartTLS : canal sécurisé établi et certificat vérifié",
  bind_ok: "compte de service accepté ({address})",
  base_dn_ok: "DN de base trouvé : {dn}",
  group_found: "groupe d’accès trouvé : {group}",
  group_many: "Plusieurs groupes correspondent au nom « {group} ». Précisez le DN",
  group_missing: "le groupe d’accès « {group} » est introuvable dans l’annuaire",
  stopped: "connexion du compte de service suspendue après un refus de l’annuaire. Aucune requête n’a été envoyée. La suspension dure {when}",
  stopped_data: "connexion du compte de service suspendue après un refus de l’annuaire (data {subcode}). Aucune requête n’a été envoyée. La suspension dure {when}",
  stopped_until_change: "jusqu’à ce que vous changiez le mot de passe ou le compte dans « Connexion et LDAP »",
  stopped_until_time: "au moins jusqu’à {at} (résolvez le sous-code AD dans l’annuaire)",
});
