// Expiry of people's keys (all keys and agent connections last at most 90 days, without
// auto-renewal, a warning 14 days ahead). Personal and extended keys are never issued without expiry; service and system keys
// have none (an administrator revokes them). Keys already issued without expiry got +90 days by migration 05-access-model.sql.
import { invalid } from "@memory/shared";
import type { App } from "./context.ts";
import { workplaceWhere } from "./workplace.ts";
import { ADMIN_REQUEST } from "./messages/admin-requests.ts";
import { tr } from "@memory/i18n/context";

export const PERSON_KEY_MAX_DAYS = 90;
export const KEY_EXPIRY_WARN_DAYS = 14;
const DAY_MS = 86_400_000;

/** The last allowed moment: the end of the day (UTC) in 90 days — a form date ("until that date inclusive") passes whole. */
export function personKeyLimit(now = Date.now()): Date {
  const d = new Date(now + PERSON_KEY_MAX_DAYS * DAY_MS);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
}

/** Expiry of a personal or extended key in a request: required, future, at most 90 days ahead; otherwise invalid_argument. */
export function personKeyExpiry(raw: unknown, now = Date.now()): string {
  if (raw === undefined || raw === null || raw === "")
    throw invalid(tr(ADMIN_REQUEST.expires_at_a_key_for_2, { person_key_max_days: PERSON_KEY_MAX_DAYS }));
  const at = typeof raw === "string" ? new Date(raw).getTime() : Number.NaN;
  if (Number.isNaN(at)) throw invalid(tr(ADMIN_REQUEST.expires_at_not_a_date));
  if (at <= now) throw invalid(tr(ADMIN_REQUEST.expires_at_this_date_has));
  const limit = personKeyLimit(now);
  if (at > limit.getTime())
    throw invalid(tr(ADMIN_REQUEST.expires_at_a_key_for, { person_key_max_days: PERSON_KEY_MAX_DAYS, value: limit.toISOString().slice(0, 10) }),
      { max_days: PERSON_KEY_MAX_DAYS, latest: limit.toISOString() });
  return new Date(at).toISOString();
}

/** Warning of a key's expiry (memory_me, the workplace banner): 14 days ahead or less; otherwise null. where — the page
 *  where the person issues a new key. */
export function keyExpiryWarning(expiresAt: Date | string | null, where: string, now = Date.now()): string | null {
  if (!expiresAt) return null;
  const left = new Date(expiresAt).getTime() - now;
  if (Number.isNaN(left) || left > KEY_EXPIRY_WARN_DAYS * DAY_MS) return null;
  const days = Math.max(0, Math.ceil(left / DAY_MS));
  const date = new Date(expiresAt).toISOString().slice(0, 10);
  return `The key expires on ${date}${days ? ` (in ${days} d)` : " (today)"}; it cannot be extended — the person issues a new key themselves: ${where}`;
}

/** A person's key warning in memory_me: the page "Keys and agents" only, whatever the stored settings of the removed
 *  inside agent sign-ins say. */
export function personKeyWarning(app: App, expiresAt: Date | string | null, now = Date.now()): string | null {
  return keyExpiryWarning(expiresAt, workplaceWhere(app, "/keys", "Keys and agents"), now);
}
