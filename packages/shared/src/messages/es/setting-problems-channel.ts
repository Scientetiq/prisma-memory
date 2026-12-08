import { overlay } from "../../i18n-overlay.ts";
import type { SP_CHANNEL } from "../setting-problems-channel.ts";

export default overlay<typeof SP_CHANNEL>()({
  expectedAListOfHostnamesFor:
    "se esperaba una lista de nombres de host, por ejemplo [\"agents.example.test\"]",
  atMostHostnames: "como máximo {hostsMax} nombres de host",
  notADnsNameNoScheme:
    "no es un nombre DNS (sin esquema, puerto, ruta ni «*», y sin dirección IP ni localhost): {value}",
  theEntireInternet0IsNot: "todo internet (/0) no se admite como red",
  theIpv6NetworkOverlapsIpv4Addresses:
    "la red IPv6 se solapa con direcciones IPv4 (::ffff:0:0/96). Introduce una red IPv4 con notación IPv4 (10.0.0.0/8)",
  expectedAListOfCidrNetworks:
    "se esperaba una lista de redes CIDR, por ejemplo [\"127.0.0.1/32\"]",
  atMostNetworks: "como máximo {max} redes",
  notValidCidrAddressMaskWith:
    "CIDR no válido (dirección/máscara, con todos los bits más allá de la máscara a cero): {value}",
  networkIsTooBroadIpv4No:
    "la red es demasiado amplia (IPv4: no más amplia que /{ipv4}, IPv6: no más amplia que /{ipv6}): {value}",
  theListMustCoverBecauseThe:
    "la lista debe cubrir {missing} porque la puerta de enlace, el panel de administración y el portal se conectan por loopback",
  expectedAnObjectWith:
    "se esperaba un objeto con {per_address_per_minute, proxy_per_minute, global_per_minute, auth_failures_per_minute}",
  unexpectedFields: "campos no esperados: {extra}",
  anIntegerFromToOr0: "{k}: un entero de {min} a {max}, o 0 para desactivar el límite",
});
