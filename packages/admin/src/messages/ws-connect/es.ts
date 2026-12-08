// The workspace agent connection guide in Spanish. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import * as en from "./en";

export const actionsText: Messages<typeof en.actionsText> = {
  connectionIdIsMissing: "Falta el ID de la conexión",
  connectionWasNotDisconnected: (value0: string | number | null | undefined): string => `No se pudo cerrar la conexión: ${value0}`,
  disconnectedTheAgentSNextRequest: "Desconectado: la próxima petición del agente será rechazada",
};

export const copyButtonText: Messages<typeof en.copyButtonText> = {
  copied: "Copiado",
  copied2: (value0: string | number | null | undefined): string => `Copiado: ${value0}`,
  couldNotCopySelectTheText: "No se pudo copiar: selecciona el texto de la ventana y cópialo manualmente.",
};

export const liveLineText: Messages<typeof en.liveLineText> = {
  isConnected: "Conexión activa: {value0}",
  check: "Comprobar",
};

export const pageText: Messages<typeof en.pageText> = {
  connectAnAgent: "Conectar un agente",
};

export const stepText: Messages<typeof en.stepText> = {
  step: "Paso {value0}. ",
};

export const outsideText: Messages<typeof en.outsideText> = {
  lead: "Tu agente solo lee registros abiertos. Los registros cerrados solo los lees tú, aquí en el espacio de trabajo.",
  leadWriting: "Tu agente solo lee registros abiertos y puede guardar en la memoria. Los registros cerrados solo los lees tú, aquí en el espacio de trabajo.",
  notOpen: "Todavía no se pueden conectar agentes. Lo habilita el administrador.",
  orgTitle: "El conector de tu organización",
  claudeTeam: "Claude (planes Team y Enterprise)",
  orgOpenClaude: "Abre la lista de conectores en Claude (en las versiones actuales: Customize → Connectors).",
  orgOpen: (title: string): string => `Abre la lista de conectores en ${title}.`,
  orgFind: (name: string): string => `Busca «${name}» y pulsa Connect.`,
  signInPlain: "Inicia sesión en la página que se abre: tu correo del trabajo y tu contraseña.",
  signInCode: "Inicia sesión en la página que se abre: tu correo del trabajo, luego el código de la aplicación del teléfono y luego tu contraseña.",
  signInNoFactor: "Inicia sesión en la página que se abre: tu correo del trabajo; cuando pida un código, indica que no tienes configurado un segundo factor; luego tu contraseña.",
  otherTitle: "Cualquier otro agente",
  chooseTitle: "Elige tu agente",
  agent: "Agente",
  noneSetUp: "El administrador aún no ha configurado la conexión.",
  notSetUp: (titles: string): string => `Aún sin configurar: ${titles}. Pregunta a tu administrador.`,
  guideMissing: "Ahora mismo no se han podido mostrar los pasos para este agente. Actualiza la página. Si vuelve a ocurrir, avisa a tu administrador.",
  sayTitle: "Dile esto a tu agente",
  sayLead: "Copia la frase y envíasela al agente en su chat. Contiene todo lo que el agente necesita.",
  copySentence: "Copiar la frase",
  sentenceFor: (title: string): string => `Frase para ${title}`,
  agentSentence: (url: string, clientId: string): string => `Conecta este servidor MCP con inicio de sesión en el navegador (OAuth): ${url} — client ID: ${clientId}, sin secreto de cliente.`,
  approveTitle: "Aprueba e inicia sesión",
  approveLead: "Puede que el agente te pida permiso para añadir el servidor: concédelo. Después se abre una ventana del navegador.",
  askTitle: "Pregunta al agente: ¿qué ves en la memoria?",
  askLead: "El agente responde con lo que encuentra. La línea de abajo cambia en cuanto el agente se conecta.",
  manual: "Configurarlo a mano",
  manualLead: "Si lo prefieres, ejecútalos tú en un terminal, uno tras otro:",
  commandsFor: (title: string): string => `Comandos para ${title}`,
  cursorTitle: "Añade la memoria a Cursor",
  cursorLead: "Abre la lista de servidores MCP en Cursor (en las versiones actuales: Cursor Settings → Tools & MCP → New MCP Server). Se abre el archivo mcp.json: añade este servidor y guarda.",
  vscodeTitle: "Añade la memoria a VS Code",
  vscodeLead: "Abre tu configuración de MCP en VS Code (en las versiones actuales: el comando «MCP: Open User Configuration»). Añade este servidor al archivo y guarda.",
  snippetNote: "Si el archivo ya tiene otros servidores, añade solo esta entrada junto a ellos.",
  settingsFor: (title: string): string => `Configuración para ${title}`,
  editorSignInTitle: "Inicia sesión",
  editorSignInLead: "El agente indica que el servidor necesita iniciar sesión: pulsa Connect (o Sign in) a su lado. Se abre una ventana del navegador.",
  clicksTitle: (title: string): string => `Añade un conector en ${title}`,
  clicksOpenChatgpt: "Abre el lugar donde ChatGPT añade conectores (en las versiones actuales: Plugins → Add → Add custom MCP server) y ponle al nuevo un nombre que reconozcas.",
  clicksOpenClaude: "Abre la lista de conectores en Claude (en las versiones actuales: Customize → Connectors → Add custom connector) y ponle al nuevo un nombre que reconozcas.",
  clicksOpen: (title: string): string => `Abre el lugar donde ${title} añade conectores (puede llamarse «custom connector» o «MCP server») y ponle al nuevo un nombre que reconozcas.`,
  addressTitle: "Pega la dirección",
  addressLead: "En el campo de la dirección del servidor (puede llamarse Server URL), pega:",
  addressFor: (title: string): string => `Dirección para ${title}`,
  clientIdTitle: "Configura el inicio de sesión",
  clientIdLead: "Elige OAuth como forma de iniciar sesión. En los ajustes de inicio de sesión (cliente OAuth) del conector, pega este ID de cliente y deja vacío el secreto del cliente:",
  clientIdLeadClaude: "En «Sign-in method», elige «OAuth». En «OAuth client», elige «Your own OAuth client»: es obligatorio, porque con cualquier otra opción Claude no puede iniciar sesión. Pega esto en «Client ID» y deja vacío «Client secret»:",
  claudeFormLabel: (clientId: string): string => `El formulario del conector en Claude, ya rellenado: «Sign-in method» es «OAuth»; «OAuth client» es «Your own OAuth client», que es obligatorio; «Client ID» contiene ${clientId}; «Client secret» está vacío.`,
  claudeFormCaption: "Así se ve el formulario ya rellenado.",
  clientIdFor: (title: string): string => `ID de cliente para ${title}`,
  connectTitle: "Guarda y conecta",
  connectLead: "Guarda el conector (confirma si lo pide) y pulsa Connect. Se abre una ventana del navegador.",
  paragraphTitle: (title: string): string => `Añade la memoria a ${title}`,
  paragraphLead: "Añade un servidor MCP remoto con el transporte Streamable HTTP y la dirección de abajo. Si el agente pide un ID de cliente, indica el de abajo y deja vacío el secreto del cliente. Cuando pida iniciar sesión, se abre una ventana del navegador.",
  yourConnections: "Tus conexiones",
  apTitle: "Tu inicio de sesión para agentes",
  apLead: "Cuando un agente te pida iniciar sesión en la memoria, usa este usuario y esta contraseña.",
  apLogin: "Usuario",
  apLoginNote: "Escríbelo en el campo de correo de la página de inicio de sesión.",
  apCopyLogin: "Copiar el usuario",
  apPassword: "Contraseña para agentes",
  apHidden: "Oculta",
  apShow: "Mostrar",
  apShowing: "Mostrando…",
  apHide: "Ocultar",
  apCopyPassword: "Copiar la contraseña",
  apMadeAt: "Creada {value1}.",
  apNotMadeYet: "Aún no creada: el primer «Mostrar» la crea.",
  apOnlyHere: "Úsala solo donde un agente te pida iniciar sesión en la memoria. No abre el espacio de trabajo, y en esa página nunca se pide tu contraseña de trabajo.",
  apRenew: "Crear una contraseña nueva",
  apRenewing: "Creando una contraseña nueva…",
  apRenewQuestion: "¿Crear una contraseña nueva para agentes?",
  apRenewChange: "La contraseña anterior deja de funcionar al momento, y tus agentes te pedirán que inicies sesión de nuevo.",
  apDisconnected: (n: number): string => `Desconectadas: ${n}`,
  apFresh: "La contraseña para agentes solo se muestra poco después de iniciar sesión. Inicia sesión de nuevo y vuelve a esta página.",
  apTooMany: "Demasiados intentos ahora mismo. Inténtalo de nuevo en unos minutos.",
  apNotShown: "No se ha podido mostrar la contraseña ahora mismo. Inténtalo de nuevo en un minuto.",
  apUnknown: "No se ha podido leer tu inicio de sesión para agentes ahora mismo. Actualiza la página en un minuto.",
  apNoKeyring: "Ahora mismo no se puede mostrar ni crear la contraseña para agentes: a la memoria le falta la clave que protege las contraseñas guardadas. Pregunta a tu administrador.",
  apUnreadable: "Ya no se puede leer tu contraseña para agentes. Crea una contraseña nueva y, si vuelve a pasar, pregunta a tu administrador.",
  signInAgents: "Inicia sesión en la página que se abre: tu usuario (arriba) en el campo de correo, luego el código de la app de tu teléfono y después la contraseña para agentes de esta página.",
};

export const notSetUpText: Messages<typeof en.notSetUpText> = {
  heading: "La conexión de agentes aún no está configurada",
  text: (product: string): string => `Los agentes se conectan a través de la parte externa de ${product}, y esta instalación todavía no la tiene. Pregunta a tu administrador.`,
  admin: "Instala primero la parte externa: guía de instalación, apartado «Servidor externo» (uno o dos servidores).",
};
