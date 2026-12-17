// `radius_otp` is an unavailable provider: this provider performs no RADIUS exchange. `enrolled` returns false, and
// `verify` and `check` report unavailability, so sign-in answers retry, not fail: nobody is punished by the budget for
// an unavailable method. The panel cannot choose it: the enum edge.mfa_provider (edge-settings.ts) holds only totp;
// registry.ts selects it only with allowStubs.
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
