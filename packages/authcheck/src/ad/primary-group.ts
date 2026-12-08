// The account's primary group in the external login check (IT no longer watches primaryGroupID).
// AD does not show the primary group in a person's memberOf or a group's member; the nesting rule
// (RULE_IN_CHAIN) misses it: a deny group made someone's primary is not caught by membership; an
// unusual primary group (not Domain Users) marks a service or special account. So the service reads
// primaryGroupID itself and answers no when:
//   - primary group is not Domain Users (RID 513): primary_group_not_domain_users;
//   - primary group is a deny group (primaryGroupID = primaryGroupToken of one of edge.deny_groups): primary_group_deny;
//   - primaryGroupID or a deny group token unread, or a deny group not found: primary_group_unreadable
//     (fail closed when unknown).
// Reason: only to the service log (code and primary group number; no password here, nor can there be: the function
// gets none). Same channel as the rest of the service directory (AccountLdapConfig: plain only with
// plain_allowed by the mode rule), a service connection to the same controller (target) that read the state.
// Where: the service directory seam (ad/directory.ts, readAccount), on reads with the lockout policy (lockout: true:
// the password step and the external access opt-in precheck). The outcome becomes account state fields the password
// step already checks (applyPrimaryGroup below), so check/password.ts needs no extra line. The directory sweep
// (lockout: false) skips the primary group: the no is about login, not a cause to switch external access off for all
// at once if IT change the primary group of many.
import { clientText, closeClient, domainRootDn, escapeFilterValue, LdapFailure, normalizeDn, serviceSession, withDeadline, type LdapTarget } from "@memory/shared/ldap";
import type { AccountLdapConfig, AccountState, GroupLists } from "@memory/shared/ldap-account";

/** RID of Domain Users, the primary group of a plain AD account. */
export const DOMAIN_USERS_RID = 513;
/** Max groups of one name searched per edge.deny_groups line (a name on several groups — all are deny). */
const DENY_NAME_MAX = 10;

export type PrimaryGroupReason = "primary_group_not_domain_users" | "primary_group_deny" | "primary_group_unreadable";
export type PrimaryGroupVerdict = { ok: true; primaryGroupId: number } | { ok: false; reason: PrimaryGroupReason; primaryGroupId: number | null };

/** Read from the directory: person's primaryGroupID, deny groups' primaryGroupToken. */
export interface PrimaryGroupFacts {
  /** primaryGroupID; null — not read */
  primaryGroupId: number | null;
  /** tokens of the deny groups found and read */
  denyTokens: number[];
  /** edge.deny_groups lines lacking a directory group or a token, which never prove a group is not a deny group */
  denyUnknown: number;
  /** edge.deny_groups lines and their groups' tokens (which deny line matched the primary group); rule tests omit them */
  denyByEntry?: Array<{ entry: string; tokens: number[] }>;
}

/** Directory-free rule: facts → allowed or a refusal reason. */
export function primaryGroupVerdict(f: PrimaryGroupFacts): PrimaryGroupVerdict {
  if (f.primaryGroupId === null) return { ok: false, reason: "primary_group_unreadable", primaryGroupId: null };
  if (f.denyTokens.includes(f.primaryGroupId)) return { ok: false, reason: "primary_group_deny", primaryGroupId: f.primaryGroupId };
  if (f.primaryGroupId !== DOMAIN_USERS_RID) return { ok: false, reason: "primary_group_not_domain_users", primaryGroupId: f.primaryGroupId };
  if (f.denyUnknown > 0) return { ok: false, reason: "primary_group_unreadable", primaryGroupId: f.primaryGroupId };
  return { ok: true, primaryGroupId: f.primaryGroupId };
}

type Session = Awaited<ReturnType<typeof serviceSession>>;
type Client = Session["client"];

const resultCode = (e: unknown): number | null => {
  const c = (e as { code?: unknown } | null)?.code;
  return typeof c === "number" ? c : null;
};
/** Integer of an attribute (string or Buffer, one value); else null. */
function intAttr(e: Record<string, unknown> | undefined, name: string): number | null {
  if (!e) return null;
  const k = Object.keys(e).find((x) => x.toLowerCase() === name.toLowerCase());
  const raw = k === undefined ? undefined : e[k];
  const v = Array.isArray(raw) ? raw[0] : raw;
  const s = Buffer.isBuffer(v) ? v.toString("utf8") : typeof v === "string" ? v : null;
  return s !== null && /^\d{1,10}$/.test(s.trim()) ? Number(s.trim()) : null;
}

/** One object by base search naming the attribute (AD returns computed attributes only so); no object — undefined. */
async function readBaseInt(cfg: AccountLdapConfig, client: Client, dn: string, attr: string): Promise<number | null> {
  try {
    const r = await client.search(dn, { scope: "base", filter: "(objectClass=*)", attributes: [attr], sizeLimit: 1, timeLimit: cfg.timeout_sec, derefAliases: "never" });
    return intAttr(r.searchEntries[0] as Record<string, unknown> | undefined, attr);
  } catch (e) {
    if (resultCode(e) === 32) return null;                    // noSuchObject
    throw e;
  }
}

/** Deny group DNs: a DN as is; a name — all groups with that cn or sAMAccountName under domain root. */
async function denyGroupDns(cfg: AccountLdapConfig, client: Client, deny: string): Promise<string[]> {
  if (deny.includes("=")) return [deny];
  const n = escapeFilterValue(deny);
  try {
    const r = await client.search(domainRootDn(cfg.base_dn), {
      scope: "sub", filter: `(&(objectClass=group)(|(cn=${n})(sAMAccountName=${n})))`, attributes: ["1.1"], sizeLimit: DENY_NAME_MAX,
      timeLimit: cfg.timeout_sec, derefAliases: "never",
    });
    return r.searchEntries.map((x) => String((x as { dn: string }).dn));
  } catch (e) {
    if (resultCode(e) === 32 || resultCode(e) === 4) return [];  // noSuchObject; sizeLimitExceeded — name too broad
    throw e;
  }
}

/**
 * Read the person's primaryGroupID (userDn), deny groups' primaryGroupToken, via a service connection to target. No TLS —
 * only with plain_allowed (else LdapFailure ldap_tls_failed before connecting). Failed connection: LdapFailure (the
 * caller answers retry later, as for a PDC that is down); a refused read — null in the facts (fail closed).
 */
export async function readPrimaryGroupFacts(cfg: AccountLdapConfig, target: LdapTarget, userDn: string, denyGroups: readonly string[]): Promise<PrimaryGroupFacts> {
  if (cfg.tls_mode === "none" && cfg.plain_allowed !== true)
    throw new LdapFailure("ldap_tls_failed", "memory-authcheck connects to the directory without encryption only when the mode allows it (basic, insecure_ack, with “LDAPS only” off)");
  return withDeadline((cfg.connect_timeout_sec + cfg.timeout_sec * (2 + denyGroups.length * 2)) * 1000, async () => {
    const svc = await serviceSession(cfg, [target]);
    try {
      const facts: PrimaryGroupFacts = { primaryGroupId: null, denyTokens: [], denyUnknown: 0, denyByEntry: [] };
      try { facts.primaryGroupId = await readBaseInt(cfg, svc.client, userDn, "primaryGroupID"); }
      catch (e) { if (resultCode(e) === null) throw e; }        // directory answer (no rights etc.) — not read
      const tokenOf = new Map<string, number | null>();
      for (const g of denyGroups) {
        let dns: string[] = [];
        try { dns = await denyGroupDns(cfg, svc.client, g); } catch (e) { if (resultCode(e) === null) throw e; }
        const tokens: number[] = [];
        for (const dn of dns) {
          const key = normalizeDn(dn);
          if (!tokenOf.has(key)) {
            let token: number | null = null;
            try { token = await readBaseInt(cfg, svc.client, dn, "primaryGroupToken"); } catch (e) { if (resultCode(e) === null) throw e; }
            tokenOf.set(key, token);
            if (token !== null) facts.denyTokens.push(token);
          }
          const t = tokenOf.get(key);
          if (t !== null && t !== undefined) tokens.push(t);
        }
        if (!tokens.length) facts.denyUnknown++;
        facts.denyByEntry!.push({ entry: g, tokens });
      }
      return facts;
    } catch (e) {
      throw e instanceof LdapFailure ? e : new LdapFailure("ldap_unreachable", clientText(e));
    } finally {
      await closeClient(svc.client);
    }
  });
}

/** Directory + rule: the primary group allows external login, or the refusal reason. */
export async function primaryGroupCheck(cfg: AccountLdapConfig, target: LdapTarget, userDn: string, denyGroups: readonly string[]): Promise<PrimaryGroupVerdict> {
  return primaryGroupVerdict(await readPrimaryGroupFacts(cfg, target, userDn, denyGroups));
}

/** Whether to read the primary group: the account would pass by groups (in an access group, not in a deny group, membership known). */
export function primaryGroupMatters(state: AccountState, groups: GroupLists): boolean {
  return state.groupsProblem === null && groups.allow.some((g) => state.groups.includes(g)) && !groups.deny.some((g) => state.groups.includes(g));
}

/**
 * Rule outcome → account state fields the password step and precheck already check (the same answer as a refusal by
 * groups; the reason is a separate service log line):
 *   primary_group_deny             — the primary group is a deny group: its edge.deny_groups lines → groups
 *                                    (refusal in_deny_groups: the person is in a deny group, only as primary);
 *   primary_group_not_domain_users — access groups cut from groups (refusal not_in_login_groups);
 *   primary_group_unreadable       — groupsProblem groups_unreadable (fail closed when unknown, like unreadable membership).
 * Allowed — state as is. The input object is not changed.
 */
export function applyPrimaryGroup(state: AccountState, v: PrimaryGroupVerdict, facts: PrimaryGroupFacts, groups: GroupLists): AccountState {
  if (v.ok) return state;
  if (v.reason === "primary_group_unreadable") return { ...state, groupsProblem: "groups_unreadable" };
  if (v.reason === "primary_group_not_domain_users") return { ...state, groups: state.groups.filter((g) => !groups.allow.includes(g)) };
  const hit = (facts.denyByEntry ?? []).filter((d) => d.tokens.includes(v.primaryGroupId!)).map((d) => d.entry);
  const add = (hit.length ? hit : groups.deny.slice(0, 1)).filter((g) => !state.groups.includes(g));
  return { ...state, groups: [...state.groups, ...add] };
}
