import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-observability.ts";

export default overlay<typeof M>()({
  otlp_endpoint:
    "Dirección de un colector OTLP. Ajuste reservado: esta versión no lo lee ni exporta nada por OTLP",
  log_level: "Nivel de registro de la puerta de enlace y los workers (debug, info, warn, error). Se lee al iniciar el proceso",
  outcomes:
    "Resultados de uso de la búsqueda a partir del historial de auditoría, sin textos de registros ni cifras por persona. Cada 15 minutos, la memoria vincula cada búsqueda con lo que se abrió y se escribió después. read_window_min: minutos tras una búsqueda durante los cuales una lectura o una nota con la misma clave se cuenta como derivada de esos resultados (1–60). reformulate_window_sec: si se hace otra consulta en ese plazo en segundos sin leer resultados, cuenta como reformulación (10–600). session_gap_min: pausa en minutos a partir de la cual se inicia otra sesión (5–240). min_group: mínimo de personas distintas que deben haber contribuido para que se muestren cifras y textos (2–50). Los cambios se aplican a búsquedas nuevas. Con enabled = false, se conservan los resultados de uso previos y se dejan de calcular los nuevos",
  audit_ship_mode:
    "Envío del historial de auditoría a un receptor externo: off desactiva el envío, file escribe archivos JSONL (instalaciones de prueba) y syslog_tls usa syslog por TLS (RFC 5425). Solo salen los campos técnicos de los eventos, sin el texto de registros ni consultas",
  audit_ship_target:
    "Destino del historial de auditoría: {\"file_dir\": \"…\"} para file o {\"host\", \"port\", \"ca_cert\", \"tls_server_name\"} para syslog_tls",
  audit_ship_batch: "Número de eventos de auditoría que se envían a la vez (50–5000)",
  audit_ship_interval_sec: "Frecuencia de envío del historial de auditoría, en segundos (5–300)",
  audit_ship_lag_sec:
    "Retraso de lectura del historial de auditoría, en segundos (30–900). Los eventos más recientes esperan para dar tiempo a que se confirmen las transacciones que llegan con retraso",
  audit_archive_keep_months:
    "Cuántos meses conserva el archivo de auditoría un mes después de que este se haya quitado del historial de auditoría (0–240; 0: conservar el archivo para siempre). Cuando pasa ese tiempo, las partes y el manifiesto del mes se eliminan del almacenamiento; su fila en audit_archive_runs permanece (estado expired), de modo que la cadena de hashes entre meses sigue comprobándose. Los meses que el historial aún conserva nunca se eliminan del archivo, y no se elimina nada mientras observability.audit_archive_mode esté en off",
  audit_archive_mode:
    "Archivo del historial de auditoría: off: no se archiva nada y el historial conserva todos los meses; export: todo mes anterior al plazo de conservación se exporta al almacenamiento de registros cerrados (partes NDJSON comprimidas con gzip y un manifiesto en audit-archive/, con una cadena de hashes entre meses) y se verifica descargándolo de nuevo, y el historial conserva el mes; export_and_drop: tras una exportación verificada, el mes se separa y se elimina del historial, solo dentro de la franja nocturna y solo después de que el envío de la auditoría lo haya superado. Sin almacenamiento de registros cerrados no se exporta ni se elimina nada",
  audit_open_reads:
    "Qué ocurre con una lectura, búsqueda o listado de datos abiertos a los agentes cuando el historial de auditoría no admite su evento: spool: el evento espera en la cola de salida de auditoría de la base de datos de control y el worker lo mueve al historial cuando este vuelve a estar disponible (marcado como spooled, con la hora original); la petición se atiende. strict: la petición también se atiende mientras el evento está en la cola de salida, pero se rechaza cuando no lo admitió ni el historial ni la cola. Las lecturas de datos cerrados se rechazan siempre sin evento",
  audit_retention_months:
    "Cuántos meses completos conserva el historial de auditoría antes de archivar un mes (3–120). Los meses más antiguos se exportan y, en el modo export_and_drop, se eliminan del historial",
});
