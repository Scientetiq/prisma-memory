// German problems of the channel settings (channel-settings.ts) (table ../setting-problems-channel.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CHANNEL } from "../setting-problems-channel.ts";

export default overlay<typeof SP_CHANNEL>()({
  expectedAListOfHostnamesFor: "erwartet wird eine Liste von Hostnamen, zum Beispiel [\"agents.example.test\"]",
  atMostHostnames: "höchstens {hostsMax} Hostnamen",
  notADnsNameNoScheme: "kein DNS-Name (ohne Schema, Port, Pfad und „*“, keine IP-Adresse und kein localhost): {value}",
  theEntireInternet0IsNot: "das gesamte Internet (/0) ist als Netz nicht erlaubt",
  theIpv6NetworkOverlapsIpv4Addresses: "Das IPv6-Netz überschneidet sich mit IPv4-Adressen (::ffff:0:0/96). Ein IPv4-Netz in IPv4-Schreibweise eingeben (10.0.0.0/8)",
  expectedAListOfCidrNetworks: "erwartet wird eine Liste von CIDR-Netzen, zum Beispiel [\"127.0.0.1/32\"]",
  atMostNetworks: "höchstens {max} Netze",
  notValidCidrAddressMaskWith: "kein gültiges CIDR (Adresse/Maske, alle Bits hinter der Maske auf null): {value}",
  networkIsTooBroadIpv4No: "Das Netz ist zu weit gefasst (IPv4: höchstens /{ipv4}, IPv6: höchstens /{ipv6}): {value}",
  theListMustCoverBecauseThe: "Die Liste muss {missing} enthalten, weil Gateway, Admin-Konsole und Arbeitsplatz über Loopback verbunden sind",
  expectedAnObjectWith: "erwartet wird ein Objekt mit {per_address_per_minute, proxy_per_minute, global_per_minute, auth_failures_per_minute}",
  unexpectedFields: "unerwartete Felder: {extra}",
  anIntegerFromToOr0: "{k}: eine ganze Zahl von {min} bis {max} oder 0, um das Limit auszuschalten",
});
