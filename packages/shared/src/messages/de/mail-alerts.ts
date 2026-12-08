// German texts of the alert mails to the administrators (table ../mail-alerts.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-alerts.ts";

export default overlay<typeof M>()({
  timeUnknown: "Zeit unbekannt",
  where: "die Admin-Konsole von {product}, Abschnitt „Warnmeldungen“",
  footer:
    "Diese E-Mail enthält keine Eintragstexte, Abfragen, Passwörter oder Schlüssel: nur den Ereigniscode, die Zeit und eine Dienstzeile. Sie wurde automatisch von {product} gesendet.",
  all: "Alle Warnmeldungen und die Markierung „Quittiert“: {where}.",
  levelPage: "dringend",
  levelHigh: "hoch",
  levelMedium: "mittel",
  levelMetric: "Zähler",

  subject: "{product}: {kind}{again} – {title}",
  kindAlert: "Warnmeldung",
  kindPage: "dringende Warnmeldung",
  again: " (wiederholt)",
  intro: "Warnmeldung für die Administration von {product} (Instanz {instance}), Stufe: {level}.",
  what: "Was passiert ist: {title} (Code {code}).",
  whatCode: "Was passiert ist: Ereigniscode {code}.",
  when: "Wann: {time}.",
  whenLast: "Wann: {time} (zuletzt).",
  repeated: "Wiederholt: {count} Mal. Markieren Sie die Meldung als „Quittiert“, sobald Sie sie bearbeitet haben.",
  repeatedSince:
    "Wiederholt: {count} Mal, erstmals {first}. Markieren Sie die Meldung als „Quittiert“, sobald Sie sie bearbeitet haben.",
  about: "Betreff (Kennung): {subject}.",
  details: "Details: {summary}",
  todo: "Was zu tun ist: {hint}",

  catchupSubject: "{product}: Warnmeldungen der Stufe „hoch“ während des E-Mail-Stopps – {count}",
  catchupIntro: {
    one: "Warnmeldungen für die Administration von {product} (Instanz {instance}): {count} Warnmeldung der Stufe „hoch“ wurde nicht per E-Mail gesendet, während der Versand von Warnmeldungen ausgeschaltet war (der E-Mail-Versand war ausgeschaltet oder es waren keine Empfänger festgelegt). Falls Sie den E-Mail-Versand nicht ausgeschaltet haben, klären Sie, wer es getan hat und warum.",
    other:
      "Warnmeldungen für die Administration von {product} (Instanz {instance}): {count} Warnmeldungen der Stufe „hoch“ wurden nicht per E-Mail gesendet, während der Versand von Warnmeldungen ausgeschaltet war (der E-Mail-Versand war ausgeschaltet oder es waren keine Empfänger festgelegt). Falls Sie den E-Mail-Versand nicht ausgeschaltet haben, klären Sie, wer es getan hat und warum.",
  },
  catchupMore: "• und {count} weitere",

  digestSubject: "{product}: Zusammenfassung der Warnmeldungen für {day} – {total}",
  digestSubjectOpen:
    "{product}: Zusammenfassung der Warnmeldungen für {day} – {total}, offene Sicherheitswarnungen: {open}",
  digestIntro:
    "Zusammenfassung der Warnmeldungen der Stufe „mittel“ für die Administration von {product} (Instanz {instance}) für {day}: insgesamt {total}.",
  digestByKind: "Nach Art:",
  digestGroup: "• {name} – {total}, zuletzt {time}",
  digestRecent: "Zuletzt:",
  digestRecentOf: "Die letzten {shown} von {total}:",
  digestMore: {
    one: "{count} weitere Warnmeldung der Stufe „mittel“ steht in der Admin-Konsole; sie wird in die nächste Zusammenfassung aufgenommen.",
    other:
      "{count} weitere Warnmeldungen der Stufe „mittel“ stehen in der Admin-Konsole; sie werden in die nächste Zusammenfassung aufgenommen.",
  },
  digestOpen:
    "Offene Warnmeldungen zu Sicherheit und Sicherheitsmodus (darüber wurde bereits eine E-Mail gesendet; markieren Sie sie als „Quittiert“, sobald Sie sie bearbeitet haben):",
  digestOpenRow: "• {name} – {alerts}, zuletzt {time}",
  digestOpenRowRepeats: "• {name} – {alerts}, {repeats} Wiederholungen, zuletzt {time}",
  digestOpenMore: "• und {count} weitere Arten",
  digestHostFacts:
    "Die Host-Fakten zum Sicherheitsmodus (wer in der Gruppe docker ist, sudo ohne Passwort, der Runner, die Brücke) wurden {time} aktualisiert: siehe Admin-Konsole, Abschnitt „Warnmeldungen“.",

  transportSubject: "{product}: Der Mailtransport für Warnmeldungen wird geändert",
  transportNow:
    "Der Mailtransport, über den Warnmeldungen gesendet werden, wird gerade geändert: {keys}.",
  transportNowWho:
    "Der Mailtransport, über den Warnmeldungen gesendet werden, wird gerade geändert: {keys} ({who}).",
  transportOld:
    "Diese E-Mail wurde vor der Änderung über den bisherigen Transport gesendet. Falls nicht Sie diese Änderung vornehmen und sie nicht geplant ist, prüfen Sie den Abschnitt „E-Mail (SMTP)“ und das Audit-Protokoll.",
  transportNext: "Die nächsten Warnmeldungen werden über den neuen Transport gesendet.",
});
