// «Outside access» banners and mails from the service: budget used up for a day, reminder and switch-off after
// idleness, switch-off by the directory. Texts — contracts/edge/notices.json (queueExternalNotice from @memory/shared).
// external_notice lays the row. A failed queueing breaks neither check nor sweep — only a log line.
import { noticeTime, queueExternalNotice, type NoticeKind } from "@memory/shared/external-notices";
import type { Logger } from "./log.ts";

type Queryable = { query(sql: string, params?: unknown[]): Promise<unknown> };

export async function notify(db: Queryable, log: Logger, personId: string, kind: NoticeKind, at: number,
                             o: { dedupeKey?: string; mail?: boolean } = {}): Promise<boolean> {
  try {
    await queueExternalNotice(db, personId, kind, { time: noticeTime(new Date(at)) }, o);
    return true;
  } catch (e) {
    log.warn("notice_failed", { kind, person_id: personId, sqlstate: (e as { code?: string }).code ?? null });
    return false;
  }
}
