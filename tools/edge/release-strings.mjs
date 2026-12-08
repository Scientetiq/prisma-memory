// Forbidden strings for one file of an edge or bridge release (layer 3 of check_isolation.mjs). The base is the strings
// of all sections of tools/edge/forbidden-strings.json: check_isolation.mjs reads them itself. Here are the amendments of
// the stage sections:
//   - bridge_only: also searched for in the bridge build (bridge/*). The edge needs them (edge-mcp reads k_link), the bridge does not;
//   - skill_allowed: not searched for in the skill data edge/skill/*. The skill packer puts them there; it is the signed
//     text of the rules for the agent, not edge code: the skill names the tool memory_open and the status hidden_closed in words.
//     Other forbidden strings and signs of secrets are searched for in the skill as in any release file.
// check_isolation.mjs plugs this in with one line in checkReleaseFiles.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
/** Skill directory in the edge build (where the skill packer places it). */
export const SKILL_PREFIX = "skill/";

/**
 * Amendments of the stage sections. A skill_allowed string must be among the forbidden ones, a bridge_only string must not
 * (otherwise the amendment means nothing and is most likely a typo). An error in the file is an exception: the isolation
 * check must not pass silently on a broken list.
 */
export function releaseStringRules(root = ROOT) {
  const sections = JSON.parse(readFileSync(join(root, "tools/edge/forbidden-strings.json"), "utf8")).sections;
  const strings = sections.flatMap((s) => s.strings);
  const bridgeOnly = sections.flatMap((s) => s.bridge_only ?? []);
  const skillAllowed = sections.flatMap((s) => s.skill_allowed ?? []);
  for (const s of bridgeOnly) if (strings.includes(s)) throw new Error(`forbidden-strings.json: bridge_only ${JSON.stringify(s)} is already forbidden everywhere`);
  for (const s of skillAllowed) if (!strings.includes(s)) throw new Error(`forbidden-strings.json: skill_allowed ${JSON.stringify(s)} is not a forbidden string`);
  return { bridgeOnly, skillAllowed };
}

/**
 * Strings searched for in the file <side>/<file> of a release. strings: the common list of check_isolation.mjs (forbiddenStrings),
 * file: the path inside the side directory (as in its manifest.json).
 */
export function releaseStrings(strings, side, file, rules = releaseStringRules()) {
  if (side === "bridge") return [...strings, ...rules.bridgeOnly];
  if (side === "edge" && file.startsWith(SKILL_PREFIX)) return strings.filter((s) => !rules.skillAllowed.includes(s));
  return strings;
}
