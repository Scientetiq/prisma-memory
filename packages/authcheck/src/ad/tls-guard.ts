// Directory channel for external password checks. No mode logic of its own here: it is decided by the
// shared rule externalLdapChannel (settings.channel()) — ok, warn or refuse.
//   At start: refuse — event authcheck_ldap_insecure (reason: the rule code) and exit 78 (EX_CONFIG: the unit or
//   container does not loop, it is a settings fix); warn without encryption — start and the log line ldap_channel_plain
//   (at most once a day); warn with StartTLS and ok — just start.
//   While running (after each settings reread, every 60 s): refuse — password checks are closed (closed.ts: tls_none,
//   requests get retry later), high alert authcheck_ldap_insecure at most once in 10 minutes; the process does not
//   crash, to keep the log. warn without encryption — the same line ldap_channel_plain once a day.
// No directory addresses, account or password in events and the log — only reason code and channel.
import type { LdapChannelVerdict } from "@memory/shared/edge-settings";
import type { Core } from "../core.ts";

/** Runtime high alert for a disallowed channel: at most once in 10 min. */
export const LDAP_INSECURE_EVERY_MS = 600_000;
/** Log line: external passwords go to the directory unencrypted — at most once a day. */
export const LDAP_PLAIN_EVERY_MS = 86_400_000;

function notePlain(core: Core, v: LdapChannelVerdict): void {
  if (v.level === "warn" && v.channel === "plain") core.warnEvery("ldap_channel_plain", LDAP_PLAIN_EVERY_MS, { mode: core.settings.mode });
}

/** Start check: false — the mode forbids the channel, event written; main exits with code 78. */
export async function ldapGuardAtStart(core: Core): Promise<boolean> {
  const v = core.settings.channel();
  if (v.level === "refuse") {
    await core.alerts.alert("authcheck_ldap_insecure", { reason: v.reason ?? "ldaps_required" });
    return false;
  }
  notePlain(core, v);
  return true;
}

/** Runtime check: refuse — alert (closed.ts keeps it closed), warn without encryption — a log line once a day. */
export async function ldapGuardTick(core: Core): Promise<LdapChannelVerdict> {
  const v = core.settings.channel();
  if (v.level === "refuse") {
    await core.alerts.alert("authcheck_ldap_insecure", { reason: v.reason ?? "ldaps_required" }, { every: LDAP_INSECURE_EVERY_MS, key: v.reason ?? "" });
  } else {
    notePlain(core, v);
  }
  return v;
}
