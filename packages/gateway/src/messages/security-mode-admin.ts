// Refusals of the security-mode routes of the admin API that have no text of their own in contracts/edge/error-codes.json.
// {mode} is basic or advanced; {why} is the reason the roles are not split.
import { defineMessages } from "./define.ts";

export const SM_ADMIN = defineMessages("gateway.security-mode-admin", {
  same: {
    en: "The mode is already {mode}",
    ru: "Режим уже {mode}",
  },
  pending: {
    en: "A request to return to basic already exists. Sign or cancel it",
    ru: "Заявка на возврат в basic уже есть. Подпишите её или отмените",
  },
  notReady: {
    en: "Cannot execute the return yet: another administrator must sign and the delay must end",
    ru: "Возврат ещё нельзя исполнить: нужна подпись другого администратора и должна пройти задержка",
  },
  notFound: {
    en: "Not found",
    ru: "Не найдено",
  },
  state: {
    en: "Request already signed, cancelled or executed",
    ru: "Заявка уже подписана, отменена или исполнена",
  },
  retireMissing: {
    en: "The last applied internal anchors are not a “retirement document”. Apply a retirement document signed by 2 of 3 signers (anchors reload)",
    ru: "Последние применённые внутренние якоря — не «документ о выводе из действия». Примените документ о выводе, подписанный 2 из 3 подписантов (якоря перезагрузятся)",
  },
  retireStale: {
    en: "The retirement document was applied before this request, so it was not signed for this request. Use a new retirement document with a higher serial number",
    ru: "Документ о выводе из действия был применён до этой заявки, поэтому для неё не подписан. Используйте новый документ о выводе с большим серийным номером",
  },
  retireUnverified: {
    en: "The retirement document in the database differs from the one whose signatures the gateway verified. Reload the anchors (memory-admin-cli anchors reload) and try again",
    ru: "Документ о выводе в базе данных отличается от того, чьи подписи проверил шлюз. Перезагрузите якоря (memory-admin-cli anchors reload) и повторите",
  },
  retireUnconfirmed: {
    en: "The workers have yet to verify the retirement document’s signatures. Restart the workers so they reload the anchors, then try again in a minute",
    ru: "Рабочие процессы ещё не проверили подписи документа о выводе. Перезапустите рабочие процессы, чтобы они перезагрузили якоря, и повторите через минуту",
  },
  anchorsUnverified: {
    en: "The database has newer internal anchors than the gateway verified. Reload the anchors (memory-admin-cli anchors reload) and try again",
    ru: "В базе данных внутренние якоря новее тех, что проверил шлюз. Перезагрузите якоря (memory-admin-cli anchors reload) и повторите",
  },
  anchorsDisabled: {
    en: "The anchors-disabled marker removed the internal anchors. The gateway did not verify the signatures of the anchors in the database. Retire the anchors with a retirement document signed by 2 of 3 signers (memory-admin-cli anchors draft --retire) and try again",
    ru: "Метка отключения якорей убрала внутренние якоря. Шлюз не проверил подписи якорей в базе данных. Выведите якоря документом о выводе, подписанным 2 из 3 подписантов (memory-admin-cli anchors draft --retire), и повторите",
  },
  rolesNotSplit: {
    en: "{why}. Nothing is written: the mode stays basic, system keys and sessions are not revoked",
    ru: "{why}. Ничего не записано: режим остаётся basic, системные ключи и сессии не отозваны",
  },
  reasonLength: {
    en: "The reason for returning must be {min} to 500 characters",
    ru: "Причина возврата должна быть длиной от {min} до 500 знаков",
  },
  confirmationInvalid: {
    en: "Confirmation: kind from the list, subjects with 1–50 strings of up to 300 characters each, note up to 300 characters, and digests mapping each key to its fingerprint",
    ru: "Подтверждение: kind из списка, subjects — от 1 до 50 строк до 300 знаков каждая, note — до 300 знаков, digests — соответствие каждого ключа его отпечатку",
  },
  fingerprintMissing: {
    en: "Confirm the value shown. A fingerprint is missing for {keys}. Use the confirmation button in “Readiness” to see and confirm the value",
    ru: "Подтвердите показанное значение. Нет отпечатка для {keys}. Чтобы увидеть и подтвердить значение, нажмите кнопку подтверждения в «Готовности»",
  },
  valueChanged: {
    en: "The value changed since you saw it: {keys}. Refresh the page and confirm again",
    ru: "Значение изменилось с тех пор, как вы его видели: {keys}. Обновите страницу и подтвердите снова",
  },  /** {why} of rolesNotSplit when the gateway refuses advanced (shared/security-mode.ts ROLES_NOT_SPLIT_TEXT, which stays English) */
  rolesNotSplitWhy: {
    en: "advanced is closed in this release (roles_not_split): it cannot check yet that every service has its own database password — the gateway and the workers may still derive theirs from the shared PG_APP_PASSWORD, and then the workers cannot confirm the anchors row independently of the gateway, so a signed floor advanced would switch advanced on without that boundary",
    ru: "advanced в этом выпуске закрыт (roles_not_split): пока нельзя проверить, что у каждой службы свой пароль к базе данных — шлюз и рабочие процессы всё ещё могут получать свои из общего PG_APP_PASSWORD, и тогда рабочие процессы не могут подтвердить строку якорей независимо от шлюза, так что подписанная нижняя планка advanced включила бы advanced без этой границы",
  },
  /** {why} of rolesNotSplit when the database refuses advanced (roles_split_refusal() of the schema, after "roles_not_split: ") */
  rolesNotSplitWhyDb: {
    en: "advanced is closed in this release until the role split is ported — the database cannot check yet that every service has its own database password, so the workers could not confirm the anchors row independently of the gateway",
    ru: "advanced в этом выпуске закрыт, пока не перенесено разделение ролей: база данных пока не может проверить, что у каждой службы свой пароль к базе данных, поэтому рабочие процессы не смогли бы подтвердить строку якорей независимо от шлюза",
  },
});
