// The administrators page in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const ROLE_TITLES: Messages<typeof en.ROLE_TITLES> = { memory_admin: "Administration", security_auditor: "Sicherheitsaudit" };

export const METHOD_TITLES: Messages<typeof en.METHOD_TITLES> = {
    sso_webauthn: "Single Sign-on und Sicherheitsschlüssel", sso: "Single Sign-on", sso_breakglass: "Single Sign-on, Notfallzugriff", local: "admin@local", local_breakglass: "admin@local, Notfallzugriff",
    tool: "Werkzeugsitzung",
};

export const TEXT: Messages<typeof en.TEXT> = {
  since: "seit {date}",
  administrators: "Admin-Konten",
  neverSignedIn: "nie angemeldet",
  lastSignIn: "Letzte Anmeldung",
  login: "Benutzername",
  lastSignIn2: "Letzte Anmeldung",
  login2: "Benutzername",
  noLocalAccounts: "Keine lokalen Konten.",
  adminLocalSignsInWithAPassword: "admin@local meldet sich mit einem Passwort an. Im gehärteten Modus ist die Anmeldung nur während eines Zeitfensters für Notfallzugriff möglich.",
  localAccounts: "Lokale Konten",
  neverSignedIn2: "nie angemeldet",
  lastSignIn3: "Letzte Anmeldung",
  noKeys: "keine Schlüssel",
  boundToADevice: "an ein Gerät gebunden: {value1}",
  keys: "Schlüssel",
  role: "Rolle",
  person: "Person",
  lastSignIn4: "Letzte Anmeldung",
  keys2: "Schlüssel",
  role2: "Rolle",
  person2: "Person",
  noRoleAssignmentsThePanelIsAccessed: "Keine Rollenzuweisungen: Der Zugang zur Konsole erfolgt über admin@local.",
  assignOrRemoveARoleInRoles: "Weisen Sie eine Rolle unter <link1>Rollen</link1> zu oder entfernen Sie sie; Schlüssel verwalten Sie unter <link2>WebAuthn-Schlüssel</link2>.",
  byRoleAssignment: "Nach Rollenzuweisung",
  listOfAdministrators: "Liste der Admin-Konten",
  currentMemoryAdministratorsAndSecurityAuditorsTheir: "Aktuelle Administration und Sicherheitsaudit, ihre Sicherheitsschlüssel und letzte Anmeldung. Der gehärtete Modus braucht mindestens zwei Personen der Administration mit an ein Gerät gebundenen Schlüsseln; sonst kann niemand die zwei Signaturen liefern, die für die Rückkehr zum Standardmodus nötig sind.",
  administrators2: "Admin-Konten",
};
