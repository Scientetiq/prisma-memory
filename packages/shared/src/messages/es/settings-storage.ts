import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-storage.ts";

export default overlay<typeof M>()({
  s3_endpoint: "Dirección del almacenamiento compatible con S3 donde se guardan los archivos originales",
  s3_endpoint_closed:
    "Dirección S3 del bucket para registros cerrados. Si se deja vacío, se usa s3_endpoint. Hace falta si los registros cerrados se guardan en un almacenamiento separado. Los registros abiertos siempre usan s3_endpoint",
  s3_region: "Nombre de la región que se envía al almacenamiento S3 (us-east-1 sirve para la mayoría de los servidores compatibles con S3)",
  bucket_open: "Bucket para los archivos originales de los registros abiertos",
  bucket_closed: "Bucket para los archivos originales de los registros cerrados (credenciales independientes)",
  access_key_open: "Clave de acceso al bucket de registros abiertos (se guarda cifrada)",
  secret_key_open: "Clave secreta del bucket de registros abiertos (se guarda cifrada)",
  access_key_closed: "Clave de acceso al bucket de registros cerrados (se guarda cifrada)",
  secret_key_closed: "Clave secreta del bucket de registros cerrados (se guarda cifrada)",
  inbox_prefix:
    "Prefijo de las claves de los objetos entrantes para documentos que se reciben mediante object_key (botón de subida, conversor de documentos). Se rechazan las claves que no empiezan por este prefijo",
  backup_retention_days:
    "Solo la usa una tarea de copias de seguridad en el servidor que informa aquí; una instalación hecha con deploy/compose/setup no tiene ninguna (copias de seguridad: docs/backup.md). Días que se conservan en el servidor las copias de seguridad de la base de datos (7–3650). Las copias antiguas se eliminan después de una copia nueva, durante el despliegue y cada noche. Al desaparecer esas copias, desaparece también lo que hayan eliminado las personas. Siempre se conservan las tres copias coherentes más recientes. Si no hay una copia coherente reciente, no se elimina nada. Para conservarlo todo, usar 3650",
});
