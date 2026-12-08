# Second factor in `memory-authcheck`

The code app (TOTP), recovery codes, the `radius_otp` stub and re-encryption of the secrets. Everything ships off:
mode `edge.mfa_mode = off`.

Who calls the module:
- at start the service reads the keys (`loadMfaKeys`, log row `mfa_keys` — `keysSummary`) and attaches the methods
  without stubs (`attachFactors(core, factorKit(core, keys))` in `../index.ts`);
- the socket calls of enrolment from the inside — `enroll-api.ts` (registered by `registerFactorApi` in `../api.ts`):
  status, start of enrolment and of a phone replacement, confirmation, new recovery codes, reset by support;
- the code step of external sign-in (`../check/mfa-steps.ts`).

| File | What |
|---|---|
| `keys.ts` | keys `mfa-key-<v>` (AES-256-GCM of the secrets) and `mfa-recovery-key-<v>` (HMAC of the codes) from the credentials directory |
| `totp-provider.ts` | the "code app" method: enrolment, confirmation, code check, new recovery codes |
| `recovery.ts` | issuing and checking recovery codes |
| `budget.ts` | the budget of wrong codes (`auth_budget`, kind `code`) |
| `registry.ts` | choice of the method by `edge.mfa_provider`; `hasActiveFactor` — whether a person has a factor |
| `radius-otp.ts` | a stub of a RADIUS one-time password method |
| `rekey.ts`, `../cli/rekey.ts` | re-encryption of the secrets with a new key |
| `config.ts`, `events.ts`, `types.ts` | factor settings, `factor` events, shared types and the mapping of results to socket answers |
| `enroll-api.ts` | socket calls `factor/*` and `recovery/issue`: the "fresh sign-in" rule, the first enrolment rule, proof by code, enrolment mails, reset |

## API

- `FactorRegistry` / `providerFor` — the method by the setting; `hasActiveFactor(db, personId)` — whether there is a
  factor of any kind (this is what the modes `optional`/`required` and the step `password_unenrolled` use, not
  `enrolled()` of the chosen method).
- `TotpProvider`: `check(personId, {code}, ctx, conn?)` — a detailed result (`CodeCheck`), `verify` — a yes/no on top
  of it; `enrollStart`, `enrollConfirm`, `reissueRecovery`. `answerVerdict` — a check result as a sign-in answer
  (`unavailable` → `retry`). `enrollConfirmAnswer`, `factorErrorAnswer` — enrolment results as socket answers per the
  contract.
- `issueRecoveryCodes`, `verifyRecovery`, `loadMfaKeys(log)`, `keysSummary`; from `@memory/shared/factor` — `qrSvg`,
  `otpauthUri`, `otpauthUriWithin`, `securityMailText`, `queueSecurityMail`.
- `clearCodeBudgets(q, personId, accountGuid)` — clear a person's code budget after a factor reset by support.

## Design notes

1. **The QR code is an in-place port of `qrcodegen`, not a vendored copy** (`packages/shared/src/qr-encode.ts`,
   `qr-svg.ts`). The file is a reduced port of the qrcodegen library (Project Nayuki, TypeScript 1.8.0, MIT): byte
   mode only, no segments and no ECI. It is a rework, not a verbatim copy, so there is no sha256 to compare. The MIT
   licence notice is in the file header. Correctness was compared with another implementation, python-qrcode 8.2: the
   block tables of all 160 "version × level" pairs, the alignment centres, the matrices (640 matched when built; 45
   remain in the test, `test/fixtures/qr-reference.json`). When built, the zxing-cpp decoder read 320 of 320 codes. The
   SVG is a single `path`, with no scripts, links or styles; the reference is `test/fixtures/qr-otpauth.svg`.
2. **The texts of the security mails are the contract `contracts/edge/security-mails.json`** (format
   `memory-security-mails/1`): subject and text of each template, placeholders `{time}` and `{count}`, no links and no
   addresses (the same check as `security_mail()`). It also holds the enrolment and administrator templates
   (`factor_enrolled`, `factor_replaced`, `recovery_reissued`, `factor_reset`, `recovery_reissue`) — one place for the
   texts; `factor_locked_inside` is a lock from the inside (note 4).
3. **The enrolment confirmation result is an object** `{ok: true, recoveryCodes, replaced}` or `{ok: false, reason:
   bad_code | expired | locked | unavailable}`: the recovery codes are shown once, in the same answer. This is an
   internal result, not a socket answer: `enrollConfirmAnswer` maps it per the contract — `replaced` does not go into
   the answer (it selects the mail), `unavailable` becomes 503 `factor_unavailable`. The refusal `person_unknown` (no
   such person, or inactive) becomes 404 `not_found`. The code check is `check()` with the level
   (`totp` or `recovery`), the number of codes left and the lock deadline; `verify()` sits on top of it.
4. **The wrong-code budget is two separate budgets** (`auth_budget`, kind `code`; field `CheckContext.scope`):
   - external sign-in (`edge`, the default) — per AD account (`ctx.accountGuid` or the person's link);
   - the workplace (`inside`: enrolment confirmation, proof by code for a replacement and for new codes) — per person.

   Mails follow `scope` too: a lock from the inside has its own text `factor_locked_inside` (the phone replacement is
   locked, external sign-in is not), a recovery code from the inside sends no `recovery_used` mail (`factor_replaced`
   or `recovery_reissued` follows); the events `factor_locked` and `recovery_used` are written in both cases.

   Someone who knows only the login can lock the code sign-in from outside, but not the phone replacement from inside.
   A person without an AD link cannot sign in from outside, their only budget is per `person_id`. The series works like
   the password one: `edge.code_failures_per_window` within `edge.code_failures_window_min` locks for
   `edge.code_lock_min`; `edge.code_failures_per_day` within a UTC day locks until the end of the day (not shorter than
   `edge.code_lock_min`); a lock and a right code clear the series. Recovery codes count in the same budget; "no
   factor" and "unavailable" do not count.
5. **The code budget does not hold pool connections while waiting** (like the account lock): an in-process queue by
   the key `code:<key>` (the shared `Core.mutex`), `lock_timeout` 5 s — if the row is busy longer, the result is
   "unavailable" (`retry`) and the log row `code_budget_busy`. The variant on the caller's connection
   (`check(…, conn)`) is for the code step under the account lock: no second connection is taken.
6. **Keys.** Starting an enrolment needs both sets (`mfa-key-<v>` and `mfa-recovery-key-<v>`): a factor without
   recovery codes is not enrolled. A damaged member of a set disables the whole set. A file without a version number
   (`mfa-key`) is not read; it is named in the row `mfa_key_unversioned`. The secret is AES-256-GCM with the AAD
   `memory-mfa-v1|<factor_id>|<person_id>`; the identifiers in the AAD and in the code HMAC are canonical (lower-case)
   uuids.
7. **The method from the setting comes only from the panel's enumeration** (`totp`). The `radius_otp` stub is
   selectable only in tests (`allowStubs`; the service calls the registry without it); any other value in the
   database gives `totp`, the event `mfa_provider_unknown` and the row `setting_out_of_range`. The code app checks only
   rows of kind `totp`.
8. **Second-factor events are of type `factor` in the `audit_spool` queue** (`events.ts`: `factor_locked`,
   `recovery_used`, `mfa_provider_unknown`), not in the service code table (`alerts.ts`); they are compared with the
   `1f` sections of `audit-codes.json` in `factor-registry.test.ts`. `mfa_provider_unknown` carries the setting value
   only if it looks like a code (otherwise `invalid_value`), at most once an hour per value.
9. **Factor settings** — `factorConfig` on top of `AuthcheckSettings.get`: outside the panel bounds — the strict side
   and the row `setting_out_of_range`.
10. **The `otpauth://` address fits the contract limit** (`EnrollStart.otpauth_uri`, 512): a label of 40 two-byte
    letters enters the address twice at 6 characters per letter. If it is longer, the label goes without the issuer
    name (it stays in `issuer=`), then the name is shortened by whole characters; log row `otpauth_shortened`. The phone
    label is cut to 40 characters, as in the contract.
11. **Re-encryption** (`rekey.ts`, `cli/rekey.ts`): pending and disabled rows are re-encrypted too (otherwise the old
    key cannot be removed); the report holds only numbers, with `ahead` and the count of unused recovery codes per
    version; exit codes 0, 1, 64, 75, 78. A row newer than the service key gives `factor_key_ahead` in the service log
    (the service was not restarted after the new key), not `factor_key_missing`; with `--apply` the program reminds
    about the restart.
