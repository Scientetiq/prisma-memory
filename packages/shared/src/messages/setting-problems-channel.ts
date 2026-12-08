// Setting problems of channel-settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_CHANNEL = defineMessages("shared.setting-problems-channel", {
  expectedAListOfHostnamesFor: {
    en: "expected a list of hostnames, for example [\"agents.example.test\"]",
    ru: "ожидается список имён узлов, например [\"agents.example.test\"]",
  },
  atMostHostnames: {
    en: "at most {hostsMax} hostnames",
    ru: "не более {hostsMax} имён узлов",
  },
  notADnsNameNoScheme: {
    en: "not a DNS name (no scheme, port, path or “*”, and no IP address or localhost): {value}",
    ru: "не DNS-имя (без схемы, порта, пути и «*», без IP-адреса и localhost): {value}",
  },
  theEntireInternet0IsNot: {
    en: "the entire internet (/0) is not allowed as a network",
    ru: "весь интернет (/0) нельзя указывать как сеть",
  },
  theIpv6NetworkOverlapsIpv4Addresses: {
    en: "the IPv6 network overlaps IPv4 addresses (::ffff:0:0/96). Enter an IPv4 network in IPv4 notation (10.0.0.0/8)",
    ru: "сеть IPv6 пересекается с адресами IPv4 (::ffff:0:0/96). Сеть IPv4 записывайте в нотации IPv4 (10.0.0.0/8)",
  },
  expectedAListOfCidrNetworks: {
    en: "expected a list of CIDR networks, for example [\"127.0.0.1/32\"]",
    ru: "ожидается список сетей CIDR, например [\"127.0.0.1/32\"]",
  },
  atMostNetworks: {
    en: "at most {max} networks",
    ru: "не более {max} сетей",
  },
  notValidCidrAddressMaskWith: {
    en: "not valid CIDR (address/mask, with all bits beyond the mask set to zero): {value}",
    ru: "некорректный CIDR (адрес/маска, все биты за маской равны нулю): {value}",
  },
  networkIsTooBroadIpv4No: {
    en: "network is too broad (IPv4: no broader than /{ipv4}, IPv6: no broader than /{ipv6}): {value}",
    ru: "сеть слишком широкая (IPv4 — не шире /{ipv4}, IPv6 — не шире /{ipv6}): {value}",
  },
  theListMustCoverBecauseThe: {
    en: "the list must cover {missing} because the gateway, admin panel, and workspace connect over loopback",
    ru: "список должен охватывать {missing}, потому что шлюз, панель администратора и рабочее место подключаются через loopback",
  },
  expectedAnObjectWith: {
    en: "expected an object with {per_address_per_minute, proxy_per_minute, global_per_minute, auth_failures_per_minute}",
    ru: "ожидается объект {per_address_per_minute, proxy_per_minute, global_per_minute, auth_failures_per_minute}",
  },
  unexpectedFields: {
    en: "unexpected fields: {extra}",
    ru: "лишние поля: {extra}",
  },
  anIntegerFromToOr0: {
    en: "{k}: an integer from {min} to {max}, or 0 to disable the limit",
    ru: "{k}: целое число от {min} до {max} или 0, чтобы отключить лимит",
  },
});
