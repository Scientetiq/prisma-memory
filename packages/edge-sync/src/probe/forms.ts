// Forms of the edge sign-in pages for the synthetic sign-in: pages without JavaScript, POST forms. The probe
// parses only what it needs: the form (action, method), input fields (name, type, value, autocomplete, inputmode) and
// buttons (name, value). Which field is which follows the pages contract: autocomplete="username", "current-password",
// code: autocomplete="one-time-code" or name code, consent: button decision=allow. The fallback is by name
// (login, password, code) and type (password). This is not an HTML parser in general: enough for the edge pages.

export interface FormField { name: string; type: string; value: string; autocomplete: string; inputmode: string }
export interface FormButton { name: string; value: string; type: string }
export interface Form { action: string; method: string; fields: FormField[]; buttons: FormButton[] }

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };

/** HTML entities in an attribute value. */
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]{1,6}|#[0-9]{1,7}|[a-z]{2,8});/gi, (all, e: string) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : all;
    }
    return ENTITIES[e.toLowerCase()] ?? all;
  });
}

/** Attributes of an opening tag: name → value (no value gives an empty string). Names in lower case. */
export function attributes(tag: string): Record<string, string> {
  const out: Record<string, string> = {};
  const body = tag.replace(/^<\s*[a-z0-9]+/i, "").replace(/\/?\s*>$/, "");
  const re = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    const name = m[1]!.toLowerCase();
    if (name in out) continue;                                         // first occurrence, as in a browser
    out[name] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return out;
}

/** All forms of the page in order. */
export function parseForms(html: string): Form[] {
  const forms: Form[] = [];
  const re = /<form\b[^>]*>([\s\S]*?)<\/form\s*>/gi;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const open = /^<form\b[^>]*>/i.exec(m[0])![0];
    const a = attributes(open);
    const inner = m[1]!;
    const fields: FormField[] = [], buttons: FormButton[] = [];
    for (const t of inner.match(/<input\b[^>]*>/gi) ?? []) {
      const x = attributes(t);
      const type = (x.type ?? "text").toLowerCase();
      if (type === "submit" || type === "button" || type === "image") { if (x.name) buttons.push({ name: x.name, value: x.value ?? "", type }); continue; }
      if (!x.name || "disabled" in x) continue;
      fields.push({ name: x.name, type, value: x.value ?? "", autocomplete: (x.autocomplete ?? "").toLowerCase(), inputmode: (x.inputmode ?? "").toLowerCase() });
    }
    for (const t of inner.match(/<button\b[^>]*>/gi) ?? []) {
      const x = attributes(t);
      buttons.push({ name: x.name ?? "", value: x.value ?? "", type: (x.type ?? "submit").toLowerCase() });
    }
    forms.push({ action: a.action ?? "", method: (a.method ?? "get").toLowerCase(), fields, buttons });
  }
  return forms;
}

export type FormKind = "login" | "code" | "password" | "consent" | "unknown";

/** The login field (mail). */
export const usernameField = (f: Form): FormField | undefined =>
  f.fields.find((x) => x.autocomplete === "username") ?? f.fields.find((x) => x.type !== "hidden" && ["login", "username", "email"].includes(x.name));
/** The password field. */
export const passwordField = (f: Form): FormField | undefined =>
  f.fields.find((x) => x.autocomplete === "current-password") ?? f.fields.find((x) => x.type === "password");
/** The field of the code from an app. */
export const codeField = (f: Form): FormField | undefined =>
  f.fields.find((x) => x.autocomplete === "one-time-code") ?? f.fields.find((x) => x.type !== "hidden" && x.name === "code");
/** The allow button on the consent page. */
export const allowButton = (f: Form): FormButton | undefined => f.buttons.find((b) => b.name === "decision" && b.value === "allow");

/** What kind of form it is. The password wins: a "mail + password" form is the password step. */
export function formKind(f: Form): FormKind {
  if (passwordField(f)) return "password";
  if (codeField(f)) return "code";
  if (allowButton(f)) return "consent";
  if (usernameField(f)) return "login";
  return "unknown";
}

/** Form body: hidden fields as they are, filled ones with the given values, the button with its name and value. */
export function formBody(f: Form, filled: Readonly<Record<string, string>>, button?: FormButton): string {
  const p = new URLSearchParams();
  for (const x of f.fields) {
    if (Object.hasOwn(filled, x.name)) p.append(x.name, filled[x.name]!);
    else if (x.type === "hidden") p.append(x.name, x.value);           // other empty fields are not sent
  }
  if (button?.name) p.append(button.name, button.value);
  return p.toString();
}
