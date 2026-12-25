import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { Empty, Field, Notice, Section, TableWrap } from "@/components/ui";
import { guardAuditorPage } from "@/lib/admin-guard";
import { tryGw } from "@/lib/api";
import { param, slicePage, type SearchParams } from "@/lib/paging";
import { formatNumber } from "@/i18n/format";
import { models as t } from "@/messages/m-models";
import { ModelForm } from "./model-form";
import { VectorsBlock } from "./vectors-block";
import { ROLES, machineCode, roleSnapshot, type ModelRoleView, type Preset, type StaleVectors, type UsageResponse } from "./view";
import styles from "./models.module.css";

export function generateMetadata(): Metadata { return { title: t.title }; }

export default async function ModelsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await guardAuditorPage();
  const sp = await searchParams;
  const group = (["day", "role", "model", "stage"] as const).find((g) => g === param(sp, "group")) ?? "day";
  const now = Date.now(), from = new Date(now - 29 * 86400000).toISOString().slice(0, 10), to = new Date(now).toISOString().slice(0, 10);
  const [connections, catalog, usage, vectors] = await Promise.all([
    tryGw<{ roles: ModelRoleView[] }>("/api/v1/admin/models"),
    tryGw<{ presets: Preset[] }>("/api/v1/admin/models/presets"),
    tryGw<UsageResponse>("/api/v1/admin/models/usage", { query: { from, to, group } }),
    tryGw<StaleVectors>("/api/v1/admin/models/vectors"),
  ]);
  const paged = slicePage(usage.ok ? usage.data.rows : [], param(sp, "page"), 10);
  const num = (value: string) => formatNumber(Number(value));
  const money = (value: string) => formatNumber(Number(value) / 1000000, { minimumFractionDigits: 4, maximumFractionDigits: 6 });
  const td = (label: string, value: string) => <td className="num" data-label={label}>{value}</td>;
  return <PageFrame title={t.title} lead={t.lead}>
    <nav className={styles.links} aria-label={t.advanced}>
      <a href="/admin/settings?cat=models">{t.advanced}</a><a href="/admin/anchors">{t.anchors}</a><a href="/admin/approvals">{t.approvals}</a>
    </nav>
    <p className="hint">{t.protections}</p>
    {!connections.ok || !catalog.ok ? <Notice tone="danger">{t.loadFailed} · <code className="code">{machineCode(!connections.ok ? connections.code : !catalog.ok ? catalog.code : null)}</code></Notice>
      : <div className={styles.cards}>{ROLES.map((role) => {
        const view = connections.data.roles.find((r) => r.role === role);
        return view ? <ModelForm key={roleSnapshot(view)} role={view} presets={catalog.data.presets} />
          : <section key={role} id={`model-${role}`} className={`sec ${styles.card}`} aria-labelledby={`model-${role}-title`}>
            <h2 className="sec-title" id={`model-${role}-title`}>{t.roles[role]}</h2><Notice tone="danger">{t.loadFailed}</Notice></section>;
      })}</div>}
    <VectorsBlock result={vectors} />
    <Section title={t.usage} id="models-usage" hint={<>{t.period(from, to)}<br />{t.usageHint}</>}>
      <form className="filter-form" method="get">
        <Field label={t.group}>
          <select id="usage-group" name="group" defaultValue={group}>{(["day", "role", "model", "stage"] as const).map((g) => <option key={g} value={g}>{t.groups[g]}</option>)}</select>
        </Field>
        <button type="submit" className="btn">{t.apply}</button>
      </form>
      {!usage.ok ? <Notice tone="danger">{t.loadFailed} · <code className="code">{machineCode(usage.code)}</code></Notice> : <>
        {usage.data.budget ? <div className="hint">
          <p>{t.budget}: {usage.data.budget.enforced ? t.enforced : t.notEnforced}
            {usage.data.budget.unenforced ? <> · <code className="code">{machineCode(usage.data.budget.unenforced)}</code></> : null}</p>
          {usage.data.budget.exhausted ? <Notice tone="warn" role="status">{t.exhausted}: <code className="code">{usage.data.budget.exhausted}</code></Notice> : null}
          {usage.data.budget.warning ? <p>{t.warning}: <code className="code">{usage.data.budget.warning}</code></p> : null}
          <p>{t.spentDay}: {formatNumber(usage.data.budget.spent_day)} · {t.spentMonth}: {formatNumber(usage.data.budget.spent_month)}</p>
        </div> : <p className="hint">{t.budget}: {t.unknown}</p>}
        {!paged.total ? <Empty>{t.emptyUsage}</Empty> : <>
          <TableWrap cards>
            <table className="board"><caption className={styles.caption}>{t.usage}</caption><thead><tr>
              <th scope="col">{t.groups[group]}</th><th scope="col" className="num">{t.calls}</th><th scope="col" className="num">{t.input}</th>
              <th scope="col" className="num">{t.cached}</th><th scope="col" className="num">{t.output}</th><th scope="col" className="num">{t.search}</th>
              <th scope="col" className="num">{t.cost}</th><th scope="col" className="num">{t.unpriced}</th><th scope="col" className="num">{t.estimated}</th>
            </tr></thead><tbody>{paged.items.map((row, i) => <tr key={i}>
              <th scope="row" data-label={t.groups[group]}>{row.group_key}</th>{td(t.calls, num(row.calls))}{td(t.input, num(row.input_tokens))}
              {td(t.cached, num(row.cached_input_tokens))}{td(t.output, num(row.output_tokens))}{td(t.search, num(row.search_units))}
              {td(t.cost, money(row.cost_micros))}{td(t.unpriced, num(row.unpriced_calls))}{td(t.estimated, num(row.estimated_calls))}
            </tr>)}</tbody></table>
          </TableWrap>
          <nav className="pager-links" aria-label={t.usage}>
            {paged.page > 1 ? <a href={`/admin/models?group=${group}&page=${paged.page - 1}`}>{t.previous}</a> : null}
            <span>{t.pages(paged.page, paged.pages)}</span>
            {paged.page < paged.pages ? <a href={`/admin/models?group=${group}&page=${paged.page + 1}`}>{t.next}</a> : null}
          </nav>
        </>}
      </>}
    </Section>
  </PageFrame>;
}
