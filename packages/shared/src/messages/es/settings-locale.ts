import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-locale.ts";

export default overlay<typeof M>()({
  mcp_language:
    "Idioma de todo lo que leen los agentes y los programas con una clave personal, de servicio o ampliada, o con una conexión de agente: nombres y descripciones de herramientas, instrucciones de conexión, recursos y prompts por MCP, y las respuestas y los rechazos del servidor, tanto por MCP como por la API REST. La clave del sistema lee el idioma de la instalación. en corresponde a inglés y ru a ruso. Los identificadores y esquemas de las herramientas son los mismos en ambos idiomas. Los agentes ven el cambio en un máximo de 5 minutos o al reiniciar su sesión",
  language:
    "Idioma de la instalación para el correo electrónico, las alertas, el panel de administración y otros textos que ven las personas, salvo que una petición o la elección de cada persona indique otro. en corresponde a inglés, ru a ruso, de a alemán, es a español y fr a francés. El idioma del contenido que reciben los agentes por MCP se configura por separado en locale.mcp_language. Mientras la memoria no tenga pasajes y search.fts_configs esté vacío, también determina el idioma de la búsqueda por palabras clave",
  languages:
    "Idiomas de interfaz que ofrece el selector de idioma y que se aceptan desde el navegador: una lista de códigos de idioma como [\"en\", \"de\", \"fr\"]. El inglés y el idioma de la instalación (locale.language) se ofrecen siempre. Una lista vacía ofrece todos los idiomas del producto. Quien tenía elegido un idioma que ya no se ofrece ve el idioma de la instalación",
  product_name:
    "Nombre del sistema tal como lo ven las personas: el título y la cabecera del portal de trabajo y del panel de administración, el asunto y el texto de los correos (incluidos los del acceso externo y del inicio de sesión externo), el nombre del remitente de los correos mientras smtp.from_name esté vacío, las etiquetas en las aplicaciones de autenticación y en las llaves de seguridad de la administración, y, con la marca (agents), el nombre de la línea del código para agentes en las aplicaciones de autenticación mientras edge.mfa_issuer_label esté vacío. Una sola línea de hasta 40 caracteres, sin <, >, \" ni :. Si se deja vacío, se usa el nombre del programa, Prisma Memory. Lo que ven los agentes por MCP conserva el nombre del programa; las páginas del servidor externo no muestran el nombre del sistema",
  timezone:
    "Zona horaria de la instalación (un nombre de IANA como UTC, Europe/Berlin o America/New_York). Los días y las horas de búsquedas, planes y correos electrónicos se calculan según esa zona",
  legacy_charset:
    "Codificación que se usa cuando el texto de un documento antiguo o un archivo de personas importado no se puede leer como UTF-8: una de windows-1250 a windows-1258. El valor por defecto es windows-1252",
});
