// Grace of connections without a second factor: the required mode (edge_meta.settings: mfa_mode and
// the derived mfa.mode), a connection without the factor (mfa_level none) and the grace over (mfa.grace_until empty or past)
// mean a tool call gets the refusal text mfa_login_required (a login with a code is needed), not 401: the token is sound, the
// connection must be made anew by a login with a code. Rule: @memory/edge-core graceOver (the same for the token refresh in
// edge-auth). The refusal comes before slots and quotas: such a call spends nothing.
// Links to originals (memory_read, memory_search) are given to such a connection in grace with a term not past the grace end
// (graceLinkCapSec); this is only an extra measure: the grace end is not always known at issue (a link given under off,
// the grace shortened later). The main check is when serving: the original gate (originals.ts, decide) before the
// header and each block takes the connection's factor level and asks mfaLoginRequired by the current settings.
import { graceOver, metaGraceUntil, metaMfaMode } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "./context.ts";

/** A new login with a code is needed: the grace of a connection without the factor is over. */
export function mfaLoginRequired(ctx: Pick<EdgeMcpContext, "meta" | "now">, c: Pick<Caller, "mfaLevel">): boolean {
  const settings = ctx.meta.current().settings;
  return graceOver(metaMfaMode(settings), metaGraceUntil(settings), c.mfaLevel ?? "none", ctx.now());
}

/** Cap of an original link term, s: for a factorless connection under required with a known grace end, that end; else null. */
export function graceLinkCapSec(ctx: Pick<EdgeMcpContext, "meta">, mfaLevel: string | undefined): number | null {
  const settings = ctx.meta.current().settings;
  if (metaMfaMode(settings) !== "required" || (mfaLevel !== undefined && mfaLevel !== "none")) return null;
  const until = metaGraceUntil(settings);
  return until === null ? null : Math.floor(until / 1000);
}
