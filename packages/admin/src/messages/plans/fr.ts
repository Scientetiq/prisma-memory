import { pluralOf } from "../../i18n/core";
import type { PlanOp, PlanSummary, PlanApplyResult } from "../../lib/types";
// French messages for this area. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const PLAN_OP_TITLES: Messages<typeof en.PLAN_OP_TITLES> = {
    delete: "Mettre à la corbeille", close: "Masquer aux agents", promote: "Déplacer les fiches",
    move_space: "Déplacer entre espaces", purge: "Supprimer définitivement",
    correct_bulk: "Corriger la personne chargée dans les événements de réunion",
    open: "Montrer aux agents",
} as const;
export const PLAN_STATUS_TITLES: Messages<typeof en.PLAN_STATUS_TITLES> = {
    pending: "En attente de décision", applying: "Application en cours", applied: "Appliqué", partially_applied: "Partiellement appliqué",
    expired: "Expiré", cancelled: "Annulé",
} as const;
export const PLAN_ITEM_TITLES: Messages<typeof en.PLAN_ITEM_TITLES> = { pending: "Dans la liste", excluded: "Hors de la liste", done: "Changement appliqué", skipped: "Changement ignoré" } as const;
export const PLAN_ITEM_BUTTONS: Messages<typeof en.PLAN_ITEM_BUTTONS> = { exclude: "Ne pas toucher", include: "Remettre dans la liste" } as const;
export const PLAN_REASON_TITLES: Messages<typeof en.PLAN_REASON_TITLES> = {
    changed: "La fiche a changé depuis que vous avez vu la liste : elle n’a pas été modifiée", no_rights: "Vous n’avez plus l’autorisation d’accéder à cette fiche", gone: "La fiche n’est plus disponible",
    in_progress: "La fiche est en cours de déplacement : réessayez plus tard", open_check: "La fiche contient un élément qui ne peut pas être montré aux agents, par exemple un numéro de téléphone",
    never_open: "Une règle de l’équipe d’administration empêche que ces fiches soient un jour montrées aux agents", expired: "Le plan a expiré avant que ce changement puisse être appliqué",
    failed: "Le changement n’a pas pu être appliqué : demandez à votre agent de créer un nouveau plan",
    archived: "Espace archivé", not_found: "Fiche indisponible", derived: "Incluse avec la fiche source",
    already_deleted: "Déjà dans la corbeille", same_space: "Déjà dans cet espace", not_current: "Il s’agit d’une version antérieure de la fiche",
    not_applicable: "L’annuaire gère les profils des collègues : ils ne peuvent pas être déplacés",
    extended_open: "Un agent qui lit les fiches fermées ne peut pas modifier des fiches pour les agents sans l’autorisation de l’équipe d’administration de la mémoire",
    derived_wider: "Déplacer cette fiche dérivée l’exposerait à des personnes qui ne voient pas ses sources. Utilisez plutôt « Déplacer » sur la page de la fiche",
};
export const PLAN_APPLY_REASONS: Messages<typeof en.PLAN_APPLY_REASONS> = {
    over_threshold: "Les fiches sont nombreuses : vous devez confirmer cette liste vous-même", many_spaces: "Les fiches couvrent plusieurs espaces : vous devez confirmer cette liste vous-même",
    workplace_only_op: "La suppression définitive ne peut être confirmée que par vous", created_in_workplace: "Cette liste a été créée ici, dans le portail",
    script_key: "Un script a créé cette liste : vous devez la confirmer vous-même", preview_key: "Cette liste a été créée en aperçu",
};
export const PLANS_MORE: Messages<typeof en.PLANS_MORE> = [
    "Votre agent peut appliquer une courte liste dans un seul espace (en général jusqu’à 20 fiches), mais seulement après votre accord dans la conversation.",
    "Les longues listes, les listes couvrant plusieurs espaces, la suppression définitive et les listes que vous avez créées vous-même ne peuvent être appliquées que par vous, sur cette page.",
    "Seule la liste enregistrée est appliquée. Les nouvelles fiches ne seront pas ajoutées, et les fiches modifiées depuis l’affichage de la liste resteront intactes.",
] as const;
export const PLANS_EMPTY: Messages<typeof en.PLANS_EMPTY> = {
    pending: "Aucune décision n’est attendue de votre part pour l’instant.",
    all: "Aucun plan de modifications pour l’instant.",
    steps: [
        "Votre agent propose : demandez-lui, dans une conversation, de modifier plusieurs fiches à la fois.",
        "Vous examinez la liste et voyez exactement ce qui va changer pour chaque fiche.",
        "Vous confirmez ou annulez. Rien ne change sans votre décision.",
    ],
    example: "« Trouvez mes notes sur le pilote de septembre et proposez de les mettre à la corbeille »",
} as const;
export const PLAN_ITEM_CORRECTION: Messages<typeof en.PLAN_ITEM_CORRECTION> = { applied: "corrigé", proposed: "envoyé pour confirmation" } as const;
export const PLAN_REASON_CORRECT_BULK: Messages<typeof en.PLAN_REASON_CORRECT_BULK> = {
    not_applicable: "Aucune personne chargée correspondante pour cet événement",
    failed: "Le changement n’a pas pu être appliqué : créez à nouveau le plan sur la page de la réunion",
};
export const PLANS_MESSAGES: Messages<typeof en.PLANS_MESSAGES> = {
    plansLead: "Votre agent envoie ici une liste de modifications portant sur plusieurs fiches. Examinez ce qui va changer et décidez.",
    planDueTitle: "À décider avant le",
    planPageTitle: "Plan de modifications groupées",
    planPurgeConfirm: "Aucune récupération ne sera possible",
    planCorrectProposeNotice: "Si vous ne participez pas à la réunion et n’êtes pas propriétaire de l’espace, une proposition sera envoyée, pour chaque événement, aux personnes qui participent à la réunion, au lieu d’appliquer la correction.",
    planEmptyApply: "Fermer le plan sans modification",
    planEmptyApplyHint: "Toutes les fiches ont été retirées de la liste. Le plan sera fermé sans modifier aucune fiche.",
    thisPlanIsUnavailable: "Ce plan n’est pas disponible",
    aWeekHasPassedSince: "Une semaine s’est écoulée depuis son échéance, le lien appartient à quelqu’un d’autre ou l’adresse est invalide. Demandez à votre agent de créer un nouveau plan.",
    onlyYouCanConfirmCorrections: "Les corrections portant sur plusieurs événements ne peuvent être confirmées que par vous",
    sentForConfirmation: "Envoyé pour confirmation",
    youInTheWorkspace: "Vous, dans le portail",
    yourAgentKeyNoLonger: "Votre agent (clé qui n’est plus disponible)",
    count: (op: PlanOp, n: number): string => `${n} ${op === "correct_bulk" ? pluralOf("fr", n, { one: "événement", other: "événements" }) : pluralOf("fr", n, { one: "fiche", other: "fiches" })}`,
    title: (op: PlanOp, n: number, target: PlanSummary["target"]): string => { const into = !target ? "" : target.kind === "personal" ? " vers l’espace personnel" : ` vers « ${target.name} »`; const head = op === "promote" && target?.kind === "personal" ? "Remettre dans l’espace personnel" : `${PLAN_OP_TITLES[op]}${op === "promote" || op === "move_space" ? into : ""}`; return `${head} · ${`${n} ${op === "correct_bulk" ? pluralOf("fr", n, { one: "événement", other: "événements" }) : pluralOf("fr", n, { one: "fiche", other: "fiches" })}`}`; },
    applyLabel: (op: PlanOp, n: number, continuing: boolean, target: PlanSummary["target"]): string => {
        const count = `${n} ${op === "correct_bulk" ? pluralOf("fr", n, { one: "événement", other: "événements" }) : pluralOf("fr", n, { one: "fiche", other: "fiches" })}`;
        if (continuing)
            return `Continuer : il reste ${count}`;
        if (!n)
            return "Fermer le plan sans modification";
        const into = !target ? "" : target.kind === "personal" ? " vers l’espace personnel" : ` vers « ${target.name} »`;
        switch (op) {
            case "delete": return `Mettre ${count} à la corbeille`;
            case "close": return `Masquer ${count} aux agents`;
            case "purge": return `Supprimer ${count} définitivement`;
            case "correct_bulk": return `Corriger la personne chargée dans ${count}`;
            case "promote": return target?.kind === "personal" ? `Remettre ${count} dans l’espace personnel` : `Déplacer ${count}${into}`;
            case "move_space": return `Déplacer ${count}${into}`;
            case "open": return `Montrer ${count} aux agents`;
        }
    },
    progress: (r: Pick<PlanApplyResult, "status" | "done" | "skipped" | "excluded" | "remaining">): string => `${r.status === "applying" ? "Modifications en cours d’application" : "Terminé"} : ${r.done} ${pluralOf("fr", r.done, { one: "appliqué", other: "appliqués" })}, ${r.skipped} ${pluralOf("fr", r.skipped, { one: "ignoré", other: "ignorés" })}, ${r.excluded} ${pluralOf("fr", r.excluded, { one: "laissé intact", other: "laissés intacts" })} à votre demande${r.remaining ? `, ${r.remaining} ${pluralOf("fr", r.remaining, { one: "restant", other: "restants" })}` : ""}`,
    sharedMoveReason: "Partager une fiche avec une équipe, un projet ou toute l’entreprise doit être confirmé par vous, et non par un agent",
    confirmation: (one: boolean, name: string | null): string => { const where = name ? `« ${name} »` : "un espace partagé"; return `Votre agent demande à déplacer ${one ? "cette fiche" : "ces fiches"} vers ${where} : toutes les personnes de cet espace pourront ${one ? "la" : "les"} lire. Rien ne bouge tant que vous n’avez pas appuyé sur « Appliquer ».`; },
};
