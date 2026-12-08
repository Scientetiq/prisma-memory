# Prisma Memory — the rules for the site services of a site folder (docs/site-folder.md), run by deploy/compose/setup.
#
#   { RESOLVED; printf '\036\n'; REQUESTED; } \
#   | CHECK_SITE=SITE CHECK_HOME=MEMORY_HOME CHECK_REALHOME=REAL_HOME CHECK_REPO=CLONE CHECK_ID=ID CHECK_PUBLISH=ADDR \
#     CHECK_GPORT=PORT CHECK_WPORT=PORT CHECK_SITE_ENV="NAME …" awk -f deploy/compose/site/check.awk
#   RESOLVED  = docker compose -p prisma-site-<id> --project-directory SITE -f SITE/compose.site.yaml -f site/project.yaml \
#               --env-file /dev/null config --format json --no-env-resolution
#   REQUESTED = the same with --no-interpolate added
# CHECK_SITE_ENV holds the names of site.env. The values come from the environment, not from awk -v (which would turn a
# backslash sequence into another character).
#
# Input: the configuration as Compose resolved it (anchors and short forms already expanded), so the rules judge what
# Docker would run, not how the file spells it; then, after a line with the one byte 036 (never in JSON), the same file
# as requested. What Compose fills in while rendering (the values of an env_file, a variable named without a value
# taken from the environment it runs in, a service hidden by a profile) differs between Compose versions and is not
# visible in the first document, so the second one is judged for it: every env_file is SITE/site.env, every value in
# environment and build args is written in the file or comes from site.env. POSIX awk only (no interval expressions,
# no length of an array).
# Output, when every rule holds: one line per fact, `service NAME`, `build NAME DOCKERFILE`, `image NAME REF`, `port NAME ADDR:PORT`;
# exit 0. The first rule that fails: one line `refuse REASON` and exit 3. Deny by default: a key that no rule allows is
# refused, unless its value is empty, null or false.

function fail(msg) { print "refuse " msg; failed = 1; exit 3 }

# ---------------------------------------------------------------- a small JSON reader
# V[path] = "s:" string | "n:" number | "b:true" | "b:false" | "z:" (null) | "{}" | "[]" for the leaves;
# K[path] = " key1 key2 …" for an object, A[path] = number of elements for an array. Path parts are joined with "/";
# a key's "%", "/" and " " are written %25, %2F and %20.
function skip(c) {
  while (pos <= n) {
    c = substr(buf, pos, 1)
    if (c == " " || c == "\n" || c == "\t" || c == "\r") pos++
    else break
  }
}
function key_part(k) { gsub(/%/, "%25", k); gsub(/\//, "%2F", k); gsub(/ /, "%20", k); return k }
function jstr(out, c, e, h, code, i) {
  pos++
  out = ""
  while (pos <= n) {
    c = substr(buf, pos, 1)
    if (c == "\"") { pos++; return out }
    if (c == "\\") {
      e = substr(buf, pos + 1, 1); pos += 2
      if (e == "\"" || e == "\\" || e == "/") out = out e
      else if (e == "u") {
        h = substr(buf, pos, 4); pos += 4; code = 0
        for (i = 1; i <= 4; i++) {
          c = index("0123456789abcdef", tolower(substr(h, i, 1)))
          if (c == 0) { bad_json = 1; return "" }
          code = code * 16 + c - 1
        }
        # printable ASCII is itself (Go writes < > & as \u escapes); anything else is a mark no rule accepts
        if (code >= 32 && code < 127) out = out sprintf("%c", code); else out = out "\001"
      } else out = out "\001"
      continue
    }
    out = out c; pos++
  }
  bad_json = 1
  return ""
}
function value(path, c, k, i, s) {
  skip()
  if (pos > n) return 0
  c = substr(buf, pos, 1)
  if (c == "{") {
    pos++; skip(); K[path] = ""
    if (substr(buf, pos, 1) == "}") { pos++; V[path] = "{}"; return 1 }
    while (1) {
      skip()
      if (substr(buf, pos, 1) != "\"") return 0
      k = key_part(jstr())
      if (bad_json) return 0
      if (k == "") empty_key = 1
      skip()
      if (substr(buf, pos, 1) != ":") return 0
      pos++
      K[path] = K[path] " " k
      if (!value(path "/" k)) return 0
      skip(); c = substr(buf, pos, 1); pos++
      if (c == "}") return 1
      if (c != ",") return 0
    }
  }
  if (c == "[") {
    pos++; skip(); A[path] = 0
    if (substr(buf, pos, 1) == "]") { pos++; V[path] = "[]"; return 1 }
    i = 0
    while (1) {
      if (!value(path "/" i)) return 0
      i++; A[path] = i
      skip(); c = substr(buf, pos, 1); pos++
      if (c == "]") return 1
      if (c != ",") return 0
    }
  }
  if (c == "\"") { s = jstr(); if (bad_json) return 0; V[path] = "s:" s; return 1 }
  s = ""
  while (pos <= n) {
    c = substr(buf, pos, 1)
    if (index(",}] \n\t\r", c)) break
    s = s c; pos++
  }
  if (s == "true" || s == "false") V[path] = "b:" s
  else if (s == "null") V[path] = "z:"
  else if (s ~ /^-?[0-9][0-9.eE+-]*$/) V[path] = "n:" s
  else return 0
  return 1
}
# one JSON document of text at root → 1, 0 when it is not JSON, 2 when something follows it
function parse(text, root) {
  buf = text; n = length(buf); pos = 1
  if (!value(root) || bad_json) return 0
  skip()
  return pos <= n ? 2 : 1
}

# ---------------------------------------------------------------- helpers over the paths
function has(p) { return (p in V) || (p in K) || (p in A) }
# the string or number at p ("" when it is neither)
function val(p) { if (!(p in V)) return ""; if (V[p] ~ /^[sn]:/) return substr(V[p], 3); return "" }
function keys(p, out) { if (!(p in K)) return 0; return split(K[p], out, " ") }
# every leaf at or below p is null, false, "" or an empty object or list, and no object at or below p has a key (a key
# can carry the meaning by itself: cap_add {"SYS_ADMIN": null}, models {"m": null})
function harmless(p, q, v) {
  for (q in K) {
    if (q != p && substr(q, 1, length(p) + 1) != p "/") continue
    if (K[q] != "") return 0
  }
  for (q in V) {
    if (q != p && substr(q, 1, length(p) + 1) != p "/") continue
    v = V[q]
    if (v != "z:" && v != "b:false" && v != "s:" && v != "{}" && v != "[]") return 0
  }
  return 1
}
function under(path, dir) { return path == dir || substr(path, 1, length(dir) + 1) == dir "/" }
function dotted(path) { return path ~ /\/\.\.?(\/|$)/ }
# the shape of a value: list, map, string, number, bool, null
function shape(p) {
  if (p in A) return "list"
  if (p in K) return "map"
  if (V[p] ~ /^s:/) return "string"
  if (V[p] ~ /^n:/) return "number"
  if (V[p] ~ /^b:/) return "bool"
  return "null"
}
function is_port(p) { return p ~ /^[0-9]+$/ && p + 0 >= 1 && p + 0 <= 65535 }
# the forbidden keys of a service that have a reason of their own
function why_not(k) {
  if (k == "privileged") return "privileged mode"
  if (k == "network_mode") return "network_mode (the host's network or another container's)"
  if (k == "pid") return "pid (the process namespace of the host or another container)"
  if (k == "ipc") return "ipc (the IPC namespace of the host or another container)"
  if (k == "uts" || k == "userns_mode" || k == "cgroup" || k == "cgroup_parent") return k " (a namespace or cgroup of the host)"
  if (k == "cap_add") return "cap_add (added capabilities)"
  if (k == "devices" || k == "device_cgroup_rules" || k == "gpus") return k " (devices of the host)"
  if (k == "volumes_from") return "volumes_from (the volumes of another container)"
  if (k == "sysctls" || k == "ulimits" || k == "oom_kill_disable" || k == "oom_score_adj") return k " (kernel or resource settings)"
  if (k == "hostname" || k == "domainname" || k == "links" || k == "external_links") return k " (a name in Docker's DNS: a site service answers to its service name only, so it can never answer for a core service)"
  if (k == "extra_hosts" || k == "dns" || k == "dns_search" || k == "dns_opt") return k " (name resolution of its own)"
  if (k == "container_name") return "container_name (the project names its containers)"
  if (k == "secrets" || k == "configs") return k " (put values into site.env)"
  if (k == "profiles") return "profiles (every site service starts with the core)"
  if (k == "runtime" || k == "isolation") return k " (another container runtime)"
  if (k == "models") return "models (a model runner of the host)"
  return k
}

BEGIN {
  buf = ""; rbuf = ""; seps = 0; failed = 0; bad_json = 0; empty_key = 0
  site = ENVIRON["CHECK_SITE"]; home = ENVIRON["CHECK_HOME"]; realhome = ENVIRON["CHECK_REALHOME"]; repo = ENVIRON["CHECK_REPO"]
  id = ENVIRON["CHECK_ID"]; publish = ENVIRON["CHECK_PUBLISH"]; gport = ENVIRON["CHECK_GPORT"]; wport = ENVIRON["CHECK_WPORT"]
  if (site == "" || home == "" || realhome == "" || repo == "" || id == "" || publish == "") fail("the values of the installation did not reach the rules (CHECK_*)")
  nse = split(ENVIRON["CHECK_SITE_ENV"], sek, " ")
  for (i = 1; i <= nse; i++) siteenv[sek[i]] = 1
}
$0 == "\036" { seps++; next }
{ if (seps == 0) buf = buf $0 "\n"; else rbuf = rbuf $0 "\n" }
END {
  if (failed) exit 3
  if (seps != 1) fail("the configuration Compose rendered and the one it rendered without interpolation did not both reach the rules")
  # the resolved configuration at "", the requested one at "~"
  x = parse(buf, "")
  if (x == 0) fail("the configuration Compose rendered is not JSON")
  if (x == 2) fail("the configuration Compose rendered is not one JSON document")
  if (parse(rbuf, "~") != 1) fail("the configuration Compose rendered without interpolation is not one JSON document")
  if (empty_key) fail("an empty key: Compose gives nothing an empty name")
  project = "prisma-site-" id
  netsite = "prisma-memory-" id "_site"

  # ---------------------------------------------------------------- one file: no key may pull in another one
  for (q in K) {
    nq = split(K[q], kk, " ")
    for (m = 1; m <= nq; m++) if (kk[m] == "extends" || kk[m] == "include" || kk[m] == "label_file") fail("key " kk[m] ": a site project is one file; nothing outside it is read")
  }

  # ---------------------------------------------------------------- the top level
  nt = keys("", top)
  for (i = 1; i <= nt; i++) {
    t = top[i]
    if (t == "name" || t == "services" || t == "networks" || t == "volumes" || t ~ /^x-/) continue
    if (harmless("/" t)) continue
    fail("top-level " t ": a site folder declares services and named volumes only")
  }
  if (val("/name") != project) fail("the project is named " val("/name") ", expected " project)
  ns = keys("/services", svc)
  if (ns == 0) fail("no service: compose.site.yaml must declare at least one service")
  for (i = 1; i <= ns; i++) issite[svc[i]] = 1

  # ---------------------------------------------------------------- each service
  for (i = 1; i <= ns; i++) {
    s = svc[i]; p = "/services/" s; w = "service " s ": "
    if (s !~ /^site-[a-z0-9][a-z0-9-]*$/ || length(s) > 63) fail("service " s ": the name must start with site- (lowercase letters, digits and -, at most 63 characters); a core service cannot be redefined or extended")
    nk = keys(p, sk)
    for (j = 1; j <= nk; j++) {
      k = sk[j]
      if (k ~ /^(image|build|command|entrypoint|environment|env_file|ports|expose|volumes|networks|healthcheck|restart|depends_on|labels|working_dir|user|read_only|cap_drop|security_opt|tmpfs|mem_limit|mem_reservation|memswap_limit|pids_limit|cpus|cpu_shares|logging|stop_grace_period|stop_signal|init|shm_size|tty|stdin_open|pull_policy|platform)$/ || k ~ /^x-/) continue
      if (harmless(p "/" k)) continue
      fail(w "not allowed: " why_not(k))
    }

    # every known key has the shape Compose gives it (null is absence); another shape is refused, never skipped
    for (j = 1; j <= nk; j++) {
      k = sk[j]; sh = shape(p "/" k)
      if (sh == "null" || k ~ /^x-/) continue
      if (k ~ /^(ports|volumes|env_file|cap_drop|security_opt|tmpfs|expose|command|entrypoint)$/) { if (sh != "list") fail(w k " must be a list") }
      else if (k ~ /^(depends_on|networks|labels|environment|logging|healthcheck|build)$/) { if (sh != "map") fail(w k " must be a map") }
      else if (k ~ /^(read_only|init|tty|stdin_open)$/) { if (sh != "bool") fail(w k " must be true or false") }
      else if (k ~ /^(pids_limit|cpu_shares)$/) { if (sh != "number") fail(w k " must be a number") }
      else if (k ~ /^(mem_limit|mem_reservation|memswap_limit|shm_size|cpus)$/) { if (sh != "string" && sh != "number") fail(w k " must be a number or a size") }
      else if (k ~ /^(image|working_dir|user|restart|stop_grace_period|stop_signal|pull_policy|platform)$/) { if (sh != "string") fail(w k " must be a string") }
    }

    # hardening, as every core service has it
    if (V[p "/read_only"] != "b:true") fail(w "read_only: true is required (a read-only root file system; write to tmpfs or a named volume)")
    found = 0
    for (j = 0; j < A[p "/cap_drop"] + 0; j++) if (toupper(val(p "/cap_drop/" j)) == "ALL") found = 1
    if (!found) fail(w "cap_drop: [ ALL ] is required")
    if (A[p "/security_opt"] + 0 == 0) fail(w "security_opt: [ \"no-new-privileges:true\" ] is required")
    for (j = 0; j < A[p "/security_opt"]; j++) {
      o = val(p "/security_opt/" j)
      if (o != "no-new-privileges:true" && o != "no-new-privileges=true" && o != "no-new-privileges") fail(w "security option " o ": only no-new-privileges is allowed")
    }
    ml = val(p "/mem_limit")
    if (ml !~ /^[0-9]+$/ || ml + 0 < 1) fail(w "mem_limit (a positive number of bytes) is required")
    if (has(p "/memswap_limit") && V[p "/memswap_limit"] != "z:") {
      x = val(p "/memswap_limit"); if (x !~ /^[0-9]+$/ || x + 0 < 1) fail(w "memswap_limit must be a positive number of bytes (-1, unlimited swap, is not allowed)")
    }
    if (has(p "/shm_size") && V[p "/shm_size"] != "z:") {
      x = val(p "/shm_size"); if (x !~ /^[0-9]+$/ || x + 0 > ml + 0) fail(w "shm_size must not exceed mem_limit")
    }
    # logs stay on this server and rotate: the driver local, or json-file with max-size and max-file
    ld = val(p "/logging/driver")
    if (ld == "") fail(w "logging is required: { driver: local }, or json-file with max-size and max-file (logs that never rotate fill the disk)")
    if (ld == "json-file" && (val(p "/logging/options/max-size") == "" || val(p "/logging/options/max-file") == "")) fail(w "logging: json-file needs max-size and max-file")
    pl = val(p "/pids_limit")
    if (pl !~ /^[0-9]+$/ || pl + 0 < 1) fail(w "pids_limit (a positive number) is required")

    # where the image comes from: a build inside SITE/modules, or a reference pinned by digest
    if (has(p "/build")) {
      if (has(p "/image") && !harmless(p "/image")) fail(w "image together with build: a built site image gets the project's own name, it may not name another image")
      if (V[p "/build"] ~ /^s:/) ctx = val(p "/build"); else ctx = val(p "/build/context")
      if (ctx !~ /^\// || !under(ctx, site "/modules") || dotted(ctx) || ctx ~ /\/\//) fail(w "build context " ctx ": it must lie in " site "/modules")
      nb = keys(p "/build", bk)
      for (j = 1; j <= nb; j++) {
        b = bk[j]
        if (b == "context" || b == "dockerfile" || b == "args" || b == "target") continue
        if (harmless(p "/build/" b)) continue
        fail(w "build option " b " is not allowed (context, dockerfile, args and target are)")
      }
      # the Dockerfile as a whole path (Compose keeps an absolute one verbatim): no . or .. anywhere, inside the context
      # no argument of BuildKit's own: BUILDKIT_SYNTAX picks a frontend image just like # syntax= does
      if ((p "/build/args") in A) fail(w "build args must be a map")
      na = keys(p "/build/args", ak)
      for (j = 1; j <= na; j++) if (toupper(ak[j]) ~ /^BUILDKIT_/) fail(w "build argument " ak[j] ": arguments of BuildKit's own (BUILDKIT_SYNTAX picks a frontend) are not allowed")
      df = val(p "/build/dockerfile"); dfp = df ~ /^\// ? df : ctx "/" df
      if (df != "" && (dotted(dfp) || dfp ~ /\/\// || !under(dfp, ctx) || dfp == ctx)) fail(w "dockerfile " df ": it must lie in the build context")
      print "build " s " " (df == "" ? ctx "/Dockerfile" : dfp)
    } else {
      img = val(p "/image")
      at = index(img, "@sha256:")
      hex = at ? substr(img, at + 8) : ""
      if (img == "" || !at || length(hex) != 64 || hex !~ /^[0-9a-f]+$/) fail(w "image " (img == "" ? "(none)" : img) ": name it by digest (name@sha256:<64 hex digits>) or build it from " site "/modules")
      print "image " s " " img
    }

    # every value stands in the file: an entry without one would take it from the environment Compose runs in
    ne = keys(p "/environment", ek)
    for (j = 1; j <= ne; j++) if (V[p "/environment/" ek[j]] == "z:") fail(w "environment " ek[j] " has no value: write NAME=value here or put it into site.env (a name alone would take its value from the environment setup runs in)")

    # values for site services only: site.env, never another file
    ne = A[p "/env_file"] + 0
    for (j = 0; j < ne; j++) {
      ef = has(p "/env_file/" j "/path") ? val(p "/env_file/" j "/path") : val(p "/env_file/" j)
      if (ef != site "/site.env") fail(w "env_file " ef ": only " site "/site.env")
    }

    # networks: site (the gateway) and outbound (the site project's way out), nothing else
    nn = keys(p "/networks", nk2)
    if (nn == 0 || (p "/networks/default") in V) fail(w "name its networks: site (to reach the gateway) and, if it needs a way out, outbound")
    for (j = 1; j <= nn; j++) {
      x = nk2[j]
      if (x != "site" && x != "outbound") fail(w "network " x ": a site service joins site and outbound only")
      if (!harmless(p "/networks/" x)) fail(w "options on network " x " (aliases, addresses, priority) are not allowed")
    }

    # published ports: the address and the rule of the core's two ports
    np = A[p "/ports"] + 0
    for (j = 0; j < np; j++) {
      q = p "/ports/" j
      nq = keys(q, pk)
      for (m = 1; m <= nq; m++) if (pk[m] !~ /^(mode|host_ip|target|published|protocol|name|app_protocol)$/ && !harmless(q "/" pk[m])) fail(w "port option " pk[m] " is not allowed")
      ip = val(q "/host_ip"); pub = val(q "/published")
      if (ip == "") fail(w "port " val(q "/target") " is published on every address; name the address: 127.0.0.1" (publish != "127.0.0.1" ? " or " publish : ""))
      if (ip != "127.0.0.1" && ip != publish) fail(w "port " pub " on " ip ": a site port is published on 127.0.0.1" (publish != "127.0.0.1" ? " or " publish : "") " only, like the core's")
      if (!is_port(pub)) fail(w "port " val(q "/target") ": name one host port (no range, no random port)")
      if (pub + 0 == gport + 0 || pub + 0 == wport + 0) fail(w "port " pub " is a port of the core")
      print "port " s " " ip ":" pub
    }

    # mounts: read-only files of SITE/modules, the project's own named volumes, tmpfs
    nv = A[p "/volumes"] + 0
    for (j = 0; j < nv; j++) {
      q = p "/volumes/" j
      ty = val(q "/type"); src = val(q "/source")
      nq = keys(q, vk)
      for (m = 1; m <= nq; m++) if (vk[m] !~ /^(type|source|target|read_only|bind|volume|tmpfs|consistency)$/ && !harmless(q "/" vk[m])) fail(w "mount option " vk[m] " is not allowed")
      if (ty == "bind") {
        if (src ~ /docker\.sock/ || src == "/var/run" || src == "/run") fail(w "mounts the Docker socket (" src ")")
        if (under(src, home) || under(src, realhome) || under(home, src) || under(realhome, src)) fail(w "mounts " src ": the data, secrets and state of the installation are never mounted into a site service")
        if (under(src, repo) || under(repo, src)) fail(w "mounts " src ": the clone of the core is never mounted into a site service")
        if (src !~ /^\// || !under(src, site "/modules") || dotted(src) || src ~ /\/\//) fail(w "mounts " src ": a site service binds only files under " site "/modules")
        if (V[q "/read_only"] != "b:true") fail(w "binds " src " writable: binds are read-only; keep state in a named volume")
        nq = keys(q "/bind", bk2)
        for (m = 1; m <= nq; m++) if (bk2[m] != "create_host_path" && !harmless(q "/bind/" bk2[m])) fail(w "bind option " bk2[m] " is not allowed")
      } else if (ty == "volume") {
        if (src != "" && !((("/volumes/" src) in K) || (("/volumes/" src) in V))) fail(w "volume " src " is not a named volume of compose.site.yaml")
        sp = val(q "/volume/subpath")
        if (sp != "" && (sp ~ /^\// || sp ~ /(^|\/)\.\.?(\/|$)/)) fail(w "volume subpath " sp ": a path inside the volume, relative and without . or .. parts")
        nq = keys(q "/volume", bk2)
        for (m = 1; m <= nq; m++) if (bk2[m] != "nocopy" && bk2[m] != "subpath" && !harmless(q "/volume/" bk2[m])) fail(w "volume option " bk2[m] " is not allowed")
      } else if (ty != "tmpfs") fail(w "mount type " ty " is not allowed (bind, volume and tmpfs are)")
    }

    # the rest: labels that would pose as Compose's own, a logging driver that sends logs away
    nl = keys(p "/labels", lk)
    for (j = 1; j <= nl; j++) if (lk[j] ~ /^com\.docker\./) fail(w "label " lk[j] ": the com.docker. labels belong to Docker and Compose")
    ld = val(p "/logging/driver")
    if (ld != "" && ld != "json-file" && ld != "local") fail(w "logging driver " ld ": only json-file and local (logs stay on this server)")
    nd = keys(p "/depends_on", dk)
    for (j = 1; j <= nd; j++) if (!(dk[j] in issite)) fail(w "depends on " dk[j] ", which is not a site service")
    print "service " s
  }

  # ---------------------------------------------------------------- named volumes and networks of the project
  nv = keys("/volumes", vol)
  for (i = 1; i <= nv; i++) {
    v = vol[i]; nq = keys("/volumes/" v, vk)
    for (m = 1; m <= nq; m++) if (vk[m] != "name" && !harmless("/volumes/" v "/" vk[m])) fail("volume " v ": " vk[m] " is not allowed; a site volume is a plain volume of the site project")
    if (val("/volumes/" v "/name") != project "_" v) fail("volume " v ": its name must stay " project "_" v " (a volume is never shared with the core or another project)")
  }
  nn = keys("/networks", net)
  for (i = 1; i <= nn; i++) {
    x = net[i]; q = "/networks/" x
    if (x != "site" && x != "outbound") fail("network " x ": the site project has the networks site and outbound only")
    nq = keys(q, xk)
    for (m = 1; m <= nq; m++) {
      if (xk[m] == "name" || (xk[m] == "ipam" && V[q "/ipam"] == "{}")) continue
      if (x == "site" && xk[m] == "external" && V[q "/external"] == "b:true") continue
      if (x == "outbound" && xk[m] == "enable_ipv6" && V[q "/enable_ipv6"] == "b:false") continue
      if (harmless(q "/" xk[m])) continue
      fail("network " x ": " xk[m] " may not be changed by compose.site.yaml")
    }
    if (x == "site" && (val(q "/name") != netsite || V[q "/external"] != "b:true")) fail("network site: it must stay the core's network " netsite)
    if (x == "outbound" && val(q "/name") != project "_outbound") fail("network outbound: its name must stay " project "_outbound")
  }

  # ---------------------------------------------------------------- the request: the file rendered without interpolation
  nt = keys("~", top)
  for (i = 1; i <= nt; i++) {
    t = top[i]
    if (t == "name" || t == "services" || t == "networks" || t == "volumes" || t ~ /^x-/ || harmless("~/" t)) continue
    fail("top-level " t ": a site folder declares services and named volumes only")
  }
  nr = keys("~/services", rsv)
  for (i = 1; i <= nr; i++) {
    s = rsv[i]; r = "~/services/" s; w = "service " s ": "
    if (has(r "/profiles") && !harmless(r "/profiles")) fail(w "not allowed: " why_not("profiles"))
    if (!(s in issite)) fail(w "it is missing from the configuration Compose resolves; every site service starts with the core")
    inreq[s] = 1
  }
  for (i = 1; i <= ns; i++) if (!(svc[i] in inreq)) fail("service " svc[i] ": it is missing from the file as requested")
  for (i = 1; i <= ns; i++) {
    s = svc[i]; p = "/services/" s; r = "~/services/" s; w = "service " s ": "

    # env_file: site.env, nothing else, in whatever form Compose writes it
    usesenv = 0; ef = r "/env_file"
    if (has(ef) && V[ef] != "z:") {
      if (V[ef] ~ /^s:/) { ne = 1; one = 1 } else if (ef in A) { ne = A[ef]; one = 0 } else fail(w "env_file must be a list")
      for (j = 0; j < ne; j++) {
        q = one ? ef : ef "/" j
        if (V[q] ~ /^s:/) x = val(q)
        else if (q in K) {
          nq = keys(q, fk)
          for (m = 1; m <= nq; m++) if (fk[m] != "path" && fk[m] != "required") fail(w "env_file option " fk[m] " is not allowed (site.env is read as NAME=value lines)")
          x = val(q "/path")
        } else fail(w "env_file entries are file names")
        if (x != site "/site.env") fail(w "env_file " x ": only " site "/site.env")
        usesenv = 1
      }
    }

    # environment: every entry has its value in the file, or comes from site.env
    q = r "/environment"
    if (q in A) {
      for (j = 0; j < A[q]; j++) {
        x = val(q "/" j)
        if (V[q "/" j] !~ /^s:/ || index(x, "=") < 2) fail(w "environment " x " is written without a value: write NAME=value here or put it into site.env (a name alone takes its value from the environment setup runs in, whatever the rendering shows)")
      }
    } else if (q in K) {
      nq = keys(q, ek)
      for (j = 1; j <= nq; j++) if (V[q "/" ek[j]] == "z:" || (q "/" ek[j]) in K || (q "/" ek[j]) in A) fail(w "environment " ek[j] " is written without a value: write NAME=value here or put it into site.env (a name alone takes its value from the environment setup runs in, whatever the rendering shows)")
    } else if (has(q) && !harmless(q)) fail(w "environment must be a map or a list")
    ne = keys(p "/environment", ek)
    for (j = 1; j <= ne; j++) {
      if (req_value(q, ek[j])) continue
      if (usesenv && (ek[j] in siteenv)) continue
      fail(w "environment " ek[j] ": its value comes from neither compose.site.yaml nor site.env")
    }

    # build args: every argument has its value in the file
    na = keys(p "/build/args", ak)
    for (j = 1; j <= na; j++) if (!req_value(r "/build/args", ak[j])) fail(w "build argument " ak[j] " has no value in compose.site.yaml (a name alone would take its value from the environment setup runs in)")
    q = r "/build/args"
    if (q in A) { for (j = 0; j < A[q]; j++) if (V[q "/" j] !~ /^s:/ || index(val(q "/" j), "=") < 2) fail(w "build argument " val(q "/" j) " has no value in compose.site.yaml (a name alone would take its value from the environment setup runs in)") }
    else if (q in K) { nq = keys(q, bk); for (j = 1; j <= nq; j++) if (!req_value(q, bk[j])) fail(w "build argument " bk[j] " has no value in compose.site.yaml (a name alone would take its value from the environment setup runs in)") }

    # labels: every label is written in the file
    nl = keys(p "/labels", lk)
    for (j = 1; j <= nl; j++) if (!req_named(r "/labels", lk[j])) fail(w "label " lk[j] ": it is not written in compose.site.yaml")
  }
  exit 0
}
# the map or list at q (the request) names k with a value: k: <string|number|bool> or "k=…"
function req_value(q, k, j, x) {
  if (q in K) return ((q "/" k) in V) && V[q "/" k] ~ /^[snb]:/
  if (q in A) for (j = 0; j < A[q]; j++) { x = val(q "/" j); if (V[q "/" j] ~ /^s:/ && index(x, "=") > 1 && key_part(substr(x, 1, index(x, "=") - 1)) == k) return 1 }
  return 0
}
# the map or list at q (the request) names k, with or without a value
function req_named(q, k, j, x) {
  if (q in K) return (q "/" k) in V || (q "/" k) in K || (q "/" k) in A
  if (q in A) for (j = 0; j < A[q]; j++) { x = val(q "/" j); if (index(x, "=")) x = substr(x, 1, index(x, "=") - 1); if (key_part(x) == k) return 1 }
  return 0
}
