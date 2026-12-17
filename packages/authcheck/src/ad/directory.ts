// Service directory: the main controller (edge.ad_pdc) as connection address, account state, PDC emulator
// role and the person's bind (shared/src/ldap-account.ts). The single interface: the service reaches the directory
// only through it.
// Primary group (ad/primary-group.ts): readAccount with the lockout policy (lockout: true — the password step; the
// access-group admission asks for it with primaryGroup) also reads the person's primaryGroupID and the deny groups'
// primaryGroupToken, turning a no into state fields the password step already checks (applyPrimaryGroup); reason: the
// log line primary_group_refused.
// Readiness for the login gate (ad/readiness.ts): pdcOwner — domain root fSMORoleOwner via the service account at a
// controller in ldap.servers; dsServiceName — a controller's root DSE, no bind.
// One point of trust in the address: target(host) refuses before DNS and connection when host is not one of
// ldap.servers (pdcTrusted: the same host, ignoring case and spaces at the ends). All requests to
// edge.ad_pdc go through target — the external access precheck, the directory sweep, the password step (service bind,
// account read and the employee's bind) and readiness, so passwords go only to controllers of ldap.servers: the gateway
// accepts their change only with the password typed again, and edge.ad_pdc is in core group `always` (in basic: only a
// person's session). Write edge.ad_pdc as in ldap.servers: name as name, IP as same IP.
// The same rule holds for every request, with a password or without (readAccount, pdcRole, pdcOwner,
// dsServiceName, bind), by the settings given to the call: an address checked by the old settings does not
// fit new ones (other ldap.servers, other password) — PdcUntrusted before connecting. Service operations keep one
// settings snapshot (directoryFingerprint), compared to the current before each call.
// pdcOwner tries all live controllers of ldap.servers (anyTargets): a temporary bind refusal (51, 52, 53, 80) — the next.
import { createHash } from "node:crypto";
import { hostInServers } from "@memory/shared/edge-settings";
import { clientText, closeClient, domainRootDn, LdapFailure, openClient, resolveTargets, serviceSession, withDeadline, type LdapConfig, type LdapTarget, type LdapTransport } from "@memory/shared/ldap";
import { bindAs, pdcRole, readAccountState, readGroupMemberGuids, type AccountLdapConfig, type AccountState, type BindOutcome, type GroupLists, type GroupMembers, type PdcRole } from "@memory/shared/ldap-account";
import type { Logger } from "../log.ts";
import { applyPrimaryGroup, primaryGroupMatters, primaryGroupVerdict, readPrimaryGroupFacts } from "./primary-group.ts";

export interface ReadOptions {
  /** access and deny groups from settings (DN or name) */
  groups: GroupLists;
  /** read the lockout policy (PSO, domain)? the password step: yes; the sweep: no */
  lockout: boolean;
  /** read the primary group? by default as lockout (password step: yes, sweep: no; the access-group admission: yes) */
  primaryGroup?: boolean;
  now: () => number;
}

/** Is the address trusted as PDC: same host as one of ldap.servers (case and end spaces ignored; hostInServers). */
export function pdcTrusted(cfg: Pick<LdapConfig, "servers">, host: string): boolean {
  return hostInServers(cfg.servers, host);
}

/** edge.ad_pdc (or the request address) not in ldap.servers: the service never calls it, with or without a password. */
export class PdcUntrusted extends LdapFailure {
  constructor(detail = "edge.ad_pdc is not one of ldap.servers: the service does not connect to it (write it exactly as in ldap.servers)") { super("ldap_not_configured", detail); }
}

/**
 * Fingerprint of the directory settings of a service operation (in process memory only): addresses, channel, service
 * account with its password and version, base DN, edge.ad_pdc. Changed mid-operation — the directory is not called by
 * the old snapshot (the sweep ends its pass; the password step: retry).
 */
export function directoryFingerprint(l: AccountLdapConfig, e: { ad_pdc: string }): string {
  return createHash("sha256").update(JSON.stringify([e.ad_pdc, l.servers, l.port, l.tls_mode, l.ca_cert, l.tls_server_name, l.plain_allowed === true,
    l.bind_dn, l.bind_password, l.bind_password_rev ?? null, l.base_dn])).digest("hex");
}

/** Request address: from ldap.servers of the call's settings; else PdcUntrusted before connecting. */
function trusted(cfg: Pick<LdapConfig, "servers">, targets: readonly LdapTarget[]): void {
  for (const t of targets) if (!pdcTrusted(cfg, t.host)) throw new PdcUntrusted("the controller is not one of ldap.servers in the current settings: the service does not connect to it");
}

export interface Directory {
  /** Controller address by name or IP (port, TLS from ldap settings); not in ldap.servers — PdcUntrusted before DNS; down — LdapFailure. */
  target(cfg: LdapConfig, host: string): Promise<LdapTarget>;
  /** First live controller of ldap.servers (the sweep, no PDC). */
  anyTarget(cfg: LdapConfig): Promise<LdapTarget>;
  /** All live controllers of ldap.servers in order; none — LdapFailure (readiness: a temporary refusal of one — the next). */
  anyTargets(cfg: LdapConfig): Promise<LdapTarget[]>;
  readAccount(cfg: LdapConfig, target: LdapTarget, guid: string, o: ReadOptions): Promise<AccountState | null>;
  /** objectGUIDs of the members of the access groups (the sweep's candidates for a group row); group unknown — the problem. */
  groupMembers(cfg: LdapConfig, target: LdapTarget, allow: readonly string[]): Promise<GroupMembers>;
  /** Does target hold the PDC emulator role (yes, no; unknown — no signs seen). */
  pdcRole(cfg: LdapConfig, target: LdapTarget): Promise<PdcRole>;
  /** Domain root fSMORoleOwner (DN of the role owner's NTDS Settings) via the service account at the first target accepting bind; none — null. */
  pdcOwner(cfg: AccountLdapConfig, targets: LdapTarget[]): Promise<string | null>;
  /** target root DSE dsServiceName, no bind (AD serves the root DSE anonymously); none — null. */
  dsServiceName(cfg: AccountLdapConfig, target: LdapTarget): Promise<string | null>;
  bind(cfg: LdapConfig, target: LdapTarget, dn: string, password: string): Promise<BindOutcome>;
}

export interface DirectoryOptions {
  /** service log: line primary_group_refused (reason code, primary group number) */
  log?: Logger;
}

/** Plain channel only if the mode rule allows it (like requireTls in ldap-account.ts): before connecting. */
function requireChannel(cfg: AccountLdapConfig): void {
  if (cfg.tls_mode === "none" && cfg.plain_allowed !== true)
    throw new LdapFailure("ldap_tls_failed", "memory-authcheck connects to the directory without encryption only when the mode allows it (basic, insecure_ack, with “LDAPS only” off)");
}

/** One attribute of an object via base search (string); no object or attribute — null. */
async function baseText(cfg: LdapConfig, client: Awaited<ReturnType<typeof openClient>>, dn: string, attr: string): Promise<string | null> {
  try {
    const r = await client.search(dn, { scope: "base", filter: "(objectClass=*)", attributes: [attr], sizeLimit: 1, timeLimit: cfg.timeout_sec, derefAliases: "never" });
    const e = r.searchEntries[0] as Record<string, unknown> | undefined;
    const k = e ? Object.keys(e).find((x) => x.toLowerCase() === attr.toLowerCase()) : undefined;
    const raw = k === undefined ? undefined : e![k];
    const v = Array.isArray(raw) ? raw[0] : raw;
    const s = Buffer.isBuffer(v) ? v.toString("utf8") : typeof v === "string" ? v : null;
    return s !== null && s.trim() ? s.trim() : null;
  } catch (e) {
    const code = (e as { code?: unknown } | null)?.code;
    if (code === 32 || code === 50) return null;                                 // no object; no rights — not given
    throw e;
  }
}

export function ldapDirectory(transport?: LdapTransport, opts: DirectoryOptions = {}): Directory {
  const reachable = async (cfg: LdapConfig, servers: string[]): Promise<LdapTarget[]> => {
    const r = await resolveTargets({ ...cfg, servers }, transport);
    if (!r.reachable.length) throw new LdapFailure("ldap_unreachable", "the controller does not answer");
    return r.reachable;
  };
  const first = async (cfg: LdapConfig, servers: string[]): Promise<LdapTarget> => (await reachable(cfg, servers))[0]!;
  return {
    target: async (cfg, host) => {
      if (!pdcTrusted(cfg, host)) throw new PdcUntrusted();                   // before DNS and TCP
      return first(cfg, [host.trim()]);
    },
    anyTarget: (cfg) => first(cfg, cfg.servers),
    anyTargets: (cfg) => reachable(cfg, cfg.servers),
    readAccount: async (cfg, target, guid, o) => {
      trusted(cfg, [target]);
      const state = await readAccountState(cfg, target, guid, { groups: o.groups, lockout: o.lockout, now: o.now });
      if (!state || !(o.primaryGroup ?? o.lockout) || !primaryGroupMatters(state, o.groups)) return state;
      const facts = await readPrimaryGroupFacts(cfg, target, state.dn, o.groups.deny);
      const v = primaryGroupVerdict(facts);
      if (!v.ok) opts.log?.warn("primary_group_refused", { reason: v.reason, primary_group_id: v.primaryGroupId });
      return applyPrimaryGroup(state, v, facts, o.groups);
    },
    groupMembers: async (cfg, target, allow) => { trusted(cfg, [target]); return readGroupMemberGuids(cfg, target, allow); },
    pdcRole: async (cfg, target) => { trusted(cfg, [target]); return pdcRole(cfg, target); },
    pdcOwner: async (cfg, targets) => {
      requireChannel(cfg);
      trusted(cfg, targets);
      if (!targets.length) throw new LdapFailure("ldap_unreachable", "the controller does not answer");
      return withDeadline((cfg.connect_timeout_sec * targets.length + cfg.timeout_sec * (targets.length + 1)) * 1000, async () => {
        const svc = await serviceSession(cfg, targets);
        try { return await baseText(cfg, svc.client, domainRootDn(cfg.base_dn), "fSMORoleOwner"); }
        catch (e) { throw e instanceof LdapFailure ? e : new LdapFailure("ldap_search_failed", clientText(e)); }
        finally { await closeClient(svc.client); }
      });
    },
    dsServiceName: async (cfg, target) => {
      requireChannel(cfg);
      trusted(cfg, [target]);
      return withDeadline((cfg.connect_timeout_sec + cfg.timeout_sec * 2) * 1000, async () => {
        let client: Awaited<ReturnType<typeof openClient>> | null = null;
        try {
          client = await openClient(cfg, target);                                // no bind: no password on this connection
          return await baseText(cfg, client, "", "dsServiceName");
        } catch (e) {
          throw e instanceof LdapFailure ? e : new LdapFailure("ldap_unreachable", clientText(e));
        } finally {
          if (client) await closeClient(client);
        }
      });
    },
    bind: async (cfg, target, dn, password) => { trusted(cfg, [target]); return bindAs(cfg, target, dn, password); },
  };
}
