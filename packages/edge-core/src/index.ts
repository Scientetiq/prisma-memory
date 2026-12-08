// @memory/edge-core — shared code of the edge processes: anchors, start, the log by codes; start settings,
// the edge-pg pool of one role, edge_meta with anchor bounds, the route table and HTTP hygiene, concurrent call limits,
// the log in edge_audit_events; limits before the database and daily quotas; the second-factor mode and grace. Only
// local files and the PG socket: not one outgoing connection (tools/edge/check_isolation.mjs).
export { edgeAnchorsPaths, EDGE_ETC, EDGE_SERIAL_FILE, EDGE_SIGNERS_FILE, EDGE_STATE, loadEdgeAnchors, readStoredSerial, writeStateFile, type AnchorsPaths, type LoadResult } from "./anchors.ts";
export { anchorsView, loadProcessAnchors, type EdgeAnchorsView, type EdgeHostRole, type ProcessAnchors, type ProcessAnchorsDeps } from "./anchors-load.ts";
export { ANCHORS_SEEN_INTERVAL_MS, AnchorsSeenReporter, reportAnchorsSeen, reportAnchorsSeenResult, type AnchorsSeenReporterOptions, type AnchorsSeenResult } from "./anchors-seen.ts";
export { bootEdge, type Boot, type BootDeps } from "./boot.ts";
export { configPathFromArgs, EDGE_CONFIG_FILE, hasConfigArg, EDGE_CONFIG_FORMAT, EdgeConfigError, loadEdgeConfig, loadEdgeConfigFromArgs, parseEdgeConfig, type EdgeConfig, type EdgeListen, type EdgePgConfig } from "./config.ts";
export { EX_CONFIG, isMainModule, runScaffold, startupGuard, type GuardDeps } from "./guard.ts";
export { clientIp, cookieFor, hostName, hygiene, linkStoreDown, readLimited, type EdgeClient, type HygieneOptions, type HygieneResult, type RequestLink } from "./hygiene.ts";
export { inCidr, ipPrefix, parseCidr, parseIp, type Cidr } from "./ip.ts";
export { LETTER_OF, LINK_CODE, LINK_REFUSED_EVERY_MS, linkCodeHash, linkOfResource, linkPrefix, LinkRefusals, linkResource, linkServes, maskLinks, parseLinkPath, PgLinkResolver, resolveCode, sourceAllowed, type EdgeLink, type LinkForm, type LinkKind, type LinkLetter, type LinkPath, type LinkRefusalReason, type LinkResolver, type LinkState } from "./links.ts";
export { ConcurrencyLimits, type AcquireResult } from "./limits.ts";
export { addressKey, AUTH_FAILURES_PER_WINDOW, EdgeLimiter, GOOD_TOKEN_MAX, GOOD_TOKEN_TTL_MS, IPV6_48_MULTIPLIER, LIMIT_WINDOW_MS, LIMITER_MAX_KEYS, NAT_MULTIPLIER, natCidrs, PERSON_CONCURRENCY, SEARCHES_PER_MINUTE, type AuthOutcome, type AuthTicket, type PersonSlot, type Throttle } from "./limiter.ts";
export { CHARS_PER_TOKEN, EdgeQuota, MIB, QUOTA_BYTE_KINDS, QUOTA_DAILY_DEFAULTS, QUOTA_GC_EVERY_MS, QUOTA_KEEP_DAYS, QUOTA_KINDS, QUOTA_REFUSED_KEYS, QUOTA_SQL, QUOTA_TZ_DEFAULT, quotaDay, quotaSettings, secondsToNextDay, type QuotaKind, type QuotaMode, type QuotaOver, type QuotaSettings, type QuotaSpend, type QuotaVerdict } from "./quota.ts";
export { AUDIT_DETAIL_MAX_BYTES, auditRow, EdgeAuditSink, EdgeEvents, logEvent, maskedFields, METRIC_PER_MINUTE, safeFields, type AuditSinkOptions, type EdgeAuditRow, type LogFields, type LogLevel, type LogSink } from "./log.ts";
export { graceOver, metaGraceUntil, metaMfaMode, strongerMode, type EdgeMfaMode } from "./mfa.ts";
export { C2_ACTIONS, CALLS_BOUNDS, CALLS_DEFAULTS, callsLaneOn, callsSettings, clampCallsSettings, type C2Action, type CallsSettings } from "./calls-settings.ts";
export { boundText, clampTheta, EdgeMeta, metaInt, metaSnapshot, readEdgeMeta, schemaMismatch, schemaOk, StaleTracker, type EdgeMetaRow, type EdgeMetaSnapshot, type EdgeOffReason, type SchemaMismatch } from "./meta.ts";
export { EDGE_DB_ROLES, EDGE_STATEMENT_TIMEOUT_MS, EdgeCredentialsError, edgeDbPassword, edgePool, edgePoolConfig, type EdgeDbRole, type EdgeQueryable } from "./pools.ts";
export { BUILD_404_BODY, bodyLimit, build404, EDGE_COOKIES_OURS, EDGE_PROXY_EXPLICIT_404, EDGE_ROUTES, matchRoute, pathMatches, type EdgeBodyKind, type EdgeProcessName, type EdgeRouteForm, type EdgeRouteSpec } from "./routes.ts";
export { EdgeTlsMissing, guarded, listenEdge, readEdgeTls, type EdgeFetch, type EdgeListener, type EdgeTls } from "./server.ts";
export { EDGE_AUDIT_CODES, type EdgeAuditCode } from "./audit-codes.gen.ts";
