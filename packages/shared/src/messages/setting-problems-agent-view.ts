// Setting problems of agent-view-settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_AGENT_VIEW = defineMessages("shared.setting-problems-agent-view", {
  oneOf: {
    en: "one of: {uploadDefaults}",
    ru: "одно из: {uploadDefaults}",
  },
  trueOrFalse: {
    en: "true or false",
    ru: "true или false",
  },
  anObject: {
    en: "an object {enabled, max_items}",
    ru: "объект {enabled, max_items}",
  },
  unknownFields: {
    en: "unknown fields: {extra}",
    ru: "неизвестные поля: {extra}",
  },
  enabledTrueOrFalse: {
    en: "enabled — true or false",
    ru: "enabled — true или false",
  },
  maxItemsAnIntegerFrom1: {
    en: "max_items — an integer from 1 to {bulkOpenMax}",
    ru: "max_items — целое число от 1 до {bulkOpenMax}",
  },
});
