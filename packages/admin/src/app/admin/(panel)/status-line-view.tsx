"use client";
import { HEALTH_BANNER_TEXT, HEALTH_DEGRADED_TEXT, STATUS_LINE_TEXT, STATUS_TITLES } from "../../../messages/components";
import { rich } from "../../../i18n/rich";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { fullHere, newSince, SEEN_KEY, type DegradedCheck } from "@/components/health-degraded";
import { LocalTime } from "@/components/local-time";

export interface StatusLineProps {
  tone: "ok" | "warn";
  /** The gateway part; null while the full alarm banner above says it. */
  gateway: { state: "ok" | "degraded"; checks: DegradedCheck[]; explain: string; meta: string } | null;
  /** Setup mode is open until this moment; `text` — the explanation the setup-mode banner showed. */
  setup: { until: string; text: string; details: string } | null;
  /** The security mode: its mark and the full sentence the mode banner showed. */
  mode: { mode: "basic" | "advanced"; pending: boolean; text: string } | null;
}

/**
 * One line instead of the stacked banners: "gateway state · setup mode open until … · security mode …", and one
 * "details" disclosure with what the banners showed. It opens by itself on the page where a failed check is fixed.
 */
export function StatusLineView({ tone, gateway, setup, mode }: StatusLineProps) {
  const path = usePathname() ?? "";
  const checks = gateway?.state === "degraded" ? gateway.checks : [];
  const [fresh, setFresh] = useState<Set<string>>(() => new Set());
  const codes = checks.map((c) => c.name).sort().join(",");
  useEffect(() => {
    if (!codes) return;
    try {
      const raw = window.localStorage.getItem(SEEN_KEY);
      const prev = raw === null ? null : raw.split(",").filter(Boolean);
      setFresh(newSince(prev, codes.split(",").filter(Boolean)));
      window.localStorage.setItem(SEEN_KEY, codes);
    } catch { }
  }, [codes]);

  const open = checks.length > 0 && path !== "/admin" && fullHere(path, checks);
  const dot = <span className="dot" aria-hidden="true" />;
  const parts: ReactNode[] = [];
  if (gateway?.state === "ok") parts.push(<span key="gw">{rich(HEALTH_BANNER_TEXT.statusLine, null, { value1: dot, value2: <strong>{STATUS_TITLES.ok}</strong> })}</span>);
  if (gateway?.state === "degraded") parts.push(<span key="gw">{rich(HEALTH_DEGRADED_TEXT.statusLine, { mark1: (children) => <strong>{children}</strong> }, { value1: dot, value2: checks.length ? ` (${checks.length})` : "", value3: fresh.size ? <>{rich(HEALTH_DEGRADED_TEXT.freshCount, null, { value1: fresh.size })}</> : null })}
    {checks.length ? <>{rich(HEALTH_DEGRADED_TEXT.failedChecks, null, { value1: checks.map((c, i) => (
      <span key={c.name} title={c.name}>{i ? ", " : ""}{c.title}{fresh.has(c.name) ? <> <span className="chip amber">{HEALTH_DEGRADED_TEXT.fresh}</span></> : null}</span>
    )) })}</> : null}</span>);
  if (setup) parts.push(<span key="setup">{parts.length ? null : dot}{STATUS_LINE_TEXT.setupOpenUntil} <LocalTime iso={setup.until} /></span>);
  if (mode) parts.push(<span key="mode">{parts.length ? null : dot}{mode.mode === "advanced" ? STATUS_LINE_TEXT.securityAdvanced : STATUS_LINE_TEXT.securityBasic}{mode.pending ? STATUS_LINE_TEXT.returnRequested : ""}</span>);

  return (
    <details className={`health ${tone} compact status-line`} role="status" open={open || undefined}
      data-setup-mode={setup ? "open" : undefined} data-security-mode={mode?.mode}>
      <summary>
        {parts.map((p, i) => <span key={i}>{i ? <span className="sep" aria-hidden="true"> · </span> : null}{p}</span>)}
        {" "}<span className="more">— <span className="more-word">{STATUS_LINE_TEXT.details}</span></span>
      </summary>
      {checks.length ? (
        <>
          <p className="explain">{gateway!.explain}{path !== "/admin" ? <> <Link href="/admin" prefetch={false}>{HEALTH_DEGRADED_TEXT.overview}</Link></> : null}</p>
          <ul className="checks">
            {checks.map((c) => (
              <li key={c.name} title={c.name}>
                <strong>{c.title}</strong>{c.detail ? <> — {c.detail}</> : null}
                {fresh.has(c.name) ? <> <span className="chip amber">{HEALTH_DEGRADED_TEXT.fresh}</span></> : null}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {gateway?.meta ? <p className="meta">{gateway.meta}</p> : null}
      {setup ? <p className="explain">{setup.text} <LocalTime iso={setup.until} />. <Link prefetch={false} href="/admin/security-mode#setup-mode">{setup.details}</Link></p> : null}
      {mode ? <p className="explain">{mode.text} · <Link prefetch={false} href="/admin/security-mode">{STATUS_LINE_TEXT.details}</Link></p> : null}
    </details>
  );
}
