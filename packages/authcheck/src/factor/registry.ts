// Choice of the second-factor method by the setting edge.mfa_provider: totp — an app with codes. From the setting
// only a value of its enum is taken (EDGE_RANGES["edge.mfa_provider"], now just totp). Any other — a database edit
// past the panel, an old dump, a rollback — gives totp and the event mfa_provider_unknown (medium alert), at most
// once an hour per value, and a setting_out_of_range line (config.ts): login does not break, the admin learns.
// `radius_otp` is an unavailable provider. Only TOTP is selectable through settings. The unavailable provider requires
// allowStubs, so that no settings row turns the code check off for all (it answers "unavailable").
//
// "Does the person have a second factor" (modes optional, required, step password_unenrolled) is decided by
// hasActiveFactor over mfa_factors rows of any kind, not enrolled() of the chosen method: the method changed — the
// person's factor did not vanish. Methods are created once per value.
import type pg from "pg";
import { EDGE_RANGES } from "@memory/shared/edge-settings";
import { factorEvent } from "./events.ts";
import { canonicalUuid } from "./keys.ts";
import { RadiusOtpProvider } from "./radius-otp.ts";
import { TotpProvider } from "./totp-provider.ts";
import type { CheckingProvider, FactorDeps } from "./types.ts";

const PROVIDERS: Readonly<Record<string, (d: FactorDeps) => CheckingProvider>> = Object.freeze({
  totp: (d) => new TotpProvider(d),
  radius_otp: () => new RadiusOtpProvider(),
});

/** Methods the service knows (classes); from the setting only SETTING_PROVIDERS can be chosen. */
export const KNOWN_PROVIDERS: readonly string[] = Object.freeze(Object.keys(PROVIDERS));

/** Values of edge.mfa_provider the service accepts from the setting: the panel's enum entries that have a class. */
export const SETTING_PROVIDERS: readonly string[] = Object.freeze((() => {
  const r = EDGE_RANGES["edge.mfa_provider"];
  const values = r && r.type === "enum" ? r.values : ["totp"];
  return values.filter((v) => Object.hasOwn(PROVIDERS, v));
})());

export const PROVIDER_WARN_EVERY_MS = 3_600_000;

export interface RegistryOptions {
  /** clock (checks of event thinning) */
  clock?: () => number;
  /** checks only: allow stubs (radius_otp) beyond the setting's enum */
  allowStubs?: boolean;
}

export class FactorRegistry {
  private readonly cache = new Map<string, CheckingProvider>();
  private readonly warnedAt = new Map<string, number>();
  private readonly clock: () => number;
  private readonly allowed: ReadonlySet<string>;

  constructor(private readonly d: FactorDeps, o: RegistryOptions = {}) {
    this.clock = o.clock ?? Date.now;
    this.allowed = new Set(o.allowStubs ? KNOWN_PROVIDERS : SETTING_PROVIDERS);
  }

  /** Method for a setting value (default — edge.mfa_provider now). */
  async providerFor(kind: unknown = this.d.config().provider): Promise<CheckingProvider> {
    const name = typeof kind === "string" && this.allowed.has(kind) ? kind : "totp";
    if (name !== kind) await this.unknown(kind);
    let p = this.cache.get(name);
    if (!p) { p = PROVIDERS[name]!(this.d); this.cache.set(name, p); }
    return p;
  }

  private async unknown(kind: unknown): Promise<void> {
    const tag = typeof kind === "string" ? kind.slice(0, 64) : `<${typeof kind}>`;
    const now = this.clock(), prev = this.warnedAt.get(tag);
    if (prev !== undefined && now - prev < PROVIDER_WARN_EVERY_MS) return;
    this.warnedAt.set(tag, now);
    if (this.warnedAt.size > 100) for (const [k, t] of this.warnedAt) if (now - t >= PROVIDER_WARN_EVERY_MS) this.warnedAt.delete(k);
    // the setting value goes to the log only if it looks like a code. Otherwise the logged reason is `invalid_value`.
    const reason = typeof kind === "string" && /^[a-z][a-z0-9_]{0,31}$/.test(kind) ? kind : "invalid_value";
    await factorEvent(this.d.db, this.d.instanceId, this.d.log, "mfa_provider_unknown", { reason });
  }
}

/** Method by the setting with no memory between calls (event on unknown value — every time). */
export async function providerFor(d: FactorDeps, kind?: unknown, o: Omit<RegistryOptions, "clock"> = {}): Promise<CheckingProvider> {
  return new FactorRegistry(d, o).providerFor(kind);
}

/**
 * Whether a person has an active second factor of any kind (a mfa_factors row with activated_at and no disabled_at, as
 * in mfa_mode_transition and mfa_coverage). Modes and login steps use it, not the chosen one's enrolled().
 */
export async function hasActiveFactor(db: Pick<pg.Pool, "query">, personId: string): Promise<boolean> {
  const pid = canonicalUuid(personId);
  if (!pid) return false;
  const { rows } = await db.query(
    "SELECT 1 FROM mfa_factors WHERE person_id = $1 AND activated_at IS NOT NULL AND disabled_at IS NULL LIMIT 1", [pid]);
  return rows.length > 0;
}
