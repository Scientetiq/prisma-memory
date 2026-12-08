// Source of originals for the edge: the exporter reads a file from the open bucket
// with a separate read-only key (files s3-open-read-access, s3-open-read-secret in the credentials directory; address,
// bucket in the start settings file). No key or address: no source, originals do not go to the edge, all the rest
// works. The exporter does not know the closed bucket.
import { Client } from "minio";
import { allowReachable, checkedAgent, s3GetBuffer, type AnswerJudge, type ModelLookup } from "@memory/shared";

export interface OriginalsSource {
  /** The whole file; over maxBytes is a refusal, the file is never read into memory whole. */
  get(key: string, maxBytes: number): Promise<Buffer>;
}

export function s3OriginalsSource(o: {
  endpoint: string; bucket: string; region: string; accessKey: string; secretKey: string;
  net?: { lookup?: ModelLookup; judge?: AnswerJudge };
}): OriginalsSource {
  const u = new URL(o.endpoint);
  const useSSL = u.protocol === "https:";
  const client = new Client({
    endPoint: u.hostname, port: u.port ? Number(u.port) : useSSL ? 443 : 80, useSSL, accessKey: o.accessKey, secretKey: o.secretKey, region: o.region,
    transportAgent: checkedAgent({ host: u.hostname, tls: useSSL, keepAlive: true, lookup: o.net?.lookup, judge: o.net?.judge ?? allowReachable }),
  });
  const target = { client, bucket: o.bucket, endpoint: o.endpoint };
  return { get: (key, maxBytes) => s3GetBuffer(target, key, undefined, maxBytes) };
}
