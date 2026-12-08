// Refusals of the second-factor routes (the workplace's and the reset of the admin API) that have no text of their own in contracts/edge/error-codes.json.
import { defineMessages } from "./define.ts";

export const FACTOR_TEXT = defineMessages("gateway.factor", {
  adminPlaneRequired: {
    en: "Resetting a second factor requires the admin plane, which is not configured",
    ru: "Сброс второго фактора делается через админ-плоскость, а она не настроена",
  },
  notFound: {
    en: "No employee has that identifier",
    ru: "Сотрудника с таким идентификатором нет",
  },
  securityModeChanged: {
    en: "Security mode changed to advanced during the reset. The second factor was not reset. Try again using a second signature",
    ru: "Во время сброса режим безопасности стал advanced. Второй фактор не сброшен. Повторите со второй подписью",
  },
  profileMissing: {
    en: "The employee’s profile is missing or inactive",
    ru: "Профиль сотрудника отсутствует или неактивен",
  },
});
