// What a person does next when the installer on the server could not open a switch of the external access
// (POST /cli/edge, admin-plane/edge-open.ts): one sentence per reason code. The answer of the route is English; the
// other languages are here for every other place that shows these reasons.
import { defineMessages } from "./define.ts";

export const EDGE_OPEN = defineMessages("gateway.edge-open", {
  runModeUser: {
    en: "Some services have not yet reported that they run in their containers: this clears by itself within a few minutes of a start, so wait and run the command again; if it stays, check that every service of the installation is running",
    ru: "Часть служб ещё не сообщила, что работает в своих контейнерах: через несколько минут после запуска это проходит само, подождите и повторите команду; если не прошло, проверьте, что запущены все службы установки",
  },
  anchorsUnknown: {
    en: "The services have not yet confirmed the current trust anchors: this clears by itself within a few minutes of a start, so wait and run the command again; if it stays, check that the anchors are installed on both servers",
    ru: "Службы ещё не подтвердили действующие якоря доверия: через несколько минут после запуска это проходит само, подождите и повторите команду; если не прошло, проверьте, что якоря установлены на обоих серверах",
  },
  reconcileDirty: {
    en: "The last comparison of the external server with the internal one did not end clean. The page “Edge export” of the admin panel shows the extra and the missing records and a canary that was found; when it shows none of these, the comparison itself could not be carried out to its end: check that the external server and the link services run",
    ru: "Последняя сверка внешнего сервера с внутренним не закончилась чисто. Страница «Экспорт на ребро» в панели администратора показывает лишние и недостающие записи и найденную приманку; если там нет ни того, ни другого, саму сверку не удалось довести до конца: проверьте, что работают внешний сервер и службы связи с ним",
  },
  settingLdapChannel: {
    en: "The connection to the company directory is not encrypted in a way this security mode allows: set up an encrypted directory connection in the admin panel",
    ru: "Соединение с каталогом компании не зашифровано так, как допускает этот режим безопасности: настройте зашифрованное соединение с каталогом в панели администратора",
  },
  settingLockoutThreshold: {
    en: "The number of wrong passwords after which the company directory locks an account is not entered: enter it in the admin panel, in the section on sign-in from outside",
    ru: "Не указано, после скольких неверных паролей каталог компании блокирует учётную запись: укажите это в настройках входа извне в панели администратора",
  },
  settingLockoutWindow: {
    en: "The time in which the company directory counts wrong passwords is not entered: enter it in the admin panel, in the section on sign-in from outside",
    ru: "Не указано, за какое время каталог компании считает неверные пароли: укажите это в настройках входа извне в панели администратора",
  },
  settingPdc: {
    en: "The main domain controller is not entered, or it is not one of the directory servers: enter it in the admin panel, in the section on sign-in from outside",
    ru: "Главный контроллер домена не указан или не входит в число серверов каталога: укажите его в настройках входа извне в панели администратора",
  },
  settingSprayAutoPause: {
    en: "The automatic pause of sign-in when passwords are being guessed is off: turn it on in the admin panel, in the section on sign-in from outside",
    ru: "Автоматическая пауза входа при подборе паролей выключена: включите её в настройках входа извне в панели администратора",
  },
  settingDenyAdminCount: {
    en: "Directory administrator accounts are not kept from signing in from outside: turn this protection on in the admin panel, in the section on sign-in from outside",
    ru: "Учётным записям администраторов каталога не запрещён вход извне: включите эту защиту в настройках входа извне в панели администратора",
  },
  settingLoginGroups: {
    en: "No directory group may sign in from outside yet: choose the groups whose members may in the admin panel, in the section on sign-in from outside",
    ru: "Ни одной группе каталога ещё не разрешён вход извне: выберите группы, чьим участникам он разрешён, в настройках входа извне в панели администратора",
  },
  settingAdminSso: {
    en: "Administrators do not sign in to the admin panel through single sign-on yet: set up single sign-on for administrators first",
    ru: "Администраторы ещё не входят в панель администратора через единый вход: сначала настройте единый вход для администраторов",
  },
  settingC2LoginExport: {
    en: "Writing from outside needs both the export of open records and sign-in from outside to be on: open those first",
    ru: "Для записи извне должны быть включены и выгрузка открытых записей, и вход извне: сначала откройте их",
  },
  settingC2QuotaEnforce: {
    en: "The request limits for agents from outside only watch and stop nothing yet: set them to stop requests over the limit in the admin panel, in the section on external access",
    ru: "Ограничения запросов агентов извне пока только наблюдают и ничего не останавливают: включите их применение в настройках доступа извне в панели администратора",
  },
  settingC2Actions: {
    en: "No kind of writing from outside is allowed yet: choose what agents may write in the admin panel, in the section on writing from outside",
    ru: "Ни один вид записи извне ещё не разрешён: выберите, что агентам можно записывать, в настройках записи извне в панели администратора",
  },
  settingC2Pause: {
    en: "The thresholds that pause writing from outside after many deletions or changes are not all entered: enter them in the admin panel, in the section on writing from outside",
    ru: "Заданы не все пороги, после которых запись извне приостанавливается из-за множества удалений или изменений: укажите их в настройках записи извне в панели администратора",
  },
  alertMailStale: {
    en: "Alert e-mail has not reached an administrator in the last 7 days: set up e-mail in the admin panel and send a test alert",
    ru: "Письма о тревогах не доходили до администратора последние 7 дней: настройте почту в панели администратора и отправьте пробную тревогу",
  },
  authcheckNotReady: {
    en: "The service that checks passwords for sign-in from outside has not confirmed that it is ready: it reports within a few minutes of a start, so wait and run the command again; if it stays, check its connection to the company directory",
    ru: "Служба, которая проверяет пароли при входе извне, не подтвердила готовность: она сообщает о себе через несколько минут после запуска, подождите и повторите команду; если не прошло, проверьте её соединение с каталогом компании",
  },
  authcheckNoDirectory: {
    en: "Sign-in from outside checks passwords against the company directory, and none is connected: connect the company directory in the admin panel first",
    ru: "Вход извне проверяет пароли по каталогу компании, а каталог не подключён: сначала подключите каталог компании в панели администратора",
  },
  authcheckNotReadyAgents: {
    en: "The service that checks the passwords for agents has not confirmed that it is ready: it reports within a few minutes of a start, so wait and run the command again; no company directory is needed",
    ru: "Служба, которая проверяет пароли для агентов, не подтвердила готовность: она сообщает о себе через несколько минут после запуска, подождите и повторите команду; каталог компании не нужен",
  },
  adminListener: {
    en: "The administrator part of the gateway is not on a socket of its own: install the internal server with its separate administrator socket, as the installation guide says",
    ru: "Административная часть шлюза не вынесена на собственный сокет: установите внутренний сервер с отдельным сокетом администратора, как сказано в руководстве по установке",
  },
  callexecNotReady: {
    en: "The service that carries out writing from outside has not reported that it is ready: wait a few minutes and run the command again; if it stays, check that it is running and has its keys",
    ru: "Служба, которая выполняет запись извне, не сообщила о готовности: подождите несколько минут и повторите команду; если не прошло, проверьте, что она запущена и у неё есть ключи",
  },
  callsListener: {
    en: "The gateway has not opened the channel through which writing from outside arrives: check the installation of the internal server and restart the gateway",
    ru: "Шлюз не открыл канал, по которому приходит запись извне: проверьте установку внутреннего сервера и перезапустите шлюз",
  },
  profileUnconfirmed: {
    en: "Some settings of external access are weaker than the product's defaults: an administrator confirms them on the readiness page of the admin panel, then run the command again",
    ru: "Часть настроек доступа извне слабее значений продукта по умолчанию: администратор подтверждает их на странице готовности в панели администратора, затем повторите команду",
  },
  writingInPanel: {
    en: "The command opens writing from outside by itself only once, and only where nobody has decided about it yet, so here it stays as it is: an administrator turns it on or off in the admin panel, on the “External access” page, tab “Calls from outside”",
    ru: "Команда сама открывает запись извне только один раз и только там, где о ней ещё никто не решал, поэтому здесь она остаётся как есть: администратор включает или выключает её в панели администратора, на странице «Доступ извне», вкладка «Вызовы извне»",
  },
  writingInPanelDetail: {
    en: "Writing from outside was decided or opened before on this installation: a mark of the decision, allowed actions or the switch",
    ru: "О записи извне на этой установке уже решали или её уже открывали: есть отметка решения, разрешённые действия или включённый переключатель",
  },
  badBody: {
    en: "The body is a JSON object with exactly the field state = \"on\", and optionally dry_run = true. Nothing was changed",
    ru: "Тело запроса — объект JSON ровно с полем state = \"on\" и, по желанию, dry_run = true. Ничего не изменено",
  },
  needsPerson: {
    en: "This installation's own rules ask for a person to open the external access (the security mode is not basic, so a second signature is required): an administrator opens it in the admin panel. Nothing was changed",
    ru: "Правила этой установки требуют, чтобы доступ извне открыл человек (режим безопасности не basic, поэтому нужна вторая подпись): администратор открывает его в панели администратора. Ничего не изменено",
  },
  needsPersonRace: {
    en: "A setting changed while the command ran: run the command again; if this repeats, an administrator opens the external access in the admin panel. Nothing was changed",
    ru: "Пока работала команда, изменилась настройка: повторите команду; если это повторяется, администратор открывает доступ извне в панели администратора. Ничего не изменено",
  },
});
