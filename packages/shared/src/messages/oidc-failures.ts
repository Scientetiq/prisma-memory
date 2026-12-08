// Why a sign-in through the identity provider failed, or why its check failed (page Single sign-on of the panel, the
// workspace sign-in page). The quoted names are the panel's section and control names.
import { defineMessages } from "./define.ts";

export const OIDC_FAILURES = defineMessages("shared.oidc-failures", {
  oidc_disabled: {
    en: "Sign-in through the identity provider is off. A memory administrator can turn it on under “Single sign-on” in the admin panel",
    ru: "Вход через провайдера входа выключен. Администратор памяти может включить его в разделе «Единый вход» панели администратора",
  },
  oidc_not_configured: {
    en: "Setup of sign-in through the identity provider is incomplete. The administrator can finish it under “Single sign-on” in the admin panel",
    ru: "Вход через провайдера входа настроен не до конца. Администратор может завершить настройку в разделе «Единый вход» панели администратора",
  },
  oidc_dns_failed: {
    en: "The memory server cannot resolve the host name of the identity provider. Check the issuer address and the memory server’s DNS",
    ru: "Сервер памяти не может определить адрес провайдера входа по имени. Проверьте адрес издателя и DNS сервера памяти",
  },
  oidc_unreachable: {
    en: "The memory server cannot reach the identity provider. Check the issuer address and network access from the memory server (port 443)",
    ru: "Сервер памяти не может связаться с провайдером входа. Проверьте адрес издателя и сетевой доступ с сервера памяти (порт 443)",
  },
  oidc_tls_failed: {
    en: "Could not establish a secure connection to the identity provider. Check the root certificate under “Single sign-on”",
    ru: "Не удалось установить защищённое соединение с провайдером входа. Проверьте корневой сертификат в разделе «Единый вход»",
  },
  oidc_timeout: {
    en: "The identity provider did not respond in time. Check its availability and the timeout under “Single sign-on”",
    ru: "Провайдер входа не ответил вовремя. Проверьте его доступность и тайм-аут в разделе «Единый вход»",
  },
  oidc_bad_response: {
    en: "The identity provider did not return a valid OpenID Connect response. Check the issuer address (in Keycloak: …/realms/ followed by the realm name)",
    ru: "Провайдер входа не вернул корректный ответ OpenID Connect. Проверьте адрес издателя (в Keycloak: …/realms/ и имя realm)",
  },
  oidc_address_blocked: {
    en: "A network rule on the memory server blocks the address of the identity provider. Check “Provider private networks” under “Single sign-on”",
    ru: "Сетевое правило на сервере памяти блокирует адрес провайдера входа. Проверьте «Частные сети провайдера» в разделе «Единый вход»",
  },
  oidc_discovery_invalid: {
    en: "The identity provider metadata is invalid for sign-in. See “Check provider” under “Single sign-on”",
    ru: "Метаданные провайдера входа непригодны для входа. Посмотрите «Проверить провайдера» в разделе «Единый вход»",
  },
  oidc_client_rejected: {
    en: "The identity provider rejected the memory client. Check the client ID and client secret under “Single sign-on”",
    ru: "Провайдер входа отклонил клиент памяти. Проверьте идентификатор клиента и секрет клиента в разделе «Единый вход»",
  },
  oidc_code_invalid: {
    en: "Sign-in was not completed. The sign-in code expired or was already used. Start again",
    ru: "Вход не завершён. Код входа истёк или уже использован. Начните заново",
  },
  oidc_token_invalid: {
    en: "The identity provider returned a token that failed validation. Sign-in was denied",
    ru: "Провайдер входа вернул токен, не прошедший проверку. Во входе отказано",
  },
  oidc_claim_missing: {
    en: "The identity provider token is missing a required claim. Check the claims the client issues (LDAP_ID, email, groups) and the claim names under “Single sign-on”",
    ru: "В токене провайдера входа нет обязательного утверждения. Проверьте утверждения, которые выдаёт клиент (LDAP_ID, email, groups), и их имена в разделе «Единый вход»",
  },
  oidc_claim_invalid: {
    en: "The identity provider account data contains invalid characters. Contact the memory administrator",
    ru: "В данных учётной записи у провайдера входа есть недопустимые символы. Обратитесь к администратору памяти",
  },
  oidc_state_invalid: {
    en: "The sign-in attempt expired or was already completed. Start again",
    ru: "Попытка входа истекла или уже завершена. Начните заново",
  },
  oidc_provider_error: {
    en: "The identity provider could not complete sign-in",
    ru: "Провайдер входа не смог завершить вход",
  },
  oidc_rate_limited: {
    en: "Too many sign-in attempts through the identity provider. Wait a minute",
    ru: "Слишком много попыток входа через провайдера входа. Подождите минуту",
  },
  oidc_request_invalid: {
    en: "The sign-in response of the identity provider has an invalid format. Start again",
    ru: "Ответ провайдера входа имеет недопустимый формат. Начните вход заново",
  },
  oidc_internal: {
    en: "Sign-in through the identity provider failed because of an internal error in the memory. Try again or sign in with your username and password",
    ru: "Вход через провайдера входа не удался из-за внутренней ошибки памяти. Повторите или войдите с именем пользователя и паролем",
  },
});
