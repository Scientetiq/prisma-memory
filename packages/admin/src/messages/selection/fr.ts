import { formatCount } from "../../i18n/format";
// The selection page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const SELECTION_TEXT: Messages<typeof en.SELECTION_TEXT> = {
selectionHint: "La mémoire repère automatiquement les personnes, entreprises et projets dans les fiches et peut en manquer : cherchez le nom dans toute la mémoire.",
meetingsHint: "Ce sont des réunions auxquelles la personne a assisté sans être citée dans les comptes rendus : aucune tâche ni décision ne la nomme. Les fiches qui la citent se trouvent sur la page du collègue.",
personRecordsLink: "Aller aux fiches du collègue",
 kinds: { meetings: "Réunions suivies", person: "Collègue", company: "Entreprise", deal: "Affaire", contact: "Contact", task: "Tâche", project: "Projet", selection: "Sélection" },
 count: (name: string, count: number, more: boolean, meetings: boolean): string => `${meetings ? `Réunions suivies par « ${name} » sans mention dans les fiches` : `Fiches où la mémoire a repéré « ${name} »`} : ${more ? `plus de ${formatCount(count)}` : formatCount(count)}`,
 meetingTitle: "Réunions suivies",
 meetingLine: (name: string, count: number): string => `Réunions suivies par « ${name} » sans mention dans les comptes rendus : ${formatCount(count)}.`,
 meetingLink: "Ouvrir la liste des réunions",
 search: (name: string): string => `Chercher « ${name} » dans toute la mémoire`,
};
