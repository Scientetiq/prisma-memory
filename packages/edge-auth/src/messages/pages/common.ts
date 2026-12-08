// Texts shared by all sign-in pages: the page title, the anti-phishing note, the client line, the support contact and the
// language switch: language_label names the switch in the page's language; language_name is the name of each language in
// that language itself (the switch shows every language by its own entry's language_name).
import type { Catalog } from "../../pages/catalog.ts";

export type CommonKey = "page_title" | "phishing_note" | "program_note" | "support_fallback" | "support_contact" | "language_label" | "language_name";

export const COMMON_TEXT: Catalog<CommonKey> = {
  en: {
    page_title: "Sign in to memory for agents",
    phishing_note: "We never ask for your password in a chat or through a link in an e-mail",
    program_note: "Agent: {program}. Signing in to memory starts only from your own agent. If you did not connect anything, close this page.",
    support_fallback: "contact your support team",
    support_contact: "contact support: {contact}",
    language_label: "Language",
    language_name: "English",
  },
  es: {
    page_title: "Iniciar sesión en la memoria para agentes",
    phishing_note: "Tu contraseña nunca se pide en un chat ni mediante un enlace de un correo electrónico",
    program_note: "Agente: {program}. El inicio de sesión en la memoria solo comienza desde tu propio agente. Si no has conectado nada, cierra esta página.",
    support_fallback: "contacta con el soporte técnico de tu empresa",
    support_contact: "contacta con el soporte técnico: {contact}",
    language_label: "Idioma",
    language_name: "Español",
  },
  de: {
    page_title: "Anmeldung am Gedächtnis für Agenten",
    phishing_note: "Ihr Passwort wird nie in einem Chat oder über einen Link in einer E-Mail abgefragt",
    program_note: "Agent: {program}. Die Anmeldung am Gedächtnis beginnt nur in Ihrem eigenen Agenten. Wenn Sie nichts verbunden haben, schließen Sie diese Seite.",
    support_fallback: "wenden Sie sich an den Support Ihres Unternehmens",
    support_contact: "wenden Sie sich an den Support: {contact}",
    language_label: "Sprache",
    language_name: "Deutsch",
  },
  fr: {
    page_title: "Connexion à la mémoire pour les agents",
    phishing_note: "Votre mot de passe ne vous est jamais demandé dans un chat ni par un lien contenu dans un e-mail",
    program_note: "Agent : {program}. La connexion à la mémoire ne commence que depuis votre propre agent. Si vous n’avez rien connecté, fermez cette page.",
    support_fallback: "contactez l’assistance informatique de votre entreprise",
    language_label: "Langue",
    language_name: "Français",
    support_contact: "contactez l’assistance : {contact}",
  },
  ru: {
    page_title: "Вход в память для агентов",
    phishing_note: "Мы никогда не просим пароль в чате и по ссылке из письма",
    program_note: "Агент: {program}. Вход в память начинается только из вашего агента. Если вы ничего не подключали — закройте страницу.",
    support_fallback: "обратитесь в службу поддержки компании",
    support_contact: "обратитесь в службу поддержки: {contact}",
    language_label: "Язык",
    language_name: "Русский",
  },
};
