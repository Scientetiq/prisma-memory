import type { Context } from "hono";
import { ADMIN_REQUEST } from "../messages/admin-requests.ts";
import { tr } from "@memory/i18n/context";

export const NOT_IMPLEMENTED = { code: "not_implemented", get message() { return tr(ADMIN_REQUEST.not_implemented); } } as const;
export const SESSION_EXPIRED = { code: "session_expired", get message() { return tr(ADMIN_REQUEST.session_expired); } } as const;
export const ROLE_FORBIDDEN = { code: "role_forbidden", get message() { return tr(ADMIN_REQUEST.role_forbidden); } } as const;
export const BREAKGLASS_ONLY = { code: "breakglass_only", get message() { return tr(ADMIN_REQUEST.breakglass_only); } } as const;
export const STEPUP_REQUIRED = { code: "stepup_required", get message() { return tr(ADMIN_REQUEST.stepup_required); } } as const;

export const notImplemented = (c: Context): Response => c.json(NOT_IMPLEMENTED, 501);
