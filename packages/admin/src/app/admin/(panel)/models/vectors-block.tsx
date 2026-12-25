// The stale vectors of the semantic search and the one-shot request to recompute them. The block takes the result of its
// own read and nothing else of the page; an answer that is not one of that route is a failed read of the block alone.
// While a recompute is requested there is no button: the worker ends the request.
import { ActionForm } from "@/components/action-form";
import { Notice, Section } from "@/components/ui";
import type { Result } from "@/lib/api";
import { formatNumber } from "@/i18n/format";
import { models as t } from "@/messages/m-models";
import { recomputeStaleAction } from "./actions";
import { isStaleVectors, machineCode, utcMinute, type StaleVectors } from "./view";

const count = (n: number | null): string => n === null ? t.vectors.unknownNumber : formatNumber(n);
const minute = (at: string | null): string | null => at === null ? null : utcMinute(at);

function VectorsState({ view }: { view: StaleVectors }) {
  const { recompute_stale: requested, sources, progress } = view;
  // numbers stored at or before the rebuilding moment of the source say nothing of its vectors after that moment: they
  // are not shown. What is shown is an observation the worker stored, given with its time, not a count made now
  const shown = requested && progress?.current && sources.some((s) => s.rebuilding && s.id === progress.to) ? progress : null;
  return <>
    {progress?.stop ? <Notice tone="warn">{t.vectors.stopped} · <code className="code">{machineCode(progress.stop)}</code></Notice> : null}
    {sources.map((s) => <div key={s.id}>
      {s.rebuilding ? <p>{t.vectors.stale(s.id, count(s.stale), minute(s.changed_at))}</p> : null}
      {s.adopted ? <p>{t.vectors.adopted(s.id, count(s.adopted_vectors))}</p> : null}
    </div>)}
    {requested ? <p>{t.vectors.requested}</p> : null}
    {shown?.to
      ? <p>{t.vectors.progress(shown.to, count(shown.done), count(shown.chunks), utcMinute(shown.at))}</p> : null}
    {!requested && !sources.length ? <p>{t.vectors.none}</p> : null}
    {/* a failed result goes to the panel's messages too: the read that follows can replace or remove this form */}
    {!requested && sources.length ? <ActionForm action={recomputeStaleAction} submitLabel={t.vectors.button} pendingLabel={t.working} notify toastFailure
      confirm={{ question: t.vectors.confirmQuestion, change: t.vectors.confirmChange, verb: t.vectors.confirmVerb, mark: true }}>{null}</ActionForm> : null}
  </>;
}

export function VectorsBlock({ result }: { result: Result<StaleVectors> }) {
  return <Section title={t.vectors.title} id="models-vectors" hint={t.vectors.hint}>
    {result.ok && isStaleVectors(result.data) ? <VectorsState view={result.data} />
      : <Notice tone="danger">{t.loadFailed} · <code className="code">{result.ok ? "bad_response" : machineCode(result.code)}</code></Notice>}
  </Section>;
}
