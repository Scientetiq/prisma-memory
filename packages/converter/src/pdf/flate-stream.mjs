// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Prisma Memory: the Flate stream of the converter's pdf.js worker. A thin class over the pinned fflate `Inflate`
// on the library's own `DecodeStream`, with the zlib header check of RFC 1950, resource contexts with a
// latch and a failure handler, and two self-tests with private sinks.
//
// Driver functions. The decoding steps are module functions that work on `this`. The stream class installs them
// as own fields, and the pure self-test installs them on plain driver objects, so one driver serves both without
// a second class. Every write the driver makes is to a `this.` field or into a store element.
//
// Storage. A backing store is created only by a context's `allocate(point, byteLength)` (the document context's
// allocator below holds the one product `new Uint8Array(byteLength)`), by `EMPTY`, and inside the two self-tests
// and their private allocators. Bytes move only by `set` into such a store and by `subarray` views.
import { Inflate, FlateErrorCode } from "fflate";
import { FLATE_LIMITS } from "./flate-limits.mjs";

// The one zero-length array of the module: the input of every end step and the pure driver's first buffer.
const EMPTY = new Uint8Array(0);
// Marks the objects this module made as contexts.
const CONTEXT_BRAND = Object.freeze({});
// The document context's failure handler, set once by installFailureHandler.
let failureHandler = null;
// The three dependencies captured by defineFlateStream, kept for the class self-test.
let boundDeps = null;

// The error thrown at a resource stop when no handler ends the process, and on every later use of a latched context.
export class FlateLimitError extends Error {
  constructor(latch) {
    super("Flate resource limit: " + latch.kind + " at " + latch.point);
    this.name = "FlateLimitError";
    this.latch = latch;
  }
}

function positiveInteger(value) {
  return Number.isInteger(value) && value >= 1;
}

// A frozen copy of a limits object in the shape of flate-limits.mjs, or an Error.
function checkLimits(limits) {
  if (limits === null || typeof limits !== "object") {
    throw Error("Flate limits: an object is required");
  }
  const copy = Object.freeze({
    PUSH_SIZE: limits.PUSH_SIZE,
    PUSH_MAX: limits.PUSH_MAX,
    IDLE_INPUT_CAP: limits.IDLE_INPUT_CAP,
    FIRST_ALLOCATION_MIN: limits.FIRST_ALLOCATION_MIN,
    FIRST_ALLOCATION_MAX: limits.FIRST_ALLOCATION_MAX,
    STREAM_PRODUCED_CEILING: limits.STREAM_PRODUCED_CEILING,
    DOCUMENT_PRODUCED_CEILING: limits.DOCUMENT_PRODUCED_CEILING,
    DOCUMENT_ALLOCATED_CEILING: limits.DOCUMENT_ALLOCATED_CEILING,
  });
  if (
    !positiveInteger(copy.PUSH_SIZE) ||
    !positiveInteger(copy.PUSH_MAX) ||
    !positiveInteger(copy.IDLE_INPUT_CAP) ||
    !positiveInteger(copy.FIRST_ALLOCATION_MIN) ||
    !positiveInteger(copy.FIRST_ALLOCATION_MAX) ||
    !positiveInteger(copy.STREAM_PRODUCED_CEILING) ||
    !positiveInteger(copy.DOCUMENT_PRODUCED_CEILING) ||
    !positiveInteger(copy.DOCUMENT_ALLOCATED_CEILING)
  ) {
    throw Error("Flate limits: every value must be a positive integer");
  }
  if (copy.PUSH_SIZE > copy.PUSH_MAX) {
    throw Error("Flate limits: PUSH_SIZE exceeds PUSH_MAX");
  }
  if (copy.FIRST_ALLOCATION_MIN > copy.FIRST_ALLOCATION_MAX) {
    throw Error("Flate limits: FIRST_ALLOCATION_MIN exceeds FIRST_ALLOCATION_MAX");
  }
  return copy;
}

// The document context's allocator: the module's one product allocation site.
function documentAllocate(point, byteLength) {
  return new Uint8Array(byteLength);
}

// One stream's entry in a context's readout (`state().streams`), a frozen record. Its keys:
//   ordinal                 the stream's place in construction order within its context
//   construction            max_length (the length hint given to the constructor, or null), min_buffer_length (the
//                           base class's), outcome: "pending", "ok", "header_failure" or "inner_exception"
//   inflater                "never" (no Inflate was created), "present" or "released"
//   pending_clear           true when no callback output is held outside a push and its commitment
//   pushes                  the stream's own push records, numbers only: length, final, outcome ("returned" or
//                           "threw") and output (the callback's length, or -1 when there was none)
//   pushed, idle            input bytes pushed in all, and since the last push that gave output
//   short_seen              true once the inner stream answered with fewer bytes than asked
//   produced                decoded bytes committed by this stream
//   terminal, reason        the terminal state (named at the stream class below) and its reason text
//   warned                  true once the one damage warning was given
//   idle_cap_reached        null, or the idle-cap event: input_offset (input bytes, the two header bytes included, at
//                           the cap), idle_bytes, short_seen, inner_end and end_state (the outcome of the end step
//                           that followed: TC, TT or T5)
//   inner_answer_refused    null, or requested, returned and input_offset of an answer longer than asked
//   resource_stop           null, or the kind and point of this stream's resource stop
//   largest_push            the largest push, in bytes; largest_callback: the largest callback output
//   buffer_length, capacity the visible bytes and the buffer's size; eof: the base class's end flag
//   queue                   zero or one transient `subarray` view of the not yet visible rest of the committed
//                           chunk; empty once it has drained, so a snapshot taken at
//                           the terminal transition or at a failed construction holds no view. Never the pending
//                           chunk or pushed input.
function describeStream(stream, ordinal) {
  const views = [];
  const head = stream.committed;
  if (head !== null) {
    views.push(head.subarray(stream.committedOffset));
  }
  let status = "never";
  if (stream.inflater !== null) {
    status = "present";
  } else if (stream.created) {
    status = "released";
  }
  const pushes = [];
  for (const record of stream.pushLog) {
    pushes.push(record);
  }
  let capEvent = null;
  if (stream.capAt >= 0) {
    capEvent = Object.freeze({
      input_offset: stream.capAt,
      idle_bytes: stream.context.limits.IDLE_INPUT_CAP,
      short_seen: stream.capShort,
      inner_end: "unknown",
      end_state: stream.capEnd,
    });
  }
  let refusedEvent = null;
  if (stream.refusedAt >= 0) {
    refusedEvent = Object.freeze({
      requested: stream.refusedAsked,
      returned: stream.refusedGot,
      input_offset: stream.refusedAt,
    });
  }
  let resourceStop = null;
  if (stream.stopKind !== "") {
    resourceStop = Object.freeze({ kind: stream.stopKind, point: stream.stopPoint });
  }
  return Object.freeze({
    ordinal,
    construction: Object.freeze({
      max_length: stream.maxLength,
      min_buffer_length: stream.minBufferLength,
      outcome: stream.construction,
    }),
    inflater: status,
    pending_clear: stream.pending === null,
    pushes: Object.freeze(pushes),
    pushed: stream.pushed,
    idle: stream.idle,
    short_seen: stream.shortSeen,
    produced: stream.produced,
    terminal: stream.terminal,
    reason: stream.reason,
    warned: stream.warned,
    idle_cap_reached: capEvent,
    inner_answer_refused: refusedEvent,
    resource_stop: resourceStop,
    largest_push: stream.largestPush,
    largest_callback: stream.maxCallback,
    buffer_length: stream.bufferLength,
    capacity: stream.buffer.byteLength,
    eof: stream.eof,
    queue: Object.freeze(views),
  });
}

// A context: counters, ceilings, the latch and, for the document context, the failure handler. Every allocation
// goes through the property `allocate`, looked up each time. Every context keeps one slot per stream whose
// construction was counted, in construction order, whatever its allocator: the live stream until its terminal
// transition or failed construction, then a frozen snapshot, taken again if a refused copy stops it later. A stream
// that stops at a resource limit before its terminal transition stays live, so its committed chunk remains observable.
function makeContext(limitsIn, allocateIn, isDocument) {
  const limits = checkLimits(limitsIn);
  let constructed = 0;
  let warned = 0;
  let produced = 0;
  let allocated = 0;
  let latch = null;
  let latchRequest = -1;
  let untouched = true;
  const slots = [];
  const context = {
    brand: CONTEXT_BRAND,
    limits,
    allocate: allocateIn,
    isLatched: () => latch !== null,
    isUntouched: () => untouched,
    refuse: () => {
      throw new FlateLimitError(latch);
    },
    // The first failing check sets the latch, a frozen record never overwritten: kind ("produced", "allocated" or
    // "allocation"), point (where it failed), and stream_produced, document_produced and document_allocated as they
    // stood before the failing charge.
    fail: (kind, point, streamProduced, request) => {
      if (latch === null) {
        latch = Object.freeze({
          kind,
          point,
          stream_produced: streamProduced,
          document_produced: produced,
          document_allocated: allocated,
        });
        latchRequest = request;
        untouched = false;
        if (isDocument && failureHandler !== null) {
          failureHandler(latch);
        }
      }
      throw new FlateLimitError(latch);
    },
    countConstructed: () => {
      constructed += 1;
      untouched = false;
    },
    countWarned: () => {
      warned += 1;
      untouched = false;
    },
    producedFits: (count) => produced + count <= limits.DOCUMENT_PRODUCED_CEILING,
    chargeProduced: (count) => {
      produced += count;
      untouched = false;
    },
    allocationFits: (byteLength) => allocated + byteLength <= limits.DOCUMENT_ALLOCATED_CEILING,
    countAllocation: (byteLength) => {
      allocated += byteLength;
      untouched = false;
    },
    register: (stream) => {
      const ordinal = slots.length;
      let live = stream;
      let snapshot = null;
      const slot = Object.freeze({
        read: () => (live !== null ? describeStream(live, ordinal) : snapshot),
        retire: () => {
          if (live !== null) {
            snapshot = describeStream(live, ordinal);
            live = null;
          }
        },
        // A resource stop after the terminal transition (a refused copy): the snapshot is taken again from the
        // stream, so the record and the stream's own fields agree after every latch.
        restate: (stream) => {
          if (live === null) {
            snapshot = describeStream(stream, ordinal);
          }
        },
      });
      slots.push(slot);
      return slot;
    },
    // The context's readout, a frozen record; reading changes nothing. Its keys: document (true for the document
    // context), untouched (nothing counted yet), bound and handler_installed (document context only), limits,
    // streams_constructed, streams_warned, document_produced and document_allocated (bytes), latch (null or the latch
    // record), latch_request (the size the failing check asked for; -1 when unset or not known) and streams (one
    // entry per counted construction, in construction order).
    state: () => {
      const streams = [];
      for (const slot of slots) {
        streams.push(slot.read());
      }
      return Object.freeze({
        document: isDocument,
        untouched,
        bound: isDocument && boundDeps !== null,
        handler_installed: isDocument && failureHandler !== null,
        limits,
        streams_constructed: constructed,
        streams_warned: warned,
        document_produced: produced,
        document_allocated: allocated,
        latch,
        latch_request: latchRequest,
        streams: Object.freeze(streams),
      });
    },
  };
  return context;
}

// Evaluated at import: validates the limits, PUSH_SIZE <= PUSH_MAX included.
const documentContext = makeContext(FLATE_LIMITS, documentAllocate, true);

function isContext(value) {
  return value !== null && typeof value === "object" && value.brand === CONTEXT_BRAND;
}

// The zlib header (RFC 1950): the empty string for an accepted header, otherwise what failed, in this order: a missing
// byte; a compression method other than 8; a header check that is not a multiple of 31; a preset dictionary.
function headerProblem(b0, b1) {
  if (b0 === -1 || b1 === -1) {
    return "missing header byte";
  }
  if ((b0 & 0x0f) !== 8) {
    return "compression method is not 8";
  }
  if (((b0 << 8) | b1) % 31 !== 0) {
    return "header check is not a multiple of 31";
  }
  if ((b1 & 0x20) !== 0) {
    return "preset dictionary";
  }
  return "";
}

// ---- The driver: module functions on `this` -------------------------------------------------------------------

// Reads the two header bytes. An exception of either read passes unchanged and the construction fails: no inner has
// its position put back and no retry of a construction is promised. A failed construction retires its slot.
function driverOpen() {
  const inner = this.stream;
  let b0 = -1;
  let b1 = -1;
  try {
    b0 = inner.getByte();
    b1 = inner.getByte();
  } catch (failure) {
    this.construction = "inner_exception";
    if (this.slot !== null) {
      this.slot.retire();
    }
    throw failure;
  }
  const problem = headerProblem(b0, b1);
  if (problem !== "") {
    this.construction = "header_failure";
    this.terminal = "T6";
    this.reason = problem;
    if (this.slot !== null) {
      this.slot.retire();
    }
  } else {
    this.construction = "ok";
  }
  return problem;
}

// readBlock: makes committed bytes visible, at most 65 536 per call, or ends the stream; returns without new output
// only with `eof` set.
function driverReadBlock() {
  const context = this.context;
  for (;;) {
    if (context.isLatched()) {
      context.refuse();
    }
    if (this.committed !== null) {
      this.flateAppend();
      return;
    }
    if (this.terminal !== "none") {
      this.flateFinish();
      return;
    }
    this.flateRequest();
  }
}

// One request to the inner stream, outside every guard, so an inner exception passes and changes nothing.
function driverRequest() {
  const limits = this.context.limits;
  const asked = Math.min(limits.PUSH_SIZE, limits.IDLE_INPUT_CAP - this.idle);
  const chunk = this.stream.getBytes(asked);
  const got = chunk.length;
  if (got > asked) {
    this.refusedAsked = asked;
    this.refusedGot = got;
    this.refusedAt = this.pushed + 2;
    this.terminal = "TR";
    this.reason = "inner contract";
    return;
  }
  if (got < asked) {
    this.shortSeen = true;
  }
  if (got === 0) {
    this.flateEnd();
    return;
  }
  if (this.inflater === null && !this.flateCreate()) {
    return;
  }
  this.flatePush(chunk);
}

// Creates the stream's one inflater. Its callback only stores its argument in `pending`.
function driverCreate() {
  let made = null;
  let threw = false;
  let failure = null;
  try {
    made = new Inflate((data) => {
      this.pending = data;
    });
  } catch (caught) {
    threw = true;
    failure = caught;
  }
  if (threw) {
    this.flateClassify(failure, false);
    return false;
  }
  this.inflater = made;
  this.created = true;
  return true;
}

// One non-final push of a whole accepted answer.
function driverPush(chunk) {
  const length = chunk.length;
  this.pending = null;
  let threw = false;
  let failure = null;
  try {
    this.inflater.push(chunk, false);
  } catch (caught) {
    threw = true;
    failure = caught;
  }
  if (threw) {
    this.pending = null;
    this.flateLog(length, false, "threw", -1);
    this.flateClassify(failure, false);
    return;
  }
  this.pushed += length;
  const out = this.pending;
  this.flateLog(length, false, "returned", out === null ? -1 : out.length);
  if (out !== null && out.length > 0) {
    this.idle = 0;
    this.flateCommit(out);
    return;
  }
  this.pending = null;
  this.idle += length;
  if (this.idle >= this.context.limits.IDLE_INPUT_CAP) {
    this.capAt = this.pushed + 2;
    this.capShort = this.shortSeen;
    this.flateEnd();
  }
}

// The end step: the one final push, only with an inflater; without one the stream is header-only.
function driverEnd() {
  if (this.inflater === null) {
    this.terminal = "TH";
    return;
  }
  this.pending = null;
  let threw = false;
  let failure = null;
  try {
    this.inflater.push(EMPTY, true);
  } catch (caught) {
    threw = true;
    failure = caught;
  }
  if (threw) {
    this.pending = null;
    this.flateLog(0, true, "threw", -1);
    this.flateClassify(failure, true);
    if (this.capAt >= 0 && this.capEnd === "") {
      this.capEnd = this.terminal;
    }
    return;
  }
  const out = this.pending;
  this.flateLog(0, true, "returned", out === null ? -1 : out.length);
  if (out !== null && out.length > 0) {
    this.flateCommit(out);
  } else {
    this.pending = null;
  }
  this.terminal = "TC";
  this.reason = this.capAt >= 0 ? "idle limit" : "";
  if (this.capAt >= 0 && this.capEnd === "") {
    this.capEnd = "TC";
  }
}

// Commitment of a callback chunk: both produced tests, then the charge and the queue; the charge cannot fail.
function driverCommit(out) {
  const context = this.context;
  const count = out.length;
  if (this.produced + count > context.limits.STREAM_PRODUCED_CEILING || !context.producedFits(count)) {
    this.pending = null;
    this.flateStop("produced", "produced_step", count);
  }
  this.produced += count;
  context.chargeProduced(count);
  this.committed = out;
  this.committedOffset = 0;
  this.pending = null;
}

// Makes at most 65 536 committed bytes visible: room first (test, allocate), then the two commits, which cannot fail.
function driverAppend() {
  const head = this.committed;
  const offset = this.committedOffset;
  const count = Math.min(65536, head.length - offset);
  const need = this.bufferLength + count;
  const capacity = this.buffer.byteLength;
  if (capacity < need) {
    const limits = this.context.limits;
    const ceiling = limits.STREAM_PRODUCED_CEILING;
    let size = 0;
    let point = "growth";
    if (this.hasBuffer) {
      size = Math.min(Math.max(2 * capacity, need), ceiling);
    } else {
      const first = Math.min(Math.max(this.minBufferLength, limits.FIRST_ALLOCATION_MIN), limits.FIRST_ALLOCATION_MAX);
      size = Math.min(Math.max(first, need), ceiling);
      point = "first_buffer";
    }
    const grown = this.flateAllocate(point, size);
    if (this.bufferLength > 0) {
      grown.set(this.buffer.subarray(0, this.bufferLength));
    }
    this.buffer = grown;
    this.hasBuffer = true;
  }
  this.buffer.set(head.subarray(offset, offset + count), this.bufferLength);
  this.bufferLength = need;
  if (offset + count === head.length) {
    this.committed = null;
    this.committedOffset = 0;
  } else {
    this.committedOffset = offset + count;
  }
}

// The terminal transition, from an empty queue: release, the one warning, `eof`, then the exact-sized copy.
function driverFinish() {
  this.inflater = null;
  this.pending = null;
  const state = this.terminal;
  if (
    !this.warned &&
    (state === "TD" || state === "TT" || state === "TR" || (state === "TC" && this.capAt >= 0))
  ) {
    this.warned = true;
    this.context.countWarned();
    this.warnTo("Flate stream damaged: " + this.reason);
  }
  this.eof = true;
  if (this.buffer.byteLength !== this.bufferLength) {
    const exact = this.flateAllocate("exact_copy", this.bufferLength);
    exact.set(this.buffer.subarray(0, this.bufferLength));
    this.buffer = exact;
  }
  if (this.slot !== null) {
    this.slot.retire();
  }
}

// One allocation at a named point: the allocated ceiling, then the context's allocator, then the count.
function driverAllocate(point, byteLength) {
  const context = this.context;
  if (context.isLatched()) {
    context.refuse();
  }
  if (!context.allocationFits(byteLength)) {
    this.flateStop("allocated", point, byteLength);
  }
  let store = null;
  let failed = false;
  try {
    store = context.allocate(point, byteLength);
  } catch {
    failed = true;
  }
  if (failed || !(store instanceof Uint8Array) || store.byteLength !== byteLength) {
    this.flateStop("allocation", point, byteLength);
  }
  context.countAllocation(byteLength);
  return store;
}

// Classification of an exception from `new Inflate(...)` or `push`, in order: a latched context or a
// FlateLimitError is rethrown unchanged; a RangeError is a resource stop; an Error whose own `code` is fflate's 1, 2
// or 3 is damage; own code 0 on the end step is truncation; anything else, an inherited `code` included, is damage
// `internal`.
function driverClassify(failure, endStep) {
  if (this.context.isLatched() || failure instanceof FlateLimitError) {
    throw failure;
  }
  if (failure instanceof RangeError) {
    this.flateStop("allocation", "inflater", -1);
  }
  let reason = "internal";
  if (failure instanceof Error && Object.hasOwn(failure, "code")) {
    const code = failure.code;
    if (code === FlateErrorCode.InvalidBlockType) {
      reason = "invalid block type";
    } else if (code === FlateErrorCode.InvalidLengthLiteral) {
      reason = "invalid code";
    } else if (code === FlateErrorCode.InvalidDistance) {
      reason = "invalid distance";
    } else if (code === FlateErrorCode.UnexpectedEOF && endStep) {
      this.terminal = "TT";
      this.reason = "truncated";
      return;
    }
  }
  this.terminal = "TD";
  this.reason = reason;
}

// A resource stop: release first, then T5, the latch, the handler and FlateLimitError. Every failed resource check
// (a ceiling or an allocation) is T5, whatever state came before it: an append after the end step (`first_buffer`,
// `growth`), the exact-sized copy (the over-capacity buffer, `eof` and any warning stand) and a hand-out copy. An
// `idle_cap_reached` event keeps the outcome of its own end step; a later T5 shows in the stream's terminal state
// only. A slot retired at the terminal transition takes its snapshot again here, before the latch, so `state()`
// shows the T5.
function driverStop(kind, point, request) {
  this.inflater = null;
  this.pending = null;
  this.terminal = "T5";
  this.reason = kind;
  if (this.capAt >= 0 && this.capEnd === "") {
    this.capEnd = "T5";
  }
  this.stopKind = kind;
  this.stopPoint = point;
  if (this.slot !== null) {
    this.slot.restate(this);
  }
  this.context.fail(kind, point, this.produced, request);
}

// The wrapper's own push records: numbers only, kept for contexts that keep per-stream records.
function driverLog(length, final, outcome, output) {
  if (length > this.largestPush) {
    this.largestPush = length;
  }
  if (output > this.maxCallback) {
    this.maxCallback = output;
  }
  if (this.slot !== null) {
    this.pushLog.push(Object.freeze({ length, final, outcome, output }));
  }
}

// ---- The stream class ------------------------------------------------------------------------------------------

function buildClass(deps, boundContext) {
  const DecodeStream = deps.DecodeStream;
  const FormatError = deps.FormatError;
  const warn = deps.warn;

  // The empty source: every empty result is `emptySource.makeSubStream(1, 0, dict)`, a library Stream over the
  // worker's own zero-length buffer.
  class FlateEmptySource extends DecodeStream {
    constructor() {
      super(0);
      this.eof = true;
    }

    readBlock() {
      this.eof = true;
    }
  }
  const emptySource = new FlateEmptySource();

  class FlateStream extends DecodeStream {
    isAsync = true;
    context = boundContext;
    warnTo = warn;
    slot = null;
    stream = null;
    dict = null;
    maxLength = null;
    construction = "pending";
    inflater = null;
    created = false;
    pending = null;
    committed = null;
    committedOffset = 0;
    idle = 0;
    pushed = 0;
    produced = 0;
    shortSeen = false;
    // The terminal state: "none" while decoding goes on, then one of
    //   TH  header only: the first request after the header was answered empty; no output, no warning
    //   TC  completed: the final push returned; every committed byte is kept; no warning, except after the idle cap
    //   TD  damaged: fflate reported invalid data or an internal failure; earlier output is kept, one warning
    //   TT  truncated: the input ended inside the data; earlier output is kept, one warning
    //   TR  refused answer: the inner stream answered with more bytes than asked; nothing of that answer is used,
    //       one warning "inner contract"
    //   T5  resource stop: a ceiling or an allocation failed; the latch is set, then the handler or FlateLimitError
    //   T6  header failure: the two header bytes failed the check; the constructor throws FormatError
    terminal = "none";
    reason = "";
    warned = false;
    hasBuffer = false;
    capAt = -1;
    capShort = false;
    capEnd = "";
    refusedAsked = -1;
    refusedGot = -1;
    refusedAt = -1;
    stopKind = "";
    stopPoint = "";
    largestPush = 0;
    maxCallback = 0;
    pushLog = [];
    flateOpen = driverOpen;
    readBlock = driverReadBlock;
    flateRequest = driverRequest;
    flateCreate = driverCreate;
    flatePush = driverPush;
    flateEnd = driverEnd;
    flateCommit = driverCommit;
    flateAppend = driverAppend;
    flateFinish = driverFinish;
    flateAllocate = driverAllocate;
    flateClassify = driverClassify;
    flateStop = driverStop;
    flateLog = driverLog;

    constructor(stream, maybeLength) {
      super(maybeLength);
      if (boundContext.isLatched()) {
        boundContext.refuse();
      }
      boundContext.countConstructed();
      this.slot = boundContext.register(this);
      this.stream = stream;
      this.maxLength = typeof maybeLength === "number" ? maybeLength : null;
      try {
        this.dict = stream.dict;
      } catch (failure) {
        this.construction = "inner_exception";
        this.slot.retire();
        throw failure;
      }
      const problem = this.flateOpen();
      if (problem !== "") {
        throw new FormatError("Invalid Flate stream header: " + problem);
      }
    }

    // Only decoding grows the buffer.
    ensureBuffer(requested) {
      return this.buffer;
    }

    makeSubStream(start, length, dict) {
      // A zero length from the start (0, undefined or null): the whole decoded data.
      if (length === 0 && (start === 0 || typeof start === "undefined" || start === null)) {
        while (!this.eof) {
          this.readBlock();
        }
        if (this.bufferLength === 0) {
          return emptySource.makeSubStream(1, 0, dict);
        }
        return super.makeSubStream(0, this.bufferLength, dict);
      }
      // The start: absent means 0; not finite gives an empty result; otherwise truncated toward zero.
      let from = 0;
      if (typeof start !== "undefined" && start !== null) {
        if (!Number.isFinite(start)) {
          return emptySource.makeSubStream(1, 0, dict);
        }
        from = Math.trunc(start);
      }
      // The length: undefined means to the end; not finite or negative after truncation gives an empty result.
      let toEnd = false;
      let count = 0;
      if (typeof length === "undefined") {
        toEnd = true;
      } else {
        if (!Number.isFinite(length)) {
          return emptySource.makeSubStream(1, 0, dict);
        }
        count = Math.trunc(length);
        if (count < 0) {
          return emptySource.makeSubStream(1, 0, dict);
        }
      }
      // The range is decoded only as far as its end.
      const end = from + count;
      if (toEnd) {
        while (!this.eof) {
          this.readBlock();
        }
      } else if (end > 0) {
        while (!this.eof && this.bufferLength < end) {
          this.readBlock();
        }
      }
      // The bounds: a negative start counts from 0, the end is cut at the decoded length; nothing left is empty.
      const low = Math.max(from, 0);
      const high = toEnd ? this.bufferLength : Math.min(end, this.bufferLength);
      if (high <= low) {
        return emptySource.makeSubStream(1, 0, dict);
      }
      return super.makeSubStream(low, high - low, dict);
    }

    clone() {
      const whole = super.clone();
      if (this.bufferLength === 0) {
        return emptySource.makeSubStream(1, 0, whole.dict);
      }
      return whole;
    }

    // Decodes as needed, makes the hand-out copy at `image_copy`, and only then advances `pos`. Synchronous, so a
    // latched context throws at the call.
    getImageData(length, decoderOptions) {
      if (boundContext.isLatched()) {
        boundContext.refuse();
      }
      const start = this.pos;
      let end = 0;
      if (length) {
        const wanted = start + length;
        while (!this.eof && this.bufferLength < wanted) {
          this.readBlock();
        }
        end = Math.min(wanted, this.bufferLength);
      } else {
        while (!this.eof) {
          this.readBlock();
        }
        end = this.bufferLength;
      }
      if (end < start) {
        end = start;
      }
      const copy = this.flateAllocate("image_copy", end - start);
      copy.set(this.buffer.subarray(start, end));
      this.pos = end;
      return copy;
    }

    // Decodes to the end without moving `pos` and resolves with a fresh exact-sized copy at `async_copy`, a
    // zero-length one for an empty result; never `null`.
    async asyncGetBytes() {
      if (boundContext.isLatched()) {
        boundContext.refuse();
      }
      while (!this.eof) {
        this.readBlock();
      }
      const length = this.bufferLength;
      const copy = this.flateAllocate("async_copy", length);
      copy.set(this.buffer.subarray(0, length));
      return copy;
    }
  }
  return FlateStream;
}

// ---- The product interface -------------------------------------------------------------------------------------

// The worker's binding line: binds the class to the document context and keeps the dependencies for the class
// self-test. A dependency that is not a function, or a second call, throws a TypeError.
export function defineFlateStream(deps) {
  if (boundDeps !== null) {
    throw TypeError("defineFlateStream: the Flate stream is already bound");
  }
  if (deps === null || typeof deps !== "object") {
    throw TypeError("defineFlateStream: an object of dependencies is required");
  }
  if (typeof deps.DecodeStream !== "function" || typeof deps.FormatError !== "function" || typeof deps.warn !== "function") {
    throw TypeError("defineFlateStream: DecodeStream, FormatError and warn must be functions");
  }
  const captured = Object.freeze({ DecodeStream: deps.DecodeStream, FormatError: deps.FormatError, warn: deps.warn });
  const FlateStream = buildClass(captured, documentContext);
  boundDeps = captured;
  return FlateStream;
}

// Sets the document context's failure handler, once; it is called synchronously with the frozen latch record.
export function installFailureHandler(handler) {
  if (typeof handler !== "function") {
    throw TypeError("installFailureHandler: the handler must be a function");
  }
  if (failureHandler !== null) {
    throw TypeError("installFailureHandler: a handler is already installed");
  }
  failureHandler = handler;
}

// Two lifecycle flags, nothing derived from document content, counters or limits.
export function documentContextStatus() {
  return Object.freeze({ bound: boundDeps !== null, untouched: documentContext.isUntouched() });
}

// A context of its own for class-level use: `limits` in the shape of flate-limits.mjs, and `options.allocate(point,
// byteLength)`, a seam for tests that the product does not use. The allocator must return a new Uint8Array of
// exactly `byteLength`, at offset 0 of its own non-resizable ArrayBuffer of the same size, or throw. Only the type
// and the length are checked; any other result or an exception is T5 `allocation`.
export function createFlateContext(limits, options) {
  if (options === null || typeof options !== "object" || typeof options.allocate !== "function") {
    throw Error("createFlateContext: options.allocate must be a function");
  }
  return makeContext(limits, options.allocate, false);
}

// A fresh class bound to the given context, never to the document context.
export function makeFlateClass(deps, context) {
  if (deps === null || typeof deps !== "object") {
    throw TypeError("makeFlateClass: an object of dependencies is required");
  }
  if (typeof deps.DecodeStream !== "function" || typeof deps.FormatError !== "function" || typeof deps.warn !== "function") {
    throw TypeError("makeFlateClass: DecodeStream, FormatError and warn must be functions");
  }
  if (!isContext(context) || context === documentContext) {
    throw TypeError("makeFlateClass: a context from createFlateContext is required");
  }
  const captured = Object.freeze({ DecodeStream: deps.DecodeStream, FormatError: deps.FormatError, warn: deps.warn });
  return buildClass(captured, context);
}

// A context's readout (counters, latch, lifecycle flags and per-stream records); null for anything that is not a
// context. Not exported and not used by the product.
function readContextState(context) {
  if (!isContext(context)) {
    return null;
  }
  return context.state();
}

// ---- Self-tests ------------------------------------------------------------------------------------------------

// The private source of the pure self-test: a byte array read from a position; `srcExtra` bytes more than asked.
function sourceGetByte() {
  const at = this.srcPos;
  if (at >= this.srcBytes.length) {
    return -1;
  }
  const one = this.srcBytes.subarray(at, at + 1);
  this.srcPos = at + 1;
  return one[0];
}

function sourceGetBytes(length) {
  const at = this.srcPos;
  const end = Math.min(at + length + this.srcExtra, this.srcBytes.length);
  this.srcPos = end;
  return this.srcBytes.subarray(at, end);
}

// A plain driver object with the stream's fields and the driver functions, without a library class.
function pureDriver(context, source, sink) {
  return {
    buffer: EMPTY,
    bufferLength: 0,
    eof: false,
    minBufferLength: 512,
    pos: 0,
    context,
    warnTo: sink,
    slot: null,
    stream: source,
    dict: null,
    maxLength: null,
    construction: "pending",
    inflater: null,
    created: false,
    pending: null,
    committed: null,
    committedOffset: 0,
    idle: 0,
    pushed: 0,
    produced: 0,
    shortSeen: false,
    terminal: "none",
    reason: "",
    warned: false,
    hasBuffer: false,
    capAt: -1,
    capShort: false,
    capEnd: "",
    refusedAsked: -1,
    refusedGot: -1,
    refusedAt: -1,
    stopKind: "",
    stopPoint: "",
    largestPush: 0,
    maxCallback: 0,
    pushLog: [],
    flateOpen: driverOpen,
    readBlock: driverReadBlock,
    flateRequest: driverRequest,
    flateCreate: driverCreate,
    flatePush: driverPush,
    flateEnd: driverEnd,
    flateCommit: driverCommit,
    flateAppend: driverAppend,
    flateFinish: driverFinish,
    flateAllocate: driverAllocate,
    flateClassify: driverClassify,
    flateStop: driverStop,
    flateLog: driverLog,
  };
}

// The self-tests' limits: the effective push size, push bound, idle cap and first-allocation bounds, with the
// self-tests' own ceilings, independent of the limits object the caller passes.
function selfTestLimits() {
  return Object.freeze({
    PUSH_SIZE: FLATE_LIMITS.PUSH_SIZE,
    PUSH_MAX: FLATE_LIMITS.PUSH_MAX,
    IDLE_INPUT_CAP: FLATE_LIMITS.IDLE_INPUT_CAP,
    FIRST_ALLOCATION_MIN: FLATE_LIMITS.FIRST_ALLOCATION_MIN,
    FIRST_ALLOCATION_MAX: FLATE_LIMITS.FIRST_ALLOCATION_MAX,
    STREAM_PRODUCED_CEILING: 4194304,
    DOCUMENT_PRODUCED_CEILING: 16777216,
    DOCUMENT_ALLOCATED_CEILING: 67108864,
  });
}

function sameBytes(got, gotLength, want) {
  if (gotLength !== want.length) {
    return false;
  }
  for (let i = 0; i < want.length; i += 1) {
    if (got[i] !== want[i]) {
      return false;
    }
  }
  return true;
}

function allBytesAre(got, gotLength, value) {
  for (let i = 0; i < gotLength; i += 1) {
    if (got[i] !== value) {
      return false;
    }
  }
  return true;
}

// True when `list` holds exactly one message from position `start` on, equal to `text`.
function oneMessageFrom(list, start, text) {
  let index = 0;
  let count = 0;
  let match = true;
  for (const message of list) {
    if (index >= start) {
      count += 1;
      if (message !== text) {
        match = false;
      }
    }
    index += 1;
  }
  return count === 1 && match;
}

// The driver over byte arrays, without library classes, in contexts of its own with private sinks.
export function runPureSelfTest() {
  const failures = [];
  const limits = selfTestLimits();
  const giving = (point, byteLength) => new Uint8Array(byteLength);
  const refusing = (point, byteLength) => {
    throw Error("Flate self-test: allocation refused");
  };
  const run = (bytes, extra, allocate) => {
    const messages = [];
    const context = makeContext(limits, allocate, false);
    const source = {
      srcBytes: bytes,
      srcPos: 0,
      srcExtra: extra,
      getByte: sourceGetByte,
      getBytes: sourceGetBytes,
    };
    const driver = pureDriver(context, source, (message) => {
      messages.push(message);
    });
    let error = null;
    let header = "";
    try {
      header = driver.flateOpen();
      if (header === "") {
        while (!driver.eof) {
          driver.readBlock();
        }
      }
    } catch (caught) {
      error = caught;
    }
    return { driver, messages, error, header };
  };
  const clean = (name, result) => {
    const ranDriver = result.driver;
    if (result.error !== null || result.header !== "") {
      failures.push(name + ": ended by an exception or a header failure");
      return false;
    }
    if (ranDriver.inflater !== null || ranDriver.pending !== null || ranDriver.committed !== null || !ranDriver.eof) {
      failures.push(name + ": state not released at the end");
      return false;
    }
    return true;
  };

  // Headers: exactly 66 pass, 32 of them with a window field of at most 7; the four checks in their order.
  let accepted = 0;
  let small = 0;
  for (let b0 = 0; b0 < 256; b0 += 1) {
    for (let b1 = 0; b1 < 256; b1 += 1) {
      if (headerProblem(b0, b1) === "") {
        accepted += 1;
        if (b0 >> 4 <= 7) {
          small += 1;
        }
      }
    }
  }
  if (accepted !== 66 || small !== 32) {
    failures.push("headers: " + accepted + " accepted, " + small + " with a window field of at most 7");
  }
  if (
    headerProblem(0x78, 0x01) !== "" ||
    headerProblem(0x78, 0x9c) !== "" ||
    headerProblem(-1, 0x01) !== "missing header byte" ||
    headerProblem(0x78, -1) !== "missing header byte" ||
    headerProblem(0x79, 0x00) !== "compression method is not 8" ||
    headerProblem(0x78, 0x00) !== "header check is not a multiple of 31" ||
    headerProblem(0x78, 0xbb) !== "preset dictionary"
  ) {
    failures.push("headers: a check or its order differs");
  }
  const badHeader = run(new Uint8Array([0x78, 0x00, 0x01]), 0, giving);
  if (badHeader.header !== "header check is not a multiple of 31" || badHeader.driver.created) {
    failures.push("header failure: not reported before any decoding");
  }

  // A stored block "abc".
  const stored = new Uint8Array([0x78, 0x01, 0x01, 0x03, 0x00, 0xfc, 0xff, 0x61, 0x62, 0x63]);
  const abc = new Uint8Array([0x61, 0x62, 0x63]);
  const storedRun = run(stored, 0, giving);
  if (clean("stored", storedRun)) {
    const ranDriver = storedRun.driver;
    if (!sameBytes(ranDriver.buffer, ranDriver.bufferLength, abc) || ranDriver.terminal !== "TC" || storedRun.messages.length !== 0) {
      failures.push("stored: output, state or messages differ");
    }
  }

  // A fixed-Huffman "A" with its Adler-32 value, which is not checked.
  const fixed = new Uint8Array([0x78, 0x9c, 0x73, 0x04, 0x00, 0x00, 0x42, 0x00, 0x42]);
  const letterA = new Uint8Array([0x41]);
  const fixedRun = run(fixed, 0, giving);
  if (clean("fixed", fixedRun)) {
    const ranDriver = fixedRun.driver;
    if (!sameBytes(ranDriver.buffer, ranDriver.bufferLength, letterA) || ranDriver.terminal !== "TC" || fixedRun.messages.length !== 0) {
      failures.push("fixed: output, state or messages differ");
    }
  }

  // A dynamic block: "A" and end-of-block with one-bit codes, one literal.
  const dynamic = new Uint8Array([
    0x78, 0x01, 0x05, 0xc1, 0x81, 0x00, 0x00, 0x00, 0x00, 0x00, 0x90, 0x36, 0xff, 0x53, 0x10,
  ]);
  const dynamicRun = run(dynamic, 0, giving);
  if (clean("dynamic", dynamicRun)) {
    const ranDriver = dynamicRun.driver;
    if (!sameBytes(ranDriver.buffer, ranDriver.bufferLength, letterA) || ranDriver.terminal !== "TC" || dynamicRun.messages.length !== 0) {
      failures.push("dynamic: output, state or messages differ");
    }
  }

  // A one-bit literal vector: 16 384 one-bit literals "A" (2 063 bytes); no push above PUSH_SIZE.
  const oneBit = new Uint8Array(2063);
  oneBit.set(new Uint8Array([0x78, 0x01, 0x05, 0xc1, 0x81, 0x00, 0x00, 0x00, 0x00, 0x00, 0x90, 0x36, 0xff, 0x53]), 0);
  oneBit[2062] = 0x08;
  const oneBitRun = run(oneBit, 0, giving);
  if (clean("one-bit literals", oneBitRun)) {
    const ranDriver = oneBitRun.driver;
    if (
      ranDriver.bufferLength !== 16384 ||
      !allBytesAre(ranDriver.buffer, ranDriver.bufferLength, 0x41) ||
      ranDriver.terminal !== "TC" ||
      ranDriver.largestPush > limits.PUSH_SIZE ||
      ranDriver.pushed !== 2061 ||
      oneBitRun.messages.length !== 0
    ) {
      failures.push("one-bit literals: output, pushes or messages differ");
    }
  }

  // A truncated stored block: exactly one message, reason "truncated".
  const truncated = new Uint8Array([0x78, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00]);
  const truncatedRun = run(truncated, 0, giving);
  if (clean("truncated", truncatedRun)) {
    const ranDriver = truncatedRun.driver;
    if (
      ranDriver.bufferLength !== 0 ||
      ranDriver.terminal !== "TT" ||
      !oneMessageFrom(truncatedRun.messages, 0, "Flate stream damaged: truncated")
    ) {
      failures.push("truncated: output, state or messages differ");
    }
  }

  // An invalid block type after a stored "A": exactly one message; at most the "A" survives.
  const badType = new Uint8Array([0x78, 0x01, 0x00, 0x01, 0x00, 0xfe, 0xff, 0x41, 0x07]);
  const badTypeRun = run(badType, 0, giving);
  if (clean("invalid block type", badTypeRun)) {
    const ranDriver = badTypeRun.driver;
    const kept = ranDriver.bufferLength === 0 || sameBytes(ranDriver.buffer, ranDriver.bufferLength, letterA);
    if (
      !kept ||
      ranDriver.terminal !== "TD" ||
      !oneMessageFrom(badTypeRun.messages, 0, "Flate stream damaged: invalid block type")
    ) {
      failures.push("invalid block type: output, state or messages differ");
    }
  }

  // A source answering one byte more than asked: refused, nothing pushed, exactly one message.
  const longer = new Uint8Array(limits.PUSH_SIZE + 3);
  longer[0] = 0x78;
  longer[1] = 0x01;
  const longerRun = run(longer, 1, giving);
  if (clean("inner contract", longerRun)) {
    const ranDriver = longerRun.driver;
    if (
      ranDriver.bufferLength !== 0 ||
      ranDriver.terminal !== "TR" ||
      ranDriver.created ||
      ranDriver.pushed !== 0 ||
      !oneMessageFrom(longerRun.messages, 0, "Flate stream damaged: inner contract")
    ) {
      failures.push("inner contract: output, state or messages differ");
    }
  }

  // The worst ratio: "A", then 1 000 matches of 258 at distance 1 (258 001 bytes); no callback above
  // 65 535 + 1 044 x (PUSH_SIZE + 6) bytes, the most one push can give.
  const worst = new Uint8Array(267);
  worst.set(
    new Uint8Array([0x78, 0x01, 0xed, 0xc1, 0x81, 0x00, 0x00, 0x00, 0x00, 0x80, 0x20, 0xb6, 0xfd, 0xa5, 0x16, 0xa9, 0x02]),
    0,
  );
  worst[266] = 0x18;
  const worstRun = run(worst, 0, giving);
  if (clean("worst ratio", worstRun)) {
    const ranDriver = worstRun.driver;
    const outputMax = 65535 + 1044 * (limits.PUSH_SIZE + 6);
    if (
      ranDriver.bufferLength !== 258001 ||
      !allBytesAre(ranDriver.buffer, ranDriver.bufferLength, 0x41) ||
      ranDriver.terminal !== "TC" ||
      ranDriver.maxCallback > outputMax ||
      worstRun.messages.length !== 0
    ) {
      failures.push("worst ratio: output, callbacks or messages differ");
    }
  }

  // A refusal at the first buffer by a private allocator, after the end step: T5, the latch, the queue kept, the
  // inflater released.
  const refusedRun = run(stored, 0, refusing);
  const latch = refusedRun.error instanceof FlateLimitError ? refusedRun.error.latch : null;
  const refusedDriver = refusedRun.driver;
  if (
    latch === null ||
    latch.kind !== "allocation" ||
    latch.point !== "first_buffer" ||
    latch.stream_produced !== 3 ||
    latch.document_produced !== 3 ||
    latch.document_allocated !== 0 ||
    refusedDriver.terminal !== "T5" ||
    refusedDriver.committed === null ||
    refusedDriver.committed.length - refusedDriver.committedOffset !== 3 ||
    refusedDriver.inflater !== null ||
    refusedDriver.pending !== null ||
    refusedDriver.bufferLength !== 0 ||
    refusedRun.messages.length !== 0
  ) {
    failures.push("refusal at the first buffer: latch or state differs");
  }

  return Object.freeze({ ok: failures.length === 0, failures: Object.freeze(failures) });
}

// A second class from the captured dependencies, on a context of its own with a private warn sink, over library
// Streams obtained through the fixed source.
export function runClassSelfTest() {
  if (boundDeps === null) {
    return Object.freeze({ ok: false, failures: Object.freeze(["unbound"]) });
  }
  const failures = [];
  const DecodeStream = boundDeps.DecodeStream;
  const FormatError = boundDeps.FormatError;
  const messages = [];
  const context = makeContext(selfTestLimits(), (point, byteLength) => new Uint8Array(byteLength), false);
  const TestStream = makeFlateClass(
    {
      DecodeStream,
      FormatError,
      warn: (message) => {
        messages.push(message);
      },
    },
    context,
  );

  // The fixed source: a finished DecodeStream over given bytes; makeSubStream gives a library Stream.
  class FlateFixedSource extends DecodeStream {
    constructor(bytes) {
      super(0);
      this.buffer = bytes;
      this.bufferLength = bytes.length;
      this.eof = true;
    }

    readBlock() {
      this.eof = true;
    }
  }
  const library = (bytes) => {
    const fixedSource = new FlateFixedSource(bytes);
    return fixedSource.makeSubStream(0, bytes.length);
  };

  const wholeAndBytewise = (name, input, want) => {
    try {
      const before = messages.length;
      const whole = new TestStream(library(input), input.length);
      const got = whole.getBytes();
      if (!sameBytes(got, got.length, want) || whole.inflater !== null || whole.pending !== null) {
        failures.push(name + ": whole read differs");
      }
      const single = new TestStream(library(input), input.length);
      let seen = 0;
      let match = true;
      for (;;) {
        const value = single.getByte();
        if (value === -1) {
          break;
        }
        if (seen >= want.length || value !== want[seen]) {
          match = false;
        }
        seen += 1;
      }
      if (!match || seen !== want.length || messages.length !== before) {
        failures.push(name + ": byte-wise read differs");
      }
    } catch {
      failures.push(name + ": threw");
    }
  };

  const letterA = new Uint8Array([0x41]);
  wholeAndBytewise(
    "stored",
    new Uint8Array([0x78, 0x01, 0x01, 0x03, 0x00, 0xfc, 0xff, 0x61, 0x62, 0x63]),
    new Uint8Array([0x61, 0x62, 0x63]),
  );
  wholeAndBytewise("fixed", new Uint8Array([0x78, 0x9c, 0x73, 0x04, 0x00, 0x00, 0x42, 0x00, 0x42]), letterA);
  wholeAndBytewise(
    "dynamic",
    new Uint8Array([0x78, 0x01, 0x05, 0xc1, 0x81, 0x00, 0x00, 0x00, 0x00, 0x00, 0x90, 0x36, 0xff, 0x53, 0x10]),
    letterA,
  );

  // makeSubStream, one case per normalisation rule, on a stored "0123456789". `mode` "none": nothing decoded;
  // "full": all ten bytes decoded; "any": not asserted.
  const digits = new Uint8Array([
    0x78, 0x01, 0x01, 0x0a, 0x00, 0xf5, 0xff, 0x30, 0x31, 0x32, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38, 0x39,
  ]);
  const decoded = digits.subarray(7, 17);
  const cases = [
    { start: -2, length: 1, from: 0, to: 0, mode: "any" },
    { start: -2, length: 2, from: 0, to: 0, mode: "any" },
    { start: -2, length: 5, from: 0, to: 3, mode: "any" },
    { start: 0, length: 0, from: 0, to: 10, mode: "full" },
    { start: void 0, length: 0, from: 0, to: 10, mode: "full" },
    { start: 5, length: 0, from: 0, to: 0, mode: "any" },
    { start: 3, length: void 0, from: 3, to: 10, mode: "full" },
    { start: 12, length: 3, from: 0, to: 0, mode: "full" },
    { start: 8, length: 5, from: 8, to: 10, mode: "full" },
    { start: 0 / 0, length: 3, from: 0, to: 0, mode: "none" },
    { start: 0, length: 0 / 0, from: 0, to: 0, mode: "none" },
    { start: 0, length: null, from: 0, to: 0, mode: "none" },
    { start: 1 / 0, length: 1, from: 0, to: 0, mode: "none" },
    { start: 2, length: -1, from: 0, to: 0, mode: "none" },
    { start: 2.7, length: 3, from: 2, to: 5, mode: "any" },
  ];
  let caseNumber = 0;
  for (const c of cases) {
    caseNumber += 1;
    try {
      const caseStream = new TestStream(library(digits), digits.length);
      const result = caseStream.makeSubStream(c.start, c.length);
      const got = result.getBytes();
      const want = decoded.subarray(c.from, c.to);
      let stateOk = true;
      if (c.mode === "none" && (caseStream.bufferLength !== 0 || caseStream.created)) {
        stateOk = false;
      }
      if (c.mode === "full" && caseStream.bufferLength !== 10) {
        stateOk = false;
      }
      if (!sameBytes(got, got.length, want) || !stateOk) {
        failures.push("makeSubStream case " + caseNumber + ": result differs");
      }
    } catch {
      failures.push("makeSubStream case " + caseNumber + ": threw");
    }
  }

  // One damaged vector, asserted exactly: a truncated stored block.
  try {
    const before = messages.length;
    const damaged = new TestStream(library(new Uint8Array([0x78, 0x01, 0x01, 0x01, 0x00, 0x00, 0x00])), 7);
    const got = damaged.getBytes();
    if (
      got.length !== 0 ||
      !damaged.eof ||
      damaged.inflater !== null ||
      !oneMessageFrom(messages, before, "Flate stream damaged: truncated")
    ) {
      failures.push("truncated: output or messages differ");
    }
  } catch {
    failures.push("truncated: threw");
  }

  // A header failure is the captured FormatError.
  let headerError = null;
  try {
    const refused = new TestStream(library(new Uint8Array([0x78, 0x00, 0x00])), 3);
    headerError = refused;
  } catch (caught) {
    headerError = caught;
  }
  if (!(headerError instanceof FormatError)) {
    failures.push("header failure: not a FormatError");
  }

  return Object.freeze({ ok: failures.length === 0, failures: Object.freeze(failures) });
}
