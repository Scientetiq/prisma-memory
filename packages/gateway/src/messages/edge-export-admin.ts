// Texts of edge-export-admin.ts that people read in the admin panel or the workplace: check details, states and refusals. Rendered in the
// reader's language when shown (stored texts: in the installation language). Setting keys, codes and commands stay as
// written. Entries whose ru equals en are not translated yet.
import { defineMessages } from "./define.ts";

export const EXPA = defineMessages("gateway.edge-export-admin", {
  reasonNotRecorded: {
    en: "reason not recorded",
    ru: "причина не записана",
  },
  edgeExportWasShutOffAutomatically: {
    en: "edge export was shut off automatically ({value}). An administrator must lift the shutdown",
    ru: "выгрузка на ребро отключена автоматически ({value}). Отключение должен снять администратор",
  },
  aCanaryWasFoundOnThe: {
    en: "a canary was found on the edge. Investigate before enabling export",
    ru: "на ребре найдена канарейка. Разберитесь, прежде чем включать выгрузку",
  },
  edgeExportIsOff: {
    en: "edge export is off",
    ru: "выгрузка на ребро выключена",
  },
  edgeExportIsOnButThe: {
    en: "edge export is on, but the exporter is not responding. Revocations and the watermark are not being sent",
    ru: "выгрузка на ребро включена, но экспортёр не отвечает. Отзывы и отметка свежести не отправляются",
  },
  notYetChecked: {
    en: "not yet checked",
    ru: "ещё не проверялось",
  },
  watermarkLastSentSAgoBeyond: {
    en: "watermark last sent {round} s ago, beyond the {round2} s limit. The edge shut itself off (“dead man’s switch”)",
    ru: "отметка свежести отправлена {round} с назад, это больше предела в {round2} с. Ребро отключилось само («выключатель мёртвой руки»)",
  },
  watermarkNotYetSentWaitingFor: {
    en: "watermark not yet sent (waiting for full synchronization and the first reconciliation)",
    ru: "отметка свежести ещё не отправлялась (ждём полной синхронизации и первой сверки)",
  },
  watermarkLastSentSAgo: {
    en: "watermark last sent {round} s ago",
    ru: "отметка свежести отправлена {round} с назад",
  },
  signInLinksCannotReachTheEdge: {
    en: "sign-in links cannot reach the edge: the anchors do not allow the exporter the call login_links ({count} changes waiting). Install anchors that allow it, then restart the exporter",
    ru: "ссылки входа не доходят до ребра: якоря не разрешают экспортёру вызов login_links (ждут изменений: {count}). Установите якоря, где он разрешён, и перезапустите экспортёр",
  },
  signInLinkChangesAreNotReaching: {
    en: "sign-in link changes are not reaching the edge: the calls login_links keep failing ({count} waiting, the oldest {round} s). Until they arrive a freeze or a reissue is not in force there. Check the bridge and the edge; the exporter log says why (links_failed)",
    ru: "изменения ссылок входа не доходят до ребра: вызовы login_links не проходят (ждут: {count}, самое старое — {round} с). Пока они не дошли, заморозка или перевыпуск там не действуют. Проверьте мост и ребро; журнал экспортёра называет причину (links_failed)",
  },
  theBridgeRefusedSignInLinks: {
    en: "the bridge refused {count} sign-in links: they are not on the edge. The service log of the exporter names them (login_link_refused)",
    ru: "мост отказал в {count} ссылках входа: их нет на ребре. Журнал экспортёра называет их (login_link_refused)",
  },
  edgeExportIsOnCanaries: {
    en: "edge export is on; {mark}; canaries {canary}",
    ru: "выгрузка на ребро включена; {mark}; канарейки {canary}",
  },
  reasonWhyTheShutdownIsBeing: {
    en: "reason: why the shutdown is being lifted, 1 to 500 characters",
    ru: "reason: почему отключение снимается, от 1 до 500 символов",
  },
  killedAtAutomaticShutdownTimeShown: {
    en: "killed_at: automatic shutdown time shown in the admin panel (ISO 8601)",
    ru: "killed_at: время автоматического отключения, как его показывает панель администратора (ISO 8601)",
  },
  liftingTheAutomaticExportShutdownRequires: {
    en: "Lifting the automatic export shutdown requires the admin plane, which is not configured",
    ru: "Снять автоматическое отключение выгрузки можно только через админ-плоскость, а она не настроена",
  },
  idRecordIdentifier: {
    en: "id: record identifier",
    ru: "id: идентификатор записи",
  },
  releasingACanaryFindingRequiresThe: {
    en: "Releasing a canary finding requires the admin plane, which is not configured",
    ru: "Снять находку по канарейке можно только через админ-плоскость, а она не настроена",
  },
  sinceAnIsoTimestampOrNull: {
    en: "since: an ISO 8601 timestamp or null to release all findings",
    ru: "since: метка времени ISO 8601 или null, чтобы снять все находки",
  },
  releasingCanaryFindingsRequiresTheAdmin: {
    en: "Releasing canary findings requires the admin plane, which is not configured",
    ru: "Снять находки по канарейкам можно только через админ-плоскость, а она не настроена",
  },
  unkill_not_ready: {
    en: "The automatic shutdown cannot be lifted yet. A clean reconciliation or a fresh canary check is still due. See the reasons for details",
    ru: "Автоматическое отключение пока нельзя снять: ещё не пройдена чистая сверка или свежая проверка-канарейка. Подробности — в причинах",
  },
});
