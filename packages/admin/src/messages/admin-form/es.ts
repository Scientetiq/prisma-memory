// Administrative settings in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { AdminField, AdminFieldKind, AdminFormGroup } from "../../lib/admin-form";
const A = (key: string, kind: AdminFieldKind, hint?: string, placeholder?: string): AdminField => ({ category: "admin", key, kind, hint, placeholder });

export const ADMIN_FORM_TEXT: Messages<typeof en.ADMIN_FORM_TEXT> = {
    approvalPendingText: "Este cambio requiere una segunda firma de otra persona con rol de administración o de auditoría de seguridad",
};

export const ADMIN_FORM_GROUPS: Messages<typeof en.ADMIN_FORM_GROUPS> = [
    { title: "Inicio de sesión", hint: "Inicio de sesión de la administración mediante el proveedor de identidad (OpenID Connect) y acceso al panel por red. Las anclas de confianza fijan los valores.", fields: [
            A("sso_login_enabled", "bool", "Activar después de configurar el cliente y comprobar el apartado «Preparación». Hasta entonces, la administración inicia sesión sin el inicio de sesión único."),
            A("oidc_client_id", "text", "En el modo «basic» se puede usar el cliente del portal de la memoria. El equipo de TI añade una única URL de retorno exacta del panel. El modo «advanced» requiere un cliente memory-admin independiente."),
            A("oidc_client_secret", "secret", "Secreto del mismo cliente (en el modo «basic», el secreto del portal). Se guarda cifrado. El historial de auditoría solo conserva su huella."),
            A("oidc_redirect_uri", "text", "La URL exacta https://panel.example.com/admin/login/callback debe coincidir con la configurada para el cliente en el proveedor de identidad. En el modo «basic» se omiten el puerto y el comodín «*». HTTP solo se admite para pruebas en localhost.", "https://admin.example.test/admin/login/callback"),
            A("ad_admin_group", "text", "Opcional: DN o nombre de un grupo. Solo pueden iniciar sesión quienes formen parte del grupo y tengan el rol de administración."),
            A("oidc_username_form", "enum", "Formato con el que el proveedor de identidad envía el nombre de usuario: nombre corto, UPN completo con dominio o cualquiera de los dos. Un nombre sin dominio no se coteja con un UPN."),
            A("networks", "lines", "Una red CIDR por línea. La red no puede ser más amplia que /16 (IPv4) o /48 (IPv6). Dejar vacío para desactivar las comprobaciones de red.", "198.51.100.0/24"),
        ] },
    { title: "Llaves de seguridad WebAuthn", hint: "Llaves de seguridad físicas de la administración. Se tocan para iniciar sesión o firmar acciones delicadas.", fields: [
            A("webauthn_rp_id", "text", "Nombre del servidor del panel sin esquema ni puerto. Usar localhost para pruebas.", "admin.example.test"),
            A("webauthn_origins", "lines", "Un origen exacto del panel por línea, con el formato https://host[:port]. Para pruebas, usar http://localhost:18083."),
            A("webauthn_uv", "enum", "Con «Obligatoria (PIN o huella)», se pide el PIN o la huella cada vez que se toca la llave de seguridad."),
            A("webauthn_required", "bool", "Activar cuando todas las personas con rol de administración tengan llaves de seguridad (consulta «Preparación»)."),
            A("webauthn_min_keys", "number", "De 1 a 5 llaves de seguridad obligatorias por persona con rol de administración. Perder una llave no impide iniciar sesión."),
            A("stepup_max_min", "number", "De 1 a 15 minutos. Si hace más tiempo que se tocó la llave de seguridad, se pedirá que se vuelva a tocar para realizar una acción delicada."),
            A("webauthn_aaguids", "lines", "Modo «advanced». Indicar un modelo de llave vinculada al dispositivo (AAGUID) por línea. Si el campo queda vacío, una persona confirma la vinculación al dispositivo en «Preparación».", "00000000-0000-0000-0000-000000000000"),
        ] },
    { title: "Sesiones", hint: "La sesión de administración se vincula a la dirección del navegador. La duración de la sesión y el límite de inactividad no se prorrogan.", fields: [
            A("session_max_min", "number", "De 15 a 480 minutos desde el inicio de sesión, con un máximo de 60 en el modo «advanced»."),
            A("session_idle_min", "number", "Cerrar la sesión tras 5 a 120 minutos de inactividad, con un máximo de 15 en el modo «advanced»."),
            A("tool_sessions", "bool", "Sesiones breves para scripts en el propio servidor, solo mediante una conexión directa al socket del punto de escucha de administración."),
            A("tool_session_max_min", "number", "De 5 a 60 minutos, sin superar la duración de la sesión que la emitió."),
        ] },
    { title: "Modo de seguridad", hint: "El modo «basic» ejecuta las acciones de inmediato y genera alertas cuando se debilita la seguridad. El modo «advanced» requiere segundas firmas y llaves de seguridad. Para cambiar de modo, en «Preparación» selecciona el botón Activar «advanced». Para volver al modo «basic», hace falta una solicitud firmada por dos personas.", fields: [
            { category: "security", key: "mode", kind: "enum", hint: "Solo lectura. El modo no se puede cambiar desde la configuración." },
            { category: "security", key: "downgrade_delay_hours", kind: "number", hint: "De 24 a 168 horas entre la firma y la ejecución de la vuelta al modo «basic»." },
        ] },
    { title: "Segunda firma", hint: "En el modo «advanced», las acciones delicadas requieren la firma de otra persona con rol de administración o de auditoría de seguridad. En el modo «basic», se ejecutan de inmediato.", fields: [
            A("second_signature", "enum", "Depende del modo de seguridad. El modo «basic» no requiere segunda firma y el modo «advanced» siempre la requiere."),
            A("second_signature_ttl_hours", "number", "De 1 a 72 horas. Las solicitudes sin firmar caducan al terminar este plazo."),
        ] },
    { title: "Acceso heredado y de emergencia", hint: "Métodos de inicio de sesión heredados y acceso de emergencia. Al activar el modo «advanced» se aplican valores restrictivos en este apartado.", fields: [
            A("system_key_admin", "bool", "Si se desactiva, la clave de sistema deja de dar acceso a la API de administración. Para el mantenimiento, usa una sesión o la interfaz de línea de comandos del servidor."),
            A("local_login", "enum", "Se puede desactivar el inicio de sesión de admin@local cuando funcionen el inicio de sesión mediante el proveedor de identidad y el acceso de emergencia."),
            A("local_totp_required", "bool", "Se puede activar cuando todas las personas con cuenta local de administración hayan configurado una aplicación de autenticación («Preparación», local_admin_factor)."),
            A("auditor_key_access", "bool", "Quienes tienen el rol de auditoría de seguridad consultan el historial de auditoría, el informe y «Calidad de la búsqueda» con una clave personal de agente."),
            A("service_keys_by_fingerprint", "bool", "El panel no emite secretos para los servicios. Las claves de servicio solo usan la huella de la clave pública."),
            A("breakglass_max_hours", "number", "De 1 a 2 horas. El periodo de acceso de emergencia termina automáticamente al cabo de ese tiempo."),
            A("bastion_cidrs", "lines", "Una red CIDR por línea. Solo se puede acceder de emergencia desde un servidor bastión."),
        ] },
    { title: "Alertas", hint: "Alertas por correo electrónico sobre inicios de sesión, claves, anclas de confianza y acceso de emergencia.", fields: [
            A("alert_recipients", "lines", "Una dirección de correo electrónico por línea.", "ops@example.test"),
            A("alert_digest_hour", "number", "De 0 a 23. Las alertas de gravedad media llegan a esta hora en un resumen diario."),
        ] },
    { title: "Visibilidad para la administración", fields: [
            A("audit_show_personal_titles", "bool", "Mostrar los títulos de los registros personales en el historial de auditoría."),
            A("search_quality_query_texts", "bool", "Mostrar las consultas frecuentes sin resultados en la página «Calidad de la búsqueda»."),
        ] },
    { title: "Lectura en nombre de otras personas", hint: "Servicios con permiso para leer en nombre de una persona.", fields: [
            { category: "access", key: "obo_read_consent", kind: "enum", hint: "Con «Solo con el consentimiento de la persona», se pide a la persona que dé su consentimiento en el portal durante el plazo indicado abajo." },
            { category: "access", key: "obo_read_consent_days", kind: "number", hint: "De 1 a 365 días." },
            { category: "access", key: "obo_read_alert_people_day", kind: "number", hint: "Generar una alerta si un servicio lee en nombre de más personas que las indicadas en un solo día." },
        ] },
    { title: "Envío externo del historial de auditoría", hint: "Copiar el historial de auditoría a un almacenamiento externo (SIEM).", fields: [
            { category: "observability", key: "audit_ship_mode", kind: "enum" },
            { category: "observability", key: "audit_ship_target", kind: "json", hint: "Para archivos (pruebas): {\"file_dir\": \"/path\"}. Para syslog sobre TLS se usan estos campos: {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"}." },
            { category: "observability", key: "audit_ship_batch", kind: "number", hint: "De 50 a 5000 eventos por lote." },
            { category: "observability", key: "audit_ship_interval_sec", kind: "number", hint: "De 5 a 300 segundos." },
            { category: "observability", key: "audit_ship_lag_sec", kind: "number", hint: "De 30 a 900 segundos. Se genera una alerta si el retraso del envío supera este valor." },
        ] },
];

export const TEXT: Messages<typeof en.TEXT> = {
  openRequest: "Abrir solicitud",
  signBy: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Plazo para firmar: ${value1} (${value2})`,
  request: (value1: string | number | null | undefined): string => `Solicitud: ${value1}`,
};
