// The document converter state texts in French. Same constants and keys as en.ts.
import { formatNumber } from "../../i18n/format";
import { pluralOf, type Messages } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type * as en from "./en";

export const ORPHAN_WHY: Messages<typeof en.ORPHAN_WHY> = {
  purge: "la fiche a été supprimée définitivement",
  open_check_refused: "le document n’a pas été accepté dans un espace partagé",
  open_check_fallback: "le document a été déplacé vers les fiches fermées ; la fiche a désormais une autre copie",
};

export const PHASE_TEXT: Messages<typeof en.PHASE_TEXT> = { uploading: "envoi au convertisseur", submitted: "chez le convertisseur", rerun_wait: "attend une nouvelle tentative de reconnaissance", fetching: "récupération du résultat" };

export const STAGE_TEXT: Messages<typeof en.STAGE_TEXT> = { done: "fait", failed: "échec", running: "en cours", pending: "en attente", skipped: "non nécessaire" };

export const CONVERTER_TEXT: Messages<typeof en.CONVERTER_TEXT> = {
  ACCEPTED: "accepté", PROCESSING: "en traitement", VERIFYING: "en vérification", PASS_AUTOMATED: "prêt", PASS_WITH_REVIEW: "prêt",
  NEEDS_REVIEW: "prêt", REJECTED_AUTOMATED: "prêt (brouillon)", CANCELLED: "annulé", FAILED: "erreur",
};

export const WAIT_TEXT: Messages<typeof en.WAIT_TEXT> = {
  queue: "en file d’attente", at_converter: "chez le convertisseur", doc_error: "le convertisseur n’a pas encore rendu de résultat", unavailable: "convertisseur indisponible",
  config: "le convertisseur refuse le compte", hold: "suspendu par l’équipe d’administration", ocr_rerun: "attend une nouvelle tentative de reconnaissance", shaky: "interruptions du convertisseur",
  storage: "stockage indisponible", other: "en attente",
};

export const converterState: Messages<typeof en.converterState> = {
  since: (when: string) => `depuis ${when.replace(/^à /, "")}`,
  bytes: (n: string) => `${n} o`,
  units: ["ko", "Mo", "Go", "To"],
  health: (detail: string) => `Vérification de l’état : ${detail}`,
  caps: (fast: boolean, version: string, when: string) => `${fast ? "Le mode rapide est disponible" : "Le mode rapide n’est pas disponible"}${version ? `, version du convertisseur ${version}` : ""} (vérifié ${when})`,
  unchecked: "Les capacités du convertisseur n’ont pas encore été vérifiées. Cliquez sur « Vérifier la connexion »",
  window: (k: number, effective: number, flight: number, suspect: number) => `Jusqu’à ${k} ${pluralOf("fr", k, { one: "document", other: "documents" })} à la fois chez le convertisseur${effective !== k ? ` (actuellement ${effective} autorisés)` : ""} ; en cours : ${flight}${suspect ? ` ; acceptés mais non démarrés depuis trop longtemps : ${suspect}` : ""}`,
  queue: (n: number, since: string, kinds: string) => `En attente de conversion en texte : ${formatCount(n)}${since ? `, le plus ancien attend ${since}` : ""}${kinds ? ` : ${kinds}` : ""}`,
  empty: "Aucun document n’est actuellement en attente ni en cours à l’étape de conversion externe",
  configNone: "aucun convertisseur de documents n’est connecté",
  uploads: (n: number, bytes: string) => `Envoyés au convertisseur en 30 jours : ${formatCount(n)} ${pluralOf("fr", n, { one: "document", other: "documents" })}${n ? `, ${bytes}` : ""}`,
  noUploads: "Journal illisible : le nombre de documents envoyés en 30 jours n’est pas disponible",
  orphans: (n: number) => `Des copies dont la mémoire n’a plus besoin restent chez le convertisseur : ${formatCount(n)} (de plus d’un an). Supprimez-les à la main côté convertisseur ; leurs identifiants figurent ci-dessous`,
  noOrphans: "Journal illisible : les copies inutilisées chez le convertisseur ne sont pas disponibles",
  reruns: (n: number) => `nouvelles tentatives de reconnaissance : ${n}`,
  newRuns: (n: number) => `nouveaux traitements : ${n}`,
  terminal: (state: string) => `${state} : les nouvelles tentatives automatiques sont arrêtées`,
  other: "autre",
  missingRoles: (roles: string) => `Le compte de la mémoire n’a pas les droits requis chez le convertisseur : ${roles}`,
  woken: (n: number) => `Les documents en attente reprennent maintenant : ${n}`,
  byteSize: (n: number): string => {
    if (n < 1024) return converterState.bytes(formatCount(n));
    let value = n / 1024, unit = 0;
    while (value >= 1024 && unit < converterState.units.length - 1) { value /= 1024; unit++; }
    return `${formatNumber(value, { maximumFractionDigits: value < 10 ? 1 : 0 })} ${converterState.units[unit]}`;
  },
  queueDetails: (n: number, when: string, kinds: Array<{ title: string; count: number }>): string => converterState.queue(n, when ? converterState.since(when) : "", kinds.map((kind) => `${kind.title} : ${kind.count}`).join(", ")),
  uploadsWithBytes: (n: number, bytes: number): string => converterState.uploads(n, converterState.byteSize(bytes)),
  repeatSummary: (reruns: number, newRuns: number): string => [reruns ? converterState.reruns(reruns) : "", newRuns ? converterState.newRuns(newRuns) : ""].filter(Boolean).join(", ") || "—",
  recentState: (phase: string | null, status: string, wait: keyof typeof WAIT_TEXT | null, terminal: boolean): string => {
    const state = phase && PHASE_TEXT[phase] ? PHASE_TEXT[phase]! : status === "pending" && wait ? WAIT_TEXT[wait] : STAGE_TEXT[status] ?? status;
    return terminal ? converterState.terminal(state) : state;
  },
};
