#!/bin/sh
# server.sh — the steps on the server, each safe to run again. Long steps run detached on the server and are followed
# from here, so a lost connection loses nothing: run `server.sh wait NAME` to pick a step up again.
#
#   server.sh preflight [--as login|install]     facts about the server, read only (remote/preflight.sh)
#   server.sh release                            the newest published release tag and its commit, as seen from here;
#                                                a failure names its reason on a line "reason: unreachable|refused
#                                                CODE|no-tag" (exit 3); when the tag this installation started from
#                                                is not in the repository and a newer one is: "reason: newer" (exit
#                                                5). Never a branch: only tags are asked for, and nothing falls back
#                                                to main
#   server.sh fetch [--as login|install] --tag TAG [--expect-commit SHA] [--url URL]
#                                                clone the product at TAG into ~/prisma-memory and verify the commit
#   server.sh prepare-check                      the product's own read-only report of what the server still needs
#   server.sh prepare --mode own|managed|swap --sudo root|nopasswd|password [--user NAME]
#                                                run the product's preparation script: every block (own), Docker only
#                                                (managed), or the swap file only (swap)
#   server.sh prepare --mode none                nothing to prepare: Docker is there and this account may use it;
#                                                checks that, and records the sign-in account as the installing one
#   server.sh install [--check] [--demo] [--internal-http ADDR] [--admin-port PORT]
#                                                run the product's installer as the installing account; the answer
#                                                "one server or two" of the state goes with it (setup --servers)
#   server.sh wait STEP                          follow a step that is still running: prepare, install, admit, external,
#                                                link-images, link-init, link-up, open; with --server edge: prepare,
#                                                admit, install (the kit's setup there)
#   server.sh admin ACTION [ARG...]              remote/admin.sh as the installing account; standard input is passed on.
#                                                admin models-test: the product's probe of the saved models, a line per
#                                                role ("chat: ok model=NAME", "embeddings: ok model=NAME dims=N", "ROLE:
#                                                failed CODE", "ROLE: not configured"); exit 0 all configured passed, 1 one
#                                                failed, 3 no answer from the product, 4 none configured; records
#                                                models_probe ok|failed (on exits 0 and 1)
#   server.sh line-account create|remove --sudo root|nopasswd|password
#                                                the private line's own account (memory-line) on the server
#   server.sh sudo-step STEP                     the consumer of the sudo password: secret.sh give starts it, with
#                                                the password as the first line of standard input; STEP is prepare,
#                                                reboot, line-account-create, line-account-remove, admit,
#                                                rules-egress, rules-edge-db or rules-link-egress
#
# The external part (references/external.md):
#   server.sh external-check --name NAME [--cert FILE --key FILE] [--publish ADDR] [--port N]
#                            [--forwarded-from ADDR]
#                                                read only, on the server where the external part will run: the name
#                                                points at it, the port is free, the certificate passes the installer's
#                                                own checks; records the name, the two paths and the address.
#                                                --forwarded-from: the address the name points at forwards port 443 to
#                                                that server, on the person's word (recorded as external_forwarded_from)
#   server.sh reach                              from THIS computer: does https://NAME answer on port 443 with a
#                                                certificate this computer trusts (curl; exit 0 yes, 1 no, 3 no curl)
#   server.sh cert-request --name NAME           a key and a signing request made on that server
#                                                (~/prisma-memory-tls/NAME); the key never leaves it; prints the request
#   server.sh cert-put --name NAME --file FILE   the certificate the issuer sent (PEM, with its chain) put next to its
#                                                key there; a file that holds a private key is refused before sending
#   server.sh admit --sudo root|nopasswd|password [--admit-from NET[,NET...] | --from-anywhere]
#                                                the Docker guard of the preparation admits every published pair of
#                                                this installation on that server: prepare-host.sh --only firewall
#                                                --admit PAIRS [--admit-from NETS] [--admit-source PAIR@NETS ...]
#                                                [--admit-admin PAIR ...]. A run
#                                                replaces the list of the run before, so all pairs are named each time;
#                                                on a closed network it refuses until the person said where from
#                                                (--admit-from, recorded) or that anywhere is their word
#                                                (--from-anywhere, recorded); both are named again on later runs
#   server.sh host-rules egress|edge-db|link-egress --sudo root|nopasswd|password
#                                                the root firewall lines the documents give (remote/host-rules.sh)
#   server.sh edge-link one-server               one server: setup edge-link one-server with the recorded name, files
#                                                and address, and --closed only when the state records open_closed=yes
#   server.sh edge-link images|up                two servers: setup edge-link images, setup edge-link up
#   server.sh edge-link init --edge-address ADDR two servers: setup edge-link init --edge-name NAME --edge-address ADDR
#                                                --front builtin (the memory must be running)
#   server.sh edge-link kit-to-edge              two servers: setup edge-link kit --out DIR in a new folder, carried
#                                                over the two SSH connections to the second server, installed there by
#                                                the kit's compose-edge/setup install --sums SUM; both copies removed
#                                                (each folder recorded before use; a new run removes the earlier ones)
#   server.sh edge-link open [--check]           setup edge-link open [--check]
#   server.sh edge-link status|canaries          setup edge-link status (read only), setup edge-link canaries
#
#   server.sh --server edge SUBCOMMAND ...       preflight, fetch, prepare-check, prepare, admit, host-rules,
#                                                external-check, cert-request, cert-put, wait and sudo-step on the
#                                                second server, with its own key, host-key pin and state keys
#
# Nothing here invents a step: `prepare` runs deploy/host/prepare-host.sh, `install` runs deploy/compose/setup and the
# external part's steps run deploy/compose/setup edge-link and the kit's compose-edge/setup, of the verified clone, with
# the documented options only.
. "$(dirname -- "$0")/lib.sh"
if [ "${1:-}" = --server ]; then pm_use_target "${2:-}"; shift 2; fi
TFLAG=""; [ "$PM_TARGET" = memory ] || TFLAG=" --server edge"
memory_only() { [ "$PM_TARGET" = memory ] || pm_die "$1 runs on the memory's server only (without --server edge)"; }
dns_ok() { case "$1" in ''|-*|.*|*.|*..*|*[!A-Za-z0-9.-]*) return 1 ;; *.*) return 0 ;; esac; return 1; }
path_ok() { case "$1" in /*) ;; *) return 1 ;; esac; case "$1" in *[!A-Za-z0-9._/@+-]*|*/../*|*/..) return 1 ;; esac; return 0; }
ipv4_ok() {
  case "$1" in ''|*[!0-9.]*|.*|*.|*..*) return 1 ;; esac
  printf '%s\n' "$1" | awk -F. 'NF != 4 {exit 1} {for (i = 1; i <= 4; i++) if ($i > 255 || length($i) > 3) exit 1}'
}

DEFAULT_URL="https://github.com/Scientetiq/prisma-memory.git"
MIN_VERSION="0.3.1"
FOLLOW_SECONDS="${PRISMA_INSTALL_FOLLOW:-420}"
REPO_DIR='$HOME/prisma-memory'

run_script() { as="$1"; shift; pm_ssh_key "$(pm_account "$as")" "$(remote_cmd "$@")"; }

# git_refusal TEXT: the refusal a repository's address gave, from git's own words: an HTTP code, not-found or sign-in;
# empty when the address was not reached at all
git_refusal() {
  code="$(printf '%s' "$1" | sed -n 's/.*returned error: \([0-9][0-9][0-9]\).*/\1/p' | head -n 1)"
  if [ -n "$code" ]; then printf '%s' "$code"; return; fi
  case "$1" in
    *"Authentication failed"*|*"could not read Username"*|*"terminal prompts disabled"*|*"Invalid username or password"*) printf 'sign-in' ;;
    *"Repository not found"*|*"not found"*|*"does not appear to be a git repository"*) printf 'not-found' ;;
  esac
}
refusal_words() {
  case "$1" in
    sign-in) printf 'it asks for a sign-in' ;;
    not-found) printf 'no such repository there' ;;
    *) printf 'HTTP %s' "$1" ;;
  esac
}

# the line's own account on the server (made by remote/line-account.sh, as root)
LINE_ACCOUNT=memory-line
line_account_cmd() { printf '%s' "sh \"\$HOME/$PM_REMOTE_DIR/bin/line-account.sh\" $1 $LINE_ACCOUNT"; }
line_account_input() { if [ "$1" = create ]; then pm_line_key_line; fi; }
# helpers_there NAME...: the helper programs a step runs on the server are there, checked before a sudo password
# window opens for that step (a reinstalled server has lost them); says what to do and returns 1 otherwise
helpers_there() {
  ht_t=""; for ht in "$@"; do ht_t="$ht_t[ -f \"\$HOME/$PM_REMOTE_DIR/bin/$ht\" ] && "; done
  ht_out="$(pm_ssh_key "$(pm_account login)" "if ${ht_t}true; then echo helpers-present; else echo helpers-missing; fi" 2>&1)"
  case "$ht_out" in
    *helpers-present*) return 0 ;;
    *helpers-missing*) echo "error: the helper programs of this step ($*) are not on $(pm_server_words); nothing was asked: run remote.sh$TFLAG push first" >&2 ;;
    *) echo "error: could not reach $(pm_server_words) to check its helper programs; nothing was asked: $(printf '%s' "$ht_out" | tail -n 1)" >&2 ;;
  esac
  return 1
}

# the product's preparation command for the form recorded in the state
prepare_script() {
  case "$(pm_get prepare_mode)" in
    own)
      p_user="$(pm_get install_user)"
      case "$p_user" in ''|*[!a-z0-9_-]*) pm_die "the installing account in the state is not a plain account name" ;; esac
      printf '%s' "bash $REPO_DIR/deploy/host/prepare-host.sh --user $p_user --pubkey-file \$HOME/$PM_REMOTE_DIR/install-key.pub" ;;
    managed) printf '%s' "bash $REPO_DIR/deploy/host/prepare-host.sh --managed" ;;
    swap) printf '%s' "bash $REPO_DIR/deploy/host/prepare-host.sh --only swap" ;;
    *) pm_die "the state has no preparation form" ;;
  esac
}
remote_cmd() {
  c="sh \"\$HOME/$PM_REMOTE_DIR/bin/$1\""; shift
  for a in "$@"; do c="$c $(pm_quote "$a")"; done
  printf '%s' "$c"
}

# follow NAME AS [STOP_TEXT]: prints new lines; sets FOLLOW_STATE to the last `state:` line
follow() {
  name="$1"; as="$2"; stop="${3:-}"
  lk="line_$(printf '%s' "$name" | tr - _)"
  from="$(pm_get "$lk")"; [ -n "$from" ] || from=1
  out="$(run_script "$as" detach.sh follow "$name" "$from" "$FOLLOW_SECONDS" "$stop")" || {
    echo "follow: the connection failed; the step goes on by itself on the server. Run: server.sh$TFLAG wait $name"; FOLLOW_STATE="state: unknown"; return 1; }
  printf '%s\n' "$out" | grep -v '^next-line: '
  next="$(printf '%s\n' "$out" | sed -n 's/^next-line: //p' | tail -n 1)"
  [ -z "$next" ] || pm_set "$lk" "$next"
  FOLLOW_STATE="$(printf '%s\n' "$out" | grep '^state: ' | tail -n 1)"
  FOLLOW_OUT="$out"
}

# The preparation script keeps the firewall and the key-only sign-in only after it has seen a NEW key login. That
# login is made here, as the installing account, each time the script asks for it.
wait_prepare() {
  as=login; step="${1:-prepare}"
  while :; do
    follow "$step" "$as" "ACTION:" || return 1
    case "$FOLLOW_STATE" in
      "state: running")
        case "$FOLLOW_OUT" in
          *ACTION:*)
            if pm_ssh_key "$(pm_account install)" true 2>/dev/null; then echo "proof-login: made as $(pm_account install) (a new connection with the key of this installation)"
            else echo "proof-login: FAILED as $(pm_account install) — the script will roll the firewall and sign-in changes back by itself"; fi
            sleep 3 ;;
          *) echo "wait: still running on $(pm_server_words); run: server.sh$TFLAG wait $step"; return 0 ;;
        esac ;;
      "state: exited "*)
        rc="${FOLLOW_STATE#state: exited }"
        # a full preparation run names no --admit: the guard it writes admits no pair, the earlier admit's included
        if [ "$step:$rc" = prepare:0 ] && [ "$(pm_get prepare_mode)" = own ] && [ "$(pm_get admit_exit)" = 0 ]; then
          wp_drop=1; pm_set admit_exit ""
        else wp_drop=0; fi
        pm_set "${step}_exit" "$rc"
        pm_journal "prepare-host ($step) exited $rc"
        if [ "$step" = admit ] && [ "$(pm_get admit_pending)" = 1 ]; then
          # the person's answer of that run is recorded only now that the server took it
          if [ "$rc" = 0 ]; then
            pf="$(pm_get admit_from_pending)"; pa="$(pm_get admit_from_anywhere_pending)"
            pm_set admit_from "$pf"; pm_set admit_from_anywhere "$pa"
            if [ "$pa" = yes ]; then pm_journal "the workplace ports admitted from anywhere (the person's word), recorded"
            else pm_journal "the workplace ports admitted from $pf only (the person's answer), recorded"; fi
          else
            echo "admit: the server did not take this run (exit $rc): the answer about where the ports may be reached from is not recorded; the earlier one stays"
          fi
          pm_set admit_pending ""; pm_set admit_from_pending ""; pm_set admit_from_anywhere_pending ""
        fi
        case "$rc" in
          # an admit on the memory's server does not cut the link: the guard lets its bridge (pmle-...) pass on to its lines
          0) echo "$step: done" ;;
          75) echo "prepare: the key login was not proven; the firewall switch and the key-only sign-in were rolled back or never applied, the other blocks stay (exit 75)" ;;
          69) echo "prepare: refused before any change (exit 69): see the line above" ;;
          77) echo "prepare: it did not run as root (exit 77)" ;;
          *) echo "prepare: a block failed (exit $rc): see the FAIL lines above" ;;
        esac
        if [ "$wp_drop" = 1 ]; then
          # the pairs admit names on each server (admit_args)
          if [ "$PM_TARGET" = edge ]; then wp_pairs="port 443 of the external part, and the copy's database port 5432 from the memory's server: the link to the copy's database is cut"
          else wp_pairs="port 443 of the external part, the closed network's ports"; fi
          echo "prepare: this run of the full preparation named no pair to admit, so the Docker guard on $(pm_server_words) no longer admits the pairs the earlier admit named ($wp_pairs): they are closed from outside until server.sh$TFLAG admit --sudo <kind> runs again"
          pm_journal "the full preparation ran again after admit: the admitted pairs were dropped by it; admit must run again"
        fi
        return 0 ;;
      *) echo "wait: $FOLLOW_STATE"; return 1 ;;
    esac
  done
}

wait_install() {
  follow install install "" || return 1
  case "$FOLLOW_STATE" in
    "state: running") echo "wait: the installer is still running on the server (the first build takes most of the time); run: server.sh wait install" ;;
    "state: exited "*)
      rc="${FOLLOW_STATE#state: exited }"
      pm_set install_exit "$rc"
      pm_journal "setup exited $rc"
      case "$rc" in
        0) echo "install: done (exit 0). The summary lines above name the addresses, the home directory and the files."
           run_script install admin.sh summary 2>/dev/null | grep -E '^[A-Z_]+=' | while IFS='=' read -r k v; do
             case "$k" in
               MEMORY_HOME) pm_set server_home "$v" ;; MEMORY_VERSION) pm_set version "$v" ;; MEMORY_COMMIT) pm_set commit "$v" ;;
               # a port reaches a root command later (admit): a value that is not a port number is never recorded
               GATEWAY_PORT|WEB_PORT|ADMIN_PORT)
                 pk="$(printf '%s' "$k" | tr 'A-Z' 'a-z')"
                 if [ -z "$v" ] && [ "$k" = ADMIN_PORT ]; then pm_set admin_port ""
                 elif pm_port_ok "$v"; then pm_set "$pk" "$v"
                 else pm_set "$pk" ""; echo "install: the summary's $k is not a port number; it was not recorded (the step admit refuses without it)"; fi ;;
               MEMORY_PUBLISH_ADDR) pm_set publish_addr "$v" ;; MEMORY_DEPLOY_PROFILE) pm_set profile "$v" ;;
             esac
           done ;;
        1) echo "install: failed in the middle (exit 1). Running it again continues and makes nothing twice: server.sh install with the same options." ;;
        3) echo "install: refused by the installer's checks (exit 3), nothing was changed: the line 'setup: refused:' above names the reason." ;;
        4) echo "install: done, but a settings file or a hook of the site folder failed (exit 4): see the warning lines." ;;
        *) echo "install: ended with exit $rc" ;;
      esac ;;
    *) echo "wait: $FOLLOW_STATE"; return 1 ;;
  esac
}

# ---- the external part

# the command line of a step: each word quoted for the server's shell
words() { w=""; for a in "$@"; do w="$w $(pm_quote "$a")"; done; printf '%s' "${w# }"; }

# start_step NAME DIR WORD...: the step runs detached on the server, as the installing account, in DIR
start_step() {
  s_name="$1"; s_dir="$2"; shift 2
  pm_set "line_$(printf '%s' "$s_name" | tr - _)" 1
  pm_ssh_key "$(pm_account install)" "cd $s_dir && sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start $s_name -- $(words "$@")" \
    || pm_die "could not start the step $s_name on $(pm_server_words)"
}

# the installer's own exit codes (deploy/compose/edge-link, deploy/compose-edge/setup), in plain words
step_words() {
  case "$1:$2" in
    open:0) echo "open: the export of the open records and sign-in from outside are on (exit 0)" ;;
    open:4) echo "open: the export of the open records is on; sign-in from outside is not yet (exit 4): the reasons are above, references/open.md says what to do with each" ;;
    open:3) echo "open: still closed, or the gateway refused or did not answer (exit 3): the reasons are above, references/open.md" ;;
    *:0) echo "$1: done (exit 0)" ;;
    *:1) echo "$1: failed in the middle (exit 1): fix the cause named above and run the same step again; nothing made is made again" ;;
    *:2) echo "$1: wrong call (exit 2): see the usage lines above" ;;
    *:3) echo "$1: refused (exit 3): the line 'refused:' above names the reason" ;;
    *) echo "$1: ended with exit $2" ;;
  esac
}

# wait_step NAME: follows the step; when it has ended, records NAME_exit and says what the exit code means
wait_step() {
  s_name="$1"
  follow "$s_name" install "" || return 1
  case "$FOLLOW_STATE" in
    "state: running") echo "wait: $s_name is still running on $(pm_server_words); run: server.sh$TFLAG wait $s_name"; return 0 ;;
    "state: exited "*)
      rc="${FOLLOW_STATE#state: exited }"
      pm_set "$(printf '%s' "$s_name" | tr - _)_exit" "$rc"
      pm_journal "$s_name exited $rc"
      step_words "$s_name" "$rc"
      case "$PM_TARGET:$s_name" in
        memory:external) [ "$rc" != 0 ] || pm_set external_installed one-server ;;
        edge:install)
          # the kit's copy on the second server is removed whatever the outcome; setup keeps its own checked copy
          kd="$(pm_get_raw edge_kit_dir)"
          [ -z "$kd" ] || remove_kit_copy "$kd" edge_kit_dir || :
          [ "$rc" != 0 ] || pm_set external_installed two-servers
          [ "$rc" = 0 ] || echo "note: a refusal after setup copied the kit keeps that copy as kit/refused-<time> in the external part's home; it holds the kit's secrets: remove it once the cause is fixed (deploy/compose-edge/README.md)" ;;
      esac
      return 0 ;;
    *) echo "wait: $FOLLOW_STATE"; return 1 ;;
  esac
}

# kit_dir_ok DIR: a folder of the skill's own kit copies, as mktemp made it: an absolute path, no "." or ".."
# component, in a folder .prisma-memory-install, named kit.XXXXXX. That the folder is the installing account's own
# $HOME/.prisma-memory-install is known only on the server: remove_kit_copy checks it there, before anything is touched.
kit_dir_ok() {
  case "$1" in /*) ;; *) return 1 ;; esac
  case "$1/" in *[!A-Za-z0-9._/-]*|*/../*|*/./*|*//*) return 1 ;; esac
  k_parent="${1%/*}"
  [ "${k_parent##*/}" = "$PM_REMOTE_DIR" ] && printf '%s\n' "${1##*/}" | grep -Eqx 'kit\.[A-Za-z0-9]{6}'
}
# remove_kit_copy DIR KEY: removes a copy of the kit this skill made, on the current server, and clears the state key
# KEY that records it once it is gone. Its files go through shred first where the server has it (shred overwrites a
# file in place; on an SSD or a journaling file system that is no promise that no old copy of a block remains). The
# journal says what really happened. Returns 1 when the copy is still there.
remove_kit_copy() {
  kit_dir_ok "$1" || { echo "kit: not removed, $1 is not a folder of this skill's kit copies"; pm_journal "kit copy on $(pm_server_words) NOT removed: $1 is not a folder of this skill"; return 1; }
  k_q="$(pm_quote "$1")"
  # on the server: only a folder right in the installing account's own ~/.prisma-memory-install, never a link
  k_out="$(pm_ssh_key "$(pm_account install)" "d=$k_q; if [ \"\${d%/*}\" != \"\$HOME/$PM_REMOTE_DIR\" ]; then echo 'kit-copy: not in the folder of this account'; exit 3; fi; if [ -L \"\$d\" ]; then echo 'kit-copy: a link, not a folder'; exit 3; fi; if [ ! -e \"\$d\" ]; then echo 'kit-copy: not there'; exit 0; fi; chmod -R u+w \"\$d\"; if command -v shred >/dev/null 2>&1; then if find \"\$d\" -type f -exec shred -u -f {} + ; then w=shredded; else w=shred-failed; fi; else w=unshredded; fi; rm -r \"\$d\"; if [ -e \"\$d\" ]; then echo 'kit-copy: still there'; exit 1; fi; echo \"kit-copy: removed \$w\"" 2>&1)"
  case "$k_out" in
    *"kit-copy: removed shredded"*) k_w="its files went through shred and the folder is removed" ;;
    *"kit-copy: removed unshredded"*) k_w="the folder is removed; this server has no shred, so its files were not overwritten" ;;
    *"kit-copy: removed shred-failed"*) k_w="the folder is removed, but shred failed on some of its files (they were removed without being overwritten)" ;;
    *"kit-copy: not there"*) k_w="it was not there (removed before)" ;;
    *"kit-copy: not in the folder of this account"*|*"kit-copy: a link, not a folder"*)
      echo "kit: not removed, $1 is not a folder in the installing account's own ~/$PM_REMOTE_DIR on $(pm_server_words) (or it is a link): this skill touches nothing else. If it is no copy of this skill, clear its record: state.sh set ${2:-kit_dir} \"\""
      pm_journal "kit copy on $(pm_server_words) NOT removed: $1 is not a folder in the installing account's own ~/$PM_REMOTE_DIR"; return 1 ;;
    *) echo "kit: the copy $1 on $(pm_server_words) could NOT be removed: it holds the external part's keys; run this step again, or remove the folder there"
       pm_journal "kit copy on $(pm_server_words) could NOT be removed: $1"; return 1 ;;
  esac
  echo "kit: the copy on $(pm_server_words): $k_w"
  pm_journal "kit copy on $(pm_server_words) ($1): $k_w"
  [ -z "${2:-}" ] || pm_set "$2" ""
}
# make_kit_folder KEY: a new folder for a kit copy on the current server, only the installing account can read it;
# recorded under KEY before anything is put in it, so that a failure later names it
make_kit_folder() {
  k_d="$(pm_ssh_key "$(pm_account install)" ": kit-folder-$PM_TARGET; umask 077; mkdir -p \"\$HOME/$PM_REMOTE_DIR\" && mktemp -d \"\$HOME/$PM_REMOTE_DIR/kit.XXXXXX\"" 2>/dev/null | tail -n 1)"
  kit_dir_ok "$k_d" || { echo "kit-to-edge: no folder for the kit could be made on $(pm_server_words)"; return 1; }
  pm_set "$1" "$k_d"; pm_journal "kit folder made on $(pm_server_words): $k_d"
}

# --admit-from NET[,NET...]: plain IPv4 addresses or networks (ADDR/LEN), at most 8, refused exactly where
# prepare-host.sh refuses them (parse_admit_from): a length of 1 to 32, octets without leading zeros, no host bits
# set, no network named twice (one address is ADDR/32)
nets_ok() {
  [ -n "$1" ] || return 1
  case "$1" in *[!0-9./,]*|,*|*,|*,,*) return 1 ;; esac
  printf '%s\n' "$1" | awk -F, '
    {
      if (NF > 8) exit 1
      for (i = 1; i <= NF; i++) {
        it = $i; len = 32; a = it
        if (index(it, "/")) {
          if (split(it, p, "/") != 2 || p[2] !~ /^[1-9][0-9]?$/ || p[2] + 0 > 32) exit 1
          len = p[2] + 0; a = p[1]
        }
        if (split(a, o, ".") != 4) exit 1
        ip = 0
        for (j = 1; j <= 4; j++) {
          if (o[j] !~ /^(0|[1-9][0-9]?[0-9]?)$/ || o[j] + 0 > 255) exit 1
          ip = ip * 256 + o[j]
        }
        if (ip % (2 ^ (32 - len)) != 0) exit 1
        key = a "/" len
        if (key in seen) exit 1
        seen[key] = 1
      }
    }'
}
# The options of prepare-host.sh --only firewall for the current server: every pair the Docker guard must admit there,
# and where from. A run REPLACES the list of the run before (prepare-host.sh: "name every pair each time"), so every
# pair this installation needs is named on every run, a value that is missing or not of its kind stops the step
# (never a pair left out in silence), and the narrowing the person chose is recorded and named again each time.
admit_args() {
  if [ "$PM_TARGET" = edge ]; then
    pub="$(pm_get external_publish)"; ipv4_ok "$pub" || pm_die "the state has no address for the external part yet: run server.sh$TFLAG external-check with --publish"
    db="$(pm_get external_db_address)"; ipv4_ok "$db" || pm_die "the state has no private address of the second server yet (server.sh edge-link init --edge-address)"
    r="$(pm_get relay_addr)"; ipv4_ok "$r" || pm_die "the state has no address of the memory's server as the second server sees it (it is found at server.sh edge-link init)"
    # The copy's database is admitted from the memory's server alone, in the guard's own persistent rules
    # (prepare-host.sh --admit-source: that pair's own networks, restored by the guard's unit at every start); port 443
    # from anywhere. host-rules edge-db stays as the second layer.
    printf '%s' "--admit $pub:443,$db:5432 --admit-source $db:5432@$r"
    return 0
  fi
  aa_pairs=""; aa_ext=0; aa_closed=0; aa_admin=""
  if [ "$(pm_get servers)" = one ]; then
    pub="$(pm_get external_publish)"
    if [ -n "$pub" ]; then
      ipv4_ok "$pub" || pm_die "the recorded external_publish is not an IPv4 address"
      aa_pairs="$pub:443"; aa_ext=1
    else
      echo "admit: port 443 of the external part is not named: the state has no address for it yet (server.sh external-check --publish ADDR, then admit again)" >&2
    fi
  fi
  # A closed network: the installation's own profile (MEMORY_DEPLOY_PROFILE, recorded as profile by wait install)
  # decides once it is known; the options of the skill's own install run only until then. A run of install without
  # --internal-http does not make a closed-network installation public (the installer keeps the profile of .env).
  aa_opts=0; case " $(pm_get install_options) " in *" --profile internal-http --publish "*) aa_opts=1 ;; esac
  aa_prof="$(pm_get profile)"
  case "$aa_prof:$aa_opts" in
    internal-http:*|:1) aa_is_closed=1 ;;
    internet:1) pm_die "the installation's own profile is internet, while this skill's install options asked for the closed network: the installer did not take --internal-http (references/branches.md: an existing installation keeps its profile); nothing to admit for a closed network" ;;
    *) aa_is_closed=0 ;;
  esac
  [ "$aa_is_closed:$aa_opts" != 1:0 ] || echo "admit: the installation's profile is internal-http (the closed network), although the last install run of this skill did not name it: its workplace ports are named" >&2
  case "$aa_is_closed" in
    1)
      ih="$(pm_get publish_addr)"
      [ -n "$ih" ] || pm_die "the state has no publish_addr (the closed network's address, recorded from the installer's summary by server.sh wait install): the workplace ports cannot be named"
      ipv4_ok "$ih" || pm_die "the recorded publish_addr is not an IPv4 address"
      case "$ih" in
        127.*) ;; # reachable from the server alone: the installer names no firewall line for it
        *)
          g="$(pm_get gateway_port)"; w="$(pm_get web_port)"; a="$(pm_get admin_port)"
          [ -n "$g" ] || pm_die "the state has no gateway_port (recorded from the installer's summary by server.sh wait install): the workplace ports cannot be named"
          [ -n "$w" ] || pm_die "the state has no web_port (recorded from the installer's summary by server.sh wait install): the workplace ports cannot be named"
          pm_port_ok "$g" || pm_die "the recorded gateway_port is not a port number"
          pm_port_ok "$w" || pm_die "the recorded web_port is not a port number"
          aa_pairs="${aa_pairs:+$aa_pairs,}$ih:$g,$ih:$w"; aa_closed=1
          if [ -n "$a" ]; then pm_port_ok "$a" || pm_die "the recorded admin_port is not a port number"; aa_admin="$ih:$a"; fi ;;
      esac ;;
  esac
  [ -n "$aa_pairs" ] || pm_die "there is nothing to admit on the memory's server: no port 443 of the external part on it (with two servers it is on the second server: --server edge) and no closed-network ports"
  # the person's answer of this run (admit_pending) until the server took it; the recorded one otherwise
  if [ "$(pm_get admit_pending)" = 1 ]; then from="$(pm_get admit_from_pending)"; aa_any="$(pm_get admit_from_anywhere_pending)"
  else from="$(pm_get admit_from)"; aa_any="$(pm_get admit_from_anywhere)"; fi
  [ -z "$from" ] || nets_ok "$from" || pm_die "the recorded admit_from is not a list of IPv4 networks"
  if [ "$aa_closed" = 1 ] && [ -z "$from" ] && [ "$aa_any" != yes ]; then
    pm_die "this is a closed-network installation: say where its workplace ports may be reached from, with --admit-from NET[,NET...] (the office network) or, only on the person's own word that they may be reached from anywhere, --from-anywhere (references/branches.md, \"A team inside a closed network\")"
  fi
  if [ -n "$from" ] && [ "$aa_ext" = 1 ]; then
    # port 443 of the external part on the same server stays open to the internet: the workplace pairs get the
    # person's networks one by one (--admit-source), the panel's pair through its own option
    [ "$aa_closed" = 1 ] || echo "admit: the recorded --admit-from applies to nothing on this server: it has the external part and no closed-network ports, and port 443 of the external part is open from anywhere" >&2
    printf '%s' "--admit $aa_pairs"
    [ "$aa_closed" = 0 ] || printf ' %s' "--admit-source $ih:$g@$from --admit-source $ih:$w@$from"
    [ -z "$aa_admin" ] || printf ' %s' "--admit-admin $aa_admin --admit-admin-from $from"
    return 0
  fi
  printf '%s' "--admit $aa_pairs"
  [ -z "$from" ] || printf ' %s' "--admit-from $from"
  [ -z "$aa_admin" ] || { printf ' %s' "--admit-admin $aa_admin"; [ -z "$from" ] || printf ' %s' "--admit-admin-from $from"; }
}
admit_script() {
  [ "$(pm_get prepare_mode)" = own ] || pm_die "the Docker guard is the preparation's own block on a server of the person's own; on this server the firewall belongs to its administrators: ask them to admit port 443 (references/external.md)"
  aa="$(admit_args)" || exit 2
  printf '%s' "bash $REPO_DIR/deploy/host/prepare-host.sh --only firewall $aa"
}
# admit_put_back: this call of admit started nothing on the server, so what the admit run before it was told (its
# pending answer, and the line its log is read from) is put back as it was: a later `wait admit` follows that run
# and records that run's answer, never this one's
admit_put_back() {
  pm_set admit_pending "$ap0"; pm_set admit_from_pending "$af0"; pm_set admit_from_anywhere_pending "$aa0"
  [ -z "$al0" ] || pm_set line_admit "$al0"
}
# the line of host-rules.sh for a rule set
rules_cmd() {
  case "$1" in
    egress) printf '%s' "sh \"\$HOME/$PM_REMOTE_DIR/bin/host-rules.sh\" egress" ;;
    edge-db)
      [ "$PM_TARGET" = edge ] || pm_die "the rule edge-db is for the second server (--server edge)"
      r="$(pm_get relay_addr)"; ipv4_ok "$r" || pm_die "the state has no address of the memory's server as the second server sees it (it is found at server.sh edge-link init)"
      printf '%s' "sh \"\$HOME/$PM_REMOTE_DIR/bin/host-rules.sh\" edge-db $r" ;;
    link-egress)
      memory_only "the rule link-egress"
      u="$(pm_account install)"
      printf '%s' "sh \"\$HOME/$PM_REMOTE_DIR/bin/host-rules.sh\" link-egress ~$u/prisma-memory/deploy/compose/.env.edge-link" ;;
    *) pm_die "host-rules egress|edge-db|link-egress" ;;
  esac
}

# the recorded facts of the external part
ext_name() { v="$(pm_need external_name 'run server.sh external-check --name NAME first')"; dns_ok "$v" || pm_die "the recorded external name is not a DNS name"; printf '%s' "$v"; }
ext_path() { v="$(pm_need "$1" 'run server.sh external-check with --cert and --key first')"; path_ok "$v" || pm_die "the recorded $1 is not a plain absolute path"; printf '%s' "$v"; }
ext_publish() { v="$(pm_need external_publish 'run server.sh external-check with --publish first')"; ipv4_ok "$v" || pm_die "the recorded address is not an IPv4 address"; printf '%s' "$v"; }
need_servers() { [ "$(pm_get servers)" = "$1" ] || pm_die "this step is for $1 server(s), and the state records servers=$(pm_get servers) (state.sh set servers one|two, after asking the person)"; }
# the memory's server's address as the second server sees it (the kit's --relay-addr, the second server's host rule):
# the source address of the memory's server's route to the copy's database; recorded once
find_relay() {
  fr="$(pm_get relay_addr)"
  if [ -z "$fr" ]; then
    fr="$(pm_ssh_key "$(pm_account install)" "ip -4 route get $1 2>/dev/null | sed -n 's/.* src \\([0-9.]*\\).*/\\1/p' | head -n 1")"
    ipv4_ok "$fr" || pm_die "could not tell the memory's server address towards $1; ask the person or their IT, then: state.sh set relay_addr ADDR"
    pm_set relay_addr "$fr"
  fi
  ipv4_ok "$fr" || pm_die "the recorded relay_addr is not an IPv4 address"
  printf '%s' "$fr"
}

sub="${1:-}"; [ $# -gt 0 ] && shift
case "$sub" in
  install|edge-link|admin|line-account|release) memory_only "$sub" ;;
esac
case "$sub" in
  preflight)
    as=login; [ "${1:-}" != --as ] || as="${2:-}"
    run_script "$as" preflight.sh ;;

  release)
    url="$DEFAULT_URL"; [ "${1:-}" != --url ] || url="${2:-}"
    usable=1
    command -v git >/dev/null 2>&1 || usable=0
    # on macOS /usr/bin/git is a placeholder that opens an installer window when the developer tools are absent
    if [ "$(pm_platform)" = macos ] && ! xcode-select -p >/dev/null 2>&1; then usable=0; fi
    if [ "$usable" = 0 ]; then echo "release: this computer has no git, so the tag cannot be looked up from here; look it up on the server (fetch prints the commit) and compare it with the release page by eye"; exit 3; fi
    errf="$(mktemp "${TMPDIR:-/tmp}/pm-release.XXXXXX")" || pm_die "cannot make a temporary file"
    # a request for a sign-in is a refusal, never a question on a terminal
    tags="$(GIT_TERMINAL_PROMPT=0 GIT_ASKPASS=/bin/false SSH_ASKPASS=/bin/false git ls-remote --tags -- "$url" 2>"$errf" </dev/null)"; rc=$?
    err="$(tr '\n' ' ' < "$errf" | sed 's/  */ /g; s/ $//' | cut -c1-300)"; rm -f "$errf"
    if [ "$rc" != 0 ]; then
      why="$(git_refusal "$err")"
      if [ -n "$why" ]; then echo "release: $url answered with a refusal ($(refusal_words "$why")); nothing was fetched"; echo "reason: refused $why"
      else echo "release: cannot reach $url from this computer (${err:-no answer}); nothing was fetched"; echo "reason: unreachable"; fi
      exit 3
    fi
    best="$(printf '%s\n' "$tags" | sed -n 's|.*refs/tags/\(v[0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*\)$|\1|p' | sort -t. -k1.2,1n -k2,2n -k3,3n | tail -n 1)"
    [ -n "$best" ] || { echo "release: no release tag of the form vX.Y.Z in $url"; echo "reason: no-tag"; exit 3; }
    commit="$(printf '%s\n' "$tags" | awk -v t="refs/tags/$best^{}" '$2 == t {print $1}')"
    [ -n "$commit" ] || commit="$(printf '%s\n' "$tags" | awk -v t="refs/tags/$best" '$2 == t {print $1}')"
    echo "repository: $url"
    echo "tag: $best"
    echo "commit: $commit"
    lowest="$(printf '%s\n%s\n' "v$MIN_VERSION" "$best" | sort -t. -k1.2,1n -k2,2n -k3,3n | head -n 1)"
    if [ "$lowest" != "v$MIN_VERSION" ]; then echo "usable: NO — this skill needs release $MIN_VERSION or newer; the newest published tag is $best"; exit 4; fi
    echo "usable: yes"
    # the tag this installation started from (the state's tag) is not in the repository, and a newer one is
    started="$(pm_get_raw tag)"
    if [ -n "$started" ] && [ "$started" != "$best" ] && ! printf '%s\n' "$tags" | awk -v t="refs/tags/$started" '$2 == t || $2 == t "^{}" {f = 1} END {exit !f}'; then
      echo "newer: $started is not in the repository; the newest release is $best: server.sh fetch --tag $best --expect-commit $commit (an installation already made from $started moves over by the upgrade steps, references/finish.md \"Upgrades\")"
      echo "reason: newer"
      exit 5
    fi ;;

  fetch)
    as=install; tag=""; expect=""; url="$DEFAULT_URL"
    while [ $# -gt 0 ]; do
      case "$1" in --as) as="${2:-}"; shift 2 ;; --tag) tag="${2:-}"; shift 2 ;; --expect-commit) expect="${2:-}"; shift 2 ;; --url) url="${2:-}"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac
    done
    [ -n "$tag" ] || pm_die "fetch needs --tag (server.sh release names it)"
    if [ "$PM_TARGET" = edge ]; then
      # the second server takes the release the memory's server has, compared by its commit; the shared keys tag,
      # commit, source_url and commit_compared stay the memory's server's
      mtag="$(pm_get_raw tag)"; mcommit="$(pm_get_raw commit)"
      [ -n "$mtag" ] && [ -n "$mcommit" ] || pm_die "fetch the release on the memory's server first (server.sh fetch --tag TAG); the second server then takes the same"
      printf '%s\n' "$mcommit" | grep -Eqx '[0-9a-f]{40}' || pm_die "the commit the memory's server recorded is not a plain commit id: the second server cannot be compared with it"
      [ "$tag" = "$mtag" ] || pm_die "the second server takes the release of the memory's server, $mtag, not $tag"
      [ -z "$expect" ] || [ "$expect" = "$mcommit" ] || pm_die "--expect-commit differs from the commit the memory's server has"
      expect="$mcommit"
    fi
    set -- fetch-release.sh --url "$url" --tag "$tag"
    [ -z "$expect" ] || set -- "$@" --expect-commit "$expect"
    out="$(run_script "$as" "$@")"; rc=$?
    printf '%s\n' "$out"
    if [ "$rc" = 0 ]; then
      got="$(printf '%s\n' "$out" | sed -n 's/^commit: //p')"
      case "$out" in *"verified: yes"*) cmp=yes ;; *) cmp="no (tag only)" ;; esac
      if [ "$PM_TARGET" = edge ]; then
        pm_set edge_tag "$tag"; pm_set edge_commit "$got"; pm_set edge_source_url "$url"; pm_set edge_commit_compared "$cmp"
      else
        pm_set tag "$tag"; pm_set commit "$got"; pm_set source_url "$url"; pm_set commit_compared "$cmp"
      fi
      pm_journal "release $tag fetched for $(pm_account "$as") on $(pm_server_words)"
    fi
    exit "$rc" ;;

  prepare-check)
    # as root the report also covers the firewall and the sign-in; otherwise those lines read UNKNOWN
    pm_ssh_key "$(pm_account login)" "if [ \"\$(id -u)\" = 0 ]; then bash $REPO_DIR/deploy/host/prepare-host.sh --check; elif sudo -n true 2>/dev/null; then sudo -n bash $REPO_DIR/deploy/host/prepare-host.sh --check; else bash $REPO_DIR/deploy/host/prepare-host.sh --check; fi; echo \"check-exit: \$?\"" ;;

  prepare)
    mode=""; sudo_kind=""; user="memory"
    while [ $# -gt 0 ]; do
      case "$1" in --mode) mode="${2:-}"; shift 2 ;; --sudo) sudo_kind="${2:-}"; shift 2 ;; --user) user="${2:-}"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac
    done
    case "$user" in ''|*[!a-z0-9_-]*) pm_die "--user is a lowercase account name" ;; esac
    login="$(pm_account login)"
    case "$mode" in
      own)
        pm_set install_user "$user"
        pm_ssh_key "$login" "umask 077; mkdir -p \"\$HOME/$PM_REMOTE_DIR\" && cat > \"\$HOME/$PM_REMOTE_DIR/install-key.pub\"" < "$PM_KEY.pub" || pm_die "could not copy the public key to the server"
        script="bash $REPO_DIR/deploy/host/prepare-host.sh --user $user --pubkey-file \$HOME/$PM_REMOTE_DIR/install-key.pub" ;;
      managed)
        pm_set install_user "$login"
        script="bash $REPO_DIR/deploy/host/prepare-host.sh --managed" ;;
      swap)
        [ -n "$(pm_get install_user)" ] || pm_set install_user "$login"
        script="bash $REPO_DIR/deploy/host/prepare-host.sh --only swap" ;;
      none)
        out="$(pm_ssh_key "$login" 'docker info >/dev/null 2>&1 && echo "docker-access: yes" || echo "docker-access: no"; docker --version 2>/dev/null; docker compose version --short 2>/dev/null | sed "s/^/compose: /"')"
        printf '%s\n' "$out"
        case "$out" in *"docker-access: yes"*) ;; *) echo "prepare: Docker is missing or this account may not use it, so there is something to prepare: use the managed form, or ask the server's administrator"; exit 1 ;; esac
        pm_set install_user "$login"; pm_set prepare_mode none
        pm_journal "nothing to prepare: Docker is usable by $login"
        echo "prepare: nothing to do (the installer checks the Docker and Compose versions itself)"
        exit 0 ;;
      *) pm_die "--mode is own (a server of the person's own: every block), managed (Docker only), swap (the swap file only) or none (Docker is already usable)" ;;
    esac
    pm_set prepare_mode "$mode"; pm_set line_prepare 1
    [ "$script" = "$(prepare_script)" ] || pm_die "the preparation command does not match the state"
    case "$sudo_kind" in
      root) start="sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start prepare -- $script"; pm_ssh_key "$login" "$start" ;;
      nopasswd) start="sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start prepare -- sudo -n $script"; pm_ssh_key "$login" "$start" ;;
      password)
        # the secret window hands the password to `server.sh sudo-step prepare`, which passes it to sudo's standard
        # input on the server; it is kept nowhere
        sh "$PM_SKILL_DIR/scripts/secret.sh" --server "$PM_TARGET" give --purpose sudo-password --target "$login@$(pm_get host)" --step prepare
        rc=$?; [ "$rc" = 0 ] || exit "$rc" ;;
      *) pm_die "--sudo is root (the sign-in account is root), nopasswd (sudo without a password) or password (sudo asks: announce --purpose sudo-password first)" ;;
    esac
    pm_journal "prepare-host started (mode $mode)"
    wait_prepare ;;

  install)
    opts=""; check=0
    while [ $# -gt 0 ]; do
      case "$1" in
        --check) check=1; shift ;;
        --demo) opts="$opts --demo"; pm_set models_choice demo; shift ;;
        --internal-http)
          case "${2:-}" in ''|*[!0-9.]*) pm_die "--internal-http needs the IPv4 address of the closed network" ;; esac
          opts="$opts --profile internal-http --publish $2"; shift 2 ;;
        --admin-port) case "${2:-}" in ''|*[!0-9]*) pm_die "--admin-port needs a port number" ;; esac; opts="$opts --admin-port $2"; shift 2 ;;
        *) pm_die "unknown option: $1 (the installer's other options are not used by this skill: see references/branches.md)" ;;
      esac
    done
    # the answer "one server or two" goes to the installer, which records it (MEMORY_SERVERS) and asks nothing
    case "$(pm_get servers)" in one|two) opts="$opts --servers $(pm_get servers)" ;; esac
    if [ "$check" = 1 ]; then
      pm_ssh_key "$(pm_account install)" "cd $REPO_DIR && deploy/compose/setup --check$opts; echo \"check-exit: \$?\""
      exit 0
    fi
    pm_set install_options "${opts# }"; pm_set line_install 1
    pm_ssh_key "$(pm_account install)" "cd $REPO_DIR && sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start install -- deploy/compose/setup$opts" || pm_die "could not start the installer"
    pm_journal "setup started (options:${opts:- none})"
    wait_install ;;

  wait)
    case "$PM_TARGET:${1:-}" in
      *:prepare) wait_prepare prepare ;;
      *:admit) wait_prepare admit ;;
      memory:install) wait_install ;;
      memory:external|memory:link-images|memory:link-init|memory:link-up|memory:open|edge:install) wait_step "$1" ;;
      memory:*) pm_die "wait prepare|install|admit|external|link-images|link-init|link-up|open" ;;
      *) pm_die "wait prepare|admit|install (on the second server, install is the kit's setup)" ;;
    esac ;;

  external-check)
    name=""; cert=""; key=""; pub=""; port=443; fwd=""
    while [ $# -gt 0 ]; do
      case "$1" in
        --name) name="${2:-}"; shift 2 ;; --cert) cert="${2:-}"; shift 2 ;; --key) key="${2:-}"; shift 2 ;;
        --publish) pub="${2:-}"; shift 2 ;; --port) port="${2:-}"; shift 2 ;;
        --forwarded-from) fwd="${2:-}"; shift 2 ;;
        *) pm_die "unknown option: $1" ;;
      esac
    done
    dns_ok "$name" || pm_die "--name is the public DNS name of the external part (such as memory.example.com)"
    [ -z "$cert$key" ] || { path_ok "$cert" && path_ok "$key"; } || pm_die "--cert and --key are both given, as plain absolute paths on the server"
    [ -z "$pub" ] || ipv4_ok "$pub" || pm_die "--publish is an IPv4 address of that server"
    [ -z "$fwd" ] || ipv4_ok "$fwd" || pm_die "--forwarded-from is the IPv4 address the name points at (the firewall, router or load balancer that forwards port 443 to that server)"
    pm_port_ok "$port" || pm_die "--port is a port number"
    set -- --name "$name" --port "$port"
    [ -z "$cert" ] || set -- "$@" --cert "$cert" --key "$key"
    h="$(pm_get host)"; ! ipv4_ok "$h" || set -- "$@" --expect "$h"
    [ -z "$fwd" ] || set -- "$@" --forwarded-from "$fwd"
    run_script install external-check.sh "$@"; rc=$?
    # recorded only when the check passed: the later steps take these values as checked
    if [ "$rc" = 0 ]; then
      pm_set external_name "$name"
      [ -z "$cert" ] || { pm_set external_cert "$cert"; pm_set external_key_file "$key"; }
      [ -z "$pub" ] || pm_set external_publish "$pub"
      # the forwarding address the person named for this check, or empty when the name points at the server itself
      pm_set external_forwarded_from "$fwd"
      via=""; [ -z "$fwd" ] || via=" (the name points at $fwd, which forwards port 443, as the person said)"
      pm_journal "external-check passed: the name, the files and the address given are recorded$via"
    else
      echo "external-check: not recorded (the check did not pass); run it again once the lines above are dealt with"
    fi
    exit "$rc" ;;

  reach)
    # from THIS computer, never from a server: port 443 at the public name, as an agent on this computer meets it
    # (external-check only sees that the port is free on the server; a provider's firewall shows only from outside)
    name="$(ext_name)" || exit 2; pm_state_init
    command -v curl >/dev/null 2>&1 || { echo "reach: not checked: this computer has no curl; the first sign of a closed port 443 is then the agent's sign-in (connect-agent.sh login)"; exit 3; }
    err="$PM_STATE_DIR/run/reach.err"
    code="$(curl -sS -o /dev/null --connect-timeout 10 -m 20 -w '%{http_code}' "https://$name/" 2>"$err")"; rc=$?
    why="$(head -n 1 "$err" 2>/dev/null)"; rm -f "$err"
    case "$rc" in
      0) echo "reach: ok https://$name answers from this computer on port 443, with a certificate this computer trusts (HTTP $code)"; exit 0 ;;
      6) echo "reach: FAILED the name $name does not resolve on this computer ($why)" ;;
      7|28) echo "reach: FAILED nothing answers on $name port 443 from this computer: a firewall on the way (the provider's, in its panel, or a network's) or the external part not listening ($why)" ;;
      35|51|58|59|60|77|83|90|91)
        if curl -k -sS -o /dev/null --connect-timeout 10 -m 20 "https://$name/" 2>/dev/null; then
          echo "reach: FAILED port 443 of $name answers from this computer, but with a certificate this computer does not trust, so agents here refuse it too ($why)"
        else echo "reach: FAILED the secure connection to $name port 443 did not come about ($why)"; fi ;;
      *) echo "reach: FAILED curl ended with $rc ($why)" ;;
    esac
    pm_journal "reach: $name port 443 from this computer: curl exit $rc"
    exit 1 ;;

  cert-request)
    [ "${1:-}" = --name ] && dns_ok "${2:-}" || pm_die "cert-request --name NAME (the public DNS name)"
    out="$(run_script install tls.sh request "$2")"; rc=$?
    printf '%s\n' "$out"
    [ "$rc" != 0 ] || pm_journal "a key and a signing request for $2 made on $(pm_server_words) (the key stays there)"
    exit "$rc" ;;

  cert-put)
    name=""; file=""
    while [ $# -gt 0 ]; do case "$1" in --name) name="${2:-}"; shift 2 ;; --file) file="${2:-}"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac; done
    dns_ok "$name" || pm_die "--name is the public DNS name"
    [ -f "$file" ] && [ -r "$file" ] || pm_die "--file is the certificate file on this computer, as the issuer sent it"
    # a key never travels: a file that holds one is refused here, before anything is sent
    if grep -q 'PRIVATE KEY' "$file"; then echo "cert-put: refused, nothing was sent: this file holds a private key. Only the certificate (and its chain) goes to the server; the key was made there and stays there"; exit 3; fi
    grep -q 'BEGIN CERTIFICATE' "$file" || { echo "cert-put: refused, nothing was sent: this file is not a certificate in PEM form (it should begin with -----BEGIN CERTIFICATE-----)"; exit 3; }
    out="$(run_script install tls.sh put "$name" < "$file")"; rc=$?
    printf '%s\n' "$out"
    if [ "$rc" = 0 ]; then
      c="$(printf '%s\n' "$out" | sed -n 's/^certificate-file: //p')"; k="$(printf '%s\n' "$out" | sed -n 's/^key-file: //p')"
      path_ok "$c" && path_ok "$k" && { pm_set external_cert "$c"; pm_set external_key_file "$k"; }
      pm_journal "certificate for $name placed on $(pm_server_words)"
    fi
    exit "$rc" ;;

  admit|host-rules)
    rkind=""
    if [ "$sub" = admit ]; then what="admit"; else rkind="${1:-}"; what="rules-$rkind"; [ $# -gt 0 ] && shift; fi
    kind=""; from=""; anywhere=0
    while [ $# -gt 0 ]; do
      case "$1" in
        --sudo) kind="${2:-}"; shift 2 ;;
        --admit-from)
          [ "$what" = admit ] && [ "$PM_TARGET" = memory ] || pm_die "--admit-from is an option of admit on the memory's server"
          nets_ok "${2:-}" || pm_die "--admit-from takes IPv4 addresses or networks, comma separated (such as 192.0.2.0/24), at most 8: the network address itself (no host bits set), no leading zeros, none named twice"
          from="$2"; shift 2 ;;
        --from-anywhere)
          [ "$what" = admit ] && [ "$PM_TARGET" = memory ] || pm_die "--from-anywhere is an option of admit on the memory's server"
          anywhere=1; shift ;;
        *) pm_die "unknown option: $1" ;;
      esac
    done
    [ -z "$from" ] || [ "$anywhere" = 0 ] || pm_die "--admit-from and --from-anywhere exclude each other"
    # the person's word on where the closed network's ports may be reached from is held as pending for this run, and
    # recorded (then named on every later run) only once the server took it: wait_prepare admit, exit 0
    if [ "$what" = admit ]; then
      # what the admit run before this one was told: put back when this run starts nothing (admit_put_back)
      ap0="$(pm_get admit_pending)"; af0="$(pm_get admit_from_pending)"; aa0="$(pm_get admit_from_anywhere_pending)"; al0="$(pm_get line_admit)"
      if [ -n "$from" ] || [ "$anywhere" = 1 ]; then
        pm_set admit_pending 1; pm_set admit_from_pending "$from"
        if [ "$anywhere" = 1 ]; then pm_set admit_from_anywhere_pending yes; else pm_set admit_from_anywhere_pending ""; fi
      else
        pm_set admit_pending ""
      fi
    fi
    if [ "$what" = admit ]; then script="$(admit_script)" || { admit_put_back; exit 2; }
      # the panel's port takes the same sources: from anywhere is the person's word for the panel too
      if [ "$PM_TARGET" = memory ] && [ -n "$(pm_get admin_port)" ] && case "$script" in *" --admit-admin "*) true ;; *) false ;; esac \
        && case "$script" in *" --admit-admin-from "*) false ;; *) true ;; esac; then
        echo "admit: from anywhere: the administration panel's port $(pm_get admin_port) is admitted from anywhere as well, not only the memory's pages"
      fi
    else script="$(rules_cmd "$rkind")" || exit 2; fi
    login="$(pm_account login)" || { [ "$what" != admit ] || admit_put_back; exit 2; }
    out=""
    case "$what:$kind" in
      admit:root|admit:nopasswd)
        pm_set line_admit 1
        if [ "$kind" = root ]; then a_sudo=""; else a_sudo="sudo -n "; fi
        out="$(pm_ssh_key "$login" "sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start admit -- $a_sudo$script" 2>&1)"; rc=$?
        [ -z "$out" ] || printf '%s\n' "$out" ;;
      rules-*:root) pm_ssh_key "$login" "$script"; rc=$? ;;
      rules-*:nopasswd) pm_ssh_key "$login" "sudo -n $script"; rc=$? ;;
      *:password)
        if [ "$what" = admit ]; then helpers_there detach.sh || { admit_put_back; exit 2; }; else helpers_there host-rules.sh || exit 2; fi
        [ "$what" != admit ] || pm_set line_admit 1
        out="$(sh "$PM_SKILL_DIR/scripts/secret.sh" --server "$PM_TARGET" give --purpose sudo-password --target "$login@$(pm_get host)" --step "$what")"; rc=$?
        printf '%s\n' "$out"
        # the window ends with 0 once the value was handed over; the step's own result is its line command-exit
        if [ "$rc" = 0 ]; then rc="$(printf '%s\n' "$out" | sed -n 's/^command-exit: //p' | tail -n 1)"; [ -n "$rc" ] || rc=1
        elif [ "$what" = admit ]; then
          # no password was handed over, so nothing was started
          admit_put_back
          echo "admit: nothing was started on $(pm_server_words): this run's answer about where the ports may be reached from is not recorded"
          exit "$rc"
        fi ;;
      *) [ "$what" != admit ] || admit_put_back
         pm_die "--sudo is root, nopasswd or password (for password announce --purpose sudo-password first)" ;;
    esac
    if [ "$what" = admit ]; then
      # Only a run this call started is followed. An earlier admit still running, or a start that failed, is never taken
      # for this run: its log would be read as this run's, and this run's answer recorded for what that run did.
      case "$out" in
        *"already started"*)
          admit_put_back
          echo "admit: an earlier admit is still running on $(pm_server_words): this one was not started, and its answer about where the ports may be reached from is not recorded. Run server.sh$TFLAG wait admit first, then admit again"
          exit 3 ;;
      esac
      if [ "$rc" != 0 ]; then
        # whether the start began a run is not known: no answer is held for one
        pm_set admit_pending ""; pm_set admit_from_pending ""; pm_set admit_from_anywhere_pending ""
        echo "admit: the step could not be started on $(pm_server_words) (exit $rc): no answer about where the ports may be reached from is recorded. Run server.sh$TFLAG wait admit first (an earlier admit may still be running), then admit again"
        exit "$rc"
      fi
    fi
    if [ "$what" != admit ]; then
      # recorded per server (edge_rule_* on the second one): kit-to-edge asks for rule_edge_db
      rk="rule_$(printf '%s' "$rkind" | tr - _)"
      if [ "$rc" = 0 ]; then pm_set "$rk" applied; pm_journal "the root rules $rkind applied on $(pm_server_words) (they hold until it restarts)"
      else pm_set "$rk" "failed"; pm_journal "the root rules $rkind NOT applied on $(pm_server_words) (exit $rc)"; fi
      exit "$rc"
    fi
    pm_journal "the Docker guard told: $(admit_args 2>/dev/null)"
    wait_prepare admit ;;

  edge-link)
    act="${1:-}"; [ $# -gt 0 ] && shift
    case "$act" in
      one-server)
        need_servers one
        set -- deploy/compose/setup edge-link one-server --edge-name "$(ext_name)" --front-cert "$(ext_path external_cert)" \
          --front-key "$(ext_path external_key_file)" --publish "$(ext_publish)"
        # installing the external part is the decision to open it; --closed only on the person's recorded answer
        [ "$(pm_get open_closed)" != yes ] || set -- "$@" --closed
        start_step external "$REPO_DIR" "$@"
        pm_journal "external part (one server) started$([ "$(pm_get open_closed)" != yes ] || printf ', closed on request')"
        wait_step external ;;
      images)
        need_servers two
        start_step link-images "$REPO_DIR" deploy/compose/setup edge-link images; wait_step link-images ;;
      init)
        need_servers two
        [ "${1:-}" != --edge-address ] || { ipv4_ok "${2:-}" || pm_die "--edge-address is the second server's IPv4 address for the copy's database"; pm_set external_db_address "$2"; }
        db="$(pm_need external_db_address 'give --edge-address: the second server address that the memory reaches and the internet does not')"
        ipv4_ok "$db" || pm_die "the recorded address of the copy's database is not an IPv4 address"
        [ "$db" != "$(pm_get external_publish)" ] || pm_die "the copy's database must not sit on the address the internet uses ($db): give the second server's private address (references/external.md)"
        relay="$(find_relay "$db")" || exit 2
        echo "relay-address: $relay (the memory's server as the second server sees it; its host rule admits only this address)"
        start_step link-init "$REPO_DIR" deploy/compose/setup edge-link init --edge-name "$(ext_name)" --edge-address "$db" --front builtin
        wait_step link-init ;;
      up)
        need_servers two
        start_step link-up "$REPO_DIR" deploy/compose/setup edge-link up; wait_step link-up ;;
      kit-to-edge)
        need_servers two
        if [ "$(pm_get_raw edge_install_exit)" = 0 ]; then
          echo "kit-to-edge: the external part is installed on the second server already (its setup ended with 0): nothing is installed again. A new version goes in by the upgrade steps (references/finish.md)"
          # a kit copy whose removal failed earlier is still removed here
          kd="$(pm_get_raw kit_dir)"
          [ -z "$kd" ] || remove_kit_copy "$kd" kit_dir || exit 1
          kd="$(pm_get_raw edge_kit_dir)"
          [ -z "$kd" ] || (pm_use_target edge; remove_kit_copy "$kd" edge_kit_dir) || exit 1
          exit 0
        fi
        [ -n "$(pm_get_raw edge_host)" ] || pm_die "the second server is not set up yet: access.sh --server edge target ..."
        # the copy's database first listens when the kit's setup starts it: its host rule comes first (references/external.md)
        # applied: by host-rules here; administrators: the person said that the server's administrators applied it
        case "$(pm_get_raw edge_rule_edge_db)" in applied|administrators) ;; *)
          pm_die "the host rule of the copy's database is not applied on the second server yet: server.sh --server edge host-rules edge-db --sudo root|nopasswd|password, then kit-to-edge again (when the server's administrators applied it themselves, on the person's word: state.sh set edge_rule_edge_db administrators)" ;;
        esac
        name="$(ext_name)"; cert="$(ext_path external_cert)"; key="$(ext_path external_key_file)"; pub="$(ext_publish)"
        db="$(pm_need external_db_address 'run server.sh edge-link init --edge-address ADDR first')"; ipv4_ok "$db" || pm_die "bad address of the copy's database"
        inst="$(pm_account install)" || exit 2
        relay="$(find_relay "$db")" || exit 2
        # 0. the copies an earlier run recorded go first; while one cannot be removed, nothing new is made
        kd="$(pm_get_raw kit_dir)"
        [ -z "$kd" ] || remove_kit_copy "$kd" kit_dir || pm_die "the kit copy an earlier run left on the memory's server could not be removed: nothing new was made"
        kd="$(pm_get_raw edge_kit_dir)"
        [ -z "$kd" ] || (pm_use_target edge; remove_kit_copy "$kd" edge_kit_dir) || pm_die "the kit copy an earlier run left on the second server could not be removed: nothing new was made"
        # 1. the kit, in a new folder of this skill that only the installing account can read, recorded before the kit is made
        make_kit_folder kit_dir || exit 1
        mdir="$(pm_get_raw kit_dir)"
        out="$(pm_ssh_key "$inst" "cd $REPO_DIR && deploy/compose/setup edge-link kit --out $(pm_quote "$mdir/kit")" 2>&1)"; rc=$?
        printf '%s\n' "$out"
        if [ "$rc" != 0 ]; then remove_kit_copy "$mdir" kit_dir; step_words kit "$rc"; exit "$rc"; fi
        sum="$(printf '%s\n' "$out" | sed -n 's/^SHA256SUMS sha256: \([0-9a-f]\{64\}\).*/\1/p' | head -n 1)"
        [ -n "$sum" ] || { remove_kit_copy "$mdir" kit_dir; echo "kit-to-edge: the kit's lines were not as expected (no SHA256SUMS sum): nothing was carried"; exit 1; }
        # 2. a folder on the second server, recorded before anything is unpacked into it; the kit is carried over the
        # two SSH connections, and on this computer it passes through a pipe only, never a file
        (pm_use_target edge; make_kit_folder edge_kit_dir) || { remove_kit_copy "$mdir" kit_dir; exit 1; }
        edir="$(pm_get_raw edge_kit_dir)"
        got="$( (pm_ssh_key "$inst" "tar -C $(pm_quote "$mdir") -cf - kit") | (pm_use_target edge; pm_ssh_key "$(pm_account install)" "d=$(pm_quote "$edir"); tar -xf - -C \"\$d\" && chmod -R go= \"\$d\" && echo kit-arrived") )"; rc=$?
        remove_kit_copy "$mdir" kit_dir || :
        case "$got" in *kit-arrived*) ;; *) rc=1 ;; esac
        if [ "$rc" != 0 ]; then
          (pm_use_target edge; remove_kit_copy "$edir" edge_kit_dir) || :
          echo "kit-to-edge: the kit did not arrive on the second server: run this step again (it makes a new kit)"; exit 1
        fi
        pm_set kit_sum "$sum"
        pm_journal "the kit arrived on the second server ($edir)"
        # 3. the kit's own setup there; it checks the sum, the signature and every file before it loads anything
        (
          pm_use_target edge; TFLAG=" --server edge"
          start_step install "\$HOME" "$edir/kit/compose-edge/setup" install --kit "$edir/kit" --sums "$sum" --relay-addr "$relay" \
            --front-cert "$cert" --front-key "$key" --publish "$pub"
          pm_journal "the kit's setup install started"
          wait_step install
        ) ;;
      open)
        if [ "${1:-}" = --check ]; then
          pm_ssh_key "$(pm_account install)" "cd $REPO_DIR && deploy/compose/setup edge-link open --check; echo \"open-exit: \$?\""
          exit 0
        fi
        # the person's recorded "keep it closed" holds until their new yes changes the record
        [ "$(pm_get open_closed)" != yes ] || pm_die "the person asked for the external access to stay closed (open_closed=yes): nothing was opened. Only on their new yes: state.sh set open_closed no, then server.sh edge-link open (open --check, status and canaries work meanwhile)"
        start_step open "$REPO_DIR" deploy/compose/setup edge-link open
        pm_journal "edge-link open started"
        wait_step open ;;
      status|canaries)
        pm_ssh_key "$(pm_account install)" "cd $REPO_DIR && deploy/compose/setup edge-link $act; echo \"$act-exit: \$?\"" ;;
      *) pm_die "edge-link one-server|images|init|up|kit-to-edge|open [--check]|status|canaries" ;;
    esac ;;

  line-account)
    # the account of the private line's key (remote/line-account.sh), made or removed as root
    act="${1:-}"; [ $# -gt 0 ] && shift
    kind=""
    while [ $# -gt 0 ]; do case "$1" in --sudo) kind="${2:-}"; shift 2 ;; *) pm_die "unknown option: $1" ;; esac; done
    case "$act" in create|remove) ;; *) pm_die "line-account create|remove --sudo root|nopasswd|password" ;; esac
    login="$(pm_account login)" || exit 2
    cmd="$(line_account_cmd "$act")"
    case "$kind" in
      root) out="$(line_account_input "$act" | pm_ssh_key "$login" "$cmd" 2>&1)"; rc=$? ;;
      nopasswd) out="$(line_account_input "$act" | pm_ssh_key "$login" "sudo -n $cmd" 2>&1)"; rc=$? ;;
      password)
        helpers_there line-account.sh || exit 2
        out="$(sh "$PM_SKILL_DIR/scripts/secret.sh" --server "$PM_TARGET" give --purpose sudo-password --target "$login@$(pm_get host)" --step "line-account-$act")"; rc=$?
        case "$out" in *"command-exit: 0"*) ;; *) [ "$rc" != 0 ] || rc=1 ;; esac ;;
      *) pm_die "--sudo is root, nopasswd or password (as for the preparation; for password announce --purpose sudo-password first)" ;;
    esac
    printf '%s\n' "$out"
    [ "$rc" = 0 ] || exit "$rc"
    # only the helper's own answer from the server counts
    case "$act:$out" in create:*"line-account: ready "*|remove:*"line-account: removed "*) ;; *) echo "line-account: the server did not answer that it was done"; exit 1 ;; esac ;;

  sudo-step)
    # the consumer of the sudo password (secret.sh give --purpose sudo-password): the first line of standard input
    # goes to `sudo -S` of one fixed step on the server, as the sign-in account, and nowhere else
    login="$(pm_account login)" || exit 2
    after=""
    case "${1:-}" in
      prepare)
        [ -n "$(pm_get prepare_mode)" ] || pm_die "run server.sh prepare first"
        start="sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start prepare --stdin-line -- sudo -S -p '' $(prepare_script)" ;;
      reboot) start="sudo -S -p '' reboot" ;;
      line-account-create|line-account-remove)
        memory_only "the private line"
        act="${1#line-account-}"
        start="sudo -S -p '' $(line_account_cmd "$act")"
        after="$(line_account_input "$act")" || exit 2 ;;
      admit)
        script="$(admit_script)" || exit 2
        start="sh \"\$HOME/$PM_REMOTE_DIR/bin/detach.sh\" start admit --stdin-line -- sudo -S -p '' $script" ;;
      rules-egress|rules-edge-db|rules-link-egress)
        script="$(rules_cmd "${1#rules-}")" || exit 2
        start="sudo -S -p '' $script" ;;
      *) pm_die "sudo-step prepare|reboot|line-account-create|line-account-remove|admit|rules-egress|rules-edge-db|rules-link-egress" ;;
    esac
    IFS= read -r pw || pw=""
    s_out="$({ printf '%s\n' "$pw"; [ -z "$after" ] || printf '%s\n' "$after"; } | pm_ssh_key "$login" "$start" 2>&1)"; rc=$?
    pw=""
    [ -z "$s_out" ] || printf '%s\n' "$s_out"
    # a start of admit that found an earlier admit still running started nothing: never an exit 0 for it
    case "${1:-}:$rc:$s_out" in admit:0:*"already started"*) rc=3 ;; esac
    exit "$rc" ;;

  admin)
    [ $# -ge 1 ] || pm_die "admin ACTION [ARG...]"
    run_script install admin.sh "$@"; rc=$?
    if [ "$1" = models-test ]; then
      # the product's probe decides the step: ok only when every configured role passed
      case "$rc" in
        0) pm_set models_probe ok; pm_journal "model probe: ok" ;;
        1) pm_set models_probe failed; pm_journal "model probe: failed" ;;
      esac
    fi
    if [ "$rc" = 0 ]; then
      case "$1" in
        first-run) pm_set setup_mode open; pm_set admin_login "$(printf '%s' "$2" | tr 'A-Z' 'a-z')"; pm_journal "first administrator created ($2); setup mode opened" ;;
        close-setup) pm_set setup_mode closed; pm_journal "setup mode closed, system key replaced" ;;
        test-key) pm_journal "test person and key made ($2)" ;;
        forget-test-key) pm_journal "test key file deleted on the server" ;;
        provision) [ "${2:-}" = --dry-run ] || pm_journal "provisioning file applied" ;;
        secret-setting) pm_journal "secret setting stored: $2.$3" ;;
        personal-admin-confirm) pm_journal "personal administrator confirmed on the server ($2)" ;;
      esac
    fi
    exit "$rc" ;;

  *) sed -n '2,77p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
