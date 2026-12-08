// Refusals of the second-signature routes of the admin API that have no text of their own in contracts/edge/error-codes.json.
import { defineMessages } from "./define.ts";

export const APPROVALS = defineMessages("gateway.approvals", {
  needsSession: {
    en: "The action needs a second signature from another administrator or security auditor. Sign in to the admin panel with your own session",
    ru: "Для этого действия нужна вторая подпись другого администратора или аудитора безопасности. Войдите в панель администратора в своей сессии",
  },
  notAPerson: {
    en: "Sign the request using your own session. The shared admin@local account cannot sign requests",
    ru: "Подпишите заявку в своей сессии. Общая учётная запись admin@local не может подписывать заявки",
  },
  requiresPerson: {
    en: "Submit the second-signature request using your own session. Sign in to the admin panel with your company account. The shared admin@local account cannot submit requests",
    ru: "Подайте заявку на вторую подпись в своей сессии. Войдите в панель администратора под своей корпоративной учётной записью. Общая учётная запись admin@local не может подавать заявки",
  },
  noRequester: {
    en: "A person must submit the request before it can be signed. Ask them to submit it again using their own session",
    ru: "Заявку должен подать человек, иначе её нельзя подписать. Попросите его подать её заново в своей сессии",
  },
  subjectSelf: {
    en: "Another person must sign a request for an action affecting you",
    ru: "Заявку на действие, которое касается вас, должен подписать другой человек",
  },
  approverGone: {
    en: "The signer no longer holds the required role or is inactive. Get a new signature",
    ru: "У подписавшего больше нет нужной роли, или его учётная запись неактивна. Получите новую подпись",
  },
  toolSession: {
    en: "Tool sessions cannot sign or execute requests",
    ru: "Сессии инструментов не могут подписывать и исполнять заявки",
  },
  notRequester: {
    en: "Only the person who submitted the request can execute or cancel it",
    ru: "Исполнить или отменить заявку может только тот, кто её подал",
  },
  notExecuted: {
    en: "The request could not be executed",
    ru: "Заявку не удалось исполнить",
  },
  stateInvalid: {
    en: "state must be pending, approved, executed, rejected, expired or cancelled",
    ru: "state должно быть pending, approved, executed, rejected, expired или cancelled",
  },
  subjectParam: {
    en: "Path parameter {param} must be an identifier (uuid) to link the request",
    ru: "Параметр пути {param} должен быть идентификатором (uuid), чтобы привязать заявку",
  },
});
