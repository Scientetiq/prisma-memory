// The archive texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const archive: Messages<typeof en.archive> = {
  completedProjectsAndTeamSpacesYouCan: "Projets terminés et espaces d’équipe que vous pouvez lire. Lecture seule : vous pouvez lire les fiches, les supprimer et les masquer aux agents, mais pas en ajouter ni en déplacer. La recherche ne les trouve que si « Inclure les fiches archivées » est coché.",
  theProjectIsFinishedArchiveItRecords: "Le projet est terminé : archivez-le. Les fiches restent en place : les membres peuvent les lire, et la recherche ne les trouve que si « Inclure les fiches archivées » est coché. Vous ne pourrez plus ajouter ni déplacer de fiches ici, ni restaurer de fiches de la corbeille dans un projet archivé. Vous ou l’équipe d’administration de la mémoire pouvez restaurer le projet depuis les archives.",
  records: (value0: unknown): string => ` Fiches : ${value0}.`,
  archiveProjectAgentsWillNoLongerWrite: (value0: unknown, value1: unknown): string => `Archiver le projet « ${value0} » ?${value1} Les agents n’écriront plus ici, et la recherche ne trouvera plus ses fiches par défaut.`,
  theProjectIsFinishedAgentsNoLonger: "Le projet est terminé : les agents n’écrivent plus ici",
  youOrTheMemoryAdministratorCanRestore: "Vous ou l’équipe d’administration de la mémoire pouvez le restaurer depuis les archives.",
  transferOwnershipOfTo: (value0: unknown): string => `Transférer la propriété de « ${value0} » à {} ?`,
  youWillRemainAMemberTheNew: "Vous resterez membre : la nouvelle personne propriétaire gérera les membres, les groupes de collègues et le nom.",
  theProjectWillBecomeActiveAgainMembers: "Le projet redeviendra actif : les agents des membres pourront de nouveau y écrire, et la recherche trouvera ses fiches.",
  projectArchived: "Projet archivé.",
  anyProjectRecordsRemainMembersCanRead: "Les éventuelles fiches du projet restent en place : les membres peuvent les lire, et la recherche ne les trouve que si « Inclure les fiches archivées » est coché. Les projets qui contiennent des fiches apparaissent dans « Espaces et projets » → « Archives des projets ». Restaurez le projet ici avec « Restaurer depuis l’archive ».",
  projectActiveAgain: "Projet de nouveau actif.",
  membersAgentsCanWriteHereAgainAnd: "Les agents des membres peuvent de nouveau écrire ici, et la recherche trouve ses fiches par défaut. L’appartenance aux groupes sera vérifiée dans l’annuaire de l’entreprise.",
  theProjectIsArchivedAgentsCannotWrite: "Le projet est archivé : les agents ne peuvent plus y écrire. Supprimez la ligne de connexion de CLAUDE.md ou d’AGENTS.md dans les dépôts du projet.",
  whileTheProjectIsArchivedYouCannot: "Tant que le projet est archivé, vous ne pouvez modifier ni son nom, ni sa description, ni sa propriété, ni ajouter de membres ou de groupes. Vous pouvez retirer des membres ou dissocier des groupes. Pour tout autre changement, restaurez-le depuis les archives.",
  roleAndMembershipBasisWhileTheProject: "Rôle et origine de l’appartenance. Tant que le projet est archivé, vous pouvez seulement retirer des membres. Les personnes qui quittent un groupe de collègues perdent leur appartenance ; les nouveaux membres du groupe ne rejoignent pas le projet.",
  includeArchivedRecords: "Inclure les fiches archivées",
  recordsFromCompletedProjects: "fiches de projets terminés",
  theSpaceIsArchivedReadOnlySearch: "L’espace est archivé : lecture seule. La recherche ne trouve ses fiches que si « Inclure les fiches archivées » est coché.",
  unarchiveConfirm: ((value0: unknown): string => `Restaurer le projet depuis les archives ? ${value0}`)("Le projet redeviendra actif : les agents des membres pourront de nouveau y écrire, et la recherche trouvera ses fiches."),
  archivedGroupsHint: "Tant que le projet est archivé, vous pouvez seulement dissocier des groupes. Les personnes qui quittent un groupe perdent leur appartenance ; les nouveaux membres du groupe ne rejoignent pas le projet. "
  + /* i18n */ "Tant que l’annuaire de l’entreprise ne répond pas, l’appartenance par les groupes est conservée jusqu’à l’échéance fixée par l’équipe d’administration de la mémoire sans synchronisation réussie, puis retirée jusqu’au retour de l’annuaire.",
};

export const ARCHIVE_TEXT: Messages<typeof en.ARCHIVE_TEXT> = {

  archivedReadonly: "Lecture seule : vous pouvez lire les fiches, les supprimer et les masquer aux agents, mais pas en ajouter, en déplacer ni les montrer aux agents.",

  trashArchived: "L’espace est archivé : les fiches ne peuvent pas y être restaurées. Ses propriétaires ou l’équipe d’administration de la mémoire doivent d’abord le restaurer depuis les archives.",

  openInArchive: "L’espace est archivé : vous ne pouvez montrer une fiche aux agents que si elle leur a été masquée après l’archivage de l’espace.",
};

export const TRANSFER_SPEC: Messages<typeof en.TRANSFER_SPEC> = {
  question: "Transférer la propriété de l’espace ?",
  change: "La nouvelle personne propriétaire gérera les membres, les groupes de collègues et le nom ; vous resterez membre.",
  undo: "Seule la nouvelle personne propriétaire ou l’équipe d’administration de la mémoire peut rendre la propriété.",
  danger: true,
  ack: { label: "Je comprends : je deviendrai membre et la nouvelle personne propriétaire gérera l’espace" },
};
