// The change plans page in German. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { PlanOp, PlanSummary, PlanApplyResult } from "../../lib/types";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const PLAN_OP_TITLES: Messages<typeof en.PLAN_OP_TITLES> = {
    delete: "In den Papierkorb verschieben", close: "Vor Agenten verbergen", promote: "Einträge verschieben",
    move_space: "Zwischen Bereichen verschieben", purge: "Endgültig löschen",
    correct_bulk: "Zuständige Person in Ereignissen von Besprechungen korrigieren",
    open: "Agenten zeigen",
} as const;
export const PLAN_STATUS_TITLES: Messages<typeof en.PLAN_STATUS_TITLES> = {
    pending: "Wartet auf Entscheidung", applying: "Wird angewendet", applied: "Angewendet", partially_applied: "Teilweise angewendet",
    expired: "Abgelaufen", cancelled: "Abgebrochen",
} as const;
export const PLAN_ITEM_TITLES: Messages<typeof en.PLAN_ITEM_TITLES> = { pending: "In der Liste", excluded: "Aus der Liste entfernt", done: "Angewendet", skipped: "Übersprungen" } as const;
export const PLAN_ITEM_BUTTONS: Messages<typeof en.PLAN_ITEM_BUTTONS> = { exclude: "Nicht anfassen", include: "Zurück in die Liste" } as const;
export const PLAN_REASON_TITLES: Messages<typeof en.PLAN_REASON_TITLES> = {
    changed: "Der Eintrag hat sich geändert, nachdem Sie die Liste gesehen haben, und blieb deshalb unberührt", no_rights: "Sie haben keine Berechtigung mehr für diesen Eintrag", gone: "Der Eintrag ist nicht mehr verfügbar",
    in_progress: "Der Eintrag wird gerade verschoben – versuchen Sie es später erneut", open_check: "Der Eintrag enthält etwas, das Agenten nicht gezeigt werden darf, zum Beispiel eine Telefonnummer",
    never_open: "Eine Regel der Administration verhindert, dass diese Einträge jemals mit Agenten geteilt werden", expired: "Der Plan ist abgelaufen, bevor diese Änderung angewendet werden konnte",
    failed: "Die Änderung konnte nicht angewendet werden – bitten Sie Ihren Agenten, einen neuen Plan zu erstellen",
    archived: "Bereich archiviert", not_found: "Eintrag nicht verfügbar", derived: "Zusammen mit dem Quelleintrag enthalten",
    already_deleted: "Bereits im Papierkorb", same_space: "Bereits in diesem Bereich", not_current: "Dies ist eine frühere Version des Eintrags",
    not_applicable: "Das Verzeichnis verwaltet die Profile von Personen, sie können daher nicht verschoben werden",
    extended_open: "Ein Agent, der geschlossene Einträge liest, darf Einträge für Agenten nicht ohne Erlaubnis der Administration ändern",
    derived_wider: "Das Verschieben dieser Nacherzählung würde sie Personen zeigen, die ihre Quellen nicht sehen können. Verwenden Sie stattdessen „Verschieben“ auf der Seite des Eintrags",
};
export const PLAN_APPLY_REASONS: Messages<typeof en.PLAN_APPLY_REASONS> = {
    over_threshold: "Es sind viele Einträge – Sie müssen diese Liste selbst bestätigen", many_spaces: "Die Einträge liegen in mehreren Bereichen – Sie müssen diese Liste selbst bestätigen",
    workplace_only_op: "Nur Sie können das endgültige Löschen bestätigen", created_in_workplace: "Diese Liste wurde hier am Arbeitsplatz erstellt",
    script_key: "Ein Skript hat diese Liste erstellt – Sie müssen sie selbst bestätigen", preview_key: "Diese Liste wurde in der Vorschau erstellt",
};
export const PLANS_MORE: Messages<typeof en.PLANS_MORE> = [
    "Ihr Agent kann eine kleine Liste in einem Bereich (meist bis zu 20 Einträge) anwenden, aber erst, nachdem Sie im Gespräch zugestimmt haben.",
    "Große Listen, Listen über mehrere Bereiche, endgültiges Löschen und Listen, die Sie selbst erstellt haben, können nur Sie auf dieser Seite anwenden.",
    "Angewendet wird nur die gespeicherte Liste. Neue Einträge kommen nicht hinzu, und Einträge, die sich seit der Anzeige der Liste geändert haben, bleiben unberührt.",
] as const;
export const PLANS_EMPTY: Messages<typeof en.PLANS_EMPTY> = {
    pending: "Derzeit wartet nichts auf Ihre Entscheidung.",
    all: "Noch keine Änderungspläne.",
    steps: [
        "Ihr Agent schlägt vor: Bitten Sie ihn in einem Gespräch, viele Einträge auf einmal zu ändern.",
        "Sie prüfen die Liste und sehen genau, was sich bei jedem Eintrag ändert.",
        "Bestätigen oder abbrechen. Ohne Ihre Entscheidung ändert sich nichts.",
    ],
    example: "„Finde meine Notizen zum Pilotprojekt vom September und schlage vor, sie in den Papierkorb zu verschieben“",
} as const;
export const PLAN_ITEM_CORRECTION: Messages<typeof en.PLAN_ITEM_CORRECTION> = { applied: "korrigiert", proposed: "zur Bestätigung gesendet" } as const;
export const PLAN_REASON_CORRECT_BULK: Messages<typeof en.PLAN_REASON_CORRECT_BULK> = {
    not_applicable: "Dieses Ereignis hat keine solche zuständige Person",
    failed: "Die Änderung konnte nicht angewendet werden – erstellen Sie den Plan auf der Seite der Besprechung erneut",
};
export const PLANS_MESSAGES: Messages<typeof en.PLANS_MESSAGES> = {
    plansLead: "Hier sendet Ihr Agent eine Liste von Änderungen an vielen Einträgen. Prüfen Sie, was sich ändert, und entscheiden Sie.",
    planDueTitle: "Entscheiden bis",
    planPageTitle: "Plan für Sammeländerungen",
    planPurgeConfirm: "Eine Wiederherstellung ist nicht möglich",
    planCorrectProposeNotice: "Sind Sie weder Teilnehmende der Besprechung noch die für den Bereich verantwortliche Person, geht für jedes Ereignis ein Vorschlag an die Teilnehmenden, statt die Korrektur anzuwenden.",
    planEmptyApply: "Plan ohne Änderungen schließen",
    planEmptyApplyHint: "Alle Einträge wurden aus der Liste entfernt. Der Plan wird geschlossen, ohne Einträge zu ändern.",
    thisPlanIsUnavailable: "Dieser Plan ist nicht verfügbar",
    aWeekHasPassedSince: "Seit der Frist ist eine Woche vergangen, der Link gehört jemand anderem oder die Adresse ist ungültig. Bitten Sie Ihren Agenten, einen neuen Plan zu erstellen.",
    onlyYouCanConfirmCorrections: "Korrekturen an vielen Ereignissen können nur Sie bestätigen",
    sentForConfirmation: "Zur Bestätigung gesendet",
    youInTheWorkspace: "Sie, am Arbeitsplatz",
    yourAgentKeyNoLonger: "Ihr Agent (Schlüssel nicht mehr verfügbar)",
    count: (op: PlanOp, n: number): string => op === "correct_bulk" ? pluralOf("de", n, { one: `${n} Ereignis`, other: `${n} Ereignisse` }) : pluralOf("de", n, { one: `${n} Eintrag`, other: `${n} Einträge` }),
    title: (op: PlanOp, n: number, target: PlanSummary["target"]): string => { const into = !target ? "" : target.kind === "personal" ? " in den persönlichen Bereich" : ` nach „${target.name}“`; const head = op === "promote" && target?.kind === "personal" ? "In den persönlichen Bereich zurückgeben" : `${PLAN_OP_TITLES[op]}${op === "promote" || op === "move_space" ? into : ""}`; return `${head} · ${op === "correct_bulk" ? pluralOf("de", n, { one: `${n} Ereignis`, other: `${n} Ereignisse` }) : pluralOf("de", n, { one: `${n} Eintrag`, other: `${n} Einträge` })}`; },
    applyLabel: (op: PlanOp, n: number, continuing: boolean, target: PlanSummary["target"]): string => {
        const count = op === "correct_bulk" ? pluralOf("de", n, { one: `${n} Ereignis`, other: `${n} Ereignisse` }) : pluralOf("de", n, { one: `${n} Eintrag`, other: `${n} Einträge` });
        if (continuing)
            return `Fortsetzen: noch ${count}`;
        if (!n)
            return "Plan ohne Änderungen schließen";
        const into = !target ? "" : target.kind === "personal" ? " in den persönlichen Bereich" : ` nach „${target.name}“`;
        switch (op) {
            case "delete": return `${count} in den Papierkorb verschieben`;
            case "close": return `${count} vor Agenten verbergen`;
            case "purge": return `${count} endgültig löschen`;
            case "correct_bulk": return `Zuständige Person in ${pluralOf("de", n, { one: `${n} Ereignis`, other: `${n} Ereignissen` })} korrigieren`;
            case "promote": return target?.kind === "personal" ? `${count} in den persönlichen Bereich zurückgeben` : `${count}${into} verschieben`;
            case "move_space": return `${count}${into} verschieben`;
            case "open": return `${count} Agenten zeigen`;
        }
    },
    progress: (r: Pick<PlanApplyResult, "status" | "done" | "skipped" | "excluded" | "remaining">): string => `${r.status === "applying" ? "Änderungen werden noch angewendet" : "Fertig"}: ${r.done} angewendet, ${r.skipped} übersprungen, ${r.excluded} auf Ihren Wunsch unberührt gelassen${r.remaining ? `, ${r.remaining} ausstehend` : ""}`,
    sharedMoveReason: "Das Teilen eines Eintrags mit einem Team, einem Projekt oder dem ganzen Unternehmen bestätigen Sie, nicht ein Agent",
    confirmation: (one: boolean, name: string | null): string => { const where = name ? `„${name}“` : "einen gemeinsamen Bereich"; return one ? `Ihr Agent bittet darum, diesen Eintrag in ${where} zu verschieben – alle dort können ihn lesen. Nichts wird verschoben, bis Sie auf „Anwenden“ klicken.` : `Ihr Agent bittet darum, diese Einträge in ${where} zu verschieben – alle dort können sie lesen. Nichts wird verschoben, bis Sie auf „Anwenden“ klicken.`; },
};
