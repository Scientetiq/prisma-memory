// The card of the code for agents at the top of "Connect an agent", by the state of the code: required and not set up —
// the gate, with the set-up inline; optional and not set up — the same card, calmer; set up — a compact card; not asked
// and not set up — nothing; unreadable — one notice (fail closed). The set-up itself is the one of /external/factor.
// The name of the line in the authenticator app is said only where a line is about to be made: the gate, the calmer
// card and the set-up step; the compact card does not say it (a line made earlier may carry another name).
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { Notice } from "@/components/ui";
import { productName } from "@/i18n/brand";
import { rich } from "@/i18n/rich";
import { hrefWith } from "@/lib/paging";
import { agentCodeText as C } from "@/messages/ws-connect";
import { FactorSetup } from "../external/factor/enroll-form";
import { FACTOR_PATH, WS_EXTERNAL_MESSAGES, type FactorState } from "../external/factor/texts";
import { FactorUnknown } from "../external/parts";

export type AgentCodeCardState = "gate" | "calm" | "done" | "unknown" | "none";

export const agentCodeCardState = (f: FactorState | null): AgentCodeCardState =>
  f === null ? "unknown" : f.enrolled ? "done" : f.mode === "required" ? "gate" : f.mode === "optional" ? "calm" : "none";

/** The name a set-up gives the line in the app: as the gateway reports it, else the product's name. */
export const issuerOf = (f: FactorState): string => (typeof f.issuer === "string" && f.issuer.trim() ? f.issuer.trim() : productName());

/** `agent`: the kind chosen on the page, kept by "Try again" when the state cannot be read. */
export function AgentCodeCard({ factor, agent = "" }: { factor: FactorState | null; agent?: string }) {
  const state = agentCodeCardState(factor);
  if (state === "none") return null;
  if (state === "unknown" || !factor) return <FactorUnknown again={hrefWith("/connect", { agent })} />;
  if (state === "done") {
    return (
      <section className="cn-code ok" id="code" aria-labelledby="code-title">
        <div className="cn-code-head">
          <span className="ichip tone-green"><Icon name="shield" /></span>
          <h2 id="code-title">{WS_EXTERNAL_MESSAGES.secondFactorSetUp}</h2>
        </div>
        {factor.activated_at || factor.label ? (
          <p className="cn-code-facts">
            {factor.activated_at ? <>{rich(C.doneSince, null, { value1: <LocalTime iso={factor.activated_at} /> })} </> : null}
            {factor.label ? rich(C.donePhone, null, { value1: factor.label }) : null}
          </p>
        ) : null}
        <p className={`cn-code-facts${factor.recovery_low ? " low" : ""}`}>{rich(C.codesLeft, null, { value1: factor.recovery_left })}</p>
        {factor.recovery_low ? <Notice tone="warn">{C.codesLow}</Notice> : null}
        <p className="cn-code-link"><a href={FACTOR_PATH}>{C.manage}</a></p>
        <details className="cn-code-what">
          <summary>{C.whatIs}</summary>
          <p>{C.whatIsText}</p>
        </details>
      </section>
    );
  }
  const gate = state === "gate";
  const issuer = issuerOf(factor);
  return (
    <section className={`cn-code ${gate ? "gate" : "calm"}`} id="code" aria-labelledby="code-title">
      <div className="cn-code-head">
        <span className={`ichip tone-${gate ? "amber" : "violet"}`}><Icon name="shield" /></span>
        <h2 id="code-title">{gate ? C.gateTitle : C.optionalTitle}</h2>
      </div>
      <p className="cn-code-lead">{gate ? C.gateLead : C.optionalLead}</p>
      <p className="cn-code-lead cn-code-two">{rich(C.twoCodes, null, { value1: <b>{issuer}</b> })}</p>
      <FactorSetup kind="enroll" page="connect" askLabel={false} issuer={issuer} />
    </section>
  );
}
