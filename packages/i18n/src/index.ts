// @memory/i18n — the pure entry: core (locales, messages, t, plurals, negotiate), formats and the rule of the system's
// name. The request scope and tr live in @memory/i18n/context; the test-only switches have an entry of their own
// (testing/).
export * from "./core.ts";
export * from "./format.ts";
export * from "./product.ts";
