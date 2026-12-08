// Authorization server store: schema login (transactions, sessions, codes) and edge_connections / edge_tokens of the edge
// database. The core (as/*) decides, the store only reads and writes: so the same core is tested both in memory (unit and
// protocol tests) and on the real schema (*-pg.test.ts). Everything that must happen together runs inside tx(): the code exchange
// (code spent, connection, tokens, back channel event), refresh key rotation (the row locked until the end).
// The store holds no secrets: cookies, codes and tokens only as SHA-256.
import type { MfaLevel } from "@memory/wire/common";

export type TxStep = "login" | "consent" | "account" | "account_ok";

/** Second-factor step of the transaction (login.tx.mfa_stage); null — the first screen. */
export type MfaStage = "code" | "password_ticket" | "password_unenrolled";

/** Second-factor step of the transaction: the step, the first-screen e-mail (normalized or null), the code step ticket (password_ticket only). */
export interface TxMfa { stage: MfaStage | null; login: string | null; ticket: string | null }

/** Sign-in transaction of one browser (login.tx). */
export interface LoginTx {
  id: string;
  cookieHash: Buffer;
  host: string;
  clientId: string;
  redirectUri: string;
  state: string | null;
  codeChallenge: string;
  resource: string;
  loginHint: string | null;
  promptLogin: boolean;
  csrf: Buffer;
  step: TxStep;
  personId: string | null;
  createdAt: Date;
  expiresAt: Date;
  /** second-factor step (absent — the first screen), the first-screen e-mail and the code step ticket (never sent to the browser) */
  mfaStage?: MfaStage | null;
  mfaLogin?: string | null;
  mfaTicket?: string | null;
  /** the sign-in link the transaction was started through (contracts/edge/links.md 7); null — none (a transaction of an older build) */
  linkId?: string | null;
  /** started by the root fallback of a team link (links.md 5.2): the issuer is the bare host */
  viaRoot?: boolean;
}

/** Copy of a sign-in session (login.sessions). */
export interface LoginSession { cookieHash: Buffer; personId: string; mfaLevel: MfaLevel; authTime: Date; expiresAt: Date; linkId?: string | null }

/** Authorization code (login.codes) — at issue. */
export interface NewCode {
  hash: Buffer;
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  resource: string;
  grantId: string;
  personId: string;
  mfaLevel: MfaLevel;
  expiresAt: Date;
  /** the sign-in link of the grant */
  linkId?: string | null;
  /** the consent version the person was shown and sent inside with the authorize request (calls.md 12.3); absent — 1 */
  consentVersion?: 1 | 2;
}

/** A code spent by an exchange. */
export type TakenCode = Omit<NewCode, "hash" | "expiresAt">;

export interface NewConnection {
  connectionId: string;
  personId: string;
  clientId: string;
  clientKind: string;
  resource: string;
  grantId: string;
  challengeHash: string;
  codeHash: Buffer;
  mfaLevel: MfaLevel;
  consentVersion: number;
  ipPrefix: string | null;
  createdAt: Date;
  expiresAt: Date;
  idleExpiresAt: Date;
  /** the sign-in link the connection was made through */
  linkId?: string | null;
}

export interface NewToken {
  hash: Buffer;
  kind: "at" | "rt";
  connectionId: string;
  generation: number;
  kRtKid: number | null;
  expiresAt: Date;
}

/** Refresh key under lock together with the connection and the person's card. */
export interface RefreshRow {
  hash: Buffer;
  generation: number;
  kRtKid: number | null;
  tokenExpiresAt: Date;
  rotatedAt: Date | null;
  successorHash: Buffer | null;
  replays: number;
  connectionId: string;
  personId: string;
  clientId: string;
  resource: string;
  state: string;
  expiresAt: Date;
  idleExpiresAt: Date;
  /** second-factor level of the connection (edge_connections.mfa_level): the grace rule on refresh */
  mfaLevel?: string | null;
  /** the sign-in link of the connection */
  linkId?: string | null;
  /** no card — null */
  personActive: boolean | null;
  externalAccess: boolean | null;
  adOkUntil: Date | null;
}

export type RevokeReason = "oauth_revoke" | "account_page" | "refresh_reuse" | "code_reuse" | "evicted" | "expired_idle";

/** Back channel event (bridge-api.yaml BackchannelEvent without seq, at and kind — the bridge adds them). */
export type Backchannel =
  | { kind: "connection_created"; body: { connection_id: string; grant_id: string; person_id: string; client_id: string; resource: string; challenge_hash: string;
      mfa_level: MfaLevel; consent_version: number; created_at: string; expires_at: string; ip_prefix: string | null } }
  | { kind: "connection_revoked"; body: { connection_id: string; reason: RevokeReason } }
  | { kind: "connection_used"; body: { items: Array<{ connection_id: string; at: string }> } }
  | { kind: "refresh_reuse"; body: { connection_id: string; action: "revoked" | "rejected" } }
  | { kind: "person_revoke_all"; body: { person_id: string } };

/** A connection on the <sign-in>/account page: only what the person needs to recognise their connection. */
export interface AccountConnection { connectionId: string; clientId: string; createdAt: Date; lastUsedAt: Date | null }

/** Actions inside one transaction. */
export interface AsTx {
  /** Spend a code with one UPDATE … WHERE used_at IS NULL AND expires_at > now RETURNING; null — absent, expired or already spent. */
  takeCode(hash: Buffer, now: Date): Promise<TakenCode | null>;
  /**
   * Whose code it is (without a row lock): the exchange takes the person lock BEFORE spending the code — the same lock order as
   * "Disconnect all" (person lock, then the person's codes), otherwise two transactions would wait for each other. No code — null.
   */
  codePerson(hash: Buffer): Promise<string | null>;
  /** The sign-in link of a code (without a row lock); no code or no link — null. */
  codeLink(hash: Buffer): Promise<string | null>;
  /** The code was already spent (reuse), not merely unknown or expired. */
  codeWasUsed(hash: Buffer): Promise<boolean>;
  /** Record in the code the connection issued for it. */
  setCodeConnection(hash: Buffer, connectionId: string): Promise<void>;
  /** Revoke the connection issued for a code (code reuse); its id or null. */
  revokeByCode(codeHash: Buffer, now: Date): Promise<string | null>;
  /** Lock the person's connections until the end of the transaction (evicting extra ones without a race). */
  lockPerson(personId: string): Promise<void>;
  /** The person's live connections by created_at (oldest first). */
  activeConnections(personId: string, now: Date): Promise<Array<{ connectionId: string; createdAt: Date }>>;
  insertConnection(c: NewConnection): Promise<void>;
  insertToken(t: NewToken): Promise<void>;
  /** Revoke a connection if it is still live; true — revoked now. */
  revokeConnection(connectionId: string, reason: RevokeReason, now: Date): Promise<boolean>;
  /** Refresh key with its connection under lock (FOR UPDATE); null — no such key. */
  lockRefresh(hash: Buffer): Promise<RefreshRow | null>;
  /** The refresh key is still current (not rotated). */
  refreshIsCurrent(hash: Buffer): Promise<boolean>;
  markRotated(hash: Buffer, successorHash: Buffer, kRtKid: number, now: Date): Promise<void>;
  bumpReplays(hash: Buffer): Promise<void>;
  /** last_used_at and the idle deadline — at most once a minute; true — the mark was set. */
  touchConnection(connectionId: string, now: Date, idleDays: number): Promise<boolean>;
  /** The connection of a token (access or refresh) for revocation. */
  tokenConnection(hash: Buffer): Promise<{ connectionId: string; clientId: string; state: string; linkId?: string | null } | null>;
  backchannel(e: Backchannel): Promise<void>;
  /** Whose connection it is (the <sign-in>/account page revokes only its own); no such — null. */
  connectionOwner(connectionId: string): Promise<string | null>;
  /** "Disconnect all" on <sign-in>/account: revoke all live connections of the person; ids revoked now. */
  revokePersonConnections(personId: string, reason: RevokeReason, now: Date): Promise<string[]>;
  /** Delete the person's sign-in session copies, unused codes and transactions (including account_ok of other browsers). */
  dropPersonSessions(personId: string): Promise<number>;
  /**
   * Revoke up to max connections whose idle time or maximum lifetime is over (reason expired_idle); ids revoked.
   * Rows taken by another transaction are skipped (next cleanup round).
   */
  expireConnections(now: Date, max: number): Promise<string[]>;
}

export interface AsStore {
  tx<T>(fn: (t: AsTx) => Promise<T>): Promise<T>;
  /** The client is disabled by an edge_client_blocks row (the stream item arrived before the setting). */
  clientBlocked(clientId: string): Promise<boolean>;
  createTx(tx: LoginTx): Promise<void>;
  txByCookie(cookieHash: Buffer, now: Date): Promise<LoginTx | null>;
  /** Transaction step and person; the second-factor step of the transaction is reset at the same time. */
  updateTx(id: string, step: TxStep, personId: string | null): Promise<void>;
  /** Second-factor step of the transaction: e-mail → code → password; stage null — the first screen again. */
  setTxMfa(id: string, m: TxMfa): Promise<void>;
  /** Delete a transaction; true — deleted by this call (false — it is gone: another request took it or the cleanup removed it). */
  deleteTx(id: string): Promise<boolean>;
  /** Live copy of a sign-in session by SHA-256 of the cookie secret. */
  liveSession(cookieHash: Buffer, now: Date): Promise<LoginSession | null>;
  /** Write a session copy (factor level only from the registry). */
  putSession(s: LoginSession): Promise<void>;
  /** Write a code (factor level only from the registry). */
  insertCode(c: NewCode): Promise<void>;
  /**
   * A person with "Access from outside" by normalized login: the edge_people copy keeps the login only for those who opted in,
   * so "no card" and "access not enabled" are indistinguishable here — both null. Read only: nothing is written.
   */
  enabledPerson(loginLc: string): Promise<string | null>;
  /** The person of a personal link if active with "Access from outside" on; otherwise null. Read only. */
  enabledPersonById(personId: string): Promise<string | null>;
  /** The person's live connections for <sign-in>/account (newest first). */
  personConnections(personId: string, now: Date): Promise<AccountConnection[]>;
  /** Delete a sign-in session copy (the check service said fail on "Allow": the session is no longer live inside). */
  deleteSession(cookieHash: Buffer): Promise<void>;
}
