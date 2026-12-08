// German descriptions of the retrieval.* settings (table ../settings-retrieval.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-retrieval.ts";

export default overlay<typeof M>()({
  embeddings_model:
    "Name des Modells für semantische Suche (Embeddings) am Modell-Gateway. Solange für die semantische Suche aufbereitete Einträge existieren, kann nur das Modell gespeichert werden, das sie aufbereitet hat: Ein anderes Modell würde die alten Einträge schlechter finden. Ein Modellwechsel erfordert die Neuberechnung der Vektoren, das ist ein Wartungsverfahren und keine Aktion der Admin-Konsole; die Prüfung „Modell für semantische Suche“ in der Übersicht zeigt eine Abweichung",
  rerank_model:
    "Name des Reranking-Modells am Modell-Gateway; leer – kein Reranking: Ergebnisse werden aus Stichwortsuche und semantischer Suche zusammengeführt",
  batch: "Wie viele Textabschnitte in einer Anfrage an das Modell für semantische Suche gesendet werden",
  max_tokens:
    "Längster Textabschnitt für das Modell für semantische Suche, in Tokens. Reserviert: Diese Version liest den Wert nicht (die Abschnittsgrößen stammen aus processing.chunk)",
  rerank_top: "Wie viele Spitzenkandidaten der zusammengeführten Ergebnisse an den Reranker übergeben werden",
  retry_429_sec:
    "Pause vor einem erneuten Versuch, in Sekunden, wenn das Modell für semantische Suche „ausgelastet, später erneut versuchen“ antwortet (jeder weitere Versuch wartet länger)",
  query_cache:
    "Vektor-Cache für Abfragen im Arbeitsspeicher: maximale Anzahl Elemente (size; 0 schaltet ihn aus), Lebensdauer in Sekunden (ttl_sec). Speichert nur Hashes und Vektoren von Abfragen; die Datenrichtlinie wird vor jedem Zugriff geprüft",
  reembed:
    "Neuberechnung der Vektoren: Textabschnitte pro Anfrage an das Modell für semantische Suche (batch), höchstens so viele Textabschnitte pro Lauf (ein Lauf mit verbleibender Arbeit startet sofort erneut), Pause zwischen den Anfragen in Millisekunden, wie oft der Durchlauf nach Textabschnitten ohne Vektoren sucht (Minuten), ob das nächste Modell von selbst zum Suchmodell wird, sobald jeder Textabschnitt, den es sehen darf, seinen Vektor hat (auto_switch; nie, wenn dadurch Textabschnitte nur noch per Stichwort auffindbar würden), wie viele Tage das vorherige Modell für einen Rollback aufbewahrt wird (retain_days), ob Vektoren, die von einer früheren Adresse, einem früheren Modell oder einem früheren Vektorraum einer Verbindung stammen (und vor dieser Version gespeicherte Vektoren), erneut berechnet werden (recompute_stale; off: Sie werden nicht durchsucht und warten auf dieses Wort, was eine Anfrage pro Textabschnitt kostet; once: berechnet die Vektoren neu, die beim Setzen veraltet sind, und schaltet sich selbst aus, wenn keiner mehr übrig ist), und ob eine Administration die Zustandszeile zu Vektoren gesehen hat, die vor dieser Version gespeichert und als von der aktuellen Verbindung erzeugt übernommen wurden (adoption_seen; true blendet sie aus)",
  tuning:
    "Feinabstimmung der Suche: wie viele Textabschnitte aus der Stichwortliste und der Vektorliste genommen werden (candidates) und wie viele Einträge aus der Titelliste (title_candidates; 0 schaltet die Titelliste aus), die Fusionskonstante und das Gewicht jeder Liste (rrf_k, w_keyword, w_vector, w_title), wie weit der Vektorindex durchsucht wird (ef_search; ef_search_no_iterative für pgvector ohne iterativen Scan; max_scan_tuples, nicht gesendet bei 20.000, dem Standard von pgvector, sodass ein an der Datenbank oder Rolle gesetzter Wert weiterhin gilt), und wie lange die Vektorabfrage in Millisekunden laufen darf (vector_timeout_ms), bevor die Suche allein per Stichwort antwortet. Ein weggelassenes Feld behält seinen Standard",
});
