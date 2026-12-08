import { overlay } from "../../i18n-overlay.ts";
import type { OPEN_CHECK_TEXT } from "../open-check.ts";

export default overlay<typeof OPEN_CHECK_TEXT>()({
  unchecked_timeout: "la comprobación del contenido superó el tiempo de espera",
  unchecked_conversion_pending:
    "la conversión del documento aún está en curso. Todavía no se puede comprobar su texto",
  unchecked_conversion_failed: "la conversión del documento falló. No hay texto que comprobar",
  unchecked_empty_text:
    "no se reconoció texto en el documento, así que no se puede comprobar",
  unchecked_partial_text:
    "algunas páginas son escaneos o imágenes y no se pudieron comprobar",
  unchecked_original_unavailable:
    "ahora mismo no se puede leer el archivo original del almacenamiento, así que no se puede comprobar",
  unchecked_original_too_large:
    "el original de texto supera los {mb} MB y no se puede comprobar por completo",
  unchecked_tree_too_large:
    "el registro y su historial de cambios son demasiado grandes para comprobarlos por completo",
  unchecked_check_failed: "la comprobación del contenido no se completó",
  unchecked_busy: "el servidor de comprobación está ocupado. Inténtalo de nuevo en un minuto",
  reason_memory_key: "clave de la memoria (mem_…)",
  reason_gitlab_token: "token de GitLab",
  reason_api_key_sk: "clave de API (sk-…)",
  reason_service_token:
    "token o clave de servicio (claves de GitHub, Slack, Telegram, Google, proveedores de nube…)",
  reason_private_key: "clave privada (BEGIN … PRIVATE KEY)",
  reason_aws_key: "clave de acceso de AWS",
  reason_jwt: "token JWT",
  reason_bearer_token: "token de autorización (Bearer …)",
  reason_password: "contraseña",
  reason_token_assignment: "valor de una clave, un secreto o un token",
  reason_phone: "número de teléfono",
  reason_email_near_name: "dirección de correo electrónico junto a un nombre completo",
  reason_passport: "datos de pasaporte",
  reason_inn: "identificación fiscal",
  reason_snils: "SNILS",
  reason_card: "número de tarjeta bancaria",
  reason_amount: "precio o importe",
  reason_contract_number: "número de contrato",
  reason_nda: "cliente de la lista de NDA estricto",
  reason_cloud_key: "clave de un proveedor de nube o de un servicio",
  reason_high_entropy_secret: "secreto de aspecto aleatorio (entropía alta)",
  reason_bank_account: "número de cuenta bancaria",
  reason_national_id: "número de identificación nacional",
  reason_phone_intl: "número de teléfono",
  reason_date_of_birth: "fecha de nacimiento",
});
