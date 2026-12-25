// Descriptions of the locale.* settings (language and time zone of the installation, the name of the system), as the
// settings listing shows them: the key of an entry is the settings key. Read through settingDescription (../setting-description.ts). The texts are literal: braces in
// them are examples of values, never parameters.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.settings-locale", {
  mcp_language: {
    en: "Language of everything agents and programs with a personal, service or extended key or an agent connection read: tool names and descriptions, connection instructions, resources and prompts over MCP, and the server’s answers and refusals over MCP and the REST API alike. The system key reads the language of the installation. en — English, ru — Russian. Tool identifiers and schemas are the same in both languages; agents see the change within 5 minutes or after their session restarts",
    ru: "Язык всего, что читают агенты и программы с личным, служебным или расширенным ключом или подключением агента: названия и описания инструментов, инструкции подключения, ресурсы и промпты по MCP, а также ответы и отказы сервера — и по MCP, и через REST API. Системный ключ читает язык установки. en — английский, ru — русский. Имена инструментов и схемы на обоих языках одни и те же; агенты увидят смену в течение 5 минут или после перезапуска сессии",
  },
  language: {
    en: "Language of the installation: e-mails, alerts, the admin panel and other texts people see, unless a request or a person’s own choice asks for another one. en — English, ru — Russian, de — German, es — Spanish, fr — French. The language of what agents see over MCP is set separately, by locale.mcp_language. While the memory holds no passages and search.fts_configs is empty, it also chooses the language of keyword search",
    ru: "Язык установки: письма, оповещения, панель администратора и другие тексты, которые видят люди, если запрос или собственный выбор человека не просит другой язык. en — английский, ru — русский, de — немецкий, es — испанский, fr — французский. Язык того, что агенты видят через MCP, задаётся отдельно — locale.mcp_language. Пока в памяти нет пассажей и search.fts_configs пуста, этот язык определяет и язык поиска по словам",
  },
  languages: {
    en: "Interface languages offered in the language switch and accepted from a browser: a list of language codes such as [\"en\", \"de\", \"fr\"]. English and the language of the installation (locale.language) are always offered. An empty list offers every language of the product. A person whose chosen language is no longer offered sees the language of the installation",
    ru: "Языки интерфейса, которые предлагает переключатель языка и которые принимаются от браузера: список кодов языков, например [\"en\", \"de\", \"fr\"]. Английский и язык установки (locale.language) предлагаются всегда. Пустой список — все языки продукта. Тот, чей выбранный язык больше не предлагается, видит язык установки",
  },
  product_name: {
    en: "Name of the system as people see it: the title and the header of the workplace and the admin panel, e-mail subjects and texts (the e-mails of external access and sign-in included), the sender name of e-mails while smtp.from_name is empty, the labels in authenticator apps and on security keys of administrators, and, followed by “(agents)”, the name of the line of the code for agents in authenticator apps while edge.mfa_issuer_label is empty. One line of at most 40 characters, without < > \" or :. Empty — the software’s name, Prisma Memory. What agents see over MCP keeps the software’s name; the pages of the external server show no name of the system",
    ru: "Название системы, каким его видят люди: заголовок и шапка рабочего места и панели администратора, темы и тексты писем (в том числе писем внешнего доступа и входа), имя отправителя писем, пока smtp.from_name пуст, подписи в приложениях-аутентификаторах и на ключах безопасности администраторов и, с пометкой «(agents)», название строки кода для агентов в приложениях для кодов, пока edge.mfa_issuer_label пуст. Одна строка не длиннее 40 символов, без < > \" и :. Пусто — название программы, Prisma Memory. То, что агенты видят по MCP, сохраняет название программы; на страницах внешнего сервера названия системы нет",
  },
  timezone: {
    en: "Time zone of the installation (an IANA name such as UTC, Europe/Berlin or America/New_York): days and hours in searches, plans and e-mails are counted in it",
    ru: "Часовой пояс установки (имя IANA, например UTC, Europe/Berlin или America/New_York): в нём считаются дни и часы в поиске, планах и письмах",
  },
  legacy_charset: {
    en: "Encoding used when legacy document text or an imported people file cannot be read as UTF-8: one of windows-1250 to windows-1258. The default is windows-1252",
    ru: "Кодировка, которая применяется, когда текст старого документа или импортированный файл людей нельзя прочитать как UTF-8: одна из windows-1250 … windows-1258. По умолчанию windows-1252",
  },
});
