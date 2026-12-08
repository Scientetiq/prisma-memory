// The way to the gateway (contracts/edge/calls.md 8.3): the unix socket of the `calls` listener, mounted into this
// container only, one route POST /internal/v1/edge-calls/{id} with the bearer token of the executor. The route is
// idempotent by id: a request whose connection broke is sent again with the same id and gets the stored answer, never a
// second run. 202 {state: running} — the call still runs under this id (another request of ours): asked again.
import { request as httpRequest, type IncomingMessage } from "node:http";
import { EDGE_CALL_CONTENT_TYPE } from "@memory/shared";

export const CALLS_CONTENT_TYPE = EDGE_CALL_CONTENT_TYPE;
const ANSWER_MAX_BYTES = 1024 * 1024;
/** One request: the gateway waits up to 25 s on a repeated running id, a tool may take longer. */
const REQUEST_TIMEOUT_MS = 120_000;

export type GatewayHead = Record<string, unknown> & { kind: "call" | "status" };

/** What the gateway said: an answer to seal, or nothing to answer and why. */
export type GatewayOutcome =
  | { answer: Record<string, unknown> }
  | { none: "running" | "unknown" | "mismatch" | "refused_frame" | "not_found" | "unreachable" | "bad_answer" };

export interface GatewayOptions {
  socketPath: string;
  token: string;
  /** how long broken connections and 202 running are retried in all */
  retryForMs?: number;
  /** pause between attempts */
  retryEveryMs?: number;
}

export function buildFrame(head: GatewayHead, payload: Uint8Array = new Uint8Array()): Buffer {
  const h = Buffer.from(JSON.stringify(head), "utf8");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(h.length, 0);
  return Buffer.concat([len, h, payload]);
}

export class GatewayClient {
  constructor(private readonly o: GatewayOptions) {}

  async send(id: string, head: GatewayHead, payload?: Uint8Array): Promise<GatewayOutcome> {
    const frame = buildFrame(head, payload);
    const until = Date.now() + (this.o.retryForMs ?? 120_000);
    const pause = this.o.retryEveryMs ?? 1_000;
    let last: GatewayOutcome = { none: "unreachable" };
    try {
      for (;;) {
        let r: { status: number; json: unknown } | null = null;
        try { r = await this.post(id, frame); } catch { r = null; }
        if (r) {
          if (r.status === 200) {
            const a = r.json;
            return a && typeof a === "object" && !Array.isArray(a) && (a as { v?: unknown }).v === 1 ? { answer: a as Record<string, unknown> } : { none: "bad_answer" };
          }
          if (r.status === 409) return { none: "mismatch" };
          if (r.status === 400 || r.status === 413) return { none: "refused_frame" };
          if (r.status === 404) return { none: "not_found" };
          if (r.status === 202) {
            const state = (r.json as { state?: unknown } | null)?.state;
            if (state !== "running") return { none: "unknown" };
            last = { none: "running" };
          } else last = { none: "unreachable" };
        } else last = { none: "unreachable" };
        if (Date.now() + pause >= until) return last;
        await new Promise((res) => setTimeout(res, pause));
      }
    } finally {
      frame.fill(0);
    }
  }

  private post(id: string, frame: Buffer): Promise<{ status: number; json: unknown }> {
    return new Promise((resolve, reject) => {
      let settled = false;
      const fail = (e: unknown) => { if (!settled) { settled = true; reject(e); } };
      const req = httpRequest({
        socketPath: this.o.socketPath, method: "POST", path: `/internal/v1/edge-calls/${id}`,
        headers: { host: "calls", authorization: `Bearer ${this.o.token}`, "content-type": CALLS_CONTENT_TYPE, "content-length": frame.length },
      }, (res: IncomingMessage) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (c: Buffer) => {
          size += c.length;
          if (size > ANSWER_MAX_BYTES) { req.destroy(new Error("answer too large")); return; }
          chunks.push(c);
        });
        res.on("end", () => {
          if (settled) return;
          settled = true;
          let json: unknown = null;
          try { const t = Buffer.concat(chunks).toString("utf8"); json = t ? JSON.parse(t) : null; } catch { json = null; }
          resolve({ status: res.statusCode ?? 0, json });
        });
        res.on("error", fail);
      });
      req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error("timeout")));
      req.on("error", fail);
      req.end(frame);
    });
  }
}
