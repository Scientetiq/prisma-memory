// Blocks of "Connect an agent" while sign-in from outside is open: the notice in place of the code for agents when its
// state cannot be read, and the programs that take the person's own link (only while the installation offers personal
// links).
import { Notice } from "@/components/ui";
import type { ExternalProgram } from "@/lib/external-access";
import { takesPersonalLink } from "@/lib/links";
import { LINK_TEXT } from "@/messages/links";
import { agentCodeText } from "@/messages/ws-connect";
import { LinkGuide } from "./link-guide";

/** The programs a person may connect with a personal link: kinds that discover the sign-in server under a path. */
export const personalPrograms = (programs: readonly ExternalProgram[]): ExternalProgram[] => programs.filter(takesPersonalLink);

export function PersonalPrograms({ programs, linkIssued }: { programs: readonly ExternalProgram[]; linkIssued: boolean }) {
  const own = personalPrograms(programs).map((p) => ({ client_id: p.client_id, kind: p.kind, title: p.title, discovery: p.discovery ?? null }));
  return <LinkGuide programs={own} linkIssued={linkIssued} />;
}

/** The state of the code for agents could not be read: it may be required, so, as with the gate, no step is offered
 *  (fail closed); one line and a way to try again (`again`: this page with the agent chosen on it). */
export function FactorUnknown({ again = "/connect" }: { again?: string }) {
  return <Notice tone="warn"><p>{LINK_TEXT.factorUnknown}</p><p><a href={again}>{agentCodeText.tryAgain}</a></p></Notice>;
}
