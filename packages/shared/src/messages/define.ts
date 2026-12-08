// defineMessages of the tables in this folder: the core's, with the overlays of overlays.gen.ts merged in (one file per
// table and language under <lang>/, see ../i18n-overlay.ts and README.md).
import { messageDefiner } from "../i18n-overlay.ts";
import { OVERLAYS } from "./overlays.gen.ts";

export const defineMessages = messageDefiner(OVERLAYS);
