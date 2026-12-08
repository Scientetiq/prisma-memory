import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../upload-limits.ts";

export default overlay<typeof M>()({
  mib: "{n} MiB",
  gib: "{n} GiB",
  daily_refusal:
    "Se ha alcanzado el límite diario de subida. Cada persona puede subir hasta {files} archivos y {volume} al día. Puedes continuar mañana o pedir a la administración de la memoria que aumente el límite. La lectura y la búsqueda funcionan como siempre",
});
