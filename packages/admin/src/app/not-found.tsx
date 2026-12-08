import { missing } from "@/messages/root";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Brand } from "@/components/brand";
import { MISSING_PLAIN, MissingBody } from "@/components/missing";
import { PATH_HEADER } from "@/lib/login-return";
import { readUserSession } from "@/lib/user-session";
import { panelHref } from "@/lib/panel-address";
import { webRole } from "@/lib/web-role";

export function generateMetadata(): Metadata { return { title: missing.title }; }

// The missing page of every path no page serves. It imports nothing of app/(workspace): its server actions (the menu's
// sign-out) would be part of every route of the build, the panel's too. A missing page under the workplace frame is
// (workspace)/not-found.tsx, for pages that call notFound().
export default async function NotFound() {
  const role = webRole();
  // The path header comes only from proxy.ts, which drops a browser's own (no /api path reaches this page: it has a
  // route of its own). The panel process draws nothing of the workplace, whatever the request carries.
  const workspace = role !== "panel" && (await headers()).has(PATH_HEADER);
  if (workspace && (await readUserSession())) {
    return <div className="login-wrap"><div className="login-card"><Brand sub={missing.workspaceSub} /><MissingBody /></div></div>;
  }
  // A process with the panel on its own port links only to what it serves: the workplace never names the panel or its
  // address on an error page, the panel never links to the workplace.
  const panel = panelHref("/admin", role);
  return (
    <div className="login-wrap">
      <div className="login-card">
        <Brand sub={workspace ? missing.workspaceSub : ""} />
        <h1>{MISSING_PLAIN.title}</h1>
        <p className="sub">{MISSING_PLAIN.lead}</p>
        {workspace
          ? <p className="foot"><Link href="/login" className="btn primary" prefetch={false}>{missing.signIn}</Link></p>
          : <p className="foot">{role === "panel" ? null : <Link href="/">{missing.workspace}</Link>}{role !== "panel" && panel ? " · " : null}{panel ? <Link href={panel}>{missing.panel}</Link> : null}</p>}
      </div>
    </div>
  );
}
