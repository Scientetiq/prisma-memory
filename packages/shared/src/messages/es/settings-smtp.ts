import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-smtp.ts";

export default overlay<typeof M>()({
  enabled:
    "Envío de correos electrónicos: aprobaciones, solicitudes de eliminación de reuniones, resumen periódico de la curaduría y avisos de nuevas reuniones a quienes participan. Si se desactiva, los correos quedan en cola. El mensaje de prueba se puede enviar aunque el envío esté desactivado",
  host: "Servidor de correo: nombre de servidor (mail.example.com) o dirección IPv4, sin esquema ni puerto",
  port: "Puerto: 587 para STARTTLS, 465 para TLS desde el primer byte o 25 sin cifrado",
  security:
    "Cifrado: starttls (TLS en el puerto 587), tls (TLS desde el primer byte, puerto 465) o none. Con none, el nombre de usuario y la contraseña se transmiten en texto sin cifrar. Solo se admite junto con insecure_ack",
  insecure_ack:
    "La administración confirma que entiende que, sin cifrado, el nombre de usuario, la contraseña y los correos electrónicos se transmiten por la red en texto sin cifrar. Hay que marcar esta casilla para guardar el modo none",
  ca_cert:
    "Certificado raíz del servidor de correo (formato PEM, admite una cadena) si lo emite una autoridad de certificación interna. Si se deja vacío, se usa la lista de certificados raíz de Node.js",
  username:
    "Nombre de usuario de la cuenta remitente. Si se deja vacío, el servidor acepta el correo sin inicio de sesión (retransmisión por dirección)",
  password: "Contraseña de la cuenta remitente: se guarda cifrada y nunca se devuelve al panel de administración",
  from_address: "Dirección de envío, por ejemplo, memory@example.com. Se usa para todos los correos de la memoria",
  from_name:
    "Nombre del remitente en los correos. Si se deja vacío, se usa el nombre del sistema (locale.product_name o, si no, el nombre del programa)",
  admin_email:
    "Dirección de correo de la administración para las notificaciones de la memoria (fallos e informes). Si se deja vacío, las notificaciones aparecen solo en el panel de administración",
  timeout_sec: "Tiempo de espera para la conexión al servidor de correo y para su respuesta, en segundos (1–120)",
  max_attempts:
    "Número de intentos de envío por correo electrónico (1–20). Si el último intento falla, el correo pasa al estado «error» con el motivo del fallo",
  retry_base_sec:
    "Pausa antes de reintentar, en segundos (1–3600). Se duplica en cada intento hasta un máximo de una hora",
  keep_days:
    "Días que se conservan en la cola los correos enviados y aquellos cuyo envío se ha abandonado (1–365, historial «Correo»). Pasado ese plazo se eliminan las filas",
});
