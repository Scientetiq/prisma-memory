"use client";
// Instructions per program for the person's link. Right after an issue they carry the link itself, read from the link
// holder of the page (its memory only); later they carry a visible placeholder and say that the link was shown once.
import { CopyBlock } from "@/components/copy-block";
import { useOnceAnswer } from "@/components/once-secret";
import { linkInstructions, PERSONAL_LINK_SLOT, type Instruction, type ProgramRef } from "@/lib/links";
import { LINK_TEXT } from "@/messages/links";
import { outsideText as CONNECT_TEXT } from "@/messages/ws-connect";

export function LinkGuide({ programs, linkIssued }: { programs: readonly ProgramRef[]; linkIssued: boolean }) {
  const answer = useOnceAnswer(PERSONAL_LINK_SLOT);
  const url = answer?.ok ? answer.secret?.value ?? null : null;
  if (!programs.length) return <p className="muted">{LINK_TEXT.noPrograms}</p>;
  if (url) return <LinkInstructions link={url} programs={programs} />;
  if (linkIssued) {
    return (
      <>
        <p>{LINK_TEXT.placeholderNote(LINK_TEXT.linkPlaceholder)}</p>
        <LinkInstructions link={null} placeholder={LINK_TEXT.linkPlaceholder} programs={programs} />
      </>
    );
  }
  return (
    <>
      <p>{LINK_TEXT.instructionsAfterIssue}</p>
      <ul className="plain-list">{programs.map((p) => <li key={p.client_id}><b>{p.title}</b></li>)}</ul>
    </>
  );
}

export function LinkInstructions({ link, placeholder, programs }: { link: string | null; placeholder?: string; programs: readonly ProgramRef[] }) {
  const items = linkInstructions(programs, link, placeholder);
  if (!items.length) return null;
  return (
    <ul className="plain-list link-instructions">
      {items.map((it) => (
        <li key={`${it.kind}:${it.title}`}>
          <b>{it.title}</b>
          {it.say ? (
            <>
              <p className="hint">{CONNECT_TEXT.sayTitle}</p>
              <CopyBlock text={it.say} label={CONNECT_TEXT.sentenceFor(it.title)} wrap />
              <details className="link-hand">
                <summary>{CONNECT_TEXT.manual}</summary>
                <ByHand it={it} />
              </details>
            </>
          ) : <ByHand it={it} />}
        </li>
      ))}
    </ul>
  );
}

/** The command, the settings entry or the address with the client id: the instruction by hand. */
function ByHand({ it }: { it: Instruction }) {
  return it.how === "command" ? (
    <><p className="hint">{LINK_TEXT.runInTerminal}</p><CopyBlock text={it.text} label={LINK_TEXT.commandFor(it.title)} wrap /></>
  ) : it.how === "settings" ? (
    <><p className="hint">{LINK_TEXT.addToSettings}</p><CopyBlock text={it.text} label={LINK_TEXT.settingsFor(it.title)} wrap /></>
  ) : (
    <>
      <p className="hint">{LINK_TEXT.pasteAddress}</p>
      <CopyBlock text={it.text} label={LINK_TEXT.addressFor(it.title)} wrap />
      <p className="hint">{LINK_TEXT.clientIdHint}</p>
      <CopyBlock text={it.clientId} label={LINK_TEXT.clientIdFor(it.title)} />
    </>
  );
}
