// Service core: deps and state shared by requests, socket and background passes. The clock is a seam: Date.now, in
// tests the directory simulator's clock (AD window, budget and session terms compare on one clock). Time goes to DB
// as a parameter, not DB now(), by that clock.
import type { KeyObject } from "node:crypto";
import type pg from "pg";
import type { LdapConfig, LdapTarget } from "@memory/shared/ldap";
import type { PdcRole } from "@memory/shared/ldap-account";
import { passwordSourceOf, type EdgeAnchors, type PasswordSource } from "@memory/wire/common";
import type { KeyLookup } from "@memory/wire/login-inner";
import type { Directory } from "./ad/directory.ts";
import { Alerts } from "./alerts.ts";
import { hasSignKeys, usableKids } from "./anchors.ts";
import { GlobalBindCap } from "./budget/global.ts";
import { KeyedMutex } from "./budget/lock.ts";
import { staticClosedReason, statusClosedReason, type ClosedInput, type DirectoryProblem, type ServiceClosedReason } from "./closed.ts";
import type { Logger } from "./log.ts";
import type { AuthcheckSettings, MfaMode } from "./settings.ts";

const MFA_ORDER: readonly MfaMode[] = ["off", "optional", "required"];
/** The stricter of two factor modes (max(setting, anchor floor) applies). */
export const strongerMfa = (a: MfaMode, b: MfaMode): MfaMode => (MFA_ORDER.indexOf(a) >= MFA_ORDER.indexOf(b) ? a : b);

/** How long the is-it-the-PDC-emulator answer is kept (after a role move, at most a minute stale). */
export const PDC_ROLE_TTL_MS = 60_000;

export interface CoreDeps {
  db: pg.Pool;
  instanceId: string;
  settings: AuthcheckSettings;
  /** request private keys by kid (from the secrets dir) */
  keys: ReadonlyMap<number, KeyObject>;
  directory: Directory;
  log: Logger;
  clock?: () => number;
  version?: string;
  /** randomness for secrets (tests); live — randomBytes */
  random?: (n: number) => Buffer;
}

export class Core {
  readonly db: pg.Pool;
  readonly instanceId: string;
  readonly settings: AuthcheckSettings;
  readonly keys: ReadonlyMap<number, KeyObject>;
  readonly directory: Directory;
  readonly log: Logger;
  readonly alerts: Alerts;
  readonly mutex = new KeyedMutex();
  readonly globalCap = new GlobalBindCap();
  readonly version: string;
  readonly random?: (n: number) => Buffer;
  private readonly clock: () => number;

  anchors: EdgeAnchors | null = null;
  anchorsSerial: number | null = null;
  /** fingerprint of the trust root that accepted the anchors (anchors_root_sha256 in the heartbeat) */
  anchorsRoot: string | null = null;
  /** what the last directory call learned; null — it answered as it should */
  directoryProblem: DirectoryProblem | null = null;
  /** A settings key file was in the key folder at start (index.ts); in agents the service is then closed. */
  settingsKeyFound = false;
  lastSweepAt: number | null = null;
  sweepOk = false;
  /** since when the sweep fails (alert sweep_unavailable after an hour) */
  sweepFailingSince: number | null = null;
  /** budget-spent mail — once a day per person (UTC day) */
  readonly budgetNoticeDay = new Map<string, string>();
  /**
   * Which password change (pwdLastSet, ms; 0 — change at sign-in) already had the issued revoked: revoking again
   * for the same change ends nothing but adds a revoke strip item — so once per change (after a restart, once more).
   */
  readonly pwdRevoked = new Map<string, number>();
  private pdcRoleCache: { host: string; role: PdcRole; at: number } | null = null;
  private readonly warnedAt = new Map<string, number>();

  constructor(d: CoreDeps) {
    this.db = d.db; this.instanceId = d.instanceId; this.settings = d.settings; this.keys = d.keys; this.directory = d.directory; this.log = d.log;
    this.clock = d.clock ?? Date.now;
    this.version = d.version ?? "dev";
    this.random = d.random;
    this.alerts = new Alerts(d.db, d.instanceId, d.log, this.clock);
  }

  now(): number { return this.clock(); }

  setAnchors(anchors: EdgeAnchors, serial: number, rootSha256: string | null = null): void {
    this.anchors = anchors;
    this.anchorsSerial = serial;
    this.anchorsRoot = rootSha256;
  }

  /** kids the service now accepts requests for. */
  kids(): number[] { return usableKids(this.anchors, this.keys, this.now()); }

  /** Key for openLoginCheck: an anchors kid in its term whose private key the service holds. */
  keyLookup(): KeyLookup {
    const kids = new Set(this.kids());
    return (kid) => (kids.has(kid) ? this.keys.get(kid) : undefined);
  }

  closedInput(): ClosedInput {
    const now = this.now();
    const source = this.passwordSource();
    const ldap = this.settings.ldap();
    // without a directory the only protection list read is the list of switched-off programs
    const invalid = this.settings.invalidLists().filter((k) => source !== "agents" || k === "disabled_clients");
    return {
      anchorsOk: this.anchors !== null,
      keysOk: this.kids().length > 0 && hasSignKeys(this.anchors, now),
      edge: this.settings.edge(),
      ldap,
      mode: this.settings.mode,
      settingsInvalid: invalid.length > 0,
      source,
      ldapEnabled: ldap.enabled === true,
      settingsKeyFound: this.settingsKeyFound,
    };
  }

  staticClosed(): ServiceClosedReason | null { return staticClosedReason(this.closedInput()); }
  statusClosed(): ServiceClosedReason | null { return statusClosedReason(this.closedInput(), this.directoryProblem); }

  /**
   * Effective factor mode: the stricter of edge.mfa_mode and mfa_mode_min of the signed anchors. Without a directory
   * (anchors say agents) always required (password-agents.ts, step 6): the code ticket is the second half of every sign-in.
   */
  mfaMode(): MfaMode {
    if (this.passwordSource() === "agents") return "required";
    return strongerMfa(this.settings.edge().mfa_mode, this.anchors?.mfa_mode_min ?? "required");
  }

  /**
   * Where the outside password is checked, from the anchors this service verified itself: "agents" only when the signed
   * document says so; no anchors or no field — "directory".
   */
  passwordSource(): PasswordSource { return passwordSourceOf(this.anchors); }

  /** A warn log line — at most once per every ms per code (what repeats on every request). */
  warnEvery(code: string, every: number, fields: Record<string, unknown> = {}): void {
    const now = this.now(), prev = this.warnedAt.get(code);
    if (prev !== undefined && now - prev < every) return;
    this.warnedAt.set(code, now);
    this.log.warn(code, fields);
  }

  /** Whether edge.ad_pdc holds the PDC emulator role; kept for a minute. A directory refusal throws. */
  async pdcRole(ldap: LdapConfig, target: LdapTarget, host: string): Promise<PdcRole> {
    const now = this.now(), c = this.pdcRoleCache;
    if (c && c.host === host && now - c.at < PDC_ROLE_TTL_MS) return c.role;
    const role = await this.directory.pdcRole(ldap, target);
    this.pdcRoleCache = { host, role, at: now };
    return role;
  }
}
