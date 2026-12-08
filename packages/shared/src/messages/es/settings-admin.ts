import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-admin.ts";

export default overlay<typeof M>()({
  sso_login_enabled:
    "Inicio de sesión de la administración en el panel mediante el proveedor de identidad (OpenID Connect). Se comprueban la cuenta en el directorio y el rol. Si se desactiva, se mantiene el inicio de sesión anterior (admin@local). Desactivarlo debilita la seguridad: en basic genera una alerta y en advanced requiere una segunda firma",
  oidc_client_id:
    "Cliente OIDC del panel de administración. En basic se puede usar el cliente del portal con el mismo secreto y una dirección de redirección exacta para el panel. En advanced se requiere un cliente exclusivo para el panel",
  oidc_client_secret: "Secreto del cliente OIDC del panel (se guarda cifrado)",
  oidc_redirect_uri:
    "Dirección de redirección del panel tras iniciar sesión con el proveedor: la dirección HTTPS de la página /admin/login/callback (http://localhost en una instalación de prueba)",
  ad_admin_group:
    "Grupo del directorio al que debe pertenecer quien inicia sesión como parte de la administración (opcional): DN o nombre de grupo. Si se deja vacío, solo se comprueban el rol y el vínculo con el perfil de la persona",
  oidc_username_form:
    "Formato del nombre de usuario que envía el proveedor para la cuenta de administración (preferred_username): any admite el nombre corto o el UPN completo con el dominio, account solo el nombre corto (sAMAccountName) y upn solo el UPN completo. Un nombre sin dominio nunca se compara con un UPN",
  networks:
    "Redes desde las que se puede acceder al panel (CIDR, hasta 20, con prefijo mínimo /16 para IPv4 y /48 para IPv6). Si se deja vacío, se admite cualquier red, como antes",
  webauthn_rp_id: "Nombre del panel para las llaves de seguridad WebAuthn (RP ID): nombre de servidor del panel sin el puerto",
  webauthn_origins:
    "Orígenes exactos del panel para las llaves de seguridad WebAuthn (https://name[:port]). En una instalación de prueba, http://localhost:18083",
  webauthn_uv:
    "Verificación de la identidad con la llave de seguridad (PIN o huella dactilar): required, obligatoria. preferred, cuando sea posible",
  webauthn_required:
    "La llave de seguridad WebAuthn es obligatoria para que cualquier persona de la administración inicie sesión. Solo se puede activar si se superan las comprobaciones de «Preparación»: cada persona tiene sus llaves de seguridad y el acceso de emergencia está configurado. Quien ya tenga registrada una llave de seguridad inicia sesión con ella aunque se desactive este ajuste",
  webauthn_min_keys:
    "Número de llaves de seguridad que debe tener cada persona de la administración (1–5): una principal y una de repuesto",
  stepup_max_min:
    "Minutos durante los que se considera reciente el último toque de la llave de seguridad para firmar una solicitud ajena, eliminar una llave propia o abrir una sesión para herramientas (1–15)",
  session_max_min:
    "Duración en minutos de una sesión de administración desde el inicio de sesión (15–480). En advanced, 60 como máximo",
  session_idle_min:
    "Minutos de inactividad tras los que se cierra una sesión de administración (5–120). En advanced, 15 como máximo",
  tool_sessions:
    "Sesiones para herramientas en el propio servidor. La administración emite sesiones breves para scripts. Si se desactiva, se dejan de emitir",
  tool_session_max_min: "Duración en minutos de una sesión para herramientas (5–60)",
  second_signature:
    "La segunda firma depende del modo de seguridad (security.mode). En basic no se pide: las acciones tienen efecto inmediato, el historial de auditoría deja constancia de que se habría necesitado una firma y cualquier debilitamiento del perímetro externo genera una alerta. En advanced se exige siempre. El valor de este ajuste no se lee en basic",
  second_signature_ttl_hours: "Horas durante las que una solicitud de segunda firma queda pendiente de decisión (1–72)",
  system_key_admin:
    "La clave de sistema da acceso a la API de administración, como antes. Si se desactiva este ajuste, se rechazan todas las claves de sistema y se genera una alerta. El mantenimiento se hace mediante una sesión de administración o la CLI del servidor",
  local_login:
    "Inicio de sesión con admin@local: open mantiene el comportamiento anterior, breakglass solo permite iniciar sesión mientras esté abierto el acceso de emergencia y off impide iniciar sesión",
  auditor_key_access:
    "El rol de auditoría de seguridad permite leer «Historial de auditoría», «Informe» y «Calidad de la búsqueda» con una clave personal de agente, como antes. Si se desactiva, se necesita una sesión en el panel",
  service_keys_by_fingerprint:
    "Claves de servicio solo por huella digital: quien opera el servicio crea el secreto por su cuenta y el panel nunca lo ve. Para los servicios que actúan en nombre de personas, siempre se exige este método",
  breakglass_max_hours: "Horas durante las que permanece abierto el acceso de emergencia (1–2)",
  bastion_cidrs:
    "Direcciones del servidor bastión desde el que se abre el acceso de emergencia (CIDR, hasta 10). Si se deja vacío, no se puede abrir el acceso de emergencia",
  alert_recipients:
    "Direcciones que reciben por correo electrónico las alertas de administración (hasta 10). Si se deja vacío, no se envían correos y las alertas solo se ven en el panel. La dirección de administración smtp.admin_email no se usa como alternativa",
  alert_digest_hour: "Hora a la que llega el resumen diario de alertas de gravedad media (0–23)",
  audit_show_personal_titles:
    "Mostrar a la administración los títulos de los registros personales en el historial de auditoría. Si se desactiva, los títulos se ocultan",
  search_quality_query_texts:
    "Mostrar a la administración las consultas frecuentes sin resultados en «Calidad de la búsqueda». Solo se muestran consultas que no mencionan a personas y que ha hecho un número suficiente de personas distintas",
  webauthn_aaguids:
    "Modelos de llaves de seguridad de la administración vinculadas a un dispositivo (AAGUID con formato 00000000-0000-0000-0000-000000000000, hasta 50). Solo sirven de referencia en «Preparación» para advanced. La llave indica su AAGUID y una persona confirma que está vinculada a un dispositivo",
  alert_work_hours:
    "Horario laboral para las alertas de envío diurno: días laborables, hora de inicio y fin, y zona horaria opcional tz. Si la zona se omite, se usa la de la instalación. Fuera del horario, las alertas esperan hasta el comienzo de la siguiente franja",
  alert_cooldown_min: "Minutos de espera entre correos electrónicos repetidos sobre la misma alerta (5–1440)",
  local_totp_required:
    "Todas las cuentas de administración local (admin_users) deben iniciar sesión con un segundo factor: un código de una aplicación de autenticación o un código de recuperación. Solo se puede activar cuando todas las cuentas de administración local activas lo tienen configurado (punto de Preparación local_admin_factor); al activarlo se cierran las sesiones emitidas sin factor. Desactivado: una cuenta con factor sigue teniendo que usarlo, y una sin factor inicia sesión con la contraseña (como hasta ahora)",
});
