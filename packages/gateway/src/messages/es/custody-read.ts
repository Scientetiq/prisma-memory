import { overlay } from "@memory/shared/i18n-overlay";
import type { CUSTODY_READ } from "../custody-read.ts";

export default overlay<typeof CUSTODY_READ>()({
  off: "Por ahora nadie puede leer los registros personales de quienes dejaron la empresa, según lo configurado por la administración de la memoria. Los registros se conservan.",
  notCopyable:
    "Puedes copiar una nota o una decisión. De un documento, descarga el archivo; de una reunión, léela aquí.",
  tooBig:
    "Este registro es demasiado grande para copiarlo. Descarga el archivo o guarda las partes que necesites.",
  confirm: "Confirma antes de copiar este registro cerrado.",
  empty: "Este registro no tiene texto que copiar.",
  activeAgain: "{name} ha vuelto a la empresa. Estos registros vuelven a ser suyos.",
});
