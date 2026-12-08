# Prisma Memory — the rules for a Dockerfile of a site service (docs/site-folder.md), run by deploy/compose/setup on every
# Dockerfile a build of compose.site.yaml uses:   awk -f deploy/compose/site/dockerfile.awk DOCKERFILE
#
# A build is pinned like an image: every base image (FROM, COPY --from, RUN --mount=…,from=) is a stage of this file or
# a reference by digest, no parser directive picks another frontend or escape character, and ADD fetches nothing.
# What a RUN step downloads stays the author's responsibility. Output: nothing and exit 0, or one line `refuse REASON`
# and exit 3. POSIX awk only.

function fail(msg) { print "refuse line " NR ": " msg; failed = 1; exit 3 }
function pinned(r, at, hex) {
  at = index(r, "@sha256:"); if (!at) return 0
  hex = substr(r, at + 8)
  return length(hex) == 64 && hex ~ /^[0-9a-f]+$/ && substr(r, 1, at - 1) != "" && substr(r, 1, at - 1) !~ /[$]/
}
# a source of files from outside this file: an earlier stage of it (by name, or by number: only a stage above the
# current one), or a reference by digest
function source_ok(r) { if (r ~ /^[0-9]+$/) return r + 0 < nstage - 1; return (tolower(r) in stage) || pinned(r) }
function source_fail(what, r) {
  if (r ~ /^[0-9]+$/) fail(what ": there is no stage " r " above this line")
  fail(what ": name the image by digest (name@sha256:<64 hex digits>) or a stage of this file")
}

BEGIN { cont = ""; incont = 0; failed = 0; nstage = 0 }
{ sub(/\r$/, "") }
NR == 1 && substr($0, 1, 3) == "\357\273\277" { fail("a byte-order mark: write the Dockerfile as plain UTF-8 (a directive behind it could go unseen)") }
# a comment: a parser directive (syntax, escape, check) is refused anywhere; inside a continuation it is dropped
/^[ \t]*#/ {
  l = $0; sub(/^[ \t]*#[ \t]*/, "", l); l = tolower(l)
  if (l ~ /^(syntax|escape|check)[ \t]*=/) fail("a parser directive (" $0 "): the default frontend and escape character only")
  next
}
# an empty line inside a continuation is skipped, as Docker does
incont && /^[ \t]*$/ { next }
{
  line = cont $0
  if (line ~ /\\[ \t]*$/) { sub(/\\[ \t]*$/, " ", line); cont = line; incont = 1; next }
  cont = ""; incont = 0
  sub(/^[ \t]+/, "", line)
  if (line == "") next
  nt = split(line, t, /[ \t]+/)
  ins = toupper(t[1])
  if (ins == "FROM") {
    i = 2; while (i <= nt && t[i] ~ /^--/) i++
    img = t[i]
    if (img ~ /[$]/) fail("FROM " img ": name the base image by digest (name@sha256:<64 hex digits>), not through a variable")
    if (img ~ /^[0-9]+$/) { if (img + 0 >= nstage) fail("FROM " img ": there is no stage " img " above this line") }
    else if (tolower(img) != "scratch" && !(tolower(img) in stage) && !pinned(img)) fail("FROM " img ": name the base image by digest (name@sha256:<64 hex digits>)")
    if (toupper(t[i + 1]) == "AS" && t[i + 2] != "") stage[tolower(t[i + 2])] = 1
    nstage++
    next
  }
  if (ins == "COPY" || ins == "ADD") {
    for (i = 2; i <= nt && t[i] ~ /^--/; i++) {
      if (tolower(t[i]) ~ /^--from=/) {
        r = substr(t[i], 8)
        if (r ~ /[$]/ || !source_ok(r)) source_fail(t[i], r)
      }
    }
    if (ins == "ADD") for (; i <= nt; i++) if (t[i] ~ /:\/\// || t[i] ~ /^git@/) fail("ADD of a remote source (" t[i] "): put the file into modules/, or fetch it in a RUN step with a checksum")
    next
  }
  if (ins == "RUN") {
    for (i = 2; i <= nt && t[i] ~ /^--/; i++) {
      if (tolower(t[i]) ~ /^--mount=/) {
        # BuildKit reads the options as CSV with keys in any case: no quotes here, and keys compared in lower case
        if (index(t[i], "\"") || index(t[i], "\047")) fail("a quote inside --mount (" t[i] "): write its options plainly")
        m = substr(t[i], 9); nm = split(m, mo, ",")
        for (j = 1; j <= nm; j++) if (tolower(mo[j]) ~ /^[ \t]*from[ \t]*=/) {
          r = mo[j]; sub(/^[^=]*=[ \t]*/, "", r)
          if (r ~ /[$]/ || !source_ok(r)) source_fail(mo[j], r)
        }
      }
    }
    next
  }
}
END {
  if (failed) exit 3
  if (incont) { fail("the file ends inside a continued line") }
  exit 0
}
