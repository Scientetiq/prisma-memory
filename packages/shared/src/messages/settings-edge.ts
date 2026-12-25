// Descriptions of the edge.* settings (the external perimeter (edge)), as the settings listing shows them: the key of an entry is
// the settings key. Read through settingDescription (../setting-description.ts). The texts are literal: braces in
// them are examples of values, never parameters.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.settings-edge", {
  export_enabled: {
    en: "Send open records to the edge (the read-only external perimeter). An administrator switches it on with a personal session (in advanced — with a second signature), and only when the exporter is running and the perimeter gates are passed",
    ru: "Отправлять открытые записи на ребро (внешний контур только для чтения). Включает администратор личной сессией (в advanced — со второй подписью) и только при работающем экспортёре и пройденных воротах контура",
  },
  deadman_theta_sec: {
    en: "After how many seconds without contact with the memory the edge stops serving data (60–600, within the anchors)",
    ru: "Через сколько секунд без связи с памятью ребро перестаёт выдавать данные (60–600, в пределах якорей)",
  },
  revoke_lag_warn_sec: {
    en: "Warn when revoking a record from the edge is delayed by more than this many seconds (5–300)",
    ru: "Предупреждать, если отзыв записи с ребра задерживается дольше стольких секунд (5–300)",
  },
  revoke_lag_alarm_sec: {
    en: "Alert when revoking a record from the edge is delayed by more than this many seconds (30–900)",
    ru: "Тревога, если отзыв записи с ребра задерживается дольше стольких секунд (30–900)",
  },
  reconcile_light_min: {
    en: "How often the copy on the edge is reconciled with the memory, minutes (5–60)",
    ru: "Как часто сверять копию на ребре с памятью, минут (5–60)",
  },
  reconcile_full_hour: {
    en: "Hour of the nightly full reconciliation of the edge (0–23, server time)",
    ru: "Час ночной полной сверки ребра (0–23, по времени сервера)",
  },
  projection_refresh_sec: {
    en: "How often people's rights on the edge are fully refreshed, seconds (60–3600); a narrowing of rights is sent at once",
    ru: "Как часто полностью обновлять права людей на ребре, секунд (60–3600); сужение прав уходит сразу",
  },
  originals_max_mib: {
    en: "Largest original file that goes to the edge, MiB (1–20); larger files are available from inside only. Applies only where the exporter can read the stored files: the link that deploy/compose/setup edge-link sets up exports no originals",
    ru: "Самый большой файл-оригинал, который уходит на ребро, МиБ (1–20); файлы больше доступны только изнутри. Действует только там, где экспортёр может читать хранимые файлы: связь, которую настраивает deploy/compose/setup edge-link, оригиналы не выгружает",
  },
  max_concurrent_per_connection: {
    en: "How many requests at once the edge accepts from one agent connection (1–8)",
    ru: "Сколько запросов одновременно ребро принимает от одного подключения агента (1–8)",
  },
  connection_expiry_warn_days: {
    en: "How many days before a connection expires the edge warns the person (1–14)",
    ru: "За сколько дней до конца срока подключения ребро предупреждает человека (1–14)",
  },
  bridge_url: {
    en: "Address of the bridge for the exporter, the receiver and the reconciler (https://…); empty — the bridge is not set up. Pinned in the anchors of the inner perimeter",
    ru: "Адрес моста для экспортёра, приёмника и сверщика (https://…); пусто — мост не настроен. Закреплён в якорях внутреннего контура",
  },
  ldap_require_ldaps: {
    en: "LDAPS only for checking passwords of sign-ins from outside: the check service accepts neither StartTLS nor an unencrypted connection. Off by default in basic: the channel is as set in “Sign-in and LDAP”, with a warning; in advanced it must be on. Switching it off in advanced needs a second signature",
    ru: "Только LDAPS для проверки паролей входа извне: StartTLS и вход без шифрования служба проверки не принимает. В basic по умолчанию выключено: канал — как настроен «Вход и LDAP», с предупреждением; в advanced обязательно включено. Выключение в advanced — со второй подписью",
  },
  quota_mode: {
    en: "Daily quotas of connections from outside: enforce — refuse calls above the quota with a text that names the reset time; observe — only note them (a “would have been refused” event in the summary and in the quota report on the “Alerts” page). A new installation starts with enforce; an administrator may choose observe to watch first. The switch to observe raises a high alert: in basic it is immediate, and writing from outside stays open with the advice that quotas only count; in advanced it needs a second signature, and writing from outside opens only with enforce",
    ru: "Суточные квоты подключений извне: enforce — отказывать в вызовах сверх квоты текстом со сроком сброса; observe — только отмечать их (событие «было бы отказано» в сводке и в отчёте квот на странице «Оповещения»). Новая установка начинает с enforce; администратор может выбрать observe, чтобы сначала понаблюдать. Переход к observe поднимает высокую тревогу: в basic — сразу, и запись извне остаётся открытой с советом, что квоты только считают; в advanced — со второй подписью, и запись извне открывается только с enforce",
  },
  quota_daily: {
    en: "Daily quotas of one person from outside — for all their connections together: searches, reads, lists, volume of text served (in tokens, characters / 4), original files and their MiB, write requests and their MiB. The day follows the zone tz. In basic one administrator or agent changes them (at once, with a high alert); in advanced a change needs a second signature",
    ru: "Суточные квоты одного человека извне — на все его подключения вместе: поисков, чтений, списков, объёма выданного текста (в токенах, знаков / 4), файлов-оригиналов и их МиБ, заявок на запись и их МиБ. Сутки — по поясу tz. В basic меняет один администратор или агент (сразу, с высокой тревогой); в advanced изменение — со второй подписью",
  },
  max_new_connections_alert_day: {
    en: "Alert when a person gets more than this many new connections from outside in a day (1–100)",
    ru: "Тревога, если у человека за сутки появилось больше стольких новых подключений извне (1–100)",
  },
  geo_alert_enabled: {
    en: "Alert when a live external connection is seen on a new network prefix after another prefix has been recorded (IPv4 /16, IPv6 /32). This does not block the connection. Prefixes processed while alerts are off are not replayed",
    ru: "Тревога, если у действующего внешнего подключения после другого зарегистрированного префикса появился новый префикс сети (IPv4 /16, IPv6 /32). Подключение не блокируется. Префиксы, обработанные при выключенной тревоге, повторно не проверяются",
  },
  probe_enabled: {
    en: "Probe of the external address: a service inside checks on a schedule, from the outside, that the edge answers and serves nothing extra. Switches on only when the probe service runs as a system service or in a container",
    ru: "Зонд внешнего адреса: служба внутри по расписанию проверяет снаружи, что ребро отвечает и не выдаёт лишнего. Включается, только когда служба зонда работает системной службой или в контейнере",
  },
  probe_base_url: {
    en: "External address of the edge for the probe (https://…). The synthetic sign-in sends the password and the code of a service account there, so the probe goes only to the edge host named in the anchors. Changing the address needs a second signature in advanced, one signature with a high alert in basic; empty — the probe goes nowhere",
    ru: "Внешний адрес ребра для зонда (https://…). Синтетический вход шлёт туда пароль и код служебной учётной записи, поэтому зонд ходит только на узел ребра из якорей. Смена адреса — в advanced со второй подписью, в basic одной подписью с высокой тревогой; пусто — зонд никуда не ходит",
  },
  probe_connect_addr: {
    en: "External listener of the shared proxy for the probe: address and port, an IP or a name. The probe connects here, sends the edge host name in SNI and Host and verifies the certificate against it: DNS on the memory server need not change, and a wrong address gets a TLS refusal, not the password. Outside a test installation — neither an internal address nor the address of a trusted proxy (access.trusted_proxies). With no address configured, neither the probe nor synthetic sign-in runs",
    ru: "Внешний слушатель общего прокси для зонда: адрес и порт, IP или имя. Зонд подключается сюда, а имя узла ребра передаёт в SNI и Host и сверяет сертификат по нему: DNS на сервере памяти менять не нужно, чужой адрес получит отказ TLS, а не пароль. Вне стенда — не внутренний адрес и не адрес доверенного прокси (access.trusted_proxies). Если адрес не задан, зонд и синтетический вход не запускаются",
  },
  probe_inner_hosts: {
    en: "Names that must not be served by the external listener of the shared proxy: internal names of the memory, the panel, the employee sign-in and other services (up to 20). The probe sends requests with these names in SNI and Host to the external address and expects the proxy's 404 with a marker, or a TLS refusal; one more name is a random one in the edge domain. Empty — the random name only",
    ru: "Имена, которых не должно быть на внешнем слушателе общего прокси: внутренние имена памяти, панели, входа сотрудников и других служб (до 20). Зонд шлёт на внешний адрес запросы с этими именами в SNI и Host и ждёт 404 прокси с маркером или отказ TLS; ещё одно имя — случайное в домене ребра. Пусто — только случайное имя",
  },
  probe_interval_min: {
    en: "How often the probe checks the external address, minutes (1–60)",
    ru: "Как часто зонд проверяет внешний адрес, минут (1–60)",
  },
  synthetic_login_enabled: {
    en: "Synthetic sign-in: the probe service signs in from outside with a service account and checks the whole sign-in path. The password and the code secret are in the service's key directory, not in the settings",
    ru: "Синтетический вход: служба зонда входит извне служебной учётной записью и проверяет весь путь входа. Пароль и секрет кода — в каталоге ключей службы, не в настройках",
  },
  synthetic_login_account: {
    en: "Service account of the synthetic sign-in (an e-mail address or a login); empty — no synthetic sign-in. A change needs a second signature in advanced, one signature with a high alert in basic",
    ru: "Служебная учётная запись синтетического входа (почта или логин); пусто — синтетический вход не идёт. Смена — в advanced со второй подписью, в basic одной подписью с высокой тревогой",
  },
  synthetic_login_interval_min: {
    en: "How often the synthetic sign-in runs, minutes (15–1440)",
    ru: "Как часто синтетический вход, минут (15–1440)",
  },
  geoip_db_path: {
    en: "Reserved path to a country and provider network database (a full path). This release reads the setting but does not open the database. Network alerts use IPv4 /16 and IPv6 /32 prefixes",
    ru: "Зарезервированный путь к базе стран и сетей провайдеров (полный путь). Эта версия читает настройку, но не открывает базу. Для тревог о сети используются префиксы IPv4 /16 и IPv6 /32",
  },
  login_enabled: {
    en: "Sign-in to the memory from the internet for those who switched “External access” on for themselves: the edge sign-in page checks the password in the directory through the check service inside. Off — no new sign-ins from outside; connections already issued work until they expire or are revoked. Switching it on needs a second signature",
    ru: "Вход в память из интернета для тех, кто сам включил себе «Доступ извне»: страница входа ребра проверяет пароль в каталоге через службу проверки внутри. Выключено — новых входов извне нет, выданные подключения работают до срока или отзыва. Включение — со второй подписью",
  },
  login_groups: {
    en: "Directory groups whose members may switch on “External access”: a DN or a group name, up to 50. Empty — nobody",
    ru: "Группы каталога, участникам которых можно включить «Доступ извне»: DN или имя группы, до 50. Пусто — никому",
  },
  deny_groups: {
    en: "Directory groups for which sign-in from outside is forbidden even if the person is in an allowed group: a DN or a name, up to 50",
    ru: "Группы каталога, которым вход извне запрещён, даже если человек есть в разрешённой группе: DN или имя, до 50",
  },
  deny_admin_count: {
    en: "Forbid sign-in from outside to accounts with the adminCount flag (privileged directory accounts)",
    ru: "Запретить вход извне учётным записям с признаком adminCount (привилегированные учётные записи каталога)",
  },
  decoy_guids: {
    en: "Decoy accounts (objectGUID, up to 10): any attempt to sign in with them from outside raises an alert, the password is not checked",
    ru: "Учётные записи-ловушки (objectGUID, до 10): любая попытка войти ими извне — тревога, пароль не проверяется",
  },
  login_domain: {
    en: "E-mail domain for a short login on the outside sign-in page: the person types the login without “@” and the memory appends “@domain”. Empty — the full e-mail address only",
    ru: "Домен почты для короткого логина на странице входа извне: человек вводит логин без «@», память дописывает «@домен». Пусто — только полный адрес почты",
  },
  optin_first_confirm: {
    en: "The first switching on of “External access”: from the office network or with a confirmation by support (office_or_support), or without this step (none)",
    ru: "Первое включение «Доступа извне»: из сети офиса или с подтверждением поддержкой (office_or_support) либо без этого шага (none)",
  },
  office_networks: {
    en: "Office networks (not VPN) from which the first switching on of “External access” passes without support: up to 50 networks, no wider than /16 for IPv4 and /48 for IPv6. Empty — through support only",
    ru: "Сети офиса (не VPN), из которых первое включение «Доступа извне» проходит без поддержки: до 50 сетей, не шире /16 для IPv4 и /48 для IPv6. Пусто — только через поддержку",
  },
  ad_lockout_threshold: {
    en: "Account lockout threshold of the directory (the number of wrong passwords). -1 — unknown: passwords from outside are not checked at all; 0 — no lockout; 1–999 — the threshold",
    ru: "Порог блокировки учётной записи в каталоге (число неверных паролей). -1 — неизвестен: пароли извне не проверяются вовсе; 0 — блокировки нет; 1–999 — порог",
  },
  ad_lockout_window_min: {
    en: "Window of the directory's bad-password counter, minutes (1–1440). -1 — unknown: passwords from outside are not checked",
    ru: "Окно счётчика неверных паролей каталога, минут (1–1440). -1 — неизвестно: пароли извне не проверяются",
  },
  ad_pdc: {
    en: "Primary domain controller (the PDC emulator): one of the addresses of ldap.servers (“Sign-in and LDAP”), by the same name or IP; the service touches no other address, and without a match passwords from outside are not checked. The bad-password counter is read from it. Empty — passwords from outside are not checked (pdc_unset); with the field empty the directory sweep goes through the controllers of “Sign-in and LDAP”",
    ru: "Главный контроллер домена (PDC-эмулятор): один из адресов ldap.servers («Вход и LDAP»), тем же именем или IP; другой адрес служба не трогает, пароли извне не проверяются. Счётчик неверных паролей читается с него. Пусто — пароли извне не проверяются (pdc_unset); обход каталога при пустом поле идёт по контроллерам из «Вход и LDAP»",
  },
  ad_state_max_age_hours: {
    en: "Maximum age of the directory's data about a person, hours (1–72): if it is older, the edge neither extends connections nor issues new ones",
    ru: "Предельный возраст сведений каталога о человеке, часов (1–72): старше — ребро не продлевает подключения и не выдаёт новые",
  },
  ad_sweep_min: {
    en: "How often everyone with “External access” on is checked against the directory, minutes (1–60): for those disabled or removed from the groups it is switched off",
    ru: "Как часто сверять с каталогом всех, у кого включён «Доступ извне», минут (1–60): выключенных и вышедших из групп — выключить",
  },
  ad_pso_visible: {
    en: "Your IT team confirmed that the directory service account can see password policies (PSOs) and their values. On — “no PSO visible for the person” means “no PSO assigned”; off — an invisible PSO remains possible, and sign-in from outside treats that as a risk",
    ru: "ИТ подтвердили, что служебной учётной записи каталога видны политики паролей (PSO) и их значения. Включено — «PSO у человека не видно» значит «PSO не назначена»; выключено — невидимая PSO остаётся возможной, и вход извне считает это риском",
  },
  badpwd_reserve_min: {
    en: "How many wrong passwords before the directory lockout are always left to the person for signing in from inside (2–10)",
    ru: "Сколько неверных паролей до блокировки в каталоге всегда оставлять человеку для входа изнутри (2–10)",
  },
  password_failures_per_window: {
    en: "Wrong passwords from outside per account within the window — at most (1–3)",
    ru: "Неверных паролей извне на учётную запись за окно — не больше (1–3)",
  },
  password_window_min: {
    en: "Window for counting wrong passwords from outside, minutes (15–1440); no shorter than the directory's window",
    ru: "Окно счёта неверных паролей извне, минут (15–1440); не короче окна каталога",
  },
  password_failures_per_day: {
    en: "Wrong passwords from outside per account in a day — at most (1–20); after that sign-in from outside is suspended for the account until the end of the day",
    ru: "Неверных паролей извне на учётную запись за сутки — не больше (1–20); дальше вход извне для неё приостановлен до конца суток",
  },
  team_link_failures_per_hour: {
    en: "Refused sign-ins through one team link in an hour — at most. 0 — counted from the number of people with access from outside: one for every five people, at least 20, at most 1000. 3–1000 — this number. Over it the link is paused for new sign-ins and the administrators are alerted",
    ru: "Отказов входа по одной ссылке команды за час — не больше. 0 — считается по числу людей с доступом извне: один на каждых пятерых, не меньше 20, не больше 1000. 3–1000 — это число. Сверх него новые входы по ссылке приостанавливаются, администраторам — оповещение",
  },
  team_link_failures_per_day: {
    en: "Refused sign-ins through one team link in a day — at most. 0 — counted from the number of people with access from outside: three times the number counted for an hour, at least 60, at most 3000. 3–10000 — this number. Over it the link is paused for new sign-ins and the administrators are alerted",
    ru: "Отказов входа по одной ссылке команды за сутки — не больше. 0 — считается по числу людей с доступом извне: втрое больше числа, посчитанного за час, не меньше 60, не больше 3000. 3–10000 — это число. Сверх него новые входы по ссылке приостанавливаются, администраторам — оповещение",
  },
  team_link_pause_min: {
    en: "How long an automatic pause of a team link lasts, minutes (5–1440): new sign-ins through it are refused, connections made through it keep working; an administrator may lift it earlier",
    ru: "Сколько длится автоматическая пауза ссылки команды, минут (5–1440): новые входы по ней отклоняются, сделанные через неё подключения работают; администратор может снять паузу раньше",
  },
  personal_links: {
    en: "Personal sign-in links: an employee may issue a personal link in the workplace. Off — employees connect their agents with the company links an administrator issued; links issued earlier keep working until they end by the usual rules or are revoked",
    ru: "Личные ссылки для входа: сотрудник может выпустить личную ссылку в рабочем месте. Выключено — сотрудники подключают агентов по ссылкам компании, которые выпустил администратор; выпущенные раньше ссылки работают, пока не закончатся по обычным правилам или не будут отозваны",
  },
  link_failures_before_freeze: {
    en: "Wrong passwords through a personal link since its last successful sign-in — at most (5–100); then the link is frozen until the person reissues it",
    ru: "Неверных паролей по личной ссылке с последнего успешного входа — не больше (5–100); затем ссылка замораживается, пока человек её не перевыпустит",
  },
  global_binds_per_min: {
    en: "Password checks in the directory from outside sign-ins per minute for the whole memory (5–600)",
    ru: "Проверок пароля в каталоге со входа извне за минуту на всю память (5–600)",
  },
  spray_alert_accounts_10min: {
    en: "“Password spraying” alert, upper bound: failed sign-ins from outside for this many different accounts within 10 minutes (1–10000); the threshold in force is the share of the access group set below (at least 3), never above this",
    ru: "Тревога «перебор паролей по многим людям», верхняя граница: неудачные входы извне по стольким разным учётным записям за 10 минут (1–10000); действующий порог — доля группы доступа из настройки ниже (не меньше 3), но не выше этого",
  },
  spray_pause_accounts_10min: {
    en: "Automatic pause of sign-in from outside, upper bound: failed sign-ins for this many different accounts within 10 minutes (1–10000, no less than the alert threshold); the threshold in force is the share of the access group set below (at least 5), never above this",
    ru: "Автопауза входа извне, верхняя граница: неудачные входы по стольким разным учётным записям за 10 минут (1–10000, не меньше порога тревоги); действующий порог — доля группы доступа из настройки ниже (не меньше 5), но не выше этого",
  },
  spray_alert_group_percent: {
    en: "“Password spraying” alert as a share of the access group, % (1–100): failed sign-ins from outside for more different accounts than this share of the people with access from outside (rounded up, at least 3) within 10 minutes raise the alert",
    ru: "Тревога «перебор паролей по многим людям» как доля группы доступа, % (1–100): неудачные входы извне по большему числу разных учётных записей, чем эта доля людей с доступом извне (с округлением вверх, не меньше 3), за 10 минут поднимают тревогу",
  },
  spray_pause_group_percent: {
    en: "Automatic pause as a share of the access group, % (1–100, no less than the alert share): failed sign-ins for more different accounts than this share of the people with access from outside (rounded up, at least 5) within 10 minutes pause sign-in from outside",
    ru: "Автопауза как доля группы доступа, % (1–100, не меньше доли тревоги): неудачные входы по большему числу разных учётных записей, чем эта доля людей с доступом извне (с округлением вверх, не меньше 5), за 10 минут приостанавливают вход извне",
  },
  spray_auto_pause: {
    en: "Suspend sign-in from outside for 15 minutes when failed sign-ins for different people exceed the automatic pause threshold",
    ru: "Приостанавливать вход извне на 15 минут, когда неудачных входов по разным людям больше порога автопаузы",
  },
  login_step_floor_ms: {
    en: "Shortest answer time of an outside sign-in step, ms (500–10000): a right and a wrong password take equally long to answer",
    ru: "Наименьшее время ответа шага входа извне, мс (500–10000): верный и неверный пароль отвечают одинаково долго",
  },
  login_check_timeout_sec: {
    en: "How long the outside sign-in page waits for the password check, seconds (2–20); longer — “try again later”",
    ru: "Сколько странице входа извне ждать проверки пароля, секунд (2–20); дольше — «попробуйте позже»",
  },
  check_unhealthy_queue: {
    en: "How many sign-in checks may wait in the queue (10–200); above that, sign-in from outside temporarily answers “try again later”",
    ru: "Сколько проверок входа может ждать в очереди (10–200); больше — вход извне временно отвечает «попробуйте позже»",
  },
  login_ip_limits: {
    en: "Limits of the outside sign-in page by address and login: failures per 15 minutes, sign-ins per hour, sign-in steps per 15 minutes, token exchanges and authorisation requests per minute (1–10000); nat_multiplier — how many times higher the limits are for the company's shared addresses (1–100)",
    ru: "Пределы страницы входа извне по адресу и логину: неудач за 15 минут, входов за час, шагов входа за 15 минут, обменов токена и запросов авторизации в минуту (1–10000); nat_multiplier — во сколько раз выше пределы для общих адресов компании (1–100)",
  },
  nat_cidrs: {
    en: "Shared addresses of the company on the internet (NAT), up to 50 networks no wider than /16 for IPv4 and /48 for IPv6: for them the per-address limits are nat_multiplier times higher",
    ru: "Общие адреса компании в интернете (NAT), до 50 сетей не шире /16 для IPv4 и /48 для IPv6: для них пределы по адресу выше в nat_multiplier раз",
  },
  mfa_mode: {
    en: "Second factor at sign-in from outside: off — not asked, optional — for those who set it up, required — for everyone. No lower than the limit in the anchors",
    ru: "Второй фактор при входе извне: off — не спрашивается, optional — у кого настроен, required — у всех. Не ниже предела из якорей",
  },
  access_token_min: {
    en: "Lifetime of the access token of an outside connection, minutes (5–60)",
    ru: "Срок токена доступа подключения извне, минут (5–60)",
  },
  connection_idle_days: {
    en: "An outside connection expires after this many days without use (1–90)",
    ru: "Подключение извне гаснет после стольких дней без использования (1–90)",
  },
  connection_max_days: {
    en: "Maximum lifetime of an outside connection, days (1–90): after that the program is connected again",
    ru: "Предельный срок подключения извне, дней (1–90): потом программу подключают заново",
  },
  max_active_connections: {
    en: "Outside connections per person (1–20): an extra one pushes out the oldest",
    ru: "Подключений извне у одного человека (1–20): лишнее вытесняет самое старое",
  },
  login_session_hours: {
    en: "Outside sign-in session with a second factor, hours (1–24)",
    ru: "Сессия входа извне со вторым фактором, часов (1–24)",
  },
  login_session_hours_no_mfa: {
    en: "Outside sign-in session without a second factor, hours (1–12)",
    ru: "Сессия входа извне без второго фактора, часов (1–12)",
  },
  grant_ttl_min: {
    en: "Lifetime of a connection grant from consent to the issue of the token, minutes (1–30)",
    ru: "Срок разрешения на подключение от согласия до выдачи токена, минут (1–30)",
  },
  refresh_reuse_grace_sec: {
    en: "Window in which a repeated use of a connection's refresh token is accepted without consequences, seconds (0–60)",
    ru: "Окно, в которое повтор ключа обновления подключения принимается без последствий, секунд (0–60)",
  },
  refresh_reuse_action: {
    en: "What to do when a refresh token is reused outside the window: revoke_connection — disconnect the connection; reject_only — only refuse and warn the person",
    ru: "Что делать при повторе ключа обновления вне окна: revoke_connection — отключить подключение; reject_only — только отказать и предупредить человека",
  },
  account_page_enabled: {
    en: "The “My connections” page on the edge: people see and disconnect their outside connections without entering the company network",
    ru: "Страница «Мои подключения» на ребре: человек видит и отключает свои подключения извне, не заходя в сеть компании",
  },
  disabled_clients: {
    en: "Disabled programs (client_id from the anchors): their outside connections are revoked and new ones are not issued",
    ru: "Выключенные программы (client_id из якорей): их подключения извне отзываются, новые не выдаются",
  },
  mfa_provider: {
    en: "Kind of the second factor: totp — an authenticator app with codes on the phone. A change needs a second signature",
    ru: "Вид второго фактора: totp — приложение с кодами на телефоне. Смена — со второй подписью",
  },
  mfa_required_grace_days: {
    en: "When the second factor becomes mandatory, connections without it keep working for this many days (0–60), then a new sign-in with a code is needed. Raising it needs a second signature",
    ru: "Когда второй фактор становится обязательным, подключения без него работают ещё столько дней (0–60), потом нужен новый вход с кодом. Увеличение — со второй подписью",
  },
  code_failures_per_window: {
    en: "Wrong second-factor codes per person within the window — at most (1–20); after that sign-in by code is locked. Raising it needs a second signature",
    ru: "Неверных кодов второго фактора у человека за окно — не больше (1–20); дальше вход по коду заперт. Увеличение — со второй подписью",
  },
  code_failures_per_day: {
    en: "Wrong second-factor codes per person in a day — at most (5–100). Raising it needs a second signature",
    ru: "Неверных кодов второго фактора у человека за сутки — не больше (5–100). Увеличение — со второй подписью",
  },
  code_failures_window_min: {
    en: "Window for counting wrong codes, minutes (5–120). Lowering it needs a second signature",
    ru: "Окно счёта неверных кодов, минут (5–120). Уменьшение — со второй подписью",
  },
  code_lock_min: {
    en: "For how long sign-in by code is locked after wrong codes, minutes (15–1440); the person gets an e-mail. Lowering it needs a second signature",
    ru: "На сколько запирать вход по коду после неверных кодов, минут (15–1440); человеку уходит письмо. Уменьшение — со второй подписью",
  },
  mfa_fresh_login_min: {
    en: "The second factor can be set up or replaced only after a fresh sign-in to the workspace: no more than this many minutes ago (2–60). Raising it needs a second signature",
    ru: "Настроить или заменить второй фактор можно только после свежего входа в рабочее место: не раньше стольких минут назад (2–60). Увеличение — со второй подписью",
  },
  mfa_pending_ttl_min: {
    en: "How long to wait for the first code when the second factor is set up, minutes (5–60); after that the set-up starts again. Raising it needs a second signature",
    ru: "Сколько ждать первого кода при настройке второго фактора, минут (5–60); потом настройку начинают заново. Увеличение — со второй подписью",
  },
  mfa_issuer_label: {
    en: "Name of the line of the code for agents in the authenticator app (1–40 characters, no colon); used as typed. Empty — the name of the system (locale.product_name, else the software’s name) followed by “(agents)”, for example “Prisma Memory (agents)”; a name too long for the mark is used alone. Only lines set up after a change carry the new name: lines already in people’s apps keep theirs and go on working",
    ru: "Название строки кода для агентов в приложении для кодов (1–40 знаков, без двоеточия); берётся как написано. Пусто — название системы (locale.product_name, а если оно пусто — название программы) с пометкой «(agents)», например «Prisma Memory (agents)»; если для пометки не хватает места — название без неё. Новое название получают только строки, настроенные после изменения: строки, уже добавленные в приложения, сохраняют своё и продолжают работать",
  },
  recovery_low_threshold: {
    en: "Remind the person when this many recovery codes or fewer are left (0–5; 0 — no reminder)",
    ru: "Напоминать человеку, когда кодов восстановления осталось не больше стольких (0–5; 0 — не напоминать)",
  },
  c2_enabled: {
    en: "Writing from outside: agents connected from outside may save, upload, close, delete and correct records, within the actions allowed in edge.c2_actions. An administrator switches it on with a personal session, and only when every readiness condition of writing from outside holds",
    ru: "Запись снаружи: агенты, подключённые снаружи, могут сохранять, загружать, закрывать, удалять и исправлять записи в пределах действий из edge.c2_actions. Включает администратор личной сессией и только когда выполнены все условия готовности записи снаружи",
  },
  c2_actions: {
    en: "Actions allowed to agents connected from outside: note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members (at most 11). Empty — nothing is written from outside. Changed by an administrator with a personal session",
    ru: "Действия, разрешённые агентам, подключённым снаружи: note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members (не больше 11). Пусто — снаружи ничего не записывается. Меняет администратор личной сессией",
  },
  c2_pause: {
    en: "Pause thresholds of writing from outside, per person: deletes_per_hour, deletes_per_day, changes_per_hour, changes_per_day (1–100000 each). A call that would cross one is not run, and the person's access from outside is paused until an administrator resumes it",
    ru: "Пороги паузы записи снаружи, на человека: deletes_per_hour, deletes_per_day, changes_per_hour, changes_per_day (каждый 1–100000). Вызов, который перешёл бы порог, не выполняется, а доступ человека снаружи ставится на паузу, пока администратор её не снимет",
  },
  calls_wait_sec: {
    en: "How long the edge waits for the answer to a call from outside, seconds (5–50); a call not answered in time gives its outcome through memory_status",
    ru: "Сколько ребро ждёт ответа на вызов снаружи, секунд (5–50); исход вызова, на который не успели ответить, узнают через memory_status",
  },
  calls_body_max_mib: {
    en: "Largest file sent inside a call from outside, MiB (1–50); a larger file goes through an upload link",
    ru: "Наибольший файл, который передаётся внутри вызова снаружи, МиБ (1–50); файл больше идёт через ссылку загрузки",
  },
  calls_upload_link_sec: {
    en: "How long an upload link of a call from outside is valid, seconds (60–900)",
    ru: "Сколько действует ссылка загрузки вызова снаружи, секунд (60–900)",
  },
  agents_admit_default: {
    en: "Without a directory (the edge anchors say the memory checks the password itself): every active account may sign in from outside with its password for agents. Off — an administrator admits each person in the panel. No effect in an installation with a directory. Changed by an administrator with a personal session",
    ru: "Без каталога (якоря ребра говорят, что пароль проверяет сама память): каждая действующая учётная запись может входить снаружи со своим паролем для агентов. Выключено — администратор допускает каждого человека в панели. В установке с каталогом не действует. Меняет администратор личной сессией",
  },
  agents_idle_days: {
    en: "Without a directory: sign-in from outside rests after this many days without a sign-in to the workspace (1–365) and comes back after the next one. 0 — off. Changed by an administrator with a personal session",
    ru: "Без каталога: вход снаружи засыпает после стольких дней без входа в рабочее место (1–365) и возвращается после следующего входа. 0 — выключено. Меняет администратор личной сессией",
  },
  record_link_base: {
    en: "The address of the workplace that agents connected from outside use for links to records: a record's page is this address followed by the record's path. One plain https address without a slash at the end, user name, query or fragment (https://memory.example.com). The value is sent to the external server and given to every agent connected from outside. Empty — agents outside cite the path only",
    ru: "Адрес рабочего места, по которому агенты, подключённые снаружи, дают ссылки на записи: страница записи — этот адрес, за которым идёт путь записи. Один простой адрес https без косой черты в конце, имени пользователя, запроса и фрагмента (https://memory.example.com). Значение уходит на внешний сервер и передаётся каждому агенту, подключённому снаружи. Пусто — агенты снаружи называют только путь",
  },
  search_semantic: {
    en: "Search by meaning for agents connected from outside. The query of such an agent goes, sealed, to the internal server, is written to its journal as any search is and is sent as text of the open class to the embeddings model and, when one is set up, to the reranker with the passages of the open records it orders; the external server gets back record ids and scores only. Off — search from outside runs by words. Writing from outside is not needed for it",
    ru: "Поиск по смыслу для агентов, подключённых снаружи. Запрос такого агента уходит запечатанным на внутренний сервер, записывается в его журнал, как любой поиск, и отправляется как текст открытого класса модели эмбеддингов и, если он настроен, реранкеру вместе с фрагментами открытых записей, которые он упорядочивает; внешний сервер получает обратно только номера записей и оценки. Выключено — поиск снаружи идёт по словам. Запись снаружи для этого не нужна",
  },
  meeting_statuses: {
    en: "Participant statuses for agents connected from outside: an uploaded meeting, or a check with check_only, tells whether each named participant is a person of the memory (resolved), is only in the directory (in_directory) or was not found (not_found). Up to 300 participants a person a day. Off — an agent outside gets the names as written. Changed by an administrator with a personal session",
    ru: "Статусы участников для агентов, подключённых снаружи: загруженная встреча или проверка с check_only говорит про каждого названного участника, человек ли это памяти (resolved), есть ли он только в каталоге (in_directory) или не найден (not_found). До 300 участников на человека в день. Выключено — агент снаружи получает имена как написаны. Меняет администратор личной сессией",
  },
});
