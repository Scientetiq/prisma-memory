// Gateway calls of "Make it a meeting" with the person's session key (server side only: the key never reaches the
// browser). The read and the dismissal go through meGw; saving goes through `call` like the version upload
// (versions-api.ts), because the form needs the refusal's top-level `reason` and the consent of `details`.
import "server-only";
import { call, GatewayError, toGatewayError } from "./gateway";
import { meGw, type MeResult } from "./me-api";
import { invalidateNav } from "./nav-cache";
import type { AsMeetingBody, AsMeetingRefusal, AsMeetingResult, AsMeetingView } from "./as-meeting";

const path = (id: string, tail: "as-meeting" | "not-a-meeting"): string => `/api/v1/records/${encodeURIComponent(id)}/${tail}`;

/** The offer and the conversion of a document, or the source document and `untimed` of a meeting. */
export const asMeetingView = (key: string, id: string): Promise<MeResult<AsMeetingView>> => meGw<AsMeetingView>(key, path(id, "as-meeting"));

/** "No, it is a document": the offer is dismissed for this version of the document. */
export const dismissMeetingOffer = (key: string, id: string): Promise<MeResult<{ id: string }>> =>
  meGw<{ id: string }>(key, path(id, "not-a-meeting"), { method: "POST", body: {} });

export type AsMeetingSaved = { ok: true; status: number; data: AsMeetingResult } | ({ ok: false } & AsMeetingRefusal & { retryAfter?: number });

/** Save the document as a meeting. A repeat ("Finish") sends any body: the gateway answers by the recorded state. */
export async function saveAsMeeting(key: string, id: string, body: AsMeetingBody | Record<string, never>): Promise<AsMeetingSaved> {
  let res;
  try {
    res = await call(path(id, "as-meeting"), { method: "POST", token: key, body, timeoutMs: 120_000 });
  } catch (e) {
    if (e instanceof GatewayError) return { ok: false, status: e.status, code: e.code, message: e.message };
    throw e;
  } finally {
    invalidateNav(key);
  }
  if (res.status >= 400) {
    const err = toGatewayError(res.status, res.data);
    const b = res.data as { reason?: unknown; retry_after?: unknown } | null;
    const inDetails = (err.details as { reason?: unknown } | undefined)?.reason;
    const reason = typeof b?.reason === "string" ? b.reason : typeof inDetails === "string" ? inDetails : undefined;
    const retryAfter = res.retryAfter ?? (typeof b?.retry_after === "number" ? b.retry_after : undefined);
    return { ok: false, status: res.status, code: res.status === 429 ? "rate_limited" : err.code, message: err.message,
             ...(reason ? { reason } : {}), ...(err.details !== undefined && err.details !== null ? { details: err.details } : {}),
             ...(retryAfter !== undefined ? { retryAfter } : {}) };
  }
  return { ok: true, status: res.status, data: res.data as AsMeetingResult };
}
