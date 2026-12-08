// The steps of the OIDC check (checkProvider of oidc.ts) as the check page shows them, in the reader's language. Step
// names and codes stay as they are (programs and the audit read them). {problems} is a list of `configProblem` joined
// by "; "; {message} and {detail} of `failure` are the failure of the provider request (its detail is technical);
// {pkceNote} is `pkceNotAdvertised` or nothing; {method} is client_secret_basic or client_secret_post; {url}, {uri},
// {issuer}, {path}, {client}, {groups}, {first} are values; {n} a number, {algs} algorithm names.
import { defineMessages } from "./define.ts";

export const OIDC_CHECK = defineMessages("shared.oidc-check", {
  configProblems: {
    en: "missing or invalid settings: {problems}",
    ru: "настройки отсутствуют или заданы неверно: {problems}",
  },
  configProblem: {
    en: "{key} — {message}",
    ru: "{key} — {message}",
  },
  configComplete: {
    en: "settings are complete",
    ru: "настройки полные",
  },
  metadataReceived: {
    en: "metadata received: {url}",
    ru: "метаданные получены: {url}",
  },
  failure: {
    en: "{message}. {detail}",
    ru: "{message}. {detail}",
  },
  issuerMatches: {
    en: "issuer matches: {issuer}",
    ru: "издатель совпадает: {issuer}",
  },
  endpointsOk: {
    en: "sign-in page, code exchange and keys use HTTPS on the issuer host; PKCE S256{pkceNote}; client secret — {method}",
    ru: "страница входа, обмен кода и ключи используют HTTPS на узле издателя; PKCE S256{pkceNote}; секрет клиента — {method}",
  },
  pkceNotAdvertised: {
    en: " (not advertised; the identity provider must support it)",
    ru: " (не объявлен; провайдер входа должен его поддерживать)",
  },
  signingKeys: {
    en: "signing keys: {n} ({algs})",
    ru: "ключи подписи: {n} ({algs})",
  },
  noSigningKeys: {
    en: "JWKS contains no RSA or EC signing keys",
    ru: "в JWKS нет ключей подписи RSA или EC",
  },
  redirectMissing: {
    en: "redirect URI is missing (…{path}). It must also be set in the client at the identity provider",
    ru: "redirect URI не задан (…{path}). Его нужно задать и в клиенте у провайдера входа",
  },
  redirectHttp: {
    en: "the return URL uses HTTP, accepted as an exception: {uri}. It must be among the client’s redirect URIs at the identity provider (in Keycloak: Valid redirect URIs)",
    ru: "адрес возврата использует HTTP, принят как исключение: {uri}. Он должен быть среди redirect URI клиента у провайдера входа (в Keycloak — Valid redirect URIs)",
  },
  redirectOk: {
    en: "redirect URI: {uri}. Use the same URI in the client’s Valid redirect URIs",
    ru: "redirect URI: {uri}. Укажите тот же URI в Valid redirect URIs клиента",
  },
  clientOk: {
    en: "client {client}: secret is set (verified on first sign-in because the provider check does not issue tokens)",
    ru: "клиент {client}: секрет задан (проверится при первом входе, потому что проверка провайдера токены не выдаёт)",
  },
  clientNoSecret: {
    en: "client secret is missing",
    ru: "секрет клиента не задан",
  },
  groupsBare: {
    en: "access groups without a path ({groups}) also match a nested group with the same name. Ask IAM to configure the client’s Group Membership mapper with the full path (full.path), then specify /{first}",
    ru: "группы доступа без пути ({groups}) совпадают и с вложенной группой с тем же именем. Попросите IAM настроить в клиенте маппер Group Membership с полным путём (full.path), затем укажите /{first}",
  },
  groupsOk: {
    en: "access groups use full paths: {groups}",
    ru: "группы доступа заданы полными путями: {groups}",
  },
});
