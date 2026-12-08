// German problems of the model connection settings (models/connection.ts) (table ../setting-problems-model-connection.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_CONNECTION } from "../setting-problems-model-connection.ts";

export default overlay<typeof SP_MODEL_CONNECTION>()({
  aStringIsExpected: "erwartet wird eine Zeichenkette",
  anObjectOfCapabilityOverridesIs: "erwartet wird ein Objekt mit überschriebenen Fähigkeiten",
  presetAPresetNameInLower: "preset — der Name einer Voreinstellung in Kleinbuchstaben, Ziffern und Bindestrichen (zum Beispiel openai)",
  allowedOrEmptyTheLegacyGateway: "erlaubt: {list} oder leer (die alten Gateway-Schlüssel)",
  theRoleHasItsOwnConnection: "{role}: Die Rolle hat eine eigene Verbindung ({set}); die Vorgängerversion liest nur die alten Gateway-Schlüssel, daher würde diese Rolle nach einem Rollback das alte Gateway verwenden oder nicht mehr funktionieren",
  embeddingsTheSecondEmbeddingsConnectionIs: "embeddings: Die zweite Embeddings-Verbindung ist gesetzt ({setB}); die Vorgängerversion hat keine zweite Verbindung und ignoriert sie",
  ofTheNamesInModelsT0: "{untrusted} der Namen in models.t0_aliases haben in models.allow_closed kein Paar mit der Gateway-Adresse (models.gateway_base_url); nach einem Rollback würde die Vorgängerversion geschlossene Einträge an sie senden",
  chatAccessT1ProvidersIsNot: "chat: access.t1_providers ist nicht leer und {key} ist nicht gesetzt; nach einem Rollback würde die Vorgängerversion offene Einträge an den Namen ihres eingebauten Chat-Modells senden, für den sich in models.allow_open kein Paar prüfen lässt — {key} setzen",
  accessT1ProvidersIsNotEmpty: "{role}: access.t1_providers ist nicht leer, und der Modellname in {key} hat in models.allow_open oder models.allow_closed kein Paar mit der Gateway-Adresse; nach einem Rollback würde die Vorgängerversion offene Einträge an ihn senden",
  ofThePairsOfTheGateway: "{wider} der Paare mit der Gateway-Adresse (models.gateway_base_url) in models.allow_closed haben in models.t0_aliases keinen Namen; wurde der Name dort entfernt, während die Vorgängerversion lief, entfernen Sie das Paar auch aus models.allow_closed: Bis dahin erhält es weiterhin geschlossene Einträge",
});
