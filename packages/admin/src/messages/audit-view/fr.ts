// The audit log view labels in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const auditText: Messages<typeof en.auditText> = {
  workspace: "portail",
  adminPanel: "console d’administration",
  yes: "oui",
  no: "non",
  theMemoryAdministratorBecameTheCustodian: (value1: string | number): string => `${value1} : une personne de l’équipe d’administration est devenue dépositaire`,
  overS: (value1: string | number): string => `en ${value1} s`,
  overMin: (value1: string | number): string => `en ${value1} min`,
  overH: (value1: string | number): string => `en ${value1} h`,
};

export const AUDIT_TIER_TITLES: Messages<typeof en.AUDIT_TIER_TITLES> = { T0: "clé de service", T1: "clé externe de confiance", T2: "clé personnelle" };

export const DETAIL_LABELS: Messages<typeof en.DETAIL_LABELS> = {
  tool: "outil", reason: "motif", result: "résultat", method: "requête", session: "session du portail", session_id: "session",
  limit: "nombre demandé", excluded: "exclus", rerank: "modèle de reclassement", rerank_failed: "échec du reclassement", archive: "archive",
  search_id: "recherche", rank: "rang dans la recherche", request_id: "requête", author: "créé par", source: "source", server: "serveur de l’annuaire",
  matched_by: "trouvé par", keys: "paramètres", ok: "réussi", failed: "échoué", failed_steps: "étapes en échec", via: "via",
  to: "destinataire", code: "code", stage: "étape", login: "identifiant", person: "personne", records: "fiches", affected: "concernées",
  batch: "lot", action: "action", filter: "filtre", reset: "réinitialisation", waiting: "en attente du modèle", kicked: "mis en file",
  queued: "en file d’attente", mail_id: "e-mail", host: "serveur", port: "port", security: "chiffrement", latency_ms: "temps de réponse, ms",
  closed: "fermées", record_id: "fiche", move_id: "déplacement", new_move_id: "nouveau déplacement", reason_code: "motif de la demande",
  by_operator: "dépositaire : équipe d’administration", manager_login: "responsable d’après l’organigramme", renamed: "e-mail attribué à",
};

/** Reasons for ending custody, changing custodians and returning meetings. */
export const OP_REASON_TITLES: Messages<typeof en.OP_REASON_TITLES> = {
  custody_end: { reactivated: "personne réactivée", deleted: "fiches personnelles supprimées à l’échéance", policy: "selon les paramètres", orphan: "selon les paramètres" },

  // A corrected department head is distinct from a policy recalculation.
  custody_change: { correction: "responsable corrigé dans l’organigramme", custodian_dismissed: "dépositaire précédent parti" },
  organizer_return: { reactivated: "la personne qui organise est revenue dans l’entreprise", wait: "configuré par l’équipe d’administration" },
};
