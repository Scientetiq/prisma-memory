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

/** How long a LISTEN connection may take to confirm its close before its socket is destroyed, counted from the request
 * of that close. The close of a connection whose start was begun by start() or ensure() and has not succeeded is not
 * forced while its end() is pending and stop() has not been called; when stop() is called while that end() is pending,
 * the time is counted from the call of stop(), also when the rest of its turn takes long. */
const LISTEN_CLOSE_MS = 3_000;

/** The time of LISTEN_CLOSE_MS that begins at this call: `late` resolves when it has run out, clear() ends its
 * timer. */
type CloseTime = { late: Promise<"late">; clear: () => void };
function closeTime(): CloseTime {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<"late">((r) => { timer = setTimeout(() => r("late"), LISTEN_CLOSE_MS); });
  return { late, clear: () => clearTimeout(timer) };
}

/** How long one LISTEN statement may wait for its answer in a start that poll() began: as long as this connection
 * may take to connect (connectionTimeoutMillis in connect()). */
const LISTEN_ANSWER_MS = 10_000;

/** A LISTEN client and its close: confirmed by its end event or by an end() of the listener that resolved. `ended`
 * settles when that end() has resolved or rejected; it is settled from the first for a client not asked to end.
 * `first` is set for the client of a start that start() or ensure() began, until that start has succeeded.
 * `unforced` is true while its close may not be forced yet. `fromStop` is the time that stop() has begun for such a
 * close. */
type ListenConnection = { client: pg.Client; confirmed: boolean; closed: Promise<void>; confirm: () => void;
  closing: Promise<void> | null; ended: Promise<void>; first: boolean; unforced: boolean; fromStop: CloseTime | null };

/** A separate connection for LISTEN: pg_notify wakes the loop; a dropped connection reconnects on the polling timer.
 * It holds at most one connection, one still opening or closing included: a start waits until the previous
 * connection has confirmed its close, later calls of start() and ensure() share a start in progress, unless they still
 * wait for a failed one, and stop() ends the connection and a start in progress and waits for their close. A start
 * sends no further LISTEN once stop() of this listener has been called or its connection has closed: that call is the
 * boundary, not a process shutdown signal, which reaches the listener only when its owner calls stop(). A connection
 * that has ended or begun to close before its start completes does not become the current one. A start that start() or
 * ensure() began waits for its LISTEN answers without a bound. In a start that poll() began, a LISTEN statement left
 * without an answer for ten seconds fails the start as a refused one does. A start keeps the kind it began with,
 * whichever call joins it. A start whose client cannot be built rejects. A start whose connect or LISTEN failed
 * requests the close of its connection, logs the failure unless stop() has been called, and ends when end() of that
 * connection has settled, resolved or rejected, or the close is confirmed, whichever comes first. The calls of start()
 * and ensure() that wait for a failed start that one of them began wait longer: until that end() has settled or, once
 * stop() has been called, until the close is confirmed, whichever comes first. So before stop() an end event that comes
 * while end() is pending ends the start, and the next tick can begin another one, but it does not release those calls.
 * A connection that has ended before its close is requested is not asked to end, and its start ends at once. Once a
 * failed connect or LISTEN has reached its cleanup wait, rejection of the requested close releases that wait. An error
 * event alone can initiate closure while the outstanding operation still awaits an answer, the end of its ten seconds
 * in a start that poll() began, or confirmation of closure. A call of poll() waits for the start it began; a call that
 * finds a start under way returns at once, and when that start ends without a connection the next one begins at once,
 * unless stop() has been called. A close left unconfirmed stays with the listener: the next start waits for it before
 * it builds a client and builds none once stop() has been called, and stop() waits for it and stays pending while it is
 * unconfirmed. A close not confirmed within three seconds of its request is forced by destroying the socket.
 * Destruction requests closure. The listener continues waiting for confirmation by an end event or successful
 * completion of the requested close. That confirmation may never arrive. The close of the connection of a start that
 * start() or ensure() began and that has not succeeded is not forced while its end() is pending and stop() has not been
 * called. When that end() rejects first, the time since the request counts: the socket is destroyed three seconds after
 * the request, or at once if they have passed, and a later stop() does not move that. When stop() is called first, the
 * three seconds run from that call, also when the rest of its turn takes long, and neither a later rejection nor a
 * second stop() moves them. */
export class Listener {
  private current: ListenConnection | null = null;
  /** The client of a start in progress, from its construction until it becomes the current one or is closed. */
  private opening: ListenConnection | null = null;
  /** The closes this listener has begun and that are not confirmed yet. */
  private readonly unconfirmed = new Set<ListenConnection>();
  private stopped = false;
  /** Resolved when stop() is called. */
  private stopNow: () => void = () => undefined;
  private readonly stopping = new Promise<void>((r) => { this.stopNow = r; });
  /** The start in progress, if any; it is cleared when that start settles. */
  private starting: Promise<void> | null = null;
  /** What the calls of start() and ensure() wait for once a start that one of them began has failed; null when that
   * wait is over. No start is in progress because of it: a tick can begin one while it lasts. */
  private startup: Promise<void> | null = null;
  /** A call of poll() found a start under way; read and cleared when that start settles. */
  private owed = false;
  /** The TLS option of this connection, read once at the first start: a reconnect must not depend on the root file. */
  private tls: ReturnType<typeof pgTls> | undefined;

  constructor(private readonly opts: Omit<PoolOpts, "max">, private readonly channels: readonly string[],
              private readonly onNotify: (channel: string) => void, private readonly log: Log) {}

  /** Begins a start, or returns the one under way; with a connection, or after stop(), it begins nothing and returns at
   * once. `bounded` is poll()'s: it says whether the LISTEN statements of a start that this call begins have the bound
   * of LISTEN_ANSWER_MS. A start under way keeps the kind it began with. While `startup` lasts, a call without the
   * bound waits for it alone, also when a start is under way, and begins none. */
  start(bounded = false): Promise<void> {
    if (this.stopped || this.current) return Promise.resolve();
    if (!bounded && this.startup) return this.startup;
    this.starting ??= this.connect(bounded).finally(() => {
      this.starting = null;
      const owed = this.owed;
      this.owed = false;
      // A tick came while this start was under way: with no connection now, its try begins here.
      if (owed && !this.current && !this.stopped) void this.poll();
    });
    return bounded ? this.starting : this.starting.then(() => this.startup ?? undefined);
  }

  private async connect(bounded: boolean): Promise<void> {
    this.tls ??= pgTls();
    await this.closesConfirmed();
    if (this.stopped) return;
    const c = new pg.Client({ host: this.opts.host, port: this.opts.port, database: this.opts.database, user: this.opts.user,
                              password: this.opts.password, application_name: this.opts.application, connectionTimeoutMillis: 10_000,
                              ssl: this.tls });
    let resolve: () => void = () => undefined;
    const conn: ListenConnection = { client: c, confirmed: false, closed: new Promise<void>((r) => { resolve = r; }),
      confirm: () => { conn.confirmed = true; resolve(); }, closing: null, ended: Promise.resolve(),
      first: !bounded, unforced: false, fromStop: null };
    this.opening = conn;
    c.on("notification", (n) => this.onNotify(n.channel));
    // A late error of a connection that has already been replaced leaves the current one in place.
    c.on("error", () => { if (this.current === conn) this.current = null; void this.close(conn); });
    c.on("end", () => { if (this.current === conn) this.current = null; conn.confirm(); });
    // The confirmed close of this connection fails the start, whether or not its connect or LISTEN settles. An error
    // event alone only requests that close: the outstanding connect or LISTEN still waits for its answer, for its
    // bound if it has one, or for the confirmation.
    const closed = conn.closed.then(() => { throw new Error("the connection has closed"); });
    void closed.catch(() => undefined);
    try {
      await Promise.race([c.connect(), closed]);
      for (const ch of this.channels) {
        if (this.stopped || conn.closing || conn.confirmed) throw new Error("the start has ended");
        const answer = c.query(`LISTEN ${ch}`);
        await (bounded ? this.answered(answer, closed) : Promise.race([answer, closed]));
      }
      // A connection that ended or began to close at its last LISTEN answer is a failed start.
      if (conn.closing || conn.confirmed) throw new Error("the connection has closed");
    } catch {
      if (this.opening === conn) this.opening = null;
      const closing = this.close(conn);
      // A connect or LISTEN that shutdown ended is not a failure of the subscription.
      if (!this.stopped) this.warn("listen_failed", { kind: this.opts.database });
      // The calls that wait for a failed start of start() or ensure() wait until end() of its connection has settled,
      // resolved or rejected, or, once stop() has been called, until the close is confirmed, whichever comes first.
      if (conn.first) this.startup = Promise.race([conn.ended, this.stopping.then(() => closing)])
        .then(() => { this.startup = null; });
      // The start itself ends when that end() has settled or the close is confirmed; for a connection that had ended
      // before its close was requested no end() was called, and both waits are over at once. A close that end() left
      // unconfirmed stays with the listener: the next start and stop() wait for it.
      await Promise.race([conn.ended, closing]);
      return;
    }
    if (this.opening === conn) this.opening = null;
    // Shutdown came while this start was connecting: the connection is closed, not kept.
    if (this.stopped) { await this.close(conn); return; }
    conn.first = false;
    this.current = conn;
  }

  /** Waits for the answer of one LISTEN statement of a start that poll() began. The wait fails when the connection
   * confirms its close or when LISTEN_ANSWER_MS have passed without an answer. Its timer is cleared when the wait
   * ends, whichever way, and the start goes on only after that. */
  private async answered(answer: Promise<pg.QueryResult>, closed: Promise<never>): Promise<void> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<"late">((r) => { timer = setTimeout(() => r("late"), LISTEN_ANSWER_MS); });
    try {
      if (await Promise.race([answer, closed, late]) === "late") throw new Error("the LISTEN has no answer");
    } finally { clearTimeout(timer); }
  }

  /** Ends a client once and waits until it has confirmed its close; a later call for the same client, one made from
   * inside that end() included, returns the same wait. The close is recorded before end() is called: an error that the
   * client emits inside that call finds it and begins no second one. A client that has confirmed its close already is
   * not asked to end. A rejected end() confirms nothing, and one that throws counts as one that rejected. A close not
   * confirmed within LISTEN_CLOSE_MS of its request is forced by destroying the socket, once; that confirms nothing,
   * and the wait goes on. For a client marked `first`, the timer runs from the close request. The listener does not
   * request socket destruction while end() remains pending and stop() has not been called. The driver may itself
   * destroy the socket. A rejection of end() that comes first leaves the timer as it is, run out or not; when stop()
   * comes first, the time that it began in its call takes the place of that timer. */
  private close(conn: ListenConnection): Promise<void> {
    if (conn.closing) return conn.closing;
    if (conn.confirmed) return (conn.closing = Promise.resolve());
    this.unconfirmed.add(conn);
    let settled: () => void = () => undefined;
    conn.ended = new Promise<void>((r) => { settled = r; });
    conn.closing = (async () => {
      const fromRequest = closeTime();
      let late = fromRequest.late;
      try {
        // Until end() settles or stop() is called nothing is forced, also when the time has run out meanwhile. A close
        // requested after that call has its time from the request.
        if (conn.first && !this.stopped) {
          conn.unforced = true;
          const over = await Promise.race([conn.closed, conn.ended, this.stopping.then(() => "stop" as const)]);
          conn.unforced = false;
          if (over === "stop" && conn.fromStop) {
            fromRequest.clear();
            late = conn.fromStop.late;
          }
        }
        if (await Promise.race([conn.closed.then(() => "closed" as const), late]) === "late" && !conn.confirmed)
          conn.client.connection.stream.destroy();
      } finally { fromRequest.clear(); conn.fromStop?.clear(); }
      await conn.closed;
      this.unconfirmed.delete(conn);
    })();
    void (async () => {
      try { await conn.client.end(); conn.confirm(); } catch { /* the close is not confirmed by this end() */ }
      settled();
    })();
    return conn.closing;
  }

  /** Waits until the closes begun so far are confirmed. */
  private async closesConfirmed(): Promise<void> {
    await Promise.all([...this.unconfirmed].map((conn) => conn.closing));
  }

  /** Whether the channel is alive; if not, what start() does: it waits for `startup` while that lasts, otherwise for
   * the start under way, or for a new one without the bound. */
  async ensure(): Promise<void> {
    if (!this.current) await this.start();
  }

  /** What the polling timer calls; it never rejects. With a start under way it returns at once and leaves a note: when
   * that start ends without a connection and stop() has not been called, the next one begins at once in this call's
   * place. Otherwise, with no connection and before stop(), it begins a start whose LISTEN statements have the bound
   * and waits for it; a rejection of that start is logged as listen_failed. The timer's callback waits for no call of
   * poll(). */
  async poll(): Promise<void> {
    if (this.starting) { this.owed = true; return; }
    try { await this.start(true); } catch { this.warn("listen_failed", { kind: this.opts.database }); }
  }

  /** Writes a warning to the log; a failure of the log is ignored, so that cleanup and poll() do not depend on it. */
  private warn(code: string, fields: Record<string, unknown>): void {
    try { this.log("warn", code, fields); } catch { /* the warning is lost, the caller goes on */ }
  }

  /** Ends the connection and the client of a start in progress, waits for that start, for the calls that wait for a
   * failed one and for the closes begun so far, and stays pending while a close is unconfirmed; no start follows. For a
   * client marked `first` whose end() is pending the LISTEN_CLOSE_MS begin inside this call; a time left running by a
   * rejection of end() is not begun again, and a second call begins none. From this call on `startup` is also over when
   * that close is confirmed. */
  async stop(): Promise<void> {
    this.stopped = true;
    // Begun here and not where the close learns of this call: work done meanwhile in this turn must not lengthen it.
    for (const conn of this.unconfirmed) if (conn.unforced) conn.fromStop ??= closeTime();
    this.stopNow();
    const conns = [this.current, this.opening];
    this.current = null;
    for (const conn of conns) if (conn) void this.close(conn);
    await this.starting?.catch(() => undefined);
    await this.startup;
    await this.closesConfirmed();
  }
}
