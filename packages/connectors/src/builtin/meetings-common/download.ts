// Fetching a Zoom file. Every address is checked before it is asked, the download_url first and every Location after
// it: at most URL_MAX characters as given and as it will be sent (its serialized form, where characters outside ASCII
// grow when encoded), https, the default port, no user part, a host that is `zoom.us` or ends with `.zoom.us`; an
// address that fails is not requested (download_host_unlisted). The runner's client follows no redirect, so this code
// does: on 301, 302, 303, 307 or 308 it takes Location (over URL_MAX characters as supplied, before any trimming or
// resolving: outside the rule; absent or blank: a temporary failure), resolves it against the current address, checks
// it and asks again, at
// most REDIRECT_MAX times. The token goes only while every address asked so far in this download had the host
// of download_url: the first address on another host (also one under zoom.us) is asked without it, and so is every
// later one, also one back on the first host. An address that holds the run's token, as it is or percent-encoded, is
// outside the rule too: it is not asked (download_host_unlisted).
import { Examination, Skip, Temporary, URL_MAX } from "./call.ts";

export const REDIRECT_MAX = 3;
const REDIRECTS = new Set([301, 302, 303, 307, 308]);
const DOMAIN = "zoom.us";

/** The address when it passes the rule of a download, else null. */
export function downloadAddress(v: unknown): URL | null {
  if (typeof v !== "string" || v.length === 0 || v.length > URL_MAX) return null;
  let u: URL;
  try { u = new URL(v); } catch { return null; }
  if (u.href.length > URL_MAX) return null;
  if (u.protocol !== "https:" || u.port !== "" || u.username !== "" || u.password !== "") return null;
  return u.hostname === DOMAIN || u.hostname.endsWith(`.${DOMAIN}`) ? u : null;
}

/** The body of a Zoom file (its bytes count against the meeting's transcript budget), or the outcome that ends it. */
export async function download(exam: Examination, url: unknown): Promise<Uint8Array> {
  let at = downloadAddress(url);
  if (!at) throw new Skip("download_host_unlisted");
  const first = at.hostname;
  let token = true;
  for (let redirects = 0; ; redirects++) {
    if (at.hostname !== first) token = false;
    const res = await exam.send({ url: at.href, token, transcript: true, carriesToken: "download_host_unlisted" });
    if (!REDIRECTS.has(res.status)) {
      Examination.status(res);
      return res.body;
    }
    const raw = typeof res.headers.location === "string" ? res.headers.location : "";
    // the cap holds for the value as supplied, before any trimming
    if (raw.length > URL_MAX) throw new Skip("download_host_unlisted");
    const location = raw.trim();
    if (location === "") throw new Temporary();
    let next: string;
    try { next = new URL(location, at).href; } catch { throw new Temporary(); }
    if (redirects + 1 > REDIRECT_MAX) throw new Skip("download_host_unlisted");
    const checked = downloadAddress(next);
    if (!checked) throw new Skip("download_host_unlisted");
    at = checked;
  }
}
