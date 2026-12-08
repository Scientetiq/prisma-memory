// The first-run messages in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const TEXT: Messages<typeof en.TEXT> = {
  firstRunCodeHint: "El código está en el servidor. El instalador lo guardó en el archivo secrets/gateway/first-run-code, en el directorio principal de la instalación. El comando para mostrar el código aparece en la línea «Install code» del resumen de la instalación. Si el archivo no existe, la puerta de enlace mostró el código una sola vez en su registro (evento first_run_code_generated). Solo puede verlo quien tiene acceso al servidor.",
  theGatewayReturnedHTTP: (value1: string | number | null | undefined): string => `La puerta de enlace devolvió HTTP ${value1}`,
  tooManyIncorrectCodesInARow: (value1: string | number | null | undefined): string => `Demasiados códigos incorrectos seguidos. Inténtalo de nuevo en ${value1} min.`,
  theFirstAdministratorHasAlreadyBeenCreated: "Ya se ha creado la primera cuenta de administración. Inicia sesión con esa cuenta.",
  theSetupCodeDidNotWorkCheck: "El código de instalación no ha funcionado. Para volver a mostrarlo en el servidor, ejecuta el comando de la línea «Install code» del resumen de la instalación. El código está en el archivo secrets/gateway/first-run-code, en el directorio principal de la instalación. Si el archivo no existe, consulta el evento first_run_code_generated en el registro de la puerta de enlace. Copia solo el código, sin nada después, e introdúcelo de nuevo.",
};
