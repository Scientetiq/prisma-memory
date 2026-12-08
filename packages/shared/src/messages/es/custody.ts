import { overlay } from "../../i18n-overlay.ts";
import type { CUSTODY } from "../custody.ts";

export default overlay<typeof CUSTODY>()({
  personMissing: "Esta persona no existe.",
  personActive:
    "Esta persona sigue en la empresa. Solo se asignan personas depositarias a quienes dejaron la empresa.",
  personDemo: "Una persona de demostración no puede tener una persona depositaria.",
  nothingToKeep:
    "Esta persona no tiene registros ni reuniones propios, por lo que no hace falta una persona depositaria.",
  custodianMissing: "Esta persona no existe.",
  custodianInactive: "La persona depositaria debe estar en activo en la empresa.",
  custodianSelf: "Quien dejó la empresa no puede ser su propia persona depositaria.",
  custodianOperator:
    "No puedes asignarte como persona depositaria. La administración de la memoria no lee los registros del personal.",
  operatorUnlinked:
    "Identifícate en «Acceso de administración» para que la memoria pueda comprobar que asignas a otra persona como depositaria.",
  custodianCircle:
    "Asigna una cuenta de prueba como depositaria de una cuenta de prueba y a una persona de la plantilla como depositaria de otra persona de la plantilla.",
  reasonNeeded:
    "Indica un motivo, porque asignas a alguien distinto de la jefatura directa que figura en la tabla organizativa.",
  reasonLateManager:
    "Indica un motivo, por ejemplo «jefatura añadida después de que la persona dejara la empresa». El correo electrónico de esta jefatura apareció en la memoria después de que la persona dejara la empresa, por lo que la asignación es manual.",
  reasonLength: "El motivo debe tener entre 3 y 200 caracteres.",
  held_refused:
    "Esta reunión no se puede eliminar de forma definitiva: se te transfirió desde una persona que dejó la empresa y sus registros se conservan. Seguirá en la papelera y se puede restaurar",
  held_restore_hint: "Puedes restaurar el registro desde la papelera",
  held_deleted:
    "en la papelera, sin eliminación definitiva mientras los registros de quien organizó la reunión y dejó la empresa estén en conservación",
  held_trash:
    "se conserva mientras se conserven los registros de quien organizó la reunión y dejó la empresa",
});
