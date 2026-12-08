// Why a directory sign-in failed, or why its check failed (page Sign-in and LDAP of the panel, the workspace sign-in
// page). The quoted names are the panel's section and filter names.
import { defineMessages } from "./define.ts";

export const LDAP_FAILURES = defineMessages("shared.ldap-failures", {
  ldap_disabled: {
    en: "Company directory sign-in is disabled. The memory administrator can enable it under “Sign-in and LDAP” in the admin panel",
    ru: "Вход через каталог компании выключен. Администратор памяти может включить его в разделе «Вход и LDAP» панели администратора",
  },
  ldap_not_configured: {
    en: "Directory sign-in is not fully configured. The administrator can check “Sign-in and LDAP” in the admin panel",
    ru: "Вход через каталог настроен не полностью. Администратор может проверить раздел «Вход и LDAP» в панели администратора",
  },
  ldap_dns_failed: {
    en: "The memory server cannot resolve the directory controller hostname. Enter the controller IP addresses and certificate verification name, or configure DNS on the memory server",
    ru: "Сервер памяти не может определить адрес контроллера каталога по имени. Укажите IP-адреса контроллеров и имя для проверки сертификата или настройте DNS на сервере памяти",
  },
  ldap_unreachable: {
    en: "The memory server cannot reach the directory controllers. Check the address, port and network access from the memory server",
    ru: "Сервер памяти не может связаться с контроллерами каталога. Проверьте адрес, порт и сетевой доступ с сервера памяти",
  },
  ldap_tls_failed: {
    en: "A secure directory connection could not be established. Check the encryption mode, root certificate and certificate name",
    ru: "Не удалось установить защищённое соединение с каталогом. Проверьте режим шифрования, корневой сертификат и имя в сертификате",
  },
  ldap_service_bind_failed: {
    en: "The directory rejected the memory service account. Check its DN and password under “Sign-in and LDAP”",
    ru: "Каталог отклонил служебную учётную запись памяти. Проверьте её DN и пароль в разделе «Вход и LDAP»",
  },
  ldap_base_dn_invalid: {
    en: "The configured base DN does not exist in the directory. Check it under “Sign-in and LDAP”",
    ru: "Заданного базового DN в каталоге нет. Проверьте его в разделе «Вход и LDAP»",
  },
  ldap_search_failed: {
    en: "The directory could not search for the person. Check the “Who can sign in” filter and service account permissions",
    ru: "Каталог не смог найти человека. Проверьте фильтр в блоке «Кто входит» и права служебной учётной записи",
  },
  ldap_timeout: {
    en: "The directory timed out. Check controller availability and timeouts under “Sign-in and LDAP”",
    ru: "Каталог не ответил вовремя. Проверьте доступность контроллеров и тайм-ауты в разделе «Вход и LDAP»",
  },
  ldap_attribute_missing: {
    en: "The directory did not return a required attribute. Check the attribute names under “Sign-in and LDAP”",
    ru: "Каталог не вернул обязательный атрибут. Проверьте имена атрибутов в разделе «Вход и LDAP»",
  },
  // the detail of a suspended service bind on “Check connection”: {detail} is the suspension, {check} when the check may run
  checkAfterSuspension: {
    en: "“Check connection” can run during the suspension no earlier than {at}",
    ru: "«Проверить соединение» можно запустить во время приостановки не раньше {at}",
  },
  checkDuringSuspension: {
    en: "during suspension, only a person in a personal session can use “Check connection”, at most once every 5 min. System keys, tool sessions and emergency sessions cannot use it",
    ru: "во время приостановки «Проверить соединение» может запускать только человек в личной сессии, не чаще раза в 5 минут. Системные ключи, сессии инструментов и аварийные сессии не могут",
  },
  detailAndCheck: {
    en: "{detail}; {check}",
    ru: "{detail}; {check}",
  },
});
