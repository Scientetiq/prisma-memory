import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { instanceLocale } from "@memory/i18n/context";
import type { Locale } from "@memory/i18n";
import { CONTRACTS_DIR } from "./contracts.ts";
import { jsonText } from "./json-texts.ts";
import { noticeTime, withProductName } from "./external-notices.ts";

export const SECURITY_MAIL_TEMPLATES = ["factor_locked", "factor_locked_inside", "recovery_used", "factor_enrolled", "factor_replaced",
  "recovery_reissued", "factor_reset", "recovery_reissue"] as const;
export type SecurityMailTemplate = (typeof SECURITY_MAIL_TEMPLATES)[number];

export interface SecurityMailVars { time?: string; count?: number }
export interface SecurityMailText { subject: string; body: string }

interface SecurityMailsContract {
  format: string;
  substitutions: string[];
  mails: Record<string, SecurityMailText & { sender: string }>;
}

let cached: SecurityMailsContract | undefined;
export function securityMailsContract(): SecurityMailsContract {
  cached ??= JSON.parse(readFileSync(resolve(CONTRACTS_DIR, "edge/security-mails.json"), "utf8")) as SecurityMailsContract;
  return cached;
}

// {product}: the name of the system of the rendering process (withProductName); the caller cannot pass it
const fill = (s: string, v: SecurityMailVars, product: string): string =>
  s.replace(/\{(time|count|product)\}/g, (_, k: keyof SecurityMailVars | "product") => {
    if (k === "product") return product;
    const x = v[k];
    if (k === "count") return typeof x === "number" && Number.isSafeInteger(x) && x >= 0 ? String(x) : "";
    return typeof x === "string" ? x.replace(/[\r\n]+/g, " ").slice(0, 40) : "";
  });

/** A security e-mail in a language (contracts/locales/<lang>/security-mails.json, English where it has no text); the installation language by default. */
export function securityMailText(template: SecurityMailTemplate, vars: SecurityMailVars = {}, locale: Locale = instanceLocale()): SecurityMailText {
  const m = securityMailsContract().mails[template];
  if (!m) throw new Error(`security-mails.json: missing e-mail ${template}`);
  const v = { time: noticeTime(new Date()), ...vars };
  const render = (product: string): SecurityMailText => {
    const own = (field: "subject" | "body") => fill(jsonText(locale, "security-mails", `/mails/${template}/${field}`, m[field]), v, product);
    return { subject: own("subject"), body: own("body") };
  };
  // what security_mail judges: concat_ws(' ', subject, body)
  return withProductName(40, render, (t) => `${t.subject} ${t.body}`);
}

type Queryable = { query(sql: string, params?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> };

export async function queueSecurityMail(db: Queryable, personId: string, template: SecurityMailTemplate, vars: SecurityMailVars = {},
                                        dedupe: string | null = null): Promise<boolean> {
  const t = securityMailText(template, vars);
  const { rows } = await db.query("SELECT security_mail($1, $2, $3, $4, $5) AS ok", [personId, template, t.subject, t.body, dedupe]);
  return rows[0]?.ok === true;
}
