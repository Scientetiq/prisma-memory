// The overlay of setting labels in English: empty, the English table in src/lib/setting-labels.ts is the source. Every
// other language has a file of the same shape (<lang>.ts): a label and option titles by setting path; a path or a text
// it lacks falls back to the English table.
import type { SettingLabelText } from "../../lib/setting-labels";

export const SETTING_LABELS_OVERLAY: Readonly<Record<string, SettingLabelText>> = {};
