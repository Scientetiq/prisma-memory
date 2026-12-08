import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
// The record visibility texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const VISIBILITY_TEXT: Messages<typeof en.VISIBILITY_TEXT> = {
 people: (n: number): string => `${formatCount(n)} ${pluralOf("fr", n, { one: "personne", other: "personnes" })}`,
 moreNames: (list: string, more: number): string => list + (more ? ` et ${formatCount(more)} ${pluralOf("fr", more, { one: "autre", other: "autres" })}` : ""),
 company: "tous les collègues de l’entreprise",
 you: "vous",
 personalOther: (placement: boolean): string => placement ? "un autre collègue, dans son espace personnel" : "la personne qui a créé la fiche, dans son espace personnel",
 project: (name: string, n: string): string => `membres du projet « ${name} »${n}`,
 hiddenProject: (placement: boolean, n: string): string => placement ? `membres d’un autre projet${n}` : `membres d’un projet que vous ne voyez pas${n}`,
 space: (name: string, n: string): string => `membres de « ${name} »${n}`,
 hiddenSpace: (placement: boolean, n: string): string => placement ? `membres d’un autre espace${n}` : `membres d’un espace que vous ne voyez pas${n}`,
 extraPeople: (meeting: boolean, names: string): string => `${meeting ? "personnes qui participent à la réunion" : "personnes citées sur la fiche"} : ${names}`,
 whyOwner: "Vous avez créé la fiche : vous pouvez toujours ouvrir vos propres fiches, même si vous ne faites pas partie de l’espace qui la contient.",
 whyListed: (meeting: boolean): string => `Vous ${meeting ? "participez à la réunion" : "figurez parmi les personnes citées sur la fiche"} : vous pouvez donc la voir, même si vous ne faites pas partie de l’espace qui la contient.`,
 owner: (name: string, meeting: boolean): string => `${name} (${meeting ? "organise la réunion" : "a créé la fiche"})`,
 author: (name: string): string => `${name} (a créé la fiche)`,
 groups: (list: string, extra: string): string => extra ? `${list}, ainsi que ${extra}` : list,
 onlyYou: "Vous uniquement",
 meetingPeople: (iAmOwner: boolean, rest: string): string => `Vous et les ${iAmOwner ? "" : "autres "}personnes qui participent à la réunion : ${rest}`,
 meetingOwner: (name: string, rest: string): string => rest ? `Vous, la personne qui organise la réunion (${name}) et les autres personnes qui y participent : ${rest}` : `Vous et la personne qui organise la réunion (${name})`,
 listed: (list: string, more: number): string => more ? `Vous, ${list} et ${formatCount(more)} ${pluralOf("fr", more, { one: "autre", other: "autres" })}` : `Vous et ${list}`,
 withAgents: (who: string, agents: string, alone: boolean, iAmOwner: boolean, extended: boolean): string => `${who}${agents === "readers" ? (alone ? " et vos agents IA" : " et leurs agents IA") : agents === "held" ? (iAmOwner ? " (tant que cette fiche est contestée, seuls vos agents IA peuvent l’ouvrir)" : " (inaccessible aux agents IA tant que cette fiche est contestée)") : extended ? " (parmi les agents IA, seul votre agent disposant d’un accès étendu)" : " (sans agents IA)"}`,
 meetingDetail: "La personne qui organise la réunion et celles qui y participent peuvent voir la réunion, son compte rendu et ses décisions ; c’est la personne qui organise qui gère la liste des participants.",
 peopleDetail: "Seules la personne qui a créé la fiche et les personnes citées sur la fiche peuvent la voir ; les membres de l’espace qui la contient ne le peuvent pas.",
 personalDetail: (iAmOwner: boolean): string => iAmOwner ? "Cette fiche se trouve dans votre espace personnel : les collègues ne peuvent pas la voir. Si vous quittez l’entreprise, votre responsable hiérarchique pourra la lire personnellement dans le portail, sans agents." : "Cette fiche se trouve dans l’espace personnel de la personne qui l’a créée : les collègues ne peuvent pas la voir. Si cette personne quitte l’entreprise, son responsable hiérarchique pourra la lire.",
 pending: (n: number): string => `${formatCount(n)} ${pluralOf("fr", n, { one: "autre personne qui participe à la réunion y aura accès dès sa première connexion à la mémoire.", other: "autres personnes qui participent à la réunion y auront accès dès leur première connexion à la mémoire." })}`,
 placementsDetail: "Le même fichier a été importé dans des espaces que vous ne voyez pas ; leurs membres peuvent aussi voir cette fiche.",
 heldDetail: (iAmOwner: boolean): string => iAmOwner ? "Cette fiche porte la mention « Inexact / Pas pour tout le monde » dans « Connaissances de l’entreprise ». Pendant son examen par les responsables des connaissances, les agents IA des collègues n’y ont pas accès. Vos agents IA peuvent l’ouvrir par son lien, mais ne la trouvent ni dans la recherche ni dans les listes." : "Cette fiche porte la mention « Inexact / Pas pour tout le monde » dans « Connaissances de l’entreprise ». Les agents IA n’y ont pas accès pendant son examen par les responsables des connaissances.",
 extendedDetail: "Votre agent IA disposant d’un accès étendu peut aussi lire vos fiches fermées ; cet accès est accordé par l’équipe d’administration de la mémoire.",
};
