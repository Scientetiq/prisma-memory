// Preview mode messages in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const PREVIEW_TEXT: Messages<typeof en.PREVIEW_TEXT> = {
  previewDenied: "Die Vorschau ist nur lesbar",
  previewDeniedHint: "In der Vorschau können Sie nur stöbern, suchen und lesen. Um etwas zu ändern, verlassen Sie die Vorschau und melden Sie sich mit Ihrem eigenen Konto am Arbeitsplatz an.",
  bar: (persona: string, role: string): string => `Sie sehen die Ansicht von ${persona} (${role}, eine fiktive Person zur Demonstration). Das ist nur lesbar: Sie können hier keine Einträge speichern, hochladen oder löschen, Agenten keine Einträge zeigen, keine Schlüssel ausstellen und keine Mitglieder ändern.`,
};
