import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const REASONS: Messages<typeof en.REASONS> = {
    keys_lost: "ключи безопасности потеряны", sso_down: "провайдер единого входа недоступен", directory_down: "каталог недоступен", incident: "инцидент", drill: "учения",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  emergencyAccess: "Аварийный доступ",
  emergencyAccess2: "Аварийный доступ",
  openAnEmergencyAccessWindowOnTheVMFrom: "Аварийный доступ требует настроенной для него установки. Сценарий deploy/bin/memory-admin не может открыть окно, если задана настройка admin.bastion_cidrs или якоря в силе. Там, где аварийный доступ настроен и вызов проходит проверку исходного адреса, синтаксис команды — memory-admin breakglass open --reason <reason>; <reason> — одно из значений keys_lost, sso_down, directory_down, incident, drill. Две половины ключа вводят по очереди их хранители. Пока окно открыто, можно войти без ключа безопасности, но только для сужающих действий и чтения; вторую подпись такие сессии не дают. Окно — не дольше admin.breakglass_max_hours (до 2 часов); закрытие отзывает все его сессии.",
  emergencyAccessStatus: "состояние аварийного доступа",
  window: "Окно",
  tag1WindowOpenTag1Value2: "<tag1>Окно открыто</tag1>{value2}.",
  closesAutomaticallyValue1ToCloseItEarlierRunMemory: "Закроется само: {value1}. Закрыть раньше — memory-admin breakglass close на сервере.",
  windowClosed: "Окно закрыто.",
};
