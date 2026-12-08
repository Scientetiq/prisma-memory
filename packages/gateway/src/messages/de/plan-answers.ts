// German texts of the plan page and of memory_plan / memory_apply a person or an agent reads (table ../plan-answers.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { PLAN_ANSWER } from "../plan-answers.ts";

export default overlay<typeof PLAN_ANSWER>()({
  heading: "Plan „{label}“: {count} {noun} · plan_id {plan_id}. {how} Gültig bis {expires_at}.{shown}",
  how_mcp: "Zeigen Sie der Person die Liste. Verwenden Sie memory_apply mit dieser plan_id erst, nachdem sie ausdrücklich zugestimmt hat. Die id-Werte am Ende der Zeilen dienen für exclude_ids und sollten vor der Person verborgen werden.",
  how_mcp_url: " Plan am Arbeitsplatz: {url}.",
  how_workplace: "Nur eine Person kann diesen Plan am Arbeitsplatz anwenden: {where}. Verbergen Sie die id-Werte am Ende der Zeilen vor der Person.",
  bulk_changes_section: "Abschnitt „Sammeländerungen“",
  shown_first: "Angezeigt werden die ersten {shown} von {count}.",
  untitled: "ohne Titel",
  noun_record: "Eintrag",
  noun_records: "Einträge",
  noun_events: "Ereignisse",
  nothing_matches: "Mit Ihren Berechtigungen kann kein passender Eintrag geändert werden. Es wurde nichts geändert.",
  meeting_events_open: "Die Ereignisse dieser Besprechung sind offen. Dieser Schlüssel kann geschlossene Einträge einer Person lesen, aber nur dann in offene Bereiche schreiben, wenn die Administration dies in den Schlüsseleinstellungen erlaubt. Es wurde kein Plan erstellt und nichts geändert. Eine Person kann die verantwortliche Person am Arbeitsplatz ersetzen: {where}",
  no_meeting_events: "Es gibt keine Ereignisse der Besprechung mit dieser verantwortlichen Person, die Sie korrigieren können. Es wurde nichts geändert.",
  applied: "Angewendet: {done}; übersprungen: {skipped}; ausgeschlossen: {excluded}; verbleibend: {remaining}.{trash}",
  applied_trash: " Papierkorb: {url}",
  assignee_effect: "Verantwortlich „{was}“ → „{now}“",
});
