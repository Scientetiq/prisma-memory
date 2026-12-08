// German answers a person or an agent reads when an owner opens a record by word, deletes it or restores it (table ../owner-texts.ts).
import { overlay } from "@memory/shared/i18n-overlay";
import type { OWNER_TEXT } from "../owner-texts.ts";

export default overlay<typeof OWNER_TEXT>()({
  gate_key: "memory_open ist nur für Cloud-Agenten mit dem persönlichen Schlüssel einer Person verfügbar",
  gate_workplace: "außerhalb Ihres persönlichen Bereichs kann nur die verfassende Person den Eintrag am Arbeitsplatz Agenten zeigen",
  gate_space: "Ihre Bestätigung kann nur Ihren eigenen Eintrag in Ihrem persönlichen Bereich öffnen, ohne weitere Lesende oder Kopien in anderen Bereichen",
  gate_marker: "die Bestätigung wirkt nur einmal und nur für einen Eintrag, den die Freigabeprüfung als geschlossen gespeichert hat. Nach „Vor Agenten verbergen“ kann nur eine Person ihn wieder zeigen",
  gate_notebook: "die Person hat das Schreiben von Agenten in ihren persönlichen Bereich ausgeschaltet",
  gate_disabled: "die Administration hat die Freigabeprüfung ausgeschaltet",
  where_url: "Eine Person kann ihn am Arbeitsplatz Agenten zeigen: {url}",
  where_path: "Bitten Sie die Person, den Eintrag {path} am Arbeitsplatz zu öffnen (die Administration kennt die Adresse des Arbeitsplatzes)",
  by_word_forbidden: "Dieser Eintrag kann mit Ihrer Bestätigung nicht geöffnet werden: {why}. {where}",
  by_word_forbidden_hint: "Senden Sie der Person den Link zum Arbeitsplatz. Öffnen Sie ihn nicht und wählen Sie die Schaltfläche nicht in ihrem Namen",
  being_hidden: "Der Eintrag wird vor Agenten verborgen",
  appears_to_contain: "scheint {reasons} zu enthalten",
  never_by_word_hint: "Entfernen Sie dies und speichern Sie den Eintrag erneut. Agenten können weder Geheimnisse noch Kunden der Liste mit strengem NDA, durch eigene Regeln der Administration gesperrte Informationen noch ein Dokument ohne extrahierten Text verfügbar machen",
  never_by_word: "Dieser Eintrag kann auch mit Ihrer Bestätigung nicht geöffnet werden: {why}",
  deleted_meeting_event: " Dies ist ein Ereignis einer Besprechung. Wurde es falsch herausgezogen, korrigieren Sie es mit memory_correct (falsch oder veraltet). Andernfalls bringt das erneute Herausziehen aus der Besprechung es zurück.",
  deleted_held: "Der Eintrag wurde gelöscht und ist nicht mehr auffindbar. Betroffene Einträge: {affected}. Er liegt {held}. Eine Person kann ihn am Arbeitsplatz wiederherstellen: {where}",
  deleted_trash: "Der Eintrag wurde gelöscht und ist nicht mehr auffindbar. Betroffene Einträge: {affected}. Er bleibt bis {until} im Papierkorb (Aufbewahrung: {days} Tage), danach werden er und das Original endgültig entfernt. Eine Person kann ihn am Arbeitsplatz wiederherstellen oder endgültig löschen: {where}{reextract}",
  org_restore_author_only: "Nur die verfassende Person kann einen von ihr gelöschten Eintrag im „Unternehmenswissen“ wiederherstellen. Diesen Eintrag hat jemand anderes gelöscht, daher kann er dort nicht wiederhergestellt werden. Die verfassende Person kann ihn für die Durchsicht durch die Kuration erneut speichern",
  directory_card_refusal: "Das Unternehmensverzeichnis pflegt die Profile der Kolleginnen und Kollegen; sie können nicht verschoben werden",
  work_profile_move_refusal: "Sie können ein Arbeitsprofil nicht in einen anderen Bereich verschieben. Verwenden Sie „Im Unternehmen zeigen“, um es für das Kollegium sichtbar zu machen",
  space_guide_move_refusal: "Sie können den Leitfaden „So arbeiten wir“ nicht in einen anderen Bereich verschieben. Jeder Bereich hat seinen eigenen Leitfaden, den die verantwortliche Person auf der Seite des Leitfadens bearbeiten kann",
  profile_one_by_one: "Um ein Arbeitsprofil vor Agenten zu verbergen oder zu löschen, bearbeiten Sie es einzeln unter „Mein Profil“",
});
