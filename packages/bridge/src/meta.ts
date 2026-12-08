// The edge schema version: the bridge build knows the expected version (EDGE_SCHEMA_VERSION, @memory/wire/common) and writes
// it into edge_meta.expected_schema_version — edge_writer may UPDATE only this column (e01). The edge compares
// it with schema_version on every call (edge_call_gate) and answers edge_off on a mismatch. The bridge checks the version at
// start, on GET /v1/health and every 30 s; a mismatch — log line schema_mismatch and refusal 409 to publication calls (revocation,
// the watermark, deleting an original, logs and reconciliation go on: they only remove, report or read).
// While the version cannot be learned (edge-pg unavailable) publication gets 503 edge_unavailable.
import { EDGE_SCHEMA_VERSION } from "@memory/wire/common";
import type { BridgeDb } from "./pg.ts";
import type { RelayLog } from "./routes/types.ts";

export type SchemaState = "unknown" | "ok" | "mismatch";

export class SchemaGuard {
  state: SchemaState = "unknown";
  have: number | null = null;

  constructor(private readonly log: RelayLog, readonly want: number = EDGE_SCHEMA_VERSION) {}

  /** Write the expected version (if different) and read the schema version. An edge-pg error goes out, the state stays as it was. */
  async refresh(db: BridgeDb): Promise<SchemaState> {
    await db.query("publish", "UPDATE edge_meta SET expected_schema_version = $1::int WHERE id AND expected_schema_version IS DISTINCT FROM $1::int", [this.want]);
    const rows = await db.query<{ schema_version: number | string }>("publish", "SELECT schema_version FROM edge_meta WHERE id", []);
    this.observe(rows.length ? Number(rows[0]!.schema_version) : Number.NaN);
    return this.state;
  }

  /** A new observation of the version: a mismatch is logged when it appears and when the version changes, not on every call. */
  observe(have: number): void {
    const known = Number.isInteger(have) ? have : null;
    const next: SchemaState = known === this.want ? "ok" : "mismatch";
    if (next === "mismatch" && (this.state !== "mismatch" || this.have !== known)) this.log("error", "schema_mismatch", { have: known, want: this.want });
    this.state = next;
    this.have = known;
  }
}
