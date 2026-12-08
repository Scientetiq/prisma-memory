// French (fr) texts of ../setting-problems-model-connection.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_CONNECTION } from "../setting-problems-model-connection.ts";

export default overlay<typeof SP_MODEL_CONNECTION>()({
  aStringIsExpected: "une chaîne de caractères est attendue",
  anObjectOfCapabilityOverridesIs: "un objet de remplacements de capacités est attendu",
  presetAPresetNameInLower: "preset : un nom de préréglage en lettres minuscules, chiffres et tirets (par exemple openai)",
  allowedOrEmptyTheLegacyGateway: "autorisé : {list}, ou vide (les anciennes clés de la passerelle)",
  theRoleHasItsOwnConnection: "{role} : le rôle a sa propre connexion ({set}) ; la version précédente ne lit que les anciennes clés de la passerelle : après un retour en arrière, ce rôle utiliserait l’ancienne passerelle ou cesserait de fonctionner",
  embeddingsTheSecondEmbeddingsConnectionIs: "embeddings : la seconde connexion d’embeddings est définie ({setB}) ; la version précédente n’a pas de seconde connexion et l’ignore",
  ofTheNamesInModelsT0: "{untrusted} des noms de models.t0_aliases n’ont pas de paire avec l’adresse de la passerelle (models.gateway_base_url) dans models.allow_closed ; après un retour en arrière, la version précédente leur enverrait des fiches fermées",
  chatAccessT1ProvidersIsNot: "chat : access.t1_providers n’est pas vide et {key} n’est pas défini ; après un retour en arrière, la version précédente enverrait des fiches ouvertes à son nom de modèle de chat intégré, qu’aucune paire de models.allow_open ne permet de vérifier : définissez {key}",
  accessT1ProvidersIsNotEmpty: "{role} : access.t1_providers n’est pas vide et le nom de modèle dans {key} n’a pas de paire avec l’adresse de la passerelle dans models.allow_open ou models.allow_closed ; après un retour en arrière, la version précédente lui enverrait des fiches ouvertes",
  ofThePairsOfTheGateway: "{wider} des paires avec l’adresse de la passerelle (models.gateway_base_url) dans models.allow_closed n’ont pas de nom dans models.t0_aliases ; si le nom y a été retiré pendant que la version précédente fonctionnait, retirez aussi la paire de models.allow_closed : d’ici là, elle continue de recevoir des fiches fermées",
});
