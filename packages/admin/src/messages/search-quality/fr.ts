// The search quality texts in French. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

const person = (n: number): string => pluralOf("fr", n, { one: "personne", other: "personnes" });
const member = (n: number): string => pluralOf("fr", n, { one: "membre", other: "membres" });

export const searchQuality: Messages<typeof en.searchQuality> = {
  fewerPeople: (n: number) => `moins de ${formatCount(n)} ${person(n)}`,
  fewerMembers: (n: number) => `moins de ${formatCount(n)} ${member(n)}`,
  peopleCount: (n: number) => `${formatCount(n)} ${person(n)}`,
  smallWeek: (n: number) => `Données insuffisantes : moins de ${formatCount(n)} ${pluralOf("fr", n, { one: "personne a effectué une recherche", other: "personnes ont effectué une recherche" })}`,
  smallSessions: (n: number) => `Données insuffisantes : moins de ${formatCount(n)} ${pluralOf("fr", n, { one: "personne a travaillé", other: "personnes ont travaillé" })} avec des agents IA`,
  smallSpaces: (n: number, spaces: number) => `Petits espaces : moins de ${formatCount(n)} ${member(n)} (${formatCount(spaces)})`,
  smallNote: (n: number) => `Les chiffres sont masqués si moins de ${formatCount(n)} ${pluralOf("fr", n, { one: "personne a effectué une recherche", other: "personnes ont effectué une recherche" })}, afin que l’activité de recherche d’un collègue ne puisse pas être identifiée.`,
  emptyNothing: (n: number) => `Rien à afficher pour l’instant : il n’y a eu aucune recherche, ou moins de ${formatCount(n)} ${pluralOf("fr", n, { one: "personne a effectué une recherche", other: "personnes ont effectué une recherche" })}.`,
  sliceHidden: (n: number) => `Ventilation masquée : moins de ${formatCount(n)} ${person(n)}`,
  emptyQueriesLead: (n: number) => `Ce que la mémoire n’a pas pu trouver. Le texte d’une requête n’est affiché que si au moins ${formatCount(n)} ${pluralOf("fr", n, { one: "personne différente a posé", other: "personnes différentes ont posé" })} la même question. Les textes des requêtes sont conservés 90 jours.`,
  emptyQueriesTail: (hidden: number, n: number) => `${formatCount(hidden)} ${pluralOf("fr", hidden, { one: `autre requête sans résultat a été posée par moins de ${formatCount(n)} ${person(n)}. Son texte est masqué.`, other: `autres requêtes sans résultat ont été posées par moins de ${formatCount(n)} ${person(n)}. Leur texte est masqué.` })}`,
  emptyQueriesNone: (n: number) => `Aucune requête sans résultat n’a été posée par ${formatCount(n)} ${person(n)} ou plus.`,
  corrections: (day: string) => `données complètes au plus tard : ${day}`,
  notBuilt: "Le calcul n’a encore jamais été exécuté. Il s’exécute toutes les 15 minutes.",
  behind: (n: number) => `Le calcul a ${formatCount(n)} ${pluralOf("fr", n, { one: "heure", other: "heures" })} de retard. Contactez l’équipe d’administration de la mémoire.`,
  lastBuilt: "Dernier calcul :",
  numbersAppear: (n: number) => `Les chiffres apparaîtront dès qu’au moins ${formatCount(n)} ${pluralOf("fr", n, { one: "personne différente effectue", other: "personnes différentes effectuent" })} des recherches dans une semaine`,
  previousWeek: (value: string) => `semaine précédente : ${value}`,
  change: (what: string, up: boolean, before: string, after: string) => `${what} ${up ? "plus souvent" : "moins souvent"} : ${before} → ${after}`,
  pooledLead: (n: number) => `Les semaines où trop peu de personnes ont fait des recherches sont regroupées en périodes fixes de quatre semaines : ${formatCount(n)} ${pluralOf("fr", n, { one: "semaine est regroupée", other: "semaines sont regroupées" })} ici.${n < 4 ? " Les semaines de cette période où assez de personnes ont fait des recherches sont affichées séparément et exclues du total." : ""} Les chiffres apparaissent une semaine après la fin de la période, une fois les corrections terminées, puis restent fixes. Les semaines prises une à une sont masquées afin que l’activité d’une personne ne puisse pas être identifiée par soustraction.`,
  poolWait: "Les semaines où trop peu de personnes font des recherches sont regroupées en périodes de quatre semaines. Les chiffres apparaissent une semaine après la fin de la période si assez de personnes ont fait des recherches sur l’ensemble de la période.",
  metricChange: (key: keyof typeof METRIC_WHAT, up: boolean, before: string, after: string, summary: boolean): string => {
    const change = searchQuality.change(METRIC_WHAT[key], up, before, after);
    return summary ? `Plus forte variation : ${change}.` : change;
  },
};

export const SQ_TEXT: Messages<typeof en.SQ_TEXT> = {
  lead: "La recherche dans la mémoire est-elle utile ? Trouve-t-elle quelque chose, les personnes ouvrent-elles les résultats, et à quelle position ? Chiffres calculés à partir des journaux, sans texte de fiches ni valeurs par collègue. Les données sont actualisées toutes les 15 minutes ; chaque semaine apparaît après sa fin.",
  exactHint: "L’agent a indiqué quelle recherche l’a conduit à ouvrir une fiche. La mémoire relie automatiquement les autres ouvertures : même clé, dans les 10 minutes qui suivent la recherche.",
  current: "La semaine est en cours. Les chiffres apparaîtront lundi",
  rules: "les règles de calcul ont changé cette semaine ; comparez avec prudence",
  off: "Le calcul est désactivé par l’équipe d’administration dans les paramètres (« Observabilité »). Les données précédentes sont conservées.",
  failed: "Le calcul a échoué. Contactez l’équipe d’administration de la mémoire.",
  stale: "Les ventilations sont recalculées après une modification des paramètres. Revenez dans 15 minutes.",
  queued: "Recalcul lancé. Actualisez la page dans une minute.",
};

export const METRIC_WHAT: Messages<typeof en.METRIC_WHAT> = {
  zero_share: "rien n’est trouvé",
  read1_share: "le premier résultat est ouvert",
  read3_share: "l’un des trois premiers résultats est ouvert",
  no_read_share: "aucun résultat n’est ouvert",
  reformulated_share: "la question est aussitôt reformulée",
  corrected_share: "des résultats sont corrigés par la suite",
  outdated_share: "des résultats sont marqués comme périmés",
  useful_share: "des résultats sont marqués comme utiles",
};
