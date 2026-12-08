// Typed client of the sign-in link calls of the inside API (contract edge/links.md, section 13). The workplace calls go
// with the person's session key, the panel calls with the administrator's session. The clear link arrives only in the
// answers of issue and reissue, and the company addresses in the answer of agent-addresses; callers hand them to the
// page once and never write them anywhere: no memo, no cache, no log line.
import "server-only";
import { gw, tryGw, type Result } from "./api";
import { meGw, type MeResult } from "./me-api";
import {
  ME_AGENT_ADDRESSES_PATH, ME_LINK_PATH, ME_LINK_REISSUE_PATH, TEAM_LINKS_PATH, teamLinkPath,
  type AgentAddressesAnswer, type IssuedPersonalLink, type IssuedTeamLink, type PersonalLinkAnswer, type TeamLink, type TeamLinkInput, type TeamLinksPage,
} from "./links";

export const readMyLink = (key: string): Promise<MeResult<PersonalLinkAnswer>> => meGw<PersonalLinkAnswer>(key, ME_LINK_PATH);
export const issueMyLink = (key: string): Promise<MeResult<IssuedPersonalLink>> => meGw<IssuedPersonalLink>(key, ME_LINK_PATH, { method: "POST", body: {} });
export const reissueMyLink = (key: string): Promise<MeResult<IssuedPersonalLink>> => meGw<IssuedPersonalLink>(key, ME_LINK_REISSUE_PATH, { method: "POST", body: {} });
/** The company addresses the workplace shows: for one render of "Connect an agent" while sign-in from outside is open
 *  only (the transport never caches a gateway answer). */
export const readAgentAddresses = (key: string): Promise<MeResult<AgentAddressesAnswer>> => meGw<AgentAddressesAnswer>(key, ME_AGENT_ADDRESSES_PATH);

export const listTeamLinks = (): Promise<Result<TeamLinksPage>> => tryGw<TeamLinksPage>(TEAM_LINKS_PATH);
export const createTeamLink = (input: TeamLinkInput): Promise<IssuedTeamLink> => gw<IssuedTeamLink>(TEAM_LINKS_PATH, { method: "POST", body: input });
export const updateTeamLink = (id: string, patch: Partial<TeamLinkInput>): Promise<TeamLink> => gw<TeamLink>(teamLinkPath(id), { method: "PATCH", body: patch });
/** `staff_visible` absent keeps the row's present value. */
export const reissueTeamLink = (id: string, staffVisible?: boolean): Promise<IssuedTeamLink> =>
  gw<IssuedTeamLink>(teamLinkPath(id, "reissue"), { method: "POST", body: staffVisible === undefined ? {} : { staff_visible: staffVisible } });
export const freezeTeamLink = (id: string): Promise<unknown> => gw<unknown>(teamLinkPath(id, "freeze"), { method: "POST", body: {} });
export const unfreezeTeamLink = (id: string): Promise<unknown> => gw<unknown>(teamLinkPath(id, "unfreeze"), { method: "POST", body: {} });
export const removeTeamLink = (id: string): Promise<unknown> => gw<unknown>(teamLinkPath(id), { method: "DELETE" });
