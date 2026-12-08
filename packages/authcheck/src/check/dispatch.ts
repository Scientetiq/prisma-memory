// Order of a request check (login-check.md, Deadlines and order):
//   1. parse v and kid: kid not ours (or not from anchors, or expired) — no answer, alert request_wrong_key;
//   2. open HPKE with AAD (id, kind): not opened — no answer, alert request_undecryptable;
//   2a. edge-auth signature: none, foreign, key not from anchors or expired — no answer, alert request_unsigned;
//       no directory, no budgets, no nonce row. Plaintext off contract — no answer, request_bad_payload;
//   3. ts: drift over 10 s or a request outside [−5 s; +30 s] — alert clock_skew (an edge clock 5–10 s fast
//      means retry on every login, which must show); outside the window — retry this request (nonce not written);
//   4. nonce — its own committed write INSERT … ON CONFLICT DO NOTHING: seen before — no answer, alert request_replay;
//   5. ping — edge liveness signal (login-check.md; ping.ts): without the person's directory, budgets and
//      locks — ok, but while inside there is a reason for retry later for all (login pause, overall directory limit,
//      PDC down) — retry all; its host and client_id are service ones and not checked;
//   6. host — a login address of the anchors, client_id — an anchors program, on and not off by setting; else fail;
//      the sign-in link of password, code and authorize (links.ts): none, not active, of another kind or of another
//      client kind — fail before anything else of the kind; then the kind: password, authorize; code (mfa-steps.ts);
//      later-stage kinds — no answer, alert request_unknown_kind.
// No answer — the edge gets retry on its own timeout; a captured bridge learns nothing. An answer key with no answer
// is wiped at once. A captured bridge itself can raise request_* alerts, flooding the service with junk or replays,
// so they are thinned (alerts.ts: a row a minute per code and mark, ≤ 10 rows a minute per code), and the pull
// pauses after a run of unanswered rows (bridge-client.ts).
import { LOGIN_CHECK_VERSION, LOGIN_KINDS, LoginWireError } from "@memory/wire/common";
import { openLoginCheck, requestAgeProblem, sealAnswer, type OpenedRequest } from "@memory/wire/login-inner";
import { authHost, clientAllowed } from "../anchors.ts";
import type { Core } from "../core.ts";
import { FAIL, retryOne, type Answer } from "./answer.ts";
import { authorizeStep } from "./authorize.ts";
import { CODE_FAIL, codeStep } from "./mfa-steps.ts";
import { linkedKind, requestLink } from "../links.ts";
import { passwordStep } from "./password.ts";
import { pingAnswer } from "./ping.ts";

/** login.checks row as the bridge gives it. */
export interface CheckRow { id: string; kind: number; blob: Uint8Array }

/** Edge clock drift above which the alert is raised (a replay — by the requestAgeProblem window). */
export const CLOCK_SKEW_ALERT_MS = 10_000;

/** Kind name by number; unregistered — the number. */
const safeKind = (k: number): string | number => LOGIN_KINDS.find((x) => x.id === k)?.name ?? k;

/** kid from the blob header (v ‖ kid ‖ …) — for the alert only; unparsable — null. */
function blobKid(blob: Uint8Array): number | null {
  if (blob.length < 3 || blob[0] !== LOGIN_CHECK_VERSION) return null;
  const kid = (blob[1]! << 8) | blob[2]!;
  return kid > 0 ? kid : null;
}

async function rejectOpen(core: Core, row: CheckRow, e: unknown): Promise<void> {
  const kind = safeKind(row.kind);
  const kid = blobKid(row.blob);
  if (!(e instanceof LoginWireError)) {
    core.warnEvery("check_open_error", 60_000, { kind: String(kind) });
    await core.alerts.alert("request_undecryptable", { kid, kind: String(kind) }, { key: String(kind) });
    return;
  }
  switch (e.code) {
    case "login_unknown_kid":
      await core.alerts.alert("request_wrong_key", { kid });
      break;
    case "login_signature":
      await core.alerts.alert("request_unsigned", { kid, reason: e.detail ?? "sig" }, { key: e.detail ?? "sig" });
      break;
    case "login_payload":
      await core.alerts.alert("request_bad_payload", { kind: String(kind), field: e.detail ?? "payload" }, { key: `${kind}:${e.detail ?? "payload"}` });
      break;
    case "login_kind":
      if (typeof kind === "number") await core.alerts.alert("request_unknown_kind", { kind: String(kind) }, { key: String(kind) });
      else await core.alerts.alert("request_bad_payload", { kind, field: "kind" }, { key: `${kind}:kind` });
      break;
    default:
      await core.alerts.alert("request_undecryptable", { kid, kind: String(kind) }, { key: String(kind) });
  }
}

/** Handle a request: a sealed answer or null — no answer. Alerts are written before return. */
export async function handleCheck(core: Core, row: CheckRow): Promise<Buffer | null> {
  const now = core.now();
  if (!core.anchors) {
    core.log.error("check_without_anchors");
    return null;
  }
  // 1, 2, 2a — before parsing
  let opened: OpenedRequest;
  try {
    opened = openLoginCheck(row, core.keyLookup(), core.anchors.edge_auth_sign_keys, now);
  } catch (e) {
    await rejectOpen(core, row, e);
    return null;
  }
  const { request, reply } = opened;
  const noAnswer = (): null => { reply.key.fill(0); return null; };

  // 3. Edge clock
  const skew = now - request.ts;
  const age = requestAgeProblem(request.ts, now);
  if (Math.abs(skew) > CLOCK_SKEW_ALERT_MS || age) await core.alerts.alert("clock_skew", { skew_ms: skew }, { every: 60_000 });
  if (age) return sealAnswer(reply, retryOne(), { random: core.random });

  // 4. One-time use
  const nonce = Buffer.from(request.nonce, "base64url");
  const fresh = await core.db.query("INSERT INTO login_check_nonces (nonce, seen_at) VALUES ($1, $2) ON CONFLICT DO NOTHING", [nonce, new Date(now)]);
  if ((fresh.rowCount ?? 0) === 0) {
    await core.alerts.alert("request_replay", { kind: request.kind }, { key: request.kind });
    return noAnswer();
  }

  // 5. Liveness: check path alive; login pause to the edge at once, not via edge_meta
  if (request.kind === "ping") return sealAnswer(reply, await pingAnswer(core, now), { random: core.random });

  // 6. Login host and program, then kind
  const edge = core.settings.edge();
  let answer: Answer;
  if (!authHost(core.anchors, request.host) || !clientAllowed(core.anchors, request.client_id, edge.disabled_clients)) {
    core.log.info("check_refused", { reason: "host_or_client", kind: request.kind });
    answer = FAIL;
  } else {
    try {
      const link = linkedKind(request.kind) ? await requestLink(core, request) : null;
      if (linkedKind(request.kind) && !link) answer = request.kind === "code" ? CODE_FAIL : FAIL;
      else switch (request.kind) {
        case "password": answer = await passwordStep(core, request, link!); break;
        case "authorize": answer = await authorizeStep(core, request, link!); break;
        case "code": answer = await codeStep(core, request, link!); break;
        default:
          await core.alerts.alert("request_unknown_kind", { kind: request.kind }, { key: request.kind });
          return noAnswer();
      }
    } catch (e) {
      core.log.error("check_failed", { kind: request.kind, sqlstate: (e as { code?: string }).code ?? null, error: (e as Error)?.name ?? "error" });
      answer = retryOne();
    }
  }
  return sealAnswer(reply, answer, { random: core.random });
}
