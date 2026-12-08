// Texts of the memory export. What people read in the workspace or in an archive (the README, the note of an incomplete
// archive, the refusals of the export routes) is the table messages/export.ts, rendered in the language of the request
// (the installation's outside one). The command-line output of the server operator's whole-instance export is
// ./job-messages.ts: terminal output, English like the installer's.
import { t, type Message } from "@memory/i18n";
import { currentLocale } from "@memory/i18n/context";
import { EXPORT_TEXT } from "../messages/export.ts";
import { EXPORT_JOB_MESSAGES } from "./job-messages.ts";

export { EXPORT_JOB_MESSAGES };

const PEOPLE = {
  "export.readme": "readme", "export.incomplete": "incomplete", "export.disabled": "disabled", "export.human_only": "humanOnly",
  "export.role_owner": "roleOwner", "export.role_member": "roleMember", "export.personal_owner": "personalOwner",
  "export.daily_limit": "dailyLimit", "export.busy_person": "busyPerson", "export.busy_total": "busyTotal",
  "export.audit_unavailable": "auditUnavailable",
} as const satisfies Record<string, keyof typeof EXPORT_TEXT>;

export type ExportMessageId = keyof typeof PEOPLE | keyof typeof EXPORT_JOB_MESSAGES;

/** A message with its {name} placeholders filled in. */
export function exportMessage(id: ExportMessageId, vars: Record<string, string | number> = {}): string {
  if (Object.hasOwn(PEOPLE, id)) {
    return t(currentLocale(), EXPORT_TEXT[PEOPLE[id as keyof typeof PEOPLE]] as unknown as Message<Record<string, string | number>>, vars);
  }
  return EXPORT_JOB_MESSAGES[id as keyof typeof EXPORT_JOB_MESSAGES].replace(/\{([a-z_]+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
