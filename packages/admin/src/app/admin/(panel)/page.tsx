import { rich } from "../../../i18n/rich";
import { LAUNCH, TEXT } from "../../../messages/panel-home";
import { SETUP_MODE_TEXT } from "../../../messages/panel-setup-mode";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { ActionForm } from "@/components/action-form";
import { Icon, type IconName } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { PageFrame } from "@/components/page-frame";
import { guardAuditorPage } from "@/lib/admin-guard";
import { Badge, Empty, LoadError, Section, TableWrap } from "@/components/ui";
import { tryGw } from "@/lib/api";
import { attentionItems } from "@/lib/attention";
import { loadAttentionExtras } from "@/lib/attention-load";
import { AttentionList } from "@/components/attention-list";
import { CHECK_LINKS, checkState, enabledFlags, formatDetailTimes, instanceTz, offText, versionText, type PlaceLink } from "@/lib/checks";
import { formatShare } from "@/lib/format";
import { getHealth } from "@/lib/gateway";
import { adminPlaneSeparate } from "@/lib/gateway-transport";
import { CHECK_TITLES, isTestPerson, RECORD_TYPE_TITLES } from "@/lib/labels";
import { launchList, type LaunchGroup, type LaunchStep, type LaunchStepId, type LaunchView } from "@/lib/launch";
import { readSession } from "@/lib/session";
import { readAdminView } from "@/lib/view-as";
import { STAGE_STATUS_TITLES, STAGE_TITLES } from "@/lib/stages";
import type { Page, Person, Report, SettingsResponse, UnprocessedResponse } from "@/lib/types";
import type { ModelRoleView } from "./models/view";
import { closeSetupModeAction } from "./security-mode/setup-mode-actions";
import { withoutRetired } from "@/lib/retired-settings";
import type { SetupModeState } from "./security-mode/setup-mode-view";
import { cmp } from "@/lib/nf";

export function generateMetadata(): Metadata { return { title: TEXT.overview }; }

const QUEUE_STATES = ["pending", "running", "failed"] as const;
/** People read to tell whether a staff list exists: enough to see one person who is not a "view as" demo or test account. */
const STAFF_PROBE = 25;

const STEP_LOOK: Record<LaunchStepId, { icon: IconName; tone: string }> = {
  admin: { icon: "user", tone: "green" }, models: { icon: "sliders", tone: "violet" }, signin: { icon: "log-in", tone: "blue" },
  people: { icon: "users", tone: "amber" }, address: { icon: "globe", tone: "blue" }, mail: { icon: "mail", tone: "gray" },
  factor: { icon: "lock", tone: "amber" }, converter: { icon: "server", tone: "gray" }, preview: { icon: "eye", tone: "violet" },
  finish: { icon: "shield-check", tone: "green" },
};
const GROUPS: readonly LaunchGroup[] = ["required", "first_day", "when_ready"];

/** The fields of the local accounts answer this page reads. */
interface LocalAccountRow { person: { active: boolean }; has_password: boolean; disabled_at: string | null }
/** Texts of the attention items a step explains, shown under that step's sentence. */
type StepNote = { text: string; links: readonly PlaceLink[] };
type StepNotes = Partial<Record<LaunchStepId, StepNote[]>>;

export default async function OverviewPage() {
  await guardAuditorPage();
  const [session, view] = await Promise.all([readSession(), readAdminView()]);
  const plane = adminPlaneSeparate();
  const [health, unprocessed, report, settings, extras, models, people, setup, local] = await Promise.all([
    getHealth(session?.token),
    tryGw<UnprocessedResponse>("/api/v1/admin/unprocessed", { query: { limit: 1 } }),
    tryGw<Report>("/api/v1/admin/report", { query: { hours: 24 } }),
    tryGw<SettingsResponse>("/api/v1/admin/settings"),
    loadAttentionExtras({ loadState: true }),
    tryGw<{ roles: ModelRoleView[] }>("/api/v1/admin/models"),
    tryGw<Page<Person>>("/api/v1/admin/people", { query: { limit: STAFF_PROBE, active: "true" } }),
    plane ? tryGw<SetupModeState>("/api/v1/admin/setup-mode", { timeoutMs: 5_000 }) : Promise.resolve(null),
    tryGw<{ items: LocalAccountRow[] }>("/api/v1/admin/local-accounts"),
  ]);

  const checks = health.reachable ? Object.entries(health.checks ?? {}) : [];
  const flags = enabledFlags(settings.ok ? settings.data : null);
  const counts = unprocessed.ok ? Object.entries(unprocessed.data.counts) : [];
  const byStage = new Map<string, Record<string, number>>();
  for (const [key, n] of counts) {
    const [stage, st] = key.split(":");
    const row = byStage.get(stage ?? "") ?? {};
    row[st ?? ""] = (row[st ?? ""] ?? 0) + n;
    byStage.set(stage ?? "", row);
  }
  const queued = counts.filter(([k]) => k.endsWith(":pending") || k.endsWith(":running")).reduce((a, [, n]) => a + n, 0);
  const failed = counts.filter(([k]) => k.endsWith(":failed")).reduce((a, [, n]) => a + n, 0);
  // a retired setting is never named among the missing ones
  const missing = settings.ok ? withoutRetired(settings.data).missing_required : [];
  const tz = instanceTz(settings.ok ? settings.data : null);
  const total = report.ok ? Object.values(report.data.by_type).reduce((a, t) => a + t.accepted, 0) : null;

  const chat = models.ok ? models.data.roles?.find((r) => r.role === "chat") : undefined;
  const setupState = setup?.ok && setup.data && typeof setup.data.open === "boolean" ? setup.data : null;
  // local accounts that can sign in now: a password set, not turned off, the person active (the gateway's own sign-in rule)
  const localAccounts = local.ok && Array.isArray(local.data?.items)
    ? local.data.items.filter((a) => a.disabled_at === null && a.person?.active === true && a.has_password === true).length : null;
  const launch = launchList({
    login: session?.login ?? null,
    checks: health.reachable ? health.checks ?? {} : null,
    settings: settings.ok ? settings.data.items : null,
    chat: models.ok ? { connected: Boolean(chat?.connection), allowed: Boolean(chat?.data_policy?.open || chat?.data_policy?.closed) } : null,
    staff: people.ok ? people.data.items.some((p) => p.attrs?.demo !== true && !isTestPerson(p)) : null,
    notReady: extras.adminsLoaded ? (extras.notReady ?? []).map((u) => u.login) : null,
    localAccounts,
    setup: { applies: plane, open: setupState ? setupState.open : null },
    canClose: session?.role === "memory_admin" && view !== "auditor",
  });
  const covered = new Set(launch.covered);
  const allAttention = attentionItems({ checks: health.reachable ? health.checks : null, flags, missing, ...extras, report: report.ok ? report.data : null, tz,
    localSignIn: localAccounts === null ? undefined : localAccounts > 0 });
  const attention = allAttention.filter((a) => !covered.has(a.key));
  // a hidden item loses no information: its text is shown under the step that covers it
  const notes: StepNotes = {};
  for (const a of allAttention) {
    const step = launch.coveredBy[a.key];
    if (step) (notes[step] ??= []).push({ text: a.text, links: a.links });
  }
  const gatewayTile = !health.reachable ? { text: TEXT.unreachable, tone: "bad" } : health.status === "ok" ? { text: TEXT.healthy, tone: "good" }
    : health.status === "degraded" ? { text: TEXT.restricted, tone: "warn" } : { text: TEXT.notResponding, tone: "bad" };
  const modelsStep = launch.steps.find((s) => s.id === "models")?.n ?? 2;

  const states = checks.map(([k, c]) => [k, c, checkState(k, c, flags)] as const);
  const quiet = !launch.complete && unprocessed.ok && counts.every(([, n]) => !n) && report.ok && !Object.keys(report.data.by_type).length;

  const tiles = (
    <div className="stat-tiles">
      <div className="stat-tile"><div className={`v text ${gatewayTile.tone}`}>{gatewayTile.text}</div><div className="k">{TEXT.gateway}</div></div>
      <div className="stat-tile"><Link href="/admin/unprocessed?status=pending,running#items" prefetch={false}><div className={`v ${queued ? "warn" : ""}`}>{unprocessed.ok ? queued : "—"}</div><div className="k">{TEXT.queuedStages}</div></Link></div>
      <div className="stat-tile"><Link href="/admin/unprocessed?status=failed#items" prefetch={false}><div className={`v ${failed ? "bad" : ""}`}>{unprocessed.ok ? failed : "—"}</div><div className="k">{TEXT.failedStages}</div></Link></div>
      <div className="stat-tile"><div className="v">{total ?? "—"}</div><div className="k">{TEXT.receivedInTheLastHours}</div></div>
      <div className="stat-tile"><div className="v">{report.ok ? formatShare(report.data.processed_share) : "—"}</div><div className="k">{TEXT.processedShare}</div></div>
    </div>
  );

  const attentionBlock = attention.length ? (
    <Section title={TEXT.needsAttention}>
      <AttentionList items={attention} />
    </Section>
  ) : null;

  const checksHint = health.reachable ? TEXT.text(versionText(health.version), health.instance ? TEXT.instance(health.instance) : "") : undefined;
  const checksBody = !health.reachable ? <div className="notice danger" role="alert">{health.message}</div> : !checks.length ? <Empty>{TEXT.theGatewayDidNotReturnTheList}</Empty> : (
    <ul className="checks-list">
      {states.map(([k, c, state]) => {
        const link = CHECK_LINKS[k], title = CHECK_TITLES[k] ?? k;
        return (
          <li key={k} className={state}>
            <Icon name={state === "ok" ? "check" : state === "off" ? "minus" : "x"} />
            <span>
              <b>{link ? <Link href={link.href} prefetch={false}>{title}</Link> : title}</b>
              {state === "fail" ? <span className="danger-text">{covered.has(k) ? LAUNCH.failedSeeStep(modelsStep) : TEXT.failedSeeNeedsAttention}</span>
                : state === "off" ? <span className="muted"> — {offText(c.detail ? formatDetailTimes(c.detail, tz) : "")}</span>
                : c.detail ? <span className="muted"> — {formatDetailTimes(c.detail, tz)}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );

  const queueSection = (
    <Section title={TEXT.queueByStage} hint={TEXT.stagesThatAreWaitingRunningOrHave}>
      {!unprocessed.ok ? <LoadError result={unprocessed} what={TEXT.queue} /> : !byStage.size ? <Empty>{TEXT.theQueueIsEmptyAllStagesAre}</Empty> : (
        <>
          <TableWrap>
            <table className="board stage-queue">
              <thead><tr><th>{TEXT.stage}</th>{QUEUE_STATES.map((k) => <th key={k} className="num">{STAGE_STATUS_TITLES[k]}</th>)}</tr></thead>
              <tbody>
                {[...byStage.entries()].map(([stage, row]) => (
                  <tr key={stage}>
                    <td><Link href={`/admin/unprocessed?stage=${encodeURIComponent(stage)}#items`} prefetch={false} title={stage}>{STAGE_TITLES[stage] ?? stage}</Link></td>
                    <td className="num">{row.pending ?? 0}</td>
                    <td className="num">{row.running ?? 0}</td>
                    <td className="num">{row.failed ? <span className="danger-text">{row.failed}</span> : 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
          <p className="hint stage-legend">{rich(TEXT.stageStates, null, { value1: QUEUE_STATES.map((k) => <span key={k}><Badge tone="muted">{STAGE_STATUS_TITLES[k]}</Badge>{" "}</span>) })}</p>
        </>
      )}
      <p className="foot-link"><Link href="/admin/unprocessed" prefetch={false}>{TEXT.processing}</Link></p>
    </Section>
  );

  const daySection = (
    <Section title={TEXT.lastHours} hint={report.ok && report.data.generated_at ? <>{rich(TEXT.generated, null, { value1: <LocalTime iso={report.data.generated_at} /> })}</> : undefined}>
      {!report.ok ? <LoadError result={report} what={TEXT.report} /> : !Object.keys(report.data.by_type).length ? <Empty>{TEXT.noRecordsReceivedInTheLastHours}</Empty> : (
        <TableWrap cards>
          <table className="board">
            <thead><tr><th>{TEXT.type2}</th><th className="num">{TEXT.received2}</th><th className="num">{TEXT.processed2}</th><th className="num">{TEXT.failed2}</th><th className="num">{TEXT.queued2}</th></tr></thead>
            <tbody>
              {Object.entries(report.data.by_type).sort(([a], [b]) => cmp(a, b)).map(([type, t]) => (
                <tr key={type}>
                  <td data-label={TEXT.type}>{RECORD_TYPE_TITLES[type] ?? type}</td>
                  <td className="num" data-label={TEXT.received}>{t.accepted}</td>
                  <td className="num" data-label={TEXT.processed}>{t.processed}</td>
                  <td className="num" data-label={TEXT.failed}>{t.failed ? <span className="danger-text">{t.failed}</span> : 0}</td>
                  <td className="num" data-label={TEXT.queued}>{t.queued}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      )}
      <p className="foot-link"><Link href="/admin/report" prefetch={false}>{TEXT.reportsForOtherPeriods}</Link></p>
    </Section>
  );

  const list = <LaunchList launch={launch} login={session?.login ?? ""} until={setupState?.open ? setupState.until : null} notes={notes} />;

  if (launch.complete) {
    return (
      <PageFrame title={TEXT.overview2} lead={TEXT.instanceStatusAtAGlanceGatewayChecks}>
        <details className="launch-done">
          <summary><Icon name="check" /> {LAUNCH.complete} <span className="more-word">{LAUNCH.showList}</span></summary>
          {list}
        </details>
        {tiles}
        {attentionBlock}
        <div className="overview-grid">
          <Section title={TEXT.gatewayChecks} hint={checksHint}>{checksBody}</Section>
          {queueSection}
        </div>
        {daySection}
      </PageFrame>
    );
  }

  const ok = states.filter(([, , s]) => s === "ok").length, off = states.filter(([, , s]) => s === "off").length, bad = states.filter(([, , s]) => s === "fail").length;
  const openChecks = !health.reachable || states.some(([k, , s]) => s === "fail" && !covered.has(k));
  return (
    <PageFrame title={LAUNCH.title} lead={LAUNCH.lead(launch.required.total - launch.required.done)}>
      {list}
      {attentionBlock}
      {quiet ? (
        <Section title={LAUNCH.summaryTitle}>
          <Empty icon="chart">{LAUNCH.summaryEmpty}</Empty>
        </Section>
      ) : <>{tiles}{queueSection}{daySection}</>}
      <Section title={TEXT.gatewayChecks} hint={checksHint} id="checks"
        fold={{ open: openChecks, state: health.reachable && checks.length ? LAUNCH.checksSummary(ok, bad, off) : null }}>
        {checksBody}
      </Section>
    </PageFrame>
  );
}

/** The launch list: three groups of numbered steps, one action per step, at most one primary action. */
function LaunchList({ launch, login, until, notes }: { launch: LaunchView; login: string; until: string | null; notes: StepNotes }) {
  const { done, total } = launch.required;
  return (
    <section className="start launch" aria-labelledby="launch-title">
      <div className="start-head">
        <div>
          <h2 id="launch-title">{LAUNCH.startTitle}</h2>
          <p>{LAUNCH.startLead}</p>
        </div>
        <div className="start-progress">
          <span aria-hidden="true">{LAUNCH.progress(done, total)}</span>
          <span className="bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={LAUNCH.progressLabel(done, total)}
            aria-label={LAUNCH.progressLabel(done, total)}><i style={{ width: `${Math.round((done / total) * 100)}%` }} /></span>
        </div>
      </div>
      {GROUPS.map((g) => {
        const steps = launch.steps.filter((s) => s.group === g);
        if (!steps.length) return null;
        return (
          <Fragment key={g}>
            <h3 className="launch-group" id={`launch-${g}`}>{LAUNCH.groups[g]}</h3>
            <ol className="start-steps" aria-labelledby={`launch-${g}`} start={steps[0]!.n}>
              {steps.map((s) => <LaunchRow key={s.id} step={s} login={login} until={until} notes={notes[s.id] ?? []} />)}
            </ol>
          </Fragment>
        );
      })}
    </section>
  );
}

function stepSentence(s: LaunchStep, login: string, until: string | null): ReactNode {
  const t = LAUNCH.steps;
  switch (s.id) {
    case "admin": return t.admin.done(login || "—");
    case "models": {
      const v = s.variant as "todo" | "done" | "unknown" | "models_no_address" | "models_not_allowed" | "models_failing";
      return t.models[v] ?? t.models.todo;
    }
    case "signin": return s.state === "done" ? t.signin.done((s.ways ?? []).map((w) => t.signin.ways[w])) : t.signin.todo;
    case "people": return s.variant === "done" ? t.people.done : t.people[s.variant as "people_none" | "people_no_staff" | "people_not_bound"] ?? t.people.people_none;
    case "preview": return t.preview.todo;
    case "finish":
      if (s.state === "unknown") return t.finish.unknown;
      if (s.state === "done") return t.finish.done;
      return until ? rich(t.finish.todo, null, { value1: <LocalTime iso={until} /> }) : t.finish.todoNoTime;
    case "factor": return s.state === "link" ? t.factor.link : t.factor.todo;
    default: return s.state === "done" ? t[s.id].done : t[s.id].todo;
  }
}

function stepTitle(id: LaunchStepId): string { return LAUNCH.steps[id].title; }

function stepAction(s: LaunchStep): ReactNode {
  const t = LAUNCH.steps;
  if (s.state === "done") return <Badge tone="ok">{LAUNCH.stateDone}</Badge>;
  const btn = (href: string, label: string) => <Link href={href} prefetch={false} className={`btn sm${s.primary ? " primary" : ""}`}>{label}</Link>;
  if (s.id === "finish") {
    if (s.state === "unknown") return btn(s.href ?? "/admin/security-mode#setup-mode", t.finish.open);
    if (!s.finish?.button) return <span className="why">{t.finish.onlyAdmin}</span>;
    return (
      <ActionForm action={closeSetupModeAction} submitLabel={SETUP_MODE_TEXT.finishSetup} pendingLabel="…" compact quiet={!s.primary}
        disabled={!s.finish.enabled} note={s.finish.enabled ? undefined : t.finish.afterRequired}
        confirm={{ question: SETUP_MODE_TEXT.finishQuestion, change: SETUP_MODE_TEXT.finishChange, verb: SETUP_MODE_TEXT.finishVerb }}>
        <input type="hidden" name="from" value="home" />
      </ActionForm>
    );
  }
  // a step whose data did not load: a plain link to its page, never the primary action
  if (s.state === "unknown") return s.href ? btn(s.href, s.id === "models" ? t.models.open : t.finish.open) : null;
  const label = s.id === "people" && s.variant === "people_not_bound" ? t.people.actionBind : s.id === "admin" ? ""
    : s.id === "factor" && s.state === "link" ? t.factor.open : t[s.id].action;
  return (
    <>
      {s.optional ? <Badge tone="muted">{LAUNCH.optional}</Badge> : null}
      {s.href && label ? btn(s.href, label) : null}
    </>
  );
}

function LaunchRow({ step: s, login, until, notes }: { step: LaunchStep; login: string; until: string | null; notes: readonly StepNote[] }) {
  const look = STEP_LOOK[s.id];
  const cls = s.state === "done" ? "step-done" : s.state === "partial" ? "step-partial" : "step-todo";
  const mark = s.state === "done" ? LAUNCH.stateDone : s.state === "partial" ? LAUNCH.statePartial : s.state === "unknown" ? LAUNCH.stateUnknown : LAUNCH.stateTodo;
  return (
    <li className={s.primary ? `${cls} launch-next` : cls}>
      <span className="step-mark"><span aria-hidden="true">{s.state === "done" ? <Icon name="check" /> : s.n}</span><span className="vis-hidden">{`${s.n}, ${mark}`}</span></span>
      <span className={`ichip tone-${look.tone}`} aria-hidden="true"><Icon name={look.icon} /></span>
      <div className="step-text">
        <b>{stepTitle(s.id)}</b><span>{stepSentence(s, login, until)}</span>
        {notes.length ? (
          // paragraphs, not list items: every `li` inside the step list is a step row to the shared `.start-steps li` rule
          <div className="launch-notes">
            {notes.map((n) => {
              // the item's own links, without the one the step's button already opens
              const links = n.links.filter((l) => l.href !== s.href);
              return (
                <p key={n.text}>{n.text}{links.map((l) => <Fragment key={l.href}>{" "}<Link href={l.href} prefetch={false}>{l.label}</Link></Fragment>)}</p>
              );
            })}
          </div>
        ) : null}
      </div>
      <div className="launch-act">{stepAction(s)}</div>
    </li>
  );
}
