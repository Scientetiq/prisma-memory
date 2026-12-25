// German texts of ../edge-open.ts: what a person does next when the installer could not open a switch of the external access.
import { overlay } from "@memory/shared/i18n-overlay";
import type { EDGE_OPEN } from "../edge-open.ts";

export default overlay<typeof EDGE_OPEN>()({
  runModeUser:
    "Einige Dienste haben noch nicht gemeldet, dass sie in ihren Containern laufen: Das erledigt sich wenige Minuten nach einem Start von selbst; warten Sie und führen Sie den Befehl erneut aus. Bleibt es so, prüfen Sie, ob alle Dienste der Installation laufen",
  anchorsUnknown:
    "Die Dienste haben die geltenden Vertrauensanker noch nicht bestätigt: Das erledigt sich wenige Minuten nach einem Start von selbst; warten Sie und führen Sie den Befehl erneut aus. Bleibt es so, prüfen Sie, ob die Anker auf beiden Servern installiert sind",
  reconcileDirty:
    "Der letzte Abgleich des externen Servers mit dem internen ist nicht sauber abgeschlossen. Die Seite „Edge-Export“ im Admin-Bereich zeigt überzählige und fehlende Einträge sowie einen gefundenen Canary; zeigt sie nichts davon, konnte der Abgleich selbst nicht bis zum Ende durchgeführt werden: Prüfen Sie, ob der externe Server und die Dienste der Verbindung zu ihm laufen",
  settingLdapChannel:
    "Die Verbindung zum Unternehmensverzeichnis ist nicht so verschlüsselt, wie dieser Sicherheitsmodus es zulässt: Richten Sie im Admin-Bereich eine verschlüsselte Verbindung zum Verzeichnis ein",
  settingLockoutThreshold:
    "Es ist nicht angegeben, nach wie vielen falschen Passwörtern das Unternehmensverzeichnis ein Konto sperrt: Tragen Sie es im Admin-Bereich in den Einstellungen der Anmeldung von außen ein",
  settingLockoutWindow:
    "Es ist nicht angegeben, in welchem Zeitraum das Unternehmensverzeichnis falsche Passwörter zählt: Tragen Sie es im Admin-Bereich in den Einstellungen der Anmeldung von außen ein",
  settingPdc:
    "Der Haupt-Domänencontroller ist nicht angegeben oder gehört nicht zu den Verzeichnisservern: Tragen Sie ihn im Admin-Bereich in den Einstellungen der Anmeldung von außen ein",
  settingSprayAutoPause:
    "Die automatische Pause der Anmeldung beim Erraten von Passwörtern ist aus: Schalten Sie sie im Admin-Bereich in den Einstellungen der Anmeldung von außen ein",
  settingDenyAdminCount:
    "Administratorkonten des Verzeichnisses sind nicht von der Anmeldung von außen ausgeschlossen: Schalten Sie diesen Schutz im Admin-Bereich in den Einstellungen der Anmeldung von außen ein",
  settingLoginGroups:
    "Noch keine Verzeichnisgruppe darf sich von außen anmelden: Wählen Sie im Admin-Bereich in den Einstellungen der Anmeldung von außen die Gruppen, deren Mitglieder es dürfen",
  settingAdminSso:
    "Die Administration meldet sich noch nicht über Single Sign-On im Admin-Bereich an: Richten Sie zuerst Single Sign-On für die Administration ein",
  settingC2LoginExport:
    "Das Schreiben von außen braucht sowohl den Export offener Einträge als auch die Anmeldung von außen: Öffnen Sie zuerst diese beiden",
  settingC2QuotaEnforce:
    "Die Anfragegrenzen für Agenten von außen beobachten nur und halten noch nichts auf: Lassen Sie sie im Admin-Bereich in den Einstellungen des Zugriffs von außen durchsetzen",
  settingC2Actions:
    "Noch keine Art des Schreibens von außen ist erlaubt: Wählen Sie im Admin-Bereich in den Einstellungen des Schreibens von außen, was Agenten schreiben dürfen",
  settingC2Pause:
    "Nicht alle Schwellen sind angegeben, ab denen das Schreiben von außen nach vielen Löschungen oder Änderungen pausiert: Tragen Sie sie im Admin-Bereich in den Einstellungen des Schreibens von außen ein",
  alertMailStale:
    "In den letzten 7 Tagen hat keine Alarm-E-Mail die Administration erreicht: Richten Sie im Admin-Bereich die E-Mail ein und senden Sie einen Testalarm",
  authcheckNotReady:
    "Der Dienst, der bei der Anmeldung von außen Passwörter prüft, hat seine Bereitschaft nicht bestätigt: Er meldet sich wenige Minuten nach einem Start; warten Sie und führen Sie den Befehl erneut aus. Bleibt es so, prüfen Sie seine Verbindung zum Unternehmensverzeichnis",
  authcheckNoDirectory:
    "Die Anmeldung von außen prüft Passwörter gegen das Unternehmensverzeichnis, und keines ist verbunden: Verbinden Sie zuerst im Admin-Bereich das Unternehmensverzeichnis",
  authcheckNotReadyAgents:
    "Der Dienst, der die Passwörter für Agenten prüft, hat seine Bereitschaft nicht bestätigt: Er meldet sich wenige Minuten nach einem Start; warten Sie und führen Sie den Befehl erneut aus. Ein Unternehmensverzeichnis ist nicht nötig",
  adminListener:
    "Der Administrationsteil des Gateways liegt nicht auf einem eigenen Socket: Installieren Sie den internen Server mit seinem getrennten Administrations-Socket, wie es die Installationsanleitung beschreibt",
  callexecNotReady:
    "Der Dienst, der das Schreiben von außen ausführt, hat seine Bereitschaft nicht gemeldet: Warten Sie einige Minuten und führen Sie den Befehl erneut aus. Bleibt es so, prüfen Sie, ob er läuft und seine Schlüssel hat",
  callsListener:
    "Das Gateway hat den Kanal, über den das Schreiben von außen ankommt, nicht geöffnet: Prüfen Sie die Installation des internen Servers und starten Sie das Gateway neu",
  profileUnconfirmed:
    "Einige Einstellungen des Zugriffs von außen sind schwächer als die Vorgaben des Produkts: Eine Person aus der Administration bestätigt sie im Admin-Bereich auf der Seite der Betriebsbereitschaft; führen Sie danach den Befehl erneut aus",
  writingInPanel:
    "Der Befehl öffnet das Schreiben von außen nur ein einziges Mal von selbst und nur dort, wo noch niemand darüber entschieden hat, daher bleibt es hier, wie es ist: Eine Person aus der Administration schaltet es im Admin-Bereich ein oder aus, auf der Seite „Externer Zugriff“, Reiter „Aufrufe von außen“",
  writingInPanelDetail: "Über das Schreiben von außen wurde auf dieser Installation schon entschieden oder es war schon geöffnet: eine Markierung der Entscheidung, erlaubte Aktionen oder der Schalter",
  badBody: "Der Rumpf ist ein JSON-Objekt mit genau dem Feld state = \"on\" und wahlweise dry_run = true. Nichts wurde geändert",
  needsPerson:
    "Die eigenen Regeln dieser Installation verlangen, dass eine Person den Zugriff von außen öffnet (der Sicherheitsmodus ist nicht basic, daher ist eine zweite Unterschrift nötig): Eine Person aus der Administration öffnet ihn im Admin-Bereich. Nichts wurde geändert",
  needsPersonRace:
    "Während der Befehl lief, hat sich eine Einstellung geändert: Führen Sie den Befehl erneut aus. Wiederholt sich das, öffnet eine Person aus der Administration den Zugriff von außen im Admin-Bereich. Nichts wurde geändert",
});
