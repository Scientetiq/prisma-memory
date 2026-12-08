// The first-run page texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  firstRunCodeHint: "Le code se trouve sur le serveur : setup l’a écrit dans le fichier secrets/gateway/first-run-code, dans le dossier de base de l’installation, et la ligne Install code du récapitulatif de setup indique la commande qui l’affiche. Si ce fichier n’existe pas, la passerelle a affiché un code une seule fois dans son journal (événement first_run_code_generated). Seule une personne ayant accès au serveur peut le voir.",
  theGatewayReturnedHTTP: (value1: string | number | null | undefined): string => `La passerelle a renvoyé le code HTTP ${value1}`,
  tooManyIncorrectCodesInARow: (value1: string | number | null | undefined): string => `Trop de codes incorrects consécutifs. Réessayez dans ${value1} min.`,
  theFirstAdministratorHasAlreadyBeenCreated: "Le compte administrateur initial existe déjà. Connectez-vous avec ce compte.",
  theSetupCodeDidNotWorkCheck: "Le code d’installation n’a pas fonctionné. Affichez-le de nouveau sur le serveur avec la commande de la ligne Install code du récapitulatif de setup (le fichier secrets/gateway/first-run-code dans le dossier de base de l’installation ; si ce fichier n’existe pas, l’événement first_run_code_generated du journal de la passerelle), copiez uniquement le code, sans rien après, puis saisissez-le à nouveau.",
};
