// German problems of the agent address setting (agent-address.ts) (table ../setting-problems-agent-address.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_AGENT_ADDRESS } from "../setting-problems-agent-address.ts";

export default overlay<typeof SP_AGENT_ADDRESS>()({
  addressMustBeAString: "Die Adresse muss eine Zeichenkette sein",
  addressUseHttpsHostWithA: "Adresse: https://Host verwenden, bei Bedarf mit Port, ohne Pfad, Query und Benutzername. Beispiel: https://memory-mcp.corp.test; ",
  httpIsForLocalhostOr127: "http nur für localhost oder 127.0.0.1 in einer Testinstallation",
  enterTheAddressAsLowercaseHostname: "Die Adresse als {origin} eingeben — Hostname in Kleinbuchstaben, ohne Standardport (:443 bei https). Diese Adresse bestimmt ",
  oauthResourceUrlAndIsMatched: "oauth.resource_url und wird exakt abgeglichen, wenn sich Agenten mit einem Unternehmenskonto anmelden",
});
