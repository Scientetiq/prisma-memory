// German descriptions of the models.* settings (table ../settings-models.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-models.ts";

export default overlay<typeof M>()({
  gateway_base_url:
    "Adresse des Modell-Gateways (ein OpenAI-kompatibler Endpunkt wie LiteLLM), zum Beispiel http://<gateway>:8080/v1",
  gateway_api_key: "Dienstschlüssel des Gedächtnisses am Modell-Gateway (verschlüsselt gespeichert)",
  llm_model: "Name des Modells, das Einträge verarbeitet, so wie das Modell-Gateway es kennt",
  wire_fragment:
    "Feste Parameter, die jeder Modellanfrage hinzugefügt werden (Temperatur, Sampling, Denkmodus); Aufgaben-Prompts ändern sie nicht",
  timeout_sec: "Wie lange auf eine Antwort des Modells gewartet wird, in Sekunden",
  repair_retries: "Wie oft das Modell erneut gefragt wird, wenn seine Antwort nicht der verlangten Form entspricht",
  schema_unsupported_keywords:
    "JSON-Schema-Schlüsselwörter, die das Modell-Gateway nicht versteht: Sie werden aus dem Schema entfernt, das an das Modell gesendet wird, während die Antwort weiterhin gegen das vollständige Schema validiert wird",
  t0_aliases:
    "Namen der Modelle, die im Unternehmen laufen (auf dem Modell-Gateway). Ein Modell außerhalb der Liste ist nur zulässig, wenn vertrauenswürdige externe Anbieter zugelassen sind (access.t1_providers), und nur für offene Einträge; andernfalls wird der Aufruf abgelehnt, und das Audit-Protokoll erhält ein Ereignis t1_fallback",
  allow_closed:
    "Modell-Endpunkte, die geschlossene Einträge erhalten dürfen (und offene): eine Liste von Paaren {\"base_url\": \"https://…/v1\", \"model\": \"name\"}; das Modell \"*\" steht für jedes Modell dieser Adresse. Ein Modellaufruf geht nur hinaus, wenn Adresse und Modell seiner Verbindung hier oder, für offene Einträge, in models.allow_open aufgeführt sind; sonst wird er abgelehnt, und der Eintrag wartet. Eine geänderte Adresse oder ein geändertes Modell ist ein neues Paar: Es braucht eine eigene Zeile in der Liste",
  allow_open:
    "Modell-Endpunkte, die nur offene Einträge erhalten dürfen: Paare {\"base_url\": …, \"model\": …} wie in models.allow_closed. Geschlossene Einträge werden nie dorthin gesendet; ein Paar, das auch in models.allow_closed steht, darf beides erhalten",
  audit_calls:
    "Wie Aufrufe eines Modell-Endpunkts außerhalb von models.allow_closed ins Audit-Protokoll geschrieben werden: each – ein Ereignis pro Aufruf; hourly – ein Ereignis pro Endpunkt, Modell, Datenklasse und Stunde mit der Anzahl der Aufrufe. Abgelehnte Aufrufe werden immer einzeln geschrieben",
  budget:
    "Geldbudget der Modellaufrufe, ein Objekt: \"daily\" – das Limit pro UTC-Tag, \"monthly\" – pro UTC-Monat, in der Währung von models.prices (\"currency\", ein dreibuchstabiger Code); null – kein Limit, 0 – es darf nichts ausgegeben werden. Erreicht das ausgegebene Geld ein Limit, startet kein neuer Modellaufruf: Verarbeitungsschritte, auch die Indexierung neuer Einträge, warten, ohne ihre Wiederholungsversuche zu verbrauchen, und laufen in der nächsten Periode weiter oder sobald das Limit angehoben wird (spätestens nach 30 Minuten; „Erneut versuchen“ in der Konsole weckt die wartenden Modellschritte sofort, „Jetzt verarbeiten“ jeden Schritt eines Eintrags, auch die Indexierung); ein Eintrag, der in der Zwischenzeit eintrifft, ist sofort per Volltextsuche auffindbar und erhält seine Vektoren, Zusammenfassung, Ereignisse und Entitäten, wenn die Schritte weiterlaufen; die Suche läuft ohne die Modelle weiter (\"search\": \"degrade\") oder zahlt weiter (\"allow\"). \"warn_ratio\" – der Anteil eines Limits, ab dem eine Warnung protokolliert und im Zustand angezeigt wird. Das Limit ist weich: Aufrufe, die beim Erreichen schon laufen, werden abgeschlossen und gezählt, die Ausgaben können es also um deren Kosten übersteigen. Nur Aufrufe mit Preis zählen (models.prices oder die vom Anbieter gemeldeten Kosten). Der Test einer Modellverbindung wird nie gestoppt. Das nächtliche Token-Limit bleibt in Kraft",
  chat_api_key:
    "API-Schlüssel des Chat-Modells (verschlüsselt gespeichert). Er wird nur an die Chat-Adresse gesendet. Leer: kein Schlüssel oder der Gateway-Schlüssel, wenn die Chat-Adresse Schema, Host und Port der Gateway-Adresse hat",
  chat_base_url:
    "Basisadresse der API des Chat-Modells, zum Beispiel https://api.example.com/v1 (http:// oder https://, ohne Benutzername, Query oder Fragment). Leer: die Gateway-Adresse, und nur solange der Anbieter leer ist",
  chat_model:
    "Name des Chat-Modells an seiner Adresse. Leer: der Name in models.llm_model",
  chat_params:
    "Voreinstellung und Überschreibungen der Fähigkeiten der Chat-Verbindung, ein Objekt, zum Beispiel {\"preset\": \"openai\"}. Wird vollständig gespeichert: Ein entferntes Feld kommt nicht zurück",
  chat_provider:
    "Verbindung des Chat-Modells: die Art der API – openai-compatible, anthropic oder gemini; none schaltet das Chat-Modell aus. Leer: das Plattform-Gateway aus models.gateway_base_url, models.gateway_api_key und models.llm_model",
  embeddings_api_key:
    "Erste Verbindung des Modells für semantische Suche: Schlüssel (verschlüsselt gespeichert); leer – der Schlüssel des Modell-Gateways für die Adresse des Gateways, sonst ein Server ohne Schlüssel",
  embeddings_b_api_key:
    "Zweite Verbindung des Modells für semantische Suche: Schlüssel (verschlüsselt gespeichert); leer – der Schlüssel der ersten Verbindung, nur für dieselbe Adresse",
  embeddings_b_base_url:
    "Zweite Verbindung des Modells für semantische Suche: Basisadresse, zum Beispiel https://api.example.com/v1 oder http://embedder:8080/v1",
  embeddings_b_model:
    "Zweite Verbindung des Modells für semantische Suche: Modellname",
  embeddings_b_params:
    "Zweite Verbindung des Modells für semantische Suche: Überschreibungen des Embedder-Profils (Voreinstellung, Dimensionen, Präfixe, Eingabetyp, Batchgröße), als Ganzes gelesen",
  embeddings_b_provider:
    "Zweite Verbindung des Modells für semantische Suche (bereitet das nächste Modell vor, während die erste die Suche bedient; nach einem Wechsel bedient sie die Suche, und die erste bereitet das nächste vor): Art der API – openai-compatible, voyage, cohere oder gemini; none – ausgeschaltet; leer – nicht gewählt",
  embeddings_base_url:
    "Erste Verbindung des Modells für semantische Suche: Basisadresse, zum Beispiel https://api.example.com/v1 oder http://embedder:8080/v1",
  embeddings_model:
    "Erste Verbindung des Modells für semantische Suche: Modellname",
  embeddings_params:
    "Erste Verbindung des Modells für semantische Suche: Überschreibungen des Embedder-Profils (Voreinstellung, Dimensionen, Präfixe, Eingabetyp, Batchgröße), als Ganzes gelesen",
  embeddings_provider:
    "Erste Verbindung des Modells für semantische Suche (bei der Installation die einzige; jede der beiden Verbindungen kann das Suchmodell halten, die andere bereitet das nächste vor): Art der API – openai-compatible, voyage, cohere oder gemini; none – ausgeschaltet; leer – nicht gewählt (Adresse und Schlüssel des Modell-Gateways werden verwendet)",
  health_strict:
    "Strenge Zustandsprüfung der Modelle: true – health wird fail_closed, wenn das Chat- oder Embedding-Modell weder einen eigenen Anbieter noch eine Adresse des Plattform-Gateways hat, wenn die Chat- oder Embedding-Rolle keinen eigenen Anbieter hat, nicht nutzbar ist und ein Wert des Plattform-Gateways leer ist (models.gateway_base_url, models.gateway_api_key oder das Modell der Rolle models.llm_model bzw. retrieval.embeddings_model) oder wenn das Plattform-Gateway das eingestellte Modell nicht bereitstellt; jedes andere Modellproblem (eine abgelehnte oder unvollständige eigene Verbindung, ein Anbieter ohne Adapter, ein nicht erreichbares Gateway, ein Paar weder in models.allow_closed noch in models.allow_open, ein nicht durch die Vertrauensanker fixierter Wert) markiert den Dienst nur als eingeschränkt; false – jedes Modellproblem markiert den Dienst nur als eingeschränkt, und ohne jedes Modell funktioniert die Suche per Text",
  prices:
    "Preise der Modelle, von der Administration eingetragen: eine Liste von Einträgen {\"model\": \"name\", \"input_per_mtok\": 0.15, \"output_per_mtok\": 0.6} mit optionalen Feldern \"endpoint\" (Host und Port der Basis-URL; ohne ihn – das Modell an jeder Adresse), \"cached_input_per_mtok\" und \"per_search_unit\"; Preise pro Million Tokens und pro Sucheinheit, alle in einer Währung. Die vom Anbieter mit der Antwort gemeldeten Kosten (OpenRouter meldet sie in seinen Credits) werden stattdessen verwendet. Leer: Die Nutzung wird nur in Tokens gezählt, nicht in Geld",
  rerank_api_key:
    "API-Schlüssel des Rerankers (verschlüsselt gespeichert). Er wird nur an die Reranker-Adresse gesendet. Leer: kein Schlüssel oder der Gateway-Schlüssel, wenn die Reranker-Adresse Schema, Host und Port der Gateway-Adresse hat",
  rerank_base_url:
    "Basisadresse der API des Rerankers, zum Beispiel https://api.example.com (http:// oder https://, ohne Benutzername, Query oder Fragment). Leer: die Gateway-Adresse, und nur solange der Anbieter leer ist",
  rerank_model:
    "Name des Reranker-Modells an seiner Adresse. Leer: der Name in retrieval.rerank_model; kein Name – kein Reranking",
  rerank_params:
    "Voreinstellung und Überschreibungen der Fähigkeiten der Reranker-Verbindung, ein Objekt. Wird vollständig gespeichert: Ein entferntes Feld kommt nicht zurück",
  rerank_provider:
    "Verbindung des Rerankers: die Art der API – cohere, voyage, jina, tei oder openrouter; none schaltet das Reranking aus (die Suche behält ihre zusammengeführte Reihenfolge). Leer: das Plattform-Gateway aus models.gateway_base_url, models.gateway_api_key und retrieval.rerank_model",
  usage_retention_days:
    "Wie viele Tage die tägliche Nutzung der Modelle aufbewahrt wird (1 bis 3.650); ältere Tage werden einmal am Tag gelöscht",
});
