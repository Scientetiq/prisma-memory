// Search quality messages in Spanish.
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import { formatCount } from "../../i18n/format";

export const searchQuality: Messages<typeof en.searchQuality> = {
  fewerPeople: (n: number) => `menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}`,
  fewerMembers: (n: number) => `menos de ${formatCount(n)} ${pluralOf("es", n, { one: "integrante", other: "integrantes" })}`,
  peopleCount: (n: number) => `${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}`,
  smallWeek: (n: number) => `Datos insuficientes: menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona hizo búsquedas", other: "personas hicieron búsquedas" })}`,
  smallSessions: (n: number) => `Datos insuficientes: menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona trabajó", other: "personas trabajaron" })} con agentes de IA`,
  smallSpaces: (n: number, spaces: number) => `Espacios pequeños: menos de ${formatCount(n)} ${pluralOf("es", n, { one: "integrante", other: "integrantes" })} (${formatCount(spaces)})`,
  smallNote: (n: number) => `Las cifras se ocultan si las búsquedas proceden de menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}, para que no se pueda identificar la actividad de búsqueda de una persona concreta.`,
  emptyNothing: (n: number) => `Aún no hay datos que mostrar: no se han hecho búsquedas o proceden de menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}.`,
  sliceHidden: (n: number) => `Desglose oculto: menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}`,
  emptyQueriesLead: (n: number) => `Lo que la memoria no ha encontrado. El texto de una consulta solo se muestra si la misma pregunta procede de al menos ${formatCount(n)} ${pluralOf("es", n, { one: "persona distinta", other: "personas distintas" })}. El texto de las consultas se conserva durante 90 días.`,
  emptyQueriesTail: (hidden: number, n: number) => `Hay ${formatCount(hidden)} ${pluralOf("es", hidden, { one: "consulta más sin resultados", other: "consultas más sin resultados" })} de menos de ${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}. Su texto se oculta.`,
  emptyQueriesNone: (n: number) => `No hay consultas sin resultados que procedan de ${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })} o más.`,
  corrections: (day: string) => `fecha prevista para completar las correcciones: ${day}`,
  notBuilt: "El cálculo aún no se ha ejecutado. Se ejecuta cada 15 minutos.",
  behind: (n: number) => `El cálculo lleva ${formatCount(n)} ${pluralOf("es", n, { one: "hora", other: "horas" })} de retraso. Consulta con la administración de la memoria.`,
  lastBuilt: "Último cálculo:",
  numbersAppear: (n: number) => `Las cifras aparecerán cuando se registren búsquedas de al menos ${formatCount(n)} ${pluralOf("es", n, { one: "persona distinta", other: "personas distintas" })} en una semana`,
  previousWeek: (value: string) => `semana anterior: ${value}`,
  change: (what: string, up: boolean, before: string, after: string) => `${what} ${up ? "con más frecuencia" : "con menos frecuencia"}: ${before} → ${after}`,
  pooledLead: (n: number) => `Las semanas en las que han buscado pocas personas se agrupan en periodos fijos de cuatro semanas. Este total abarca ${formatCount(n)} ${pluralOf("es", n, { one: "semana", other: "semanas" })}.${n < 4 ? " Las semanas del periodo con suficientes personas que hayan hecho búsquedas se muestran por separado y se excluyen del total." : ""} Las cifras aparecen una semana después de que termine el periodo, cuando se completan las correcciones, y quedan fijas. Se ocultan los datos de cada semana agrupada para que no se pueda identificar por resta la actividad de una persona.`,
  poolWait: "Las semanas en las que han buscado pocas personas se agrupan en periodos de cuatro semanas. Las cifras aparecen una semana después de que termine el periodo si en ese periodo buscaron suficientes personas.",
  metricChange: (key: keyof typeof METRIC_WHAT, up: boolean, before: string, after: string, summary: boolean): string => {
    const change = searchQuality.change(METRIC_WHAT[key], up, before, after);
    return summary ? `Mayor variación: ${change}.` : change;
  },
};

export const SQ_TEXT: Messages<typeof en.SQ_TEXT> = {
  lead: "¿Sirve la búsqueda en la memoria? ¿Encuentra lo que se busca, se abren los resultados y en qué posición aparecen? Las cifras se calculan a partir de los registros de actividad, sin usar el texto de los registros de la memoria ni mostrar cifras por persona. Los datos se actualizan cada 15 minutos y aparecen al terminar cada semana.",
  exactHint: "El agente indicó qué búsqueda le llevó a abrir un registro. La memoria vincula automáticamente las demás aperturas si se usó la misma clave y se produjeron en los 10 minutos siguientes a la búsqueda.",
  current: "La semana sigue en curso. Las cifras aparecerán el lunes",
  rules: "las reglas de cálculo han cambiado esta semana. Conviene comparar las cifras con cautela",
  off: "La administración ha desactivado el cálculo en «Configuración», en el apartado «Observabilidad». Los datos anteriores se conservan.",
  failed: "No se pudo completar el cálculo. Consulta con la administración de la memoria.",
  stale: "Se están recalculando los desgloses tras un cambio de configuración. Vuelve a consultar los datos en 15 minutos.",
  queued: "Se inició el recálculo. Actualiza la página en un minuto.",
};

export const METRIC_WHAT: Messages<typeof en.METRIC_WHAT> = {
  zero_share: "no se encuentra nada",
  read1_share: "se abre el primer resultado",
  read3_share: "se abre uno de los tres primeros resultados",
  no_read_share: "no se abre ningún resultado",
  reformulated_share: "se reformula la pregunta de inmediato",
  corrected_share: "se corrigen los resultados más adelante",
  outdated_share: "se marcan los resultados como desactualizados",
  useful_share: "se marcan los resultados como «Útil»",
};
