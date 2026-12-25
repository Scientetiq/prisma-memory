import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-search.ts";

export default overlay<typeof M>()({
  domains: "Vocabulario de temas de los registros: el modelo de procesamiento solo asigna los temas de esta lista y descarta el resto",
  boosts:
    "Ajustes del orden de los resultados. Con un modelo de reordenación, los valores multiplican sus puntuaciones. Sin él, solo ordenan los registros con la misma puntuación. Los valores sirven como punto de partida",
  current_space_boost:
    "Prioridad del espacio actual en la búsqueda, de 1 a 3. El valor 1 la desactiva. Se tienen en cuenta los registros del espacio, los documentos que contiene y los enlaces al proyecto. Con un modelo de reordenación, el factor aumenta la puntuación. Sin él, solo resuelve los empates. El modo «más recientes» y los derechos de acceso se mantienen",
  max_per_parent:
    "Número máximo de fragmentos de un mismo registro y sus registros derivados entre los candidatos del modelo de reordenación. Así se evita que los fragmentos de una reunión desplacen a los documentos",
  org_unreviewed_factor:
    "Multiplicador de la puntuación de los registros «Sin confirmar» de «Conocimiento de la empresa», de 0,1 a 1. El valor 1 lo desactiva. Con un modelo de reordenación, se aplica a la puntuación. Sin él, solo resuelve los empates. No se aplica a los registros confirmados por la curaduría o por la comunidad",
  derivation_order_enabled:
    "Mostrar en la búsqueda las reformulaciones de un agente justo después del registro en el que se basan. Si el registro de origen no está en la página, se añade antes de la reformulación, siempre que la persona pueda verlo con las mismas condiciones de búsqueda. La reformulación baja ligeramente en el orden. Si se desactiva, el orden de los resultados no cambia. La etiqueta «Fuentes» se muestra siempre. El modo «más recientes» se mantiene",
  derivation_factor:
    "Factor que reduce la prioridad de las reformulaciones de un agente cuando search.derivation_order_enabled está activado. Va de 0,1 a 1. El valor 1 mantiene la prioridad original. Con un modelo de reordenación, se aplica a la puntuación. Sin él, solo resuelve los empates",
  fts_configs:
    "Idiomas de la búsqueda por palabras clave: configuraciones de búsqueda de texto de PostgreSQL, de 1 a 3, como [\"english\"], [\"german\",\"english\"] o [\"simple\"] (sin lematización). Con varias, una palabra vacía en cualquiera de ellas no se busca por palabras clave. Vacío sigue el idioma de la instalación (locale.language) mientras ninguna de las dos bases de datos de registros tenga pasajes: en: english; ru: russian; de: german y english; es: spanish y english; fr: french y english. Cuando ya hay pasajes, una lista vacía conserva lo aplicado. El bloque «Idioma de la búsqueda por palabras clave» del panel muestra si una lista definida aquí está aplicada; si no lo está, un administrador inicia allí el cambio",
  snippet_window:
    "De dónde se corta el fragmento de un resultado de búsqueda dentro de su pasaje: density: la parte con más palabras distintas de la consulta (valor por defecto); first: alrededor de la primera palabra de la consulta",
});
