/**
 * COMMIT that fails loudly: the bridge may not import @memory/shared (tools/edge/allowed-deps.json), so it keeps its own
 * copy of the contract of commitOrThrow in packages/shared/src/db.ts. PostgreSQL answers COMMIT of an aborted transaction
 * with the ROLLBACK tag and raises nothing — the writes are gone; that answer is thrown as TransactionRolledBack and never
 * reported as success. Only that tag is a failure. Every copy is checked against one test vector:
 * packages/shared/test/fixtures/commit-or-throw.json.
 */
export class TransactionRolledBack extends Error {
  readonly code = "transaction_rolled_back";
  constructor() {
    super("The transaction was rolled back by the server: a statement inside it failed");
    this.name = "TransactionRolledBack";
  }
}

export async function commitOrThrow(c: { query: (sql: string) => Promise<unknown> }): Promise<void> {
  const r = await c.query("COMMIT") as { command?: string } | null | undefined;
  if (r?.command === "ROLLBACK") throw new TransactionRolledBack();
}
