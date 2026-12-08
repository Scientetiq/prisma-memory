// Texts of the open check that people read: why a text was not checked and the reasons of the built-in rules.
// The stored English forms (OPEN_CHECK_UNCHECKED in open-check-texts.ts, the rule reasons in open-check.ts) are these English
// texts; a person in the web app reads the entries in their language (openCheckUncheckedText, openCheckReasonsIn).
import { defineMessages } from "./define.ts";

export const OPEN_CHECK_TEXT = defineMessages("shared.open-check", {
  /** Why a text could not be checked (OpenCheckUnchecked), the tail of a refusal: unchecked_<code>; {mb} — the size limit in MB. */
  unchecked_timeout: {
    en: "content check timed out",
    ru: "проверка содержимого не уложилась во время",
  },
  unchecked_conversion_pending: {
    en: "document conversion is still in progress. Its text cannot be checked yet",
    ru: "документ ещё преобразуется. Его текст пока нельзя проверить",
  },
  unchecked_conversion_failed: {
    en: "document conversion failed. There is no text to check",
    ru: "документ не удалось преобразовать. Нет текста для проверки",
  },
  unchecked_empty_text: {
    en: "no text was recognized in the document, so it cannot be checked",
    ru: "в документе не распознан текст, поэтому проверить его нельзя",
  },
  unchecked_partial_text: {
    en: "some pages are scans or images and could not be checked",
    ru: "часть страниц — сканы или изображения, их проверить не удалось",
  },
  unchecked_original_unavailable: {
    en: "the original file cannot be read from storage right now, so it cannot be checked",
    ru: "исходный файл сейчас не читается из хранилища, поэтому проверить его нельзя",
  },
  unchecked_original_too_large: {
    en: "the text original exceeds {mb} MB and cannot be checked in full",
    ru: "текстовый оригинал больше {mb} МБ, и целиком проверить его нельзя",
  },
  unchecked_tree_too_large: {
    en: "the record and its edit history are too large to check in full",
    ru: "запись и история её правок слишком велики, чтобы проверить их целиком",
  },
  unchecked_check_failed: {
    en: "content check did not complete",
    ru: "проверка содержимого не завершилась",
  },
  unchecked_busy: {
    en: "check server is busy. Try again in a minute",
    ru: "сервер проверки занят. Повторите через минуту",
  },
  /** The reason of a built-in rule in a refusal ("appears to contain …"): reason_<rule name>; joined by ", ". */
  reason_memory_key: {
    en: "memory key (mem_…)",
    ru: "ключ памяти (mem_…)",
  },
  reason_gitlab_token: {
    en: "GitLab token",
    ru: "токен GitLab",
  },
  reason_api_key_sk: {
    en: "API key (sk-…)",
    ru: "ключ API (sk-…)",
  },
  reason_service_token: {
    en: "service token or key (GitHub, Slack, Telegram, Google, cloud provider keys…)",
    ru: "служебный токен или ключ (ключи GitHub, Slack, Telegram, Google, облачных провайдеров…)",
  },
  reason_private_key: {
    en: "private key (BEGIN … PRIVATE KEY)",
    ru: "закрытый ключ (BEGIN … PRIVATE KEY)",
  },
  reason_aws_key: {
    en: "AWS access key",
    ru: "ключ доступа AWS",
  },
  reason_jwt: {
    en: "JWT token",
    ru: "токен JWT",
  },
  reason_bearer_token: {
    en: "authorization token (Bearer …)",
    ru: "токен авторизации (Bearer …)",
  },
  reason_password: {
    en: "password",
    ru: "пароль",
  },
  reason_token_assignment: {
    en: "key, secret or token value",
    ru: "значение ключа, секрета или токена",
  },
  reason_phone: {
    en: "phone number",
    ru: "номер телефона",
  },
  reason_email_near_name: {
    en: "e-mail address next to a full name",
    ru: "адрес электронной почты рядом с полным именем",
  },
  reason_passport: {
    en: "passport details",
    ru: "паспортные данные",
  },
  reason_inn: {
    en: "tax ID",
    ru: "ИНН",
  },
  reason_snils: {
    en: "SNILS",
    ru: "СНИЛС",
  },
  reason_card: {
    en: "bank card number",
    ru: "номер банковской карты",
  },
  reason_amount: {
    en: "price or amount",
    ru: "цену или сумму",
  },
  reason_contract_number: {
    en: "contract number",
    ru: "номер договора",
  },
  reason_nda: {
    en: "customer on the strict NDA list",
    ru: "заказчика из списка строгого NDA",
  },  reason_cloud_key: {
    en: "cloud provider or service key",
    ru: "ключ облачного провайдера или службы",
  },
  reason_high_entropy_secret: {
    en: "random-looking secret (high entropy)",
    ru: "секрет, похожий на случайный набор символов (высокая энтропия)",
  },
  reason_bank_account: {
    en: "bank account number",
    ru: "номер банковского счёта",
  },
  reason_national_id: {
    en: "national ID number",
    ru: "номер документа, удостоверяющего личность",
  },
  reason_phone_intl: {
    en: "phone number",
    ru: "номер телефона",
  },
  reason_date_of_birth: {
    en: "date of birth",
    ru: "дату рождения",
  },
});
