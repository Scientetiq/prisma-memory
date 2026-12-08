// The launch list of the administrator's home page: ten steps in three groups, derived from data the page already loads.
// Pure: plain inputs in, the list out; no requests, no clock, no texts (the page picks the sentence by `variant`).

export type LaunchGroup = "required" | "first_day" | "when_ready";
export type LaunchStepId = "admin" | "models" | "signin" | "people" | "address" | "mail" | "factor" | "converter" | "preview" | "finish";
/** done / todo / partial (half of a two-part step) / link (a step without a state) / unknown (the data did not load). */
export type LaunchState = "done" | "todo" | "partial" | "link" | "unknown";

export interface LaunchStep {
  id: LaunchStepId;
  n: number;
  group: LaunchGroup;
  state: LaunchState;
  /** The page where the step is done; null when the step has no page (step 1, and step 10 whose action is a button). */
  href: string | null;
  primary: boolean;
  optional: boolean;
  /** Which sentence the step shows (see `LaunchVariant`). */
  variant: LaunchVariant;
  /** Step 3 only: the sign-in ways that are on. */
  ways?: SigninWay[];
  /** Step 10 only: the button is shown (setup mode is open and the viewer may close it) and whether it is enabled. */
  finish?: { button: boolean; enabled: boolean };
}

export type SigninWay = "ldap" | "oidc" | "local";

export type LaunchVariant =
  | "done" | "todo" | "unknown" | "link"
  | "models_no_address" | "models_not_allowed" | "models_failing"
  | "people_none" | "people_no_staff" | "people_not_bound";

export interface LaunchInput {
  /** The login of the signed-in administrator. */
  login: string | null;
  /** Checks of the health answer; null when the gateway did not answer. */
  checks: Readonly<Record<string, { ok: boolean }>> | null;
  /** Items of the settings answer; null when it did not load. */
  settings: ReadonlyArray<{ category: string; key: string; value: unknown; isSet?: boolean }> | null;
  /** The chat role of the models answer; null when it did not load. */
  chat: { connected: boolean; allowed: boolean } | null;
  /** At least one active person who is not a "view as" demo person; null when the people list did not load. */
  staff: boolean | null;
  /** Logins of the enabled administrator accounts without an active person (the attention item `operator:<login>`);
   *  null when the administrators list did not load. */
  notReady: readonly string[] | null;
  /** Local accounts made by hand that can sign in to the workspace now (a password set, not turned off, the person active);
   *  null when the list did not load (no credit). */
  localAccounts: number | null;
  /** Setup mode: `applies` — the installation has it (a separate admin plane); `open` — null when its state did not load. */
  setup: { applies: boolean; open: boolean | null };
  /** The viewer may close setup mode (the layout's rule: a memory administrator outside the auditor view). */
  canClose: boolean;
}

export interface LaunchView {
  steps: LaunchStep[];
  required: { done: number; total: number };
  /** Steps 2–4 done and setup mode closed (or absent). */
  complete: boolean;
  /** Keys of the attention items (and failed checks) a visible, not yet done step already explains. */
  covered: string[];
  /** The step that explains each covered key (the page shows the item's text under that step). */
  coveredBy: Record<string, LaunchStepId>;
}

export const REQUIRED_STEPS: readonly LaunchStepId[] = ["admin", "models", "signin", "people"];

const setting = (items: LaunchInput["settings"], category: string, key: string) => items?.find((i) => i.category === category && i.key === key);
const flag = (items: LaunchInput["settings"], category: string): boolean | null => {
  const item = setting(items, category, "enabled");
  return item ? item.value === true : null;
};
const isSet = (items: LaunchInput["settings"], category: string, key: string): boolean => {
  const item = setting(items, category, key);
  if (!item) return false;
  if (item.isSet === false) return false;
  return typeof item.value === "string" ? item.value.trim() !== "" : item.isSet === true || (item.value !== null && item.value !== undefined && item.value !== "");
};
const checkOk = (checks: LaunchInput["checks"], key: string): boolean => checks?.[key]?.ok === true;

function modelsStep(i: LaunchInput): Pick<LaunchStep, "state" | "variant"> {
  const healthOk = checkOk(i.checks, "models");
  // the models answer did not load: the health check alone cannot tell (it passes when no AI is configured at all)
  if (!i.chat) return { state: "unknown", variant: "unknown" };
  if (!i.chat.connected) return { state: "todo", variant: "models_no_address" };
  if (!i.chat.allowed) return { state: "todo", variant: "models_not_allowed" };
  return healthOk ? { state: "done", variant: "done" } : { state: "todo", variant: "models_failing" };
}

/** Done only on a positive fact: a way that is on. A missing or unread value gives no credit. */
function signinStep(i: LaunchInput): Pick<LaunchStep, "state" | "variant" | "ways"> {
  const ways: SigninWay[] = [];
  // the directory is a way people can type a password only while ldap.password_login leaves the form open: false is
  // saved only with sign-in through the identity provider on and filled in (the gateway's cross-check), so false with
  // oidc on means the form is closed and the people sign in through the identity provider (counted below)
  const passwordClosed = setting(i.settings, "ldap", "password_login")?.value === false && flag(i.settings, "oidc") === true;
  if (flag(i.settings, "ldap") === true && !passwordClosed) ways.push("ldap");
  if (flag(i.settings, "oidc") === true) ways.push("oidc");
  if (i.localAccounts !== null && i.localAccounts > 0) ways.push("local");
  return ways.length ? { state: "done", variant: "done", ways } : { state: "todo", variant: "todo" };
}

function peopleStep(i: LaunchInput): Pick<LaunchStep, "state" | "variant"> {
  const staff = i.staff === true;
  // an administrators list that did not load reads as "not linked", never as linked
  const bound = i.notReady !== null && !(i.login && i.notReady.includes(i.login));
  if (staff && bound) return { state: "done", variant: "done" };
  if (staff) return { state: "partial", variant: "people_not_bound" };
  if (bound) return { state: "partial", variant: "people_no_staff" };
  return { state: "todo", variant: "people_none" };
}

const yes = (ok: boolean): Pick<LaunchStep, "state" | "variant"> => ok ? { state: "done", variant: "done" } : { state: "todo", variant: "todo" };

export function launchList(i: LaunchInput): LaunchView {
  const s = i.settings;
  const base: Array<Omit<LaunchStep, "primary" | "n">> = [
    { id: "admin", group: "required", href: null, optional: false, state: "done", variant: "done" },
    { id: "models", group: "required", href: "/admin/models", optional: false, ...modelsStep(i) },
    { id: "signin", group: "required", href: "/admin/ldap", optional: false, ...signinStep(i) },
    // only the link of the own account is missing: the page where it is made (the attention item's own link)
    { id: "people", group: "required", optional: false, ...peopleStep(i), href: peopleStep(i).variant === "people_not_bound" ? "/admin/operator" : "/admin/people" },
    { id: "address", group: "first_day", href: "/admin/settings?cat=access", optional: false, ...yes(isSet(s, "access", "workplace_url")) },
    { id: "mail", group: "first_day", href: "/admin/smtp", optional: false, ...yes(flag(s, "smtp") === true && checkOk(i.checks, "smtp")) },
    // never ticked: the health key says only "someone has no factor"; its absence also means "coverage unreadable",
    // "local sign-in off" or "no way to set up a factor", and no endpoint gives a machine-readable "every one has one"
    { id: "factor", group: "first_day", href: "/admin/factor-local", optional: false,
      ...(i.checks !== null && "local_admin_factor" in i.checks ? { state: "todo", variant: "todo" } : { state: "link", variant: "link" }) },
    { id: "converter", group: "first_day", href: "/admin/settings?cat=integrations", optional: true,
      ...yes(["converter_url", "converter_login", "converter_password"].every((k) => isSet(s, "integrations", k)) && checkOk(i.checks, "converter")) },
    { id: "preview", group: "when_ready", href: "/admin/preview", optional: false, state: "link", variant: "todo" },
  ];
  const requiredDone = base.filter((x) => REQUIRED_STEPS.includes(x.id) && x.state === "done").length;
  const allRequired = requiredDone === REQUIRED_STEPS.length;
  if (i.setup.applies) {
    const open = i.setup.open;
    base.push(open === null
      ? { id: "finish", group: "when_ready", href: "/admin/security-mode#setup-mode", optional: false, state: "unknown", variant: "unknown" }
      : { id: "finish", group: "when_ready", href: null, optional: false, state: open ? "todo" : "done", variant: open ? "todo" : "done",
          finish: { button: open && i.canClose, enabled: open && i.canClose && allRequired } });
  }
  // the primary action: the first required step that is known to be open (an unknown step is a plain link)
  const firstOpenRequired = base.findIndex((x) => REQUIRED_STEPS.includes(x.id) && (x.state === "todo" || x.state === "partial"));
  const finishPrimary = base.findIndex((x) => x.id === "finish" && x.finish?.enabled === true);
  const primaryAt = firstOpenRequired >= 0 ? firstOpenRequired : finishPrimary;
  const steps: LaunchStep[] = base.map((x, at) => ({ ...x, n: at + 1, primary: at === primaryAt }));
  const complete = allRequired && (!i.setup.applies || i.setup.open === false);
  const coveredBy: Record<string, LaunchStepId> = {};
  if (!complete) {
    const open = (id: LaunchStepId) => steps.find((x) => x.id === id)?.state !== "done";
    // `platform` is the second name of the `models` check (same result, about reaching the models)
    if (open("models")) coveredBy.models = coveredBy.platform = "models";
    if (open("signin")) coveredBy.no_login = "signin";
    if (i.login && i.notReady?.includes(i.login)) coveredBy[`operator:${i.login}`] = "people";
  }
  return { steps, required: { done: requiredDone, total: REQUIRED_STEPS.length }, complete, covered: Object.keys(coveredBy), coveredBy };
}
