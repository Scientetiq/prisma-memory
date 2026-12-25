export interface OnceSecret { label: string; value: string; warning: string }

export interface ActionResult {
  ok: boolean;
  message: string;
  /** The look only: the box of the answer has the neutral tone, neither a success nor a refusal, whatever `ok` says.
   *  For an answer that did nothing yet and is no refusal, such as what a change would do. A compact form, which answers
   *  in one line of text, does not use it. */
  neutral?: true;
  lines?: string[];
  fieldErrors?: Record<string, string>;
  steps?: Array<{ status: "ok" | "fail" | "warn" | "skip"; title: string; message: string }>;
  secret?: OnceSecret;
  keyId?: string;
  keyLabel?: string | null;
  clientKind?: string;
  record?: { id: string; path: string; class?: string | null };
  link?: { href: string; label: string };
  ask?: string;
  undo?: { label: string; fields: Record<string, string> };
  askValue?: string;
  askLabel?: string;
  askKeep?: Record<string, string>;
  /** Workplace sign-in forms only: a path of this site, already checked by safeNext, that the form opens by a full document
   *  load after a successful sign-in, so that the next page is served with its own response headers. */
  fullLoadTo?: string;
  /** The start of a provider's sign-in only: an https address of another site, already checked by the action, that the
   *  form's script opens after the answer. A submission without scripts does not move. */
  leaveTo?: string;
  at: number;
}
export type ActionState = ActionResult | null;

/** The mark a form sends once its confirmation dialog was shown and accepted (`mark` of ConfirmSpec). An action that must
 *  not run without its question refuses a submission without it: a browser without scripts sends the form without the dialog. */
export const CONFIRM_MARK = "confirmation_shown";
export const confirmationShown = (formData: FormData): boolean => formData.get(CONFIRM_MARK) === "1";

export const okState = (message: string, extra: Partial<Omit<ActionResult, "ok" | "message" | "at">> = {}): ActionResult =>
  ({ ok: true, message, ...extra, at: Date.now() });

export const failState = (message: string, extra: Partial<Omit<ActionResult, "ok" | "message" | "at">> = {}): ActionResult =>
  ({ ok: false, message, ...extra, at: Date.now() });
