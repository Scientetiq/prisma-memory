import { defineMessages } from "./define.ts";

export const ME_LANGUAGE = defineMessages("gateway.me-language", {
  human_only: {
    en: "Only you, signed in to the workspace or the panel, can see and change your language.",
    ru: "Только вы сами, войдя в рабочее место или панель, можете посмотреть и сменить свой язык.",
  },
  language_invalid: {
    en: "language: one of the languages this installation offers ({offered}), or null to follow the installation.",
    ru: "language: один из языков, которые предлагает эта установка ({offered}), или null — как у установки.",
  },
});
