// Factor level in login.sessions.mfa_level and login.codes.mfa_level: only values of the registry
// contracts/schema/enums.json (mfa_level), the same as MFA_LEVELS of @memory/wire. A value outside the registry never reaches the database: the write
// is refused before the query (the CHECK of the edge schema would refuse it anyway, but only after sign-in reached the database).
import { MFA_LEVELS, type MfaLevel } from "@memory/wire/common";

export class MfaLevelError extends Error {
  constructor() {
    super("mfa_level is not in the registry");
    this.name = "MfaLevelError";
  }
}

export function isMfaLevel(x: unknown): x is MfaLevel {
  return typeof x === "string" && (MFA_LEVELS as readonly string[]).includes(x);
}

/** A registry value or a refusal. */
export function registryMfaLevel(x: unknown): MfaLevel {
  if (!isMfaLevel(x)) throw new MfaLevelError();
  return x;
}
