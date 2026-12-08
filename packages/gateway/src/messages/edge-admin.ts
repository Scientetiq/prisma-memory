// Texts of edge-admin.ts that people read in the admin panel or the workplace: check details, states and refusals. Rendered in the
// reader's language when shown (stored texts: in the installation language). Setting keys, codes and commands stay as
// written. Entries whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const EDGEA = defineMessages("gateway.edge-admin", {
  thisRequiresTheAdminPlaneWhich: {
    en: "This requires the admin plane, which is not configured. The memory_admin_plane role has no password in the gateway’s key directory",
    ru: "Это делается через админ-плоскость, а она не настроена. У роли memory_admin_plane нет пароля в каталоге ключей шлюза",
  },
  signInFromOutsideIsEnabled: {
    en: "sign-in from outside is enabled, but the sign-in verification service is closed: {closedReasonText}",
    ru: "вход извне включён, но служба проверки входа закрыта: {closedReasonText}",
  },
  signInFromOutsideWorksThe: {
    en: "sign-in from outside works; the last directory scan failed and the service will retry it automatically",
    ru: "вход извне работает; последний обход каталога не удался, служба повторит его сама",
  },
  signInFromOutsideWorksThe2: {
    en: "sign-in from outside works: the sign-in verification service is responding",
    ru: "вход извне работает: служба проверки входа отвечает",
  },
  signInFromOutsideIsEnabled2: {
    en: "sign-in from outside is enabled, but the verification service is not responding. Sign-in from outside is unavailable",
    ru: "вход извне включён, но служба проверки не отвечает. Входа извне сейчас нет",
  },
  sprayAlertOutOfReach: {
    en: "the password-spraying alert cannot fire: it needs more than {threshold} accounts failing within 10 minutes, and the access group has {group} people. Lower edge.spray_alert_accounts_10min below the group size",
    ru: "тревога о переборе паролей не может сработать: для неё нужно больше {threshold} учётных записей с неудачами за 10 минут, а в группе доступа {group} чел. Уменьшите edge.spray_alert_accounts_10min ниже размера группы",
  },
  sprayPauseOutOfReach: {
    en: "the automatic pause on password spraying cannot start: it needs more than {threshold} accounts failing within 10 minutes, and the access group has {group} people. Lower edge.spray_pause_accounts_10min below the group size",
    ru: "автопауза при переборе паролей не может включиться: для неё нужно больше {threshold} учётных записей с неудачами за 10 минут, а в группе доступа {group} чел. Уменьшите edge.spray_pause_accounts_10min ниже размера группы",
  },
  youCannotAllowYourOwnAccess: {
    en: "You cannot allow your own external access again; another administrator has to do it",
    ru: "Свой доступ извне снова разрешить нельзя: это делает другой администратор",
  },
  anInactiveCardCannotBeAllowed: {
    en: "The colleague's card is inactive: external access cannot be allowed again until the card is active",
    ru: "Карточка коллеги неактивна: доступ извне нельзя снова разрешить, пока карточка не станет активной",
  },
  stateOnOffOrAll: {
    en: "state: on, off or all",
    ru: "state: on, off или all",
  },
  idRequestIdentifier: {
    en: "id: request identifier",
    ru: "id: идентификатор заявки",
  },
  youCannotConfirmYourOwnRequest: {
    en: "You cannot confirm your own request: another support employee checks who you are",
    ru: "Свою заявку подтвердить нельзя: вас проверяет другой сотрудник поддержки",
  },
  minutesAnIntegerFromTo: {
    en: "minutes: an integer from 1 to 1440",
    ru: "minutes: целое число от 1 до 1440",
  },
  companyLinkNeedsReissue: {
    en: "A link becomes one that employees see only when it is created or reissued: its address is not kept any more. Reissue the link and choose that employees use it",
    ru: "Ссылкой, которую видят сотрудники, ссылка становится только при создании или перевыпуске: её адрес больше нигде не хранится. Перевыпустите ссылку и выберите, что ей пользуются сотрудники",
  },
  staffVisibleTrueOrFalse: {
    en: "staff_visible: true or false",
    ru: "staff_visible: true или false",
  },
  // the names of the company links the product creates (default-links.ts), in the installation language
  defaultLinkCloudOther: {
    en: "Another cloud agent",
    ru: "Другой облачный агент",
  },
  defaultLinkLocalOther: {
    en: "Another local agent",
    ru: "Другой локальный агент",
  },
  // a save that would take the second-factor mode in force below required while the product's root addresses are live
  mfaNeededForRootLinks: {
    en: "Claude and ChatGPT connect through addresses that answer at the top of the host name; they are offered only with a required second factor. Block or remove these addresses on “External access” → “Company links” first: {names}.",
    ru: "Claude и ChatGPT подключаются через адреса, которые отвечают в корне имени хоста; они предлагаются только при обязательном втором факторе. Сначала заблокируйте или удалите эти адреса на странице «Внешний доступ» → «Ссылки компании»: {names}.",
  },
  // the same save while the trust anchors of the external part cannot be read: every live address the product made holds
  mfaNeededAnchorsUnreadable: {
    en: "The trust anchors of the external part cannot be read now, so it is not known which addresses made by the product answer at the top of the host name; such addresses are offered only with a required second factor. Block or remove these addresses on “External access” → “Company links” first, or save again once the anchors can be read: {names}.",
    ru: "Якоря доверия внешней части сейчас не читаются, поэтому неизвестно, какие из созданных продуктом адресов отвечают в корне имени хоста; такие адреса предлагаются только при обязательном втором факторе. Сначала заблокируйте или удалите эти адреса на странице «Внешний доступ» → «Ссылки компании» или сохраните ещё раз, когда якоря снова будут читаться: {names}.",
  },
});
