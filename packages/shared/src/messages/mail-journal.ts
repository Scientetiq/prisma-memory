// Subjects of the mail journal of the admin panel (GET /admin/mail) for the kinds of mail whose stored subject names
// what the journal must not show: one general subject per kind, in the language of whoever reads the journal.
import { defineMessages } from "./define.ts";

export const M = defineMessages("shared.mail-journal", {
  meetingDelete: { en: "{product}: request to delete a meeting", ru: "{product}: запрос на удаление встречи" },
  meetingNew: { en: "{product}: new meeting — you are a participant", ru: "{product}: новая встреча — вы участник" },
  custody: { en: "{product}: keeping a former employee’s records", ru: "{product}: сохранение записей бывшего сотрудника" },
});
