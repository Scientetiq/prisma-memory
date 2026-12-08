// Service heartbeat: every 30 s service_heartbeat('memory-authcheck', version, run mode, details). By it
// the panel allows edge.login_enabled only in run mode container — the service in its own container, no root and no
// Docker socket — or system (the fallback path with a unit; runModeProblems).
// Directory channel: detail.ldap_channel — ldaps, starttls or plain, how the service reaches the directory by its
// last read settings; detail.ldap_channel_ok — the channel rule is not «forbidden». The login gate reads them and
// «Readiness» (gateWarnings). Before writing — a live channel check (ad/tls-guard.ts): an alert if the channel is barred.
// anchors_root_sha256 — the fingerprint of the trust root anchor-signers.pub by which the active anchors were accepted:
// «Readiness» (roots on people's keys in advanced) and alert anchors_signers_root_changed compare it.
// pdc_emulator, budgets_ok, security_mode (ad/readiness.ts) — whether the service can check passwords from outside:
// the login gate (condition authcheck_not_ready) opens login only on pdc_emulator = true and budgets_ok = true; with any
// edge.login_enabled. The PDC role is checked on its own (at most every 5 min, after a failure less often); the heartbeat
// waits for it ≤ 2 s, writes the last answer with its age (pdc_checked_age_sec); security_mode — the mode for the channel.
// settings_digest — a fingerprint of the readiness keys' content (ldap.*, PDC, budgets) in the settings the service read:
// the login gate trusts the answer only if it equals these keys' fingerprint in the DB. Fingerprint and mode are taken
// before counting readiness (snapshot): settings re-read meanwhile give a fingerprint older than the answer's — safe
// side: the gate awaits the next heartbeat rather than take an answer by old settings with a new fingerprint.
// password_source — the variant of the anchors the service verified: directory or agents. In agents nothing goes to a
// directory: pdc_emulator is null and pdc_checked_age_sec absent (not applicable), budgets_ok says whether the budget of the
// settings alone can be computed, and the channel fields are what the settings say, with no alert and no directory call.
import { detectRunMode } from "@memory/shared/credentials";
import { loginReadiness } from "./ad/readiness.ts";
import { ldapGuardTick } from "./ad/tls-guard.ts";
import { agentsBudget } from "./check/password-agents.ts";
import type { Core } from "./core.ts";
import { PROCESS } from "./log.ts";

export const HEARTBEAT_EVERY_MS = 30_000;

type RunMode = ReturnType<typeof detectRunMode>;

/** The budget of the agents variant can be computed: the three password settings are whole numbers ≥ 1. */
export function agentsBudgetsOk(b: { budget: number; windowEffMin: number; dayCap: number }): boolean {
  return [b.budget, b.windowEffMin, b.dayCap].every((n) => Number.isInteger(n) && n >= 1);
}

export async function heartbeat(core: Core, runMode: RunMode = detectRunMode()): Promise<void> {
  const seen = core.settings.readinessDigest, mode = core.settings.mode;      // read first: see top
  const source = core.passwordSource();
  let detail: Record<string, unknown>;
  if (source === "agents") {
    // no directory: the channel as the settings say, without the alert (nothing goes to a directory); the PDC is not
    // applicable — pdc_emulator null and no pdc_checked_age_sec; the budget from the settings alone
    const channel = core.settings.channel();
    const closed = core.statusClosed();
    detail = { kids: core.kids(), anchors_serial: core.anchorsSerial, anchors_root_sha256: core.anchorsRoot, closed_reason: closed,
      sweep_ok: core.sweepOk, ldap_channel: channel.channel, ldap_channel_ok: channel.level !== "refuse", pdc_emulator: null,
      budgets_ok: agentsBudgetsOk(agentsBudget(core.settings.edge())), security_mode: mode, settings_digest: seen, password_source: source };
  } else {
    // the directory branch keeps the order of the earlier version: the close reason is read AFTER the channel check and the
    // readiness wait (≤ 2 s), during which a password step, the sweep or the ping may set or clear the directory problem
    const channel = await ldapGuardTick(core);
    const ready = await loginReadiness(core);
    const closed = core.statusClosed();
    detail = { kids: core.kids(), anchors_serial: core.anchorsSerial, anchors_root_sha256: core.anchorsRoot, closed_reason: closed,
      sweep_ok: core.sweepOk, ldap_channel: channel.channel, ldap_channel_ok: channel.level !== "refuse", pdc_emulator: ready.pdc_emulator,
      pdc_checked_age_sec: ready.pdc_checked_age_sec, budgets_ok: ready.budgets_ok, security_mode: mode, settings_digest: seen,
      password_source: source };
  }
  await core.db.query("SELECT service_heartbeat($1, $2, $3, $4::jsonb, $5)", [PROCESS, core.version.slice(0, 100), runMode, JSON.stringify(detail), core.instanceId]);
}
