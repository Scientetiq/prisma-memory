import { overlay } from "../../i18n-overlay.ts";
import type { SP_CONNECTORS } from "../setting-problems-connectors.ts";

export default overlay<typeof SP_CONNECTORS>()({
  aListIsExpected: "se espera una lista",
  atMostEntries: "como máximo {maxList} entradas",
  isNotAString: "{shown} no es una cadena de texto",
  isListedTwice: "{shown} aparece dos veces en la lista",
  isACloudMetadataAddressConnectors:
    "{shown} es una dirección de metadatos de la nube: los conectores nunca llegan a ella, así que la entrada no tendría ningún efecto",
  isNotAnAddressOrA:
    "{shown} no es una dirección ni un CIDR dentro de un rango privado (RFC 1918, 100.64.0.0/10 o fc00::/7): las direcciones públicas no necesitan entrada y los demás tipos nunca son accesibles",
  holdsAControlOrDirectionCharacter: "{shown} contiene un carácter de control o de dirección",
  isLongerThan1024Characters: "{shown} tiene más de 1024 caracteres",
  isNotAnAbsolutePath: "{shown} no es una ruta absoluta",
  holdsOrWriteTheDirectoryItself:
    "{shown} contiene \".\" o \"..\": escribe el propio directorio",
  wouldOpenTheWholeFileSystem: "\"/\" abriría todo el sistema de archivos",
  isNotNormalisedWriteItAs: "{shown} no está normalizado: escríbelo como {shown2}",
  isASystemDirectoryAFolder:
    "{shown} es un directorio del sistema ({system}): un conector de carpeta nunca lee {connectorForbiddenRoots}",
  isNotAPackIdLowercase:
    "{shown} no es un identificador de paquete (letras minúsculas, dígitos y _, de 2 a 32 caracteres)",
  isNotAPackOfThis: "{shown} no es un paquete de esta compilación ({value})",
  aWholeNumberFromToIs: "se espera un número entero de {range} a {range2}",
  thisBuildHasNoPacks: "esta compilación no tiene paquetes",
  knownPacks:
    "conocidos: {list}",
});
