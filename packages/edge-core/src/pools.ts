// edge-pg pool of ONE process role: edge-mcp — edge_mcp, edge-auth — edge_auth, edge-logpump — edge_logpump (it may only
// call edge_egress_record, contracts/schema/edge/e01-replica.sql). The edge has one database (memory_edge)
// and one role per process; there is no notion of «data class» here at all — the edge has no code that knows of the
// closed database (pools.test.ts: the module exports nothing on classes or records).
//
// Login: peer over a socket (pg.host is the socket dir, no password); over the network — SCRAM, the role
// password in $CREDENTIALS_DIRECTORY/pg-<role>. Network login, no file —
// refused (credentials_missing): no empty password.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import pg from "pg";
import type { EdgePgConfig } from "./config.ts";

/** Edge process roles in edge-pg (contracts/schema/edge/e00-roles.sql). */
export type EdgeDbRole = "edge_mcp" | "edge_auth" | "edge_logpump";
export const EDGE_DB_ROLES: readonly EdgeDbRole[] = ["edge_mcp", "edge_auth", "edge_logpump"];

/** One edge query's limit: gates and copy reads are short queries; a long one signals trouble. */
export const EDGE_STATEMENT_TIMEOUT_MS = 10_000;

export class EdgeCredentialsError extends Error {
  constructor(readonly role: EdgeDbRole) {
    super(`no password for role ${role} in CREDENTIALS_DIRECTORY`);
    this.name = "EdgeCredentialsError";
  }
}

/** The minimum edge code needs from a pool: a query and closing. Tests replace it with a fake. */
export interface EdgeQueryable {
  query<R extends Record<string, unknown> = Record<string, unknown>>(text: string, values?: readonly unknown[]): Promise<{ rows: R[]; rowCount: number | null }>;
}

const isSocketDir = (host: string) => host.startsWith("/");

/** Network login reads the password from file pg-<role> in the unit's key dir; socket (peer) — none. */
export function edgeDbPassword(cfg: Pick<EdgePgConfig, "host">, role: EdgeDbRole, credentialsDir: string | undefined): string | undefined {
  if (isSocketDir(cfg.host)) return undefined;
  const file = credentialsDir ? join(credentialsDir, `pg-${role}`) : null;
  if (!file || !existsSync(file)) throw new EdgeCredentialsError(role);
  const pw = readFileSync(file, "utf8").trim();
  if (!pw) throw new EdgeCredentialsError(role);
  return pw;
}

/** Pool options: role only from the list, app name = the process (seen in pg_stat_activity), query limit. */
export function edgePoolConfig(cfg: EdgePgConfig, role: EdgeDbRole, proc: string, credentialsDir: string | undefined): pg.PoolConfig {
  if (!EDGE_DB_ROLES.includes(role)) throw new Error(`edgePoolConfig: role ${String(role)} is not an edge process role`);
  return {
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    user: role,
    password: edgeDbPassword(cfg, role, credentialsDir),
    max: cfg.pool_max,
    application_name: proc,
    statement_timeout: EDGE_STATEMENT_TIMEOUT_MS,
    idle_in_transaction_session_timeout: EDGE_STATEMENT_TIMEOUT_MS,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
  };
}

/** Pool of one process role. Errors of idle connections never crash the process — the next query sees them. */
export function edgePool(cfg: EdgePgConfig, role: EdgeDbRole, proc: string, credentialsDir: string | undefined): pg.Pool {
  const pool = new pg.Pool(edgePoolConfig(cfg, role, proc, credentialsDir));
  pool.on("error", () => undefined);
  pool.on("connect", (client) => { client.on("error", () => undefined); });
  return pool;
}
