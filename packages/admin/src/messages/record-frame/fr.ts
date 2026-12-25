// The fixed words of a meeting's summary that the panel reads, in French. Same keys as en.ts. The space before a
// colon is a no-break space, written \u00a0.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const frameWords: Messages<typeof en.frameWords> = {
  labelled: "{label}\u00a0: {value}",
  outcome: "Bilan",
  actions: "Tâches et accords",
  dueInline: "échéance",
};
