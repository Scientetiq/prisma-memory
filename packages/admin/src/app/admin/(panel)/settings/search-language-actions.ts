"use server";
import { refresh } from "next/cache";
import { loadErrorText } from "@/components/ui";
import { formatCount } from "@/i18n/format";
import { failState, okState, type ActionResult, type ActionState } from "@/lib/action-state";
import { approvalPendingOf, approvalPendingState } from "@/lib/admin-form";
import { denyAuditor } from "@/lib/admin-guard";
import { gw } from "@/lib/api";
import { bytesText } from "@/lib/converter-state";
import { GatewayError } from "@/lib/gateway";
import { parseConfigList, sameList, searchLanguageAnswerOf, type SearchLanguageAnswer } from "@/lib/search-language";
import { readSession } from "@/lib/session";
import { SEARCH_LANGUAGE as T } from "@/messages/panel-settings";

const PATH = "/api/v1/admin/search-language/rebuild";
const names = (list: readonly string[]): string => list.join(", ");

function openChange(a: Extract<SearchLanguageAnswer, { result: "running" }>, configs: string[]): ActionResult {
  if (!a.request) return failState(T.recovering);
  const text = T.alreadyOpen(names(a.request.target));
  return sameList(a.request.target, configs) ? okState(text) : failState(text);
}

/** What the change would do, with the box that confirms it for this list and no other. */
function previewState(a: SearchLanguageAnswer | null, configs: string[]): ActionResult {
  if (!a) return failState(loadErrorText("bad_response", ""));
  if (a.result === "running") return openChange(a, configs);
  const list = names(configs), lines: string[] = [];
  if (a.result === "nothing_to_rebuild") lines.push(T.alreadyUsed(list));
  else {
    if (!a.space.ok) return failState(T.notStarted(a.space.text));
    const { passages, bytes, seconds } = a.estimate;
    if (passages !== null) lines.push(T.passages(formatCount(passages)));
    lines.push(T.diskSpace(bytesText(bytes)));
    if (seconds !== null) lines.push(T.minutes(formatCount(Math.max(1, Math.ceil(seconds / 60)))));
  }
  // not a success, so the form stays as it was filled in; not a refusal either, so it does not look like one
  return failState(T.preview(list), {
    neutral: true, lines, ask: "confirm_change", askValue: configs.join(","), askLabel: T.confirm(list),
  });
}

/** What a confirmed change came to: the gateway read the state again, whatever the preview showed. */
function startState(a: SearchLanguageAnswer | null, configs: string[]): ActionResult {
  if (a?.result === "running") return openChange(a, configs);
  if (!a) return failState(T.unclear);
  return okState(a.result === "rebuild_needed" ? T.accepted(names(configs)) : T.alreadyUsed(names(configs)),
    a.preference_saved ? { lines: [T.choiceSaved] } : {});
}

export async function changeSearchLanguageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const denied = await denyAuditor(); if (denied) return denied;
  if ((await readSession().catch(() => null))?.breakglass === true) return failState(T.emergency);

  const configs = parseConfigList(String(formData.get("configs") ?? ""));
  const confirmed = formData.get("confirm_change") === configs.join(",");
  let answer: unknown;
  try {
    answer = await gw<unknown>(PATH, { method: "POST", body: confirmed ? { configs } : { configs, check: true } });
  } catch (e) {
    if (!(e instanceof GatewayError)) throw e;
    if (!confirmed || e.status < 500) return failState(T.notStarted(e.message));
    // the start may have been committed: only the state above can tell
    refresh();
    return failState(T.unclear);
  }
  if (confirmed) refresh();
  const pending = approvalPendingOf(answer);
  if (pending) return approvalPendingState(pending);
  const read = searchLanguageAnswerOf(answer, { configs, check: !confirmed });
  return confirmed ? startState(read, configs) : previewState(read, configs);
}
