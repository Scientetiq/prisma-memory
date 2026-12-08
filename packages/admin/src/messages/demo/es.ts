// Demo content in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const DEMO_UNIT: Messages<typeof en.DEMO_UNIT> = { code: "demo", name: "Departamento de demostración" };

export const DEMO_SPACE: Messages<typeof en.DEMO_SPACE> = {
  slug: "demo-showcase",
  name: "Muestra de la memoria (demostración)",
  description: "Espacio de formación para mostrar cómo funciona cada rol. Contiene materiales ficticios del departamento de demostración. Los registros abiertos permiten ver la muestra en la vista previa.",
};

export const DEMO_PEOPLE: Messages<typeof en.DEMO_PEOPLE> = {
  head: { login: "demo.head@corp.test", display_name: "Jefatura de demostración", role: "jefatura del departamento de demostración" },
  employee: { login: "demo.employee@corp.test", display_name: "Colega de demostración", role: "especialista del departamento de demostración" },
};

export const DEMO_ROLE_TITLES: Messages<typeof en.DEMO_ROLE_TITLES> = { head: "Jefatura", employee: "Colega" };

export const DEMO_SAMPLES: Messages<typeof en.DEMO_SAMPLES> = [
  {
    "who": "head",
    "kind": "upload",
    "space": "showcase",
    "title": "Normas del departamento de demostración para aprobar propuestas comerciales",
    "filename": "normas-aprobacion-propuestas-demo.md",
    "text": "---\ntitle: Normas de aprobación de propuestas (demostración)\nversion: 1.0\n---\n<!-- page: 1 -->\n# Normas de aprobación de propuestas comerciales (demostración)\n\n## 1. Alcance\n\nEstas normas describen cómo prepara y aprueba las propuestas comerciales el departamento de demostración. Es un documento de formación con datos ficticios.\n\n## 2. Plazos\n\n| Etapa | Plazo | Rol responsable |\n|---|---|---|\n| Preparar el presupuesto | 2 días hábiles | Especialista |\n| Comprobar el margen | 1 día hábil | Jefatura |\n| Enviar al cliente | El día de la aprobación | Especialista |\n\n<!-- page: 2 -->\n## 3. Umbral de margen\n\nLa jefatura del departamento aprueba las propuestas con descuentos superiores al 10 %. El umbral de margen es del 18 %.\n\n## 4. Almacenamiento\n\nLas propuestas aprobadas se suben a la memoria del departamento el mismo día que se envían.\n"
  },
  {
    "who": "head",
    "kind": "remember",
    "space": "showcase",
    "eventKind": "decision",
    "title": "Decisión: seguimiento semanal del proyecto «Muestra»",
    "text": "Se decidió celebrar una reunión semanal de seguimiento del proyecto «Muestra» los lunes a las 11:00. El motivo fueron dos cambios de plazo en septiembre. Se valoró la opción de hacer llamadas breves a diario y se descartó por excesiva."
  },
  {
    "who": "head",
    "kind": "remember",
    "space": "me",
    "eventKind": "note",
    "title": "Preguntas para la reunión con el proveedor de Demo Stand",
    "text": "Aclarar las fechas de entrega de las vigas, las condiciones de pago aplazado y la disponibilidad de los certificados de lote. Pedir una lista de precios actualizada antes de que termine la semana."
  },
  {
    "who": "employee",
    "kind": "upload",
    "space": "showcase",
    "title": "Informe de la entrega de prueba (demostración)",
    "filename": "informe-entrega-prueba-demo.md",
    "text": "# Informe de la entrega de prueba (demostración)\n\n<!-- page: 1 -->\n## Resultados\n\nAlpha Test aceptó sin problemas un lote de prueba de 12 estanterías. El montaje duró 3 días, frente a los 4 previstos.\n\n## Desviaciones\n\n- La entrega se retrasó 1 día por la carga de trabajo del almacén del proveedor.\n- Se reemplazó un juego de elementos de fijación en el lugar del montaje.\n\n<!-- page: 2 -->\n## Sugerencias\n\n1. Prever 1 día más para la entrega en futuras propuestas.\n2. Comprobar en el momento del envío que no falte ningún elemento de fijación.\n"
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "showcase",
    "eventKind": "action",
    "title": "Tarea: comparar dos opciones de estanterías",
    "text": "Preparar para el viernes una comparación de dos opciones de estanterías para Omega Retail. Incluir precio, plazo de entrega y capacidad de carga de los estantes. Rol responsable: especialista del departamento de demostración."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "fact",
    "title": "Hecho: horario del almacén del cliente de demostración",
    "text": "El almacén del cliente de demostración recibe entregas de 08:00 a 20:00 los días hábiles. Para entregar en sábado, hay que solicitarlo con antelación."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "decision",
    "title": "Decisión: ampliar el plazo de entrega en los presupuestos de propuestas",
    "text": "A partir del informe de la entrega de prueba, se decidió prever 1 día más para la entrega en los presupuestos de las propuestas comerciales del departamento de demostración."
  },
  {
    "who": "employee",
    "kind": "remember",
    "space": "me",
    "eventKind": "question_risk",
    "title": "Riesgo: un solo proveedor de elementos de fijación",
    "text": "Todos los elementos de fijación vienen del mismo proveedor. Un retraso detendría el montaje. Hace falta contar con otro proveedor para el próximo trimestre."
  }
];
