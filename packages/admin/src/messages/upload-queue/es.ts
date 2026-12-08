// Upload queue messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const uploadQueue: Messages<typeof en.uploadQueue> = {
  memoryIsNotAcceptingFiles: "La memoria no acepta archivos",
  uploadedAlreadySavedFailed: (value0: unknown, value1: unknown, value2: unknown): string => `Subidos: ${value0} · Ya guardados: ${value1} · Con error: ${value2}`,
  memoryAsksYouToWaitSUploading: (value0: unknown): string => `Espera ${value0} s. La subida se reanudará automáticamente. Mantén esta página abierta`,
  noConnectionFileWasNotSent: "sin conexión: no se pudo subir el archivo",
  memoryIsStillAskingYouToWait: "la espera continúa: sube este archivo más tarde",
};
