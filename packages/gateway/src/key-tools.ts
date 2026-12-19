// The MCP tools a key may call: one permitted set (toolsFor) for every text that names a tool to the key's agent (the
// advice of a hidden record, a refused processing, a save closed by the check). A text names a tool only if this key may call it.
import { mcpContract, opOfTool, type McpLanguage, type ToolContract } from "@memory/shared";
import type { Caller } from "./context.ts";
import { openByWordCaller } from "./owner.ts";

/** Person-only tools: a service does not see them even with the operation in its allow-list (agent meetings ride a person key). */
export const PERSON_ONLY = new Set(["memory_meeting_upload"]);
/**
 * Open on a person's word: only a cloud agent with a personal key (openByWordCaller). Workplace
 * sessions, the extended key, the script key and services are not shown the tool; a call is forbidden with a link, not
 * "unknown tool": so the agent learns that the person opens it. To the external agent address it is not
 * shown either, and a call is not_found without a link: there nothing is said about closed records.
 */
export const BY_WORD_TOOL = "memory_open";

/** Tools of the key; `language` picks only the texts (titles, descriptions): names, schemas and groups are the same in every language. */
export function toolsFor(caller: Caller, language: McpLanguage = "en"): ToolContract[] {
  if (caller.principalType === "system") return [];            // the system key is admin API only: it has no MCP tools
  const all = mcpContract(language).tools.filter((t) => t.name !== BY_WORD_TOOL || openByWordCaller(caller));
  if (caller.principalType === "service") return all.filter((t) => t.group !== "owner" && !PERSON_ONLY.has(t.name) && caller.allowedOps!.has(opOfTool(t.name)));   // no owner tools for services
  return caller.allowedOps ? all.filter((t) => caller.allowedOps!.has(opOfTool(t.name)) || caller.allowedOps!.has(t.group)) : all;
}

/** Whether this key may call the tool: the same set as toolsFor, so advice never names a tool the key lacks. */
export const keyHasTool = (caller: Caller, name: string): boolean => toolsFor(caller).some((t) => t.name === name);
/** Whether the key can save a record again (memory_remember or memory_upload): advice to save it again names only what the key can do. */
export const keyCanSave = (caller: Caller): boolean => keyHasTool(caller, "memory_remember") || keyHasTool(caller, "memory_upload");
