// German problems of the full-text search configuration (fts-config.ts) (table ../setting-problems-fts.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_FTS } from "../setting-problems-fts.ts";

export default overlay<typeof SP_FTS>()({
  aListOfTextSearchConfiguration: "{ftsConfigsSetting}: erwartet wird eine Liste von Namen von Textsuchkonfigurationen, etwa [\"english\"] oder [\"english\",\"russian\"]",
  atMostConfigurations: "{ftsConfigsSetting}: höchstens {ftsConfigsMax} Konfigurationen",
  isNotAConfigurationNameLower: "{ftsConfigsSetting}: „{v}“ ist kein Konfigurationsname (Kleinbuchstaben und „_“, etwa „english“, „german“, „simple“)",
  isListedTwice: "{ftsConfigsSetting}: „{name}“ ist doppelt aufgeführt",
});
