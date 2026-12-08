// Administrator sessions in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const adminSessions: Messages<typeof en.adminSessions> = {
  signOut: "Überall abmelden", pending: "Sitzungen werden beendet …",
  question: "Auf diesem und allen anderen Geräten abmelden?",
  acknowledge: "Ich weiß, dass alle meine Sitzungen in der Konsole enden, auch diese.",
  confirm: "Bestätigen Sie, dass diese Sitzungen enden sollen.",
  failed: "Es ließ sich nicht bestätigen, dass die Sitzungen beendet wurden. Versuchen Sie es erneut.",
  cancel: "Abbrechen", ended: "Sitzung beendet.", end: "Sitzung beenden", endQuestion: "Diese Sitzung der Administration beenden?",
  endAcknowledge: "Ich weiß, dass diese Sitzung und ihre Werkzeugsitzungen enden.",
  invalid: "Laden Sie die Liste neu und wählen Sie eine Sitzung.", denied: "Nur die Administration kann eine andere Sitzung beenden.",
  title: "Sitzungen der Administration", hint: "Aktive Sitzungen in der Konsole. Das Beenden einer Sitzung beendet auch ihre Werkzeugsitzungen. Das Beenden der Sitzung einer anderen Person aus der Administration löst eine dringende Warnmeldung aus.",
  empty: "Keine aktiven Sitzungen.", loadFailed: "Die Sitzungen der Administration konnten nicht geladen werden. Laden Sie die Seite neu und versuchen Sie es erneut.",
  listenerRequired: "Die Liste der Sitzungen erfordert einen separaten Listener für die Administration.",
  truncated: "Es sind mehr Sitzungen aktiv, als diese Liste zeigen kann. Grenzen Sie die Liste auf ein Admin-Konto ein.",
  owner: "Admin-Konto", started: "Gestartet", seen: "Zuletzt aktiv", expires: "Läuft ab", address: "Client-Adresse", method: "Anmeldeart", action: "Aktion",
  current: "Diese Sitzung", tool: "Werkzeugsitzung", breakglass: "Notfallzugriff", unknown: "Unbekannt",
  filter: "Filter", all: "Alle Admin-Konten",
  methods: { sso: "Single Sign-on", sso_webauthn: "Single Sign-on und Sicherheitsschlüssel", sso_breakglass: "Single Sign-on, Notfallzugriff", local: "Passwort", local_breakglass: "Passwort, Notfallzugriff", tool: "Werkzeugsitzung" },
};
