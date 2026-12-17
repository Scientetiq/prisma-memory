// Common start of the edge processes: settings (edge.json) → anchors (two signatures, serial) → event log. Any
// refusal: code 78 (EX_CONFIG: systemd does not loop the unit) and a log line by code: config_invalid, anchors_*.
// Refusal order: the file named by --config is missing or any settings file is unreadable — config_invalid at once (the
// anchors path may be in it). No default file at all — first the anchors by fixed paths (the first log line of an
// edge process is always about anchors: the install checks rely on it), then config_invalid {problem: missing}.
import type { EdgeAnchors } from "@memory/wire/common";
import type { AnchorsPaths } from "./anchors.ts";
import { loadProcessAnchors, type EdgeAnchorsView, type EdgeHostRole } from "./anchors-load.ts";
import { EdgeConfigError, hasConfigArg, loadEdgeConfigFromArgs, type EdgeConfig } from "./config.ts";
import { EX_CONFIG } from "./guard.ts";
import { EdgeEvents, type LogSink } from "./log.ts";

export interface BootDeps {
  /** start arguments (default process.argv) — only --config is taken */
  argv?: readonly string[];
  /** the default settings file (optional) */
  defaultConfigFile?: string;
  /** optional ready settings — then no file is read */
  config?: EdgeConfig;
  /** optional whole anchors paths */
  paths?: AnchorsPaths;
  log?: LogSink;
}

export type Boot =
  | { ok: true; config: EdgeConfig; anchors: EdgeAnchors; view: EdgeAnchorsView; rootSha256: string; events: EdgeEvents }
  | { ok: false; exitCode: number; events: EdgeEvents };

export function bootEdge(proc: string, role: EdgeHostRole, deps: BootDeps = {}): Boot {
  const events = new EdgeEvents(proc, deps.log);
  const argv = deps.argv ?? process.argv.slice(2);
  const refuse = (problem: string): Boot => {
    events.emit("error", "config_invalid", { process: proc, problem });
    return { ok: false, exitCode: EX_CONFIG, events };
  };
  let config: EdgeConfig | null = null;
  try {
    config = deps.config ?? loadEdgeConfigFromArgs(argv, deps.defaultConfigFile);
  } catch (e) {
    const problem = e instanceof EdgeConfigError ? e.problem : "unreadable";
    // the default file simply is not there — said after the anchors; the rest at once
    if (problem !== "missing" || hasConfigArg(argv)) return refuse(problem);
  }
  const a = loadProcessAnchors(proc, role, { paths: deps.paths, anchorsDir: config?.anchors_dir, log: deps.log });
  if (!a.ok) return { ok: false, exitCode: EX_CONFIG, events };
  if (!config) return refuse("missing");
  return { ok: true, config, anchors: a.anchors, view: a.view, rootSha256: a.rootSha256, events };
}
