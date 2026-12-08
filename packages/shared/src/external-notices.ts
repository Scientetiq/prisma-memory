import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { instanceLocale, productName } from "@memory/i18n/context";
import { DEFAULT_PRODUCT, type Locale } from "@memory/i18n";
import { CONTRACTS_DIR } from "./contracts.ts";
import { jsonText } from "./json-texts.ts";

/**
 * Why a row of external access is off, in two kinds — the mirror of external_access_sweep_codes() and
 * external_access_strong_codes() in 09-external-access.sql (a test compares them). Sweep reasons: the directory sweep
 * switched the row off itself (disabled_by 'auto') and switches it on again once the account passes. Strong reasons:
 * the sweep never undoes them; one recorded on a row already off for a sweep reason replaces that reason.
 */
export const EXTERNAL_SWEEP_CODES = ["idle", "person_inactive", "ad_disabled", "ad_deleted", "ad_expired", "ad_group", "ad_deny", "admin_no_webauthn"] as const;
export const EXTERNAL_STRONG_CODES = ["self", "admin", "support", "compromise", "ad_link_changed"] as const;
/** A row off for a sweep reason: the person or an administrator may still record their own, stronger off on it. */
export const sweepOff = (r: { disabled_at: unknown; disabled_by: string | null; disabled_code: string | null } | undefined | null): boolean =>
  !!r?.disabled_at && r.disabled_by === "auto" && (EXTERNAL_SWEEP_CODES as readonly string[]).includes(r.disabled_code ?? "");

export const NOTICE_KINDS = ["optin_enabled", "optin_disabled", "connection_new", "connection_revoked_reuse", "refresh_reuse_rejected",
  "budget_exhausted", "idle_reminder", "idle_off", "ad_revoked", "link_frozen", "external_paused", "external_resumed",
  "agent_password_renewed"] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];
export const isNoticeKind = (v: unknown): v is NoticeKind => typeof v === "string" && (NOTICE_KINDS as readonly string[]).includes(v);
/**
 * Kinds the workplace never lists or counts, though rows of them may be stored. "optin_enabled" ("You turned on access
 * from outside") says nothing new: access is on by the group rule, without anybody turning it on. Rows stored by older
 * versions stay in the table (no migration deletes them) and are hidden by the reader; the e-mail of a person's own
 * switch-on after their own off is still sent. Notices about what somebody else or the system did are never listed here.
 */
export const WORKPLACE_HIDDEN_NOTICE_KINDS: readonly NoticeKind[] = ["optin_enabled"];
export const workplaceShowsNotice = (kind: unknown): kind is NoticeKind => isNoticeKind(kind) && !WORKPLACE_HIDDEN_NOTICE_KINDS.includes(kind);

export interface NoticeVars { program?: string; time?: string; network?: string }
export interface NoticeText { banner: { title: string; text: string } | null; mail: { subject: string; body: string } | null }

interface NoticesContract { format: string; substitutions: string[]; notices: Record<string, NoticeText> }

let cached: NoticesContract | undefined;
export function noticesContract(): NoticesContract {
  cached ??= JSON.parse(readFileSync(resolve(CONTRACTS_DIR, "edge/notices.json"), "utf8")) as NoticesContract;
  return cached;
}

/** Write the instant in UTC as YYYY-MM-DD HH:MM UTC. */
export function noticeTime(d: Date): string {
  const iso = d.toISOString();
  const separator = iso.indexOf("T");
  return `${iso.slice(0, separator)} ${iso.slice(separator + 1, separator + 6)} UTC`;
}

export function noticeNetwork(ip: string): string {
  const v4 = /^(?:::ffff:)?(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.\d{1,3}$/i.exec(ip.trim());
  if (v4) return `${v4[1]}.${v4[2]}.${v4[3]}.0/24`;
  if (!ip.includes(":")) return "";
  const [head, rest] = ip.trim().toLowerCase().split("::") as [string, string | undefined];
  const h = head ? head.split(":") : [], r = rest ? rest.split(":") : [];
  const groups = rest === undefined ? h : [...h, ...Array<string>(Math.max(0, 8 - h.length - r.length)).fill("0"), ...r];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return "";
  const n = groups.map((g) => parseInt(g, 16));
  return `${n[0]!.toString(16)}:${n[1]!.toString(16)}:${n[2]!.toString(16)}:${(n[3]! & 0xff00).toString(16)}::/56`;
}

/**
 * The pattern of external_notice and security_mail (09-external-access.sql, `links text := …`), character for
 * character; the database applies it case-insensitively (~*) and refuses the whole notice or e-mail whose text matches.
 * packages/shared/test/external-texts-product.test.ts holds it equal to the text of both functions.
 */
export const LINKS_PATTERN = "([a-z][a-z0-9+.-]*:/|www\\.|@|mailto:|[a-z0-9-]+(\\.[a-z0-9-]+)*\\.[a-z]{2,}|[0-9a-zA-Z\\u0430-\\u044f\\u0410-\\u042f\\u0451\\u0401-]+\\.(\\u0440\\u0444|\\u0420\\u0424|\\u0440\\u0443\\u0441|\\u0420\\u0423\\u0421))";
// "u" folds cases by Unicode simple case folding: besides the ASCII and Cyrillic pairs the database folds, the Kelvin
// sign matches k and the long s matches s. The dotted capital I and the dotless small i are read as i first, as a
// Turkish case mapping would. Where the two engines could differ, this copy matches more text than the database.
const LINKS = new RegExp(LINKS_PATTERN, "iu");

/** True when the database would refuse a notice or a security e-mail with this text (LINKS_PATTERN, case-insensitive). */
export function linkShaped(text: string): boolean {
  return LINKS.test(text.replace(/[\u0130\u0131]/g, "i"));
}

const oneLine = (s: string, max: number): string => [...s.replace(/[\r\n]+/g, " ")].slice(0, max).join("");

/**
 * Renders a text with {product}: the name of the system of the process that renders it (productName of
 * @memory/i18n/context: its accepted locale.product_name, else the software's name), cleaned like the other
 * substitutions — one line, at most `max` — counted in code points so that a surrogate pair is never split. When the
 * text the database will judge (`judged` of the rendered text) matches the link pattern, the text is rendered with the
 * software's name instead: a name such as "Atlas.io", or one that reads "mailto:" once the template puts a colon after
 * it, would make the database refuse the whole notice or e-mail. The caller cannot pass the name.
 */
export function withProductName<T>(max: number, render: (product: string) => T, judged: (rendered: T) => string): T {
  const name = productName();
  if (name !== DEFAULT_PRODUCT) {
    const own = render(oneLine(name, max));
    if (!linkShaped(judged(own))) return own;
  }
  return render(oneLine(DEFAULT_PRODUCT, max));
}

const fill = (s: string, v: NoticeVars, product: string): string =>
  s.replace(/\{(program|time|network|product)\}/g, (_, k: keyof NoticeVars | "product") =>
    k === "product" ? product : (v[k] ?? "").replace(/[\r\n]+/g, " ").slice(0, 200));

/**
 * The banner and the e-mail of a notice in a language (contracts/locales/<lang>/notices.json, English where it has no
 * text). The default is the installation language, the one of stored text and e-mails; the gateway passes the reader's
 * language for a banner it shows to a signed-in person.
 */
export function noticeText(kind: NoticeKind, vars: NoticeVars = {}, locale: Locale = instanceLocale()): NoticeText {
  const n = noticesContract().notices[kind];
  if (!n) throw new Error(`notices.json: no notice of type ${kind}`);
  const render = (product: string): NoticeText => {
    const own = (part: string, field: string, en: string) =>
      fill(jsonText(locale, "notices", `/notices/${kind}/${part}/${field}`, en), vars, product);
    return {
      banner: n.banner ? { title: own("banner", "title", n.banner.title), text: own("banner", "text", n.banner.text) } : null,
      mail: n.mail ? { subject: own("mail", "subject", n.mail.subject), body: own("mail", "body", n.mail.body) } : null,
    };
  };
  // what external_notice judges: concat_ws(' ', program, time, network, subject, body) of the queued notice
  return withProductName(200, render, (t) =>
    [vars.program, vars.time, vars.network, t.mail?.subject, t.mail?.body].filter((x) => x !== undefined && x !== null).join(" "));
}

type Queryable = { query(sql: string, params?: unknown[]): Promise<unknown> };

export async function queueExternalNotice(db: Queryable, personId: string, kind: NoticeKind, vars: NoticeVars,
                                          o: { mail?: boolean; dedupeKey?: string } = {}): Promise<void> {
  const t = noticeText(kind, vars);
  const mail = o.mail !== false && t.mail !== null;
  const data = { vars: { program: vars.program, time: vars.time, network: vars.network }, banner: t.banner !== null,
                 ...(mail ? { mail: t.mail } : {}), ...(o.dedupeKey ? { dedupe_key: o.dedupeKey } : {}) };
  await db.query("SELECT external_notice($1, $2, $3::jsonb, $4)", [personId, kind, JSON.stringify(data), mail]);
}
