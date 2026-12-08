// German texts of the refusals when a profile or a guide is saved and the open check stops it (table ../profile-open.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { PROFILE_OPEN } from "../profile-open.ts";

export default overlay<typeof PROFILE_OPEN>()({
  profile_lead: "Profil nicht gespeichert",
  guide_lead: "Leitfaden nicht gespeichert",
  profile_hint_unchecked: "Versuchen Sie es in einer Minute mit demselben Text erneut. Ihr Profil blieb unverändert",
  profile_hint_rule: "Eine Regel der Administration verhindert, dass Sie Agenten diese Art von Eintrag zeigen. Ihr Profil blieb unverändert. Wenden Sie sich an die Administration",
  copy_hint_rule: "Eine Regel der Administration verhindert, dass Sie diesen Inhalt dem Kollegium im „Unternehmenswissen“ zeigen. Ihr Profil blieb unverändert. Schalten Sie „Im Unternehmen zeigen“ aus oder wenden Sie sich an die Administration",
  guide_hint_unchecked: "Versuchen Sie es in einer Minute mit demselben Text erneut. Der Leitfaden blieb unverändert",
  guide_hint_rule: "Eine Regel der Administration verhindert, dass Sie Agenten diese Art von Eintrag zeigen. Der Leitfaden blieb unverändert. Wenden Sie sich an die Administration",
});
