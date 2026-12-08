"use client";
// "Your sign-in for agents": the login to type and the password for agents, hidden until the person presses "Show". The
// value comes only as the answer of that click (or of "Make a new password", after its confirmation) and lives only in
// this component's state: never in the page's first HTML, a cache, a cookie, an address, browser storage, a data
// attribute or a later request. "Hide", a reload or leaving the page drops it. Without JavaScript the buttons stay
// disabled, so no plain form post can bring a value into the page.
import { useEffect, useRef, useState, useTransition } from "react";
import { ResultBox } from "@/components/action-form";
import { ConfirmDialog, type ConfirmSpec } from "@/components/confirm-dialog";
import { LocalTime } from "@/components/local-time";
import { rich } from "@/i18n/rich";
import type { AgentPasswordAnswer } from "@/lib/agent-password";
import { outsideText as T } from "@/messages/ws-connect";
import { renewAgentPasswordCall, revealAgentPasswordCall } from "./agent-password-actions";
import { CopyButton } from "./copy-button";

/** The dots in the place of the hidden password (no letters: nothing to read or translate). */
const MASK = "•••••-•••••-•••••-•••••";

interface Shown { password: string; createdAt: string | null; disconnected: number | null }

export function AgentPasswordBlock({ login, exists, createdAt }: { login: string; exists: boolean; createdAt: string | null }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [refusal, setRefusal] = useState<AgentPasswordAnswer | null>(null);
  const [busy, setBusy] = useState<"reveal" | "renew" | null>(null);
  const [asking, setAsking] = useState<ConfirmSpec | null>(null);
  const [live, setLive] = useState(false);
  const [, start] = useTransition();
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; setLive(true); return () => { mounted.current = false; }; }, []);

  const run = (what: "reveal" | "renew") => {
    setShown(null); setRefusal(null); setBusy(what);
    start(async () => {
      let res: AgentPasswordAnswer | null = null;
      try {
        res = await (what === "reveal" ? revealAgentPasswordCall() : renewAgentPasswordCall());
      } catch {
        // a thrown server error ends in the page's own refusal below, never in the error boundary
        res = null;
      } finally {
        if (mounted.current) {
          setBusy(null);
          if (res?.ok && res.password) setShown({ password: res.password, createdAt: res.createdAt ?? null, disconnected: what === "renew" ? res.disconnected ?? 0 : null });
          else setRefusal(res ?? { ok: false, message: T.apNotShown });
        }
      }
    });
  };
  const renewSpec: ConfirmSpec = { question: T.apRenewQuestion, change: T.apRenewChange, verb: T.apRenew, danger: true };
  const made = shown?.createdAt ?? (exists ? createdAt : null);

  return (
    <div className="ap-block">
      <p className="cn-sub">{T.apLead}</p>
      <dl className="kv ap-fields">
        <dt>{T.apLogin}</dt>
        <dd>
          <code className="code">{login}</code>{" "}
          <CopyButton text={login} label={T.apLogin} quiet>{T.apCopyLogin}</CopyButton>
          <div className="hint">{T.apLoginNote}</div>
        </dd>
        <dt>{T.apPassword}</dt>
        <dd>
          {shown ? (
            <>
              <code className="code ap-value">{shown.password}</code>{" "}
              <CopyButton text={shown.password} label={T.apPassword} quiet>{T.apCopyPassword}</CopyButton>{" "}
              <button type="button" className="btn" onClick={() => setShown(null)}>{T.apHide}</button>
            </>
          ) : (
            <>
              <code className="code ap-mask" aria-label={T.apHidden}>{MASK}</code>{" "}
              <button type="button" className="btn primary" disabled={!live || busy !== null} onClick={() => run("reveal")}>
                {busy === "reveal" ? T.apShowing : T.apShow}
              </button>
            </>
          )}
          <div className="hint">
            {made ? rich(T.apMadeAt, null, { value1: <LocalTime iso={made} /> }) : exists ? null : T.apNotMadeYet}
          </div>
        </dd>
      </dl>
      {shown && shown.disconnected !== null ? <p role="status">{T.apDisconnected(shown.disconnected)}</p> : null}
      <p className="cn-note">{T.apOnlyHere}</p>
      {refusal ? <ResultBox state={{ ...refusal, at: 0 }} /> : null}
      {exists || shown ? (
        <div className="form-actions">
          <button type="button" className="btn danger" disabled={!live || busy !== null} onClick={() => setAsking(renewSpec)}>
            {busy === "renew" ? T.apRenewing : T.apRenew}
          </button>
        </div>
      ) : null}
      <ConfirmDialog spec={asking} onCancel={() => setAsking(null)} onConfirm={() => { setAsking(null); run("renew"); }} />
    </div>
  );
}
