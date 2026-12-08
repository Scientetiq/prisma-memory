// Bridge pools to edge-pg: «revocation» — edge_writer, 2 connections, only revoke and watermark; «publication» —
// edge_writer, 4; «logs» — edge_logship, 1. Revocation never waits for the publication pool: it has its own connections, and a hundred
// heavy publication batches queue in their own pool (test relay.pg.test.ts: revoke with 100 concurrent trees —
// under a second). Each call is one SELECT statement of one edge_* function (its own transaction); the bridge
// writes no SQL against tables.
//
// Sign-in: socket (pg.host — a folder) — peer, no password; over the network — SCRAM, the role password is file pg-<role> in the keys folder.
// TLS (pg.tls): the edge-pg CA, the client certificate of its role (pg_hba on the edge — hostssl … clientcert=verify-full: CN = role) and
// the server certificate fingerprint from the anchors (bridge.edge_pg_cert_sha256) — a substituted edge-pg does not pass even with the «right» CA.
// Files: edge-pg-ca.crt, edge-pg-<role>.crt, edge-pg-<role>.key.
//
// Limits on data from the edge — one code for a bridge host and for a container on the memory server: next to the server
// statement_timeout — the client's own reply wait limit (query_timeout: a silent edge server does not hold the connection
// forever), an explicit SCRAM iteration limit and the edge-wire.ts protocol guard on every connection (message size, reply rows and bytes,
// NOTIFY flood).
import { createHash } from "node:crypto";
import pg from "pg";
import type { BridgeConfig } from "./config.ts";
import { EdgePgClient } from "./edge-wire.ts";
import { readCred, readCredText } from "./mtls.ts";

export type Lane = "revoke" | "publish" | "logs";
export type BridgeDbRole = "edge_writer" | "edge_logship";

export const LANES: Readonly<Record<Lane, { role: BridgeDbRole; max: number; statementTimeoutMs: number }>> = {
  revoke: { role: "edge_writer", max: 2, statementTimeoutMs: 10_000 },
  publish: { role: "edge_writer", max: 4, statementTimeoutMs: 60_000 },
  logs: { role: "edge_logship", max: 1, statementTimeoutMs: 10_000 },
};

export const PG_TLS_FILES = {
  ca: "edge-pg-ca.crt",
  cert: (role: BridgeDbRole) => `edge-pg-${role}.crt`,
  key: (role: BridgeDbRole) => `edge-pg-${role}.key`,
} as const;

/** What the bridge code needs from the database: one query in a lane. Tests substitute a fake. */
export interface BridgeDb {
  query<R extends Record<string, unknown> = Record<string, unknown>>(lane: Lane, text: string, values?: readonly unknown[]): Promise<R[]>;
  /** How many calls wait for a connection in the lane (Health.queue_depth). */
  waiting(lane: Lane): number;
  end(): Promise<void>;
}

const isSocketDir = (host: string): boolean => host.startsWith("/");

/** The client waits for the server's answer this much longer than the server statement_timeout (the server answers itself if alive). */
export const QUERY_TIMEOUT_SLACK_MS = 2_000;
/** SCRAM iterations — no more (edge-pg uses 4096; a huge number from the edge server would occupy the thread for minutes). */
export const SCRAM_MAX_ITERATIONS = 100_000;

/** Checking the edge-pg certificate: only the fingerprint from the anchors (the host name differs between installations, the fingerprint is one). */
export function edgePgPinCheck(pin: string): (host: string, cert: { raw?: Buffer }) => Error | undefined {
  const want = pin.toLowerCase();
  return (_host, cert) => {
    const got = cert?.raw ? createHash("sha256").update(cert.raw).digest("hex") : "";
    return got === want ? undefined : new Error("edge_pg_cert_pin");
  };
}

/** Lane pool parameters. No password for a network sign-in or no TLS files — CredentialMissing (the file name). */
export function poolConfig(cfg: BridgeConfig["pg"], lane: Lane, credsDir: string, edgePgPin: string): pg.PoolConfig {
  const l = LANES[lane];
  const socket = isSocketDir(cfg.host);
  const c = {
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    user: l.role,
    max: l.max,
    application_name: `memory-relay-${lane}`,
    statement_timeout: l.statementTimeoutMs,
    query_timeout: l.statementTimeoutMs + QUERY_TIMEOUT_SLACK_MS,
    idle_in_transaction_session_timeout: l.statementTimeoutMs,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 60_000,
    scramMaxIterations: SCRAM_MAX_ITERATIONS,
    Client: EdgePgClient,
  } as pg.PoolConfig;
  if (!socket) c.password = readCredText(credsDir, `pg-${l.role}`);
  if (cfg.tls && !socket) {
    c.ssl = {
      ca: readCred(credsDir, PG_TLS_FILES.ca),
      cert: readCred(credsDir, PG_TLS_FILES.cert(l.role)),
      key: readCred(credsDir, PG_TLS_FILES.key(l.role)),
      rejectUnauthorized: true,
      checkServerIdentity: edgePgPinCheck(edgePgPin),
    } as pg.PoolConfig["ssl"];
  }
  return c;
}

/** Three pools (one per lane); errors of idle connections do not bring the process down — the next call will see them. */
export function makePools(cfg: BridgeConfig["pg"], credsDir: string, edgePgPin: string): BridgeDb {
  const pools = {} as Record<Lane, pg.Pool>;
  for (const lane of Object.keys(LANES) as Lane[]) {
    pools[lane] = new pg.Pool(poolConfig(cfg, lane, credsDir, edgePgPin));
    pools[lane].on("error", () => undefined);
  }
  return poolDb(pools);
}

/** BridgeDb over ready pools (tests give their own pools with SET ROLE). */
export function poolDb(pools: Readonly<Record<Lane, pg.Pool>>): BridgeDb {
  return {
    async query<R extends Record<string, unknown>>(lane: Lane, text: string, values: readonly unknown[] = []): Promise<R[]> {
      const r = await pools[lane].query<R>(text, values as unknown[]);
      return r.rows;
    },
    waiting(lane) {
      return pools[lane].waitingCount;
    },
    async end() {
      await Promise.all(Object.values(pools).map((p) => p.end().catch(() => undefined)));
    },
  };
}
