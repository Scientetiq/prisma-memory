// French (fr) texts of ../ldap-test-sign-in.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { LDAP_TEST } from "../ldap-test-sign-in.ts";

export default overlay<typeof LDAP_TEST>()({
  addresses: "adresses joignables : {list}",
  addresses_none: "adresses joignables : aucune",
  service_bind: "compte de service accepté ({server})",
  user_search: "correspondances du filtre : {count}",
  user_search_many: "correspondances du filtre : {count} (une seule correspondance est exigée. La connexion est refusée avant la vérification du mot de passe)",
  user_bind_held: "le mot de passe n’a pas été vérifié, car ce compte de l’annuaire a subi trop d’échecs consécutifs",
  user_bind_rejected: "l’annuaire a rejeté le mot de passe",
  user_bind_rejected_why: "l’annuaire a rejeté le mot de passe : {why}",
  subcode_unknown: "sous-code {code}",
  user_bind_ok: "mot de passe accepté par l’annuaire",
  group_ok: "groupe d’accès : {groups}",
  group_none: "la personne n’appartient à aucun groupe d’accès : la connexion a donc été refusée",
  ad_525: "compte introuvable",
  ad_52e: "mot de passe incorrect",
  ad_530: "connexion bloquée à cette heure",
  ad_531: "connexion bloquée depuis cette machine",
  ad_532: "mot de passe expiré",
  ad_533: "compte désactivé",
  ad_701: "compte expiré",
  ad_773: "changement de mot de passe requis",
  ad_775: "compte verrouillé",
});
