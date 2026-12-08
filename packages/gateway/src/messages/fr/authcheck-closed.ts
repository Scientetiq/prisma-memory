// French (fr) texts of ../authcheck-closed.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { AUTHCHECK_CLOSED } from "../authcheck-closed.ts";

export default overlay<typeof AUTHCHECK_CLOSED>()({
  threshold_unknown: "le seuil de verrouillage AD n’est pas défini (edge.ad_lockout_threshold). Les mots de passe de connexion depuis l’extérieur ne sont pas vérifiés",
  window_unknown: "la fenêtre du compteur d’échecs de mot de passe AD n’est pas définie (edge.ad_lockout_window_min)",
  pdc_unset: "le contrôleur de domaine principal n’est pas défini (edge.ad_pdc)",
  pdc_unreachable: "le contrôleur de domaine principal ne répond pas",
  counter_unreadable: "le compteur de mots de passe incorrects de l’annuaire est illisible",
  pso_unreadable: "la politique de mots de passe (PSO) n’a pas pu être lue dans l’annuaire",
  tls_none: "il n’y a pas de connexion sécurisée à l’annuaire",
  no_keys: "le service de vérification de connexion n’a pas les clés de demande ou les clés de signature du périmètre externe",
  anchors_invalid: "les ancres du périmètre externe n’ont pas passé la validation",
  login_disabled: "la connexion depuis l’extérieur est désactivée (edge.login_enabled)",
  settings_invalid: "les paramètres du service de vérification de connexion sont corrompus",
  groups_unreadable: "les groupes de connexion et d’exclusion sont illisibles dans l’annuaire",
  pdc_not_emulator: "edge.ad_pdc est absent de ldap.servers, n’est pas l’émulateur PDC ou son rôle est illisible",
  closed: "le service de vérification de connexion est bloqué pour une raison que la passerelle ne connaît pas",
});
