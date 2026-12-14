// Answers to a request whose body or field is not what the route takes (invalid_argument), where the web app shows the
// server's text: rendered per request like the other refusals.
import { defineMessages } from "./define.ts";

export const REQUEST_ANSWER = defineMessages("gateway.request-answers", {
  the_request_body_is_not: {
    en: "The request body is not JSON",
    ru: "Тело запроса — не JSON",
  },
  the_request_body_did_not: {
    en: "The request body did not arrive whole, or its declared length is not valid or does not match the body",
    ru: "Тело запроса пришло не целиком, или его объявленная длина неверна или не совпадает с телом",
  },
  deleted_0_for_live_records: {
    en: "deleted: 0 for live records, 1 for records deleted by the employee",
    ru: "deleted: 0 для действующих записей, 1 для записей, удалённых сотрудником",
  },
  use_as_the_request_body: {
    en: "Use {\"confirm\": true} as the request body for a closed record, or leave the body empty",
    ru: "Для закрытой записи передайте в теле запроса {\"confirm\": true} или оставьте тело пустым",
  },
  ids_1_to_50_distinct: {
    en: "ids: 1 to 50 distinct notice identifiers",
    ru: "ids: от 1 до 50 различных идентификаторов уведомлений",
  },
  unseen_true_or_false: {
    en: "unseen: true or false",
    ru: "unseen: true или false",
  },
  code_six_digits_from_the: {
    en: "code: six digits from the app",
    ru: "code: шесть цифр из приложения",
  },
  pending_id_setup_identifier_from: {
    en: "pending_id: setup identifier from the “Set up” response",
    ru: "pending_id: идентификатор настройки из ответа «Настроить»",
  },
  proof_code_a_code_from: {
    en: "proof.code: a code from the app (6 digits) or a recovery code",
    ru: "proof.code: код из приложения (6 цифр) или код восстановления",
  },
  label_a_phone_name_from: {
    en: "label: a phone name from 1 to 40 characters",
    ru: "label: название телефона от 1 до 40 знаков",
  },
  the_body_must_be_a: {
    en: "The body must be a JSON object {shape}",
    ru: "Тело запроса должно быть объектом JSON {shape}",
  },
  not_found: {
    en: "Not found",
    ru: "Не найдено",
  },
});
