// Setting problems of ldap.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_LDAP = defineMessages("shared.setting-problems-ldap", {
  atMost8Controllers: {
    en: "at most 8 controllers",
    ru: "не более 8 контроллеров",
  },
  isNeitherAHostnameNorAn: {
    en: "“{h}” is neither a hostname nor an IP address. Enter the port separately",
    ru: "«{h}» — не имя узла и не IP-адрес. Порт укажите отдельно",
  },
  portMustBeAnIntegerFrom: {
    en: "port must be an integer from 1 to 65535; 0 selects the mode default (636 for LDAPS, 389 for StartTLS or no encryption)",
    ru: "port должен быть целым числом от 1 до 65535; 0 выбирает порт по умолчанию для режима (636 для LDAPS, 389 для StartTLS или без шифрования)",
  },
  withoutEncryptionPasswordsTravelAsPlain: {
    en: "without encryption, passwords travel as plain text: acknowledge the risk or choose LDAPS or StartTLS",
    ru: "без шифрования пароли передаются открытым текстом: подтвердите риск или выберите LDAPS или StartTLS",
  },
  couldNotParseTheRootCertificate: {
    en: "could not parse the root certificate: {message}",
    ru: "не удалось разобрать корневой сертификат: {message}",
  },
  theNameInTheCertificateA: {
    en: "the name in the certificate — a host name (for example, dc1.example.com)",
    ru: "имя в сертификате — имя узла (например, dc1.example.com)",
  },
  theServiceAccountDnMustBe: {
    en: "the service account DN must be one line, at most 1024 characters",
    ru: "DN служебной учётной записи должен быть одной строкой не длиннее 1024 символов",
  },
  baseDnMustBeOneLine: {
    en: "base DN must be one line, at most 1024 characters",
    ru: "базовый DN должен быть одной строкой не длиннее 1024 символов",
  },
  baseDnOfTheFormDc: {
    en: "base DN — of the form DC=example,DC=com or OU=Users,DC=example,DC=com",
    ru: "базовый DN — вида DC=example,DC=com или OU=Users,DC=example,DC=com",
  },
  theFilterMustBeOneLdap: {
    en: "the filter must be one LDAP expression with balanced parentheses",
    ru: "фильтр должен быть одним выражением LDAP со сбалансированными скобками",
  },
  theFilterNeedsAnShortName: {
    en: "the filter needs an {account} (short name) or {upn} (name as entered) placeholder",
    ru: "в фильтре нужен заполнитель {account} (короткое имя) или {upn} (имя в том виде, как введено)",
  },
  atMost20AccessGroups: {
    en: "at most 20 access groups",
    ru: "не более 20 групп доступа",
  },
  eachGroupMustBeADn: {
    en: "each group must be a DN or name (CN) on one line, at most 1024 characters",
    ru: "каждая группа должна быть DN или именем (CN) в одной строке не длиннее 1024 символов",
  },
  notADomainExampleComAnd: {
    en: "“{d}” — not a domain (example.com) and not a NetBIOS name (EXAMPLE)",
    ru: "«{d}» — не домен (example.com) и не имя NetBIOS (EXAMPLE)",
  },
  attributeMustBeAnLdapAttribute: {
    en: "attribute {k}: “{v}” must be an LDAP attribute name (Latin letters, digits and hyphens)",
    ru: "атрибут {k}: «{v}» должно быть именем атрибута LDAP (латинские буквы, цифры и дефисы)",
  },
  connectionTimeoutMustBe160: {
    en: "connection timeout must be 1–60 seconds",
    ru: "время ожидания подключения — от 1 до 60 секунд",
  },
  operationTimeoutMustBe1120: {
    en: "operation timeout must be 1–120 seconds",
    ru: "время ожидания операции — от 1 до 120 секунд",
  },
  attemptsPerAddressMustBeAn: {
    en: "attempts per address must be an integer from 1 to 100 per failed sign-in window",
    ru: "число попыток на адрес — целое от 1 до 100 за окно неудачных входов",
  },
  attemptsPerLoginMustBeAn: {
    en: "attempts per login must be an integer from 1 to 20 per failed sign-in window, below the AD lockout threshold",
    ru: "число попыток на логин — целое от 1 до 20 за окно неудачных входов, меньше порога блокировки AD",
  },
  failedSignInWindowAnInteger: {
    en: "failed sign-in window: an integer from {min} to {max} minutes, at least as long as the AD lockout window",
    ru: "окно неудачных входов: целое число от {min} до {max} минут, не короче окна блокировки AD",
  },
  groupVerificationMustBeAnInteger: {
    en: "group verification must be an integer from 0 to 1440 minutes; 0 checks only on sign-in or with the button",
    ru: "проверка групп — целое число от 0 до 1440 минут; 0 — проверять только при входе или по кнопке",
  },
  maximumGroupSizeMustBeAn: {
    en: "maximum group size must be an integer from 1 to 5000 people",
    ru: "максимальный размер группы — целое число от 1 до 5000 человек",
  },
  theGroupBranchMustBeOne: {
    en: "the group branch must be one line, at most 1024 characters",
    ru: "ветка групп должна быть одной строкой не длиннее 1024 символов",
  },
  membershipExpiryWholeHours0Membership: {
    en: "membership expiry — whole hours {min}–{max}; 0 — membership from directory groups never expires",
    ru: "срок действия членства — целые часы от {min} до {max}; 0 — членство из групп каталога не истекает никогда",
  },
  membershipExpiryMustCoverTwoSync: {
    en: "membership expiry must cover two sync periods plus an hour: {h} h is shorter than 2 × ldap.group_sync_minutes = {m} min + 60 min (set at least {groupStaleMinHours} h, or 0 — never)",
    ru: "срок действия членства должен покрывать два периода синхронизации плюс час: {h} ч меньше, чем 2 × ldap.group_sync_minutes = {m} мин + 60 мин (задайте не менее {groupStaleMinHours} ч или 0 — никогда)",
  },
  groupBranchADnLikeOu: {
    en: "group branch — a DN like OU=Projects,DC=example,DC=com; empty — any group under the base DN",
    ru: "ветка групп — DN вида OU=Projects,DC=example,DC=com; пусто — любая группа под базовым DN",
  },
  atLeastOneControllerIsRequired: {
    en: "at least one controller is required",
    ru: "нужен хотя бы один контроллер",
  },
  theServiceAccountDnIsRequired: {
    en: "the service account DN is required",
    ru: "нужен DN служебной учётной записи",
  },
  theServiceAccountPasswordIsRequired: {
    en: "the service account password is required",
    ru: "нужен пароль служебной учётной записи",
  },
  baseDnIsRequired: {
    en: "base DN is required",
    ru: "нужен базовый DN",
  },
  anAccessGroupMemoryUsersIs: {
    en: "an access group (memory-users) is required; without it nobody can sign in",
    ru: "нужна группа доступа (memory-users); без неё никто не сможет войти",
  },
  passwordLoginNeedsSso: {
    en: "the directory password can be closed only while sign-in through the identity provider is switched on and filled in (oidc.enabled and the other oidc settings), otherwise nobody could sign in to the workspace. Switch the identity provider on first, in this save or before it",
    ru: "пароль каталога можно закрыть, только пока вход через провайдера единого входа включён и заполнен (oidc.enabled и остальные настройки oidc), иначе в рабочее место никто не войдёт. Сначала включите провайдера единого входа — в этом же сохранении или раньше",
  },
  ssoNeededWhilePasswordClosed: {
    en: "while the directory password is closed (ldap.password_login = false), sign-in through the identity provider is the only way into the workspace: it cannot be switched off or left incomplete. First allow the directory password again, then change the identity provider",
    ru: "пока пароль каталога закрыт (ldap.password_login = false), вход через провайдера единого входа — единственный путь в рабочее место: его нельзя выключить или оставить незаполненным. Сначала снова разрешите пароль каталога, затем меняйте провайдера единого входа",
  },
});
