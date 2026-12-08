// French (fr) texts of ../setting-problems-agent-address.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_AGENT_ADDRESS } from "../setting-problems-agent-address.ts";

export default overlay<typeof SP_AGENT_ADDRESS>()({
  addressMustBeAString: "address doit être une chaîne de caractères",
  addressUseHttpsHostWithA: "address : utilisez https://host, avec un port si nécessaire, sans chemin, sans paramètres de requête et sans nom d’utilisateur. Exemple : https://memory-mcp.corp.test ; ",
  httpIsForLocalhostOr127: "http est réservé à localhost ou 127.0.0.1, sur une installation de test uniquement",
  enterTheAddressAsLowercaseHostname: "indiquez l’adresse sous la forme {origin} : nom d’hôte en minuscules, sans le port par défaut (:443 pour https). Cette adresse détermine ",
  oauthResourceUrlAndIsMatched: "oauth.resource_url ; elle est comparée exactement quand des agents se connectent avec un compte d’entreprise",
});
