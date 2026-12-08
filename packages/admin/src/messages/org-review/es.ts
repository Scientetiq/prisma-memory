// Company knowledge review messages in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const orgReview: Messages<typeof en.orgReview> = {
  noCurators: (days: number | null): string => `Sin curaduría: nadie revisa los registros nuevos de «Conocimiento de la empresa». Vuelven automáticamente${days ? ` al cabo de ${days} ${pluralOf("es", days, { one: "día", other: "días" })}` : " cuando acaba su plazo de revisión"}. No se envía el correo semanal.`,
  curatorsHint: (days: number | null, title: string): string => `La jefatura del primer equipo y 1–2 jefaturas adjuntas. Todas las personas pueden ver de inmediato los registros nuevos de «Conocimiento de la empresa» con el estado «sin confirmar». Cada semana, la curaduría los confirma, los devuelve a un proyecto o los elimina en el portal, en la sección «${title}». Las decisiones de cada persona de la curaduría se aplican a todas las demás. Sin confirmación, el registro vuelve automáticamente a su espacio de origen${days ? ` al cabo de ${days} ${pluralOf("es", days, { one: "día", other: "días" })}` : ""}.`,
  confirmUsefulRecordsAndReturnTheRest: "Confirma los registros útiles y devuelve el resto. Suele llevar 10 minutos a la semana.",
  nothingToReview: "No hay nada que revisar.",
  return: "Devolver",
  showingOfTheRestAreOnLater: (value0: unknown, value1: unknown): string => `Se muestran ${value0} de ${value1}. Los demás están en páginas posteriores o aparecerán cuando haya una decisión sobre estos registros.`,
  wasHereBeforeReview: "ya estaba aquí antes de la revisión",
  fromAnotherSpace: "de otro espacio",
  fromTheAuthorSPersonalSpace2: "del espacio personal de quien creó el registro",
  from: (value0: unknown): string => `de «${value0}»`,
  toTheAuthorSPersonalSpace: "al espacio personal de quien creó el registro",
  toItsOriginalSpace: "a su espacio de origen",
  to: (value0: unknown): string => `a «${value0}»`,
  returnTheRecordColleaguesWithoutAccessThere: (value0: unknown): string => `¿Devolver el registro ${value0}? Quienes no tengan acceso allí dejarán de verlo. Quien lo creó verá la devolución en «Mi actividad».`,
  forDays: (value0: unknown): string => ` (días de conservación: ${value0})`,
  deleteTheRecordItWillReturnAnd: (value0: unknown, value1: unknown): string => `¿Eliminar el registro? Volverá ${value0} y pasará de inmediato a la papelera de ese espacio${value1}. Quien lo creó podrá restaurarlo desde allí, fuera de «Conocimiento de la empresa».`,
  wrong: "Incorrecto",
  notForEveryone: "No es para todo el mundo",
  hiddenFromAgents: "oculto para los agentes",
  peopleMarkedWrongNotForEveryoneAgents: "Con valoraciones de «Incorrecto / no es para todo el mundo»: los agentes no pueden encontrarlo hasta que decidas",
  marksRemovedAwaitingADecision: "valoraciones retiradas, pendiente de decisión",
  everyoneWhoMarkedItHasRemovedTheir: "Se han retirado todas las valoraciones de este tipo. Los agentes pueden volver a encontrar el registro, pero aún falta la decisión de la curaduría",
  useful: (value0: unknown): string => `Útil: ${value0}`,
  confirmedByTheCommunity: "confirmado por la comunidad",
  addedByAnAgentWithExtendedAccess: "añadido por un agente con acceso ampliado",
  aCuratorReviewsTheseRecordsEvenWhen: "La curaduría revisa estos registros incluso cuando la comunidad los ha confirmado",
  authorHasLeftNowhereToReturnIt: "quien lo creó dejó la empresa: no hay adónde devolverlo",
  confirmOrDeleteTheRecordItCannot: "Confirma o elimina el registro: no puede volver automáticamente",
  reviewPeriodEnded: "el plazo de revisión terminó",
  willReturnAtTheNextCheckUnless: "Volverá en la próxima comprobación si no lo confirmas",
  readershipRestrictedTitleHidden: "Público restringido: título oculto",
  youCannotSeeThisRecordACurator: "No tienes acceso a este registro. Una persona de la curaduría con acceso puede abrirlo y decidir.",
  willNotReturnAutomatically: "no volverá automáticamente",
  willNotReturnUntilYouDecide: "no volverá hasta que decidas",
  confirmedByTheCommunityWillNotReturn: "confirmado por la comunidad: no volverá automáticamente",
  willReturnOn: (value0: unknown): string => `volverá el ${value0}`,
  noDeadline: "sin plazo",
  curatorsHaveNotReviewedThisRecordYet: "La curaduría aún no ha revisado este registro.",
  ifItContainsAnErrorOrInformation: "Si contiene un error o información que solo deben ver algunas personas, selecciona «Incorrecto / no es para todo el mundo». Los agentes de IA dejarán de encontrarlo hasta que decida la curaduría.",
  thisIsAnEarlierVersionMarkWrong: "Esta es una versión anterior. Selecciona «Incorrecto / no es para todo el mundo» en la versión actual.",
  theOrgTableFillsInColleagueCards: "La tabla organizativa proporciona los datos de los perfiles de colegas. La curaduría no devuelve esos perfiles. Los errores se corrigen en la tabla organizativa.",
  markedWrongNotForEveryoneAgentsCannot: "Marcado como «Incorrecto / no es para todo el mundo»: los agentes no pueden encontrarlo hasta que decida la curaduría. Las personas lo ven con esa valoración.",
  theWrongNotForEveryoneMarksHave: "Se han retirado las valoraciones de «Incorrecto / no es para todo el mundo». Los agentes pueden volver a encontrar el registro, pero aún falta la decisión de la curaduría.",
  willReturnTo: (value0: unknown): string => `volverá a «${value0}»`,
  willReturnToYourPersonalSpace: "volverá a tu espacio personal",
  willReturnToTheAuthor: "volverá a quien lo creó",
  ifItIsNotConfirmedByIt: (value0: unknown, value1: unknown): string => ` Si no se confirma a tiempo (plazo: ${value0}), ${value1}.`,
  unconfirmedAllColleaguesAndTheirAgentsCan: (value0: unknown): string => `Sin confirmar: todas las personas de la empresa y sus agentes pueden ver el registro, pero aparece más abajo en los resultados de búsqueda. La curaduría lo revisa cada semana.${value0}`,
  confirmedByACuratorWillNotReturn: "Confirmado por la curaduría: no volverá automáticamente.",
  confirmedByTheCommunityColleaguesFromDepartments: (value0: unknown): string => `Confirmado por la comunidad: ha recibido la valoración «Útil» de colegas de ${value0} departamentos. No volverá automáticamente.`,
  addedByAnAiAgentWithExtended: "Añadido por un agente de IA con acceso ampliado. La curaduría lo revisará en cualquier caso.",
  to2: (value0: unknown): string => `a «${value0}»`,
  toYourPersonalSpace: "a tu espacio personal",
  removeTheRecordFromCompanyKnowledgeColleagues: (value0: unknown): string => `¿Retirar el registro de «Conocimiento de la empresa» ${value0}? Quienes no tengan acceso allí dejarán de verlo.`,
  wrong2: "Incorrecto",
  notForEveryone2: "No es para todo el mundo",
  youMarked: (value0: unknown): string => `Tu valoración: «${value0}».`,
  after: (value0: unknown, value1: unknown): string => `, al cabo de ${value0} ${value1}`,
  nothingAwaitingReview: "No hay registros pendientes de revisión.",
  hiddenAsWrongNotForEveryone: (value0: unknown): string => ` · ocultos por valoraciones de «Incorrecto / no es para todo el mundo»: ${value0}`,
  awaitingReviewNewThisWeek: (value0: unknown, value1: unknown, value2: unknown): string => `Pendientes de revisión: ${value0} (nuevos esta semana: ${value1})${value2}`,
  oldestSince: (value0: unknown): string => ` · el más antiguo está pendiente desde ${value0}`,
  returningAutomaticallyInTheNext7Days: (value0: unknown, value1: unknown): string => ` · volverán automáticamente en los próximos 7 días: ${value0}${value1}.`,
  weeklyCuratorEmailIsDisabledInSettings: "El correo semanal para la curaduría está desactivado en «Configuración», apartado «Acceso».",
  monday2: "lunes",
  onAt: (value0: unknown, value1: unknown, value2: unknown): string => `el ${value0} a las ${value1} (${value2})`,
  curatorEmailWhenThereAreRecordsTo: (value0: unknown): string => `Correo para la curaduría: ${value0}, si hay registros que revisar. Incluye los recuentos y un enlace. No incluye los títulos de los registros.`,
  curatorEmailButEmailIsDisabledNothing: (value0: unknown): string => `Correo para la curaduría: ${value0}. No se envía nada porque el correo electrónico está desactivado.`,
  lastReviewPeriodCheck: (value0: unknown): string => `Última comprobación del plazo de revisión: ${value0}`,
  returnedAutomatically: (value0: unknown): string => `devueltos automáticamente: ${value0}`,
  returnedAfterReadershipWasRestricted: (value0: unknown): string => `devueltos tras restringir el público: ${value0}`,
  emailForTheWeek: (value0: unknown): string => `correo de la semana del ${value0}`,
  emailForWeek: (value0: unknown): string => `correo de la semana ${value0}`,
  notSent: (value0: unknown): string => `Sin envío: ${value0}`,
  reviewTitle: "Revisión de Conocimiento de la empresa",
};

export const REVIEW_MORE: Messages<typeof en.REVIEW_MORE> = [
  "Aquí aparecen los registros nuevos de «Conocimiento de la empresa». Las decisiones de cada persona de la curaduría se aplican a todas las demás.",
  "Sin confirmación, un registro vuelve a su espacio de origen cuando acaba su plazo de revisión.",
  "Los registros marcados como «Incorrecto / no es para todo el mundo» se ocultan a los agentes hasta que decidas y aparecen primero.",
] as const;

export const REVIEW_FOR_EMPLOYEE: Messages<typeof en.REVIEW_FOR_EMPLOYEE> = {
  title: "Sección para la curaduría de «Conocimiento de la empresa»",
  what: "La curaduría revisa los registros nuevos de «Conocimiento de la empresa» una vez a la semana. Confirma los registros útiles. Los registros sin confirmar vuelven automáticamente a su espacio de origen.",
  you: "Puedes marcar un registro como «Útil» o «Incorrecto / no es para todo el mundo» en su página. La segunda valoración lo oculta de inmediato a los agentes hasta que decida la curaduría.",
  who: "La administración de la memoria designa a las personas de la curaduría.",
  open: ((value0: unknown): string => `Abrir «${value0}»`)("Conocimiento de la empresa"),
} as const;

export const FROM_KIND: Messages<typeof en.FROM_KIND> = { project: "de un proyecto", team: "de un equipo", personal: "del espacio personal de quien creó el registro" };

export const ORG_REVIEW_TEXT: Messages<typeof en.ORG_REVIEW_TEXT> = {
  confirmReview: "¿Confirmar el registro para todas las personas? Se quitará el estado «sin confirmar». El registro dejará de volver a su espacio de origen al vencer el plazo de revisión y los agentes podrán encontrarlo de nuevo.",

  orgNarrowHint: "Esta reunión está en «Conocimiento de la empresa», donde pueden verla todas las personas de la empresa. Después de cambiar la lista de participantes, solo podrán verla quienes participen y quien la organiza. La reunión volverá a su espacio de origen.",

  orgNarrowStayHint: "Esta reunión está en «Conocimiento de la empresa», donde pueden verla todas las personas de la empresa. Después de cambiar la lista de participantes, solo podrán verla quienes participen y quien la organiza.",
  usefulHint: "Dos valoraciones de «Útil» de distintos departamentos bastan para que la comunidad confirme el registro. El registro no volverá a su espacio de origen al vencer el plazo de revisión. Las valoraciones de personas sin departamento se cuentan, pero no sirven para confirmar el registro.",
  wrongConfirm: "Los agentes dejarán de encontrar el registro de inmediato hasta que decida la curaduría. La curaduría verá tu valoración y tu nombre.",
  wrongHint: "Si eliges «Incorrecto», explica qué es correcto. La explicación se convertirá en una corrección del registro. Si eliges «No es para todo el mundo», la explicación es opcional.",
};

export const VIEW_BADGE: Messages<typeof en.VIEW_BADGE> = {
  unreviewed: { text: "sin confirmar" },
  confirmed: { text: "confirmado por la curaduría" },
  community: { text: "confirmado por la comunidad" },
  disputed: { text: "marcado como «Incorrecto / no es para todo el mundo»" },
};

export const WRONG_REASONS: Messages<typeof en.WRONG_REASONS> = [
  { label: "Incorrecto: el registro contiene un error" },
  { label: "No es para todo el mundo: contiene información confidencial" },
];

export const ORG_DONE: Messages<typeof en.ORG_DONE> = {
  useful: "Valoración «Útil» añadida.",
  unuseful: "Valoración «Útil» retirada.",
  wrong: "Valoración añadida. Los agentes no pueden encontrar el registro hasta que decida la curaduría.",
  unwrong: "Se ha retirado tu valoración.",
  confirm: "Registro confirmado para todas las personas.",
  return: "Registro devuelto.",
  delete: "Registro devuelto y movido a la papelera.",
};

export const ORG_PARTIAL: Messages<typeof en.ORG_PARTIAL> = {
  delete_partial: "El registro volvió al espacio de quien lo creó, pero no se pudo eliminar allí. Quien lo creó o la persona titular de ese espacio pueden eliminarlo.",
} as const;

export const WEEKDAYS: Messages<typeof en.WEEKDAYS> = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
