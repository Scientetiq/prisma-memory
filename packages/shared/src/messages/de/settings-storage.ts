// German descriptions of the storage.* settings (table ../settings-storage.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-storage.ts";

export default overlay<typeof M>()({
  s3_endpoint: "Adresse des S3-kompatiblen Speichers, der Originaldateien aufbewahrt",
  s3_endpoint_closed:
    "S3-Adresse für den geschlossenen Bucket; leer – wie s3_endpoint. Nötig, wenn geschlossene Einträge in einem eigenen Speicher liegen; offene Einträge nutzen immer s3_endpoint",
  s3_region:
    "Name der Region, der an den S3-Speicher gesendet wird (us-east-1 passt für die meisten S3-kompatiblen Server)",
  bucket_open: "Bucket für Originaldateien offener Einträge",
  bucket_closed: "Bucket für Originaldateien geschlossener Einträge (eigene Zugangsdaten)",
  access_key_open: "Zugriffsschlüssel des offenen Buckets (verschlüsselt gespeichert)",
  secret_key_open: "Geheimer Schlüssel des offenen Buckets (verschlüsselt gespeichert)",
  access_key_closed: "Zugriffsschlüssel des geschlossenen Buckets (verschlüsselt gespeichert)",
  secret_key_closed: "Geheimer Schlüssel des geschlossenen Buckets (verschlüsselt gespeichert)",
  inbox_prefix:
    "Schlüsselpräfix eingehender Objekte für Dokumente, die per object_key angenommen werden (Upload-Schaltfläche, Konverter): Schlüssel außerhalb des Präfixes werden abgelehnt",
  backup_retention_days:
    "Aufbewahrungsdauer in Tagen für Sicherungsjobs auf dem Server, die diese Einstellung verwenden (7–3.650). Die Einstellung allein plant weder Sicherungen noch die Bereinigung. Siehe docs/backup.md",
});
