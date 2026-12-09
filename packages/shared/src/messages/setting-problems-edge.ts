// Setting problems of edge-settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_EDGE = defineMessages("shared.setting-problems-edge", {
  yesOrNoTrueOrFalse: {
    en: "yes or no (true or false)",
    ru: "да или нет (true или false)",
  },
  anIntegerFromTo: {
    en: "an integer from {min} to {max}{value}",
    ru: "целое число от {min} до {max}{value}",
  },
  allowedValues: {
    en: "allowed values: {values}",
    ru: "допустимые значения: {values}",
  },
  atMostCharacters: {
    en: "at most {max} characters",
    ru: "не более {max} символов",
  },
  onOneLine: {
    en: "on one line",
    ru: "в одной строке",
  },
  listOfStrings: {
    en: "list of strings",
    ru: "список строк",
  },
  atMostValues: {
    en: "at most {max} values",
    ru: "не более {max} значений",
  },
  valuesUpToCharactersLong: {
    en: "values up to {itemMax} characters long",
    ru: "значения длиной до {itemMax} символов",
  },
  objectWithFields: {
    en: "object with fields {names}",
    ru: "объект с полями {names}",
  },
  unexpectedFields: {
    en: "unexpected fields: {extra}",
    ru: "лишние поля: {extra}",
  },
  anIntegerFromTo2: {
    en: "{k}: an integer from {min} to {max}",
    ru: "{k}: целое число от {min} до {max}",
  },
  useAddressLengthNotationWithNo: {
    en: "use address/length notation with no host bits set beyond the mask",
    ru: "используйте запись адрес/длина без битов узла за маской",
  },
  broaderThan: {
    en: "broader than /{widest}",
    ru: "шире, чем /{widest}",
  },
  theAutomaticPauseThresholdIsLower: {
    en: "the automatic pause threshold ({pause}) is lower than the alert threshold ({alert}), so the pause would come before the alert",
    ru: "порог автоматической паузы ({pause}) ниже порога оповещения ({alert}), поэтому пауза наступила бы раньше оповещения",
  },
  tzAnIanaTimeZoneName: {
    en: "tz: an IANA time zone name such as UTC or Area/City",
    ru: "tz: имя часового пояса IANA, например UTC или Area/City",
  },
  tzUnknownTimeZone: {
    en: "tz: unknown time zone {tz}",
    ru: "tz: неизвестный часовой пояс {tz}",
  },
  anIntegerFrom0To: {
    en: "{k}: an integer from 0 to {quotaDailyMax}",
    ru: "{k}: целое число от 0 до {quotaDailyMax}",
  },
  weekdays09001900Start: {
    en: "weekdays: “09:00-19:00” — start must come before end",
    ru: "weekdays: «09:00-19:00» — начало должно быть раньше конца",
  },
  nonemptyName: {
    en: "nonempty name",
    ru: "непустое имя",
  },
  noColonsOrControlCharacters: {
    en: "no colons or control characters",
    ru: "без двоеточий и управляющих символов",
  },
  theSharedProxyHasNoExternal: {
    en: "The shared proxy has no external address. You cannot clear its address while the probe or synthetic sign-in is enabled. Turn them off first",
    ru: "У общего прокси нет внешнего адреса. Пока включены зонд или синтетический вход, его адрес очистить нельзя. Сначала выключите их",
  },
  theSharedProxyHasNoExternal2: {
    en: "The shared proxy has no external address. Set “Shared proxy’s external listener” (row 13 in the IT list) to enable the probe and synthetic sign-in. Without it, run probes from an external machine",
    ru: "У общего прокси нет внешнего адреса. Чтобы включить зонд и синтетический вход, задайте «Внешний слушатель общего прокси» (строка 13 списка для ИТ). Без него запускайте зонды с внешнего компьютера",
  },
  theModeCannotBeLowerThan: {
    en: "the mode cannot be lower than {value}. The signed edge anchors set that minimum",
    ru: "режим не может быть ниже {value}. Этот минимум задают подписанные якоря ребра",
  },
  alertMailRefused: {
    en: "{value}: use an e-mail address accepted by the mail queue (without “:”, “\\”, “[” or “]”)",
    ru: "{value}: укажите адрес электронной почты, который принимает почтовая очередь (без «:», «\\», «[» и «]»)",
  },
  probeBaseUrlOrEmpty: {
    en: "an https://… URL without a username or password, or leave empty",
    ru: "URL вида https://… без имени пользователя и пароля или оставьте пустым",
  },
  recordLinkBaseOrEmpty: {
    en: "one plain https:// address of the workplace (https://memory.example.com, a path prefix may follow) without a slash at the end, a username, “?” or “#”, or leave empty",
    ru: "один простой адрес рабочего места вида https:// (https://memory.example.com, можно с началом пути) без косой черты в конце, имени пользователя, «?» и «#», или оставьте пустым",
  },
  connectAddressOrEmpty: {
    en: "IP address or hostname with the port after a colon (203.0.113.10, [2001:db8::1]:443, proxy.example.test:8443), or leave empty",
    ru: "IP-адрес или имя узла с портом после двоеточия (203.0.113.10, [2001:db8::1]:443, proxy.example.test:8443) или оставьте пустым",
  },
  loginAccountOrEmpty: {
    en: "the account’s e-mail address or login, or leave empty",
    ru: "адрес электронной почты или логин учётной записи, или оставьте пустым",
  },
  absolutePathOrEmpty: {
    en: "absolute file path (/…), without “..”, or leave empty",
    ru: "абсолютный путь к файлу (/…) без «..» или оставьте пустым",
  },
  domainNameOrEmpty: {
    en: "domain name (example.test), or leave empty",
    ru: "доменное имя (example.test) или оставьте пустым",
  },
  controllerHostOrEmpty: {
    en: "controller hostname or IP address, or leave empty",
    ru: "имя узла или IP-адрес контроллера, или оставьте пустым",
  },
  dnsHostname: {
    en: "DNS hostname containing a dot, without an IP address or port",
    ru: "DNS-имя узла с точкой, без IP-адреса и порта",
  },
  objectGuid: {
    en: "objectGUID such as 01234567-89ab-cdef-0123-456789abcdef",
    ru: "objectGUID вида 01234567-89ab-cdef-0123-456789abcdef",
  },
  programClientId: {
    en: "program client_id from the anchors (Latin letters, digits and hyphens)",
    ru: "client_id программы из якорей (латинские буквы, цифры и дефисы)",
  },
  listItemExpected: {
    en: "{value}: expected {what}",
    ru: "{value}: ожидается {what}",
  },
  duplicateValue: {
    en: "{value}: duplicate value",
    ru: "{value}: повтор значения",
  },
  networkRefused: {
    en: "{value}: {why} (use a network like 192.0.2.0/24 no broader than /{ipv4}, or 2001:db8::/48 no broader than /{ipv6})",
    ru: "{value}: {why} (используйте сеть вида 192.0.2.0/24 не шире /{ipv4} или 2001:db8::/48 не шире /{ipv6})",
  },
  nullValue: {
    en: "an empty value is not allowed. Set the default value to reset it",
    ru: "пустое значение недопустимо. Чтобы сбросить настройку, задайте значение по умолчанию",
  },
  orOffDisabled: {
    en: " or {off} (disabled)",
    ru: " или {off} (отключено)",
  },
  aLine: {
    en: "line",
    ru: "строка",
  },
  objectWhat: {
    en: "object: {what}",
    ru: "объект: {what}",
  },
  whatQuotaDaily: {
    en: "integer fields search, read, list, text_tokens, originals, originals_mib, c2_items and c2_mib, plus tz for the time zone",
    ru: "целочисленные поля search, read, list, text_tokens, originals, originals_mib, c2_items и c2_mib, а также tz для часового пояса",
  },
  whatWorkHours: {
    en: "fields weekdays (“09:00-19:00”) and tz (time zone)",
    ru: "поля weekdays («09:00-19:00») и tz (часовой пояс)",
  },
  runModeUser: {
    en: "the service enabled by this setting is running in user mode or has been unresponsive for some time. External access requires running the services in containers (service {service})",
    ru: "служба, которую включает эта настройка, работает в пользовательском режиме или некоторое время не отвечает. Внешний доступ требует запуска служб в контейнерах (служба {service})",
  },
  ldapTlsOpenLdapsRequired: {
    en: "Sign-in from outside is unavailable while “Verify external sign-in passwords only over LDAPS” (edge.ldap_require_ldaps) is on and directory sign-in does not use LDAPS. Enable LDAPS under “Sign-in and LDAP” or turn off “Verify external sign-in passwords only over LDAPS”",
    ru: "Вход извне недоступен, пока включено «Проверять пароли входа извне только по LDAPS» (edge.ldap_require_ldaps), а вход через каталог не использует LDAPS. Включите LDAPS в разделе «Вход и LDAP» или выключите «Проверять пароли входа извне только по LDAPS»",
  },
  ldapTlsOpenPlainUnacknowledged: {
    en: "Sign-in from outside is unavailable while directory sign-in is unencrypted and “I understand: without encryption…” is unchecked. Enable LDAPS or StartTLS under “Sign-in and LDAP”, or acknowledge the risk",
    ru: "Вход извне недоступен, пока вход через каталог не зашифрован, а отметка «Понимаю: без шифрования…» не стоит. Включите LDAPS или StartTLS в разделе «Вход и LDAP» либо подтвердите риск",
  },
  ldapTlsOpenPlainInAdvanced: {
    en: "In advanced mode, sign-in from outside requires encrypted directory sign-in. Enable LDAPS under “Sign-in and LDAP”",
    ru: "В режиме advanced вход извне требует зашифрованного входа через каталог. Включите LDAPS в разделе «Вход и LDAP»",
  },
  ldapTlsKeepLdapsRequired: {
    en: "While sign-in from outside and “Verify external sign-in passwords only over LDAPS” (edge.ldap_require_ldaps) are enabled, directory sign-in requires LDAPS. Turn off sign-in from outside or “Verify external sign-in passwords only over LDAPS” first",
    ru: "Пока включены вход извне и «Проверять пароли входа извне только по LDAPS» (edge.ldap_require_ldaps), вход через каталог требует LDAPS. Сначала выключите вход извне или «Проверять пароли входа извне только по LDAPS»",
  },
  ldapTlsKeepPlainUnacknowledged: {
    en: "While sign-in from outside is enabled, you must acknowledge the risk to use unencrypted directory sign-in. Acknowledge it or turn off sign-in from outside first",
    ru: "Пока включён вход извне, использовать незашифрованный вход через каталог можно только после подтверждения риска. Подтвердите его или сначала выключите вход извне",
  },
  ldapTlsKeepPlainInAdvanced: {
    en: "In advanced mode, sign-in from outside requires encrypted directory sign-in. Turn off sign-in from outside first",
    ru: "В режиме advanced вход извне требует зашифрованного входа через каталог. Сначала выключите вход извне",
  },
  externalGateWouldBreak: {
    en: "while the external perimeter is open, this change would weaken a condition for opening it. Close the perimeter first ({flag}, condition {condition})",
    ru: "пока внешний контур открыт, это изменение ослабило бы условие его открытия. Сначала закройте контур ({flag}, условие {condition})",
  },
  mfaOff: {
    en: "“off”",
    ru: "«off»",
  },
  mfaOptional: {
    en: "“optional”",
    ru: "«optional»",
  },
  mfaRequired: {
    en: "“required”",
    ru: "«required»",
  },
  c2Action: {
    en: "an action of writing from outside (note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members)",
    ru: "действие записи извне (note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members)",
  },
  c2MembersWithoutCreate: {
    en: "project_members (naming colleagues of a new project) works only together with project_create (creating projects): allow project_create as well, or leave project_members out",
    ru: "project_members (называть коллег участниками нового проекта) работает только вместе с project_create (создание проектов): разрешите и project_create или уберите project_members",
  },
  c2PauseField: {
    en: "{k}: an integer from 1 to 100000",
    ru: "{k}: целое число от 1 до 100000",
  },
});
