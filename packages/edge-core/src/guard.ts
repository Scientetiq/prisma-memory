// Start of the edge processes (dark launch): without valid anchors the process does not start.
// Scaffold: anchors checked, nothing else to do (no handlers here); the process exits with the same code 78.
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { edgeAnchorsPaths, loadEdgeAnchors, type AnchorsPaths, type LoadResult } from "./anchors.ts";
import { logEvent, type LogSink } from "./log.ts";

/** EX_CONFIG (sysexits.h): with RestartPreventExitStatus=78 systemd does not loop the unit. */
export const EX_CONFIG = 78;

export interface GuardDeps {
  paths?: AnchorsPaths;
  log?: LogSink;
}

/** Check the anchors at start; each outcome is a log line by code. */
export function startupGuard(proc: string, deps: GuardDeps = {}): LoadResult {
  const r = loadEdgeAnchors(deps.paths ?? edgeAnchorsPaths());
  if (!r.ok) logEvent(proc, "error", r.code, {}, deps.log);
  else {
    logEvent(proc, "info", "anchors_accepted", { serial: r.verified.serial, signers: r.verified.signers.length, rejected: r.verified.rejected.length }, deps.log);
    if (r.verified.rejected.length > 0) logEvent(proc, "warn", "anchors_signature_rejected", { count: r.verified.rejected.length }, deps.log);
  }
  return r;
}

/** The startup guard alone: anchors are required, there is no work after it. Returns the exit code. */
export function runScaffold(proc: string, deps: GuardDeps = {}): number {
  const r = startupGuard(proc, deps);
  if (r.ok) logEvent(proc, "warn", "process_not_implemented", { stage: "P0" }, deps.log);
  return EX_CONFIG;
}

/** This module runs as a program (not imported by another module or a build). */
export function isMainModule(metaUrl: string): boolean {
  const argv1 = process.argv[1];
  if (!argv1) return false;
  // Node loads the main module by its real path (no links: /var → /private/var on macOS) — compare the same way.
  try {
    return pathToFileURL(realpathSync(argv1)).href === metaUrl;
  } catch {
    return false;
  }
}
