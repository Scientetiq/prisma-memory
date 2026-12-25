# @memory/converter

PDF text extraction in a single-use child process: a call starts at most one Node.js child, under the permission
model, which reads one document with two modified files of pdf.js and returns the text of its pages. A call that is
already cancelled, or that fails while its job folder is prepared, starts none.

The package has a second entry, `./office`, which reads a CSV in a child process of the same kind. It has a section of
its own below; the rest of this page describes the PDF entry.

## Who calls it

The workers service, for the `converted` stage of a PDF whose stored route is `pdf_text` (the built-in PDF text
reader, `packages/workers/src/jobs/convert-pdf-reader.ts`). It calls

```ts
import { extract } from "@memory/converter/pdf";
const r = await extract(bytes, { timeoutMs: 120_000, maxPayload: 16_777_216, signal });
// r.ok === true:  r.pages[i].text, r.counts (fourteen warning classes), r.marks.incomplete, r.marks.degraded
// r.ok === false: r.code - aborted, encrypted, malformed_pdf, conversion_failed, no_pages, resource_limit, timeout,
//                 memory_limit, converter_output_invalid, converter_crashed
```

with a time limit of 120 s (the child's own deadline is then 119 s), a result limit of 16 MiB and a signal that is
aborted when the service's stop handler has run. Around the call the reader keeps its own limits: it reads at most
32 MiB of the original from storage and starts no child above that, it runs one extraction, with the handling of its
result, at a time in a worker process, and it refuses a result of more than 10 000 pages.

The PDF entry is `./pdf`. Its types come from the hand-written declaration `types/pdf.d.ts`, so a project
without JavaScript type checking can import it; the declaration mirrors the interface of
`src/pdf/extract.ts`.

## Options and outcomes

`timeoutMs` is an integer from 1 to 2 147 483 647 milliseconds; it defaults to 60 000. `maxPayload` is the result limit
in bytes of the result payload (canonical JSON), an integer from 4 096 to 999 999 999 999 999; it defaults to 32 MiB
(33 554 432). An omitted value (`undefined`, or the property absent) selects the default; any other value, `null`
included, is the caller's error (`RangeError`), raised before a child is started. `signal` is an `AbortSignal`; any
other value is the caller's error (`TypeError`).

A page's text is its text items' `str` in the order pdf.js returns them, with one line feed after an item whose
`hasEOL` is true; nothing else is added or trimmed. A page that pdf.js could not read has `status: "rejected"`, empty
text and the error's name.

**Time limit and cancellation.** The parent ends a child that is still running at `timeoutMs` (SIGKILL), and it ends
it when `signal` aborts. It records the first reason for which it delivered a kill to a running child; a recorded
reason never changes, and the later of the two does nothing. The outcome is decided when the child has closed (or its
start failed), by the first row that applies:

| # | Condition | Outcome |
| --- | --- | --- |
| 1 | the signal is already aborted when `extract` is called | `aborted`; no folder, no child |
| 2 | the recorded reason is the time limit | `timeout` |
| 3 | the signal is aborted at the moment of the decision, for whatever reason and at whatever point | `aborted` |
| 4 | the child exited with 84, its own deadline | `timeout`, before the channel's size or bytes are looked at |
| 5 | anything else | the rules below |

The promise resolves only after the child has closed (when one was started) and the removal of the job folder (when one
was made) has been attempted, so no child of the call is alive when it resolves. A signal that aborts after the
decision changes nothing: what the package promises ends at the decision, and a caller that must not use a result
after a later abort looks at its signal itself after `await extract`.

**Row 5.** A channel file above `48 + max(maxPayload, 4096)` bytes is not read: `resource_limit`. Otherwise:

| How the child ended | Channel | Outcome |
| --- | --- | --- |
| status 0, no signal | one valid result frame | a success; or `encrypted`, `malformed_pdf`, `conversion_failed` when pdf.js rejected the whole document (by the error's name: `PasswordException`; `InvalidPDFException` or `FormatError`; any other); `no_pages` for a document of no pages |
| status 0, no signal | anything else | `converter_output_invalid` |
| status 80 (start-up failure) | empty / anything else | `converter_crashed` / `converter_output_invalid` |
| status 81 (a resource stop or a result over its limit) | any | `resource_limit` |
| status 82 (console activity after the collector closed), 83 (an abandoned rejection) | any | `converter_crashed` |
| SIGABRT | one valid failure frame | `resource_limit` |
| SIGABRT, other channel | stderr, read as it arrives, named the heap and "out of memory" or "allocation failed" (anywhere in it, also across deliveries) | `memory_limit` |
| SIGABRT, other channel, no such text | empty / anything else | `converter_crashed` / `converter_output_invalid` |
| any other end | empty / anything else | `converter_crashed` / `converter_output_invalid` |

The `memory_limit` row reads the wording of the child's diagnostics and is a heuristic: the two expressions count
wherever they stand, also far apart, so an unrelated text holding both before an abort gives `memory_limit`, and an
exhaustion whose diagnostics lack either expression or break one across lines, or that ends by another signal, is
decided by the other rows.

A start that failed, and a fault of the launch itself (a channel file that cannot be read among them), give
`converter_crashed`, or `aborted` by row 3.

## What limits a run, and what does not

- *The child's deadline.* `childDeadline(timeoutMs)` is `timeoutMs - min(1000, floor(timeoutMs / 10))`, at least 1
  (120 000 gives 119 000). The child counts it from the start of its own process and arms one timer that does not keep
  the process alive; when it fires, or when the child finds the deadline passed at the end of start-up or before it
  commits the result frame, the child exits 84 with an empty channel.
- *The parent's time limit.* At `timeoutMs` the parent ends a child that is still running.
- Both deadlines are timer targets, not exact moments. A child stuck in synchronous work does not reach its own timer;
  the parent's kill ends it while the parent runs. If the calling process ends abruptly, nothing in the package ends the
  child: inside a container it ends with the container, and outside one it is not guaranteed to end.
- *Heap.* The child's JavaScript heap: 384 MiB old space, 16 MiB semi-space (its flags). The child has no processor
  limit and no memory limit beyond its JavaScript heap, and there is no memory watcher.
- *Result.* The child stops early when a lower bound of the payload passes the result limit (for every text item of
  every built page, 96 bytes plus the UTF-8 length of its string; no further page is asked for) and checks the exact
  size of the one serialisation at the end; both exit 81 with an empty channel.
- *Decompression.* 64 MiB produced by a stream, 512 MiB produced and 1 GiB allocated by a document
  (`src/pdf/flate-limits.mjs`).
- *In the calling process.* The handling of the result runs in the caller: the channel file is read whole, parsed into
  one JSON value and turned into pages. Measured for four result payloads of exactly 16 MiB (one-character text
  items, the smallest marked-content items, 10 000 pages, a few very long strings): the heap kept with the returned
  value is at most 64 MiB, and each run completes under `--max-old-space-size=192`. The buffer of the channel file is
  outside these figures. The inspection of a PDF for
  pictures and hidden parts (`pdfSourceFlags` of `packages/shared`) is not part of this package; it runs in the calling
  service without an independent overall time or memory limit.
- *Job folder.* A launch that starts makes one folder `pm-pdf-*` (mode 0700) in the system's temporary folder,
  holding the document and the channel file, and attempts to remove it when the launch ends, whatever the outcome; a
  removal that fails is passed over and the outcome stands. A caller that is ended during a launch does not reach the
  removal.

## Layout

    packages/converter/
      vendor/pdfjs/   pdf.worker.mjs, pdf.mjs        two files of pdfjs-dist 6.5.438, modified (variant C+S16); the
                                                     changes are listed in each file's change notice and marked
                      CUT-SPEC.json                  the cut specification
                      LICENSE, LICENSE_BROTLI        licence texts of pdf.js and of its Brotli decoder
                      cmaps/                         168 unmodified character maps and their LICENSE
                      RUNTIME-MANIFEST.json, PROVENANCE.json   generated (below)
      src/pdf/        extract.ts                     the parent (public entry `./pdf`)
                      launch.ts                      the parent's internal launch of one child
                      child.mjs                      the child: one document per process
                      cmap-factory.mjs               serves only the 168 vendored maps, each checked by size and SHA-256
                      flate-stream.mjs, flate-limits.mjs   the Flate wrapper over fflate 0.8.3 and its limits
                      pdfjs-bindings.mjs, bidi-types.mjs, fallback-metrics.mjs, runtime-shims.mjs, result-channel.mjs
                      vendored-pins.mjs              generated (below)
      src/channel/    launch.ts, decide.mjs, frame.mjs   the launch of one child, its outcome, the result frame
      src/office/     extract.ts                     the parent (public entry `./office`)
                      child.mjs, csv.mjs, payload.mjs, limits.mjs   the child, the CSV reader, the result, the limits
                      pins.mjs                       generated by `tools/office-pins.mjs`
      types/          pdf.d.ts, office.d.ts          the declarations of the two entries
      tools/licenses/ pdfjs-cut.mjs                  the cut tool: runtime-manifest, provenance, pins, verify
                      gen-bidi-types.mjs             generates bidi-types.mjs from the Unicode Character Database 15.1.0

Nothing else goes into `vendor/pdfjs/`. `fflate` is never copied into the package; it is installed from the lock at the
workspace root (`node_modules/fflate/`, hoisted linker).

## The office entry

`extractOffice` of `@memory/converter/office` is called by the workers service for the `converted` stage of a CSV whose
stored route is `office_text` (`packages/workers/src/jobs/convert-office-reader.ts`), with a time limit of 120 s and a
result limit of 8 MiB. The caller decodes the file to UTF-8 and bounds its size, 4 MiB in the service. Only `csv` has
a reader: `docx` and `pptx` are a `RangeError` before a child starts. A success gives the table: its names and its
numbered records. A failure gives `code` and, when the reader refused the document or the result is over its limit,
`limit`. The child runs with the permissions of the PDF child, a heap of 192 MiB of old space and 16 MiB of
semi-space, and a job folder `pm-office-*`. The limits stand in `src/office/limits.mjs`, the codes in
`types/office.d.ts`. After a change of a module of the child (`src/office/*.mjs`, `src/channel/frame.mjs`) or of the
installed `fflate` run `node tools/office-pins.mjs` in the package; `--check` compares without writing.

## Generation and verification

Two generated records depend on the lock: `RUNTIME-MANIFEST.json` records the `fflate` declaration of this package's
`package.json`, its importer entry and its integrity in `pnpm-lock.yaml` (by name and exact value, not by line) and the
installed `fflate` files, and `vendored-pins.mjs` pins the manifest. `PROVENANCE.json` does not depend on the lock.
Each command refuses to overwrite its output. After `pnpm install`, when the lock or the installed `fflate` has
changed, delete only those two files and regenerate them, from the workspace root:

    T=packages/converter/tools/licenses/pdfjs-cut.mjs; P=packages/converter
    node "$T" runtime-manifest --spec $P/vendor/pdfjs/CUT-SPEC.json --root $P --workspace . --version 1 \
      --out $P/vendor/pdfjs/RUNTIME-MANIFEST.json
    node "$T" pins --root $P --variant C+S16 --out $P/src/pdf/vendored-pins.mjs
    node "$T" verify --root $P --workspace . --mode release

`PROVENANCE.json` is regenerated only from the registry archive
(`https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-6.5.438.tgz`, SHA-256
`7461aefcd27c4ef0dd76f9ca5760f09466eb6b3f934432670c12132e7b3d6faa`) and its unpacked `package` folder; the command
rebuilds both cut files from them and writes the record only if they equal the shipped bytes. The pins cite the
record, so they are deleted and regenerated after it with the `pins` command above:

    node "$T" provenance --root $P --variant C+S16 --archive <dir>/pdfjs-dist-6.5.438.tgz --pristine <dir>/package \
      --out $P/vendor/pdfjs/PROVENANCE.json

Every command ends with a last line `PASS` (exit 0), `REFUSED <check>: <detail>` (exit 2) or `ERROR` (exit 1).
`bidi-types.mjs` is checked with:

    node $P/tools/licenses/gen-bidi-types.mjs --check $P/src/pdf/bidi-types.mjs --input <UnicodeData.txt> \
      --license <licence>

`verify` refuses any changed byte of the two shipped files, of every licence text and map, of the specification, the
manifest, the provenance record, of the five runtime modules and of the shims, and an extra file in `vendor/pdfjs/`.
For the files of `vendor/pdfjs/` (the generated records included), the five runtime modules and the shims it also
refuses a symbolic link or more than one hard link. The generated pins (`vendored-pins.mjs`) are checked differently:
their bytes must equal, as a whole, the text that `pins` generates from the specification, the manifest (with its
version), the provenance record and the shims as `verify` has checked them; the single-link rule is not applied to
them. The two `fflate` files resolved from the workspace's `node_modules` must be regular files (no symbolic link,
every directory of the path a real directory); hard links into pnpm's store are accepted and their size and SHA-256
decide. The manifest's format is 3; the tool refuses any other.

Verification looks separately for a whole copy of the pinned `fflate` entry: a regular file of the package, outside the
package's top-level `node_modules`, with the entry's size and SHA-256 is refused. Its last traversal goes through the
whole package, tests and the package's own `node_modules` included, and refuses a file whose size and SHA-256 are those
of a pristine build or of another variant's worker (the main file is the same in every variant and is not looked for).
None of this shows that no dependency code was copied in another form.

The files outside the start-up check are named below.

`verify` in release mode (`node "$T" verify --root $P --workspace . --mode release`, from the workspace root as above)
checks the vendored code and must print the summary line
`verify: variant C+S16; specification <hex>; runtime manifest v1`.

## The child

The parent starts `process.execPath` with an empty environment, the workspace root as working directory, stdin
ignored, stdout and stderr piped, and a fresh channel file in a 0700 job folder as descriptor 3:

    node --permission \
         --allow-fs-read=<abs>/packages/converter/ \
         --allow-fs-read=<abs>/node_modules/fflate/ \
         --allow-fs-read=<abs job folder>/ \
         --disallow-code-generation-from-strings \
         --max-old-space-size=384 --max-semi-space-size=16 \
         --unhandled-rejections=strict \
         packages/converter/src/pdf/child.mjs <document path> <result limit in bytes> <deadline in milliseconds>

The three arguments: the document's path in the job folder; the result limit, a decimal integer of at least 4 096 and
at most fifteen digits; the deadline, a decimal integer of milliseconds from 1 to 2 147 483 647, counted from the start
of the child's process. Both numbers are validated before anything is read; an invalid one is a start-up failure. The
permission model is the one the Node.js documentation describes: it keeps code from reaching what was not granted, and
it is not a boundary against code that takes control of the process.

`engines.node` is `>=22.13.0`, the release from which the Node.js permission model is stable. That is a lower bound, not
a statement of what was tried: the child was tried on Node.js 22.23.2 (Linux, arm64) and 22.23.5 (macOS).

**Exit codes.** 0: a result frame was written and the process ended by itself. 80: start-up failed, empty channel.
81: the Flate wrapper's resource stop in the document phase (one failure frame), or a result over its limit (empty
channel). 82: console activity after the collector closed. 83: a rejection that became unhandled. 84: the child's
deadline, empty channel. *The start-up exception:* once the deadline argument has been read as valid, every exit of
start-up that would give 80 gives 84 when the deadline has passed - the failure handler of start-up, the wrapper's
failure handler before the document phase, and the collector's own exit when the start-up calls differ from the
expected ones. The first terminal operation stands: a deadline timer that fires after another exit began does nothing.

Start-up, in this order: the console collector and the one exception listener; the arguments (validated before
anything is read; the deadline timer is armed when the deadline is read); the start-up check (the pins, then the
specification, the provenance record, the shims and the runtime manifest against them; the manifest's release version,
an integer of at least 1, and the specification sum it cites against the pins; every module of the manifest and both
`fflate` files, the two shipped files against the specification, and that `fflate` resolves from the wrapper's folder
to the manifest's entry); the shims; the wrapper with its failure handler, its pure self-test and the status
`{ bound: false, untouched: true }`; the worker, whose import line binds the wrapper, then the class self-test and the
status `{ bound: true, untouched: true }`; the main file; the collector's check of the start-up calls; the deadline,
checked once more.

A failure of start-up - of any of these steps, or the wrapper's failure handler called before the collector has
accepted the start-up calls - is terminal: exactly one exit, 80 (or 84, by the start-up exception), with an empty
channel, and nothing of start-up runs after it. A successful start-up calls no exit: in the same turn in which the
collector accepts the start-up calls it hands over to the document phase, and from then on the failure handler takes
the document-phase path. Start-up and the document phase share one exit record. Every exit - a start-up failure, the
failure handler in either phase, a result over its limit, the deadline - is its terminal operation: from its first
step no other operation starts and a second exit does nothing; it writes the one failure frame (the failure handler in
the document phase only), records the exit, then calls the exit, so nothing is written after an exit is recorded.
Every operation on a replaceable dependency - looking up a member, computing the inputs of a call, the call, an
assignment, reading keys or a descriptor - goes through the record one operation at a time, with the exit checked
immediately before and after it, and where an awaited answer resumes the flow. On a course with no exit the child does
with each answer exactly what the flow does and nothing more: it reads the loading task's `promise` once and awaits
that value, awaits each answer it awaits once, and hands over no answer when it is returned. Work a dependency has
started that the flow will not await is handed over from the start of the terminal operation on, which begins before
the exit is recorded: the answer of the failure frame's writer, which the flow discards, is handed over as it is
returned, before the exit is recorded; a promise the flow keeps without awaiting is handed over once the exit is
recorded, and so is the exit's answer, which the flow discards, as it is returned; and a promise returned after the
exit was recorded is handed over as it is returned - the loading promise of a task that `getDocument()` returned after
an exit recorded inside it included, read as an ordinary member inside that operation. A promise handed over gets a
handler for either outcome that records nothing, so a rejection from then on is accounted for; an answer the flow
awaits has that await as its handler. Until the exit is recorded, a kept promise has no handler of the child's.
Nothing of the child's own is started after the exit (see the dependency contract below). The answers the payload
builders read (the page's text content, errors, counts) are taken over through these reads first. An exception raised
after an exit was recorded - a dependency that calls the failure handler and then fails - ends the flow at the exit
too. The document phase begins one macrotask after the hand-over and checks it first. So an exit which returns (a
test's replacement) ends the flow as the real exit ends the process. A successful document calls no exit: the child
closes the collector and the process ends by itself. A replaced collector may accept the start-up calls
asynchronously: any answer other than `true` is awaited as it is inside start-up's error boundary (a rejection is a
start-up failure), only a resolved `true` is success, and until it has come the failure handler still ends with 80 (or
84).

Then the document, page by page, with the early check of the result size after each page; quiescence (two consecutive
idle turns; an excessive wait is ended by the child's deadline, else by the parent's time limit); the deadline checked
and disarmed; and one result frame, written from the one serialisation whose size was checked. A rejection of the
whole document by pdf.js (its loading task rejects) is an ordinary outcome, not a fault: it produces a result frame
with the document rejected, which the parent reports as `encrypted`, `malformed_pdf` or `conversion_failed` according
to the error's name. A failure of a page's pdf.js operations rejects that page. Any other fault of the document phase -
one while building a page's part of the payload, a failed write of the result frame included - rejects the child's
main task and ends the child with exit 83, which the parent reports as `converter_crashed` whatever the channel holds
(the table above); the document task's destruction is still attempted. Only when the child ends otherwise, by a signal
for instance, does the channel decide: empty gives `converter_crashed`, a partly written frame
`converter_output_invalid`. A resource stop of the wrapper in the document phase writes one failure frame and exits 81.
A result over its limit exits 81 with an empty channel; a channel file above `48 + max(limit, 4096)` bytes is not read by the parent. Both give
`resource_limit`.

**Dependency contract of the child.** The guarantees above hold in full for dependencies within this contract: what the
child reads from (the injected dependencies, the collector, the modules, the loading task and what they answer) is not
a proxy, and what the child takes from it - a member's value, its own keys, a member's descriptor - comes with no
effect beyond the answer: each member it reads is a data property or an accessor without side effects. Module
namespace objects and arrays, read as the flow reads them (an export, an element, a length), are within it. Every
asynchronous answer is a native promise (`util.types.isPromise`) with the built-in prototype and no own `then` or
`constructor`. Within the contract, from the moment an exit is recorded the child starts no operation of its own, and
no rejection of an answer it was handed becomes unhandled. A rejection that happens before the exit is recorded is
outside that guarantee: a kept promise that rejects then may be reported as unhandled before the exit hands it over,
which the child's strict setting for unhandled rejections turns into a crash. The product's own operations whose
answers the flow keeps (`readDocument`, `getDocument`, `counts`, `writeResult`, `close`) answer synchronously and never
with a promise, so this cannot occur with them.
Outside the contract - a proxy, an accessor with side effects, a subclass of `Promise`, a native
promise with its own `then` or `constructor`, a thenable that is not a native promise - the child still ends with the
exit code and the frames that were recorded, and on a course with no exit its handling of such an object neither makes
`main()` reject nor skips the document task's destruction; what the object itself reads or calls, or causes to run,
after the exit is not prevented. The child enforces what costs nothing: it hands over only native promises, through the
built-in `then` taken before any dependency ran, so the hand-over never looks up a `then`; it does not detect proxies.
The product's own dependencies - its modules and the vendored pdf.js - are within the contract.

**A change of the child.** A change of `src/pdf/child.mjs` is to be reviewed against the dependency contract above
and the structural discipline of the flow: every operation on a dependency goes through one of the guarded helpers
that the comment of the exit record in `src/pdf/child.mjs` documents, one dependency operation between two exit checks.

**The boundary of the start-up check.** The start-up check detects a mismatch or damage, not a substitution by someone
who can write to the tree. Outside it are the child's entry file, the result channel, the generated pins, the map
factory and the parent.

**The boundary of the marks.** `marks.incomplete` comes from `fonts_failed` alone and `marks.degraded` from eleven
warning classes; not every font failure produces a warning. A cut Flate stream can end without a warning when the
decoder holds no unread input and the idle cap has not been reached. Text can then be missing without this stream
setting a mark.

## Tests

The package's test suites are not part of this repository, and its test script fails without them; see
[`CONTRIBUTING.md`](../../CONTRIBUTING.md).

**The two vendored files are generated, not edited.** `pdf.worker.mjs` and `pdf.mjs` are produced by the cut tool from
the published builds. For the pdf.js publisher's own code, the licence records reproduce only the notices that these
two files carry in their own bytes; that is enough only while the files are never edited by hand. (The inventories also
reproduce notices and credits of other components, taken from those components' own sources, such as the font-metrics
notices and the credits of the 2011 JPEG decoder; this paragraph does not concern them.) If they were ever edited by
hand, they would become an edited source, and the notices of the publisher's source modules at the release would have
to be compared with the records again.
