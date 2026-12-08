import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { passwordSource } from "@/lib/external-access";
import { requireWorkspace } from "@/lib/me";
import { externalSummary } from "@/lib/nav";
import { rich } from "@/i18n/rich";
import { LOCAL_CHANGE } from "@/messages/local-change";
import { changeLocalPasswordAction } from "./actions";
import { ChangePasswordForm } from "./change-password-form";

export function generateMetadata(): Metadata { return { title: LOCAL_CHANGE.title }; }

export default async function PasswordPage() {
  const { session } = await requireWorkspace();
  // the same answer the workplace layout has already read for this request; only with the password for agents
  const agents = !session.preview && passwordSource((await externalSummary(session.key).catch(() => null))?.data) === "agents";
  return (
    <>
      <PageHead title={LOCAL_CHANGE.title} lead={LOCAL_CHANGE.lead} />
      <section className="sp-card" aria-label={LOCAL_CHANGE.title}>
        {agents ? <p className="hint">{rich(LOCAL_CHANGE.agentsNote, { connect: (c) => <Link href="/connect" prefetch={false}>{c}</Link> })}</p> : null}
        <ChangePasswordForm action={changeLocalPasswordAction} />
      </section>
    </>
  );
}
