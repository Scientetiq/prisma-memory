import { HEALTH_BANNER_TEXT } from "../../../messages/components";
import { SETUP_MODE_TEXT } from "../../../messages/panel-setup-mode";
import { HealthBanner } from "@/components/health-banner";
import { tryGw } from "@/lib/api";
import { bannerExplanation, versionText } from "@/lib/checks";
import { getHealth } from "@/lib/gateway";
import { adminPlaneSeparate } from "@/lib/gateway-transport";
import { CHECK_TITLES } from "@/lib/labels";
import { statusLineState } from "@/lib/status-line";
import { modeBannerText, type ModeState } from "./security-mode/view";
import type { SetupModeState } from "./security-mode/setup-mode-view";
import { StatusLineView } from "./status-line-view";

/**
 * Above every panel page: the state of the gateway, of setup mode and of the security mode in one line. An unreachable
 * or refusing gateway keeps its own full banner (the explanation, the failed checks and the link to the settings).
 */
export async function StatusLine({ token }: { token: string | null | undefined }) {
  const plane = adminPlaneSeparate();
  const [health, mode, setup] = await Promise.all([
    getHealth(token),
    plane ? tryGw<ModeState>("/api/v1/admin/security-mode", { timeoutMs: 5_000 }) : Promise.resolve(null),
    plane ? tryGw<SetupModeState>("/api/v1/admin/setup-mode", { timeoutMs: 5_000 }) : Promise.resolve(null),
  ]);
  const modeData = mode?.ok && mode.data ? mode.data : null;
  const modeText = modeData ? modeBannerText(modeData) : null;
  const until = setup?.ok && setup.data && setup.data.open === true && setup.data.until ? setup.data.until : null;
  const s = statusLineState({ health, setupOpen: until !== null, mode: modeText ? { warn: modeText.tone === "warn" } : null });
  const failed = health.reachable ? Object.entries(health.checks ?? {}).filter(([, c]) => !c.ok) : [];
  const meta = health.reachable ? [health.instance ? HEALTH_BANNER_TEXT.instance(health.instance) : "", versionText(health.version)].filter(Boolean).join(" · ") : "";
  return (
    <>
      {s.alarm ? <HealthBanner health={health} mode="full" /> : null}
      {s.line ? (
        <StatusLineView tone={s.tone}
          gateway={s.gateway ? { state: s.gateway, meta, explain: bannerExplanation(failed.map(([name]) => name)),
            checks: failed.map(([name, c]) => ({ name, title: CHECK_TITLES[name] ?? name, detail: c.detail ?? null })) } : null}
          setup={until ? { until, text: SETUP_MODE_TEXT.bannerOpenUntil, details: SETUP_MODE_TEXT.bannerDetails } : null}
          mode={modeData && modeText ? { mode: modeData.mode, pending: modeText.tone === "warn", text: modeText.text } : null} />
      ) : null}
    </>
  );
}
