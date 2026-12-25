// Sign-in links (contract edge/links.md): the answer types of the inside API (section 13), the words for their states
// and the per-agent instructions built around a link: a person's own link, or the company address of one kind of agent
// that an administrator lets the workplace show. No server imports: the link guide uses it in the browser. A clear link
// is only ever a function argument here; nothing in this module stores, logs or sends it.
import { TEAM_LINK_TEXT } from "../messages/links";
import { outsideText } from "../messages/ws-connect";
import { MCP_SERVER_NAME } from "./mcp-server-name";
import { shellQuote } from "./shell-quote";

export type LinkState = "active" | "frozen" | "revoked";

/** GET /api/v1/me/external/link → { link: PersonalLink | null }. */
export interface PersonalLink { id: string; state: LinkState; issued_at: string; frozen_at: string | null; last_used_at: string | null; last_client_kind: string | null }
export interface PersonalLinkAnswer { link: PersonalLink | null }
/** POST /api/v1/me/external/link and …/reissue: `url` is the clear link, returned once. */
export interface IssuedPersonalLink { link: PersonalLink; url: string; revoked_connections?: number }

/** A team link can also be `paused`: too many refused sign-ins through it within an hour or a day. New sign-ins through
 *  it are refused until `paused_until` (then it is active again by itself); connections made through it keep working;
 *  the administrator's unfreeze lifts the pause early. */
export type TeamLinkState = LinkState | "paused";

/** One row of GET /api/v1/admin/external/team-links. `staff_visible`: the workplace shows the address to every
 *  employee whose external access is on (otherwise it is an organisation connector's address, shown once).
 *  `address_available` (a link with `staff_visible` only): false when the gateway cannot open the link's stored address
 *  now, so the workplace cannot show it to employees; absent or true means nothing to say. */
export interface TeamLink {
  id: string; name: string; client_kind: string; source_networks: string[]; state: TeamLinkState;
  issued_at: string; issued_by: string | null; frozen_at: string | null; frozen_by: string | null; paused_until?: string | null; last_used_at: string | null;
  failures_hour: number; failures_day: number; connections_active: number; staff_visible?: boolean; address_available?: boolean;
}
/** The row warns that employees cannot get the address only when the gateway says so exactly. */
export const addressUnavailable = (l: Pick<TeamLink, "address_available">): boolean => l.address_available === false;
/** A client kind the installation's anchors allow, with how it discovers the authorization server and the client ids of
 *  its enabled clients, in anchors order (the vendor's form of an organisation connector asks for one). */
export interface ClientKindInfo { kind: string; title: string; discovery: "path" | "root"; client_ids?: string[] }
/** `waiting`: the client kinds whose company address the product makes only once the second factor is required for
 *  everyone (contract edge/links.md, section 17). */
export interface TeamLinksPage { items: TeamLink[]; client_kinds?: ClientKindInfo[]; waiting?: Array<{ kind: string; title: string }>; limits?: TeamLinkLimits }
/** `limits`: the thresholds of the pause of a team link in force (contract edge/links.md, section 8): over `per_hour`
 *  failed sign-ins through a link in an hour or `per_day` in a day it is paused for `pause_min` minutes (5…1440). Each
 *  number is counted from the colleagues with external access (`people`, a count from 0; null when neither is counted)
 *  — then 20…1000 an hour and 60…3000 a day — or fixed in the settings: 3…1000 and 3…10000. Absent when the gateway
 *  could not read them. Exactly these six members. */
export interface TeamLinkLimits { per_hour: number; per_day: number; pause_min: number; people: number | null; per_hour_counted: boolean; per_day_counted: boolean }
/** The titles of the waiting kinds, as text: only well-formed entries; none — null (no line). */
export function waitingTitles(page: Pick<TeamLinksPage, "waiting">): string | null {
  const titles = (Array.isArray(page.waiting) ? page.waiting : []).map((w) => (w && typeof w.title === "string" ? w.title.trim() : "")).filter(Boolean);
  return titles.length ? titles.join(", ") : null;
}
const LIMITS_MEMBERS = ["pause_min", "people", "per_day", "per_day_counted", "per_hour", "per_hour_counted"];
/** The thresholds in force and where they come from, as one line. No line (null) unless `limits` is a plain object (not
 *  an array) with exactly the six members of `TeamLinkLimits`, each of its type and within its range, `people` a count
 *  when either number is counted and null when neither is. Only the shape and the ranges are checked here: the rule
 *  itself is counted in the database alone. */
export function limitsLine(page: Pick<TeamLinksPage, "limits">): string | null {
  const l = page.limits as Record<string, unknown> | null | undefined;
  if (!l || typeof l !== "object" || Array.isArray(l)) return null;
  if (Object.keys(l).sort().join() !== LIMITS_MEMBERS.join()) return null;
  const within = (v: unknown, min: number, max: number): v is number =>
    typeof v === "number" && Number.isSafeInteger(v) && v >= min && v <= max;
  const { per_hour: hour, per_day: day, pause_min: pause, people, per_hour_counted: hourCounted, per_day_counted: dayCounted } = l;
  if (typeof hourCounted !== "boolean" || typeof dayCounted !== "boolean") return null;
  if (!within(hour, hourCounted ? 20 : 3, 1000) || !within(day, dayCounted ? 60 : 3, dayCounted ? 3000 : 10000)
      || !within(pause, 5, 1440)) return null;
  if (hourCounted || dayCounted ? !within(people, 0, Number.MAX_SAFE_INTEGER) : people !== null) return null;
  const n = people as number;
  const source = hourCounted && dayCounted ? TEAM_LINK_TEXT.limitsBothCounted(n)
    : hourCounted ? TEAM_LINK_TEXT.limitsHourCounted(n) : dayCounted ? TEAM_LINK_TEXT.limitsDayCounted(n) : TEAM_LINK_TEXT.limitsBothSet;
  return `${TEAM_LINK_TEXT.limitsPause(pause, hour, day)} ${source}`;
}
/** POST …/team-links and …/:id/reissue: the new row itself, flat, with `url` (the clear link, returned once) beside its
 *  fields; reissue adds `revoked_connections`. Unlike a person's own link, the row is not nested under `link`. */
export type IssuedTeamLink = TeamLink & { url: string; revoked_connections?: number };
export interface TeamLinkInput { name: string; client_kind: string; source_networks: string[]; staff_visible?: boolean }

/** Who uses a team link: an organisation connector (the address is shown once, to the administrator) or every employee,
 *  in the workplace (`staff_visible`). The default follows the kind: a root-discovery kind is a hosted assistant that an
 *  organisation connects for everybody; a path-discovery kind is an agent each person sets up alone. */
export type TeamLinkAudience = "organisation" | "staff";
export const defaultAudience = (discovery: ClientKindInfo["discovery"] | null | undefined): TeamLinkAudience => (discovery === "root" ? "organisation" : "staff");
export const audienceOf = (l: Pick<TeamLink, "staff_visible">): TeamLinkAudience => (l.staff_visible === true ? "staff" : "organisation");

/** One kind of agent a person may connect from outside, from GET /api/v1/me/external (`agents[]`): the names of the
 *  organisation connectors of that kind, and whether the workplace has a company address for it. Never an address. */
export interface ExternalAgent { kind: string; title: string; discovery?: "path" | "root" | null; organisation_connectors: string[]; has_address: boolean }
/** GET /api/v1/me/external/agent-addresses: the clear company address of each kind that has one, and the client id to
 *  use with it. Read on the server for one render of the page; never cached, stored or logged. */
export interface AgentAddress { kind: string; client_id: string; url: string }
export interface AgentAddressesAnswer { items: AgentAddress[] }

export const ME_LINK_PATH = "/api/v1/me/external/link";
export const ME_LINK_REISSUE_PATH = "/api/v1/me/external/link/reissue";
export const ME_AGENT_ADDRESSES_PATH = "/api/v1/me/external/agent-addresses";
export const TEAM_LINKS_PATH = "/api/v1/admin/external/team-links";
export type TeamLinkAction = "reissue" | "freeze" | "unfreeze";
export const teamLinkPath = (id: string, action?: TeamLinkAction): string =>
  `${TEAM_LINKS_PATH}/${encodeURIComponent(id)}${action ? `/${action}` : ""}`;

const LINK_URL_RE = /^https:\/\/[^\s/?#@]+(?:\/[^\s?#]*)?\/(k|t)\/[A-Za-z0-9_-]{43}\/mcp$/;
/** The shape of a link URL (section 2): https, any host form (a name, an IPv6 literal, a port, a path prefix), and
 *  /k|t/<43 characters>/mcp at the end. Anything else is never shown. */
export const isLinkUrl = (url: unknown, kind?: "personal" | "team"): url is string => {
  if (typeof url !== "string") return false;
  const m = LINK_URL_RE.exec(url);
  return !!m && (!kind || m[1] === (kind === "personal" ? "k" : "t"));
};

/** Which of the six workplace states the page shows. */
export type WorkplaceLinkView = "none" | "active" | "frozen";
export const personalLinkView = (link: PersonalLink | null | undefined): WorkplaceLinkView =>
  !link || link.state === "revoked" ? "none" : link.state === "frozen" ? "frozen" : "active";

/** The client kind of ChatGPT in the product's client-kind table. */
export const CHATGPT_CLIENT_KIND = "chatgpt";
/** Kinds that only a hosted assistant uses: connected by the organisation through a team link, never by a personal link. */
export const HOSTED_ONLY_KINDS: ReadonlySet<string> = new Set([CHATGPT_CLIENT_KIND, "cloud_other"]);

/** A program the installation allows, as the workplace summary lists it; `discovery` says where it looks for the
 *  sign-in server: under the path of its address ("path") or only at the root of the host ("root"). */
export interface ProgramRef { client_id: string; kind: string; title: string; discovery?: "path" | "root" | null }

/** A personal link is offered to every kind but a hosted assistant and a kind whose discovery is explicitly "root"
 *  (contract 5.2: such a kind cannot discover a server under a path). An absent discovery means "path", as the
 *  contract says for the anchors, so a gateway that does not send the field yet still offers personal links. */
export const takesPersonalLink = (p: Pick<ProgramRef, "kind" | "discovery">): boolean => p.discovery !== "root" && !HOSTED_ONLY_KINDS.has(p.kind);

/** The holder slot of the personal link on the workplace page. */
export const PERSONAL_LINK_SLOT = "personal-link";
/** `say`: the sentence for the agent (see `sayToAgent`), offered first for the kinds of `SAY_KINDS` when the values allow
 *  it; the command, the settings entry or the address stays below it, as the way by hand. */
export type Instruction =
  | { kind: string; title: string; how: "command"; text: string; say?: string }
  | { kind: string; title: string; how: "settings"; text: string; say?: string }
  | { kind: string; title: string; how: "address"; text: string; clientId: string; say?: string };

const q1 = (v: string): string => `'${v.replaceAll("'", "'\"'\"'")}'`;
const SAFE = /^[^\s'"\\]+$/;

/** The ready-to-copy instruction for one kind of agent around an address that the caller has already checked: a command
 *  (the command-line agents), a settings snippet (the editors), or the address with the client id to paste into a form.
 *  `sayable`: the address may go into the sentence for the agent. */
function instructionFor(p: { kind: string; title: string; client_id: string }, url: string, sayable: boolean): Instruction {
  const base = { kind: p.kind, title: p.title };
  const id = p.client_id;
  const say = sayable && SAY_KINDS.has(p.kind) && typeof id === "string" && CLIENT_ID_RE.test(id) && sentenceValue(id) ? { say: sayToAgent(url, id) } : {};
  if (p.kind === "claude_code" && SAFE.test(id)) {
    return { ...base, how: "command", text: `claude mcp add --transport http --scope user --client-id ${q1(id)} ${MCP_SERVER_NAME} ${q1(url)}\nclaude mcp login ${MCP_SERVER_NAME}`, ...say };
  }
  if (p.kind === "codex" && SAFE.test(id)) {
    return { ...base, how: "command", text: `codex mcp add ${MCP_SERVER_NAME} --url ${q1(url)} --oauth-client-id ${q1(id)}\ncodex mcp login ${MCP_SERVER_NAME}`, ...say };
  }
  if (p.kind === "cursor") return { ...base, how: "settings", text: JSON.stringify({ mcpServers: { [MCP_SERVER_NAME]: { url } } }, null, 2), ...say };
  if (p.kind === "vscode") return { ...base, how: "settings", text: JSON.stringify({ servers: { [MCP_SERVER_NAME]: { type: "http", url } } }, null, 2), ...say };
  return { ...base, how: "address", text: url, clientId: id, ...say };
}

/** Ready-to-copy instructions for each program that takes a personal link, with the link inside; without a link at hand,
 *  with a visible placeholder in its place (a text of the product, so it may stand in the sentence for the agent too). */
export function linkInstructions(programs: readonly ProgramRef[], link: string | null, placeholder?: string): Instruction[] {
  const real = isLinkUrl(link);
  const url = real ? link : placeholder && /^[^'"\\\n]+$/.test(placeholder) ? placeholder : null;
  if (!url) return [];
  const sayable = !real || sentenceValue(url);
  return programs.filter(takesPersonalLink).map((p) => instructionFor(p, url, sayable));
}

/** The way by hand under the sentence for the agent: the two commands of a terminal agent, or the server entry of an
 *  editor's MCP settings file with the client id. */
export type HandSetup =
  | { how: "commands"; text: string }
  | { how: "snippet"; editor: "cursor" | "vscode"; text: string };

/** What the page "Connect an agent" shows for one kind of agent around its company address:
 *  - "say": a terminal agent or an editor; `say` — the one sentence the person gives the agent, in the interface
 *    language; `hand` — the way by hand, folded under the steps (null when no command can be offered for the values);
 *  - "snippet": an editor whose values may not go into the sentence; the server entry for its MCP settings file;
 *  - "clicks": a hosted assistant; the address and the client id, each pasted at its own step (the secret stays empty);
 *  - "paragraph": any other kind; the address and the client id under one generic paragraph. */
export type AgentGuide =
  | { kind: string; title: string; how: "say"; say: string; hand: HandSetup | null }
  | { kind: string; title: string; how: "snippet"; editor: "cursor" | "vscode"; snippet: string }
  | { kind: string; title: string; how: "clicks" | "paragraph"; url: string; clientId: string };

/** Kinds a person connects by clicking through a hosted assistant's own settings. */
export const CLICK_KINDS: ReadonlySet<string> = new Set([CHATGPT_CLIENT_KIND, "claude_desktop", "cloud_other"]);
/** Kinds whose first step is the sentence for the agent: the terminal agents and the editors. */
export const SAY_KINDS: ReadonlySet<string> = new Set(["claude_code", "codex", "cursor", "vscode"]);
/** A client id the page may show or put in a command: one line of printable characters. */
const CLIENT_ID_RE = /^[^\u0000-\u001f\u007f]{1,200}$/;
/** Characters a value in the sentence for the agent may not hold: quotes of any kind, a backtick, angle brackets, control
 *  characters and the Unicode line and paragraph separators. Without them a value cannot end early or start a new line. */
const SENTENCE_BAD = /['"`<>\u{2018}-\u{201f}\u{0}-\u{1f}\u{7f}-\u{9f}\u{2028}\u{2029}]/u;
/** Whether a value that passed its own check may also stand in the sentence for the agent, as plain text. */
export const sentenceValue = (v: string): boolean => !SENTENCE_BAD.test(v);

/** The sentence for the agent, in the interface language: connect this MCP server with sign-in in the browser, at this
 *  address, with this client id and no client secret. No command, no file and no server name: the agent knows its own
 *  way. The caller passes only values that passed `isLinkUrl` (or the product's placeholder), `CLIENT_ID_RE` and
 *  `sentenceValue`. */
export const sayToAgent = (url: string, clientId: string): string => outsideText.agentSentence(url, clientId);

/** A client id or a server name that may go into a command: ASCII letters, digits, `.`, `_`, `-` and `:` only, and the
 *  first one a letter or a digit (a value starting with `-` would be read by the command-line program as an option).
 *  Such a value reads the same in POSIX shells, cmd.exe and PowerShell, quoted or not; spaces are not allowed, as no one
 *  quoting keeps a value with a space whole in all three. */
const COMMAND_VALUE_RE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,199}$/;
/** Characters an address in a command may not hold: quotes of any kind, spaces, a backtick, `$`, `&`, `|`, `;`, `<`, `>`,
 *  `%`, `^`, `!` and line breaks — each means something to one of the shells the command may be pasted into. */
const COMMAND_URL_BAD = /[\s'"`$&|;<>%^!\u2018-\u201f]/;
/** An address that may go into a command: it parses as `https:` and holds none of the characters above. */
export const commandSafeUrl = (url: string): boolean => {
  if (COMMAND_URL_BAD.test(url)) return false;
  try { return new URL(url).protocol === "https:"; } catch { return false; }
};
/** Whether the commands (and the sentence for the agent that carries them) may be offered for these values. */
export const commandSafe = (url: string, clientId: string, name: string): boolean =>
  commandSafeUrl(url) && COMMAND_VALUE_RE.test(clientId) && COMMAND_VALUE_RE.test(name);

/** The way by hand for one kind around a checked address: the commands of a terminal agent, only when every value passes
 *  `commandSafe` (one reading in every shell an agent may use); the settings entry of an editor, through JSON. */
function handSetup(kind: string, url: string, clientId: string, name: string): HandSetup | null {
  if ((kind === "claude_code" || kind === "codex") && commandSafe(url, clientId, name)) {
    try {
      const q = (v: string): string => shellQuote(v, "posix");
      const text = kind === "claude_code"
        ? `claude mcp add --transport http --scope user --client-id ${q(clientId)} ${q(name)} ${q(url)}\nclaude mcp login ${q(name)}`
        : `codex mcp add ${q(name)} --url ${q(url)} --oauth-client-id ${q(clientId)}\ncodex mcp login ${q(name)}`;
      return { how: "commands", text };
    } catch {
      return null;
    }
  }
  if (kind === "cursor") return { how: "snippet", editor: "cursor", text: JSON.stringify({ mcpServers: { [name]: { url, auth: { CLIENT_ID: clientId } } } }, null, 2) };
  if (kind === "vscode") return { how: "snippet", editor: "vscode", text: JSON.stringify({ servers: { [name]: { type: "http", url, oauth: { clientId } } } }, null, 2) };
  return null;
}

/** The instruction for one kind of agent around its company address, or null when the address is not a well-formed
 *  team link or the client id is not one line of printable characters (nothing is ever shown then). The terminal agents
 *  and the editors get the sentence for the agent when both values pass `sentenceValue`, with the way by hand below it;
 *  otherwise an editor gets its settings entry and a terminal agent the address and the client id to paste. */
export function agentGuide(p: { kind: string; title: string }, url: unknown, clientId: unknown, name: string = MCP_SERVER_NAME): AgentGuide | null {
  if (!isLinkUrl(url, "team") || typeof clientId !== "string" || !CLIENT_ID_RE.test(clientId)) return null;
  const base = { kind: p.kind, title: p.title };
  const hand = handSetup(p.kind, url, clientId, name);
  if (SAY_KINDS.has(p.kind) && sentenceValue(url) && sentenceValue(clientId)) return { ...base, how: "say", say: sayToAgent(url, clientId), hand };
  if (hand?.how === "snippet") return { ...base, how: "snippet", editor: hand.editor, snippet: hand.text };
  return { ...base, how: CLICK_KINDS.has(p.kind) ? "clicks" : "paragraph", url, clientId };
}

/** The company address of one kind from the answer of agent-addresses, if the answer has one. */
export const addressOf = (addresses: readonly AgentAddress[] | null | undefined, kind: string): AgentAddress | null =>
  (addresses ?? []).find((x) => !!x && x.kind === kind) ?? null;

export const MAX_SOURCE_NETWORKS = 64;
/** The longest name of a team link the inside API accepts. */
export const TEAM_LINK_NAME_MAX = 100;
/** The value the form "New company link" starts with: the system's name when the inside API would take it as a name
 *  (1…TEAM_LINK_NAME_MAX characters, not only spaces, no control character), else nothing. */
export const teamLinkNameDefault = (systemName: string): string =>
  systemName.trim().length >= 1 && systemName.length <= TEAM_LINK_NAME_MAX && !/[\u0000-\u001f\u007f]/.test(systemName) ? systemName : "";
const V4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/;
const V6 = /^[0-9A-Fa-f:]+\/(\d{1,3})$/;

/** Source networks from the form: one per line or comma, duplicates dropped. The gateway checks them again (link_networks). */
export function parseNetworks(raw: string): { ok: true; networks: string[] } | { ok: false; bad: string | null } {
  const items = [...new Set(raw.split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean))];
  if (items.length > MAX_SOURCE_NETWORKS) return { ok: false, bad: null };
  for (const n of items) {
    const v4 = V4.exec(n);
    if (v4) {
      const o = v4.slice(1, 5).map(Number), p = Number(v4[5]);
      if (o.some((x) => x > 255) || p < 8 || p > 32) return { ok: false, bad: n };
      const addr = ((o[0]! << 24) | (o[1]! << 16) | (o[2]! << 8) | o[3]!) >>> 0;
      const hostMask = p === 32 ? 0 : (0xffffffff >>> p);
      if ((addr & hostMask) !== 0) return { ok: false, bad: n };
      continue;
    }
    const v6 = V6.exec(n);
    if (v6 && n.includes(":") && Number(v6[1]) >= 16 && Number(v6[1]) <= 128) continue;
    return { ok: false, bad: n };
  }
  return { ok: true, networks: items };
}

/** A kind's row in the installation's list; null when the list does not name it. */
export const kindInfo = (kinds: readonly ClientKindInfo[] | undefined, kind: string): ClientKindInfo | null =>
  (kinds ?? []).find((k) => k.kind === kind) ?? null;

/** A team link was frozen by the sign-in check service, not by a person: the gateway gives no actor, or the service's own. */
export const AUTOMATIC_FREEZE_ACTORS: ReadonlySet<string> = new Set(["authcheck"]);
export const frozenAutomatically = (l: Pick<TeamLink, "frozen_by">): boolean => !l.frozen_by || AUTOMATIC_FREEZE_ACTORS.has(l.frozen_by);

/** The issuer of a team link the product created by itself (for example the default company link): no person's name. */
export const PRODUCT_DEFAULT_ISSUER = "product:default";
export const createdAutomatically = (l: Pick<TeamLink, "issued_by">): boolean => l.issued_by === PRODUCT_DEFAULT_ISSUER;

/** The client id of a kind, as the panel's list of kinds gives it: the first non-empty one, or null. */
export const kindClientId = (kinds: readonly ClientKindInfo[] | undefined, kind: string): string | null => {
  const ids = kindInfo(kinds, kind)?.client_ids;
  return (Array.isArray(ids) ? ids.find((v): v is string => typeof v === "string" && v.length > 0) : undefined) ?? null;
};

/** The root fallback cost applies to an active or frozen team link of a root-discovery kind without source networks. */
export const rootCostApplies = (link: Pick<TeamLink, "client_kind" | "source_networks" | "state">, kinds: readonly ClientKindInfo[] | undefined): boolean =>
  link.state !== "revoked" && link.source_networks.length === 0 && kindInfo(kinds, link.client_kind)?.discovery === "root";

/** A personal administrator session through the identity provider (the gateway's rule for team-link changes). */
export const personalAdminSession = (s: { sessionId?: string; role?: string; breakglass?: boolean; authMethod?: string } | null | undefined): boolean =>
  !!s && !!s.sessionId && s.role === "memory_admin" && !s.breakglass && (s.authMethod === "sso" || s.authMethod === "sso_webauthn");

/** on: the person may connect programs; self_off: the person switched access off and may switch it on again;
 *  none: no access (not in the group, or switched off by an administrator, the directory or support). */
export type AccessView = "on" | "self_off" | "none";
/** "self_off" — off, and the person may switch it on again: the gateway's `can_enable` (their own off, or the card linked
 *  to another directory account); a gateway that omits it — the person's own off by its code. */
export const accessView = (s: { enabled: boolean; disabled_code: string | null; can_enable?: boolean }): AccessView =>
  s.enabled ? "on" : (s.can_enable ?? s.disabled_code === "self") ? "self_off" : "none";
