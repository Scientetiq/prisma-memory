"use server";
import { headers } from "next/headers";
import { refresh } from "next/cache";
import { failState, okState, type ActionState } from "@/lib/action-state";
import { endedState } from "@/lib/action-ended";
import { enableRefusal } from "@/lib/external-access";
import { isLinkUrl } from "@/lib/links";
import { issueMyLink, reissueMyLink } from "@/lib/links-api";
import { meGw } from "@/lib/me-api";
import { invalidateExternal } from "@/lib/nav";
import { PREVIEW_TEXT } from "@/lib/preview";
import { actionSession } from "@/lib/user-session";
import { clientHeaders } from "@/lib/workplace-login";
import { LINK_TEXT } from "@/messages/links";
import { WS_EXTERNAL_MESSAGES } from "@/messages/ws-external";
import { factorGateClosed, knownFactor, type FactorState } from "./factor/texts";

async function human(): Promise<{ key: string } | ActionState> {
  const session = await actionSession(); if ("ok" in session) return session;
  if (session.preview) return failState(PREVIEW_TEXT.previewDenied, { lines: [PREVIEW_TEXT.previewDeniedHint] });
  return { key: session.key };
}

export async function enableExternalAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const s = await human(); if (!s || "ok" in s) return s;
  const res = await meGw<{ enabled: boolean; first_confirm: string | null }>(s.key, "/api/v1/me/external/enable",
    { method: "POST", body: {}, headers: clientHeaders(await headers()) });
  invalidateExternal(s.key);
  if (!res.ok) {
    const ended = await endedState(res); if (ended) return ended;
    const r = enableRefusal(res);
    refresh();
    return failState(r.message, { lines: r.lines, ...(r.link ? { link: r.link } : {}) });
  }
  refresh();
  return okState(WS_EXTERNAL_MESSAGES.externalAccessEnabled, { lines: [WS_EXTERNAL_MESSAGES.connectAnAppBelowYou] });
}

/** Issues the person's link ("issue") or replaces it ("reissue"). Called directly by the link holder of the page with the
 *  mode only; the clear link goes back once, in this answer, and is kept only in the memory of the holder that shows it:
 *  no cookie, no address, no log line, no error text, no form state that travels back. */
export async function linkCall(mode: "issue" | "reissue"): Promise<ActionState> {
  if (mode !== "issue" && mode !== "reissue") return failState(LINK_TEXT.linkNotIssued);
  const s = await human(); if (!s || "ok" in s) return s;
  // the second-factor gate of the page holds here too: with the factor required and not set up, or its state unknown,
  // no link is issued — setting up the factor is the only way on
  const factor = await meGw<FactorState>(s.key, "/api/v1/me/external/factor");
  if (!factor.ok) {
    const ended = await endedState(factor); if (ended) return ended;
  }
  if (!factor.ok || factorGateClosed(factor.data)) {
    return failState(LINK_TEXT.linkNotIssued, { lines: [factor.ok && knownFactor(factor.data) ? LINK_TEXT.factorFirstTitle : LINK_TEXT.factorUnknown] });
  }
  const reissue = mode === "reissue";
  const res = reissue ? await reissueMyLink(s.key) : await issueMyLink(s.key);
  invalidateExternal(s.key);
  if (!res.ok) {
    const ended = await endedState(res); if (ended) return ended;
    refresh();
    if (res.code === "link_exists") return failState(LINK_TEXT.linkExists);
    return failState(LINK_TEXT.linkNotIssued, { lines: [res.message] });
  }
  refresh();
  const url = res.data?.url;
  const dropped = reissue && typeof res.data?.revoked_connections === "number" ? res.data.revoked_connections : 0;
  const lines = dropped > 0 ? [LINK_TEXT.programsDisconnected(dropped)] : [];
  if (!isLinkUrl(url, "personal")) return failState(LINK_TEXT.issuedNotShown, { lines: [...lines, LINK_TEXT.issueAnotherOne] });
  return okState(reissue ? LINK_TEXT.newLinkReady : LINK_TEXT.linkReady, {
    lines,
    secret: { label: LINK_TEXT.secretLabel, value: url, warning: LINK_TEXT.secretWarning },
  });
}

export async function disableExternalAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const s = await human(); if (!s || "ok" in s) return s;
  const res = await meGw<{ disabled: boolean }>(s.key, "/api/v1/me/external/disable", { method: "POST", body: {} });
  invalidateExternal(s.key);
  if (!res.ok) return (await endedState(res)) ?? failState(res.message);
  refresh();
  return okState(res.data.disabled ? WS_EXTERNAL_MESSAGES.externalAccessDisabled : WS_EXTERNAL_MESSAGES.externalAccessWasAlreadyDisabled,
    { lines: res.data.disabled ? [WS_EXTERNAL_MESSAGES.allExternalConnectionsHaveStopped] : [] });
}

export async function revokeAllExternalAction(_prev: ActionState, _formData: FormData): Promise<ActionState> {
  const s = await human(); if (!s || "ok" in s) return s;
  const res = await meGw<{ revoked: number }>(s.key, "/api/v1/me/external/revoke-all", { method: "POST", body: {} });
  invalidateExternal(s.key);
  if (!res.ok) return (await endedState(res)) ?? failState(res.message);
  refresh();
  return okState(res.data.revoked ? WS_EXTERNAL_MESSAGES.connectionsDisconnected(res.data.revoked) : WS_EXTERNAL_MESSAGES.thereWereNoActiveExternal,
    { lines: [WS_EXTERNAL_MESSAGES.externalAccessIsStillEnabled] });
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function seenExternalNoticesAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const s = await human(); if (!s || "ok" in s) return s;
  const ids = [...new Set(formData.getAll("id").map(String).filter((x) => UUID_RE.test(x)))].slice(0, 50);
  if (!ids.length) return failState(WS_EXTERNAL_MESSAGES.noNotices);
  const res = await meGw<{ seen: number }>(s.key, "/api/v1/me/external/notices/seen", { method: "POST", body: { ids } });
  invalidateExternal(s.key);
  if (!res.ok) return (await endedState(res)) ?? failState(res.message);
  refresh();
  return okState(WS_EXTERNAL_MESSAGES.markedAsSeen);
}
