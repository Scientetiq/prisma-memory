// The model state texts in French. Same constants and keys as en.ts.
import { pluralOf, type Messages } from "../../i18n/core";
import type * as en from "./en";

export const llmState: Messages<typeof en.llmState> = {
  config: "Le modèle est indisponible à cause de ses paramètres. Vérifiez l’adresse de la passerelle, la clé et le nom du modèle dans « Modèles »",
  slow: (when: string) => `Le modèle répond trop lentement. Prochaine tentative ${when}`,
  busy: (when: string, streak: number) => `Le modèle est occupé. Prochaine tentative ${when}${streak ? ` (a répondu « occupé » ${streak} fois de suite)` : ""}`,
  paused: (at: string, why: string) => `Les requêtes au modèle sont suspendues jusqu’à ${at} : ${why}`,
  reserved: (at: string) => `Le modèle est réservé aux vérifications de test des développeurs. Il sera libéré d’ici ${at}`,
  stub: "Le modèle est désactivé : des réponses de test sont utilisées à la place",
  lease: (at: string) => `Le modèle n’est disponible que par la file de test : autorisation jusqu’à ${at}`,
  noLease: "Le modèle n’est disponible que par la file de test : aucune autorisation pour le moment",
  working: "Le modèle fonctionne",
  dirty: (when: string) => `Le modèle termine peut-être encore une requête interrompue. Les nouvelles requêtes démarreront ${when}`,
  requests: (n: number, purpose: string) => `En cours sur le modèle : ${n} ${pluralOf("fr", n, { one: "requête", other: "requêtes" })}${purpose ? ` (${purpose})` : ""}`,
  processing: "traitement des fiches",
  probe: "requête de test",
  noRequests: "Aucune requête en cours sur le modèle",
  waiting: (n: number, now: number, night: number, next: string) => `En attente du modèle : ${n} (maintenant : ${now}, la nuit : ${night})${next ? `, prochaine tentative ${next}` : ""}`,
  tooSlow: (n: number) => `Le modèle ne peut pas répondre à temps : ${n} ${pluralOf("fr", n, { one: "fiche", other: "fiches" })}. Cliquez sur « Réessayer » la nuit ou contactez les développeurs`,
  hold: (owner: string, why: string, at: string, note: string) => `${owner} : ${why}, jusqu’à ${at}${note ? ` (${note})` : ""}`,
  reset: (failed: number, waiting: number) => `Réinitialisation : ${failed} en échec, ${waiting} en attente du modèle.`,
  converter: (n: number) => `Les documents en attente du convertisseur vont être vérifiés maintenant : ${n}. La pause et la file d’attente du convertisseur restent en vigueur.`,
  oneByOne: "Ils seront traités un par un : le modèle est partagé par toute l’entreprise. S’il est encore occupé, une nouvelle tentative aura lieu automatiquement.",
  queueLater: "Certaines fiches n’ont pas pu être mises en file d’attente tout de suite. Le balayage de la file les reprendra.",
  pausedFor: (at: string, reason: string): string => llmState.paused(at, (Object.hasOwn(HOLD_WHY, reason) ? HOLD_WHY[reason] : undefined) ?? reason),
  requestsFor: (n: number, purpose: string, stage: string): string => llmState.requests(n, purpose ? purpose === "stage" ? (Object.hasOwn(WHAT, stage) ? WHAT[stage] : undefined) ?? llmState.processing : llmState.probe : ""),
  holdDetail: (owner: string, reason: string, at: string, note: string): string => llmState.hold(owner, (Object.hasOwn(HOLD_WHY, reason) ? HOLD_WHY[reason] : undefined) ?? reason, at, note),
};

export const WHAT: Messages<typeof en.WHAT> = { summary: "compte rendu de réunion", events: "décisions et tâches de la réunion", described: "description du document" };

export const HOLD_WHY: Messages<typeof en.HOLD_WHY> = { test: "une vérification est en cours", admin: "défini par l’équipe d’administration", floor: "le modèle est réservé aux vérifications de test des développeurs" };
