// German labels and option titles; missing overlay text falls back to the English table.
import type { SettingLabelText } from "../../lib/setting-labels";

export const SETTING_LABELS_OVERLAY: Readonly<Record<string, SettingLabelText>> = {
  "models.gateway_base_url": {
    "label": "Adresse des Modell-Gateways"
  },
  "models.gateway_api_key": {
    "label": "Schlüssel des Gedächtnisses am Modell-Gateway"
  },
  "models.llm_model": {
    "label": "Modell für die Verarbeitung von Einträgen"
  },
  "models.wire_fragment": {
    "label": "Parameter der Modellanfrage"
  },
  "models.timeout_sec": {
    "label": "Zeitlimit für die Antwort des Modells, Sekunden"
  },
  "models.repair_retries": {
    "label": "Wiederholungen bei fehlerhafter Modellantwort"
  },
  "models.schema_unsupported_keywords": {
    "label": "Schlüsselwörter des Antwortschemas, die für das Modell entfernt werden"
  },
  "models.t0_aliases": {
    "label": "Im Unternehmen betriebene Modelle (werden nicht gelesen: Der Zugriff steht in models.allow_closed und models.allow_open)"
  },
  "models.embeddings_provider": {
    "label": "Modell für die semantische Suche, Verbindung 1: API",
    "options": {
      "": "nicht gewählt",
      "openai-compatible": "OpenAI-kompatibel",
      "voyage": "Voyage",
      "cohere": "Cohere",
      "gemini": "Gemini",
      "none": "ausgeschaltet"
    }
  },
  "models.embeddings_base_url": {
    "label": "Modell für die semantische Suche, Verbindung 1: Adresse"
  },
  "models.embeddings_api_key": {
    "label": "Modell für die semantische Suche, Verbindung 1: Schlüssel"
  },
  "models.embeddings_model": {
    "label": "Modell für die semantische Suche, Verbindung 1: Modellname"
  },
  "models.embeddings_params": {
    "label": "Modell für die semantische Suche, Verbindung 1: abweichende Profileinstellungen"
  },
  "models.embeddings_b_provider": {
    "label": "Modell für die semantische Suche, Verbindung 2: API",
    "options": {
      "": "nicht gewählt",
      "openai-compatible": "OpenAI-kompatibel",
      "voyage": "Voyage",
      "cohere": "Cohere",
      "gemini": "Gemini",
      "none": "ausgeschaltet"
    }
  },
  "models.embeddings_b_base_url": {
    "label": "Modell für die semantische Suche, Verbindung 2: Adresse"
  },
  "models.embeddings_b_api_key": {
    "label": "Modell für die semantische Suche, Verbindung 2: Schlüssel"
  },
  "models.embeddings_b_model": {
    "label": "Modell für die semantische Suche, Verbindung 2: Modellname"
  },
  "models.embeddings_b_params": {
    "label": "Modell für die semantische Suche, Verbindung 2: abweichende Profileinstellungen"
  },
  "models.chat_provider": {
    "label": "Chat-Modell: Anbieter",
    "options": {
      "": "Plattform-Gateway (ältere Schlüssel)",
      "openai-compatible": "OpenAI-kompatible API",
      "anthropic": "Anthropic",
      "gemini": "Gemini",
      "none": "Aus"
    }
  },
  "models.chat_base_url": {
    "label": "Chat-Modell: Basisadresse"
  },
  "models.chat_api_key": {
    "label": "Chat-Modell: API-Schlüssel"
  },
  "models.chat_model": {
    "label": "Chat-Modell: Modellname"
  },
  "models.chat_params": {
    "label": "Chat-Modell: Voreinstellung und Fähigkeiten"
  },
  "models.rerank_provider": {
    "label": "Reranking: Anbieter",
    "options": {
      "": "Plattform-Gateway (ältere Schlüssel)",
      "cohere": "Cohere-kompatible API",
      "voyage": "Voyage",
      "jina": "Jina",
      "tei": "Text Embeddings Inference",
      "openrouter": "OpenRouter",
      "none": "Aus"
    }
  },
  "models.rerank_base_url": {
    "label": "Reranking: Basisadresse"
  },
  "models.rerank_api_key": {
    "label": "Reranking: API-Schlüssel"
  },
  "models.rerank_model": {
    "label": "Reranking: Modellname"
  },
  "models.rerank_params": {
    "label": "Reranking: Voreinstellung und Fähigkeiten"
  },
  "models.allow_closed": {
    "label": "Modelle, die geschlossene Einträge erhalten dürfen"
  },
  "models.allow_open": {
    "label": "Modelle, die nur offene Einträge erhalten dürfen"
  },
  "models.health_strict": {
    "label": "Strenge Zustandsprüfung des Modells"
  },
  "models.audit_calls": {
    "label": "Audit der Modellaufrufe",
    "options": {
      "hourly": "Ein Ereignis pro Stunde",
      "each": "Jeder Aufruf"
    }
  },
  "models.prices": {
    "label": "Modellpreise"
  },
  "models.usage_retention_days": {
    "label": "Modellnutzung aufbewahren, Tage"
  },
  "models.budget": {
    "label": "Budget für Modelle"
  },
  "retrieval.embeddings_model": {
    "label": "Modell für die semantische Suche"
  },
  "retrieval.rerank_model": {
    "label": "Modell für das Reranking der Suche"
  },
  "retrieval.batch": {
    "label": "Textabschnitte pro Embedding-Anfrage"
  },
  "retrieval.max_tokens": {
    "label": "Maximale Länge eines Textabschnitts für Embeddings, Token"
  },
  "retrieval.rerank_top": {
    "label": "Kandidaten für das Reranking"
  },
  "retrieval.retry_429_sec": {
    "label": "Wartezeit bei ausgelastetem Embedding-Modell, Sekunden"
  },
  "retrieval.tuning": {
    "label": "Feinabstimmung der Suche: Anzahl der Kandidaten, Gewichte der Zusammenführung, Parameter des Vektorindex"
  },
  "retrieval.reembed": {
    "label": "Neuberechnung der Embeddings: Stapel, Größe eines Laufs, Durchlauf, automatische Umschaltung, Tage für den Rückgang"
  },
  "retrieval.query_cache": {
    "label": "Cache für Abfragevektoren: maximale Einträge und Lebensdauer in Sekunden"
  },
  "storage.s3_endpoint": {
    "label": "Adresse des Dateispeichers"
  },
  "storage.s3_endpoint_closed": {
    "label": "Adresse des Speichers für geschlossene Dateien"
  },
  "storage.s3_region": {
    "label": "Region des Speichers"
  },
  "storage.bucket_open": {
    "label": "Bucket für offene Dateien"
  },
  "storage.bucket_closed": {
    "label": "Bucket für geschlossene Dateien"
  },
  "storage.access_key_open": {
    "label": "Zugriffsschlüssel für den Bucket der offenen Dateien"
  },
  "storage.secret_key_open": {
    "label": "Geheimer Schlüssel für den Bucket der offenen Dateien"
  },
  "storage.access_key_closed": {
    "label": "Zugriffsschlüssel für den Bucket der geschlossenen Dateien"
  },
  "storage.secret_key_closed": {
    "label": "Geheimer Schlüssel für den Bucket der geschlossenen Dateien"
  },
  "storage.inbox_prefix": {
    "label": "Ordner für eingehende Dokumente im Speicher"
  },
  "storage.backup_retention_days": {
    "label": "Aufbewahrung der Serversicherungen, Tage"
  },
  "integrations.converter_url": {
    "label": "Adresse des Dokumentkonverters"
  },
  "integrations.converter_login": {
    "label": "Benutzername des Konverters"
  },
  "integrations.converter_password": {
    "label": "Passwort des Konverters"
  },
  "integrations.converter_profile": {
    "label": "Modus des Konverters",
    "options": {
      "fast-extraction": "Schnell"
    }
  },
  "integrations.converter_classification": {
    "label": "Dokumentklassifizierung für den Konverter"
  },
  "integrations.converter_timeout_sec": {
    "label": "Zeitlimit für die Dokumentverarbeitung, Sekunden"
  },
  "integrations.converter_poll_sec": {
    "label": "Abfrageintervall des Konverters, Sekunden"
  },
  "integrations.converter_request_timeout_sec": {
    "label": "Zeitlimit für die Antwort des Konverters, Sekunden"
  },
  "integrations.converter_result_max_bytes": {
    "label": "Maximale Textantwort des Konverters, Byte"
  },
  "integrations.converter_text_max_bytes": {
    "label": "Maximaler Dokumenttext vom Konverter, Byte"
  },
  "integrations.converter_max_reruns": {
    "label": "Wiederholte Verarbeitung von Dokumenten nach Fehlern des Konverters"
  },
  "integrations.converter_window": {
    "label": "Gleichzeitig vom Konverter verarbeitete Dokumente"
  },
  "integrations.converter_run_deadline_hours": {
    "label": "Maximale Dauer einer Umwandlung, Stunden"
  },
  "integrations.converter_accepted_suspect_min": {
    "label": "Minuten, nach denen ein nicht gestartetes Dokument als hängend gilt"
  },
  "integrations.converter_accepted_rerun_min": {
    "label": "Minuten bis zum erneuten Senden eines hängenden Dokuments"
  },
  "integrations.converter_ocr_rerun_delay_min": {
    "label": "Minuten bis zur Wiederholung nicht erkannter Seiten"
  },
  "integrations.converter_doc_error_max": {
    "label": "Wiederholungen für ein Dokument, das der Konverter nicht zurückgeben kann"
  },
  "integrations.converter_patience_hours": {
    "label": "Wartezeit auf einen nicht erreichbaren Konverter, Stunden (0 – unbegrenzt)"
  },
  "integrations.converter_dedup": {
    "label": "Erneutes Senden derselben Datei an den Konverter",
    "options": {
      "document": "Vorhandene Übermittlung mit demselben Inhalt suchen",
      "off": "Jedes Mal neu senden"
    }
  },
  "integrations.converter_formats": {
    "label": "Dokumentformate für die Textumwandlung"
  },
  "integrations.converter_office_test_hook": {
    "label": "Office-Dokumente von Testkonten – nur für Tests"
  },
  "integrations.connectors_enabled": {
    "label": "Connectors laufen"
  },
  "integrations.webhooks_enabled": {
    "label": "Webhooks von Connectors annehmen"
  },
  "integrations.webhooks_shared_secret_enabled": {
    "label": "Bearer-Push-Token statt Signatur akzeptieren"
  },
  "integrations.webhooks_max_body_mb": {
    "label": "Größte Webhook-Anfrage, MiB"
  },
  "integrations.webhooks_tolerance_sec": {
    "label": "Zulässige Zeitabweichung signierter Webhooks, Sekunden"
  },
  "integrations.connectors_packs": {
    "label": "Optionale Connector-Pakete"
  },
  "integrations.connectors_private_networks": {
    "label": "Private Netze, die Connectors erreichen dürfen"
  },
  "integrations.connectors_folder_roots": {
    "label": "Verzeichnisse, die Ordner-Connectors lesen dürfen"
  },
  "integrations.connectors_daily_items": {
    "label": "Elemente pro Tag und Connector"
  },
  "integrations.connectors_daily_mb": {
    "label": "Daten pro Tag und Connector, MiB"
  },
  "integrations.connectors_max_failures": {
    "label": "Fehlgeschlagene Läufe, bevor ein Connector stoppt"
  },
  "integrations.connectors_sync_concurrency": {
    "label": "Gleichzeitige Läufe von Connectors"
  },
  "integrations.zoom_client_id": {
    "label": "Zoom-Anwendung: Client-ID"
  },
  "integrations.zoom_client_secret": {
    "label": "Zoom-Anwendung: Client-Geheimnis"
  },
  "integrations.google_client_id": {
    "label": "Google-OAuth-Client: Client-ID"
  },
  "integrations.google_client_secret": {
    "label": "Google-OAuth-Client: Client-Geheimnis"
  },
  "processing.night_window": {
    "label": "Nachtfenster der Verarbeitung"
  },
  "processing.chunk": {
    "label": "Aufteilung des Textes"
  },
  "processing.budgets": {
    "label": "Textbudgets für das Modell"
  },
  "processing.events": {
    "label": "Entscheidungen und Aufgaben aus Besprechungen extrahieren"
  },
  "processing.concurrency": {
    "label": "Gleichzeitige Modellanfragen"
  },
  "processing.llm_gate": {
    "label": "Schutz vor zu vielen Modellanfragen"
  },
  "processing.llm_retry": {
    "label": "Wiederholungen bei Zeitlimit des Modells"
  },
  "processing.retries": {
    "label": "Wiederholungen von Aufträgen"
  },
  "processing.daytime_token_cap": {
    "label": "Limit der Verarbeitung am Tag, Token"
  },
  "processing.documents_lane": {
    "label": "Wann hochgeladene Dokumente verarbeitet werden",
    "options": {
      "now": "Sofort nach dem Hochladen",
      "night": "Im Nachtfenster"
    }
  },
  "processing.nighttime_token_cap": {
    "label": "Nachtlimit des Modells, Token pro Nacht"
  },
  "processing.entity_linking": {
    "label": "Verknüpfung mit Unternehmen und Geschäften"
  },
  "processing.prompts": {
    "label": "Versionen der Prompts"
  },
  "processing.backfill_per_night": {
    "label": "Pro Nacht neu berechnete Einträge"
  },
  "processing.profiles_sync_at": {
    "label": "Uhrzeit für den Aufbau der Profile von Kolleginnen und Kollegen"
  },
  "processing.report_at": {
    "label": "Uhrzeit des Morgenberichts"
  },
  "processing.class_move_fault": {
    "label": "Fehler beim Klassenwechsel eines Eintrags – nur für Tests"
  },
  "processing.links_test_hook": {
    "label": "Verknüpfungen für Testkonten – nur für Tests"
  },
  "processing.llm_fault": {
    "label": "Ausfall des Modells – nur für Tests"
  },
  "processing.open_check_fault": {
    "label": "Ausfall der Freigabeprüfung – nur für Tests"
  },
  "processing.conversion_fault": {
    "label": "Fehler bei der Umwandlung – nur für Tests"
  },
  "processing.disk_guard_fault": {
    "label": "Wenig Speicherplatz – nur für Tests"
  },
  "processing.rebuild_disk": {
    "label": "Prüfung des freien Speicherplatzes vor dem Neuaufbau der Suchdaten"
  },
  "processing.scheduler_interval_sec": {
    "label": "Intervall der Verarbeitung, Sekunden"
  },
  "processing.reclaim_running_on_start": {
    "label": "Unterbrochene Verarbeitung beim Start fortsetzen"
  },
  "processing.converter_holds": {
    "label": "Pause der Dokumentumwandlung",
    "options": {
      "": "Keine Pause",
      "new": "Neue Dokumente warten",
      "all": "Gesamte Verarbeitung pausieren"
    }
  },
  "oauth.enabled": {
    "label": "Anmeldung von Agenten mit Unternehmenskonten"
  },
  "oauth.issuer": {
    "label": "Adresse des Identitätsanbieters für Agenten (issuer)"
  },
  "oauth.resource_url": {
    "label": "Adresse des Gedächtnisses für Agenten (resource)"
  },
  "oauth.ca_cert": {
    "label": "Stammzertifikat des Identitätsanbieters (PEM)"
  },
  "oauth.allowed_clients": {
    "label": "Zulässige Programme"
  },
  "oauth.scope": {
    "label": "Erforderlicher Zugriffsbereich (Scope)"
  },
  "oauth.timeout_sec": {
    "label": "Zeitlimit des Identitätsanbieters, Sekunden"
  },
  "oauth.connection_days": {
    "label": "Lebensdauer der Agentenverbindung, Tage"
  },
  "agent_auth.mode": {
    "label": "Wer Agenten über den Browser anmeldet",
    "options": {
      "external": "Identitätsanbieter des Unternehmens (Abschnitt „Agent-Anmeldung (OAuth)“)",
      "builtin": "Das Gedächtnis selbst: Anmeldung der Kolleginnen und Kollegen am Arbeitsplatz",
      "off": "Niemand: nur persönliche Schlüssel"
    }
  },
  "agent_auth.clients": {
    "label": "Vorregistrierte Programme (Client-IDs und Rücksprung-URLs)"
  },
  "agent_auth.cimd_hosts": {
    "label": "Quellen für Identitätsdokumente von Programmen (Host und Pfadpräfix)"
  },
  "agent_auth.cimd_any_https": {
    "label": "Identitätsdokumente von Programmen von jeder HTTPS-Adresse akzeptieren"
  },
  "agent_auth.dcr_enabled": {
    "label": "Automatische Registrierung von Programmen (DCR)"
  },
  "agent_auth.dcr_limits": {
    "label": "Limits der automatischen Registrierung (per_day_trusted – Tageskontingent für Austrittsnetze von Cloud-Programmen)"
  },
  "agent_auth.dcr_trusted_egress": {
    "label": "Austrittsnetze von Cloud-Programmen (CIDR): gemeinsames Tageskontingent per_day_trusted statt Limit pro Netz"
  },
  "agent_auth.connection_days": {
    "label": "Lebensdauer der Agentenverbindung bei integrierter Anmeldung, Tage"
  },
  "agent_auth.idle_days": {
    "label": "Tage ohne Aktivität, bevor ein Agent getrennt wird"
  },
  "limits.personal_per_minute": {
    "label": "Anfragen pro Minute und persönlichem Schlüssel"
  },
  "limits.process_now_per_hour": {
    "label": "Anfragen „Jetzt verarbeiten“ pro Stunde und Person"
  },
  "limits.directory_cache_sec": {
    "label": "Lebensdauer des Caches für Antworten des Verzeichnisses, Sekunden"
  },
  "limits.personal_keys_max": {
    "label": "Persönliche Schlüssel pro Person"
  },
  "limits.projects_per_person": {
    "label": "Bereiche, die eine Person anlegen kann"
  },
  "limits.service_key_multiplier": {
    "label": "Multiplikator des Anfragelimits für Dienstschlüssel"
  },
  "limits.upload_max_bytes": {
    "label": "Maximale Größe eines Uploads, Byte"
  },
  "limits.upload_daily": {
    "label": "Uploads pro Person und Tag: Dateien und MiB"
  },
  "limits.remember_max_tokens": {
    "label": "Maximale Länge eines Eintrags von einem Agenten, Token"
  },
  "limits.read_default_tokens": {
    "label": "Standardmenge Text für einen Agenten, Token"
  },
  "limits.read_max_tokens": {
    "label": "Maximaler Text pro Lesevorgang, Token"
  },
  "limits.plan_max_items": {
    "label": "Maximale Einträge in einem Plan für Sammeländerungen"
  },
  "limits.preauth": {
    "label": "Anfragelimits vor der Prüfung des Schlüssels"
  },
  "search.domains": {
    "label": "Themenwörterbuch (Fachgebiet-Tags)"
  },
  "search.boosts": {
    "label": "Anpassungen der Rangfolge"
  },
  "search.current_space_boost": {
    "label": "Vorrang des aktuellen Bereichs"
  },
  "search.max_per_parent": {
    "label": "Kandidaten-Abschnitte aus einem Eintrag"
  },
  "search.snippet_window": {
    "label": "Textausschnitt",
    "options": {
      "density": "wo die Suchwörter am dichtesten stehen",
      "first": "beim frühesten Suchwort"
    }
  },
  "search.fts_configs": {
    "label": "Sprachen der Stichwortsuche (Konfigurationen der Textsuche)"
  },
  "search.org_unreviewed_factor": {
    "label": "Abschlag in der Rangfolge für nicht durchgesehene Einträge in Unternehmenswissen"
  },
  "search.derivation_order_enabled": {
    "label": "Nacherzählungen in der Suche direkt nach ihrer Quelle zeigen"
  },
  "search.derivation_factor": {
    "label": "Faktor der Rangfolge für Nacherzählungen (0,1 bis 1)"
  },
  "access.origin_allowlist": {
    "label": "Zulässige Websites für Browser-Agenten (Origin)"
  },
  "access.t1_providers": {
    "label": "Vertrauenswürdige externe Anbieter"
  },
  "access.original_link_ttl_sec": {
    "label": "Lebensdauer des Links zur Originaldatei, Sekunden"
  },
  "access.link_signing_key": {
    "label": "Signaturschlüssel für Links"
  },
  "access.public_base_url": {
    "label": "Adresse des Gedächtnisses im Firmennetz"
  },
  "access.cloud_agent_base_url": {
    "label": "Adresse des Gedächtnisses für Cloud-Agenten"
  },
  "access.org_spaces_auto_create": {
    "label": "Abteilungsbereiche anlegen"
  },
  "access.obo_external_identities": {
    "label": "Anfragen im Auftrag von Personen von externen Identitäten akzeptieren"
  },
  "access.acl_stale_days": {
    "label": "Tage, bis Zugriffsinformationen veralten"
  },
  "access.obo_denial_pause": {
    "label": "Pause eines Schlüssels nach wiederholten Ablehnungen im Auftrag von Personen"
  },
  "access.trash_days": {
    "label": "Aufbewahrung im Papierkorb, Tage"
  },
  "access.workplace_peers": {
    "label": "Server des Arbeitsplatzes"
  },
  "access.test_sessions": {
    "label": "Testsitzungen – nur für Tests"
  },
  "access.author_rule": {
    "label": "Wenn die Suche einen Eintrag für seine verfassende Person findet",
    "options": {
      "legacy": "Wenn die verfassende Person den Bereich lesen kann",
      "always": "Immer, in Suche und Listen"
    }
  },
  "access.personal_upload_default": {
    "label": "Voreinstellung für neue Einträge im persönlichen Bereich",
    "options": {
      "closed": "vor Agenten verborgen",
      "open": "für Agenten sichtbar nach der Prüfung auf Geheimnisse"
    }
  },
  "access.personal_upload_default_choice": {
    "label": "Personen wählen ihre eigene Voreinstellung für neue persönliche Einträge"
  },
  "access.bulk_open": {
    "label": "Sammelaktion „Agenten zeigen“ am Arbeitsplatz"
  },
  "access.trusted_proxies": {
    "label": "Vertrauenswürdige Proxys"
  },
  "access.external_hosts": {
    "label": "Hostnamen externer Agenten"
  },
  "access.agent_hosts": {
    "label": "Hostnamen der Agenten"
  },
  "access.internal_networks": {
    "label": "Interne Netze des Unternehmens"
  },
  "access.system_key_networks": {
    "label": "Netze, die den Systemschlüssel verwenden dürfen"
  },
  "access.obo_service_keys": {
    "label": "Schlüssel für Dienste ausstellen, die im Auftrag von Personen handeln"
  },
  "access.require_department_code": {
    "label": "Abteilungskürzel in der Organisationstabelle verlangen"
  },
  "access.dismissed_personal": {
    "label": "Persönlicher Bereich ausgeschiedener Personen",
    "options": {
      "keep": "Unbegrenzt behalten",
      "delete": "Nach der Aufbewahrungsfrist löschen: Ab dem nächsten Lauf werden die persönlichen Bereiche aller gelöscht, deren Ausscheiden das Limit überschreitet"
    }
  },
  "access.dismissed_meetings": {
    "label": "Besprechungen ausgeschiedener Personen",
    "options": {
      "transfer": "An die verwahrende Person übergeben, die zur Besprechungsleitung wird",
      "wait": "Bei der ausgeschiedenen Person lassen; bereits übergebene Besprechungen zurückgeben"
    }
  },
  "access.dismissed_custody_after_days": {
    "label": "Tage nach dem Ausscheiden, bis die verwahrende Person Besprechungen und Zugriff erhält"
  },
  "access.dismissed_custody_test": {
    "label": "Zugriff der verwahrenden Person und Übergabe von Besprechungen für Testkonten – nur in der Testumgebung"
  },
  "access.dismissed_retention_days": {
    "label": "Tage bis zum Löschen des persönlichen Bereichs eines Testkontos"
  },
  "access.dismissed_custody": {
    "label": "Was die verwahrende Person im persönlichen Bereich einer ausgeschiedenen Person lesen kann",
    "options": {
      "all": "Alle Einträge; geschlossene Einträge erfordern eine Bestätigung und ein Ereignis im Audit-Protokoll",
      "open": "Nur offene Einträge; von geschlossenen Einträgen wird nur die Anzahl gezeigt",
      "off": "Nichts: Der persönliche Bereich bleibt erhalten, aber niemand kann ihn lesen"
    }
  },
  "access.mass_deactivation_share": {
    "label": "Schwelle für die Bestätigung eines vollständigen Imports der Organisationstabelle, Anteil"
  },
  "access.space_invite_days": {
    "label": "Gültigkeit einer Einladung in ein Projekt, Tage"
  },
  "access.test_leftovers_scope": {
    "label": "Wo Einträge ausgeschalteter Testkonten gelöscht werden",
    "options": {
      "off": "Nirgends",
      "org": "Nur in Unternehmenswissen",
      "all": "In allen ihren Bereichen"
    }
  },
  "access.test_leftovers_grace_minutes": {
    "label": "Übergangsfrist vor dem Löschen von Testeinträgen, Minuten"
  },
  "access.test_purge": {
    "label": "Ausgeschaltete Testdaten endgültig löschen",
    "options": {
      "off": "Nein",
      "auto": "Ja, stündlich"
    }
  },
  "access.test_purge_after_hours": {
    "label": "Stunden bis zum endgültigen Löschen von Testdaten"
  },
  "access.test_purge_max": {
    "label": "Maximale Objekte einer Art pro Lauf"
  },
  "access.plan_agent_max_items": {
    "label": "Schritte eines Änderungsplans, die ein Agent ohne Person anwenden kann"
  },
  "access.plan_ttl_minutes": {
    "label": "Gültigkeit eines Plans für Sammeländerungen, Minuten"
  },
  "access.promote_confirmation": {
    "label": "Wer das Verschieben durch einen Agenten in einen gemeinsamen Bereich bestätigt",
    "options": {
      "human": "Eine Person am Arbeitsplatz",
      "off": "Niemand: Der Agent verschiebt sofort"
    }
  },
  "access.promote_confirmation_ttl_hours": {
    "label": "Wie lange eine Verschiebeanfrage eines Agenten wartet, Stunden"
  },
  "access.agent_member_add": {
    "label": "Wer Mitglieder zu einem Bereich hinzufügt",
    "options": {
      "workplace": "Nur die verantwortliche Person am Arbeitsplatz",
      "allow": "Auch der Agent der verantwortlichen Person"
    }
  },
  "access.correct_non_participant": {
    "label": "Korrekturen von Personen mit Leserechten",
    "options": {
      "proposed": "Vorschlagen: Die verfassende oder verantwortliche Person bestätigt",
      "deny": "Ablehnen"
    }
  },
  "access.org_review_enabled": {
    "label": "Durchsicht von Unternehmenswissen durch die Kuration"
  },
  "access.org_review_days": {
    "label": "Tage, bis nicht durchgesehene Einträge in die Warteschlange zurückkehren"
  },
  "access.org_review_queue_limit": {
    "label": "Einträge pro Seite der Durchsicht Unternehmenswissen"
  },
  "access.org_review_community_teams": {
    "label": "Abteilungen, die für die Bestätigung durch das Kollegium nötig sind"
  },
  "access.org_review_digest": {
    "label": "Wöchentliche E-Mail an die Kuration"
  },
  "access.morning_note": {
    "label": "Persönliche Morgennotiz per E-Mail"
  },
  "access.profile_enabled": {
    "label": "Arbeitsprofile von Kolleginnen und Kollegen"
  },
  "access.profile": {
    "label": "Limits der Arbeitsprofile"
  },
  "access.space_guide_enabled": {
    "label": "Leitfaden „Wie wir arbeiten“"
  },
  "access.space_guide": {
    "label": "Limit des Leitfadens „Wie wir arbeiten“"
  },
  "access.export_space_enabled": {
    "label": "Export eines Bereichs vom Arbeitsplatz"
  },
  "access.export_space_role": {
    "label": "Wer einen Team- oder Projektbereich exportieren darf"
  },
  "limits.export_daily": {
    "label": "Bereichsexporte pro Person in 24 Stunden"
  },
  "access.instruction_marking": {
    "label": "Kennzeichnung anweisungsähnlicher Zeilen für Agenten",
    "options": {
      "inline": "Serverzeile und Zeilenpräfix",
      "notice": "Nur Serverzeile",
      "off": "Aus"
    }
  },
  "access.mcp_output_schemas": {
    "label": "Ausgabeschemas der Agenten-Werkzeuge",
    "options": {
      "open": "Tolerant gegenüber Aktualisierungen",
      "strict": "Streng, wie im Vertrag",
      "none": "Nicht gesendet"
    }
  },
  "access.mcp_tools_profile": {
    "label": "Werkzeuge, die Agenten aufgelistet werden",
    "options": {
      "core": "Kernwerkzeuge und zwei Dispatcher",
      "full": "Alle Werkzeuge"
    }
  },
  "access.mcp_response_detail": {
    "label": "Detailgrad der strukturierten Antworten an Agenten",
    "options": {
      "lean": "Schlank: ohne Dienstfelder",
      "full": "Vollständig, wie REST sie liefert"
    }
  },
  "onboarding.readme_templates_enabled": {
    "label": "Beschreibungen von Bereichen aus Vorlagen"
  },
  "onboarding.space_overview_enabled": {
    "label": "Übersicht über den Bereich"
  },
  "onboarding.addable_enabled": {
    "label": "Vorschlagen, eigene Besprechungen zu einem Projekt hinzuzufügen"
  },
  "meetings.consent_version": {
    "label": "Version des Einwilligungstextes"
  },
  "meetings.consent_text": {
    "label": "Einwilligungstext für Teilnehmende"
  },
  "meetings.upload_ticket_ttl_sec": {
    "label": "Lebensdauer des Upload-Links für Besprechungen, Sekunden"
  },
  "meetings.upload_max_mb": {
    "label": "Maximale Größe eines Transkripts, MB"
  },
  "meetings.notify_participants": {
    "label": "Teilnehmende per E-Mail über die Besprechung informieren"
  },
  "open_check.enabled": {
    "label": "Freigabeprüfung für Einträge"
  },
  "open_check.disabled_rules": {
    "label": "Ausgeschaltete Regeln"
  },
  "open_check.packs": {
    "label": "Regelpakete"
  },
  "open_check.extra_rules": {
    "label": "Eigene Muster"
  },
  "open_check.nda_customers": {
    "label": "Kundenunternehmen mit NDA"
  },
  "open_check.timeout_sec": {
    "label": "Zeitlimit der Prüfung pro Eintrag, Sekunden"
  },
  "open_check.despite_enabled": {
    "label": "Für Agenten freigeben: eingeschaltet"
  },
  "open_check.despite_projects": {
    "label": "Für Agenten freigeben in Teams und Projekten"
  },
  "open_check.despite_scans_text": {
    "label": "Scans nur als Text"
  },
  "security.mode": {
    "label": "Sicherheitsmodus",
    "options": {
      "basic": "Standard – keine Gegenzeichnung durch Personen",
      "advanced": "Gehärtet – Gegenzeichnungen und Sicherheitsschlüssel"
    }
  },
  "security.downgrade_delay_hours": {
    "label": "Wartezeit vor der Rückkehr zum Standardmodus, Stunden"
  },
  "admin.webauthn_aaguids": {
    "label": "Modelle gerätegebundener Sicherheitsschlüssel (AAGUID)"
  },
  "open_check.recheck_on_nda_change": {
    "label": "Offene Einträge erneut prüfen, wenn die NDA-Liste wächst"
  },
  "open_check.recheck_batch": {
    "label": "Einträge pro Schritt der erneuten Prüfung"
  },
  "observability.otlp_endpoint": {
    "label": "Adresse für die Erfassung von Metriken (OTLP)"
  },
  "observability.log_level": {
    "label": "Ausführlichkeit des Protokolls"
  },
  "observability.outcomes": {
    "label": "Ergebnisse der Suche"
  },
  "observability.audit_open_reads": {
    "label": "Audit offener Lesezugriffe bei Ausfall des Protokolls",
    "options": {
      "spool": "Ereignis im Ausgang behalten und weiter bedienen",
      "strict": "Ablehnen, wenn das Ereignis verloren geht"
    }
  },
  "locale.mcp_language": {
    "label": "Sprache der MCP-Werkzeuge für Agenten",
    "options": {
      "en": "Englisch",
      "ru": "Russisch"
    }
  },
  "locale.language": {
    "label": "Sprache der Installation",
    "options": {
      "en": "Englisch",
      "ru": "Russisch",
      "de": "Deutsch",
      "es": "Spanisch",
      "fr": "Französisch"
    }
  },
  "locale.languages": {
    "label": "Angebotene Oberflächensprachen"
  },
  "locale.timezone": {
    "label": "Zeitzone der Installation"
  },
  "locale.legacy_charset": {
    "label": "Ältere Textkodierung",
    "options": {
      "windows-1250": "windows-1250",
      "windows-1251": "windows-1251",
      "windows-1252": "windows-1252",
      "windows-1253": "windows-1253",
      "windows-1254": "windows-1254",
      "windows-1255": "windows-1255",
      "windows-1256": "windows-1256",
      "windows-1257": "windows-1257",
      "windows-1258": "windows-1258"
    }
  },
  "locale.product_name": {
    "label": "Name des Systems"
  },
  "admin.sso_login_enabled": {
    "label": "Anmeldung der Administration über den Identitätsanbieter"
  },
  "admin.oidc_client_id": {
    "label": "Client des Identitätsanbieters für die Admin-Konsole"
  },
  "admin.oidc_client_secret": {
    "label": "Client-Geheimnis des Identitätsanbieters für die Admin-Konsole"
  },
  "admin.oidc_redirect_uri": {
    "label": "Rücksprung-URL der Admin-Konsole"
  },
  "admin.ad_admin_group": {
    "label": "AD-Gruppe der Administration (optional)"
  },
  "admin.oidc_username_form": {
    "label": "Format des Benutzernamens der Administration beim Identitätsanbieter",
    "options": {
      "any": "Kurzer Benutzername oder vollständiger UPN",
      "account": "Nur kurzer Benutzername (sAMAccountName)",
      "upn": "Nur vollständiger UPN mit Domain"
    }
  },
  "admin.networks": {
    "label": "Netze, aus denen die Admin-Konsole geöffnet werden darf"
  },
  "admin.webauthn_rp_id": {
    "label": "Name der Admin-Konsole für Sicherheitsschlüssel (RP ID)"
  },
  "admin.webauthn_origins": {
    "label": "Origins der Admin-Konsole"
  },
  "admin.webauthn_uv": {
    "label": "Nutzerverifizierung am Sicherheitsschlüssel",
    "options": {
      "required": "Erforderlich (PIN oder Fingerabdruck)",
      "preferred": "Bevorzugt"
    }
  },
  "admin.webauthn_required": {
    "label": "Sicherheitsschlüssel für die Anmeldung verlangen"
  },
  "admin.webauthn_min_keys": {
    "label": "Mindestzahl an Sicherheitsschlüsseln pro Administrationskonto"
  },
  "admin.stepup_max_min": {
    "label": "Höchstalter einer Berührung für Signaturen, Minuten"
  },
  "admin.session_max_min": {
    "label": "Lebensdauer der Sitzung der Administration, Minuten (höchstens 60 im gehärteten Modus)"
  },
  "admin.session_idle_min": {
    "label": "Zeitlimit bei Inaktivität der Administration, Minuten (höchstens 15 im gehärteten Modus)"
  },
  "admin.tool_sessions": {
    "label": "Werkzeugsitzungen"
  },
  "admin.tool_session_max_min": {
    "label": "Lebensdauer einer Werkzeugsitzung, Minuten"
  },
  "admin.second_signature": {
    "label": "Gegenzeichnung (vom Sicherheitsmodus festgelegt)",
    "options": {
      "off": "Aus – im Standardmodus ignoriert",
      "on": "An – im gehärteten Modus immer"
    }
  },
  "admin.second_signature_ttl_hours": {
    "label": "Gültigkeit einer Anfrage auf Gegenzeichnung, Stunden"
  },
  "admin.system_key_admin": {
    "label": "Zugriff des Systemschlüssels auf die Admin-API"
  },
  "admin.local_login": {
    "label": "Anmeldung als admin@local",
    "options": {
      "open": "Offen",
      "breakglass": "Nur Notfallzugriff",
      "off": "Geschlossen"
    }
  },
  "admin.local_totp_required": {
    "label": "Zweiter Faktor für lokale Admin-Konten erforderlich"
  },
  "access.local_totp_required": {
    "label": "Code aus der Authenticator-App bei der Anmeldung am Arbeitsplatz mit E-Mail und Passwort erforderlich"
  },
  "admin.auditor_key_access": {
    "label": "Zugriff des Sicherheitsaudits auf das Audit-Protokoll mit einem Agentenschlüssel"
  },
  "admin.service_keys_by_fingerprint": {
    "label": "Dienstschlüssel nur per Fingerabdruck"
  },
  "admin.breakglass_max_hours": {
    "label": "Notfallzugriff, Stunden"
  },
  "admin.bastion_cidrs": {
    "label": "Adressen der Bastion"
  },
  "admin.alert_recipients": {
    "label": "Empfänger der Warnmeldungen per E-Mail"
  },
  "admin.alert_digest_hour": {
    "label": "Stunde der Tagesübersicht"
  },
  "admin.audit_show_personal_titles": {
    "label": "Titel persönlicher Einträge im Audit-Protokoll"
  },
  "admin.search_quality_query_texts": {
    "label": "Häufige Suchen ohne Ergebnis"
  },
  "access.obo_read_consent": {
    "label": "Lesen im Auftrag von Personen",
    "options": {
      "legacy": "Ohne Einwilligung",
      "consent": "Nur mit Einwilligung der Person",
      "off": "Für alle aus"
    }
  },
  "access.obo_read_consent_days": {
    "label": "Gültigkeit der Einwilligung zum Lesen im Auftrag, Tage"
  },
  "access.obo_read_alert_people_day": {
    "label": "Warnmeldung: Lesezugriffe im Auftrag für so viele Personen pro Tag"
  },
  "observability.audit_ship_mode": {
    "label": "Audit-Protokoll extern weiterleiten",
    "options": {
      "off": "Aus",
      "file": "In Dateien (Testumgebung)",
      "syslog_tls": "Syslog über TLS"
    }
  },
  "observability.audit_ship_target": {
    "label": "Ziel der Weiterleitung des Audit-Protokolls"
  },
  "observability.audit_ship_batch": {
    "label": "Ereignisse des Audit-Protokolls pro Stapel"
  },
  "observability.audit_ship_interval_sec": {
    "label": "Intervall der Weiterleitung des Audit-Protokolls, Sekunden"
  },
  "observability.audit_ship_lag_sec": {
    "label": "Verzögerung beim Lesen des Audit-Protokolls, Sekunden"
  },
  "observability.audit_archive_mode": {
    "label": "Archiv des Audit-Protokolls",
    "options": {
      "off": "Aus: Das Protokoll behält jeden Monat",
      "export": "Alte Monate exportieren und im Protokoll behalten",
      "export_and_drop": "Alte Monate exportieren und dann aus dem Protokoll entfernen"
    }
  },
  "observability.audit_retention_months": {
    "label": "Monate, die das Audit-Protokoll vor dem Archiv behält"
  },
  "observability.audit_archive_keep_months": {
    "label": "Monate, die das Archiv einen Monat nach dem Protokoll behält (0 – für immer)"
  },
  "edge.export_enabled": {
    "label": "Offene Einträge an den Edge-Server senden"
  },
  "edge.deadman_theta_sec": {
    "label": "Sekunden ohne Kontakt, bevor der Edge-Server keine Daten mehr liefert"
  },
  "edge.revoke_lag_warn_sec": {
    "label": "Warnmeldung, wenn der Widerruf länger dauert als, s"
  },
  "edge.revoke_lag_alarm_sec": {
    "label": "Dringende Warnmeldung, wenn der Widerruf länger dauert als, s"
  },
  "edge.reconcile_light_min": {
    "label": "Abgleichintervall mit dem Edge-Server, Minuten"
  },
  "edge.reconcile_full_hour": {
    "label": "Stunde des nächtlichen Vollabgleichs"
  },
  "edge.projection_refresh_sec": {
    "label": "Intervall der vollständigen Aktualisierung der Berechtigungen am Edge-Server, s"
  },
  "edge.originals_max_mib": {
    "label": "Größte Originaldatei auf dem Edge-Server, MiB"
  },
  "edge.max_concurrent_per_connection": {
    "label": "Gleichzeitige Anfragen pro Verbindung"
  },
  "edge.connection_expiry_warn_days": {
    "label": "Tage vor Ablauf der Verbindung für die Warnmeldung"
  },
  "edge.bridge_url": {
    "label": "URL der Edge-Brücke"
  },
  "edge.ldap_require_ldaps": {
    "label": "Passwörter der externen Anmeldung nur über LDAPS prüfen"
  },
  "access.https_port": {
    "label": "HTTPS-Port des Gateways (0 – aus)"
  },
  "edge.quota_mode": {
    "label": "Kontingentmodus",
    "options": {
      "observe": "Beobachten",
      "enforce": "Durchsetzen"
    }
  },
  "edge.quota_daily": {
    "label": "Tageskontingente pro Person"
  },
  "edge.max_new_connections_alert_day": {
    "label": "Warnmeldung, wenn neue Verbindungen pro Person und Tag überschreiten"
  },
  "edge.geo_alert_enabled": {
    "label": "Warnmeldung bei einem neuen Netzpräfix für eine externe Verbindung"
  },
  "edge.probe_enabled": {
    "label": "Sonde der externen Adresse ist eingeschaltet"
  },
  "edge.probe_base_url": {
    "label": "URL der externen Sonde"
  },
  "edge.probe_connect_addr": {
    "label": "Externer Listener des gemeinsamen Proxys"
  },
  "edge.probe_inner_hosts": {
    "label": "Interne Hostnamen, die an der externen Adresse geprüft werden"
  },
  "edge.probe_interval_min": {
    "label": "Sondenintervall, Minuten"
  },
  "edge.synthetic_login_enabled": {
    "label": "Synthetische Anmeldung ist eingeschaltet"
  },
  "edge.synthetic_login_account": {
    "label": "Konto der synthetischen Anmeldung"
  },
  "edge.synthetic_login_interval_min": {
    "label": "Intervall der synthetischen Anmeldung, Minuten"
  },
  "edge.geoip_db_path": {
    "label": "Datei der Länder- und Netzdatenbank (reserviert)"
  },
  "admin.alert_work_hours": {
    "label": "Arbeitszeiten für Warnmeldungen nur tagsüber"
  },
  "admin.alert_cooldown_min": {
    "label": "Pause zwischen Wiederholungen derselben Warnmeldung, Minuten"
  },
  "edge.login_enabled": {
    "label": "Externe Anmeldung ist eingeschaltet"
  },
  "edge.login_groups": {
    "label": "AD-Gruppen, die den Zugriff einschalten dürfen"
  },
  "edge.deny_groups": {
    "label": "Gruppen ohne externe Anmeldung"
  },
  "edge.deny_admin_count": {
    "label": "Konten mit dem Flag adminCount verbieten"
  },
  "edge.decoy_guids": {
    "label": "Köderkonten (objectGUID)"
  },
  "edge.login_domain": {
    "label": "E-Mail-Domain für kurze Benutzernamen"
  },
  "edge.optin_first_confirm": {
    "label": "Erstaktivierung",
    "options": {
      "office_or_support": "Aus dem Büro oder mit Bestätigung durch den Support",
      "none": "Ohne Bestätigung"
    }
  },
  "edge.office_networks": {
    "label": "Büronetze (kein VPN)"
  },
  "edge.ad_lockout_threshold": {
    "label": "Sperrschwellenwert des AD"
  },
  "edge.ad_lockout_window_min": {
    "label": "Zeitfenster des Zählers für falsche Passwörter im AD, Minuten"
  },
  "edge.ad_pdc": {
    "label": "Primärer Domänencontroller (PDC-Emulator)"
  },
  "edge.ad_state_max_age_hours": {
    "label": "Höchstalter der AD-Informationen, Stunden"
  },
  "edge.ad_sweep_min": {
    "label": "Intervall der Verzeichniserkennung, Minuten"
  },
  "edge.ad_pso_visible": {
    "label": "Von der IT bestätigt: Passwortrichtlinien (PSO) sind sichtbar"
  },
  "edge.badpwd_reserve_min": {
    "label": "Für die interne Anmeldung reservierte Versuche"
  },
  "edge.password_failures_per_window": {
    "label": "Falsche externe Passwörter pro Zeitfenster"
  },
  "edge.password_window_min": {
    "label": "Zeitfenster des Budgets, Minuten"
  },
  "edge.password_failures_per_day": {
    "label": "Externe Fehlversuche pro Konto und Tag"
  },
  "edge.team_link_failures_per_hour": {
    "label": "Abgelehnte Anmeldungen pro Team-Link und Stunde"
  },
  "edge.team_link_failures_per_day": {
    "label": "Abgelehnte Anmeldungen pro Team-Link und Tag"
  },
  "edge.link_failures_before_freeze": {
    "label": "Falsche Passwörter pro persönlichem Link bis zum Einfrieren"
  },
  "edge.team_link_pause_min": {
    "label": "Automatische Pause eines Team-Links, Minuten"
  },
  "edge.personal_links": {
    "label": "Persönliche Anmeldelinks für Beschäftigte"
  },
  "edge.agents_admit_default": {
    "label": "Ohne Verzeichnis: Jedes aktive Konto ist von außen zugelassen"
  },
  "edge.agents_idle_days": {
    "label": "Ohne Verzeichnis: Der Zugang von außen ruht nach so vielen Tagen ohne Anmeldung am Arbeitsplatz (0 — aus)"
  },
  "edge.record_link_base": {
    "label": "Adresse des Arbeitsplatzes für Links zu Einträgen bei Agenten außen"
  },
  "edge.search_semantic": {
    "label": "Suche nach Bedeutung für von außen verbundene Agenten"
  },
  "edge.meeting_statuses": {
    "label": "Teilnehmerstatus von Besprechungen für von außen verbundene Agenten"
  },
  "edge.global_binds_per_min": {
    "label": "Passwortprüfungen im Verzeichnis pro Minute"
  },
  "edge.spray_alert_accounts_10min": {
    "label": "Warnmeldung: Fehlversuche über mehrere Personen in 10 Minuten"
  },
  "edge.spray_pause_accounts_10min": {
    "label": "Automatische Pause: Fehlversuche über mehrere Personen in 10 Minuten"
  },
  "edge.spray_alert_group_percent": {
    "label": "Warnmeldung: Anteil der Zugriffsgruppe mit Fehlversuchen in 10 Minuten, %"
  },
  "edge.spray_pause_group_percent": {
    "label": "Automatische Pause: Anteil der Zugriffsgruppe mit Fehlversuchen in 10 Minuten, %"
  },
  "edge.spray_auto_pause": {
    "label": "Automatische Pause von 15 Minuten"
  },
  "edge.login_step_floor_ms": {
    "label": "Mindestantwortzeit eines Anmeldeschritts, ms"
  },
  "edge.login_check_timeout_sec": {
    "label": "Zeitlimit der Passwortprüfung, Sekunden"
  },
  "edge.check_unhealthy_queue": {
    "label": "Länge der Prüfwarteschlange, ab der der Zustand als gestört gilt"
  },
  "edge.login_ip_limits": {
    "label": "Limits nach Adresse und Benutzername"
  },
  "edge.nat_cidrs": {
    "label": "Gemeinsame NAT-Adressen des Unternehmens"
  },
  "edge.mfa_mode": {
    "label": "Zweiter Faktor",
    "options": {
      "off": "Aus",
      "optional": "Optional",
      "required": "Erforderlich"
    }
  },
  "edge.access_token_min": {
    "label": "Lebensdauer des Zugriffstokens, Minuten"
  },
  "edge.connection_idle_days": {
    "label": "Zeitlimit bei Inaktivität der Verbindung, Tage"
  },
  "edge.connection_max_days": {
    "label": "Maximale Lebensdauer der Verbindung, Tage"
  },
  "edge.max_active_connections": {
    "label": "Verbindungen pro Person"
  },
  "edge.login_session_hours": {
    "label": "Anmeldesitzung mit Faktor, Stunden"
  },
  "edge.login_session_hours_no_mfa": {
    "label": "Anmeldesitzung ohne Faktor, Stunden"
  },
  "edge.grant_ttl_min": {
    "label": "Lebensdauer der Autorisierung vor dem Codeaustausch, Minuten"
  },
  "edge.refresh_reuse_grace_sec": {
    "label": "Zeitfenster für wiederholte Erneuerung, Sekunden"
  },
  "edge.refresh_reuse_action": {
    "label": "Bei erneuter Verwendung des Erneuerungstokens",
    "options": {
      "revoke_connection": "Verbindung widerrufen",
      "reject_only": "Nur ablehnen und warnen"
    }
  },
  "edge.account_page_enabled": {
    "label": "Seite „Meine Verbindungen“ außerhalb des Firmennetzes"
  },
  "edge.disabled_clients": {
    "label": "Ausgeschaltete Programme (client_id)"
  },
  "edge.mfa_provider": {
    "label": "Art des zweiten Faktors",
    "options": {
      "totp": "Authenticator-App"
    }
  },
  "edge.mfa_required_grace_days": {
    "label": "Übergangsfrist für Verbindungen ohne Faktor nach Einführung der Pflicht, Tage"
  },
  "edge.code_failures_per_window": {
    "label": "Höchstzahl falscher Codes pro Zeitfenster"
  },
  "edge.code_failures_per_day": {
    "label": "Höchstzahl falscher Codes pro Tag"
  },
  "edge.code_failures_window_min": {
    "label": "Zeitfenster für falsche Codes, Minuten"
  },
  "edge.code_lock_min": {
    "label": "Dauer der Sperre der Anmeldung mit Code, Minuten"
  },
  "edge.mfa_fresh_login_min": {
    "label": "Aktualität der Anmeldung für die Einrichtung des Faktors, Minuten"
  },
  "edge.mfa_pending_ttl_min": {
    "label": "Zeitlimit für den ersten Einrichtungscode, Minuten"
  },
  "edge.mfa_issuer_label": {
    "label": "Name in der Code-App"
  },
  "edge.recovery_low_threshold": {
    "label": "Erinnern, wenn höchstens so viele Wiederherstellungscodes übrig sind"
  },
  "edge.c2_enabled": {
    "label": "Schreiben von außen"
  },
  "edge.c2_actions": {
    "label": "Von außen erlaubte Aktionen"
  },
  "edge.c2_pause": {
    "label": "Pausenschwellen für das Schreiben von außen"
  },
  "edge.calls_wait_sec": {
    "label": "Wartezeit auf die Antwort eines Aufrufs von außen, Sekunden"
  },
  "edge.calls_body_max_mib": {
    "label": "Größte Datei in einem Aufruf von außen, MiB"
  },
  "edge.calls_upload_link_sec": {
    "label": "Gültigkeit des Upload-Links für Aufrufe von außen, Sekunden"
  },
  "access.agent_project_create": {
    "label": "Wer Projekträume für Agenten anlegt",
    "options": {
      "workplace": "Nur eine Person im Arbeitsbereich",
      "allow": "Der Agent legt ihn an"
    }
  },
  "ldap.servers": {
    "label": "Verzeichniscontroller"
  },
  "ldap.port": {
    "label": "Port"
  },
  "ldap.connect_timeout_sec": {
    "label": "Zeitlimit für den Verbindungsaufbau, s"
  },
  "ldap.timeout_sec": {
    "label": "Zeitlimit für Vorgänge, s"
  },
  "ldap.tls_mode": {
    "label": "Modus"
  },
  "ldap.insecure_ack": {
    "label": "Ich weiß: Ohne Verschlüsselung werden die Passwörter der Personen, auch die bei der Anmeldung von außen, im Klartext über das Netz übertragen"
  },
  "ldap.ca_cert": {
    "label": "Stammzertifikat des Verzeichnisses (PEM)"
  },
  "ldap.tls_server_name": {
    "label": "Hostname des Zertifikats"
  },
  "ldap.bind_dn": {
    "label": "DN des Dienstkontos"
  },
  "ldap.bind_password": {
    "label": "Passwort des Dienstkontos"
  },
  "ldap.base_dn": {
    "label": "Wo Personen gesucht werden (Base DN)"
  },
  "ldap.user_filter": {
    "label": "Suchfilter für Personen"
  },
  "ldap.attributes": {
    "label": "Attributnamen"
  },
  "ldap.login_groups": {
    "label": "Zugriffsgruppen"
  },
  "ldap.nested_groups": {
    "label": "Verschachtelte Gruppen einbeziehen"
  },
  "ldap.domains": {
    "label": "Zulässige Domänen für die Anmeldung"
  },
  "ldap.group_sync_minutes": {
    "label": "Intervall der Gruppenprüfung, Minuten"
  },
  "ldap.group_stale_hours": {
    "label": "Mitgliedschaft läuft ohne Prüfung ab, Stunden"
  },
  "ldap.group_max_members": {
    "label": "Maximale Gruppengröße"
  },
  "ldap.project_groups_base": {
    "label": "Gruppenzweig für Bereiche"
  },
  "access.session_days": {
    "label": "Gültigkeit der Anmeldung, Tage"
  },
  "access.session_idle_hours": {
    "label": "Zeitlimit bei Inaktivität, Stunden"
  },
  "access.support_contact": {
    "label": "Kontakt für Support"
  },
  "ldap.failure_window_minutes": {
    "label": "Zeitfenster für fehlgeschlagene Anmeldungen, Minuten"
  },
  "ldap.max_failures_per_login": {
    "label": "Pro Konto"
  },
  "ldap.max_failures_per_ip": {
    "label": "Pro Adresse"
  },
  "ldap.enabled": {
    "label": "Anmeldung am Arbeitsplatz mit dem Unternehmenskonto ist eingeschaltet"
  },
  "ldap.password_login": {
    "label": "Verzeichnispasswort auf der Anmeldeseite des Arbeitsplatzes"
  },
  "oidc.issuer": {
    "label": "Aussteller (issuer)"
  },
  "oidc.ca_cert": {
    "label": "Stammzertifikat des Identitätsanbieters (PEM)"
  },
  "oidc.timeout_sec": {
    "label": "Zeitlimit, s"
  },
  "oidc.private_networks": {
    "label": "Private Netze des Anbieters"
  },
  "oidc.client_id": {
    "label": "Client-ID"
  },
  "oidc.client_secret": {
    "label": "Client-Geheimnis"
  },
  "oidc.redirect_uri": {
    "label": "Rücksprung-URL"
  },
  "oidc.scopes": {
    "label": "Scopes"
  },
  "oidc.login_groups": {
    "label": "Zugriffsgruppen"
  },
  "oidc.claims": {
    "label": "Claim-Namen"
  },
  "oidc.enabled": {
    "label": "Anmeldung am Arbeitsplatz über den Identitätsanbieter ist eingeschaltet"
  },
  "smtp.host": {
    "label": "E-Mail-Server"
  },
  "smtp.port": {
    "label": "Port"
  },
  "smtp.security": {
    "label": "Verschlüsselung"
  },
  "smtp.insecure_ack": {
    "label": "Ich verstehe: Ohne Verschlüsselung werden Benutzername, Passwort und Nachrichten als Klartext über das Netz übertragen"
  },
  "smtp.ca_cert": {
    "label": "Stammzertifikat des Servers (PEM)"
  },
  "smtp.timeout_sec": {
    "label": "Zeitlimit, s"
  },
  "smtp.username": {
    "label": "Benutzername"
  },
  "smtp.password": {
    "label": "Passwort"
  },
  "smtp.from_address": {
    "label": "Absenderadresse"
  },
  "smtp.from_name": {
    "label": "Absendername"
  },
  "access.workplace_url": {
    "label": "Adresse des Arbeitsplatzes für Links"
  },
  "smtp.admin_email": {
    "label": "E-Mail-Adresse für Benachrichtigungen der Administration"
  },
  "smtp.max_attempts": {
    "label": "Versuche pro Nachricht"
  },
  "smtp.retry_base_sec": {
    "label": "Anfängliche Wartezeit vor Wiederholung, s"
  },
  "smtp.keep_days": {
    "label": "Aufbewahrung des E-Mail-Protokolls, Tage"
  },
  "smtp.enabled": {
    "label": "E-Mail-Versand ist eingeschaltet"
  },
};
