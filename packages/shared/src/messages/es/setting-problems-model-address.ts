import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_ADDRESS } from "../setting-problems-model-address.ts";

export default overlay<typeof SP_MODEL_ADDRESS>()({
  modelAddress: "dirección del modelo: {problem}{detail}{hint}",
  detail: " ({detail})",
  unspecifiedHint:
    "; 0.0.0.0 y :: son direcciones de escucha, no destinos: usa 127.0.0.1 o el nombre del servicio",
  notAUrl:
    "no es una URL válida (hasta 2048 caracteres; no se admiten espacios ni caracteres de control)",
  scheme: "solo se admiten direcciones http:// y https://",
  userinfo:
    "no se admite un nombre de usuario ni una contraseña en la dirección; pon la clave en el campo de la clave de API",
  query: "no se admite una cadena de consulta (?…) en una dirección base",
  fragment: "no se admite un fragmento (#…) en una dirección base",
  path: "la ruta no debe contener segmentos '.' o '..', barras invertidas ni barras codificadas",
  host: "la dirección no tiene host",
  port: "el puerto debe estar entre 1 y 65535",
  refusedAddress:
    "esta dirección nunca se admite para un modelo (local de enlace, metadatos de la nube, sin especificar, multicast, difusión o reservada)",
});
