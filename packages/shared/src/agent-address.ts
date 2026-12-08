import { SKILL_ARCHIVE_PATH, validSkillBase } from "./skill-phrase.ts";
import { tr } from "@memory/i18n/context";
import { SP_AGENT_ADDRESS } from "./messages/setting-problems-agent-address.ts";

export const CLOUD_AGENT_BASE_SETTING = "access.cloud_agent_base_url";

export const trimBase = (value: unknown): string => (typeof value === "string" ? value.trim().replace(/\/+$/, "") : "");

const LOOPBACK = new Set(["localhost", "127.0.0.1"]);
const MAX_CHARS = 200;

export function cloudAgentBaseProblem(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return tr(SP_AGENT_ADDRESS.addressMustBeAString);
  const v = value.trim();
  if (!v) return null;
  let u: URL | null = null;
  try { u = new URL(v); } catch { }
  const loopbackHttp = u?.protocol === "http:" && LOOPBACK.has(u.hostname);
  if (!u || v.length > MAX_CHARS || (u.protocol !== "https:" && !loopbackHttp) || u.username || u.password || u.search || u.hash
      || /[?#@\s]/.test(v) || u.pathname !== "/" || !validSkillBase(`${trimBase(v)}${SKILL_ARCHIVE_PATH}`))
    return tr(SP_AGENT_ADDRESS.addressUseHttpsHostWithA)
      + tr(SP_AGENT_ADDRESS.httpIsForLocalhostOr127);
  if (u.origin !== trimBase(v))
    return tr(SP_AGENT_ADDRESS.enterTheAddressAsLowercaseHostname, { origin: u.origin })
      + tr(SP_AGENT_ADDRESS.oauthResourceUrlAndIsMatched);
  return null;
}
