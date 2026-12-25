// Typed client of the panel's calls on one colleague's external access (administrator listener).
import "server-only";
import { gw, tryGw } from "./api";
import { personLinkRevokePath, personPath, PERSON_ALLOW_AGAIN_STEP, type ExternalStatusView } from "./external-access";

/** Answer of a switch-off or of "allow again": whether the call changed the state; or an approval request. */
export type PersonAccessAnswer = { disabled?: boolean; enabled?: boolean } | null;

export const disablePerson = (id: string): Promise<PersonAccessAnswer> => gw<PersonAccessAnswer>(personPath(id, "disable"), { method: "POST", body: {} });
/** Undoes an administrator's switch-off. Needs a personal administrator session (403 human_session_required otherwise). */
export const allowPersonAgain = (id: string): Promise<PersonAccessAnswer> => gw<PersonAccessAnswer>(personPath(id, PERSON_ALLOW_AGAIN_STEP), { method: "POST", body: {} });

/** Answer of the revocation of a personal link: how many connections made through it were disconnected. */
export type PersonLinkRevokeAnswer = { revoked?: boolean; revoked_connections?: number } | null;
/** Revokes a colleague's live personal link with everything made through it. Needs a personal administrator session (403
 *  human_session_required otherwise); 404 — there is no live link (any more). */
export const revokePersonLink = (id: string): Promise<PersonLinkRevokeAnswer> => gw<PersonLinkRevokeAnswer>(personLinkRevokePath(id), { method: "POST", body: {} });

/** The panel's status of sign-in from outside, read once inside one branch of an action's answer (never from the form);
 *  null when it cannot be read — the caller then answers as in an installation with a directory. */
export async function externalStatusNow(): Promise<ExternalStatusView | null> {
  const r = await tryGw<ExternalStatusView>("/api/v1/admin/external/status");
  return r?.ok && r.data && typeof r.data === "object" ? r.data : null;
}

/** The core's own text of a refusal `human_session_required` while the rule in force is "local" — it names that rule and
 *  the server command. One status read, made in the refusal branch only; null under the rule "sso", on a failed read,
 *  without the field, or when the core sent no text: the caller then shows the page's own sentence. */
export async function localRuleRefusal(message: unknown): Promise<string | null> {
  if (typeof message !== "string" || !message.trim()) return null;
  return (await externalStatusNow())?.personal_rule === "local" ? message : null;
}
