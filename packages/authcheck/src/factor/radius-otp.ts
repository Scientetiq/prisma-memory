// Stub of the radius_otp method: a place for the MFA product IT will choose. For now
// nobody has such a factor; the check is always unavailable, so sign-in answers retry, not fail: nobody is punished
// by the budget for a broken method. The panel cannot choose the stub: the enum edge.mfa_provider
// (edge-settings.ts) holds only totp; the class is registered in registry.ts for checks.
//
// Requirements for a future implementation:
//   - Message-Authenticator is required in request and answer, an answer without it is dropped (CVE-2024-3596,
//     «Blast-RADIUS»);
//   - prefer RADIUS over TLS (RadSec, RFC 6614) to UDP with a shared secret;
//   - inside only: the inner memory-authcheck calls RADIUS, not the edge or the bridge;
//   - wrong-code budgets, locking and mails stay with us (budget.ts), not only with the product;
//   - shared secret and certificates come from the service credentials dir, not settings or env.
import type { CheckContext } from "@memory/shared/factor";
import type { CheckingProvider, CodeCheck } from "./types.ts";

export class RadiusOtpProvider implements CheckingProvider {
  readonly kind = "radius_otp";
  readonly style = "code" as const;

  async enrolled(_personId: string): Promise<boolean> { return false; }

  async verify(_personId: string, _input: { code: string }, _ctx: CheckContext): Promise<"ok" | "bad" | "unavailable"> {
    return "unavailable";
  }

  async check(_personId: string, _input: { code: string }, _ctx: CheckContext): Promise<CodeCheck> {
    return { ok: false, reason: "unavailable" };
  }
}
