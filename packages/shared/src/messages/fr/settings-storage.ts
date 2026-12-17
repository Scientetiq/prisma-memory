// French (fr) texts of ../settings-storage.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-storage.ts";

export default overlay<typeof M>()({
  s3_endpoint: "Adresse du stockage compatible S3 qui conserve les fichiers d’origine",
  s3_endpoint_closed: "Adresse S3 du bucket fermé ; vide : la même que s3_endpoint. Nécessaire quand les fiches fermées vivent dans un stockage distinct ; les fiches ouvertes utilisent toujours s3_endpoint",
  s3_region: "Nom de la région envoyé au stockage S3 (us-east-1 convient à la plupart des serveurs compatibles S3)",
  bucket_open: "Bucket des fichiers d’origine des fiches ouvertes",
  bucket_closed: "Bucket des fichiers d’origine des fiches fermées (identifiants distincts)",
  access_key_open: "Clé d’accès du bucket ouvert (stockée chiffrée)",
  secret_key_open: "Clé secrète du bucket ouvert (stockée chiffrée)",
  access_key_closed: "Clé d’accès du bucket fermé (stockée chiffrée)",
  secret_key_closed: "Clé secrète du bucket fermé (stockée chiffrée)",
  inbox_prefix: "Préfixe de clé des objets entrants pour les documents acceptés par object_key (bouton d’import, convertisseur) : les clés hors du préfixe sont refusées",
  backup_retention_days: "Durée de conservation en jours pour les tâches de sauvegarde du serveur qui utilisent ce réglage (7–3650). Ce réglage seul ne programme ni les sauvegardes ni le nettoyage. Voir docs/backup.md",
});
