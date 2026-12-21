// French labels and option titles; missing overlay text falls back to the English table.
import type { SettingLabelText } from "../../lib/setting-labels";

export const SETTING_LABELS_OVERLAY: Readonly<Record<string, SettingLabelText>> = {
  "models.gateway_base_url": {
    "label": "Adresse de la passerelle de modèles"
  },
  "models.gateway_api_key": {
    "label": "Clé de la mémoire pour la passerelle de modèles"
  },
  "models.llm_model": {
    "label": "Modèle de traitement des fiches"
  },
  "models.wire_fragment": {
    "label": "Paramètres des requêtes au modèle"
  },
  "models.timeout_sec": {
    "label": "Délai de réponse du modèle, en secondes"
  },
  "models.repair_retries": {
    "label": "Nouvelles tentatives si la réponse du modèle est mal formée"
  },
  "models.schema_unsupported_keywords": {
    "label": "Mots-clés du schéma de réponse à retirer pour le modèle"
  },
  "models.t0_aliases": {
    "label": "Modèles hébergés dans l’entreprise (n’est pas lu : l’accès se règle dans models.allow_closed et models.allow_open)"
  },
  "models.embeddings_provider": {
    "label": "Modèle de recherche sémantique, connexion 1 : API",
    "options": {
      "": "non choisie",
      "openai-compatible": "compatible OpenAI",
      "voyage": "Voyage",
      "cohere": "Cohere",
      "gemini": "Gemini",
      "none": "désactivée"
    }
  },
  "models.embeddings_base_url": {
    "label": "Modèle de recherche sémantique, connexion 1 : adresse"
  },
  "models.embeddings_api_key": {
    "label": "Modèle de recherche sémantique, connexion 1 : clé"
  },
  "models.embeddings_model": {
    "label": "Modèle de recherche sémantique, connexion 1 : nom du modèle"
  },
  "models.embeddings_params": {
    "label": "Modèle de recherche sémantique, connexion 1 : remplacements du profil"
  },
  "models.embeddings_b_provider": {
    "label": "Modèle de recherche sémantique, connexion 2 : API",
    "options": {
      "": "non choisie",
      "openai-compatible": "compatible OpenAI",
      "voyage": "Voyage",
      "cohere": "Cohere",
      "gemini": "Gemini",
      "none": "désactivée"
    }
  },
  "models.embeddings_b_base_url": {
    "label": "Modèle de recherche sémantique, connexion 2 : adresse"
  },
  "models.embeddings_b_api_key": {
    "label": "Modèle de recherche sémantique, connexion 2 : clé"
  },
  "models.embeddings_b_model": {
    "label": "Modèle de recherche sémantique, connexion 2 : nom du modèle"
  },
  "models.embeddings_b_params": {
    "label": "Modèle de recherche sémantique, connexion 2 : remplacements du profil"
  },
  "models.chat_provider": {
    "label": "Modèle de traitement : fournisseur",
    "options": {
      "": "Passerelle de la plateforme (anciennes clés)",
      "openai-compatible": "API compatible OpenAI",
      "anthropic": "Anthropic",
      "gemini": "Gemini",
      "none": "Désactivé"
    }
  },
  "models.chat_base_url": {
    "label": "Modèle de traitement : adresse de base"
  },
  "models.chat_api_key": {
    "label": "Modèle de traitement : clé d’API"
  },
  "models.chat_model": {
    "label": "Modèle de traitement : nom du modèle"
  },
  "models.chat_params": {
    "label": "Modèle de traitement : préréglage et capacités"
  },
  "models.rerank_provider": {
    "label": "Modèle de reclassement : fournisseur",
    "options": {
      "": "Passerelle de la plateforme (anciennes clés)",
      "cohere": "API compatible Cohere",
      "voyage": "Voyage",
      "jina": "Jina",
      "tei": "Text Embeddings Inference",
      "openrouter": "OpenRouter",
      "none": "Désactivé"
    }
  },
  "models.rerank_base_url": {
    "label": "Modèle de reclassement : adresse de base"
  },
  "models.rerank_api_key": {
    "label": "Modèle de reclassement : clé d’API"
  },
  "models.rerank_model": {
    "label": "Modèle de reclassement : nom du modèle"
  },
  "models.rerank_params": {
    "label": "Modèle de reclassement : préréglage et capacités"
  },
  "models.allow_closed": {
    "label": "Modèles autorisés à recevoir des fiches fermées"
  },
  "models.allow_open": {
    "label": "Modèles autorisés à recevoir uniquement des fiches ouvertes"
  },
  "models.health_strict": {
    "label": "Contrôle strict de l’état des modèles"
  },
  "models.audit_calls": {
    "label": "Audit des appels aux modèles",
    "options": {
      "hourly": "Un événement par heure",
      "each": "Chaque appel"
    }
  },
  "models.prices": {
    "label": "Tarifs des modèles"
  },
  "models.usage_retention_days": {
    "label": "Conservation de l’utilisation des modèles, en jours"
  },
  "models.budget": {
    "label": "Budget des modèles"
  },
  "retrieval.embeddings_model": {
    "label": "Modèle de recherche sémantique"
  },
  "retrieval.rerank_model": {
    "label": "Modèle de reclassement des résultats"
  },
  "retrieval.batch": {
    "label": "Fragments par requête de vectorisation"
  },
  "retrieval.max_tokens": {
    "label": "Longueur maximale d’un fragment vectorisé, en jetons"
  },
  "retrieval.rerank_top": {
    "label": "Candidats à reclasser"
  },
  "retrieval.retry_429_sec": {
    "label": "Délai avant nouvelle tentative quand le modèle de recherche sémantique est occupé, en secondes"
  },
  "retrieval.tuning": {
    "label": "Réglage de la recherche : nombre de candidats, poids de fusion, paramètres de l’index vectoriel"
  },
  "retrieval.reembed": {
    "label": "Revectorisation : lot, taille d’un passage, balayage, bascule automatique, jours de retour en arrière"
  },
  "retrieval.query_cache": {
    "label": "Cache des vecteurs de requêtes : nombre maximal d’entrées et durée de vie en secondes"
  },
  "storage.s3_endpoint": {
    "label": "Adresse du stockage de fichiers"
  },
  "storage.s3_endpoint_closed": {
    "label": "Adresse du stockage de fichiers fermés"
  },
  "storage.s3_region": {
    "label": "Région du stockage"
  },
  "storage.bucket_open": {
    "label": "Bucket des fichiers ouverts"
  },
  "storage.bucket_closed": {
    "label": "Bucket des fichiers fermés"
  },
  "storage.access_key_open": {
    "label": "Clé d’accès du bucket des fichiers ouverts"
  },
  "storage.secret_key_open": {
    "label": "Clé secrète du bucket des fichiers ouverts"
  },
  "storage.access_key_closed": {
    "label": "Clé d’accès du bucket des fichiers fermés"
  },
  "storage.secret_key_closed": {
    "label": "Clé secrète du bucket des fichiers fermés"
  },
  "storage.inbox_prefix": {
    "label": "Dossier des documents entrants dans le stockage"
  },
  "storage.backup_retention_days": {
    "label": "Jours de conservation des sauvegardes du serveur"
  },
  "integrations.converter_url": {
    "label": "Adresse du convertisseur de documents"
  },
  "integrations.converter_login": {
    "label": "Identifiant du convertisseur"
  },
  "integrations.converter_password": {
    "label": "Mot de passe du convertisseur"
  },
  "integrations.converter_profile": {
    "label": "Mode du convertisseur",
    "options": {
      "fast-extraction": "Rapide"
    }
  },
  "integrations.converter_classification": {
    "label": "Classification des documents pour le convertisseur"
  },
  "integrations.converter_timeout_sec": {
    "label": "Délai de traitement d’un document, en secondes"
  },
  "integrations.converter_poll_sec": {
    "label": "Intervalle d’interrogation du convertisseur, en secondes"
  },
  "integrations.converter_request_timeout_sec": {
    "label": "Délai de réponse du convertisseur, en secondes"
  },
  "integrations.converter_result_max_bytes": {
    "label": "Taille maximale de la réponse textuelle du convertisseur, en octets"
  },
  "integrations.converter_text_max_bytes": {
    "label": "Taille maximale du texte d’un document renvoyé par le convertisseur, en octets"
  },
  "integrations.converter_max_reruns": {
    "label": "Nouveaux traitements d’un document après un échec du convertisseur"
  },
  "integrations.converter_window": {
    "label": "Documents traités simultanément par le convertisseur"
  },
  "integrations.converter_run_deadline_hours": {
    "label": "Durée maximale d’une conversion, en heures"
  },
  "integrations.converter_accepted_suspect_min": {
    "label": "Minutes avant qu’un document non démarré soit considéré comme bloqué"
  },
  "integrations.converter_accepted_rerun_min": {
    "label": "Minutes avant de renvoyer un document bloqué"
  },
  "integrations.converter_ocr_rerun_delay_min": {
    "label": "Minutes avant de réessayer les pages non reconnues"
  },
  "integrations.converter_doc_error_max": {
    "label": "Nouvelles tentatives pour un document que le convertisseur ne peut pas renvoyer"
  },
  "integrations.converter_patience_hours": {
    "label": "Attente d’un convertisseur indisponible, en heures (0 pour illimitée)"
  },
  "integrations.converter_dedup": {
    "label": "Renvoi du même fichier au convertisseur",
    "options": {
      "document": "Retrouver un envoi existant au contenu identique",
      "off": "Renvoyer à chaque fois"
    }
  },
  "integrations.converter_formats": {
    "label": "Formats de documents acceptés pour la conversion en texte"
  },
  "integrations.converter_office_test_hook": {
    "label": "Documents bureautiques des comptes de test (tests uniquement)"
  },
  "integrations.connectors_enabled": {
    "label": "Exécution des connecteurs"
  },
  "integrations.webhooks_enabled": {
    "label": "Accepter les webhooks des connecteurs"
  },
  "integrations.webhooks_shared_secret_enabled": {
    "label": "Accepter un jeton d’envoi bearer à la place d’une signature"
  },
  "integrations.webhooks_max_body_mb": {
    "label": "Taille maximale d’une requête webhook, en Mio"
  },
  "integrations.webhooks_tolerance_sec": {
    "label": "Écart d’horloge toléré pour les webhooks signés, en secondes"
  },
  "integrations.connectors_packs": {
    "label": "Packs de connecteurs facultatifs"
  },
  "integrations.connectors_private_networks": {
    "label": "Réseaux privés accessibles aux connecteurs"
  },
  "integrations.connectors_folder_roots": {
    "label": "Répertoires que les connecteurs de dossiers peuvent lire"
  },
  "integrations.connectors_daily_items": {
    "label": "Éléments par jour et par connecteur"
  },
  "integrations.connectors_daily_mb": {
    "label": "Données par jour et par connecteur, en Mio"
  },
  "integrations.connectors_max_failures": {
    "label": "Exécutions en échec avant l’arrêt d’un connecteur"
  },
  "integrations.connectors_sync_concurrency": {
    "label": "Exécutions simultanées de connecteurs"
  },
  "integrations.zoom_client_id": {
    "label": "Application Zoom\u202f: client ID"
  },
  "integrations.zoom_client_secret": {
    "label": "Application Zoom\u202f: secret client"
  },
  "integrations.google_client_id": {
    "label": "Client OAuth Google\u202f: client ID"
  },
  "integrations.google_client_secret": {
    "label": "Client OAuth Google\u202f: secret client"
  },
  "processing.night_window": {
    "label": "Plage nocturne de traitement"
  },
  "processing.chunk": {
    "label": "Découpage du texte"
  },
  "processing.budgets": {
    "label": "Budgets de texte pour le modèle"
  },
  "processing.events": {
    "label": "Extraction des événements des réunions"
  },
  "processing.concurrency": {
    "label": "Requêtes simultanées au modèle"
  },
  "processing.llm_gate": {
    "label": "Protection contre les requêtes excessives au modèle"
  },
  "processing.llm_retry": {
    "label": "Nouvelles tentatives en cas de dépassement du délai du modèle"
  },
  "processing.retries": {
    "label": "Nouvelles tentatives des tâches"
  },
  "processing.daytime_token_cap": {
    "label": "Limite de traitement de jour, en jetons"
  },
  "processing.documents_lane": {
    "label": "Moment du traitement des documents importés",
    "options": {
      "now": "Aussitôt après l’import",
      "night": "Dans la plage nocturne"
    }
  },
  "processing.nighttime_token_cap": {
    "label": "Limite nocturne du modèle, en jetons par nuit"
  },
  "processing.entity_linking": {
    "label": "Rattachement aux entreprises et aux affaires"
  },
  "processing.prompts": {
    "label": "Versions des prompts"
  },
  "processing.backfill_per_night": {
    "label": "Fiches recalculées par nuit"
  },
  "processing.profiles_sync_at": {
    "label": "Heure de construction des profils des collègues"
  },
  "processing.report_at": {
    "label": "Heure du rapport du matin"
  },
  "processing.class_move_fault": {
    "label": "Échec du changement de classe d’une fiche (tests uniquement)"
  },
  "processing.links_test_hook": {
    "label": "Liens pour les comptes de test (tests uniquement)"
  },
  "processing.llm_fault": {
    "label": "Défaillance du modèle (tests uniquement)"
  },
  "processing.open_check_fault": {
    "label": "Échec du contrôle avant ouverture (tests uniquement)"
  },
  "processing.conversion_fault": {
    "label": "Échec de conversion (tests uniquement)"
  },
  "processing.disk_guard_fault": {
    "label": "Espace disque insuffisant (tests uniquement)"
  },
  "processing.rebuild_disk": {
    "label": "Vérification de l’espace libre avant une reconstruction des données de recherche"
  },
  "processing.scheduler_interval_sec": {
    "label": "Intervalle de traitement, en secondes"
  },
  "processing.reclaim_running_on_start": {
    "label": "Reprendre au démarrage les traitements interrompus"
  },
  "processing.converter_holds": {
    "label": "Pause de la conversion des documents",
    "options": {
      "": "Aucune pause",
      "new": "Les nouveaux documents attendent",
      "all": "Suspendre tout le traitement"
    }
  },
  "oauth.enabled": {
    "label": "Connexion des agents avec les comptes professionnels"
  },
  "oauth.issuer": {
    "label": "Adresse du fournisseur d’identité pour les agents (issuer)"
  },
  "oauth.resource_url": {
    "label": "Adresse de la mémoire pour les agents (resource)"
  },
  "oauth.ca_cert": {
    "label": "Certificat racine du fournisseur d’identité (PEM)"
  },
  "oauth.allowed_clients": {
    "label": "Applications autorisées"
  },
  "oauth.scope": {
    "label": "Portée d’accès requise"
  },
  "oauth.timeout_sec": {
    "label": "Délai d’attente du fournisseur d’identité, en secondes"
  },
  "oauth.connection_days": {
    "label": "Durée de la connexion d’un agent, en jours"
  },
  "agent_auth.mode": {
    "label": "Qui connecte les agents par le navigateur",
    "options": {
      "external": "Fournisseur d’identité de l’entreprise (rubrique « Connexion des agents »)",
      "builtin": "La mémoire elle-même : connexion des collègues dans le portail",
      "off": "Personne : clés personnelles uniquement"
    }
  },
  "agent_auth.clients": {
    "label": "Applications préenregistrées (Client ID et adresses de redirection)"
  },
  "agent_auth.cimd_hosts": {
    "label": "Sources des documents d’identité d’application (hôte et préfixe de chemin)"
  },
  "agent_auth.cimd_any_https": {
    "label": "Accepter les documents d’identité d’application de toute adresse HTTPS"
  },
  "agent_auth.dcr_enabled": {
    "label": "Enregistrement automatique des applications (DCR)"
  },
  "agent_auth.dcr_limits": {
    "label": "Limites de l’enregistrement automatique (per_day_trusted : quota quotidien pour les réseaux de sortie des applications cloud)"
  },
  "agent_auth.dcr_trusted_egress": {
    "label": "Réseaux de sortie des applications cloud (CIDR) : quota commun per_day_trusted au lieu d’une limite par réseau"
  },
  "agent_auth.connection_days": {
    "label": "Durée de la connexion d’un agent avec la connexion intégrée, en jours"
  },
  "agent_auth.idle_days": {
    "label": "Jours d’inactivité avant la déconnexion d’un agent"
  },
  "limits.personal_per_minute": {
    "label": "Requêtes par minute et par clé personnelle"
  },
  "limits.process_now_per_hour": {
    "label": "Requêtes « Traiter maintenant » par heure et par personne"
  },
  "limits.directory_cache_sec": {
    "label": "Durée de vie du cache des réponses de l’annuaire, en secondes"
  },
  "limits.personal_keys_max": {
    "label": "Clés personnelles par personne"
  },
  "limits.projects_per_person": {
    "label": "Espaces qu’une personne peut créer"
  },
  "limits.service_key_multiplier": {
    "label": "Multiplicateur de la limite de débit des clés de service"
  },
  "limits.upload_max_bytes": {
    "label": "Taille maximale d’un import, en octets"
  },
  "limits.upload_daily": {
    "label": "Imports quotidiens par personne : fichiers et Mio"
  },
  "limits.remember_max_tokens": {
    "label": "Longueur maximale d’une fiche envoyée par un agent, en jetons"
  },
  "limits.read_default_tokens": {
    "label": "Texte renvoyé par défaut à un agent, en jetons"
  },
  "limits.read_max_tokens": {
    "label": "Texte maximal par lecture, en jetons"
  },
  "limits.plan_max_items": {
    "label": "Nombre maximal de fiches dans un plan de modifications groupées"
  },
  "limits.preauth": {
    "label": "Limites de requêtes avant la validation de la clé"
  },
  "search.domains": {
    "label": "Dictionnaire des sujets (étiquettes de domaine)"
  },
  "search.boosts": {
    "label": "Ajustements du classement"
  },
  "search.current_space_boost": {
    "label": "Priorité de l’espace courant"
  },
  "search.max_per_parent": {
    "label": "Fragments candidats d’une même fiche"
  },
  "search.snippet_window": {
    "label": "Fenêtre de l’extrait",
    "options": {
      "density": "là où les mots de la requête sont les plus denses",
      "first": "au premier mot de la requête"
    }
  },
  "search.fts_configs": {
    "label": "Langues de la recherche par mots-clés (configurations de recherche textuelle)"
  },
  "search.org_unreviewed_factor": {
    "label": "Pénalité de classement des fiches de « Connaissances de l’entreprise » non examinées"
  },
  "search.derivation_order_enabled": {
    "label": "Afficher les reformulations juste après leur source dans la recherche"
  },
  "search.derivation_factor": {
    "label": "Facteur de classement des reformulations (de 0,1 à 1)"
  },
  "access.origin_allowlist": {
    "label": "Sites autorisés pour les agents de navigateur (Origin)"
  },
  "access.t1_providers": {
    "label": "Fournisseurs externes de confiance"
  },
  "access.original_link_ttl_sec": {
    "label": "Durée de vie du lien vers le fichier d’origine, en secondes"
  },
  "access.link_signing_key": {
    "label": "Clé de signature des liens"
  },
  "access.public_base_url": {
    "label": "Adresse de la mémoire sur le réseau de l’entreprise"
  },
  "access.cloud_agent_base_url": {
    "label": "Adresse de la mémoire pour les agents cloud"
  },
  "access.org_spaces_auto_create": {
    "label": "Créer les espaces de département"
  },
  "access.obo_external_identities": {
    "label": "Accepter les requêtes au nom de personnes venant d’identités externes"
  },
  "access.acl_stale_days": {
    "label": "Jours avant que les informations d’accès deviennent obsolètes"
  },
  "access.obo_denial_pause": {
    "label": "Pause d’une clé après des refus répétés de requêtes au nom de personnes"
  },
  "access.trash_days": {
    "label": "Conservation de la corbeille, en jours"
  },
  "access.workplace_peers": {
    "label": "Serveur du portail"
  },
  "access.test_sessions": {
    "label": "Sessions de test (tests uniquement)"
  },
  "access.author_rule": {
    "label": "Quand la recherche trouve une fiche pour la personne qui l’a créée",
    "options": {
      "legacy": "Sous condition : si cette personne peut lire son espace",
      "always": "Toujours, dans la recherche et dans les listes"
    }
  },
  "access.personal_upload_default": {
    "label": "Valeur par défaut des nouvelles fiches d’un espace personnel",
    "options": {
      "closed": "fermée : masquée aux agents",
      "open": "ouverte : visible par les agents après la vérification des secrets"
    }
  },
  "access.personal_upload_default_choice": {
    "label": "Chaque personne choisit sa valeur par défaut pour ses nouvelles fiches personnelles"
  },
  "access.bulk_open": {
    "label": "« Montrer aux agents » en masse dans le portail"
  },
  "access.trusted_proxies": {
    "label": "Proxys de confiance"
  },
  "access.external_hosts": {
    "label": "Noms d’hôte des agents externes"
  },
  "access.agent_hosts": {
    "label": "Noms d’hôte des agents"
  },
  "access.internal_networks": {
    "label": "Réseaux internes de l’entreprise"
  },
  "access.system_key_networks": {
    "label": "Réseaux autorisés à utiliser la clé système"
  },
  "access.obo_service_keys": {
    "label": "Générer des clés pour les services agissant au nom de personnes"
  },
  "access.require_department_code": {
    "label": "Exiger des codes de département dans l’organigramme"
  },
  "access.dismissed_personal": {
    "label": "Espace personnel d’une personne qui a quitté l’entreprise",
    "options": {
      "keep": "Conserver indéfiniment",
      "delete": "Supprimer après la durée de conservation : dès la prochaine exécution, les espaces personnels des personnes parties depuis plus longtemps que la limite sont supprimés"
    }
  },
  "access.dismissed_meetings": {
    "label": "Réunions d’une personne qui a quitté l’entreprise",
    "options": {
      "transfer": "Transmettre au dépositaire, qui devient la personne qui organise",
      "wait": "Laisser à la personne partie ; renvoyer les réunions déjà transmises"
    }
  },
  "access.dismissed_custody_after_days": {
    "label": "Jours après le départ avant que le dépositaire reçoive les réunions et l’accès"
  },
  "access.dismissed_custody_test": {
    "label": "Accès du dépositaire et transmission des réunions pour les comptes de test (environnement de test uniquement)"
  },
  "access.dismissed_retention_days": {
    "label": "Jours avant la suppression de l’espace personnel d’un compte de test"
  },
  "access.dismissed_custody": {
    "label": "Ce que le dépositaire peut lire dans l’espace personnel d’une personne partie",
    "options": {
      "all": "Toutes les fiches ; les fiches fermées exigent une confirmation et un événement du journal d’audit",
      "open": "Fiches ouvertes uniquement ; seul le nombre de fiches fermées est affiché",
      "off": "Rien : l’espace personnel est conservé, mais personne ne peut le lire"
    }
  },
  "access.mass_deactivation_share": {
    "label": "Seuil de confirmation d’un import complet de l’organigramme, en fraction"
  },
  "access.space_invite_days": {
    "label": "Durée de validité d’une invitation à un projet, en jours"
  },
  "access.test_leftovers_scope": {
    "label": "Où supprimer les fiches des comptes de test désactivés",
    "options": {
      "off": "Nulle part",
      "org": "Dans « Connaissances de l’entreprise » uniquement",
      "all": "Dans tous leurs espaces"
    }
  },
  "access.test_leftovers_grace_minutes": {
    "label": "Délai de grâce avant la suppression des fiches de test, en minutes"
  },
  "access.test_purge": {
    "label": "Suppression définitive des données de test désactivées",
    "options": {
      "off": "Non",
      "auto": "Oui, toutes les heures"
    }
  },
  "access.test_purge_after_hours": {
    "label": "Heures avant la suppression définitive des données de test"
  },
  "access.test_purge_max": {
    "label": "Nombre maximal d’objets d’un type par exécution"
  },
  "access.plan_agent_max_items": {
    "label": "Étapes d’un plan de modifications qu’un agent peut appliquer sans intervention humaine"
  },
  "access.plan_ttl_minutes": {
    "label": "Durée de vie d’un plan de modifications groupées, en minutes"
  },
  "access.promote_confirmation": {
    "label": "Qui confirme le déplacement d’une fiche par un agent vers un espace partagé",
    "options": {
      "human": "Une personne dans le portail",
      "off": "Personne : l’agent déplace aussitôt"
    }
  },
  "access.promote_confirmation_ttl_hours": {
    "label": "Durée d’attente d’une demande de déplacement d’un agent, en heures"
  },
  "access.agent_member_add": {
    "label": "Qui ajoute des membres à un espace",
    "options": {
      "workplace": "Seulement la personne propriétaire, dans le portail",
      "allow": "L’agent de la personne propriétaire aussi"
    }
  },
  "access.correct_non_participant": {
    "label": "Corrections proposées par des personnes en lecture seule",
    "options": {
      "proposed": "Proposer : la personne qui a créé la fiche ou la personne propriétaire confirme",
      "deny": "Refuser"
    }
  },
  "access.org_review_enabled": {
    "label": "Examen de « Connaissances de l’entreprise » par les responsables des connaissances"
  },
  "access.org_review_days": {
    "label": "Jours avant que les fiches non examinées retournent dans la file"
  },
  "access.org_review_queue_limit": {
    "label": "Fiches par page d’examen de « Connaissances de l’entreprise »"
  },
  "access.org_review_community_teams": {
    "label": "Départements nécessaires à la confirmation par la communauté"
  },
  "access.org_review_digest": {
    "label": "E-mail hebdomadaire aux responsables des connaissances"
  },
  "access.morning_note": {
    "label": "Note personnelle du matin par e-mail"
  },
  "access.profile_enabled": {
    "label": "Profils professionnels des collègues"
  },
  "access.profile": {
    "label": "Limites des profils professionnels"
  },
  "access.space_guide_enabled": {
    "label": "Carte « Notre façon de travailler »"
  },
  "access.space_guide": {
    "label": "Limite de la carte « Notre façon de travailler »"
  },
  "access.export_space_enabled": {
    "label": "Export d’un espace depuis le portail"
  },
  "access.export_space_role": {
    "label": "Qui peut exporter l’espace d’une équipe ou d’un projet"
  },
  "limits.export_daily": {
    "label": "Exports d’espaces par personne en 24 heures"
  },
  "access.instruction_marking": {
    "label": "Marquage des lignes ressemblant à des instructions pour les agents",
    "options": {
      "inline": "Ligne du serveur et préfixe de ligne",
      "notice": "Ligne du serveur uniquement",
      "off": "Désactivé"
    }
  },
  "access.mcp_output_schemas": {
    "label": "Schémas de sortie des outils des agents",
    "options": {
      "open": "Tolérants aux mises à niveau",
      "strict": "Stricts, comme dans le contrat",
      "none": "Non envoyés"
    }
  },
  "access.mcp_tools_profile": {
    "label": "Outils proposés aux agents",
    "options": {
      "core": "Outils de base et deux répartiteurs",
      "full": "Tous les outils"
    }
  },
  "access.mcp_response_detail": {
    "label": "Niveau de détail des réponses structurées aux agents",
    "options": {
      "lean": "Réduit : sans champs de service",
      "full": "Complet, comme le renvoie REST"
    }
  },
  "onboarding.readme_templates_enabled": {
    "label": "Descriptions d’espaces à partir de modèles"
  },
  "onboarding.space_overview_enabled": {
    "label": "Vue d’ensemble des espaces"
  },
  "onboarding.addable_enabled": {
    "label": "Proposer d’ajouter vos réunions à un projet"
  },
  "meetings.consent_version": {
    "label": "Version du texte de consentement"
  },
  "meetings.consent_text": {
    "label": "Texte de consentement des personnes qui participent"
  },
  "meetings.upload_ticket_ttl_sec": {
    "label": "Durée de vie du lien d’import d’une réunion, en secondes"
  },
  "meetings.upload_max_mb": {
    "label": "Taille maximale d’une transcription, en Mo"
  },
  "meetings.notify_participants": {
    "label": "Informer par e-mail les personnes qui participent à la réunion"
  },
  "open_check.enabled": {
    "label": "Contrôle avant ouverture des fiches"
  },
  "open_check.disabled_rules": {
    "label": "Règles désactivées"
  },
  "open_check.packs": {
    "label": "Lots de règles"
  },
  "open_check.extra_rules": {
    "label": "Expressions personnalisées"
  },
  "open_check.nda_customers": {
    "label": "Clients sous NDA"
  },
  "open_check.timeout_sec": {
    "label": "Délai du contrôle par fiche, en secondes"
  },
  "open_check.despite_enabled": {
    "label": "Rendre accessible aux agents : activé"
  },
  "open_check.despite_projects": {
    "label": "Rendre accessible aux agents dans les équipes et les projets"
  },
  "open_check.despite_scans_text": {
    "label": "Scans en texte uniquement"
  },
  "security.mode": {
    "label": "Mode de sécurité",
    "options": {
      "basic": "basic : aucune personne signataire",
      "advanced": "advanced : secondes signatures et clés de sécurité"
    }
  },
  "security.downgrade_delay_hours": {
    "label": "Délai avant le retour au mode basic, en heures"
  },
  "admin.webauthn_aaguids": {
    "label": "Modèles de clés de sécurité liées à l’appareil (AAGUID)"
  },
  "open_check.recheck_on_nda_change": {
    "label": "Revérifier les fiches ouvertes quand la liste NDA s’allonge"
  },
  "open_check.recheck_batch": {
    "label": "Fiches par étape de revérification"
  },
  "observability.otlp_endpoint": {
    "label": "Adresse de collecte des métriques (OTLP)"
  },
  "observability.log_level": {
    "label": "Niveau de détail du journal"
  },
  "observability.outcomes": {
    "label": "Résultats de recherche"
  },
  "observability.audit_open_reads": {
    "label": "Audit des lectures de fiches ouvertes quand le journal est indisponible",
    "options": {
      "spool": "Garder l’événement dans la boîte d’envoi et répondre",
      "strict": "Refuser si l’événement est perdu"
    }
  },
  "locale.mcp_language": {
    "label": "Langue des outils MCP pour les agents",
    "options": {
      "en": "Anglais",
      "ru": "Russe"
    }
  },
  "locale.language": {
    "label": "Langue de l’installation",
    "options": {
      "en": "Anglais",
      "ru": "Russe",
      "de": "Allemand",
      "es": "Espagnol",
      "fr": "Français"
    }
  },
  "locale.languages": {
    "label": "Langues d’interface proposées"
  },
  "locale.product_name": {
    "label": "Nom du système"
  },
  "locale.timezone": {
    "label": "Fuseau horaire de l’installation"
  },
  "locale.legacy_charset": {
    "label": "Ancien encodage de texte",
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
  "admin.sso_login_enabled": {
    "label": "Connexion de l’équipe d’administration via le fournisseur d’identité"
  },
  "admin.oidc_client_id": {
    "label": "Client du fournisseur d’identité pour la console d’administration"
  },
  "admin.oidc_client_secret": {
    "label": "Secret du client du fournisseur d’identité pour la console d’administration"
  },
  "admin.oidc_redirect_uri": {
    "label": "Adresse de redirection de la console d’administration"
  },
  "admin.ad_admin_group": {
    "label": "Groupe AD de l’équipe d’administration (facultatif)"
  },
  "admin.oidc_username_form": {
    "label": "Format de l’identifiant de l’équipe d’administration chez le fournisseur d’identité",
    "options": {
      "any": "Identifiant court ou UPN complet",
      "account": "Identifiant court uniquement (sAMAccountName)",
      "upn": "UPN complet avec domaine uniquement"
    }
  },
  "admin.networks": {
    "label": "Réseaux autorisés à ouvrir la console d’administration"
  },
  "admin.webauthn_rp_id": {
    "label": "Nom de la console d’administration pour les clés de sécurité (RP ID)"
  },
  "admin.webauthn_origins": {
    "label": "Origines de la console d’administration"
  },
  "admin.webauthn_uv": {
    "label": "Vérification de la personne sur la clé de sécurité",
    "options": {
      "required": "Obligatoire (code PIN ou empreinte digitale)",
      "preferred": "Préférée"
    }
  },
  "admin.webauthn_required": {
    "label": "Exiger une clé de sécurité pour se connecter"
  },
  "admin.webauthn_min_keys": {
    "label": "Nombre minimal de clés de sécurité par personne de l’équipe d’administration"
  },
  "admin.stepup_max_min": {
    "label": "Ancienneté maximale d’un toucher pour signer, en minutes"
  },
  "admin.session_max_min": {
    "label": "Durée de la session d’administration, en minutes (60 au maximum en mode advanced)"
  },
  "admin.session_idle_min": {
    "label": "Délai d’inactivité d’une session d’administration, en minutes (15 au maximum en mode advanced)"
  },
  "admin.tool_sessions": {
    "label": "Sessions d’outils"
  },
  "admin.tool_session_max_min": {
    "label": "Durée d’une session d’outils, en minutes"
  },
  "admin.second_signature": {
    "label": "Seconde signature (définie par le mode de sécurité)",
    "options": {
      "off": "Désactivée : ignorée en mode basic",
      "on": "Activée : toujours en mode advanced"
    }
  },
  "admin.second_signature_ttl_hours": {
    "label": "Durée de vie d’une demande de seconde signature, en heures"
  },
  "admin.system_key_admin": {
    "label": "Accès de la clé système à l’API d’administration"
  },
  "admin.local_login": {
    "label": "Connexion admin@local",
    "options": {
      "open": "Ouverte",
      "breakglass": "Accès d’urgence uniquement",
      "off": "Fermée"
    }
  },
  "admin.local_totp_required": {
    "label": "Second facteur obligatoire pour les comptes d’administration locaux"
  },
  "access.local_totp_required": {
    "label": "Code de l’application d’authentification obligatoire pour se connecter à l’espace de travail par e-mail et mot de passe"
  },
  "admin.auditor_key_access": {
    "label": "Accès des auditeurs au journal d’audit avec une clé d’agent"
  },
  "admin.service_keys_by_fingerprint": {
    "label": "Clés de service par empreinte uniquement"
  },
  "admin.breakglass_max_hours": {
    "label": "Accès d’urgence, en heures"
  },
  "admin.bastion_cidrs": {
    "label": "Adresses des bastions"
  },
  "admin.alert_recipients": {
    "label": "Destinataires e-mail des alertes"
  },
  "admin.alert_digest_hour": {
    "label": "Heure du récapitulatif quotidien"
  },
  "admin.audit_show_personal_titles": {
    "label": "Titres des fiches personnelles dans le journal d’audit"
  },
  "admin.search_quality_query_texts": {
    "label": "Recherches fréquentes sans résultat"
  },
  "access.obo_read_consent": {
    "label": "Lecture au nom de personnes",
    "options": {
      "legacy": "Lecture libre : sans consentement",
      "consent": "Avec le consentement de la personne uniquement",
      "off": "Désactivée pour tout le monde"
    }
  },
  "access.obo_read_consent_days": {
    "label": "Durée de validité du consentement de lecture au nom de personnes, en jours"
  },
  "access.obo_read_alert_people_day": {
    "label": "Alerte : lectures au nom de personnes pour ce nombre de personnes par jour"
  },
  "observability.audit_ship_mode": {
    "label": "Envoi externe du journal d’audit",
    "options": {
      "off": "Désactivé",
      "file": "Vers des fichiers (environnement de test)",
      "syslog_tls": "Syslog sur TLS"
    }
  },
  "observability.audit_ship_target": {
    "label": "Destination de l’envoi du journal d’audit"
  },
  "observability.audit_ship_batch": {
    "label": "Événements du journal d’audit par lot"
  },
  "observability.audit_ship_interval_sec": {
    "label": "Intervalle d’envoi du journal d’audit, en secondes"
  },
  "observability.audit_ship_lag_sec": {
    "label": "Délai de lecture du journal d’audit, en secondes"
  },
  "observability.audit_archive_mode": {
    "label": "Archive du journal d’audit",
    "options": {
      "off": "Désactivée : le journal garde tous les mois",
      "export": "Exporter les anciens mois et les garder dans le journal",
      "export_and_drop": "Exporter les anciens mois, puis les retirer du journal"
    }
  },
  "observability.audit_retention_months": {
    "label": "Mois de conservation du journal d’audit avant l’archive"
  },
  "observability.audit_archive_keep_months": {
    "label": "Mois de conservation d’un mois dans l’archive après le journal (0 pour toujours)"
  },
  "edge.export_enabled": {
    "label": "Envoyer les fiches ouvertes au périmètre externe"
  },
  "edge.deadman_theta_sec": {
    "label": "Secondes sans contact avant que le périmètre externe cesse de servir les données"
  },
  "edge.revoke_lag_warn_sec": {
    "label": "Avertir quand la révocation est retardée au-delà de, en secondes"
  },
  "edge.revoke_lag_alarm_sec": {
    "label": "Alerter quand la révocation est retardée au-delà de, en secondes"
  },
  "edge.reconcile_light_min": {
    "label": "Intervalle de réconciliation du périmètre externe, en minutes"
  },
  "edge.reconcile_full_hour": {
    "label": "Heure de la réconciliation complète de nuit"
  },
  "edge.projection_refresh_sec": {
    "label": "Intervalle d’actualisation complète des autorisations du périmètre externe, en secondes"
  },
  "edge.originals_max_mib": {
    "label": "Taille maximale d’un fichier d’origine dans le périmètre externe, en Mio"
  },
  "edge.max_concurrent_per_connection": {
    "label": "Requêtes simultanées par connexion"
  },
  "edge.connection_expiry_warn_days": {
    "label": "Jours avant l’expiration d’une connexion pour avertir"
  },
  "edge.bridge_url": {
    "label": "Adresse du pont du périmètre externe"
  },
  "edge.ldap_require_ldaps": {
    "label": "Exiger LDAPS pour les mots de passe de la connexion externe (refuser StartTLS et l’absence de chiffrement ; désactivé par défaut en mode basic)"
  },
  "access.https_port": {
    "label": "Port HTTPS de la passerelle (0 pour désactivé)"
  },
  "edge.quota_mode": {
    "label": "Quotas externes quotidiens",
    "options": {
      "observe": "Observer",
      "enforce": "Appliquer"
    }
  },
  "edge.quota_daily": {
    "label": "Quotas quotidiens par personne"
  },
  "edge.max_new_connections_alert_day": {
    "label": "Alerte : nouvelles connexions par personne et par jour au-delà de"
  },
  "edge.geo_alert_enabled": {
    "label": "Alerte en cas de nouveau préfixe réseau pour une connexion externe"
  },
  "edge.probe_enabled": {
    "label": "Sonde de l’adresse externe"
  },
  "edge.probe_base_url": {
    "label": "Adresse externe à sonder"
  },
  "edge.probe_connect_addr": {
    "label": "Écouteur externe du proxy commun pour la sonde"
  },
  "edge.probe_inner_hosts": {
    "label": "Noms d’hôte internes qui ne doivent pas apparaître à l’adresse externe"
  },
  "edge.probe_interval_min": {
    "label": "Intervalle de la sonde, en minutes"
  },
  "edge.synthetic_login_enabled": {
    "label": "Connexion synthétique"
  },
  "edge.synthetic_login_account": {
    "label": "Compte de connexion synthétique"
  },
  "edge.synthetic_login_interval_min": {
    "label": "Intervalle de la connexion synthétique, en minutes"
  },
  "edge.geoip_db_path": {
    "label": "Fichier de la base des pays et des réseaux (réservé)"
  },
  "admin.alert_work_hours": {
    "label": "Heures de travail pour les alertes diurnes uniquement"
  },
  "admin.alert_cooldown_min": {
    "label": "Délai entre deux alertes répétées, en minutes"
  },
  "edge.login_enabled": {
    "label": "Connexion externe activée"
  },
  "edge.login_groups": {
    "label": "Groupes AD autorisés à utiliser l’accès externe (vide : personne)"
  },
  "edge.deny_groups": {
    "label": "Groupes dont la connexion externe est refusée"
  },
  "edge.deny_admin_count": {
    "label": "Refuser les comptes portant l’indicateur adminCount"
  },
  "edge.decoy_guids": {
    "label": "Comptes leurres"
  },
  "edge.login_domain": {
    "label": "Domaine e-mail pour les identifiants courts"
  },
  "edge.optin_first_confirm": {
    "label": "Première activation de l’accès externe",
    "options": {
      "office_or_support": "Depuis le bureau ou avec la confirmation de l’assistance",
      "none": "Sans confirmation"
    }
  },
  "edge.office_networks": {
    "label": "Réseaux des bureaux (hors VPN)"
  },
  "edge.ad_lockout_threshold": {
    "label": "Seuil de verrouillage AD (−1 : inconnu, les mots de passe ne sont pas vérifiés)"
  },
  "edge.ad_lockout_window_min": {
    "label": "Fenêtre du compteur d’échecs de mot de passe AD, en minutes"
  },
  "edge.ad_pdc": {
    "label": "Contrôleur de domaine principal (émulateur PDC) : contrôleur de « Connexion et LDAP » avec le même nom d’hôte ou la même adresse IP"
  },
  "edge.ad_state_max_age_hours": {
    "label": "Ancienneté maximale des informations AD, en heures"
  },
  "edge.ad_sweep_min": {
    "label": "Intervalle de balayage de l’annuaire, en minutes"
  },
  "edge.ad_pso_visible": {
    "label": "Confirmé par l’équipe informatique : les politiques de mot de passe (PSO) sont visibles"
  },
  "edge.badpwd_reserve_min": {
    "label": "Tentatives de mot de passe minimales réservées à une personne"
  },
  "edge.password_failures_per_window": {
    "label": "Budget maximal d’échecs de mot de passe par fenêtre"
  },
  "edge.password_window_min": {
    "label": "Fenêtre minimale du budget de mots de passe, en minutes"
  },
  "edge.password_failures_per_day": {
    "label": "Connexions externes échouées par compte et par jour"
  },
  "edge.team_link_failures_per_hour": {
    "label": "Connexions refusées par lien d’équipe et par heure"
  },
  "edge.team_link_failures_per_day": {
    "label": "Connexions refusées par lien d’équipe et par jour"
  },
  "edge.link_failures_before_freeze": {
    "label": "Mots de passe erronés par lien personnel avant le gel"
  },
  "edge.team_link_pause_min": {
    "label": "Suspension automatique d’un lien d’équipe, minutes"
  },
  "edge.personal_links": {
    "label": "Liens de connexion personnels pour le personnel"
  },
  "edge.agents_admit_default": {
    "label": "Sans annuaire : tout compte actif est admis depuis l’extérieur"
  },
  "edge.record_link_base": {
    "label": "Adresse de l’espace de travail pour les liens vers les entrées donnés aux agents de l’extérieur"
  },
  "edge.search_semantic": {
    "label": "Recherche par le sens pour les agents connectés depuis l’extérieur"
  },
  "edge.meeting_statuses": {
    "label": "Statuts des participants aux réunions pour les agents connectés depuis l’extérieur"
  },
  "edge.agents_idle_days": {
    "label": "Sans annuaire : l’accès depuis l’extérieur est mis en veille après ce nombre de jours sans connexion à l’espace de travail (0 — désactivé)"
  },
  "edge.global_binds_per_min": {
    "label": "Vérifications de mot de passe de la connexion externe par minute"
  },
  "edge.spray_alert_accounts_10min": {
    "label": "Alerte : échecs sur des comptes différents en 10 minutes"
  },
  "edge.spray_pause_accounts_10min": {
    "label": "Pause automatique : échecs sur des comptes différents en 10 minutes"
  },
  "edge.spray_alert_group_percent": {
    "label": "Alerte : part du groupe d’accès en échec en 10 minutes, %"
  },
  "edge.spray_pause_group_percent": {
    "label": "Pause automatique : part du groupe d’accès en échec en 10 minutes, %"
  },
  "edge.spray_auto_pause": {
    "label": "Pause automatique en cas d’essais de mots de passe"
  },
  "edge.login_step_floor_ms": {
    "label": "Temps de réponse minimal d’une étape de connexion, en ms"
  },
  "edge.login_check_timeout_sec": {
    "label": "Délai de la vérification du mot de passe, en secondes"
  },
  "edge.check_unhealthy_queue": {
    "label": "Vérifications en file avant que la connexion soit jugée défaillante"
  },
  "edge.login_ip_limits": {
    "label": "Limites de la page de connexion par adresse et par identifiant"
  },
  "edge.nat_cidrs": {
    "label": "Adresses NAT communes de l’entreprise (limites plus élevées)"
  },
  "edge.mfa_mode": {
    "label": "Second facteur",
    "options": {
      "off": "Désactivé",
      "optional": "Facultatif",
      "required": "Obligatoire"
    }
  },
  "edge.access_token_min": {
    "label": "Durée de vie du jeton d’accès, en minutes"
  },
  "edge.connection_idle_days": {
    "label": "Inactivité avant la déconnexion, en jours"
  },
  "edge.connection_max_days": {
    "label": "Durée de vie maximale d’une connexion, en jours"
  },
  "edge.max_active_connections": {
    "label": "Connexions par personne"
  },
  "edge.login_session_hours": {
    "label": "Session de connexion avec second facteur, en heures"
  },
  "edge.login_session_hours_no_mfa": {
    "label": "Session de connexion sans second facteur, en heures"
  },
  "edge.grant_ttl_min": {
    "label": "Durée de vie de l’autorisation avant l’échange du code, en minutes"
  },
  "edge.refresh_reuse_grace_sec": {
    "label": "Fenêtre de nouvelle tentative d’actualisation, en secondes"
  },
  "edge.refresh_reuse_action": {
    "label": "Action en cas de réutilisation du jeton d’actualisation",
    "options": {
      "revoke_connection": "Révoquer la connexion",
      "reject_only": "Refuser et avertir seulement"
    }
  },
  "edge.account_page_enabled": {
    "label": "Page « Mes connexions » hors du réseau de l’entreprise"
  },
  "edge.disabled_clients": {
    "label": "Applications désactivées"
  },
  "edge.mfa_provider": {
    "label": "Type de second facteur",
    "options": {
      "totp": "Application d’authentification"
    }
  },
  "edge.mfa_required_grace_days": {
    "label": "Délai de grâce pour les connexions sans le second facteur obligatoire, en jours"
  },
  "edge.code_failures_per_window": {
    "label": "Nombre maximal de codes invalides par fenêtre"
  },
  "edge.code_failures_per_day": {
    "label": "Nombre maximal de codes invalides par jour"
  },
  "edge.code_failures_window_min": {
    "label": "Fenêtre des codes invalides, en minutes"
  },
  "edge.code_lock_min": {
    "label": "Verrouillage après des codes invalides, en minutes"
  },
  "edge.mfa_fresh_login_min": {
    "label": "Ancienneté maximale de la connexion pour configurer le second facteur, en minutes"
  },
  "edge.mfa_pending_ttl_min": {
    "label": "Délai du premier code pendant la configuration, en minutes"
  },
  "edge.mfa_issuer_label": {
    "label": "Nom affiché dans l’application de codes"
  },
  "edge.recovery_low_threshold": {
    "label": "Rappeler quand il reste au plus ce nombre de codes de secours"
  },
  "edge.c2_enabled": {
    "label": "Écriture depuis l’extérieur"
  },
  "edge.c2_actions": {
    "label": "Actions permises depuis l’extérieur"
  },
  "edge.c2_pause": {
    "label": "Seuils de pause de l’écriture depuis l’extérieur"
  },
  "edge.calls_wait_sec": {
    "label": "Attente de la réponse à un appel depuis l’extérieur, secondes"
  },
  "edge.calls_body_max_mib": {
    "label": "Plus gros fichier dans un appel depuis l’extérieur, Mio"
  },
  "edge.calls_upload_link_sec": {
    "label": "Durée du lien de dépôt pour les appels depuis l’extérieur, secondes"
  },
  "access.agent_project_create": {
    "label": "Qui crée les espaces de projet pour les agents",
    "options": {
      "workplace": "Seulement une personne dans l’espace de travail",
      "allow": "L’agent le crée"
    }
  },
  "ldap.servers": {
    "label": "Contrôleurs d’annuaire"
  },
  "ldap.port": {
    "label": "Port"
  },
  "ldap.connect_timeout_sec": {
    "label": "Délai de connexion, s"
  },
  "ldap.timeout_sec": {
    "label": "Délai d’opération, s"
  },
  "ldap.tls_mode": {
    "label": "Mode"
  },
  "ldap.insecure_ack": {
    "label": "Je comprends : sans chiffrement, les mots de passe des personnes, y compris ceux de la connexion externe, circulent en clair sur le réseau"
  },
  "ldap.ca_cert": {
    "label": "Certificat racine de l’annuaire (PEM)"
  },
  "ldap.tls_server_name": {
    "label": "Nom d’hôte du certificat"
  },
  "ldap.bind_dn": {
    "label": "DN du compte de service"
  },
  "ldap.bind_password": {
    "label": "Mot de passe du compte de service"
  },
  "ldap.base_dn": {
    "label": "Où trouver les personnes (DN de base)"
  },
  "ldap.user_filter": {
    "label": "Filtre de recherche des personnes"
  },
  "ldap.attributes": {
    "label": "Noms des attributs"
  },
  "ldap.login_groups": {
    "label": "Groupes d’accès"
  },
  "ldap.nested_groups": {
    "label": "Inclure les groupes imbriqués"
  },
  "ldap.domains": {
    "label": "Domaines de connexion autorisés"
  },
  "ldap.group_sync_minutes": {
    "label": "Intervalle de vérification des groupes, minutes"
  },
  "ldap.group_stale_hours": {
    "label": "Expiration de l’appartenance sans vérification, heures"
  },
  "ldap.group_max_members": {
    "label": "Taille maximale d’un groupe"
  },
  "ldap.project_groups_base": {
    "label": "Branche des groupes pour les espaces"
  },
  "access.session_days": {
    "label": "Durée de la connexion, jours"
  },
  "access.session_idle_hours": {
    "label": "Délai d’inactivité, heures"
  },
  "access.support_contact": {
    "label": "Contact d’assistance"
  },
  "ldap.failure_window_minutes": {
    "label": "Fenêtre des connexions échouées, minutes"
  },
  "ldap.max_failures_per_login": {
    "label": "Par compte"
  },
  "ldap.max_failures_per_ip": {
    "label": "Par adresse"
  },
  "ldap.enabled": {
    "label": "La connexion au portail avec le compte professionnel est activée"
  },
  "ldap.password_login": {
    "label": "Mot de passe de l’annuaire sur la page de connexion du portail"
  },
  "oidc.issuer": {
    "label": "Émetteur (issuer)"
  },
  "oidc.ca_cert": {
    "label": "Certificat racine du fournisseur d’identité (PEM)"
  },
  "oidc.timeout_sec": {
    "label": "Délai d’attente, s"
  },
  "oidc.private_networks": {
    "label": "Réseaux privés du fournisseur"
  },
  "oidc.client_id": {
    "label": "Client ID"
  },
  "oidc.client_secret": {
    "label": "Secret du client"
  },
  "oidc.redirect_uri": {
    "label": "Adresse de retour"
  },
  "oidc.scopes": {
    "label": "Scopes"
  },
  "oidc.login_groups": {
    "label": "Groupes d’accès"
  },
  "oidc.claims": {
    "label": "Noms des claims"
  },
  "oidc.enabled": {
    "label": "Connexion au portail via le fournisseur d’identité activée"
  },
  "smtp.host": {
    "label": "Serveur de messagerie"
  },
  "smtp.port": {
    "label": "Port"
  },
  "smtp.security": {
    "label": "Chiffrement"
  },
  "smtp.insecure_ack": {
    "label": "Je comprends : sans chiffrement, l’identifiant, le mot de passe et les messages circulent en clair sur le réseau"
  },
  "smtp.ca_cert": {
    "label": "Certificat racine du serveur (PEM)"
  },
  "smtp.timeout_sec": {
    "label": "Délai d’attente, s"
  },
  "smtp.username": {
    "label": "Identifiant"
  },
  "smtp.password": {
    "label": "Mot de passe"
  },
  "smtp.from_address": {
    "label": "Adresse de l’expéditeur"
  },
  "smtp.from_name": {
    "label": "Nom de l’expéditeur"
  },
  "access.workplace_url": {
    "label": "Adresse du portail pour les liens"
  },
  "smtp.admin_email": {
    "label": "Adresse e-mail de notification de l’équipe d’administration"
  },
  "smtp.max_attempts": {
    "label": "Tentatives par message"
  },
  "smtp.retry_base_sec": {
    "label": "Délai initial avant nouvelle tentative, s"
  },
  "smtp.keep_days": {
    "label": "Conservation du journal des e-mails, jours"
  },
  "smtp.enabled": {
    "label": "Envoi des e-mails activé"
  },
};
