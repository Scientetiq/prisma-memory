// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Part of Prisma Memory. The runtime shims the cut worker needs on Node.js 22, written from the specification texts only:
//   1 Promise.try (ECMA-262 2025, 27.2.4.8); 2 and 3 Map/WeakMap getOrInsertComputed and getOrInsert (the "Upsert" proposal);
//   4 Uint8Array.prototype.toHex (the "Uint8Array to/from base64 and hex" proposal); 5 Math.sumPrecise (the "Math.sumPrecise"
//   proposal); 6 DOMMatrix, restricted to what the worker uses (Geometry Interfaces Level 1: constructor without argument,
//   scaleSelf(sx, sy), translateSelf(tx, ty)).
// Importing this module installs each shim only where `typeof` the built-in is not "function", as a non-enumerable, writable,
// configurable property with the standard's name and length. No built-in prototype is frozen, sealed or made non-extensible.
// confineRuntime() deletes DecompressionStream; only the extraction child's entry module calls it.

const { apply, construct, defineProperty, getOwnPropertyDescriptor, getPrototypeOf } = Reflect;
const ObjectIs = Object.is;
const SymbolIterator = Symbol.iterator;
const SymbolKeyFor = Symbol.keyFor;
const TypeErrorCtor = TypeError;
const RangeErrorCtor = RangeError;
const BigIntCtor = BigInt;
const NumberCtor = Number;

const MapProto = Map.prototype;
const mapHas = MapProto.has, mapGet = MapProto.get, mapSet = MapProto.set;
const WeakMapProto = WeakMap.prototype;
const weakHas = WeakMapProto.has, weakGet = WeakMapProto.get, weakSet = WeakMapProto.set;
const TypedArrayProto = getPrototypeOf(Uint8Array.prototype);
const typedArrayTag = getOwnPropertyDescriptor(TypedArrayProto, Symbol.toStringTag).get;
const typedArrayLength = getOwnPropertyDescriptor(TypedArrayProto, "length").get;
const typedArrayAt = TypedArrayProto.at;

function install(target, name, value) {
  if (typeof target[name] === "function") return false;
  defineProperty(target, name, { value, writable: true, enumerable: false, configurable: true });
  return true;
}

function isCallable(v) {
  return typeof v === "function";
}

function isObject(v) {
  return (typeof v === "object" && v !== null) || typeof v === "function";
}

function isConstructor(v) {
  if (!isCallable(v)) return false;
  try {
    construct(String, [], v); // succeeds only if v has [[Construct]]; v itself is not called
    return true;
  } catch {
    return false;
  }
}

// --- Shim 1: Promise.try ---------------------------------------------------------------------------------------------

function newPromiseCapability(C) {
  if (!isConstructor(C)) throw new TypeErrorCtor("Promise.try: the this value is not a constructor");
  let resolve, reject;
  const executor = (res, rej) => {
    if (resolve !== undefined) throw new TypeErrorCtor("Promise.try: resolve already set");
    if (reject !== undefined) throw new TypeErrorCtor("Promise.try: reject already set");
    resolve = res;
    reject = rej;
  };
  const promise = construct(C, [executor]);
  if (!isCallable(resolve)) throw new TypeErrorCtor("Promise.try: resolve is not callable");
  if (!isCallable(reject)) throw new TypeErrorCtor("Promise.try: reject is not callable");
  return { promise, resolve, reject };
}

const promiseTry = {
  try(callback, ...args) {
    const C = this;
    if (!isObject(C)) throw new TypeErrorCtor("Promise.try: the this value is not an object");
    const capability = newPromiseCapability(C);
    let status, value;
    try {
      value = apply(callback, undefined, args);
      status = "normal";
    } catch (e) {
      value = e;
      status = "throw";
    }
    if (status === "throw") apply(capability.reject, undefined, [value]);
    else apply(capability.resolve, undefined, [value]);
    return capability.promise;
  },
}.try;

// --- Shims 2 and 3: getOrInsertComputed and getOrInsert on Map and WeakMap -------------------------------------------

function canonicalizeKeyedCollectionKey(key) {
  return ObjectIs(key, -0) ? 0 : key;
}

function canBeHeldWeakly(v) {
  if (isObject(v)) return true;
  return typeof v === "symbol" && SymbolKeyFor(v) === undefined;
}

const mapMethods = {
  getOrInsert(key, value) {
    const M = this;
    apply(mapHas, M, [undefined]); // RequireInternalSlot(M, [[MapData]]): throws TypeError if M is not a Map
    key = canonicalizeKeyedCollectionKey(key);
    if (apply(mapHas, M, [key])) return apply(mapGet, M, [key]);
    apply(mapSet, M, [key, value]);
    return value;
  },
  getOrInsertComputed(key, callback) {
    const M = this;
    apply(mapHas, M, [undefined]);
    if (!isCallable(callback)) throw new TypeErrorCtor("getOrInsertComputed: the callback is not callable");
    key = canonicalizeKeyedCollectionKey(key);
    if (apply(mapHas, M, [key])) return apply(mapGet, M, [key]);
    const value = apply(callback, undefined, [key]);
    // The Map may have been modified by the callback: set replaces an existing entry in place or appends a new one.
    apply(mapSet, M, [key, value]);
    return value;
  },
};

const weakMapMethods = {
  getOrInsert(key, value) {
    const M = this;
    apply(weakHas, M, [undefined]); // RequireInternalSlot(M, [[WeakMapData]])
    if (!canBeHeldWeakly(key)) throw new TypeErrorCtor("getOrInsert: the key cannot be held weakly");
    if (apply(weakHas, M, [key])) return apply(weakGet, M, [key]);
    apply(weakSet, M, [key, value]);
    return value;
  },
  getOrInsertComputed(key, callback) {
    const M = this;
    apply(weakHas, M, [undefined]);
    if (!canBeHeldWeakly(key)) throw new TypeErrorCtor("getOrInsertComputed: the key cannot be held weakly");
    if (!isCallable(callback)) throw new TypeErrorCtor("getOrInsertComputed: the callback is not callable");
    if (apply(weakHas, M, [key])) return apply(weakGet, M, [key]);
    const value = apply(callback, undefined, [key]);
    apply(weakSet, M, [key, value]);
    return value;
  },
};

// --- Shim 4: Uint8Array.prototype.toHex -------------------------------------------------------------------------------

const HEX = [];
for (let b = 0; b < 256; b++) HEX.push((b < 16 ? "0" : "") + b.toString(16));

const toHex = {
  toHex() {
    const O = this;
    // ValidateUint8Array: [[TypedArrayName]] must be "Uint8Array" (the tag getter returns undefined for a non-typed-array).
    if (apply(typedArrayTag, O, []) !== "Uint8Array") throw new TypeErrorCtor("toHex: the this value is not a Uint8Array");
    // GetUint8ArrayBytes: a detached or out-of-bounds view throws (ValidateTypedArray inside %TypedArray%.prototype.at).
    apply(typedArrayAt, O, [0]);
    const len = apply(typedArrayLength, O, []);
    let out = "";
    for (let i = 0; i < len; i++) out += HEX[O[i]];
    return out;
  },
}.toHex;

// --- Shim 5: Math.sumPrecise ------------------------------------------------------------------------------------------

const f64 = new Float64Array(1);
const u32 = new Uint32Array(f64.buffer);
const LITTLE = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
const TWO_POW_52 = 2n ** 52n;

/** A finite, non-zero double as an exact integer multiple of 2^-1074. */
function scaledBigInt(x) {
  f64[0] = x;
  const hi = u32[LITTLE ? 1 : 0], lo = u32[LITTLE ? 0 : 1];
  const negative = hi >>> 31 === 1;
  const exponent = (hi >>> 20) & 0x7ff;
  let mantissa = (BigIntCtor(hi & 0xfffff) << 32n) | BigIntCtor(lo);
  if (exponent !== 0) mantissa = (mantissa + TWO_POW_52) << BigIntCtor(exponent - 1);
  return negative ? -mantissa : mantissa;
}

function bitLength(n) {
  return n.toString(2).length;
}

/** The exact value s * 2^-1074 rounded once to the nearest double, ties to even; overflow gives an infinity. */
function roundScaled(s) {
  if (s === 0n) return 0;
  const negative = s < 0n;
  let a = negative ? -s : s;
  let result;
  const len = bitLength(a);
  if (len <= 53) {
    result = NumberCtor(a) * 2 ** -1074;
  } else {
    let shift = len - 53;
    let q = a >> BigIntCtor(shift);
    const rem = a - (q << BigIntCtor(shift));
    const half = 1n << BigIntCtor(shift - 1);
    if (rem > half || (rem === half && (q & 1n) === 1n)) q += 1n;
    if (q === 1n << 53n) {
      q >>= 1n;
      shift += 1;
    }
    const e = shift - 1074;
    result = e > 971 ? Infinity : NumberCtor(q) * 2 ** e;
  }
  return negative ? -result : result;
}

function iteratorClose(iterator, error) {
  try {
    const ret = iterator.return;
    if (ret !== undefined && ret !== null) apply(ret, iterator, []);
  } catch {
    // the original throw completion wins
  }
  throw error;
}

const sumPrecise = {
  sumPrecise(items) {
    if (items === null || items === undefined) throw new TypeErrorCtor("Math.sumPrecise: the argument is null or undefined");
    const method = items[SymbolIterator];
    if (!isCallable(method)) throw new TypeErrorCtor("Math.sumPrecise: the argument is not iterable");
    const iterator = apply(method, items, []);
    if (!isObject(iterator)) throw new TypeErrorCtor("Math.sumPrecise: the iterator is not an object");
    const next = iterator.next;
    let state = "minus-zero";
    let sum = 0n;
    let count = 0;
    for (;;) {
      const result = apply(next, iterator, []);
      if (!isObject(result)) throw new TypeErrorCtor("Math.sumPrecise: the iterator result is not an object");
      if (result.done) break;
      const n = result.value;
      count += 1;
      if (count >= 2 ** 53) iteratorClose(iterator, new RangeErrorCtor("Math.sumPrecise: too many values"));
      if (typeof n !== "number") iteratorClose(iterator, new TypeErrorCtor("Math.sumPrecise: a value is not a Number"));
      if (state !== "not-a-number") {
        if (n !== n) state = "not-a-number";
        else if (n === Infinity) state = state === "minus-infinity" ? "not-a-number" : "plus-infinity";
        else if (n === -Infinity) state = state === "plus-infinity" ? "not-a-number" : "minus-infinity";
        else if (!ObjectIs(n, -0) && (state === "minus-zero" || state === "finite")) {
          state = "finite";
          if (n !== 0) sum += scaledBigInt(n);
        }
      }
    }
    if (state === "not-a-number") return NaN;
    if (state === "plus-infinity") return Infinity;
    if (state === "minus-infinity") return -Infinity;
    if (state === "minus-zero") return -0;
    return roundScaled(sum);
  },
}.sumPrecise;

// --- Shim 6: DOMMatrix, restricted ------------------------------------------------------------------------------------

class DOMMatrix {
  constructor() {
    if (arguments.length !== 0) throw new TypeErrorCtor("DOMMatrix: this build accepts no constructor argument");
    this.a = 1;
    this.b = 0;
    this.c = 0;
    this.d = 1;
    this.e = 0;
    this.f = 0;
  }

  // Post-multiplies a translation: [a c e; b d f] . [1 0 tx; 0 1 ty].
  translateSelf(tx, ty) {
    if (arguments.length !== 2 || typeof tx !== "number" || typeof ty !== "number") {
      throw new TypeErrorCtor("DOMMatrix.translateSelf: this build accepts exactly two numbers");
    }
    const { a, b, c, d, e, f } = this;
    this.e = a * tx + c * ty + e;
    this.f = b * tx + d * ty + f;
    return this;
  }

  // Post-multiplies a scale about the origin (0, 0): translate by (0, 0), scale, translate by (-0, -0).
  scaleSelf(sx, sy) {
    if (arguments.length !== 2 || typeof sx !== "number" || typeof sy !== "number") {
      throw new TypeErrorCtor("DOMMatrix.scaleSelf: this build accepts exactly two numbers");
    }
    this.translateSelf(0, 0);
    this.a *= sx;
    this.b *= sx;
    this.c *= sy;
    this.d *= sy;
    this.translateSelf(-0, -0);
    return this;
  }
}

// --- Installation ------------------------------------------------------------------------------------------------------

install(Promise, "try", promiseTry);
install(MapProto, "getOrInsertComputed", mapMethods.getOrInsertComputed);
install(MapProto, "getOrInsert", mapMethods.getOrInsert);
install(WeakMapProto, "getOrInsertComputed", weakMapMethods.getOrInsertComputed);
install(WeakMapProto, "getOrInsert", weakMapMethods.getOrInsert);
install(Uint8Array.prototype, "toHex", toHex);
install(Math, "sumPrecise", sumPrecise);
install(globalThis, "DOMMatrix", DOMMatrix);

/** Removes DecompressionStream, so that every Brotli stream takes the library's retained JavaScript decoder. */
function confineRuntime() {
  delete globalThis.DecompressionStream;
  if (typeof globalThis.DecompressionStream !== "undefined") {
    throw new TypeErrorCtor("confineRuntime: DecompressionStream could not be removed");
  }
}

export { confineRuntime };
