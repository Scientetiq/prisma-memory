// "Connect an agent" while sign-in from outside is open in the installation: the card of the code for agents at the top,
// then two zones — the company's Claude account (the organisation's Claude connectors) and any other agent through its
// company address (the sentence for the agent, a settings snippet or the clicks, the live status line); an organisation
// connector of another kind has its own block between them — then the person's connections and, folded, the person's
// own switch-off. While the code for agents is required and not set up, the zones are a muted, inert preview built from
// the summary alone; while its state is unknown, nothing of them is drawn. Nothing of the wizard inside the
// company network is read or shown here. The company addresses arrive as the answer of one call in this render and go
// no further than the text shown: no memo, no cache, no client state of their own.
import type { ReactNode } from "react";
import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { connectionKindTitle, ConnectionCard } from "@/components/agent-card";
import { CopyBlock } from "@/components/copy-block";
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { OnceSecretButton, OnceSecretHolder, OnceSecretView } from "@/components/once-secret";
import { Badge, Empty, LoadError, Notice, PageHead, Section } from "@/components/ui";
import { rich } from "@/i18n/rich";
import { agentPasswordOf, disabledText, DISABLE_CONFIRM, EXTERNAL_ACCESS_MESSAGES, passwordSource, REVOKE_ALL_CONFIRM, undoneBy, writingOpen, type ExternalState } from "@/lib/external-access";
import { accessView, addressOf, agentGuide, PERSONAL_LINK_SLOT, personalLinkView, type AccessView, type AgentAddress, type AgentGuide, type ExternalAgent, type PersonalLinkAnswer, type ProgramRef } from "@/lib/links";
import { readAgentAddresses, readMyLink } from "@/lib/links-api";
import { meGw, type MeResult } from "@/lib/me-api";
import type { OAuthConnectionsPage } from "@/lib/connections";
import { hrefWith } from "@/lib/paging";
import { SECTION_TITLES } from "@/lib/plain";
import { LINK_REISSUE_CONFIRM, LINK_TEXT, SWITCH_ON_CONFIRM } from "@/messages/links";
import { agentCodeText, outsideText as T } from "@/messages/ws-connect";
import { revokeConnectionAction } from "./actions";
import { AgentCodeCard } from "./agent-code";
import { AgentPasswordBlock } from "./agent-password";
import { ClaudeOAuthForm } from "./claude-form";
import { CopyButton, CopyChip } from "./copy-button";
import { ConnectWatch } from "./live-status";
import { LiveLine } from "./live-line";
import { Step } from "./step";
import { disableExternalAction, enableExternalAction, linkCall, revokeAllExternalAction } from "../external/actions";
import { FactorCodesHolder, FactorCodesView } from "../external/factor/enroll-form";
import { factorFirst, factorGateClosed, knownFactor, WS_EXTERNAL_MESSAGES, type FactorState } from "../external/factor/texts";
import { PersonalPrograms } from "../external/parts";

/** The first line of the page, by state: what a connected agent reads (and saves, while writing is open). */
export const connectLead = (writing: boolean): string => (writing ? T.leadWriting : T.lead);

/** Sign-in from outside is not open yet: the title, the first line and one notice. */
export function ConnectNotOpen() {
  return <>
    <PageHead title={SECTION_TITLES.connect} lead={connectLead(false)} />
    <Notice tone="info">{T.notOpen}</Notice>
  </>;
}

const CONNECTIONS_SHOWN = 20;

const agentsOf = (s: ExternalState): ExternalAgent[] =>
  (Array.isArray(s.agents) ? s.agents : []).filter((a) => !!a && typeof a.kind === "string" && typeof a.title === "string");
const namesOf = (a: ExternalAgent): string[] =>
  (Array.isArray(a.organisation_connectors) ? a.organisation_connectors : []).filter((n): n is string => typeof n === "string" && !!n);

/** The titles of the kinds this installation knows (its programs, in their order, each kind once) that have neither an
 *  organisation connector nor a company address. Titles only: never an address, a client id or a code. */
const notSetUpTitles = (programs: unknown, agents: readonly ExternalAgent[]): string[] => {
  const ready = new Set(agents.filter((a) => namesOf(a).length > 0 || a.has_address === true).map((a) => a.kind));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of Array.isArray(programs) ? (programs as unknown[]) : []) {
    const r = p as Partial<ProgramRef> | null;
    if (!r || typeof r.kind !== "string" || typeof r.title !== "string" || !r.title || seen.has(r.kind)) continue;
    seen.add(r.kind);
    if (!ready.has(r.kind)) out.push(r.title);
  }
  return out;
};

/** What the sign-in page from outside asks, in its order (packages/edge-auth: mode off — e-mail and password; a factor —
 *  e-mail, the code, the password; optional without a factor — the code screen offers "no second factor"). With the
 *  password for agents the code is always asked: the login, the code, then that password. */
const signInLine = (f: FactorState, agents: boolean): string =>
  agents ? T.signInAgents : f.mode === "off" ? T.signInPlain : f.enrolled ? T.signInCode : T.signInNoFactor;

/** The organisation's connectors for Claude: the zone of the company's Claude account. */
const CLAUDE_KIND = "claude_desktop";

/** The newest active connection of one kind: when it was made, or null. */
const newestOf = (conns: MeResult<OAuthConnectionsPage> | null, kind: string): string | null => {
  const items = conns?.ok && Array.isArray(conns.data?.items) ? conns.data.items : [];
  return items.filter((c) => c.status === "active" && c.client_kind === kind)
    .reduce<string | null>((m, c) => (c.created_at && (!m || Date.parse(c.created_at) > Date.parse(m)) ? c.created_at : m), null);
};

/** The page while sign-in from outside is open. `res` is this render's read of the summary; the factor, the connections,
 *  the company addresses and the person's own link are read here, each only when the page is going to show it. */
export async function outsideConnect({ sessionKey, res, agent, readSummary }: {
  sessionKey: string; res: MeResult<ExternalState>; agent: string; readSummary: () => Promise<MeResult<ExternalState>>;
}): Promise<ReactNode> {
  const s = res.ok ? res.data : null;
  const on = !!s && accessView(s) === "on";
  const [conns, factorRes] = await Promise.all([
    meGw<OAuthConnectionsPage>(sessionKey, "/api/v1/me/connections", { query: { origin: "edge", limit: CONNECTIONS_SHOWN } }),
    on ? meGw<FactorState>(sessionKey, "/api/v1/me/external/factor") : Promise.resolve(null),
  ]);
  const factor = factorRes?.ok && knownFactor(factorRes.data) ? factorRes.data : null;
  const agents = on ? agentsOf(s) : [];
  // fail closed: without a known second-factor state no step is offered and no address is read
  const gated = factorGateClosed(factor);
  const wantAddresses = on && !gated && agents.some((a) => a.has_address === true);
  // the person's own link passes the same gate: no other way to connect than setting up the factor first
  const personal = on && !gated && s.personal_links === true;
  const [link, addresses] = await Promise.all([
    personal ? readMyLink(sessionKey) : Promise.resolve(null),
    wantAddresses ? readAgentAddresses(sessionKey) : Promise.resolve(null),
  ]);
  // access switched off between the two reads: the address call refuses as switching access on would. Its reason does not
  // say who switched access off, so the page reads the summary once more and shows what that says, never an address
  const lost = !!addresses && !addresses.ok && addresses.code === "external_not_allowed";
  const shown = lost ? await readSummary() : res;
  const writing = writingOpen(shown.ok ? shown.data : null);
  return (
    <>
      <PageHead title={SECTION_TITLES.connect} lead={connectLead(writing)} />
      <OnceSecretHolder>
        <FactorCodesHolder after={agentCodeText.afterSetUp}>
          {!shown.ok ? <><LoadError result={shown} what={WS_EXTERNAL_MESSAGES.externalAccessStatus} /><FactorCodesView /><OnceSecretView slot={PERSONAL_LINK_SLOT} /></>
            : <OutsideBody s={shown.data} lost={lost} conns={conns} factor={factor} link={link} agent={agent}
                addresses={!lost && addresses?.ok && Array.isArray(addresses.data?.items) ? addresses.data.items : null} />}
        </FactorCodesHolder>
      </OnceSecretHolder>
    </>
  );
}

function OutsideBody({ s, lost, conns, factor, link, agent, addresses }: {
  s: ExternalState; lost: boolean; conns: MeResult<OAuthConnectionsPage>; factor: FactorState | null; link: MeResult<PersonalLinkAnswer> | null;
  agent: string; addresses: AgentAddress[] | null;
}) {
  const view = accessView(s);
  const connections = (
    <Section title={T.yourConnections} id="connections" icon="plug" hint={WS_EXTERNAL_MESSAGES.appsYouConnectedFromOutside}>
      <EdgeConnections conns={conns} />
    </Section>
  );
  const badge = view === "none" ? null : <Badge tone={view === "on" ? "ok" : "muted"}>{view === "on" ? LINK_TEXT.accessOn : LINK_TEXT.accessOff}</Badge>;
  // the gate: no access for the account (its own section, with the way back when the person may switch it on)
  if (view !== "on" || lost) {
    return (
      <>
        <FactorCodesView />
        <OnceSecretView slot={PERSONAL_LINK_SLOT} />
        <Section title={LINK_TEXT.accessTitle} id="state" icon="globe" actions={badge}>
          <AccessBody s={s} view={view} personal={false} />
        </Section>
        {connections}
      </>
    );
  }
  const personal = s.personal_links === true && !factorGateClosed(factor);
  const programs = Array.isArray(s.programs) ? s.programs : [];
  const linkIssued = !!link?.ok && personalLinkView(link.data?.link) !== "none";
  const agents = agentsOf(s);
  // the variant is the core's answer; in a directory installation (or without the field) nothing of this is drawn
  const agentsSignIn = passwordSource(s) === "agents";
  // order: the card of the code for agents (or the recovery codes in its place), the two zones (a preview while the gate
  // is closed, nothing while the state is unknown), what is already connected, the person's own link, the access
  return (
    <>
      <FactorCodesView><AgentCodeCard factor={factor} agent={agent} /></FactorCodesView>
      {factor === null ? null : factorFirst(factor) ? <ZonesPreview agents={agents} /> : (
        <>
          {agentsSignIn ? <AgentSignIn s={s} /> : null}
          <Agents agents={agents} addresses={addresses} chosen={agent} factor={factor} conns={conns} agentsSignIn={agentsSignIn} missing={notSetUpTitles(s.programs, agents)} />
        </>
      )}
      {connections}
      {personal ? (
        <>
          <Section title={LINK_TEXT.linkTitle} id="link" icon="link">
            <LinkBody link={link} />
          </Section>
          <Section title={LINK_TEXT.howTitle} id="programs" icon="plug" hint={LINK_TEXT.howHint}>
            <PersonalPrograms programs={programs} linkIssued={linkIssued} />
          </Section>
        </>
      ) : <OnceSecretView slot={PERSONAL_LINK_SLOT} />}
      <Section title={LINK_TEXT.accessTitle} id="state" icon="globe" fold={{ open: false, state: badge }}>
        <AccessBody s={s} view={view} personal={personal} />
      </Section>
    </>
  );
}

/** "Your sign-in for agents" (only with the password for agents, after the gates): the login and the hidden password.
 *  A description that cannot be read gives one line and no button. */
function AgentSignIn({ s }: { s: ExternalState }) {
  const ap = agentPasswordOf(s);
  return (
    <Section title={T.apTitle} id="agent-signin" icon="key">
      {ap ? <AgentPasswordBlock login={ap.login} exists={ap.exists} createdAt={ap.created_at} /> : <Notice tone="warn">{T.apUnknown}</Notice>}
    </Section>
  );
}

type ZoneKind = "company" | "other";
const ZONE_ICON: Readonly<Record<ZoneKind, "building" | "plug">> = { company: "building", other: "plug" };

/** One of the zones of the page: its own bordered section with a heading and an intro line. */
function Zone({ id, kind, title, intro, children }: { id?: string; kind: ZoneKind; title: string; intro?: string; children?: ReactNode }) {
  const hid = id ? `${id}-title` : undefined;
  return (
    <section className={`sec cn-zone cn-zone-${kind}`} id={id} aria-labelledby={hid}>
      <div className="sec-head"><h2 className="sec-title" id={hid}><Icon name={ZONE_ICON[kind]} />{title}</h2></div>
      {intro ? <p className="cn-zone-intro">{intro}</p> : null}
      {children}
    </section>
  );
}

/** The steps of the company's Claude account, one action each. `names`: the connectors to look for, each a copyable
 *  chip. The way to the list of connectors in Claude is one message, read here and by the steps of the personal Claude. */
function ClaudeSteps({ names, signIn }: { names: readonly string[]; signIn: string }) {
  const name: ReactNode = <>{names.map((n, i) => <span key={n}>{i ? " / " : null}<CopyChip text={n} /></span>)}</>;
  const [open, find, connect] = T.claudeSteps;
  return (
    <>
      <ol className="cn-zone-steps">
        <li>{open}</li>
        <li>{T.claudeMenu}</li>
        <li>{rich(find ?? "", null, { value1: name })}</li>
        <li>{connect}</li>
        <li>{T.signInOpens} {signIn}</li>
        <li>{T.claudeCheck}</li>
      </ol>
      <p className="cn-zone-note">{rich(T.claudeMissing, null, { value1: <b>{names.join(" / ")}</b> })}</p>
    </>
  );
}

/** The zones while the gate is closed: muted and inert, built from the summary alone — the company's Claude account
 *  only when the organisation has a Claude connector (its heading and intro line), then the heading, intro line and
 *  tiles (icon and title) of the other agents. No step, link, button, copy control, command, address, client id or
 *  connector name. */
function ZonesPreview({ agents }: { agents: readonly ExternalAgent[] }) {
  const claudeOrg = agents.some((a) => a.kind === CLAUDE_KIND && namesOf(a).length > 0);
  const offered = agents.filter((a) => a.has_address === true);
  return (
    <>
      <p className="cn-preview-cap"><Icon name="lock" />{T.previewCaption}</p>
      <div className="cn-preview" inert aria-disabled="true">
        {claudeOrg ? <Zone kind="company" title={T.claudeZoneTitle} intro={T.claudeZoneIntro} /> : null}
        <Zone kind="other" title={claudeOrg ? T.otherTitle : T.chooseTitle} intro={T.otherIntro}>
          {offered.length ? (
            <ul className="cn-tiles" aria-label={T.agent}>
              {offered.map((a) => (
                <li key={a.kind}>
                  <span className="cn-tile">
                    <span className="ichip tone-gray"><Icon name="bot" /></span>
                    <span className="cn-tile-t"><b>{a.title}</b></span>
                  </span>
                </li>
              ))}
            </ul>
          ) : <Empty icon="plug">{T.noneSetUp}</Empty>}
        </Zone>
      </div>
    </>
  );
}

/** Zone 1, the company's Claude account (only when the organisation has a Claude connector: the Claude steps); a block
 *  of its own for an organisation connector of another kind (three plain steps each); zone 2, any other agent: the
 *  kinds with a company address, the chosen one with its steps. Nothing at all set up: one plain line. `missing`: the
 *  titles of the known kinds with nothing set up, named in one line under the tiles (or under the plain line, or under
 *  the blocks above). */
function Agents({ agents, addresses, chosen, factor, conns, agentsSignIn, missing }: {
  agents: readonly ExternalAgent[]; addresses: readonly AgentAddress[] | null; chosen: string; factor: FactorState; conns: MeResult<OAuthConnectionsPage>;
  agentsSignIn: boolean; missing: readonly string[];
}) {
  const claudeNames = [...new Set(agents.filter((a) => a.kind === CLAUDE_KIND).flatMap(namesOf))];
  const otherOrg = agents.filter((a) => a.kind !== CLAUDE_KIND).flatMap((a) => namesOf(a).map((name) => ({ agent: a, name })));
  const company = claudeNames.length > 0 || otherOrg.length > 0;
  const offered = agents.filter((a) => a.has_address === true);
  const notYet = missing.length ? <p className="cn-missing">{T.notSetUp(missing.join(", "))}</p> : null;
  if (!company && !offered.length) return <><Empty icon="plug">{T.noneSetUp}</Empty>{notYet}</>;
  const pick = offered.find((a) => a.kind === chosen) ?? offered[0] ?? null;
  const signIn = signInLine(factor, agentsSignIn);
  return (
    <>
      {claudeNames.length ? (
        <Zone id="org" kind="company" title={T.claudeZoneTitle} intro={T.claudeZoneIntro}>
          <ClaudeSteps names={claudeNames} signIn={signIn} />
        </Zone>
      ) : null}
      {otherOrg.length ? (
        <Zone id="org-other" kind="company" title={T.orgTitle}>
          <ul className="plain-list cn-org">
            {otherOrg.map(({ agent, name }) => (
              <li key={`${agent.kind}:${name}`}>
                <b>{agent.title}</b>
                <ol className="cn-org-steps">
                  <li>{T.orgOpen(agent.title)}</li>
                  <li>{T.orgFind(name)}</li>
                  <li>{signIn}</li>
                </ol>
              </li>
            ))}
          </ul>
        </Zone>
      ) : null}
      {pick ? (
        <Zone id="agents" kind="other" title={company ? T.otherTitle : T.chooseTitle} intro={T.otherIntro}>
          <ul className="cn-tiles" aria-label={T.agent}>
            {offered.map((a) => {
              const on = a.kind === pick.kind;
              return (
                <li key={a.kind}>
                  <Link href={hrefWith("/connect", { agent: a.kind })} prefetch={false} scroll={false} aria-current={on ? "true" : undefined} className={`cn-tile${on ? " on" : ""}`}>
                    <span className={`ichip tone-${on ? "violet" : "gray"}`}><Icon name="bot" /></span>
                    <span className="cn-tile-t"><b>{a.title}</b></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {notYet}
          <Chosen agent={pick} address={addressOf(addresses, pick.kind)} signIn={signIn} at={newestOf(conns, pick.kind)} watch={conns.ok} claudeZone={claudeNames.length > 0} />
        </Zone>
      ) : notYet}
    </>
  );
}

/** The steps for the chosen kind. Only its own address enters the page: another kind's address is never looked up.
 *  `claudeZone`: the company's Claude account is on the page above (the personal Claude then points to it). */
function Chosen({ agent, address, signIn, at, watch, claudeZone }: {
  agent: ExternalAgent; address: AgentAddress | null; signIn: string; at: string | null; watch: boolean; claudeZone: boolean;
}) {
  const g = address ? agentGuide(agent, address.url, address.client_id) : null;
  if (!g) return <p className="muted">{T.guideMissing}</p>;
  const check = (n: number) => (
    <Step n={n} id="step-check" title={T.askTitle} lead={T.askLead}>
      <LiveLine title={g.title} at={at} checkHref={`${hrefWith("/connect", { agent: g.kind })}#check`} />
      <ConnectWatch key={g.kind} waiting={!at && watch} />
    </Step>
  );
  return <div className="cn-steps">{steps(g, signIn, check, claudeZone)}</div>;
}

function steps(g: AgentGuide, signIn: string, check: (n: number) => ReactNode, claudeZone: boolean): ReactNode {
  const signInText = <p className="cn-step-text">{signIn}</p>;
  if (g.how === "say") {
    const hand = g.hand;
    return <>
      <Step n={1} id="step-say" title={T.sayTitle} lead={T.sayLead}>
        <p className="cn-say">{g.say}</p>
        <CopyButton text={g.say} label={T.sentenceFor(g.title)}>{T.copySentence}</CopyButton>
      </Step>
      <Step n={2} id="step-signin" title={T.approveTitle} lead={T.approveLead}>{signInText}</Step>
      {check(3)}
      {hand ? (
        <details className="cn-install cn-manual">
          <summary>{T.manual}</summary>
          {hand.how === "commands" ? <>
            <p className="cn-sub">{T.manualLead}</p>
            <CopyBlock text={hand.text} label={T.commandsFor(g.title)} wrap />
          </> : <>
            <p className="cn-sub">{hand.editor === "cursor" ? T.cursorLead : T.vscodeLead}</p>
            <CopyBlock text={hand.text} label={T.settingsFor(g.title)} />
            <p className="cn-note">{T.snippetNote}</p>
          </>}
        </details>
      ) : null}
    </>;
  }
  if (g.how === "snippet") {
    return <>
      <Step n={1} id="step-add" title={g.editor === "cursor" ? T.cursorTitle : T.vscodeTitle} lead={g.editor === "cursor" ? T.cursorLead : T.vscodeLead}>
        <CopyBlock text={g.snippet} label={T.settingsFor(g.title)} />
        <p className="cn-note">{T.snippetNote}</p>
      </Step>
      <Step n={2} id="step-signin" title={T.editorSignInTitle} lead={T.editorSignInLead}>{signInText}</Step>
      {check(3)}
    </>;
  }
  if (g.how === "clicks") {
    const claude = g.kind === CLAUDE_KIND;
    const open = g.kind === "chatgpt" ? T.clicksOpenChatgpt : claude ? T.clicksOpenClaude(T.claudeMenu) : T.clicksOpen(g.title);
    return <>
      <Step n={1} id="step-open" title={T.clicksTitle(g.title)} lead={open}>
        {claude ? <p className="cn-note">{claudeZone ? T.claudeTeamNoteZone : T.claudeTeamNote}</p> : null}
      </Step>
      <Step n={2} id="step-address" title={T.addressTitle} lead={T.addressLead}>
        <CopyBlock text={g.url} label={T.addressFor(g.title)} wrap />
      </Step>
      <Step n={3} id="step-client" title={T.clientIdTitle} lead={claude ? T.clientIdLeadClaude : T.clientIdLead}>
        <CopyBlock text={g.clientId} label={T.clientIdFor(g.title)} />
        {claude ? <ClaudeOAuthForm clientId={g.clientId} label={T.claudeFormLabel(g.clientId)} caption={T.claudeFormCaption} /> : null}
      </Step>
      <Step n={4} id="step-signin" title={T.connectTitle} lead={T.connectLead}>{signInText}</Step>
      {check(5)}
    </>;
  }
  return <>
    <Step n={1} id="step-add" title={T.paragraphTitle(g.title)} lead={T.paragraphLead}>
      <CopyBlock text={g.url} label={T.addressFor(g.title)} wrap />
      <CopyBlock text={g.clientId} label={T.clientIdFor(g.title)} />
      {signInText}
    </Step>
    {check(2)}
  </>;
}

/** States 1–4 of the person's own link (only while the installation offers personal links). When the state cannot be
 *  read, the error stands in the place of the status line and no button is offered; the link shown once stays in the
 *  holder either way. */
function LinkBody({ link }: { link: MeResult<PersonalLinkAnswer> | null }) {
  if (!link) return null;
  const l = link.ok ? link.data?.link ?? null : null;
  const v = link.ok ? personalLinkView(l) : null;
  const reissue = v !== null && v !== "none";
  return (
    <>
      {!link.ok ? <LoadError result={link} what={LINK_TEXT.linkState} />
        : v === "frozen" ? (
          <Notice tone="warn" role="alert">
            <p>{LINK_TEXT.frozenText}</p>
            {l?.frozen_at ? <p>{rich(LINK_TEXT.frozenAt, null, { value1: <LocalTime iso={l.frozen_at} /> })}</p> : null}
          </Notice>
        ) : <p>{LINK_TEXT.linkWhat}</p>}
      {reissue && l ? (
        <p className="hint">
          {rich(LINK_TEXT.issuedAt, null, { value1: <LocalTime iso={l.issued_at} /> })}{" "}
          {l.last_used_at
            ? (l.last_client_kind
              ? rich(LINK_TEXT.lastUsed, null, { value1: <LocalTime iso={l.last_used_at} />, value2: connectionKindTitle(l.last_client_kind) })
              : rich(LINK_TEXT.lastUsedNoProgram, null, { value1: <LocalTime iso={l.last_used_at} /> }))
            : LINK_TEXT.notUsedYet}
        </p>
      ) : null}
      {v === null ? null : (
        <div className="form-actions">
          <OnceSecretButton slot={PERSONAL_LINK_SLOT} call={linkCall} arg={reissue ? "reissue" : "issue"}
            label={reissue ? LINK_TEXT.reissue : LINK_TEXT.getLink} pendingLabel={reissue ? LINK_TEXT.reissuing : LINK_TEXT.getting}
            danger={reissue} quiet={reissue} confirm={reissue ? { ...LINK_REISSUE_CONFIRM } : undefined} />
        </div>
      )}
      <OnceSecretView slot={PERSONAL_LINK_SLOT} />
    </>
  );
}

/** The access state as the gateway reports it: on; off and the person may switch it on (`can_enable`); off and only an
 *  administrator undoes it; or off for a reason the person cannot undo. Over a sweep's off the gateway may offer "Keep it
 *  off" (`can_disable`): the person's own off is recorded, so the sweep does not switch them on again. */
function AccessBody({ s, view, personal }: { s: ExternalState; view: AccessView; personal: boolean }) {
  if (view === "none" && undoneBy(s.disabled_code) === "admin") return <Notice tone="info"><p>{LINK_TEXT.adminOff}</p></Notice>;
  if (view === "none") {
    return (
      <>
        <Notice tone="info">
          <p>{LINK_TEXT.noAccess}</p>
          {s.disabled_code ? <p>{EXTERNAL_ACCESS_MESSAGES.reason(disabledText(s.disabled_code))}</p> : null}
          <p>{s.disabled_at ? EXTERNAL_ACCESS_MESSAGES.cannotSwitchOnYourself : EXTERNAL_ACCESS_MESSAGES.accessComesWithTheGroup}</p>
        </Notice>
        {s.can_disable === true && s.disabled_at
          ? <ActionForm action={disableExternalAction} submitLabel={EXTERNAL_ACCESS_MESSAGES.keepItOff} pendingLabel={LINK_TEXT.switchingOff} danger confirm={DISABLE_CONFIRM}>{null}</ActionForm>
          : null}
      </>
    );
  }
  if (view === "self_off") {
    return (
      <>
        {s.disabled_code === "self"
          ? <p>{s.disabled_at ? rich(LINK_TEXT.selfOff, null, { value1: <LocalTime iso={s.disabled_at} /> }) : LINK_TEXT.selfOffNoDate}</p>
          : <p>{EXTERNAL_ACCESS_MESSAGES.reason(disabledText(s.disabled_code))}</p>}
        <ActionForm action={enableExternalAction} submitLabel={LINK_TEXT.switchOn} pendingLabel={LINK_TEXT.switchingOn} confirm={SWITCH_ON_CONFIRM}>{null}</ActionForm>
      </>
    );
  }
  return (
    <>
      <p>{personal ? LINK_TEXT.accessOnTextLink : passwordSource(s) === "agents" ? LINK_TEXT.accessOnTextAgents : LINK_TEXT.accessOnText}</p>
      <div className="row-actions">
        <ActionForm action={revokeAllExternalAction} submitLabel={WS_EXTERNAL_MESSAGES.disconnectAllExternalConnections} pendingLabel={WS_EXTERNAL_MESSAGES.disconnecting} quiet confirm={REVOKE_ALL_CONFIRM}>{null}</ActionForm>
        <ActionForm action={disableExternalAction} submitLabel={LINK_TEXT.switchOff} pendingLabel={LINK_TEXT.switchingOff} danger confirm={DISABLE_CONFIRM}>{null}</ActionForm>
      </div>
    </>
  );
}

function EdgeConnections({ conns }: { conns: MeResult<OAuthConnectionsPage> }) {
  if (!conns.ok) return <LoadError result={conns} what={WS_EXTERNAL_MESSAGES.externalConnections2} />;
  const items = Array.isArray(conns.data?.items) ? conns.data.items : [];
  if (!items.length) return <Empty icon="plug">{WS_EXTERNAL_MESSAGES.noExternalConnections}</Empty>;
  return (
    <>
      <ul className="agents ag-cards">
        {items.map((c) => <ConnectionCard key={c.id} c={c} disconnect={revokeConnectionAction} />)}
      </ul>
      {conns.data.next_cursor ? <p className="hint">{rich(WS_EXTERNAL_MESSAGES.theLatestAreShownAll, null, { value1: CONNECTIONS_SHOWN })}</p> : null}
    </>
  );
}
