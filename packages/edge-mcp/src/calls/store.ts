// The queue of calls from outside in the edge database (contracts/edge/calls.md 9.3, 9.4): the ONLY module of edge-mcp that
// writes into the schema calls. What goes into a payload column is typed by @memory/wire/calls-edge: an envelope, a body
// header or a body record can be passed here only as the sealed type the sealing functions of the wire make, so plaintext
// in the database is a type error (test/calls-store.test.ts also keeps every other module free of writes into calls.*).
// The deadlines run on the database clock (clock_timestamp()); the process keeps no time of a row of its own. created_at is
// the moment the row became queued: a row inserted to wait for its body gets it again when the body is whole (bodyDone), so
// every deadline of a call whose body comes by an upload link — the 120 s, the 10 minutes, the 150 s of memory_status, the
// order of calls_take — runs from the moment its body is complete, not from the issue of the link.
// A body call is admitted (admitBody) under a lock of its person inside one transaction when the pool gives a client
// (pg.Pool.connect): the count of the person's body calls, the withdrawal of the oldest unused link of the same connection
// at the limit, the row and its ticket — so the limit holds under concurrency, also across edge-mcp processes, and a sweep
// never sees a link's row without its ticket.
import type { EdgeQueryable } from "@memory/edge-core";
import type { SealedCallBodyHead, SealedCallBodyRecord, SealedCallEnvelope } from "@memory/wire/calls-edge";

/** The live states: a row in one of them carries its envelope (and its body). */
export const LIVE_STATES = ["awaiting_body", "queued", "taken"] as const;

/** The state of a call row as memory_status and the waiter see it. */
export interface CallRow {
  state: string;
  kind: number;
  takes: number;
  /** the row is at least STATUS_EXPIRE_SEC old by the edge clock */
  old: boolean;
}

/** A ticket claimed by a PUT. */
export interface ClaimedTicket {
  callId: string;
  connectionId: string;
  personId: string;
  maxBytes: number;
}

/** The SQL that wipes the payload of a row (envelope and body columns; the body records go by the trigger). */
const WIPE = "blob = NULL, body_head = NULL, body_records = NULL, body_bytes = NULL";
/** The live body calls of a person (waiting for a body, or queued and taken with one). */
const BODY_CALLS = `SELECT count(*) AS n FROM calls.queue WHERE person_id = $1::uuid
          AND (state = 'awaiting_body' OR (state IN ('queued', 'taken') AND body_head IS NOT NULL))`;

/** A client of one transaction (pg.PoolClient). */
interface TxClient extends EdgeQueryable { release(err?: unknown): void }

/** What admitBody decided: the row (and its ticket) written, or the person's limit. withdrawn — the ids of links given up for it. */
export type Admitted = { ok: true; expiresAt: Date | null; withdrawn: string[] } | { ok: false; withdrawn: string[] };

export class CallStore {
  constructor(private readonly db: EdgeQueryable & { connect?: () => Promise<TxClient> }) {}

  /**
   * A body call of a person: the row (awaiting_body), and for a link its ticket, only while the person has fewer than max live
   * body calls. replaceLinkOf — a new link of this connection at the limit withdraws its oldest link nobody is uploading to
   * (a ticket never claimed). One transaction under the person's lock when the pool gives a client; otherwise (a test double)
   * the same statements one after another.
   */
  async admitBody(r: { id: string; connectionId: string; personId: string; blob: SealedCallEnvelope; max: number; replaceLinkOf?: string;
                       ticket?: { hash: Buffer; maxBytes: number; ttlSec: number } }): Promise<Admitted> {
    const tx = typeof this.db.connect === "function" ? await this.db.connect() : null;
    const q = tx ?? this.db;
    let open = false;
    try {
      if (tx) {
        await tx.query("BEGIN");
        open = true;
        await tx.query("SELECT pg_advisory_xact_lock(hashtextextended('calls.person:' || $1::text, 0))", [r.personId]);
      }
      const withdrawn: string[] = [];
      let n = Number((await q.query<{ n: string | number }>(BODY_CALLS, [r.personId])).rows[0]?.n ?? 0);
      if (n >= r.max && r.replaceLinkOf) {
        const old = await q.query<{ id: string }>(
          `UPDATE calls.queue SET state = 'withdrawn', closed_at = clock_timestamp(), ${WIPE}
            WHERE id = (SELECT q.id FROM calls.queue q WHERE q.connection_id = $1::uuid AND q.state = 'awaiting_body'
                           AND NOT EXISTS (SELECT 1 FROM calls.tickets t WHERE t.call_id = q.id AND t.used_at IS NOT NULL)
                         ORDER BY q.created_at, q.id LIMIT 1)
              AND state = 'awaiting_body' RETURNING id`, [r.replaceLinkOf]);
        for (const x of old.rows) withdrawn.push(x.id);
        n -= old.rows.length;
      }
      if (n >= r.max) {
        if (tx) await tx.query(withdrawn.length ? "COMMIT" : "ROLLBACK");
        open = false;
        return { ok: false, withdrawn };
      }
      await q.query(
        "INSERT INTO calls.queue (id, kind, connection_id, person_id, state, blob) VALUES ($1::uuid, 1, $2::uuid, $3::uuid, 'awaiting_body', $4::bytea)",
        [r.id, r.connectionId, r.personId, r.blob]);
      let expiresAt: Date | null = null;
      if (r.ticket) {
        const t = await q.query<{ expires_at: Date | string }>(
          `INSERT INTO calls.tickets (hash, call_id, connection_id, person_id, max_bytes, expires_at)
           VALUES ($1::bytea, $2::uuid, $3::uuid, $4::uuid, $5::bigint, clock_timestamp() + make_interval(secs => $6::int))
           RETURNING expires_at`,
          [r.ticket.hash, r.id, r.connectionId, r.personId, r.ticket.maxBytes, r.ticket.ttlSec]);
        expiresAt = new Date(t.rows[0]!.expires_at);
      }
      if (tx) await tx.query("COMMIT");
      open = false;
      return { ok: true, expiresAt, withdrawn };
    } catch (e) {
      if (tx && open) await tx.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      tx?.release();
    }
  }

  /** A new row: queued (a call without a body, a status request) or awaiting_body (a body still to come). */
  async insert(r: { id: string; kind: 1 | 2; connectionId: string; personId: string; state: "queued" | "awaiting_body"; blob: SealedCallEnvelope }): Promise<void> {
    await this.db.query(
      "INSERT INTO calls.queue (id, kind, connection_id, person_id, state, blob) VALUES ($1::uuid, $2::smallint, $3::uuid, $4::uuid, $5::text, $6::bytea)",
      [r.id, r.kind, r.connectionId, r.personId, r.state, r.blob]);
  }

  /** One sealed body record of a row that waits for its body (seq 0…200, the trailer last). */
  async record(callId: string, seq: number, data: SealedCallBodyRecord): Promise<void> {
    await this.db.query(
      `INSERT INTO calls.chunks (call_id, seq, data)
         SELECT q.id, $2::int, $3::bytea FROM calls.queue q WHERE q.id = $1::uuid AND q.state = 'awaiting_body'`,
      [callId, seq, data]);
  }

  /**
   * The body is whole: its header and size on the row, the row queued (wakes the bridge) and its deadlines start now
   * (created_at). false — the row left awaiting_body.
   */
  async bodyDone(callId: string, head: SealedCallBodyHead, records: number, sealedBytes: number): Promise<boolean> {
    const r = await this.db.query(
      `UPDATE calls.queue SET body_head = $2::bytea, body_records = $3::int, body_bytes = $4::bigint, state = 'queued',
              created_at = clock_timestamp()
        WHERE id = $1::uuid AND state = 'awaiting_body' RETURNING id`, [callId, head, records, sealedBytes]);
    return r.rows.length === 1;
  }

  /** The body records written so far are dropped (an upload that broke off); the row keeps waiting for its body. */
  async dropRecords(callId: string): Promise<void> {
    await this.db.query("DELETE FROM calls.chunks WHERE call_id = $1::uuid", [callId]);
  }

  /**
   * Claim a ticket for one PUT: unknown, used, expired, of a connection that is revoked or expired, or of a row that no longer
   * waits for its body — null, all the same. Exactly one PUT claims (the update is the lock).
   */
  async claim(hash: Buffer): Promise<ClaimedTicket | null> {
    const r = await this.db.query<{ call_id: string; connection_id: string; person_id: string; max_bytes: string | number }>(
      `UPDATE calls.tickets t SET used_at = clock_timestamp()
         FROM calls.queue q, edge_connections c
        WHERE t.hash = $1::bytea AND t.used_at IS NULL AND t.expires_at > clock_timestamp()
          AND q.id = t.call_id AND q.state = 'awaiting_body'
          AND c.connection_id = t.connection_id AND c.state = 'active'
          AND c.expires_at > clock_timestamp() AND c.idle_expires_at > clock_timestamp()
       RETURNING t.call_id, t.connection_id, t.person_id, t.max_bytes`, [hash]);
    const row = r.rows[0];
    return row ? { callId: row.call_id, connectionId: row.connection_id, personId: row.person_id, maxBytes: Number(row.max_bytes) } : null;
  }

  /** A ticket that may not be tried again (too many attempts): it expires now; the sweep then withdraws its row. */
  async retire(hash: Buffer): Promise<void> {
    await this.db.query("UPDATE calls.tickets SET expires_at = clock_timestamp() WHERE hash = $1::bytea", [hash]);
  }

  /** A PUT that did not end in a queued row gives its ticket back (it stays bound to the same row and expiry). */
  async release(hash: Buffer): Promise<void> {
    await this.db.query("UPDATE calls.tickets SET used_at = NULL WHERE hash = $1::bytea", [hash]);
  }

  /** The row of a waiter, by id (the waiter's own row). */
  async state(id: string): Promise<string | null> {
    const r = await this.db.query<{ state: string }>("SELECT state FROM calls.queue WHERE id = $1::uuid", [id]);
    return r.rows[0]?.state ?? null;
  }

  /** The row of a call of this connection for memory_status (kind 1 only); null — no such call of this connection. */
  async callOf(id: string, connectionId: string, expireSec: number): Promise<CallRow | null> {
    const r = await this.db.query<{ state: string; kind: number; takes: number; old: boolean }>(
      `SELECT state, kind, takes, clock_timestamp() - created_at >= make_interval(secs => $3::int) AS old
         FROM calls.queue WHERE id = $1::uuid AND connection_id = $2::uuid AND kind = 1`, [id, connectionId, expireSec]);
    const row = r.rows[0];
    return row ? { state: row.state, kind: Number(row.kind), takes: Number(row.takes), old: row.old === true } : null;
  }

  /** Not taken in time: queued → withdrawn, wiped. false — a poll took it first (the wait goes on). */
  async withdraw(id: string): Promise<boolean> {
    const r = await this.db.query(
      `UPDATE calls.queue SET state = 'withdrawn', closed_at = clock_timestamp(), ${WIPE} WHERE id = $1::uuid AND state = 'queued' RETURNING id`, [id]);
    return r.rows.length === 1;
  }

  /** A row whose body will never come (the link is gone, the key is gone): awaiting_body → withdrawn, wiped. false — it was not waiting. */
  async abandon(id: string): Promise<boolean> {
    const r = await this.db.query(
      `UPDATE calls.queue SET state = 'withdrawn', closed_at = clock_timestamp(), ${WIPE} WHERE id = $1::uuid AND state = 'awaiting_body' RETURNING id`, [id]);
    return r.rows.length === 1;
  }

  /**
   * The row of a search call that ended (withdrawn, closed, expired) is deleted at once: a search is not a write, nothing asks
   * about it later (memory_status never sees its id). A live row (queued, taken, running, answered) stays. false — the row is
   * still live, or absent.
   */
  async dropEnded(id: string): Promise<boolean> {
    const r = await this.db.query(
      "DELETE FROM calls.queue WHERE id = $1::uuid AND state = ANY (ARRAY['closed', 'withdrawn', 'expired']) RETURNING id", [id]);
    return r.rows.length === 1;
  }

  /** The answer of a row, read once: answered → closed and the answer deleted in the same statement. null — none (yet). */
  async takeAnswer(id: string): Promise<Buffer | null> {
    const r = await this.db.query<{ answer: Buffer }>(
      `WITH old AS (SELECT id, answer FROM calls.queue WHERE id = $1::uuid AND state = 'answered' FOR UPDATE)
       UPDATE calls.queue q SET answer = NULL, state = 'closed', closed_at = clock_timestamp()
         FROM old WHERE q.id = old.id RETURNING old.answer`, [id]);
    return r.rows[0]?.answer ?? null;
  }

  /**
   * At start: every queued row and every row waiting for a body is withdrawn — their answer keys died with the last process.
   * alive — the ids this process still waits or uploads for (a start when writing is switched on again, after the gate
   * already admitted calls): they are spared, as the sweep spares them.
   */
  async withdrawAtStart(alive: readonly string[] = []): Promise<number> {
    const r = await this.db.query(
      `UPDATE calls.queue SET state = 'withdrawn', closed_at = clock_timestamp(), ${WIPE}
        WHERE (state = 'queued' OR state = 'awaiting_body') AND NOT (id = ANY ($1::uuid[])) RETURNING id`, [alive]);
    return r.rows.length;
  }

  /**
   * Writing switched off and nothing of the lane in flight (switch.ts): one statement ends every row the deadlines of 9.4
   * would still have to reach while the timer is stopped — a live row (waiting for a body, queued, taken) is expired and
   * its envelope and body wiped, an answer nobody read is closed and deleted. The inner record of each call stays for
   * memory_status. Returns the number of rows ended.
   */
  async expireLive(): Promise<number> {
    const r = await this.db.query(
      `UPDATE calls.queue SET state = CASE WHEN state = 'answered' THEN 'closed' ELSE 'expired' END, answer = NULL,
              closed_at = clock_timestamp(), ${WIPE}
        WHERE state = ANY (ARRAY['awaiting_body', 'queued', 'taken', 'answered']) RETURNING id`);
    return r.rows.length;
  }

  /**
   * The deadlines of 9.4, once a second (alive — the ids this process still waits or uploads for):
   *   queued older than 120 s without a waiter → withdrawn; awaiting_body without a live ticket and without an upload →
   *   withdrawn; taken older than 10 minutes without an acknowledgement → expired; an answer nobody read for 60 s → closed and
   *   deleted; a status request that ended → deleted at once (nothing reads it again); a row without payload older than 24 hours
   *   → deleted. "Older" is by created_at, which for a call whose body came by link is the moment its body was complete.
   */
  async sweep(alive: readonly string[]): Promise<void> {
    await this.db.query(
      `UPDATE calls.queue SET state = 'withdrawn', closed_at = clock_timestamp(), ${WIPE}
        WHERE (state = 'queued' AND created_at < clock_timestamp() - interval '120 seconds' AND NOT (id = ANY ($1::uuid[])))
           OR (state = 'awaiting_body' AND NOT (id = ANY ($1::uuid[]))
               AND NOT EXISTS (SELECT 1 FROM calls.tickets t WHERE t.call_id = calls.queue.id AND t.expires_at > clock_timestamp()))`,
      [alive]);
    await this.db.query(
      `UPDATE calls.queue SET state = 'expired', closed_at = clock_timestamp(), ${WIPE}
        WHERE state = 'taken' AND created_at < clock_timestamp() - interval '10 minutes'`);
    await this.db.query(
      `UPDATE calls.queue SET answer = NULL, state = 'closed', closed_at = clock_timestamp()
        WHERE state = 'answered' AND answered_at < clock_timestamp() - interval '60 seconds'`);
    await this.db.query(
      `DELETE FROM calls.queue WHERE state <> ALL (ARRAY['awaiting_body', 'queued', 'taken', 'answered'])
          AND (created_at < clock_timestamp() - interval '24 hours' OR (kind = 2 AND NOT (id = ANY ($1::uuid[]))))`, [alive]);
  }

  /** Back-pressure: the live body calls of a person (waiting for a body, or queued and taken with one). */
  async bodyCallsOf(personId: string): Promise<number> {
    const r = await this.db.query<{ n: string | number }>(BODY_CALLS, [personId]);
    return Number(r.rows[0]?.n ?? 0);
  }

  /**
   * Back-pressure: the sealed bytes of the bodies that are whole (rows past awaiting_body). Bodies being written are counted
   * by the lane's reservations instead, so a body is never counted twice nor missed while it is written.
   */
  async chunkBytes(): Promise<number> {
    const r = await this.db.query<{ n: string | number }>(
      `SELECT coalesce(sum(octet_length(c.data)), 0) AS n FROM calls.chunks c JOIN calls.queue q ON q.id = c.call_id
        WHERE q.state <> 'awaiting_body'`);
    return Number(r.rows[0]?.n ?? 0);
  }
}
