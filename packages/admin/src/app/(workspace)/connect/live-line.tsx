import { liveLineText as M } from "@/messages/ws-connect";
import { rich } from "@/i18n/rich";
import { Icon } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import { CONNECT_PLAIN } from "@/lib/plain";

export function LiveLine({ title, at, checkHref, waiting = CONNECT_PLAIN.waiting }: { title: string; at: string | null; checkHref: string | null; waiting?: string }) {
  return (
    <p className={`cn-live ${at ? "ok" : "wait"}`} id="check" role="status">
      {at
        ? <><Icon name="circle-check" /><span><b>{rich(M.isConnected, null, { value0: title })}</b> · <LocalTime iso={at} short /></span></>
        : <><Icon name="hourglass" /><span>{waiting}{checkHref ? <> <a href={checkHref}>{rich(M.check, null)}</a></> : null}</span></>}
    </p>
  );
}
