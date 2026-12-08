import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { StatusLine } from "@/app/admin/(panel)/status-line";
import { readSession } from "@/lib/session";
import { readAdminView } from "@/lib/view-as";
import { PageHead } from "./ui";
import { AuditorBar } from "./view-as";

/**
 * The frame of a panel page. It renders the status line (the full alarm banner of an unreachable or refusing gateway,
 * then the one line of gateway, setup mode and security mode) on every page, so the state is read again on every
 * navigation: a layout is not rendered again when the panel moves between pages.
 */
export async function PageFrame({ title, lead, actions, allowAuditor, children }: { title: string; lead?: ReactNode; actions?: ReactNode; allowAuditor?: boolean; children: ReactNode }) {
  const [session, view] = await Promise.all([readSession(), readAdminView()]);
  if (view === "auditor" && !allowAuditor) redirect("/admin/audit");
  // awaited here, as the health answer was before: the line is ready with the frame, not streamed in after it
  const status = await StatusLine({ token: session?.token });
  return (
    <div className="panel-page">
      {status}
      {view === "auditor" ? <AuditorBar /> : null}
      <PageHead title={title} lead={lead} actions={actions} />
      {children}
    </div>
  );
}
