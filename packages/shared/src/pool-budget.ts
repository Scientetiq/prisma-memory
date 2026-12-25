/**
 * Every connection that a service of an installation may keep open to the core's PostgreSQL: the maximum of each pool and
 * the number of dedicated clients, by the name of the Compose service. A pool takes its maximum from here and nowhere else.
 * A product test adds these numbers for each composition and checks the sums against the default of
 * MEMORY_PG_MAX_CONNECTIONS in deploy/compose/compose.yaml less the reserve. The sums assume one process per Compose
 * service. A service that connects to another PostgreSQL (the external server's) is not listed.
 *
 * A dedicated client counts once. The gateway's model_probe is the dedicated connection through which a chat-model
 * test takes the model slot: at most one per gateway process besides the ten of its control pool, from its opening
 * until its close is confirmed; a test that asks for the slot meanwhile opens none and is answered as skipped. Each
 * LISTEN client of the exporter holds at most one connection, one still being opened or closed included.
 *
 * The workers' `control` is the sum of WORKER_CONTROL_HOLDERS plus one, because the chains listed there wait without a time
 * limit. Whoever adds a chain that keeps a connection of this pool while it asks a pool for one more adds it there.
 */
export const POOL_BUDGET = {
  gateway: {
    pools: { control: 10, open: 10, closed: 10, audit: 4, audit_read: 3, audit_link: 2, control_locks: 4, admin_plane: 4, queue: 3 },
    clients: { model_probe: 1 },
  },
  workers: {
    pools: { control: 40, open: 10, closed: 10, audit: 2, audit_read: 3, control_locks: 2, queue: 6, audit_maint: 1, audit_archive: 1 },
    clients: { model_slot: 1 },
  },
  authcheck: { pools: { control: 12 }, clients: {} },
  "memory-callexec": { pools: { control: 2 }, clients: {} },
  exporter: { pools: { control: 4, open: 4 }, clients: { listen_control: 1, listen_open: 1 } },
  intake: { pools: { control: 2, audit: 2 }, clients: {} },
  reconciler: { pools: { control: 3, open: 3, audit: 3 }, clients: {} },
  probe: { pools: { control: 2 }, clients: {} },
} as const satisfies Record<string, { pools: Record<string, number>; clients: Record<string, number> }>;

export type PoolService = keyof typeof POOL_BUDGET;

/** The chains of the workers that keep connections of `control` while they wait: how many run at once, and how many one keeps. */
export const WORKER_CONTROL_HOLDERS = {
  listen_security_mode: { chains: 1, keep: 1 },
  class_move: { chains: 5, keep: 2 },
  conversion: { chains: 2, keep: 3 },
  embed_backfill: { chains: 1, keep: 2 },
  fts_rebuild: { chains: 1, keep: 2 },
  fts_reconcile: { chains: 1, keep: 1 },
  embedder_reconcile: { chains: 1, keep: 1 },
  purge: { chains: 1, keep: 2 },
  mail: { chains: 1, keep: 1 },
  audit_ship: { chains: 1, keep: 1 },
  search_outcomes: { chains: 1, keep: 1 },
  storage_sweep: { chains: 1, keep: 1 },
  edge_canary: { chains: 1, keep: 1 },
  open_recheck: { chains: 1, keep: 2 },
  test_leftovers: { chains: 1, keep: 2 },
  dismissed: { chains: 1, keep: 2 },
  class_reconcile: { chains: 1, keep: 1 },
  ops_alerts: { chains: 1, keep: 1 },
  org_review: { chains: 1, keep: 1 },
} as const satisfies Record<string, { chains: number; keep: number }>;

/** One-off tools that an administrator starts: part of no composition, covered by the reserve. */
export const TOOL_POOLS = { authcheck_probe: 2, authcheck_rekey: 2 } as const;

/** The supported sets of services that share one PostgreSQL: without and with the external-server link. */
export const POOL_COMPOSITIONS = {
  core: ["gateway", "workers"],
  core_with_link: ["gateway", "workers", "authcheck", "memory-callexec", "exporter", "intake", "reconciler", "probe"],
} as const satisfies Record<string, readonly PoolService[]>;

/** Connections no pool may count on: PostgreSQL's own superuser_reserved_connections; backup, restore and an administrator. */
export const POOL_RESERVE = { superuser: 3, maintenance: 10 } as const;

/** The maximum of a pool of a service; a pool the service does not have is an error of the code that asks for it. */
export function poolMax(service: PoolService, pool: string): number {
  const pools: Record<string, number> = POOL_BUDGET[service].pools;
  if (!Object.hasOwn(pools, pool)) throw new Error(`the service ${service} has no connection pool ${pool} (pool-budget.ts)`);
  return pools[pool]!;
}

/** All connections a service may keep open: its pools and its dedicated clients. */
export function serviceConnections(service: PoolService): number {
  const { pools, clients } = POOL_BUDGET[service];
  return [...Object.values(pools), ...Object.values(clients)].reduce((sum: number, n: number) => sum + n, 0);
}

/** All connections the services of a composition may keep open. */
export function compositionConnections(composition: keyof typeof POOL_COMPOSITIONS): number {
  return POOL_COMPOSITIONS[composition].reduce((sum: number, service) => sum + serviceConnections(service), 0);
}
