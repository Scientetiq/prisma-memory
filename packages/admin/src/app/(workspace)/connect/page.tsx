import { agentCodeText, notSetUpText as N, pageText as M } from "@/messages/ws-connect";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { LoadError, Notice, PageHead, Section } from "@/components/ui";
import { OnceSecretHolder, OnceSecretView } from "@/components/once-secret";
import { productName } from "@/i18n/brand";
import { connectPath, shapedSummary, summaryShaped, type ExternalState } from "@/lib/external-access";
import { PERSONAL_LINK_SLOT } from "@/lib/links";
import { requireWorkspace } from "@/lib/me";
import { meGw, type MeResult } from "@/lib/me-api";
import { externalSummary } from "@/lib/nav";
import { param, type SearchParams } from "@/lib/paging";
import { holdsAdministratorRole } from "@/lib/panel-link.server";
import { CONNECT_PLAIN } from "@/lib/plain";
import { PREVIEW_TEXT } from "@/lib/preview";
import { clientHeaders } from "@/lib/workplace-login";
import { WS_EXTERNAL_MESSAGES } from "@/messages/ws-external";
import { FactorCodesHolder, FactorCodesView } from "../external/factor/enroll-form";
import { connectLead, ConnectNotOpen, outsideConnect } from "./outside";

export function generateMetadata(): Metadata { return { title: M.connectAnAgent }; }

/** One page for connecting an agent; the installation decides what it shows, never the person or the query: sign-in from
 *  outside open — the company connectors and addresses only; linked to an external part but not open — a notice; no
 *  external part — that connecting agents is not set up yet, and nothing to connect with. The summary is read for this
 *  render (with the browser's address, as switching access on needs it); when that read fails, the menu's last summary
 *  decides, and with none at all the page shows the read error and no way of connecting. */
export default async function ConnectPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { session } = await requireWorkspace();
  if (session.preview) return <><PageHead title={CONNECT_PLAIN.title} /><Notice tone="info">{PREVIEW_TEXT.previewDeniedHint}</Notice></>;
  const sp = await searchParams;
  // an empty or shapeless answer of 200 counts as a failed read
  const readSummary = async (): Promise<MeResult<ExternalState>> =>
    shapedSummary(await meGw<ExternalState>(session.key, "/api/v1/me/external", { headers: clientHeaders(await headers()) }));
  const res = await readSummary();
  const last = res.ok ? null : (await externalSummary(session.key)).data;
  const known = res.ok ? res.data : summaryShaped(last) ? last : null;
  const path = known ? connectPath(known) : null;
  if (path === "on") return outsideConnect({ sessionKey: session.key, res, agent: param(sp, "agent"), readSummary });
  if (path === "off") return <ConnectNotOpen />;
  // the way is unknown: the read error and no step; the person's own link and the recovery codes shown a moment ago stay
  // on screen (both holders stand where the open page has them)
  if (path === null) {
    return <><PageHead title={CONNECT_PLAIN.title} lead={connectLead(false)} />
      <OnceSecretHolder>
        <FactorCodesHolder after={agentCodeText.afterSetUp}>
          {!res.ok ? <LoadError result={res} what={WS_EXTERNAL_MESSAGES.externalAccessStatus} /> : null}<FactorCodesView /><OnceSecretView slot={PERSONAL_LINK_SLOT} />
        </FactorCodesHolder>
      </OnceSecretHolder></>;
  }
  return <ConnectNotSetUp admin={await holdsAdministratorRole(session.key)} />;
}

/** No external part in this installation: agents have no way to connect yet. Text only — no key, command or address. */
function ConnectNotSetUp({ admin }: { admin: boolean }) {
  return <>
    <PageHead title={CONNECT_PLAIN.title} />
    <Section title={N.heading} id="not-set-up" icon="plug">
      <p>{N.text(productName())}</p>
      {admin ? <p>{N.admin}</p> : null}
    </Section>
  </>;
}
