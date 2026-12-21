import { pageText as M, reasonText as R } from "@/messages/my-sources";
import { connectorSkipReasons } from "@/messages/connectors";
import { rich } from "@/i18n/rich";
import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { Badge, Code, Empty, Field, LoadError, Notice, PageHead, Section } from "@/components/ui";
import { webhookAddress } from "@/lib/connectors";
import { meGw, type MeResult } from "@/lib/me-api";
import { requireWorkspace } from "@/lib/me";
import { NAV_ICONS } from "@/lib/nav-icons";
import {
  CONSENT_VERSION_FIELD, encodeFormText, isOAuthDone, MEETING_SOURCES_API, meetingActions, MY_SOURCES_API, SOURCE_NAME_MAX, sourceActions,
  type MeetingKind, type MeetingSource, type MeetingSources, type MySource, type MySources, type MySourceStatus,
} from "@/lib/my-sources";
import type { SearchParams } from "@/lib/paging";
import { addMeetingSourceAction, addSourceAction, meetingAction, sourceAction } from "./actions";
import { grantCodeText, oauthReasonText } from "./reasons";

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

/** The confirmation of a form; a meeting form (`encoded`) carries the version in the field its action decodes. */
function ConfirmBox({ text, version, encoded = false }: { text: string; version: string; encoded?: boolean }) {
  return (
    <>
      {encoded
        ? <input type="hidden" name={CONSENT_VERSION_FIELD} value={encodeFormText(version)} />
        : <input type="hidden" name="consent_version" value={version} />}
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

// ---------------------------------------------------------------- the sources a person connects with their own account

/** The codes delivery records on a connection while a daily limit holds its items (the person's uploads, its own quota). */
const DELIVERY_WAITS = new Set(["upload_daily", "connector_daily"]);

/**
 * A card's notes, each that applies, apart from the others, in this order: the closed state; the kind not set up (the
 * grant check's `oauth_app_missing`); a changed consent; the grant check's current problem; what the last run or
 * delivery recorded (a stopped connection's error, a daily limit that holds delivery, or a run that did not succeed).
 * A draft has only the second, a closed connection the first two. A text that two of them give is shown once.
 */
function meetingNotes(s: MeetingSource): string[] {
  const notes: string[] = [];
  // closed: by the owner's leaving as well as by an administrator, so the note says what it is, not who closed it
  if (s.status === "revoked") notes.push(M.closedNote);
  if (s.problem === "oauth_app_missing") notes.push(R.appMissing);
  if (s.status !== "revoked" && s.status !== "draft") {
    if (s.status === "needs_reconfirm" || s.last_error === "consent_outdated") notes.push(M.errorConsent);
    // the grant's current problem and the recorded outcome are decided apart: either can hold without the other
    const grant = grantCodeText(s.problem);
    if (grant) notes.push(grant);
    const outcome = s.status === "error" ? grantCodeText(s.last_error) ?? M.accountStopped
      : s.status !== "active" || !s.last_error || s.last_error === "consent_outdated" ? null
      // delivery records a daily limit's wait whatever the last pull did, also after one that failed; a pull that goes
      // well later keeps `upload_daily` and clears `connector_daily`, and a delivered item clears both. Any other error is a run's
      : DELIVERY_WAITS.has(s.last_error) ? M.accountWaiting : M.accountRetrying;
    if (outcome) notes.push(outcome);
  }
  return [...new Set(notes)];
}

/** The skipped counts of the last days with the texts of their reasons; a reason without a text is shown by its code. */
function SkippedList({ skipped }: { skipped: MeetingSource["skipped"] }) {
  if (!skipped.length) return null;
  const reasons = connectorSkipReasons as Record<string, { text: string; action: string } | undefined>;
  return (
    <details className="ag-more">
      <summary>{M.skippedTitle}</summary>
      <ul>
        {skipped.map((k) => {
          const r = reasons[k.reason];
          return <li key={k.reason}><b>{k.count}</b> · {r ? r.text : <Code>{k.reason}</Code>}{r ? <span className="muted small"> {r.action}</span> : null}</li>;
        })}
      </ul>
    </details>
  );
}

function MeetingCard({ s, kind, consent }: { s: MeetingSource; kind: MeetingKind | undefined; consent: MeetingSources["consent"] }) {
  const b = s.status === "revoked" ? { title: M.statusClosed, tone: "muted" as const } : statusBadge(s.status);
  const can = meetingActions(s);
  const notes = meetingNotes(s);
  return (
    <li className="ag-card">
      <span className="ichip sm tone-gray"><Icon name={NAV_ICONS.sources} /></span>
      <div className="ag-main">
        <b className="ag-name">{s.name} <Badge tone={b.tone}>{b.title}</Badge></b>
        <small>
          {kind?.title ?? s.kind}
          {" · "}{s.last_run_at ? rich(M.lastRun, { tag0: () => <LocalTime iso={s.last_run_at!} short /> }) : M.notRunYet}
          {" · "}{rich(M.added, { tag0: () => <LocalTime iso={s.created_at} short relative={false} /> })}
        </small>
        {notes.map((n) => <p key={n} className="hint">{n}</p>)}
        <SkippedList skipped={s.skipped} />
        {can.reconfirm ? (
          <details className="ag-more" open={s.status === "needs_reconfirm"}>
            <summary>{M.consentChanged}</summary>
            <ConsentBlock text={consent.text} />
            <ActionForm action={meetingAction} submitLabel={M.confirmAgain} pendingLabel="…">
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="op" value="reconfirm" />
              <ConfirmBox text={consent.text} version={consent.version} encoded />
            </ActionForm>
          </details>
        ) : null}
      </div>
      <div className="ag-act">
        {can.connect || can.reconnect ? (
          <ActionForm action={meetingAction} submitLabel={can.connect ? M.connect : M.reconnect} pendingLabel="…" compact quiet={!can.connect}>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="connect" />
          </ActionForm>
        ) : null}
        {can.pause ? (
          <ActionForm action={meetingAction} submitLabel={M.pause} pendingLabel="…" compact quiet>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="pause" />
          </ActionForm>
        ) : null}
        {can.resume ? (
          <ActionForm action={meetingAction} submitLabel={M.resume} pendingLabel="…" compact>
            <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="resume" />
          </ActionForm>
        ) : null}
        <ActionForm action={meetingAction} submitLabel={M.remove} pendingLabel="…" compact danger
          confirm={{ question: M.removeQuestion(s.name), change: M.removeAccountChange, verb: M.remove, danger: true }}>
          <input type="hidden" name="id" value={s.id} /><input type="hidden" name="op" value="remove" />
        </ActionForm>
      </div>
    </li>
  );
}

/**
 * The second part: shown when a kind is available or the person has a connection, the heading included. When its
 * listing fails there is neither form nor card: the load error alone, without the heading.
 */
function MeetingPart({ res }: { res: MeResult<MeetingSources> }) {
  if (!res.ok) return <LoadError result={res} what={M.sourceList} />;
  const data = res.data;
  const available = data.kinds.filter((k) => k.available);
  if (!available.length && !data.sources.length) return null;
  const full = data.sources.length >= data.limit;
  return (
    <Section title={M.accountSources} icon={NAV_ICONS.sources} hint={M.accountHint}>
      {!available.length ? null : full ? <p className="field-error">{M.limitReached(data.limit)}</p> : (
        <ActionForm action={addMeetingSourceAction} submitLabel={M.addSubmit} pendingLabel={M.adding} resetOnSuccess>
          <div className="form-grid">
            <Field label={M.provider}>
              <select name="kind" required defaultValue={available[0]!.kind}>
                {available.map((k) => <option key={k.kind} value={k.kind}>{k.title}</option>)}
              </select>
            </Field>
            <Field label={M.sourceName} hint={M.sourceNameHint}>
              <input type="text" name="name" required maxLength={2 * SOURCE_NAME_MAX} autoComplete="off" placeholder={M.accountNamePlaceholder} />
            </Field>
            <Field label={M.language} hint={M.languageHint}>
              <input type="text" name="language" maxLength={5} pattern="[a-z]{2}(-[A-Z]{2})?" autoComplete="off" />
            </Field>
          </div>
          <p className="hint"><strong>{M.consentTitle}</strong></p>
          <ConsentBlock text={data.consent.text} />
          <ConfirmBox text={data.consent.text} version={data.consent.version} encoded />
        </ActionForm>
      )}
      {data.sources.length ? (
        <ul className="agents ag-cards">
          {data.sources.map((s) => <MeetingCard key={s.id} s={s} kind={data.kinds.find((k) => k.kind === s.kind)} consent={data.consent} />)}
        </ul>
      ) : null}
    </Section>
  );
}

/** A parameter's value as the return route wrote it: one value, as it is (not trimmed); null when absent or repeated. */
const exactParam = (sp: SearchParams, name: string): string | null => {
  const v = sp[name];
  return typeof v === "string" ? v : null;
};

/** The notice of a provider's sign-in that came back: a text for a value that is exactly one of the closed lists only. */
function OAuthNotice({ sp }: { sp: SearchParams }) {
  const error = exactParam(sp, "oauth_error"), done = exactParam(sp, "oauth_done");
  const text = oauthReasonText(error);
  if (text) return <Notice tone="warn">{text}</Notice>;
  if (isOAuthDone(done)) return <Notice tone={done === "active" ? "ok" : "info"}>{done === "active" ? M.connected : M.connectedNotReady}</Notice>;
  return null;
}

export default async function MySourcesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { session, me } = await requireWorkspace();
  const sp = await searchParams;
  const [res, meetings] = session.preview ? [null, null]
    : await Promise.all([meGw<MySources>(session.key, MY_SOURCES_API), meGw<MeetingSources>(session.key, MEETING_SOURCES_API)]);
  const data = res?.ok ? res.data : null;
  const full = data ? data.sources.length >= data.limit : false;
  return (
    <>
      <PageHead title={M.mySources} lead={M.lead} />
      <OAuthNotice sp={sp} />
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
      {meetings ? <MeetingPart res={meetings} /> : null}
    </>
  );
}
