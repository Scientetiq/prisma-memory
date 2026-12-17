// Generated TypeScript representation of the SQL definitions in contracts/schema/ using drizzle-kit 0.31.11.
// The SQL definitions are authoritative.
// ddl-sha256: c9a7ea56b212eaade32c76e2f3dc57b58427188879e6e1756f4c9d591315b9d0
import { bytea, halfvec, tsvector } from "../custom-types";
import { bigint, bigserial, boolean, check, foreignKey, index, integer, jsonb, pgEnum, pgTable, pgView, primaryKey, real, smallint, text, timestamp, unique, uniqueIndex, uuid } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const acquisitionMethod = pgEnum("acquisition_method", ['source_document', 'extracted_by_model', 'stated_by_human', 'inferred_by_agent'])

export const audienceKind = pgEnum("audience_kind", ['space', 'people'])

export const dataClass = pgEnum("data_class", ['open', 'closed'])

export const eventKind = pgEnum("event_kind", ['decision', 'action', 'question_risk', 'fact'])

export const originKind = pgEnum("origin_kind", ['human', 'agent'])

export const recordType = pgEnum("record_type", ['document', 'transcript', 'event', 'summary', 'profile', 'note'])

export const sourceKind = pgEnum("source_kind", ['transcriber', 'upload', 'folder', 'agent', 'pipeline', 'export', 'correction'])

export const stageName = pgEnum("stage_name", ['converted', 'indexed', 'summary', 'events', 'entities', 'described', 'moved'])

export const stageStatus = pgEnum("stage_status", ['pending', 'running', 'done', 'failed', 'skipped'])

export const chunkEmbeddings = pgTable("chunk_embeddings", {
	chunkId: uuid("chunk_id").notNull(),
	embedderId: text("embedder_id").notNull(),
	embedding: halfvec("embedding").notNull(),
	inputHash: bytea("input_hash"),
	source: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.chunkId],
			foreignColumns: [chunks.id],
			name: "chunk_embeddings_chunk_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.chunkId, table.embedderId], name: "chunk_embeddings_pkey"}),
]);

export const chunks = pgTable("chunks", {
	id: uuid().primaryKey().notNull(),
	recordId: uuid("record_id").notNull(),
	ordinal: integer().notNull(),
	text: text().notNull(),
	tokenCount: integer("token_count").notNull(),
	sectionPath: text("section_path"),
	pageFrom: integer("page_from"),
	pageTo: integer("page_to"),
	timeFromSec: integer("time_from_sec"),
	timeToSec: integer("time_to_sec"),
	spaceId: uuid("space_id").notNull(),
	audience: audienceKind().notNull(),
	type: recordType().notNull(),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }).notNull(),
	tsv: tsvector("tsv"),
	rawTerms: tsvector("raw_terms").generatedAlwaysAs(sql`to_tsvector('simple'::regconfig, text)`),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [records.id],
			name: "chunks_record_id_fkey"
		}).onDelete("cascade"),
	index("chunks_raw_terms_idx").using("gin", table.rawTerms.asc().nullsLast().op("tsvector_ops")),
	index("chunks_space_time_idx").using("btree", table.spaceId.asc().nullsLast(), table.occurredAt.desc().nullsFirst()),
	index("chunks_tsv_idx").using("gin", table.tsv.asc().nullsLast().op("tsvector_ops")),
	index("chunks_tsv_null_idx").using("btree", table.id.asc().nullsLast().op("uuid_ops")).where(sql`(tsv IS NULL)`),
	unique("chunks_record_id_ordinal_key").on(table.recordId, table.ordinal),
]);

export const edgeOutbox = pgTable("edge_outbox", {
	seq: bigserial({ mode: "bigint" }).primaryKey().notNull(),
	lane: text().notNull(),
	kind: text().notNull(),
	id: uuid().notNull(),
	reason: text().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`clock_timestamp()`).notNull(),
	processedAt: timestamp("processed_at", { withTimezone: true, mode: 'string' }),
	batchId: uuid("batch_id"),
}, (table) => [
	check("edge_outbox_kind_check", sql`kind = ANY (ARRAY['record'::text, 'link_detail'::text, 'original'::text])`),
	check("edge_outbox_lane_check", sql`lane = ANY (ARRAY['revoke'::text, 'publish'::text])`),
	check("edge_outbox_reason_check", sql`reason ~ '^[a-z][a-z0-9_]{0,63}$'::text`),
	index("edge_outbox_done").using("btree", table.processedAt.asc().nullsLast().op("timestamptz_ops")).where(sql`(processed_at IS NOT NULL)`),
	index("edge_outbox_lane").using("btree", table.lane.asc().nullsLast(), table.seq.asc().nullsLast()).where(sql`(processed_at IS NULL)`),
	uniqueIndex("edge_outbox_pending").using("btree", table.lane.asc().nullsLast(), table.kind.asc().nullsLast(), table.id.asc().nullsLast()).where(sql`((processed_at IS NULL) AND (batch_id IS NULL))`),
]);

export const edgeOutboxState = pgTable("edge_outbox_state", {
	one: boolean().default(true).primaryKey().notNull(),
	enabled: boolean().default(false).notNull(),
	revokeEnabled: boolean("revoke_enabled").default(false).notNull(),
	changedAt: timestamp("changed_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("edge_outbox_state_one_check", sql`CHECK (one)`),
]);

export const recordContent = pgTable("record_content", {
	recordId: uuid("record_id").primaryKey().notNull(),
	text: text().notNull(),
	originalKey: text("original_key"),
	originalMime: text("original_mime"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	originalBytes: bigint("original_bytes", { mode: "number" }),
	pages: integer(),
	durationSec: integer("duration_sec"),
	language: text(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [records.id],
			name: "record_content_record_id_fkey"
		}).onDelete("cascade"),
]);

export const recordCorrections = pgTable("record_corrections", {
	id: uuid().primaryKey().notNull(),
	targetId: uuid("target_id").notNull(),
	kind: text().notNull(),
	status: text().notNull(),
	origin: originKind().notNull(),
	via: text().notNull(),
	byPerson: uuid("by_person").notNull(),
	byRole: text("by_role").notNull(),
	keyId: uuid("key_id"),
	text: text(),
	fields: jsonb(),
	quote: text(),
	quoteMatch: jsonb("quote_match"),
	newerId: uuid("newer_id"),
	resultId: uuid("result_id"),
	linkId: uuid("link_id"),
	targetFp: text("target_fp").notNull(),
	dedupe: text().notNull(),
	planId: uuid("plan_id"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	decidedBy: uuid("decided_by"),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	check("record_corrections_by_role_check", sql`by_role = ANY (ARRAY['author'::text, 'participant'::text, 'space_owner'::text, 'space_member'::text, 'reader'::text])`),
	check("record_corrections_content", sql`(status = ANY (ARRAY['planned'::text, 'proposed'::text])) OR ((text IS NULL) AND (fields IS NULL) AND (quote IS NULL))`),
	check("record_corrections_decided", sql`(decided_by IS NULL) = (decided_at IS NULL)`),
	check("record_corrections_dedupe_check", sql`dedupe ~ '^[0-9a-f]{64}$'::text`),
	check("record_corrections_fields_check", sql`(fields IS NULL) OR (jsonb_typeof(fields) = 'object'::text)`),
	check("record_corrections_kind_check", sql`kind = ANY (ARRAY['extraction_error'::text, 'wrong'::text, 'outdated'::text, 'own_note'::text])`),
	check("record_corrections_quote_check", sql`(quote IS NULL) OR ((char_length(quote) >= 1) AND (char_length(quote) <= 1000))`),
	check("record_corrections_quote_match_check", sql`(quote_match IS NULL) OR (jsonb_typeof(quote_match) = 'object'::text)`),
	check("record_corrections_status_check", sql`status = ANY (ARRAY['planned'::text, 'proposed'::text, 'applied'::text, 'rejected'::text, 'withdrawn'::text, 'superseded'::text, 'cancelled'::text])`),
	check("record_corrections_target_fp_check", sql`target_fp ~ '^[0-9a-f]{64}$'::text`),
	check("record_corrections_text_check", sql`(text IS NULL) OR ((char_length(text) >= 1) AND (char_length(text) <= 40000))`),
	check("record_corrections_via_check", sql`via = ANY (ARRAY['mcp'::text, 'workplace'::text, 'plan'::text])`),
	index("record_corrections_by_idx").using("btree", table.byPerson.asc().nullsLast(), table.createdAt.desc().nullsFirst(), table.id.desc().nullsFirst()),
	index("record_corrections_proposed_idx").using("btree", table.createdAt.desc().nullsFirst(), table.id.desc().nullsFirst()).where(sql`(status = 'proposed'::text)`),
	index("record_corrections_result_idx").using("btree", table.resultId.asc().nullsLast().op("uuid_ops")).where(sql`(result_id IS NOT NULL)`),
	index("record_corrections_target_idx").using("btree", table.targetId.asc().nullsLast(), table.status.asc().nullsLast()),
	uniqueIndex("record_corrections_dedupe_idx").using("btree", table.dedupe.asc().nullsLast().op("text_ops")).where(sql`(status = ANY (ARRAY['proposed'::text, 'applied'::text]))`),
]);

export const recordEntities = pgTable("record_entities", {
	recordId: uuid("record_id").notNull(),
	entityId: uuid("entity_id").notNull(),
	role: text().default('mentioned').notNull(),
	method: acquisitionMethod().notNull(),
	confidence: real(),
	locator: jsonb(),
}, (table) => [
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [records.id],
			name: "record_entities_record_id_fkey"
		}).onDelete("cascade"),
	index("record_entities_entity_idx").using("btree", table.entityId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.recordId, table.entityId, table.role], name: "record_entities_pkey"}),
]);

export const recordLinkDetails = pgTable("record_link_details", {
	linkId: uuid("link_id").primaryKey().notNull(),
	class: dataClass().notNull(),
	srcQuote: text("src_quote"),
	dstQuote: text("dst_quote"),
	rationale: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("record_link_details_dst_quote_check", sql`(char_length(dst_quote) >= 1) AND (char_length(dst_quote) <= 600)`),
	check("record_link_details_not_empty", sql`(src_quote IS NOT NULL) OR (dst_quote IS NOT NULL) OR (rationale IS NOT NULL)`),
	check("record_link_details_rationale_check", sql`(char_length(rationale) >= 1) AND (char_length(rationale) <= 500)`),
	check("record_link_details_src_quote_check", sql`(char_length(src_quote) >= 1) AND (char_length(src_quote) <= 600)`),
]);

export const recordPeople = pgTable("record_people", {
	recordId: uuid("record_id").notNull(),
	personId: uuid("person_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [records.id],
			name: "record_people_record_id_fkey"
		}).onDelete("cascade"),
	index("record_people_person_idx").using("btree", table.personId.asc().nullsLast().op("uuid_ops")),
	primaryKey({ columns: [table.recordId, table.personId], name: "record_people_pkey"}),
]);

export const recordPlacements = pgTable("record_placements", {
	recordId: uuid("record_id").notNull(),
	spaceId: uuid("space_id").notNull(),
	placedBy: uuid("placed_by"),
	placedAt: timestamp("placed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [records.id],
			name: "record_placements_record_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.recordId, table.spaceId], name: "record_placements_pkey"}),
]);

export const recordStages = pgTable("record_stages", {
	recordId: uuid("record_id").notNull(),
	stage: stageName().notNull(),
	status: stageStatus().default('pending').notNull(),
	version: text(),
	attempts: integer().default(0).notNull(),
	lastError: text("last_error"),
	durationMs: integer("duration_ms"),
	terminal: boolean().default(false).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	retryAt: timestamp("retry_at", { withTimezone: true, mode: 'string' }),
	busyRetries: integer("busy_retries").default(0).notNull(),
	slowRetries: smallint("slow_retries").default(0).notNull(),
	firstBusyAt: timestamp("first_busy_at", { withTimezone: true, mode: 'string' }),
	claimToken: uuid("claim_token"),
	claimedBy: text("claimed_by"),
}, (table) => [
	foreignKey({
			columns: [table.recordId],
			foreignColumns: [records.id],
			name: "record_stages_record_id_fkey"
		}).onDelete("cascade"),
	index("record_stages_retry_idx").using("btree", table.retryAt.asc().nullsLast().op("timestamptz_ops")).where(sql`((status = ANY (ARRAY['pending'::stage_status, 'failed'::stage_status])) AND (retry_at IS NOT NULL))`),
	index("record_stages_todo_idx").using("btree", table.stage.asc().nullsLast(), table.status.asc().nullsLast()).where(sql`(status = ANY (ARRAY['pending'::stage_status, 'failed'::stage_status]))`),
	primaryKey({ columns: [table.recordId, table.stage], name: "record_stages_pkey"}),
]);

export const recordTombstones = pgTable("record_tombstones", {
	id: uuid().primaryKey().notNull(),
	sourceHash: bytea("source_hash"),
	reason: text().notNull(),
	movedToClass: dataClass("moved_to_class"),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("record_tombstones_reason_check", sql`reason = ANY (ARRAY['purged'::text, 'moved'::text])`),
]);

export const records = pgTable("records", {
	id: uuid().primaryKey().notNull(),
	type: recordType().notNull(),
	class: dataClass().notNull(),
	spaceId: uuid("space_id").notNull(),
	audience: audienceKind().default('space').notNull(),
	ownerId: uuid("owner_id").notNull(),
	sourceKind: sourceKind("source_kind").notNull(),
	sourceRef: text("source_ref"),
	parentId: uuid("parent_id"),
	locator: jsonb(),
	method: acquisitionMethod().notNull(),
	origin: originKind().default('agent').notNull(),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: 'string' }),
	confirmedBy: uuid("confirmed_by"),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }).notNull(),
	ingestedAt: timestamp("ingested_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	title: text(),
	summaryLine: text("summary_line"),
	eventKind: eventKind("event_kind"),
	domainTags: text("domain_tags").array().default([""]).notNull(),
	tokenCount: integer("token_count"),
	sourceHash: bytea("source_hash"),
	version: integer().default(1).notNull(),
	supersedesId: uuid("supersedes_id"),
	supersededById: uuid("superseded_by_id"),
	isCurrent: boolean("is_current").default(true).notNull(),
	validFrom: timestamp("valid_from", { withTimezone: true, mode: 'string' }),
	validTo: timestamp("valid_to", { withTimezone: true, mode: 'string' }),
	processor: jsonb(),
	attrs: jsonb().default({}).notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
	deletedBy: uuid("deleted_by"),
	purgeAfter: timestamp("purge_after", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	hiddenAt: timestamp("hidden_at", { withTimezone: true, mode: 'string' }),
	deletedBatch: uuid("deleted_batch"),
	eventKey: uuid("event_key"),
}, (table) => [
	check("records_check", sql`(type = 'event'::record_type) = (event_kind IS NOT NULL)`),
	check("records_check1", sql`(deleted_at IS NULL) OR (purge_after IS NOT NULL)`),
	check("records_check2", sql`(confirmed_at IS NULL) = (confirmed_by IS NULL)`),
	check("records_event_key_check", sql`(type <> 'event'::record_type) OR (event_key IS NOT NULL)`),
	check("records_version_check", sql`version >= 1`),
	foreignKey({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "records_parent_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.supersededById],
			foreignColumns: [table.id],
			name: "records_superseded_by_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.supersedesId],
			foreignColumns: [table.id],
			name: "records_supersedes_id_fkey"
		}).onDelete("set null"),
	index("records_batch_idx").using("btree", table.deletedBatch.asc().nullsLast().op("uuid_ops")).where(sql`(deleted_batch IS NOT NULL)`),
	index("records_conv_phase_idx").using("btree", sql`(((attrs -> 'conversion'::text) ->> 'phase'::text))`).where(sql`((attrs -> 'conversion'::text) ? 'phase'::text)`),
	index("records_domain_tags_idx").using("gin", table.domainTags.asc().nullsLast().op("array_ops")),
	index("records_event_key_idx").using("btree", table.eventKey.asc().nullsLast().op("uuid_ops")).where(sql`(type = 'event'::record_type)`),
	index("records_event_kind_idx").using("btree", table.eventKind.asc().nullsLast(), table.occurredAt.desc().nullsFirst()).where(sql`((type = 'event'::record_type) AND (deleted_at IS NULL))`),
	index("records_organizer_origin_idx").using("btree", sql`(((attrs -> 'organizer_transfer'::text) ->> 'origin'::text))`).where(sql`(attrs ? 'organizer_transfer'::text)`),
	index("records_organizer_return_idx").using("btree", table.id.asc().nullsLast().op("uuid_ops")).where(sql`((parent_id IS NULL) AND (attrs ? 'organizer_return'::text))`),
	index("records_owner_idx").using("btree", table.ownerId.asc().nullsLast().op("uuid_ops")).where(sql`(deleted_at IS NULL)`),
	index("records_parent_idx").using("btree", table.parentId.asc().nullsLast().op("uuid_ops")).where(sql`(parent_id IS NOT NULL)`),
	index("records_purge_idx").using("btree", table.purgeAfter.asc().nullsLast().op("timestamptz_ops")).where(sql`(deleted_at IS NOT NULL)`),
	index("records_source_hash_idx").using("btree", table.sourceHash.asc().nullsLast().op("bytea_ops")).where(sql`(source_hash IS NOT NULL)`),
	index("records_source_ref_idx").using("btree", table.sourceKind.asc().nullsLast(), table.sourceRef.asc().nullsLast()).where(sql`(source_ref IS NOT NULL)`),
	index("records_source_sha_idx").using("btree", sql`((attrs ->> 'source_sha256'::text))`).where(sql`(attrs ? 'source_sha256'::text)`),
	index("records_space_time_idx").using("btree", table.spaceId.asc().nullsLast(), table.type.asc().nullsLast(), table.occurredAt.desc().nullsFirst()).where(sql`((deleted_at IS NULL) AND is_current)`),
	index("records_title_fts_english_idx").using("gin", sql`to_tsvector('english'::regconfig, title)`).where(sql`(title IS NOT NULL)`),
	index("records_title_raw_idx").using("gin", sql`to_tsvector('simple'::regconfig, title)`).where(sql`(title IS NOT NULL)`),
]);

export const retrievalConfig = pgTable("retrieval_config", {
	one: boolean().default(true).primaryKey().notNull(),
	ftsConfigs: text("fts_configs").array().notNull(),
	ftsPending: text("fts_pending").array(),
	ftsCursor: uuid("fts_cursor"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	statsDocs: bigint("stats_docs", { mode: "number" }),
	statsAt: timestamp("stats_at", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	check("retrieval_config_fts_configs_check", sql`((cardinality(fts_configs) >= 1) AND (cardinality(fts_configs) <= 3)) AND (array_position(fts_configs, NULL::text) IS NULL) AND (array_to_string(fts_configs, ','::text) ~ '^[a-z_]{1,40}(,[a-z_]{1,40}){0,2}$'::text)`),
	check("retrieval_config_fts_pending_check", sql`(fts_pending IS NULL) OR (((cardinality(fts_pending) >= 1) AND (cardinality(fts_pending) <= 3)) AND (array_position(fts_pending, NULL::text) IS NULL) AND (array_to_string(fts_pending, ','::text) ~ '^[a-z_]{1,40}(,[a-z_]{1,40}){0,2}$'::text))`),
	check("retrieval_config_one_check", sql`CHECK (one)`),
]);

export const recordsLive = pgView("records_live", {	id: uuid(),
	type: recordType(),
	class: dataClass(),
	spaceId: uuid("space_id"),
	audience: audienceKind(),
	ownerId: uuid("owner_id"),
	sourceKind: sourceKind("source_kind"),
	sourceRef: text("source_ref"),
	parentId: uuid("parent_id"),
	locator: jsonb(),
	method: acquisitionMethod(),
	origin: originKind(),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true, mode: 'string' }),
	confirmedBy: uuid("confirmed_by"),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }),
	ingestedAt: timestamp("ingested_at", { withTimezone: true, mode: 'string' }),
	title: text(),
	summaryLine: text("summary_line"),
	eventKind: eventKind("event_kind"),
	domainTags: text("domain_tags"),
	tokenCount: integer("token_count"),
	sourceHash: bytea("source_hash"),
	version: integer(),
	supersedesId: uuid("supersedes_id"),
	supersededById: uuid("superseded_by_id"),
	isCurrent: boolean("is_current"),
	validFrom: timestamp("valid_from", { withTimezone: true, mode: 'string' }),
	validTo: timestamp("valid_to", { withTimezone: true, mode: 'string' }),
	processor: jsonb(),
	attrs: jsonb(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
	deletedBy: uuid("deleted_by"),
	purgeAfter: timestamp("purge_after", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
	hiddenAt: timestamp("hidden_at", { withTimezone: true, mode: 'string' }),
	deletedBatch: uuid("deleted_batch"),
	eventKey: uuid("event_key"),
}).as(sql`SELECT id, type, class, space_id, audience, owner_id, source_kind, source_ref, parent_id, locator, method, origin, confirmed_at, confirmed_by, occurred_at, ingested_at, title, summary_line, event_kind, domain_tags, token_count, source_hash, version, supersedes_id, superseded_by_id, is_current, valid_from, valid_to, processor, attrs, deleted_at, deleted_by, purge_after, created_at, updated_at, hidden_at, deleted_batch, event_key FROM records WHERE deleted_at IS NULL AND is_current AND hidden_at IS NULL`);

export const vEdgeChunks = pgView("v_edge_chunks", {	id: uuid(),
	recordId: uuid("record_id"),
	ordinal: integer(),
	text: text(),
	tokenCount: integer("token_count"),
	sectionPath: text("section_path"),
	pageFrom: integer("page_from"),
	pageTo: integer("page_to"),
	timeFromSec: integer("time_from_sec"),
	timeToSec: integer("time_to_sec"),
	spaceId: uuid("space_id"),
	type: text(),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }),
}).with({"securityBarrier":true}).as(sql`SELECT k.id, k.record_id, k.ordinal, k.text, k.token_count, k.section_path, k.page_from, k.page_to, k.time_from_sec, k.time_to_sec, k.space_id, k.type::text AS type, k.occurred_at FROM chunks k JOIN v_edge_gate g ON g.record_id = k.record_id AND g.ok_open`);

export const vEdgeContent = pgView("v_edge_content", {	recordId: uuid("record_id"),
	markdown: text(),
	pages: integer(),
	durationSec: integer("duration_sec"),
	language: text(),
	originalKey: text("original_key"),
	originalMime: text("original_mime"),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	originalBytes: bigint("original_bytes", { mode: "number" }),
}).with({"securityBarrier":true}).as(sql`SELECT c.record_id, c.text AS markdown, c.pages, c.duration_sec, c.language, c.original_key, c.original_mime, c.original_bytes FROM record_content c JOIN v_edge_gate g ON g.record_id = c.record_id AND g.ok_open`);

export const vEdgeEntityRefs = pgView("v_edge_entity_refs", {	recordId: uuid("record_id"),
	entityId: uuid("entity_id"),
}).with({"securityBarrier":true}).as(sql`SELECT DISTINCT e.record_id, e.entity_id FROM record_entities e JOIN v_edge_gate g ON g.record_id = e.record_id AND g.ok_open WHERE e.role = 'mentioned'::text`);

export const vEdgeGate = pgView("v_edge_gate", {	recordId: uuid("record_id"),
	c7: boolean(),
	c8: boolean(),
	c9Open: boolean("c9_open"),
	okOpen: boolean("ok_open"),
	chain: uuid(),
}).with({"securityBarrier":true}).as(sql`SELECT record_id, c7, c8, c9_open, c7 AND c8 AND c9_open AS ok_open, chain FROM ( SELECT r.id AS record_id, COALESCE(ch.whole AND NOT ch.bad, false) AS c7, COALESCE(NOT ch.held AND NOT ch.converting, false) AND NOT (EXISTS ( SELECT 1 FROM record_stages st WHERE st.record_id = r.id AND st.stage = 'converted'::stage_name AND (st.status <> ALL (ARRAY['done'::stage_status, 'skipped'::stage_status])))) AS c8, r.audience = 'space'::audience_kind AS c9_open, ch.chain FROM records r CROSS JOIN LATERAL ( WITH RECURSIVE up(id, parent_id, depth, bad, held, converting) AS ( SELECT r.id, r.parent_id, 0 AS "?column?", r.deleted_at IS NOT NULL OR r.hidden_at IS NOT NULL OR NOT r.is_current AS "?column?", NOT ((r.attrs -> 'conversion'::text) ->> 'error_kind'::text) IS DISTINCT FROM 'open_check_fallback_failed'::text AS "?column?", (r.attrs -> 'conversion'::text) IS NOT NULL AND ((r.attrs -> 'conversion'::text) ->> 'status'::text) IS DISTINCT FROM 'done'::text AS "?column?" UNION ALL SELECT p.id, p.parent_id, u.depth + 1, p.deleted_at IS NOT NULL OR p.hidden_at IS NOT NULL OR NOT p.is_current, NOT ((p.attrs -> 'conversion'::text) ->> 'error_kind'::text) IS DISTINCT FROM 'open_check_fallback_failed'::text, (p.attrs -> 'conversion'::text) IS NOT NULL AND ((p.attrs -> 'conversion'::text) ->> 'status'::text) IS DISTINCT FROM 'done'::text FROM up u JOIN records p ON p.id = u.parent_id WHERE u.depth < 64 ) SELECT bool_or(up.parent_id IS NULL) AS whole, bool_or(up.bad) AS bad, bool_or(up.held) AS held, bool_or(up.converting) AS converting, COALESCE(array_agg(up.id ORDER BY up.depth) FILTER (WHERE up.depth > 0), '{}'::uuid[]) AS chain FROM up) ch) q`);

export const vEdgeLinkDetails = pgView("v_edge_link_details", {	id: uuid(),
	srcQuote: text("src_quote"),
	dstQuote: text("dst_quote"),
	rationale: text(),
}).with({"securityBarrier":true}).as(sql`SELECT link_id AS id, src_quote, dst_quote, rationale FROM record_link_details d WHERE class = 'open'::data_class`);

export const vEdgePeople = pgView("v_edge_people", {	recordId: uuid("record_id"),
	personId: uuid("person_id"),
}).with({"securityBarrier":true}).as(sql`SELECT p.record_id, p.person_id FROM record_people p JOIN v_edge_gate g ON g.record_id = p.record_id AND g.ok_open`);

export const vEdgePlacements = pgView("v_edge_placements", {	recordId: uuid("record_id"),
	spaceId: uuid("space_id"),
}).with({"securityBarrier":true}).as(sql`SELECT p.record_id, p.space_id FROM record_placements p JOIN v_edge_gate g ON g.record_id = p.record_id AND g.ok_open`);

export const vEdgeTrees = pgView("v_edge_trees", {	id: uuid(),
	type: text(),
	eventKind: text("event_kind"),
	spaceId: uuid("space_id"),
	title: text(),
	summaryLine: text("summary_line"),
	occurredAt: timestamp("occurred_at", { withTimezone: true, mode: 'string' }),
	ingestedAt: timestamp("ingested_at", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }),
	ownerId: uuid("owner_id"),
	origin: text(),
	method: text(),
	confirmed: boolean(),
	parentId: uuid("parent_id"),
	locator: jsonb(),
	version: integer(),
	isCurrent: boolean("is_current"),
	domainTags: text("domain_tags"),
	attrs: jsonb(),
	agentFile: boolean("agent_file"),
	originalOk: boolean("original_ok"),
}).with({"securityBarrier":true}).as(sql`SELECT r.id, r.type::text AS type, r.event_kind::text AS event_kind, r.space_id, r.title, r.summary_line, r.occurred_at, r.ingested_at, r.updated_at, r.owner_id, r.origin::text AS origin, r.method::text AS method, r.confirmed_at IS NOT NULL AS confirmed, r.parent_id, r.locator, r.version, r.is_current, r.domain_tags, COALESCE(( SELECT jsonb_object_agg(e.key, e.value) AS jsonb_object_agg FROM jsonb_each(r.attrs) e(key, value) WHERE e.key = ANY (ARRAY['rationale'::text, 'alternatives'::text, 'approved_by'::text, 'outcome'::text, 'actors'::text, 'participants'::text, 'due'::text, 'pages'::text, 'quote'::text])), '{}'::jsonb) AS attrs, f.agent_file, f.agent_file AND (EXISTS ( SELECT 1 FROM record_content c WHERE c.record_id = r.id AND c.original_key IS NOT NULL)) AS original_ok FROM records r JOIN v_edge_gate g ON g.record_id = r.id AND g.ok_open CROSS JOIN LATERAL ( SELECT (COALESCE((r.attrs -> 'conversion'::text) ->> 'extraction_state'::text, ''::text) <> ALL (ARRAY['partial'::text, 'unavailable'::text])) AND NOT r.attrs ? 'original_closed'::text AND COALESCE((r.attrs -> 'conversion'::text) ->> 'agent_file'::text, ''::text) <> 'false'::text AS agent_file) f`);
