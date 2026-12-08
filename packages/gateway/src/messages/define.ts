// defineMessages of the tables in this folder: the core's, with the overlays of overlays.gen.ts merged in (one file per
// table and language under <lang>/, see @memory/shared/i18n-overlay).
import { messageDefiner } from "@memory/shared/i18n-overlay";
import { OVERLAYS } from "./overlays.gen.ts";

export const defineMessages = messageDefiner(OVERLAYS);
