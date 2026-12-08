// Audit labels in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const auditText: Messages<typeof en.auditText> = {
  workspace: "el portal",
  adminPanel: "panel de administración",
  yes: "sí",
  no: "no",
  theMemoryAdministratorBecameTheCustodian: (value1: string | number): string => `${value1}. La administración de la memoria asumió la custodia`,
  overS: (value1: string | number): string => `más de ${value1} s`,
  overMin: (value1: string | number): string => `más de ${value1} min`,
  overH: (value1: string | number): string => `más de ${value1} h`,
};

export const AUDIT_TIER_TITLES: Messages<typeof en.AUDIT_TIER_TITLES> = { T0: "clave de servicio", T1: "clave externa de confianza", T2: "clave personal" };

export const DETAIL_LABELS: Messages<typeof en.DETAIL_LABELS> = {
  tool: "herramienta", reason: "motivo", result: "resultado", method: "petición", session: "sesión del portal", session_id: "sesión",
  limit: "cantidad solicitada", excluded: "exclusiones", rerank: "modelo de reordenación", rerank_failed: "error en el modelo de reordenación", archive: "archivo",
  search_id: "búsqueda", rank: "posición en la búsqueda", request_id: "petición", author: "autoría", source: "fuente", server: "servidor del directorio",
  matched_by: "criterio de coincidencia", keys: "ajustes", ok: "éxito", failed: "con error", failed_steps: "pasos con error", via: "vía",
  to: "destino", code: "código", stage: "etapa", login: "nombre de usuario", person: "persona", records: "registros", affected: "con cambios",
  batch: "lote", action: "acción", filter: "filtro", reset: "restablecimiento", waiting: "en espera del modelo", kicked: "en cola",
  queued: "en cola", mail_id: "correo", host: "servidor", port: "puerto", security: "cifrado", latency_ms: "tiempo de respuesta, ms",
  closed: "cerrado", record_id: "registro", move_id: "traslado", new_move_id: "nuevo traslado", reason_code: "motivo de la petición",
  by_operator: "custodia a cargo de la administración de la memoria", manager_login: "jefatura según la tabla organizativa", renamed: "correo electrónico asignado a",
};

/** Reasons for ending custody, changing custodians and returning meetings. */
export const OP_REASON_TITLES: Messages<typeof en.OP_REASON_TITLES> = {
  custody_end: { reactivated: "se reactivó la cuenta de la persona", deleted: "registros personales eliminados al vencer el plazo", policy: "según la configuración", orphan: "según la configuración" },

  // A corrected department head differs from a policy recalculation.
  custody_change: { correction: "jefatura corregida en la tabla organizativa", custodian_dismissed: "la persona depositaria anterior dejó la empresa" },
  organizer_return: { reactivated: "quien organizó la reunión volvió a la empresa", wait: "según lo configurado por la administración" },
};
