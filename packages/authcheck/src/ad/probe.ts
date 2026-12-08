// Directory probe for IT and the administrator: read only, no passwords or secrets in the output. It answers the questions
// that block opening external login, by the directory itself, not hearsay:
//   - who is PDC emulator: domain root fSMORoleOwner (NTDS Settings of a controller) and, on 389, root DSE dsServiceName
//     of each controller in ldap.servers and edge.ad_pdc — holds the role? (as pdcRole in the login check);
//   - domain lockout policy: lockoutThreshold, lockoutDuration, lockOutObservationWindow;
//   - PSO of the named account: msDS-ResultantPSO, or if not given, from the PSO container (as the service);
//   - plain simple bind on 389: does the controller require signing (strongerAuthRequired) — a test bind
//     of a missing account with a random password (no real password goes over the network; the DC log shows one
//     failure of a missing name), and does the service account bind pass — only when the service channel is already
//     plain by the mode rule (basic, insecure_ack, no LDAPS-only): the service account password never goes plain
//     for the sake of a probe;
//   - login groups (edge.login_groups): how many members (with nesting), of them adminCount = 1, primary group not
//     Domain Users, mail not equal to userPrincipalName; and how many are in the group only as primary (memberOf
//     hides them). Numbers only — no names or mail of people.
// Read channel (policy, PSO, groups): the service channel (AccountLdapConfig); plain the mode does not allow — a skip
// with a reason. The service account binds only to controllers of ldap.servers (the gateway takes their change only
// with the password retyped); edge.ad_pdc and the role owner — only no-bind (root DSE) and a test bind
// of a missing name: a planted edge.ad_pdc never gets the service account password. An edge.ad_pdc not in
// ldap.servers (the same rule as ldapDirectory.target) — the probe never goes to it and says so
// (pdc.configured_in_servers = false): nor does the service; external password checks closed. Each part stands alone:
// a failed one hides no others.
import { randomBytes, randomUUID } from "node:crypto";
import {
  clientText, closeClient, domainRootDn, escapeFilterValue, LdapFailure, ldapRefusedKind, normalizeDn, openClient, resolveTargets, serviceSession,
  systemTransport, withDeadline, type LdapTarget, type LdapTransport,
} from "@memory/shared/ldap";
import { adIntervalToMs, psoFromContainer, RULE_IN_CHAIN, type AccountLdapConfig } from "@memory/shared/ldap-account";
import { pdcTrusted } from "./directory.ts";
import { DOMAIN_USERS_RID } from "./primary-group.ts";

type Client = Awaited<ReturnType<typeof openClient>>;
type Entry = Record<string, unknown>;

/** Most login group members counted by one search (AD returns up to 1000 without paging). */
export const PROBE_MEMBERS_MAX = 1000;
const INTERVAL_FOREVER = "-9223372036854775808";

export interface ProbeOptions {
  /** edge.ad_pdc */
  adPdc: string;
  /** edge.login_groups */
  loginGroups: readonly string[];
  /** account (sAMAccountName) whose PSO to show; null — do not look */
  account: string | null;
  /** the controller's plain LDAP port; 389 by default (a seam for checks on the simulator) */
  plainPortOf?: (host: string) => number;
  transport?: LdapTransport;
  /** clock for `at` */
  now?: () => number;
}

export type DcSigning = "not_required" | "required" | "unknown";
export interface DcReport {
  host: string;
  /** address and plain port */
  address: string | null; port: number;
  reachable: boolean;
  /** root DSE dsServiceName (controller NTDS Settings), anonymous; null — none */
  ds_service_name: string | null;
  /** holds the PDC emulator role: dsServiceName vs fSMORoleOwner */
  pdc_role: "yes" | "no" | "unknown";
  /** does a simple bind on this port need signing or TLS */
  signing: DcSigning;
  error: string | null;
}
export interface PolicyReport {
  readable: boolean;
  threshold: number | null;
  observation_window_min: number | null;
  /** lockout duration, min; forever — until an administrator unlocks */
  lockout_duration_min: number | "forever" | null;
}
export type PsoState = "resultant" | "resultant_unreadable" | "container" | "none" | "unknown" | "account_not_found" | "not_checked" | "failed";
export interface PsoReport {
  account: string | null;
  state: PsoState;
  /** PSO object CN (policy name, not secret); null — none */
  name: string | null;
  threshold: number | null;
  observation_window_min: number | null;
  /** reason for state (failed, not_checked) */
  note: string | null;
}
export interface GroupReport {
  group: string;
  state: "ok" | "not_found" | "ambiguous" | "truncated" | "failed";
  members: number | null;
  admin_count: number | null;
  primary_not_domain_users: number | null;
  mail_not_upn: number | null;
  /** members only by primary group (primaryGroupID = the group's primaryGroupToken): memberOf does not show them */
  primary_only: number | null;
}
export type ServiceBind = "ok" | "stronger_auth_required" | "invalid_credentials" | "failed" | "skipped";
export interface ProbeReport {
  v: 1;
  at: string;
  channel: { tls_mode: string; port: number; plain_allowed: boolean; reads: "ok" | "skipped" | "failed"; note: string | null };
  service_account: string;
  /** configured_in_servers — edge.ad_pdc is one of ldap.servers; null — edge.ad_pdc is not set */
  pdc: { owner_ntds: string | null; owner_server: string | null; owner_dns_host: string | null; configured: string | null; configured_in_servers: boolean | null;
         configured_role: "yes" | "no" | "unknown" | "not_checked" };
  dcs: DcReport[];
  plain_bind: { service_bind: ServiceBind; note: string | null };
  domain_policy: PolicyReport;
  pso: PsoReport;
  login_groups: GroupReport[];
  summary: string[];
}

// ---------------------------------------------------------------- attrs
function rawAttr(e: Entry | null | undefined, name: string): unknown {
  if (!e) return undefined;
  const k = Object.keys(e).find((x) => x.toLowerCase() === name.toLowerCase());
  return k === undefined ? undefined : e[k];
}
function textAttr(e: Entry | null | undefined, name: string): string | null {
  const raw = rawAttr(e, name);
  const v = Array.isArray(raw) ? raw[0] : raw;
  const s = Buffer.isBuffer(v) ? v.toString("utf8") : typeof v === "string" ? v : null;
  return s !== null && s.trim() ? s.trim() : null;
}
function intAttr(e: Entry | null | undefined, name: string): number | null {
  const s = textAttr(e, name);
  return s !== null && /^-?\d{1,10}$/.test(s) ? Number(s) : null;
}
const resultCode = (e: unknown): number | null => {
  const c = (e as { code?: unknown } | null)?.code;
  return typeof c === "number" ? c : null;
};
const minutesOf = (ms: number | null): number | null => (ms === null ? null : Math.round(ms / 60_000));
const splitDn = (dn: string): string[] => dn.split(/(?<!\\),/).map((p) => p.trim());
/** Controller CN of NTDS Settings DN: `CN=NTDS Settings,CN=DC1,CN=Servers,…` → DC1 and server object DN. */
function serverOf(ntds: string): { name: string; dn: string } | null {
  const parts = splitDn(ntds);
  if (parts.length < 2 || !/^cn\s*=\s*ntds settings$/i.test(parts[0]!)) return null;
  const name = parts[1]!.replace(/^[^=]*=\s*/, "");
  return name ? { name, dn: parts.slice(1).join(",") } : null;
}
const unique = (xs: readonly string[]): string[] => xs.map((x) => x.trim()).filter((x, i, all) => x && all.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);

async function readBase(cfg: AccountLdapConfig, c: Client, dn: string, attributes: string[]): Promise<Entry | null> {
  try {
    const r = await c.search(dn, { scope: "base", filter: "(objectClass=*)", attributes, sizeLimit: 1, timeLimit: cfg.timeout_sec, derefAliases: "never" });
    return (r.searchEntries[0] as Entry | undefined) ?? null;
  } catch (e) {
    if (resultCode(e) === 32 || resultCode(e) === 50) return null;    // no object; no rights — not seen
    throw e;
  }
}

// ---------------------------------------------------------------- 389 plain, no real passwords
async function probeDc(cfg: AccountLdapConfig, host: string, port: number, t: LdapTransport, ownerNtds: string | null): Promise<DcReport> {
  const out: DcReport = { host, address: null, port, reachable: false, ds_service_name: null, pdc_role: "unknown", signing: "unknown", error: null };
  try {
    const addrs = await t.lookup(host);
    for (const { address } of addrs) {
      const kind = ldapRefusedKind(address);
      if (kind !== null) {
        out.error = `address_refused:${kind}`;
        return out;
      }
    }
    out.address = [...addrs.filter((a) => a.family === 4), ...addrs.filter((a) => a.family !== 4)][0]?.address ?? null;
  } catch (e) {
    out.error = `name did not resolve: ${clientText(e)}`;
    return out;
  }
  if (!out.address) { out.error = "the name has no addresses"; return out; }
  try { await t.probe(out.address, port, cfg.connect_timeout_sec * 1000); out.reachable = true; }
  catch (e) { out.error = `TCP ${port}: ${clientText(e)}`; return out; }
  const plain: AccountLdapConfig = { ...cfg, tls_mode: "none", port, plain_allowed: false };
  const target: LdapTarget = { host, address: out.address, port };
  let opened: Client | null = null;
  try {
    await withDeadline((cfg.connect_timeout_sec + cfg.timeout_sec * 2) * 1000, async () => {
      const c = await openClient(plain, target);
      opened = c;
      // AD gives root DSE, no bind
      try { out.ds_service_name = textAttr(await readBase(cfg, c, "", ["dsServiceName"]), "dsServiceName"); }
      catch (e) { out.error = `root DSE: ${clientText(e)}`; }
      if (out.ds_service_name && ownerNtds) out.pdc_role = normalizeDn(out.ds_service_name) === normalizeDn(ownerNtds) ? "yes" : "no";
      // test bind: no such name in the directory, a random password stored nowhere — AD answers 49 or 8 (signing)
      const fakeDn = `CN=memory-probe-${randomUUID()},${domainRootDn(cfg.base_dn) || "DC=invalid"}`;
      try { await c.bind(fakeDn, randomBytes(18).toString("base64url")); out.signing = "unknown"; }
      catch (e) {
        const code = resultCode(e);
        out.signing = code === 8 ? "required" : code === 49 ? "not_required" : "unknown";
        if (out.signing === "unknown") out.error = `test bind: ${clientText(e)}`;
      }
    });
  } catch (e) {
    out.error = clientText(e instanceof LdapFailure ? `${e.message}: ${e.detail}` : e);
  } finally {
    const cc = opened as Client | null;
    if (cc) await closeClient(cc);
  }
  return out;
}

// ---------------------------------------------------------------- service channel read
async function domainPolicy(cfg: AccountLdapConfig, c: Client): Promise<PolicyReport> {
  const e = await readBase(cfg, c, domainRootDn(cfg.base_dn), ["lockoutThreshold", "lockoutDuration", "lockOutObservationWindow"]);
  const threshold = intAttr(e, "lockoutThreshold");
  const durationRaw = textAttr(e, "lockoutDuration");
  const report: PolicyReport = {
    readable: threshold !== null, threshold,
    observation_window_min: minutesOf(adIntervalToMs(rawAttr(e, "lockOutObservationWindow"))),
    lockout_duration_min: durationRaw === INTERVAL_FOREVER ? "forever" : minutesOf(adIntervalToMs(durationRaw)),
  };
  return report;
}

const PSO_ATTRS = ["msDS-LockoutThreshold", "msDS-LockoutObservationWindow"];
async function psoOf(cfg: AccountLdapConfig, c: Client, account: string | null): Promise<PsoReport> {
  const out: PsoReport = { account, state: "not_checked", name: null, threshold: null, observation_window_min: null, note: null };
  if (!account) { out.note = "no account named (--account)"; return out; }
  const root = domainRootDn(cfg.base_dn);
  const groupsAttr = cfg.attributes.groups;
  const found = await c.search(root, {
    scope: "sub", filter: `(&(objectCategory=person)(objectClass=user)(sAMAccountName=${escapeFilterValue(account)}))`, attributes: ["1.1"], sizeLimit: 2,
    timeLimit: cfg.timeout_sec, derefAliases: "never",
  }).then((r) => r.searchEntries.map((x) => String((x as { dn: string }).dn)), (e: unknown) => { if (resultCode(e) === 32 || resultCode(e) === 4) return []; throw e; });
  if (found.length !== 1) { out.state = "account_not_found"; out.note = found.length ? "the name belongs to several entries" : null; return out; }
  const dn = found[0]!;
  const me = await readBase(cfg, c, dn, ["msDS-ResultantPSO", groupsAttr]);
  const resultant = textAttr(me, "msDS-ResultantPSO");
  const fill = (psoDn: string, e: Entry | null) => {
    out.name = splitDn(psoDn)[0]?.replace(/^[^=]*=\s*/, "") ?? null;
    out.threshold = intAttr(e, PSO_ATTRS[0]!);
    out.observation_window_min = minutesOf(adIntervalToMs(rawAttr(e, PSO_ATTRS[1]!)));
  };
  if (resultant) {
    const e = await readBase(cfg, c, resultant, PSO_ATTRS);
    fill(resultant, e);
    out.state = out.threshold === null ? "resultant_unreadable" : "resultant";
    return out;
  }
  const raw = rawAttr(me, groupsAttr);
  const memberOf = new Set((Array.isArray(raw) ? raw : raw === undefined ? [] : [raw]).map((v) => normalizeDn(Buffer.isBuffer(v) ? v.toString("utf8") : String(v))));
  const p = await psoFromContainer(cfg, c, { dn, memberOf });
  if (p === null) { out.state = "none"; return out; }
  if (p.dn === null) { out.state = "unknown"; out.note = "the PSO container is not readable and msDS-ResultantPSO is not returned"; return out; }
  out.state = "container";
  out.note = "msDS-ResultantPSO is not returned (no right to read the attribute?) — the PSO was found through the container, the way the service finds it";
  fill(p.dn, null);
  if (p.policy) { out.threshold = p.policy.threshold; out.observation_window_min = minutesOf(p.policy.windowMs); }
  return out;
}

async function groupDns(cfg: AccountLdapConfig, c: Client, g: string): Promise<string[]> {
  if (g.includes("=")) return (await readBase(cfg, c, g, ["1.1"])) ? [g] : [];
  const n = escapeFilterValue(g);
  const r = await c.search(domainRootDn(cfg.base_dn), {
    scope: "sub", filter: `(&(objectClass=group)(|(cn=${n})(sAMAccountName=${n})))`, attributes: ["1.1"], sizeLimit: 10, timeLimit: cfg.timeout_sec, derefAliases: "never",
  }).catch((e: unknown) => { if (resultCode(e) === 32) return { searchEntries: [] }; throw e; });
  return r.searchEntries.map((x) => String((x as { dn: string }).dn));
}

async function groupReport(cfg: AccountLdapConfig, c: Client, g: string): Promise<GroupReport> {
  const out: GroupReport = { group: g, state: "ok", members: null, admin_count: null, primary_not_domain_users: null, mail_not_upn: null, primary_only: null };
  try {
    const dns = await groupDns(cfg, c, g);
    if (!dns.length) { out.state = "not_found"; return out; }
    if (dns.length > 1) { out.state = "ambiguous"; return out; }
    const dn = dns[0]!;
    const root = domainRootDn(cfg.base_dn);
    let entries: Entry[];
    try {
      const r = await c.search(root, {
        scope: "sub", filter: `(&(objectCategory=person)(objectClass=user)(${cfg.attributes.groups}:${RULE_IN_CHAIN}:=${escapeFilterValue(dn)}))`,
        attributes: ["adminCount", "primaryGroupID", "mail", "userPrincipalName"], sizeLimit: PROBE_MEMBERS_MAX, timeLimit: cfg.timeout_sec * 3, derefAliases: "never",
      });
      entries = r.searchEntries as Entry[];
    } catch (e) {
      if (resultCode(e) === 4) { out.state = "truncated"; return out; }
      throw e;
    }
    out.members = entries.length;
    out.admin_count = entries.filter((e) => (intAttr(e, "adminCount") ?? 0) > 0).length;
    out.primary_not_domain_users = entries.filter((e) => intAttr(e, "primaryGroupID") !== DOMAIN_USERS_RID).length;
    out.mail_not_upn = entries.filter((e) => {
      const mail = textAttr(e, "mail"), upn = textAttr(e, "userPrincipalName");
      return !mail || !upn || mail.toLowerCase() !== upn.toLowerCase();
    }).length;
    const token = intAttr(await readBase(cfg, c, dn, ["primaryGroupToken"]), "primaryGroupToken");
    if (token !== null) {
      const r = await c.search(root, {
        scope: "sub", filter: `(&(objectCategory=person)(objectClass=user)(primaryGroupID=${token}))`, attributes: ["1.1"], sizeLimit: PROBE_MEMBERS_MAX,
        timeLimit: cfg.timeout_sec, derefAliases: "never",
      }).catch((e: unknown) => { if (resultCode(e) === 4) return null; throw e; });
      out.primary_only = r ? r.searchEntries.length : null;
    }
    return out;
  } catch {
    out.state = "failed";
    return out;
  }
}

// ---------------------------------------------------------------- whole probe
export async function runDirectoryProbe(cfg: AccountLdapConfig, o: ProbeOptions): Promise<ProbeReport> {
  const t = o.transport ?? systemTransport;
  const plainPortOf = o.plainPortOf ?? (() => 389);
  const report: ProbeReport = {
    v: 1, at: new Date((o.now ?? Date.now)()).toISOString(),
    channel: { tls_mode: cfg.tls_mode, port: cfg.port > 0 ? cfg.port : cfg.tls_mode === "ldaps" ? 636 : 389, plain_allowed: cfg.plain_allowed === true, reads: "skipped", note: null },
    service_account: cfg.bind_dn,
    pdc: { owner_ntds: null, owner_server: null, owner_dns_host: null, configured: o.adPdc.trim() || null,
           configured_in_servers: o.adPdc.trim() ? pdcTrusted(cfg, o.adPdc) : null, configured_role: "not_checked" },
    dcs: [],
    plain_bind: { service_bind: "skipped", note: null },
    domain_policy: { readable: false, threshold: null, observation_window_min: null, lockout_duration_min: null },
    pso: { account: o.account, state: "not_checked", name: null, threshold: null, observation_window_min: null, note: null },
    login_groups: o.loginGroups.map((g) => ({ group: g, state: "failed", members: null, admin_count: null, primary_not_domain_users: null, mail_not_upn: null, primary_only: null })),
    summary: [],
  };

  // service channel reads: PDC by fSMORoleOwner, policy, PSO, groups
  const plainChannel = cfg.tls_mode === "none";
  if (plainChannel && cfg.plain_allowed !== true) {
    report.channel.note = "a service channel without encryption is not allowed by the mode rule (advanced, no insecure_ack, or \"LDAPS only\" is on): reading through the service channel skipped";
  } else if (!unique(cfg.servers).length) {
    report.channel.note = "ldap.servers is empty: the service account signs in only to the controllers in ldap.servers — reading through the service channel skipped";
  } else {
    const servers = unique(cfg.servers);
    try {
      await withDeadline((cfg.connect_timeout_sec * 2 + cfg.timeout_sec * (12 + o.loginGroups.length * 4)) * 1000, async () => {
        const targets = (await resolveTargets({ ...cfg, servers }, t)).reachable;
        // the probe is a separate process: it does not see or lift the service's halt of the service bind; it sets its own
        const svc = await serviceSession(cfg, targets);
        try {
          if (plainChannel) report.plain_bind.service_bind = "ok";
          const head = await readBase(cfg, svc.client, domainRootDn(cfg.base_dn), ["fSMORoleOwner"]);
          report.pdc.owner_ntds = textAttr(head, "fSMORoleOwner");
          const server = report.pdc.owner_ntds ? serverOf(report.pdc.owner_ntds) : null;
          if (server) {
            report.pdc.owner_server = server.name;
            report.pdc.owner_dns_host = textAttr(await readBase(cfg, svc.client, server.dn, ["dNSHostName"]), "dNSHostName");
          }
          report.domain_policy = await domainPolicy(cfg, svc.client);
          try { report.pso = await psoOf(cfg, svc.client, o.account); }
          catch (e) { report.pso = { ...report.pso, state: "failed", note: clientText(e) }; }
          report.login_groups = [];
          for (const g of o.loginGroups) report.login_groups.push(await groupReport(cfg, svc.client, g));
          report.channel.reads = "ok";
        } finally {
          await closeClient(svc.client);
        }
      });
    } catch (e) {
      report.channel.reads = "failed";
      if (e instanceof LdapFailure) {
        report.channel.note = `${e.message}: ${e.detail}`;
        if (plainChannel) report.plain_bind.service_bind = e.code === "ldap_tls_failed" ? "stronger_auth_required" : e.code === "ldap_service_bind_failed" ? "invalid_credentials" : "failed";
      } else {
        report.channel.note = clientText(e);
        if (plainChannel) report.plain_bind.service_bind = "failed";
      }
    }
  }
  if (!plainChannel) report.plain_bind.note = "the service channel is encrypted: the service account password is not sent over 389 without encryption for a probe; whether the controller requires signing is shown by the test bind (dcs[].signing)";
  else if (cfg.plain_allowed !== true) report.plain_bind.note = "a channel without encryption is not allowed by the mode rule: the service account bind was not tried";

  // 389 of each controller: ldap.servers, edge.ad_pdc (only if in ldap.servers) and the role owner
  const hosts = unique([...cfg.servers, report.pdc.configured_in_servers === true ? o.adPdc : "", report.pdc.owner_dns_host ?? ""]);
  for (const h of hosts) report.dcs.push(await probeDc(cfg, h, plainPortOf(h), t, report.pdc.owner_ntds));
  if (report.pdc.configured && report.pdc.configured_in_servers === true) {
    const d = report.dcs.find((x) => x.host.toLowerCase() === report.pdc.configured!.toLowerCase());
    report.pdc.configured_role = d ? d.pdc_role : "unknown";
  }
  report.summary = summarize(report);
  return report;
}

// ---------------------------------------------------------------- human summary
const yesNo = (r: "yes" | "no" | "unknown" | "not_checked"): string => (r === "yes" ? "holds the role" : r === "no" ? "does NOT hold the role" : "role not visible");
export function summarize(r: ProbeReport): string[] {
  const out: string[] = [];
  out.push(r.channel.reads === "ok" ? `Service channel: ${r.channel.tls_mode}, port ${r.channel.port} — the directory read succeeded.`
    : r.channel.reads === "skipped" ? `Service channel: ${r.channel.tls_mode} — reading skipped: ${r.channel.note ?? ""}`
      : `Service channel: ${r.channel.tls_mode}, port ${r.channel.port} — the read failed: ${r.channel.note ?? "failure"}.`);
  if (r.pdc.owner_ntds) out.push(`PDC emulator by fSMORoleOwner: ${r.pdc.owner_server ?? r.pdc.owner_ntds}${r.pdc.owner_dns_host ? ` (${r.pdc.owner_dns_host})` : ""}.`);
  else if (r.channel.reads === "ok") out.push("PDC emulator: fSMORoleOwner of the domain root is not returned (no rights, or the directory is not AD).");
  if (r.pdc.configured && r.pdc.configured_in_servers === false)
    out.push(`edge.ad_pdc = ${r.pdc.configured}: not one of ldap.servers — the service does not connect to it, external password checks are closed; write it exactly as in ldap.servers.`);
  else if (r.pdc.configured) out.push(`edge.ad_pdc = ${r.pdc.configured}: ${yesNo(r.pdc.configured_role)}.`);
  else out.push("edge.ad_pdc is not set.");
  for (const d of r.dcs) {
    if (!d.reachable) { out.push(`${d.host}:${d.port} — does not answer (${d.error ?? "no connection"}).`); continue; }
    const sign = d.signing === "required" ? "a simple bind without encryption is refused (strongerAuthRequired): the controller requires signing or TLS — basic needs StartTLS or LDAPS"
      : d.signing === "not_required" ? "a simple bind without encryption is accepted (signing not required)" : "whether signing is required is unclear";
    out.push(`${d.host}:${d.port} — open; ${yesNo(d.pdc_role)}; ${sign}.`);
  }
  if (r.plain_bind.service_bind !== "skipped") {
    out.push(r.plain_bind.service_bind === "ok" ? "Service account bind without encryption succeeded."
      : r.plain_bind.service_bind === "stronger_auth_required" ? "Service account bind without encryption refused: the controller requires signing or TLS."
        : r.plain_bind.service_bind === "invalid_credentials" ? "Service account bind refused: invalid credentials (check the bind DN and password in \"Sign-in and LDAP\")."
          : "Service account bind without encryption failed.");
  }
  const p = r.domain_policy;
  if (p.readable) {
    const dur = p.lockout_duration_min === "forever" ? "until an administrator unlocks" : p.lockout_duration_min === null ? "not read" : `${p.lockout_duration_min} min`;
    out.push(`Domain lockout policy: threshold ${p.threshold}${p.threshold === 0 ? " (no lockout)" : ""}, window ${p.observation_window_min ?? "?"} min, lockout ${dur}.`);
  } else if (r.channel.reads === "ok") out.push("The domain lockout policy is not readable by the service account.");
  const s = r.pso;
  const psoText: Record<PsoState, string> = {
    resultant: `PSO ${s.name}: threshold ${s.threshold}, window ${s.observation_window_min ?? "?"} min`,
    resultant_unreadable: `PSO ${s.name} is assigned but its parameters are not readable — sign-in will be closed for this account`,
    container: `PSO ${s.name} (by container): threshold ${s.threshold ?? "?"}, window ${s.observation_window_min ?? "?"} min`,
    none: "no PSO assigned — the domain policy applies",
    unknown: "whether a PSO applies is not visible (the PSO container is not readable)",
    account_not_found: "account not found",
    not_checked: "not checked",
    failed: `could not be read (${s.note ?? "failure"})`,
  };
  if (s.account) out.push(`PSO for ${s.account}: ${psoText[s.state]}.`);
  for (const g of r.login_groups) {
    if (g.state !== "ok") {
      out.push(`Sign-in group ${g.group}: ${g.state === "not_found" ? "not found" : g.state === "ambiguous" ? "the name belongs to several groups — set a DN" : g.state === "truncated" ? `more than ${PROBE_MEMBERS_MAX} members — the count is incomplete` : "not read"}.`);
      continue;
    }
    out.push(`Sign-in group ${g.group}: members ${g.members}; adminCount = 1 — ${g.admin_count}; primary group is not Domain Users — ${g.primary_not_domain_users}`
      + `; mail differs from UPN — ${g.mail_not_upn}${g.primary_only ? `; only as the primary group (memberOf does not show it) — ${g.primary_only}` : ""}.`);
  }
  return out;
}
