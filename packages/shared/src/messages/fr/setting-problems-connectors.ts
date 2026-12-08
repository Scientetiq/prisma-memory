// French (fr) texts of ../setting-problems-connectors.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONNECTORS } from "../setting-problems-connectors.ts";

export default overlay<typeof SP_CONNECTORS>()({
  aListIsExpected: "une liste est attendue",
  atMostEntries: "{maxList} entrées au maximum",
  isNotAString: "{shown} n’est pas une chaîne de caractères",
  isListedTwice: "{shown} figure deux fois",
  isACloudMetadataAddressConnectors: "{shown} est une adresse de métadonnées de cloud : les connecteurs ne l’atteignent jamais, l’entrée n’aurait donc aucun effet",
  isNotAnAddressOrA: "{shown} n’est ni une adresse ni un CIDR d’une plage privée (RFC 1918, 100.64.0.0/10 ou fc00::/7) : les adresses publiques n’ont pas besoin d’entrée, les autres types ne sont jamais joignables",
  holdsAControlOrDirectionCharacter: "{shown} contient un caractère de contrôle ou de direction",
  isLongerThan1024Characters: "{shown} dépasse 1024 caractères",
  isNotAnAbsolutePath: "{shown} n’est pas un chemin absolu",
  holdsOrWriteTheDirectoryItself: "{shown} contient « . » ou « .. » : écrivez le répertoire lui-même",
  wouldOpenTheWholeFileSystem: "« / » ouvrirait tout le système de fichiers",
  isNotNormalisedWriteItAs: "{shown} n’est pas normalisé : écrivez-le sous la forme {shown2}",
  isASystemDirectoryAFolder: "{shown} est un répertoire système ({system}) : un connecteur de dossier ne lit jamais {connectorForbiddenRoots}",
  isNotAPackIdLowercase: "{shown} n’est pas un identifiant de pack (lettres minuscules, chiffres et _, 2 à 32 caractères)",
  isNotAPackOfThis: "{shown} n’est pas un pack de cette version ({value})",
  aWholeNumberFromToIs: "un nombre entier de {range} à {range2} est attendu",
  thisBuildHasNoPacks: "cette version n’a aucun pack",
  knownPacks: "connus : {list}",
});
