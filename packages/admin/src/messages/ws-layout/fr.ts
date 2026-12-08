// The workspace layout texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const layoutText: Messages<typeof en.layoutText> = {
  manager: "responsable hiérarchique",
  employee: "membre du personnel",
  leavePreview: "Quitter l’aperçu",
  workspace: "Portail",
  yourAgentConnectionExpiresSoonCheck: "<tag0>La connexion de votre agent expire bientôt.</tag0> Vérifiez la date d’expiration et les étapes de connexion dans <tag1>« Connecter un agent »</tag1>. ",
  yourAgentKeyExpiresSoon: "La clé de votre agent expire bientôt",
  yourAgentKeysExpireSoon: (value0: string | number | null | undefined): string => `Les clés de vos agents expirent bientôt (${value0})`,
  validThrough: "{value0}« {value1} » : valable jusqu’au <tag0/>",
  keysCannotBeExtendedIssueA: "Les clés ne peuvent pas être prolongées : générez-en une nouvelle dans <tag0>« Clés et agents »</tag0> et remplacez-la dans l’agent.",
  preview: "aperçu",
  signOutOfTheWorkspace: "Se déconnecter du portail",
  ifThisContinuesContactTheAdministrator: "<tag0>{value0}</tag0> Si le problème persiste, contactez l’équipe d’administration. <tag1/><tag2/>",
};
