// German problems of the connector settings (connector-settings.ts) (table ../setting-problems-connectors.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONNECTORS } from "../setting-problems-connectors.ts";

export default overlay<typeof SP_CONNECTORS>()({
  aListIsExpected: "erwartet wird eine Liste",
  atMostEntries: "höchstens {maxList} Einträge",
  isNotAString: "{shown} ist keine Zeichenkette",
  isListedTwice: "{shown} ist doppelt aufgeführt",
  isACloudMetadataAddressConnectors: "{shown} ist eine Metadaten-Adresse der Cloud: Connectors erreichen sie nie, der Eintrag hätte daher keine Wirkung",
  isNotAnAddressOrA: "{shown} ist weder eine Adresse noch ein CIDR in einem privaten Bereich (RFC 1918, 100.64.0.0/10 oder fc00::/7): Öffentliche Adressen brauchen keinen Eintrag, andere Arten sind nie erreichbar",
  holdsAControlOrDirectionCharacter: "{shown} enthält ein Steuer- oder Richtungszeichen",
  isLongerThan1024Characters: "{shown} ist länger als 1024 Zeichen",
  isNotAnAbsolutePath: "{shown} ist kein absoluter Pfad",
  holdsOrWriteTheDirectoryItself: "{shown} enthält „.“ oder „..“ — das Verzeichnis selbst angeben",
  wouldOpenTheWholeFileSystem: "„/“ würde das gesamte Dateisystem öffnen",
  isNotNormalisedWriteItAs: "{shown} ist nicht normalisiert — schreiben Sie es als {shown2}",
  isASystemDirectoryAFolder: "{shown} ist ein Systemverzeichnis ({system}) — ein Ordner-Connector liest {connectorForbiddenRoots} nie",
  isNotAPackIdLowercase: "{shown} ist keine Paket-Kennung (Kleinbuchstaben, Ziffern und _, 2–32 Zeichen)",
  isNotAPackOfThis: "{shown} ist kein Paket dieser Version ({value})",
  aWholeNumberFromToIs: "erwartet wird eine ganze Zahl von {range} bis {range2}",
  thisBuildHasNoPacks: "diese Version enthält keine Pakete",
  knownPacks: "bekannt: {list}",
});
