// What the authorization server core needs from the process: the store, sign-in anchors, settings from edge_meta, k_rt
// keys, the event log, per-address limits and a clock. Clock and randomness are test seams (reuse window, lifetimes); in production — Date.now and
// randomBytes.
import { randomBytes, randomUUID } from "node:crypto";
import type { EdgeEvents } from "@memory/edge-core";
import type { RtKeys } from "../keys.ts";
import type { RateLimits } from "../limits.ts";
import type { AsSettings } from "../settings.ts";
import type { AsStore } from "../store/types.ts";
import type { AuthSite } from "./clients.ts";
import type { LinkDeps } from "./links.ts";

export interface AsDeps extends LinkDeps {
  store: AsStore;
  site: AuthSite;
  settings(): AsSettings;
  rtKeys: RtKeys;
  events: Pick<EdgeEvents, "emit">;
  limits: RateLimits;
  now(): number;
  random?: (n: number) => Uint8Array;
  uuid?: () => string;
}

export const rnd = (d: AsDeps) => d.random ?? randomBytes;
export const newUuid = (d: AsDeps) => (d.uuid ?? randomUUID)();

/** Lifetimes: sign-in transaction — 10 min, code — 60 s. */
export const TX_TTL_MS = 10 * 60_000;
export const CODE_TTL_MS = 60_000;
export const DAY_MS = 86_400_000;

/** Request client after the edge-core hygiene: address, network for the log, host. */
export interface RequestClient { ip: string | null; ipPrefix: string | null; host: string }
