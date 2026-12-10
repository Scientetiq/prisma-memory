import type { Context, Hono, MiddlewareHandler } from "hono";
import type pg from "pg";
import { alertCodeTexts, edgePasswordSource, log, raiseAlert, tx } from "@memory/shared";
import { instanceLocale } from "@memory/i18n/context";
import { secondSignatureOn, wouldRequireApproval } from "./admin-plane/approvals.ts";
import { BREAKGLASS_ONLY, ROLE_FORBIDDEN } from "./admin-plane/responses.ts";
import { securityModeInTx } from "./admin-plane/settings-guard.ts";
import { audit } from "./audit.ts";
import type { App, Caller } from "./context.ts";
import { localAccountsMessage } from "./local-accounts-admin.messages.ts";
import { localAccountsManageMessage } from "./local-accounts-manage.messages.ts";
import { clearLocalPassword, issueLink, type LinkKind } from "./local-accounts.ts";
import { revokePersonConnections } from "./oauth.ts";
import { operatorOf } from "./operator.ts";
import { isUuidParam } from "./paging.ts";
import { endPersonSessions } from "./user-sessions.ts";
import { dropGrants, factorState, lockWorkplaceFactor, resetToSetupRequired } from "./workplace-factor.ts";

type RouteEnv = { Variables: { caller: Caller } };
type AdminAudit = (c: Context<any>, op: string, details?: Record<string, unknown>) => Promise<void>;
type ResetRefusal = "security_mode_advanced" | "account_disabled" | "person_inactive" | "directory_person";
type Change = "local_account_reset" | "local_account_disable" | "local_factor_reset";
type AccountListRow = {
  id: string;
  login: string;
  display_name: string;
  active: boolean;
  has_password: boolean;
  password_set_at: Date | null;
  disabled_at: Date | null;
  created_at: Date;
  outside: boolean;
  factor_state: "none" | "setup_required" | "active";
  factor_since: Date | null;
} & (
  { link_id: null; link_kind: null; link_expires_at: null } |
  { link_id: string; link_kind: LinkKind; link_expires_at: Date }
);

const missing = (c: Context) => c.json({ code: "not_found", message: localAccountsManageMessage("no_account") }, 404);
const conflict = (c: Context, code: ResetRefusal) => c.json({ code, message: localAccountsMessage(code) }, 409);
const internal = (c: Context, personId: string, stage: Change) => {
  log.error("local_account_manage_internal", { person: personId, stage });
  return c.json({ code: "internal", message: localAccountsManageMessage("internal") }, 503);
};

// The compatibility listener mounts this router without the admin-plane route gate.
const memoryAdmin: MiddlewareHandler<RouteEnv> = async (c, next) => {
  const caller = c.get("caller");
  if (caller.admin?.role !== "memory_admin") return c.json(ROLE_FORBIDDEN, 403);
  await next();
};

async function lockAccount(q: pg.PoolClient, instanceId: string, personId: string) {
  const { rows: [account] } = await q.query<{ has_password: boolean; disabled_at: Date | null; login: string; active: boolean }>(
    "SELECT c.password_hash IS NOT NULL AS has_password, c.disabled_at, p.login, p.active FROM local_credentials c JOIN people p ON p.id = c.person_id AND p.instance_id = c.instance_id WHERE c.instance_id = $1 AND c.person_id = $2 FOR UPDATE OF c",
    [instanceId, personId],
  );
  return account;
}

export function registerLocalAccountsManage(r: Hono<any>, app: App, adminAudit: AdminAudit,
                                            seam?: { revokeConnections?: (personId: string) => Promise<number> }): void {
  const { instanceId } = app;

  async function revokeConnections(c: Context<RouteEnv>, id: string, reason: Change): Promise<"revoked" | "not_revoked"> {
    try {
      if (seam?.revokeConnections) await seam.revokeConnections(id);
      else await revokePersonConnections(app, id);
      return "revoked";
    } catch {
      log.error("local_account_connections_not_revoked", { person: id, stage: "revoke_connections", reason });
      await audit(app, c.get("caller"), { event_type: "auth_failure", details: {
        reason, result: "connections_not_revoked", person: id,
      } });
      return "not_revoked";
    }
  }

  r.get("/local-accounts", memoryAdmin, async (c) => {
    const { rows } = await app.db.control.query<AccountListRow>(
      `SELECT p.id, p.login, p.display_name, p.active,
       c.password_hash IS NOT NULL AS has_password, c.password_set_at, c.disabled_at, c.created_at,
       l.id AS link_id, l.kind AS link_kind, l.expires_at AS link_expires_at,
       EXISTS (SELECT 1 FROM external_access e WHERE e.person_id = c.person_id AND e.instance_id = c.instance_id
                  AND e.enabled_at IS NOT NULL AND e.disabled_at IS NULL) AS outside,
       CASE WHEN t.status = 'active' THEN 'active' WHEN t.required_at IS NOT NULL THEN 'setup_required' ELSE 'none' END AS factor_state,
       CASE WHEN t.status = 'active' THEN t.activated_at WHEN t.required_at IS NOT NULL THEN t.required_at END AS factor_since
FROM local_credentials c
JOIN people p ON p.id = c.person_id AND p.instance_id = c.instance_id
LEFT JOIN local_totp t ON t.person_id = c.person_id AND t.instance_id = c.instance_id
LEFT JOIN LATERAL (
  SELECT id, kind, expires_at FROM auth_links
  WHERE instance_id = c.instance_id AND person_id = c.person_id AND kind IN ('invite', 'reset')
    AND used_at IS NULL AND revoked_at IS NULL AND expires_at > now()
  ORDER BY issued_at DESC LIMIT 1
) l ON true
WHERE c.instance_id = $1
ORDER BY lower(p.login), p.id
LIMIT 501`, [instanceId],
    );
    const items = rows.slice(0, 500).map((row) => ({
      person: { id: row.id, login: row.login, display_name: row.display_name, active: row.active },
      has_password: row.has_password,
      password_set_at: row.password_set_at?.toISOString() ?? null,
      disabled_at: row.disabled_at?.toISOString() ?? null,
      created_at: row.created_at.toISOString(),
      link: row.link_id === null ? null : { id: row.link_id, kind: row.link_kind, expires_at: row.link_expires_at.toISOString() },
      outside: row.outside === true,
      // the second factor of the workplace sign-in, when there is one to show: set up required (by an administrator's reset)
      // or active, and since when; no field — no factor (the shape of an account without one stays as before)
      ...(row.factor_state === "none" ? {} : { factor: { state: row.factor_state, since: row.factor_since?.toISOString() ?? null } }),
    }));
    // the variant of the signed edge anchors and, per account, whether access from outside is on now
    return c.json({ password_source: await edgePasswordSource(), items, truncated: rows.length > 500 });
  });

  r.post("/local-accounts/:id/reset", memoryAdmin, async (c) => {
    if (c.get("caller").admin?.breakglassWindowId) return c.json(BREAKGLASS_ONLY, 403);
    if (secondSignatureOn(app)) return conflict(c, "security_mode_advanced");
    const id = c.req.param("id");
    if (!isUuidParam(id)) return missing(c);

    let result;
    try {
      const issuedBy = c.get("caller").admin?.personId ?? (await operatorOf(app, c)).person?.id ?? null;
      result = await tx(app.db.control, async (q) => {
        // the mode again, under its lock held to the end of this transaction: a switch to advanced meanwhile refuses it
        if ((await securityModeInTx(app, q)) !== "basic") return "security_mode_advanced" as const;
        const account = await lockAccount(q, instanceId, id);
        if (!account) return "not_found" as const;
        if (account.disabled_at) return "account_disabled" as const;
        if (!account.active) return "person_inactive" as const;
        const directory = await q.query(
          "SELECT 1 FROM person_identities WHERE person_id = $1 AND active AND system IN ('ad', 'sso') LIMIT 1", [id],
        );
        if (directory.rowCount) return "directory_person" as const;
        if (!await clearLocalPassword(q, instanceId, id)) throw new Error();
        // the second factor stays; a setup ticket or handle made for the old password goes with it
        await dropGrants(q, app, id);
        const ended_sessions = await endPersonSessions(app, [id], "end_all", q);
        const kind = "reset";
        const link = await issueLink(q, { instanceId, personId: id, kind, issuedBy });
        return { person: { id, login: account.login }, link: { id: link.id, kind, expires_at: link.expiresAt, value: link.plain }, ended_sessions };
      });
    } catch {
      return internal(c, id, "local_account_reset");
    }
    if (result === "not_found") return missing(c);
    if (typeof result === "string") return conflict(c, result);

    const { person, link, ended_sessions } = result;
    await adminAudit(c, "local_account_reset", {
      person: person.id, login: person.login, link_id: link.id, expires_at: link.expires_at, ended_sessions,
    });
    const agent_connections = await revokeConnections(c, id, "local_account_reset");
    const code = "identity_links_changed";
    await raiseAlert({ control: app.db.control, audit: app.db.audit }, {
      instanceId, level: "high", code, summary: alertCodeTexts(instanceLocale(), code).title ?? code,
      details: { person: person.id, system: "local", action: "local_account_reset" },
    });
    c.header("Cache-Control", "no-store");
    return c.json({ ...result, agent_connections }, 201);
  });

  // The second factor of the person's workplace sign-in is reset: no secret, no recovery codes, no setup ticket or handle;
  // the next sign-in asks for a new setup whatever access.local_totp_required says. Every session of the person ends (all
  // sources). The password is not touched. The same rule as the password reset: a memory administrator, not in a
  // break-glass window, not in the advanced mode (second signature); the strict audit record goes before the change.
  r.post("/local-accounts/:id/factor/reset", memoryAdmin, async (c) => {
    if (c.get("caller").admin?.breakglassWindowId) return c.json(BREAKGLASS_ONLY, 403);
    if (secondSignatureOn(app)) return conflict(c, "security_mode_advanced");
    const id = c.req.param("id");
    if (!isUuidParam(id)) return missing(c);
    const caller = c.get("caller");

    let result;
    try {
      result = await tx(app.db.control, async (q) => {
        // the mode again, under its lock held to the end of this transaction: a switch to advanced meanwhile refuses it
        if ((await securityModeInTx(app, q)) !== "basic") return "advanced" as const;
        const account = await lockAccount(q, instanceId, id);
        if (!account) return null;
        await lockWorkplaceFactor(q, app, id);
        const before = await factorState(q, app, id, { lock: true });
        await audit(app, caller, { event_type: "admin", details: {
          op: "local_factor_reset", person: id, login: account.login, factor_was: before.status === "active" ? "active" : before.requiredByReset ? "setup_required" : "none",
          ...(wouldRequireApproval(c) ? { would_require_approval: true } : {}),
        } }, { strict: true });
        await resetToSetupRequired(q, app, id);
        const ended_sessions = await endPersonSessions(app, [id], "end_all", q);
        return { person: { id, login: account.login }, factor: { state: "setup_required" as const }, ended_sessions };
      });
    } catch {
      return internal(c, id, "local_factor_reset");
    }
    if (result === "advanced") return conflict(c, "security_mode_advanced");
    if (!result) return missing(c);
    return c.json(result, 200);
  });

  r.post("/local-accounts/:id/disable", memoryAdmin, async (c) => {
    const id = c.req.param("id");
    if (!isUuidParam(id)) return missing(c);
    // without a directory (the edge anchors say agents) the own account switched off also ends sign-in from outside, with
    // a strong code: switching the account on later does not bring it back
    const agents = (await edgePasswordSource()) === "agents";

    let result;
    try {
      result = await tx(app.db.control, async (q) => {
        const account = await lockAccount(q, instanceId, id);
        if (!account) return null;
        const person = { id, login: account.login };
        if (account.disabled_at) {
          return { person, disabled_at: account.disabled_at.toISOString(), revoked_links: 0, ended_sessions: 0, already: true };
        }
        const { rows: [disabled] } = await q.query<{ disabled_at: Date }>(
          "UPDATE local_credentials SET disabled_at = now() WHERE instance_id = $1 AND person_id = $2 AND disabled_at IS NULL RETURNING disabled_at",
          [instanceId, id],
        );
        if (!disabled) throw new Error();
        if (agents) {
          // a person without a row gets an off row, or the default admission would let them in once the account is on again
          const off = (await q.query<{ ok: boolean }>("SELECT external_access_disable($1::uuid, 'admin', 'admin') AS ok", [id])).rows[0]?.ok === true;
          if (!off) await q.query("SELECT external_access_admin_off($1::uuid, $2, 'admin')", [id, instanceId]);
        }
        const links = await q.query(
          "UPDATE auth_links SET revoked_at = now() WHERE instance_id = $1 AND person_id = $2 AND kind IN ('invite', 'reset') AND used_at IS NULL AND revoked_at IS NULL",
          [instanceId, id],
        );
        const sessions = await q.query(
          "UPDATE user_sessions SET ended_at = now(), ended_reason = 'deactivated' WHERE person_id = $2 AND instance_id = $1 AND source = 'local' AND ended_at IS NULL",
          [instanceId, id],
        );
        // a setup ticket or a confirmation handle of the sign-in goes with the account: switched on again, it opens nothing
        await lockWorkplaceFactor(q, app, id);
        await dropGrants(q, app, id);
        return { person, disabled_at: disabled.disabled_at.toISOString(), revoked_links: links.rowCount ?? 0,
          ended_sessions: sessions.rowCount ?? 0, already: false };
      });
    } catch {
      return internal(c, id, "local_account_disable");
    }
    if (!result) return missing(c);

    const { person, revoked_links, ended_sessions, already } = result;
    if (!already) await adminAudit(c, "local_account_disable", { person: person.id, login: person.login, revoked_links, ended_sessions });
    const agent_connections = await revokeConnections(c, id, "local_account_disable");
    return c.json({ ...result, agent_connections }, 200);
  });
}
