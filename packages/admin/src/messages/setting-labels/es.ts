// Spanish labels and option titles; missing overlay text falls back to the English table.
import type { SettingLabelText } from "../../lib/setting-labels";

export const SETTING_LABELS_OVERLAY: Readonly<Record<string, SettingLabelText>> = {
  "models.gateway_base_url": {
    "label": "Dirección de la puerta de enlace de modelos"
  },
  "models.gateway_api_key": {
    "label": "Clave de la memoria para la puerta de enlace de modelos"
  },
  "models.llm_model": {
    "label": "Modelo de procesamiento de registros"
  },
  "models.wire_fragment": {
    "label": "Parámetros de las peticiones al modelo"
  },
  "models.timeout_sec": {
    "label": "Tiempo de espera de respuesta del modelo, segundos"
  },
  "models.repair_retries": {
    "label": "Reintentos si la respuesta del modelo tiene un formato incorrecto"
  },
  "models.schema_unsupported_keywords": {
    "label": "Palabras clave del esquema de respuesta que se omiten para el modelo"
  },
  "models.t0_aliases": {
    "label": "Modelos alojados en la empresa (este ajuste no se aplica: el acceso se configura en models.allow_closed y models.allow_open)"
  },
  "models.embeddings_provider": {
    "label": "API del modelo de búsqueda semántica (conexión 1)",
    "options": {
      "": "Sin seleccionar",
      "openai-compatible": "Compatible con OpenAI",
      "voyage": "Voyage",
      "cohere": "Cohere",
      "gemini": "Gemini",
      "none": "Desactivada"
    }
  },
  "models.embeddings_base_url": {
    "label": "Dirección del modelo de búsqueda semántica (conexión 1)"
  },
  "models.embeddings_api_key": {
    "label": "Clave del modelo de búsqueda semántica (conexión 1)"
  },
  "models.embeddings_model": {
    "label": "Nombre del modelo de búsqueda semántica (conexión 1)"
  },
  "models.embeddings_params": {
    "label": "Valores que sustituyen los del perfil del modelo de búsqueda semántica (conexión 1)"
  },
  "models.embeddings_b_provider": {
    "label": "API del modelo de búsqueda semántica (conexión 2)",
    "options": {
      "": "Sin seleccionar",
      "openai-compatible": "Compatible con OpenAI",
      "voyage": "Voyage",
      "cohere": "Cohere",
      "gemini": "Gemini",
      "none": "Desactivada"
    }
  },
  "models.embeddings_b_base_url": {
    "label": "Dirección del modelo de búsqueda semántica (conexión 2)"
  },
  "models.embeddings_b_api_key": {
    "label": "Clave del modelo de búsqueda semántica (conexión 2)"
  },
  "models.embeddings_b_model": {
    "label": "Nombre del modelo de búsqueda semántica (conexión 2)"
  },
  "models.embeddings_b_params": {
    "label": "Valores que sustituyen los del perfil del modelo de búsqueda semántica (conexión 2)"
  },
  "models.chat_provider": {
    "label": "Proveedor del modelo de chat",
    "options": {
      "": "Puerta de enlace de la plataforma (claves antiguas)",
      "openai-compatible": "API compatible con OpenAI",
      "anthropic": "Anthropic",
      "gemini": "Gemini",
      "none": "Desactivado"
    }
  },
  "models.chat_base_url": {
    "label": "Dirección base del modelo de chat"
  },
  "models.chat_api_key": {
    "label": "Clave de API del modelo de chat"
  },
  "models.chat_model": {
    "label": "Nombre del modelo de chat"
  },
  "models.chat_params": {
    "label": "Configuración preestablecida y funciones del modelo de chat"
  },
  "models.rerank_provider": {
    "label": "Proveedor del modelo de reordenación",
    "options": {
      "": "Puerta de enlace de la plataforma (claves antiguas)",
      "cohere": "API compatible con Cohere",
      "voyage": "Voyage",
      "jina": "Jina",
      "tei": "Text Embeddings Inference",
      "openrouter": "OpenRouter",
      "none": "Desactivado"
    }
  },
  "models.rerank_base_url": {
    "label": "Dirección base del modelo de reordenación"
  },
  "models.rerank_api_key": {
    "label": "Clave de API del modelo de reordenación"
  },
  "models.rerank_model": {
    "label": "Nombre del modelo de reordenación"
  },
  "models.rerank_params": {
    "label": "Configuración preestablecida y funciones del modelo de reordenación"
  },
  "models.allow_closed": {
    "label": "Modelos autorizados a recibir registros cerrados"
  },
  "models.allow_open": {
    "label": "Modelos autorizados a recibir solo registros abiertos"
  },
  "models.health_strict": {
    "label": "Comprobación estricta del estado de salud de los modelos"
  },
  "models.audit_calls": {
    "label": "Auditoría de llamadas a los modelos",
    "options": {
      "hourly": "Un evento por hora",
      "each": "Todas las llamadas"
    }
  },
  "models.prices": {
    "label": "Precios de los modelos"
  },
  "models.usage_retention_days": {
    "label": "Conservación del historial de uso de los modelos, días"
  },
  "models.budget": {
    "label": "Presupuesto de los modelos"
  },
  "retrieval.embeddings_model": {
    "label": "Modelo de búsqueda semántica"
  },
  "retrieval.rerank_model": {
    "label": "Modelo de reordenación de resultados de búsqueda"
  },
  "retrieval.batch": {
    "label": "Fragmentos por petición al modelo de búsqueda semántica"
  },
  "retrieval.max_tokens": {
    "label": "Longitud máxima de los fragmentos de búsqueda semántica, tokens"
  },
  "retrieval.rerank_top": {
    "label": "Resultados candidatos a reordenación"
  },
  "retrieval.retry_429_sec": {
    "label": "Tiempo antes de reintentar si el modelo de búsqueda semántica está ocupado, segundos"
  },
  "retrieval.tuning": {
    "label": "Ajustes de búsqueda (cantidad de candidatos, pesos de fusión y parámetros del índice vectorial)"
  },
  "retrieval.reembed": {
    "label": "Recálculo de vectores (lote, volumen por ejecución, barrido, cambio automático y días para revertir el cambio)"
  },
  "retrieval.query_cache": {
    "label": "Caché de vectores de consultas (máximo de entradas y duración en segundos)"
  },
  "storage.s3_endpoint": {
    "label": "Dirección del almacenamiento de archivos"
  },
  "storage.s3_endpoint_closed": {
    "label": "Dirección del almacenamiento de archivos de clase cerrada"
  },
  "storage.s3_region": {
    "label": "Región de almacenamiento"
  },
  "storage.bucket_open": {
    "label": "Bucket de archivos de clase abierta"
  },
  "storage.bucket_closed": {
    "label": "Bucket de archivos de clase cerrada"
  },
  "storage.access_key_open": {
    "label": "Clave de acceso al bucket de archivos de clase abierta"
  },
  "storage.secret_key_open": {
    "label": "Clave secreta del bucket de archivos de clase abierta"
  },
  "storage.access_key_closed": {
    "label": "Clave de acceso al bucket de archivos de clase cerrada"
  },
  "storage.secret_key_closed": {
    "label": "Clave secreta del bucket de archivos de clase cerrada"
  },
  "storage.inbox_prefix": {
    "label": "Carpeta de documentos entrantes en el almacenamiento"
  },
  "storage.backup_retention_days": {
    "label": "Días de conservación de las copias de seguridad del servidor"
  },
  "integrations.converter_url": {
    "label": "Dirección del conversor de documentos"
  },
  "integrations.converter_login": {
    "label": "Nombre de usuario del conversor"
  },
  "integrations.converter_password": {
    "label": "Contraseña del conversor"
  },
  "integrations.converter_profile": {
    "label": "Modo del conversor",
    "options": {
      "fast-extraction": "Rápido"
    }
  },
  "integrations.converter_classification": {
    "label": "Clasificación de documentos para el conversor"
  },
  "integrations.converter_timeout_sec": {
    "label": "Tiempo de espera del procesamiento de documentos, segundos"
  },
  "integrations.converter_poll_sec": {
    "label": "Intervalo de consulta al conversor, segundos"
  },
  "integrations.converter_request_timeout_sec": {
    "label": "Tiempo de espera de respuesta del conversor, segundos"
  },
  "integrations.converter_result_max_bytes": {
    "label": "Tamaño máximo de la respuesta de texto del conversor, bytes"
  },
  "integrations.converter_text_max_bytes": {
    "label": "Tamaño máximo del texto de un documento devuelto por el conversor, bytes"
  },
  "integrations.converter_max_reruns": {
    "label": "Nuevos intentos de procesar documentos tras un fallo del conversor"
  },
  "integrations.converter_window": {
    "label": "Documentos que el conversor procesa a la vez"
  },
  "integrations.converter_run_deadline_hours": {
    "label": "Duración máxima de una conversión, horas"
  },
  "integrations.converter_accepted_suspect_min": {
    "label": "Minutos para considerar bloqueado un documento cuyo procesamiento no ha empezado"
  },
  "integrations.converter_accepted_rerun_min": {
    "label": "Minutos antes de reenviar un documento bloqueado"
  },
  "integrations.converter_ocr_rerun_delay_min": {
    "label": "Minutos antes de reintentar el reconocimiento de las páginas que no se reconocieron"
  },
  "integrations.converter_doc_error_max": {
    "label": "Reintentos cuando el conversor no puede devolver un documento"
  },
  "integrations.converter_patience_hours": {
    "label": "Tiempo de espera si el conversor no está disponible, horas (0 = sin límite)"
  },
  "integrations.converter_dedup": {
    "label": "Reenvío del mismo archivo al conversor",
    "options": {
      "document": "Buscar un envío previo con el mismo contenido",
      "off": "Volver a enviar cada vez"
    }
  },
  "integrations.converter_formats": {
    "label": "Formatos de documento admitidos para la conversión a texto"
  },
  "integrations.converter_office_test_hook": {
    "label": "Documentos de Office de cuentas de prueba (solo para pruebas)"
  },
  "integrations.connectors_enabled": {
    "label": "Activar conectores"
  },
  "integrations.webhooks_enabled": {
    "label": "Aceptar notificaciones HTTP de los conectores"
  },
  "integrations.webhooks_shared_secret_enabled": {
    "label": "Aceptar un token de envío de tipo Bearer en lugar de una firma"
  },
  "integrations.webhooks_max_body_mb": {
    "label": "Tamaño máximo de una petición de notificación HTTP, MiB"
  },
  "integrations.webhooks_tolerance_sec": {
    "label": "Desfase de reloj admitido para notificaciones HTTP firmadas, segundos"
  },
  "integrations.connectors_packs": {
    "label": "Paquetes de conectores opcionales"
  },
  "integrations.connectors_private_networks": {
    "label": "Redes privadas a las que pueden acceder los conectores"
  },
  "integrations.connectors_folder_roots": {
    "label": "Directorios que pueden leer los conectores de carpetas"
  },
  "integrations.connectors_daily_items": {
    "label": "Elementos diarios por conector"
  },
  "integrations.connectors_daily_mb": {
    "label": "Volumen diario de datos por conector, MiB"
  },
  "integrations.connectors_max_failures": {
    "label": "Ejecuciones con error antes de que se detenga un conector"
  },
  "integrations.connectors_sync_concurrency": {
    "label": "Ejecuciones simultáneas de conectores"
  },
  "integrations.zoom_client_id": {
    "label": "Aplicación de Zoom: Client ID"
  },
  "integrations.zoom_client_secret": {
    "label": "Aplicación de Zoom: secreto de cliente"
  },
  "integrations.google_client_id": {
    "label": "Cliente OAuth de Google: Client ID"
  },
  "integrations.google_client_secret": {
    "label": "Cliente OAuth de Google: secreto de cliente"
  },
  "processing.night_window": {
    "label": "Franja nocturna de procesamiento"
  },
  "processing.chunk": {
    "label": "Fragmentación del texto"
  },
  "processing.budgets": {
    "label": "Presupuestos de texto para el modelo"
  },
  "processing.events": {
    "label": "Extracción de registros de las reuniones"
  },
  "processing.concurrency": {
    "label": "Peticiones simultáneas a los modelos"
  },
  "processing.llm_gate": {
    "label": "Protección contra un exceso de peticiones a los modelos"
  },
  "processing.llm_retry": {
    "label": "Reintentos si el modelo supera el tiempo de espera"
  },
  "processing.retries": {
    "label": "Reintentos de tareas"
  },
  "processing.daytime_token_cap": {
    "label": "Límite de procesamiento diurno, tokens"
  },
  "processing.documents_lane": {
    "label": "Cuándo se procesan los documentos subidos",
    "options": {
      "now": "Al terminar la subida",
      "night": "En la franja nocturna"
    }
  },
  "processing.nighttime_token_cap": {
    "label": "Límite nocturno del modelo, tokens por noche"
  },
  "processing.entity_linking": {
    "label": "Vinculación con empresas y operaciones comerciales"
  },
  "processing.prompts": {
    "label": "Versiones de los prompts"
  },
  "processing.backfill_per_night": {
    "label": "Registros recalculados por noche"
  },
  "processing.profiles_sync_at": {
    "label": "Hora de creación de perfiles de colegas"
  },
  "processing.report_at": {
    "label": "Hora del informe de la mañana"
  },
  "processing.class_move_fault": {
    "label": "Fallo al cambiar la clase de un registro (solo para pruebas)"
  },
  "processing.links_test_hook": {
    "label": "Enlaces para cuentas de prueba (solo para pruebas)"
  },
  "processing.llm_fault": {
    "label": "Fallo del modelo (solo para pruebas)"
  },
  "processing.open_check_fault": {
    "label": "Fallo en la comprobación previa a la apertura (solo para pruebas)"
  },
  "processing.conversion_fault": {
    "label": "Fallo de conversión (solo para pruebas)"
  },
  "processing.disk_guard_fault": {
    "label": "Espacio en disco insuficiente (solo para pruebas)"
  },
  "processing.rebuild_disk": {
    "label": "Comprobación del espacio libre antes de reconstruir los datos de búsqueda"
  },
  "processing.scheduler_interval_sec": {
    "label": "Intervalo de procesamiento, segundos"
  },
  "processing.reclaim_running_on_start": {
    "label": "Reanudar el procesamiento interrumpido al iniciar"
  },
  "processing.converter_holds": {
    "label": "Pausa de la conversión de documentos",
    "options": {
      "": "Sin pausa",
      "new": "Los documentos nuevos quedan en espera",
      "all": "Pausar todo el procesamiento"
    }
  },
  "oauth.enabled": {
    "label": "Inicio de sesión de agentes con cuentas de la empresa"
  },
  "oauth.issuer": {
    "label": "Dirección del proveedor de identidad para agentes (issuer)"
  },
  "oauth.resource_url": {
    "label": "Dirección de la memoria para agentes (resource)"
  },
  "oauth.ca_cert": {
    "label": "Certificado raíz del proveedor de identidad (PEM)"
  },
  "oauth.allowed_clients": {
    "label": "Aplicaciones permitidas"
  },
  "oauth.scope": {
    "label": "Alcance de acceso obligatorio"
  },
  "oauth.timeout_sec": {
    "label": "Tiempo de espera del proveedor de identidad, segundos"
  },
  "oauth.connection_days": {
    "label": "Duración de las conexiones de agentes, días"
  },
  "agent_auth.mode": {
    "label": "Quién gestiona el inicio de sesión de agentes en el navegador",
    "options": {
      "external": "Proveedor de identidad de la empresa (sección «Inicio de sesión de agentes (OAuth)»)",
      "builtin": "La propia memoria con el inicio de sesión de colegas en el portal",
      "off": "Sin inicio de sesión: solo claves personales"
    }
  },
  "agent_auth.clients": {
    "label": "Aplicaciones registradas de antemano (ID de cliente y direcciones de redirección)"
  },
  "agent_auth.cimd_hosts": {
    "label": "Orígenes de los documentos de identidad de aplicaciones (servidor y prefijo de ruta)"
  },
  "agent_auth.cimd_any_https": {
    "label": "Aceptar documentos de identidad de aplicaciones desde cualquier dirección HTTPS"
  },
  "agent_auth.dcr_enabled": {
    "label": "Registro automático de aplicaciones (DCR)"
  },
  "agent_auth.dcr_limits": {
    "label": "Límites del registro automático (per_day_trusted es la cuota diaria para las redes de salida de aplicaciones en la nube)"
  },
  "agent_auth.dcr_trusted_egress": {
    "label": "Redes de salida de aplicaciones en la nube (CIDR) con cuota per_day_trusted compartida en lugar de un límite por red"
  },
  "agent_auth.connection_days": {
    "label": "Duración de las conexiones de agentes con inicio de sesión integrado, días"
  },
  "agent_auth.idle_days": {
    "label": "Días de inactividad antes de desconectar un agente"
  },
  "limits.personal_per_minute": {
    "label": "Peticiones por minuto por clave personal"
  },
  "limits.process_now_per_hour": {
    "label": "Peticiones de «Procesar ahora» por hora y por persona"
  },
  "limits.directory_cache_sec": {
    "label": "Duración de las respuestas del directorio en caché, segundos"
  },
  "limits.personal_keys_max": {
    "label": "Claves personales por persona"
  },
  "limits.projects_per_person": {
    "label": "Espacios que puede crear una persona"
  },
  "limits.service_key_multiplier": {
    "label": "Multiplicador del límite de frecuencia de peticiones para claves de servicio"
  },
  "limits.upload_max_bytes": {
    "label": "Tamaño máximo de subida, bytes"
  },
  "limits.upload_daily": {
    "label": "Subidas diarias por persona, en archivos y MiB"
  },
  "limits.remember_max_tokens": {
    "label": "Longitud máxima de un registro enviado por un agente, tokens"
  },
  "limits.read_default_tokens": {
    "label": "Cantidad predeterminada de texto que se devuelve a un agente, tokens"
  },
  "limits.read_max_tokens": {
    "label": "Cantidad máxima de texto por lectura, tokens"
  },
  "limits.plan_max_items": {
    "label": "Máximo de registros por plan de cambios masivos"
  },
  "limits.preauth": {
    "label": "Límites de peticiones antes de validar la clave"
  },
  "search.domains": {
    "label": "Diccionario de temas (etiquetas temáticas)"
  },
  "search.boosts": {
    "label": "Ajustes del orden de los resultados"
  },
  "search.current_space_boost": {
    "label": "Prioridad del espacio actual"
  },
  "search.max_per_parent": {
    "label": "Fragmentos candidatos por registro"
  },
  "search.snippet_window": {
    "label": "Pasaje del texto que se muestra en los resultados",
    "options": {
      "density": "Donde se concentran más palabras de la consulta",
      "first": "A partir de la primera palabra de la consulta que aparece"
    }
  },
  "search.fts_configs": {
    "label": "Idiomas de búsqueda por palabras clave (configuraciones de búsqueda de texto)"
  },
  "search.org_unreviewed_factor": {
    "label": "Penalización en los resultados para registros de «Conocimiento de la empresa» sin revisar"
  },
  "search.derivation_order_enabled": {
    "label": "Mostrar las reformulaciones justo después del registro de origen en la búsqueda"
  },
  "search.derivation_factor": {
    "label": "Factor de ordenación de las reformulaciones (de 0,1 a 1)"
  },
  "access.origin_allowlist": {
    "label": "Sitios permitidos para agentes en el navegador (Origin)"
  },
  "access.t1_providers": {
    "label": "Proveedores externos de confianza"
  },
  "access.original_link_ttl_sec": {
    "label": "Vigencia del enlace al archivo original, segundos"
  },
  "access.link_signing_key": {
    "label": "Clave de firma de enlaces"
  },
  "access.public_base_url": {
    "label": "Dirección de la memoria en la red de la empresa"
  },
  "access.cloud_agent_base_url": {
    "label": "Dirección de la memoria para agentes en la nube"
  },
  "access.org_spaces_auto_create": {
    "label": "Crear espacios de departamento"
  },
  "access.obo_external_identities": {
    "label": "Aceptar peticiones de identidades externas que actúan en nombre de personas"
  },
  "access.acl_stale_days": {
    "label": "Días antes de que la información de acceso quede desactualizada"
  },
  "access.obo_denial_pause": {
    "label": "Suspensión de la clave tras denegar varias peticiones en nombre de personas"
  },
  "access.trash_days": {
    "label": "Plazo de conservación en la papelera, días"
  },
  "access.workplace_peers": {
    "label": "Servidor del portal"
  },
  "access.test_sessions": {
    "label": "Sesiones de prueba (solo para pruebas)"
  },
  "access.author_rule": {
    "label": "Cuándo puede encontrar un registro la persona que lo creó",
    "options": {
      "legacy": "Si puede leer el espacio que lo contiene",
      "always": "Siempre, en la búsqueda y en las listas"
    }
  },
  "access.personal_upload_default": {
    "label": "Visibilidad predeterminada de los registros nuevos en un espacio personal",
    "options": {
      "closed": "Ocultos para los agentes",
      "open": "Visibles para los agentes tras la comprobación de secretos"
    }
  },
  "access.personal_upload_default_choice": {
    "label": "Permitir que cada persona elija la visibilidad predeterminada de sus registros personales nuevos"
  },
  "access.bulk_open": {
    "label": "Acción masiva «Mostrar a los agentes» en el portal"
  },
  "access.trusted_proxies": {
    "label": "Servidores intermediarios de confianza"
  },
  "access.external_hosts": {
    "label": "Nombres de servidor de agentes externos"
  },
  "access.agent_hosts": {
    "label": "Nombres de servidor de agentes"
  },
  "access.internal_networks": {
    "label": "Redes internas de la empresa"
  },
  "access.system_key_networks": {
    "label": "Redes autorizadas a usar la clave de sistema"
  },
  "access.obo_service_keys": {
    "label": "Emitir claves de servicio para actuar en nombre de personas"
  },
  "access.require_department_code": {
    "label": "Exigir códigos de departamento en la tabla organizativa"
  },
  "access.dismissed_personal": {
    "label": "Espacio personal de quien dejó la empresa",
    "options": {
      "keep": "Conservar indefinidamente",
      "delete": "Eliminar al vencer el plazo de conservación. La próxima ejecución eliminará los espacios personales de quienes ya hayan superado ese plazo desde su salida"
    }
  },
  "access.dismissed_meetings": {
    "label": "Reuniones de una persona que dejó la empresa",
    "options": {
      "transfer": "Confiar las reuniones a la persona depositaria, que pasa a organizarlas",
      "wait": "Mantener las reuniones con la persona que dejó la empresa y devolver las ya transferidas"
    }
  },
  "access.dismissed_custody_after_days": {
    "label": "Días desde la salida hasta que la persona depositaria recibe las reuniones y el acceso"
  },
  "access.dismissed_custody_test": {
    "label": "Acceso de la persona depositaria y traspaso de reuniones en cuentas de prueba (solo en entornos de prueba)"
  },
  "access.dismissed_retention_days": {
    "label": "Días antes de eliminar el espacio personal de una cuenta de prueba"
  },
  "access.dismissed_custody": {
    "label": "Qué puede leer la persona depositaria en el espacio personal de quien dejó la empresa",
    "options": {
      "all": "Todos los registros. Para los cerrados se exige confirmación y se anota un evento en el historial de auditoría",
      "open": "Solo los registros abiertos. De los cerrados solo se muestra la cantidad",
      "off": "Sin acceso. Se conserva el espacio personal sin que nadie pueda leerlo"
    }
  },
  "access.mass_deactivation_share": {
    "label": "Umbral para pedir confirmación al importar la tabla organizativa completa, fracción"
  },
  "access.space_invite_days": {
    "label": "Vigencia de las invitaciones a proyectos, días"
  },
  "access.test_leftovers_scope": {
    "label": "Dónde eliminar registros de cuentas de prueba desactivadas",
    "options": {
      "off": "En ningún espacio",
      "org": "Solo en «Conocimiento de la empresa»",
      "all": "En todos sus espacios"
    }
  },
  "access.test_leftovers_grace_minutes": {
    "label": "Periodo de gracia antes de eliminar los registros de prueba, minutos"
  },
  "access.test_purge": {
    "label": "Eliminar definitivamente los datos de cuentas de prueba desactivadas",
    "options": {
      "off": "No",
      "auto": "Sí, cada hora"
    }
  },
  "access.test_purge_after_hours": {
    "label": "Horas antes de eliminar definitivamente los datos de prueba"
  },
  "access.test_purge_max": {
    "label": "Máximo de objetos de un mismo tipo por ejecución"
  },
  "access.plan_agent_max_items": {
    "label": "Pasos del plan de cambios que un agente puede aplicar sin intervención de una persona"
  },
  "access.plan_ttl_minutes": {
    "label": "Vigencia del plan de cambios masivos, minutos"
  },
  "access.promote_confirmation": {
    "label": "Quién confirma el traslado de un agente a un espacio compartido",
    "options": {
      "human": "Una persona en el portal",
      "off": "Sin confirmación. El agente se traslada de inmediato"
    }
  },
  "access.promote_confirmation_ttl_hours": {
    "label": "Plazo de espera de las solicitudes de traslado de agentes, horas"
  },
  "access.agent_member_add": {
    "label": "Quién añade integrantes a un espacio",
    "options": {
      "workplace": "Solo la persona titular en el portal",
      "allow": "También el agente de la persona titular"
    }
  },
  "access.correct_non_participant": {
    "label": "Correcciones de personas con acceso de solo lectura",
    "options": {
      "proposed": "Proponer para que confirme quien creó el registro o quien tiene la titularidad",
      "deny": "Denegar"
    }
  },
  "access.org_review_enabled": {
    "label": "Revisión de «Conocimiento de la empresa» por la curaduría"
  },
  "access.org_review_days": {
    "label": "Días antes de que los registros sin revisar vuelvan a la cola"
  },
  "access.org_review_queue_limit": {
    "label": "Registros por página de revisión de «Conocimiento de la empresa»"
  },
  "access.org_review_community_teams": {
    "label": "Departamentos necesarios para la confirmación de la comunidad"
  },
  "access.org_review_digest": {
    "label": "Correo electrónico semanal a la curaduría"
  },
  "access.morning_note": {
    "label": "Nota personal de la mañana por correo electrónico"
  },
  "access.profile_enabled": {
    "label": "Perfiles profesionales de colegas"
  },
  "access.profile": {
    "label": "Límites de los perfiles profesionales"
  },
  "access.space_guide_enabled": {
    "label": "Mapa «Cómo trabajamos»"
  },
  "access.space_guide": {
    "label": "Límite del mapa «Cómo trabajamos»"
  },
  "access.export_space_enabled": {
    "label": "Exportación de espacios desde el portal"
  },
  "access.export_space_role": {
    "label": "Quién puede exportar un espacio de equipo o proyecto"
  },
  "limits.export_daily": {
    "label": "Exportaciones de espacios por persona en 24 horas"
  },
  "access.instruction_marking": {
    "label": "Marcado de líneas que parecen instrucciones en las respuestas a agentes",
    "options": {
      "inline": "Línea de aviso del servidor y prefijo en cada línea",
      "notice": "Solo la línea de aviso del servidor",
      "off": "Desactivado"
    }
  },
  "access.mcp_output_schemas": {
    "label": "Esquemas de salida de las herramientas para agentes",
    "options": {
      "open": "Compatible con actualizaciones",
      "strict": "Estricto, según el contrato",
      "none": "No se envían"
    }
  },
  "access.mcp_tools_profile": {
    "label": "Herramientas que se enumeran para los agentes",
    "options": {
      "core": "Herramientas principales y dos distribuidores de llamadas",
      "full": "Todas las herramientas"
    }
  },
  "access.mcp_response_detail": {
    "label": "Detalle de las respuestas estructuradas para agentes",
    "options": {
      "lean": "Reducido, sin campos de servicio",
      "full": "Completo, tal como lo devuelve REST"
    }
  },
  "onboarding.readme_templates_enabled": {
    "label": "Descripciones de espacios a partir de plantillas"
  },
  "onboarding.space_overview_enabled": {
    "label": "Visión general del espacio"
  },
  "onboarding.addable_enabled": {
    "label": "Sugerir que cada persona añada sus reuniones a un proyecto"
  },
  "meetings.consent_version": {
    "label": "Versión del texto de consentimiento"
  },
  "meetings.consent_text": {
    "label": "Texto de consentimiento de quienes participan"
  },
  "meetings.upload_ticket_ttl_sec": {
    "label": "Vigencia del enlace para subir una reunión, segundos"
  },
  "meetings.upload_max_mb": {
    "label": "Tamaño máximo de la transcripción, MB"
  },
  "meetings.notify_participants": {
    "label": "Avisar por correo electrónico a quienes participan en la reunión"
  },
  "open_check.enabled": {
    "label": "Comprobación previa a la apertura de registros"
  },
  "open_check.disabled_rules": {
    "label": "Reglas desactivadas"
  },
  "open_check.packs": {
    "label": "Paquetes de reglas"
  },
  "open_check.extra_rules": {
    "label": "Patrones personalizados"
  },
  "open_check.nda_customers": {
    "label": "Clientes con NDA"
  },
  "open_check.timeout_sec": {
    "label": "Tiempo de espera de la comprobación por registro, segundos"
  },
  "open_check.despite_enabled": {
    "label": "Hacer accesible a los agentes"
  },
  "open_check.despite_projects": {
    "label": "Hacer accesible a los agentes en equipos y proyectos"
  },
  "open_check.despite_scans_text": {
    "label": "Solo texto de escaneos"
  },
  "security.mode": {
    "label": "Modo de seguridad",
    "options": {
      "basic": "«basic» (sin firmas de personas)",
      "advanced": "«advanced» (segundas firmas y llaves de seguridad)"
    }
  },
  "security.downgrade_delay_hours": {
    "label": "Espera antes de volver a «basic», horas"
  },
  "admin.webauthn_aaguids": {
    "label": "Modelos de llaves de seguridad vinculadas a un dispositivo (AAGUID)"
  },
  "open_check.recheck_on_nda_change": {
    "label": "Volver a comprobar los registros abiertos si se amplía la lista de clientes con NDA"
  },
  "open_check.recheck_batch": {
    "label": "Registros por paso de la nueva comprobación"
  },
  "observability.otlp_endpoint": {
    "label": "Dirección del colector de métricas (OTLP)"
  },
  "observability.log_level": {
    "label": "Nivel de registro"
  },
  "observability.outcomes": {
    "label": "Resultados de búsqueda"
  },
  "observability.audit_open_reads": {
    "label": "Auditoría de la lectura de registros abiertos si falla el historial de auditoría",
    "options": {
      "spool": "Guardar el evento en la cola de salida y atender la petición",
      "strict": "Rechazar la petición si se pierde el evento"
    }
  },
  "locale.mcp_language": {
    "label": "Idioma de las herramientas MCP para agentes",
    "options": {
      "en": "Inglés",
      "ru": "Ruso"
    }
  },
  "locale.language": {
    "label": "Idioma de la instalación",
    "options": {
      "en": "Inglés",
      "ru": "Ruso",
      "de": "Alemán",
      "es": "Español",
      "fr": "Francés"
    }
  },
  "locale.languages": {
    "label": "Idiomas de interfaz disponibles"
  },
  "locale.timezone": {
    "label": "Zona horaria de la instalación"
  },
  "locale.product_name": {
    "label": "Nombre del sistema"
  },
  "locale.legacy_charset": {
    "label": "Codificación de texto antigua",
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
    "label": "Inicio de sesión de la administración a través del proveedor de identidad"
  },
  "admin.oidc_client_id": {
    "label": "Cliente del proveedor de identidad para el panel de administración"
  },
  "admin.oidc_client_secret": {
    "label": "Secreto del cliente del proveedor de identidad para el panel de administración"
  },
  "admin.oidc_redirect_uri": {
    "label": "Dirección de redirección del panel de administración"
  },
  "admin.ad_admin_group": {
    "label": "Grupo de administración de AD (opcional)"
  },
  "admin.oidc_username_form": {
    "label": "Formato del nombre de usuario de la administración en el proveedor de identidad",
    "options": {
      "any": "Nombre de usuario corto o UPN completo",
      "account": "Solo nombre de usuario corto (sAMAccountName)",
      "upn": "Solo UPN completo con dominio"
    }
  },
  "admin.networks": {
    "label": "Redes desde las que se puede abrir el panel de administración"
  },
  "admin.webauthn_rp_id": {
    "label": "Nombre del panel de administración para las llaves de seguridad (RP ID)"
  },
  "admin.webauthn_origins": {
    "label": "Orígenes del panel de administración"
  },
  "admin.webauthn_uv": {
    "label": "Verificación de identidad en la llave de seguridad",
    "options": {
      "required": "Obligatoria (PIN o huella)",
      "preferred": "Preferida"
    }
  },
  "admin.webauthn_required": {
    "label": "Exigir una llave de seguridad para iniciar sesión"
  },
  "admin.webauthn_min_keys": {
    "label": "Mínimo de llaves de seguridad por persona de la administración"
  },
  "admin.stepup_max_min": {
    "label": "Tiempo máximo desde el último toque de la llave de seguridad para firmar, minutos"
  },
  "admin.session_max_min": {
    "label": "Duración de la sesión de administración, minutos (máximo 60 en «advanced»)"
  },
  "admin.session_idle_min": {
    "label": "Tiempo de espera por inactividad de la administración, minutos (máximo 15 en «advanced»)"
  },
  "admin.tool_sessions": {
    "label": "Sesiones de herramientas"
  },
  "admin.tool_session_max_min": {
    "label": "Duración de las sesiones de herramientas, minutos"
  },
  "admin.second_signature": {
    "label": "Segunda firma (según el modo de seguridad)",
    "options": {
      "off": "Desactivada (se ignora en «basic»)",
      "on": "Activada (se exige siempre en «advanced»)"
    }
  },
  "admin.second_signature_ttl_hours": {
    "label": "Vigencia de la solicitud de segunda firma, horas"
  },
  "admin.system_key_admin": {
    "label": "Acceso a la API de administración con la clave de sistema"
  },
  "admin.local_login": {
    "label": "Inicio de sesión de admin@local",
    "options": {
      "open": "Abierto",
      "breakglass": "Solo acceso de emergencia",
      "off": "Cerrado"
    }
  },
  "admin.local_totp_required": {
    "label": "Segundo factor obligatorio para la administración local"
  },
  "access.local_totp_required": {
    "label": "Código de la aplicación de autenticación obligatorio al iniciar sesión en el espacio de trabajo con correo y contraseña"
  },
  "admin.auditor_key_access": {
    "label": "Acceso de la auditoría de seguridad al historial de auditoría con una clave de agente"
  },
  "admin.service_keys_by_fingerprint": {
    "label": "Registrar claves de servicio solo por huella"
  },
  "admin.breakglass_max_hours": {
    "label": "Acceso de emergencia, horas"
  },
  "admin.bastion_cidrs": {
    "label": "Direcciones de los servidores bastión"
  },
  "admin.alert_recipients": {
    "label": "Direcciones de correo para recibir alertas"
  },
  "admin.alert_digest_hour": {
    "label": "Hora del resumen diario"
  },
  "admin.audit_show_personal_titles": {
    "label": "Títulos de registros personales en el historial de auditoría"
  },
  "admin.search_quality_query_texts": {
    "label": "Búsquedas frecuentes sin resultados"
  },
  "access.obo_read_consent": {
    "label": "Lectura en nombre de personas",
    "options": {
      "legacy": "Sin consentimiento",
      "consent": "Solo con el consentimiento de la persona",
      "off": "Desactivada para todas las personas"
    }
  },
  "access.obo_read_consent_days": {
    "label": "Vigencia del consentimiento para leer en nombre de otra persona, días"
  },
  "access.obo_read_alert_people_day": {
    "label": "Umbral de alerta de personas en cuyo nombre se lee al día"
  },
  "observability.audit_ship_mode": {
    "label": "Enviar el historial de auditoría a un destino externo",
    "options": {
      "off": "Desactivado",
      "file": "A archivos (entorno de pruebas)",
      "syslog_tls": "Syslog mediante TLS"
    }
  },
  "observability.audit_ship_target": {
    "label": "Destino del historial de auditoría"
  },
  "observability.audit_ship_batch": {
    "label": "Eventos del historial de auditoría por lote"
  },
  "observability.audit_ship_interval_sec": {
    "label": "Intervalo de envío del historial de auditoría, segundos"
  },
  "observability.audit_ship_lag_sec": {
    "label": "Demora de lectura del historial de auditoría, segundos"
  },
  "observability.audit_archive_mode": {
    "label": "Archivo del historial de auditoría",
    "options": {
      "off": "Desactivado (el historial conserva todos los meses)",
      "export": "Exportar los meses anteriores y conservarlos en el historial",
      "export_and_drop": "Exportar los meses anteriores y eliminarlos del historial"
    }
  },
  "observability.audit_retention_months": {
    "label": "Meses que se conservan en el historial de auditoría antes de archivarlos"
  },
  "observability.audit_archive_keep_months": {
    "label": "Meses de conservación en el archivo tras retirarlos del historial (0 = indefinidamente)"
  },
  "edge.export_enabled": {
    "label": "Enviar registros abiertos al perímetro externo"
  },
  "edge.deadman_theta_sec": {
    "label": "Segundos sin contacto antes de que el perímetro externo deje de proporcionar datos"
  },
  "edge.revoke_lag_warn_sec": {
    "label": "Umbral de aviso por demora en la revocación, segundos"
  },
  "edge.revoke_lag_alarm_sec": {
    "label": "Umbral de alerta por demora en la revocación, segundos"
  },
  "edge.reconcile_light_min": {
    "label": "Intervalo de conciliación del perímetro externo, minutos"
  },
  "edge.reconcile_full_hour": {
    "label": "Hora de la conciliación nocturna completa"
  },
  "edge.projection_refresh_sec": {
    "label": "Intervalo de actualización completa de permisos del perímetro externo, segundos"
  },
  "edge.originals_max_mib": {
    "label": "Tamaño máximo de archivo original en el perímetro externo, MiB"
  },
  "edge.max_concurrent_per_connection": {
    "label": "Peticiones simultáneas por conexión"
  },
  "edge.connection_expiry_warn_days": {
    "label": "Días de aviso antes de que caduque la conexión"
  },
  "edge.bridge_url": {
    "label": "Dirección del puente del perímetro externo"
  },
  "edge.ldap_require_ldaps": {
    "label": "Exigir LDAPS para las contraseñas de inicio de sesión externo (se rechazan StartTLS y las conexiones sin cifrar; desactivado de forma predeterminada en «basic»)"
  },
  "access.https_port": {
    "label": "Puerto HTTPS de la puerta de enlace (0 = desactivado)"
  },
  "edge.quota_mode": {
    "label": "Cuotas diarias de acceso externo",
    "options": {
      "observe": "Observar",
      "enforce": "Aplicar"
    }
  },
  "edge.quota_daily": {
    "label": "Cuotas diarias por persona"
  },
  "edge.max_new_connections_alert_day": {
    "label": "Umbral de alerta de conexiones nuevas por persona al día"
  },
  "edge.geo_alert_enabled": {
    "label": "Alerta por un prefijo de red nuevo en una conexión externa"
  },
  "edge.probe_enabled": {
    "label": "Sonda de la dirección externa"
  },
  "edge.probe_base_url": {
    "label": "Dirección externa que comprueba la sonda"
  },
  "edge.probe_connect_addr": {
    "label": "Punto de escucha externo del servidor intermediario compartido para la sonda"
  },
  "edge.probe_inner_hosts": {
    "label": "Nombres de servidores internos que no deben aparecer en la dirección externa"
  },
  "edge.probe_interval_min": {
    "label": "Intervalo entre comprobaciones de la sonda, minutos"
  },
  "edge.synthetic_login_enabled": {
    "label": "Inicio de sesión de prueba automático"
  },
  "edge.synthetic_login_account": {
    "label": "Cuenta de inicio de sesión de prueba automático"
  },
  "edge.synthetic_login_interval_min": {
    "label": "Intervalo del inicio de sesión de prueba automático, minutos"
  },
  "edge.geoip_db_path": {
    "label": "Archivo de la base de datos de países y redes (reservado)"
  },
  "admin.alert_work_hours": {
    "label": "Horario laboral para las alertas diurnas"
  },
  "admin.alert_cooldown_min": {
    "label": "Tiempo entre avisos de la misma alerta, minutos"
  },
  "edge.login_enabled": {
    "label": "Inicio de sesión externo activado"
  },
  "edge.login_groups": {
    "label": "Grupos de AD que pueden activar «Acceso externo» (en blanco, nadie puede activarlo)"
  },
  "edge.deny_groups": {
    "label": "Grupos sin permiso para iniciar sesión desde fuera"
  },
  "edge.deny_admin_count": {
    "label": "Denegar el acceso a cuentas con el indicador adminCount activo"
  },
  "edge.decoy_guids": {
    "label": "Cuentas señuelo"
  },
  "edge.login_domain": {
    "label": "Dominio de correo para nombres de usuario cortos"
  },
  "edge.optin_first_confirm": {
    "label": "Primera activación de «Acceso externo»",
    "options": {
      "office_or_support": "Desde la oficina o con confirmación de soporte técnico",
      "none": "Sin confirmación"
    }
  },
  "edge.office_networks": {
    "label": "Redes de la oficina (sin incluir la VPN)"
  },
  "edge.ad_lockout_threshold": {
    "label": "Umbral de bloqueo de AD (−1 = desconocido: no se comprueban las contraseñas)"
  },
  "edge.ad_lockout_window_min": {
    "label": "Intervalo del contador de contraseñas incorrectas de AD, minutos"
  },
  "edge.ad_pdc": {
    "label": "Controlador de dominio principal (emulador de PDC): un controlador de «Inicio de sesión y LDAP» con el mismo nombre de servidor o la misma dirección IP"
  },
  "edge.ad_state_max_age_hours": {
    "label": "Antigüedad máxima de la información de AD, horas"
  },
  "edge.ad_sweep_min": {
    "label": "Intervalo de comprobación del directorio, minutos"
  },
  "edge.ad_pso_visible": {
    "label": "Confirmación de TI de que las políticas de contraseñas (PSO) son visibles"
  },
  "edge.badpwd_reserve_min": {
    "label": "Mínimo de intentos de contraseña reservados para la persona"
  },
  "edge.password_failures_per_window": {
    "label": "Máximo de intentos con contraseña incorrecta por intervalo"
  },
  "edge.password_window_min": {
    "label": "Intervalo mínimo para contar los intentos de contraseña, minutos"
  },
  "edge.password_failures_per_day": {
    "label": "Fallos de inicio de sesión externo por cuenta al día"
  },
  "edge.team_link_failures_per_hour": {
    "label": "Inicios de sesión rechazados por enlace de equipo por hora"
  },
  "edge.team_link_failures_per_day": {
    "label": "Inicios de sesión rechazados por enlace de equipo al día"
  },
  "edge.link_failures_before_freeze": {
    "label": "Contraseñas incorrectas por enlace personal antes de congelarlo"
  },
  "edge.team_link_pause_min": {
    "label": "Pausa automática de un enlace de equipo, minutos"
  },
  "edge.personal_links": {
    "label": "Enlaces personales de inicio de sesión para el personal"
  },
  "edge.agents_admit_default": {
    "label": "Sin directorio: toda cuenta activa está admitida desde fuera"
  },
  "edge.agents_idle_days": {
    "label": "Sin directorio: el acceso desde fuera queda en reposo tras tantos días sin iniciar sesión en el espacio de trabajo (0 — desactivado)"
  },
  "edge.record_link_base": {
    "label": "Dirección del espacio de trabajo para enlaces a registros de los agentes de fuera"
  },
  "edge.search_semantic": {
    "label": "Búsqueda por significado para agentes conectados desde fuera"
  },
  "edge.meeting_statuses": {
    "label": "Estados de los participantes de reuniones para agentes conectados desde fuera"
  },
  "edge.global_binds_per_min": {
    "label": "Comprobaciones de contraseña para el inicio de sesión externo por minuto"
  },
  "edge.spray_alert_accounts_10min": {
    "label": "Alerta por intentos fallidos en distintas cuentas en 10 minutos"
  },
  "edge.spray_pause_accounts_10min": {
    "label": "Pausa automática por intentos fallidos en distintas cuentas en 10 minutos"
  },
  "edge.spray_alert_group_percent": {
    "label": "Alerta: parte del grupo de acceso con intentos fallidos en 10 minutos, %"
  },
  "edge.spray_pause_group_percent": {
    "label": "Pausa automática: parte del grupo de acceso con intentos fallidos en 10 minutos, %"
  },
  "edge.spray_auto_pause": {
    "label": "Pausa automática ante intentos de adivinar contraseñas en distintas cuentas"
  },
  "edge.login_step_floor_ms": {
    "label": "Tiempo mínimo de respuesta por paso de inicio de sesión, ms"
  },
  "edge.login_check_timeout_sec": {
    "label": "Tiempo de espera para comprobar la contraseña, segundos"
  },
  "edge.check_unhealthy_queue": {
    "label": "Umbral de comprobaciones en cola para marcar el inicio de sesión como degradado"
  },
  "edge.login_ip_limits": {
    "label": "Límites de la página de inicio de sesión por dirección y nombre de usuario"
  },
  "edge.nat_cidrs": {
    "label": "Direcciones NAT compartidas de la empresa (límites más altos)"
  },
  "edge.mfa_mode": {
    "label": "Segundo factor",
    "options": {
      "off": "Desactivado",
      "optional": "Opcional",
      "required": "Obligatorio"
    }
  },
  "edge.access_token_min": {
    "label": "Vigencia del token de acceso, minutos"
  },
  "edge.connection_idle_days": {
    "label": "Inactividad máxima de la conexión, días"
  },
  "edge.connection_max_days": {
    "label": "Duración máxima de la conexión, días"
  },
  "edge.max_active_connections": {
    "label": "Conexiones por persona"
  },
  "edge.login_session_hours": {
    "label": "Duración de la sesión con segundo factor, horas"
  },
  "edge.login_session_hours_no_mfa": {
    "label": "Duración de la sesión sin segundo factor, horas"
  },
  "edge.grant_ttl_min": {
    "label": "Vigencia de la autorización antes del intercambio del código, minutos"
  },
  "edge.refresh_reuse_grace_sec": {
    "label": "Intervalo para repetir una renovación, segundos"
  },
  "edge.refresh_reuse_action": {
    "label": "Acción al reutilizar un token de renovación",
    "options": {
      "revoke_connection": "Revocar la conexión",
      "reject_only": "Solo rechazar y avisar"
    }
  },
  "edge.account_page_enabled": {
    "label": "Página «Mis conexiones» fuera de la red de la empresa"
  },
  "edge.disabled_clients": {
    "label": "Aplicaciones desactivadas"
  },
  "edge.mfa_provider": {
    "label": "Tipo de segundo factor",
    "options": {
      "totp": "Aplicación de autenticación"
    }
  },
  "edge.mfa_required_grace_days": {
    "label": "Periodo de gracia de las conexiones sin segundo factor tras exigirlo, días"
  },
  "edge.code_failures_per_window": {
    "label": "Máximo de códigos incorrectos por intervalo"
  },
  "edge.code_failures_per_day": {
    "label": "Máximo de códigos incorrectos por día"
  },
  "edge.code_failures_window_min": {
    "label": "Intervalo para contar los códigos incorrectos, minutos"
  },
  "edge.code_lock_min": {
    "label": "Duración del bloqueo tras introducir códigos incorrectos, minutos"
  },
  "edge.mfa_fresh_login_min": {
    "label": "Antigüedad máxima de la sesión para configurar el segundo factor, minutos"
  },
  "edge.mfa_pending_ttl_min": {
    "label": "Tiempo de espera para el primer código de configuración, minutos"
  },
  "edge.mfa_issuer_label": {
    "label": "Nombre en la aplicación de autenticación"
  },
  "edge.recovery_low_threshold": {
    "label": "Avisar si quedan tantos códigos de recuperación o menos"
  },
  "edge.c2_enabled": {
    "label": "Escritura desde fuera"
  },
  "edge.c2_actions": {
    "label": "Acciones permitidas desde fuera"
  },
  "edge.c2_pause": {
    "label": "Umbrales de pausa de la escritura desde fuera"
  },
  "edge.calls_wait_sec": {
    "label": "Espera de la respuesta a una llamada desde fuera, segundos"
  },
  "edge.calls_body_max_mib": {
    "label": "Archivo más grande dentro de una llamada desde fuera, MiB"
  },
  "edge.calls_upload_link_sec": {
    "label": "Validez del enlace de subida para llamadas desde fuera, segundos"
  },
  "access.agent_project_create": {
    "label": "Quién crea los espacios de proyecto para los agentes",
    "options": {
      "workplace": "Solo una persona en el espacio de trabajo",
      "allow": "El agente lo crea"
    }
  },
  "ldap.servers": {
    "label": "Controladores de directorio"
  },
  "ldap.port": {
    "label": "Puerto"
  },
  "ldap.connect_timeout_sec": {
    "label": "Tiempo de espera de conexión, s"
  },
  "ldap.timeout_sec": {
    "label": "Tiempo de espera de operación, s"
  },
  "ldap.tls_mode": {
    "label": "Modo"
  },
  "ldap.insecure_ack": {
    "label": "Entiendo que sin cifrado las contraseñas se transmiten en claro por la red, incluidas las del inicio de sesión externo"
  },
  "ldap.ca_cert": {
    "label": "Certificado raíz del directorio (PEM)"
  },
  "ldap.tls_server_name": {
    "label": "Nombre del servidor en el certificado"
  },
  "ldap.bind_dn": {
    "label": "DN de la cuenta de servicio"
  },
  "ldap.bind_password": {
    "label": "Contraseña de la cuenta de servicio"
  },
  "ldap.base_dn": {
    "label": "Dónde buscar personas (DN base)"
  },
  "ldap.user_filter": {
    "label": "Filtro de búsqueda de personas"
  },
  "ldap.attributes": {
    "label": "Nombres de atributos"
  },
  "ldap.login_groups": {
    "label": "Grupos de acceso"
  },
  "ldap.nested_groups": {
    "label": "Incluir grupos anidados"
  },
  "ldap.domains": {
    "label": "Dominios permitidos para iniciar sesión"
  },
  "ldap.group_sync_minutes": {
    "label": "Intervalo de comprobación de grupos, minutos"
  },
  "ldap.group_stale_hours": {
    "label": "Caducidad de la pertenencia sin comprobación, horas"
  },
  "ldap.group_max_members": {
    "label": "Tamaño máximo del grupo"
  },
  "ldap.project_groups_base": {
    "label": "Rama de grupos para espacios"
  },
  "access.session_days": {
    "label": "Duración de la sesión, días"
  },
  "access.session_idle_hours": {
    "label": "Límite de inactividad, horas"
  },
  "access.support_contact": {
    "label": "Contacto de soporte técnico"
  },
  "ldap.failure_window_minutes": {
    "label": "Intervalo de intentos fallidos, minutos"
  },
  "ldap.max_failures_per_login": {
    "label": "Por cuenta"
  },
  "ldap.max_failures_per_ip": {
    "label": "Por dirección"
  },
  "ldap.enabled": {
    "label": "Inicio de sesión en el portal con la cuenta de la empresa activado"
  },
  "ldap.password_login": {
    "label": "Contraseña del directorio en la página de inicio de sesión del portal"
  },
  "oidc.issuer": {
    "label": "Emisor (issuer)"
  },
  "oidc.ca_cert": {
    "label": "Certificado raíz del proveedor de identidad (PEM)"
  },
  "oidc.timeout_sec": {
    "label": "Tiempo de espera, s"
  },
  "oidc.private_networks": {
    "label": "Redes privadas del proveedor"
  },
  "oidc.client_id": {
    "label": "ID del cliente"
  },
  "oidc.client_secret": {
    "label": "Secreto del cliente"
  },
  "oidc.redirect_uri": {
    "label": "URL de retorno"
  },
  "oidc.scopes": {
    "label": "Alcances"
  },
  "oidc.login_groups": {
    "label": "Grupos de acceso"
  },
  "oidc.claims": {
    "label": "Nombres de declaraciones"
  },
  "oidc.enabled": {
    "label": "Inicio de sesión en el portal con el proveedor de identidad activado"
  },
  "smtp.host": {
    "label": "Servidor de correo"
  },
  "smtp.port": {
    "label": "Puerto"
  },
  "smtp.security": {
    "label": "Cifrado"
  },
  "smtp.insecure_ack": {
    "label": "Entiendo que, sin cifrado, el nombre de usuario, la contraseña y los mensajes viajan por la red en claro"
  },
  "smtp.ca_cert": {
    "label": "Certificado raíz del servidor (PEM)"
  },
  "smtp.timeout_sec": {
    "label": "Tiempo de espera, s"
  },
  "smtp.username": {
    "label": "Nombre de usuario"
  },
  "smtp.password": {
    "label": "Contraseña"
  },
  "smtp.from_address": {
    "label": "Dirección de envío"
  },
  "smtp.from_name": {
    "label": "Nombre de envío"
  },
  "access.workplace_url": {
    "label": "URL del portal para enlaces"
  },
  "smtp.admin_email": {
    "label": "Correo de notificaciones para la administración"
  },
  "smtp.max_attempts": {
    "label": "Intentos por mensaje"
  },
  "smtp.retry_base_sec": {
    "label": "Espera inicial antes del reintento, s"
  },
  "smtp.keep_days": {
    "label": "Conservación del historial de correo, días"
  },
  "smtp.enabled": {
    "label": "Envío de correo activado"
  }
};
