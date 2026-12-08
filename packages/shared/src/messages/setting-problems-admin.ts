// Setting problems of admin-settings.ts: why a value of a setting is refused, in the reader's language.
import { defineMessages } from "./define.ts";

export const SP_ADMIN = defineMessages("shared.setting-problems-admin", {
  isNotACidrNetworkExample: {
    en: "“{raw}” is not a CIDR network (example: 10.20.30.0/24)",
    ru: "«{raw}» — не сеть в формате CIDR (пример: 10.20.30.0/24)",
  },
  isWiderThanEnterTheAdministrators: {
    en: "“{raw}” is wider than /{widest}. Enter the administrators’ subnet",
    ru: "«{raw}» шире, чем /{widest}. Укажите подсеть администраторов",
  },
  isNotAUrl: {
    en: "“{raw}” is not a URL",
    ru: "«{raw}» — не URL",
  },
  useHttpsOnlyHttpIsFor: {
    en: "“{raw}”: use https:// only (http is for localhost on a test installation)",
    ru: "«{raw}»: используйте только https:// (http допустим для localhost на тестовой установке)",
  },
  omitTheUsernameAndPasswordFrom: {
    en: "“{raw}”: omit the username and password from the URL",
    ru: "«{raw}»: уберите из URL имя пользователя и пароль",
  },
  omitTheQueryAndFragment: {
    en: "“{raw}”: omit the query and fragment",
    ru: "«{raw}»: уберите параметры запроса и фрагмент",
  },
  useAnOriginWithoutAPath: {
    en: "“{raw}”: use an origin without a path or trailing “/” (https://host[:port])",
    ru: "«{raw}»: укажите источник (origin) без пути и без «/» в конце (https://host[:port])",
  },
  useTheCanonicalOrigin: {
    en: "“{raw}”: use the canonical origin — {origin}",
    ru: "«{raw}»: используйте канонический источник (origin) — {origin}",
  },
  theFileTargetAcceptsOnlyFile: {
    en: "the file target accepts only file_dir",
    ru: "для приёмника file допустим только file_dir",
  },
  fileDirMustBeAnAbsolute: {
    en: "file_dir must be an absolute directory path without “..” (up to 1024 characters)",
    ru: "file_dir должен быть абсолютным путём к каталогу без «..» (до 1024 символов)",
  },
  unexpectedFields: {
    en: "unexpected fields: {extra}",
    ru: "лишние поля: {extra}",
  },
  hostReceiverHostnameOrAddress: {
    en: "host: receiver hostname or address",
    ru: "host: имя узла или адрес приёмника",
  },
  portAnIntegerFrom1To: {
    en: "port: an integer from 1 to 65535",
    ru: "port: целое число от 1 до 65535",
  },
  caCertTheReceiverSCa: {
    en: "ca_cert — the receiver’s CA certificate in PEM (up to 64 KB). This is required because the default CA list is not used",
    ru: "ca_cert — сертификат центра сертификации приёмника в формате PEM (до 64 КБ). Он обязателен, потому что список центров сертификации по умолчанию не используется",
  },
  tlsServerNameTheNameOn: {
    en: "tls_server_name — the name on the receiver’s certificate",
    ru: "tls_server_name — имя в сертификате приёмника",
  },
  enterTheFullGroupDnCn: {
    en: "“{v}”: enter the full group DN (CN=…,OU=…,DC=…) instead of just the name",
    ru: "«{v}»: укажите полный DN группы (CN=…,OU=…,DC=…), а не только имя",
  },
  enterAGroupNameWithoutCommas: {
    en: "“{v}”: enter a group name without commas (up to 256 characters) or a full DN (CN=…,OU=…,DC=…)",
    ru: "«{v}»: укажите имя группы без запятых (до 256 символов) или полный DN (CN=…,OU=…,DC=…)",
  },
  isNotAnEMailAddress: {
    en: "“{x}” is not an e-mail address",
    ru: "«{x}» — не адрес электронной почты",
  },
  callbackUrlPathHttpsPanel: {
    en: "callback URL path: {adminOidcCallbackPath} (https://panel{adminOidcCallbackPath})",
    ru: "путь адреса возврата: {adminOidcCallbackPath} (https://panel{adminOidcCallbackPath})",
  },
  adminPanelHostnameWithoutAScheme: {
    en: "admin panel hostname without a scheme or port (for example, admin.example.test, or localhost on a test installation)",
    ru: "имя узла панели администратора без схемы и порта (например, admin.example.test, а на тестовой установке — localhost)",
  },
  aLine: {
    en: "line",
    ru: "строка",
  },
  auditShipObject: {
    en: "object: {empty} or {fileDir} or {remote}",
    ru: "объект: {empty}, {fileDir} или {remote}",
  },
  localLoginNotReady: {
    en: "You cannot disable admin@local sign-in yet. Readiness is not checked when saving settings, so the admin panel would lose sign-in access",
    ru: "Пока нельзя отключить вход admin@local. При сохранении настроек готовность не проверяется, и панель администратора потеряла бы доступ для входа",
  },
  secondSignatureNotReady: {
    en: "You cannot enable the second signature yet. It is not connected to conditional actions or saving settings",
    ru: "Пока нельзя включить вторую подпись. Она не подключена к условным действиям и сохранению настроек",
  },
});
