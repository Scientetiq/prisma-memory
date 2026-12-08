import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
// Visibility texts in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const VISIBILITY_TEXT: Messages<typeof en.VISIBILITY_TEXT> = {
 people: (n: number): string => pluralOf("de", n, { one: `${formatCount(n)} Person`, other: `${formatCount(n)} Personen` }),
 moreNames: (list: string, more: number): string => list + (more ? ` und ${formatCount(more)} weitere` : ""),
 company: "alle im Unternehmen",
 you: "Sie",
 personalOther: (placement: boolean): string => placement ? "eine weitere Person in deren persönlichem Bereich" : "die Person, die den Eintrag verfasst hat, in ihrem persönlichen Bereich",
 project: (name: string, n: string): string => `Mitglieder des Projekts „${name}“${n}`,
 hiddenProject: (placement: boolean, n: string): string => placement ? `Mitglieder eines weiteren Projekts${n}` : `Mitglieder eines Projekts, das Sie nicht sehen können${n}`,
 space: (name: string, n: string): string => `Mitglieder von „${name}“${n}`,
 hiddenSpace: (placement: boolean, n: string): string => placement ? `Mitglieder eines weiteren Bereichs${n}` : `Mitglieder eines Bereichs, den Sie nicht sehen können${n}`,
 extraPeople: (meeting: boolean, names: string): string => `${meeting ? "Teilnehmende der Besprechung" : "im Eintrag genannte Personen"}: ${names}`,
 whyOwner: "Sie haben diesen Eintrag verfasst: Sie können ihn immer öffnen, auch wenn Sie nicht Mitglied des Bereichs sind, in dem er liegt.",
 whyListed: (meeting: boolean): string => `Sie ${meeting ? "nehmen an der Besprechung teil" : "sind im Eintrag genannt"}, daher können Sie den Eintrag sehen, auch wenn Sie nicht Mitglied des Bereichs sind, in dem er liegt.`,
 owner: (name: string, meeting: boolean): string => `${name} (${meeting ? "Besprechungsleitung" : "verfasst"})`,
 author: (name: string): string => `${name} (verfasst)`,
 groups: (list: string, extra: string): string => extra ? `${list} sowie ${extra}` : list,
 onlyYou: "Nur Sie",
 meetingPeople: (iAmOwner: boolean, rest: string): string => `Sie und ${iAmOwner ? "" : "weitere "}Teilnehmende der Besprechung: ${rest}`,
 meetingOwner: (name: string, rest: string): string => rest ? `Sie, die Besprechungsleitung ${name} und weitere Teilnehmende der Besprechung: ${rest}` : `Sie und die Besprechungsleitung ${name}`,
 listed: (list: string, more: number): string => `Sie und ${list}${more ? ` und ${formatCount(more)} weitere` : ""}`,
 withAgents: (who: string, agents: string, alone: boolean, iAmOwner: boolean, extended: boolean): string => `${who}${agents === "readers" ? (alone ? " und Ihre KI-Agenten" : " und deren KI-Agenten") : agents === "held" ? (iAmOwner ? " (solange dieser Eintrag beanstandet ist, können ihn nur Ihre KI-Agenten öffnen)" : " (für KI-Agenten nicht verfügbar, solange dieser Eintrag beanstandet ist)") : extended ? " (unter den KI-Agenten nur Ihr Agent mit erweitertem Zugriff)" : " (ohne KI-Agenten)"}`,
 meetingDetail: "Die Besprechungsleitung und die Teilnehmenden können die Besprechung, ihre Zusammenfassung und die Entscheidungen sehen; die Besprechungsleitung verwaltet die Teilnehmenden.",
 peopleDetail: "Nur die Person, die den Eintrag verfasst hat, und die im Eintrag genannten Personen können ihn sehen; Mitglieder des Bereichs, in dem er liegt, nicht.",
 personalDetail: (iAmOwner: boolean): string => iAmOwner ? "Dieser Eintrag liegt in Ihrem persönlichen Bereich: Kolleginnen und Kollegen können ihn nicht sehen. Wenn Sie das Unternehmen verlassen, kann Ihre Führungskraft ihn persönlich am Arbeitsplatz lesen, ohne Agenten." : "Dieser Eintrag liegt im persönlichen Bereich der verfassenden Person: Kolleginnen und Kollegen können ihn nicht sehen. Wenn diese Person das Unternehmen verlässt, kann ihre Führungskraft ihn lesen.",
 pending: (n: number): string => pluralOf("de", n, { one: `${formatCount(n)} weitere teilnehmende Person der Besprechung erhält Zugriff, sobald sie sich erstmals im Gedächtnis anmeldet.`, other: `${formatCount(n)} weitere Teilnehmende der Besprechung erhalten Zugriff, sobald sie sich erstmals im Gedächtnis anmelden.` }),
 placementsDetail: "Dieselbe Datei wurde in Bereiche hochgeladen, die Sie nicht sehen können; deren Mitglieder können diesen Eintrag ebenfalls sehen.",
 heldDetail: (iAmOwner: boolean): string => iAmOwner ? "Dieser Eintrag ist in „Unternehmenswissen“ als „Falsch“ oder „Nicht für alle“ markiert. Solange die Kuration ihn durchsieht, haben die KI-Agenten von Kolleginnen und Kollegen keinen Zugriff darauf. Ihre KI-Agenten können ihn über den Link öffnen, ihn aber weder in der Suche noch in Listen finden." : "Dieser Eintrag ist in „Unternehmenswissen“ als „Falsch“ oder „Nicht für alle“ markiert. KI-Agenten haben keinen Zugriff darauf, solange die Kuration ihn durchsieht.",
 extendedDetail: "Ihr KI-Agent mit erweitertem Zugriff kann auch Ihre geschlossenen Einträge lesen; diesen Zugriff stellt die Administration aus.",
};
