// Pools of the inner services: each service connects as its own role (memory_exporter, memory_intake, memory_reconciler)
// with the password from the credentials directory; the address comes from the launch settings file. Errors of idle
// connections go to the log as a code, without the text (it may hold addresses).
import pg from "pg";
import { pgTls } from "@memory/shared/db-pool";
import type { Log } from "./log.ts";

export type DbName = "memory_control" | "memory_open" | "memory_audit";

export interface PoolOpts {
  host: string;
  port: number;
  database: DbName;
  user: string;
  password: string;
  max: number;
  application: string;
}

export function makePool(o: PoolOpts, log: Log): pg.Pool {
  const p = new pg.Pool({
    host: o.host, port: o.port, database: o.database, user: o.user, password: o.password, max: o.max,
    application_name: o.application, connectionTimeoutMillis: 10_000, idleTimeoutMillis: 60_000,
    ssl: pgTls(),
  });
  p.on("error", () => log("warn", "pg_pool_error", { kind: o.database }));
  p.on("connect", (client) => {
    let reported = false;
    client.on("error", (e) => {
      if (reported || client.listenerCount("error") !== 1) return;
      reported = true;
      log("warn", "pg_client_error", { database: o.database, application: o.application, sqlstate: (e as { code?: string }).code ?? null });
    });
  });
  return p;
}

/** A separate connection for LISTEN: pg_notify wakes the loop; a dropped connection reconnects on the polling timer. */
export class Listener {
  private client: pg.Client | null = null;
  private stopped = false;
  /** The TLS option of this connection, read once at the first start: a reconnect must not depend on the root file. */
  private tls: ReturnType<typeof pgTls> | undefined;

  constructor(private readonly opts: Omit<PoolOpts, "max">, private readonly channels: readonly string[],
              private readonly onNotify: (channel: string) => void, private readonly log: Log) {}

  async start(): Promise<void> {
    if (this.stopped || this.client) return;
    this.tls ??= pgTls();
    const c = new pg.Client({ host: this.opts.host, port: this.opts.port, database: this.opts.database, user: this.opts.user,
                              password: this.opts.password, application_name: this.opts.application, connectionTimeoutMillis: 10_000,
                              ssl: this.tls });
    c.on("notification", (n) => this.onNotify(n.channel));
    c.on("error", () => { this.client = null; c.end().catch(() => undefined); });
    c.on("end", () => { if (this.client === c) this.client = null; });
    try {
      await c.connect();
      for (const ch of this.channels) await c.query(`LISTEN ${ch}`);
      this.client = c;
    } catch {
      this.log("warn", "listen_failed", { kind: this.opts.database });
      await c.end().catch(() => undefined);
    }
  }

  /** Whether the channel is alive; if not, reconnect (called by the polling loop). */
  async ensure(): Promise<void> {
    if (!this.client) await this.start();
  }

  async stop(): Promise<void> {
    this.stopped = true;
    const c = this.client;
    this.client = null;
    await c?.end().catch(() => undefined);
  }
}
