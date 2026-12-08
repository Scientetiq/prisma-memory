// Project and space membership messages in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const projectPeople: Messages<typeof en.projectPeople> = {
  quote: (name: string): string => `«${name}»`,
  departmentPeople: (n: number): string => `Visible para todo el departamento: ${n} ${pluralOf("es", n, { one: "persona", other: "personas" })}`,
  visiblePeople: (n: number, open: boolean): string => `Visible para ${n} ${pluralOf("es", n, { one: "persona", other: "personas" })}${open ? " y sus agentes de IA" : ""}`,
  people: (n: number): string => `${n} ${pluralOf("es", n, { one: "persona", other: "personas" })}`,
  inProject: (value0: unknown): string => `en el proyecto «${value0}»`,
  inTeam: (value0: unknown): string => `en el equipo «${value0}»`,
  in: (value0: unknown): string => `en «${value0}»`,
  toProject: (value0: unknown): string => `al proyecto «${value0}»`,
  toTeam: (value0: unknown): string => `al equipo «${value0}»`,
  to: (value0: unknown): string => `a «${value0}»`,
  throughGroup: (value0: unknown): string => `mediante el grupo ${value0}`,
  throughAColleagueGroup: "mediante un grupo de colegas",
  throughTheDepartment: "mediante el departamento",
  assignedByAnAdministrator: "asignación de la administración",
  invitedByYouAlsoInGroupLeaving: (value0: unknown): string => `invitación tuya. También pertenece al grupo ${value0}. Si sale de ese grupo, conservará su acceso`,
  invitedByYou: "invitación tuya",
  until: (value0: unknown, value1: unknown): string => `${value0} · hasta ${value1}`,
  changeRole: "Cambiar rol…",
  ofTheProject: "del proyecto",
  ofTheTeam: "del equipo",
  ofTheSpace: "del espacio",
  toTheProject: "al proyecto",
  toTheTeam: "al equipo",
  toTheSpace: "al espacio",
  project: "proyecto",
  team: "equipo",
  space: "espacio",
  whileTheIsArchivedNoAddingRecords: (value0: unknown): string => `Mientras este ${value0} siga en el archivo, no se podrán añadir registros. Cuando se restaure, se podrá volver a conceder el permiso para añadir registros.`,
  yesUseChangeRoleAgainInThis: "Sí, vuelve a seleccionar «Cambiar rol…» en esta fila.",
  changeRoleReadOnly: (value0: unknown): string => `¿Cambiar a solo lectura el rol de ${value0}?`,
  changeRole2: "Cambiar rol",
  canCurrentlyAddRecordsTheirNewRole: (value0: unknown, value1: unknown): string => `${value0} puede añadir registros ahora. Con el rol de solo lectura podrá leer los registros ${value1}. Ya no podrá añadir más, ni directamente ni a través de agentes de IA. Se conservarán los registros que ya haya añadido.`,
  membersWillSeeTheNewRoleOn: (value0: unknown): string => `Quienes forman parte ${value0} verán el nuevo rol en la pestaña «Integrantes».`,
  changeRoleCanAddRecords: (value0: unknown): string => `¿Permitir que ${value0} añada registros?`,
  changeRole3: "Cambiar rol",
  currentlyHasReadOnlyAccessTheirNew: (value0: unknown, value1: unknown): string => `${value0} tiene acceso de solo lectura por ahora. Con el nuevo rol podrá leer y añadir registros ${value1}, también a través de sus agentes de IA.`,
  membersWillSeeEverythingAddsAndThe: (value0: unknown, value1: unknown): string => `Quienes forman parte ${value1} verán todo lo que añada ${value0} y el nuevo rol en la pestaña «Integrantes».`,
  invitedColleaguesCanReadRecordsCanAdd: (product: string): string => `Las personas invitadas pueden leer registros. Con el rol «puede añadir registros» también pueden añadirlos. Con el rol «solo lectura» solo pueden leerlos. Quien aún no haya iniciado sesión en ${product} se incorporará al proyecto la primera vez que inicie sesión.`,
  thesePeopleCanReadTheProjectS: "Estas personas pueden leer los registros del proyecto. Si el proyecto está abierto, sus agentes de IA también pueden leerlos. La persona titular puede invitar a colegas.",
  readOnlyCanReadRecordsButCannot: "Solo lectura: permite leer registros. No permite añadirlos.",
  thisPersonIsTheOwner: "Esta persona tiene la titularidad.",
  canAddRecordsCanReadAndAdd: "Puede añadir registros: permite leer y añadir registros.",
  willJoinOnTheirFirstSignIn: (value0: unknown, value1: unknown, product: string): string => `${value0} se incorporará ${value1} cuando inicie sesión por primera vez en ${product}`,
  until2: (value0: unknown): string => ` hasta ${value0}`,
  count3Months: " 3 meses",
  theInvitationWaitsItExpiresAutomaticallyIf: (value0: unknown): string => `La invitación estará pendiente${value0}. Si la persona no inicia sesión, caducará automáticamente.`,
  isAlready: (value0: unknown, value1: unknown): string => `${value0} ya tiene este rol: ${value1}`,
  isNow: (value0: unknown, value1: unknown): string => `${value0} tiene ahora este rol: ${value1}`,
};

export const MEMBER_ROLE_PLAIN: Messages<typeof en.MEMBER_ROLE_PLAIN> = { owner: "titular", member: "puede añadir registros", reader: "solo lectura" };

export const PICK_ROLE_TITLES: Messages<typeof en.PICK_ROLE_TITLES> = { member: "puede añadir registros", reader: "solo lectura" };
