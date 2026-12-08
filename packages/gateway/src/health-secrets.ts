import { secretsMode, type SecretsMode } from "@memory/shared";
import type { App } from "./context.ts";
import { tr } from "@memory/i18n/context";
import { H } from "./messages/health.ts";

export interface SecretsSourceCheck { ok: true; level: "ok" | "info"; detail: string; legacy: string[] }

export function secretsSourceCheck(app: Pick<App, "secretsLegacy">, mode: SecretsMode = secretsMode()): SecretsSourceCheck {
  const legacy = [...(app.secretsLegacy ?? [])].sort();
  if (!app.secretsLegacy) return { ok: true, level: "info", detail: tr(H.secretsSourceNotChecked), legacy };
  if (mode === "files") return {
    ok: true, level: legacy.length ? "info" : "ok", legacy,
    detail: legacy.length ? tr(H.secretsModeFilesNotFromOwn, { legacy: legacy.join(", ") }) : tr(H.secretsModeFilesEveryKeyComes),
  };
  return {
    ok: true, level: legacy.length ? "info" : "ok", legacy,
    detail: legacy.length ? tr(H.legacyDerivationFromTheApplicationSecret, { legacy: legacy.join(", ") }) : tr(H.everyKeyComesFromItsOwn),
  };
}
