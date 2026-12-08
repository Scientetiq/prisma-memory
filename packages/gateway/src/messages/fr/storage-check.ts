// French texts of ../storage-check.ts: the storage checks of the health answer (bucket check and isolation check). Placeholders ({bucket}, {at}, {fix}, {what}, {list}, {answers}, {probes}, {earlier}, {reason}, {why}, {sec}), bucket names, addresses, setting keys, probe prefixes and error codes stay as in the table.
import { overlay } from "@memory/shared/i18n-overlay";
import type { STORAGE_CHECK } from "../storage-check.ts";

export default overlay<typeof STORAGE_CHECK>()({
  open_not_configured: "le stockage de la classe ouverte n’est pas configuré",
  closed_not_configured: "le stockage de la classe fermée n’est pas configuré",
  open_unavailable: "le bucket de la classe ouverte est indisponible ({at})",
  closed_unavailable: "le bucket de la classe fermée est indisponible ({at})",
  one_bucket: "la séparation du stockage est rompue : les deux classes conservent leurs fichiers d’origine dans un seul bucket « {bucket} » à {at} ; donnez à la classe fermée son propre bucket et sa propre paire de clés. Les requêtes à la mémoire sont refusées tant que ce n’est pas corrigé.",
  one_key_pair: "la séparation du stockage est rompue : les deux classes utilisent une seule paire de clés à {at} ; {fix}",
  fix: "chaque classe a besoin de sa propre paire de clés, qui n’atteint que son propre bucket (storage.access_key_open, storage.access_key_closed). Les requêtes à la mémoire sont refusées tant que ce n’est pas corrigé.",
  broken: "la séparation du stockage est rompue : {what} ; {fix}",
  reaches_closed: "la clé de la classe ouverte atteint le bucket fermé « {bucket} » à {at} ({probes})",
  reaches_open: "la clé de la classe fermée atteint le bucket ouvert « {bucket} » à {at} ({probes})",
  unclear: "la séparation du stockage n’a pas pu être vérifiée : {list}. Elle sera vérifiée de nouveau lors de la prochaine vérification d’état.",
  unclear_closed: "la clé de la classe ouverte sur le bucket fermé « {bucket} » ({at}) — {answers}",
  unclear_open: "la clé de la classe fermée sur le bucket ouvert « {bucket} » ({at}) — {answers}",
  unclear_failed: "la séparation du stockage n’a pas pu être vérifiée : {reason}",
  violation_stands: "{earlier} La dernière vérification n’a pas donné de réponse claire ; la violation prouvée auparavant reste en vigueur jusqu’à ce qu’une vérification prouve la séparation ou que les paramètres du stockage changent.",
  ok: "le bucket ouvert refuse la clé de la classe fermée et le bucket fermé refuse la clé de la classe ouverte (vérification du bucket, liste, lecture, écriture, suppression de clés de test sous isolation-probe/ ; un droit que la politique d’un bucket limite à d’autres préfixes de clés n’est pas vu par ces essais)",
  probe_bucket_check: "vérification du bucket",
  probe_listing: "liste",
  probe_read: "lecture",
  probe_write: "écriture",
  probe_delete: "suppression",
  reason_no_answer: "pas de réponse en {sec} s",
  reason_unrecognised_code: "un code d’erreur non reconnu",
  reason_no_code: "une erreur sans code",
  reason_probe_object: "l’objet de test n’a pas pu être confirmé ni écrit avec la clé propre au bucket ({why})",
  address_unparsed: "une adresse illisible",
});
