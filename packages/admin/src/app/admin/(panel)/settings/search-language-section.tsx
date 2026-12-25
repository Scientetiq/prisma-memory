import type { ReactNode } from "react";
import { ActionForm } from "@/components/action-form";
import { LocalTime } from "@/components/local-time";
import { Field, LoadError, Notice, Section, TableWrap, type NoticeTone } from "@/components/ui";
import { formatCount } from "@/i18n/format";
import type { Result } from "@/lib/api";
import { truncate } from "@/lib/format";
import { CLASS_TITLES } from "@/lib/labels";
import { sameList, searchLanguageStatusOf, STOPS_THAT_CLEAR, type SearchLanguageStatus } from "@/lib/search-language";
import { settingLabel } from "@/lib/setting-labels";
import { PAGE_TEXT, SEARCH_LANGUAGE as T } from "@/messages/panel-settings";
import { changeSearchLanguageAction } from "./search-language-actions";

export const SEARCH_LANGUAGE_ID = "search-language";

const CLASSES = ["open", "closed"] as const;
const TONES: Record<Exclude<SearchLanguageStatus["state"], "idle">, NoticeTone> =
  { accepted: "info", running: "info", stopped: "warn", defect: "danger" };
const DETAIL_MAX = 200;

const names = (list: readonly string[]): string => list.join(", ");
const dbName = (cls: "open" | "closed"): string => CLASS_TITLES[cls] ?? cls;

function stepText(step: string | null): string | null {
  switch (step) {
    case "first": return T.stepFirst;
    case "second": return T.stepSecond;
    case "announced": case "first_end": case "second_end": return T.stepWaits;
    default: return null;
  }
}

/** The step each database has reached and the passages examined in it, as far as either is known. */
function stepLines(s: SearchLanguageStatus): ReactNode[] {
  return CLASSES.flatMap((cls) => {
    const d = s.databases?.[cls];
    if (!d) return [];
    const examined = d.done !== null && d.total !== null && d.total >= d.done
      ? T.examined(formatCount(d.done), formatCount(d.total)) : null;
    const parts = [stepText(d.step), examined].filter((x) => x !== null);
    return parts.length ? [<><strong>{dbName(cls)}</strong> — {parts.join(" · ")}</>] : [];
  });
}

/** An open change, one that is being completed, or a defect: what is known of it now. */
function StateNotice({ s }: { s: SearchLanguageStatus }) {
  if (s.state === "idle") return null;
  const target = s.request ? names(s.request.target) : null;
  let head: string | null = null;
  const lines: ReactNode[] = [];
  if (s.state === "defect") {
    head = T.defect;
    if (s.defect) lines.push(`${s.defect.text}.`);
    lines.push(T.defectStep);
  } else if (s.state === "stopped") {
    if (target !== null && s.stop) head = T.stopped(target, s.stop.text);
    if (STOPS_THAT_CLEAR.includes(s.stop?.id ?? null)) lines.push(T.stoppedGoesOn);
  } else if (s.phase === "recovering") head = T.recovering;
  else if (target !== null) head = s.state === "accepted" ? T.accepted(target) : T.running(target);

  if (s.state === "stopped" || (s.state === "running" && s.phase !== "closing")) lines.push(...stepLines(s));
  if (s.progress_at) lines.push(<>{T.lastEntry} <LocalTime iso={s.progress_at} /></>);
  if (s.preference.differs_from_target === true && target !== null)
    lines.push(T.differs(names(s.preference.wanted), target));
  if (head === null && !lines.length) return null;
  return (
    <Notice tone={TONES[s.state]}>
      {head === null ? null : <strong>{head}</strong>}
      {lines.length ? <ul className="lines">{lines.map((line, n) => <li key={n}>{line}</li>)}</ul> : null}
    </Notice>
  );
}

/** The change that ended last: what is past, told as such. */
function LastChange({ last }: { last: SearchLanguageStatus["last"] }) {
  if (!last) return null;
  const { cls, config } = last.reason?.id === "fts_title_limit" ? last.reason.args : {};
  const cancelled = last.outcome === "not_changed" && (cls === "open" || cls === "closed") && typeof config === "string"
    ? T.titleCancelled(dbName(cls), config) : null;
  return (
    <>
      {last.outcome === "switched" ? <p>{T.lastSwitched(names(last.target))}</p> : null}
      {last.outcome === "not_changed" ? <p>{T.lastNotChanged}</p> : null}
      {cancelled ? <p>{cancelled}</p> : null}
      {last.preference_put_back === true ? <p>{T.putBack}</p> : null}
      {last.done_at ? <p className="hint">{T.ended} <LocalTime iso={last.done_at} /></p> : null}
    </>
  );
}

/** The databases to which the workers' last comparison could not apply the list that is wanted now. */
function NotApplied({ s }: { s: SearchLanguageStatus }) {
  const wanted = s.preference.wanted;
  return CLASSES.map((cls) => {
    const stored = s.reconcile?.[cls], d = s.databases?.[cls];
    if (!stored?.desired || !d || !["unknown_config", "failed"].includes(stored.state)) return null;
    if (!sameList(stored.desired, wanted) || (d.applied && sameList(d.applied, wanted))) return null;
    const detail = stored.state === "unknown_config" && stored.detail ? ` ${truncate(stored.detail, DETAIL_MAX)}` : "";
    return <Notice key={cls} tone="warn">{T.notApplied(dbName(cls))}{detail}</Notice>;
  });
}

/**
 * The first submit shows what the change would do; the box it brings confirms the change. Without a status there is
 * nothing to submit, and the answer to the last submit stays: the form component keeps it while it stands in one place.
 */
function ChangeForm({ s }: { s: SearchLanguageStatus | null }) {
  if (!s) return <ActionForm action={changeSearchLanguageAction} submitLabel="">{null}</ActionForm>;
  const wanted = names(s.preference.wanted);
  const presets = s.presets.map((p) => `${p.locale}: ${names(p.configs)}`).join("; ");
  return (
    <ActionForm action={changeSearchLanguageAction} submitLabel={T.submit} pendingLabel={PAGE_TEXT.checking}
      ask={[{ name: "confirm_change", label: T.confirm(wanted) }]}>
      <Field label={settingLabel("search", "fts_configs")} hint={T.fieldHint(presets)}>
        <input type="text" name="configs" defaultValue={wanted} autoComplete="off" spellCheck={false} />
      </Field>
    </ActionForm>
  );
}

/**
 * The language of keyword search as the gateway read it when the page was loaded. `emergency` — the session is one of
 * emergency access, which reads the state and cannot start a change.
 */
export function SearchLanguageSection({ res, emergency }: { res: Result<unknown>; emergency: boolean }) {
  if (!res.ok && res.status === 404) return null;
  const s = res.ok ? searchLanguageStatusOf(res.data) : null;
  // without certain steps the state is that of the request alone, and the rest may be older: nothing is told from it
  const sure = s?.steps_known ? s : null, idle = sure?.state === "idle" ? sure : null;
  const saved = sure?.preference.source === "setting";
  // always the same three children: the answer to a submit is kept only while the form stands at the same place
  return (
    <Section title={T.title} id={SEARCH_LANGUAGE_ID} hint={sure ? T.about : undefined}>
      <div className="pre-line">
        {!s ? <LoadError result={res.ok ? { code: "bad_response", message: "" } : res} what={T.title} />
          : !sure ? <Notice tone="info">{T.changing}</Notice> : (
            <>
              <TableWrap>
                <table className="board">
                  <tbody>
                    {CLASSES.map((cls) => {
                      const list = sure.databases?.[cls].applied;
                      return <tr key={cls}><td className="nowrap">{dbName(cls)}</td><td>{list ? names(list) : "—"}</td></tr>;
                    })}
                  </tbody>
                </table>
              </TableWrap>
              <p>
                {saved ? T.saved(names(sure.preference.stored ?? sure.preference.wanted))
                  : T.byLanguage(names(sure.preference.wanted))}
                {sure.preference.applied === false ? ` ${saved ? T.savedNotEverywhere : T.listNotEverywhere}` : null}
              </p>
              <StateNotice s={sure} />
              {idle ? <LastChange last={idle.last} /> : null}
              {idle ? <NotApplied s={idle} /> : null}
              <p className="hint">{T.asLoaded}</p>
            </>
          )}
        {!emergency ? <ChangeForm s={idle} /> : idle ? <p>{T.emergency}</p> : null}
        {sure?.export_on ? <p className="hint">{T.externalCopy}</p> : null}
      </div>
    </Section>
  );
}
