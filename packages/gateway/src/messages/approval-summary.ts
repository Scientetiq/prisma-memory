// Texts of the summary of a second-signature request (approvals-describe.ts, the describe callbacks of admin.ts, settings-guard
// weakenSummary). The summary is stored in English as before (rendered with t("en", …)); a reader gets it back in their
// language by matching the stored English against these entries (approval-summary.ts); an unknown text is shown as stored.
import { defineMessages } from "./define.ts";

export const APPROVAL_SUMMARY = defineMessages("gateway.approval-summary", {
  /** Title of a second-signature request (identity_links) */
  title_identity_links: {
    en: "Change people’s account links",
    ru: "Изменить привязки учётных записей людей",
  },
  /** Title of a second-signature request (org_unit_managers) */
  title_org_unit_managers: {
    en: "Change department managers",
    ru: "Изменить руководителей отделов",
  },
  /** Title of a second-signature request (wide_role) */
  title_wide_role: {
    en: "Grant a role",
    ru: "Выдать роль",
  },
  /** Title of a second-signature request (admin_role_revoke) */
  title_admin_role_revoke: {
    en: "Revoke an administrator or security auditor role",
    ru: "Отозвать роль администратора или аудитора безопасности",
  },
  /** Title of a second-signature request (obo_allowed) */
  title_obo_allowed: {
    en: "Register a service that can act on behalf of people",
    ru: "Зарегистрировать службу, которая может действовать от имени людей",
  },
  /** Title of a second-signature request (obo_enable) */
  title_obo_enable: {
    en: "Allow a service to act on behalf of people",
    ru: "Разрешить службе действовать от имени людей",
  },
  /** Title of a second-signature request (obo_service_key) */
  title_obo_service_key: {
    en: "Issue a key to a service acting on behalf of people",
    ru: "Выпустить ключ службе, действующей от имени людей",
  },
  /** Title of a second-signature request (obo_key_net_or_open_write) */
  title_obo_key_net_or_open_write: {
    en: "Expand a key’s network or open write access",
    ru: "Расширить сети ключа или открыть доступ на запись",
  },
  /** Title of a second-signature request (owner_change) */
  title_owner_change: {
    en: "Change the space owner",
    ru: "Сменить владельца пространства",
  },
  /** Title of a second-signature request (members_add_shared) */
  title_members_add_shared: {
    en: "Add members to a shared space",
    ru: "Добавить участников в общее пространство",
  },
  /** Title of a second-signature request (closed_to_open) */
  title_closed_to_open: {
    en: "Retry moving a record from closed to open",
    ru: "Повторить перенос записи из закрытого в открытое",
  },
  /** Title of a second-signature request (settings_weaken) */
  title_settings_weaken: {
    en: "Weaken settings",
    ru: "Ослабить настройки",
  },
  /** Title of a second-signature request (admin.test_sessions.post) */
  title_admin_test_sessions_post: {
    en: "Issue a test session",
    ru: "Выпустить тестовую сессию",
  },
  /** Title of a second-signature request (admin.people.login.custodian.put) */
  title_admin_people_login_custodian_put: {
    en: "Assign a custodian for a former employee’s records",
    ru: "Назначить хранителя записей бывшего сотрудника",
  },
  /** Title of a second-signature request (admin.admin_users.login.person.put) */
  title_admin_admin_users_login_person_put: {
    en: "Link an administrator account to a person’s profile",
    ru: "Связать учётную запись администратора с профилем человека",
  },
  /** Title of a second-signature request (mfa.factor_reset) */
  title_mfa_factor_reset: {
    en: "Reset the second factor",
    ru: "Сбросить второй фактор",
  },
  /** Title of a second-signature request (edge.unkill) */
  title_edge_unkill: {
    en: "Lift the emergency shutdown of the external perimeter",
    ru: "Снять аварийное отключение внешнего контура",
  },
  /** Title of a second-signature request (edge.revoke_all_external) */
  title_edge_revoke_all_external: {
    en: "Revoke all external connections",
    ru: "Отозвать все внешние подключения",
  },
  /** Title of a second-signature request (admin.edge_export.canary_holds.id.release.post) */
  title_admin_edge_export_canary_holds_id_release_post: {
    en: "Clear a decoy finding from an edge record",
    ru: "Снять находку-ловушку с записи на ребре",
  },
  /** Title of a second-signature request (admin.edge_export.canary_holds.release.post) */
  title_admin_edge_export_canary_holds_release_post: {
    en: "Clear decoy findings on the edge",
    ru: "Снять находки-ловушки на ребре",
  },
  /** Title of a request without its own title; {id} — the route id, kept as is */
  action: {
    en: "Action {id}",
    ru: "Действие {id}",
  },
  /** {title} — a title_ entry; {parts} — the fields of the request, “name: value” joined by “; ” */
  with_parts: {
    en: "{title} — {parts}",
    ru: "{title}: {parts}",
  },
  /** A shortened list: {list} — the first names, comma-separated; {count} — how many more */
  more: {
    en: "{list} and {count} more",
    ru: "{list} и ещё {count}",
  },
  /** A request that adds to an earlier one: both summaries */
  also: {
    en: "{first}; also: {next}",
    ru: "{first}; также: {next}",
  },
  /** Value of a yes/no field of the request */
  yes: {
    en: "yes",
    ru: "да",
  },
  /** Value of a yes/no field of the request (also an absent value) */
  no: {
    en: "no",
    ru: "нет",
  },
  /** Value of an empty list field of the request */
  empty: {
    en: "empty",
    ru: "пусто",
  },
  /** {changes} — one or more import_ pieces joined by “; ” */
  import_changes: {
    en: "Importing the org table changes {changes}",
    ru: "Импорт таблицы организации меняет {changes}",
  },
  import_links: {
    en: "account links, manager or department role for people with personal records: {logins}",
    ru: "привязки учётных записей, руководителя или роль отдела у людей с личными записями: {logins}",
  },
  import_heads: {
    en: "department heads: {logins}",
    ru: "руководителей отделов: {logins}",
  },
  import_self: {
    en: "department or manager in your own profile: {logins}",
    ru: "отдел или руководителя в вашем собственном профиле: {logins}",
  },
  /** “Company knowledge” is the name of the company space */
  import_owner: {
    en: "Company knowledge owner: {login}",
    ru: "владельца «Общих знаний компании»: {login}",
  },
  import_custody: {
    en: "custodian of former employees’ personal records under the new org structure: {logins}",
    ru: "хранителя личных записей бывших сотрудников по новой структуре организации: {logins}",
  },
  /** {units} — department codes */
  managers_moved: {
    en: "Change department heads or parent department: {units}",
    ru: "Сменить руководителей отделов или вышестоящий отдел: {units}",
  },
  /** “Company knowledge” is the name of the company space */
  managers_owner: {
    en: "Assign Company knowledge owner: {login}",
    ru: "Назначить владельца «Общих знаний компании»: {login}",
  },
  /** {role} — a role code */
  role_assign: {
    en: "Assign role {role} to {login}",
    ru: "Выдать роль {role} пользователю {login}",
  },
  /** {kind} — a scope kind code, {ref} — the scope */
  role_assign_scope: {
    en: "Assign role {role} to {login} (scope {kind}: {ref})",
    ru: "Выдать роль {role} пользователю {login} (область {kind}: {ref})",
  },
  role_revoke: {
    en: "Revoke role {role} from {login}",
    ru: "Отозвать роль {role} у {login}",
  },
  obo_enable: {
    en: "Allow service {name} to read on behalf of people",
    ru: "Разрешить службе {name} читать от имени людей",
  },
  obo_register: {
    en: "Register service {name} to act “on behalf of” people",
    ru: "Зарегистрировать службу {name} для действий «от имени» людей",
  },
  obo_register_read: {
    en: "Register service {name} to act “on behalf of” people with permission to read on behalf of people",
    ru: "Зарегистрировать службу {name} для действий «от имени» людей с правом читать от имени людей",
  },
  /** {prefix} — the start of the key */
  obo_key: {
    en: "Register key {prefix}… for the on-behalf-of service {name}",
    ru: "Зарегистрировать ключ {prefix}… для службы {name}, действующей от имени людей",
  },
  obo_key_addresses: {
    en: "Register key {prefix}… for the on-behalf-of service {name} (addresses {addresses})",
    ru: "Зарегистрировать ключ {prefix}… для службы {name}, действующей от имени людей (адреса {addresses})",
  },
  owner_change: {
    en: "Change the owner of space {slug} to {login}",
    ru: "Сменить владельца пространства {slug} на {login}",
  },
  members_add: {
    en: "Add to space {slug}: {logins}",
    ru: "Добавить в пространство {slug}: {logins}",
  },
  closed_to_open: {
    en: "Retry opening the record (move {id})",
    ru: "Повторить открытие записи (перенос {id})",
  },
  /** {parts} — weaken_ pieces and “key: before → after”, joined by “; ” */
  weaken: {
    en: "Weaken settings: {parts}",
    ru: "Ослабить настройки: {parts}",
  },
  /** {path} — a setting key */
  weaken_changed: {
    en: "{path}: changed",
    ru: "{path}: изменено",
  },
  /** {before}, {after} — the first characters of the fingerprints */
  weaken_fingerprint: {
    en: "{path}: fingerprint {before} → {after}",
    ru: "{path}: отпечаток {before} → {after}",
  },
});
