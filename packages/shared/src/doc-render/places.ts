// The passages of a rendered document: the sizes the chunker is given for it, and what it can return at most.

/** The least size of a passage, in tokens: the lines that name a row leave room for its text at this size. */
const FLOOR = 60;

/** The passage sizes of a setting less the tokens of the title line, none of them under the floor. */
export function officePassageSizes(cfg: { target: number; maximum: number; minimum: number }, reserve: number):
  { target: number; maximum: number; minimum: number } {
  const maximum = Math.max(FLOOR, cfg.minimum, cfg.maximum - reserve);
  const target = Math.min(Math.max(FLOOR, cfg.target), maximum);
  const minimum = Math.min(Math.max(FLOOR, cfg.minimum), target);
  return { target, maximum, minimum };
}

/**
 * The most passages, and the most code points in all of them, for a rendered text of so many code points cut at the
 * sizes above. More of either is a fault of the program, not of the document.
 */
export function officePassageBounds(codePoints: number): { passages: number; codePoints: number } {
  return { passages: Math.ceil(codePoints / 16) + 16, codePoints: 6 * codePoints + 4_096 };
}
