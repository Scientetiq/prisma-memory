// Setting problems of oidc.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_OIDC = defineMessages("shared.setting-problems-oidc", {
  theIssuerUrlMustBeHttps: {
    en: "the issuer URL must be https://server/realms/name, without ? or # (client secrets and tokens require HTTPS)",
    ru: "URL издателя должен иметь вид https://server/realms/name, без ? и # (секреты клиентов и токены требуют HTTPS)",
  },
  clientIdMustUseLatinLetters: {
    en: "client ID must use Latin letters, digits and symbols without spaces, at most 255 characters",
    ru: "client ID должен состоять из латинских букв, цифр и символов без пробелов, не более 255 символов",
  },
  theReturnUrlMustBeAt: {
    en: "the return URL must be at most 500 characters",
    ru: "URL возврата не должен быть длиннее 500 символов",
  },
  callbackUrlHttpSWorkspaceAddress: {
    en: "callback URL: http(s)://workspace-address{oidcCallbackPath}, without ? or #",
    ru: "URL возврата: http(s)://адрес-рабочего-места{oidcCallbackPath}, без ? и #",
  },
  callbackUrlPathHandledByThe: {
    en: "callback URL path: {oidcCallbackPath} (handled by the workspace)",
    ru: "путь URL возврата: {oidcCallbackPath} (обрабатывается рабочим местом)",
  },
  openidIsRequiredInTheList: {
    en: "openid is required in the list; otherwise the identity provider issues no ID token",
    ru: "в списке обязательно должен быть openid; иначе провайдер входа не выдаст ID-токен",
  },
  atMost20Scopes: {
    en: "at most 20 scopes",
    ru: "не более 20 scope",
  },
  isNotAScopeNameSeparate: {
    en: "“{s}” is not a scope name (separate names with spaces: openid profile email)",
    ru: "«{s}» — не имя scope (имена разделяются пробелами: openid profile email)",
  },
  theRootCertificateMustBeAt: {
    en: "the root certificate must be at most 64000 characters, with at most 10 certificates in the chain",
    ru: "корневой сертификат не должен быть длиннее 64000 символов, в цепочке — не более 10 сертификатов",
  },
  couldNotParseTheRootCertificate: {
    en: "could not parse the root certificate: {message}",
    ru: "не удалось разобрать корневой сертификат: {message}",
  },
  atMost20AccessGroups: {
    en: "at most 20 access groups",
    ru: "не более 20 групп доступа",
  },
  eachGroupMustBeAName: {
    en: "each group must be a name or path (/memory-users) on one line, at most 255 characters",
    ru: "каждая группа должна быть именем или путём (/memory-users) в одной строке не длиннее 255 символов",
  },
  claimMustBeAClaimName: {
    en: "claim {k}: “{v}” must be a claim name (Latin letters, digits, _ . : -)",
    ru: "claim {k}: «{v}» должно быть именем claim (латинские буквы, цифры, _ . : -)",
  },
  timeoutMustBe160Seconds: {
    en: "timeout must be 1–60 seconds",
    ru: "timeout — от 1 до 60 секунд",
  },
  atMost20PrivateNetworks: {
    en: "at most 20 private networks",
    ru: "не более 20 частных сетей",
  },
  anIssuerUrlIsRequiredHttps: {
    en: "an issuer URL is required (https://auth.example.com/realms/example)",
    ru: "нужен URL издателя (https://auth.example.com/realms/example)",
  },
  aClientIdIsRequiredThe: {
    en: "a client ID is required (the client at the identity provider, for example memory)",
    ru: "нужен client ID (клиент у провайдера входа, например memory)",
  },
  aClientSecretIsRequiredFor: {
    en: "a client secret is required for the confidential client at the identity provider",
    ru: "нужен секрет клиента для конфиденциального клиента у провайдера входа",
  },
  redirectUriRequiredHttpExampleCom: {
    en: "redirect URI required (http://example.com{oidcCallbackPath}), matching the one in the client at the identity provider",
    ru: "нужен redirect URI (http://example.com{oidcCallbackPath}), совпадающий с указанным в клиенте у провайдера входа",
  },
  anAccessGroupMemoryUsersIs: {
    en: "an access group (memory-users) is required; without it nobody can sign in",
    ru: "нужна группа доступа (memory-users); без неё никто не сможет войти",
  },
  isNotAnIpAddressOr: {
    en: "“{entry}” is not an IP address or CIDR block (for example, 10.0.0.5/32)",
    ru: "«{entry}» — не IP-адрес и не блок CIDR (например, 10.0.0.5/32)",
  },
  isNotAPrivateNetworkUse: {
    en: "“{entry}” is not a private network. Use a range within 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10, fc00::/7",
    ru: "«{entry}» — не частная сеть. Используйте диапазон внутри 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 100.64.0.0/10, fc00::/7",
  },
  metadataIssuerDoesNotMatchThe: {
    en: "metadata issuer “{logText}” does not match the configured issuer “{issuer}”",
    ru: "издатель в метаданных «{logText}» не совпадает с настроенным издателем «{issuer}»",
  },
  isNotAValidAddress: {
    en: "{k} is not a valid address: {logText}",
    ru: "{k}: некорректный адрес: {logText}",
  },
  doesNotUseHttps: {
    en: "{k} does not use HTTPS: {logText}",
    ru: "{k}: не HTTPS: {logText}",
  },
  containsAUsernamePasswordOrIn: {
    en: "{k} contains a username, password or # in the address",
    ru: "{k}: в адресе есть имя пользователя, пароль или #",
  },
  isOnHostAndTheIssuer: {
    en: "{k} is on host “{logText}” and the issuer is on “{host}”. Provider addresses must be on the issuer host",
    ru: "{k} находится на узле «{logText}», а издатель — на «{host}». Адреса провайдера должны быть на узле издателя",
  },
  providerDoesNotAdvertisePkceS256: {
    en: "provider does not advertise PKCE S256 (code_challenge_methods_supported)",
    ru: "провайдер не объявляет PKCE S256 (code_challenge_methods_supported)",
  },
  providerDoesNotAcceptAClient: {
    en: "provider does not accept a client secret (token_endpoint_auth_methods_supported has neither client_secret_basic nor client_secret_post)",
    ru: "провайдер не принимает секрет клиента (в token_endpoint_auth_methods_supported нет ни client_secret_basic, ни client_secret_post)",
  },
  noSupportedIdTokenSigningAlgorithm: {
    en: "no supported ID token signing algorithm (RS256, PS256, ES256…)",
    ru: "нет поддерживаемого алгоритма подписи ID-токена (RS256, PS256, ES256…)",
  },
  issuerSlash: {
    en: "issuer “{issuer}” — set it to \"{published}\": only the trailing \"/\" differs from the metadata, and the issuer must match exactly (OpenID Connect Discovery 1.0 §4.3)",
    ru: "издатель «{issuer}» — задайте \"{published}\": от метаданных отличается только «/» в конце, а издатель должен совпадать точно (OpenID Connect Discovery 1.0 §4.3)",
  },
  missingEndpoint: {
    en: "missing {k}",
    ru: "нет {k}",
  },
});
