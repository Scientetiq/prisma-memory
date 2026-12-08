// The demo showcase content in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DEMO_UNIT: Messages<typeof en.DEMO_UNIT> = { code: "demo", name: "Demo-Abteilung" } as const;

export const DEMO_SPACE: Messages<typeof en.DEMO_SPACE> = { slug: "demo-showcase", name: "Gedächtnis-Musterumgebung (Demo)", description: "Übungsbereich für das Rollen-Musterumgebung: erfundene Unterlagen der Demo-Abteilung. Offene Einträge lassen die Vorschau das Beispiel anzeigen." } as const;

export const DEMO_PEOPLE: Messages<typeof en.DEMO_PEOPLE> = { head: { login: "demo.head@corp.test", display_name: "Demo-Führungskraft", role: "Leitung der Demo-Abteilung" }, employee: { login: "demo.employee@corp.test", display_name: "Demo-Person aus dem Kollegium", role: "Fachkraft der Demo-Abteilung" } } as const;

export const DEMO_ROLE_TITLES: Messages<typeof en.DEMO_ROLE_TITLES> = { head: "Führungskraft", employee: "Mitarbeitende" };

export const DEMO_SAMPLES: Messages<typeof en.DEMO_SAMPLES> = [
  {
    "who": "head",
    "kind": "upload",
    "space": "showcase",
    "title": "Richtlinie der Demo-Abteilung: Freigabe von Angeboten",
    "filename": "richtlinie-angebotsfreigabe-demo.md",
    "text": "---\ntitle: Richtlinie zur Freigabe von Angeboten (Demo)\nversion: 1.0\n---\n<!-- page: 1 -->\n# Richtlinie zur Freigabe von Angeboten (Demo)\n\n## 1. Geltungsbereich\n\nDiese Richtlinie beschreibt, wie die Demo-Abteilung Angebote erstellt und freigibt. Es ist ein Übungsdokument mit erfundenen Daten.\n\n## 2. Fristen\n\n| Schritt | Frist | Zuständige Rolle |\n|---|---|---|\n| Kalkulation erstellen | 2 Arbeitstage | Fachkraft |\n| Marge prüfen | 1 Arbeitstag | Führungskraft |\n| An den Kunden senden | am Tag der Freigabe | Fachkraft |\n\n<!-- page: 2 -->\n## 3. Margenschwelle\n\nDie Führungskraft der Abteilung gibt Angebote mit Rabatten über 10 % frei; die Margenschwelle liegt bei 18 %.\n\n## 4. Ablage\n\nFreigegebene Angebote werden am Tag des Versands im Gedächtnis der Abteilung abgelegt.\n"
  },
  {
    "who": "head",
    "kind": "remember",
    "space": "showcase",
    "eventKind": "decision",
    "title": "Entscheidung: wöchentlicher Statusbericht für das Projekt Schaufenster",
    "text": "Wir haben beschlossen, für das Projekt Schaufenster montags um 11:00 Uhr einen wöchentlichen Statusbericht abzuhalten. Grund: zwei Terminverschiebungen im September. Tägliche kurze Telefonate wurden erwogen und als übertrieben verworfen."
  },
  {
    "who": "head",
    "kind": "remember",
    "space": "me",
    "eventKind": "note",
    "title": "Fragen für die Besprechung mit dem Lieferanten Demo-Stand",
    "text": "Liefertermine für die Träger, Bedingungen für den Zahlungsaufschub und das Vorliegen von Chargenzertifikaten klären. Um eine aktualisierte Preisliste bis Ende der Woche bitten."
  },
  {
    "who": "employee",
    "kind": "upload",
    "space": "showcase",
    "title": "Bericht zur Testlieferung (Demo)",
    "filename": "bericht-testlieferung-demo.md",
    "text": "# Bericht zur Testlieferung (Demo)\n\n<!-- page: 1 -->\n## Ergebnisse\n\nDer Kunde Alpha Test hat eine Testcharge von 12 Regalen ohne Beanstandung abgenommen. Die Montage dauerte 3 statt der geplanten 4 Tage.\n\n## Abweichungen\n\n- Die Lieferung verzögerte sich um 1 Tag, weil das Lager des Lieferanten ausgelastet war.\n- Ein Befestigungsset wurde vor Ort ausgetauscht.\n\n<!-- page: 2 -->\n## Vorschläge\n\n1. In künftigen Angeboten 1 zusätzlichen Tag für die Lieferung einplanen.\n2. Die Vollständigkeit der Befestigungsteile beim Versand prüfen.\n"
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "showcase",
    "eventKind": "action",
    "title": "Aufgabe: zwei Regalvarianten vergleichen",
    "text": "Bis Freitag einen Vergleich von zwei Regalvarianten für Omega Retail erstellen: Preis, Lieferzeit und Tragfähigkeit der Regalböden. Zuständige Rolle: Fachkraft der Demo-Abteilung."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "fact",
    "title": "Fakt: Anlieferzeiten im Lager des Demo-Kunden",
    "text": "Das Lager des Demo-Kunden nimmt werktags von 8:00 bis 20:00 Uhr Lieferungen an; für Lieferungen am Samstag ist eine vorherige Anfrage nötig."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "decision",
    "title": "Entscheidung: zusätzliche Lieferzeit in die Angebotskalkulation einplanen",
    "text": "Wir haben beschlossen, in der Kalkulation der Angebote der Demo-Abteilung 1 zusätzlichen Tag für die Lieferung einzuplanen, gestützt auf den Bericht zur Testlieferung."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "question_risk",
    "title": "Risiko: nur ein Lieferant für Befestigungsteile",
    "text": "Die Befestigungsteile kommen von einem einzigen Lieferanten: Eine Verzögerung würde die Montage stoppen. Bis zum nächsten Quartal wird ein zweiter Lieferant benötigt."
  }
];
