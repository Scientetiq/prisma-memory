// The texts the page and its actions show for the reasons of a provider's sign-in (the closed list of lib/my-sources.ts)
// and for the grant check's codes on a connection's card.
import { actionsText as A, reasonText as R } from "@/messages/my-sources";
import { isOAuthReason } from "@/lib/my-sources";

/** The text of a reason of the closed list; null for any other value. */
export function oauthReasonText(reason: unknown): string | null {
  if (!isOAuthReason(reason)) return null;
  switch (reason) {
    case "oauth_session_lost": return R.sessionLost;
    case "oauth_denied": return R.denied;
    case "oauth_state_mismatch": case "oauth_pending_absent": return R.attemptInvalid;
    case "oauth_exchange_refused": return R.exchangeRefused;
    case "oauth_provider_unavailable": return R.providerUnavailable;
    case "oauth_other_address": return R.otherAddress;
    case "oauth_app_missing": return R.appMissing;
    case "oauth_scope_missing": return R.scopeMissing;
    case "consent_outdated": return A.consentChanged;
    default: return R.failed;
  }
}

/** The text of a code of the grant check (a card's `problem`, or a connection's `last_error`); null for any other code. */
export function grantCodeText(code: string | null): string | null {
  return code === "oauth_app_missing" ? R.appMissing : code === "oauth_scope_missing" ? R.scopeMissing : code === "oauth_refused" ? R.refused : null;
}
