// Generated TypeScript representation of the SQL definitions in contracts/schema/ using drizzle-kit 0.31.11.
// The SQL definitions are authoritative.
// ddl-sha256: e9b6b2d5dc9b20bd8fc2fc6185ba4197b2d0e294b6b369633265a9e793b1887d
import { bytea } from "../custom-types";
import { bigint, bigserial, boolean, check, cidr, date, foreignKey, index, inet, integer, jsonb, pgTable, pgView, primaryKey, real, smallint, text, timestamp, unique, uniqueIndex, uuid } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const actionPlanItems = pgTable("action_plan_items", {
	planId: uuid("plan_id").notNull(),
	ord: integer().notNull(),
	recordId: uuid("record_id").notNull(),
	class: text().notNull(),
	spaceId: uuid("space_id").notNull(),
	fingerprint: text().notNull(),
	effect: jsonb().notNull(),
	status: text().default('pending').notNull(),
	reason: text(),
	doneAt: timestamp("done_at", { withTimezone: true, mode: 'string' }),
	appliedVia: text("applied_via"),
}, (table) => [
	check("action_plan_items_applied_via_check", sql`applied_via = ANY (ARRAY['mcp'::text, 'workplace'::text])`),
	check("action_plan_items_class_check", sql`class = ANY (ARRAY['open'::text, 'closed'::text])`),
	check("action_plan_items_effect_check", sql`jsonb_typeof(effect) = 'object'::text`),
	check("action_plan_items_fingerprint_check", sql`fingerprint ~ '^[0-9a-f]{64}$'::text`),
	check("action_plan_items_ord_check", sql`ord >= 0`),
	check("action_plan_items_reason_check", sql`reason = ANY (ARRAY['changed'::text, 'no_rights'::text, 'gone'::text, 'in_progress'::text, 'open_check'::text, 'never_open'::text, 'expired'::text, 'failed'::text, 'archived'::text, 'extended_open'::text, 'derived_wider'::text])`),
	check("action_plan_items_status_check", sql`status = ANY (ARRAY['pending'::text, 'excluded'::text, 'done'::text, 'skipped'::text])`),
	foreignKey({
			columns: [table.planId],
			foreignColumns: [actionPlans.id],
			name: "action_plan_items_plan_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.planId, table.ord], name: "action_plan_items_pkey"}),
	unique("action_plan_items_plan_id_record_id_key").on(table.planId, table.recordId),
]);

export const actionPlans = pgTable("action_plans", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	keyId: uuid("key_id"),
	createdVia: text("created_via").notNull(),
	op: text().notNull(),
	params: jsonb().default({}).notNull(),
	applyVia: text("apply_via").notNull(),
	applyReason: text("apply_reason"),
	status: text().default('pending').notNull(),
	itemsTotal: integer("items_total").notNull(),
	spacesTotal: integer("spaces_total").notNull(),
	cascadeTotal: integer("cascade_total").default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }),
	appliedAt: timestamp("applied_at", { withTimezone: true, mode: 'string' }),
	result: jsonb(),
}, (table) => [
	check("action_plans_apply_reason_check", sql`apply_reason = ANY (ARRAY['over_threshold'::text, 'many_spaces'::text, 'workplace_only_op'::text, 'created_in_workplace'::text, 'script_key'::text, 'preview_key'::text])`),
	check("action_plans_apply_via_check", sql`apply_via = ANY (ARRAY['mcp'::text, 'workplace'::text])`),
	check("action_plans_cascade_total_check", sql`cascade_total >= 0`),
	check("action_plans_created_via_check", sql`created_via = ANY (ARRAY['mcp'::text, 'workplace'::text])`),
	check("action_plans_expiry", sql`expires_at > created_at`),
	check("action_plans_items_total_check", sql`items_total >= 1`),
	check("action_plans_no_query", sql`(NOT (params ?| ARRAY['query'::text, 'query_sha256'::text])) AND (NOT (COALESCE((params -> 'criteria'::text), '{}'::jsonb) ?| ARRAY['query'::text, 'query_sha256'::text]))`),
	check("action_plans_op_check", sql`op = ANY (ARRAY['delete'::text, 'close'::text, 'promote'::text, 'move_space'::text, 'purge'::text, 'correct_bulk'::text, 'open'::text])`),
	check("action_plans_params_check", sql`jsonb_typeof(params) = 'object'::text`),
	check("action_plans_result_check", sql`(result IS NULL) OR (jsonb_typeof(result) = 'object'::text)`),
	check("action_plans_spaces_total_check", sql`spaces_total >= 1`),
	check("action_plans_status_check", sql`status = ANY (ARRAY['pending'::text, 'applying'::text, 'applied'::text, 'partially_applied'::text, 'expired'::text, 'cancelled'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "action_plans_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "action_plans_person_id_fkey"
		}),
	index("action_plans_cleanup_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	index("action_plans_key_pending_idx").using("btree", table.keyId.asc().nullsLast().op("uuid_ops")).where(sql`(status = 'pending'::text)`),
	index("action_plans_person_idx").using("btree", table.personId.asc().nullsLast(), table.createdAt.desc().nullsFirst(), table.id.desc().nullsFirst()),
]);

export const adminAlerts = pgTable("admin_alerts", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	level: text().notNull(),
	code: text().notNull(),
	summary: text().notNull(),
	details: jsonb().default({}).notNull(),
	dedupeKey: text("dedupe_key"),
	mailedAt: timestamp("mailed_at", { withTimezone: true, mode: 'string' }),
	digestAt: timestamp("digest_at", { withTimezone: true, mode: 'string' }),
	ackedBy: uuid("acked_by"),
	ackedAt: timestamp("acked_at", { withTimezone: true, mode: 'string' }),
	subject: text(),
	count: integer().default(1).notNull(),
	status: text().default('open').notNull(),
	firstAt: timestamp("first_at", { withTimezone: true, mode: 'string' }).notNull(),
	lastAt: timestamp("last_at", { withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	check("admin_alerts_acked_check", sql`(status <> 'acked'::text) OR (acked_at IS NOT NULL)`),
	check("admin_alerts_count_check", sql`count >= 1`),
	check("admin_alerts_level_check", sql`level = ANY (ARRAY['high'::text, 'medium'::text, 'page'::text, 'metric'::text])`),
	check("admin_alerts_status_check", sql`status = ANY (ARRAY['open'::text, 'acked'::text, 'closed'::text])`),
	check("admin_alerts_subject_check", sql`(char_length(subject) >= 1) AND (char_length(subject) <= 128)`),
	check("admin_alerts_summary_check", sql`char_length(summary) <= 300`),
	index("admin_alerts_at_idx").using("btree", table.instanceId.asc().nullsLast(), table.at.asc().nullsLast()),
	uniqueIndex("admin_alerts_dedupe_idx").using("btree", table.instanceId.asc().nullsLast(), table.dedupeKey.asc().nullsLast()).where(sql`(dedupe_key IS NOT NULL)`),
	uniqueIndex("admin_alerts_open_subject_idx").using("btree", table.instanceId.asc().nullsLast(), table.code.asc().nullsLast(), table.subject.asc().nullsLast()).where(sql`((status = 'open'::text) AND (subject IS NOT NULL))`),
]);

export const adminApprovals = pgTable("admin_approvals", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	action: text().notNull(),
	summary: text().notNull(),
	method: text().notNull(),
	path: text().notNull(),
	payloadHash: bytea("payload_hash").notNull(),
	bodyEnc: bytea("body_enc"),
	keyVersion: smallint("key_version").default(1).notNull(),
	requestedBy: uuid("requested_by"),
	requestedLocal: text("requested_local"),
	requestedSession: uuid("requested_session").notNull(),
	requestedAt: timestamp("requested_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	decidedBy: uuid("decided_by"),
	decidedRole: text("decided_role"),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
	decision: text(),
	executedAt: timestamp("executed_at", { withTimezone: true, mode: 'string' }),
	executedStatus: integer("executed_status"),
	cancelledAt: timestamp("cancelled_at", { withTimezone: true, mode: 'string' }),
	subjectHash: bytea("subject_hash"),
	consumedAt: timestamp("consumed_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("admin_approvals_decided_by_check", sql`(decision IS NULL) OR (decided_by IS NOT NULL) OR (decision = 'basic_auto'::text)`),
	check("admin_approvals_decided_role_check", sql`decided_role = ANY (ARRAY['memory_admin'::text, 'security_auditor'::text])`),
	check("admin_approvals_decision_check", sql`decision = ANY (ARRAY['approved'::text, 'rejected'::text, 'basic_auto'::text])`),
	check("admin_approvals_executed_check", sql`(executed_at IS NULL) OR (decision = ANY (ARRAY['approved'::text, 'basic_auto'::text]))`),
	check("admin_approvals_other_signer_check", sql`(decided_by IS NULL) OR (requested_by IS NULL) OR (decided_by <> requested_by)`),
	check("admin_approvals_requested_by_check", sql`(requested_by IS NOT NULL) OR (cancelled_at IS NOT NULL)`),
	check("admin_approvals_summary_check", sql`char_length(summary) <= 300`),
	index("admin_approvals_pending_idx").using("btree", table.instanceId.asc().nullsLast(), table.requestedAt.asc().nullsLast()).where(sql`((decision IS NULL) AND (cancelled_at IS NULL))`),
]);

export const adminSessions = pgTable("admin_sessions", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	tokenHash: bytea("token_hash").notNull(),
	personId: uuid("person_id"),
	localLogin: text("local_login"),
	role: text().notNull(),
	authMethod: text("auth_method").notNull(),
	ip: inet().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	uvAt: timestamp("uv_at", { withTimezone: true, mode: 'string' }),
	parentSessionId: uuid("parent_session_id"),
	breakglassWindowId: uuid("breakglass_window_id"),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	revokedReason: text("revoked_reason"),
	secondFactor: text("second_factor"),
}, (table) => [
	check("admin_sessions_auth_method_check", sql`auth_method = ANY (ARRAY['sso'::text, 'sso_webauthn'::text, 'sso_breakglass'::text, 'local'::text, 'local_breakglass'::text, 'tool'::text])`),
	check("admin_sessions_expires_check", sql`expires_at > created_at`),
	check("admin_sessions_revoked_reason_check", sql`revoked_reason = ANY (ARRAY['logout'::text, 'logout_all'::text, 'admin_disabled'::text, 'expired_idle'::text, 'ip_changed'::text, 'role_lost'::text, 'breakglass_closed'::text, 'incident'::text, 'parent_revoked'::text, 'anchors'::text, 'security_mode'::text])`),
	check("admin_sessions_role_check", sql`role = ANY (ARRAY['memory_admin'::text, 'security_auditor'::text])`),
	check("admin_sessions_second_factor_check", sql`second_factor = ANY (ARRAY['totp'::text, 'recovery'::text])`),
	check("admin_sessions_who_check", sql`(person_id IS NOT NULL) OR (local_login IS NOT NULL)`),
	index("admin_sessions_parent_idx").using("btree", table.parentSessionId.asc().nullsLast().op("uuid_ops")).where(sql`(parent_session_id IS NOT NULL)`),
	index("admin_sessions_person_live_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(revoked_at IS NULL)`),
	unique("admin_sessions_token_hash_key").on(table.tokenHash),
]);

export const adminTotp = pgTable("admin_totp", {
	login: text().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	secretEnc: jsonb("secret_enc").notNull(),
	status: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	lastStep: bigint("last_step", { mode: "number" }),
	pendingExpiresAt: timestamp("pending_expires_at", { withTimezone: true, mode: 'string' }),
	activatedAt: timestamp("activated_at", { withTimezone: true, mode: 'string' }),
	recoveryHashes: text("recovery_hashes").array().default([""]).notNull(),
	badCodes: integer("bad_codes").default(0).notNull(),
	lockedUntil: timestamp("locked_until", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("admin_totp_bad_codes_check", sql`bad_codes >= 0`),
	check("admin_totp_secret_enc_check", sql`jsonb_typeof(secret_enc) = 'object'::text`),
	check("admin_totp_status_check", sql`status = ANY (ARRAY['pending'::text, 'active'::text])`),
	foreignKey({
			columns: [table.login],
			foreignColumns: [adminUsers.login],
			name: "admin_totp_login_fkey"
		}).onDelete("cascade"),
]);

export const adminUsers = pgTable("admin_users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	login: text().notNull(),
	passwordHash: text("password_hash").notNull(),
	personId: uuid("person_id"),
	instanceId: text("instance_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastLoginAt: timestamp("last_login_at", { withTimezone: true, mode: 'string' }),
	sessionsRevokedAt: timestamp("sessions_revoked_at", { withTimezone: true, mode: 'string' }),
	disabledAt: timestamp("disabled_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "admin_users_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "admin_users_person_id_fkey"
		}),
	unique("admin_users_login_key").on(table.login),
]);

export const adminWebauthnCredentials = pgTable("admin_webauthn_credentials", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	credentialId: bytea("credential_id").notNull(),
	publicKey: bytea("public_key").notNull(),
	alg: integer().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	signCount: bigint("sign_count", { mode: "number" }).default(0).notNull(),
	userHandle: bytea("user_handle").notNull(),
	transports: text().array().default([""]).notNull(),
	aaguid: bytea("aaguid"),
	backupEligible: boolean("backup_eligible"),
	label: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	createdSessionId: uuid("created_session_id"),
	lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }),
	disabledAt: timestamp("disabled_at", { withTimezone: true, mode: 'string' }),
	disabledBy: uuid("disabled_by"),
	disabledReason: text("disabled_reason"),
}, (table) => [
	check("admin_webauthn_credentials_alg_check", sql`alg = ANY (ARRAY['-7'::integer, '-8'::integer, '-257'::integer])`),
	check("admin_webauthn_credentials_disabled_reason_check", sql`disabled_reason = ANY (ARRAY['owner'::text, 'admin'::text, 'clone'::text, 'breakglass'::text, 'person_inactive'::text])`),
	check("admin_webauthn_label_check", sql`char_length(label) <= 60`),
	index("admin_webauthn_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(disabled_at IS NULL)`),
	unique("admin_webauthn_credential_uniq").on(table.instanceId, table.credentialId),
]);

export const agentOauthCodes = pgTable("agent_oauth_codes", {
	codeHash: bytea("code_hash").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	grantId: uuid("grant_id").notNull(),
	personId: uuid("person_id").notNull(),
	sessionId: uuid("session_id").notNull(),
	clientId: text("client_id").notNull(),
	clientSource: text("client_source").notNull(),
	clientKind: text("client_kind").notNull(),
	clientLabel: text("client_label").notNull(),
	redirectUri: text("redirect_uri").notNull(),
	codeChallenge: text("code_challenge").notNull(),
	resource: text().notNull(),
	consentVersion: smallint("consent_version").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
	connectionId: uuid("connection_id"),
	policyPrint: bytea("policy_print").notNull(),
}, (table) => [
	check("agent_oauth_codes_client_id_check", sql`(char_length(client_id) >= 1) AND (char_length(client_id) <= 255)`),
	check("agent_oauth_codes_client_label_check", sql`(char_length(client_label) >= 1) AND (char_length(client_label) <= 120)`),
	check("agent_oauth_codes_client_source_check", sql`client_source = ANY (ARRAY['registry'::text, 'cimd'::text, 'dcr'::text])`),
	check("agent_oauth_codes_code_challenge_check", sql`code_challenge ~ '^[A-Za-z0-9_-]{43}$'::text`),
	check("agent_oauth_codes_code_hash_check", sql`octet_length(code_hash) = 32`),
	check("agent_oauth_codes_policy_print_check", sql`octet_length(policy_print) = 32`),
	check("agent_oauth_codes_redirect_uri_check", sql`(char_length(redirect_uri) >= 1) AND (char_length(redirect_uri) <= 2048)`),
	index("agent_oauth_codes_expires_idx").using("btree", table.instanceId.asc().nullsLast(), table.expiresAt.asc().nullsLast()),
	index("agent_oauth_codes_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
]);

export const agentOauthDcrClients = pgTable("agent_oauth_dcr_clients", {
	clientId: text("client_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	clientName: text("client_name"),
	redirectUris: jsonb("redirect_uris").notNull(),
	softwareId: text("software_id"),
	softwareVersion: text("software_version"),
	createdIpPrefix: text("created_ip_prefix"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastAuthorizeAt: timestamp("last_authorize_at", { withTimezone: true, mode: 'string' }),
	firstUsedAt: timestamp("first_used_at", { withTimezone: true, mode: 'string' }),
	lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	trustedEgress: boolean("trusted_egress").default(false).notNull(),
}, (table) => [
	check("agent_oauth_dcr_clients_client_id_check", sql`client_id ~ '^dcr_[a-z2-7]{26}$'::text`),
	check("agent_oauth_dcr_clients_client_name_check", sql`(client_name IS NULL) OR (char_length(client_name) <= 100)`),
	check("agent_oauth_dcr_clients_created_ip_prefix_check", sql`(created_ip_prefix IS NULL) OR (char_length(created_ip_prefix) <= 64)`),
	check("agent_oauth_dcr_clients_redirect_uris_check", sql`(jsonb_typeof(redirect_uris) = 'array'::text) AND ((jsonb_array_length(redirect_uris) >= 1) AND (jsonb_array_length(redirect_uris) <= 10))`),
	check("agent_oauth_dcr_clients_software_id_check", sql`(software_id IS NULL) OR (char_length(software_id) <= 255)`),
	check("agent_oauth_dcr_clients_software_version_check", sql`(software_version IS NULL) OR (char_length(software_version) <= 255)`),
	index("agent_oauth_dcr_clients_created_idx").using("btree", table.instanceId.asc().nullsLast(), table.createdAt.asc().nullsLast()),
	index("agent_oauth_dcr_clients_net_idx").using("btree", table.instanceId.asc().nullsLast(), table.createdIpPrefix.asc().nullsLast(), table.createdAt.asc().nullsLast()),
]);

export const agentOauthTokens = pgTable("agent_oauth_tokens", {
	tokenHash: bytea("token_hash").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	connectionId: uuid("connection_id").notNull(),
	generation: integer().default(1).notNull(),
	kRtKid: smallint("k_rt_kid"),
	rotatedAt: timestamp("rotated_at", { withTimezone: true, mode: 'string' }),
	successorHash: bytea("successor_hash"),
	replays: smallint().default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	check("agent_oauth_tokens_generation_check", sql`generation >= 1`),
	check("agent_oauth_tokens_k_rt_kid_check", sql`(k_rt_kid IS NULL) OR (k_rt_kid >= 1)`),
	check("agent_oauth_tokens_kind_check", sql`kind = ANY (ARRAY['at'::text, 'rt'::text])`),
	check("agent_oauth_tokens_replays_check", sql`(replays >= 0) AND (replays <= 5)`),
	check("agent_oauth_tokens_rotation_check", sql`(rotated_at IS NULL) = (successor_hash IS NULL)`),
	check("agent_oauth_tokens_rt_check", sql`(kind = 'rt'::text) OR ((rotated_at IS NULL) AND (successor_hash IS NULL) AND (k_rt_kid IS NULL))`),
	check("agent_oauth_tokens_successor_hash_check", sql`(successor_hash IS NULL) OR (octet_length(successor_hash) = 32)`),
	check("agent_oauth_tokens_token_hash_check", sql`octet_length(token_hash) = 32`),
	index("agent_oauth_tokens_connection_idx").using("btree", table.connectionId.asc().nullsLast().op("uuid_ops")),
	index("agent_oauth_tokens_expires_idx").using("btree", table.instanceId.asc().nullsLast(), table.expiresAt.asc().nullsLast()),
]);

export const agentOauthTx = pgTable("agent_oauth_tx", {
	id: text().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	cookieHash: bytea("cookie_hash").notNull(),
	csrf: bytea("csrf").notNull(),
	clientId: text("client_id").notNull(),
	clientSource: text("client_source").notNull(),
	clientKind: text("client_kind").notNull(),
	clientTitle: text("client_title").notNull(),
	clientName: text("client_name"),
	clientKnown: boolean("client_known").notNull(),
	redirectUri: text("redirect_uri").notNull(),
	redirectMode: text("redirect_mode").notNull(),
	state: text(),
	codeChallenge: text("code_challenge").notNull(),
	resource: text().notNull(),
	promptLogin: boolean("prompt_login").default(false).notNull(),
	ipNet: text("ip_net"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	personId: uuid("person_id"),
	sessionId: uuid("session_id"),
	claimedAt: timestamp("claimed_at", { withTimezone: true, mode: 'string' }),
	decision: text(),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
	continueHash: bytea("continue_hash"),
	consentVersion: smallint("consent_version"),
	policyPrint: bytea("policy_print").notNull(),
}, (table) => [
	check("agent_oauth_tx_claim_check", sql`(person_id IS NULL) = (session_id IS NULL)`),
	check("agent_oauth_tx_client_id_check", sql`(char_length(client_id) >= 1) AND (char_length(client_id) <= 255)`),
	check("agent_oauth_tx_client_name_check", sql`(client_name IS NULL) OR (char_length(client_name) <= 100)`),
	check("agent_oauth_tx_client_source_check", sql`client_source = ANY (ARRAY['registry'::text, 'cimd'::text, 'dcr'::text])`),
	check("agent_oauth_tx_client_title_check", sql`(char_length(client_title) >= 1) AND (char_length(client_title) <= 120)`),
	check("agent_oauth_tx_code_challenge_check", sql`code_challenge ~ '^[A-Za-z0-9_-]{43}$'::text`),
	check("agent_oauth_tx_continue_hash_check", sql`(continue_hash IS NULL) OR (octet_length(continue_hash) = 32)`),
	check("agent_oauth_tx_cookie_hash_check", sql`octet_length(cookie_hash) = 32`),
	check("agent_oauth_tx_csrf_check", sql`octet_length(csrf) = 32`),
	check("agent_oauth_tx_decision_check", sql`decision = ANY (ARRAY['allow'::text, 'deny'::text])`),
	check("agent_oauth_tx_decision_set_check", sql`((decision IS NULL) = (continue_hash IS NULL)) AND ((decision IS NULL) = (person_id IS NULL))`),
	check("agent_oauth_tx_id_check", sql`id ~ '^[A-Za-z0-9_-]{43}$'::text`),
	check("agent_oauth_tx_ip_net_check", sql`(ip_net IS NULL) OR (char_length(ip_net) <= 64)`),
	check("agent_oauth_tx_policy_print_check", sql`octet_length(policy_print) = 32`),
	check("agent_oauth_tx_redirect_mode_check", sql`redirect_mode = ANY (ARRAY['redirect'::text, 'link'::text, 'custom'::text])`),
	check("agent_oauth_tx_redirect_uri_check", sql`(char_length(redirect_uri) >= 1) AND (char_length(redirect_uri) <= 2048)`),
	check("agent_oauth_tx_resource_check", sql`(char_length(resource) >= 1) AND (char_length(resource) <= 2048)`),
	check("agent_oauth_tx_state_check", sql`(state IS NULL) OR (char_length(state) <= 2048)`),
	index("agent_oauth_tx_expires_idx").using("btree", table.instanceId.asc().nullsLast(), table.expiresAt.asc().nullsLast()),
	index("agent_oauth_tx_net_idx").using("btree", table.instanceId.asc().nullsLast(), table.ipNet.asc().nullsLast()),
	index("agent_oauth_tx_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(person_id IS NOT NULL)`),
]);

export const agentPasswords = pgTable("agent_passwords", {
	personId: uuid("person_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	verifier: text().notNull(),
	sealed: jsonb().notNull(),
	sealedKid: text("sealed_kid").notNull(),
	version: integer().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	rotatedAt: timestamp("rotated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("agent_passwords_sealed_check", sql`CHECK (
CASE
    WHEN (jsonb_typeof(sealed) = 'object'::text) THEN COALESCE(((jsonb_typeof((sealed -> 'ct'::text)) = 'string'::text) AND (jsonb_typeof((sealed -> 'iv'::text)) = 'string'::text) AND (((sealed - 'ct'::text) - 'iv'::text) = '{}'::jsonb) AND (octet_length((sealed)::text) <= 512)), false)
    ELSE false
END)`),
	check("agent_passwords_sealed_kid_check", sql`sealed_kid ~ '^(app-v1|cred-[0-9]{1,6})$'::text`),
	check("agent_passwords_verifier_check", sql`verifier ~ '^[0-9a-f]{64}$'::text`),
	check("agent_passwords_version_check", sql`version >= 1`),
]);

export const agentVerifierReads = pgTable("agent_verifier_reads", {
	instanceId: text("instance_id").notNull(),
	day: date().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	reads: bigint({ mode: "number" }).default(0).notNull(),
}, (table) => [
	check("agent_verifier_reads_reads_check", sql`reads >= 0`),
	primaryKey({ columns: [table.instanceId, table.day], name: "agent_verifier_reads_pkey"}),
]);

export const alertFeedCursor = pgTable("alert_feed_cursor", {
	instanceId: text("instance_id").primaryKey().notNull(),
	afterReceivedAt: timestamp("after_received_at", { withTimezone: true, mode: 'string' }),
	afterId: uuid("after_id"),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	detectors: jsonb().default({}).notNull(),
}, (table) => [
	check("alert_feed_cursor_detectors_check", sql`(jsonb_typeof(detectors) = 'object'::text) AND (octet_length((detectors)::text) <= 16384)`),
	check("alert_feed_cursor_pair_check", sql`(after_received_at IS NULL) = (after_id IS NULL)`),
]);

export const anchorsApplied = pgTable("anchors_applied", {
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	serial: bigint({ mode: "number" }).notNull(),
	sha256: bytea("sha256").notNull(),
	signers: text().array().notNull(),
	appliedAt: timestamp("applied_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	appliedVia: text("applied_via").notNull(),
	mfaModeMin: text("mfa_mode_min"),
	passwordSource: text("password_source"),
	securityModeMin: text("security_mode_min"),
	retireTarget: text("retire_target"),
}, (table) => [
	check("anchors_applied_applied_via_check", sql`applied_via = ANY (ARRAY['start'::text, 'sighup'::text, 'cli'::text])`),
	check("anchors_applied_kind_check", sql`kind = ANY (ARRAY['edge'::text, 'inner'::text])`),
	check("anchors_applied_mfa_mode_min_check", sql`mfa_mode_min = ANY (ARRAY['off'::text, 'optional'::text, 'required'::text])`),
	check("anchors_applied_password_source_check", sql`password_source = ANY (ARRAY['directory'::text, 'agents'::text])`),
	check("anchors_applied_password_source_kind_check", sql`(password_source IS NULL) OR (kind = 'edge'::text)`),
	check("anchors_applied_retire_floor_check", sql`(retire_target IS NULL) OR (security_mode_min IS DISTINCT FROM 'advanced'::text)`),
	check("anchors_applied_retire_target_check", sql`retire_target = 'basic'::text`),
	check("anchors_applied_security_mode_min_check", sql`security_mode_min = ANY (ARRAY['basic'::text, 'advanced'::text])`),
	primaryKey({ columns: [table.instanceId, table.kind, table.serial], name: "anchors_applied_pkey"}),
]);

export const anchorsInnerConfirmations = pgTable("anchors_inner_confirmations", {
	instanceId: text("instance_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	serial: bigint({ mode: "number" }).notNull(),
	sha256: bytea("sha256").notNull(),
	securityModeMin: text("security_mode_min"),
	retireTarget: text("retire_target"),
	rowAppliedAt: timestamp("row_applied_at", { withTimezone: true, mode: 'string' }).notNull(),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	primaryKey({ columns: [table.instanceId, table.serial], name: "anchors_inner_confirmations_pkey"}),
]);

export const apiKeys = pgTable("api_keys", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	keyPrefix: text("key_prefix").notNull(),
	keyHash: bytea("key_hash"),
	principalType: text("principal_type").notNull(),
	principalId: uuid("principal_id"),
	kind: text().notNull(),
	tier: text().notNull(),
	instanceId: text("instance_id").notNull(),
	opsOverride: text("ops_override").array(),
	clientLabel: text("client_label"),
	clientKind: text("client_kind"),
	basis: text(),
	preview: boolean().default(false).notNull(),
	netCidrs: cidr("net_cidrs").array(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }),
	lastUsedIp: inet("last_used_ip"),
	pausedUntil: timestamp("paused_until", { withTimezone: true, mode: 'string' }),
	openWrite: boolean("open_write").default(false).notNull(),
	authMethod: text("auth_method").default('api_key').notNull(),
}, (table) => [
	check("api_keys_auth_method_check", sql`auth_method = ANY (ARRAY['api_key'::text, 'oauth'::text])`),
	check("api_keys_check", sql`(principal_type = 'system'::text) = (principal_id IS NULL)`),
	check("api_keys_check1", sql`(kind <> 'personal'::text) OR (tier = 'T2'::text)`),
	check("api_keys_check2", sql`(kind <> 'extended'::text) OR (principal_type = 'person'::text)`),
	check("api_keys_check3", sql`(kind <> 'service'::text) OR (principal_type = 'service'::text)`),
	check("api_keys_client_kind_check", sql`client_kind = ANY (ARRAY['claude_code'::text, 'codex'::text, 'cursor'::text, 'cloud_other'::text, 'script'::text, 'vscode'::text, 'local_other'::text, 'claude_desktop'::text, 'chatgpt'::text])`),
	check("api_keys_client_kind_person", sql`(client_kind IS NULL) OR (principal_type = 'person'::text)`),
	check("api_keys_kind_check", sql`kind = ANY (ARRAY['personal'::text, 'service'::text, 'extended'::text, 'system'::text])`),
	check("api_keys_oauth_grant_check", sql`((auth_method = 'api_key'::text) AND (key_hash IS NOT NULL)) OR ((auth_method = 'oauth'::text) AND (key_hash IS NULL) AND (principal_type = 'person'::text) AND (principal_id IS NOT NULL) AND (kind = 'personal'::text) AND (tier = 'T2'::text) AND (NOT preview) AND (key_prefix = 'oauth'::text) AND (client_kind IS NOT NULL) AND (client_kind <> 'script'::text) AND (expires_at IS NOT NULL) AND (expires_at > created_at) AND (expires_at <= (created_at + '90 days'::interval)))`),
	check("api_keys_open_write_extended", sql`(NOT open_write) OR (kind = 'extended'::text)`),
	check("api_keys_principal_type_check", sql`principal_type = ANY (ARRAY['person'::text, 'service'::text, 'system'::text])`),
	check("api_keys_tier_check", sql`tier = ANY (ARRAY['T0'::text, 'T1'::text, 'T2'::text])`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [people.id],
			name: "api_keys_created_by_fkey"
		}),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "api_keys_instance_id_fkey"
		}),
	index("api_keys_prefix_idx").using("btree", table.keyPrefix.asc().nullsLast().op("text_ops")).where(sql`(revoked_at IS NULL)`),
	index("api_keys_principal_idx").using("btree", table.principalType.asc().nullsLast(), table.principalId.asc().nullsLast()),
	unique("api_keys_key_hash_key").on(table.keyHash),
]);

export const auditOutbox = pgTable("audit_outbox", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	source: text().notNull(),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	payload: jsonb().notNull(),
	replayAt: timestamp("replay_at", { withTimezone: true, mode: 'string' }),
	rejectedAt: timestamp("rejected_at", { withTimezone: true, mode: 'string' }),
	rejectCode: text("reject_code"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("audit_outbox_payload_check", sql`jsonb_typeof(payload) = 'object'::text`),
	check("audit_outbox_reject_code_check", sql`reject_code ~ '^[a-z0-9_]{1,32}$'::text`),
	check("audit_outbox_source_check", sql`source = ANY (ARRAY['gateway'::text, 'workers'::text])`),
	index("audit_outbox_pending_idx").using("btree", table.instanceId.asc().nullsLast(), table.createdAt.asc().nullsLast(), table.id.asc().nullsLast()).where(sql`(rejected_at IS NULL)`),
]);

export const auditShipSent = pgTable("audit_ship_sent", {
	instanceId: text("instance_id").notNull(),
	sink: text().notNull(),
	day: date().notNull(),
	id: uuid().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	seq: bigint({ mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.instanceId, table.sink],
			foreignColumns: [auditShipState.instanceId, auditShipState.sink],
			name: "audit_ship_sent_state_fk"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.instanceId, table.sink, table.day, table.id], name: "audit_ship_sent_pkey"}),
]);

export const auditShipState = pgTable("audit_ship_state", {
	instanceId: text("instance_id").notNull(),
	sink: text().notNull(),
	cursorAt: timestamp("cursor_at", { withTimezone: true, mode: 'string' }),
	cursorId: uuid("cursor_id"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	seq: bigint({ mode: "number" }).default(0).notNull(),
	chainHash: bytea("chain_hash"),
	lastOkAt: timestamp("last_ok_at", { withTimezone: true, mode: 'string' }),
	lastErrorCode: text("last_error_code"),
	lastErrorAt: timestamp("last_error_at", { withTimezone: true, mode: 'string' }),
	reconciledDay: date("reconciled_day"),
	startAt: timestamp("start_at", { withTimezone: true, mode: 'string' }),
	startId: uuid("start_id"),
	historyRequestedAt: timestamp("history_requested_at", { withTimezone: true, mode: 'string' }),
	historyPerHour: integer("history_per_hour"),
	historyCursorAt: timestamp("history_cursor_at", { withTimezone: true, mode: 'string' }),
	historyCursorId: uuid("history_cursor_id"),
	historyHourAt: timestamp("history_hour_at", { withTimezone: true, mode: 'string' }),
	historyHourSent: integer("history_hour_sent").default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	historySent: bigint("history_sent", { mode: "number" }).default(0).notNull(),
	historyDoneAt: timestamp("history_done_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("audit_ship_state_history_rate_check", sql`(history_per_hour >= 100) AND (history_per_hour <= 100000)`),
	check("audit_ship_state_sink_check", sql`sink = ANY (ARRAY['file'::text, 'syslog_tls'::text])`),
	primaryKey({ columns: [table.instanceId, table.sink], name: "audit_ship_state_pkey"}),
]);

export const auditSpool = pgTable("audit_spool", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	source: text().notNull(),
	eventType: text("event_type").notNull(),
	details: jsonb().default({}).notNull(),
	rejectedAt: timestamp("rejected_at", { withTimezone: true, mode: 'string' }),
	rejectCode: text("reject_code"),
}, (table) => [
	check("audit_spool_details_check", sql`(jsonb_typeof(details) = 'object'::text) AND (octet_length((details)::text) <= 8192)`),
	check("audit_spool_event_type_check", sql`(length(event_type) >= 1) AND (length(event_type) <= 64)`),
	check("audit_spool_reject_code_check", sql`reject_code ~ '^[a-z0-9_]{1,32}$'::text`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "audit_spool_instance_id_fkey"
		}),
	index("audit_spool_at_idx").using("btree", table.at.asc().nullsLast().op("timestamptz_ops")),
	index("audit_spool_pending_idx").using("btree", table.instanceId.asc().nullsLast(), table.id.asc().nullsLast()).where(sql`(rejected_at IS NULL)`),
]);

export const auditSpoolTypes = pgTable("audit_spool_types", {
	source: text().notNull(),
	eventType: text("event_type").notNull(),
}, (table) => [
	primaryKey({ columns: [table.source, table.eventType], name: "audit_spool_types_pkey"}),
]);

export const authBudget = pgTable("auth_budget", {
	accountGuid: uuid("account_guid").notNull(),
	kind: text().notNull(),
	runFailures: integer("run_failures").default(0).notNull(),
	runLastAt: timestamp("run_last_at", { withTimezone: true, mode: 'string' }),
	day: date().default(sql`CURRENT_DATE`).notNull(),
	dayFailures: integer("day_failures").default(0).notNull(),
	lockedUntil: timestamp("locked_until", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("auth_budget_day_failures_check", sql`day_failures >= 0`),
	check("auth_budget_kind_check", sql`kind = ANY (ARRAY['password'::text, 'code'::text])`),
	check("auth_budget_run_failures_check", sql`run_failures >= 0`),
	index("auth_budget_recent_idx").using("btree", table.runLastAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(kind = 'password'::text)`),
	primaryKey({ columns: [table.accountGuid, table.kind], name: "auth_budget_pkey"}),
]);

export const authLinks = pgTable("auth_links", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	tokenHash: bytea("token_hash").notNull(),
	personId: uuid("person_id"),
	issuedBy: uuid("issued_by"),
	issuedAt: timestamp("issued_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	providerId: text("provider_id"),
	subject: text(),
	address: text(),
}, (table) => [
	check("auth_links_confirm_fields_check", sql`(kind = 'confirm'::text) OR ((provider_id IS NULL) AND (subject IS NULL))`),
	check("auth_links_expiry_check", sql`expires_at > issued_at`),
	check("auth_links_kind_check", sql`kind = ANY (ARRAY['invite'::text, 'reset'::text, 'magic'::text, 'confirm'::text])`),
	check("auth_links_token_hash_check", sql`octet_length(token_hash) = 32`),
	index("auth_links_expires_idx").using("btree", table.instanceId.asc().nullsLast(), table.expiresAt.asc().nullsLast()),
	index("auth_links_person_idx").using("btree", table.instanceId.asc().nullsLast(), table.personId.asc().nullsLast()).where(sql`(person_id IS NOT NULL)`),
	unique("auth_links_token_hash_key").on(table.tokenHash),
	uniqueIndex("auth_links_one_live_key").using("btree", table.instanceId.asc().nullsLast(), table.personId.asc().nullsLast()).where(sql`((kind = ANY (ARRAY['invite'::text, 'reset'::text])) AND (used_at IS NULL) AND (revoked_at IS NULL))`),
]);

export const authPause = pgTable("auth_pause", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	until: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	reason: text().notNull(),
	by: text().notNull(),
	liftedAt: timestamp("lifted_at", { withTimezone: true, mode: 'string' }),
	liftedBy: text("lifted_by"),
}, (table) => [
	check("auth_pause_by_check", sql`(char_length(by) >= 1) AND (char_length(by) <= 300)`),
	check("auth_pause_lifted", sql`(lifted_at IS NULL) = (lifted_by IS NULL)`),
	check("auth_pause_lifted_by_check", sql`(char_length(lifted_by) >= 1) AND (char_length(lifted_by) <= 300)`),
	check("auth_pause_reason_check", sql`reason = ANY (ARRAY['spray'::text, 'manual'::text, 'kill'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "auth_pause_instance_id_fkey"
		}),
	index("auth_pause_live_idx").using("btree", table.instanceId.asc().nullsLast(), table.until.asc().nullsLast()).where(sql`(lifted_at IS NULL)`),
]);

export const breakglassAttempts = pgTable("breakglass_attempts", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	ok: boolean().notNull(),
	sshFrom: inet("ssh_from"),
});

export const breakglassWindows = pgTable("breakglass_windows", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	openedAt: timestamp("opened_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	reasonCode: text("reason_code").notNull(),
	sshFrom: inet("ssh_from"),
	closedAt: timestamp("closed_at", { withTimezone: true, mode: 'string' }),
	closedVia: text("closed_via"),
}, (table) => [
	check("breakglass_windows_closed_via_check", sql`closed_via = ANY (ARRAY['expired'::text, 'cli'::text, 'admin'::text])`),
	check("breakglass_windows_expires_check", sql`expires_at > opened_at`),
	check("breakglass_windows_reason_code_check", sql`reason_code = ANY (ARRAY['keys_lost'::text, 'sso_down'::text, 'directory_down'::text, 'incident'::text, 'drill'::text])`),
]);

export const classMoves = pgTable("class_moves", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	recordId: uuid("record_id").notNull(),
	fromClass: text("from_class").notNull(),
	toClass: text("to_class").notNull(),
	requestedBy: uuid("requested_by").notNull(),
	requestedAt: timestamp("requested_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	via: text().default('person').notNull(),
	status: text().default('pending').notNull(),
	error: text(),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
	acceptedRules: text("accepted_rules").array(),
	confirmation: text(),
	acceptedPrint: text("accepted_print"),
	acceptedAud: text("accepted_aud"),
	acceptedSpaceId: uuid("accepted_space_id"),
	acceptedScope: text("accepted_scope"),
	textOnly: boolean("text_only").default(false).notNull(),
}, (table) => [
	check("class_moves_accepted_check", sql`(accepted_rules IS NULL) OR ((from_class = 'closed'::text) AND (to_class = 'open'::text) AND (confirmation IS NOT NULL) AND ((cardinality(accepted_rules) >= 1) AND (cardinality(accepted_rules) <= 64)) AND (NOT ('nda'::text = ANY (accepted_rules))))`),
	check("class_moves_accepted_scope_check", sql`(accepted_scope IS NULL) OR (accepted_scope = ANY (ARRAY['solo'::text, 'shared'::text]))`),
	check("class_moves_accepted_whitelist", sql`(accepted_rules IS NULL) OR (accepted_rules <@ ARRAY['phone'::text, 'email_near_name'::text, 'inn'::text, 'passport'::text, 'snils'::text, 'card'::text, 'amount'::text, 'contract_number'::text, 'phone_intl'::text, 'date_of_birth'::text, 'bank_account'::text, 'national_id'::text])`),
	check("class_moves_check", sql`from_class <> to_class`),
	check("class_moves_confirmation_check", sql`(confirmation IS NULL) OR (confirmation = ANY (ARRAY['human_workplace'::text, 'agent_relayed'::text]))`),
	check("class_moves_consent_check", sql`(confirmation IS DISTINCT FROM 'human_workplace'::text) OR ((accepted_rules IS NULL) AND (NOT text_only)) OR ((accepted_print IS NOT NULL) AND (accepted_aud IS NOT NULL) AND (accepted_space_id IS NOT NULL) AND (accepted_scope IS NOT NULL))`),
	check("class_moves_from_class_check", sql`from_class = ANY (ARRAY['open'::text, 'closed'::text])`),
	check("class_moves_shared_pii_check", sql`(accepted_scope IS DISTINCT FROM 'shared'::text) OR (accepted_rules IS NULL) OR (NOT (accepted_rules && ARRAY['passport'::text, 'snils'::text, 'card'::text, 'bank_account'::text, 'national_id'::text]))`),
	check("class_moves_status_check", sql`status = ANY (ARRAY['pending'::text, 'copying'::text, 'verifying'::text, 'done'::text, 'failed'::text])`),
	check("class_moves_text_only_check", sql`(NOT text_only) OR ((from_class = 'closed'::text) AND (to_class = 'open'::text) AND (confirmation = 'human_workplace'::text) AND (accepted_print IS NOT NULL))`),
	check("class_moves_to_class_check", sql`to_class = ANY (ARRAY['open'::text, 'closed'::text])`),
	foreignKey({
			columns: [table.requestedBy],
			foreignColumns: [people.id],
			name: "class_moves_requested_by_fkey"
		}),
	index("class_moves_pending_idx").using("btree", table.status.asc().nullsLast().op("text_ops")).where(sql`(status = ANY (ARRAY['pending'::text, 'copying'::text, 'verifying'::text]))`),
	index("class_moves_record_requested_idx").using("btree", table.recordId.asc().nullsLast(), table.requestedAt.desc().nullsFirst(), table.id.desc().nullsFirst()),
]);

export const connectionNetworks = pgTable("connection_networks", {
	instanceId: text("instance_id").notNull(),
	connectionId: uuid("connection_id").notNull(),
	prefix16: cidr().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	asn: bigint({ mode: "number" }),
	country: text(),
	firstSeen: timestamp("first_seen", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastSeen: timestamp("last_seen", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	alertedAt: timestamp("alerted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("connection_networks_asn_check", sql`(asn >= 0) AND (asn <= '4294967295'::bigint)`),
	check("connection_networks_country_check", sql`country ~ '^[A-Z]{2}$'::text`),
	check("connection_networks_prefix_check", sql`((family((prefix16)::inet) = 4) AND (masklen((prefix16)::inet) = 16)) OR ((family((prefix16)::inet) = 6) AND (masklen((prefix16)::inet) = 32))`),
	check("connection_networks_seen_check", sql`last_seen >= first_seen`),
	index("connection_networks_new_idx").using("btree", table.instanceId.asc().nullsLast(), table.firstSeen.asc().nullsLast()).where(sql`(alerted_at IS NULL)`),
	index("connection_networks_seen_idx").using("btree", table.instanceId.asc().nullsLast(), table.lastSeen.asc().nullsLast()),
	primaryKey({ columns: [table.connectionId, table.prefix16], name: "connection_networks_pkey"}),
]);

export const connectorDailyUsage = pgTable("connector_daily_usage", {
	connectorId: uuid("connector_id").notNull(),
	day: date().notNull(),
	items: integer().default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bytes: bigint({ mode: "number" }).default(0).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("connector_daily_usage_bytes_check", sql`bytes >= 0`),
	check("connector_daily_usage_items_check", sql`items >= 0`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_daily_usage_connector_id_fkey"
		}).onDelete("cascade"),
	index("connector_daily_usage_day_idx").using("btree", table.day.asc().nullsLast().op("date_ops")),
	primaryKey({ columns: [table.connectorId, table.day], name: "connector_daily_usage_pkey"}),
]);

export const connectorEvents = pgTable("connector_events", {
	connectorId: uuid("connector_id").notNull(),
	eventId: text("event_id").notNull(),
	receivedAt: timestamp("received_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	status: text().notNull(),
	items: integer().default(0).notNull(),
	lastError: text("last_error"),
}, (table) => [
	check("connector_events_event_id_check", sql`(length(event_id) >= 1) AND (length(event_id) <= 256)`),
	check("connector_events_items_check", sql`items >= 0`),
	check("connector_events_status_check", sql`status = ANY (ARRAY['received'::text, 'queued'::text, 'done'::text, 'failed'::text])`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_events_connector_id_fkey"
		}).onDelete("cascade"),
	index("connector_events_received_idx").using("btree", table.receivedAt.asc().nullsLast().op("timestamptz_ops")),
	primaryKey({ columns: [table.connectorId, table.eventId], name: "connector_events_pkey"}),
]);

export const connectorItems = pgTable("connector_items", {
	id: uuid().primaryKey().notNull(),
	connectorId: uuid("connector_id").notNull(),
	itemType: text("item_type").notNull(),
	externalId: text("external_id").notNull(),
	externalVersion: text("external_version"),
	contentHash: bytea("content_hash").notNull(),
	status: text().notNull(),
	reason: text(),
	attempts: integer().default(0).notNull(),
	nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true, mode: 'string' }),
	leaseUntil: timestamp("lease_until", { withTimezone: true, mode: 'string' }),
	stagedKey: text("staged_key"),
	recordId: uuid("record_id"),
	recordClass: text("record_class"),
	version: integer().default(0).notNull(),
	adopted: boolean().default(false).notNull(),
	seenRun: uuid("seen_run"),
	receivedAt: timestamp("received_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deliveredAt: timestamp("delivered_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("connector_items_attempts_check", sql`attempts >= 0`),
	check("connector_items_content_hash_check", sql`octet_length(content_hash) = 32`),
	check("connector_items_external_id_check", sql`(length(external_id) >= 1) AND (length(external_id) <= 200)`),
	check("connector_items_status_check", sql`status = ANY (ARRAY['staged'::text, 'delivering'::text, 'delivered'::text, 'unchanged'::text, 'held'::text, 'skipped'::text, 'failed'::text, 'deleted_at_source'::text])`),
	check("connector_items_type_check", sql`item_type = ANY (ARRAY['document'::text, 'meeting'::text, 'note'::text, 'entity'::text])`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_items_connector_id_fkey"
		}).onDelete("cascade"),
	index("connector_items_record_idx").using("btree", table.recordId.asc().nullsLast().op("uuid_ops")).where(sql`(record_id IS NOT NULL)`),
	index("connector_items_work_idx").using("btree", table.nextAttemptAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(status = ANY (ARRAY['staged'::text, 'delivering'::text]))`),
	unique("connector_items_key").on(table.connectorId, table.itemType, table.externalId),
]);

export const connectorOauthGrants = pgTable("connector_oauth_grants", {
	connectorId: uuid("connector_id").primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	scopesAsked: text("scopes_asked").array(),
	scopesGranted: text("scopes_granted").array(),
	grantedAt: timestamp("granted_at", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("connector_oauth_grants_generation_check", sql`generation > 0`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_oauth_grants_connector_id_fkey"
		}).onDelete("cascade"),
]);

export const connectorOauthSecrets = pgTable("connector_oauth_secrets", {
	connectorId: uuid("connector_id").notNull(),
	name: text().notNull(),
	encKid: text("enc_kid").notNull(),
	value: jsonb().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("connector_oauth_secrets_expiry_check", sql`(name = 'attempt'::text) = (expires_at IS NOT NULL)`),
	check("connector_oauth_secrets_name_check", sql`name = ANY (ARRAY['refresh'::text, 'attempt'::text])`),
	check("connector_oauth_secrets_value_check", sql`jsonb_typeof(value) = 'object'::text`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_oauth_secrets_connector_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.connectorId, table.name], name: "connector_oauth_secrets_pkey"}),
]);

export const connectorRuns = pgTable("connector_runs", {
	id: uuid().primaryKey().notNull(),
	connectorId: uuid("connector_id").notNull(),
	kind: text().notNull(),
	status: text().notNull(),
	requestedBy: text("requested_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
	seen: integer().default(0).notNull(),
	staged: integer().default(0).notNull(),
	error: text(),
	detail: jsonb(),
}, (table) => [
	check("connector_runs_kind_check", sql`kind = ANY (ARRAY['test'::text, 'sync'::text, 'backfill'::text, 'webhook'::text])`),
	check("connector_runs_seen_check", sql`seen >= 0`),
	check("connector_runs_staged_check", sql`staged >= 0`),
	check("connector_runs_status_check", sql`status = ANY (ARRAY['queued'::text, 'running'::text, 'ok'::text, 'failed'::text])`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_runs_connector_id_fkey"
		}).onDelete("cascade"),
	index("connector_runs_connector_idx").using("btree", table.connectorId.asc().nullsLast(), table.createdAt.desc().nullsFirst()),
	index("connector_runs_queue_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(status = 'queued'::text)`),
]);

export const connectorSecrets = pgTable("connector_secrets", {
	connectorId: uuid("connector_id").notNull(),
	name: text().notNull(),
	encKid: text("enc_kid").notNull(),
	value: jsonb().notNull(),
	prevValue: jsonb("prev_value"),
	prevEncKid: text("prev_enc_kid"),
	prevUntil: timestamp("prev_until", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("connector_secrets_name_check", sql`name ~ '^[a-z][a-z0-9_]{0,63}$'::text`),
	foreignKey({
			columns: [table.connectorId],
			foreignColumns: [connectors.id],
			name: "connector_secrets_connector_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.connectorId, table.name], name: "connector_secrets_pkey"}),
]);

export const connectors = pgTable("connectors", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	pack: text(),
	name: text().notNull(),
	scope: text().notNull(),
	ownerId: uuid("owner_id"),
	targetSpaceId: uuid("target_space_id"),
	dataClass: text("data_class").default('closed').notNull(),
	status: text().default('draft').notNull(),
	config: jsonb().default({}).notNull(),
	policy: jsonb().default({}).notNull(),
	cursor: text(),
	state: jsonb().default({}).notNull(),
	consentVersion: text("consent_version"),
	consentAt: timestamp("consent_at", { withTimezone: true, mode: 'string' }),
	consentBy: uuid("consent_by"),
	nextRunAt: timestamp("next_run_at", { withTimezone: true, mode: 'string' }),
	lastRunAt: timestamp("last_run_at", { withTimezone: true, mode: 'string' }),
	lastOkAt: timestamp("last_ok_at", { withTimezone: true, mode: 'string' }),
	leaseUntil: timestamp("lease_until", { withTimezone: true, mode: 'string' }),
	leaseBy: text("lease_by"),
	lastError: text("last_error"),
	failures: integer().default(0).notNull(),
	legacyRef: text("legacy_ref"),
	createdBy: text("created_by").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("connectors_data_class_check", sql`data_class = ANY (ARRAY['closed'::text, 'space'::text])`),
	check("connectors_failures_check", sql`failures >= 0`),
	check("connectors_kind_format_check", sql`kind ~ '^[a-z][a-z0-9_]{1,31}$'::text`),
	check("connectors_name_check", sql`(length(name) >= 1) AND (length(name) <= 200)`),
	check("connectors_owner_scope", sql`(scope = 'instance'::text) OR (owner_id IS NOT NULL)`),
	check("connectors_pack_format_check", sql`pack ~ '^[a-z][a-z0-9_]{1,31}$'::text`),
	check("connectors_scope_check", sql`scope = ANY (ARRAY['instance'::text, 'person'::text])`),
	check("connectors_state_size_check", sql`octet_length((state)::text) <= 16384`),
	check("connectors_status_check", sql`status = ANY (ARRAY['draft'::text, 'active'::text, 'paused'::text, 'error'::text, 'needs_reconfirm'::text, 'revoked'::text])`),
	index("connectors_due_idx").using("btree", table.nextRunAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(status = 'active'::text)`),
	uniqueIndex("connectors_legacy_ref_key").using("btree", table.instanceId.asc().nullsLast(), table.legacyRef.asc().nullsLast()).where(sql`(legacy_ref IS NOT NULL)`),
]);

export const deletionRequests = pgTable("deletion_requests", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	recordId: uuid("record_id").notNull(),
	ownerId: uuid("owner_id").notNull(),
	requesterId: uuid("requester_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	declinedAt: timestamp("declined_at", { withTimezone: true, mode: 'string' }),
	reason: text(),
	keptAt: timestamp("kept_at", { withTimezone: true, mode: 'string' }),
	keptBy: text("kept_by"),
}, (table) => [
	check("deletion_requests_check", sql`owner_id <> requester_id`),
	check("deletion_requests_reason_check", sql`(reason IS NULL) OR (reason = ANY (ARRAY['by_mistake'::text, 'private'::text, 'no_consent'::text, 'other'::text]))`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "deletion_requests_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [people.id],
			name: "deletion_requests_owner_id_fkey"
		}),
	foreignKey({
			columns: [table.requesterId],
			foreignColumns: [people.id],
			name: "deletion_requests_requester_id_fkey"
		}),
	index("deletion_requests_owner_idx").using("btree", table.ownerId.asc().nullsLast().op("uuid_ops")),
	unique("deletion_requests_record_id_requester_id_key").on(table.recordId, table.requesterId),
]);

export const directoryGroupMembers = pgTable("directory_group_members", {
	instanceId: text("instance_id").notNull(),
	groupKey: text("group_key").notNull(),
	personId: uuid("person_id").notNull(),
	source: text().notNull(),
	seenAt: timestamp("seen_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("directory_group_members_source_check", sql`source = ANY (ARRAY['sync'::text, 'login'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "directory_group_members_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "directory_group_members_person_id_fkey"
		}),
	index("directory_group_members_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.instanceId, table.groupKey, table.personId], name: "directory_group_members_pkey"}),
]);

export const edgeCallCounters = pgTable("edge_call_counters", {
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	hour: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
	day: date().notNull(),
	items: integer().default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bytes: bigint({ mode: "number" }).default(0).notNull(),
	deletes: integer().default(0).notNull(),
	changes: integer().default(0).notNull(),
	lookups: integer().default(0).notNull(),
}, (table) => [
	check("edge_call_counters_bytes_check", sql`bytes >= 0`),
	check("edge_call_counters_changes_check", sql`changes >= 0`),
	check("edge_call_counters_deletes_check", sql`deletes >= 0`),
	check("edge_call_counters_hour", sql`hour = date_trunc('hour'::text, hour)`),
	check("edge_call_counters_items_check", sql`items >= 0`),
	check("edge_call_counters_lookups_check", sql`lookups >= 0`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "edge_call_counters_instance_id_fkey"
		}),
	index("edge_call_counters_day_idx").using("btree", table.personId.asc().nullsLast(), table.day.asc().nullsLast()),
	primaryKey({ columns: [table.personId, table.hour], name: "edge_call_counters_pkey"}),
]);

export const edgeCalls = pgTable("edge_calls", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	connectionId: uuid("connection_id").notNull(),
	personId: uuid("person_id"),
	tool: text(),
	requestSha256: bytea("request_sha256").notNull(),
	state: text().notNull(),
	runner: uuid().notNull(),
	verdict: text(),
	code: text(),
	result: jsonb(),
	units: integer().default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bytes: bigint({ mode: "number" }).default(0).notNull(),
	receivedAt: timestamp("received_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_calls_bytes_check", sql`bytes >= 0`),
	check("edge_calls_code_check", sql`code ~ '^[a-z0-9_]{1,64}$'::text`),
	check("edge_calls_finished", sql`(state = 'running'::text) = (finished_at IS NULL)`),
	check("edge_calls_request_sha256_check", sql`octet_length(request_sha256) = 32`),
	check("edge_calls_result_check", sql`(result IS NULL) OR (octet_length((result)::text) <= 262144)`),
	check("edge_calls_state_check", sql`state = ANY (ARRAY['running'::text, 'done'::text, 'not_run'::text, 'unknown'::text])`),
	check("edge_calls_tool_check", sql`tool ~ '^memory_[a-z_]{1,40}$'::text`),
	check("edge_calls_units_check", sql`units >= 0`),
	check("edge_calls_verdict_check", sql`verdict = ANY (ARRAY['done'::text, 'refused'::text, 'retry'::text])`),
	check("edge_calls_verdict_state", sql`((state = 'done'::text) OR (state = 'not_run'::text)) = (verdict IS NOT NULL)`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "edge_calls_instance_id_fkey"
		}),
	index("edge_calls_connection_idx").using("btree", table.connectionId.asc().nullsLast(), table.receivedAt.asc().nullsLast()),
	index("edge_calls_finished_idx").using("btree", table.finishedAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(finished_at IS NOT NULL)`),
	index("edge_calls_running_idx").using("btree", table.receivedAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(state = 'running'::text)`),
]);

export const edgeCanaries = pgTable("edge_canaries", {
	recordId: uuid("record_id").primaryKey().notNull(),
	kind: text().notNull(),
	marker: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	retiredAt: timestamp("retired_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_canaries_kind_check", sql`kind = ANY (ARRAY['closed_personal'::text, 'closed_team'::text, 'closed_meeting'::text, 'hidden_open'::text, 'transitional_nda'::text, 'transitional_held'::text])`),
	check("edge_canaries_marker_check", sql`marker ~ '^CANARY-[0-9a-f]{32}$'::text`),
	unique("edge_canaries_marker_key").on(table.marker),
]);

export const edgeExportStatus = pgTable("edge_export_status", {
	one: boolean().default(true).primaryKey().notNull(),
	watermarkSentAt: timestamp("watermark_sent_at", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	revokeAgeMs: bigint("revoke_age_ms", { mode: "number" }),
	revokePending: integer("revoke_pending"),
	publishPending: integer("publish_pending"),
	lastFullSyncAt: timestamp("last_full_sync_at", { withTimezone: true, mode: 'string' }),
	lastLightAt: timestamp("last_light_at", { withTimezone: true, mode: 'string' }),
	lastFullAt: timestamp("last_full_at", { withTimezone: true, mode: 'string' }),
	lastResult: jsonb("last_result"),
	reconcileResult: jsonb("reconcile_result"),
	canaryCheckedAt: timestamp("canary_checked_at", { withTimezone: true, mode: 'string' }),
	canaryTrippedAt: timestamp("canary_tripped_at", { withTimezone: true, mode: 'string' }),
	canaryState: text("canary_state").generatedAlwaysAs(sql`
CASE
    WHEN (canary_tripped_at IS NOT NULL) THEN 'tripped'::text
    WHEN (canary_checked_at IS NOT NULL) THEN 'ok'::text
    ELSE 'unknown'::text
END`),
	killedAt: timestamp("killed_at", { withTimezone: true, mode: 'string' }),
	killedReason: text("killed_reason"),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	restoreAuthAt: timestamp("restore_auth_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_export_status_killed_reason_check", sql`killed_reason ~ '^[a-z_]{1,32}$'::text`),
	check("edge_export_status_last_result_check", sql`(last_result IS NULL) OR ((jsonb_typeof(last_result) = 'object'::text) AND (octet_length((last_result)::text) <= 8192))`),
	check("edge_export_status_one_check", sql`CHECK (one)`),
	check("edge_export_status_reconcile_result_check", sql`(reconcile_result IS NULL) OR ((jsonb_typeof(reconcile_result) = 'object'::text) AND (octet_length((reconcile_result)::text) <= 8192))`),
]);

export const edgeGrants = pgTable("edge_grants", {
	id: uuid().primaryKey().notNull(),
	grantHash: bytea("grant_hash").notNull(),
	personId: uuid("person_id").notNull(),
	sessionId: uuid("session_id").notNull(),
	instanceId: text("instance_id").notNull(),
	clientId: text("client_id").notNull(),
	resource: text().notNull(),
	challengeHash: text("challenge_hash").notNull(),
	mfaLevel: text("mfa_level").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
	connectionId: uuid("connection_id"),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	linkId: uuid("link_id"),
	consentVersion: smallint("consent_version"),
}, (table) => [
	check("edge_grants_challenge_hash_check", sql`challenge_hash ~ '^[A-Za-z0-9_-]{43}$'::text`),
	check("edge_grants_client_id_check", sql`(char_length(client_id) >= 1) AND (char_length(client_id) <= 255)`),
	check("edge_grants_consent_version_check", sql`(consent_version >= 1) AND (consent_version <= 2)`),
	check("edge_grants_grant_hash_check", sql`octet_length(grant_hash) = 32`),
	check("edge_grants_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	check("edge_grants_resource_check", sql`(char_length(resource) >= 1) AND (char_length(resource) <= 2048)`),
	check("edge_grants_used", sql`(used_at IS NULL) = (connection_id IS NULL)`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "edge_grants_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.linkId],
			foreignColumns: [loginLinks.id],
			name: "edge_grants_link_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "edge_grants_person_id_fkey"
		}),
	foreignKey({
			columns: [table.sessionId],
			foreignColumns: [loginSessions.id],
			name: "edge_grants_session_id_fkey"
		}),
	index("edge_grants_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")).where(sql`((link_id IS NOT NULL) AND (used_at IS NULL) AND (revoked_at IS NULL))`),
	index("edge_grants_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`((used_at IS NULL) AND (revoked_at IS NULL))`),
	index("edge_grants_session_idx").using("btree", table.sessionId.asc().nullsLast().op("uuid_ops")),
	unique("edge_grants_grant_hash_key").on(table.grantHash),
]);

export const edgeHold = pgTable("edge_hold", {
	recordId: uuid("record_id").notNull(),
	reason: text().notNull(),
	source: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("edge_hold_reason_check", sql`reason = ANY (ARRAY['close_requested'::text, 'hidden'::text, 'deleted'::text, 'open_check'::text, 'held'::text, 'org_review'::text, 'audience_people'::text, 'restore_tomb'::text, 'manual'::text])`),
	check("edge_hold_source_check", sql`source ~ '^[a-z_]{1,32}$'::text`),
	index("edge_hold_record").using("btree", table.recordId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.recordId, table.reason], name: "edge_hold_pkey"}),
]);

export const edgeMetaKeys = pgTable("edge_meta_keys", {
	category: text().notNull(),
	key: text().notNull(),
	name: text().notNull(),
}, (table) => [
	check("edge_meta_keys_name_check", sql`name ~ '^[a-z][a-z0-9_]*$'::text`),
	primaryKey({ columns: [table.category, table.key], name: "edge_meta_keys_pkey"}),
	unique("edge_meta_keys_name_key").on(table.name),
]);

export const edgeOutboxControl = pgTable("edge_outbox_control", {
	seq: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	lane: text().notNull(),
	kind: text().notNull(),
	id: uuid().notNull(),
	reason: text().notNull(),
	item: jsonb(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	processedAt: timestamp("processed_at", { withTimezone: true, mode: 'string' }),
	batchId: uuid("batch_id"),
}, (table) => [
	check("edge_outbox_control_item_check", sql`(item IS NULL) OR ((jsonb_typeof(item) = 'object'::text) AND (octet_length((item)::text) <= 65536))`),
	check("edge_outbox_control_kind_check", sql`kind = ANY (ARRAY['record'::text, 'link'::text, 'space'::text, 'person'::text, 'person_access'::text, 'projection'::text, 'entity'::text, 'meta'::text, 'connection'::text, 'client'::text, 'session'::text, 'person_login'::text, 'login_link'::text])`),
	check("edge_outbox_control_lane_check", sql`lane = ANY (ARRAY['revoke'::text, 'publish'::text])`),
	check("edge_outbox_control_reason_check", sql`reason ~ '^[a-z][a-z0-9_]{0,63}$'::text`),
	index("edge_outbox_control_done").using("btree", table.processedAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(processed_at IS NOT NULL)`),
	index("edge_outbox_control_lane").using("btree", table.lane.asc().nullsLast(), table.seq.asc().nullsLast()).where(sql`(processed_at IS NULL)`),
	uniqueIndex("edge_outbox_control_pending").using("btree", table.lane.asc().nullsLast(), table.kind.asc().nullsLast(), table.id.asc().nullsLast()).where(sql`((processed_at IS NULL) AND (batch_id IS NULL))`),
]);

export const edgeOutboxControlState = pgTable("edge_outbox_control_state", {
	one: boolean().default(true).primaryKey().notNull(),
	enabled: boolean().default(false).notNull(),
	revokeEnabled: boolean("revoke_enabled").default(false).notNull(),
	changedAt: timestamp("changed_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_outbox_control_state_one_check", sql`CHECK (one)`),
]);

export const edgePrepared = pgTable("edge_prepared", {
	instanceId: text("instance_id").primaryKey().notNull(),
	markedAt: timestamp("marked_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	markedVia: text("marked_via").notNull(),
}, (table) => [
	check("edge_prepared_marked_via_check", sql`marked_via = ANY (ARRAY['host_facts'::text, 'gateway_start'::text])`),
]);

export const edgeState = pgTable("edge_state", {
	kind: text().notNull(),
	id: uuid().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	gen: bigint({ mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	tombGen: bigint("tomb_gen", { mode: "number" }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	exportedGen: bigint("exported_gen", { mode: "number" }),
	exportedAt: timestamp("exported_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_state_kind_check", sql`kind = ANY (ARRAY['record'::text, 'link'::text, 'space'::text, 'person'::text, 'entity'::text])`),
	primaryKey({ columns: [table.kind, table.id], name: "edge_state_pkey"}),
]);

export const embedders = pgTable("embedders", {
	id: text().primaryKey().notNull(),
	model: text().notNull(),
	revision: text(),
	quantization: text(),
	dims: integer().notNull(),
	queryInstruction: text("query_instruction"),
	maxTokens: integer("max_tokens").notNull(),
	chunkTokens: integer("chunk_tokens").default(480).notNull(),
	active: boolean().default(false).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	profile: jsonb(),
	connectionSlot: text("connection_slot").default('a').notNull(),
	indexKind: text("index_kind").default('halfvec').notNull(),
	candidate: boolean().default(false).notNull(),
	activatedAt: timestamp("activated_at", { withTimezone: true, mode: 'string' }),
	retireAt: timestamp("retire_at", { withTimezone: true, mode: 'string' }),
	closedAt: timestamp("closed_at", { withTimezone: true, mode: 'string' }),
	vectorGeneration: integer("vector_generation").default(0).notNull(),
}, (table) => [
	check("embedders_connection_slot_check", sql`connection_slot = ANY (ARRAY['a'::text, 'b'::text])`),
	check("embedders_index_kind_check", sql`index_kind = ANY (ARRAY['halfvec'::text, 'bit'::text])`),
	check("embedders_state_check", sql`(NOT (active AND candidate)) AND ((closed_at IS NULL) OR (NOT (active OR candidate)))`),
	uniqueIndex("embedders_one_active").using("btree", table.active.asc().nullsLast().op("bool_ops")).where(sql`active`),
	uniqueIndex("embedders_one_candidate").using("btree", table.candidate.asc().nullsLast().op("bool_ops")).where(sql`candidate`),
]);

export const entities = pgTable("entities", {
	id: uuid().primaryKey().notNull(),
	kind: text().notNull(),
	externalSystem: text("external_system"),
	externalId: text("external_id"),
	displayName: text("display_name").notNull(),
	attrs: jsonb().default({}).notNull(),
	instanceId: text("instance_id").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("entities_kind_check", sql`kind = ANY (ARRAY['person'::text, 'company'::text, 'deal'::text, 'contact'::text, 'task'::text, 'project'::text, 'document'::text, 'other'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "entities_instance_id_fkey"
		}),
	index("entities_name_search_idx").using("gin", sql`to_tsvector('simple'::regconfig, display_name)`),
	unique("entities_kind_external_system_external_id_key").on(table.kind, table.externalSystem, table.externalId),
]);

export const externalAccess = pgTable("external_access", {
	personId: uuid("person_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	enabledAt: timestamp("enabled_at", { withTimezone: true, mode: 'string' }),
	enabledSessionId: uuid("enabled_session_id"),
	firstEnabledAt: timestamp("first_enabled_at", { withTimezone: true, mode: 'string' }),
	firstConfirm: text("first_confirm"),
	lastExternalLoginAt: timestamp("last_external_login_at", { withTimezone: true, mode: 'string' }),
	adCheckedAt: timestamp("ad_checked_at", { withTimezone: true, mode: 'string' }),
	adOk: boolean("ad_ok").default(false).notNull(),
	disabledAt: timestamp("disabled_at", { withTimezone: true, mode: 'string' }),
	disabledBy: text("disabled_by"),
	disabledCode: text("disabled_code"),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	adGuid: uuid("ad_guid"),
	adPwdLastSet: timestamp("ad_pwd_last_set", { withTimezone: true, mode: 'string' }),
	pausedAt: timestamp("paused_at", { withTimezone: true, mode: 'string' }),
	pauseReason: text("pause_reason"),
}, (table) => [
	check("external_access_disabled_code_check", sql`disabled_code = ANY (ARRAY['self'::text, 'admin'::text, 'support'::text, 'idle'::text, 'person_inactive'::text, 'ad_disabled'::text, 'ad_deleted'::text, 'ad_expired'::text, 'ad_group'::text, 'ad_deny'::text, 'admin_no_webauthn'::text, 'compromise'::text, 'ad_link_changed'::text])`),
	check("external_access_first_confirm_check", sql`first_confirm = ANY (ARRAY['office'::text, 'support'::text, 'none'::text, 'group'::text, 'default'::text, 'admin'::text])`),
	check("external_access_pause_reason_check", sql`pause_reason = 'c2_volume'::text`),
	check("external_access_paused", sql`(paused_at IS NULL) = (pause_reason IS NULL)`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "external_access_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "external_access_person_id_fkey"
		}),
	index("external_access_on_idx").using("btree", table.instanceId.asc().nullsLast().op("text_ops")).where(sql`((enabled_at IS NOT NULL) AND (disabled_at IS NULL))`),
]);

export const externalAccessConfirmations = pgTable("external_access_confirmations", {
	id: uuid().primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	instanceId: text("instance_id").notNull(),
	requestedAt: timestamp("requested_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	requestedIp: inet("requested_ip"),
	confirmedBy: text("confirmed_by"),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: 'string' }),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("external_access_confirmations_confirmed", sql`(confirmed_by IS NULL) = (confirmed_at IS NULL)`),
	check("external_access_confirmations_confirmed_by_check", sql`(char_length(confirmed_by) >= 1) AND (char_length(confirmed_by) <= 300)`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "external_access_confirmations_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "external_access_confirmations_person_id_fkey"
		}),
	index("external_access_confirmations_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(used_at IS NULL)`),
]);

export const externalNotices = pgTable("external_notices", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	kind: text().notNull(),
	data: jsonb().default({}).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	seenAt: timestamp("seen_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("external_notices_data_check", sql`(jsonb_typeof(data) = 'object'::text) AND (octet_length((data)::text) <= 2048)`),
	check("external_notices_kind_check", sql`kind = ANY (ARRAY['optin_enabled'::text, 'optin_disabled'::text, 'connection_new'::text, 'connection_revoked_reuse'::text, 'refresh_reuse_rejected'::text, 'budget_exhausted'::text, 'idle_reminder'::text, 'idle_off'::text, 'ad_revoked'::text, 'link_frozen'::text, 'external_paused'::text, 'external_resumed'::text, 'agent_password_renewed'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "external_notices_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "external_notices_person_id_fkey"
		}),
	index("external_notices_unseen_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(seen_at IS NULL)`),
]);

export const firstAdminCreated = pgTable("first_admin_created", {
	instanceId: text("instance_id").primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const instances = pgTable("instances", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	rootReadme: text("root_readme"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const localCredentials = pgTable("local_credentials", {
	personId: uuid("person_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	passwordHash: text("password_hash"),
	passwordSetAt: timestamp("password_set_at", { withTimezone: true, mode: 'string' }),
	disabledAt: timestamp("disabled_at", { withTimezone: true, mode: 'string' }),
	createdBy: text("created_by").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("local_credentials_created_by_check", sql`(length(created_by) >= 1) AND (length(created_by) <= 300)`),
	check("local_credentials_password_hash_check", sql`password_hash ~ '^scrypt\$[0-9]{1,8}\$[0-9]{1,3}\$[0-9]{1,2}\$[A-Za-z0-9+/]{16,64}={0,2}\$[A-Za-z0-9+/]{32,128}={0,2}$'::text`),
	check("local_credentials_set_check", sql`(password_hash IS NULL) = (password_set_at IS NULL)`),
]);

export const localFactorGrants = pgTable("local_factor_grants", {
	personId: uuid("person_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	tokenHash: bytea("token_hash").notNull(),
	passwordPrint: bytea("password_print").notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("local_factor_grants_expiry_check", sql`expires_at > created_at`),
	check("local_factor_grants_kind_check", sql`kind = ANY (ARRAY['setup_ticket'::text, 'confirm_handle'::text])`),
	check("local_factor_grants_password_print_check", sql`octet_length(password_print) = 32`),
	check("local_factor_grants_token_hash_check", sql`octet_length(token_hash) = 32`),
	unique("local_factor_grants_token_hash_key").on(table.tokenHash),
]);

export const localTotp = pgTable("local_totp", {
	personId: uuid("person_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	secretEnc: jsonb("secret_enc"),
	status: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	lastStep: bigint("last_step", { mode: "number" }),
	pendingExpiresAt: timestamp("pending_expires_at", { withTimezone: true, mode: 'string' }),
	activatedAt: timestamp("activated_at", { withTimezone: true, mode: 'string' }),
	recoveryHashes: text("recovery_hashes").array().default([""]).notNull(),
	badCodes: integer("bad_codes").default(0).notNull(),
	lockedUntil: timestamp("locked_until", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	requiredAt: timestamp("required_at", { withTimezone: true, mode: 'string' }),
	nextSecretEnc: jsonb("next_secret_enc"),
	nextExpiresAt: timestamp("next_expires_at", { withTimezone: true, mode: 'string' }),
	nextBadCodes: integer("next_bad_codes").default(0).notNull(),
	setupFlow: text("setup_flow"),
	setupSession: uuid("setup_session"),
	setupPrint: bytea("setup_print"),
}, (table) => [
	check("local_totp_bad_codes_check", sql`bad_codes >= 0`),
	check("local_totp_next_bad_codes_check", sql`next_bad_codes >= 0`),
	check("local_totp_next_check", sql`(next_secret_enc IS NULL) OR (status = 'active'::text)`),
	check("local_totp_next_expiry_check", sql`(next_secret_enc IS NULL) = (next_expires_at IS NULL)`),
	check("local_totp_next_secret_enc_check", sql`jsonb_typeof(next_secret_enc) = 'object'::text`),
	check("local_totp_secret_check", sql`(status = 'setup_required'::text) = (secret_enc IS NULL)`),
	check("local_totp_secret_enc_check", sql`jsonb_typeof(secret_enc) = 'object'::text`),
	check("local_totp_setup_check", sql`((setup_flow IS NULL) = (setup_print IS NULL)) AND ((NOT (setup_flow IS DISTINCT FROM 'own'::text)) = (setup_session IS NOT NULL)) AND ((setup_flow IS NULL) OR (status = 'pending'::text) OR (next_secret_enc IS NOT NULL))`),
	check("local_totp_setup_flow_check", sql`setup_flow = ANY (ARRAY['sign_in'::text, 'own'::text])`),
	check("local_totp_setup_print_check", sql`octet_length(setup_print) = 32`),
	check("local_totp_status_check", sql`status = ANY (ARRAY['pending'::text, 'active'::text, 'setup_required'::text])`),
]);

export const loginCheckNonces = pgTable("login_check_nonces", {
	nonce: bytea("nonce").primaryKey().notNull(),
	seenAt: timestamp("seen_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("login_check_nonces_nonce_check", sql`octet_length(nonce) = 16`),
	index("login_check_nonces_seen_idx").using("btree", table.seenAt.asc().nullsLast().op("timestamptz_ops")),
]);

export const loginLinks = pgTable("login_links", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull().generatedAlwaysAs(sql`
CASE
    WHEN (person_id IS NULL) THEN 'team'::text
    ELSE 'personal'::text
END`),
	codeHash: bytea("code_hash").notNull(),
	state: text().default('active').notNull(),
	personId: uuid("person_id"),
	name: text(),
	clientKind: text("client_kind"),
	sourceNetworks: cidr("source_networks").array().default([""]).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).default(1).notNull(),
	issuedAt: timestamp("issued_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	issuedBy: text("issued_by").notNull(),
	frozenAt: timestamp("frozen_at", { withTimezone: true, mode: 'string' }),
	frozenBy: text("frozen_by"),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	revokedReason: text("revoked_reason"),
	lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }),
	lastClientKind: text("last_client_kind"),
	failDay: date("fail_day"),
	failDayCount: integer("fail_day_count").default(0).notNull(),
	failHour: timestamp("fail_hour", { withTimezone: true, mode: 'string' }),
	failHourCount: integer("fail_hour_count").default(0).notNull(),
	failTotal: integer("fail_total").default(0).notNull(),
	pausedAt: timestamp("paused_at", { withTimezone: true, mode: 'string' }),
	pausedUntil: timestamp("paused_until", { withTimezone: true, mode: 'string' }),
	staffVisible: boolean("staff_visible").default(false).notNull(),
	codeSealed: jsonb("code_sealed"),
	codeSealedKid: text("code_sealed_kid"),
}, (table) => [
	check("login_links_binding", sql`((person_id IS NOT NULL) AND (client_kind IS NULL) AND (name IS NULL) AND (cardinality(source_networks) = 0)) OR ((person_id IS NULL) AND (client_kind IS NOT NULL) AND (name IS NOT NULL))`),
	check("login_links_client_kind_check", sql`client_kind ~ '^[a-z][a-z0-9_]{1,31}$'::text`),
	check("login_links_code_hash_check", sql`octet_length(code_hash) = 32`),
	check("login_links_fail_day_count_check", sql`fail_day_count >= 0`),
	check("login_links_fail_hour_count_check", sql`fail_hour_count >= 0`),
	check("login_links_fail_total_check", sql`fail_total >= 0`),
	check("login_links_frozen", sql`(frozen_at IS NULL) = (frozen_by IS NULL)`),
	check("login_links_frozen_by_check", sql`(char_length(frozen_by) >= 1) AND (char_length(frozen_by) <= 300)`),
	check("login_links_generation_check", sql`generation >= 1`),
	check("login_links_issued_by_check", sql`(char_length(issued_by) >= 1) AND (char_length(issued_by) <= 300)`),
	check("login_links_last_client_kind_check", sql`last_client_kind ~ '^[a-z][a-z0-9_]{1,31}$'::text`),
	check("login_links_name_check", sql`(char_length(name) >= 1) AND (char_length(name) <= 100)`),
	check("login_links_paused", sql`((state = 'paused'::text) = (paused_until IS NOT NULL)) AND ((paused_at IS NULL) = (paused_until IS NULL)) AND ((state <> 'paused'::text) OR (person_id IS NULL))`),
	check("login_links_revoked", sql`(revoked_at IS NULL) = (revoked_reason IS NULL)`),
	check("login_links_revoked_reason_check", sql`revoked_reason = ANY (ARRAY['reissued'::text, 'removed'::text, 'access_off'::text])`),
	check("login_links_source_networks_check", sql`(cardinality(source_networks) <= 64) AND (array_position(source_networks, NULL::cidr) IS NULL)`),
	check("login_links_staff_visible", sql`((person_id IS NULL) OR (NOT staff_visible)) AND ((code_sealed IS NULL) = (code_sealed_kid IS NULL)) AND ((code_sealed IS NOT NULL) = (staff_visible AND (revoked_at IS NULL))) AND ((code_sealed IS NULL) OR
CASE
    WHEN (jsonb_typeof(code_sealed) = 'object'::text) THEN COALESCE(((jsonb_typeof((code_sealed -> 'ct'::text)) = 'string'::text) AND (jsonb_typeof((code_sealed -> 'iv'::text)) = 'string'::text) AND (((code_sealed - 'ct'::text) - 'iv'::text) = '{}'::jsonb) AND (octet_length((code_sealed)::text) <= 512)), false)
    ELSE false
END) AND ((code_sealed_kid IS NULL) OR (code_sealed_kid ~ '^(app-v1|cred-[0-9]{1,6})$'::text))`),
	check("login_links_state_check", sql`state = ANY (ARRAY['active'::text, 'frozen'::text, 'revoked'::text, 'paused'::text])`),
	check("login_links_state_times", sql`((state = 'revoked'::text) = (revoked_at IS NOT NULL)) AND ((state <> 'frozen'::text) OR (frozen_at IS NOT NULL))`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "login_links_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "login_links_person_id_fkey"
		}),
	index("login_links_instance_idx").using("btree", table.instanceId.asc().nullsLast(), table.issuedAt.desc().nullsFirst()),
	unique("login_links_code_hash_key").on(table.codeHash),
	uniqueIndex("login_links_personal_live_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`((person_id IS NOT NULL) AND (revoked_at IS NULL))`),
	uniqueIndex("login_links_staff_live_idx").using("btree", table.instanceId.asc().nullsLast(), table.clientKind.asc().nullsLast()).where(sql`(staff_visible AND (revoked_at IS NULL))`),
]);

export const loginSessions = pgTable("login_sessions", {
	id: uuid().primaryKey().notNull(),
	secretHash: bytea("secret_hash").notNull(),
	personId: uuid("person_id").notNull(),
	instanceId: text("instance_id").notNull(),
	mfaLevel: text("mfa_level").notNull(),
	authTime: timestamp("auth_time", { withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	revokedReason: text("revoked_reason"),
	linkId: uuid("link_id"),
}, (table) => [
	check("login_sessions_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	check("login_sessions_revoked", sql`(revoked_at IS NULL) = (revoked_reason IS NULL)`),
	check("login_sessions_revoked_reason_check", sql`revoked_reason ~ '^[a-z][a-z0-9_]{0,63}$'::text`),
	check("login_sessions_secret_hash_check", sql`octet_length(secret_hash) = 32`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "login_sessions_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.linkId],
			foreignColumns: [loginLinks.id],
			name: "login_sessions_link_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "login_sessions_person_id_fkey"
		}),
	index("login_sessions_expires_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	index("login_sessions_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")).where(sql`((link_id IS NOT NULL) AND (revoked_at IS NULL))`),
	index("login_sessions_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(revoked_at IS NULL)`),
	unique("login_sessions_secret_hash_key").on(table.secretHash),
]);

export const loginTickets = pgTable("login_tickets", {
	ticketHash: bytea("ticket_hash").primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	instanceId: text("instance_id").notNull(),
	txId: text("tx_id").notNull(),
	mfaLevel: text("mfa_level").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("login_tickets_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	check("login_tickets_ticket_hash_check", sql`octet_length(ticket_hash) = 32`),
	check("login_tickets_tx_id_check", sql`tx_id ~ '^[A-Za-z0-9_-]{16,128}$'::text`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "login_tickets_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "login_tickets_person_id_fkey"
		}),
	index("login_tickets_expires_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
]);

export const mailOutbox = pgTable("mail_outbox", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	toAddress: text("to_address").notNull(),
	subject: text().notNull(),
	bodyText: text("body_text").notNull(),
	status: text().default('pending').notNull(),
	attempts: integer().default(0).notNull(),
	nextAttemptAt: timestamp("next_attempt_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastErrorCode: text("last_error_code"),
	lastError: text("last_error"),
	dedupeKey: text("dedupe_key"),
	createdBy: text("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	sentAt: timestamp("sent_at", { withTimezone: true, mode: 'string' }),
	messageId: text("message_id"),
	transportFp: text("transport_fp"),
}, (table) => [
	check("mail_outbox_attempts_check", sql`attempts >= 0`),
	check("mail_outbox_check", sql`(status = 'sent'::text) = (sent_at IS NOT NULL)`),
	check("mail_outbox_kind_check", sql`kind = ANY (ARRAY['test'::text, 'approval'::text, 'meeting_delete'::text, 'curator_digest'::text, 'meeting_new'::text, 'custody'::text, 'external'::text, 'security'::text, 'alert'::text, 'identity_change'::text, 'morning_note'::text])`),
	check("mail_outbox_status_check", sql`status = ANY (ARRAY['pending'::text, 'sending'::text, 'sent'::text, 'failed'::text, 'cancelled'::text])`),
	check("mail_outbox_transport_fp_check", sql`(transport_fp IS NULL) OR (transport_fp ~ '^[0-9a-f]{64}$'::text)`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "mail_outbox_instance_id_fkey"
		}),
	index("mail_outbox_created_idx").using("btree", table.instanceId.asc().nullsLast(), table.createdAt.desc().nullsFirst()),
	index("mail_outbox_due_idx").using("btree", table.nextAttemptAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(status = ANY (ARRAY['pending'::text, 'sending'::text]))`),
	uniqueIndex("mail_outbox_dedupe_idx").using("btree", table.instanceId.asc().nullsLast(), table.dedupeKey.asc().nullsLast()).where(sql`(dedupe_key IS NOT NULL)`),
]);

export const maintenanceState = pgTable("maintenance_state", {
	instanceId: text("instance_id").notNull(),
	key: text().notNull(),
	value: jsonb().default({}).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "maintenance_state_instance_id_fkey"
		}),
	primaryKey({ columns: [table.instanceId, table.key], name: "maintenance_state_pkey"}),
]);

export const mfaFactorResets = pgTable("mfa_factor_resets", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	approvalId: uuid("approval_id").notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	by: uuid(),
}, (table) => [
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "mfa_factor_resets_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "mfa_factor_resets_person_id_fkey"
		}),
	unique("mfa_factor_resets_approval_id_key").on(table.approvalId),
]);

export const mfaFactors = pgTable("mfa_factors", {
	id: uuid().primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	kind: text().notNull(),
	secretEnc: bytea("secret_enc").notNull(),
	keyVersion: integer("key_version").default(1).notNull(),
	label: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	pendingExpiresAt: timestamp("pending_expires_at", { withTimezone: true, mode: 'string' }),
	activatedAt: timestamp("activated_at", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	lastStep: bigint("last_step", { mode: "number" }),
	disabledAt: timestamp("disabled_at", { withTimezone: true, mode: 'string' }),
	disabledReason: text("disabled_reason"),
}, (table) => [
	check("mfa_factors_disabled", sql`(disabled_at IS NULL) = (disabled_reason IS NULL)`),
	check("mfa_factors_disabled_reason_check", sql`disabled_reason ~ '^[a-z][a-z0-9_]{0,63}$'::text`),
	check("mfa_factors_key_version_check", sql`key_version >= 1`),
	check("mfa_factors_kind_check", sql`kind = ANY (ARRAY['totp'::text, 'radius_otp'::text])`),
	check("mfa_factors_label_check", sql`(char_length(label) >= 1) AND (char_length(label) <= 64)`),
	check("mfa_factors_last_step_check", sql`last_step >= 0`),
	check("mfa_factors_secret_enc_check", sql`(octet_length(secret_enc) >= 1) AND (octet_length(secret_enc) <= 1024)`),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "mfa_factors_person_id_fkey"
		}),
	index("mfa_factors_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("mfa_factors_active_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`((disabled_at IS NULL) AND (activated_at IS NOT NULL))`),
]);

export const mfaModeChanges = pgTable("mfa_mode_changes", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	fromMode: text("from_mode").notNull(),
	toMode: text("to_mode").notNull(),
	by: text().notNull(),
	approvalId: uuid("approval_id"),
}, (table) => [
	check("mfa_mode_changes_by_check", sql`(char_length(by) >= 1) AND (char_length(by) <= 300)`),
	check("mfa_mode_changes_from_mode_check", sql`from_mode = ANY (ARRAY['off'::text, 'optional'::text, 'required'::text])`),
	check("mfa_mode_changes_to_mode_check", sql`to_mode = ANY (ARRAY['off'::text, 'optional'::text, 'required'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "mfa_mode_changes_instance_id_fkey"
		}),
	index("mfa_mode_changes_last_idx").using("btree", table.instanceId.asc().nullsLast(), table.at.desc().nullsFirst()),
]);

export const mfaRecoveryCodes = pgTable("mfa_recovery_codes", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	codeHmac: bytea("code_hmac").notNull(),
	keyVersion: integer("key_version").default(1).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("mfa_recovery_codes_code_hmac_check", sql`octet_length(code_hmac) = 32`),
	check("mfa_recovery_codes_key_version_check", sql`key_version >= 1`),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "mfa_recovery_codes_person_id_fkey"
		}),
	index("mfa_recovery_codes_left_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(used_at IS NULL)`),
	unique("mfa_recovery_codes_person_code").on(table.personId, table.codeHmac),
]);

export const modelUsageDaily = pgTable("model_usage_daily", {
	instanceId: text("instance_id").notNull(),
	day: date().notNull(),
	role: text().notNull(),
	endpoint: text().notNull(),
	model: text().notNull(),
	stage: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	calls: bigint({ mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	failedCalls: bigint("failed_calls", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	inputTokens: bigint("input_tokens", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	cachedInputTokens: bigint("cached_input_tokens", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	outputTokens: bigint("output_tokens", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	searchUnits: bigint("search_units", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	estimatedCalls: bigint("estimated_calls", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	costMicros: bigint("cost_micros", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	unpricedCalls: bigint("unpriced_calls", { mode: "number" }).default(0).notNull(),
}, (table) => [
	check("model_usage_daily_role_check", sql`role = ANY (ARRAY['chat'::text, 'embeddings'::text, 'rerank'::text])`),
	primaryKey({ columns: [table.instanceId, table.day, table.role, table.endpoint, table.model, table.stage], name: "model_usage_daily_pkey"}),
]);

export const neverOpenRules = pgTable("never_open_rules", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	kind: text().notNull(),
	pattern: text().notNull(),
	reason: text().notNull(),
	instanceId: text("instance_id").notNull(),
	active: boolean().default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("never_open_rules_kind_check", sql`kind = ANY (ARRAY['domain_tag'::text, 'entity_kind'::text, 'space'::text, 'pattern'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "never_open_rules_instance_id_fkey"
		}),
]);

export const oauthConnections = pgTable("oauth_connections", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	issuer: text().notNull(),
	subject: text().notNull(),
	clientId: text("client_id").notNull(),
	sessionId: text("session_id").notNull(),
	personId: uuid("person_id").notNull(),
	resourceUrl: text("resource_url").notNull(),
	origin: text().default('keycloak').notNull(),
	grantHash: bytea("grant_hash"),
	challengeHash: text("challenge_hash"),
	mfaLevel: text("mfa_level"),
	consentVersion: smallint("consent_version"),
	linkId: uuid("link_id"),
}, (table) => [
	check("oauth_connections_client_id_check", sql`((char_length(client_id) >= 1) AND (char_length(client_id) <= 255)) AND (client_id = btrim(client_id))`),
	check("oauth_connections_edge_fields", sql`(origin <> 'edge'::text) OR ((grant_hash IS NOT NULL) AND (octet_length(grant_hash) = 32) AND (challenge_hash IS NOT NULL) AND (challenge_hash ~ '^[A-Za-z0-9_-]{43}$'::text) AND (mfa_level IS NOT NULL) AND (consent_version IS NOT NULL) AND (consent_version >= 1))`),
	check("oauth_connections_issuer_check", sql`((char_length(issuer) >= 1) AND (char_length(issuer) <= 2048)) AND (issuer = btrim(issuer))`),
	check("oauth_connections_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	check("oauth_connections_origin_check", sql`origin = ANY (ARRAY['keycloak'::text, 'edge'::text, 'builtin'::text])`),
	check("oauth_connections_resource_url_check", sql`((char_length(resource_url) >= 1) AND (char_length(resource_url) <= 2048)) AND (resource_url = btrim(resource_url))`),
	check("oauth_connections_session_id_check", sql`((char_length(session_id) >= 1) AND (char_length(session_id) <= 255)) AND (session_id = btrim(session_id))`),
	check("oauth_connections_subject_check", sql`((char_length(subject) >= 1) AND (char_length(subject) <= 255)) AND (subject = btrim(subject))`),
	foreignKey({
			columns: [table.id],
			foreignColumns: [apiKeys.id],
			name: "oauth_connections_id_fkey"
		}),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "oauth_connections_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.linkId],
			foreignColumns: [loginLinks.id],
			name: "oauth_connections_link_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "oauth_connections_person_id_fkey"
		}),
	index("oauth_connections_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")).where(sql`(link_id IS NOT NULL)`),
	index("oauth_connections_person_idx").using("btree", table.instanceId.asc().nullsLast(), table.personId.asc().nullsLast(), table.id.asc().nullsLast()),
	unique("oauth_connections_session_key").on(table.instanceId, table.issuer, table.subject, table.clientId, table.sessionId),
	uniqueIndex("oauth_connections_grant_idx").using("btree", table.grantHash.asc().nullsLast().op("bytea_ops")).where(sql`(grant_hash IS NOT NULL)`),
]);

export const oboReadConsents = pgTable("obo_read_consents", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	serviceId: uuid("service_id").notNull(),
	grantedAt: timestamp("granted_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	grantedSession: uuid("granted_session").notNull(),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	revokedBy: text("revoked_by"),
}, (table) => [
	check("obo_read_consents_expires_check", sql`expires_at > granted_at`),
	check("obo_read_consents_revoked_by_check", sql`revoked_by = ANY (ARRAY['person'::text, 'admin'::text, 'service_off'::text, 'person_inactive'::text, 'expired'::text])`),
	uniqueIndex("obo_read_consents_live_idx").using("btree", table.instanceId.asc().nullsLast(), table.personId.asc().nullsLast(), table.serviceId.asc().nullsLast()).where(sql`(revoked_at IS NULL)`),
]);

export const openRecheckHolds = pgTable("open_recheck_holds", {
	runId: uuid("run_id").notNull(),
	recordId: uuid("record_id").notNull(),
	instanceId: text("instance_id").notNull(),
	state: text().notNull(),
	why: text(),
	kinds: text().array().default([""]).notNull(),
	rules: text().array().default([""]).notNull(),
	moveId: uuid("move_id"),
	attempts: integer().default(0).notNull(),
	spaceId: uuid("space_id"),
	ownerId: uuid("owner_id"),
	heldAt: timestamp("held_at", { withTimezone: true, mode: 'string' }),
	decidedBy: uuid("decided_by"),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("open_recheck_holds_attempts_check", sql`attempts >= 0`),
	check("open_recheck_holds_state_check", sql`state = ANY (ARRAY['pending'::text, 'held'::text, 'kept'::text, 'released'::text, 'on_restore'::text, 'failed'::text, 'gone'::text])`),
	check("open_recheck_holds_why_check", sql`why = ANY (ARRAY['nda'::text, 'rules'::text, 'unchecked'::text, 'busy'::text])`),
	foreignKey({
			columns: [table.runId],
			foreignColumns: [openRechecks.id],
			name: "open_recheck_holds_run_id_fkey"
		}).onDelete("cascade"),
	index("open_recheck_holds_record_idx").using("btree", table.instanceId.asc().nullsLast(), table.recordId.asc().nullsLast()).where(sql`(state = ANY (ARRAY['pending'::text, 'held'::text, 'kept'::text, 'on_restore'::text]))`),
	index("open_recheck_holds_state_idx").using("btree", table.instanceId.asc().nullsLast(), table.state.asc().nullsLast(), table.heldAt.desc().nullsFirst()),
	primaryKey({ columns: [table.runId, table.recordId], name: "open_recheck_holds_pkey"}),
]);

export const openRechecks = pgTable("open_rechecks", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	reason: text().notNull(),
	names: jsonb().default([]).notNull(),
	phase: text().default('scan').notNull(),
	cursorId: uuid("cursor_id"),
	tailFrom: timestamp("tail_from", { withTimezone: true, mode: 'string' }).notNull(),
	counts: jsonb().default({}).notNull(),
	report: jsonb().default({}).notNull(),
	state: text().default('running').notNull(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
	mailedAt: timestamp("mailed_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("open_rechecks_names_check", sql`jsonb_typeof(names) = 'array'::text`),
	check("open_rechecks_phase_check", sql`phase = ANY (ARRAY['scan'::text, 'tail'::text, 'retry'::text, 'done'::text])`),
	check("open_rechecks_reason_check", sql`reason = ANY (ARRAY['added'::text, 'full'::text, 'manual'::text, 'held'::text, 'nfd'::text])`),
	check("open_rechecks_state_check", sql`state = ANY (ARRAY['running'::text, 'done'::text, 'cancelled'::text])`),
	index("open_rechecks_created_idx").using("btree", table.instanceId.asc().nullsLast(), table.createdAt.desc().nullsFirst()),
	uniqueIndex("open_rechecks_one_running").using("btree", table.instanceId.asc().nullsLast().op("text_ops")).where(sql`(state = 'running'::text)`),
]);

export const orgReviewMarks = pgTable("org_review_marks", {
	recordId: uuid("record_id").notNull(),
	personId: uuid("person_id").notNull(),
	kind: text().notNull(),
	reason: text(),
	teamId: uuid("team_id"),
	correctionId: uuid("correction_id"),
	cycle: integer().default(1).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("org_review_marks_cycle_check", sql`cycle >= 1`),
	check("org_review_marks_kind_check", sql`kind = ANY (ARRAY['useful'::text, 'wrong'::text])`),
	check("org_review_marks_reason_check", sql`reason = ANY (ARRAY['wrong'::text, 'not_for_all'::text])`),
	check("org_review_marks_wrong_reason_check", sql`(kind = 'wrong'::text) = (reason IS NOT NULL)`),
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [orgReviews.recordId],
			name: "org_review_marks_record_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.recordId, table.personId, table.kind], name: "org_review_marks_pkey"}),
]);

export const orgReviews = pgTable("org_reviews", {
	recordId: uuid("record_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	state: text().notNull(),
	cycle: integer().default(1).notNull(),
	enteredAt: timestamp("entered_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	enteredVia: text("entered_via").notNull(),
	enteredBy: uuid("entered_by"),
	enteredHuman: boolean("entered_human").default(false).notNull(),
	extended: boolean().default(false).notNull(),
	fromSpaceId: uuid("from_space_id"),
	fromAudience: text("from_audience"),
	exemptKind: text("exempt_kind"),
	returnAfter: timestamp("return_after", { withTimezone: true, mode: 'string' }),
	heldAt: timestamp("held_at", { withTimezone: true, mode: 'string' }),
	heldBy: uuid("held_by"),
	disputedAt: timestamp("disputed_at", { withTimezone: true, mode: 'string' }),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
	decidedBy: uuid("decided_by"),
	decidedVia: text("decided_via"),
	returnedTo: uuid("returned_to"),
	returns: integer().default(0).notNull(),
	supersedesId: uuid("supersedes_id"),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("org_reviews_cycle_check", sql`cycle >= 1`),
	check("org_reviews_decided_via_check", sql`decided_via = ANY (ARRAY['curator'::text, 'community'::text, 'auto'::text, 'author'::text, 'self'::text, 'system'::text])`),
	check("org_reviews_due_check", sql`(state <> 'unreviewed'::text) OR (return_after IS NOT NULL)`),
	check("org_reviews_entered_via_check", sql`entered_via = ANY (ARRAY['promote'::text, 'write'::text, 'version'::text, 'legacy'::text, 'public_profile'::text, 'space_guide'::text])`),
	check("org_reviews_exempt_check", sql`(state <> 'exempt'::text) OR (exempt_kind IS NOT NULL)`),
	check("org_reviews_exempt_kind_check", sql`exempt_kind = ANY (ARRAY['public_profile'::text, 'space_guide'::text, 'org_card'::text])`),
	check("org_reviews_from_audience_check", sql`from_audience = ANY (ARRAY['space'::text, 'people'::text])`),
	check("org_reviews_held_by_check", sql`(held_at IS NULL) = (held_by IS NULL)`),
	check("org_reviews_returns_check", sql`returns >= 0`),
	check("org_reviews_state_check", sql`state = ANY (ARRAY['unreviewed'::text, 'confirmed'::text, 'community'::text, 'exempt'::text, 'returned'::text, 'deleted'::text, 'left'::text, 'superseded'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "org_reviews_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [recordLocations.recordId],
			name: "org_reviews_record_id_fkey"
		}).onDelete("cascade"),
	index("org_reviews_due_idx").using("btree", table.returnAfter.asc().nullsLast().op("timestamptz_ops")).where(sql`(state = 'unreviewed'::text)`),
	index("org_reviews_held_idx").using("btree", table.instanceId.asc().nullsLast(), table.heldAt.asc().nullsLast()).where(sql`(held_at IS NOT NULL)`),
	index("org_reviews_state_idx").using("btree", table.instanceId.asc().nullsLast(), table.state.asc().nullsLast(), table.enteredAt.asc().nullsLast()),
]);

export const orgUnits = pgTable("org_units", {
	id: uuid().primaryKey().notNull(),
	code: text().notNull(),
	name: text().notNull(),
	parentId: uuid("parent_id"),
	instanceId: text("instance_id").notNull(),
	active: boolean().default(true).notNull(),
	attrs: jsonb().default({}).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "org_units_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "org_units_parent_id_fkey"
		}),
	index("org_units_parent_idx").using("btree", table.parentId.asc().nullsLast().op("uuid_ops")),
	unique("org_units_instance_id_code_key").on(table.code, table.instanceId),
]);

export const people = pgTable("people", {
	id: uuid().primaryKey().notNull(),
	login: text().notNull(),
	employeeId: text("employee_id"),
	displayName: text("display_name").notNull(),
	department: text(),
	managerLogin: text("manager_login"),
	role: text(),
	instanceId: text("instance_id").notNull(),
	ssoSubject: text("sso_subject"),
	active: boolean().default(true).notNull(),
	attrs: jsonb().default({}).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	notebook: boolean().default(true).notNull(),
	uploadDefault: text("upload_default"),
	morningNote: boolean("morning_note"),
}, (table) => [
	check("people_upload_default_check", sql`upload_default = ANY (ARRAY['closed'::text, 'open'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "people_instance_id_fkey"
		}),
	index("people_instance_idx").using("btree", table.instanceId.asc().nullsLast().op("text_ops")).where(sql`active`),
	unique("people_employee_id_key").on(table.employeeId),
	unique("people_login_key").on(table.login),
	unique("people_sso_subject_key").on(table.ssoSubject),
]);

export const personIdentities = pgTable("person_identities", {
	system: text().notNull(),
	externalId: text("external_id").notNull(),
	personId: uuid("person_id").notNull(),
	verified: boolean().default(false).notNull(),
	verifiedBy: uuid("verified_by"),
	verifiedAt: timestamp("verified_at", { withTimezone: true, mode: 'string' }),
	verifiedLabel: text("verified_label"),
	source: text(),
	active: boolean().default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("person_identities_system_check", sql`system = ANY (ARRAY['ad'::text, 'bitrix'::text, 'sap'::text, 'telegram'::text, 'hub'::text, 'sso'::text, 'other'::text])`),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "person_identities_person_id_fkey"
		}),
	foreignKey({
			columns: [table.verifiedBy],
			foreignColumns: [people.id],
			name: "person_identities_verified_by_fkey"
		}),
	index("person_identities_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.system, table.externalId], name: "person_identities_pkey"}),
]);

export const personOrgUnits = pgTable("person_org_units", {
	personId: uuid("person_id").notNull(),
	orgUnitId: uuid("org_unit_id").notNull(),
	relation: text().notNull(),
	source: text().default('org_table').notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("person_org_units_relation_check", sql`relation = ANY (ARRAY['member'::text, 'head'::text, 'deputy'::text])`),
	check("person_org_units_source_check", sql`source = ANY (ARRAY['org_table'::text, 'directory'::text, 'manual'::text])`),
	foreignKey({
			columns: [table.orgUnitId],
			foreignColumns: [orgUnits.id],
			name: "person_org_units_org_unit_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "person_org_units_person_id_fkey"
		}),
	index("person_org_units_unit_idx").using("btree", table.orgUnitId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.personId, table.orgUnitId, table.relation], name: "person_org_units_pkey"}),
]);

export const personalAdmins = pgTable("personal_admins", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	login: text().notNull(),
	personId: uuid("person_id").notNull(),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	confirmedBy: text("confirmed_by").notNull(),
	via: text().notNull(),
	endedAt: timestamp("ended_at", { withTimezone: true, mode: 'string' }),
	endedWhy: text("ended_why"),
}, (table) => [
	check("personal_admins_confirmed_by_check", sql`(length(confirmed_by) >= 1) AND (length(confirmed_by) <= 200)`),
	check("personal_admins_ended_check", sql`(ended_at IS NULL) = (ended_why IS NULL)`),
	check("personal_admins_ended_why_check", sql`(ended_why IS NULL) OR (ended_why = ANY (ARRAY['ended'::text, 'password_changed'::text, 'link_changed'::text, 'disabled'::text, 'code_changed'::text, 'login_removed'::text, 'directory_enabled'::text]))`),
	check("personal_admins_via_check", sql`via = ANY (ARRAY['cli'::text, 'panel'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "personal_admins_instance_id_fkey"
		}),
	uniqueIndex("personal_admins_live_login").using("btree", table.login.asc().nullsLast().op("text_ops")).where(sql`(ended_at IS NULL)`),
]);

export const personalCustody = pgTable("personal_custody", {
	spaceId: uuid("space_id").primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	custodianId: uuid("custodian_id"),
	basis: text().notNull(),
	levels: integer().default(0).notNull(),
	managerLogin: text("manager_login"),
	orgUnitIds: uuid("org_unit_ids").array().default([""]).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	assignedAt: timestamp("assigned_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	assignedBy: text("assigned_by"),
	reason: text(),
	meetingsWaiting: integer("meetings_waiting").default(0).notNull(),
	busyPasses: integer("busy_passes").default(0).notNull(),
	meetingsConflicts: integer("meetings_conflicts").default(0).notNull(),
	notifiedId: uuid("notified_id"),
	byOperator: text("by_operator"),
}, (table) => [
	check("personal_custody_basis_check", sql`basis = ANY (ARRAY['manager'::text, 'department_head'::text, 'admin'::text, 'manual'::text])`),
	check("personal_custody_busy_passes_check", sql`busy_passes >= 0`),
	check("personal_custody_levels_check", sql`levels >= 0`),
	check("personal_custody_meetings_conflicts_check", sql`meetings_conflicts >= 0`),
	check("personal_custody_meetings_waiting_check", sql`meetings_waiting >= 0`),
	check("personal_custody_reason_check", sql`(reason IS NULL) OR ((char_length(reason) >= 3) AND (char_length(reason) <= 200))`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "personal_custody_instance_id_fkey"
		}),
	index("personal_custody_custodian_idx").using("btree", table.custodianId.asc().nullsLast().op("uuid_ops")).where(sql`(custodian_id IS NOT NULL)`),
	unique("personal_custody_person_id_key").on(table.personId),
]);

export const recordLinks = pgTable("record_links", {
	id: uuid().primaryKey().notNull(),
	srcId: uuid("src_id").notNull(),
	dstId: uuid("dst_id").notNull(),
	srcClass: text("src_class").notNull(),
	dstClass: text("dst_class").notNull(),
	srcKey: uuid("src_key"),
	dstKey: uuid("dst_key"),
	relation: text().notNull(),
	status: text().notNull(),
	method: text().notNull(),
	confidence: real(),
	detailClass: text("detail_class").notNull(),
	processor: jsonb(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	decidedBy: uuid("decided_by"),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("record_links_confidence_check", sql`(confidence IS NULL) OR ((confidence >= (0)::double precision) AND (confidence <= (1)::double precision))`),
	check("record_links_decided", sql`(decided_by IS NULL) = (decided_at IS NULL)`),
	check("record_links_detail_class_check", sql`detail_class = ANY (ARRAY['open'::text, 'closed'::text])`),
	check("record_links_detail_strict", sql`(detail_class = 'closed'::text) OR ((src_class = 'open'::text) AND (dst_class = 'open'::text))`),
	check("record_links_dst_class_check", sql`dst_class = ANY (ARRAY['open'::text, 'closed'::text])`),
	check("record_links_method_check", sql`method = ANY (ARRAY['extracted_by_model'::text, 'stated_by_human'::text, 'inferred_by_agent'::text])`),
	check("record_links_model", sql`(method <> 'extracted_by_model'::text) OR (processor IS NOT NULL)`),
	check("record_links_not_self", sql`src_id <> dst_id`),
	check("record_links_relation_check", sql`relation = ANY (ARRAY['same'::text, 'refines'::text, 'replaces'::text, 'contradicts'::text, 'resolves'::text, 'derived_from'::text, 'echo_of'::text, 'corrects'::text])`),
	check("record_links_src_class_check", sql`src_class = ANY (ARRAY['open'::text, 'closed'::text])`),
	check("record_links_status_check", sql`status = ANY (ARRAY['proposed'::text, 'active'::text, 'confirmed'::text, 'rejected'::text, 'orphaned'::text])`),
	check("record_links_verdict", sql`(status <> ALL (ARRAY['confirmed'::text, 'rejected'::text])) OR (decided_by IS NOT NULL)`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [people.id],
			name: "record_links_created_by_fkey"
		}),
	foreignKey({
			columns: [table.decidedBy],
			foreignColumns: [people.id],
			name: "record_links_decided_by_fkey"
		}),
	foreignKey({
			columns: [table.dstId],
			foreignColumns: [recordLocations.recordId],
			name: "record_links_dst_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.srcId],
			foreignColumns: [recordLocations.recordId],
			name: "record_links_src_id_fkey"
		}).onDelete("cascade"),
	index("record_links_dst_idx").using("btree", table.dstId.asc().nullsLast().op("uuid_ops")),
	index("record_links_keys_idx").using("btree", table.srcKey.asc().nullsLast(), table.dstKey.asc().nullsLast(), table.relation.asc().nullsLast()).where(sql`((src_key IS NOT NULL) AND (dst_key IS NOT NULL))`),
	unique("record_links_pair_key").on(table.srcId, table.dstId, table.relation),
]);

export const recordLocations = pgTable("record_locations", {
	recordId: uuid("record_id").primaryKey().notNull(),
	class: text().notNull(),
	spaceId: uuid("space_id").notNull(),
	type: text().notNull(),
	ownerId: uuid("owner_id").notNull(),
	deleted: boolean().default(false).notNull(),
	sourceHash: bytea("source_hash"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
	deletedBy: uuid("deleted_by"),
	purgeAfter: timestamp("purge_after", { withTimezone: true, mode: 'string' }),
	deletedBatch: uuid("deleted_batch"),
	openCheck: jsonb("open_check"),
}, (table) => [
	check("record_locations_class_check", sql`class = ANY (ARRAY['open'::text, 'closed'::text])`),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [people.id],
			name: "record_locations_owner_id_fkey"
		}),
	foreignKey({
			columns: [table.spaceId],
			foreignColumns: [spaces.id],
			name: "record_locations_space_id_fkey"
		}),
	index("record_locations_owner_hash_idx").using("btree", table.ownerId.asc().nullsLast(), table.sourceHash.asc().nullsLast()).where(sql`(source_hash IS NOT NULL)`),
	index("record_locations_space_idx").using("btree", table.spaceId.asc().nullsLast(), table.class.asc().nullsLast()),
	index("record_locations_trash_idx").using("btree", table.deletedBatch.asc().nullsLast().op("uuid_ops")).where(sql`deleted`),
]);

export const roleGrants = pgTable("role_grants", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	roleCode: text("role_code").notNull(),
	actions: text().array().default(["view"]).notNull(),
	scopeKind: text("scope_kind").notNull(),
	scopeRef: text("scope_ref"),
	basisSource: text("basis_source").notNull(),
	basisRef: text("basis_ref"),
	approvedBy: text("approved_by"),
	approvedAt: timestamp("approved_at", { withTimezone: true, mode: 'string' }),
	validFrom: timestamp("valid_from", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	validTo: timestamp("valid_to", { withTimezone: true, mode: 'string' }),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	revokedBy: uuid("revoked_by"),
	instanceId: text("instance_id").notNull(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("role_grants_basis_source_check", sql`basis_source = ANY (ARRAY['org_table'::text, 'directory'::text, 'bitrix'::text, 'sap'::text, 'request'::text, 'manual'::text])`),
	check("role_grants_check", sql`(valid_to IS NULL) OR (valid_to > valid_from)`),
	check("role_grants_check1", sql`(scope_kind = ANY (ARRAY['org_unit'::text, 'org_branch'::text, 'space'::text, 'objects'::text])) = (scope_ref IS NOT NULL)`),
	check("role_grants_scope_kind_check", sql`scope_kind = ANY (ARRAY['own'::text, 'org_unit'::text, 'org_branch'::text, 'company'::text, 'space'::text, 'objects'::text, 'catalog'::text])`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [people.id],
			name: "role_grants_created_by_fkey"
		}),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "role_grants_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "role_grants_person_id_fkey"
		}),
	foreignKey({
			columns: [table.revokedBy],
			foreignColumns: [people.id],
			name: "role_grants_revoked_by_fkey"
		}),
	foreignKey({
			columns: [table.roleCode],
			foreignColumns: [roles.code],
			name: "role_grants_role_code_fkey"
		}),
	index("role_grants_expiry_idx").using("btree", table.validTo.asc().nullsLast().op("timestamptz_ops")).where(sql`((revoked_at IS NULL) AND (valid_to IS NOT NULL))`),
	index("role_grants_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(revoked_at IS NULL)`),
]);

export const roles = pgTable("roles", {
	code: text().primaryKey().notNull(),
	name: text().notNull(),
	description: text(),
	origin: text().notNull(),
	memoryEffect: text("memory_effect").notNull(),
	derived: boolean().default(false).notNull(),
	active: boolean().default(true).notNull(),
}, (table) => [
	check("roles_memory_effect_check", sql`memory_effect = ANY (ARRAY['none'::text, 'base'::text, 'space_owner'::text, 'space_reader'::text, 'admin'::text, 'audit'::text])`),
	check("roles_origin_check", sql`origin = ANY (ARRAY['memory'::text, 'hub'::text, 'service'::text, 'source_system'::text])`),
]);

export const runModeFlags = pgTable("run_mode_flags", {
	category: text().notNull(),
	key: text().notNull(),
	service: text().notNull(),
}, (table) => [
	primaryKey({ columns: [table.category, table.key], name: "run_mode_flags_pkey"}),
]);

export const securityAttestations = pgTable("security_attestations", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	kind: text().notNull(),
	subject: text().notNull(),
	valueSha256: bytea("value_sha256"),
	note: text(),
	attestedBy: uuid("attested_by").notNull(),
	attestedSession: uuid("attested_session"),
	attestedAt: timestamp("attested_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("security_attestations_kind_check", sql`kind = ANY (ARRAY['profile_weakening'::text, 'device_binding'::text, 'it_instructions'::text, 'gitlab_protected'::text, 'human_signer'::text, 'docker_user_filter'::text, 'machine_keys_destroyed'::text, 'host_hardened'::text, 'bridge_vm'::text, 'edge_proxy_dedicated'::text, 'release_signers_human'::text, 'e5_hostile_bridge'::text])`),
	check("security_attestations_note_check", sql`char_length(note) <= 300`),
	check("security_attestations_subject_check", sql`(char_length(subject) >= 1) AND (char_length(subject) <= 300)`),
	check("security_attestations_value_check", sql`(value_sha256 IS NULL) OR (octet_length(value_sha256) = 32)`),
	index("security_attestations_subject_idx").using("btree", table.instanceId.asc().nullsLast(), table.kind.asc().nullsLast(), table.subject.asc().nullsLast(), table.attestedAt.desc().nullsFirst()),
]);

export const securityModeChanges = pgTable("security_mode_changes", {
	id: uuid().primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	seq: bigint({ mode: "number" }).generatedAlwaysAsIdentity({ name: "security_mode_changes_seq_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	instanceId: text("instance_id").notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	fromMode: text("from_mode").notNull(),
	toMode: text("to_mode").notNull(),
	byPerson: uuid("by_person"),
	bySession: uuid("by_session"),
	reason: text(),
	flagsBefore: jsonb("flags_before").default({}).notNull(),
	flagsAfter: jsonb("flags_after").default({}).notNull(),
	keysRevoked: integer("keys_revoked").default(0).notNull(),
	sessionsRevoked: integer("sessions_revoked").default(0).notNull(),
	approvalsCancelled: integer("approvals_cancelled").default(0).notNull(),
	pendingId: uuid("pending_id"),
}, (table) => [
	check("security_mode_changes_from_mode_check", sql`from_mode = ANY (ARRAY['basic'::text, 'advanced'::text])`),
	check("security_mode_changes_reason_check", sql`char_length(reason) <= 500`),
	check("security_mode_changes_to_mode_check", sql`to_mode = ANY (ARRAY['basic'::text, 'advanced'::text])`),
	index("security_mode_changes_last_idx").using("btree", table.instanceId.asc().nullsLast(), table.seq.desc().nullsFirst()),
]);

export const securityModePending = pgTable("security_mode_pending", {
	id: uuid().primaryKey().notNull(),
	instanceId: text("instance_id").notNull(),
	toMode: text("to_mode").default('basic').notNull(),
	requestedBy: uuid("requested_by").notNull(),
	requestedSession: uuid("requested_session"),
	requestedAt: timestamp("requested_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	reason: text().notNull(),
	notBefore: timestamp("not_before", { withTimezone: true, mode: 'string' }).notNull(),
	approvedBy: uuid("approved_by"),
	approvedSession: uuid("approved_session"),
	approvedAt: timestamp("approved_at", { withTimezone: true, mode: 'string' }),
	cancelledAt: timestamp("cancelled_at", { withTimezone: true, mode: 'string' }),
	cancelledBy: uuid("cancelled_by"),
	cancelledVia: text("cancelled_via"),
	executedAt: timestamp("executed_at", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	approvedAnchorsSerial: bigint("approved_anchors_serial", { mode: "number" }),
}, (table) => [
	check("security_mode_pending_cancel_check", sql`(cancelled_at IS NULL) = (cancelled_via IS NULL)`),
	check("security_mode_pending_cancelled_via_check", sql`cancelled_via = ANY (ARRAY['admin'::text, 'cli'::text, 'mode_changed'::text])`),
	check("security_mode_pending_executed_check", sql`(executed_at IS NULL) OR (((approved_by IS NOT NULL) OR (approved_anchors_serial IS NOT NULL)) AND (cancelled_at IS NULL))`),
	check("security_mode_pending_other_signer_check", sql`(approved_by IS NULL) OR (approved_by <> requested_by)`),
	check("security_mode_pending_reason_check", sql`(char_length(reason) >= 20) AND (char_length(reason) <= 500)`),
	check("security_mode_pending_signature_check", sql`(approved_by IS NULL) OR (approved_anchors_serial IS NULL)`),
	check("security_mode_pending_to_check", sql`to_mode = 'basic'::text`),
	uniqueIndex("security_mode_pending_open_idx").using("btree", table.instanceId.asc().nullsLast().op("text_ops")).where(sql`((cancelled_at IS NULL) AND (executed_at IS NULL))`),
	uniqueIndex("security_mode_pending_retire_once_idx").using("btree", table.instanceId.asc().nullsLast(), table.approvedAnchorsSerial.asc().nullsLast()).where(sql`(approved_anchors_serial IS NOT NULL)`),
]);

export const serviceHeartbeats = pgTable("service_heartbeats", {
	instanceId: text("instance_id").notNull(),
	service: text().notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	version: text(),
	runMode: text("run_mode").notNull(),
	detail: jsonb().default({}).notNull(),
}, (table) => [
	check("service_heartbeats_run_mode_check", sql`run_mode = ANY (ARRAY['user'::text, 'system'::text, 'container'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "service_heartbeats_instance_id_fkey"
		}),
	primaryKey({ columns: [table.instanceId, table.service], name: "service_heartbeats_pkey"}),
]);

export const services = pgTable("services", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	kind: text().notNull(),
	oboAllowed: boolean("obo_allowed").default(false).notNull(),
	oboRead: boolean("obo_read").default(false).notNull(),
	allowedOps: text("allowed_ops").array().default([""]).notNull(),
	tier: text().notNull(),
	instanceId: text("instance_id").notNull(),
	active: boolean().default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	writeSpaceId: uuid("write_space_id"),
}, (table) => [
	check("services_kind_check", sql`kind = ANY (ARRAY['transcriber'::text, 'chat'::text, 'meeting_assistant'::text, 'converter'::text, 'audio_agent'::text, 'pipeline'::text, 'other'::text])`),
	check("services_tier_check", sql`tier = ANY (ARRAY['T0'::text, 'T1'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "services_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.writeSpaceId],
			foreignColumns: [spaces.id],
			name: "services_write_space_id_fkey"
		}),
	unique("services_name_key").on(table.name),
]);

export const settings = pgTable("settings", {
	instanceId: text("instance_id").notNull(),
	category: text().notNull(),
	key: text().notNull(),
	value: jsonb(),
	secret: boolean().default(false).notNull(),
	encKid: text("enc_kid"),
	required: boolean().default(false).notNull(),
	description: text(),
	defaultValue: jsonb("default_value"),
	updatedBy: uuid("updated_by"),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("settings_category_check", sql`category = ANY (ARRAY['models'::text, 'retrieval'::text, 'storage'::text, 'integrations'::text, 'processing'::text, 'limits'::text, 'search'::text, 'access'::text, 'ldap'::text, 'oidc'::text, 'oauth'::text, 'smtp'::text, 'meetings'::text, 'open_check'::text, 'observability'::text, 'onboarding'::text, 'topics'::text, 'approvals'::text, 'edge'::text, 'admin'::text, 'security'::text, 'locale'::text, 'agent_auth'::text])`),
	check("settings_check", sql`(NOT secret) OR (value IS NULL) OR (enc_kid IS NOT NULL)`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "settings_instance_id_fkey"
		}),
	primaryKey({ columns: [table.instanceId, table.category, table.key], name: "settings_pkey"}),
]);

export const setupMode = pgTable("setup_mode", {
	instanceId: text("instance_id").primaryKey().notNull(),
	until: timestamp({ withTimezone: true, mode: 'string' }),
	openedAt: timestamp("opened_at", { withTimezone: true, mode: 'string' }),
	openedByKind: text("opened_by_kind"),
	openedBy: uuid("opened_by"),
	openedSession: uuid("opened_session"),
	closedAt: timestamp("closed_at", { withTimezone: true, mode: 'string' }),
	closedByKind: text("closed_by_kind"),
	closedBy: uuid("closed_by"),
}, (table) => [
	check("setup_mode_closed_by_kind_check", sql`closed_by_kind = ANY (ARRAY['system_key'::text, 'cli'::text, 'person'::text, 'local_admin'::text, 'expired'::text, 'advanced'::text, 'upgrade'::text])`),
	check("setup_mode_closed_check", sql`(closed_at IS NULL) = (closed_by_kind IS NULL)`),
	check("setup_mode_opened_by_kind_check", sql`opened_by_kind = ANY (ARRAY['first_run'::text, 'person'::text])`),
	check("setup_mode_opened_check", sql`((opened_at IS NULL) = (until IS NULL)) AND ((opened_at IS NULL) = (opened_by_kind IS NULL))`),
	check("setup_mode_state_check", sql`(opened_at IS NOT NULL) OR (closed_at IS NOT NULL)`),
]);

export const setupModeWrites = pgTable("setup_mode_writes", {
	instanceId: text("instance_id").notNull(),
	category: text().notNull(),
	key: text().notNull(),
	valueFp: text("value_fp").notNull(),
	writer: text().notNull(),
	writtenAt: timestamp("written_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("setup_mode_writes_writer_check", sql`writer = ANY (ARRAY['provision'::text, 'system_key'::text])`),
	primaryKey({ columns: [table.instanceId, table.category, table.key], name: "setup_mode_writes_pkey"}),
]);

export const spaceGroups = pgTable("space_groups", {
	id: uuid().primaryKey().notNull(),
	spaceId: uuid("space_id").notNull(),
	groupDn: text("group_dn").notNull(),
	groupKey: text("group_key").notNull(),
	groupGuid: text("group_guid"),
	displayName: text("display_name").notNull(),
	role: text().default('member').notNull(),
	addedBy: uuid("added_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	status: text().default('pending').notNull(),
	membersSeen: integer("members_seen"),
	membersMatched: integer("members_matched"),
	syncedAt: timestamp("synced_at", { withTimezone: true, mode: 'string' }),
	missingSince: timestamp("missing_since", { withTimezone: true, mode: 'string' }),
	lastError: text("last_error"),
}, (table) => [
	check("space_groups_members_matched_check", sql`members_matched >= 0`),
	check("space_groups_members_seen_check", sql`members_seen >= 0`),
	check("space_groups_role_check", sql`role = ANY (ARRAY['member'::text, 'reader'::text])`),
	check("space_groups_status_check", sql`status = ANY (ARRAY['pending'::text, 'ok'::text, 'missing'::text, 'too_large'::text, 'error'::text])`),
	foreignKey({
			columns: [table.addedBy],
			foreignColumns: [people.id],
			name: "space_groups_added_by_fkey"
		}),
	foreignKey({
			columns: [table.spaceId],
			foreignColumns: [spaces.id],
			name: "space_groups_space_id_fkey"
		}).onDelete("cascade"),
	index("space_groups_key_idx").using("btree", table.groupKey.asc().nullsLast().op("text_ops")),
	unique("space_groups_space_id_group_key_key").on(table.spaceId, table.groupKey),
]);

export const spaceInvites = pgTable("space_invites", {
	spaceId: uuid("space_id").notNull(),
	login: text().notNull(),
	instanceId: text("instance_id").notNull(),
	role: text().default('member').notNull(),
	displayName: text("display_name"),
	department: text(),
	invitedBy: uuid("invited_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	check("space_invites_login_check", sql`(login = lower(login)) AND ((char_length(login) >= 3) AND (char_length(login) <= 254))`),
	check("space_invites_role_check", sql`role = ANY (ARRAY['member'::text, 'reader'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "space_invites_instance_id_fkey"
		}),
	index("space_invites_login_idx").using("btree", table.login.asc().nullsLast().op("text_ops")),
	primaryKey({ columns: [table.spaceId, table.login], name: "space_invites_pkey"}),
]);

export const spaceMembers = pgTable("space_members", {
	spaceId: uuid("space_id").notNull(),
	personId: uuid("person_id").notNull(),
	role: text().notNull(),
	addedBy: uuid("added_by"),
	addedAt: timestamp("added_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	source: text().default('manual').notNull(),
	grantId: uuid("grant_id"),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("space_members_role_check", sql`role = ANY (ARRAY['owner'::text, 'member'::text, 'reader'::text])`),
	check("space_members_source_check", sql`source = ANY (ARRAY['manual'::text, 'org'::text, 'grant'::text, 'group'::text])`),
	foreignKey({
			columns: [table.addedBy],
			foreignColumns: [people.id],
			name: "space_members_added_by_fkey"
		}),
	foreignKey({
			columns: [table.grantId],
			foreignColumns: [roleGrants.id],
			name: "space_members_grant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "space_members_person_id_fkey"
		}),
	foreignKey({
			columns: [table.spaceId],
			foreignColumns: [spaces.id],
			name: "space_members_space_id_fkey"
		}).onDelete("cascade"),
	index("space_members_derived_idx").using("btree", table.personId.asc().nullsLast(), table.source.asc().nullsLast()).where(sql`(source <> 'manual'::text)`),
	index("space_members_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.spaceId, table.personId], name: "space_members_pkey"}),
]);

export const spaceMoves = pgTable("space_moves", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	recordId: uuid("record_id").notNull(),
	fromSpaceId: uuid("from_space_id").notNull(),
	toSpaceId: uuid("to_space_id").notNull(),
	fromAudience: text("from_audience"),
	actorId: uuid("actor_id"),
	op: text().notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("space_moves_changed", sql`from_space_id <> to_space_id`),
	check("space_moves_from_audience_check", sql`from_audience = ANY (ARRAY['space'::text, 'people'::text])`),
	check("space_moves_op_check", sql`op = ANY (ARRAY['promote'::text, 'move_space'::text, 'return'::text])`),
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [recordLocations.recordId],
			name: "space_moves_record_id_fkey"
		}).onDelete("cascade"),
	index("space_moves_record_idx").using("btree", table.recordId.asc().nullsLast(), table.at.desc().nullsFirst()),
]);

export const spaces = pgTable("spaces", {
	id: uuid().primaryKey().notNull(),
	slug: text().notNull(),
	kind: text().notNull(),
	name: text().notNull(),
	description: text(),
	ownerId: uuid("owner_id"),
	instanceId: text("instance_id").notNull(),
	defaultClass: text("default_class").notNull(),
	readme: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	createdBy: uuid("created_by"),
	createdVia: text("created_via"),
	archivedAt: timestamp("archived_at", { withTimezone: true, mode: 'string' }),
	archivedBy: uuid("archived_by"),
	orgUnitId: uuid("org_unit_id"),
}, (table) => [
	check("spaces_archived_by_check", sql`(archived_by IS NULL) OR (archived_at IS NOT NULL)`),
	check("spaces_created_via_check", sql`created_via = ANY (ARRAY['workplace'::text, 'mcp'::text, 'admin'::text, 'org_table'::text])`),
	check("spaces_default_class_check", sql`default_class = ANY (ARRAY['open'::text, 'closed'::text])`),
	check("spaces_kind_check", sql`kind = ANY (ARRAY['personal'::text, 'team'::text, 'org'::text, 'project'::text])`),
	check("spaces_owner_required", sql`(kind = 'org'::text) OR (owner_id IS NOT NULL)`),
	check("spaces_slug_check", sql`slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'::text`),
	foreignKey({
			columns: [table.archivedBy],
			foreignColumns: [people.id],
			name: "spaces_archived_by_fkey"
		}),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [people.id],
			name: "spaces_created_by_fkey"
		}),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "spaces_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.orgUnitId],
			foreignColumns: [orgUnits.id],
			name: "spaces_org_unit_id_fkey"
		}),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [people.id],
			name: "spaces_owner_id_fkey"
		}),
	index("spaces_created_by_idx").using("btree", table.createdBy.asc().nullsLast().op("uuid_ops")).where(sql`((created_by IS NOT NULL) AND (archived_at IS NULL))`),
	index("spaces_created_idx").using("btree", table.instanceId.asc().nullsLast(), table.createdAt.desc().nullsFirst()),
	unique("spaces_slug_key").on(table.slug),
	uniqueIndex("spaces_one_org_per_instance").using("btree", table.instanceId.asc().nullsLast().op("text_ops")).where(sql`(kind = 'org'::text)`),
	uniqueIndex("spaces_one_per_org_unit").using("btree", table.orgUnitId.asc().nullsLast().op("uuid_ops")).where(sql`(org_unit_id IS NOT NULL)`),
	uniqueIndex("spaces_one_personal_per_person").using("btree", table.ownerId.asc().nullsLast().op("uuid_ops")).where(sql`(kind = 'personal'::text)`),
]);

export const testPurgeMarks = pgTable("test_purge_marks", {
	kind: text().notNull(),
	targetId: uuid("target_id").notNull(),
	instanceId: text("instance_id").notNull(),
	planSha: text("plan_sha").notNull(),
	basis: text().notNull(),
	evidence: text().array().notNull(),
	markedAt: timestamp("marked_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("test_purge_marks_basis_check", sql`basis ~ '^approval [0-9]+(; [^\n]{0,80})?$'::text`),
	check("test_purge_marks_evidence_check", sql`cardinality(evidence) >= 1`),
	check("test_purge_marks_kind_check", sql`kind = ANY (ARRAY['org_unit'::text, 'service'::text])`),
	check("test_purge_marks_plan_sha_check", sql`plan_sha ~ '^[0-9a-f]{64}$'::text`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "test_purge_marks_instance_id_fkey"
		}),
	primaryKey({ columns: [table.kind, table.targetId], name: "test_purge_marks_pkey"}),
]);

export const uploadDailyUsage = pgTable("upload_daily_usage", {
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	day: date().notNull(),
	files: integer().default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bytes: bigint({ mode: "number" }).default(0).notNull(),
	notedAt: timestamp("noted_at", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("upload_daily_usage_bytes_check", sql`bytes >= 0`),
	check("upload_daily_usage_files_check", sql`files >= 0`),
	index("upload_daily_usage_day_idx").using("btree", table.instanceId.asc().nullsLast(), table.day.asc().nullsLast()),
	primaryKey({ columns: [table.instanceId, table.personId, table.day], name: "upload_daily_usage_pkey"}),
]);

export const uploadTickets = pgTable("upload_tickets", {
	id: uuid().primaryKey().notNull(),
	tokenHash: bytea("token_hash").notNull(),
	instanceId: text("instance_id").notNull(),
	personId: uuid("person_id").notNull(),
	keyId: uuid("key_id").notNull(),
	channel: text().notNull(),
	meeting: jsonb().notNull(),
	maxBytes: integer("max_bytes").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
	recordId: uuid("record_id"),
}, (table) => [
	check("upload_tickets_channel_check", sql`channel = ANY (ARRAY['agent'::text, 'script'::text])`),
	check("upload_tickets_check", sql`expires_at > created_at`),
	check("upload_tickets_max_bytes_check", sql`max_bytes > 0`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "upload_tickets_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.keyId],
			foreignColumns: [apiKeys.id],
			name: "upload_tickets_key_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "upload_tickets_person_id_fkey"
		}),
	index("upload_tickets_expires_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	unique("upload_tickets_token_hash_key").on(table.tokenHash),
]);

export const userSessions = pgTable("user_sessions", {
	id: uuid().primaryKey().notNull(),
	tokenHash: bytea("token_hash").notNull(),
	personId: uuid("person_id").notNull(),
	instanceId: text("instance_id").notNull(),
	source: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	endedAt: timestamp("ended_at", { withTimezone: true, mode: 'string' }),
	endedReason: text("ended_reason"),
	ip: inet(),
	userAgent: text("user_agent"),
	authTime: timestamp("auth_time", { withTimezone: true, mode: 'string' }),
	secondFactor: text("second_factor"),
}, (table) => [
	check("user_sessions_check", sql`(ended_at IS NULL) = (ended_reason IS NULL)`),
	check("user_sessions_ended_reason_check", sql`ended_reason = ANY (ARRAY['logout'::text, 'ended_by_person'::text, 'end_all'::text, 'deactivated'::text, 'expired'::text, 'hook_off'::text, 'idle'::text, 'config_changed'::text])`),
	check("user_sessions_second_factor_check", sql`second_factor = ANY (ARRAY['totp'::text, 'recovery'::text])`),
	check("user_sessions_second_factor_source_check", sql`(second_factor IS NULL) OR (source = 'local'::text)`),
	check("user_sessions_source_check", sql`source = ANY (ARRAY['ldap'::text, 'oidc'::text, 'test'::text, 'local'::text])`),
	foreignKey({
			columns: [table.instanceId],
			foreignColumns: [instances.id],
			name: "user_sessions_instance_id_fkey"
		}),
	foreignKey({
			columns: [table.personId],
			foreignColumns: [people.id],
			name: "user_sessions_person_id_fkey"
		}),
	index("user_sessions_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(ended_at IS NULL)`),
	unique("user_sessions_token_hash_key").on(table.tokenHash),
]);

export const spaceMembersEffective = pgView("space_members_effective", {	spaceId: uuid("space_id"),
	personId: uuid("person_id"),
	role: text(),
	source: text(),
	grantId: uuid("grant_id"),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
}).as(sql`SELECT m.space_id, m.person_id, m.role, m.source, m.grant_id, m.expires_at FROM space_members m JOIN people p ON p.id = m.person_id AND p.active WHERE m.expires_at IS NULL OR m.expires_at > now()`);

export const vAdminWebauthnStatus = pgView("v_admin_webauthn_status", {	instanceId: text("instance_id"),
	personId: uuid("person_id"),
	activeKeys: integer("active_keys"),
}).as(sql`SELECT instance_id, person_id, count(*) FILTER (WHERE disabled_at IS NULL)::integer AS active_keys FROM admin_webauthn_credentials GROUP BY instance_id, person_id`);

export const vAuthcheckAdLinks = pgView("v_authcheck_ad_links", {	personId: uuid("person_id"),
	externalId: text("external_id"),
	verified: boolean(),
	active: boolean(),
}).with({"securityBarrier":true}).as(sql`SELECT person_id, external_id, verified, active FROM person_identities i WHERE system = 'ad'::text`);

export const vAuthcheckSettings = pgView("v_authcheck_settings", {	instanceId: text("instance_id"),
	category: text(),
	key: text(),
	value: jsonb(),
	secret: boolean(),
	encKid: text("enc_kid"),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT instance_id, category, key, value, secret, enc_kid, updated_at FROM settings s WHERE ((category = ANY (ARRAY['edge'::text, 'ldap'::text])) OR category = 'admin'::text AND (key = ANY (ARRAY['webauthn_required'::text, 'webauthn_min_keys'::text])) OR category = 'locale'::text AND (key = ANY (ARRAY['language'::text, 'product_name'::text])) OR category = 'access'::text AND key = 'test_sessions'::text) AND (NOT secret OR category = 'ldap'::text AND key = 'bind_password'::text)`);

export const vAuthcheckWorkplaceSignin = pgView("v_authcheck_workplace_signin", {	personId: uuid("person_id"),
	instanceId: text("instance_id"),
	signedInAt: timestamp("signed_in_at", { withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT person_id, instance_id, max(COALESCE(auth_time, created_at)) AS signed_in_at FROM user_sessions s GROUP BY person_id, instance_id`);

export const vCallexecSettings = pgView("v_callexec_settings", {	instanceId: text("instance_id"),
	key: text(),
	value: jsonb(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT instance_id, key, value, updated_at FROM settings s WHERE category = 'edge'::text AND NOT secret AND (key = ANY (ARRAY['c2_enabled'::text, 'c2_actions'::text, 'c2_pause'::text, 'calls_wait_sec'::text, 'calls_body_max_mib'::text, 'calls_upload_link_sec'::text, 'quota_daily'::text, 'bridge_url'::text, 'search_semantic'::text]))`);

export const vEdgeCanaryHashes = pgView("v_edge_canary_hashes", {	markerSha256: text("marker_sha256"),
}).with({"securityBarrier":true}).as(sql`SELECT encode(sha256(convert_to(marker, 'UTF8'::name)), 'hex'::text) AS marker_sha256 FROM edge_canaries c`);

export const vEdgeCanaryScanHashes = pgView("v_edge_canary_scan_hashes", {	markerSha256: text("marker_sha256"),
}).with({"securityBarrier":true}).as(sql`SELECT encode(sha256(convert_to(marker, 'UTF8'::name)), 'hex'::text) AS marker_sha256 FROM edge_canaries c ORDER BY created_at DESC, record_id LIMIT 256`);

export const vEdgeEntitiesControl = pgView("v_edge_entities_control", {	entityId: uuid("entity_id"),
	kind: text(),
	name: text(),
	slug: text(),
}).with({"securityBarrier":true}).as(sql`SELECT id AS entity_id, kind, display_name AS name, external_id AS slug FROM entities e WHERE kind = 'project'::text AND external_system = 'memory'::text AND external_id IS NOT NULL AND (EXISTS ( SELECT 1 FROM edge_state es WHERE es.kind = 'entity'::text AND es.id = e.id AND es.gen > COALESCE(es.tomb_gen, 0::bigint)))`);

export const vEdgeExportSettings = pgView("v_edge_export_settings", {	instanceId: text("instance_id"),
	key: text(),
	value: jsonb(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	version: bigint({ mode: "number" }),
}).with({"securityBarrier":true}).as(sql`SELECT s.instance_id, k.name AS key, COALESCE(s.value, s.default_value) AS value, floor(EXTRACT(epoch FROM s.updated_at) * 1000::numeric)::bigint AS version FROM settings s JOIN edge_meta_keys k ON k.category = s.category AND k.key = s.key WHERE NOT s.secret UNION ALL SELECT s.instance_id, 'export_enabled'::text AS key, COALESCE(s.value, s.default_value) AS value, floor(EXTRACT(epoch FROM s.updated_at) * 1000::numeric)::bigint AS version FROM settings s WHERE s.category = 'edge'::text AND s.key = 'export_enabled'::text AND NOT s.secret`);

export const vEdgeGateControl = pgView("v_edge_gate_control", {	recordId: uuid("record_id"),
	spaceId: uuid("space_id"),
	ownerId: uuid("owner_id"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	gen: bigint({ mode: "number" }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	tombGen: bigint("tomb_gen", { mode: "number" }),
	c1: boolean(),
	c2: boolean(),
	c3: boolean(),
	c4: boolean(),
	c5: boolean(),
	c9Control: boolean("c9_control"),
	canary: boolean(),
	ok: boolean(),
	orgReviewState: text("org_review_state"),
}).with({"securityBarrier":true}).as(sql`SELECT record_id, space_id, owner_id, gen, tomb_gen, c1, c2, c3, c4, c5, c9_control, canary, c1 AND c2 AND c3 AND c4 AND c5 AND c9_control AND NOT canary AS ok, ( SELECT o.state FROM org_reviews o WHERE o.record_id = q.record_id) AS org_review_state FROM ( SELECT l.record_id, l.space_id, l.owner_id, COALESCE(es.gen, 0::bigint) AS gen, es.tomb_gen, l.class = 'open'::text AND NOT l.deleted AS c1, NOT (EXISTS ( SELECT 1 FROM class_moves m WHERE m.record_id = l.record_id AND (m.status = ANY (ARRAY['pending'::text, 'copying'::text, 'verifying'::text])))) AS c2, NOT (EXISTS ( SELECT 1 FROM edge_hold h WHERE h.record_id = l.record_id)) AS c3, l.open_check IS NULL AS c4, NOT (EXISTS ( SELECT 1 FROM org_reviews o WHERE o.record_id = l.record_id AND o.held_at IS NOT NULL)) AS c5, s.archived_at IS NULL AND s.slug <> 'demo-showcase'::text AND NOT (COALESCE(op.attrs ->> 'demo'::text, ''::text) = 'true'::text OR COALESCE(lower(op.login) = ANY (tp_showcase_logins()), false)) AND NOT (EXISTS ( SELECT 1 FROM people sp WHERE sp.id = s.owner_id AND (COALESCE(sp.attrs ->> 'demo'::text, ''::text) = 'true'::text OR (lower(sp.login) = ANY (tp_showcase_logins()))))) AND NOT (EXISTS ( SELECT 1 FROM org_units u WHERE u.id = s.org_unit_id AND u.code = 'demo'::text)) AS c9_control, (EXISTS ( SELECT 1 FROM edge_canaries c WHERE c.record_id = l.record_id)) AS canary FROM record_locations l JOIN spaces s ON s.id = l.space_id LEFT JOIN people op ON op.id = l.owner_id LEFT JOIN edge_state es ON es.kind = 'record'::text AND es.id = l.record_id) q`);

export const vEdgeInnerSettings = pgView("v_edge_inner_settings", {	instanceId: text("instance_id"),
	path: text(),
	value: jsonb(),
}).with({"securityBarrier":true}).as(sql`SELECT instance_id, (category || '.'::text) || key AS path, COALESCE(value, default_value) AS value FROM settings s WHERE (category = 'edge'::text OR category = 'locale'::text AND (key = ANY (ARRAY['language'::text, 'product_name'::text]))) AND NOT secret`);

export const vEdgeLinksControl = pgView("v_edge_links_control", {	id: uuid(),
	srcId: uuid("src_id"),
	dstId: uuid("dst_id"),
	relation: text(),
	status: text(),
}).with({"securityBarrier":true}).as(sql`SELECT k.id, k.src_id, k.dst_id, k.relation, k.status FROM record_links k JOIN v_edge_gate_control a ON a.record_id = k.src_id AND a.ok JOIN v_edge_gate_control b ON b.record_id = k.dst_id AND b.ok WHERE (k.status = ANY (ARRAY['active'::text, 'confirmed'::text])) AND k.detail_class = 'open'::text`);

export const vEdgeLoginLinks = pgView("v_edge_login_links", {	linkId: uuid("link_id"),
	instanceId: text("instance_id"),
	kind: text(),
	codeHash: text("code_hash"),
	state: text(),
	personId: uuid("person_id"),
	clientKind: text("client_kind"),
	sourceNetworks: text("source_networks"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }),
}).with({"securityBarrier":true}).as(sql`SELECT id AS link_id, instance_id, kind, encode(code_hash, 'hex'::text) AS code_hash, state, person_id, client_kind, ARRAY( SELECT u.n::text AS n FROM unnest(l.source_networks) WITH ORDINALITY u(n, i) ORDER BY u.i) AS source_networks, generation FROM login_links l`);

export const vEdgeProjection = pgView("v_edge_projection", {	personId: uuid("person_id"),
	spaceId: uuid("space_id"),
	canRead: boolean("can_read"),
	canWriteOpen: boolean("can_write_open"),
	until: timestamp({ withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT p.id AS person_id, s.id AS space_id, true AS can_read, (s.default_class = 'open'::text OR s.kind = 'personal'::text AND s.owner_id = p.id AND p.notebook) AND (s.kind = 'personal'::text AND s.owner_id = p.id OR s.kind <> 'personal'::text AND s.owner_id = p.id AND s.org_unit_id IS NULL OR s.kind <> 'personal'::text AND (EXISTS ( SELECT 1 FROM space_members_effective w WHERE w.space_id = s.id AND w.person_id = p.id AND (w.role = ANY (ARRAY['owner'::text, 'member'::text]))))) AND (COALESCE(p.attrs ->> 'demo'::text, ''::text) <> 'true'::text OR s.kind = 'personal'::text AND s.owner_id = p.id OR starts_with(s.slug, 'demo-'::text)) AS can_write_open, CASE WHEN s.kind = 'personal'::text OR s.kind = 'org'::text AND COALESCE(p.attrs ->> 'demo'::text, ''::text) <> 'true'::text THEN NULL::timestamp with time zone ELSE m.expires_at END AS until FROM people p JOIN external_access ea ON ea.person_id = p.id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL JOIN spaces s ON s.instance_id = p.instance_id AND s.archived_at IS NULL LEFT JOIN space_members_effective m ON m.space_id = s.id AND m.person_id = p.id AND s.kind <> 'personal'::text WHERE p.active AND (s.kind = 'personal'::text AND s.owner_id = p.id OR s.kind = 'org'::text AND p.active AND COALESCE(p.attrs ->> 'demo'::text, ''::text) <> 'true'::text OR m.person_id IS NOT NULL)`);

export const vEdgeSpaces = pgView("v_edge_spaces", {	spaceId: uuid("space_id"),
	slug: text(),
	title: text(),
	kind: text(),
	description: text(),
	readme: text(),
}).with({"securityBarrier":true}).as(sql`SELECT id AS space_id, slug, name AS title, kind, description, readme FROM spaces s WHERE archived_at IS NULL AND slug <> 'demo-showcase'::text AND NOT (EXISTS ( SELECT 1 FROM people sp WHERE sp.id = s.owner_id AND (COALESCE(sp.attrs ->> 'demo'::text, ''::text) = 'true'::text OR (lower(sp.login) = ANY (tp_showcase_logins()))))) AND NOT (EXISTS ( SELECT 1 FROM org_units u WHERE u.id = s.org_unit_id AND u.code = 'demo'::text)) AND ((EXISTS ( SELECT 1 FROM v_edge_gate_control g WHERE g.space_id = s.id AND g.ok)) OR (EXISTS ( SELECT 1 FROM edge_state es WHERE es.kind = 'space'::text AND es.id = s.id AND es.gen > COALESCE(es.tomb_gen, 0::bigint))) OR kind = 'project'::text AND default_class = 'open'::text AND (EXISTS ( SELECT 1 FROM space_members_effective m JOIN external_access ea ON ea.person_id = m.person_id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL WHERE m.space_id = s.id)))`);

export const vMemoryAdmins = pgView("v_memory_admins", {	personId: uuid("person_id"),
}).as(sql`SELECT DISTINCT person_id FROM ( SELECT g.person_id FROM role_grants g WHERE g.role_code = 'memory_admin'::text AND g.revoked_at IS NULL AND (g.valid_to IS NULL OR g.valid_to > now()) AND g.valid_from <= now() UNION ALL SELECT a.person_id FROM admin_users a WHERE a.person_id IS NOT NULL AND a.disabled_at IS NULL) x`);

export const vPeopleAdUntil = pgView("v_people_ad_until", {	personId: uuid("person_id"),
	adOkUntil: timestamp("ad_ok_until", { withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT ea.person_id, CASE WHEN NOT ea.ad_ok OR ea.ad_checked_at IS NULL THEN COALESCE(ea.ad_checked_at, '1970-01-01 00:00:00+00'::timestamp with time zone) ELSE ea.ad_checked_at + make_interval(hours => ( SELECT LEAST(GREATEST(COALESCE( CASE WHEN jsonb_typeof(COALESCE(s.value, s.default_value)) = 'number'::text THEN (COALESCE(s.value, s.default_value) #>> '{}'::text[])::numeric ELSE NULL::numeric END, 24::numeric), 1::numeric), 72::numeric)::integer AS "least" FROM ( SELECT 1 AS "?column?") one LEFT JOIN settings s ON s.instance_id = p.instance_id AND s.category = 'edge'::text AND s.key = 'ad_state_max_age_hours'::text)) END AS ad_ok_until FROM external_access ea JOIN people p ON p.id = ea.person_id AND p.active WHERE ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL`);

export const vPeopleMin = pgView("v_people_min", {	personId: uuid("person_id"),
	displayName: text("display_name"),
	active: boolean(),
	externalAccess: boolean("external_access"),
	loginLc: text("login_lc"),
	email: text(),
}).with({"securityBarrier":true}).as(sql`SELECT p.id AS person_id, p.display_name, p.active, ea.person_id IS NOT NULL AS external_access, CASE WHEN ea.person_id IS NOT NULL AND ea.ad_ok THEN lower(p.login) ELSE NULL::text END AS login_lc, CASE WHEN ea.person_id IS NOT NULL AND ea.ad_ok THEN p.login ELSE NULL::text END AS email FROM people p LEFT JOIN external_access ea ON ea.person_id = p.id AND ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL AND p.active WHERE COALESCE(p.attrs ->> 'demo'::text, ''::text) <> 'true'::text AND NOT COALESCE(lower(p.login) = ANY (tp_showcase_logins()), false) AND (ea.person_id IS NOT NULL OR (EXISTS ( SELECT 1 FROM v_edge_gate_control g WHERE g.owner_id = p.id AND g.ok)) OR (EXISTS ( SELECT 1 FROM edge_state es WHERE es.kind = 'person'::text AND es.id = p.id AND es.gen > COALESCE(es.tomb_gen, 0::bigint))))`);

export const vPeoplePaused = pgView("v_people_paused", {	personId: uuid("person_id"),
	paused: boolean(),
}).with({"securityBarrier":true}).as(sql`SELECT ea.person_id, ea.paused_at IS NOT NULL AS paused FROM external_access ea JOIN people p ON p.id = ea.person_id AND p.active WHERE ea.enabled_at IS NOT NULL AND ea.disabled_at IS NULL`);

export const vProbeConnect = pgView("v_probe_connect", {	instanceId: text("instance_id"),
	key: text(),
	value: jsonb(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
	category: text(),
}).with({"securityBarrier":true}).as(sql`SELECT instance_id, key, value, updated_at, category FROM settings s WHERE NOT secret AND (category = 'edge'::text AND (key = ANY (ARRAY['probe_connect_addr'::text, 'probe_inner_hosts'::text])) OR category = 'access'::text AND key = 'trusted_proxies'::text)`);

export const vProbeSettings = pgView("v_probe_settings", {	instanceId: text("instance_id"),
	key: text(),
	value: jsonb(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT instance_id, key, value, updated_at FROM settings s WHERE category = 'edge'::text AND NOT secret AND (key = ANY (ARRAY['probe_enabled'::text, 'probe_base_url'::text, 'probe_interval_min'::text, 'synthetic_login_enabled'::text, 'synthetic_login_account'::text, 'synthetic_login_interval_min'::text]))`);
