// Where a person finds a section of the workspace, when an answer in the reader's language names it and the workspace
// address is not configured (workplaceWhereShown of workplace.ts). The section names are the web app's own labels.
import { defineMessages } from "./define.ts";

export const WORKPLACE_WHERE = defineMessages("gateway.workplace-where", {
  in_section: {
    en: "in the workspace, under “{section}”",
    ru: "в рабочем месте, в разделе «{section}»",
  },
  section_trash: {
    en: "Trash",
    ru: "Корзина",
  },
  section_record: {
    en: "Record",
    ru: "Запись",
  },
});
