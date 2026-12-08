// Language of what agents see over MCP: tool titles and descriptions, instructions, resources and prompts.
// English is the canonical contract (contracts/mcp-tools.json); Russian is the overlay contracts/locales/ru/mcp-tools.json.
// This list is separate from the interface languages: agents read English or the Russian copy only.
// No I/O here: settings.ts validates the value with this list and contracts.ts loads the texts.
/** Languages of the MCP texts — the values of the setting locale.mcp_language. */
export const MCP_LANGUAGES = ["en", "ru"] as const;
export type McpLanguage = (typeof MCP_LANGUAGES)[number];
export const MCP_LANGUAGE_SETTING = "locale.mcp_language";
/** The language for a setting value: a known language as is, anything else (no row, empty, unknown) — English. */
export const mcpLanguage = (value: unknown): McpLanguage => ((MCP_LANGUAGES as readonly unknown[]).includes(value) ? (value as McpLanguage) : "en");
