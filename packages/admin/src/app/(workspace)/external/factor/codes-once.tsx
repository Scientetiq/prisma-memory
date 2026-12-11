"use client";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { copyText } from "@/components/secret-box";
import { WS_EXTERNAL_MESSAGES, codesFileText } from "./texts";

/**
 * The recovery codes once: the heading "Save your recovery codes" (focused when they appear), the sentences of the
 * answer, what the codes are for, the codes, copy and download, the tick and "Done". `title`, when given, is the
 * outcome above the heading (on the page of the code itself; on "Connect an agent" the card's head says it). "Done"
 * closes them and reloads the page, or, with `onDone`, hands that to the caller.
 */
export function CodesOnce({ codes, title, lines, onDone }: { codes: readonly string[]; title?: string; lines?: readonly string[]; onDone?: () => void }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [closed, setClosed] = useState(false);
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  const field = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  const text = codes.join("\n");
  useEffect(() => { heading.current?.focus(); }, []);
  if (closed) return <div className="notice ok" role="status"><strong>{title ?? WS_EXTERNAL_MESSAGES.secondFactorSetUp}</strong></div>;

  const download = (): void => {
    const url = URL.createObjectURL(new Blob([codesFileText(codes)], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = WS_EXTERNAL_MESSAGES.recoveryCodesTxt;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section className="secret-box factor-codes" aria-labelledby={id}>
      {title ? <p className="factor-codes-outcome"><strong>{title}</strong></p> : null}
      <h3 className="factor-codes-title" id={id} ref={heading} tabIndex={-1}>{WS_EXTERNAL_MESSAGES.saveCodesTitle}</h3>
      {lines?.map((l) => <p className="factor-codes-note" key={l}>{l}</p>)}
      <p className="factor-codes-text">{WS_EXTERNAL_MESSAGES.codesWarning}</p>
      <textarea ref={field} className="secret-value" readOnly rows={Math.min(codes.length, 10)} value={text} onFocus={(e) => e.currentTarget.select()} spellCheck={false} />
      <div className="secret-actions">
        <button type="button" className="btn sm" onClick={async () => setCopied((await copyText(text, field.current)) ? "done" : "failed")}>{WS_EXTERNAL_MESSAGES.copy}</button>
        <button type="button" className="btn sm" onClick={download}>{WS_EXTERNAL_MESSAGES.downloadTxt}</button>
        {copied === "done" ? <span className="ok-text">{WS_EXTERNAL_MESSAGES.copied}</span> : null}
        {copied === "failed" ? <span className="danger-text">{WS_EXTERNAL_MESSAGES.couldNotCopySelectThe}</span> : null}
      </div>
      <label className="check"><input type="checkbox" checked={saved} onChange={(e) => setSaved(e.currentTarget.checked)} /> {WS_EXTERNAL_MESSAGES.codesSavedLabel}</label>
      <div className="row-actions">
        <button type="button" className="btn primary" disabled={!saved} onClick={() => { if (onDone) { onDone(); return; } setClosed(true); router.refresh(); }}>{WS_EXTERNAL_MESSAGES.done}</button>
        {saved ? null : <span className="factor-codes-tick">{WS_EXTERNAL_MESSAGES.codesTickHint}</span>}
      </div>
    </section>
  );
}
