// Setting problems of agent-address.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_AGENT_ADDRESS = defineMessages("shared.setting-problems-agent-address", {
  addressMustBeAString: {
    en: "address must be a string",
    ru: "address должен быть строкой",
  },
  addressUseHttpsHostWithA: {
    en: "address: use https://host with a port if needed, without a path, query or username. Example: https://memory-mcp.corp.test; ",
    ru: "address: используйте https://host, при необходимости с портом, без пути, параметров запроса и имени пользователя. Пример: https://memory-mcp.corp.test; ",
  },
  httpIsForLocalhostOr127: {
    en: "http is for localhost or 127.0.0.1 on a test installation only",
    ru: "http допустим только для localhost или 127.0.0.1 на тестовой установке",
  },
  enterTheAddressAsLowercaseHostname: {
    en: "enter the address as {origin} — lowercase hostname, without the default port (:443 for https). This address determines ",
    ru: "укажите адрес в виде {origin} — имя узла строчными буквами, без порта по умолчанию (:443 для https). Этот адрес определяет значение ",
  },
  oauthResourceUrlAndIsMatched: {
    en: "oauth.resource_url and is matched exactly when agents sign in with a company account",
    ru: "oauth.resource_url и сопоставляется точно, когда агенты входят с корпоративной учётной записью",
  },
});
