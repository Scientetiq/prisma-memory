"use client";
// The fields of a company link that depend on each other: the kind of agent and who uses the address. The choice follows
// the kind (a hosted assistant connected for the organisation, or an agent each person sets up alone) until the
// administrator picks one; then it stays. The values go to the server as `client_kind` and `staff_visible`.
import { useId, useState } from "react";
import { defaultAudience, type ClientKindInfo, type TeamLinkAudience } from "@/lib/links";
import { TEAM_LINK_TEXT as M } from "@/messages/links";

export const AUDIENCE_FIELD = "staff_visible";

/** "Who uses this address": two choices, each with its line. `value` is the choice marked (none until a kind is chosen). */
export function AudienceField({ value, onPick }: { value: TeamLinkAudience | null; onPick?: (v: TeamLinkAudience) => void }) {
  const id = useId();
  const choices: Array<{ v: TeamLinkAudience; title: string; line: string }> = [
    { v: "organisation", title: M.audienceOrganisation, line: M.audienceOrganisationHint },
    { v: "staff", title: M.audienceStaff, line: M.audienceStaffHint },
  ];
  return (
    <fieldset className="field field-wide choice-field" aria-describedby={`${id}-hint`}>
      <legend className="field-label">{M.whoLabel}</legend>
      {choices.map((c) => (
        <label key={c.v} className="check">
          <input type="radio" name={AUDIENCE_FIELD} value={c.v} checked={value === c.v} onChange={() => onPick?.(c.v)} />
          <span><b>{c.title}</b><br /><span className="hint">{c.line}</span></span>
        </label>
      ))}
      <p className="hint" id={`${id}-hint`}>{M.audienceNote}</p>
    </fieldset>
  );
}

/** The kind and the audience of a new link; the audience follows the kind until it is picked. Neither is marked before a
 *  kind is chosen, and the kind is required, so a sent form always carries one of the two choices. */
export function KindAndAudience({ kinds }: { kinds: readonly ClientKindInfo[] }) {
  const [kind, setKind] = useState("");
  const [picked, setPicked] = useState<TeamLinkAudience | null>(null);
  const info = kinds.find((k) => k.kind === kind);
  const audience = picked ?? (info ? defaultAudience(info.discovery) : null);
  return (
    <>
      <label className="field">
        <span className="field-label">{M.program}</span>
        <select name="client_kind" required value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="">{M.chooseProgram}</option>
          {kinds.map((k) => <option key={k.kind} value={k.kind}>{k.title}</option>)}
        </select>
      </label>
      <AudienceField value={audience} onPick={setPicked} />
    </>
  );
}

/** The audience of a reissue: the link's present one until the administrator picks the other. */
export function ReissueAudience({ current }: { current: TeamLinkAudience }) {
  const [v, setV] = useState<TeamLinkAudience>(current);
  return <AudienceField value={v} onPick={setV} />;
}
