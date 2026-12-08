// What follows a pause set by a call from outside (contracts/edge/calls.md 13.2, step 3): the mail `external_paused` to the
// person (with its banner in the workplace) and the alert `edge_calls_account_paused` (high), which the alert mailer sends to
// the administrators. Both are best effort: the pause itself is already committed and refuses every call.
import { log, logText, raiseAlert } from "@memory/shared";
import { noticeTime, queueExternalNotice } from "@memory/shared/external-notices";
import { trInstance } from "@memory/i18n/context";
import type { App } from "../context.ts";
import { ALERT } from "../messages/alerts.ts";

export async function pausedNow(app: App, personId: string, connectionId: string, callId: string): Promise<void> {
  const time = noticeTime(new Date());
  await queueExternalNotice(app.db.control, personId, "external_paused", { time }, { dedupeKey: `external_paused:${personId}:${callId}` })
    .catch((e) => log.error("edge_call_pause_notice_failed", { call_id: callId, error: (logText(e, "message") ?? "").slice(0, 200) }));
  await raiseAlert({ control: app.db.control, audit: app.db.audit }, { instanceId: app.instanceId, level: "high", code: "edge_calls_account_paused",
    summary: trInstance(ALERT.edgeCallsAccountPaused), details: { person_id: personId, connection_id: connectionId, call_id: callId },
    dedupeKey: `edge_calls_account_paused:${personId}:${callId}` });
}
