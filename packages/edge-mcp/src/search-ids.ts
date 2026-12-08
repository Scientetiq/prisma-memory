// search_id of a memory_search result at the edge: its own UUIDv7, kept in process memory 30 minutes, only for the log
// (reading a hit of this result marks mcp_call with the outcome ok_from_search). It grants no access: nothing is read by it.
// A foreign, unknown or old search_id counts as absent, without an error (as at the gateway).

export const SEARCH_ID_TTL_MS = 30 * 60_000;
const MAX = 10_000;

export class SearchIds {
  private readonly ids = new Map<string, { connectionId: string; at: number; records: ReadonlySet<string> }>();

  /** Remember a connection's result and its records; old and extra entries are evicted. */
  remember(id: string, connectionId: string, recordIds: readonly string[], now: number): void {
    this.ids.set(id, { connectionId, at: now, records: new Set(recordIds) });
    for (const [k, v] of this.ids) {
      if (this.ids.size <= MAX && now - v.at <= SEARCH_ID_TTL_MS) break;
      this.ids.delete(k);
    }
  }

  /** This record comes from a result of this connection no older than 30 minutes. */
  matches(id: string | undefined, connectionId: string, recordId: string, now: number): boolean {
    if (!id) return false;
    const v = this.ids.get(id);
    return !!v && v.connectionId === connectionId && now - v.at <= SEARCH_ID_TTL_MS && v.records.has(recordId);
  }

  get size(): number { return this.ids.size; }
}
