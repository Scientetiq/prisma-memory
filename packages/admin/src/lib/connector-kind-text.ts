// The built-in connector kinds in the reader's language. The gateway sends each manifest's English as it is; the panel
// swaps a title, description, field text or secret title for the catalogue text only while the manifest still says
// exactly the catalogue's English, so a changed manifest or a kind the catalogue does not know shows its own words.
import type { ConnectorKind, KindsResponse, Schema } from "./connectors";
import { CONNECTOR_KIND_TEXT } from "@/messages/panel-connector-kinds";
import { CONNECTOR_KIND_TEXT as EN } from "@/messages/panel-connector-kinds/en";

type Known = keyof typeof EN;
const known = (kind: string): kind is Known => Object.hasOwn(EN, kind);
const swap = (shown: unknown, english: string | undefined, local: string | undefined): unknown =>
  typeof shown === "string" && english && shown === english && local !== undefined ? local : shown;

function fields(schema: Schema, en: Record<string, { title: string; description: string }>, loc: Record<string, { title: string; description: string }>): Schema {
  const props = schema.properties;
  if (props === null || typeof props !== "object" || Array.isArray(props)) return schema;
  const out: Record<string, unknown> = {};
  for (const [name, raw] of Object.entries(props as Record<string, unknown>)) {
    const e = Object.hasOwn(en, name) ? en[name] : undefined;
    const l = Object.hasOwn(loc, name) ? loc[name] : undefined;
    if (!e || !l || raw === null || typeof raw !== "object" || Array.isArray(raw)) { out[name] = raw; continue; }
    const p = raw as Record<string, unknown>;
    out[name] = { ...p, title: swap(p.title, e.title, l.title), ...("description" in p ? { description: swap(p.description, e.description, l.description) } : {}) };
  }
  return { ...schema, properties: out };
}

export function localizeKind(kind: ConnectorKind): ConnectorKind {
  if (!known(kind.kind)) return kind;
  const en = EN[kind.kind];
  const loc = CONNECTOR_KIND_TEXT[kind.kind];
  const enSecrets: Record<string, string> = en.secrets;
  const locSecrets: Record<string, string> = loc.secrets;
  return {
    ...kind,
    title: swap(kind.title, en.title, loc.title) as string,
    description: swap(kind.description, en.description, loc.description) as string,
    config: fields(kind.config, en.fields, loc.fields),
    secrets: kind.secrets.map((s) => ({ ...s, title: swap(s.title, Object.hasOwn(enSecrets, s.name) ? enSecrets[s.name] : undefined, Object.hasOwn(locSecrets, s.name) ? locSecrets[s.name] : undefined) as string })),
  };
}

export function localizeKinds(r: KindsResponse): KindsResponse {
  return { ...r, kinds: r.kinds.map(localizeKind) };
}
