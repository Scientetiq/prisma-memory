import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-edge.ts";

export default overlay<typeof M>()({
  export_enabled:
    "Enviar los registros abiertos al perímetro externo (de solo lectura). La administración lo activa con una sesión personal y, en advanced, con una segunda firma. Solo se puede activar si el exportador está en funcionamiento y se superan las comprobaciones del perímetro",
  deadman_theta_sec:
    "Segundos sin contacto con la memoria tras los que el perímetro externo deja de servir datos (60–600, dentro de los límites de las anclas de confianza)",
  revoke_lag_warn_sec:
    "Mostrar un aviso si se supera este retraso en segundos al revocar un registro en el perímetro externo (5–300)",
  revoke_lag_alarm_sec:
    "Generar una alerta si se supera este retraso en segundos al revocar un registro en el perímetro externo (30–900)",
  reconcile_light_min:
    "Intervalo en minutos entre conciliaciones de la copia del perímetro externo con la memoria (5–60)",
  reconcile_full_hour: "Hora de la conciliación completa nocturna del perímetro externo (0–23, hora del servidor)",
  projection_refresh_sec:
    "Intervalo en segundos entre actualizaciones completas de los permisos de las personas en el perímetro externo (60–3600). Las reducciones de permisos se envían de inmediato",
  originals_max_mib:
    "Tamaño máximo en MiB de los archivos originales que pasan al perímetro externo (1–20). Los archivos más grandes solo están disponibles desde la red interna. Solo se aplica donde el exportador puede leer los archivos almacenados: el enlace que configura deploy/compose/setup edge-link no exporta originales",
  max_concurrent_per_connection:
    "Número de peticiones simultáneas que acepta el perímetro externo de una misma conexión de agente (1–8)",
  connection_expiry_warn_days:
    "Días de antelación con los que el perímetro externo avisa a la persona de que una conexión va a caducar (1–14)",
  bridge_url:
    "Dirección del puente para el exportador, el receptor y el conciliador (https://…). Si se deja vacío, el puente no está configurado. La dirección queda fijada en las anclas de confianza del perímetro interno",
  ldap_require_ldaps:
    "Usar solo LDAPS para comprobar las contraseñas de los inicios de sesión externos. El servicio de comprobación no acepta StartTLS ni conexiones sin cifrar. Desactivado de forma predeterminada en basic: se usa el canal configurado en «Inicio de sesión y LDAP» y se muestra un aviso. En advanced debe estar activado. Desactivarlo en advanced requiere una segunda firma",
  quota_mode:
    "Cuotas diarias de las conexiones externas. enforce: se rechazan las llamadas que superan la cuota con un mensaje que indica la hora de restablecimiento de la cuota. observe: solo se registran esas llamadas como «Se habría rechazado», en el resumen y en el informe de cuotas de la página «Alertas». Una instalación nueva empieza con enforce; una persona de la administración puede elegir observe para observar primero. El cambio a observe genera una alerta de gravedad alta. En basic es inmediato, y la escritura desde fuera sigue abierta con el aviso de que las cuotas solo cuentan. En advanced requiere una segunda firma, y la escritura desde fuera solo se abre con enforce",
  quota_daily:
    "Cuotas diarias por persona desde fuera de la red, sumadas entre todas sus conexiones: búsquedas, lecturas, listas, volumen de texto servido (en tokens, caracteres / 4), cantidad y MiB de archivos originales, y cantidad y MiB de peticiones de escritura. El día se rige por la zona horaria tz. En basic, una persona de la administración o un agente puede cambiarlas con efecto inmediato y se genera una alerta de gravedad alta. En advanced, cambiarlas requiere una segunda firma",
  max_new_connections_alert_day:
    "Generar una alerta si una persona supera este número de conexiones externas nuevas en un mismo día (1–100)",
  geo_alert_enabled:
    "Genera una alerta cuando se detecta un prefijo de red nuevo en una conexión externa activa que ya tiene otro prefijo registrado (IPv4 /16, IPv6 /32). No bloquea la conexión. Los prefijos procesados con las alertas desactivadas no generan alertas después",
  probe_enabled:
    "Sonda de la dirección externa. Un servicio interno comprueba periódicamente desde fuera que el perímetro externo responde y solo entrega los datos previstos. Solo se puede activar si la sonda está en funcionamiento como servicio del sistema o en un contenedor",
  probe_base_url:
    "Dirección del perímetro externo que usa la sonda desde fuera de la red (https://…). El inicio de sesión de prueba automático envía a esa dirección la contraseña y el código de una cuenta de servicio, por lo que la sonda solo se conecta al servidor del perímetro externo indicado en las anclas de confianza. Cambiar la dirección requiere una segunda firma en advanced o una firma con alerta de gravedad alta en basic. Si se deja vacío, la sonda no se conecta",
  probe_connect_addr:
    "Dirección y puerto de escucha externa del servidor intermediario compartido para la sonda (IP o nombre). La sonda se conecta aquí, envía el nombre de servidor del perímetro externo en SNI y Host, y verifica el certificado con ese nombre. No hace falta cambiar el DNS del servidor de la memoria y, si la dirección no es correcta, la conexión TLS se rechaza sin enviar la contraseña. Fuera de una instalación de prueba, no se admite una dirección interna ni la de un servidor intermediario de confianza (access.trusted_proxies). Sin una dirección configurada no se ejecutan la sonda ni el inicio de sesión de prueba automático",
  probe_inner_hosts:
    "Nombres que no debe atender la interfaz de escucha externa del servidor intermediario compartido: nombres internos de la memoria, del panel, del inicio de sesión del personal y de otros servicios (hasta 20). La sonda envía peticiones con estos nombres en SNI y Host a la dirección externa y espera que el servidor intermediario devuelva un 404 con un marcador o rechace la conexión TLS. Se comprueba también un nombre aleatorio del dominio del perímetro externo. Si se deja vacío, solo se comprueba el nombre aleatorio",
  probe_interval_min: "Intervalo en minutos entre comprobaciones de la dirección externa por la sonda (1–60)",
  synthetic_login_enabled:
    "Inicio de sesión de prueba automático. La sonda inicia sesión desde fuera con una cuenta de servicio y comprueba todo el proceso. La contraseña y el secreto del código se guardan en el directorio de claves del servicio, fuera de la configuración",
  synthetic_login_account:
    "Cuenta de servicio para el inicio de sesión de prueba automático (dirección de correo electrónico o nombre de usuario). Si se deja vacío, se omite la prueba. Cambiarla requiere una segunda firma en advanced o una firma con alerta de gravedad alta en basic",
  synthetic_login_interval_min: "Intervalo en minutos entre inicios de sesión de prueba automáticos (15–1440)",
  geoip_db_path:
    "Ruta reservada de una base de datos de países y redes de proveedores (ruta completa). Esta versión lee el ajuste, pero no abre la base de datos. Las alertas de red usan prefijos IPv4 /16 e IPv6 /32",
  login_enabled:
    "Inicio de sesión en la memoria desde internet para quienes hayan activado «Acceso externo». La página de inicio de sesión del perímetro externo verifica la contraseña en el directorio mediante el servicio de comprobación interno. Si se desactiva, se bloquean los nuevos inicios de sesión externos. Las conexiones ya emitidas funcionan hasta que caduquen o se revoquen. Para activarlo se requiere una segunda firma",
  login_groups:
    "Grupos del directorio cuyos integrantes pueden activar «Acceso externo» (DN o nombre de grupo, hasta 50). Si se deja vacío, ninguna persona puede activarlo",
  deny_groups:
    "Grupos del directorio cuyos integrantes no pueden iniciar sesión desde fuera aunque pertenezcan a un grupo permitido (DN o nombre, hasta 50)",
  deny_admin_count:
    "Impedir el inicio de sesión externo de las cuentas con la marca adminCount (cuentas privilegiadas del directorio)",
  decoy_guids:
    "Cuentas señuelo (objectGUID, hasta 10). Cualquier intento de inicio de sesión externo con una de estas cuentas genera una alerta sin comprobar la contraseña",
  login_domain:
    "Dominio de correo electrónico para el nombre de usuario corto en la página de inicio de sesión externo. La persona escribe el nombre de usuario sin «@» y la memoria añade «@domain». Si se deja vacío, solo se admite la dirección de correo electrónico completa",
  optin_first_confirm:
    "Primera activación de «Acceso externo»: desde la red de la oficina o con confirmación del soporte técnico con office_or_support, o sin este paso con none",
  office_networks:
    "Redes de oficina desde las que se permite activar «Acceso externo» por primera vez sin confirmación del soporte técnico (se excluye la VPN). Hasta 50 redes, con prefijo mínimo /16 para IPv4 y /48 para IPv6. Si se deja vacío, se requiere confirmación del soporte técnico",
  ad_lockout_threshold:
    "Umbral de bloqueo de cuentas en el directorio (número de contraseñas incorrectas). Con -1, el umbral es desconocido y no se comprueban las contraseñas de inicios de sesión externos. Con 0, no hay bloqueo. De 1 a 999 se aplica el umbral indicado",
  ad_lockout_window_min:
    "Intervalo en minutos en el que el directorio cuenta las contraseñas incorrectas (1–1440). Con -1, el intervalo es desconocido y no se comprueban las contraseñas de inicios de sesión externos",
  ad_pdc:
    "Controlador principal de dominio (emulador de PDC): una de las direcciones de ldap.servers («Inicio de sesión y LDAP»), con el mismo nombre o IP. El servicio no accede a otras direcciones y solo comprueba contraseñas desde fuera si hay una coincidencia. El contador de contraseñas incorrectas se lee en ese controlador. Si se deja vacío, no se comprueban contraseñas desde fuera (pdc_unset) y la revisión del directorio se hace en los controladores de «Inicio de sesión y LDAP»",
  ad_state_max_age_hours:
    "Antigüedad máxima en horas de los datos de una persona en el directorio (1–72). Si se supera el límite, el perímetro externo no prorroga las conexiones ni emite nuevas",
  ad_sweep_min:
    "Intervalo en minutos entre comprobaciones en el directorio de las personas con «Acceso externo» activado (1–60). Se desactiva el acceso de las personas cuya cuenta se desactive o deje de pertenecer a los grupos",
  ad_pso_visible:
    "El equipo de TI ha confirmado que la cuenta de servicio del directorio puede ver las políticas de contraseñas (PSO) y sus valores. Si se activa, la ausencia de una PSO visible para una persona significa que no tiene ninguna asignada. Si se desactiva, es posible que haya una PSO no visible y el inicio de sesión externo lo trata como un riesgo",
  badpwd_reserve_min:
    "Número de intentos con contraseña incorrecta que se reservan siempre a la persona para iniciar sesión desde dentro antes de que se bloquee la cuenta en el directorio (2–10)",
  password_failures_per_window:
    "Número máximo de contraseñas incorrectas desde fuera por cuenta en el intervalo indicado (1–3)",
  password_window_min:
    "Intervalo en minutos para contar contraseñas incorrectas desde fuera (15–1440). Debe ser al menos igual al intervalo del directorio",
  password_failures_per_day:
    "Número máximo diario de contraseñas incorrectas desde fuera por cuenta (1–20). Si se alcanza el límite, se suspende el inicio de sesión externo de la cuenta hasta el final del día",
  team_link_failures_per_hour:
    "Inicios de sesión rechazados a través de un enlace de equipo por hora — como máximo. 0 — calculado según el número de personas con acceso desde fuera: uno por cada cinco personas, al menos 20, como máximo 1000. 3–1000 — este número. Por encima, el enlace se pausa para inicios de sesión nuevos y se avisa a los administradores",
  team_link_failures_per_day:
    "Inicios de sesión rechazados a través de un enlace de equipo al día — como máximo. 0 — calculado según el número de personas con acceso desde fuera: el triple del número calculado para una hora, al menos 60, como máximo 3000. 3–10000 — este número. Por encima, el enlace se pausa para inicios de sesión nuevos y se avisa a los administradores",
  team_link_pause_min:
    "Duración de una pausa automática de un enlace de equipo, en minutos (5–1440): se rechazan los inicios de sesión nuevos a través de él, las conexiones ya hechas siguen funcionando; la administración puede levantarla antes",
  personal_links:
    "Enlaces personales de inicio de sesión: cada persona puede emitir un enlace personal en el espacio de trabajo. Desactivado: las personas conectan sus agentes con los enlaces de la empresa que emitió la administración; los enlaces emitidos antes siguen funcionando hasta que terminen según las reglas habituales o se revoquen",
  link_failures_before_freeze:
    "Contraseñas incorrectas a través de un enlace personal desde el último inicio de sesión correcto — como máximo (5–100); después el enlace se congela hasta que la persona lo vuelva a emitir",
  global_binds_per_min:
    "Número de comprobaciones de contraseña en el directorio por minuto para los inicios de sesión externos en toda la memoria (5–600)",
  spray_alert_accounts_10min:
    "Alerta de «rociado de contraseñas», límite superior: número de cuentas distintas con inicios de sesión externos fallidos en 10 minutos (1–10 000); el umbral vigente es la parte del grupo de acceso indicada abajo (al menos 3), nunca por encima de este valor",
  spray_pause_accounts_10min:
    "Pausa automática del inicio de sesión externo, límite superior: número de cuentas distintas con intentos fallidos en 10 minutos (1–10 000, igual o superior al umbral de alerta); el umbral vigente es la parte del grupo de acceso indicada abajo (al menos 5), nunca por encima de este valor",
  spray_alert_group_percent:
    "Alerta de «rociado de contraseñas» como parte del grupo de acceso, % (1–100): los inicios de sesión externos fallidos de más cuentas distintas que esta parte de las personas con acceso externo (redondeada hacia arriba, al menos 3) en 10 minutos lanzan la alerta",
  spray_pause_group_percent:
    "Pausa automática como parte del grupo de acceso, % (1–100, no menos que la parte de la alerta): los intentos fallidos de más cuentas distintas que esta parte de las personas con acceso externo (redondeada hacia arriba, al menos 5) en 10 minutos pausan el inicio de sesión externo",
  spray_auto_pause:
    "Suspender el inicio de sesión externo durante 15 minutos cuando los intentos fallidos de distintas personas superen el umbral de pausa automática",
  login_step_floor_ms:
    "Tiempo mínimo de respuesta en milisegundos para un paso del inicio de sesión externo (500–10 000). La respuesta tarda lo mismo con una contraseña correcta que con una incorrecta",
  login_check_timeout_sec:
    "Segundos que espera la página de inicio de sesión externo a que se compruebe la contraseña (2–20). Si se supera el plazo, se pide que se intente de nuevo más tarde",
  check_unhealthy_queue:
    "Número de comprobaciones de inicio de sesión que pueden esperar en la cola (10–200). Si se supera, el inicio de sesión externo pide temporalmente que se intente de nuevo más tarde",
  login_ip_limits:
    "Límites de la página de inicio de sesión externo por dirección y nombre de usuario: intentos fallidos cada 15 minutos, inicios de sesión por hora, pasos del inicio de sesión cada 15 minutos, e intercambios de tokens y peticiones de autorización por minuto (1–10 000). nat_multiplier multiplica estos límites para las direcciones compartidas de la empresa (1–100)",
  nat_cidrs:
    "Direcciones compartidas de la empresa en internet (NAT). Hasta 50 redes, con prefijo mínimo /16 para IPv4 y /48 para IPv6. Para estas redes se multiplican los límites por dirección por nat_multiplier",
  mfa_mode:
    "Segundo factor en el inicio de sesión externo. off: no se pide. optional: se pide a quienes lo hayan configurado. required: se pide a todas las personas. El ajuste debe respetar el mínimo fijado en las anclas de confianza",
  access_token_min: "Duración en minutos del token de acceso de una conexión externa (5–60)",
  connection_idle_days: "Días sin uso tras los que caduca una conexión externa (1–90)",
  connection_max_days:
    "Duración máxima de una conexión externa en días (1–90). Al vencer el plazo hay que volver a conectar la aplicación",
  max_active_connections:
    "Número de conexiones externas por persona (1–20). Al superar el límite se cierra la conexión más antigua",
  login_session_hours: "Duración en horas de la sesión iniciada desde fuera con segundo factor (1–24)",
  login_session_hours_no_mfa: "Duración en horas de la sesión iniciada desde fuera sin segundo factor (1–12)",
  grant_ttl_min:
    "Validez en minutos de un permiso concedido para una conexión, desde el consentimiento hasta la emisión del token (1–30)",
  refresh_reuse_grace_sec:
    "Intervalo en segundos durante el que se permite volver a usar sin consecuencias el token de renovación de una conexión (0–60)",
  refresh_reuse_action:
    "Acción si se reutiliza un token de renovación fuera del intervalo permitido. revoke_connection: cerrar la conexión. reject_only: solo rechazar la petición y avisar a la persona",
  account_page_enabled:
    "Página «Mis conexiones» del perímetro externo. Permite ver y desconectar las conexiones externas sin entrar en la red de la empresa",
  disabled_clients:
    "Aplicaciones desactivadas (client_id de las anclas de confianza). Se revocan sus conexiones externas y no se emiten otras nuevas",
  mfa_provider:
    "Tipo de segundo factor. totp: aplicación de autenticación con códigos en el teléfono. Cambiarlo requiere una segunda firma",
  mfa_required_grace_days:
    "Días durante los que siguen funcionando las conexiones sin segundo factor después de que pase a ser obligatorio (0–60). Después hay que volver a iniciar sesión con un código. Aumentar el plazo requiere una segunda firma",
  code_failures_per_window:
    "Número máximo de códigos incorrectos de segundo factor por persona en el intervalo indicado (1–20). Al alcanzar el límite se bloquea el inicio de sesión con código. Aumentar el límite requiere una segunda firma",
  code_failures_per_day:
    "Número máximo diario de códigos incorrectos de segundo factor por persona (5–100). Aumentar el límite requiere una segunda firma",
  code_failures_window_min:
    "Intervalo en minutos para contar códigos incorrectos (5–120). Reducirlo requiere una segunda firma",
  code_lock_min:
    "Minutos durante los que se bloquea el inicio de sesión con código por introducir códigos incorrectos (15–1440). Se avisa a la persona por correo electrónico. Reducir el plazo requiere una segunda firma",
  mfa_fresh_login_min:
    "Para configurar o reemplazar el segundo factor, se debe haber iniciado sesión en el portal dentro de los últimos minutos que indica este ajuste (2–60). Aumentar el plazo requiere una segunda firma",
  mfa_pending_ttl_min:
    "Minutos de espera para el primer código al configurar el segundo factor (5–60). Al vencer el plazo, hay que volver a configurar el segundo factor. Aumentar el plazo requiere una segunda firma",
  mfa_issuer_label:
    "Nombre de la línea del código para agentes en la aplicación de autenticación (1–40 caracteres, sin dos puntos); se usa tal como se escribe. Si se deja vacío, se usa el nombre del sistema (locale.product_name o, si no, el nombre del programa) seguido de «(agents)», por ejemplo «Prisma Memory (agents)»; si el nombre es demasiado largo para la marca, se usa solo. Solo las líneas configuradas después de un cambio reciben el nombre nuevo: las que ya están en las aplicaciones conservan el suyo y siguen funcionando",
  recovery_low_threshold:
    "Avisar a la persona cuando le queda este número de códigos de recuperación o menos (0–5). Con 0 no se envía ningún aviso",
  c2_enabled:
    "Escritura desde fuera: los agentes conectados desde fuera pueden guardar, subir, cerrar, eliminar y corregir registros, dentro de las acciones permitidas en edge.c2_actions. La administración la activa con una sesión personal, y solo cuando se cumplen todas las condiciones de preparación de la escritura desde fuera",
  c2_actions:
    "Acciones permitidas a los agentes conectados desde fuera: note, text_file, document, close_own, delete_own, correct_own, suggest_correction, bulk, meeting, project_create, project_members (11 como máximo). Vacío: desde fuera no se escribe nada. La administración lo cambia con una sesión personal",
  c2_pause:
    "Umbrales de pausa de la escritura desde fuera, por persona: deletes_per_hour, deletes_per_day, changes_per_hour, changes_per_day (1–100000 cada uno). Una llamada que superaría uno no se ejecuta, y el acceso desde fuera de la persona queda en pausa hasta que la administración lo reanude",
  calls_wait_sec:
    "Cuánto espera el edge la respuesta a una llamada desde fuera, en segundos (5–50); el resultado de una llamada no respondida a tiempo se obtiene con memory_status",
  calls_body_max_mib:
    "Archivo más grande que viaja dentro de una llamada desde fuera, en MiB (1–50); uno mayor va por un enlace de subida",
  calls_upload_link_sec:
    "Cuánto tiempo es válido un enlace de subida de una llamada desde fuera, en segundos (60–900)",
  agents_admit_default:
    "Sin directorio (las anclas del edge dicen que la memoria comprueba la contraseña ella misma): toda cuenta activa puede iniciar sesión desde fuera con su contraseña para agentes. Desactivado: un administrador admite a cada persona en el panel. Sin efecto en una instalación con directorio. Lo cambia un administrador con una sesión personal",
  agents_idle_days:
    "Sin directorio: el inicio de sesión desde fuera se suspende tras este número de días sin entrar en el espacio de trabajo (1–365) y vuelve tras la siguiente entrada. 0: desactivado. Lo cambia un administrador con una sesión personal",
  record_link_base:
    "La dirección del espacio de trabajo que usan los agentes conectados desde fuera para enlazar registros: la página de un registro es esta dirección seguida de la ruta del registro. Una dirección https simple sin barra al final, nombre de usuario, consulta ni fragmento (https://memory.example.com). El valor se envía al servidor externo y se da a cada agente conectado desde fuera. Vacío: los agentes de fuera solo citan la ruta",
  search_semantic:
    "Búsqueda por significado para agentes conectados desde fuera. La consulta de un agente así va sellada al servidor interno, se escribe en su registro como cualquier búsqueda y se envía como texto de la clase abierta al modelo de embeddings y, si hay uno configurado, al modelo de reordenación junto con los fragmentos de los registros abiertos que ordena; el servidor externo solo recibe de vuelta identificadores de registros y puntuaciones. Desactivado: la búsqueda desde fuera va por palabras. No hace falta la escritura desde fuera",
  meeting_statuses:
    "Estados de los participantes para agentes conectados desde fuera: una reunión subida, o una comprobación con check_only, dice de cada participante nombrado si es una persona de la memoria (resolved), si solo está en el directorio (in_directory) o si no se encontró (not_found). Hasta 300 participantes por persona al día. Desactivado: un agente de fuera recibe los nombres tal como se escribieron. Lo cambia un administrador con una sesión personal",
});
