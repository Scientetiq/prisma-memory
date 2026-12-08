// The pattern of an overlay: the German texts of ../upload-limits.ts. One file per table and language, named like the
// table; keys as in the table, any subset (a missing key renders English). Placeholders stay as they are.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../upload-limits.ts";

export default overlay<typeof M>()({
  mib: "{n} MiB",
  gib: "{n} GiB",
  daily_refusal:
    "Das tägliche Upload-Limit ist ausgeschöpft: Pro Tag kann eine Person bis zu {files} Dateien und {volume} hochladen. Sie können morgen weitermachen oder die Administration bitten, das Limit anzuheben. Lesen und Suchen funktionieren wie gewohnt",
});
