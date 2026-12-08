// The second-factor panel in Spanish. Same constants and keys as en.ts.
import { pluralOf } from "../../i18n/core";
import { formatCount } from "../../i18n/format";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";

export const MODE_TITLE: Messages<typeof en.MODE_TITLE> = { off: "desactivado", optional: "opcional", required: "obligatorio" };

export const RESET_MODE_TEXT: Messages<typeof en.RESET_MODE_TEXT> = {
    basic: "El modo de seguridad es «basic»: el restablecimiento es inmediato y solo puede hacerlo una persona de administración que haya iniciado sesión con su propia cuenta de la empresa.",
    advanced: "El modo de seguridad es «advanced»: para restablecer el segundo factor, hace falta una segunda firma de otra persona de administración o de auditoría de seguridad en el apartado «Segundas firmas».",
};

export const ACTIONS_TEXT: Messages<typeof en.ACTIONS_TEXT> = {
  noColleagueSelected: "No se ha seleccionado a nadie",
  enterAReason: "Indica el motivo",
  value1ToValue2Characters: (value1: string | number, value2: string | number): string => `${value1}–${value2} caracteres`,
  confirmBothChecks: "Confirma las dos comprobaciones",
  resettingTheFactorRequiresAnIdentityCheckNotBy: "Para restablecer el segundo factor, hay que verificar la identidad sin usar el correo electrónico y obtener la confirmación de la jefatura directa.",
  secondFactorReset: "Segundo factor restablecido",
  theSignInServiceRespondedLateTheResetSucceeded: "El servicio de inicio de sesión respondió tarde. Se restableció el segundo factor, pero se desconoce cuántas sesiones se cerraron",
  externalSignInSessionsClosedValue1: (value1: string | number): string => `Sesiones externas cerradas: ${value1}`,
  thereWereNoActiveExternalSignInSessions: "No había sesiones externas activas",
  anEmailWasSentToTheColleague: "Se ha enviado un correo electrónico a la persona.",
  theEmailWasNotSentTellTheColleagueAbout: "No se ha enviado el correo electrónico. Avisa personalmente del restablecimiento por otro medio.",
  emailDeliveryIsUnknownTellTheColleagueAboutThe: "Se desconoce si el correo electrónico ha llegado. Avisa personalmente del restablecimiento.",
  theyCanSetUpANewFactorInThe: "La persona puede configurar un nuevo segundo factor en el portal desde la red de la oficina o con la confirmación de soporte técnico. Para obtener esa confirmación, la solicitud se envía automáticamente y se aprueba en «Acceso externo» → «Confirmaciones del segundo factor».",
};

export const PAGE_TEXT: Messages<typeof en.PAGE_TEXT> = {
  secondFactorStatus: "estado del segundo factor",
  resetAColleagueSFactor: "Restablecer el segundo factor de otra persona",
  colleagueLoginOrName: "Nombre de usuario o nombre de la persona",
  findAColleague: "Encontrar a una persona",
  find: "Encontrar",
  mode: "Modo",
  changeInSettings: "Cambiar en Configuración",
  theSecondFactorIsNotInstalledInTheDatabase: "El segundo factor aún no está disponible en la base de datos. Se aplica el modo «{value1}», sin datos de cobertura.",
  requiredSinceValue1: "obligatorio desde {value1}",
  settingChangedValue1: "ajuste modificado: {value1}",
  settingHasNotChanged: "el ajuste no ha cambiado",
  itIsStricterThanTheSettingValue1SoIt: " (prevalece por ser más estricto que el ajuste «{value1}»)",
  minimumModeFromEdgeAnchorsValue1Value2: "Modo de seguridad mínimo de las anclas de confianza del perímetro externo: «{value1}»{value2}.",
  noMinimumModeFromEdgeAnchors: "Las anclas de confianza del perímetro externo no establecen un modo de seguridad mínimo.",
  currentlyValue1: " (actualmente {value1})",
  existingApplicationConnectionsIssuedWithoutAFactorHaveA: "Las conexiones de agentes emitidas sin segundo factor tienen un periodo de gracia hasta {value1}{value2}. El inicio de sesión externo ya requiere un código.",
  colleagues: "personas",
  noColleaguesFound: "No se ha encontrado a nadie.",
  colleague: "Persona",
  login: "Nombre de usuario",
  actions: "Acciones",
  colleague2: "Persona",
  login2: "Nombre de usuario",
  actions2: "Acciones",
  selected: "selección actual",
  select: "Seleccionar",
  showingTheFirstValue1ResultsRefineYourSearch: "Solo se muestran los primeros {value1} resultados. Acota la búsqueda.",
};

export const RESET_FORM_TEXT: Messages<typeof en.RESET_FORM_TEXT> = {
  resetSecondFactor: "Restablecer segundo factor",
  resetting: "Restableciendo…",
  value1WillLoseExternalCodeSignInTheirExternal: (value1: string | number): string => `«${value1}» ya no podrá iniciar sesión desde fuera con un código. Se cerrarán sus sesiones externas.`,
  theColleagueWillReceiveAnEmailAdministratorsAndSecurity: "La persona recibirá un correo electrónico. La administración y la auditoría de seguridad verán el evento.",
  thisCannotBeUndoneTheColleagueWillSetUp: "Esta acción no se puede deshacer. La persona tendrá que configurar un nuevo segundo factor.",
  reset: "Restablecer",
  reason: "Motivo",
  whyAreYouResettingItUseValue1Value2Characters: (value1: string | number, value2: string | number): string => `¿Por qué lo vas a restablecer? Usa ${value1}–${value2} caracteres. El motivo se guarda en el historial de auditoría.`,
  forExamplePhoneLostNoRecoveryCodes: "Por ejemplo: teléfono perdido y sin códigos de recuperación",
};

export const VIEW_TEXT: Messages<typeof en.VIEW_TEXT> = {
  factorPanelTitle: "Segundo factor",
  factorPanelLead: "Un código de una aplicación del teléfono añade una segunda comprobación al iniciar sesión en la memoria desde fuera de la red de la empresa. Cada persona lo configura en el portal desde esa red. Aquí puedes consultar el modo actual y la cobertura. También puedes restablecer el segundo factor de quien haya perdido su teléfono.",
  identityLabel: "Identidad verificada en persona o por videollamada, sin usar el correo electrónico",
  managerLabel: "Confirmación de la jefatura directa",
  resetHint: "Para quien haya perdido el teléfono y los códigos de recuperación. Primero verifica su identidad en persona o por videollamada, sin usar el correo electrónico, y obtén la confirmación de su jefatura directa. Al restablecer el segundo factor, dejará de funcionar el inicio de sesión externo con código, se cerrarán las sesiones externas y se enviará un correo electrónico. La persona configurará un nuevo segundo factor desde la red de la empresa.",
  resetConfirm: "¿Restablecer el segundo factor de esta persona?",
  nobodyHasEnabledExternalAccessYet: "Nadie ha activado el acceso externo todavía.",
  coverage: (people: number, enrolled: number, percent: number): string => `Acceso externo activado para ${formatCount(people)} ${pluralOf("es", people, { one: "persona", other: "personas" })}. Segundo factor configurado para ${formatCount(enrolled)} (${formatCount(percent)} %).`,
  requiredWarning: (without: number, connections: number, days: number): string => {
    const people = without
      ? `${formatCount(without)} ${pluralOf("es", without, { one: "persona con acceso externo no tiene segundo factor", other: "personas con acceso externo no tienen segundo factor" })}. Sus sesiones externas se cerrarán de inmediato. Para volver a iniciar sesión, habrá que configurar el segundo factor desde la red de la empresa.`
      : "Todas las personas con acceso externo tienen segundo factor.";
    const programs = !connections ? "" : days > 0
      ? ` Las conexiones de agentes emitidas sin segundo factor (${formatCount(connections)}) seguirán funcionando durante ${formatCount(days)} ${pluralOf("es", days, { one: "día más", other: "días más" })} (periodo de gracia). Después se desconectarán.`
      : ` Las conexiones de agentes emitidas sin segundo factor (${formatCount(connections)}) se desconectarán de inmediato. No hay periodo de gracia.`;
    return `¿Qué ocurre si haces obligatorio el segundo factor? ${people}${programs}`;
  },
  notResetOnlyAnAdministratorPersonallySignedInThrough: "No se restableció el segundo factor. Solo puede hacerlo una persona de administración que haya iniciado sesión con su propia cuenta de la empresa. Las claves de sistema, las cuentas locales y el acceso de emergencia no permiten hacerlo",
  notResetTheRequestIsStaleOrAlreadyUsed: "No se restableció el segundo factor. La solicitud ha caducado o ya se ha usado. Empieza de nuevo",
  notResetTheSignInServiceDidNotRespond: "No se restableció el segundo factor. El servicio de inicio de sesión no respondió. Inténtalo de nuevo más tarde",
  notResetAnotherAdministratorMustResetYourSecondFactor: "No se restableció el segundo factor. Otra persona de administración debe restablecer el tuyo. En el portal puedes cambiar de teléfono por tu cuenta con un código de recuperación",
  notResetThisRequiresTheAdminPlaneWhichIs: "No se restableció el segundo factor. Esta acción requiere el plano de administración, que no está configurado",
  notResetColleagueNotFoundRefreshThePage: "No se restableció el segundo factor. No se ha encontrado a la persona. Actualiza la página",
  notResetValue1: (value1: string | number): string => `No se restableció el segundo factor: ${value1}`,
  notResetValue12: (value1: string | number): string => `No se restableció el segundo factor: ${value1}`,
  gatewayError: "error de la puerta de enlace",
  notResetValue13: (value1: string | number): string => `No se restableció el segundo factor: ${value1}`,
};
