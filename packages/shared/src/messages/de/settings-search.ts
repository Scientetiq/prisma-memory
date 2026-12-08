// German descriptions of the search.* settings (table ../settings-search.ts). Braces are examples of values.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-search.ts";

export default overlay<typeof M>()({
  domains:
    "Wortschatz der Eintragsthemen: Das Verarbeitungsmodell vergibt Themen nur aus dieser Liste, andere werden verworfen",
  boosts:
    "Anpassungen der Ergebnisreihenfolge: mit einem Reranker – Multiplikatoren seiner Bewertungen, ohne ihn – nur die Reihenfolge von Einträgen mit gleicher Bewertung; die Werte sind Ausgangspunkte",
  current_space_boost:
    "Vorrang des aktuellen Bereichs in der Suche: von 1 bis 3; 1 – aus. Es zählen Einträge des Bereichs, darin abgelegte Dokumente und Verknüpfungen mit dem Projekt. Mit einem Reranker erhöht der Faktor die Bewertung, ohne ihn entscheidet er nur bei Gleichstand. Der Modus „latest“ und die Zugriffsrechte ändern sich nicht",
  max_per_parent:
    "Höchstens so viele Textabschnitte eines Eintrags (mit seinen abgeleiteten Einträgen) unter den Kandidaten des Rerankers: Eine Besprechung verdrängt keine Dokumente",
  org_unreviewed_factor:
    "Bewertungsmultiplikator von Einträgen im „Unternehmenswissen“, die als „nicht bestätigt“ markiert sind (0,1 bis 1; 1 – aus): Mit einem Reranker wirkt er auf die Bewertung, ohne ihn entscheidet er nur bei Gleichstand. Einträge, die von der Kuration oder von der Gemeinschaft bestätigt wurden, erhalten keinen Multiplikator",
  derivation_order_enabled:
    "Nacherzählungen eines Agenten in der Suche direkt hinter den Eintrag setzen, auf dem sie beruhen: Steht die Quelle nicht auf der Seite, wird sie vor der Nacherzählung ergänzt (nur Einträge, die die Person unter denselben Suchbedingungen ohnehin sieht), und die Nacherzählung wird leicht herabgestuft. Aus – die Ergebnisreihenfolge bleibt wie sie war; die Markierung „Basiert auf“ wird immer angezeigt. Der Modus „latest“ ändert sich nicht",
  derivation_factor:
    "Wie stark die Nacherzählung eines Agenten in der Suche herabgestuft wird, wenn search.derivation_order_enabled eingeschaltet ist: 0,1 bis 1; 1 – nicht herabgestuft. Mit einem Reranker wirkt der Wert auf die Bewertung, ohne ihn entscheidet er nur bei Gleichstand",
  fts_configs:
    "Sprachen der Stichwortsuche: PostgreSQL-Textsuchkonfigurationen, 1 bis 3, etwa [\"english\"], [\"german\",\"english\"] oder [\"simple\"] (ohne Wortstammbildung). Bei mehreren wird ein Wort, das in einer davon ein Stoppwort ist, nicht per Stichwort gesucht. Leer behält, was angewendet ist: Englisch bei einer neuen Installation, die frühere Sprache bei einer aktualisierten. Die Änderung gilt sofort, solange keine der beiden Eintragsdatenbanken Passagen enthält; sonst erfordert sie einen Neuaufbau des Volltextindex, und beide Datenbanken behalten bis dahin ihre Sprache",
  snippet_window:
    "Wo der Textauszug eines Suchtreffers aus seiner Passage geschnitten wird: density – der Teil mit den meisten verschiedenen Abfragewörtern (Standard); first – rund um das früheste Abfragewort, wie in früheren Versionen",
});
