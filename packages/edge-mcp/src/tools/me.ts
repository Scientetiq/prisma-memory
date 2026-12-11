// memory_me at the edge: the person (display name; no login or instance outside), the connection instead of a key term,
// spaces from the projection, outside access on (the gate would not pass it otherwise), copy age. No
// closed-class counts, no workplace addresses, no gateway limits (the derive rule of
// mcp-tools-edge.json). Text: @memory/mcp-core meText.
// The text has the first-minute lines of the gateway — the spaces (the own personal one first, as `me`), what to call
// next; no "notes go to" line (where a note lands is decided inside) and no latest notes (the structured answer has no
// recent_notes). What the connection may write comes from the offer of the write tools (calls/gate.ts c2Offer), the same
// offer tools/list lists: offered — the mark, the offered tools and how to see what became of a write (`writing`); approved
// before writing was on — one line on connecting again; anything else — read-only, with no word about writing.
// The address for links to records an administrator set (edge.record_link_base, record-links.ts): `record_links.base` and
// one line after the writing lines; no address — no field and no line, as before the setting.
// The copy holds no role of the person in a space, so no space states one. Each space says instead whether this connection
// can save a new note or file there (`can_write`, and the mark of its line in the text): the projection's can_write_open (the
// person may write there and a record there would be open, calls.md 15) and a tool of this connection that saves into a
// space (memory_remember, memory_upload). Inside, the memory checks every write against the person's own rights.
import { meText, notFound, type McpTexts, type MeFirstMinute } from "@memory/mcp-core";
import { metaInt, type EdgeQueryable } from "@memory/edge-core";
import type { Caller, EdgeMcpContext } from "../context.ts";
import { c2Offer, type C2Offer } from "../calls/gate.ts";
import { EDGE_TEXTS } from "../text.ts";
import { readableSpaces } from "../data/spaces.ts";
import { linkBaseFor } from "../record-links.ts";

/** memory_me description length, as at the gateway (ME_DESCRIPTION_MAX). */
export const ME_DESCRIPTION_MAX = 300;
/** Key client programs of the contract; others are cloud_other. */
const CLIENT_KINDS = ["claude_code", "codex", "cursor", "cloud_other", "script"];
const SPACE_KINDS = ["personal", "team", "org", "project"];

/** The mark of a connection that only reads. */
export const READ_ONLY_MARK = "read-only";
/** The mark of a connection offered a tool that saves something new (a note, a file, a meeting, a project). */
export const SAVES_MARK = "reads open records, can save";
/** The mark of a connection offered only tools that change or remove its own records. */
export const WRITES_MARK = "reads open records, can write";
/** The actions (edge.c2_actions) of the tools that save something new; the others change or remove. */
const SAVE_ACTIONS: ReadonlySet<string> = new Set(["note", "text_file", "document", "meeting", "project_create"]);
/** The action of memory_remember: with it the text says where a note goes. */
const NOTE_ACTION = "note";
/** The actions of the tools that save a new record into a space the agent names (memory_remember, memory_upload). */
const SPACE_SAVE_ACTIONS: ReadonlySet<string> = new Set(["note", "text_file", "document"]);

/** The mark of a space line where this connection can save a new note or file (`can_write: true`). */
export const CAN_WRITE_MARK = "can write";
/** The mark of a space line where nothing new is saved from this connection (`can_write: false`). */
export const READ_ONLY_HERE_MARK = "read only from outside";
/** The heading of the space lines outside: the middle column is the mark, not a role. */
export const SPACES_HEADING = "Spaces — slug · from outside · what goes here:";
/** The words of the memory_me text outside: the edge words with the heading of the space lines above. */
const ME_TEXTS: McpTexts = { ...EDGE_TEXTS, me: { ...EDGE_TEXTS.me, spacesHeading: SPACES_HEADING } };

/** The offered write tools, by title and name in the order of the offer (the order of the contract). */
export const writeToolsLine = (tools: C2Offer["tools"]): string =>
  `Write tools of this connection: ${tools.map((t) => `${t.title} (${t.name})`).join(", ")}. `
  + "Each space says whether a new note or file from this connection can be saved there (can_write); the memory checks each write against the person's own rights.";
/** Where a note goes, as far as the edge knows it: it is decided inside, at the call. */
export const NOTES_LINE = "The memory decides where a note goes; memory_status tells what became of a save.";
/** Without memory_remember: how to see what became of a write. */
export const STATUS_LINE = "memory_status tells what became of a write.";
/** A connection approved before writing was on, in an installation where connecting again gives write tools. */
export const RECONNECT_LINE = "Writing from outside is on in this installation, but this connection was approved before that: "
  + "the person connects the agent again to get the write tools.";

/** The line of memory_me with the address for links to records (record-links.ts), after the writing lines. */
export const recordLinksLine = (base: string): string =>
  `Record links: ${base} followed by the record's path (as a memory tool gave it, beginning with /) — show a record as a `
  + "markdown link with its title, or with its path when the title holds [, ], (, ) or a line break. "
  + "The page opens for a person signed in to the workplace, possibly only from the company network.";

/** The structured `writing` of memory_me (mcp-tools-edge.json); null — no field. */
export interface Writing { offered: boolean; tools: string[]; reconnect: boolean }

/**
 * What memory_me says about writing, from the offer of this connection (`offer`, calls/gate.ts c2Offer) and whether
 * connecting again would give write tools (`reconnect`, see offerIfConsented): the mark of the first line, the lines after
 * the first-minute part and the structured `writing`. Nothing offered for a reason other than the consent: as a
 * connection that only reads, with no word about writing.
 */
export function writingView(offer: C2Offer, reconnect: boolean): { mark: string; lines: string[]; writing: Writing | null } {
  if (offer.tools.length) {
    const actions = new Set(offer.tools.flatMap((t) => t.actions));
    return {
      mark: [...actions].some((a) => SAVE_ACTIONS.has(a)) ? SAVES_MARK : WRITES_MARK,
      lines: [writeToolsLine(offer.tools), actions.has(NOTE_ACTION) ? NOTES_LINE : STATUS_LINE],
      writing: { offered: true, tools: offer.tools.map((t) => t.name), reconnect: false },
    };
  }
  if (offer.why === "consent_required" && reconnect) return { mark: READ_ONLY_MARK, lines: [RECONNECT_LINE], writing: { offered: false, tools: [], reconnect: true } };
  return { mark: READ_ONLY_MARK, lines: [], writing: null };
}

/** A database that answers only the consent read of the gate, with version 2; any other query fails (the gate then offers nothing). */
const CONSENTED: EdgeQueryable = {
  query: async <R extends Record<string, unknown>>(sql: string) => {
    if (!sql.includes("consent_version")) throw new Error("not the consent read");
    return { rows: [{ consent_version: 2 }] as unknown as R[], rowCount: 1 };
  },
};

/**
 * The write tools this connection would be offered if it had consented to writing: the gate of calls/gate.ts as it is, with
 * its one database read (the consent) answered "version 2" — no database trip. For the instructions of a handshake and the
 * hint to connect again; the tools a connection is offered are always c2Offer's.
 */
export function offerIfConsented(ctx: Pick<EdgeMcpContext, "meta" | "calls" | "now">, c: Pick<Caller, "connectionId">): Promise<C2Offer> {
  return c2Offer({ ...ctx, db: CONSENTED }, c);
}

/**
 * Whether write tools may be in this connection's tool list, without a database trip: none for a caller with a policy
 * refusal (as listTools), otherwise the gate as it is with the consent taken as given (offerIfConsented). A failure: no.
 * The one source of the first line of the instructions (mcp.ts) and of the first sentence of the root readme (list.ts).
 */
export async function mayOfferWrites(ctx: Pick<EdgeMcpContext, "meta" | "calls" | "now">, c: Pick<Caller, "connectionId"> & { refusal?: unknown }): Promise<boolean> {
  if (c.refusal) return false;
  try {
    return (await offerIfConsented(ctx, c)).tools.length > 0;
  } catch {
    return false;
  }
}

/** Description cut to max chars, a longer one ending in "…" (gateway shortDescription). */
export function shortDescription(d: string | null | undefined, max = ME_DESCRIPTION_MAX): string | null {
  if (d === null || d === undefined) return null;
  const chars = Array.from(d);
  return chars.length <= max ? d : `${chars.slice(0, max - 1).join("").trimEnd()}…`;
}

/** Warning of the connection end: within warnDays days, the date and a reconnect hint; end far off: null. */
export function connectionExpiryWarning(expiresAt: Date, warnDays: number, nowMs: number): string | null {
  const at = expiresAt.getTime();
  if (!Number.isFinite(at) || at - nowMs > warnDays * 86_400_000) return null;
  return `The connection expires on ${new Date(at).toISOString().slice(0, 10)}; there is no extension. Connect the agent again.`;
}

/** The longest zone name taken (edge-meta.schema.json). */
const ZONE_MAX = 64;

/**
 * The memory's time zone for memory_me, from the snapshot (edge_meta.settings, the export of locale.timezone): an IANA
 * name this runtime knows. Anything else — none (no field, and the text names no zone): an inner server that does not
 * export the key, or a value no clock can use.
 */
export function memoryZone(settings: Readonly<Record<string, unknown>>): string | null {
  const v = settings["timezone"];
  if (typeof v !== "string" || v === "" || v.length > ZONE_MAX) return null;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: v });
    return v;
  } catch {
    return null;
  }
}

/** The copy age in words: seconds or minutes. */
const ageText = (ms: number): string => (ms < 120_000 ? `${Math.round(ms / 1000)} s` : `${Math.round(ms / 60_000)} min`);

/** Can this connection save a new record into a space the agent names: a tool of its offer has a space-save action. */
export const savesIntoSpaces = (offer: C2Offer): boolean => offer.tools.some((t) => t.actions.some((a) => SPACE_SAVE_ACTIONS.has(a)));

/**
 * The first-minute part of the edge text: the spaces as the answer lists them (personal first, as `me`), each with the mark
 * of its `can_write` in the place of the role inside, and the read calls.
 */
export function firstMinute(spaces: ReadonlyArray<{ slug: string; kind: string; name: string; description: string | null; can_write: boolean }>): MeFirstMinute {
  const line = (s: (typeof spaces)[number]) => ({ slug: s.kind === "personal" ? "me" : s.slug, role: s.can_write ? CAN_WRITE_MARK : READ_ONLY_HERE_MARK,
                                                  about: s.description || s.name || null });
  return { until: null, spaces: [...spaces.filter((s) => s.kind === "personal"), ...spaces.filter((s) => s.kind !== "personal")].map(line),
           notes_to: null, notes: [], next: { search: true, list: true } };
}

export async function me(ctx: EdgeMcpContext, c: Caller): Promise<{ result: Record<string, unknown>; text: string }> {
  const person = (await ctx.db.query<{ display_name: string }>("SELECT display_name FROM edge_people WHERE person_id = $1", [c.personId])).rows[0];
  if (!person) throw notFound();
  const spaces = [...(await readableSpaces(ctx.db, c.personId)).values()];
  const counts = new Map<string, number>();
  if (spaces.length) {
    // as the list of a space: its own records and those placed into it, a record counted once in every space it shows in. The
    // placements are added from their own side: the records by home stay on the index by space (an OR with the placements
    // per record makes the planner scan the whole table)
    const { rows } = await ctx.db.query<{ space_id: string; n: number }>(
      `SELECT space_id, sum(n)::int AS n FROM (
         SELECT r.space_id, count(*) AS n FROM edge_records r WHERE r.is_current AND r.space_id = ANY($1::uuid[]) GROUP BY r.space_id
         UNION ALL
         SELECT pl.space_id, count(*) AS n FROM edge_records r JOIN edge_placements pl ON pl.record_id = r.id
          WHERE r.is_current AND pl.space_id = ANY($1::uuid[]) AND pl.space_id <> r.space_id GROUP BY pl.space_id) t GROUP BY space_id`, [spaces.map((s) => s.id)]);
    for (const r of rows) counts.set(r.space_id, r.n);
  }
  // the offer tools/list lists for this connection; with writing off it costs no database trip
  const offer = await c2Offer(ctx, c);
  const w = writingView(offer, offer.why === "consent_required" && (await offerIfConsented(ctx, c)).tools.length > 0);
  const saves = savesIntoSpaces(offer);
  const warning = connectionExpiryWarning(c.expiresAt, metaInt(ctx.meta.current(), "connection_expiry_warn_days", 3), ctx.now());
  const copyAge = Math.max(0, Math.round(c.ageMs ?? 0));
  const linkBase = linkBaseFor(ctx, c);
  // the memory's clock, as inside: the time of this process (UTC) and the zone the inner server exports
  const now = new Date(ctx.now()).toISOString();
  const zone = memoryZone(ctx.meta.current().settings);
  const result = {
    person: { display_name: person.display_name },
    key: { kind: "connection", tier: "T2", client_label: null, client_kind: CLIENT_KINDS.includes(c.clientKind) ? c.clientKind : "cloud_other" },
    public_base_url: c.base,
    spaces: spaces.filter((s) => SPACE_KINDS.includes(s.kind)).map((s) => ({
      slug: s.slug, kind: s.kind, name: s.name, description: shortDescription(s.description), can_write: saves && s.can_write_open === true,
      counts: { records: counts.get(s.id) ?? 0, unprocessed: 0 },
    })),
    archived_spaces: 0,
    now,
    ...(zone !== null ? { timezone: zone } : {}),
    connection: { id: c.connectionId, client_id: c.clientId, expires_at: c.expiresAt.toISOString(), expiry_warning: warning },
    edge: { copy_age_ms: copyAge },
    ...(w.writing ? { writing: w.writing } : {}),
    ...(linkBase !== null ? { record_links: { base: linkBase } } : {}),
  };
  // the clock line closes the text outside: the lines above keep their places of before
  const text = [
    meText({ display_name: person.display_name, login: "External access", key_marks: ["connection/T2", w.mark], spaces: result.spaces.length, archived_spaces: 0, warning,
             first_minute: firstMinute(result.spaces) }, [], ME_TEXTS),
    ...w.lines,
    ...(linkBase !== null ? [recordLinksLine(linkBase)] : []),
    `Connection: until ${result.connection.expires_at.slice(0, 10)}`,
    `Copy for agents outside: updated ${ageText(copyAge)} ago`,
    ME_TEXTS.me.clock(now, zone),
  ].join("\n");
  return { result, text };
}
