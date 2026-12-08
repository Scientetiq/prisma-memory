// French (fr) texts of ../setting-problems-channel.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CHANNEL } from "../setting-problems-channel.ts";

export default overlay<typeof SP_CHANNEL>()({
  expectedAListOfHostnamesFor: "une liste de noms d’hôte est attendue, par exemple [\"agents.example.test\"]",
  atMostHostnames: "{hostsMax} noms d’hôte au maximum",
  notADnsNameNoScheme: "ce n’est pas un nom DNS (ni schéma, ni port, ni chemin, ni « * », ni adresse IP, ni localhost) : {value}",
  theEntireInternet0IsNot: "tout Internet (/0) n’est pas autorisé comme réseau",
  theIpv6NetworkOverlapsIpv4Addresses: "le réseau IPv6 recoupe des adresses IPv4 (::ffff:0:0/96). Indiquez un réseau IPv4 en notation IPv4 (10.0.0.0/8)",
  expectedAListOfCidrNetworks: "une liste de réseaux CIDR est attendue, par exemple [\"127.0.0.1/32\"]",
  atMostNetworks: "{max} réseaux au maximum",
  notValidCidrAddressMaskWith: "CIDR non valide (adresse/masque, tous les bits au-delà du masque étant à zéro) : {value}",
  networkIsTooBroadIpv4No: "réseau trop large (IPv4 : pas plus large que /{ipv4}, IPv6 : pas plus large que /{ipv6}) : {value}",
  theListMustCoverBecauseThe: "la liste doit couvrir {missing}, car la passerelle, la console d’administration et le portail se connectent via la boucle locale",
  expectedAnObjectWith: "un objet est attendu, avec {per_address_per_minute, proxy_per_minute, global_per_minute, auth_failures_per_minute}",
  unexpectedFields: "champs inattendus : {extra}",
  anIntegerFromToOr0: "{k} : un entier de {min} à {max}, ou 0 pour désactiver la limite",
});
