// Why the sign-in check service is closed: the {closedReasonText} of the external sign-in health line.
import { defineMessages } from "./define.ts";

export const AUTHCHECK_CLOSED = defineMessages("gateway.authcheck-closed", {
  threshold_unknown: {
    en: "AD lockout threshold is unset (edge.ad_lockout_threshold). Passwords for sign-in from outside are not checked",
    ru: "порог блокировки AD не задан (edge.ad_lockout_threshold). Пароли при входе извне не проверяются",
  },
  window_unknown: {
    en: "AD failed password counter window is unset (edge.ad_lockout_window_min)",
    ru: "окно счётчика неверных паролей AD не задано (edge.ad_lockout_window_min)",
  },
  pdc_unset: {
    en: "primary domain controller is unset (edge.ad_pdc)",
    ru: "главный контроллер домена не задан (edge.ad_pdc)",
  },
  pdc_unreachable: {
    en: "the primary domain controller is not responding",
    ru: "главный контроллер домена не отвечает",
  },
  counter_unreadable: {
    en: "the directory’s incorrect password counter cannot be read",
    ru: "счётчик неверных паролей в каталоге не читается",
  },
  pso_unreadable: {
    en: "could not read the password policy (PSO) from the directory",
    ru: "не удалось прочитать политику паролей (PSO) из каталога",
  },
  tls_none: {
    en: "there is no secure connection to the directory",
    ru: "к каталогу нет защищённого соединения",
  },
  no_keys: {
    en: "sign-in check service is missing request keys or edge signing keys",
    ru: "у службы проверки входа нет ключей запросов или ключей подписи ребра",
  },
  anchors_invalid: {
    en: "edge anchors failed validation",
    ru: "якоря ребра не прошли проверку",
  },
  login_disabled: {
    en: "sign-in from outside is off (edge.login_enabled)",
    ru: "вход извне выключен (edge.login_enabled)",
  },
  settings_invalid: {
    en: "sign-in check service settings are corrupt",
    ru: "настройки службы проверки входа повреждены",
  },
  groups_unreadable: {
    en: "sign-in and deny groups cannot be read from the directory",
    ru: "группы входа и запрета не читаются в каталоге",
  },
  pdc_not_emulator: {
    en: "edge.ad_pdc is missing from ldap.servers, is not the PDC emulator, or its role cannot be read",
    ru: "edge.ad_pdc нет в ldap.servers, это не PDC-эмулятор, или его роль не читается",
  },
  closed: {
    en: "the sign-in check service is blocked for a reason unknown to the gateway",
    ru: "служба проверки входа заблокирована по причине, которую шлюз не знает",
  },
});
