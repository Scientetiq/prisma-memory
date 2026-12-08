// The upload queue in German. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const uploadQueue: Messages<typeof en.uploadQueue> = {
  memoryIsNotAcceptingFiles: "Das Gedächtnis nimmt keine Dateien an",
  uploadedAlreadySavedFailed: (value0: unknown, value1: unknown, value2: unknown): string => `Hochgeladen: ${value0} · Bereits gespeichert: ${value1} · Fehlgeschlagen: ${value2}`,
  memoryAsksYouToWaitSUploading: (value0: unknown): string => `Das Gedächtnis bittet Sie, ${value0} s zu warten – der Upload wird automatisch fortgesetzt. Lassen Sie diese Seite geöffnet`,
  noConnectionFileWasNotSent: "keine Verbindung: Datei nicht gesendet",
  memoryIsStillAskingYouToWait: "das Gedächtnis bittet weiterhin um Geduld – senden Sie diese Datei später",
};
