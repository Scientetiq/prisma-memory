// Visibility messages in Spanish. Same constants and keys as en.ts.
import { formatCount } from "../../i18n/format";
import { pluralOf } from "../../i18n/core";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const VISIBILITY_TEXT: Messages<typeof en.VISIBILITY_TEXT> = {
 people: (n: number): string => `${formatCount(n)} ${pluralOf("es", n, { one: "persona", other: "personas" })}`,
 moreNames: (list: string, more: number): string => list + (more ? ` y ${formatCount(more)} más` : ""),
 company: "todas las personas de la empresa",
 you: "tú",
 personalOther: (placement: boolean): string => placement ? "otra persona de la empresa en su espacio personal" : "quien creó el registro, en su espacio personal",
 project: (name: string, n: string): string => `integrantes del proyecto «${name}»${n}`,
 hiddenProject: (placement: boolean, n: string): string => placement ? `integrantes de otro proyecto${n}` : `integrantes de un proyecto que no puedes ver${n}`,
 space: (name: string, n: string): string => `integrantes de «${name}»${n}`,
 hiddenSpace: (placement: boolean, n: string): string => placement ? `integrantes de otro espacio${n}` : `integrantes de un espacio que no puedes ver${n}`,
 extraPeople: (meeting: boolean, names: string): string => `${meeting ? "participantes de la reunión" : "personas indicadas en el registro"}: ${names}`,
 whyOwner: "Eres quien lo creó: siempre puedes abrir tu propio registro, aunque no seas integrante del espacio que lo contiene.",
 whyListed: (meeting: boolean): string => `${meeting ? "Participas en la reunión" : "Figuras en el registro"}. Puedes verlo aunque no formes parte del espacio donde está.`,
 owner: (name: string, meeting: boolean): string => `${name} (${meeting ? "organiza la reunión" : "creó el registro"})`,
 author: (name: string): string => `${name} (creó el registro)`,
 groups: (list: string, extra: string): string => extra ? `${list}, además de ${extra}` : list,
 onlyYou: "Solo tú",
 meetingPeople: (iAmOwner: boolean, rest: string): string => `Tú y ${iAmOwner ? "" : "otras "}personas que participan en la reunión: ${rest}`,
 meetingOwner: (name: string, rest: string): string => rest ? `Tú, ${name} (organiza la reunión) y otras personas que participan: ${rest}` : `Tú y ${name} (organiza la reunión)`,
 listed: (list: string, more: number): string => `Tú y ${list}${more ? ` y ${formatCount(more)} más` : ""}`,
 withAgents: (who: string, agents: string, alone: boolean, iAmOwner: boolean, extended: boolean): string => `${who}${agents === "readers" ? (alone ? " y tus agentes de IA" : " y sus agentes de IA") : agents === "held" ? (iAmOwner ? " (mientras este registro siga cuestionado, solo tus agentes de IA pueden abrirlo)" : " (sin acceso para los agentes de IA mientras este registro siga cuestionado)") : extended ? " (de los agentes de IA, solo tu agente con acceso ampliado)" : " (sin agentes de IA)"}`,
 meetingDetail: "Quien organiza la reunión y quienes participan pueden ver la reunión, su resumen y sus decisiones. Quien la organiza gestiona quién participa.",
 peopleDetail: "Solo quien lo creó y las personas indicadas en el registro pueden verlo. Formar parte del espacio que lo contiene no da acceso al registro.",
 personalDetail: (iAmOwner: boolean): string => iAmOwner ? "Este registro está en tu espacio personal. Tus colegas no pueden verlo. Si dejas la empresa, tu jefatura directa puede leerlo personalmente en el portal, sin usar agentes." : "Este registro está en el espacio personal de quien lo creó. Sus colegas no pueden verlo. Si esa persona deja la empresa, su jefatura directa puede leerlo.",
 pending: (n: number): string => `${formatCount(n)} ${pluralOf("es", n, { one: "participante más de la reunión tendrá acceso cuando inicie sesión por primera vez en la memoria", other: "participantes más de la reunión tendrán acceso cuando inicien sesión por primera vez en la memoria" })}.`,
 placementsDetail: "El mismo archivo se subió a espacios que no puedes ver. Sus integrantes también pueden ver este registro.",
 heldDetail: (iAmOwner: boolean): string => iAmOwner ? "Este registro de «Conocimiento de la empresa» tiene la valoración «Incorrecto» o «No es para todo el mundo». Mientras la curaduría lo revisa, los agentes de IA de tus colegas no tienen acceso. Tus agentes de IA pueden abrirlo con un enlace, pero no pueden encontrarlo en la búsqueda ni en las listas." : "Este registro de «Conocimiento de la empresa» tiene la valoración «Incorrecto» o «No es para todo el mundo». Los agentes de IA no tienen acceso mientras la curaduría lo revisa.",
 extendedDetail: "Tu agente de IA con acceso ampliado también puede leer tus registros cerrados. La administración de la memoria concede ese acceso.",
};
