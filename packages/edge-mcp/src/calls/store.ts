// The queue of calls from outside in the edge database (contracts/edge/calls.md 9.3, 9.4): the ONLY module of edge-mcp that
// writes into the schema calls. What goes into a payload column is typed by @memory/wire/calls-edge: an envelope, a body
// header or a body record can be passed here only as the sealed type the sealing functions of the wire make, so plaintext
// in the database is a type error (test/calls-store.test.ts also keeps every other module free of writes into calls.*).
// The deadlines run on the database clock (clock_timestamp()); the process keeps no time of a row of its own. created_at is
// the moment the row became queued: a row inserted to wait for its body gets it again when the body is whole (bodyDone), so
// every deadline of a call whose body comes by an upload link — the 120 s, the 10 minutes, the 150 s of memory_status, the
// order of calls_take — runs from the moment its body is complete, not from the issue of the link.
// Two counts of a person are decided under a lock of the person inside one transaction when the pool gives a client
// (pg.Pool.connect), so they hold under concurrency, also across edge-mcp processes, and a sweep never sees a link's row
// without its ticket:
//   - pending links (admitLink): rows waiting for their body whose live ticket nobody has claimed — at most per connection
//     and per person; at a cap the link is refused with the seconds until the first pending link of that scope expires;
//   - bodies in flight (admitInline, claim): a body being written (an inline body, or a claimed ticket) or queued or taken
//     with its body — at most per person; an inline body and the claim of a PUT are refused at the cap.
// No admission ever withdraws another row.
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
/**
 * The bodies in flight of a person: queued or taken with a body, or waiting for a body that is being written — an inline body
 * (a row without a ticket) or a claimed ticket. A row whose ticket nobody has claimed is a pending link, not a body.
 */
const BODIES_IN_FLIGHT = `SELECT count(*) AS n FROM calls.queue q WHERE q.person_id = $1::uuid
          AND ((q.state IN ('queued', 'taken') AND q.body_head IS NOT NULL)
               OR (q.state = 'awaiting_body'
                   AND NOT EXISTS (SELECT 1 FROM calls.tickets t WHERE t.call_id = q.id AND t.used_at IS NULL)))`;
/**
 * The pending links of a person and of one connection of the person (a live ticket nobody has claimed, its row waiting for
 * its body), and the whole seconds until the first of each expires.
 */
const PENDING_LINKS = `SELECT count(*) FILTER (WHERE q.connection_id = $2::uuid) AS conn, count(*) AS person,
       ceil(extract(epoch FROM min(t.expires_at) FILTER (WHERE q.connection_id = $2::uuid) - clock_timestamp())) AS conn_left,
       ceil(extract(epoch FROM min(t.expires_at) - clock_timestamp())) AS person_left
  FROM calls.queue q JOIN calls.tickets t ON t.call_id = q.id
 WHERE q.person_id = $1::uuid AND q.state = 'awaiting_body' AND t.used_at IS NULL AND t.expires_at > clock_timestamp()`;
const INSERT_ROW = "INSERT INTO calls.queue (id, kind, connection_id, person_id, state, blob) VALUES ($1::uuid, 1, $2::uuid, $3::uuid, 'awaiting_body', $4::bytea)";

/** A client of one transaction (pg.PoolClient). */
interface TxClient extends EdgeQueryable { release(err?: unknown): void }

/** What admitLink decided: the row and its ticket written, or a cap of pending links (scope, the cap, seconds until a place frees). */
export type LinkAdmitted =
  | { ok: true; expiresAt: Date }
  | { ok: false; scope: "connection" | "person"; limit: number; retryAfterSec: number };

/** What claim decided: the ticket claimed; "busy" — the person's bodies in flight are at the cap (the ticket stays as it was); null — no such live ticket. */
export type Claim = ClaimedTicket | "busy" | null;

const seconds = (x: string | number | null | undefined): number => Math.max(1, Number.isFinite(Number(x)) ? Math.ceil(Number(x)) : 1);

export class CallStore {
  constructor(private readonly db: EdgeQueryable & { connect?: () => Promise<TxClient> }) {}

  /**
   * fn under the lock of the person, in one transaction when the pool gives a client; otherwise (a test double) the same
   * statements one after another. fn says whether its writes commit.
   */
  private async underPerson<T>(personId: string, fn: (q: EdgeQueryable) => Promise<{ value: T; commit: boolean }>): Promise<T> {
    const tx = typeof this.db.connect === "function" ? await this.db.connect() : null;
    const q = tx ?? this.db;
    let open = false;
    try {
      if (tx) {
        await tx.query("BEGIN");
        open = true;
        await tx.query("SELECT pg_advisory_xact_lock(hashtextextended('calls.person:' || $1::text, 0))", [personId]);
      }
      const r = await fn(q);
      if (tx) await tx.query(r.commit ? "COMMIT" : "ROLLBACK");
      open = false;
      return r.value;
    } catch (e) {
      if (tx && open) await tx.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      tx?.release();
    }
  }

  /**
   * An upload link: the row (awaiting_body) and its ticket, only while the connection has fewer than perConnection pending
   * links and the person fewer than perPerson. At a cap nothing is written and nothing is withdrawn; retryAfterSec — until
   * the first pending link of the scope that is full expires.
   */
  async admitLink(r: { id: string; connectionId: string; personId: string; blob: SealedCallEnvelope; perConnection: number; perPerson: number;
                       ticket: { hash: Buffer; maxBytes: number; ttlSec: number } }): Promise<LinkAdmitted> {
    return this.underPerson<LinkAdmitted>(r.personId, async (q) => {
      const p = (await q.query<{ conn: string | number; person: string | number; conn_left: string | number | null; person_left: string | number | null }>(
        PENDING_LINKS, [r.personId, r.connectionId])).rows[0];
      const conn = Number(p?.conn ?? 0), person = Number(p?.person ?? 0);
      if (conn >= r.perConnection) return { value: { ok: false, scope: "connection", limit: r.perConnection, retryAfterSec: seconds(p?.conn_left) }, commit: false };
      if (person >= r.perPerson) return { value: { ok: false, scope: "person", limit: r.perPerson, retryAfterSec: seconds(p?.person_left) }, commit: false };
      await q.query(INSERT_ROW, [r.id, r.connectionId, r.personId, r.blob]);
      const t = await q.query<{ expires_at: Date | string }>(
        `INSERT INTO calls.tickets (hash, call_id, connection_id, person_id, max_bytes, expires_at)
         VALUES ($1::bytea, $2::uuid, $3::uuid, $4::uuid, $5::bigint, clock_timestamp() + make_interval(secs => $6::int))
         RETURNING expires_at`,
        [r.ticket.hash, r.id, r.connectionId, r.personId, r.ticket.maxBytes, r.ticket.ttlSec]);
      return { value: { ok: true, expiresAt: new Date(t.rows[0]!.expires_at) }, commit: true };
    });
  }

  /** An inline body: the row (awaiting_body, no ticket), only while the person has fewer than max bodies in flight. false — the cap. */
  async admitInline(r: { id: string; connectionId: string; personId: string; blob: SealedCallEnvelope; max: number }): Promise<boolean> {
    return this.underPerson<boolean>(r.personId, async (q) => {
      const n = Number((await q.query<{ n: string | number }>(BODIES_IN_FLIGHT, [r.personId])).rows[0]?.n ?? 0);
      if (n >= r.max) return { value: false, commit: false };
      await q.query(INSERT_ROW, [r.id, r.connectionId, r.personId, r.blob]);
      return { value: true, commit: true };
    });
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
   * waits for its body — null, all the same, whatever the person's bodies in flight. The claim makes the link a body in flight:
   * under the lock of the ticket's person, a ticket that could be claimed is first held (FOR UPDATE), then at max bodies in
   * flight the answer is "busy" and the ticket stays unclaimed and usable. Exactly one PUT claims (the update is the lock).
   */
  async claim(hash: Buffer, max: number): Promise<Claim> {
    const owner = (await this.db.query<{ person_id: string }>("SELECT person_id FROM calls.tickets WHERE hash = $1::bytea", [hash])).rows[0];
    if (!owner) return null;
    return this.underPerson<Claim>(owner.person_id, async (q) => {
      // claimable at all — the same conditions as the update below; a dead ticket is null before the count is read
      const live = await q.query(
        `SELECT 1 FROM calls.tickets t, calls.queue q, edge_connections c
          WHERE t.hash = $1::bytea AND t.used_at IS NULL AND t.expires_at > clock_timestamp()
            AND q.id = t.call_id AND q.state = 'awaiting_body'
            AND c.connection_id = t.connection_id AND c.state = 'active'
            AND c.expires_at > clock_timestamp() AND c.idle_expires_at > clock_timestamp()
          FOR UPDATE OF t`, [hash]);
      if (live.rows.length === 0) return { value: null, commit: false };
      const n = Number((await q.query<{ n: string | number }>(BODIES_IN_FLIGHT, [owner.person_id])).rows[0]?.n ?? 0);
      if (n >= max) return { value: "busy", commit: false };
      const r = await q.query<{ call_id: string; connection_id: string; person_id: string; max_bytes: string | number }>(
        `UPDATE calls.tickets t SET used_at = clock_timestamp()
           FROM calls.queue q, edge_connections c
          WHERE t.hash = $1::bytea AND t.used_at IS NULL AND t.expires_at > clock_timestamp()
            AND q.id = t.call_id AND q.state = 'awaiting_body'
            AND c.connection_id = t.connection_id AND c.state = 'active'
            AND c.expires_at > clock_timestamp() AND c.idle_expires_at > clock_timestamp()
         RETURNING t.call_id, t.connection_id, t.person_id, t.max_bytes`, [hash]);
      const row = r.rows[0];
      return { value: row ? { callId: row.call_id, connectionId: row.connection_id, personId: row.person_id, maxBytes: Number(row.max_bytes) } : null, commit: true };
    });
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

  /** Back-pressure: the bodies in flight of a person. */
  async bodiesInFlightOf(personId: string): Promise<number> {
    const r = await this.db.query<{ n: string | number }>(BODIES_IN_FLIGHT, [personId]);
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
