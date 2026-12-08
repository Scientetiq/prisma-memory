// A person's own interface language: GET /api/v1/me/language — the saved choice (null: none), the language mail to this
// person is written in and the languages the installation offers; PUT /api/v1/me/language {language} — save a choice
// (an offered language) or clear it (null). The web application calls the PUT when a signed-in person picks a language in
// the switch, next to setting its cookie. A person in the workspace or the panel only (a human session); one admin event
// with the value. Kept in people.attrs (@memory/shared person-locale.ts).
import type { Hono } from "hono";
import { tr } from "@memory/i18n/context";
import { invalid, MemoryError, personLanguageAllowed, personLanguagesOffered, personLocaleOf, savedPersonLanguage, setPersonLanguage, type Locale } from "@memory/shared";
import type { App, Caller } from "./context.ts";
import { audit } from "./audit.ts";
import { ME_LANGUAGE } from "./messages/me-language.ts";
import { isHumanSession } from "./workplace.ts";

export const ME_LANGUAGE_PATH = "/api/v1/me/language";

export interface MeLanguageView {
  /** The person's saved choice as stored, or null. A saved language the installation no longer offers is still shown here. */
  language: string | null;
  /** The language of e-mail and notifications to this person: the choice while offered, else the installation's. */
  effective: Locale;
  /** The languages the installation offers (locale.languages), in registry order. */
  offered: Locale[];
}

function human(caller: Caller): void {
  if (!isHumanSession(caller)) throw new MemoryError("forbidden", tr(ME_LANGUAGE.human_only));
}

export async function meLanguageView(app: App, caller: Caller): Promise<MeLanguageView> {
  human(caller);
  const saved = await savedPersonLanguage(app.db.control, app.instanceId, caller.person!.id);
  return { language: saved, effective: personLocaleOf(app.settings, saved), offered: [...personLanguagesOffered(app.settings)] };
}

/** Body of the PUT: exactly {language}, an offered language or null. */
export function parseMeLanguageBody(app: Pick<App, "settings">, b: unknown): Locale | null {
  const v = b && typeof b === "object" && !Array.isArray(b) && Object.keys(b).length === 1 && Object.hasOwn(b, "language")
    ? (b as { language: unknown }).language : undefined;
  if (v === null) return null;
  if (personLanguageAllowed(app.settings, v)) return v;
  throw invalid(tr(ME_LANGUAGE.language_invalid, { offered: personLanguagesOffered(app.settings).join(", ") }));
}

export async function setMeLanguage(app: App, caller: Caller, language: Locale | null): Promise<MeLanguageView> {
  human(caller);
  await setPersonLanguage(app.db.control, app.instanceId, caller.person!.id, language);
  await audit(app, caller, { event_type: "admin", details: { op: "ui_language_set", language } });
  return { language, effective: personLocaleOf(app.settings, language), offered: [...personLanguagesOffered(app.settings)] };
}

export function registerMeLanguage(r: Hono<any>, app: App): void {
  r.get(ME_LANGUAGE_PATH, async (c) => {
    const caller = c.get("caller") as Caller;
    app.limiter.check(caller, "nav");
    return c.json(await meLanguageView(app, caller));
  });
  r.put(ME_LANGUAGE_PATH, async (c) => {
    const caller = c.get("caller") as Caller;
    app.limiter.check(caller, "me_keys");
    human(caller);
    return c.json(await setMeLanguage(app, caller, parseMeLanguageBody(app, await c.req.json().catch(() => null))));
  });
}
