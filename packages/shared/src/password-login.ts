// ldap.password_login: whether the pages of the internal server sign a person in with the directory password.
// The form is closed only when the setting is false AND sign-in through the identity provider is on AND its section is
// filled in (the condition the batch rule demands); with the identity provider off or unusable by its own settings the
// form stays open whatever the setting says, so that no stored state (a database edit, a restore) leaves an
// installation without a way in. The directory itself (people search, groups, the sweep, the password check of the sign-in from outside)
// does not read this setting.
import { tr } from "@memory/i18n/context";
import { registerCrossCheck, type CrossCheck, type SettingProblem } from "./edge-settings.ts";
import { SP_LDAP } from "./messages/setting-problems-ldap.ts";
import { oidcConfig, oidcProblems } from "./oidc.ts";
import type { Settings } from "./settings.ts";

export const PASSWORD_LOGIN_SETTING = "ldap.password_login";
/** The code of the refusal of a sign-in with the directory password while the form is closed. */
export const PASSWORD_LOGIN_OFF = "ldap_password_login_off";
/** The code of the batch problem: the change would leave the directory password closed without a working identity provider. */
export const PASSWORD_LOGIN_NEEDS_SSO = "password_login_needs_sso";

/** The setting as stored: only an explicit false closes; a missing row or any other value is the default (allowed). */
export const passwordLoginAllowed = (s: Pick<Settings, "get">): boolean => s.get<unknown>("ldap.password_login", true) !== false;

/** Sign-in through the identity provider is switched on and its section is filled in (what oidc.enabled itself needs). */
export const ssoUsable = (s: Pick<Settings, "get">): boolean => {
  const oidc = oidcConfig(s);
  return oidc.enabled === true && !oidcProblems(oidc).length;
};

/** The effective rule: is the directory password form of the workspace open? Closed only by false with a usable identity provider. */
export const passwordFormOpen = (s: Pick<Settings, "get">): boolean => passwordLoginAllowed(s) || !ssoUsable(s);

/**
 * Batch rule: ldap.password_login = false needs sign-in through the identity provider switched on and filled in (the
 * condition under which oidc.enabled itself may be on), judged on the state after the whole batch. The problem is put on
 * ldap.password_login when the batch changes it, otherwise on the oidc key the batch changes.
 */
export const passwordLoginProblems: CrossCheck = (ctx) => {
  const oidcKeys = [...ctx.changed].filter((k) => k.startsWith("oidc."));
  if (!ctx.changed.has(PASSWORD_LOGIN_SETTING) && !oidcKeys.length) return [];
  // the state after the batch, read the way Settings.get reads a stored value (null → the reader's default)
  const future = { get: <T,>(path: string, def: T): T => { const v = ctx.future(path); return (v === null || v === undefined ? def : v) as T; } };
  if (passwordLoginAllowed(future) || ssoUsable(future)) return [];
  const out: SettingProblem = ctx.changed.has(PASSWORD_LOGIN_SETTING)
    ? { key: PASSWORD_LOGIN_SETTING, code: PASSWORD_LOGIN_NEEDS_SSO, message: tr(SP_LDAP.passwordLoginNeedsSso) }
    : { key: oidcKeys.includes("oidc.enabled") ? "oidc.enabled" : oidcKeys[0]!, code: PASSWORD_LOGIN_NEEDS_SSO, message: tr(SP_LDAP.ssoNeededWhilePasswordClosed) };
  return [out];
};

registerCrossCheck(passwordLoginProblems);
