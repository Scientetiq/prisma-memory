// French (fr) texts of ../export.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { EXPORT_TEXT } from "../export.ts";

export default overlay<typeof EXPORT_TEXT>()({
  readme: "# Export de la mémoire\n\nCette archive est un export de la mémoire de l’entreprise dans des formats ouverts (format `prisma-memory-export/1`).\n\n- `spaces/<slug>/space.json` décrit un espace : nom, type, classe par défaut, description, propriétaire et ce qui a été exporté.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.md` est une fiche : un en-tête YAML, puis le texte en Markdown.\n- `spaces/<slug>/<type>/<yyyy>/<mm>/<id>.json` contient toutes les métadonnées de la même fiche.\n- `spaces/<slug>/originals/<id>/<nom du fichier>` est le fichier d’origine, octet pour octet tel qu’il a été stocké.\n- `index.jsonl` liste chaque fiche avec son chemin, le SHA-256 de son fichier Markdown et celui de son original.\n- `manifest.json` est la dernière entrée : ce qui a été exporté, par qui, quand, les totaux et ce qui a été ignoré.\n\nLe chemin d’une fiche dans cette archive est celui que citent les agents (`/spaces/<slug>/<type>/<yyyy>/<mm>/<id>`) : une citation renvoie donc à un fichier de l’archive. Les versions précédentes d’une fiche sont incluses avec `is_current: false` ; la corbeille n’est pas incluse. Les index de recherche, les vecteurs sémantiques et les éléments internes du contrôle d’accès ne font pas partie de l’export.\n\n**Une archive sans `manifest.json` est incomplète** : l’export s’est arrêté trop tôt, et `EXPORT-INCOMPLETE.txt` en donne la raison.\n\nL’archive contient des données en clair : toute personne qui détient le fichier peut lire toutes les fiches qu’il contient, y compris celles qui étaient masquées aux agents IA. Conservez-la comme la base de données elle-même.\n",
  incomplete: "Cet export est INCOMPLET : il s’est arrêté avant la fin et manifest.json n’a pas été écrit.\nMotif : {reason}\nDernière fiche écrite : {last}\nFiches écrites : {records}\nRelancez l’export pour obtenir une archive complète.\n",
  disabled: "L’export des espaces est désactivé par l’équipe d’administration",
  humanOnly: "Seule une personne connectée au portail peut exporter un espace",
  roleOwner: "Seule la personne propriétaire de cet espace peut l’exporter",
  roleMember: "Seules les personnes propriétaires ou membres de cet espace peuvent l’exporter",
  personalOwner: "Seule la personne propriétaire d’un espace personnel peut l’exporter",
  dailyLimit: "Vous avez atteint le nombre d’exports autorisés par jour ({limit}) ; réessayez plus tard",
  busyPerson: "Un de vos exports est déjà en cours ; attendez qu’il se termine",
  busyTotal: "Trop d’exports sont en cours actuellement ; réessayez dans une minute",
  auditUnavailable: "Le journal d’audit est indisponible : l’export ne peut donc pas démarrer ; réessayez plus tard",
});
