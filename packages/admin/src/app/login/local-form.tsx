"use client";
// The workspace sign-in by e-mail and password. After the gateway asks for the code of the authenticator app
// (`otp_required`) the same form shows the code field and the next submit sends the e-mail, the password and the code;
// "Use a recovery code" swaps the field for a recovery code (the gateway takes both in `otp`). The form is sent by hand, so
// React keeps the typed e-mail and password between the steps; a refusal of the password empties the password field. The
// password lives only in the field the person typed it into: the action never sends it back. When a code must be set up
// first, the form gives way to the setup step (SetupAtSignIn).
import { startTransition, useActionState, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { PendingStep, RecoveryCodes } from "@/components/local-factor-steps";
import { clockSkewed, OTP_INPUT_MAX, PASSWORD_INPUT_MAX, type FactorFlow, type FactorPending } from "@/lib/local-factor";
import { loginHref } from "@/lib/login-return";
import { LOCAL_FACTOR } from "../../messages/local-factor";
import { LOCAL_SIGNIN } from "../../messages/local-signin";
import { TEXT } from "../../messages/ws-login";

export type LocalLoginAction = (prev: FactorFlow, data: FormData) => Promise<FactorFlow>;

const subscribe = () => () => {};

/** "Check the clock of your phone" — only when the browser's clock and the server's differ by more than a minute. */
export function ClockHint({ serverTime }: { serverTime?: string }) {
  const skewed = useSyncExternalStore(subscribe, () => clockSkewed(serverTime, Date.now()), () => false);
  return skewed ? <p className="small">{LOCAL_FACTOR.checkClock}</p> : null;
}

/** The code field of the code step: six digits of the app, or a recovery code. Pure — the page test renders it. */
export function CodeField({ recovery, onRecovery, at }: { recovery: boolean; onRecovery: () => void; at: number }) {
  return (
    <>
      <label className="field">
        <span className="field-label">{recovery ? LOCAL_FACTOR.recoveryLabel : LOCAL_FACTOR.codeLabel}</span>
        {recovery
          ? <input key={`recovery-${at}`} type="text" name="otp" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={OTP_INPUT_MAX} required autoFocus />
          : <input key={`app-${at}`} type="text" name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={OTP_INPUT_MAX} required autoFocus />}
        <span className="field-hint">{recovery ? LOCAL_FACTOR.recoveryHint : LOCAL_FACTOR.codeHint}</span>
      </label>
      <p className="foot"><button type="button" className="btn quiet sm" onClick={onRecovery}>{recovery ? LOCAL_FACTOR.useApp : LOCAL_FACTOR.useRecovery}</button></p>
    </>
  );
}

/** The code step with its own switch between the app's code and a recovery code. */
function CodeStep({ at }: { at: number }) {
  const [recovery, setRecovery] = useState(false);
  return <CodeField recovery={recovery} onRecovery={() => setRecovery((r) => !r)} at={at} />;
}

/** The message of a state: the first ask for the code is a step (info), everything else a refusal. */
export function SignInNotice({ state }: { state: NonNullable<FactorFlow> }) {
  const ask = state.otp === "required";
  return (
    <div className={ask ? "notice info" : "notice danger"} role={ask ? "status" : "alert"}>
      {state.message}
      {state.serverTime ? <ClockHint serverTime={state.serverTime} /> : null}
      {state.lines?.length ? (
        <details className="it-details"><summary>{TEXT.detailsForAdministrators}</summary><span className="muted small">{state.lines.join(" · ")}</span></details>
      ) : null}
    </div>
  );
}

/**
 * The first setup at sign-in, after the gateway asked for one (the action has already spent the ticket and keeps the handle
 * in its own cookie): one sentence why, the QR code, the key and the first code; then the ten recovery codes on their own
 * and "I saved them" into the workspace. A setup that cannot go on sends the person back to the password.
 */
export function SetupAtSignIn({ pending, confirmAction, next }: { pending: FactorPending; confirmAction: LocalLoginAction; next: string | null }) {
  const [conf, act, busy] = useActionState(confirmAction, null);
  if (conf?.ok && conf.codes?.length) {
    const to = conf.fullLoadTo ?? "/";
    return <RecoveryCodes codes={conf.codes} onDone={() => window.location.assign(to)} />;
  }
  if (conf?.restart) {
    return (
      <div className="notice danger" role="alert">
        {conf.message} <a href={loginHref({ next })}>{LOCAL_SIGNIN.signIn}</a>
      </div>
    );
  }
  return (
    <section aria-label={LOCAL_FACTOR.setupTitle}>
      <h2>{LOCAL_FACTOR.setupTitle}</h2>
      <PendingStep pending={pending} action={act} busy={busy} why={LOCAL_FACTOR.setupWhy}
        refusal={conf && !conf.ok ? <SignInNotice state={conf} /> : null}>
        {next ? <input type="hidden" name="next" value={next} /> : null}
      </PendingStep>
    </section>
  );
}

export function LocalLoginForm({ action, confirmAction, next = null, autoFocus = false }:
  { action: LocalLoginAction; confirmAction: LocalLoginAction; next?: string | null; autoFocus?: boolean }) {
  const [state, formAction, pending] = useActionState(action, null);
  const password = useRef<HTMLInputElement>(null);
  const codeStep = state?.otp === "required" || state?.otp === "retry";
  // After a successful sign-in the next page is loaded as a new document, so that it is served with its own response
  // headers and is never shown inside the document of /login.
  const leaving = Boolean(state?.ok && state.fullLoadTo);
  useEffect(() => {
    if (state?.ok && state.fullLoadTo) window.location.assign(state.fullLoadTo);
    // a refused password is typed again; on the code step the password was right and stays
    if (state && !state.ok && !state.otp && password.current) {
      password.current.value = "";
      password.current.focus();
    }
  }, [state]);
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }
  if (state?.ok && state.pending) return <SetupAtSignIn key={state.at} pending={state.pending} confirmAction={confirmAction} next={next} />;
  return (
    <form action={formAction} onSubmit={onSubmit} className="form">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label className="field">
        <span className="field-label">{LOCAL_SIGNIN.email}</span>
        <input type="email" name="login" autoComplete="username" autoCapitalize="none" spellCheck={false} maxLength={200} required autoFocus={autoFocus && !codeStep}
          {...(state?.login ? { defaultValue: state.login } : {})} />
      </label>
      <label className="field">
        <span className="field-label">{LOCAL_SIGNIN.password}</span>
        <input ref={password} type="password" name="password" autoComplete="current-password" maxLength={PASSWORD_INPUT_MAX} required />
      </label>
      {state && codeStep ? <CodeStep at={state.at} /> : null}
      {state && !state.ok ? <SignInNotice state={state} /> : null}
      <button type="submit" className="btn primary" disabled={pending || leaving}>{pending || leaving ? LOCAL_SIGNIN.signingIn : LOCAL_SIGNIN.signIn}</button>
    </form>
  );
}
