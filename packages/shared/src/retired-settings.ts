// Settings of the removed inside agent sign-ins: the memory's own sign-in server (agent_auth.*) and the agent sign-in
// through the company identity provider (oauth.*). Agents connect through the external part now; nothing reads these keys
// to decide anything. Their rows stay in the store (no schema change removes them), so an installation keeps what it had:
// the settings answer marks each one `retired: true` and the panel neither shows nor sends it, and every door that writes settings (the panel, the provisioning file, the
// server's recovery command, the anchors draft) refuses a change of one — only a write that repeats the stored value
// passes (Settings.validate).
export const RETIRED_SETTINGS: ReadonlySet<string> = new Set([
  "agent_auth.mode", "agent_auth.clients", "agent_auth.cimd_hosts", "agent_auth.cimd_any_https", "agent_auth.dcr_enabled",
  "agent_auth.dcr_limits", "agent_auth.dcr_trusted_egress", "agent_auth.connection_days", "agent_auth.idle_days",
  "oauth.enabled", "oauth.issuer", "oauth.resource_url", "oauth.scope", "oauth.allowed_clients", "oauth.connection_days",
  "oauth.timeout_sec", "oauth.ca_cert",
]);

/** Is this setting (category.key) one of the retired keys of the removed inside agent sign-ins. */
export const isRetiredSetting = (path: string): boolean => RETIRED_SETTINGS.has(path);

/** The refusals (Settings.retiredRefusal) of a batch of writes, in the batch's order: a door checks them before any other
 *  check, so a changed retired key is refused as an invalid value whatever else the batch holds. Only retired keys are
 *  asked about. */
export function retiredRefusals(settings: { retiredRefusal(category: string, key: string, value: unknown): string | null },
                                items: Iterable<{ category: string; key: string; value?: unknown }>): string[] {
  const out: string[] = [];
  for (const it of items) {
    if (!isRetiredSetting(`${it.category}.${it.key}`)) continue;
    const m = settings.retiredRefusal(it.category, it.key, it.value ?? null);
    if (m !== null) out.push(m);
  }
  return out;
}
