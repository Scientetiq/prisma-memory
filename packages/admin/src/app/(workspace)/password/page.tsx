import type { Metadata } from "next";
import Link from "next/link";
import { Notice, PageHead } from "@/components/ui";
import { passwordSource } from "@/lib/external-access";
import { loadLocalFactor } from "@/lib/local-factor-nav";
import { requireWorkspace } from "@/lib/me";
import { externalSummary } from "@/lib/nav";
import { rich } from "@/i18n/rich";
import { LOCAL_CHANGE } from "@/messages/local-change";
import { LOCAL_FACTOR } from "@/messages/local-factor";
import { changeLocalPasswordAction } from "./actions";
import { ChangePasswordForm } from "./change-password-form";
import { FactorSection } from "./factor-block";

export function generateMetadata(): Metadata { return { title: LOCAL_CHANGE.title }; }
// the state of the code is read on every request; the page itself never renders a secret or a recovery code
export const dynamic = "force-dynamic";

export default async function PasswordPage() {
  const { session } = await requireWorkspace();
  // the same answer the workplace layout has already read for this request; only with the password for agents
  const agents = !session.preview && passwordSource((await externalSummary(session.key).catch(() => null))?.data) === "agents";
  // "Code at sign-in": only for a person with a live local account (the gateway says `available`), never in a preview
  const factor = session.preview ? null : await loadLocalFactor(session.key);
  return (
    <>
      <PageHead title={LOCAL_CHANGE.title} lead={LOCAL_CHANGE.lead} />
      <section className="sp-card" aria-label={LOCAL_CHANGE.title}>
        {agents ? <p className="hint">{rich(LOCAL_CHANGE.agentsNote, { connect: (c) => <Link href="/connect" prefetch={false}>{c}</Link> })}</p> : null}
        <ChangePasswordForm action={changeLocalPasswordAction} />
      </section>
      {factor?.kind === "ok" && factor.status.available ? <FactorSection s={factor.status} />
        : factor?.kind === "error" ? <Notice tone="warn">{LOCAL_FACTOR.loadFailed}</Notice> : null}
    </>
  );
}
