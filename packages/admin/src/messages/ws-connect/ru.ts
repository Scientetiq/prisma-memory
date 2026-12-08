import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  connectionIdIsMissing: "Нет идентификатора подключения",
  connectionWasNotDisconnected: (value0: string | number | null | undefined): string => `Подключение не отключено: ${value0}`,
  disconnectedTheAgentSNextRequest: "Подключение отключено: следующий запрос агента будет отклонён",
};

export const copyButtonText: Messages<typeof en.copyButtonText> = {
  copied: "Скопировано",
  copied2: (value0: string | number | null | undefined): string => `Скопировано: ${value0}`,
  couldNotCopySelectTheText: "Не удалось скопировать — выделите текст в окне и скопируйте вручную.",
};

export const liveLineText: Messages<typeof en.liveLineText> = {
  isConnected: "{value0} подключён",
  check: "Проверить",
};

export const pageText: Messages<typeof en.pageText> = {
  connectAnAgent: "Подключить агента",
};

export const stepText: Messages<typeof en.stepText> = {
  step: "Шаг {value0}. ",
};

export const outsideText: Messages<typeof en.outsideText> = {
  lead: "Ваш агент читает только открытые записи. Закрытые записи читаете только вы, здесь, в рабочем месте.",
  leadWriting: "Ваш агент читает только открытые записи и может сохранять в память. Закрытые записи читаете только вы, здесь, в рабочем месте.",
  notOpen: "Подключать агентов пока нельзя. Это открывает администратор.",
  orgTitle: "Коннектор вашей организации",
  claudeTeam: "Claude (тарифы Team и Enterprise)",
  orgOpenClaude: "Откройте список коннекторов в Claude (в нынешних версиях: Customize → Connectors).",
  orgOpen: (title: string): string => `Откройте список коннекторов в ${title}.`,
  orgFind: (name: string): string => `Найдите «${name}» и нажмите Connect.`,
  signInPlain: "Войдите на открывшейся странице: рабочая почта и ваш пароль.",
  signInCode: "Войдите на открывшейся странице: рабочая почта, затем код из приложения на телефоне, затем ваш пароль.",
  signInNoFactor: "Войдите на открывшейся странице: рабочая почта; когда спросят код, выберите, что второй фактор у вас не настроен; затем ваш пароль.",
  otherTitle: "Любой другой агент",
  chooseTitle: "Выберите своего агента",
  agent: "Агент",
  noneSetUp: "Администратор пока не настроил подключение.",
  notSetUp: (titles: string): string => `Ещё не настроено: ${titles}. Обратитесь к администратору.`,
  guideMissing: "Шаги для этого агента сейчас не удалось показать. Обновите страницу. Если это повторяется, сообщите администратору.",
  sayTitle: "Скажите это агенту",
  sayLead: "Скопируйте фразу и отправьте её агенту в чат. В ней всё, что агенту нужно.",
  copySentence: "Скопировать фразу",
  sentenceFor: (title: string): string => `Фраза для ${title}`,
  agentSentence: (url: string, clientId: string): string => `Подключи этот MCP-сервер с авторизацией в браузере (OAuth): ${url} — client ID: ${clientId}, секрета клиента нет.`,
  approveTitle: "Разрешите и войдите",
  approveLead: "Агент может попросить разрешения добавить сервер — разрешите. Затем откроется окно браузера.",
  askTitle: "Спросите агента: что ты видишь в памяти?",
  askLead: "Агент ответит, что нашёл. Строка ниже изменится, как только агент подключится.",
  manual: "Настроить вручную",
  manualLead: "Если удобнее, выполните их в терминале сами, одну за другой:",
  commandsFor: (title: string): string => `Команды для ${title}`,
  cursorTitle: "Добавьте память в Cursor",
  cursorLead: "Откройте в Cursor список MCP-серверов (в нынешних версиях: Cursor Settings → Tools & MCP → New MCP Server). Откроется файл mcp.json: добавьте в него этот сервер и сохраните.",
  vscodeTitle: "Добавьте память в VS Code",
  vscodeLead: "Откройте в VS Code настройки MCP (в нынешних версиях: команда «MCP: Open User Configuration»). Добавьте в файл этот сервер и сохраните.",
  snippetNote: "Если в файле уже есть другие серверы, добавьте рядом с ними только эту запись.",
  settingsFor: (title: string): string => `Настройки для ${title}`,
  editorSignInTitle: "Войдите",
  editorSignInLead: "Агент покажет, что серверу нужен вход: нажмите Connect (или Sign in) рядом с ним. Откроется окно браузера.",
  clicksTitle: (title: string): string => `Добавьте коннектор в ${title}`,
  clicksOpenChatgpt: "Откройте место, где ChatGPT добавляет коннекторы (в нынешних версиях: Plugins → Add → Add custom MCP server), и дайте новому понятное вам название.",
  clicksOpenClaude: "Откройте список коннекторов в Claude (в нынешних версиях: Customize → Connectors → Add custom connector) и дайте новому понятное вам название.",
  clicksOpen: (title: string): string => `Откройте место, где ${title} добавляет коннекторы (оно может называться «custom connector» или «MCP server»), и дайте новому понятное вам название.`,
  addressTitle: "Вставьте адрес",
  addressLead: "В поле адреса сервера (оно может называться Server URL) вставьте:",
  addressFor: (title: string): string => `Адрес для ${title}`,
  clientIdTitle: "Настройте вход",
  clientIdLead: "Выберите вход через OAuth. В настройках входа (клиента OAuth) коннектора вставьте этот идентификатор клиента, а секрет клиента оставьте пустым:",
  clientIdLeadClaude: "В поле “Sign-in method” выберите “OAuth”. В поле “OAuth client” выберите “Your own OAuth client” — это обязательно: при другом выборе Claude не сможет войти. Вставьте это в поле “Client ID”, а “Client secret” оставьте пустым:",
  claudeFormLabel: (clientId: string): string => `Заполненная форма коннектора в Claude: в “Sign-in method” выбрано “OAuth”; в “OAuth client” — обязательное “Your own OAuth client”; в “Client ID” — ${clientId}; “Client secret” пуст.`,
  claudeFormCaption: "Так выглядит заполненная форма.",
  clientIdFor: (title: string): string => `Идентификатор клиента для ${title}`,
  connectTitle: "Сохраните и подключите",
  connectLead: "Сохраните коннектор (подтвердите, если спросят), затем нажмите Connect. Откроется окно браузера.",
  paragraphTitle: (title: string): string => `Добавьте память в ${title}`,
  paragraphLead: "Добавьте удалённый MCP-сервер с транспортом Streamable HTTP и адресом ниже. Если агент спросит идентификатор клиента, укажите тот, что ниже, а секрет клиента оставьте пустым. Когда агент попросит войти, откроется окно браузера.",
  yourConnections: "Ваши подключения",
  apTitle: "Ваш вход для агентов",
  apLead: "Когда агент попросит вас войти в память, используйте этот логин и этот пароль.",
  apLogin: "Логин",
  apLoginNote: "Введите его в поле почты на странице входа.",
  apCopyLogin: "Скопировать логин",
  apPassword: "Пароль для агентов",
  apHidden: "Скрыт",
  apShow: "Показать",
  apShowing: "Показываем…",
  apHide: "Скрыть",
  apCopyPassword: "Скопировать пароль",
  apMadeAt: "Создан {value1}.",
  apNotMadeYet: "Ещё не создан: первое нажатие «Показать» создаст его.",
  apOnlyHere: "Используйте его только там, где агент просит вас войти в память. В рабочее место по нему не войти, а ваш рабочий пароль на той странице никогда не спрашивают.",
  apRenew: "Создать новый пароль",
  apRenewing: "Создаём новый пароль…",
  apRenewQuestion: "Создать новый пароль для агентов?",
  apRenewChange: "Старый пароль сразу перестанет действовать, и ваши агенты попросят вас войти снова.",
  apDisconnected: (n: number): string => `Отключено: ${n}`,
  apFresh: "Пароль для агентов показывается только вскоре после входа. Войдите снова и вернитесь на эту страницу.",
  apTooMany: "Сейчас слишком много попыток. Повторите через несколько минут.",
  apNotShown: "Сейчас не удалось показать пароль. Повторите через минуту.",
  apUnknown: "Сейчас не удалось прочитать ваш вход для агентов. Обновите страницу через минуту.",
  apNoKeyring: "Пароль для агентов сейчас нельзя показать или создать: в памяти нет ключа, которым защищены сохранённые пароли. Обратитесь к администратору.",
  apUnreadable: "Ваш пароль для агентов больше не читается. Создайте новый пароль, а если это повторится, обратитесь к администратору.",
  signInAgents: "Войдите на открывшейся странице: ваш логин (выше) в поле почты, затем код из приложения на телефоне, затем пароль для агентов с этой страницы.",
};

export const notSetUpText: Messages<typeof en.notSetUpText> = {
  heading: "Подключение агентов ещё не настроено",
  text: (product: string): string => `${product}: агенты подключаются через внешнюю часть, а у этой установки её пока нет. Обратитесь к администратору.`,
  admin: "Сначала установите внешнюю часть: руководство по установке, раздел «Внешний сервер» (один сервер или два).",
};
