// Connecting an agent (workspace) in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  connectionIdIsMissing: "Die ID der Verbindung fehlt",
  connectionWasNotDisconnected: (value0: string | number | null | undefined): string => `Die Verbindung wurde nicht getrennt: ${value0}`,
  disconnectedTheAgentSNextRequest: "Getrennt: Die nächste Anfrage des Agenten wird abgelehnt",
};

export const copyButtonText: Messages<typeof en.copyButtonText> = {
  copied: "Kopiert",
  copied2: (value0: string | number | null | undefined): string => `Kopiert: ${value0}`,
  couldNotCopySelectTheText: "Kopieren nicht möglich – markieren Sie den Text im Fenster und kopieren Sie ihn von Hand.",
};

export const liveLineText: Messages<typeof en.liveLineText> = {
  isConnected: "{value0} ist verbunden",
  check: "Prüfen",
};

export const pageText: Messages<typeof en.pageText> = {
  connectAnAgent: "Agent verbinden",
};

export const stepText: Messages<typeof en.stepText> = {
  step: "Schritt {value0}. ",
};

export const outsideText: Messages<typeof en.outsideText> = {
  lead: "Ihr Agent liest nur offene Einträge. Geschlossene Einträge lesen nur Sie, hier im Arbeitsbereich.",
  leadWriting: "Ihr Agent liest nur offene Einträge und kann im Gedächtnis speichern. Geschlossene Einträge lesen nur Sie, hier im Arbeitsbereich.",
  notOpen: "Agenten können noch nicht verbunden werden. Das gibt der Administrator frei.",
  orgTitle: "Connector Ihrer Organisation",
  claudeTeam: "Claude (Tarife Team und Enterprise)",
  orgOpenClaude: "Öffnen Sie die Liste der Connectors in Claude (in aktuellen Versionen: Customize → Connectors).",
  orgOpen: (title: string): string => `Öffnen Sie die Liste der Connectors in ${title}.`,
  orgFind: (name: string): string => `Suchen Sie „${name}“ und klicken Sie auf Connect.`,
  signInPlain: "Melden Sie sich auf der Seite an, die sich öffnet: mit Ihrer Arbeits-E-Mail und Ihrem Passwort.",
  signInCode: "Melden Sie sich auf der Seite an, die sich öffnet: Arbeits-E-Mail, dann der Code aus der App auf Ihrem Telefon, dann Ihr Passwort.",
  signInNoFactor: "Melden Sie sich auf der Seite an, die sich öffnet: Arbeits-E-Mail; wenn nach einem Code gefragt wird, wählen Sie, dass Sie keinen zweiten Faktor eingerichtet haben; dann Ihr Passwort.",
  otherTitle: "Jeder andere Agent",
  chooseTitle: "Wählen Sie Ihren Agenten",
  agent: "Agent",
  noneSetUp: "Der Administrator hat das Verbinden noch nicht eingerichtet.",
  notSetUp: (titles: string): string => `Noch nicht eingerichtet: ${titles}. Fragen Sie Ihren Administrator.`,
  guideMissing: "Die Schritte für diesen Agenten konnten gerade nicht angezeigt werden. Laden Sie die Seite neu. Wenn das wieder passiert, sagen Sie es Ihrem Administrator.",
  sayTitle: "Sagen Sie das Ihrem Agenten",
  sayLead: "Kopieren Sie den Satz und schicken Sie ihn dem Agenten im Chat. Er enthält alles, was der Agent braucht.",
  copySentence: "Satz kopieren",
  sentenceFor: (title: string): string => `Satz für ${title}`,
  agentSentence: (url: string, clientId: string): string => `Binde diesen MCP-Server mit Anmeldung im Browser (OAuth) an: ${url} — client ID: ${clientId}, kein Client-Secret.`,
  approveTitle: "Erlauben und anmelden",
  approveLead: "Der Agent bittet vielleicht um Erlaubnis, den Server hinzuzufügen – erlauben Sie es. Dann öffnet sich ein Browserfenster.",
  askTitle: "Fragen Sie den Agenten: Was siehst du im Gedächtnis?",
  askLead: "Der Agent antwortet mit dem, was er findet. Die Zeile unten ändert sich, sobald der Agent verbunden ist.",
  manual: "Von Hand einrichten",
  manualLead: "Wenn Sie möchten, führen Sie diese selbst in einem Terminal aus, einen nach dem anderen:",
  commandsFor: (title: string): string => `Befehle für ${title}`,
  cursorTitle: "Gedächtnis zu Cursor hinzufügen",
  cursorLead: "Öffnen Sie in Cursor die Liste der MCP-Server (in aktuellen Versionen: Cursor Settings → Tools & MCP → New MCP Server). Die Datei mcp.json öffnet sich: Fügen Sie diesen Server hinzu und speichern Sie.",
  vscodeTitle: "Gedächtnis zu VS Code hinzufügen",
  vscodeLead: "Öffnen Sie in VS Code Ihre MCP-Konfiguration (in aktuellen Versionen: der Befehl „MCP: Open User Configuration“). Fügen Sie diesen Server der Datei hinzu und speichern Sie.",
  snippetNote: "Stehen in der Datei schon andere Server, fügen Sie nur diesen Eintrag daneben hinzu.",
  settingsFor: (title: string): string => `Einstellungen für ${title}`,
  editorSignInTitle: "Anmelden",
  editorSignInLead: "Der Agent zeigt, dass der Server eine Anmeldung braucht: Klicken Sie daneben auf Connect (oder Sign in). Ein Browserfenster öffnet sich.",
  clicksTitle: (title: string): string => `Connector in ${title} hinzufügen`,
  clicksOpenChatgpt: "Öffnen Sie die Stelle, an der ChatGPT Connectors hinzufügt (in aktuellen Versionen: Plugins → Add → Add custom MCP server), und geben Sie dem neuen einen Namen, den Sie wiedererkennen.",
  clicksOpenClaude: "Öffnen Sie die Liste der Connectors in Claude (in aktuellen Versionen: Customize → Connectors → Add custom connector) und geben Sie dem neuen einen Namen, den Sie wiedererkennen.",
  clicksOpen: (title: string): string => `Öffnen Sie die Stelle, an der ${title} Connectors hinzufügt (sie kann „custom connector“ oder „MCP server“ heißen), und geben Sie dem neuen einen Namen, den Sie wiedererkennen.`,
  addressTitle: "Adresse einfügen",
  addressLead: "Fügen Sie in das Feld für die Serveradresse (es kann Server URL heißen) ein:",
  addressFor: (title: string): string => `Adresse für ${title}`,
  clientIdTitle: "Anmeldung einrichten",
  clientIdLead: "Wählen Sie OAuth als Anmeldeweg. Fügen Sie in den Anmeldeeinstellungen (OAuth-Client) des Connectors diese Client-ID ein und lassen Sie das Client-Secret leer:",
  clientIdLeadClaude: "Wählen Sie bei „Sign-in method“ die Option „OAuth“. Wählen Sie bei „OAuth client“ die Option „Your own OAuth client“ – das ist Pflicht: Bei jeder anderen Wahl kann Claude sich nicht anmelden. Fügen Sie dies in „Client ID“ ein und lassen Sie „Client secret“ leer:",
  claudeFormLabel: (clientId: string): string => `Das ausgefüllte Connector-Formular in Claude: „Sign-in method“ ist „OAuth“; „OAuth client“ ist „Your own OAuth client“, das ist Pflicht; „Client ID“ enthält ${clientId}; „Client secret“ ist leer.`,
  claudeFormCaption: "So sieht das ausgefüllte Formular aus.",
  clientIdFor: (title: string): string => `Client-ID für ${title}`,
  connectTitle: "Speichern und verbinden",
  connectLead: "Speichern Sie den Connector (bestätigen Sie, falls gefragt), dann klicken Sie auf Connect. Ein Browserfenster öffnet sich.",
  paragraphTitle: (title: string): string => `Gedächtnis zu ${title} hinzufügen`,
  paragraphLead: "Fügen Sie einen entfernten MCP-Server mit dem Transport Streamable HTTP und der Adresse unten hinzu. Fragt der Agent nach einer Client-ID, geben Sie die unten an und lassen Sie das Client-Secret leer. Bittet er um eine Anmeldung, öffnet sich ein Browserfenster.",
  yourConnections: "Ihre Verbindungen",
  apTitle: "Ihre Anmeldung für Agenten",
  apLead: "Wenn ein Agent Sie bittet, sich beim Gedächtnis anzumelden, verwenden Sie diesen Benutzernamen und dieses Passwort.",
  apLogin: "Benutzername",
  apLoginNote: "Geben Sie ihn auf der Anmeldeseite in das E-Mail-Feld ein.",
  apCopyLogin: "Benutzernamen kopieren",
  apPassword: "Passwort für Agenten",
  apHidden: "Verborgen",
  apShow: "Anzeigen",
  apShowing: "Wird angezeigt…",
  apHide: "Verbergen",
  apCopyPassword: "Passwort kopieren",
  apMadeAt: "Erstellt {value1}.",
  apNotMadeYet: "Noch nicht erstellt: Das erste „Anzeigen“ erstellt es.",
  apOnlyHere: "Verwenden Sie es nur dort, wo ein Agent Sie bittet, sich beim Gedächtnis anzumelden. Es öffnet nicht den Arbeitsbereich, und Ihr Arbeitspasswort wird dort nie abgefragt.",
  apRenew: "Neues Passwort erstellen",
  apRenewing: "Neues Passwort wird erstellt…",
  apRenewQuestion: "Neues Passwort für Agenten erstellen?",
  apRenewChange: "Das alte Passwort gilt sofort nicht mehr, und Ihre Agenten bitten Sie, sich erneut anzumelden.",
  apDisconnected: (n: number): string => `Getrennt: ${n}`,
  apFresh: "Das Passwort für Agenten wird nur kurz nach einer Anmeldung angezeigt. Melden Sie sich erneut an und kehren Sie dann zu dieser Seite zurück.",
  apTooMany: "Gerade zu viele Versuche. Versuchen Sie es in ein paar Minuten erneut.",
  apNotShown: "Das Passwort konnte gerade nicht angezeigt werden. Versuchen Sie es in einer Minute erneut.",
  apUnknown: "Ihre Anmeldung für Agenten konnte gerade nicht gelesen werden. Laden Sie die Seite in einer Minute neu.",
  apNoKeyring: "Das Passwort für Agenten kann gerade weder angezeigt noch erstellt werden: Dem Gedächtnis fehlt der Schlüssel, der gespeicherte Passwörter schützt. Wenden Sie sich an Ihren Administrator.",
  apUnreadable: "Ihr Passwort für Agenten kann nicht mehr gelesen werden. Erstellen Sie ein neues Passwort und wenden Sie sich an Ihren Administrator, wenn das erneut passiert.",
  signInAgents: "Melden Sie sich auf der sich öffnenden Seite an: Ihr Benutzername (oben) im E-Mail-Feld, dann der Code aus der App auf Ihrem Telefon, dann das Passwort für Agenten von dieser Seite.",
};

export const notSetUpText: Messages<typeof en.notSetUpText> = {
  heading: "Das Verbinden von Agenten ist noch nicht eingerichtet",
  text: (product: string): string => `Agenten verbinden sich über den externen Teil von ${product}, und diese Installation hat ihn noch nicht. Wenden Sie sich an Ihren Administrator.`,
  admin: "Installieren Sie zuerst den externen Teil: Installationsanleitung, Abschnitt „Externer Server“ (ein Server oder zwei).",
};
