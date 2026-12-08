import { isIP } from "node:net";
import { isHostName, parseCidr } from "./channel-settings.ts";
import { tr } from "@memory/i18n/context";
import { SP_ADMIN } from "./messages/setting-problems-admin.ts";

export const ADMIN_NETWORK_WIDEST = { ipv4: 16, ipv6: 48 } as const;

const EMAIL = /^[^\s@<>()",;]{1,64}@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const NODE_NAME = /^(?=.{1,253}$)[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$/;
const isNodeName = (x: unknown): boolean => typeof x === "string" && NODE_NAME.test(x) && !/^[\d.]+$/.test(x);

function networkProblems(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const raw of list) {
    const net = parseCidr(raw);
    if (!net) { out.push(tr(SP_ADMIN.isNotACidrNetworkExample, { raw: String(raw).slice(0, 64) })); continue; }
    const widest = net.family === "ipv4" ? ADMIN_NETWORK_WIDEST.ipv4 : ADMIN_NETWORK_WIDEST.ipv6;
    if (net.bits < widest) out.push(tr(SP_ADMIN.isWiderThanEnterTheAdministrators, { raw: String(raw), widest }));
  }
  return out;
}

export function panelUrlProblem(raw: unknown, withPath: boolean): string | null {
  if (typeof raw !== "string") return tr(SP_ADMIN.aLine);
  let u: URL;
  try { u = new URL(raw); } catch { return tr(SP_ADMIN.isNotAUrl, { raw: raw.slice(0, 80) }); }
  const local = LOCAL_HOSTS.has(u.hostname);
  if (u.protocol !== "https:" && !(u.protocol === "http:" && local)) return tr(SP_ADMIN.useHttpsOnlyHttpIsFor, { raw: raw.slice(0, 80) });
  if (u.username || u.password) return tr(SP_ADMIN.omitTheUsernameAndPasswordFrom, { raw: raw.slice(0, 80) });
  if (u.search || u.hash || raw.includes("#") || raw.includes("?")) return tr(SP_ADMIN.omitTheQueryAndFragment, { raw: raw.slice(0, 80) });
  if (!withPath && (u.pathname !== "/" || raw.endsWith("/"))) return tr(SP_ADMIN.useAnOriginWithoutAPath, { raw: raw.slice(0, 80) });
  if (!withPath && raw !== u.origin) return tr(SP_ADMIN.useTheCanonicalOrigin, { raw: raw.slice(0, 80), origin: u.origin });
  return null;
}

export function auditShipTargetProblems(value: unknown): string[] {
  if (value === null) return [];
  if (typeof value !== "object" || Array.isArray(value)) return [tr(SP_ADMIN.auditShipObject, { empty: "{}", fileDir: "{\"file_dir\": …}", remote: "{\"host\", \"port\", \"ca_cert\", \"tls_server_name\"}" })];
  const v = value as Record<string, unknown>;
  const keys = Object.keys(v);
  if (!keys.length) return [];
  if ("file_dir" in v) {
    if (keys.length !== 1) return [tr(SP_ADMIN.theFileTargetAcceptsOnlyFile)];
    return typeof v.file_dir === "string" && v.file_dir.startsWith("/") && v.file_dir.length <= 1024 && !v.file_dir.split("/").includes("..")
      ? [] : [tr(SP_ADMIN.fileDirMustBeAnAbsolute)];
  }
  const out: string[] = [];
  const extra = keys.filter((k) => !["host", "port", "ca_cert", "tls_server_name"].includes(k));
  if (extra.length) out.push(tr(SP_ADMIN.unexpectedFields, { extra: extra.join(", ") }));
  if (!(isNodeName(v.host) || (typeof v.host === "string" && isIP(v.host) !== 0))) out.push(tr(SP_ADMIN.hostReceiverHostnameOrAddress));
  if (!(typeof v.port === "number" && Number.isInteger(v.port) && v.port >= 1 && v.port <= 65535)) out.push(tr(SP_ADMIN.portAnIntegerFrom1To));
  if (!(typeof v.ca_cert === "string" && v.ca_cert.includes("BEGIN CERTIFICATE") && v.ca_cert.length <= 65_536))
    out.push(tr(SP_ADMIN.caCertTheReceiverSCa));
  if (v.tls_server_name !== undefined && !isNodeName(v.tls_server_name)) out.push(tr(SP_ADMIN.tlsServerNameTheNameOn));
  return out;
}

export const ADMIN_NOT_READY: Readonly<Record<string, { allowed: readonly unknown[]; message: string }>> = {
  "admin.local_login": { allowed: ["open"],
    message: "You cannot disable admin@local sign-in yet. Readiness is not checked when saving settings, so the admin panel would lose sign-in access" },
  "admin.second_signature": { allowed: ["off"],
    message: "You cannot enable the second signature yet. It is not connected to conditional actions or saving settings" },
};

/** The texts of ADMIN_NOT_READY in the reader's language; the English of the constant stays for programs and tests. */
const NOT_READY_TEXT: Readonly<Record<string, () => string>> = {
  "admin.local_login": () => tr(SP_ADMIN.localLoginNotReady),
  "admin.second_signature": () => tr(SP_ADMIN.secondSignatureNotReady),
};

let guardWired = false;
export function setAdminSettingsGuardWired(v: boolean): void { guardWired = v; }
export const adminSettingsGuardWired = (): boolean => guardWired;

export const ADMIN_OIDC_CALLBACK_PATH = "/admin/login/callback";

export function fullDnProblem(raw: unknown): string | null {
  if (typeof raw !== "string") return tr(SP_ADMIN.aLine);
  const v = raw.trim();
  if (!v) return null;
  const parts = v.split(/(?<!\\),/).map((x) => x.trim());
  if (parts.length < 2 || parts.some((x) => !/^[A-Za-z][A-Za-z0-9-]*=.+$/.test(x)))
    return tr(SP_ADMIN.enterTheFullGroupDnCn, { v: v.slice(0, 80) });
  return null;
}

export function adminGroupProblem(raw: unknown): string | null {
  if (typeof raw !== "string") return tr(SP_ADMIN.aLine);
  const v = raw.trim();
  if (!v) return null;
  if (v.includes("=")) return fullDnProblem(v);
  if (/,/.test(v) || v.length > 256) return tr(SP_ADMIN.enterAGroupNameWithoutCommas, { v: v.slice(0, 80) });
  return null;
}

export function adminSettingProblems(path: string, value: unknown): string[] {
  if (value === null || value === undefined) return [];
  const notReady = guardWired ? undefined : ADMIN_NOT_READY[path];
  if (notReady && !notReady.allowed.includes(value)) return [NOT_READY_TEXT[path]?.() ?? notReady.message];
  switch (path) {
    case "admin.networks":
    case "admin.bastion_cidrs":
      return networkProblems(value);
    case "admin.alert_recipients":
      return Array.isArray(value) ? value.filter((x) => typeof x !== "string" || !EMAIL.test(x)).map((x) => tr(SP_ADMIN.isNotAnEMailAddress, { x: String(x).slice(0, 80) })) : [];
    case "admin.webauthn_origins":
      return Array.isArray(value) ? value.map((x) => panelUrlProblem(x, false)).filter((x): x is string => x !== null) : [];
    case "admin.oidc_redirect_uri": {
      if (value === "") return [];
      const p = panelUrlProblem(value, true);
      if (p !== null) return [p];
      return new URL(String(value)).pathname === ADMIN_OIDC_CALLBACK_PATH ? [] : [tr(SP_ADMIN.callbackUrlPathHttpsPanel, { adminOidcCallbackPath: ADMIN_OIDC_CALLBACK_PATH })];
    }
    case "admin.ad_admin_group": {
      const p = adminGroupProblem(value);
      return p !== null ? [p] : [];
    }
    case "admin.webauthn_rp_id":
      return value === "" || value === "localhost" || isHostName(value) ? [] : [tr(SP_ADMIN.adminPanelHostnameWithoutAScheme)];
    case "observability.audit_ship_target":
      return auditShipTargetProblems(value);
    default:
      return [];
  }
}

export const ADMIN_STRICT_FLAGS: ReadonlyArray<{ path: string; strict: (v: unknown) => boolean }> = [
  { path: "admin.webauthn_required", strict: (v) => v === true },
  { path: "admin.system_key_admin", strict: (v) => v === false },
  { path: "admin.local_login", strict: (v) => v === "breakglass" || v === "off" },
  { path: "admin.second_signature", strict: (v) => v === "on" },
  { path: "admin.auditor_key_access", strict: (v) => v === false },
  { path: "admin.service_keys_by_fingerprint", strict: (v) => v === true },
];

export function adminStrictMode(get: (path: string) => unknown): boolean {
  return ADMIN_STRICT_FLAGS.every((f) => f.strict(get(f.path)));
}
