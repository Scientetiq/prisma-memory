// The colleagues page in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const colleagues: Messages<typeof en.colleagues> = {
  colleagues: "Collègues",
  findAColleagueByNameOrDepartment: "Trouvez un collègue par son nom ou son département et ouvrez les fiches qui le concernent.",
  nameOrDepartment: "Nom ou département",
  forExampleSmith: "Par exemple : Martin",
  theColleagueDirectoryIsUnavailableToYou: "L’annuaire des collègues n’est pas disponible pour vous : seuls les collègues de l’entreprise peuvent le consulter.",
  noColleagueCardsYetTheyAppearWhen: "Aucune fiche de collègue pour l’instant : elles apparaissent quand l’équipe d’administration importe l’organigramme.",
  noCardsOnThisPageTheyAre: "Aucune fiche sur cette page : elles se trouvent plus bas dans la liste.",
  noOneFoundForCheckTheSpelling: (value0: unknown): string => `Personne trouvée pour « ${value0} ». Vérifiez l’orthographe ou cherchez par nom de famille ou par département.`,
  showingTheFirstRefineYourSearchTo: (value0: unknown): string => `Affichage des ${value0} premières : affinez votre recherche pour trouver la bonne personne.`,
  colleagueCardsAreInColleaguesSearchBy: "Les fiches des collègues se trouvent dans « Collègues » : cherchez-y par nom et par département.",
  recordsInvolving: "Fiches concernant",
  colleague: "collègue",
  unnamed: "Sans nom",
};
