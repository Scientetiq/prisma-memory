// Texts of the second-factor screens (e-mail → code → password).
import type { Catalog } from "../../pages/catalog.ts";

export type CodeKey = "email_label" | "continue" | "code_label" | "no_factor" | "password_label" | "sign_in";

export const CODE_TEXT: Catalog<CodeKey> = {
  en: {
    email_label: "E-mail",
    continue: "Continue",
    code_label: "Code from the app or a recovery code",
    no_factor: "I have no second factor set up",
    password_label: "Password",
    sign_in: "Sign in",
  },
  es: {
    email_label: "Correo electrónico",
    continue: "Continuar",
    code_label: "Código de la aplicación o código de recuperación",
    no_factor: "No tengo configurado un segundo factor",
    password_label: "Contraseña",
    sign_in: "Iniciar sesión",
  },
  de: {
    email_label: "E-Mail-Adresse",
    continue: "Weiter",
    code_label: "Code aus der App oder Wiederherstellungscode",
    no_factor: "Ich habe keinen zweiten Faktor eingerichtet",
    password_label: "Passwort",
    sign_in: "Anmelden",
  },
  fr: {
    email_label: "E-mail",
    continue: "Continuer",
    code_label: "Code de l’application ou code de secours",
    no_factor: "Je n’ai pas configuré de second facteur",
    password_label: "Mot de passe",
    sign_in: "Se connecter",
  },
  ru: {
    email_label: "Почта",
    continue: "Продолжить",
    code_label: "Код из приложения или код восстановления",
    no_factor: "У меня не настроен второй фактор",
    password_label: "Пароль",
    sign_in: "Войти",
  },
};
