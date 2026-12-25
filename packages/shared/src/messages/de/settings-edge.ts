// German descriptions of the edge.* settings (table ../settings-edge.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-edge.ts";

export default overlay<typeof M>()({
  export_enabled:
    "Offene Einträge an den Edge senden (den schreibgeschützten externen Perimeter). Die Administration schaltet es mit einer persönlichen Sitzung ein (im Modus advanced – mit einer Gegenzeichnung), und nur, wenn der Exporter läuft und die Perimeter-Prüfungen bestanden sind",
  deadman_theta_sec:
    "Nach wie vielen Sekunden ohne Kontakt zum Gedächtnis der Edge keine Daten mehr ausliefert (60–600, innerhalb der Anker)",
  revoke_lag_warn_sec:
    "Warnung, wenn der Widerruf eines Eintrags am Edge um mehr als diese Anzahl Sekunden verzögert ist (5–300)",
  revoke_lag_alarm_sec:
    "Warnmeldung, wenn der Widerruf eines Eintrags am Edge um mehr als diese Anzahl Sekunden verzögert ist (30–900)",
  reconcile_light_min: "Wie oft die Kopie am Edge mit dem Gedächtnis abgeglichen wird, in Minuten (5–60)",
  reconcile_full_hour: "Stunde des nächtlichen vollständigen Abgleichs des Edge (0–23, Serverzeit)",
  projection_refresh_sec:
    "Wie oft die Rechte von Personen am Edge vollständig aktualisiert werden, in Sekunden (60–3.600); eine Einschränkung von Rechten wird sofort gesendet",
  originals_max_mib:
    "Größte Originaldatei, die an den Edge geht, in MiB (1–20); größere Dateien sind nur von innen verfügbar. Gilt nur, wo der Exporter die gespeicherten Dateien lesen kann: Die Verbindung, die deploy/compose/setup edge-link einrichtet, exportiert keine Originale",
  max_concurrent_per_connection: "Wie viele Anfragen gleichzeitig der Edge von einer Agentenverbindung annimmt (1–8)",
  connection_expiry_warn_days: "Wie viele Tage vor dem Ablauf einer Verbindung der Edge die Person warnt (1–14)",
  bridge_url:
    "Adresse der Brücke für den Exporter, den Empfänger und den Abgleich (https://…); leer – die Brücke ist nicht eingerichtet. In den Ankern des inneren Perimeters festgeschrieben",
  ldap_require_ldaps:
    "Nur LDAPS für die Prüfung von Passwörtern bei Anmeldungen von außen: Der Prüfdienst akzeptiert weder StartTLS noch eine unverschlüsselte Verbindung. Im Modus basic standardmäßig aus: Der Kanal ist so, wie er unter „Anmeldung und LDAP“ eingestellt ist, mit einer Warnung; im Modus advanced muss die Einstellung eingeschaltet sein. Das Ausschalten im Modus advanced erfordert eine Gegenzeichnung",
  quota_mode:
    "Tageskontingente für Verbindungen von außen: enforce – Aufrufe über dem Kontingent mit einem Text ablehnen, der den Zeitpunkt des Zurücksetzens nennt; observe – sie nur vermerken (ein Ereignis „wäre abgelehnt worden“ in der Zusammenfassung und im Kontingentbericht auf der Seite „Warnmeldungen“). Eine neue Installation beginnt mit enforce; ein Admin-Konto kann observe wählen, um zuerst zu beobachten. Der Wechsel zu observe löst eine dringende Warnmeldung aus: Im Modus basic erfolgt er sofort, und das Schreiben von außen bleibt offen, mit dem Hinweis, dass die Kontingente nur zählen; im Modus advanced erfordert er eine Gegenzeichnung, und das Schreiben von außen öffnet sich nur mit enforce",
  quota_daily:
    "Tageskontingente einer Person von außen – für alle ihre Verbindungen zusammen: Suchen, Lesezugriffe, Listen, Umfang des gelieferten Textes (in Tokens, Zeichen / 4), Originaldateien und deren MiB, Schreibanfragen und deren MiB. Der Tag folgt der Zone tz. Im Modus basic ändert sie ein Admin-Konto oder ein Agent (sofort, mit einer dringenden Warnmeldung); im Modus advanced erfordert eine Änderung eine Gegenzeichnung",
  max_new_connections_alert_day:
    "Warnmeldung, wenn eine Person an einem Tag mehr als diese Anzahl neuer Verbindungen von außen erhält (1–100)",
  geo_alert_enabled:
    "Warnmeldung, wenn für eine aktive externe Verbindung nach einem anderen Präfix ein neues Netzpräfix erkannt wird (IPv4 /16, IPv6 /32). Die Verbindung wird nicht blockiert. Präfixe, die bei ausgeschalteter Warnmeldung verarbeitet wurden, lösen später keine Warnmeldung aus",
  probe_enabled:
    "Sonde für die externe Adresse: Ein Dienst im Inneren prüft nach Zeitplan von außen, dass der Edge antwortet und nichts Zusätzliches ausliefert. Wird erst eingeschaltet, wenn der Sondendienst als Systemdienst oder in einem Container läuft",
  probe_base_url:
    "Externe Adresse des Edge für die Sonde (https://…). Die synthetische Anmeldung sendet das Passwort und den Code eines Dienstkontos dorthin, deshalb geht die Sonde nur an den in den Ankern genannten Edge-Host. Eine Änderung der Adresse erfordert im Modus advanced eine Gegenzeichnung, im Modus basic eine Signatur mit einer dringenden Warnmeldung; leer – die Sonde geht nirgendwohin",
  probe_connect_addr:
    "Externer Listener des gemeinsamen Proxys für die Sonde: Adresse und Port, eine IP oder ein Name. Die Sonde verbindet sich hierhin, sendet den Hostnamen des Edge in SNI und Host und prüft das Zertifikat dagegen: DNS auf dem Gedächtnis-Server muss sich nicht ändern, und eine falsche Adresse führt zu einer TLS-Ablehnung statt zur Übermittlung des Passworts. Außerhalb einer Testinstallation – weder eine interne Adresse noch die Adresse eines vertrauenswürdigen Proxys (access.trusted_proxies). Ohne konfigurierte Adresse laufen weder die Sonde noch die synthetische Anmeldung",
  probe_inner_hosts:
    "Namen, die der externe Listener des gemeinsamen Proxys nicht ausliefern darf: interne Namen des Gedächtnisses, der Admin-Konsole, der Anmeldung für Beschäftigte und anderer Dienste (bis zu 20). Die Sonde sendet Anfragen mit diesen Namen in SNI und Host an die externe Adresse und erwartet das 404 des Proxys mit einer Markierung oder eine TLS-Ablehnung; ein weiterer Name ist ein zufälliger in der Edge-Domain. Leer – nur der zufällige Name",
  probe_interval_min: "Wie oft die Sonde die externe Adresse prüft, in Minuten (1–60)",
  synthetic_login_enabled:
    "Synthetische Anmeldung: Der Sondendienst meldet sich von außen mit einem Dienstkonto an und prüft den gesamten Anmeldeweg. Das Passwort und das Code-Geheimnis liegen im Schlüsselverzeichnis des Dienstes, nicht in den Einstellungen",
  synthetic_login_account:
    "Dienstkonto der synthetischen Anmeldung (eine E-Mail-Adresse oder ein Benutzername); leer – keine synthetische Anmeldung. Eine Änderung erfordert im Modus advanced eine Gegenzeichnung, im Modus basic eine Signatur mit einer dringenden Warnmeldung",
  synthetic_login_interval_min: "Wie oft die synthetische Anmeldung läuft, in Minuten (15–1.440)",
  geoip_db_path:
    "Reservierter Pfad zu einer Länder- und Anbieternetz-Datenbank (vollständiger Pfad). Diese Version liest die Einstellung, öffnet aber die Datenbank nicht. Netzwerk-Warnmeldungen verwenden IPv4-Präfixe /16 und IPv6-Präfixe /32",
  login_enabled:
    "Anmeldung am Gedächtnis aus dem Internet für alle, die „Externer Zugriff“ für sich eingeschaltet haben: Die Anmeldeseite des Edge prüft das Passwort im Verzeichnis über den Prüfdienst im Inneren. Aus – keine neuen Anmeldungen von außen; bereits ausgestellte Verbindungen funktionieren, bis sie ablaufen oder widerrufen werden. Das Einschalten erfordert eine Gegenzeichnung",
  login_groups:
    "Verzeichnisgruppen, deren Mitglieder „Externer Zugriff“ einschalten dürfen: ein DN oder ein Gruppenname, bis zu 50. Leer – niemand",
  deny_groups:
    "Verzeichnisgruppen, für die die Anmeldung von außen verboten ist, selbst wenn die Person in einer erlaubten Gruppe ist: ein DN oder ein Name, bis zu 50",
  deny_admin_count:
    "Die Anmeldung von außen für Konten mit dem Flag adminCount (privilegierte Verzeichniskonten) verbieten",
  decoy_guids:
    "Köderkonten (objectGUID, bis zu 10): Jeder Versuch, sich von außen mit ihnen anzumelden, löst eine Warnmeldung aus, das Passwort wird nicht geprüft",
  login_domain:
    "E-Mail-Domain für einen kurzen Benutzernamen auf der Anmeldeseite von außen: Die Person gibt den Benutzernamen ohne „@“ ein, und das Gedächtnis hängt „@domain“ an. Leer – nur die vollständige E-Mail-Adresse",
  optin_first_confirm:
    "Das erste Einschalten von „Externer Zugriff“: aus dem Büronetz oder mit einer Bestätigung durch den Support (office_or_support), oder ohne diesen Schritt (none)",
  office_networks:
    "Büronetze (kein VPN), aus denen das erste Einschalten von „Externer Zugriff“ ohne Support erfolgt: bis zu 50 Netze, für IPv4 höchstens /16 breit und für IPv6 höchstens /48. Leer – nur über den Support",
  ad_lockout_threshold:
    "Schwelle der Kontosperre des Verzeichnisses (die Anzahl falscher Passwörter). -1 – unbekannt: Passwörter von außen werden überhaupt nicht geprüft; 0 – keine Sperre; 1–999 – die Schwelle",
  ad_lockout_window_min:
    "Fenster des Zählers für falsche Passwörter des Verzeichnisses, in Minuten (1–1.440). -1 – unbekannt: Passwörter von außen werden nicht geprüft",
  ad_pdc:
    "Primärer Domänencontroller (der PDC-Emulator): eine der Adressen von ldap.servers („Anmeldung und LDAP“), mit demselben Namen oder derselben IP; der Dienst berührt keine andere Adresse, und ohne Übereinstimmung werden Passwörter von außen nicht geprüft. Der Zähler für falsche Passwörter wird von dort gelesen. Leer – Passwörter von außen werden nicht geprüft (pdc_unset); bei leerem Feld läuft der Verzeichnisabgleich über die Controller aus „Anmeldung und LDAP“",
  ad_state_max_age_hours:
    "Höchstalter der Verzeichnisdaten zu einer Person, in Stunden (1–72): Sind sie älter, verlängert der Edge keine Verbindungen und stellt keine neuen aus",
  ad_sweep_min:
    "Wie oft alle mit eingeschaltetem „Externer Zugriff“ gegen das Verzeichnis geprüft werden, in Minuten (1–60): Bei deaktivierten oder aus den Gruppen entfernten Personen wird er ausgeschaltet",
  ad_pso_visible:
    "Ihre IT hat bestätigt, dass das Dienstkonto des Verzeichnisses Passwortrichtlinien (PSOs) und ihre Werte sehen kann. An – „kein PSO für die Person sichtbar“ bedeutet „kein PSO zugewiesen“; aus – ein unsichtbares PSO bleibt möglich, und die Anmeldung von außen wertet das als Risiko",
  badpwd_reserve_min:
    "Wie viele falsche Passwörter vor der Sperre des Verzeichnisses der Person für die Anmeldung von innen immer bleiben (2–10)",
  password_failures_per_window: "Falsche Passwörter von außen pro Konto innerhalb des Fensters – höchstens (1–3)",
  password_window_min:
    "Fenster zum Zählen falscher Passwörter von außen, in Minuten (15–1.440); nicht kürzer als das Fenster des Verzeichnisses",
  password_failures_per_day:
    "Falsche Passwörter von außen pro Konto an einem Tag – höchstens (1–20); danach wird die Anmeldung von außen für das Konto bis zum Ende des Tages ausgesetzt",
  team_link_failures_per_hour:
    "Abgelehnte Anmeldungen über einen Team-Link pro Stunde – höchstens. 0 – aus der Zahl der Personen mit Zugriff von außen berechnet: eine je fünf Personen, mindestens 20, höchstens 1000. 3–1000 – diese Zahl. Darüber wird der Link für neue Anmeldungen pausiert und die Administratoren werden alarmiert",
  team_link_failures_per_day:
    "Abgelehnte Anmeldungen über einen Team-Link pro Tag – höchstens. 0 – aus der Zahl der Personen mit Zugriff von außen berechnet: das Dreifache der für eine Stunde berechneten Zahl, mindestens 60, höchstens 3000. 3–10000 – diese Zahl. Darüber wird der Link für neue Anmeldungen pausiert und die Administratoren werden alarmiert",
  team_link_pause_min:
    "Dauer einer automatischen Pause eines Team-Links, in Minuten (5–1440): Neue Anmeldungen darüber werden abgelehnt, bestehende Verbindungen arbeiten weiter; die Administration kann die Pause früher aufheben",
  personal_links:
    "Persönliche Anmeldelinks: Beschäftigte können am Arbeitsplatz einen persönlichen Link ausstellen. Aus – die Beschäftigten verbinden ihre Agenten über die Firmenlinks, die die Administration ausgestellt hat; früher ausgestellte Links funktionieren weiter, bis sie nach den üblichen Regeln enden oder widerrufen werden",
  link_failures_before_freeze:
    "Falsche Passwörter über einen persönlichen Link seit der letzten erfolgreichen Anmeldung – höchstens (5–100); danach wird der Link eingefroren, bis die Person ihn neu ausstellt",
  global_binds_per_min:
    "Passwortprüfungen im Verzeichnis aus Anmeldungen von außen pro Minute für das gesamte Gedächtnis (5–600)",
  spray_alert_accounts_10min:
    "„Password Spraying“-Warnmeldung, Obergrenze: fehlgeschlagene Anmeldungen von außen für so viele verschiedene Konten innerhalb von 10 Minuten (1–10.000); die geltende Schwelle ist der unten eingestellte Anteil der Zugriffsgruppe (mindestens 3), nie mehr als dieser Wert",
  spray_pause_accounts_10min:
    "Automatische Pause der Anmeldung von außen, Obergrenze: fehlgeschlagene Anmeldungen für so viele verschiedene Konten innerhalb von 10 Minuten (1–10.000, nicht weniger als die Schwelle der Warnmeldung); die geltende Schwelle ist der unten eingestellte Anteil der Zugriffsgruppe (mindestens 5), nie mehr als dieser Wert",
  spray_alert_group_percent:
    "„Password Spraying“-Warnmeldung als Anteil der Zugriffsgruppe, % (1–100): Fehlgeschlagene Anmeldungen von außen für mehr verschiedene Konten als dieser Anteil der Personen mit Zugriff von außen (aufgerundet, mindestens 3) innerhalb von 10 Minuten lösen die Warnmeldung aus",
  spray_pause_group_percent:
    "Automatische Pause als Anteil der Zugriffsgruppe, % (1–100, nicht weniger als der Anteil der Warnmeldung): Fehlgeschlagene Anmeldungen für mehr verschiedene Konten als dieser Anteil der Personen mit Zugriff von außen (aufgerundet, mindestens 5) innerhalb von 10 Minuten pausieren die Anmeldung von außen",
  spray_auto_pause:
    "Die Anmeldung von außen für 15 Minuten aussetzen, wenn fehlgeschlagene Anmeldungen verschiedener Personen die Schwelle der automatischen Pause überschreiten",
  login_step_floor_ms:
    "Kürzeste Antwortzeit eines Anmeldeschritts von außen, in ms (500–10.000): Ein richtiges und ein falsches Passwort werden gleich lange beantwortet",
  login_check_timeout_sec:
    "Wie lange die Anmeldeseite von außen auf die Passwortprüfung wartet, in Sekunden (2–20); länger – „später erneut versuchen“",
  check_unhealthy_queue:
    "Wie viele Anmeldeprüfungen in der Warteschlange warten dürfen (10–200); darüber antwortet die Anmeldung von außen vorübergehend mit „später erneut versuchen“",
  login_ip_limits:
    "Limits der Anmeldeseite von außen nach Adresse und Benutzername: Fehlschläge pro 15 Minuten, Anmeldungen pro Stunde, Anmeldeschritte pro 15 Minuten, Token-Austausche und Autorisierungsanfragen pro Minute (1–10.000); nat_multiplier – um das Wievielfache die Limits für die gemeinsamen Adressen des Unternehmens höher sind (1–100)",
  nat_cidrs:
    "Gemeinsame Adressen des Unternehmens im Internet (NAT), bis zu 50 Netze, für IPv4 höchstens /16 breit und für IPv6 höchstens /48: Für sie sind die Limits pro Adresse nat_multiplier-mal höher",
  mfa_mode:
    "Zweiter Faktor bei der Anmeldung von außen: off – nicht verlangt, optional – für alle, die ihn eingerichtet haben, required – für alle. Nicht niedriger als das Limit in den Ankern",
  access_token_min: "Gültigkeitsdauer des Zugriffstokens einer Verbindung von außen, in Minuten (5–60)",
  connection_idle_days: "Eine Verbindung von außen läuft nach dieser Anzahl Tage ohne Nutzung ab (1–90)",
  connection_max_days:
    "Höchste Gültigkeitsdauer einer Verbindung von außen, in Tagen (1–90): Danach wird das Programm neu verbunden",
  max_active_connections: "Verbindungen von außen pro Person (1–20): Eine zusätzliche verdrängt die älteste",
  login_session_hours: "Sitzung der Anmeldung von außen mit zweitem Faktor, in Stunden (1–24)",
  login_session_hours_no_mfa: "Sitzung der Anmeldung von außen ohne zweiten Faktor, in Stunden (1–12)",
  grant_ttl_min:
    "Gültigkeitsdauer einer Verbindungsfreigabe von der Einwilligung bis zur Ausstellung des Tokens, in Minuten (1–30)",
  refresh_reuse_grace_sec:
    "Zeitfenster, in dem die wiederholte Verwendung des Refresh-Tokens einer Verbindung ohne Folgen akzeptiert wird, in Sekunden (0–60)",
  refresh_reuse_action:
    "Was geschieht, wenn ein Refresh-Token außerhalb des Zeitfensters erneut verwendet wird: revoke_connection – die Verbindung trennen; reject_only – nur ablehnen und die Person warnen",
  account_page_enabled:
    "Die Seite „Meine Verbindungen“ am Edge: Personen sehen ihre Verbindungen von außen und trennen sie, ohne das Firmennetz zu betreten",
  disabled_clients:
    "Ausgeschaltete Programme (client_id aus den Ankern): Ihre Verbindungen von außen werden widerrufen, neue werden nicht ausgestellt",
  mfa_provider:
    "Art des zweiten Faktors: totp – eine Authenticator-App mit Codes auf dem Telefon. Eine Änderung erfordert eine Gegenzeichnung",
  mfa_required_grace_days:
    "Wird der zweite Faktor verpflichtend, funktionieren Verbindungen ohne ihn noch so viele Tage (0–60) weiter, danach ist eine neue Anmeldung mit Code nötig. Eine Erhöhung erfordert eine Gegenzeichnung",
  code_failures_per_window:
    "Falsche Codes des zweiten Faktors pro Person innerhalb des Fensters – höchstens (1–20); danach ist die Anmeldung per Code gesperrt. Eine Erhöhung erfordert eine Gegenzeichnung",
  code_failures_per_day:
    "Falsche Codes des zweiten Faktors pro Person an einem Tag – höchstens (5–100). Eine Erhöhung erfordert eine Gegenzeichnung",
  code_failures_window_min:
    "Fenster zum Zählen falscher Codes, in Minuten (5–120). Eine Senkung erfordert eine Gegenzeichnung",
  code_lock_min:
    "Wie lange die Anmeldung per Code nach falschen Codes gesperrt ist, in Minuten (15–1.440); die Person erhält eine E-Mail. Eine Senkung erfordert eine Gegenzeichnung",
  mfa_fresh_login_min:
    "Der zweite Faktor kann nur nach einer frischen Anmeldung am Arbeitsplatz eingerichtet oder ersetzt werden: höchstens so viele Minuten her (2–60). Eine Erhöhung erfordert eine Gegenzeichnung",
  mfa_pending_ttl_min:
    "Wie lange beim Einrichten des zweiten Faktors auf den ersten Code gewartet wird, in Minuten (5–60); danach beginnt die Einrichtung von vorn. Eine Erhöhung erfordert eine Gegenzeichnung",
  mfa_issuer_label:
    "Name der Zeile des Codes für Agenten in der Authenticator-App (1–40 Zeichen, ohne Doppelpunkt); wird so übernommen, wie er eingegeben ist. Leer – der Name des Systems (locale.product_name, sonst der Name der Software) mit dem Zusatz „(agents)“, zum Beispiel „Prisma Memory (agents)“; ist der Name für den Zusatz zu lang, steht er allein. Den neuen Namen erhalten nur Zeilen, die nach einer Änderung eingerichtet werden: Zeilen, die schon in den Apps sind, behalten ihren und funktionieren weiter",
  recovery_low_threshold:
    "Die Person erinnern, wenn nur noch so viele Wiederherstellungscodes oder weniger übrig sind (0–5; 0 – keine Erinnerung)",
  c2_enabled:
    "Schreiben von außen: von außen verbundene Agenten dürfen Einträge speichern, hochladen, schließen, löschen und korrigieren, im Rahmen der in edge.c2_actions erlaubten Aktionen. Die Administration schaltet es mit einer persönlichen Sitzung ein, und nur, wenn alle Bereitschaftsbedingungen für das Schreiben von außen erfüllt sind",
  c2_actions:
    "Aktionen, die von außen verbundenen Agenten erlaubt sind: note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members (höchstens 11). Leer – von außen wird nichts geschrieben. Die Administration ändert es mit einer persönlichen Sitzung",
  c2_pause:
    "Pausenschwellen für das Schreiben von außen, je Person: deletes_per_hour, deletes_per_day, changes_per_hour, changes_per_day (je 1–100000). Ein Aufruf, der eine Schwelle überschreiten würde, wird nicht ausgeführt, und der Zugang der Person von außen wird pausiert, bis die Administration ihn fortsetzt",
  calls_wait_sec:
    "Wie lange der Edge auf die Antwort eines Aufrufs von außen wartet, in Sekunden (5–50); das Ergebnis eines nicht rechtzeitig beantworteten Aufrufs liefert memory_status",
  calls_body_max_mib:
    "Größte Datei, die in einem Aufruf von außen mitgeschickt wird, in MiB (1–50); eine größere Datei geht über einen Upload-Link",
  calls_upload_link_sec:
    "Wie lange ein Upload-Link eines Aufrufs von außen gilt, in Sekunden (60–900)",
  agents_admit_default:
    "Ohne Verzeichnis (die Edge-Anker sagen, dass der Speicher das Passwort selbst prüft): jedes aktive Konto darf sich mit seinem Passwort für Agenten von außen anmelden. Aus – die Administration lässt jede Person im Panel zu. Wirkt nicht in einer Installation mit Verzeichnis. Geändert von der Administration mit einer persönlichen Sitzung",
  agents_idle_days:
    "Ohne Verzeichnis: die Anmeldung von außen ruht nach so vielen Tagen ohne Anmeldung am Arbeitsplatz (1–365) und kehrt nach der nächsten zurück. 0 – aus. Geändert von der Administration mit einer persönlichen Sitzung",
  record_link_base:
    "Die Adresse des Arbeitsplatzes, mit der von außen verbundene Agenten auf Einträge verlinken: Die Seite eines Eintrags ist diese Adresse, gefolgt vom Pfad des Eintrags. Eine einfache https-Adresse ohne Schrägstrich am Ende, Benutzername, Abfrage oder Fragment (https://memory.example.com). Der Wert wird an den externen Server gesendet und jedem von außen verbundenen Agenten mitgeteilt. Leer – Agenten außen nennen nur den Pfad",
  search_semantic:
    "Suche nach Bedeutung für von außen verbundene Agenten. Die Anfrage eines solchen Agenten geht versiegelt an den internen Server, wird wie jede Suche in sein Protokoll geschrieben und als Text der offenen Klasse an das Embedding-Modell gesendet und, wenn ein Reranker eingerichtet ist, an diesen zusammen mit den Passagen der offenen Einträge, die er ordnet; der externe Server erhält nur Kennungen von Einträgen und Bewertungen zurück. Aus – die Suche von außen läuft nach Wörtern. Schreiben von außen ist dafür nicht nötig",
  meeting_statuses:
    "Teilnehmerstatus für von außen verbundene Agenten: Eine hochgeladene Besprechung oder eine Prüfung mit check_only sagt zu jedem genannten Teilnehmer, ob er eine Person des Gedächtnisses ist (resolved), nur im Verzeichnis steht (in_directory) oder nicht gefunden wurde (not_found). Bis zu 300 Teilnehmer pro Person und Tag. Aus — ein Agent außen erhält die Namen wie geschrieben. Ändert ein Administrator mit einer persönlichen Sitzung",
});
