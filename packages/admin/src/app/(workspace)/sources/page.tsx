import { pageText as M } from "@/messages/my-sources";
import { rich } from "@/i18n/rich";
import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { Badge, Code, Empty, Field, LoadError, Notice, PageHead, Section } from "@/components/ui";
import { webhookAddress } from "@/lib/connectors";
import { meGw } from "@/lib/me-api";
import { requireWorkspace } from "@/lib/me";
import { NAV_ICONS } from "@/lib/nav-icons";
import { MY_SOURCES_API, SOURCE_NAME_MAX, sourceActions, type MySource, type MySources, type MySourceStatus } from "@/lib/my-sources";
import { addSourceAction, sourceAction } from "./actions";

export function generateMetadata(): Metadata { return { title: M.mySources }; }

type Tone = "ok" | "muted" | "warn" | "danger" | "neutral";

function statusBadge(status: MySourceStatus): { title: string; tone: Tone } {
  switch (status) {
    case "active": return { title: M.statusActive, tone: "ok" };
    case "paused": return { title: M.statusPaused, tone: "muted" };
    case "error": return { title: M.statusError, tone: "danger" };
    case "needs_reconfirm": return { title: M.statusNeedsReconfirm, tone: "warn" };
    case "draft": return { title: M.statusDraft, tone: "neutral" };
    default: return { title: M.statusRevoked, tone: "muted" };
  }
}

function sourceNote(s: MySource): string | null {
  if (s.status === "revoked") return M.revokedNote;
  if (s.status === "draft") return M.draftNote;
  if (s.status === "needs_reconfirm" || s.last_error === "consent_outdated") return M.errorConsent;
  if (s.status === "error") return M.errorStopped;
  if (s.last_error && s.status === "active") return M.errorOther;
  return null;
}

/** The consent text as the administrator set it, or the line that says none is set. */
function ConsentBlock({ text }: { text: string }) {
  return text.trim()
    ? <div className="prose"><blockquote>{text}</blockquote></div>
    : <Notice tone="info">{M.noConsentText}</Notice>;
}

function ConfirmBox({ text, version }: { text: string; version: string }) {
  return (
    <>
      <input type="hidden" name="consent_version" value={version} />
      <label className="check"><input type="checkbox" name="confirm" required /> {text.trim() ? M.confirmConsent : M.confirmNoText}</label>
    </>
  );
}

function SourceCard({ s, consent, base }: { s: MySource; consent: MySources["consent"]; base: string | null }) {
  const b = statusBadge(s.status);
  const can = sourceActions(s);
  const address = webhookAddress(base, s.hook_path);
  const note = sourceNote(s);
  return (
    <li className="ag-card">
      <span className="ichip sm tone-gray"><Icon name={NAV_ICONS.sources} /></span>
      <div className="ag-main">
        <b className="ag-name">{s.name} <Badge tone={b.tone}>{b.title}</Badge></b>
        <small>
          {s.last_ok_at ? rich(M.lastReceived, { tag0: () => <LocalTime iso={s.last_ok_at!} short /> }) : M.nothingReceived}
          {" · "}{rich(M.added, { tag0: () => <LocalTime iso={s.created_at} short relative={false} /> })}
        </small>
        {note ? <p className="hint">{note}</p> : null}
        {s.status !== "revoked" ? (
          <div>
            <span className="muted small">{M.address}</span> <Code>{address ?? s.hook_path}</Code>
            {address ? null : <p className="muted small">{M.addressHint}</p>}
          </div>
        ) : null}
        {s.previous_valid_until ? <p className="muted small">{rich(M.previousSecret, { tag0: () => <LocalTime iso={s.previous_valid_until!} short relative={false} /> })}</p> : null}
        {can.reconfirm ? (
          <details className="ag-more" open={s.status === "needs_reconfirm"}>
            <summary>{M.consentChanged}</summary>
            <ConsentBlock text={consent.text} />
            <ActionForm action={sourceAction} submitLabel={M.confirmAgain} pendingLabel="…">
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="op" value="reconfirm" />
              <ConfirmBox text={consent.text} version={consent.version} />
            </ActionForm>
          </details>
        ) : null}
      </div>
      <div className="ag-act">
        {can.pause ? (
          <ActionForm action={sourceAction} submitLabel={M.pause} pendingLabel="…" compact quiet>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="pause" />
          </ActionForm>
        ) : null}
        {can.resume ? (
          <ActionForm action={sourceAction} submitLabel={M.resume} pendingLabel="…" compact>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="resume" />
          </ActionForm>
        ) : null}
        {can.rotate ? (
          <ActionForm action={sourceAction} submitLabel={M.rotate} pendingLabel="…" quiet
            confirm={{ question: M.rotateQuestion, change: M.rotateChange, verb: M.rotate }}>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="rotate" />
          </ActionForm>
        ) : null}
        <ActionForm action={sourceAction} submitLabel={M.remove} pendingLabel="…" compact danger
          confirm={{ question: M.removeQuestion(s.name), change: M.removeChange, verb: M.remove, danger: true }}>
          <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="remove" />
        </ActionForm>
      </div>
    </li>
  );
}

export default async function MySourcesPage() {
  const { session, me } = await requireWorkspace();
  const res = session.preview ? null : await meGw<MySources>(session.key, MY_SOURCES_API);
  const data = res?.ok ? res.data : null;
  const full = data ? data.sources.length >= data.limit : false;
  return (
    <>
      <PageHead title={M.mySources} lead={M.lead} />
      <details className="mt-more">
        <summary><Icon name="info" />{M.howItWorks}<Icon name="chevron-down" /></summary>
        <ol>{M.howLines.map((l) => <li key={l}>{l}</li>)}</ol>
      </details>
      {session.preview || !res ? <Notice tone="info">{M.previewNote}</Notice>
        : !res.ok ? <LoadError result={res} what={M.sourceList} />
        : (
          <>
            {data!.receiving ? null : <Notice tone="warn">{M.receivingOff}</Notice>}
            {data!.receiving ? (
              <Section title={M.addSource} icon="plus" hint={M.addHint}>
                {full ? <p className="field-error">{M.limitReached(data!.limit)}</p> : (
                  <ActionForm action={addSourceAction} submitLabel={M.addSubmit} pendingLabel={M.adding} resetOnSuccess>
                    <div className="form-grid">
                      <Field label={M.sourceName} hint={M.sourceNameHint}>
                        <input type="text" name="name" required maxLength={SOURCE_NAME_MAX} autoComplete="off" placeholder={M.sourceNamePlaceholder} />
                      </Field>
                    </div>
                    <p className="hint"><strong>{M.consentTitle}</strong></p>
                    <ConsentBlock text={data!.consent.text} />
                    <ConfirmBox text={data!.consent.text} version={data!.consent.version} />
                  </ActionForm>
                )}
              </Section>
            ) : null}
            <Section title={M.yourSources} icon={NAV_ICONS.sources}>
              {!data!.sources.length ? <Empty icon={NAV_ICONS.sources}>{M.empty}</Empty> : (
                <ul className="agents ag-cards">
                  {data!.sources.map((s) => <SourceCard key={s.id} s={s} consent={data!.consent} base={me.public_base_url ?? null} />)}
                </ul>
              )}
            </Section>
          </>
        )}
    </>
  );
}
