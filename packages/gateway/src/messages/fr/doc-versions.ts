// French (fr) texts of ../doc-versions.ts. Placeholders, setting keys and codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { DOC_VERSION } from "../doc-versions.ts";

export default overlay<typeof DOC_VERSION>()({
  bad_id: "replaces : l’identifiant du document dont ce fichier est une nouvelle version (identifiant de fiche)",
  not_versionable: "Seul un document importé peut recevoir une nouvelle version : ce n’est pas possible pour les réunions, les notes, les fiches dérivées, les fiches d’annuaire, les profils de travail et les guides d’espace",
  not_current: "Ce n’est pas la version actuelle du document : importez la nouvelle version avec replaces défini sur la version actuelle",
  version_denied: "Seule la personne qui a créé le document peut en importer une nouvelle version",
  version_denied_key: "Seule la personne qui a créé le document peut en importer une nouvelle version avec une clé ; la personne propriétaire de l’espace peut remplacer le document d’une autre personne dans le portail",
  version_space: "Une nouvelle version reste dans l’espace du document : omettez space ou indiquez l’espace du document lui-même",
  version_format_org: "Dans « Connaissances de l’entreprise », un PDF ou un fichier bureautique ne peut pas encore devenir une nouvelle version : importez le texte (.md, .txt) comme nouvelle version, ou importez le fichier comme document distinct",
  original_not_stored: "Le fichier n’a pas pu être stocké et ne peut donc pas être traité comme nouvelle version : réessayez plus tard",
  read_only: "Cet espace est en lecture seule pour vous : une nouvelle version ne peut pas y être importée",
  open_check_hint: "Le document est visible par les agents : sa nouvelle version doit donc passer la vérification des secrets. Retirez ces éléments du fichier, ou masquez le document aux agents (« Masquer aux agents ») puis importez la nouvelle version",
  same_bytes: "Ce fichier est déjà la version actuelle du document",
  older_version: "Ce contenu correspond à la version {n} de ce document ; la version actuelle est la {m}. Pour la rétablir, importez le fichier avec replaces={id}",
  older_version_workspace: "Ce contenu correspond à la version {n} de ce document ; la version actuelle est la {m}. Pour la rétablir, importez le fichier comme nouvelle version du document dans le portail",
  known_older: "Ce fichier est déjà dans la mémoire : {path} · {note}",
  head_converting: "La version actuelle de ce document est encore en cours de traitement : réessayez dans une minute",
  head_not_converted: "La version actuelle de ce document n’a pas pu être traitée : il ne peut donc pas recevoir de nouvelle version. Importez le fichier comme document distinct",
  placements_dropped: "La nouvelle version n’est pas affichée dans {count} autre(s) espace(s) où la version précédente était placée : vous n’avez plus le droit d’y écrire",
  accepted: "Nouvelle version {v} du document acceptée : {path} · classe {cls} · indexation lancée ; la version précédente reste lisible par son identifiant",
  accepted_pending: "Nouvelle version {v} du document acceptée : {path} · classe {cls} · elle remplacera la version actuelle une fois convertie et vérifiée ; d’ici là, la recherche trouve la version actuelle",
  pending_same_bytes: "Ce fichier est déjà en cours de traitement comme nouvelle version {v} du document",
  placements_dropped_pending: "Une fois le traitement terminé, la nouvelle version ne sera pas affichée dans {count} autre(s) espace(s) où la version précédente est placée : vous n’avez plus le droit d’y écrire",
  pending_conversion_failed: "La nouvelle version n’a pas pu être convertie : la version précédente reste donc la version actuelle",
  pending_open_check: "La nouvelle version n’a pas passé la vérification des secrets : la version précédente reste donc la version actuelle",
  pending_head_gone: "Le document a été supprimé pendant le traitement de ce fichier comme sa nouvelle version : le fichier n’a pas été ajouté et il n’est visible que de vous. Supprimez-le ou importez-le comme document distinct",
  pending_head_moved: "Le document a été déplacé vers un autre espace, ou masqué ou montré aux agents, pendant le traitement de ce fichier comme sa nouvelle version : le fichier n’a pas été ajouté et il n’est visible que de vous. Importez-le de nouveau comme nouvelle version du document là où il se trouve maintenant, ou supprimez-le",
  pending_head_changed: "Le propriétaire ou le public du document a changé pendant le traitement de ce fichier comme sa nouvelle version : le fichier n’a pas été ajouté et il n’est visible que de vous. Importez-le de nouveau comme nouvelle version, ou supprimez-le",
  pending_head_newer: "Une version plus récente du document a été ajoutée après l’échec du traitement de ce fichier : le fichier n’a donc pas été ajouté et il n’est visible que de vous. Importez-le de nouveau comme nouvelle version s’il est encore utile, ou supprimez-le",
});
