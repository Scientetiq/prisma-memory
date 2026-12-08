// Texts of the sign-in screen (e-mail and password). Without a directory (the anchors the external part verified say
// password_source "agents") the password field is labelled "Password for agents" with one hint
// line: under the plain label people would type their workplace password into this internet-facing page.
import type { Catalog } from "../../pages/catalog.ts";

export type LoginKey = "email_label" | "password_label" | "sign_in" | "agents_password_label" | "agents_password_hint";

export const LOGIN_TEXT: Catalog<LoginKey> = {
  en: {
    email_label: "E-mail",
    password_label: "Password",
    sign_in: "Sign in",
    agents_password_label: "Password for agents",
    agents_password_hint: "Find it in the memory’s workplace, on the page Connect an agent. It is not your work password.",
  },
  es: {
    email_label: "Correo electrónico",
    password_label: "Contraseña",
    sign_in: "Iniciar sesión",
    agents_password_label: "Contraseña para agentes",
    agents_password_hint: "Está en el espacio de trabajo de la memoria, en la página «Conectar un agente». No es tu contraseña del trabajo.",
  },
  de: {
    email_label: "E-Mail-Adresse",
    password_label: "Passwort",
    sign_in: "Anmelden",
    agents_password_label: "Passwort für Agenten",
    agents_password_hint: "Sie finden es im Arbeitsbereich des Gedächtnisses auf der Seite „Agent verbinden“. Es ist nicht Ihr Arbeitspasswort.",
  },
  fr: {
    email_label: "E-mail",
    password_label: "Mot de passe",
    sign_in: "Se connecter",
    agents_password_label: "Mot de passe pour les agents",
    agents_password_hint: "Vous le trouverez dans l’espace de travail de la mémoire, sur la page « Connecter un agent ». Ce n’est pas votre mot de passe professionnel.",
  },
  ru: {
    email_label: "Почта",
    password_label: "Пароль",
    sign_in: "Войти",
    agents_password_label: "Пароль для агентов",
    agents_password_hint: "Он в рабочем месте памяти, на странице «Подключить агента». Это не ваш рабочий пароль.",
  },
};
