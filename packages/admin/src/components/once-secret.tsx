"use client";
// A secret shown once (a sign-in link) needs a holder of its own. The holder sits at a fixed place of the page, keyed by
// nothing, so it outlives the refresh that follows the call and the rows that come and go with it (a reissued team link
// gets a new id, so its row is a new row). The buttons and forms that make the call only start it through the holder.
// The answer lives only in the holder's memory and leaves with it. It never travels back to the server: a call
// gets its own argument (a mode, an id, the fields of a form), never a previous answer, so no later request, form
// state or log line of the framework carries it; nothing is put in a URL or in browser storage. Without JavaScript
// the controls stay disabled, so no plain form post can return a secret into the page's HTML.
import { createContext, Fragment, startTransition, useCallback, useContext, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import type { ActionResult, ActionState } from "@/lib/action-state";
import { ResultBox } from "./action-form";
import { ConfirmDialog, confirmSpec, type ConfirmSpec } from "./confirm-dialog";

/** A server action called with its own argument only. */
export type OnceCall<A> = (arg: A) => Promise<ActionState>;

interface Shown { slot: string; state: ActionResult }
interface Holder {
  shown: Shown | null;
  busy: string | null;
  run: (slot: string, token: string, call: () => Promise<ActionState>, after?: (state: ActionResult) => void) => void;
}

const HolderContext = createContext<Holder | null>(null);

export function OnceSecretHolder({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, start] = useTransition();
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const run = useCallback<Holder["run"]>((slot, token, call, after) => {
    setShown(null);
    setBusy(token);
    start(async () => {
      let res: ActionState = null;
      try {
        res = await call();
      } finally {
        const done = res;
        if (mounted.current) startTransition(() => { setBusy(null); if (done) setShown({ slot, state: done }); });
      }
      if (res && mounted.current) after?.(res);
    });
  }, []);
  return <HolderContext.Provider value={{ shown, busy, run }}>{children}</HolderContext.Provider>;
}

/** The last answer of the holder for this slot, or null. */
export function useOnceAnswer(slot: string): ActionResult | null {
  const h = useContext(HolderContext);
  return h?.shown?.slot === slot ? h.shown.state : null;
}

/** Where the answer of a slot (the message, and the secret with its copy button) is shown. */
export function OnceSecretView({ slot }: { slot: string }) {
  const state = useOnceAnswer(slot);
  return state ? <ResultBox state={state} /> : null;
}

function useHydrated(): boolean {
  const [live, setLive] = useState(false);
  useEffect(() => setLive(true), []);
  return live;
}

interface ButtonProps<A> {
  slot: string;
  call: OnceCall<A>;
  arg: A;
  label: string;
  pendingLabel?: string;
  confirm?: ConfirmSpec;
  danger?: boolean;
  quiet?: boolean;
}

/** A button that makes the call through the holder, after its confirmation when it has one. */
export function OnceSecretButton<A extends string>({ slot, call, arg, label, pendingLabel, confirm, danger = false, quiet = false }: ButtonProps<A>) {
  const h = useContext(HolderContext);
  const live = useHydrated();
  const [asking, setAsking] = useState<ConfirmSpec | null>(null);
  const token = `${slot}:${arg}`;
  const go = () => h?.run(slot, token, () => call(arg));
  const spec = confirmSpec(confirm, label, undefined, danger);
  return (
    <>
      <button type="button" className={danger ? "btn danger" : quiet ? "btn" : "btn primary"} disabled={!live || !h || h.busy !== null}
        onClick={() => (spec ? setAsking(spec) : go())}>
        {h?.busy === token ? pendingLabel ?? label : label}
      </button>
      {spec ? <ConfirmDialog spec={asking} onCancel={() => setAsking(null)} onConfirm={() => { setAsking(null); go(); }} /> : null}
    </>
  );
}

/** A form whose fields go to the call, after its confirmation when it has one; the answer is shown under it (unless
 *  the slot's view stands elsewhere on the page) and the fields are cleared after a success (the children are mounted
 *  anew, so fields that keep their own state start over too). `token` tells this form's
 *  call apart from other forms of the same slot (a row's id). */
export function OnceSecretForm({ slot, call, submitLabel, pendingLabel, children, confirm, danger = false, token, result = true }: {
  slot: string; call: OnceCall<FormData>; submitLabel: string; pendingLabel?: string; children: ReactNode;
  confirm?: ConfirmSpec; danger?: boolean; token?: string; result?: boolean;
}) {
  const h = useContext(HolderContext);
  const live = useHydrated();
  const ref = useRef<HTMLFormElement>(null);
  const [asking, setAsking] = useState<{ spec: ConfirmSpec; data: FormData } | null>(null);
  const [round, setRound] = useState(0);
  const mine = token ?? slot;
  const go = (data: FormData) => h?.run(slot, mine, () => call(data), (res) => { if (res.ok) { ref.current?.reset(); setRound((n) => n + 1); } });
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!h || h.busy !== null) return;
    const data = new FormData(e.currentTarget);
    const spec = confirmSpec(confirm, submitLabel, data, danger);
    if (spec) setAsking({ spec, data }); else go(data);
  }
  return (
    <form ref={ref} onSubmit={onSubmit} className="form full">
      <Fragment key={round}>{children}</Fragment>
      <div className="form-actions">
        <button type="submit" className={danger ? "btn danger" : "btn primary"} disabled={!live || !h || h.busy !== null}>{h?.busy === mine ? pendingLabel ?? submitLabel : submitLabel}</button>
      </div>
      {confirm ? <ConfirmDialog spec={asking?.spec ?? null} onCancel={() => setAsking(null)} onConfirm={() => { const d = asking?.data; setAsking(null); if (d) go(d); }} /> : null}
      {result ? <OnceSecretView slot={slot} /> : null}
    </form>
  );
}
