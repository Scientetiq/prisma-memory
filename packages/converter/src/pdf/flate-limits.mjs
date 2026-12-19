// SPDX-License-Identifier: LicenseRef-Prisma-Memory
// Prisma Memory: the limits of the Flate stream `flate-stream.mjs`. One frozen object; this module imports nothing.
// A context may be created with its own limits object of exactly this shape, with its own PUSH_SIZE (createFlateContext).
//   PUSH_SIZE                   bytes asked by one request to the inner stream, and so the most bytes of any one push
//                               to fflate's Inflate: 1 024
//   PUSH_MAX                    the largest permitted PUSH_SIZE, checked when flate-stream.mjs is evaluated: 8 192
//   IDLE_INPUT_CAP              input bytes pushed since the last push that gave output; when they reach this
//                               number (131 072) the stream stops asking for input and finishes decoding
//   FIRST_ALLOCATION_MIN, _MAX  the bounds (512 and 1 048 576) to which F, the base class's minBufferLength, is
//                               clamped when the output buffer is sized:
//                                 first capacity  min(max(F, R), C)
//                                 growth          min(max(2 x capacity, R), C)
//                               R = bufferLength + the bytes being appended, C = STREAM_PRODUCED_CEILING
//   *_CEILING                   bytes produced by one stream (64 MiB), bytes produced by one document (512 MiB),
//                               bytes allocated by one document (1 GiB); exactly the ceiling passes, one byte more
//                               stops decoding with terminal state T5, a resource stop. Allocated bytes are counted at the five points
//                               first_buffer, growth, exact_copy, image_copy and async_copy; the document allocated
//                               ceiling is a conservative bound
export const FLATE_LIMITS = Object.freeze({
  PUSH_SIZE: 1024,
  PUSH_MAX: 8192,
  IDLE_INPUT_CAP: 131072,
  FIRST_ALLOCATION_MIN: 512,
  FIRST_ALLOCATION_MAX: 1048576,
  STREAM_PRODUCED_CEILING: 67108864,
  DOCUMENT_PRODUCED_CEILING: 536870912,
  DOCUMENT_ALLOCATED_CEILING: 1073741824,
});
