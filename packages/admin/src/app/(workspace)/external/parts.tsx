// Blocks of "Connect an agent" while sign-in from outside is open: the second-factor gate in place of the steps, the
// suggestion above them, and the programs that take the person's own link (only while the installation offers personal
// links).
import { Notice } from "@/components/ui";
import type { ExternalProgram } from "@/lib/external-access";
import { takesPersonalLink } from "@/lib/links";
import { LINK_TEXT } from "@/messages/links";
import { LinkGuide } from "./link-guide";
import { FACTOR_PATH, WS_EXTERNAL_MESSAGES } from "./factor/texts";

/** The programs a person may connect with a personal link: kinds that discover the sign-in server under a path. */
export const personalPrograms = (programs: readonly ExternalProgram[]): ExternalProgram[] => programs.filter(takesPersonalLink);

export function PersonalPrograms({ programs, linkIssued }: { programs: readonly ExternalProgram[]; linkIssued: boolean }) {
  const own = personalPrograms(programs).map((p) => ({ client_id: p.client_id, kind: p.kind, title: p.title, discovery: p.discovery ?? null }));
  return <LinkGuide programs={own} linkIssued={linkIssued} />;
}

/** Mode `required` and no factor: the only thing in place of the steps. An attempt without a factor is refused and
 *  counts against the company address, so the page offers no step until the factor is set up. */
export function FactorFirst() {
  return (
    <Notice tone="warn">
      <p><strong>{LINK_TEXT.factorFirstTitle}</strong></p>
      <p>{LINK_TEXT.factorFirstText}</p>
      <p><a className="btn primary" href={FACTOR_PATH}>{WS_EXTERNAL_MESSAGES.setUpSecondFactor2}</a></p>
    </Notice>
  );
}

/** The second-factor state could not be read: the mode may be `required`, so, as with the gate, no step is offered
 *  (fail closed); one line asks the person to try again. */
export function FactorUnknown() {
  return <Notice tone="warn">{LINK_TEXT.factorUnknown}</Notice>;
}

/** Mode `optional` and no factor: a short suggestion above the steps. */
export function FactorSuggest() {
  return <p className="hint">{LINK_TEXT.factorSuggest} <a href={FACTOR_PATH}>{WS_EXTERNAL_MESSAGES.setUpSecondFactor2}</a></p>;
}
