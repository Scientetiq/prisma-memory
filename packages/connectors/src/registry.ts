// The registry of connector kinds of this build. Connector code is compiled in (no runtime loading); optional packs
// bring presets of built-in kinds and are offered only when their id is listed in integrations.connectors_packs.
// A kind with an invalid manifest, declared outbound actions, methods that disagree with its capabilities or a name
// used twice is refused — building the registry throws, so a bad kind fails at start-up, never at run time. An OAuth
// provider, skip reasons and host suffixes are taken only from an object of BUILTIN_CONNECTORS itself (by identity, not
// by kind name); a pack carries presets, never a connector, so it cannot bring them. The token and revocation endpoints
// of a provider must lie on fixed hosts of the kind's manifest (egress.hosts).
import { mcpSourceConnector } from "./builtin/mcp-source/index.ts";
import { webhookConnector } from "./builtin/webhook/index.ts";
import { zoomConnector } from "./builtin/zoom/index.ts";
import { googleMeetConnector } from "./builtin/google-meet/index.ts";
import { BUILTIN_PACKS } from "./packs/index.ts";
import { connectorShapeProblems, validateManifest, validatePartialConfig } from "./sdk/manifest.ts";
import type { Connector, Pack, Preset, Problem } from "./sdk/types.ts";

/** Built-in kinds; each connector task appends its kind here. */
export const BUILTIN_CONNECTORS: readonly Connector[] = [webhookConnector as Connector, mcpSourceConnector as Connector, zoomConnector as Connector, googleMeetConnector as Connector];

/** Optional packs of this build: the list of packs/index.ts. This build has none. */
export { BUILTIN_PACKS };

/** Ids of the packs this build has (what integrations.connectors_packs may list). */
export const packIds = (): string[] => BUILTIN_PACKS.map((p) => p.id);

const ID = /^[a-z][a-z0-9_]{1,31}$/;
const SKIP_REASON = /^[a-z][a-z0-9_]{0,39}$/;
const SKIP_REASONS_MAX = 16;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * The two server-side endpoints of an OAuth provider (the token endpoint and the revocation endpoint, both required)
 * must be https addresses on the default port whose origin is one of the fixed hosts of `egress.hosts`: the grant
 * clients of the gateway and the workers are allowed those origins alone, and the manifest must say the installation
 * reaches them. A suffix or a host from the configuration does not count. The authorization endpoint is the browser's
 * and is not checked here.
 */
function oauthEndpointProblems(oauth: unknown, egress: Record<string, unknown>): Problem[] {
  const fixed = new Set<string>();
  if (Array.isArray(egress.hosts))
    for (const h of egress.hosts) {
      if (typeof h !== "string") continue;
      try {
        const u = new URL(`https://${h}`);
        if (u.hostname && !u.port && !u.username && !u.password && u.pathname === "/" && !u.search && !u.hash) fixed.add(u.origin);
      } catch { /* not a host: no origin */ }
    }
  const o: Record<string, unknown> = isObject(oauth) ? oauth : {};
  const out: Problem[] = [];
  for (const field of ["token_endpoint", "revocation_endpoint"] as const) {
    const v = o[field];
    let ok = false;
    try {
      const u = typeof v === "string" ? new URL(v) : null;
      ok = u !== null && u.protocol === "https:" && !u.port && !u.username && !u.password && fixed.has(u.origin);
    } catch { ok = false; }
    if (!ok) out.push({ code: "oauth_endpoint", path: `/oauth/${field}`,
                        message: `${field} must be an https address on a fixed host of egress.hosts (the grant clients reach no other)` });
  }
  return out;
}

/**
 * What only a built-in kind may declare, and the form of its skip reasons. Total on any manifest: it runs also after
 * validateManifest has found structural problems (an absent or null `egress` declares no suffixes here).
 */
function builtinOnlyProblems(c: Connector): Problem[] {
  const out: Problem[] = [];
  const builtin = BUILTIN_CONNECTORS.includes(c);
  const egress: Record<string, unknown> = isObject(c.manifest.egress) ? c.manifest.egress : {};
  const declared: Array<[boolean, string, string]> = [
    [c.oauth !== undefined, "/oauth", "an OAuth provider"],
    [c.skipReasons !== undefined, "/skipReasons", "skip reasons"],
    [egress.suffixes !== undefined, "/manifest/egress/suffixes", "host suffixes"],
  ];
  for (const [has, path, what] of declared)
    if (has && !builtin) out.push({ code: "builtin_only", path, message: `${what}: only a built-in kind of this build may declare them` });
  // a kind outside the built-in list is refused its provider whole (above); a member's server-side endpoints are checked
  if (c.oauth !== undefined && builtin) out.push(...oauthEndpointProblems(c.oauth, egress));
  if (c.skipReasons !== undefined) {
    const list: unknown = c.skipReasons;
    if (!Array.isArray(list) || list.length > SKIP_REASONS_MAX) {
      out.push({ code: "skip_reasons", path: "/skipReasons", message: `skipReasons is a list of at most ${SKIP_REASONS_MAX} reasons` });
    } else {
      const seen = new Set<unknown>();
      list.forEach((r: unknown, i) => {
        if (typeof r !== "string" || !SKIP_REASON.test(r))
          out.push({ code: "skip_reasons", path: `/skipReasons/${i}`, message: "a skip reason is a lowercase letter, then lowercase letters, digits and _ (1–40 characters)" });
        else if (seen.has(r)) out.push({ code: "skip_reasons", path: `/skipReasons/${i}`, message: `skip reason ${r} is listed twice` });
        seen.add(r);
      });
    }
  }
  return out;
}

export class ConnectorRegistryError extends Error {
  constructor(readonly problems: Problem[]) {
    super(`connector registry refused ${problems.length} problem(s): ${problems.map((p) => `${p.code}${p.path ? ` at ${p.path}` : ""}`).join("; ")}`);
  }
}

export interface ConnectorRegistry {
  kinds: ReadonlyMap<string, Connector>;
  /** Presets of the listed packs. */
  presets: readonly Preset[];
  /** Listed pack ids this build does not have (ignored). */
  unknownPacks: string[];
  preset(id: string): Preset | null;
}

export function buildRegistry(connectors: readonly Connector[], packs: readonly Pack[], enabledPacks: readonly string[]): ConnectorRegistry {
  const problems: Problem[] = [];
  const kinds = new Map<string, Connector>();
  connectors.forEach((c, i) => {
    const name = typeof c?.manifest?.kind === "string" ? c.manifest.kind : `#${i}`;
    const own = [...validateManifest(c?.manifest), ...(c?.manifest ? [...connectorShapeProblems(c), ...builtinOnlyProblems(c)] : [])];
    for (const p of own) problems.push({ ...p, path: `/kinds/${name}${p.path ?? ""}`, message: `kind ${name}: ${p.message}` });
    if (own.length > 0) return;
    if (kinds.has(name)) problems.push({ code: "duplicate_kind", path: `/kinds/${name}`, message: `kind ${name} is registered twice` });
    else kinds.set(name, c);
  });

  const packIdsSeen = new Set<string>();
  const presetIds = new Set<string>();
  const all: Preset[] = [];
  for (const pack of packs) {
    if (!ID.test(pack.id)) {
      problems.push({ code: "pack_id", path: `/packs/${pack.id}`, message: "a pack id is lowercase letters, digits and _ (2–32 characters)" });
      continue;
    }
    if (packIdsSeen.has(pack.id)) {
      problems.push({ code: "duplicate_pack", path: `/packs/${pack.id}`, message: `pack ${pack.id} is registered twice` });
      continue;
    }
    packIdsSeen.add(pack.id);
    for (const preset of pack.presets) {
      const at = `/packs/${pack.id}/presets/${preset.id}`;
      const before = problems.length;
      if (!ID.test(preset.id)) problems.push({ code: "preset_id", path: at, message: "a preset id is lowercase letters, digits and _ (2–32 characters)" });
      else if (presetIds.has(preset.id)) problems.push({ code: "duplicate_preset", path: at, message: `preset ${preset.id} is registered twice` });
      presetIds.add(preset.id);
      if (preset.pack !== pack.id) problems.push({ code: "preset_pack", path: at, message: `preset ${preset.id} names pack ${preset.pack}, not ${pack.id}` });
      const kind = kinds.get(preset.kind);
      if (!kind) problems.push({ code: "preset_kind", path: at, message: `preset ${preset.id} configures kind ${preset.kind}, which this build does not have` });
      else if (validatePartialConfig(kind.manifest, preset.config).length > 0)
        problems.push({ code: "preset_config", path: at, message: `preset ${preset.id}: its config defaults do not fit kind ${preset.kind}` });
      if (problems.length === before) all.push(preset);
    }
  }
  if (problems.length > 0) throw new ConnectorRegistryError(problems);

  const enabled = new Set(enabledPacks);
  const presets = all.filter((p) => enabled.has(p.pack));
  const unknownPacks = [...enabled].filter((id) => !packIdsSeen.has(id));
  return {
    kinds,
    presets,
    unknownPacks,
    preset: (id) => presets.find((p) => p.id === id) ?? null,
  };
}

/** The registry of this build for the packs listed in integrations.connectors_packs. */
export function builtinConnectors(packs: readonly string[]): ConnectorRegistry {
  return buildRegistry(BUILTIN_CONNECTORS, BUILTIN_PACKS, packs);
}
