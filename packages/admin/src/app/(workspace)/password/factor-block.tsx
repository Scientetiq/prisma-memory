// The section "Code at sign-in" of the page "Sign-in and password": the state (none / active since … / required by the
// administrator), then the actions that fit it. Rendered on the server from the state answer only — no secret, no code.
import { Block } from "@/components/block";
import { LocalTime } from "@/components/local-time";
import { Notice } from "@/components/ui";
import { rich } from "@/i18n/rich";
import type { LocalFactorStatus } from "@/lib/local-factor";
import { LOCAL_FACTOR } from "@/messages/local-factor";
import { factorConfirmAction, factorDisableAction, factorRenewAction, factorReplaceAction, factorSetupAction } from "./factor-actions";
import { FactorCodes, FactorDisable, FactorRenew, FactorSetupFlow } from "./factor-section";

// FactorCodes is the one child of the block in every state: the render after a confirmed setup (state "active") keeps it
// mounted, and with it the recovery codes it holds.
export function FactorSection({ s }: { s: LocalFactorStatus }) {
  return (
    <Block id="code" icon="lock" title={LOCAL_FACTOR.sectionTitle} hint={LOCAL_FACTOR.sectionLead}>
      <FactorCodes>
        <p>
          {s.enrolled
            ? rich(LOCAL_FACTOR.stateActive, { tag0: () => <LocalTime iso={s.activated_at} relative={false} /> })
            : LOCAL_FACTOR.stateNone}
          {s.required ? <> {LOCAL_FACTOR.stateRequired}</> : null}
        </p>
        {s.enrolled ? <p className="hint">{LOCAL_FACTOR.recoveryLeft(s.recovery_left)}</p> : null}
        {!s.enrolled && s.pending ? <Notice tone="info">{LOCAL_FACTOR.pending}</Notice> : null}
        {!s.enrolled ? (
          <FactorSetupFlow start={factorSetupAction} confirm={factorConfirmAction} withCode={false} label={LOCAL_FACTOR.setupStart} hint={LOCAL_FACTOR.setupHint} />
        ) : (
          <>
            <h3>{LOCAL_FACTOR.replaceTitle}</h3>
            <FactorSetupFlow start={factorReplaceAction} confirm={factorConfirmAction} withCode label={LOCAL_FACTOR.replaceStart} hint={LOCAL_FACTOR.replaceHint} />
            <h3>{LOCAL_FACTOR.renewTitle}</h3>
            <FactorRenew action={factorRenewAction} />
            <h3>{LOCAL_FACTOR.offTitle}</h3>
            {s.required ? <p>{LOCAL_FACTOR.offRequired}</p> : <FactorDisable action={factorDisableAction} />}
          </>
        )}
      </FactorCodes>
    </Block>
  );
}
