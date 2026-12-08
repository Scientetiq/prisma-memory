// Workspace sign-in page texts in German. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const LOGIN_PAGE_PLAIN: Messages<typeof en.LOGIN_PAGE_PLAIN> = {
    get lead() { return `Melden Sie sich an wie an Ihrem Computer oder Ihrem Firmenpostfach. ${productName()} speichert Ihr Passwort nicht.`; },
    get down() { return `${productName()} ist vorübergehend nicht erreichbar. Versuchen Sie es in einigen Minuten erneut.`; },
    off: "Die Anmeldung am Arbeitsplatz ist noch nicht eingeschaltet.",
    offAdmin: "Die Administration schaltet sie in der Konsole unter „Anmeldung und LDAP“ oder „Single Sign-on (OpenID Connect)“ ein. Bis dahin kann sich niemand am Arbeitsplatz anmelden. Die Administration kann mit „Ansehen als“ in der Konsole die Ansichten von Mitarbeitenden und Führungskräften prüfen.",
    help: "Probleme bei der Anmeldung?",
    get helpPassword() { return `Verwenden Sie denselben Benutzernamen und dasselbe Passwort wie für Ihren Computer. ${productName()} speichert und ändert keine Passwörter. Wenn Sie Ihr Passwort vergessen haben oder es nicht funktioniert, wenden Sie sich zum Ändern an den üblichen Support Ihres Unternehmens.`; },
    helpAccess: "Wenn Ihr Passwort funktioniert, das Gedächtnis aber meldet, dass Sie keinen Zugriff haben, gehört Ihr Konto nicht zur Zugriffsgruppe des Gedächtnisses.",
    get helpSso() { return `Verwenden Sie die Schaltfläche „Mit Single Sign-on des Unternehmens anmelden“: Sie öffnet die Anmeldeseite Ihres Unternehmens. ${productName()} speichert und ändert keine Passwörter. Wenn die Anmeldung Ihres Unternehmens nicht funktioniert, wenden Sie sich an den üblichen Support Ihres Unternehmens.`; },
    helpAccessSso: "Wenn die Anmeldung Ihres Unternehmens funktioniert, das Gedächtnis aber meldet, dass Sie keinen Zugriff haben, gehört Ihr Konto nicht zur Zugriffsgruppe des Gedächtnisses.",
    details: "Details für die Administration",
    admin: "Administration: Anmeldung an der Konsole",
    fresh: "Melden Sie sich erneut an, um den externen Zugriff einzuschalten. Das Passwort wird erneut abgefragt, auch wenn Sie bereits angemeldet sind.",
} as const;

export const TEXT: Messages<typeof en.TEXT> = {
  enterYourLoginAndPassword: "Benutzername und Passwort eingeben",
  refreshPage: "Seite aktualisieren",
  code: " (Code {value1})",
  theSignInPageIsOutOf: "<strong1>Die Anmeldeseite ist veraltet oder konnte nicht geöffnet werden.</strong1> Der Dienst wurde möglicherweise aktualisiert, während die Seite geöffnet war. Laden Sie die Seite vollständig neu (Strg+F5, auf dem Mac Cmd+Umschalt+R) und melden Sie sich erneut an. Wenn das erneut passiert, informieren Sie die Administration{value1}.",
  workspaceSignIn: "Anmeldung am Arbeitsplatz",
  signIn: "Anmelden",
  signingIn: "Anmeldung läuft …",
  detailsForAdministrators: "Details für die Administration",
  password: "Passwort",
  login: "Benutzername",
  signIn2: "Anmeldung",
  or: "oder",
  youHaveSignedOutYourAgentsKeys: "Sie sind abgemeldet. Die Schlüssel Ihrer Agenten bleiben aktiv.{value1}",
  allYourWorkspaceSessionsHaveEndedHere: "Alle Ihre Sitzungen am Arbeitsplatz wurden beendet, hier und auf anderen Geräten. Die Schlüssel Ihrer Agenten bleiben aktiv.{value1}",
  workspaceSignIn2: "Anmeldung am Arbeitsplatz",
  workspace: "Arbeitsplatz",
  exampleCom: "example.com",
  orUser: (value1: string | number | null | undefined): string => ` oder ${value1}\\user`,
  userUserAsYouSignInTo: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `user, user@${value1}${value2} – wie bei der Anmeldung an Ihrem Computer`,
};
