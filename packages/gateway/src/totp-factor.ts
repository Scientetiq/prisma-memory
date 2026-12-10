// What the two TOTP factors of this gateway share: the administrators' factor (admin_totp, admin-plane/local-totp.ts) and
// the workplace factor of local accounts (local_totp, workplace-factor.ts). The form of `otp`, the sealing of the secret
// with the settings keyring, the recovery codes, what a setup shows, and the check of a code under the row lock with its
// counter and lock-out. Logic only — the routes live elsewhere.
//
// Each factor binds what it stores to its own purpose and subject (FactorBinding): the panel to the login, the workplace
// to the stable person id and the word "workplace". The sealed plaintext, the hash of a recovery code and the key of the
// advisory lock all carry the binding, so a row of one factor never opens, matches or locks as a row of the other, and a
// row copied to another subject does not open (it fails as "factor unavailable").
import { createHash, randomBytes } from "node:crypto";
import type pg from "pg";
import { normalizeHumanCode, otpauthUri, qrSvg, secretText, TOTP_CODE_INPUT_MAX, totpCodeDigits, totpVerify } from "@memory/shared/factor";
import { decryptWithKey, encryptWithKey, settingsKeyring, type SettingsKeyring } from "@memory/shared";
import type { App } from "./context.ts";
import type { SessionFactor } from "./session.ts";

/** A pending setup is confirmed within this time or not at all. */
export const FACTOR_PENDING_MS = 10 * 60_000;
/** Wrong codes in a row that lock the factor, and for how long. */
export const FACTOR_MAX_BAD = 5;
export const FACTOR_LOCK_SEC = 15 * 60;
/** Recovery codes per factor and base32 characters per code (80 bits). */
export const FACTOR_RECOVERY_CODES = 10;
export const FACTOR_RECOVERY_CHARS = 16;

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Whose factor a row is: a panel login, or a person's workplace sign-in. */
export type FactorBinding = { purpose: "admin"; login: string } | { purpose: "workplace"; personId: string };

/** What a sign-in sent as `otp`: nothing, six digits, a recovery code, or something of neither form. */
export type OtpForm = { kind: "none" } | { kind: "totp"; digits: string } | { kind: "recovery"; code: string } | { kind: "bad" };

/**
 * Form of `otp`. Absent, null and "" — none. A string of at most TOTP_CODE_INPUT_MAX characters: six digits after removing
 * whitespace (totpCodeDigits) — a TOTP code; 16 base32 characters after normalizeHumanCode (case, spaces and dashes ignored,
 * 0/1/8 read as O/I/B) — a recovery code. Anything else (a number, an array, a longer string, another form) — bad.
 */
export function otpForm(otp: unknown): OtpForm {
  if (otp === undefined || otp === null || otp === "") return { kind: "none" };
  if (typeof otp !== "string" || otp.length > TOTP_CODE_INPUT_MAX) return { kind: "bad" };
  const digits = totpCodeDigits(otp);
  if (digits) return { kind: "totp", digits };
  const code = normalizeHumanCode(otp);
  if (new RegExp(`^[A-Z2-7]{${FACTOR_RECOVERY_CHARS}}$`).test(code)) return { kind: "recovery", code };
  return { kind: "bad" };
}

/** Is `otp` acceptable as a sign-in field at all (checked before the password, so a malformed one costs no scrypt). */
export const otpShapeOk = (otp: unknown): boolean => otpForm(otp).kind !== "bad";

// ------------------------------------------------------------------------------------------------ secret and codes

const keyrings = new WeakMap<object, SettingsKeyring>();
/** The settings keyring of this process (files settings-key-<n>, or app-v1 from the application secret), read once. */
function keyringOf(app: Pick<App, "appSecret">): SettingsKeyring {
  let k = keyrings.get(app);
  if (!k) { k = settingsKeyring({ appSecret: app.appSecret }); keyrings.set(app, k); }
  return k;
}

interface SecretEnc { kid: string; ct: string; iv: string }

/** The plaintext that is sealed: the panel's names the login; the workplace's names its purpose and the person id. */
const sealedOf = (b: FactorBinding, secret: Buffer): Record<string, string> =>
  b.purpose === "admin" ? { login: b.login, secret: secret.toString("base64") }
    : { purpose: "workplace", person_id: b.personId, secret: secret.toString("base64") };

const opensAs = (b: FactorBinding, v: Record<string, unknown>): boolean =>
  b.purpose === "admin" ? v.login === b.login && v.purpose === undefined : v.purpose === "workplace" && v.person_id === b.personId && v.login === undefined;

export function sealFactorSecret(app: Pick<App, "appSecret">, b: FactorBinding, secret: Buffer): SecretEnc {
  const { kid, key } = keyringOf(app).current;
  return { kid, ...encryptWithKey(key, sealedOf(b, secret)) };
}

/** The secret of a row, or an exception: unknown key, broken ciphertext, a row of another subject or of the other factor. */
export function openFactorSecret(app: Pick<App, "appSecret">, b: FactorBinding, enc: unknown): Buffer {
  const e = enc as Partial<SecretEnc> | null;
  if (!e || typeof e.kid !== "string" || typeof e.ct !== "string" || typeof e.iv !== "string") throw new Error("local_totp: malformed secret_enc");
  const key = keyringOf(app).byKid(e.kid);
  if (!key) throw new Error("local_totp: unknown key id");
  const v = decryptWithKey(key, { ct: e.ct, iv: e.iv }) as Record<string, unknown> | null;
  if (!v || !opensAs(b, v) || typeof v.secret !== "string") throw new Error("local_totp: secret of another login");
  return Buffer.from(v.secret, "base64");
}

/** Hash of a normalized recovery code: lowercase hex SHA-256 of the binding and the code (codes do not travel). */
export function factorRecoveryHash(b: FactorBinding, code: string): string {
  const head = b.purpose === "admin" ? `memory-local-recovery\n${b.login}` : `memory-workplace-recovery\n${b.personId}`;
  return createHash("sha256").update(`${head}\n${code}`, "utf8").digest("hex");
}

/** A new recovery code: 16 base32 characters, each from one random byte (256 is a multiple of 32 — no bias). */
function newRecoveryCode(): string {
  const b = randomBytes(FACTOR_RECOVERY_CHARS);
  let s = "";
  for (const x of b) s += B32[x & 31];
  b.fill(0);
  return s.replace(/(.{4})(?=.)/g, "$1-");
}

/** Ten new codes (shown once) and their hashes (stored). */
export function newRecoveryCodes(b: FactorBinding): { codes: string[]; hashes: string[] } {
  const set = new Set<string>();
  while (set.size < FACTOR_RECOVERY_CODES) set.add(newRecoveryCode());
  const codes = [...set];
  return { codes, hashes: codes.map((c) => factorRecoveryHash(b, normalizeHumanCode(c))) };
}

/** The account label in the authenticator app (a colon separates the label, so it is replaced). */
export const accountLabel = (name: string, fallback: string): string => name.replace(/:/g, "-") || fallback;

/** What a setup shows once: the otpauth URI, the secret as text and the QR code of the URI. */
export function shownSecret(issuer: string, account: string, secret: Buffer): { otpauth_uri: string; secret_text: string; qr_svg: string } {
  const uri = otpauthUri({ issuer, account, secret });
  return { otpauth_uri: uri, secret_text: secretText(secret), qr_svg: qrSvg(uri) };
}

/** Key of the advisory lock that serializes every change and check of one factor. */
export const factorLockKey = (instanceId: string, b: FactorBinding): string =>
  b.purpose === "admin" ? `local-totp:${instanceId}:${b.login}` : `workplace-totp:${instanceId}:${b.personId}`;

// ------------------------------------------------------------------------------------------------ the locked check

/** The table of a factor and its key column. */
export interface FactorTable { table: "admin_totp" | "local_totp"; key: "login" | "person_id" }
export const ADMIN_FACTOR_TABLE: FactorTable = { table: "admin_totp", key: "login" };
export const WORKPLACE_FACTOR_TABLE: FactorTable = { table: "local_totp", key: "person_id" };

/** Outcome of the locked check of one active factor row. */
export type FactorRowCheck =
  | { ok: true; factor: SessionFactor }
  | { ok: false; why: "otp_required" | "bad_code" | "locked"; retryAfter?: number };

/**
 * The code of a sign-in against the active factor row, inside the caller's transaction (q). null — no active row of this
 * instance. The row is locked (SELECT … FOR UPDATE — the replay and race guard): locked_until in the future → locked, even
 * with a right code; no otp → otp_required, counters untouched; six digits → TOTP with the replay guard of last_step; a
 * recovery code → its hash removed by the UPDATE that accepts it; a wrong code → bad_codes + 1 (1 when an earlier lock has
 * run out), the fifth sets locked_until. A failure is returned, never thrown, so the caller commits the counter.
 * beforeSpend runs after the code is found right and before the UPDATE that spends it, on the same transaction: its
 * failure rolls everything back and nothing is spent. A keyring or decryption failure throws.
 */
export async function checkFactorRow(app: Pick<App, "appSecret" | "instanceId">, q: Pick<pg.PoolClient, "query">, t: FactorTable, b: FactorBinding,
                                     form: OtpForm, nowMs: number, o: { beforeSpend?: (factor: SessionFactor) => Promise<void> } = {}): Promise<FactorRowCheck | null> {
  const id = b.purpose === "admin" ? b.login : b.personId;
  const row = (await q.query(
    `SELECT secret_enc, last_step, bad_codes, (locked_until IS NOT NULL) AS was_locked, (locked_until IS NOT NULL AND locked_until > now()) AS locked,
            GREATEST(1, ceil(extract(epoch FROM locked_until - now())))::int AS wait${o.beforeSpend ? ", recovery_hashes" : ""}
       FROM ${t.table} WHERE ${t.key} = $1 AND instance_id = $2 AND status = 'active' FOR UPDATE`, [id, app.instanceId])).rows[0] as
    { secret_enc: unknown; last_step: string | number | null; bad_codes: number; was_locked: boolean; locked: boolean; wait: number | null; recovery_hashes?: string[] } | undefined;
  if (!row) return null;                                     // removed between the two reads
  if (row.locked) return { ok: false, why: "locked", retryAfter: row.wait ?? FACTOR_LOCK_SEC };
  if (form.kind === "none") return { ok: false, why: "otp_required" };
  if (form.kind === "totp") {
    const secret = openFactorSecret(app, b, row.secret_enc);
    const v = totpVerify(secret, form.digits, nowMs, row.last_step === null ? null : Number(row.last_step));
    secret.fill(0);
    if (v.ok) {
      await o.beforeSpend?.("totp");
      await q.query(`UPDATE ${t.table} SET last_step = $2, bad_codes = 0, locked_until = NULL WHERE ${t.key} = $1`, [id, v.step]);
      return { ok: true, factor: "totp" };
    }
  } else if (form.kind === "recovery") {
    const hash = factorRecoveryHash(b, form.code);
    if (!o.beforeSpend || (row.recovery_hashes ?? []).includes(hash)) {
      await o.beforeSpend?.("recovery");
      const used = await q.query(
        `UPDATE ${t.table} SET recovery_hashes = array_remove(recovery_hashes, $2), bad_codes = 0, locked_until = NULL
          WHERE ${t.key} = $1 AND $2 = ANY (recovery_hashes)`, [id, hash]);
      if (used.rowCount === 1) return { ok: true, factor: "recovery" };
    }
  }
  // a wrong code: a new series after a lock that has run out, else one more; the fifth locks (this attempt is bad_code)
  const n = row.was_locked ? 1 : Number(row.bad_codes) + 1;
  await q.query(
    `UPDATE ${t.table} SET bad_codes = $2, locked_until = CASE WHEN $2 >= ${FACTOR_MAX_BAD} THEN now() + interval '${FACTOR_LOCK_SEC} seconds' END
      WHERE ${t.key} = $1`, [id, n]);
  return { ok: false, why: "bad_code" };
}
