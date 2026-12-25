// External access settings in Spanish. Same groups and fields as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { EdgeGroup } from "../../lib/edge-form";
type Stage = "P0" | "1a" | "1b" | "1c" | "1d" | "1e" | "1f" | "S2-3" | "4" | "E2" | "5";

export const GROUPS_BY_STAGE: Messages<typeof en.GROUPS_BY_STAGE> = {

  P0: [],

  "1a": [],

  "1b": [
    { title: "Exportación al perímetro externo", hint: "El perímetro externo es una copia externa de solo lectura de los registros abiertos. Activa la exportación desde una sesión personal de administración (con una segunda firma en modo «advanced»), solo si el exportador funciona y se han superado las comprobaciones de red.", fields: [
      { key: "export_enabled", kind: "bool", label: "Enviar registros abiertos al perímetro externo", category: "edge" },
      { key: "bridge_url", kind: "text", label: "URL del puente del perímetro externo", placeholder: "https://bridge.example.test",
        hint: "El puente recibe la copia y las revocaciones. Su dirección está fijada en las anclas de confianza de la red interna. En modo «basic», usa https://memory-relay:8445 (un servicio de este servidor que se configura durante el despliegue). En modo «advanced», usa la dirección del servidor del puente.", category: "edge" },
      { key: "originals_max_mib", kind: "number", label: "Tamaño máximo de archivo original en el perímetro externo, MiB", hint: "1–20. Los archivos de mayor tamaño solo están disponibles en la red interna. El enlace que configura deploy/compose/setup edge-link no exporta originales.", category: "edge" },
    ] },
    { title: "Vigencia de la copia y revocación", hint: "El perímetro externo deja de proporcionar datos si pierde el contacto con la memoria durante demasiado tiempo. Las revocaciones de registros deberían llegar en pocos segundos.", fields: [
      { key: "deadman_theta_sec", kind: "number", label: "Segundos sin contacto antes de dejar de proporcionar datos", hint: "60–600, dentro de los límites fijados en las anclas de confianza.", category: "edge" },
      { key: "revoke_lag_warn_sec", kind: "number", label: "Umbral de aviso por demora en la revocación, s", hint: "5–300.", category: "edge" },
      { key: "revoke_lag_alarm_sec", kind: "number", label: "Umbral de alarma por demora en la revocación, s", hint: "30–900.", category: "edge" },
    ] },
    { title: "Conciliación y permisos", fields: [
      { key: "reconcile_light_min", kind: "number", label: "Intervalo de conciliación del perímetro externo, minutos", hint: "5–60.", category: "edge" },
      { key: "reconcile_full_hour", kind: "number", label: "Hora de la conciliación nocturna completa", hint: "0–23, en la hora del servidor.", category: "edge" },
      { key: "projection_refresh_sec", kind: "number", label: "Intervalo de actualización completa de permisos del perímetro externo, s", hint: "60–3600. Las reducciones de permisos se envían de inmediato.", category: "edge" },
    ] },
    { title: "Conexiones de agentes", fields: [
      { key: "max_concurrent_per_connection", kind: "number", label: "Peticiones simultáneas por conexión", hint: "1–8.", category: "edge" },
      { key: "connection_expiry_warn_days", kind: "number", label: "Días de aviso antes de que caduque la conexión", hint: "1–14.", category: "edge" },
    ] },
  ],

  "1c": [
    { title: "Canal del directorio para el inicio de sesión externo", hint: "El servicio de autenticación envía al directorio las contraseñas de inicio de sesión externo por el canal configurado en «Inicio de sesión y LDAP». Con un aviso en las comprobaciones de red, el modo «basic» permite usar StartTLS o tráfico sin cifrar (si se reconoce el riesgo). El modo «advanced» exige LDAPS.", fields: [
      { category: "edge", key: "ldap_require_ldaps", kind: "bool", label: "Comprobar las contraseñas de inicio de sesión externo solo mediante LDAPS", hint: "Rechaza StartTLS y el inicio de sesión sin cifrar. Esta opción está desactivada de forma predeterminada en modo «basic» y es obligatoria en modo «advanced», que exige una segunda firma para desactivarla. Mientras esté permitido el inicio de sesión externo, los cambios requieren una sesión personal de administración." },
    ] },
  ],

  "1d": [
    { title: "Cuotas diarias", hint: "Las cuotas limitan lo que cada persona puede hacer desde fuera al día, sumando todas sus conexiones y agentes. Una instalación nueva aplica las cuotas: las peticiones que las superan se rechazan con un mensaje que indica cuándo se renueva la cuota. Para observar primero, elige la observación: las peticiones que superan las cuotas se registran, pero se permiten, y el informe de cuotas en «Alertas» y el resumen de la mañana muestran a quién se le habrían rechazado las peticiones. En modo «advanced», la escritura desde fuera solo se abre si se aplican las cuotas; en modo «basic», la observación no cierra nada y el guardado indica que las cuotas solo cuentan. En modo «advanced», volver a la observación o cambiar las cuotas requiere una segunda firma. En modo «basic», el cambio es inmediato y genera una alerta de gravedad alta.", fields: [
      { category: "edge", key: "quota_mode", kind: "text", label: "Modo de cuotas", hint: "«observe»: solo registra las peticiones. «enforce»: rechaza las peticiones que superan la cuota e indica cuándo se restablece y con quién ponerse en contacto." },
      { category: "edge", key: "quota_daily", kind: "json", label: "Cuotas diarias por persona",
        hint: "«search», «read» y «list»: peticiones. «text_tokens»: texto entregado. «originals» y «originals_mib»: archivos y MiB. «c2_items» y «c2_mib»: peticiones de escritura y MiB. «tz»: zona horaria para el cómputo diario." },
    ] },
    { title: "Alertas de conexión", hint: "La conexión continúa. Las alertas aparecen en la página «Alertas» y se incluyen en el resumen periódico diario si se ha configurado el correo de alertas.", fields: [
      { category: "edge", key: "max_new_connections_alert_day", kind: "number", label: "Umbral de alerta de conexiones nuevas por persona al día", hint: "1–100." },
      { category: "edge", key: "geo_alert_enabled", kind: "bool", label: "Alerta por un prefijo de red nuevo en una conexión externa" },
      { category: "edge", key: "geoip_db_path", kind: "text", label: "Archivo de la base de datos de países y redes (reservado)", hint: "Reservado. Esta versión lee el ajuste, pero no abre la base de datos. Las alertas de red usan prefijos IPv4 /16 e IPv6 /32." },
    ] },
    { title: "Correos de alerta", fields: [
      { category: "admin", key: "alert_work_hours", kind: "json", label: "Horario laboral para las alertas diurnas", hint: "«weekdays»: «09:00-19:00» los días laborables. «tz»: zona horaria." },
      { category: "admin", key: "alert_cooldown_min", kind: "number", label: "Tiempo entre avisos de la misma alerta, minutos", hint: "5–1440." },
    ] },
    { title: "Sonda e inicio de sesión de prueba automático", hint: "Comprobaciones externas de que el perímetro externo responde y el inicio de sesión funciona. Activar solo mientras la sonda se ejecute como servicio del sistema o en un contenedor.", fields: [
      { category: "edge", key: "probe_base_url", kind: "text", label: "URL de la sonda externa", placeholder: "https://memory-edge.example.test", hint: "Solo HTTPS, con el servidor del perímetro externo indicado en las anclas de confianza. La contraseña y el código del inicio de sesión de prueba automático se envían a ese servidor. En modo «advanced», los cambios requieren una segunda firma. En modo «basic», son inmediatos y generan una alerta de gravedad alta. Si se deja en blanco, se desactivan las peticiones de la sonda." },
      { category: "edge", key: "probe_connect_addr", kind: "text", label: "Punto de escucha externo del servidor intermediario compartido", placeholder: "203.0.113.10:443",
        hint: "Dirección y puerto del punto de escucha externo del servidor intermediario compartido. El nombre de servidor del perímetro externo se envía en SNI y Host y se usa para comprobar el certificado. Evita tanto las direcciones internas como las de servidores intermediarios de confianza. Sin una dirección configurada no se ejecutan la sonda ni el inicio de sesión de prueba automático." },
      { category: "edge", key: "probe_inner_hosts", kind: "lines", label: "Nombres internos de servidor que se comprueban en la dirección externa", placeholder: "memory.example.test",
        hint: "Uno por línea, hasta 20: memoria, panel, inicio de sesión del personal y otros servicios. En la dirección externa, cada nombre debe recibir un error 404 del servidor intermediario o un rechazo de TLS. La sonda añade un nombre de servidor aleatorio en el propio dominio del perímetro externo." },
      { category: "edge", key: "probe_interval_min", kind: "number", label: "Intervalo entre comprobaciones de la sonda, minutos", hint: "1–60." },
      { category: "edge", key: "synthetic_login_account", kind: "text", label: "Cuenta de inicio de sesión de prueba automático", placeholder: "probe-login@example.test", hint: "Correo electrónico o nombre de usuario de la cuenta de servicio. La contraseña y el secreto del código se guardan en el directorio de claves de servicio. En modo «advanced», los cambios requieren una segunda firma. En modo «basic», son inmediatos y generan una alerta de gravedad alta." },
      { category: "edge", key: "synthetic_login_interval_min", kind: "number", label: "Intervalo del inicio de sesión de prueba automático, minutos", hint: "15–1440." },
      { category: "edge", key: "probe_enabled", kind: "bool", label: "Sonda de la dirección externa activada" },
      { category: "edge", key: "synthetic_login_enabled", kind: "bool", label: "Inicio de sesión de prueba automático activado" },
    ] },
  ],

  "1e": [
    { title: "Quién puede activar el acceso externo", hint: "Cada persona activa su propio acceso en el portal desde la red de la empresa. Si la lista de grupos se deja vacía, nadie podrá activarlo.", fields: [
      { category: "edge", key: "login_groups", kind: "lines", label: "Grupos de AD que pueden activar el acceso", placeholder: "CN=memory-external,OU=Groups,DC=example,DC=test",
        hint: "Un DN o nombre de grupo por línea, hasta 50." },
      { category: "edge", key: "deny_groups", kind: "lines", label: "Grupos sin permiso para iniciar sesión desde fuera", hint: "La denegación tiene prioridad sobre el permiso." },
      { category: "edge", key: "deny_admin_count", kind: "bool", label: "Denegar el acceso a cuentas con el indicador adminCount" },
      { category: "edge", key: "optin_first_confirm", kind: "text", label: "Primera activación", hint: "«office_or_support»: desde la red de la oficina o con confirmación de soporte técnico. «none»: sin confirmación." },
      { category: "edge", key: "office_networks", kind: "lines", label: "Redes de la oficina (sin incluir la VPN)", placeholder: "192.0.2.0/24", hint: "Sin superar el alcance de /16 para IPv4 ni de /48 para IPv6. Si se deja en blanco, la primera activación requiere la intervención de soporte técnico." },
    ] },
    { title: "Directorio y contraseñas", hint: "Mientras se desconozca el umbral de bloqueo de AD (−1), no se comprobarán las contraseñas de inicio de sesión externo.", fields: [
      { category: "edge", key: "ad_lockout_threshold", kind: "number", label: "Umbral de bloqueo de AD", hint: "−1: desconocido. 0: sin bloqueo. 1–999." },
      { category: "edge", key: "ad_lockout_window_min", kind: "number", label: "Intervalo del contador de contraseñas incorrectas de AD, minutos", hint: "−1: desconocido. 1–1440." },
      { category: "edge", key: "ad_pdc", kind: "text", label: "Controlador de dominio principal (emulador de PDC)", placeholder: "pdc.example.test", hint: "Se consulta su contador de contraseñas incorrectas. Usa el nombre de servidor o la dirección IP de uno de los controladores de «Inicio de sesión y LDAP». Si la dirección no coincide, el servicio no se conectará a ella ni comprobará las contraseñas de inicio de sesión externo. Si se deja en blanco, tampoco se comprobarán las contraseñas. La detección del directorio usa los controladores de «Inicio de sesión y LDAP»." },
      { category: "edge", key: "login_domain", kind: "text", label: "Dominio de correo para nombres de usuario cortos", placeholder: "example.test", hint: "Si se deja en blanco, se requiere una dirección de correo electrónico completa." },
      { category: "edge", key: "badpwd_reserve_min", kind: "number", label: "Intentos reservados para el inicio de sesión interno", hint: "2–10." },
      { category: "edge", key: "password_failures_per_window", kind: "number", label: "Contraseñas incorrectas desde fuera por intervalo", hint: "1–3." },
      { category: "edge", key: "password_window_min", kind: "number", label: "Intervalo para contar los intentos, minutos", hint: "15–1440." },
      { category: "edge", key: "password_failures_per_day", kind: "number", label: "Fallos de inicio de sesión externo por cuenta al día", hint: "1–20." },
      { category: "edge", key: "team_link_failures_per_hour", kind: "number", label: "Inicios de sesión rechazados por enlace de equipo por hora", hint: "0 — calculado según el número de colegas con acceso externo; 3–1000 — este número." },
      { category: "edge", key: "team_link_failures_per_day", kind: "number", label: "Inicios de sesión rechazados por enlace de equipo al día", hint: "0 — calculado según el número de colegas con acceso externo; 3–10000 — este número." },
      { category: "edge", key: "link_failures_before_freeze", kind: "number", label: "Contraseñas incorrectas por enlace personal antes de congelarlo", hint: "5–100." },
      { category: "edge", key: "team_link_pause_min", kind: "number", label: "Pausa automática de un enlace de equipo, minutos", hint: "5–1440." },
      { category: "edge", key: "global_binds_per_min", kind: "number", label: "Comprobaciones de contraseña en el directorio por minuto", hint: "5–600." },
      { category: "edge", key: "ad_sweep_min", kind: "number", label: "Intervalo de detección del directorio, minutos", hint: "1–60." },
      { category: "edge", key: "ad_state_max_age_hours", kind: "number", label: "Antigüedad máxima de la información de AD, horas", hint: "1–72." },
      { category: "edge", key: "ad_pso_visible", kind: "bool", label: "Confirmación de TI de que las políticas de contraseñas (PSO) son visibles", hint: "Sin confirmación de TI, las PSO que no sean visibles siguen suponiendo un riesgo. Activar esta opción debilita la protección contra el bloqueo del directorio. Se aplican las mismas reglas de firma que para el umbral de bloqueo de AD." },
      { category: "edge", key: "decoy_guids", kind: "lines", label: "Cuentas señuelo (objectGUID)", hint: "Hasta 10. Si se inicia sesión con una de ellas, se emite una alerta." },
    ] },
    { title: "Intentos de adivinar contraseñas y límites", fields: [
      { category: "edge", key: "spray_alert_accounts_10min", kind: "number", label: "Alerta: cuentas con intentos fallidos en 10 minutos" },
      { category: "edge", key: "spray_pause_accounts_10min", kind: "number", label: "Pausa automática: cuentas con intentos fallidos en 10 minutos", hint: "Como mínimo, el umbral de alerta." },
      { category: "edge", key: "spray_alert_group_percent", kind: "number", label: "Alerta: parte del grupo de acceso, %", hint: "Rige si es menor que el número de arriba; al menos 3 cuentas." },
      { category: "edge", key: "spray_pause_group_percent", kind: "number", label: "Pausa automática: parte del grupo de acceso, %", hint: "Como mínimo la parte de la alerta; al menos 5 cuentas." },
      { category: "edge", key: "spray_auto_pause", kind: "bool", label: "Pausa automática de 15 minutos" },
      { category: "edge", key: "login_ip_limits", kind: "json", label: "Límites por dirección y nombre de usuario" },
      { category: "edge", key: "nat_cidrs", kind: "lines", label: "Direcciones NAT compartidas de la empresa", placeholder: "198.51.100.0/24", hint: "Hasta 50 redes, sin superar el alcance de /16 para IPv4 ni de /48 para IPv6. Para estas redes se aplican límites más altos por dirección." },
      { category: "edge", key: "login_step_floor_ms", kind: "number", label: "Tiempo mínimo de respuesta por paso de inicio de sesión, ms", hint: "500–10 000." },
      { category: "edge", key: "login_check_timeout_sec", kind: "number", label: "Espera máxima al comprobar contraseñas, segundos", hint: "2–20." },
      { category: "edge", key: "check_unhealthy_queue", kind: "number", label: "Umbral de la cola de comprobaciones para indicar mal estado", hint: "10–200." },
    ] },
    { title: "Conexiones de agentes", fields: [
      { category: "edge", key: "mfa_mode", kind: "text", label: "Segundo factor", hint: "«off»: desactivado, «optional»: opcional, «required»: obligatorio. Nunca por debajo del límite fijado en las anclas de confianza del perímetro externo. En modo «basic», el debilitamiento de la seguridad es inmediato (solo desde una sesión personal mientras esté permitido el inicio de sesión externo). En modo «advanced», requiere una segunda firma. Antes de exigir el segundo factor, comprueba la cobertura en la página «Segundo factor»." },
      { category: "edge", key: "access_token_min", kind: "number", label: "Vigencia del token de acceso, minutos", hint: "5–60." },
      { category: "edge", key: "connection_idle_days", kind: "number", label: "Inactividad máxima de la conexión, días", hint: "1–90." },
      { category: "edge", key: "connection_max_days", kind: "number", label: "Duración máxima de la conexión, días", hint: "1–90." },
      { category: "edge", key: "max_active_connections", kind: "number", label: "Conexiones por persona", hint: "1–20." },
      { category: "edge", key: "login_session_hours", kind: "number", label: "Duración de la sesión con segundo factor, horas", hint: "1–24." },
      { category: "edge", key: "login_session_hours_no_mfa", kind: "number", label: "Duración de la sesión sin segundo factor, horas", hint: "1–12." },
      { category: "edge", key: "grant_ttl_min", kind: "number", label: "Vigencia de la autorización antes del intercambio del código, minutos", hint: "1–30." },
      { category: "edge", key: "refresh_reuse_grace_sec", kind: "number", label: "Intervalo para repetir una renovación, segundos", hint: "0–60." },
      { category: "edge", key: "refresh_reuse_action", kind: "text", label: "Al reutilizar un token de renovación", hint: "«revoke_connection»: revoca la conexión. «reject_only»: solo rechaza la petición." },
      { category: "edge", key: "account_page_enabled", kind: "bool", label: "Página «Mis conexiones» fuera de la red de la empresa" },
      { category: "edge", key: "disabled_clients", kind: "lines", label: "Aplicaciones desactivadas (client_id)" },
    ] },
    { title: "Inicio de sesión externo", hint: "Controla los nuevos inicios de sesión desde fuera. Las conexiones existentes siguen funcionando aunque se desactive el inicio de sesión, hasta que caduquen o se revoquen.", fields: [
      { category: "edge", key: "login_enabled", kind: "bool", label: "Inicio de sesión externo activado" },
    ] },
  ],

  "1f": [
    { title: "Segundo factor", hint: "El modo «Segundo factor», en «Conexiones de agentes», está desactivado de forma predeterminada. Debilitar el modo o sus protecciones requiere una segunda firma en modo «advanced». En modo «basic», el cambio es inmediato y genera una alerta de gravedad alta.", fields: [
      { category: "edge", key: "mfa_provider", kind: "text", label: "Tipo de segundo factor", hint: "«totp»: código de una aplicación de autenticación en el teléfono." },
      { category: "edge", key: "mfa_required_grace_days", kind: "number", label: "Periodo de gracia de las conexiones sin segundo factor tras exigirlo, días", hint: "0–60." },
      { category: "edge", key: "mfa_issuer_label", kind: "text", label: "Nombre en la aplicación de autenticación", hint: "1–40 caracteres, sin dos puntos. Vacío: el nombre del sistema." },
      { category: "edge", key: "mfa_fresh_login_min", kind: "number", label: "Antigüedad máxima de la sesión para configurar el segundo factor, minutos", hint: "2–60. Aumentar el valor requiere una segunda firma en modo «advanced». En modo «basic», el aumento es inmediato y genera una alerta de gravedad alta." },
      { category: "edge", key: "mfa_pending_ttl_min", kind: "number", label: "Tiempo de espera para el primer código de configuración, minutos", hint: "5–60. Aumentar el valor requiere una segunda firma en modo «advanced». En modo «basic», el aumento es inmediato y genera una alerta de gravedad alta." },
      { category: "edge", key: "recovery_low_threshold", kind: "number", label: "Avisar si quedan tantos códigos de recuperación o menos", hint: "0–5. El 0 desactiva los avisos." },
    ] },
    { title: "Códigos incorrectos", hint: "Si se supera el límite, se bloquea el inicio de sesión con código y se envía un correo electrónico a la persona afectada. Permitir más códigos incorrectos o acortar el intervalo o el bloqueo requiere una segunda firma en modo «advanced». En modo «basic», el cambio es inmediato y genera una alerta de gravedad alta.", fields: [
      { category: "edge", key: "code_failures_per_window", kind: "number", label: "Máximo de códigos incorrectos por intervalo", hint: "1–20." },
      { category: "edge", key: "code_failures_window_min", kind: "number", label: "Intervalo para contar los códigos incorrectos, minutos", hint: "5–120." },
      { category: "edge", key: "code_failures_per_day", kind: "number", label: "Máximo de códigos incorrectos por día", hint: "5–100." },
      { category: "edge", key: "code_lock_min", kind: "number", label: "Duración del bloqueo del inicio de sesión con código, minutos", hint: "15–1440." },
    ] },
  ],

  "S2-3": [],

  "4": [],

  E2: [],

  "5": [],
};
