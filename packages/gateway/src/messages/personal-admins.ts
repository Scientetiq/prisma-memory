// Alert summaries of the personal administrator without a directory (admin-plane/personal-admins.ts; the directory switched
// off, settings-guard.ts) and of the server's reset of a person's second factor for the sign-in from outside
// (memory-admin outside-factor reset).
import { defineMessages } from "./define.ts";

export const PERSONAL_ADMIN = defineMessages("gateway.personal-admins", {
  confirmed: {
    en: "Personal administrator confirmed: {login} ({how})",
    ru: "Подтверждён личный администратор: {login} ({how})",
  },
  ended: {
    en: "Personal administrator ended: {login} ({how})",
    ru: "Личный администратор снят: {login} ({how})",
  },
  viaCli: {
    en: "on the server's command line",
    ru: "в командной строке сервера",
  },
  viaPanel: {
    en: "in the panel by {by}",
    ru: "в панели, {by}",
  },
  directoryOff: {
    en: "The directory was switched off{who}: from now on a personal administrator is confirmed on the server (memory-admin personal-admin confirm)",
    ru: "Каталог выключен{who}: с этого момента личного администратора подтверждают на сервере (memory-admin personal-admin confirm)",
  },
  outsideFactorReset: {
    en: "The second factor for the sign-in from outside of {login} was reset on the server's command line; the person's outside sessions ended: {revoked}",
    ru: "Второй фактор для входа извне у {login} сброшен в командной строке сервера; сеансов человека извне закончено: {revoked}",
  },
});
