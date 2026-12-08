// Fields of a sign-in check request (contracts/edge/login-check.md) and sealing it. The kind sets the fields:
//   password  — login (already normalized), password, purpose (login or account), step password by default (no field);
//               password_unenrolled — "second factor not set up"; password_ticket — with the code step ticket;
//   authorize — sign-in session, resource, code_challenge hash and the consent version the person was shown (1 or 2);
//   code      — login and second-factor code, and ALWAYS step: "code": without the step @memory/wire does not seal
//               such a request and memory-authcheck does not accept it (request_bad_payload). The field builder sets the
//               step, not the caller: a code request without the step cannot be built here;
//   ping      — the edge's liveness signal (login-check.md): common fields only, no people and no secrets;
//               its common fields are service values (PING_COMMON in client.ts).
// The sign-in link (contracts/edge/links.md 9): password, code and authorize carry link_id and link_kind (linkFields), ping
// never does. A personal link sends no login in password and code: the person is the link's.
// Encryption key — pickAuthcheckKey by the anchors (highest kid with not_after in the future), signing key — chooseSigner
// (signer.ts). No key — null: the check is closed, the person gets "try later".
import type { EdgeAnchors } from "@memory/wire/common";
import { LoginWireError, pickAuthcheckKey, sealLoginCheck, type EdgeAuthSigner, type LoginRequestPayload, type SealedRequest, type WireDeps } from "@memory/wire/login-edge";
import { chooseSigner } from "./signer.ts";

/** The sign-in link a request came through: its id and the kind the prefix letter names (k — personal, t — team). */
export interface CheckLink { id: string; kind: "personal" | "team" }

/** Common to all kinds: transaction, client, client address, sign-in host; the link (absent only on ping). */
export interface CheckCommon { txId: string; clientId: string; ip: string; host: string; link?: CheckLink }

/** login — absent for a personal link (links.md 4, 9). */
export type CheckRequest =
  | { kind: "password"; login?: string; secret: string; purpose: "login" | "account"; step?: "password" | "password_unenrolled" }
  | { kind: "password"; login?: string; secret: string; purpose: "login" | "account"; step: "password_ticket"; ticket: string }
  | { kind: "authorize"; session: string; resource: string; challengeHash: string; consent?: 1 | 2 }
  | { kind: "code"; login?: string; secret: string }
  | { kind: "ping" };

/** The link fields of links.md 9 (login-check.md): link_id and link_kind. */
export interface LinkFields { link_id?: string; link_kind?: "personal" | "team" }

type Fields = Omit<LoginRequestPayload, "v" | "kind" | "ts" | "nonce"> & LinkFields;

/** The two link fields of a request through a link; none without one. */
export function linkFields(c: CheckCommon): LinkFields {
  return c.link ? { link_id: c.link.id, link_kind: c.link.kind } : {};
}

/** Request fields of a kind without v, kind, ts and nonce (sealLoginCheck sets them). */
export function requestFields(r: CheckRequest, c: CheckCommon): Fields {
  const base = { tx_id: c.txId, client_id: c.clientId, ip: c.ip, host: c.host };
  const login = (l: string | undefined) => (l === undefined ? {} : { login: l });
  switch (r.kind) {
    case "password":
      if (r.step === "password_ticket") return { ...base, ...linkFields(c), step: r.step, ...login(r.login), secret: r.secret, purpose: r.purpose, ticket: r.ticket };
      return { ...base, ...linkFields(c), ...login(r.login), secret: r.secret, purpose: r.purpose, ...(r.step && r.step !== "password" ? { step: r.step } : {}) };
    case "authorize":
      return { ...base, ...linkFields(c), session: r.session, resource: r.resource, challenge_hash: r.challengeHash, ...(r.consent ? { consent: r.consent } : {}) };
    case "code":
      return { ...base, ...linkFields(c), step: "code", ...login(r.login), secret: r.secret };
    case "ping":
      return base;
  }
}

export interface SealCheckInput {
  anchors: Pick<EdgeAnchors, "authcheck_keys" | "edge_auth_sign_keys">;
  signers: readonly EdgeAuthSigner[];
  /** uuid of the login.checks row */
  id: string;
  request: CheckRequest;
  common: CheckCommon;
  now: number;
}

/** Sign and seal a request; no encryption or signing key — null. Wrong fields — LoginWireError. */
export function sealCheck(i: SealCheckInput, deps: WireDeps = {}): SealedRequest | null {
  let key;
  try {
    key = pickAuthcheckKey(i.anchors.authcheck_keys, i.now);
  } catch (e) {
    if (e instanceof LoginWireError) return null;
    throw e;
  }
  const signer = chooseSigner(i.anchors, i.signers, i.now);
  if (!signer) return null;
  // the link fields go as they are: the request schema of login-check.md names them (links.md 9)
  const fields = requestFields(i.request, i.common) as Omit<LoginRequestPayload, "v" | "kind" | "ts" | "nonce">;
  return sealLoginCheck({ key, signer, id: i.id, kind: i.request.kind, fields }, { now: () => i.now, ...deps });
}
