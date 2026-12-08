// German texts of ../profile-check.ts. Placeholders ({title}, {word}, {topic}, {chars}, {max}) stay as in the table; the section names are the labels of the profile page.
import { overlay } from "../../i18n-overlay.ts";
import type { PROFILE_CHECK } from "../profile-check.ts";

export default overlay<typeof PROFILE_CHECK>()({
  section_over_limit: {
    one: "Der Abschnitt „{title}“ überschreitet die Grenze: Er enthält {chars} Zeichen, die Grenze liegt bei etwa {max}. Kürzen Sie ihn und speichern Sie erneut",
    other: "Der Abschnitt „{title}“ überschreitet die Grenze: Er enthält {chars} Zeichen, die Grenze liegt bei etwa {max}. Kürzen Sie ihn und speichern Sie erneut",
  },
  profile_over_limit: {
    one: "Das Profil überschreitet die Grenze: Es enthält {chars} Zeichen, die Grenze für das gesamte Profil liegt bei etwa {max}. Kürzen Sie die Abschnitte und speichern Sie erneut",
    other: "Das Profil überschreitet die Grenze: Es enthält {chars} Zeichen, die Grenze für das gesamte Profil liegt bei etwa {max}. Kürzen Sie die Abschnitte und speichern Sie erneut",
  },
  private_word: "Der Abschnitt „{title}“ enthält das Wort „{word}“, was auf {topic} hindeutet. Im Profil dürfen keine Angaben zu Gesundheit oder Familie, keine Gehälter und keine Bewertungen von Personen stehen. Entfernen Sie diese Angaben und speichern Sie erneut",
  section_role: "Rolle und Zuständigkeiten",
  section_focus: "Aktuelle Arbeit",
  section_expertise: "Fachwissen",
  section_work_with_me: "So arbeiten Sie mit mir zusammen",
  section_agent: "Für den Agenten",
  topic_health: "Angaben zur Gesundheit",
  topic_family: "Angaben zur Familie",
  topic_money: "das Gehalt oder Einkommen einer Person",
  topic_people_rating: "eine Bewertung von Personen",
});
