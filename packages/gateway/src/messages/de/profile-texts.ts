// German texts of the refusals of profile writes a person or an agent reads (table ../profile-texts.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { PROFILE_TEXT } from "../profile-texts.ts";

export default overlay<typeof PROFILE_TEXT>()({
  profile_guess: "Schreiben Sie ins Profil nur, was die Person sagt. Sagen Sie ihr, was Sie daraus geschlossen haben, und speichern Sie es nur, wenn sie es bestätigt (origin: human)",
  profile_hidden: "Das Profil ist vor Agenten verborgen. Bearbeiten Sie es am Arbeitsplatz unter „Mein Profil“ oder wählen Sie zuerst „Agenten zeigen“",
  profile_workplace: "Über diese Adresse können Sie das Arbeitsprofil nicht bearbeiten. Die Person kann es am Arbeitsplatz unter „Mein Profil“ bearbeiten",
  profile_script: "Ein Skriptschlüssel kann die Worte einer Person nicht weitergeben. Die Person kann ihr Arbeitsprofil am Arbeitsplatz unter „Mein Profil“ schreiben oder ihren Agenten bitten, es im Gespräch zu schreiben",
  extended: "Dieser Schlüssel kann das Arbeitsprofil nicht bearbeiten. Er hat erweiterten Zugriff und kann geschlossene Einträge einer Person lesen. Agenten mit solchen Schlüsseln können nicht in offene Bereiche schreiben, es sei denn, die Administration erlaubt dies in den Schlüsseleinstellungen. Die Person kann ihr Profil am Arbeitsplatz unter „Mein Profil“ bearbeiten",
  profile_public_hidden: "Das Kollegium kann ein Profil nicht sehen, solange es vor Agenten verborgen ist. Um dem Kollegium Abschnitte zu zeigen, wählen Sie zuerst „Agenten zeigen“",
  profile_public_agent: "„Für den Agenten“ sehen nur Sie und Ihre Agenten. Das Kollegium sieht es nicht",
  profile_public_empty: "Das Profil ist leer. Füllen Sie mindestens einen Abschnitt aus, bevor Sie festlegen, was dem Kollegium gezeigt wird",
  profile_public_no_org: "Im Gedächtnis gibt es keinen Bereich „Unternehmenswissen“, um das Profil dem Kollegium zu zeigen. Sagen Sie es der Administration",
  section_text_rejected: "Der Text für den Abschnitt „{title}“ wurde abgelehnt: {problem}",
  section_already_empty: "Das Profil wurde nicht ausgefüllt. Der Abschnitt „{title}“ ist bereits leer. Übergeben Sie in text den Text, den Sie speichern möchten",
  section_title_role: "Rolle und Zuständigkeiten",
  section_title_focus: "Aktuelle Arbeit",
  section_title_expertise: "Fachwissen",
  section_title_work_with_me: "So arbeiten Sie mit mir zusammen",
  section_title_agent: "Für den Agenten",
  profile_disabled: "Die Administration hat das Arbeitsprofil ausgeschaltet",
  profile_service_only: "Nur die Person selbst oder ihr Agent, der ihre Worte weitergibt, kann in das Profil schreiben",
  profile_preview: "Das Arbeitsprofil kann in der Vorschau nicht geändert werden",
  section_too_long: "Der Abschnitt „{title}“ ist zu lang",
  open_refused_in_section: "Im Abschnitt „{title}“ wurde ein Inhalt gefunden, der {reasons} zu enthalten scheint. Ihre Cloud-Agenten lesen Ihr Profil. Entfernen Sie diesen Inhalt und speichern Sie erneut",
  open_refused: "Im Profil wurde ein Inhalt gefunden, der {reasons} zu enthalten scheint. Ihre Cloud-Agenten lesen Ihr Profil. Entfernen Sie diesen Inhalt und speichern Sie erneut",
  open_refused_hint: "Ihr Profil blieb unverändert. Entfernen Sie diesen Inhalt aus dem Abschnitt und speichern Sie erneut",
  copy_refused_in_section: "Im Abschnitt „{title}“, den Sie dem Kollegium zeigen, wurde ein Inhalt gefunden, der {reasons} zu enthalten scheint. Das Kollegium und seine Agenten lesen ihn im „Unternehmenswissen“. Entfernen Sie diesen Inhalt oder zeigen Sie den Abschnitt dem Kollegium nicht mehr, und speichern Sie dann erneut",
  copy_refused: "In dem Inhalt, den Sie dem Kollegium zeigen, wurde ein Inhalt gefunden, der {reasons} zu enthalten scheint. Das Kollegium und seine Agenten lesen ihn im „Unternehmenswissen“. Entfernen Sie diesen Inhalt oder zeigen Sie den Abschnitt dem Kollegium nicht mehr, und speichern Sie dann erneut",
  copy_refused_hint: "Ihr Profil blieb unverändert. Entfernen Sie diesen Inhalt aus dem Abschnitt oder schalten Sie „Im Unternehmen zeigen“ aus",
});
