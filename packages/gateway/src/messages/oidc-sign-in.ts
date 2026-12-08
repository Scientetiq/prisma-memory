// Refusals of the sign-in through the identity provider (oidc-login.ts) whose words depend on the installation: rendered per
// request. The e-mail refusal offers the directory password only while the workspace sign-in page offers it (passwordFormOpen).
import { defineMessages } from "./define.ts";

export const OIDC_SIGN_IN = defineMessages("gateway.oidc-sign-in", {
  email_unverified_password_open: {
    en: "The identity provider does not confirm your e-mail address, which memory needs to create your profile. Sign in once with your company account (AD) or contact the memory administrator",
    ru: "Провайдер единого входа не подтверждает ваш адрес электронной почты, а он нужен памяти, чтобы создать ваш профиль. Войдите один раз с учётной записью компании (AD) или обратитесь к администратору памяти",
  },
  email_unverified_password_closed: {
    en: "The identity provider does not confirm your e-mail address, which memory needs to create your profile. Contact the memory administrator",
    ru: "Провайдер единого входа не подтверждает ваш адрес электронной почты, а он нужен памяти, чтобы создать ваш профиль. Обратитесь к администратору памяти",
  },
});
