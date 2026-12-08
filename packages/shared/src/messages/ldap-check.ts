// Texts of the directory connection check (“Check connection” in “Sign-in and LDAP”, ldap.ts checkConnection) in the
// reader's language: the message of each step, the reason of a refused certificate, and the detail of a suspended service
// bind. The LdapFailure detail written to the log stays English (ldap.ts stoppedFailure).
import { defineMessages } from "./define.ts";

export const LDAP_CHECK = defineMessages("shared.ldap-check", {
  /** Step “Settings”, failed */
  config_incomplete: {
    en: "settings are incomplete or contain errors",
    ru: "настройки неполные или содержат ошибки",
  },
  /** Step “Settings”, passed */
  config_complete: {
    en: "settings are complete",
    ru: "настройки полные",
  },
  /** Step “Settings”, passed while sign-in is off; ldap.enabled is a setting key */
  config_disabled: {
    en: "settings are complete, but directory sign-in is disabled (ldap.enabled)",
    ru: "настройки полные, но вход через каталог выключен (ldap.enabled)",
  },
  /** Step “Encryption” without TLS; ldap.insecure_ack is a setting key */
  tls_plain: {
    en: "without encryption, passwords travel over the network in plain text (administrator acknowledgment is recorded: ldap.insecure_ack)",
    ru: "без шифрования пароли идут по сети открытым текстом (подтверждение администратора записано: ldap.insecure_ack)",
  },
  /** Step “DNS”: {failure} — the failure text ldap_dns_failed, {hosts} — controller names, comma-separated */
  dns_failed: {
    en: "{failure}. Could not resolve: {hosts}",
    ru: "{failure}. Не удалось определить адреса: {hosts}",
  },
  /** Step “DNS”, passed */
  dns_ok: {
    en: "controller hostnames resolve from the memory server",
    ru: "имена контроллеров разрешаются с сервера памяти",
  },
  /** Step “Connection”: {addresses} — address:port, comma-separated */
  tcp_responding: {
    en: "responding: {addresses}",
    ru: "отвечают: {addresses}",
  },
  /** {responding} — tcp_responding; {addresses} — the controllers that did not answer */
  tcp_skipped: {
    en: "{responding}; skipped: {addresses}",
    ru: "{responding}; пропущены: {addresses}",
  },
  /** Step “Encryption” with LDAPS, passed; {protocol} — for example TLSv1.3 */
  ldaps_ok: {
    en: "LDAPS: certificate “{subject}” from “{issuer}” verified ({protocol})",
    ru: "LDAPS: сертификат «{subject}» от «{issuer}» проверен ({protocol})",
  },
  /** Step “Encryption”, failed: {failure} — the failure text ldap_tls_failed, {reason} — one of tls_* or the system's error */
  tls_failed: {
    en: "{failure}: {reason}",
    ru: "{failure} — {reason}",
  },
  /** {error} — the system's error text, kept as is */
  tls_altname: {
    en: "the certificate is for {names}, and the name checked was “{checked}”. Use a controller name from the certificate or set “Certificate host name” ({error})",
    ru: "сертификат выдан для {names}, а проверялось имя «{checked}». Используйте имя контроллера из сертификата или задайте «Имя в сертификате» ({error})",
  },
  /** {error} — the system's error text, kept as is */
  tls_untrusted: {
    en: "the “{subject}” certificate was issued by “{issuer}”, which the memory does not trust. Paste the directory root certificate into “Directory root certificate (PEM)” ({error})",
    ru: "сертификат «{subject}» выдан «{issuer}», которому память не доверяет. Вставьте корневой сертификат каталога в поле «Корневой сертификат каталога (PEM)» ({error})",
  },
  /** {error} — the system's error text, kept as is */
  tls_expired: {
    en: "certificate “{subject}” expired on {date} ({error})",
    ru: "сертификат «{subject}» истёк {date} ({error})",
  },
  /** {names} of tls_altname when the certificate lists none */
  tls_other_names: {
    en: "other names",
    ru: "другие имена",
  },
  /** Step “Encryption” with StartTLS, passed */
  starttls_ok: {
    en: "StartTLS: secure channel established and certificate verified",
    ru: "StartTLS: защищённый канал установлен, сертификат проверен",
  },
  /** Step “Service account”, passed; {address} — address:port */
  bind_ok: {
    en: "service account accepted ({address})",
    ru: "служебная учётная запись принята ({address})",
  },
  /** Step “Base DN”, passed */
  base_dn_ok: {
    en: "base DN found: {dn}",
    ru: "базовый DN найден: {dn}",
  },
  /** Step “Groups”, one group found */
  group_found: {
    en: "access group found: {group}",
    ru: "группа доступа найдена: {group}",
  },
  /** Step “Groups”, several groups found */
  group_many: {
    en: "More than one group matches the name “{group}”. Specify the DN",
    ru: "Имени «{group}» соответствует больше одной группы. Укажите DN",
  },
  /** Step “Groups”, none found */
  group_missing: {
    en: "access group “{group}” was not found in the directory",
    ru: "группа доступа «{group}» в каталоге не найдена",
  },
  /** Detail of a suspended service bind; {when} — stopped_until_change or stopped_until_time */
  stopped: {
    en: "service bind suspended after the directory rejected it. No request was sent. Suspension lasts {when}",
    ru: "служебное подключение приостановлено после отказа каталога. Запрос не отправлялся. Приостановка действует {when}",
  },
  /** The same with the directory's subcode (for example 52e) */
  stopped_data: {
    en: "service bind suspended after the directory rejected it (data {subcode}). No request was sent. Suspension lasts {when}",
    ru: "служебное подключение приостановлено после отказа каталога (данные {subcode}). Запрос не отправлялся. Приостановка действует {when}",
  },
  /** {when} of stopped: no end time */
  stopped_until_change: {
    en: "until you change the password or account under “Sign-in and LDAP”",
    ru: "до тех пор, пока вы не смените пароль или учётную запись в разделе «Вход и LDAP»",
  },
  /** {when} of stopped: {at} — a UTC time */
  stopped_until_time: {
    en: "until at least {at} (resolve the AD subcode in the directory)",
    ru: "как минимум до {at} (устраните подкод AD в каталоге)",
  },
});
