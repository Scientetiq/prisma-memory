"use client";
// The forms of "Code at sign-in": set up or move to a new phone (password, and for a move a current code → QR code and
// key → first code → recovery codes once), new recovery codes, switch off. The QR code and the key live only in the state
// of these forms; the recovery codes, whichever form received them, live in the state of the section's holder
// (FactorCodes), which the server renders at the same place whatever the state of the code: a confirmed setup sets a cookie,
// the page is rendered again with the state "active", and the codes stay on the screen. "I saved them" reloads the page
// (or opens the sign-in page when the session on this device has ended), which renders none of them.
import { createContext, useActionState, useCallback, useContext, useState, type ReactNode } from "react";
import { PendingStep, RecoveryCodes, StepRefusal } from "@/components/local-factor-steps";
import { OTP_INPUT_MAX, PASSWORD_INPUT_MAX, type FactorFlow } from "@/lib/local-factor";
import { LOCAL_FACTOR } from "@/messages/local-factor";

type FlowAction = (prev: FactorFlow, fd: FormData) => Promise<FactorFlow>;

const reload = (): void => window.location.assign("/password");

/** Hands an answer that carries recovery codes to the section's holder; outside a holder it does nothing. */
const ShowCodes = createContext<(state: NonNullable<FactorFlow>) => void>(() => undefined);

/**
 * The holder of the section's recovery codes. While it holds codes it shows the codes step and nothing else of the section,
 * until "I saved them"; otherwise it shows the section as the server rendered it. The server renders it as the one child
 * of the section in every state, so a new render after a confirmed setup (the state turns "active") keeps it mounted.
 */
export function FactorCodes({ children }: { children: ReactNode }) {
  const [codes, setCodes] = useState<NonNullable<FactorFlow> | null>(null);
  if (codes) return <CodesStep state={codes} />;
  return <ShowCodes.Provider value={setCodes}>{children}</ShowCodes.Provider>;
}

/** The form's action, which also hands an answer with recovery codes to the holder (before any new render can drop the form). */
function useCodesAction(action: FlowAction): FlowAction {
  const show = useContext(ShowCodes);
  return useCallback(async (prev: FactorFlow, fd: FormData) => {
    const out = await action(prev, fd);
    if (out?.ok && out.codes?.length) show(out);
    return out;
  }, [action, show]);
}

function PasswordField() {
  return (
    <label className="field">
      <span className="field-label">{LOCAL_FACTOR.passwordLabel}</span>
      <input type="password" name="password" autoComplete="current-password" maxLength={PASSWORD_INPUT_MAX} required />
    </label>
  );
}

function CurrentCodeField() {
  return (
    <label className="field">
      <span className="field-label">{LOCAL_FACTOR.currentCodeLabel}</span>
      <input type="text" name="otp" autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} maxLength={OTP_INPUT_MAX} required />
    </label>
  );
}

/**
 * The recovery codes once, then the page again (the cookie may hold a new session by now) — or, when the answer says the
 * session on this device has ended (`link`), the sign-in page.
 */
export function CodesStep({ state }: { state: NonNullable<FactorFlow> }) {
  const to = state.link?.href;
  return <RecoveryCodes codes={state.codes ?? []} lines={state.lines} onDone={to ? () => window.location.assign(to) : reload} />;
}

/** Set up (`withCode` false) or move to a new phone (`withCode` true): start → the new secret → first code → codes. */
export function FactorSetupFlow({ start, confirm, withCode, label, hint }: { start: FlowAction; confirm: FlowAction; withCode: boolean; label: string; hint: string }) {
  const [started, startAction, starting] = useActionState(start, null);
  const [done, confirmAction, confirming] = useActionState(useCodesAction(confirm), null);
  const [round, setRound] = useState(0);
  if (done?.ok && done.codes?.length) return <CodesStep state={done} />;
  if (started?.ok && started.pending && round === 0) {
    return (
      <PendingStep pending={started.pending} action={confirmAction} busy={confirming} refusal={<StepRefusal state={done} />}
        extra={<button type="button" className="btn quiet" onClick={() => setRound(1)}>{LOCAL_FACTOR.startOver}</button>} />
    );
  }
  return (
    <form action={(fd) => { setRound(0); startAction(fd); }} className="form">
      <p className="hint">{hint}</p>
      <PasswordField />
      {withCode ? <CurrentCodeField /> : null}
      <StepRefusal state={started} />
      <button type="submit" className="btn primary" disabled={starting}>{starting ? LOCAL_FACTOR.starting : label}</button>
    </form>
  );
}

/** New recovery codes: password and a current code → the ten codes once. */
export function FactorRenew({ action }: { action: FlowAction }) {
  const [state, act, pending] = useActionState(useCodesAction(action), null);
  if (state?.ok && state.codes?.length) return <CodesStep state={state} />;
  return (
    <form action={act} className="form">
      <p className="hint">{LOCAL_FACTOR.renewHint}</p>
      <PasswordField />
      <CurrentCodeField />
      <StepRefusal state={state} />
      <button type="submit" className="btn" disabled={pending}>{pending ? LOCAL_FACTOR.starting : LOCAL_FACTOR.renewStart}</button>
    </form>
  );
}

/** Switch off: the form says before the button that the person is signed out; after it — the way to sign in again. */
export function FactorDisable({ action }: { action: FlowAction }) {
  const [state, act, pending] = useActionState(action, null);
  if (state?.ok) {
    return (
      <div className="notice ok" role="status">
        {state.message} {state.link ? <a href={state.link.href}>{state.link.label}</a> : null}
      </div>
    );
  }
  return (
    <form action={act} className="form">
      <p className="hint">{LOCAL_FACTOR.offHint}</p>
      <PasswordField />
      <CurrentCodeField />
      <StepRefusal state={state} />
      <button type="submit" className="btn danger" disabled={pending}>{pending ? LOCAL_FACTOR.starting : LOCAL_FACTOR.offStart}</button>
    </form>
  );
}
