"use client";
// The set-up of the code for agents (QR code and key → first code → recovery codes once), on its own page and inline on
// "Connect an agent". The QR code and the key live only in the state of these forms. On "Connect an agent" the recovery
// codes live in the state of the page's holder (FactorCodesHolder), which the server renders at the same place in every
// branch of the page, as it renders the holder of the person's own link; FactorCodesView shows them where the card
// stands, or where the card would stand when the page cannot be read. The page is drawn again right after the first
// code is accepted, and again by its own refresh; the codes stay on the screen until "Done".
import { useRouter } from "next/navigation";
import { createContext, useActionState, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ResultBox } from "@/components/action-form";
import { Icon } from "@/components/icons";
import { rich } from "@/i18n/rich";
import { SESSION_PLAIN } from "@/lib/login-return";
import { agentCodeText } from "@/messages/ws-connect";
import {
  confirmAgentCodeAction, confirmFactorAction, reissueCodesAction, replaceFactorAction, startAgentCodeAction, startFactorAction,
  type FactorFlow, type FactorFlowState,
} from "./actions";
import { CodesOnce } from "./codes-once";
import { endedLoginHref, WS_EXTERNAL_MESSAGES, type FactorPage } from "./texts";

type FlowAction = (prev: FactorFlow, fd: FormData) => Promise<FactorFlowState>;

const grouped = (s: string): string => s.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

/** Hands an answer that carries recovery codes to the page's holder; null outside a holder. */
const ShowCodes = createContext<((state: FactorFlowState) => void) | null>(null);
/** What the holder keeps: the codes not yet closed, whether "Done" was pressed, and the line shown after it. */
const HeldCodes = createContext<{ codes: FactorFlowState | null; saved: boolean; after: string; done: () => void } | null>(null);

/**
 * The holder of the recovery codes on "Connect an agent". New codes replace whatever it held and are shown until "Done";
 * "Done" forgets them, keeps the line `after` and asks for the page again. A later set (after a reset, in the same page)
 * is shown in the same way.
 */
export function FactorCodesHolder({ after, children }: { after: string; children?: ReactNode }) {
  const router = useRouter();
  const [codes, setCodes] = useState<FactorFlowState | null>(null);
  const [saved, setSaved] = useState(false);
  const show = useCallback((s: FactorFlowState) => { setCodes(s); setSaved(false); }, []);
  const done = useCallback(() => { setCodes(null); setSaved(true); router.refresh(); }, [router]);
  const held = useMemo(() => ({ codes, saved, after, done }), [codes, saved, after, done]);
  return <ShowCodes.Provider value={show}><HeldCodes.Provider value={held}>{children}</HeldCodes.Provider></ShowCodes.Provider>;
}

/** The place of the card: the codes while the holder has them (in the card's frame, with its head), otherwise the line
 *  after "Done" (focused) and the card itself. */
export function FactorCodesView({ children }: { children?: ReactNode }) {
  const held = useContext(HeldCodes);
  if (held?.codes) {
    return (
      <section className="cn-code ok" id="code" aria-labelledby="code-title">
        <div className="cn-code-head">
          <span className="ichip tone-green"><Icon name="shield" /></span>
          <h2 id="code-title">{held.codes.message}</h2>
        </div>
        <CodesOnce codes={held.codes.codes ?? []} lines={held.codes.lines} onDone={held.done} />
      </section>
    );
  }
  return <>{held?.saved ? <AfterLine text={held.after} /> : null}{children}</>;
}

function AfterLine({ text }: { text: string }) {
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => { line.current?.focus(); }, []);
  return <div className="notice ok cn-code-after" role="status" tabIndex={-1} ref={line}><strong>{text}</strong></div>;
}

/** The confirmation, which also hands an answer with recovery codes to the holder (before any new render can drop the form). */
function useConfirm(action: FlowAction): FlowAction {
  const show = useContext(ShowCodes);
  return useCallback(async (prev: FactorFlow, fd: FormData) => {
    const out = await action(prev, fd);
    if (show && out?.ok && out.codes?.length) show(out);
    return out;
  }, [action, show]);
}

/** The next step of a refusal in the card: the fresh sign-in the answer names, or, after an ended session, the sign-in
 *  that returns to this page. */
const cardLink = (state: FactorFlow, page: FactorPage): { href: string; label: string } | undefined => {
  if (!state || state.ok) return undefined;
  if (state.message.includes(SESSION_PLAIN.ended)) return { href: endedLoginHref(page), label: state.link?.label ?? SESSION_PLAIN.login };
  return state.link;
};

/** A refusal in the card of "Connect an agent": one heading line, one paragraph and the next step, in the same tab. */
function CardRefusal({ state, page }: { state: FactorFlow; page: FactorPage }) {
  if (!state || state.ok) return null;
  const link = cardLink(state, page);
  return (
    <div className="result cn-refusal">
      <div className="notice warn" role="alert">
        <p className="cn-refusal-head"><strong>{state.message}</strong></p>
        {state.lines?.length ? <p className="cn-refusal-text">{state.lines.join(" ")}</p> : null}
        {link ? <p className="result-link"><a className="btn primary" href={link.href}>{link.label}</a></p> : null}
      </div>
    </div>
  );
}

export function FactorSetup({ kind, page = "factor", askLabel = true, issuer }: {
  kind: "enroll" | "replace"; page?: FactorPage; askLabel?: boolean; issuer?: string;
}) {
  const card = page === "connect";
  const [start, startAction, starting] = useActionState(kind === "replace" ? replaceFactorAction : card ? startAgentCodeAction : startFactorAction, null as FactorFlow);
  const held = useContext(ShowCodes) !== null;
  const [done, confirmAction, confirming] = useActionState(useConfirm(card ? confirmAgentCodeAction : confirmFactorAction), null as FactorFlow);
  const [round, setRound] = useState(0);
  const refusal = (state: FactorFlow): ReactNode => (card ? <CardRefusal state={state} page={page} /> : <ResultBox state={state && !state.ok ? state : null} />);
  if (done?.ok && done.codes?.length) return held ? null : <CodesOnce codes={done.codes} title={done.message} lines={done.lines} />;
  const pending = start?.ok ? start.pending : undefined;
  if (pending && round === 0) {
    const [open, scan, type] = agentCodeText.setUpSteps;
    return (
      <div className="factor-pending">
        {card && issuer ? (
          <ol className="factor-steps">
            <li>{open}</li>
            <li>{scan}</li>
            <li>{rich(type ?? "", null, { value1: <b>{issuer}</b> })}</li>
          </ol>
        ) : <>
          <p>{start?.message}. {WS_EXTERNAL_MESSAGES.factorApps}</p>
          {issuer ? <p className="hint">{rich(WS_EXTERNAL_MESSAGES.lineHint, null, { value1: <b>{issuer}</b> })}</p> : null}
        </>}
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL; optimizer not needed */}
        <img className="factor-qr" src={pending.qrSrc} alt={WS_EXTERNAL_MESSAGES.qrCodeForAnAuthenticator} width={220} height={220} />
        <p className="hint factor-key-hint">{WS_EXTERNAL_MESSAGES.secretTextHint}</p>
        <p className="factor-key"><code className="code secret-value">{grouped(pending.secretText)}</code></p>
        <form action={confirmAction} className="form">
          <input type="hidden" name="pending_id" value={pending.id} />
          <label className="field">
            <span className="field-label">{WS_EXTERNAL_MESSAGES.codeFromTheApp}</span>
            <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn primary" disabled={confirming}>{confirming ? WS_EXTERNAL_MESSAGES.checking : WS_EXTERNAL_MESSAGES.confirm}</button>
            <button type="button" className="btn quiet" onClick={() => setRound(1)}>{WS_EXTERNAL_MESSAGES.startAgain}</button>
          </div>
        </form>
        {refusal(done)}
      </div>
    );
  }
  // in the card a refused start leaves one way on: a refusal that leads to a sign-in hides the start button, any other
  // keeps it as a plain button under the refusal's own words
  const refused = card && !!start && !start.ok;
  const signInFirst = refused && !!cardLink(start, page);
  return (
    <div className="factor-start">
      {signInFirst ? null : (
        <form action={(fd) => { setRound(0); startAction(fd); }} className="form">
          {kind === "replace" ? (
            <label className="field">
              <span className="field-label">{WS_EXTERNAL_MESSAGES.codeFromYourCurrentPhone}</span>
              <input name="proof" autoComplete="one-time-code" maxLength={32} required />
              <span className="hint">{WS_EXTERNAL_MESSAGES.proofHint}</span>
            </label>
          ) : null}
          {askLabel ? (
            <label className="field">
              <span className="field-label">{WS_EXTERNAL_MESSAGES.phoneLabelOptional}</span>
              <input name="label" maxLength={40} placeholder={WS_EXTERNAL_MESSAGES.forExampleWorkPhone} />
            </label>
          ) : null}
          <button type="submit" className={refused ? "btn" : "btn primary"} disabled={starting}>
            {starting ? WS_EXTERNAL_MESSAGES.preparing : kind === "enroll" ? WS_EXTERNAL_MESSAGES.setUpSecondFactor : WS_EXTERNAL_MESSAGES.replacePhone}
          </button>
        </form>
      )}
      {refusal(start)}
    </div>
  );
}

export function ReissueCodes() {
  const [state, action, pending] = useActionState(reissueCodesAction, null as FactorFlow);
  if (state?.ok && state.codes?.length) return <CodesOnce codes={state.codes} title={state.message} lines={state.lines} />;
  return (
    <div>
      <form action={action} className="form">
        <label className="field">
          <span className="field-label">{WS_EXTERNAL_MESSAGES.codeFromTheAppOr}</span>
          <input name="proof" autoComplete="one-time-code" maxLength={32} required />
        </label>
        <button type="submit" className="btn" disabled={pending}>{pending ? WS_EXTERNAL_MESSAGES.checking2 : WS_EXTERNAL_MESSAGES.getNewCodes}</button>
      </form>
      <ResultBox state={state && !state.ok ? state : null} />
    </div>
  );
}
