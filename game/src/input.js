// input.js — mouse and keyboard input, translated into game actions.
// The canvas is a fixed 1280 x 720 stage scaled to the window, so every
// pointer position is mapped back into stage coordinates before the game
// sees it. Keyboard play moves a crosshair cursor: arrows move it, Enter or
// Space marks the spot, H asks for a hint, R restarts, M mutes.

export const STAGE_W = 1280;
export const STAGE_H = 720;

/** Map a pointer event to stage coordinates using the canvas bounding box. */
export function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = STAGE_W / Math.max(1, rect.width);
  const scaleY = STAGE_H / Math.max(1, rect.height);
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY,
  };
}

/**
 * Attach the game's input. `handlers` receives the player's intent:
 *  - pointer(x, y): a click or tap at stage coordinates
 *  - move(x, y): the pointer moved (for hover feedback)
 *  - key(action): one of 'mark' | 'hint' | 'restart' | 'mute' | 'confirm' | 'left' | 'right' | 'up' | 'down'
 *    with `shift` true when Shift was held (a faster cursor step)
 *  - firstGesture(): the first pointer or key press, for starting audio
 * Returns a function that removes every listener again.
 */
export function attachInput(canvas, handlers) {
  let gestured = false;
  const gesture = () => {
    if (!gestured) {
      gestured = true;
      handlers.firstGesture();
    }
  };

  const onPointerDown = (e) => {
    gesture();
    const p = toStage(canvas, e.clientX, e.clientY);
    handlers.pointer(p.x, p.y);
  };
  const onPointerMove = (e) => {
    const p = toStage(canvas, e.clientX, e.clientY);
    handlers.move(p.x, p.y);
  };
  const onKeyDown = (e) => {
    gesture();
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      e.preventDefault();
      handlers.key(k === 'ArrowLeft' ? 'left' : k === 'ArrowRight' ? 'right' : k === 'ArrowUp' ? 'up' : 'down', e.shiftKey);
    } else if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      // Enter confirms a screen button; Space marks the spot under the cursor.
      handlers.key(k === 'Enter' ? 'confirm' : 'mark', e.shiftKey);
    } else if (k === 'h' || k === 'H') {
      handlers.key('hint', e.shiftKey);
    } else if (k === 'r' || k === 'R') {
      handlers.key('restart', e.shiftKey);
    } else if (k === 'm' || k === 'M') {
      handlers.key('mute', e.shiftKey);
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('keydown', onKeyDown);
  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('keydown', onKeyDown);
  };
}
