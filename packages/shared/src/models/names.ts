// The rules of a model name, shared by the connection keys (connection.ts) and the data-policy lists (policy.ts).

import { tr } from "@memory/i18n/context";
import { SP_MODEL_NAMES } from "../messages/setting-problems-model-names.ts";
const MODEL_MAX = 256;

/** Problem of a model name, or null: no spaces at the ends, no control characters, at most 256 characters. */
export function modelNameProblem(name: string): string | null {
  if (name !== name.trim()) return tr(SP_MODEL_NAMES.removeTheSpacesAtTheStart);
  if (/[\u0000-\u001f\u007f]/.test(name)) return tr(SP_MODEL_NAMES.theModelNameMustBeOne);
  if (name.length > MODEL_MAX) return tr(SP_MODEL_NAMES.theModelNameIsLongerThan, { modelMax: MODEL_MAX });
  return null;
}

/** Gemini embeds the model in a URL path; reject path syntax before saving or calling it. */
export function geminiModelNameProblem(name: string): string | null {
  return modelNameProblem(name) ?? (!/^[A-Za-z0-9._-]+$/.test(name) || name.includes("..") || name === "."
    ? tr(SP_MODEL_NAMES.theGeminiModelMustBeA) : null);
}
