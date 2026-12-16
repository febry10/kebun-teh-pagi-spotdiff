// differences.js — the hunt itself: which differences a level hides, whether a
// click lands on one, which are still unfound, and which one a hint should
// point at. Coordinates are panel space (560 x 540); the renderer converts
// screen clicks into this space before asking here.

/** A difference is found when the click lands inside its circle. */
export function hitDifference(level, x, y, foundIds) {
  for (const d of level.diffs) {
    if (foundIds.has(d.id)) continue;
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return d;
  }
  return null;
}

/** The differences of this level that are still unfound, in level order. */
export function unfoundDifferences(level, foundIds) {
  return level.diffs.filter((d) => !foundIds.has(d.id));
}

/** How many differences of this level are still unfound. */
export function remainingCount(level, foundIds) {
  return level.diffs.length - foundIds.size;
}

/**
 * Pick a difference for a hint: the unfound one the player has stared at
 * longest is unknowable, so prefer one whose circle is smallest — the
 * hardest to spot — and never the same one twice in a row when a choice
 * exists. Returns null when nothing is left to hint at.
 */
export function pickHint(level, foundIds, lastHintId) {
  const left = unfoundDifferences(level, foundIds);
  if (left.length === 0) return null;
  const sorted = [...left].sort((a, b) => a.r - b.r);
  const first = sorted.find((d) => d.id !== lastHintId);
  return first ?? sorted[0];
}

/** Score for a find: a base award plus a bonus for time still on the clock. */
export function findScore(secondsLeft, levelIndex) {
  const base = 100 + levelIndex * 25;
  const safeLeft = Number.isFinite(secondsLeft) ? Math.max(0, secondsLeft) : 0;
  return base + Math.round(safeLeft);
}

/** A wrong click costs a little score, never below zero. */
export const MISS_PENALTY = 25;

/** A hint costs score and is limited per level. */
export const HINT_PENALTY = 50;
