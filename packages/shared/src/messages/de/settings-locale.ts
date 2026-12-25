// German descriptions of the locale.* settings (table ../settings-locale.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-locale.ts";

export default overlay<typeof M>()({
  mcp_language:
    "Sprache von allem, was Agenten und Programme mit einem persönlichen Schlüssel, einem Dienstschlüssel, einem erweiterten Schlüssel oder einer Agentenverbindung lesen: Namen und Beschreibungen von Tools, Verbindungsanweisungen, Ressourcen und Prompts über MCP sowie die Antworten und Ablehnungen des Servers, über MCP ebenso wie über die REST-API. Der Systemschlüssel liest die Sprache der Installation. en – Englisch, ru – Russisch. Tool-Kennungen und Schemas sind in beiden Sprachen gleich; Agenten sehen die Änderung innerhalb von 5 Minuten oder nach dem Neustart ihrer Sitzung",
  language:
    "Sprache der Installation: E-Mails, Warnmeldungen, die Admin-Konsole und andere Texte, die Personen sehen, sofern eine Anfrage oder die eigene Wahl einer Person nicht eine andere verlangt. en – Englisch, ru – Russisch, de – Deutsch, es – Spanisch, fr – Französisch. Die Sprache dessen, was Agenten über MCP sehen, wird gesondert mit locale.mcp_language festgelegt. Solange das Gedächtnis keine Passagen enthält und search.fts_configs leer ist, bestimmt sie auch die Sprache der Stichwortsuche",
  languages:
    "In der Sprachauswahl angebotene und vom Browser akzeptierte Oberflächensprachen: eine Liste von Sprachcodes wie [\"en\", \"de\", \"fr\"]. Englisch und die Sprache der Installation (locale.language) werden immer angeboten. Eine leere Liste bietet alle Sprachen des Produkts an. Wer eine Sprache gewählt hat, die nicht mehr angeboten wird, sieht die Sprache der Installation",
  product_name:
    "Name des Systems, wie ihn Personen sehen: Titel und Kopfzeile des Arbeitsplatzes und der Admin-Konsole, Betreff und Text von E-Mails (auch der E-Mails des externen Zugangs und der externen Anmeldung), der Absendername von E-Mails, solange smtp.from_name leer ist, die Bezeichnungen in Authenticator-Apps und auf Sicherheitsschlüsseln der Administration sowie, mit dem Zusatz (agents), der Name der Zeile des Codes für Agenten in Authenticator-Apps, solange edge.mfa_issuer_label leer ist. Eine Zeile mit höchstens 40 Zeichen, ohne < > \" und :. Leer – der Name der Software, Prisma Memory. Das, was Agenten über MCP sehen, behält den Namen der Software; die Seiten des externen Servers zeigen keinen Namen des Systems",
  timezone:
    "Zeitzone der Installation (ein IANA-Name wie UTC, Europe/Berlin oder America/New_York): Tage und Stunden in Suchen, Plänen und E-Mails werden darin gezählt",
  legacy_charset:
    "Kodierung, die verwendet wird, wenn der Text älterer Dokumente oder eine importierte Personendatei nicht als UTF-8 gelesen werden kann: eine von windows-1250 bis windows-1258. Standard ist windows-1252",
});
