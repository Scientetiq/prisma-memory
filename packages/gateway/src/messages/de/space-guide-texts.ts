// German texts of the refusals about the "So arbeiten wir" guide of a space (table ../space-guide-texts.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { GUIDE_TEXT } from "../space-guide-texts.ts";

export default overlay<typeof GUIDE_TEXT>()({
  guide_kind_refusal: "Schlagen Sie für den Leitfaden „So arbeiten wir“ den vollständigen Ersatztext mit kind wrong vor",
  guide_confirm_refusal: "Wenden Sie Korrekturen am Leitfaden auf der Seite „So arbeiten wir“ an, wo Sie sehen, was sich ändert",
  guide_undo_refusal: "Angewendete Korrekturen an „So arbeiten wir“ können nicht rückgängig gemacht werden. Bearbeiten Sie den Leitfaden auf seiner Seite, um eine neue Version zu erstellen",
  guide_reader_refusal: "Mitglieder des Bereichs können Korrekturen am Leitfaden „So arbeiten wir“ vorschlagen",
  guide_proposal_missing: "Der Vorschlag wurde nicht gefunden oder gehört zu einem anderen Leitfaden",
  guide_proposal_decided: "Der Vorschlag wurde bereits entschieden oder zurückgezogen",
  guide_personal: "Leitfäden „So arbeiten wir“ gibt es für Teams, Projekte und das „Unternehmenswissen“. Persönliche Bereiche haben keinen Leitfaden",
  guide_restore: "Dieser Bereich hat bereits einen Leitfaden „So arbeiten wir“, und jeder Bereich kann nur einen haben. Dieser Leitfaden bleibt im Papierkorb. Übernehmen Sie benötigte Inhalte in den aktuellen Leitfaden",
  guide_disabled: "Die Administration hat den Leitfaden „So arbeiten wir“ ausgeschaltet",
  guide_org_curators: "Den Leitfaden „So arbeiten wir“ im „Unternehmenswissen“ bearbeitet die Kuration",
  guide_owner_edits: "Den Leitfaden „So arbeiten wir“ bearbeitet die verantwortliche Person des Bereichs {slug}",
  guide_section_too_long: "Der Abschnitt „{title}“ ist zu lang",
  guide_too_large: "Der Leitfaden überschreitet die Grenze von {max} Tokens (er umfasst etwa {tokens}). Halten Sie den Leitfaden bei kurzen Zeilen und Links und speichern Sie Wissen als Notizen",
  guide_closing: "Der Bereich ist jetzt „nur für Menschen“, daher wird der Leitfaden „So arbeiten wir“ ebenfalls vor KI-Agenten verborgen. Die Umstellung dauert einige Sekunden. Speichern Sie in einer Minute erneut. Der Leitfaden blieb unverändert",
  section_title_tasks: "Wo Aufgaben liegen",
  section_title_docs: "Wo Dokumente liegen",
  section_title_sources: "Vertrauenswürdige Quellen",
  section_title_glossary: "Glossar",
  section_title_people: "Wer macht was",
  section_title_rhythm: "Ablauf",
  guide_refused_in_section: "Im Abschnitt „{title}“ wurde ein Inhalt gefunden, der {reasons} zu enthalten scheint. Die Cloud-Agenten der Mitglieder des Bereichs lesen den Leitfaden. Entfernen Sie diesen Inhalt und speichern Sie erneut",
  guide_refused: "Im Leitfaden wurde ein Inhalt gefunden, der {reasons} zu enthalten scheint. Die Cloud-Agenten der Mitglieder des Bereichs lesen den Leitfaden. Entfernen Sie diesen Inhalt und speichern Sie erneut",
  guide_refused_hint: "Der Leitfaden blieb unverändert. Entfernen Sie diesen Inhalt aus dem Abschnitt und speichern Sie erneut",
});
