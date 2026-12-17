// Generated TypeScript representation of the SQL definitions in contracts/schema/ using drizzle-kit 0.31.11.
// The SQL definitions are authoritative.
// ddl-sha256: 4a3e1ad8ea6e8b06e149608dd5649ae309095b7a58c7be236cbc71ea58499fd4
import { bytea, tsvector } from "../custom-types";
import { bigint, bigserial, boolean, check, cidr, date, foreignKey, index, integer, jsonb, pgSchema, pgTable, primaryKey, smallint, text, timestamp, unique, uuid } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const login = pgSchema("login");

export const checksInLogin = login.table("checks", {
	id: uuid().primaryKey().notNull(),
	kind: smallint().notNull(),
	blob: bytea("blob").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	takenAt: timestamp("taken_at", { withTimezone: true, mode: 'string' }),
	answer: bytea("answer"),
	answeredAt: timestamp("answered_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("checks_answer_check", sql`(octet_length(answer) >= 1) AND (octet_length(answer) <= 2048)`),
	check("checks_answer_taken", sql`(answer IS NULL) OR ((taken_at IS NOT NULL) AND (answered_at IS NOT NULL))`),
	check("checks_blob_check", sql`(octet_length(blob) >= 1) AND (octet_length(blob) <= 4096)`),
	check("checks_kind_check", sql`(kind >= 1) AND (kind <= 7)`),
	index("checks_pending_idx").using("btree", table.createdAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(taken_at IS NULL)`),
]);

export const codesInLogin = login.table("codes", {
	hash: bytea("hash").primaryKey().notNull(),
	clientId: text("client_id").notNull(),
	redirectUri: text("redirect_uri").notNull(),
	codeChallenge: text("code_challenge").notNull(),
	resource: text().notNull(),
	grantId: text("grant_id").notNull(),
	personId: uuid("person_id").notNull(),
	mfaLevel: text("mfa_level").notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	usedAt: timestamp("used_at", { withTimezone: true, mode: 'string' }),
	connectionId: uuid("connection_id"),
	consentVersion: smallint("consent_version").default(1).notNull(),
	linkId: uuid("link_id"),
}, (table) => [
	check("codes_client_id_check", sql`(char_length(client_id) >= 1) AND (char_length(client_id) <= 64)`),
	check("codes_code_challenge_check", sql`code_challenge ~ '^[A-Za-z0-9_-]{43}$'::text`),
	check("codes_consent_version_check", sql`(consent_version >= 1) AND (consent_version <= 2)`),
	check("codes_grant_id_check", sql`grant_id ~ '^[A-Za-z0-9_-]{22}$'::text`),
	check("codes_hash_check", sql`octet_length(hash) = 32`),
	check("codes_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	check("codes_redirect_uri_check", sql`(char_length(redirect_uri) >= 1) AND (char_length(redirect_uri) <= 2048)`),
	check("codes_resource_check", sql`(char_length(resource) >= 1) AND (char_length(resource) <= 2048)`),
	index("codes_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")).where(sql`(used_at IS NULL)`),
	index("codes_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(used_at IS NULL)`),
]);

export const edgeAuditEvents = pgTable("edge_audit_events", {
	id: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	code: text().notNull(),
	connectionId: uuid("connection_id"),
	personId: uuid("person_id"),
	ipPrefix: cidr("ip_prefix"),
	detail: jsonb().default({}).notNull(),
}, (table) => [
	check("edge_audit_events_code_check", sql`code ~ '^[a-z][a-z0-9_]{0,63}$'::text`),
	check("edge_audit_events_detail_check", sql`(jsonb_typeof(detail) = 'object'::text) AND (octet_length((detail)::text) <= 4096)`),
	index("edge_audit_events_at_idx").using("btree", table.at.asc().nullsLast().op("timestamptz_ops")),
]);

export const edgeBackchannel = pgTable("edge_backchannel", {
	seq: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	kind: text().notNull(),
	body: jsonb().notNull(),
	takenAt: timestamp("taken_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_backchannel_body_check", sql`(jsonb_typeof(body) = 'object'::text) AND (octet_length((body)::text) <= 65536)`),
	check("edge_backchannel_kind_check", sql`kind = ANY (ARRAY['connection_created'::text, 'connection_revoked'::text, 'connection_used'::text, 'refresh_reuse'::text, 'person_revoke_all'::text])`),
]);

export const edgeBatches = pgTable("edge_batches", {
	batchId: uuid("batch_id").primaryKey().notNull(),
	call: text().notNull(),
	result: jsonb().notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("edge_batches_at_idx").using("btree", table.at.asc().nullsLast().op("timestamptz_ops")),
]);

export const edgeChunks = pgTable("edge_chunks", {
	id: uuid().primaryKey().notNull(),
	recordId: uuid("record_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	ordinal: integer().notNull(),
	text: text().notNull(),
	tokenCount: integer("token_count").notNull(),
	sectionPath: text("section_path"),
	pageFrom: integer("page_from"),
	pageTo: integer("page_to"),
	timeFromSec: integer("time_from_sec"),
	timeToSec: integer("time_to_sec"),
	spaceId: uuid("space_id").notNull(),
	type: text().notNull(),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }).notNull(),
	tsv: tsvector("tsv"),
	rawTerms: tsvector("raw_terms").generatedAlwaysAs(sql`to_tsvector('simple'::regconfig, text)`),
}, (table) => [
	check("edge_chunks_generation_check", sql`generation > 0`),
	index("edge_chunks_raw_terms_idx").using("gin", table.rawTerms.asc().nullsLast().op("tsvector_ops")),
	index("edge_chunks_record_idx").using("btree", table.recordId.asc().nullsLast(), table.ordinal.asc().nullsLast()),
	index("edge_chunks_space_time_idx").using("btree", table.spaceId.asc().nullsLast(), table.occurredAt.desc().nullsFirst()),
	index("edge_chunks_tsv_idx").using("gin", table.tsv.asc().nullsLast().op("tsvector_ops")),
]);

export const edgeClientBlocks = pgTable("edge_client_blocks", {
	clientId: text("client_id").primaryKey().notNull(),
	blockedAt: timestamp("blocked_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).default(0).notNull(),
}, (table) => [
	check("edge_client_blocks_client_id_check", sql`client_id ~ '^[a-z0-9][a-z0-9-]{1,63}$'::text`),
]);

export const edgeConnections = pgTable("edge_connections", {
	connectionId: uuid("connection_id").primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	clientId: text("client_id").notNull(),
	clientKind: text("client_kind").notNull(),
	resource: text().notNull(),
	grantId: text("grant_id").notNull(),
	challengeHash: text("challenge_hash").notNull(),
	codeHash: bytea("code_hash").notNull(),
	mfaLevel: text("mfa_level").notNull(),
	consentVersion: smallint("consent_version").default(1).notNull(),
	ipPrefix: cidr("ip_prefix"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	lastUsedAt: timestamp("last_used_at", { withTimezone: true, mode: 'string' }),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	idleExpiresAt: timestamp("idle_expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	state: text().default('active').notNull(),
	revokedAt: timestamp("revoked_at", { withTimezone: true, mode: 'string' }),
	revokedReason: text("revoked_reason"),
	linkId: uuid("link_id"),
}, (table) => [
	check("edge_connections_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	check("edge_connections_state_check", sql`state = ANY (ARRAY['active'::text, 'revoked'::text])`),
	index("edge_connections_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")).where(sql`(state = 'active'::text)`),
	index("edge_connections_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")).where(sql`(state = 'active'::text)`),
	unique("edge_connections_code_hash_key").on(table.codeHash),
]);

export const edgeEntities = pgTable("edge_entities", {
	entityId: uuid("entity_id").primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	kind: text().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
}, (table) => [
	check("edge_entities_generation_check", sql`generation > 0`),
]);

export const edgeLinks = pgTable("edge_links", {
	id: uuid().primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	srcId: uuid("src_id").notNull(),
	dstId: uuid("dst_id").notNull(),
	relation: text().notNull(),
	status: text().notNull(),
	srcQuote: text("src_quote"),
	dstQuote: text("dst_quote"),
	rationale: text(),
}, (table) => [
	check("edge_links_generation_check", sql`generation > 0`),
	index("edge_links_dst_idx").using("btree", table.dstId.asc().nullsLast().op("uuid_ops")),
	index("edge_links_src_idx").using("btree", table.srcId.asc().nullsLast().op("uuid_ops")),
]);

export const edgeLoginLinks = pgTable("edge_login_links", {
	linkId: uuid("link_id").primaryKey().notNull(),
	kind: text().notNull(),
	codeHash: bytea("code_hash").notNull(),
	state: text().notNull(),
	personId: uuid("person_id"),
	clientKind: text("client_kind"),
	sourceNetworks: cidr("source_networks").array().default([""]).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
}, (table) => [
	check("edge_login_links_binding", sql`((kind = 'personal'::text) AND (person_id IS NOT NULL) AND (client_kind IS NULL) AND (cardinality(source_networks) = 0)) OR ((kind <> 'personal'::text) AND (person_id IS NULL) AND (client_kind IS NOT NULL))`),
	check("edge_login_links_client_kind_check", sql`client_kind ~ '^[a-z][a-z0-9_]{1,31}$'::text`),
	check("edge_login_links_code_hash_check", sql`octet_length(code_hash) = 32`),
	check("edge_login_links_generation_check", sql`generation >= 1`),
	check("edge_login_links_kind_check", sql`kind = ANY (ARRAY['personal'::text, 'team'::text])`),
	check("edge_login_links_source_networks_check", sql`cardinality(source_networks) <= 64`),
	check("edge_login_links_state_check", sql`state = ANY (ARRAY['active'::text, 'paused'::text, 'frozen'::text, 'revoked'::text])`),
	unique("edge_login_links_code_hash_key").on(table.codeHash),
]);

export const edgeMeta = pgTable("edge_meta", {
	id: boolean().default(true).primaryKey().notNull(),
	schemaVersion: integer("schema_version").default(0).notNull(),
	expectedSchemaVersion: integer("expected_schema_version"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	projectionVersion: bigint("projection_version", { mode: "number" }),
	enabled: boolean().default(false).notNull(),
	disabledReason: text("disabled_reason"),
	watermarkReceivedAt: timestamp("watermark_received_at", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	watermarkAgeMs: bigint("watermark_age_ms", { mode: "number" }),
	settings: jsonb().default({}).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	settingsVersion: bigint("settings_version", { mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	anchorsSerialSeen: bigint("anchors_serial_seen", { mode: "number" }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	anchorsRootSha256: text("anchors_root_sha256"),
	anchorsSeenAt: timestamp("anchors_seen_at", { withTimezone: true, mode: 'string' }),
	watermarkSentAt: timestamp("watermark_sent_at", { withTimezone: true, mode: 'string' }),
	ftsConfigs: text("fts_configs").array().default(["english"]).notNull(),
}, (table) => [
	check("edge_meta_anchors_root_sha256_check", sql`(anchors_root_sha256 IS NULL) OR (anchors_root_sha256 ~ '^[0-9a-f]{64}$'::text)`),
	check("edge_meta_fts_configs_check", sql`((cardinality(fts_configs) >= 1) AND (cardinality(fts_configs) <= 3)) AND (array_position(fts_configs, NULL::text) IS NULL) AND (array_to_string(fts_configs, ','::text) ~ '^[a-z_]{1,40}(,[a-z_]{1,40}){0,2}$'::text)`),
	check("edge_meta_id_check", sql`CHECK (id)`),
	check("edge_meta_settings_check", sql`jsonb_typeof(settings) = 'object'::text`),
]);

export const edgeOriginals = pgTable("edge_originals", {
	recordId: uuid("record_id").primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	mime: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bytes: bigint({ mode: "number" }).notNull(),
	sha256: text().notNull(),
	data: bytea("data").notNull(),
	storedAt: timestamp("stored_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("edge_originals_bytes_check", sql`bytes >= 0`),
	check("edge_originals_generation_check", sql`generation > 0`),
	check("edge_originals_mime_check", sql`mime ~ '^[a-z0-9.+-]+/[a-z0-9.+-]+$'::text`),
	check("edge_originals_sha256_check", sql`sha256 ~ '^[0-9a-f]{64}$'::text`),
]);

export const edgePeople = pgTable("edge_people", {
	personId: uuid("person_id").primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	displayName: text("display_name").notNull(),
	active: boolean().notNull(),
	externalAccess: boolean("external_access").default(false).notNull(),
	loginLc: text("login_lc"),
	email: text(),
	adOkUntil: timestamp("ad_ok_until", { withTimezone: true, mode: 'string' }),
	paused: boolean().default(false).notNull(),
}, (table) => [
	check("edge_people_generation_check", sql`generation > 0`),
	check("edge_people_login_only_external", sql`external_access OR ((login_lc IS NULL) AND (email IS NULL))`),
]);

export const edgePlacements = pgTable("edge_placements", {
	recordId: uuid("record_id").notNull(),
	spaceId: uuid("space_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
}, (table) => [
	check("edge_placements_generation_check", sql`generation > 0`),
	index("edge_placements_space_idx").using("btree", table.spaceId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.recordId, table.spaceId], name: "edge_placements_pkey"}),
]);

export const edgeProjection = pgTable("edge_projection", {
	personId: uuid("person_id").notNull(),
	spaceId: uuid("space_id").notNull(),
	canRead: boolean("can_read").notNull(),
	canWriteOpen: boolean("can_write_open").default(false).notNull(),
	until: timestamp({ withTimezone: true, mode: 'string' }),
}, (table) => [
	index("edge_projection_space_idx").using("btree", table.spaceId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.personId, table.spaceId], name: "edge_projection_pkey"}),
]);

export const edgeProjectionStaging = pgTable("edge_projection_staging", {
	txid: uuid().notNull(),
	seq: integer().notNull(),
	personId: uuid("person_id").notNull(),
	spaceId: uuid("space_id").notNull(),
	canRead: boolean("can_read").notNull(),
	canWriteOpen: boolean("can_write_open").default(false).notNull(),
	until: timestamp({ withTimezone: true, mode: 'string' }),
}, (table) => [
	primaryKey({ columns: [table.txid, table.personId, table.spaceId], name: "edge_projection_staging_pkey"}),
]);

export const edgeProjectionTx = pgTable("edge_projection_tx", {
	txid: uuid().primaryKey().notNull(),
	batchId: uuid("batch_id").notNull(),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	committedAt: timestamp("committed_at", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	version: bigint({ mode: "number" }),
}, (table) => [
	unique("edge_projection_tx_batch_id_key").on(table.batchId),
]);

export const edgePurgeQueue = pgTable("edge_purge_queue", {
	seq: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	kind: text().notNull(),
	id: uuid().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("edge_purge_queue_kind_check", sql`kind = ANY (ARRAY['record'::text, 'original'::text])`),
]);

export const edgeQuotaDay = pgTable("edge_quota_day", {
	personId: uuid("person_id").notNull(),
	day: date().notNull(),
	kind: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	count: bigint({ mode: "number" }).default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	bytes: bigint({ mode: "number" }).default(0).notNull(),
}, (table) => [
	check("edge_quota_day_bytes_check", sql`bytes >= 0`),
	check("edge_quota_day_count_check", sql`count >= 0`),
	check("edge_quota_day_kind_check", sql`kind = ANY (ARRAY['search'::text, 'read'::text, 'list'::text, 'text_tokens'::text, 'originals'::text, 'originals_mib'::text, 'c2_items'::text, 'c2_mib'::text])`),
	primaryKey({ columns: [table.personId, table.day, table.kind], name: "edge_quota_day_pkey"}),
]);

export const edgeRecordContent = pgTable("edge_record_content", {
	recordId: uuid("record_id").primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	markdown: text().notNull(),
	pages: integer(),
	durationSec: integer("duration_sec"),
	language: text(),
}, (table) => [
	check("edge_record_content_generation_check", sql`generation > 0`),
]);

export const edgeRecordEntities = pgTable("edge_record_entities", {
	recordId: uuid("record_id").notNull(),
	entityId: uuid("entity_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
}, (table) => [
	check("edge_record_entities_generation_check", sql`generation > 0`),
	index("edge_record_entities_entity_idx").using("btree", table.entityId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.recordId, table.entityId], name: "edge_record_entities_pkey"}),
]);

export const edgeRecordPeople = pgTable("edge_record_people", {
	recordId: uuid("record_id").notNull(),
	personId: uuid("person_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
}, (table) => [
	check("edge_record_people_generation_check", sql`generation > 0`),
	index("edge_record_people_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.recordId, table.personId], name: "edge_record_people_pkey"}),
]);

export const edgeRecords = pgTable("edge_records", {
	id: uuid().primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	type: text().notNull(),
	eventKind: text("event_kind"),
	spaceId: uuid("space_id").notNull(),
	title: text(),
	summaryLine: text("summary_line"),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }).notNull(),
	ingestedAt: timestamp("ingested_at", { withTimezone: true, mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).notNull(),
	ownerId: uuid("owner_id").notNull(),
	origin: text().notNull(),
	method: text().notNull(),
	confirmed: boolean().default(false).notNull(),
	parentId: uuid("parent_id"),
	locator: jsonb(),
	version: integer().default(1).notNull(),
	isCurrent: boolean("is_current").default(true).notNull(),
	domainTags: text("domain_tags").array().default([""]).notNull(),
	path: text().notNull(),
	orgReviewState: text("org_review_state"),
	attrs: jsonb().default({}).notNull(),
	agentFile: boolean("agent_file").default(false).notNull(),
	appliedAt: timestamp("applied_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	titleTsv: tsvector("title_tsv"),
}, (table) => [
	check("edge_records_attrs_check", sql`jsonb_typeof(attrs) = 'object'::text`),
	check("edge_records_generation_check", sql`generation > 0`),
	index("edge_records_parent_idx").using("btree", table.parentId.asc().nullsLast().op("uuid_ops")).where(sql`(parent_id IS NOT NULL)`),
	index("edge_records_space_time_idx").using("btree", table.spaceId.asc().nullsLast(), table.type.asc().nullsLast(), table.occurredAt.desc().nullsFirst()).where(sql`is_current`),
	index("edge_records_title_tsv_idx").using("gin", table.titleTsv.asc().nullsLast().op("tsvector_ops")).where(sql`(title IS NOT NULL)`),
]);

export const edgeRevocationLog = pgTable("edge_revocation_log", {
	seq: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	kind: text().notNull(),
	objId: text("obj_id").notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }),
	reason: text(),
	batchId: uuid("batch_id"),
	appliedAt: timestamp("applied_at", { withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
}, (table) => [
	index("edge_revocation_log_at_idx").using("btree", table.appliedAt.asc().nullsLast().op("timestamptz_ops")),
]);

export const edgeSpaces = pgTable("edge_spaces", {
	spaceId: uuid("space_id").primaryKey().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	generation: bigint({ mode: "number" }).notNull(),
	slug: text().notNull(),
	title: text().notNull(),
	kind: text().notNull(),
	description: text(),
	readme: text(),
}, (table) => [
	check("edge_spaces_generation_check", sql`generation > 0`),
]);

export const edgeTokens = pgTable("edge_tokens", {
	hash: bytea("hash").primaryKey().notNull(),
	kind: text().notNull(),
	connectionId: uuid("connection_id").notNull(),
	generation: integer().default(0).notNull(),
	kRtKid: smallint("k_rt_kid"),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	rotatedAt: timestamp("rotated_at", { withTimezone: true, mode: 'string' }),
	successorHash: bytea("successor_hash"),
	replays: smallint().default(0).notNull(),
}, (table) => [
	check("edge_tokens_hash_check", sql`octet_length(hash) = 32`),
	check("edge_tokens_kind_check", sql`kind = ANY (ARRAY['at'::text, 'rt'::text])`),
	foreignKey({
			columns: [table.connectionId],
			foreignColumns: [edgeConnections.connectionId],
			name: "edge_tokens_connection_id_fkey"
		}).onDelete("cascade"),
	index("edge_tokens_connection_idx").using("btree", table.connectionId.asc().nullsLast().op("uuid_ops")),
]);

export const edgeTombstones = pgTable("edge_tombstones", {
	kind: text().notNull(),
	id: text().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	tombGen: bigint("tomb_gen", { mode: "number" }).notNull(),
	removedAt: timestamp("removed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("edge_tombstones_kind_check", sql`kind = ANY (ARRAY['record'::text, 'link'::text, 'space'::text, 'person'::text, 'entity'::text, 'original'::text, 'person_projection'::text, 'connection'::text, 'client'::text, 'session'::text])`),
	primaryKey({ columns: [table.kind, table.id], name: "edge_tombstones_pkey"}),
]);

export const sessionsInLogin = login.table("sessions", {
	cookieHash: bytea("cookie_hash").primaryKey().notNull(),
	personId: uuid("person_id").notNull(),
	mfaLevel: text("mfa_level").notNull(),
	authTime: timestamp("auth_time", { withTimezone: true, mode: 'string' }).notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	linkId: uuid("link_id"),
}, (table) => [
	check("sessions_cookie_hash_check", sql`octet_length(cookie_hash) = 32`),
	check("sessions_mfa_level_check", sql`mfa_level = ANY (ARRAY['none'::text, 'totp'::text, 'recovery'::text, 'radius_otp'::text, 'push'::text, 'passkey'::text])`),
	index("sessions_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")),
	index("sessions_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
]);

export const txInLogin = login.table("tx", {
	id: uuid().primaryKey().notNull(),
	cookieHash: bytea("cookie_hash").notNull(),
	host: text().notNull(),
	clientId: text("client_id").notNull(),
	redirectUri: text("redirect_uri").notNull(),
	state: text(),
	codeChallenge: text("code_challenge").notNull(),
	resource: text().notNull(),
	loginHint: text("login_hint"),
	promptLogin: boolean("prompt_login").default(false).notNull(),
	csrf: bytea("csrf").notNull(),
	step: text().notNull(),
	personId: uuid("person_id"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }).notNull(),
	mfaStage: text("mfa_stage"),
	mfaLogin: text("mfa_login"),
	mfaTicket: text("mfa_ticket"),
	linkId: uuid("link_id"),
	viaRoot: boolean("via_root").default(false).notNull(),
}, (table) => [
	check("tx_client_id_check", sql`(char_length(client_id) >= 1) AND (char_length(client_id) <= 64)`),
	check("tx_code_challenge_check", sql`code_challenge ~ '^[A-Za-z0-9_-]{43}$'::text`),
	check("tx_cookie_hash_check", sql`octet_length(cookie_hash) = 32`),
	check("tx_csrf_check", sql`octet_length(csrf) = 32`),
	check("tx_host_check", sql`(char_length(host) >= 1) AND (char_length(host) <= 253)`),
	check("tx_login_hint_check", sql`char_length(login_hint) <= 254`),
	check("tx_mfa_fields", sql`((mfa_login IS NULL) OR ((char_length(mfa_login) >= 3) AND (char_length(mfa_login) <= 254))) AND ((mfa_ticket IS NULL) OR ((NOT (mfa_stage IS DISTINCT FROM 'password_ticket'::text)) AND ((char_length(mfa_ticket) >= 1) AND (char_length(mfa_ticket) <= 512)) AND (mfa_ticket ~ '^[\x21-\x7e]+$'::text)))`),
	check("tx_mfa_stage_check", sql`mfa_stage = ANY (ARRAY['code'::text, 'password_ticket'::text, 'password_unenrolled'::text])`),
	check("tx_redirect_uri_check", sql`(char_length(redirect_uri) >= 1) AND (char_length(redirect_uri) <= 2048)`),
	check("tx_resource_check", sql`(char_length(resource) >= 1) AND (char_length(resource) <= 2048)`),
	check("tx_state_check", sql`char_length(state) <= 1024`),
	check("tx_step_check", sql`step = ANY (ARRAY['login'::text, 'consent'::text, 'account'::text, 'account_ok'::text])`),
	index("tx_expires_idx").using("btree", table.expiresAt.asc().nullsLast().op("timestamptz_ops")),
	index("tx_link_idx").using("btree", table.linkId.asc().nullsLast().op("uuid_ops")),
	unique("tx_cookie_hash_key").on(table.cookieHash),
]);
