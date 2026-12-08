// memory-logship — pulling edge logs from edge-pg under role edge_logship and handing them to intake;
// for now only the startup guard: without anchors it does not start (code 78). Intake pulls the logs through memory-relay.
import { isMainModule, runScaffold, type AnchorsPaths, type LogSink } from "./guard.ts";

export const PROCESS = "memory-logship";

export function main(deps: { paths?: AnchorsPaths; log?: LogSink } = {}): number {
  return runScaffold(PROCESS, deps);
}

if (isMainModule(import.meta.url)) process.exitCode = main();
