// German workspace texts. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { pluralOf } from "../../i18n/core";
import { dates } from "../common/de";
import { formatCount } from "../../i18n/format";
import { productName } from "../../i18n/brand";

const capitalize = (s: string): string => s ? s[0]!.toUpperCase() + s.slice(1) : s;
const dayWords = (day: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return day;
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? dates.dayMonth(Number(m[3]), month) : `${Number(m[3])} ${m[2]}`;
};
const WEEKDAY_GEN = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"] as const;

export const SECTION_GROUPS: Messages<typeof en.SECTION_GROUPS> = { owner: "Für Verantwortliche", personal: "Persönlich", service: "Hilfsmittel" };

export const SECTION_HINTS: Messages<typeof en.SECTION_HINTS> = {
    plans: "Änderungspläne von Ihnen und Agenten für viele Einträge. Ohne Ihre Freigabe ändert sich nichts",
    corrections: "Ihre vorgeschlagenen Korrekturen an Einträgen und die Vorschläge anderer für Ihre Einträge",
    connect: "Neuen KI-Agenten verbinden: Claude Code, Codex, Cursor",
    connectOutside: "KI-Agenten verbinden: Claude Code, Codex, Cursor oder von außen Claude, ChatGPT und andere",
    keys: "Verbundene Agenten und ihre Schlüssel: Ablaufdaten und Trennen",
    trash: "Gelöschte Einträge: wiederherstellen oder endgültig löschen",
    custody: "Persönliche Einträge ausgeschiedener Personen, die Ihnen anvertraut wurden",
    profile: "Ihre aktuelle Arbeit und die Zusammenarbeit mit Ihnen, für Agenten und Kolleginnen und Kollegen",
    consents: "Unternehmensdienste, die in Ihrem Auftrag im Gedächtnis suchen und lesen dürfen",
    agentView: "Was Ihre KI-Agenten im Gedächtnis finden und wie Sie ihnen mehr zeigen",
};

export const OVERVIEW_WHAT: Messages<typeof en.OVERVIEW_WHAT> = {
    get summary(): string { return `Was sind ${productName()} und ein KI-Agent?`; },
    get text(): string { return `${productName()} bewahrt das Wissen des Unternehmens an einem Ort auf: Dokumente, Notizen, Besprechungen und Entscheidungen. Ein KI-Agent ist ein Assistent wie Claude Code, Codex oder Cursor. Verbinden Sie ihn, damit er findet, was Sie brauchen, und neue Einträge speichert. Er sieht nur, was auch Sie sehen.`; },
};

export const PLAIN: Messages<typeof en.PLAIN> = {
    addHere: "Hochladen oder schreiben",
    emptySelectionText: "Hier ist noch nichts: Es sind keine zugehörigen Einträge für Sie sichtbar.",
    newRecordsPlain: "neue Einträge",
    newRecordsHelp: "So werden neue Einträge in diesem Bereich gespeichert. Bestehende Einträge bleiben unverändert. Einen eigenen Eintrag können Sie auf seiner Seite vor Agenten verbergen.",
    findSubmit: "Finden",
    openPlain: "für Mitglieder des Bereichs und deren KI-Agenten sichtbar",
    closedPlain: "nur für Menschen hier am Arbeitsplatz sichtbar; wird nie an KI-Agenten gesendet",
};

export const RECORD_TYPE_FOLDERS: Messages<typeof en.RECORD_TYPE_FOLDERS> = {
    document: "Dokumente", transcript: "Besprechungen", event: "Entscheidungen und Aufgaben", summary: "Zusammenfassungen", profile: "Personenprofile", note: "Notizen",
};

export const EVENT_KIND_FOLDERS: Messages<typeof en.EVENT_KIND_FOLDERS> = { decision: "Entscheidungen", action: "Aufgaben", question_risk: "Risiken und Fragen", fact: "Fakten" };

export const ACCESS_PLAIN: Messages<typeof en.ACCESS_PLAIN> = { open: "für Agenten sichtbar", closed: "nur für Menschen" };

export const NEW_RECORDS_TAG: Messages<typeof en.NEW_RECORDS_TAG> = { open: "Neue Einträge sind auch für KI-Agenten sichtbar", closed: "Neue Einträge sind nur für Menschen, ohne Agenten" };

export const CLASS_CHOICE: Messages<typeof en.CLASS_CHOICE> = {
    open: { title: "Mitglieder und deren KI-Agenten", hint: "Agenten lesen Projekteinträge und speichern Entscheidungen." },
    closed: { title: "Nur Menschen, ohne Agenten", hint: "Agenten können hier schreiben, aber nicht lesen." },
};

export const CLASS_PLAIN: Messages<typeof en.CLASS_PLAIN> = { open: "offen = für KI-Agenten sichtbar", closed: "geschlossen = nur für Menschen" };

export const ACCESS_PAST_PLAIN: Messages<typeof en.ACCESS_PAST_PLAIN> = { open: "vor dem Löschen für KI-Agenten sichtbar", closed: "vor dem Löschen nur für Menschen sichtbar" };

export const MOVING_PLAIN: Messages<typeof en.MOVING_PLAIN> = {
    lead: "Eintrag wird verschoben",
    wait: "Diese Seite wird in wenigen Sekunden automatisch aktualisiert.",
    slow: "Das dauert länger als üblich. Aktualisieren Sie die Seite etwas später.",
    refresh: "Aktualisieren",
    refreshing: "Wird aktualisiert …",
};

export const NOTEBOOK_PLAIN: Messages<typeof en.NOTEBOOK_PLAIN> = {
    hide: "Neue Agenteneinträge verbergen",
    show: "Neue Agenteneinträge anzeigen",
    hideConfirm: "Neue Agenteneinträge in Ihrem persönlichen Bereich verbergen? Neue Notizen und Dokumente Ihrer KI-Agenten werden geschlossen. Ein Agent mit persönlichem Schlüssel kann sie nicht lesen, auch nicht seine eigenen. Bestehende Einträge bleiben unverändert.",
};

export const ACCESS_EXPLAIN: Messages<typeof en.ACCESS_EXPLAIN> = {
    open: "Offener Eintrag: in Suche und Antworten sichtbar für Personen mit Zugriff und deren KI-Agenten.",
    closed: "Geschlossener Eintrag: nur für Menschen hier am Arbeitsplatz sichtbar. Er wird nie an KI-Agenten gesendet.",
};

export const CONNECT_PLAIN: Messages<typeof en.CONNECT_PLAIN> = {
    title: "Agent verbinden",
    waiting: "Warten auf die erste Anfrage des Agenten …",
};

export const KEYS_PLAIN: Messages<typeof en.KEYS_PLAIN> = {
    revoke: "Widerrufen",
    revokeConfirm: (label: string): string => `Schlüssel „${label}“ widerrufen? Der Agent auf diesem Computer verliert sofort den Zugriff auf das Gedächtnis. Das lässt sich nicht rückgängig machen; Sie brauchen dann einen neuen Schlüssel.`,
    script: "Das ist ein Skript",
    scriptConfirm: (label: string): string => `Schlüssel „${label}“ als Schlüssel für ein Skript oder eine lokale App markieren? Seine neuen Einträge in Ihrem persönlichen Bereich werden geschlossen. Das lässt sich nicht rückgängig machen; Sie brauchen dann einen neuen Schlüssel.`,
    scriptHint: "Wählen Sie „Das ist ein Skript“, wenn der Schlüssel von einem Skript oder einer lokalen App statt von einem Cloud-Agenten verwendet wird. Seine neuen Einträge in Ihrem persönlichen Bereich werden geschlossen. Das lässt sich nicht rückgängig machen.",
    more: "Mehr",
    noLabel: (program: string, day: string): string => `${program}, ausgestellt: ${day}`,
    connected: "verbunden",
    waiting: "wartet auf die erste Anfrage",
    revoked: "widerrufen",
    expired: "abgelaufen",
    connectMore: "Weiteren Agenten verbinden",
    itSection: "Für die IT: Skriptschlüssel und fertige Befehle",
    lead: "Die Schlüssel Ihrer KI-Agenten und Ihre Sitzungen am Arbeitsplatz. Sie können jeden Schlüssel jederzeit widerrufen; Ihre anderen Agenten arbeiten weiter.",
    sessionEnd: "Sitzung beenden",
    sessionEndConfirm: "Diese Sitzung beenden? Sie müssen sich auf diesem Gerät erneut anmelden.",
    lastSeen: "letzte Anfrage",
    thisSession: "diese Sitzung",
};

export const RETURN_PERSONAL: Messages<typeof en.RETURN_PERSONAL> = {
    button: "In persönlichen Bereich zurückholen",
    confirm: "Eintrag in Ihren persönlichen Bereich zurückholen? Kolleginnen und Kollegen sehen ihn dann nicht mehr",
    explain: (where: string | null) => `Kolleginnen und Kollegen verlieren sofort den Zugriff auf diesen Eintrag${where ? ` in „${where}“` : ""}, sowohl in der Suche als auch in den Antworten ihrer KI-Agenten. Zusammenfassungen, Entscheidungen und frühere Versionen kommen mit zurück. Was bereits gelesen wurde, lässt sich nicht zurücknehmen.`,
    explainDerived: (where: string | null) => `Nur dieser Eintrag kommt zurück. Kolleginnen und Kollegen verlieren sofort den Zugriff darauf${where ? ` in „${where}“` : ""}, sowohl in der Suche als auch in den Antworten ihrer KI-Agenten. Der Quelleintrag, aus dem er entstanden ist, bleibt, wo er ist. Was bereits gelesen wurde, lässt sich nicht zurücknehmen.`,
    parentLink: "Quelleintrag",
    parentHint: "– holen Sie ihn ebenfalls in Ihren persönlichen Bereich zurück, wenn Kolleginnen und Kollegen ihn nicht mehr sehen sollen. Zusammenfassungen und Entscheidungen kommen mit zurück.",
    participants: "Teilnehmende der Besprechung behalten ihren Zugriff.",
    agents: "Ihre KI-Agenten sehen ihn weiterhin.",
    versions: "Frühere Versionen",
    versionsHint: "Eine frühere Version wurde möglicherweise gesondert in „Unternehmenswissen“, einen Teambereich oder ein Projekt verschoben. Diese Schaltfläche holt alle Versionen, Zusammenfassungen und Entscheidungen in Ihren persönlichen Bereich zurück. Sind sie schon hier, ändert sich nichts.",
    versionsConfirm: "Frühere Versionen, Zusammenfassungen und Entscheidungen in Ihren persönlichen Bereich zurückholen?",
    done: "Eintrag in Ihren persönlichen Bereich zurückgeholt",
    already: "Der Eintrag liegt bereits in Ihrem persönlichen Bereich",
    parentLeft: "Der Quelleintrag ist geblieben, wo er war, und für Kolleginnen und Kollegen weiterhin sichtbar. Um ihn ebenfalls zu entfernen, öffnen Sie den Quelleintrag und wählen Sie „In persönlichen Bereich zurückholen“",
    card: "Personenprofile werden vom Unternehmensverzeichnis gepflegt; sie lassen sich nicht verschieben",
    failed: "Zurückholen nicht möglich",
};

export const DERIVED_PLAIN: Messages<typeof en.DERIVED_PLAIN> = {
    promoteWarning: (name: string | null): string => `Dieser Eintrag gibt andere Einträge wieder. Wenn Sie ihn verschieben${name ? ` in „${name}“` : ""}, sehen ihn auch Personen, die seine Quellen nicht sehen können. Was bereits gelesen wurde, lässt sich nicht zurücknehmen.`,
    confirm: "Mir ist bewusst, dass Personen, die die Quellen nicht sehen können, diesen Eintrag sehen werden",
    tick: "Um ihn trotzdem zu verschieben, wählen Sie „Mir ist bewusst …“ und dann erneut „Verschieben“.",
    unreadable: "Nur wer alle Quellen sehen kann, darf diesen Eintrag für einen größeren Kreis freigeben.",
    basisMissing: "Einige Quellen wurden gelöscht oder ihre Verknüpfungen wurden nicht gespeichert. Verschieben Sie diesen Eintrag nur, wenn Sie sicher sind, dass er den neuen Lesenden gezeigt werden darf.",
    after: "Über den Kreis der Quellen hinaus freigegeben. Das war Ihre Entscheidung und ist unter „Meine Aktivitäten“ festgehalten.",
    openLine: "Dieser Eintrag gibt andere Einträge wieder. Wenn Sie ihn für Agenten öffnen, können die KI-Agenten der Mitglieder ihn lesen.",
    activity: "über den Kreis der Quellen hinaus freigegeben, von einer Person bestätigt",
    refused: "Dieser Eintrag gibt andere Einträge wieder. Personen dort würden ihn ohne Zugriff auf seine Quellen sehen. Speichern Sie ihn dort, wo alle die Quellen sehen können, oder in Ihrem persönlichen Bereich.",
};

export const BASED_ON_PLAIN: Messages<typeof en.BASED_ON_PLAIN> = {
    title: "Basiert auf",
    sources: "Das ist die Wiedergabe eines Agenten, basierend auf diesen Einträgen:",
    hidden: "Das ist die Wiedergabe eines Agenten. Sie haben keinen Zugriff auf die zugrunde liegenden Einträge.",
    echo: "Das gibt offenbar einen Eintrag wieder:",
    advice: "Verweisen Sie auf die Quelleinträge statt auf die Wiedergabe.",
    untitled: "Ohne Titel",
};

export const HANDOVER_PLAIN: Messages<typeof en.HANDOVER_PLAIN> = {
    title: "An Projekt senden",
    explain: "Legt im Projekt einen eigenen Eintrag mit dieser Entscheidung an. Die Besprechung bleibt unverändert: Projektmitglieder sehen weder ihr Transkript noch ihre anderen Entscheidungen.",
    project: "Projekt",
    choose: "Weiter",
    titleField: "Titel",
    textField: "Text für das Projekt",
    textHint: "Prüfen Sie den Text. Entfernen Sie alles, was in der Besprechung bleiben soll: Telefonnummern, Beträge, Vertragsnummern und Namen von Personen, die das Projekt nicht betreffen.",
    wider: (name: string, open: boolean): string => `Diese Entscheidung ist für alle Mitglieder des Projekts „${name}“ sichtbar, auch für Personen, die nicht an der Besprechung teilgenommen haben, ${open ? "und für deren KI-Agenten" : "aber nicht für deren KI-Agenten"}. Was bereits gelesen wurde, lässt sich nicht zurücknehmen.`,
    notWider: (name: string): string => `Die Mitglieder des Projekts „${name}“ haben bereits Zugriff auf diese Besprechung. Der Eintrag erscheint zusätzlich im Projekt.`,
    already: (name: string, day: string): string => `Diese Entscheidung wurde bereits an „${name}“ gesendet: ${day}. Sie können sie erneut senden oder den früheren Eintrag öffnen.`,
    confirm: "Ich habe die Entscheidung gelesen und bin einverstanden, sie mit den Projektmitgliedern zu teilen",
    confirmMissing: "Wählen Sie das Kontrollkästchen aus, um zu bestätigen, dass Sie die Entscheidung gelesen haben und sie mit den Projektmitgliedern teilen möchten",
    button: "An Projekt senden",
    done: (name: string): string => `Entscheidung an das Projekt „${name}“ gesendet`,
    openNew: "Neuen Eintrag öffnen",
    meetingKept: "Die Besprechung blieb unverändert, mit demselben Zugriff",
    organizerSees: "Die Besprechungsleitung sieht dies in ihren Aktivitäten",
    repeat: "Dieser Eintrag liegt bereits im Projekt; es wurde kein Duplikat angelegt",
    cannot: "Teilnehmende der Besprechung, ihre Leitung und die verantwortliche Person ihres Bereichs können eine Entscheidung senden. Bitten Sie eine teilnehmende Person, sie zu senden.",
    noProjects: "Sie haben keine Projekte, in die Sie Einträge aufnehmen können. Legen Sie eines unter „Bereiche und Projekte“ → „Neues Projekt“ an.",
    notCurrent: "Das ist eine frühere Version der Entscheidung. Senden Sie die aktuelle.",
    openCurrent: "Aktuelle Version öffnen",
    readOnly: (name: string): string => `Sie haben nur Lesezugriff auf das Projekt „${name}“ und können dort keine Entscheidung senden.`,
    archived: (name: string): string => `Das Projekt „${name}“ ist archiviert und kann keine Einträge aufnehmen.`,
    openCheckTail: "Entfernen Sie dies aus dem Text und versuchen Sie es erneut. Nur dieser Text geht an das Projekt; die Besprechung bleibt geschlossen.",
    doneTitle: "Bereits gesendet",
    doneLine: (name: string, day: string): string => `In „${name}“: ${day}`,
    open: "Öffnen",
    link: "An Projekt senden",
    failed: "Senden nicht möglich",
};

export const EXTENDED_OPEN_PLAIN: Messages<typeof en.EXTENDED_OPEN_PLAIN> = {
    badge: "von einem Agenten mit erweitertem Zugriff verfasst",
    badgeHint: "Ein KI-Agent mit Zugriff auf die offenen und geschlossenen Einträge einer Person hat diesen Eintrag angelegt. Ein solcher Agent braucht die Erlaubnis der Administration, um offene Einträge anzulegen. Jede Aktion wird im Audit-Protokoll festgehalten.",
    activity: "mit erweitertem Zugriff",
    keyDenied: "Dieser Schlüssel kann keine offenen Einträge anlegen, weil der Agent auch Ihre geschlossenen Einträge lesen kann. Das kann nur die Administration erlauben.",
    keyMarked: "Offene Einträge sind als mit erweitertem Zugriff angelegt gekennzeichnet, wie von der Administration erlaubt. Jede Aktion wird im Audit-Protokoll festgehalten.",
    offButton: "Offene Einträge nicht mehr erlauben",
    offConfirm: "Diesem Schlüssel das Anlegen offener Einträge nicht mehr erlauben? Der Agent schreibt sofort nicht mehr dorthin, wo Kolleginnen und Kollegen und deren KI-Agenten seine Einträge sehen, und speichert in Ihrem persönlichen Bereich. Das kann nur die Administration wieder erlauben.",
    offDone: "Dieser Schlüssel kann keine offenen Einträge mehr anlegen",
    offDoneLine: "Neue Einträge des Agenten mit diesem Schlüssel sind geschlossen und werden nur in Ihrem persönlichen Bereich gespeichert. Offene Einträge kann nur die Administration wieder erlauben.",
};

export const PERSON_ACCESS_PLAIN: Messages<typeof en.PERSON_ACCESS_PLAIN> = {
    hint: "Was diese Person sehen und tun kann, mit dem Grund für jede Berechtigung. Am Arbeitsplatz sieht sie über Rollen in Bereichen und die Teilnahme an Besprechungen auch geschlossene Einträge. Der Schlüssel eines persönlichen KI-Agenten liest nur offene Einträge. Geschlossene Einträge erfordern einen erweiterten Schlüssel, den die Administration ausstellt, oder einen internen Dienst des Gedächtnisses, der im Auftrag der Person handelt.",
    selfLabel: "Am Arbeitsplatz sichtbar",
    agentsLabel: "Ihre KI-Agenten können lesen",
    viaLabel: "Wie Agenten auf geschlossene Einträge zugreifen können",
    inactive: "nichts; dieses Konto ist inaktiv",
    self: "offene und geschlossene Einträge in ihren Bereichen entsprechend ihrer Rolle sowie Besprechungen, die sie leitet oder an denen sie teilnimmt",
    agentsOpen: "nur offene Einträge",
    agentsClosed: "offene Einträge und ihre eigenen geschlossenen Einträge, mit einem erweiterten Schlüssel",
    viaNone: "kein Zugriff auf geschlossene Einträge über Agentenschlüssel",
};

export const MEETING_PROMOTE: Messages<typeof en.MEETING_PROMOTE> = {
    more: "Mehr",
    button: "Gesamte Besprechung in ein Projekt verschieben …",
    warning: (cls: "open" | "closed"): string => `Die Mitglieder des gewählten Bereichs sehen das Transkript, die Zusammenfassung und alle Entscheidungen. ${cls === "open"
        ? "Die Besprechung ist für KI-Agenten offen, daher erhalten auch die KI-Agenten der Mitglieder sie."
        : "Die Besprechung bleibt geschlossen; KI-Agenten erhalten sie nicht."} Um nur eine Entscheidung zu teilen, verwenden Sie „An Projekt senden“ bei dieser Entscheidung.`,
};

export const PROMOTE_PLAIN: Messages<typeof en.PROMOTE_PLAIN> = {
    field: "In Bereich verschieben",
    choose: "Ziel wählen …",
    button: "Verschieben",
    more: "Mehr: den Eintrag selbst verschieben",
    moreHint: "Verschiebt den ursprünglichen Eintrag. Die Besprechung und ihre Teilnehmenden bleiben unverändert.",
    moreHandover: "Um eine Entscheidung als eigenen Eintrag im Projekt zu teilen, verwenden Sie oben „An Projekt senden“.",
    undo: "Mit „In persönlichen Bereich zurückholen“ können Sie ihn zurückholen. Was Kolleginnen und Kollegen oder deren KI-Agenten bereits gelesen haben, lässt sich nicht zurücknehmen.",
    orgAck: "Mir ist bewusst, dass alle im Unternehmen diesen Eintrag sehen werden",
    done: (name: string | null): string => (name ? `Eintrag nach „${name}“ verschoben` : "Eintrag in den gewählten Bereich verschoben"),
};

export const MEMBER_UNDO_PLAIN: Messages<typeof en.MEMBER_UNDO_PLAIN> = {
    reader: "Diese Person hatte nur Lesezugriff. Nur die Administration kann diese Rolle wiederherstellen. Mit „Mitglied hinzufügen“ wird die Person zum Mitglied, das auch schreiben kann.",
};

export const MEETING_PEOPLE_PLAIN: Messages<typeof en.MEETING_PEOPLE_PLAIN> = {
    organizer: "Besprechungsleitung",
    participants: "Teilnehmende",
    noParticipants: "keine weiteren Teilnehmenden",
    change: "Bearbeiten",
    show: "Teilnehmende",
    hintEdit: "Die Besprechungsleitung und die Teilnehmenden sehen die Besprechung, ihre Zusammenfassung und Entscheidungen. Wer entfernt wird, verliert sofort den Zugriff; wer hinzugefügt wird, erhält ihn.",
    hintView: "Die Besprechungsleitung und die Teilnehmenden sehen die Besprechung, ihre Zusammenfassung und Entscheidungen. Die Besprechungsleitung verwaltet die Teilnehmenden.",
    labelOrganizer: "Besprechungsleitung",
    labelParticipant: "teilnehmend",
    labelWaiting: "wartet auf die erste Anmeldung",
    gone: "nicht mehr im Unternehmen",
    waitingTitle: "Diese Person steht im Unternehmensverzeichnis, hat sich aber noch nicht im Gedächtnis angemeldet. Der Zugriff steht bei der ersten Anmeldung zur Verfügung",
    addLabel: "Teilnehmende Person hinzufügen",
    addPlaceholder: "Name oder E-Mail-Adresse der Person",
    addHint: "Tippen Sie, um Personen mit Zugriff auf das Gedächtnis zu finden. Vor dem Hinzufügen werden Sie um Bestätigung gebeten.",
    inMeeting: "bereits teilnehmend",
    manualSummary: "Nicht zu finden?",
    manualHint: "Geben Sie den vollständigen Namen oder die E-Mail-Adresse ein. Das Gedächtnis sucht sie auf dieselbe Weise wie beim Empfang einer Besprechung.",
    manualLabel: "E-Mail-Adresse oder vollständiger Name",
    manualSubmit: "Hinzufügen",
    unresolved: "Beim Empfang nicht gefunden",
    notInvitedTitle: "Hat in der Besprechung gesprochen, kann sie aber nicht sehen",
    notInvitedHint: "Diese Personen haben in der Besprechung gesprochen oder in ihren Entscheidungen Aufgaben erhalten, sind aber nicht teilnehmend. Fügen Sie sie hinzu, wenn sie Zugriff brauchen.",
    why: { speaker: "hat in der Besprechung gesprochen", actor: "hat in Entscheidungen Aufgaben erhalten" } as Record<string, string>,
    leftTitle: "Haben die Besprechung selbst verlassen",
    leftHint: "Diese Personen haben sich selbst als Teilnehmende entfernt. Der Transkriptionsdienst fügt sie nicht erneut hinzu; nur Sie können das.",
    returnLabel: "Wiederherstellen",
    mistakeTitle: "Versehentlich hinzugefügt?",
    mistakeHint: "Wenn Sie nicht an dieser Besprechung teilgenommen haben, entfernen Sie sich als teilnehmende Person. Wenn die Besprechung gar nicht im Gedächtnis sein soll, beantragen Sie ihre Löschung.",
    leave: "Mich als teilnehmende Person entfernen",
    askDelete: "Löschung der Besprechung beantragen",
};

export const MEETINGS_PLAIN: Messages<typeof en.MEETINGS_PLAIN> = {
    lead: "Besprechungen, die Sie leiten oder an denen Sie teilnehmen. Nur Teilnehmende der Besprechung sehen sie; sie werden nie an KI-Agenten gesendet.",
    more: "Mehr erfahren",
    moreLines: [
        "Eine Besprechung erscheint hier, wenn ihre Leitung sie über einen Transkriptionsdienst oder ihren Agenten an das Gedächtnis sendet. Auch ein von Ihnen hochgeladenes Dokument kann zur Besprechung werden, wenn das Gedächtnis darin das Transkript oder Protokoll einer Besprechung erkennt: Dann bietet die Seite des Dokuments „Als Besprechung speichern“ an.",
        "Zusammenfassungen und Entscheidungen liegen meist nach wenigen Minuten vor, bei hoher Last später. Das Gedächtnis schließt die Verarbeitung automatisch ab.",
        "Jedes Öffnen einer Besprechung wird im Audit-Protokoll festgehalten, sichtbar unter „Meine Aktivitäten“.",
        "Eine Person, die sich noch nicht im Gedächtnis angemeldet hat, sieht die Besprechung bei der ersten Anmeldung.",
    ],
    previewNote: "Besprechungen sind in der Vorschau verborgen, weil sie geschlossen sind. Die Vorschau sieht wie ein KI-Agent mit persönlichem Schlüssel nur offene Einträge.",
    searchLabel: "Besprechung finden",
    searchPlaceholder: "Titel, Name oder E-Mail-Adresse",
    searchSubmit: "Finden",
    searchShort: "Geben Sie zum Suchen mindestens 2 Zeichen ein.",
    filters: { all: "Alle", fresh: "Neue", owner: "Ich leite", participant: "Ich nehme teil" },
    empty: "Noch keine Besprechungen mit Ihnen. Sie erscheinen, sobald eine Besprechungsleitung eine Besprechung an das Gedächtnis sendet oder sie aus einem hochgeladenen Transkript oder Protokoll macht.",
    emptyFiltered: "Keine passenden Besprechungen. Prüfen Sie die Schreibweise oder setzen Sie den Filter zurück.",
    emptyFresh: "Keine neuen Besprechungen; Sie haben bereits alle geöffnet.",
    emptyPage: "Keine Besprechungen auf dieser Seite.",
    newUnavailable: "Die Markierungen für neue Besprechungen sind gerade nicht verfügbar. Alle Besprechungen anzeigen.",
    reset: "Zurücksetzen",
    you: "Sie leiten",
    organizer: (name: string) => `Besprechungsleitung: ${name}`,
    noOthers: "keine weiteren Teilnehmenden",
    more_n: (n: number) => `und ${n} weitere`,
    fresh: "neu",
    overviewTitle: "Neue Besprechungen",
    overviewAll: "Alle Besprechungen",
    overviewAllNew: (n: number) => `Alle neuen: ${n}`,
    navNew: (n: number) => `Neue Besprechungen: ${n}`,
    navAsked: (n: number) => `Löschanträge für Ihre Besprechungen: ${n}`,
    pagerNoun: "Besprechungen",
    hiddenMeeting: "Sie haben keinen Zugriff mehr auf diese Besprechung",
    left: "Sie sind nicht mehr teilnehmend und sehen diese Besprechung nicht mehr über die Teilnahme. Liegt sie in Ihrem Projekt oder in „Unternehmenswissen“, sehen Sie sie dort weiterhin. Die Besprechungsleitung sieht, dass Sie gegangen sind, und kann Sie wieder hinzufügen.",
    handoverToYou: (day: string | null, from: string) => `Diese Besprechung wurde an Sie übergeben${day ? ` (${day})` : ""}. Die bisherige Besprechungsleitung, ${from}, ist nicht mehr im Unternehmen. Sie leiten die Besprechung jetzt.`,
    handoverToOthers: (day: string | null, from: string, to: string) => `Die Besprechungsleitung hat gewechselt${day ? ` (${day})` : ""}: ${from} ist nicht mehr im Unternehmen. Neue Besprechungsleitung ist ${to}.`,
    handoverBusy: "Die Besprechung wird an eine neue Leitung übergeben. Versuchen Sie es in einer Minute erneut.",
};

export const CUSTODY_PLAIN: Messages<typeof en.CUSTODY_PLAIN> = {
    lead: "Diese persönlichen Einträge ausgeschiedener Personen wurden Ihnen anvertraut, weil Sie ihre Führungskraft waren oder die Administration Sie bestimmt hat. Nur Sie können sie lesen, hier am Arbeitsplatz; Ihre Agenten sehen sie nicht. Um mit einem Eintrag zu arbeiten, kopieren Sie ihn als eigenen geschlossenen Eintrag in Ihren persönlichen Bereich. Die Originale bleiben, wo sie sind.",
    personLine: (name: string, day: string) => `${name} – im Unternehmen bis ${day}`,
    basis: { manager: "Sie sind in der Organisationstabelle als Führungskraft eingetragen", department_head: "Sie leiten deren Abteilung", admin: "Von der Administration bestimmt", manual: "Von der Administration bestimmt" } as Record<string, string>,
    countLine: (n: number, k: number) => pluralOf("de", n, { one: `${n} Eintrag, davon ${k} geschlossen`, other: `${n} Einträge, davon ${k} geschlossen` }),
    empty: "Es wurde Ihnen noch nichts übergeben.",
    open: "Öffnen",
    colTitle: "Titel",
    colType: "Typ",
    colDate: "Datum",
    closedMark: "Geschlossen",
    searchLabel: "Nach Titel finden",
    searchSubmit: "Finden",
    showDeleted: "Von der Person gelöschte Einträge anzeigen",
    showLive: "Einträge anzeigen",
    deletedMark: (day: string) => `gelöscht: ${day}`,
    closedHidden: (k: number) => pluralOf("de", k, { one: "Ein weiterer geschlossener Eintrag. Sie können ihn nicht lesen, wie von der Administration festgelegt.", other: `${k} weitere geschlossene Einträge. Sie können sie nicht lesen, wie von der Administration festgelegt.` }),
    closedHiddenSearch: (k: number) => `Geschlossene Einträge: ${k}. Sie sind von der Suche ausgeschlossen, weil die Administration den Zugriff ausgeschaltet hat.`,
    emptyList: "Keine Einträge.",
    emptyDeleted: "Keine von der Person gelöschten Einträge.",
    emptyFound: "Nichts gefunden. Prüfen Sie die Schreibweise.",
    pagerNoun: "Einträge",
    back: "Alle übergebenen Einträge",
    backPerson: (name: string) => `Einträge: ${name}`,
    closedTitle: "Das ist ein geschlossener Eintrag",
    sessionEnded: "Ihre Sitzung ist beendet. Melden Sie sich über den Link erneut an (öffnet einen neuen Tab) und wählen Sie dann erneut „Öffnen“",
    closedNote: "Das war ein persönlicher Eintrag einer Person aus dem Unternehmen. Der Text wird nach Bestätigung geöffnet.",
    confirmClosed: {
        question: "Das ist ein geschlossener persönlicher Eintrag einer anderen Person. Öffnen?",
        change: "Das Öffnen dieses Eintrags wird protokolliert. Die Administration sieht, dass Sie ihn gelesen haben.",
        verb: "Öffnen",
        cancel: "Nicht öffnen",
    },
    download: "Datei herunterladen",
    truncated: (withFile: boolean) => withFile
        ? "Es wird nur der Anfang des Dokuments angezeigt. Laden Sie die Datei herunter, um das gesamte Dokument zu erhalten."
        : "Es wird nur der Anfang dieses Eintrags angezeigt, weil er zu lang ist, um ihn vollständig anzuzeigen.",
    derivedTitle: "Daraus entstanden",
    copy: "In meinen Bereich kopieren",
    confirmCopy: {
        question: "Diesen Eintrag in Ihren persönlichen Bereich kopieren?",
        change: "In Ihrem persönlichen Bereich erscheint eine geschlossene Kopie als Ihr eigener Eintrag. Sie können ihn Agenten zeigen, in ein Projekt verschieben oder löschen. Der ursprüngliche Eintrag der Person bleibt, wo er ist.",
        verb: "Kopieren",
    },
    copied: (title: string) => `In Ihren Bereich kopiert: ${title}.`,
    notCopyable: "Sie können eine Notiz oder eine Entscheidung kopieren. Laden Sie bei einem Dokument die Datei herunter; eine Besprechung lesen Sie hier.",
    tooBig: "Dieser Eintrag ist zu groß zum Kopieren. Laden Sie die Datei herunter oder speichern Sie die Teile, die Sie brauchen.",
    emptyText: "Dieser Eintrag enthält keinen Text zum Kopieren.",
    activeAgain: (name: string) => `${name} ist wieder im Unternehmen. Diese Einträge gehören wieder der Person.`,
    gone: "Diese Einträge sind nicht mehr in Ihrer Verwahrung.",
    off: "Derzeit kann niemand die persönlichen Einträge ausgeschiedener Personen lesen, wie von der Administration festgelegt. Die Einträge bleiben erhalten.",
    copiedFrom: (name: string, day: string | null) => `Kopiert aus den Einträgen von ${name} (nicht mehr im Unternehmen)${day ? `: ${day}` : ""}.`,
    untitled: "Ohne Titel",
};

export const SPACE_README: Messages<typeof en.SPACE_README> = {
    label: "Über diesen Bereich",
    fieldLabel: "Beschreibungstext",
    hint: "Die Agenten der Mitglieder lesen dies zuerst, wenn sie mit dem Bereich arbeiten. Geben Sie keine Passwörter, personenbezogenen Daten oder Beträge an.",
    newHint: "Optional. Die Agenten der Mitglieder lesen dies zuerst. Ersetzen Sie die Hinweise unter jeder Überschrift durch eigene Worte; eine unveränderte Vorlage wird nicht gespeichert. Geben Sie keine Passwörter, personenbezogenen Daten oder Beträge an.",
    nudge: "Dieser Bereich hat keine Beschreibung, daher wissen Agenten nicht, was hierhin gehört. Füllen Sie „Über diesen Bereich“ aus.",
    fill: "Ausfüllen",
    save: "Beschreibung speichern",
    saving: "Wird gespeichert …",
    saved: "Beschreibung gespeichert",
    savedLine: "Die KI-Agenten der Mitglieder lesen sie, wenn sie diesen Bereich das nächste Mal öffnen.",
    cleared: "Beschreibung geleert",
    templateOnly: "Die Beschreibung ist leer: Es wurde nur die Vorlage eingegeben",
    templateOnlyLine: "Ersetzen Sie die Hinweise unter jeder Überschrift durch eigene Worte und speichern Sie erneut. Das Gedächtnis speichert keine unveränderte Vorlage.",
    clearHint: "Um die Beschreibung zu entfernen, leeren Sie das Feld und speichern Sie.",
    orgTitle: "Über Unternehmenswissen",
    orgEdit: "Beschreibung bearbeiten",
    orgHint: "Die KI-Agenten aller im Unternehmen lesen sie. Die Kuration von Unternehmenswissen pflegt sie; die Administration legt Name und Kurzbeschreibung fest.",
    tooLong: (max: number) => `„Über diesen Bereich“ erlaubt höchstens ${max} Zeichen`,
};

export const ADDABLE_PLAIN: Messages<typeof en.ADDABLE_PLAIN> = {
    title: "Zum Hinzufügen verfügbar",
    hint: (kind: "project" | "team", days: number) => `Ihre Besprechungen ${pluralOf("de", days, { one: "des letzten Tages", other: `der letzten ${days} Tage` })}, bei denen mehr als die Hälfte der Teilnehmenden ${kind === "project" ? "Mitglieder dieses Projekts" : "Mitglieder dieses Teams"} sind. ` +
        `Wählen Sie die zu verschiebenden Besprechungen aus. Alle Mitglieder ${kind === "project" ? "des Projekts" : "des Teams"} sehen sie.`,
    share: (inSpace: number, people: number, kind: "project" | "team") => `${inSpace} von ${people} Teilnehmenden ${kind === "project" ? "im Projekt" : "im Team"}`,
    move: "In Bereich verschieben",
    moving: "Liste wird vorbereitet …",
    note: "Sie sehen zuerst die genaue Liste. Verwenden Sie auf der nächsten Seite „Anwenden“, um die Besprechungen zu verschieben. Geschlossene Besprechungen bleiben geschlossen, und ihre Teilnehmenden behalten den Zugriff.",
    empty: "Keine passenden Besprechungen",
    open: "Öffnen",
    pick: (title: string) => `Besprechung „${title}“ auswählen`,
    pickNone: "Wählen Sie mindestens eine Besprechung aus.",
    tooMany: (max: number) => `Wählen Sie höchstens ${max} Besprechungen auf einmal aus.`,
    nothing: "Es wurde nichts verschoben: Die gewählten Besprechungen kommen nicht mehr infrage.",
    failed: "Die Liste der Besprechungen konnte nicht geladen werden",
    noun: "Besprechungen",
};

export const PROFILE_PLAIN: Messages<typeof en.PROFILE_PLAIN> = {
    title: "Mein Profil",
    sectionsTitle: "Abschnitte des Profils",
    lead: "Ein paar Zeilen für Ihre KI-Agenten über Ihre aktuelle Arbeit und die Zusammenarbeit mit Ihnen. Ein Agent liest Ihr Profil, wenn er mit der Arbeit beginnt. Im Unternehmen sichtbar sind nur die Abschnitte, die Sie mit „Im Unternehmen zeigen“ markieren.",
    sectionHints: {
        role: "Wofür Sie verantwortlich sind und welche Entscheidungen Sie treffen.",
        focus: "Projekte, Themen und Aufgaben der nächsten Wochen.",
        expertise: "Mit welchen Fragen man zu Ihnen kommen kann.",
        work_with_me: "Wann und wie man Sie erreicht und was man vorab senden sollte.",
        agent: "Wie Ihr KI-Agent antworten soll, zum Beispiel „kurz, als Liste“, und welche Begriffe Sie verwenden.",
    },
    rules: "Schreiben Sie über die Arbeit. Gesundheit, Familie, Gehalt und Urteile über andere sind nicht erlaubt und werden nicht gespeichert. Geben Sie keine Telefonnummern, E-Mail-Adressen oder Vertragsnummern an: Ihre KI-Agenten lesen das Profil in der Cloud.",
    agentOnly: "Nur Sie und Ihre Agenten sehen dies",
    showColleagues: "Im Unternehmen zeigen",
    sourcePerson: "Sie",
    sourceAgent: "Ihr Agent, in Ihrem Auftrag",
    updated: (day: string, who: string | null) => `Aktualisiert: ${day}${who ? ` · ${who}` : ""}`,
    stale: (day: string) => `Aktualisiert: ${day} – prüfen Sie, ob das noch aktuell ist`,
    extended: "Ein KI-Agent mit erweitertem Zugriff hat die letzte Änderung vorgenommen. Dieser Abschnitt bleibt im Unternehmen verborgen, bis Sie erneut „Im Unternehmen zeigen“ wählen.",
    extendedPlain: "Ein KI-Agent mit erweitertem Zugriff hat die letzte Änderung vorgenommen.",
    publicEmpty: "Dieser Abschnitt ist im Unternehmen sichtbar, sobald Sie ihn ausfüllen.",
    empty: "Noch nicht ausgefüllt",
    limit: (chars: number) => `Bis zu ${formatCount(chars)} Zeichen`,
    save: "Profil speichern",
    saving: "Wird gespeichert …",
    saved: "Profil gespeichert",
    savedLine: "Ihre KI-Agenten sehen die Änderungen, wenn sie das nächste Mal mit der Arbeit beginnen.",
    savedHidden: "Ihr Profil ist vor Agenten verborgen. Sie sehen es erst, wenn Sie auf der Seite des Profileintrags „Agenten zeigen“ wählen.",
    clash: "Profil nicht gespeichert: Es hat sich geändert, während diese Seite geöffnet war",
    clashLine: (items: readonly string[]) => `Während Sie Ihr Profil bearbeitet haben, ${items.length === 1 ? "hat sich folgender Abschnitt geändert:" : "haben sich folgende Abschnitte geändert:"} ${items.join(", ")}.`,
    clashWho: (src: "person" | "agent_on_behalf" | null) => (src === "agent_on_behalf" ? "von Ihrem KI-Agenten gespeichert" : src === "person" ? "von Ihnen in einem anderen Tab bearbeitet" : "Abschnitt geleert"),
    clashItem: (title: string, who: string) => `„${title}“ (${who})`,
    clashHint: "Um den neuen Text zu sehen, kopieren Sie Ihre Eingabe und aktualisieren Sie die Seite. Um Ihren Text zu behalten, wählen Sie „Durch meinen Text ersetzen“ und speichern Sie erneut.",
    overwrite: "Durch meinen Text ersetzen",
    savedPublic: (titles: readonly string[]) => (titles.length ? `Im Unternehmen sichtbar: ${titles.map((t) => `„${t}“`).join(", ")}.` : "Ihr Profil ist im Unternehmen nicht sichtbar."),
    unchanged: "Keine Änderungen; Ihr Profil blieb unverändert",
    notSaved: "Profil nicht gespeichert",
    hidden: "Ihr Profil ist vor Agenten verborgen. Sie können es weder sehen noch ändern. Sie können es hier bearbeiten. Wählen Sie auf der Seite des Profileintrags „Agenten zeigen“, um ihren Zugriff wiederherzustellen.",
    hiddenLink: "Profileintrag öffnen",
    hiddenFlags: "Solange Ihr Profil vor Agenten verborgen ist, ist es im Unternehmen nicht sichtbar",
    noProfile: "Ihr Profil ist leer. Füllen Sie mindestens einen Abschnitt aus und speichern Sie ihn, damit Ihre Agenten ihn lesen können, wenn sie mit der Arbeit beginnen.",
    previewTitle: "So sieht man Sie im Unternehmen",
    previewHint: "So sehen andere Sie in „Unternehmenswissen“, in Ihrem Personenprofil und über deren KI-Agenten.",
    previewEmpty: "Im Unternehmen ist noch nichts sichtbar. Markieren Sie Abschnitte mit „Im Unternehmen zeigen“ und speichern Sie Ihr Profil.",
    previewPending: "Die gewählten Abschnitte sind im Unternehmen noch verborgen. Speichern Sie Ihr Profil, um sie zu zeigen.",
    previewUnfilled: "Die gewählten Abschnitte sind leer. Füllen Sie sie aus und speichern Sie Ihr Profil, um sie im Unternehmen zu zeigen.",
    historyTitle: "Änderungsverlauf",
    historyHint: "Jede Änderung wird als neue Version gespeichert. Nur Sie sehen den Verlauf. Mit „Öffnen“ lesen Sie eine frühere Version.",
    historyEmpty: "Noch keine Änderungen",
    historyVersion: (n: number) => `Version ${n}`,
    historyChanged: (titles: readonly string[]) => (titles.length ? `geändert: ${titles.map((t) => `„${t}“`).join(", ")}` : null),
    historyPublic: "Sichtbarkeit im Unternehmen geändert",
    historyOpen: "Öffnen",
    historyFailed: "Der Verlauf konnte nicht geladen werden",
    historyNoun: "Versionen",
    failed: "Das Profil konnte nicht geladen werden",
    homeStale: (day: string) => `„Aktuelle Arbeit“ in Ihrem Profil wurde zuletzt aktualisiert: ${day}. Aktualisieren Sie sie, wenn sich etwas geändert hat: Ihre KI-Agenten nutzen sie, um zu verstehen, woran Sie arbeiten.`,
    homeStaleAction: "Aktualisieren",
    aboutTitle: "Über mich",
    aboutHint: (day: string) => `Das hat die Person über sich selbst geschrieben. Aktualisiert: ${day}.`,
    ownRecord: "Das ist Ihr Arbeitsprofil. Mit „Mein Profil“ bearbeiten Sie Abschnitte und legen fest, was im Unternehmen sichtbar ist.",
    copyRecord: "So sehen andere Ihr Arbeitsprofil. Die Kopie wird automatisch aktualisiert, wenn Sie „Mein Profil“ bearbeiten; dort können Sie auch „Im Unternehmen zeigen“ abwählen.",
    copyOther: "Das hat die Person über sich selbst geschrieben. Die Kopie wird aktualisiert, wenn die Person ihr Profil ändert.",
    toProfile: "„Mein Profil“ öffnen",
    peopleCopyLine: "Arbeitsprofil: was die Person über sich selbst geteilt hat",
};

export const OVERVIEW_PLAIN: Messages<typeof en.OVERVIEW_PLAIN> = {
    lead: "Diese Übersicht ist für Sie zusammengestellt. Sie enthält nur Einträge, die Sie öffnen können, und Zahlen auf Grundlage dieser Einträge. Jede Zeile verweist auf einen Eintrag.",
    decisions: "Neueste Entscheidungen",
    risks: "Offene Fragen und Risiken",
    risksHint: "Aus den letzten 30 Tagen.",
    due: "Fällig diese Woche",
    dueHint: "Aufgaben, die diese Woche fällig sind, und überfällige von der letzten Woche. Das Gedächtnis hat die Frist aus den Worten des Eintrags abgeleitet, etwa „bis Freitag“. Öffnen Sie den Eintrag, um sie zu prüfen.",
    counts: "Arbeitsfelder und Geschäfte",
    countsHint: (from: string | null) => `${from ? `Auf Grundlage der Einträge seit ${dayWords(from)}` : "Auf Grundlage der Einträge der letzten Monate"}. Wählen Sie eine Zeile, um diese Einträge zu durchsuchen.`,
    directions: "Arbeitsfelder",
    entities: "Geschäfte, Unternehmen, Projekte",
    week: "Diese Woche",
    weekHint: "Was in den letzten 7 Tagen im Gedächtnis gespeichert wurde.",
    empty: {
        decisions: "Noch keine Entscheidungen",
        risks: "Keine Fragen oder Risiken in diesem Monat",
        due_this_week: "Keine Fristen diese Woche",
        counts: "Noch keine Arbeitsfelder oder Geschäfte",
        week: "Diese Woche nichts Neues",
    },
    allEmptyTitle: (kind: "project" | "team") => (kind === "project" ? "Projektübersicht" : "Teamübersicht"),
    allEmpty: (kind: "project" | "team") => `${kind === "project" ? "Im Projekt" : "Im Team"} gibt es diese Woche noch keine Entscheidungen, Fragen, Fristen oder neuen Einträge. Sie erscheinen, sobald Besprechungen, Dokumente und Notizen hinzukommen.`,
    failed: "Die Übersicht konnte nicht geladen werden",
    noun: { decisions: "Entscheidungen", risks: "Fragen und Risiken", due_this_week: "Fristen" },
    dueText: (due: string, overdue: boolean): string => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(due);
        if (!m)
            return due;
        if (overdue)
            return `überfällig: Frist war ${dayWords(due)}`;
        return `bis ${WEEKDAY_GEN[new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))).getUTCDay()]}, ${dayWords(due)}`;
    },
    dueFrom: "Eintrag vom",
    countLine: (title: string, count: number, kind: "deal" | "company" | "project" | null = null): string => {
        const what = kind ? `${ENTITY_KIND_WORD[kind]} „${title}“` : capitalize(title);
        return `${what} – ${formatCount(count)} ${counts.records(count)}`;
    },
    weekGroup: { meetings: "Besprechungen", documents: "Dokumente", notes: "Notizen" },
    weekAll: { meetings: "Alle Besprechungen", documents: "Alle Dokumente", notes: "Alle Notizen" },
    weekMore: (n: number) => `und ${formatCount(n)} weitere`,
    guideTab: "So arbeiten wir",
    pick: (p: {
        domain: string;
        entity: string;
        what: string;
    }, kind: "deal" | "company" | "project" | null): string => {
        const parts: string[] = [];
        if (p.domain)
            parts.push(`Arbeitsfeld „${capitalize(p.domain)}“`);
        if (p.entity) {
            const word = kind ? ENTITY_KIND_WORD[kind] : "Geschäft, Unternehmen oder Projekt";
            parts.push(p.what ? `${word} „${p.what}“` : `${word} aus der Übersicht`);
        }
        return parts.join(" und ");
    },
    pickLead: "Filter aus der Übersicht:",
    pickDrop: "Filter entfernen",
};

export const ENTITY_KIND_WORD: Messages<typeof en.ENTITY_KIND_WORD> = { deal: "Geschäft", company: "Unternehmen", project: "Projekt" };

export const GUIDE_PLAIN: Messages<typeof en.GUIDE_PLAIN> = {
    title: "So arbeiten wir",
    lead: "Ein kurzer Leitfaden für die KI-Agenten der Mitglieder: wo Aufgaben und Dokumente liegen, welchen Quellen man vertraut und wer wofür zuständig ist. Agenten lesen ihn zuerst, wenn sie mit diesem Bereich arbeiten.",
    sections: {
        tasks: { title: "Wo Aufgaben liegen", hint: "Zum Beispiel: ein Aufgabentracker, Projekt „CRM-Migration“; Dringendes im Projektchat" },
        docs: { title: "Wo Dokumente liegen", hint: "Zum Beispiel: Verträge im Projektordner auf dem gemeinsamen Laufwerk, Protokolle in der Wissensdatenbank" },
        sources: { title: "Vertrauenswürdige Quellen", hint: "Zum Beispiel: Preise aus dem Buchhaltungssystem statt aus Tabellen per E-Mail" },
        glossary: { title: "Glossar", hint: "Zum Beispiel: Portal bedeutet den Kundenbereich" },
        people: { title: "Wer macht was", hint: "Zum Beispiel: Die Logistik betreut das Lager, die Rechtsabteilung die Verträge. Geben Sie keine Telefonnummern oder E-Mail-Adressen an" },
        rhythm: { title: "Ablauf", hint: "Teamrunde dienstags; Entscheidungen im Protokoll" },
    },
    limit: (max: number) => `Der Leitfaden überschreitet ${max} Token. Halten Sie hier Zeilen und Links kurz und speichern Sie Wissen als Notizen`,
    keepShort: "Halten Sie hier Zeilen und Links kurz und speichern Sie Wissen als Notizen",
    sectionTooLong: (title: string) => `Der Abschnitt „${title}“ ist zu lang`,
    size: (tokens: number, max: number) => `Größe: etwa ${tokens} von ${max} Token.`,
    formTitle: "Abschnitte des Leitfadens",
    formHint: "Leere Abschnitte werden verborgen. Geben Sie keine Passwörter, personenbezogenen Daten oder Beträge an: Die KI-Agenten der Mitglieder lesen diesen Leitfaden.",
    save: "Leitfaden speichern",
    saving: "Wird gespeichert …",
    saved: (version: number) => `Leitfaden gespeichert – Version ${version}`,
    savedLine: "Die KI-Agenten der Mitglieder lesen die neue Version, wenn sie diesen Bereich das nächste Mal öffnen.",
    savedClosedLine: "Der Leitfaden ist nur für Menschen, weil neue Einträge in diesem Bereich nur für Menschen sind.",
    same: "Keine Änderungen; der Leitfaden ist bereits identisch",
    applied: (version: number) => `Vorschlag übernommen – Leitfaden aktualisiert, Version ${version}`,
    appliedSame: "Der Leitfaden ist bereits identisch; der Vorschlag wurde als übernommen markiert",
    notSaved: "Leitfaden nicht gespeichert",
    empty: "Noch kein Leitfaden.",
    emptyOwner: "Füllen Sie die Abschnitte unten aus. Die Agenten der Mitglieder lesen den Leitfaden zuerst und gehen direkt zum richtigen System.",
    emptyReader: "Die verantwortliche Person des Bereichs pflegt ihn. Ihr Agent kann einen Text für den Leitfaden vorschlagen, und die verantwortliche Person sieht ihn hier.",
    readOnly: "Die verantwortliche Person des Bereichs bearbeitet den Leitfaden. Ihr Agent kann eine Änderung vorschlagen, und die verantwortliche Person sieht sie auf dieser Seite.",
    readOnlyOrg: "Die Kuration von Unternehmenswissen pflegt diesen Leitfaden. Ihr Agent kann eine Änderung vorschlagen, und die Kuration sieht sie auf dieser Seite.",
    disabled: "Die Administration hat den Leitfaden „So arbeiten wir“ ausgeschaltet.",
    personal: "Persönliche Bereiche haben keinen Leitfaden. Er hilft den Agenten anderer, sich in einem gemeinsamen Projekt zurechtzufinden.",
    archived: "Dieser Bereich ist archiviert. Der Leitfaden ist schreibgeschützt.",
    closed: "Dieser Leitfaden ist nur für Menschen; KI-Agenten können ihn nicht lesen.",
    proposalsTitle: "Vorschläge von Agenten",
    proposalsHint: "Der Agent eines Mitglieds schlägt den vollständigen Text eines neuen Leitfadens vor. Der Leitfaden ändert sich erst, wenn Sie den Vorschlag öffnen, prüfen und speichern.",
    proposalsMineHint: "Das sind die Vorschläge Ihres Agenten. Die verantwortliche Person des Bereichs entscheidet, ob sie übernommen werden.",
    proposalsEmpty: "Keine neuen Vorschläge.",
    proposalTitle: "Ein Agent hat eine Änderung am Leitfaden vorgeschlagen",
    fromAgent: "Schlussfolgerung des Agenten",
    fromHuman: "im Auftrag einer Person",
    mine: "von Ihnen",
    by: (name: string) => `von ${name}`,
    changes: (titles: string) => `Änderungen: ${titles}`,
    noChanges: "Die Abschnitte sind dieselben wie jetzt",
    stale: "Für eine frühere Version des Leitfadens vorgeschlagen. Spätere Änderungen sind nicht enthalten.",
    showText: "Text des Vorschlags anzeigen",
    apply: "Übernehmen",
    reject: "Ablehnen",
    withdraw: "Zurückziehen",
    fromProposal: "Das ist der vorgeschlagene Text. Prüfen und speichern Sie ihn, um den Leitfaden zu ändern",
    cancelProposal: "Nicht übernehmen",
    proposalGone: "Dieser Vorschlag steht nicht mehr aus: Er wurde übernommen, abgelehnt oder zurückgezogen. Es wird der aktuelle Leitfaden angezeigt.",
    unplacedTitle: "Keinem Abschnitt zugeordnet",
    unplacedText: "Dieser Teil des Vorschlags wurde keinem Abschnitt zugeordnet. Verschieben Sie, was Sie brauchen, in einen Abschnitt; was hier bleibt, wird nicht gespeichert",
    historyTitle: "Versionsverlauf",
    historyHint: "Jedes Speichern erzeugt eine neue Version. Öffnen Sie die Seite einer Version, um ihren früheren Text zu lesen.",
    historyEmpty: "Noch keine Versionen.",
    version: (n: number) => `Version ${n}`,
    current: "aktuell",
    changed: (titles: string) => `Geändert: ${titles}`,
    fromAgentProposal: "aus dem Vorschlag eines Agenten",
    fromHumanProposal: "aus einem Vorschlag im Auftrag einer Person",
    historyMore: "Es werden die neuesten 50 Versionen angezeigt.",
    open: "Öffnen",
    correctionWhat: "Neuer Text des Leitfadens „So arbeiten wir“; prüfen und übernehmen Sie ihn auf der Seite des Leitfadens",
    correctionKind: "Änderung am Leitfaden „So arbeiten wir“",
    openGuide: "Leitfaden öffnen",
    appliedLine: (day: string) => `Änderung am Leitfaden übernommen: ${day}`.trim(),
    newVersion: "neue Version des Leitfadens",
    back: "Zurück zum Bereich",
    failed: "Der Leitfaden konnte nicht geladen werden",
};

export const counts: Messages<typeof en.counts> = {
    records: (n: number): string => pluralOf("de", n, { one: "Eintrag", other: "Einträge" }),
    days: (n: number): string => pluralOf("de", n, { one: "Tag", other: "Tage" }),
};

export const spaceWords: Messages<typeof en.spaceWords> = {
    personal: { kind: "Persönlich", audience: "Nur Sie sehen dies" },
    project: { kind: "Projekt", audience: "Für Projektmitglieder sichtbar" },
    org: { kind: "Unternehmenswissen", audience: "Für alle im Unternehmen sichtbar" },
    department: { kind: "Abteilung", audience: "Für alle in der Abteilung sichtbar" },
    team: { kind: "Team", audience: "Für Teammitglieder sichtbar" },
};

export const roles: Messages<typeof en.roles> = {
    personal: { label: "nur für Sie", hint: "Sie fügen Ihre eigenen Einträge hinzu und löschen sie. Andere können sie nicht sehen." },
    curator: { label: "Sie gehören zur Kuration", hint: "Sie fügen Einträge hinzu und sichten neue in der „Durchsicht Unternehmenswissen“: bestätigen, zurückgeben oder löschen. Alle im Unternehmen können sie sehen." },
    orgMember: { label: "Sie sind Mitglied", hint: "Sie fügen Einträge hinzu. Alle im Unternehmen können sie sehen." },
    orgReader: { label: "nur Lesen · Sie können Ihren eigenen Eintrag hierher verschieben", hint: "Verwenden Sie „Verschieben“ auf der Seite Ihres eigenen Eintrags, um ihn mit allen zu teilen. Sie können das Verschieben rückgängig machen." },
    departmentOwner: { label: "Sie sind verantwortlich", hint: "Sie fügen Einträge hinzu und löschen sie. Die Mitgliedschaft folgt der Organisationstabelle; Personen aus anderen Abteilungen können Sie selbst hinzufügen." },
    owner: { label: "Sie sind verantwortlich", hint: "Sie fügen Einträge hinzu, löschen sie und bestimmen, wer teilnimmt." },
    member: { label: "Sie sind Mitglied", hint: "Sie lesen Einträge und fügen welche hinzu." },
    reader: { label: "nur Lesen", hint: "Sie können lesen, aber keine Einträge hinzufügen. Mitglieder können Einträge hinzufügen." },
};

export const emptySpace: Messages<typeof en.emptySpace> = {
    text: (kind: string, add: boolean, open: boolean, preview: boolean): string => {
        const what = kind === "personal" ? "Hier erscheint, was Sie selbst hochladen oder schreiben, sowie Notizen Ihrer KI-Agenten. Andere können das nicht sehen."
            : kind === "org" ? (add ? `Was Sie hier hochladen, ist für alle im Unternehmen sichtbar${open ? " und für deren KI-Agenten" : ""}.`
                : "Die Kuration legt hier Richtlinien, Nachschlagematerial und anderes Unternehmenswissen ab. Alle können es sehen und in der Suche finden.")
                : !add ? "Mitglieder fügen hier Einträge hinzu."
                    : kind === "project" ? "Hier erscheinen Entscheidungen, Vereinbarungen und Dokumente des Projekts. Mitglieder laden sie hoch, und über die Repository-Zeile verbundene KI-Agenten speichern sie."
                        : "Mitglieder laden Einträge hoch oder verschieben sie aus ihren persönlichen Bereichen. Alle Mitglieder können die Einträge sehen.";
        const how = preview ? "" : add ? ` Um einen Eintrag hinzuzufügen, wählen Sie „${PLAIN.addHere}“.`
            : kind === "org" ? " Sie können auch Ihren eigenen Eintrag hierher verschieben: Öffnen Sie ihn und wählen Sie „Verschieben“." : "";
        return `Hier ist noch nichts. ${what}${how}`;
    },
};

export const returnResult: Messages<typeof en.returnResult> = {
    visible: (listed: number, file: boolean): string => {
        const who = listed > 0 ? `Sie und die Teilnehmenden der Besprechung (${formatCount(listed)})` : "nur Sie";
        return `Jetzt sichtbar für ${who}${file ? " – außer in Bereichen, in die andere dieselbe Datei hochgeladen haben: Dort ist er weiterhin sichtbar" : ""}`;
    },
    noLonger: (file: boolean): string => `${file ? "Andere haben" : "Kolleginnen und Kollegen haben"} sofort den Zugriff verloren. Was bereits gelesen wurde, lässt sich nicht zurücknehmen`,
    agents: "Ihre KI-Agenten sehen ihn weiterhin",
    derived: (n: number): string => `Zusammenfassungen, Entscheidungen und frühere Versionen kamen mit zurück: ${formatCount(n)}`,
    placements: (n: number): string => pluralOf("de", n, { one: `Dieselbe Datei ist außerdem in ${formatCount(n)} weiterem Bereich hochgeladen, den Sie sehen`, other: `Dieselbe Datei ist außerdem in ${formatCount(n)} weiteren Bereichen hochgeladen, die Sie sehen` }),
};

export const handoverText: Messages<typeof en.handoverText> = {
    defaultText: (statement: string | null, due: string | null): string => [statement?.trim() ?? "", due ? `Frist: ${due}` : ""].filter(Boolean).join("\n\n"),
};

export const promote: Messages<typeof en.promote> = {
    empty: "Sichtbar für: Wählen Sie einen Bereich, um zu sehen, wer Zugriff auf diesen Eintrag erhält.",
    audience: (kind: string, name: string, department: boolean, cls: "open" | "closed"): string => {
        const who = kind === "org" ? "alle im Unternehmen"
            : kind === "project" ? `Mitglieder des Projekts „${name}“`
                : department ? `Mitglieder der Abteilung „${name}“` : `Mitglieder von „${name}“`;
        return `${who}${cls === "open" ? " und deren KI-Agenten" : ". KI-Agenten sehen ihn nicht, solange der Eintrag geschlossen ist"}.`;
    },
    line: (audience: string): string => `Sichtbar für: ${audience}`,
    question: (name: string): string => `Eintrag nach „${name}“ verschieben?`,
    change: (meeting: boolean): string => `${meeting ? "Die Besprechung mit Zusammenfassung und Entscheidungen wird dorthin verschoben" : "Der Eintrag und alle daraus vom Gedächtnis extrahierten Einträge werden dorthin verschoben"}; der Zugriff für KI-Agenten bleibt gleich, ob der Eintrag offen oder geschlossen ist.`,
    verb: (name: string): string => `Nach „${name}“ verschieben`,
};

export const participants: Messages<typeof en.participants> = {
    addQuestion: (who: string | null): string => `${who ?? "„{}“"} als teilnehmende Person zur Besprechung hinzufügen?`,
    addWho: (waiting: boolean, notify: boolean, manual: boolean): string => {
        const sees = "Die Person sieht sofort die Besprechung, ihre Zusammenfassung, Entscheidungen und das Transkript";
        return waiting ? "Diese Person hat sich noch nicht im Gedächtnis angemeldet. Sie sieht die Besprechung, ihre Zusammenfassung, Entscheidungen und das Transkript bei der ersten Anmeldung."
            : !notify ? `${sees}.` : manual ? `${sees}. Hat sie sich bereits im Gedächtnis angemeldet, erhält sie eine E-Mail zur Besprechung.` : `${sees} und erhält eine E-Mail zur Besprechung.`;
    },
    addUndo: "Sie können die Person jederzeit entfernen, aber was bereits gelesen wurde, lässt sich nicht zurücknehmen.",
    addVerb: "Hinzufügen",
    leaveQuestion: "Sich selbst als teilnehmende Person der Besprechung entfernen?",
    leaveChange: (versions: boolean): string => `Sie sehen die Besprechung, ihre Zusammenfassung und Entscheidungen nicht mehr über die Teilnahme${versions ? " – auch frühere Versionen der Besprechung nicht" : ""}. Liegt die Besprechung in Ihrem Projekt oder in „Unternehmenswissen“, sehen Sie sie dort weiterhin.`,
    leaveWho: "Die Besprechungsleitung sieht, dass Sie die Besprechung selbst verlassen haben. Erneutes Senden der Besprechung fügt Sie nicht wieder hinzu.",
    leaveUndo: "Nur die Besprechungsleitung kann Sie wieder hinzufügen.",
    leaveVerb: "Mich entfernen",
    removeQuestion: (name: string): string => `${name} als teilnehmende Person der Besprechung entfernen?`,
    pendingChange: "Diese Person hat sich noch nicht im Gedächtnis angemeldet. Sie sieht die Besprechung auch bei der ersten Anmeldung nicht.",
    removeUndo: "Sie können die Person wieder als teilnehmend hinzufügen.",
    removeVerb: "Entfernen",
    askerChange: "Diese Person sieht die Besprechung, ihre Zusammenfassung und Entscheidungen nicht mehr. Die Besprechung bleibt im Gedächtnis.",
    askerQuestion: (name: string): string => `${name} als teilnehmende Person der Besprechung entfernen?`,
    askerUndo: "Sie können die Person wieder als teilnehmend hinzufügen.",
    askerVerb: "Entfernen",
};

export const names: Messages<typeof en.names> = {
    line: (people: string[], others: number): string => {
        if (!people.length)
            return others > 0 ? `Teilnehmende: ${others}` : "";
        return `${people.join(", ")}${others > 0 ? ` ${MEETINGS_PLAIN.more_n(others)}` : ""}`;
    },
};
