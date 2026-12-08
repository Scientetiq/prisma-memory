import { overlay } from "../../i18n-overlay.ts";
import type { SP_AGENT_ADDRESS } from "../setting-problems-agent-address.ts";

export default overlay<typeof SP_AGENT_ADDRESS>()({
  addressMustBeAString: "address debe ser una cadena de texto",
  addressUseHttpsHostWithA:
    "address: usar https://host con puerto si hace falta, sin ruta, consulta ni nombre de usuario. Ejemplo: https://memory-mcp.corp.test; ",
  httpIsForLocalhostOr127:
    "http es solo para localhost o 127.0.0.1 en una instalación de prueba",
  enterTheAddressAsLowercaseHostname:
    "introduce la dirección como {origin}: nombre de host en minúsculas, sin el puerto predeterminado (:443 para https). Esta dirección determina ",
  oauthResourceUrlAndIsMatched:
    "oauth.resource_url y se compara de forma exacta cuando los agentes inician sesión con una cuenta de la empresa",
});
