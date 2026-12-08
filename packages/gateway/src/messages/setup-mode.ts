// Refusals of the setup-mode routes of the admin API.
import { defineMessages } from "./define.ts";

export const SETUP_MODE = defineMessages("gateway.setup-mode", {
  advanced: {
    en: "Setup mode exists only in the basic security mode",
    ru: "Режим настройки есть только в режиме безопасности basic",
  },
  hours: {
    en: "hours is a whole number from 1 to {max}",
    ru: "hours — целое число от 1 до {max}",
  },
  session: {
    en: "Only an administrator in a personal session through the identity provider opens setup mode",
    ru: "Открыть режим настройки может только администратор в личной сессии через провайдера входа",
  },
  extend: {
    en: "Setup mode is open, and in this window the system key or provisioning set the administrators' sign-in or your administrator role, so it is not extended. Close setup mode first; then it can be opened again",
    ru: "Режим настройки открыт, и в этом окне системный ключ или provision задали вход администраторов или вашу роль администратора, поэтому он не продлевается. Сначала закройте режим настройки, затем его можно открыть снова",
  },
  extendUnread: {
    en: "Setup mode is open, and what automation changed in this window could not be read, so it is not extended. Try again, or close setup mode first",
    ru: "Режим настройки открыт, а то, что автоматика изменила за это время, прочитать не удалось, поэтому его не продлили. Повторите или сначала закройте режим настройки",
  },
  revoke: {
    en: "revoke_system_keys is true or absent",
    ru: "revoke_system_keys равно true или не указано",
  },
});
