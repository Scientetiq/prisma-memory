#!/bin/sh
# invite.sh — make a person's sign-in (e-mail and password) and hand the one-time link to that person, never to the
# conversation.
#
#   invite.sh open --login EMAIL --name "FULL NAME" [--via-tunnel | --base URL]
#       the person at this computer: the link opens in the browser of this computer, where they choose their password
#       on the product's own page. Only for them: once it made their account, another login is refused (use hand).
#   invite.sh hand --login EMAIL --name "FULL NAME" [--base URL]
#       a colleague: the link is NOT opened. A page in the browser of this computer shows it to the person, who sends it
#       to the colleague over a channel they trust. It needs an address of the pages that the colleague's computer
#       reaches: the closed network's (recorded by the install) or --base (an HTTPS front of the organisation, say);
#       with neither it refuses (exit 3) and makes no account, because a colleague cannot open 127.0.0.1 of this one.
#
# The page is the product's /set-password: through the tunnel (tunnel.sh start) at http://127.0.0.1:PORT, or, for an
# installation published in a closed network, at its address there (--via-tunnel forces the tunnel for open; --base
# names another address of the pages; PRISMA_INSTALL_BROWSER names the program that opens a page instead of the
# system's default browser). The link works once, for 72 hours. Its secret part travels from the server to a
# short-lived local page (mode 0600; deleted after half a minute for open, after ten minutes for hand); it is never
# printed and never an argument of a program.
. "$(dirname -- "$0")/lib.sh"

mode="${1:-}"
case "$mode" in open|hand) ;; *) sed -n '2,19p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;; esac
shift
login=""; name=""; base=""; via=""
while [ $# -gt 0 ]; do
  case "$1" in --login) login="${2:-}"; shift 2 ;; --name) name="${2:-}"; shift 2 ;; --base) base="${2:-}"; shift 2 ;; --via-tunnel) via=tunnel; shift ;; *) pm_die "unknown option: $1" ;; esac
done
case "$login" in *@*.*) ;; *) pm_die "--login is the person's e-mail address" ;; esac
case "$login$name" in *[\'\"\\\<\>\&]*) pm_die "the address and the name are plain text without quotes or angle brackets" ;; esac
[ -n "$name" ] || pm_die "--name is the person's name as people will see it"
[ "$mode:$via" != hand:tunnel ] || pm_die "--via-tunnel is an option of open: a colleague cannot use the line of this computer"
login="$(printf '%s' "$login" | tr 'A-Z' 'a-z')"
own="$(pm_get own_login)"
if [ "$mode" = open ] && [ -n "$own" ] && [ "$own" != "$login" ]; then
  pm_die "invite.sh open is for the person at this computer, whose account ($own) it already made: a colleague's link is handed over, never opened here: invite.sh hand --login $login --name \"...\""
fi
# where a browser reaches the pages: through the tunnel (this computer only), or directly in a closed network
pub="$(pm_get publish_addr)"
if [ -n "$base" ]; then :
elif [ -n "$pub" ] && [ "$pub" != 127.0.0.1 ] && [ "$via" != tunnel ]; then
  wp="$(pm_get web_port)"; [ -n "$wp" ] || wp=8081
  base="http://$pub:$wp"
elif [ "$mode" = hand ]; then
  echo "invite: refused: the memory's pages are reached only through the private line of this computer, so a colleague cannot open a link to them; no account was made. A colleague needs a way to the pages first (references/finish.md, section 2, how colleagues reach the workplace); with an HTTPS front of the organisation, run this again with --base and its address"
  exit 3
else
  wl="$(pm_get tunnel_web_local)"
  [ -n "$wl" ] && [ -f "$PM_STATE_DIR/run/tunnel.pid" ] && kill -0 "$(cat "$PM_STATE_DIR/run/tunnel.pid")" 2>/dev/null || pm_die "the tunnel is not running: tunnel.sh start"
  base="http://127.0.0.1:$wl"
fi
case "$base" in http://*|https://*) ;; *) pm_die "--base is the address of the pages, such as http://127.0.0.1:8081" ;; esac
case "$base" in *[\'\"\\\<\>\&\ ]*) pm_die "--base is a plain address" ;; esac
base="${base%/}"
case "$mode:$base" in hand:http://127.*|hand:https://127.*|hand:http://localhost*|hand:https://localhost*)
  pm_die "--base must be an address that the colleague's computer reaches, not this computer's own" ;; esac
pm_state_init; umask 077

lang() { l="${PRISMA_INSTALL_LANG:-$(pm_get lang)}"; case "$l" in en|ru|de|es|fr) ;; *) l=en ;; esac; printf '%s' "$l"; }
# text KEY: the line of the person's language, filled with the name, the login and the address (none of them holds
# a quote, a backslash, an ampersand or an angle bracket: checked above)
text() {
  t="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/$(lang).strings" 2>/dev/null | head -n 1)"
  [ -n "$t" ] || t="$(sed -n "s/^$1=//p" "$PM_SKILL_DIR/locales/en.strings" | head -n 1)"
  T="$t" N="$name" L="$login" B="$base" awk 'BEGIN { t = ENVIRON["T"]; gsub(/\{name\}/, ENVIRON["N"], t); gsub(/\{login\}/, ENVIRON["L"], t); gsub(/\{base\}/, ENVIRON["B"], t); print t }'
}
show() {
  if [ -n "${PRISMA_INSTALL_BROWSER:-}" ]; then
    # the person's own choice of program to open the page with
    "$PRISMA_INSTALL_BROWSER" "$1"
  else case "$(pm_platform)" in
    macos) open "$1" ;;
    windows) cmd.exe /c start "" "$(cygpath -w "$1" 2>/dev/null || printf '%s' "$1")" ;;
    wsl) cmd.exe /c start "" "$(wslpath -w "$1")" ;;
    *) xdg-open "$1" >/dev/null 2>&1 ;;
  esac; fi
}

value="$(pm_ssh_key "$(pm_account install)" "sh \"\$HOME/$PM_REMOTE_DIR/bin/admin.sh\" local-account $(pm_quote "$login") $(pm_quote "$name")")" || { echo "invite: not created (the reason is on the line above)"; exit 1; }
case "$value" in ''|*[!A-Za-z0-9._~-]*) value=""; echo "invite: the server's answer is not an invite value; nothing was opened"; exit 1 ;; esac

if [ "$mode" = open ]; then
  page="$PM_STATE_DIR/run/invite-$$.html"
  printf '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=%s/set-password#%s"><title>Prisma Memory</title>\n' "$base" "$value" > "$page"
  value=""
  show "$page"; rc=$?
  ( sleep 30; rm -f "$page" ) >/dev/null 2>&1 &
  pm_set own_login "$login"
  pm_journal "local account made for $login; the invite was opened in the browser"
  if [ "$rc" = 0 ]; then echo "invite: opened in the browser of this computer (the page 'set password' of the memory). The link works once, for 72 hours."
  else echo "invite: the account exists, but the browser could not be opened from here. Open this file in a browser within 30 seconds: $page — or make a new link on the panel page /admin/people/local."; fi
  exit 0
fi

# hand: a page that shows the link as text, to copy; it never leads the browser there
page="$PM_STATE_DIR/run/hand-$$.html"
{
  printf '<!doctype html><html lang="%s"><meta charset="utf-8"><title>%s</title>\n' "$(lang)" "$(text invite.hand.title)"
  printf '<body style="font-family: sans-serif; max-width: 44em; margin: 2em auto; line-height: 1.5">\n<h1>%s</h1>\n' "$(text invite.hand.title)"
  printf '<p><strong>%s</strong></p>\n' "$(text invite.hand.not-you)"
  printf '<p><input readonly style="width: 100%%; font-family: monospace; padding: .4em" value="%s/set-password#%s"></p>\n' "$base" "$value"
  printf '<p>%s</p>\n<p>%s</p>\n<p>%s</p>\n</body></html>\n' "$(text invite.hand.send)" "$(text invite.hand.where)" "$(text invite.hand.gone)"
} > "$page"
value=""
show "$page"; rc=$?
( sleep 600; rm -f "$page" ) >/dev/null 2>&1 &
pm_journal "local account made for $login; the one-time link was shown on a page of this computer to be handed over"
if [ "$rc" = 0 ]; then echo "invite: made for $login; the one-time link is on a page in the browser of this computer, for the person to send to $login over a channel they trust. It is not shown here. The page's file is deleted in ten minutes."
else echo "invite: the account exists, but the browser could not be opened from here. The person opens this file in a browser within ten minutes: $page — or makes a new link in the panel, page Local accounts (Reset password)."; fi
