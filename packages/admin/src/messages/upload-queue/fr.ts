// The upload queue texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
export const uploadQueue: Messages<typeof en.uploadQueue> = {
  memoryIsNotAcceptingFiles: "La mémoire n’accepte pas de fichiers pour le moment",
  uploadedAlreadySavedFailed: (value0: unknown, value1: unknown, value2: unknown): string => `Importés : ${value0} · déjà enregistrés : ${value1} · échecs : ${value2}`,
  memoryAsksYouToWaitSUploading: (value0: unknown): string => `La mémoire demande d’attendre ${value0} s : l’import reprendra automatiquement. Gardez cette page ouverte`,
  noConnectionFileWasNotSent: "pas de connexion : le fichier n’a pas été envoyé",
  memoryIsStillAskingYouToWait: "la mémoire demande toujours d’attendre : envoyez ce fichier plus tard",
};
