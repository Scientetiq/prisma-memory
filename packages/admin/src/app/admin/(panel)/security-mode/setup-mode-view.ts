import { SETUP_MODE_TEXT } from "../../../../messages/panel-setup-mode";

/** GET /api/v1/admin/setup-mode. */
export interface SetupModeState {
  open: boolean;
  until: string | null;
  opened_at: string | null;
  opened_by: { kind: "first_run" | "person"; login: string | null } | null;
  closed_at: string | null;
  closed_by: { kind: string; login: string | null } | null;
  available: boolean;
}

export const SETUP_MODE_HOURS_DEFAULT = 4;
export const SETUP_MODE_HOURS_MAX = 72;

/** The hours field of the form: a whole number from 1 to 72, or null. */
export function setupModeHours(raw: unknown): number | null {
  const text = String(raw ?? "").trim();
  if (!/^\d{1,2}$/.test(text)) return null;
  const n = Number(text);
  return n >= 1 && n <= SETUP_MODE_HOURS_MAX ? n : null;
}

/** Who opened it, in words. */
export function openedByText(s: Pick<SetupModeState, "opened_by">): string | null {
  if (!s.opened_by) return null;
  return s.opened_by.kind === "first_run" ? SETUP_MODE_TEXT.byFirstRun : SETUP_MODE_TEXT.byPerson(s.opened_by.login ?? "—");
}

/** Who or what closed it, in words. */
export function closedByText(s: Pick<SetupModeState, "closed_by">): string | null {
  if (!s.closed_by) return null;
  const kind = SETUP_MODE_TEXT.closedKinds[s.closed_by.kind] ?? s.closed_by.kind;
  return s.closed_by.login ? `${kind} (${s.closed_by.login})` : kind;
}
