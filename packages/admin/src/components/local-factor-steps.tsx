"use client";
// The steps of setting up the code from an authenticator app, shared by the sign-in page and the section "Code at sign-in":
// the new secret (QR code, key as text, first code) and the ten recovery codes, once. Both live only in the state of the
// form that received them: the page never renders them, a reload wipes them, and nothing here writes them anywhere
// (no browser storage, no URL, no file).
import { useRef, useState, type ReactNode } from "react";
import { copyText } from "@/components/secret-box";
import { groupedSecret, type FactorFlow, type FactorPending } from "@/lib/local-factor";
import { LOCAL_FACTOR } from "@/messages/local-factor";

/** A refusal of a step (or nothing). */
export function StepRefusal({ state }: { state: FactorFlow }) {
  if (!state || state.ok) return null;
  return <div className="notice danger" role="alert">{state.message}{state.lines?.length ? <p className="muted small">{state.lines.join(" · ")}</p> : null}</div>;
}

/** The QR code, the key as text and the field for the first code; `children` go before the buttons (hidden fields). */
export function PendingStep({ pending, action, busy, why, refusal, extra, children }: {
  pending: FactorPending; action: (fd: FormData) => void; busy: boolean; why?: string | null; refusal?: ReactNode; extra?: ReactNode; children?: ReactNode;
}) {
  return (
    <div className="factor-pending">
      {why ? <p><strong>{why}</strong></p> : null}
      <p>{LOCAL_FACTOR.scan}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- a picture from a data address, the Next optimizer has nothing to do */}
      <img className="factor-qr" src={pending.qrSrc} alt={LOCAL_FACTOR.qrAlt} width={220} height={220} />
      <p className="hint">{LOCAL_FACTOR.keyLabel}</p>
      <p><code className="code secret-value">{groupedSecret(pending.secretText)}</code></p>
      <p className="hint">{LOCAL_FACTOR.expires}</p>
      <form action={action} className="form">
        {children}
        <label className="field">
          <span className="field-label">{LOCAL_FACTOR.firstCodeLabel}</span>
          <input name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={16} required autoFocus />
        </label>
        {refusal}
        <div className="row-actions">
          <button type="submit" className="btn primary" disabled={busy}>{busy ? LOCAL_FACTOR.confirming : LOCAL_FACTOR.confirm}</button>
          {extra}
        </div>
      </form>
    </div>
  );
}

/** The ten recovery codes, once: copy, then "I saved them". */
export function RecoveryCodes({ codes, lines, onDone }: { codes: readonly string[]; lines?: readonly string[]; onDone: () => void }) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const field = useRef<HTMLTextAreaElement>(null);
  const text = codes.join("\n");
  return (
    <div className="secret-box factor-codes" role="alert">
      <div className="secret-title">{LOCAL_FACTOR.codesTitle}</div>
      {lines?.length ? <ul className="lines">{lines.map((l) => <li key={l}>{l}</li>)}</ul> : null}
      <textarea ref={field} className="secret-value" readOnly rows={codes.length} value={text} onFocus={(e) => e.currentTarget.select()} spellCheck={false} autoComplete="off" />
      <div className="secret-actions">
        <button type="button" className="btn sm" onClick={async () => setCopied((await copyText(text, field.current)) ? "done" : "failed")}>{LOCAL_FACTOR.copy}</button>
        {copied === "done" ? <span className="ok-text">{LOCAL_FACTOR.copied}</span> : null}
        {copied === "failed" ? <span className="danger-text">{LOCAL_FACTOR.copyFailed}</span> : null}
      </div>
      <div className="row-actions">
        <button type="button" className="btn primary" onClick={onDone}>{LOCAL_FACTOR.saved}</button>
      </div>
    </div>
  );
}
