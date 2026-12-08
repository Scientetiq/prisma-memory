// A drawing of the part of Claude's form for a custom connector where its sign-in is set, filled in as this installation
// needs it: the sign-in method, the OAuth client, and the client panel with this installation's client id. Markup and the
// page's own colours only, one image for assistive technology, nothing in it that can be focused or clicked. The labels
// are Claude's own and read the same in every interface language; the two things a person must set carry the page's mark.
import type { ReactNode } from "react";

/** Claude's own labels of the form, as Claude writes them. */
const CLAUDE_FORM = {
  method: "Sign-in method",
  oauth: "OAuth",
  client: "OAuth client",
  own: "Your own OAuth client",
  clientId: "Client ID",
  secret: "Client secret (optional)",
} as const;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="cn-form-row">
      <span className="cn-form-label">{label}</span>
      <span className="cn-form-field">{children}</span>
    </div>
  );
}

/** A box of the form; `mark`: one of the two things the person must set (a ring in the accent colour and an arrow). */
function Box({ text, select = false, mark = false }: { text?: string; select?: boolean; mark?: boolean }) {
  return <>
    <span className={`cn-form-box${select ? " select" : ""}${mark ? " mark" : ""}${text ? "" : " empty"}`}>{text ? <span className="cn-form-v">{text}</span> : null}</span>
    {mark ? <span className="cn-form-arrow">←</span> : null}
  </>;
}

/** The drawn form. `label` says for assistive technology what the drawing shows; `caption` is shown under it. */
export function ClaudeOAuthForm({ clientId, label, caption }: { clientId: string; label: string; caption: string }) {
  return (
    <figure className="cn-form-fig">
      <div className="cn-form" role="img" aria-label={label}>
        <div className="cn-form-in" aria-hidden="true">
          <Row label={CLAUDE_FORM.method}><Box text={CLAUDE_FORM.oauth} select /></Row>
          <Row label={CLAUDE_FORM.client}><Box text={CLAUDE_FORM.own} select mark /></Row>
          <div className="cn-form-panel">
            <Row label={CLAUDE_FORM.clientId}><Box text={clientId} mark /></Row>
            <Row label={CLAUDE_FORM.secret}><Box /></Row>
          </div>
        </div>
      </div>
      <figcaption className="cn-form-cap">{caption}</figcaption>
    </figure>
  );
}
