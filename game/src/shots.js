// shots.js — screenshot staging for the entry's own screenshots.
// The game honours a few URL parameters so a real render of the real game
// can be captured in the state the cover needs:
//   ?shot=title            the title card
//   ?shot=mid&found=3      mid-play on level 1 with the first 3 differences found
//   ?shot=mid&found=3&level=2  the same, on level 3 (level is 1-based)
//   ?shot=win              the win card, all levels complete
//   ?shot=clear&level=2    the level-clear card after level 2
// Nothing here changes how the game plays; it only pre-sets state before
// the first frame, and only when the parameters are present.

/** Read the staging parameters from the page URL. */
export function readShotParams() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot) return null;
  const found = Math.max(0, parseInt(q.get('found') ?? '0', 10) || 0);
  const level = Math.min(3, Math.max(1, parseInt(q.get('level') ?? '1', 10) || 1));
  return { shot, found, level: level - 1 };
}

/**
 * Apply a staging request to a fresh state object. Returns true when a
 * stage was applied. `state` is the same object main.js builds; this only
 * fills in the fields a staged screenshot needs.
 */
export function applyShot(state, params, levels) {
  if (!params) return false;
  const { shot, found, level } = params;
  if (shot === 'title') {
    state.screen = 'title';
    return true;
  }
  if (shot === 'mid') {
    state.screen = 'playing';
    state.levelIndex = level;
    state.level = levels[level];
    state.timeLeft = Math.floor(levels[level].timeLimit * 0.6);
    state.hintsLeft = levels[level].hints; // staged level, not level 1's count
    // Stage the first N differences as found, in level order, so the cover
    // shows markers on found differences and several still unfound.
    const staged = levels[level].diffs.slice(0, Math.min(found, levels[level].diffs.length));
    state.found = new Set(staged.map((d) => d.id));
    state.foundAt = new Map([...state.found].map((id) => [id, 0]));
    state.score = 100 * state.found.size;
    return true;
  }
  if (shot === 'clear') {
    state.screen = 'levelClear';
    state.levelIndex = level;
    state.level = levels[level];
    state.timeLeft = 0;
    state.found = new Set(levels[level].diffs.map((d) => d.id));
    state.foundAt = new Map([...state.found].map((id) => [id, 0]));
    state.levelScore = 700 + level * 250;
    state.levelTimeBonus = 120;
    state.score = state.levelScore + state.levelTimeBonus;
    return true;
  }
  if (shot === 'win') {
    state.screen = 'win';
    state.levelIndex = 2;
    state.level = levels[2];
    state.timeLeft = 0;
    state.found = new Set(levels[2].diffs.map((d) => d.id));
    state.foundAt = new Map([...state.found].map((id) => [id, 0]));
    state.score = 3420;
    state.accuracy = 94;
    state.hintsUsed = 2;
    return true;
  }
  return false;
}
