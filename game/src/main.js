// main.js — the game itself: state, the frame loop, and the wiring between
// input, differences, sound and rendering. The game is "Kebun Teh Pagi",
// a spot-the-difference hunt across three tea-garden scenes at rising
// difficulty. It runs entirely from static files, with no network request.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { PANEL_X_LEFT, PANEL_X_RIGHT, PANEL_Y, STAGE_W, STAGE_H, buttonsFor, draw } from './render.js';
import { attachInput } from './input.js';
import { SoundEngine } from './audio.js';
import { hitDifference, remainingCount, pickHint, findScore, MISS_PENALTY, HINT_PENALTY } from './differences.js';
import { readShotParams, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new SoundEngine();

/** A fresh state object for a new game (score and totals reset). */
function freshState() {
  return {
    screen: 'title',
    levelIndex: 0,
    level: LEVELS[0],
    found: new Set(),
    foundAt: new Map(),
    misses: [],
    particles: [],
    hint: null,
    lastHintId: null,
    hintsLeft: LEVELS[0].hints,
    hintsUsed: 0,
    score: 0,
    levelScore: 0,
    levelTimeBonus: 0,
    timeLeft: LEVELS[0].timeLimit,
    cursor: { x: 640, y: 360, visible: false },
    hover: { x: -1, y: -1 },
    muted: false,
    totalClicks: 0,
    totalHits: 0,
    accuracy: 100,
    frozen: false,
    lastTickSecond: -1,
  };
}

const state = freshState();

/** Speak a short line to the screen-reader status element. */
function announce(text) {
  statusEl.textContent = text;
}

/** Reset the per-level fields when a level (re)starts. */
function startLevel(index) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.found = new Set();
  state.foundAt = new Map();
  state.misses = [];
  state.particles = [];
  state.hint = null;
  state.lastHintId = null;
  state.hintsLeft = LEVELS[index].hints;
  state.levelScore = 0;
  state.levelTimeBonus = 0;
  state.timeLeft = LEVELS[index].timeLimit;
  state.screen = 'playing';
  state.cursor = { x: PANEL_X_LEFT + PANEL_W / 2, y: PANEL_Y + PANEL_H / 2, visible: false };
  announce(`${LEVELS[index].name}. Temukan ${LEVELS[index].diffs.length} perbedaan.`);
}

/** Start the whole game from level 1, keeping nothing from the last run. */
function startGame() {
  const muted = state.muted;
  Object.assign(state, freshState(), { muted });
  startLevel(0);
}

/** Which panel, if any, holds this stage point; plus panel-local coords. */
function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= PANEL_X_LEFT && x <= PANEL_X_LEFT + PANEL_W) {
    return { side: 'left', panelX: PANEL_X_LEFT, x: x - PANEL_X_LEFT, y: y - PANEL_Y };
  }
  if (x >= PANEL_X_RIGHT && x <= PANEL_X_RIGHT + PANEL_W) {
    return { side: 'right', panelX: PANEL_X_RIGHT, x: x - PANEL_X_RIGHT, y: y - PANEL_Y };
  }
  return null;
}

/** The button under this stage point, if any. */
function buttonAt(x, y) {
  return buttonsFor(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

/** Celebrate a find: a ring, a burst of stars on both panels, a chime. */
function celebrate(diff, panelX) {
  const now = performance.now();
  state.found.add(diff.id);
  state.foundAt.set(diff.id, now);
  state.particles.push({ x: diff.x, y: diff.y, panelX, t0: now, seed: Math.random() * Math.PI * 2 });
  sound.found();
}

/** A click on a panel while playing: find, miss, or nothing. */
function markAt(x, y) {
  const panel = panelAt(x, y);
  if (!panel) return;
  state.totalClicks++;
  const diff = hitDifference(state.level, panel.x, panel.y, state.found);
  if (diff) {
    state.totalHits++;
    const gained = findScore(state.timeLeft, state.levelIndex);
    state.score += gained;
    state.levelScore += gained;
    celebrate(diff, panel.panelX);
    // The same ring appears on the other panel too: the marker list is
    // drawn for both panels from the found set.
    announce(`Ketemu! ${diff.label}. Sisa ${remainingCount(state.level, state.found)}.`);
    if (remainingCount(state.level, state.found) === 0) levelCleared();
  } else {
    state.score = Math.max(0, state.score - MISS_PENALTY);
    state.misses.push({ x: panel.x, y: panel.y, panelX: panel.panelX, t0: performance.now() });
    sound.miss();
    announce('Belum ketemu di situ. Coba lagi.');
  }
  state.accuracy = state.totalClicks === 0 ? 100 : Math.round((state.totalHits / state.totalClicks) * 100);
}

/** All differences of this level are found: bonus, card, fanfare. */
function levelCleared() {
  state.levelTimeBonus = Math.round(state.timeLeft) * 2;
  state.score += state.levelTimeBonus;
  if (state.levelIndex >= LEVELS.length - 1) {
    // The last level clears straight to the win screen: there is no next.
    state.screen = 'win';
    sound.win();
    announce(`Kamu menang! Skor akhir ${state.score}.`);
  } else {
    state.screen = 'levelClear';
    sound.levelClear();
    announce(`${state.level.name} selesai! Skor ${state.score}.`);
  }
}

/** Spend one hint: point at the smallest unfound difference for 4 seconds. */
function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const diff = pickHint(state.level, state.found, state.lastHintId);
  if (!diff) return;
  state.hintsLeft--;
  state.hintsUsed++;
  state.lastHintId = diff.id;
  state.hint = { diff, until: performance.now() + 4000 };
  state.score = Math.max(0, state.score - HINT_PENALTY);
  sound.hint();
  announce(`Petunjuk: ${diff.label}.`);
}

/** Handle a pointer click at stage coordinates. */
function handlePointer(x, y) {
  sound.ensure();
  const button = buttonAt(x, y);
  if (button) {
    sound.click();
    if (button.id === 'start') startGame();
    else if (button.id === 'next') startLevel(state.levelIndex + 1);
    else if (button.id === 'again') startGame();
    else if (button.id === 'hint') useHint();
    else if (button.id === 'restart') startLevel(state.levelIndex);
    else if (button.id === 'mute') {
      state.muted = !state.muted;
      sound.muted = state.muted;
    }
    return;
  }
  if (state.screen === 'playing') markAt(x, y);
}

/** Handle a keyboard action from input.js. */
function handleKey(action, shift) {
  sound.ensure();
  if (action === 'mute') {
    state.muted = !state.muted;
    sound.muted = state.muted;
    return;
  }
  if (action === 'restart' && (state.screen === 'playing' || state.screen === 'timeUp')) {
    startLevel(state.levelIndex);
    return;
  }
  if (action === 'hint') {
    useHint();
    return;
  }
  if (action === 'confirm') {
    const primary = buttonsFor(state)[0];
    if (primary) handlePointer(primary.x + primary.w / 2, primary.y + primary.h / 2);
    return;
  }
  if (action === 'mark') {
    if (state.screen === 'playing') {
      state.cursor.visible = true;
      markAt(state.cursor.x, state.cursor.y);
    }
    return;
  }
  // Arrow keys move the keyboard cursor.
  const step = shift ? 48 : 16;
  state.cursor.visible = true;
  if (action === 'left') state.cursor.x = Math.max(0, state.cursor.x - step);
  if (action === 'right') state.cursor.x = Math.min(STAGE_W, state.cursor.x + step);
  if (action === 'up') state.cursor.y = Math.max(0, state.cursor.y - step);
  if (action === 'down') state.cursor.y = Math.min(STAGE_H, state.cursor.y + step);
}

attachInput(canvas, {
  pointer: handlePointer,
  move: (x, y) => { state.hover = { x, y }; },
  key: handleKey,
  firstGesture: () => sound.ensure(),
});

// ---- frame loop -----------------------------------------------------------

let lastNow = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (state.screen === 'playing' && !state.frozen) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft <= 10 && whole !== state.lastTickSecond && state.timeLeft > 0) {
      state.lastTickSecond = whole;
      sound.tick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'timeUp';
      sound.timeUp();
      announce('Waktu habis!');
    }
  }
  // Expire old particles and miss marks so the arrays stay short.
  if (state.particles.length > 0) {
    state.particles = state.particles.filter((p) => now - p.t0 < 900);
  }
  if (state.misses.length > 0) {
    state.misses = state.misses.filter((m) => now - m.t0 < 700);
  }
  draw(ctx, state, now);
  requestAnimationFrame(frame);
}

// ---- screenshot staging ---------------------------------------------------

const shotParams = readShotParams();
if (shotParams) {
  applyShot(state, shotParams, LEVELS);
  state.frozen = true; // staged frames never run the clock
}

requestAnimationFrame(frame);

// ---- self-test ------------------------------------------------------------
// ?selftest=1 drives the real handlers through a full game: one correct
// click, one wrong click, one hint, then every difference of every level,
// and reports the result in the document title for headless verification.
if (new URLSearchParams(window.location.search).get('selftest') === '1') {
  window.__selftest = 'running';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const clickPanel = (level, d, side = 'left') => {
    const px = side === 'left' ? PANEL_X_LEFT : PANEL_X_RIGHT;
    handlePointer(px + d.x, PANEL_Y + d.y);
  };
  (async () => {
    try {
      await sleep(300);
      startGame();
      await sleep(100);
      const l1 = LEVELS[0];
      clickPanel(0, l1.diffs[0]); // a real find
      const afterFind = state.found.size;
      const scoreAfterFind = state.score;
      handlePointer(PANEL_X_LEFT + 300, PANEL_Y + 300); // a deliberate miss
      const scoreAfterMiss = state.score;
      useHint();
      const hintsLeft = state.hintsLeft;
      for (const d of l1.diffs) if (!state.found.has(d.id)) clickPanel(0, d);
      const cleared1 = state.screen;
      await sleep(100);
      handlePointer(640, 528); // "Lanjut" button
      const l2 = LEVELS[1];
      for (const d of l2.diffs) clickPanel(1, d);
      await sleep(100);
      handlePointer(640, 528);
      const l3 = LEVELS[2];
      for (const d of l3.diffs) clickPanel(2, d);
      await sleep(100);
      const result = {
        ok: state.screen === 'win',
        screen: state.screen,
        foundAfterFirstClick: afterFind,
        scoreAfterFind,
        scoreAfterMiss,
        hintsLeft,
        clearedLevel1: cleared1,
        score: state.score,
        accuracy: state.accuracy,
      };
      window.__selftest = result.ok ? 'PASS' : 'FAIL';
      document.title = `SELFTEST ${window.__selftest} ${JSON.stringify(result)}`;
    } catch (err) {
      window.__selftest = 'ERROR';
      document.title = `SELFTEST ERROR ${err.message}`;
    }
  })();
}
