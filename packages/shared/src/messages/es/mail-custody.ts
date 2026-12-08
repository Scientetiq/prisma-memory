import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-custody.ts";

export default overlay<typeof M>()({
  handedSubject: "Registros que te han confiado tras la salida de {name}",
  handedIntro:
    "{name} ya no trabaja en la empresa. Te han confiado sus registros personales para que los conserves. Motivo: {basis}.",
  basisManager: "la tabla organizativa te identifica como su jefatura directa",
  basisDepartmentHead: "ejerces la jefatura de su departamento",
  basisAdmin: "así lo decidió la administración de {product}",
  handedView: "Dónde ver los registros: {where}",
  handedPlace: "en el portal, en la sección «Registros que me han confiado»",
  handedMeetings:
    "Las reuniones en las que participaron otras personas ahora están a tu cargo como persona organizadora: {meetings}. Tanto quienes participaron como tus agentes pueden verlas igual que cualquier otra reunión tuya.",
  handedOnlyYou: "Solo tú puedes ver sus registros personales y solo en el portal. Tus agentes no pueden verlos.",
  handedWrongPerson:
    "Si estos registros deben confiarse a otra persona, contacta con la administración de {product}.",

  offSubject: "Los registros de {name} pasan a otra persona depositaria",
  offText:
    "La administración de {product} ha confiado los registros personales de {name} a otra persona. Las reuniones que ya estaban a tu cargo siguen contigo.",
});
