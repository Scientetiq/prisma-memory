// Waits of the `converted` stage that do not depend on a converter: storage that did not answer and a pass interrupted
// by a worker stop. Shared by the external converter's pass (convert-pass.ts, after convertDocument threw) and by the
// built-in PDF reader (convert.ts, inside its error handling), so that neither file imports the other for them.
import { log, storageWaitSec } from "@memory/shared";
import { recordsDb, type Ctx } from "../ctx.ts";
import { StageWait, type StageJob } from "../stages.ts";

/** How long to wait after a request is aborted by a worker stop (`aborted`). */
export const ABORTED_WAIT_SEC = 15;

/** Stage's first mark of waiting for a busy service (`first_busy_at`; kept by StageWait busy). */
export async function firstBusyAt(ctx: Ctx, job: StageJob): Promise<{ firstBusyAt: Date | null; busyRetries: number }> {
  const r = (await recordsDb(ctx, job.class).query("SELECT first_busy_at, busy_retries FROM record_stages WHERE record_id = $1 AND stage = 'converted'", [job.record_id])).rows[0];
  return { firstBusyAt: r?.first_busy_at ? new Date(r.first_busy_at) : null, busyRetries: Number(r?.busy_retries ?? 0) };
}

/** Storage did not return the original: the stage waits for storage (busy, no attempt spent); `code` — the error's code. */
export async function storageWait(ctx: Ctx, job: StageJob, code: string | null | undefined): Promise<StageWait> {
  const { busyRetries } = await firstBusyAt(ctx, job);
  log.warn("converter_storage_wait", { record_id: job.record_id, code, busy_retries: busyRetries });
  return new StageWait(new Date(Date.now() + storageWaitSec(busyRetries) * 1000), "converter_wait:storage", true);
}

/** The pass was interrupted by a worker stop: a short wait, no attempt spent. */
export function abortedWait(): StageWait {
  return new StageWait(new Date(Date.now() + ABORTED_WAIT_SEC * 1000), "converter_wait:aborted", false);
}
