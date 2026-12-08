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
  backup_retention_days: "Utilisé uniquement par une tâche de sauvegarde sur l’hôte qui rend compte ici. Une installation faite avec deploy/compose/setup n’en a pas (pour les sauvegardes, voir docs/backup.md). Combien de jours les sauvegardes de la base de données sont conservées sur le serveur (7–3650) : les sauvegardes plus anciennes sont supprimées après une nouvelle sauvegarde, au déploiement et chaque nuit, et ce que les personnes ont supprimé quitte les sauvegardes avec elles. Les trois dernières sauvegardes cohérentes restent toujours ; quand il n’y a pas de sauvegarde cohérente récente, rien n’est supprimé. Pour tout conserver : 3650",
});
