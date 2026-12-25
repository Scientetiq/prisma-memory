// memory-logship — the startup guard alone: it checks the anchors, does no work and exits with code 78.
// The edge logs do not go through it: intake pulls them through memory-relay (role edge_logship).
import { isMainModule, runScaffold, type AnchorsPaths, type LogSink } from "./guard.ts";

export const PROCESS = "memory-logship";

export function main(deps: { paths?: AnchorsPaths; log?: LogSink } = {}): number {
  return runScaffold(PROCESS, deps);
}

if (isMainModule(import.meta.url)) process.exitCode = main();
