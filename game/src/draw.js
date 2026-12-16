// draw.js — small canvas drawing helpers shared by the scene painters.
// Every helper draws in the current transform of the panel context it is given,
// so scenes stay readable: a helper says what it draws, not how the canvas works.

/** Fill an ellipse centred at (x, y) with radii (rx, ry). */
export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Fill a circle centred at (x, y). */
export function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

/** Fill a rounded rectangle. */
export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Fill a polygon from a flat [x, y, x, y, ...] point list. */
export function poly(ctx, points, fill) {
  if (!points || points.length < 6) return; // need at least three points
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A vertical linear gradient from topColour to bottomColour over height h. */
export function skyGradient(ctx, w, h, topColour, bottomColour) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, topColour);
  g.addColorStop(1, bottomColour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** A soft hill: a wide ellipse whose top half reads as a distant ridge. */
export function hill(ctx, cx, cy, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A tea bush: a cluster of overlapping dark-green domes with a lighter top. */
export function teaBush(ctx, x, y, w, h, dark, light) {
  const n = Math.max(3, Math.round(w / 26));
  for (let i = 0; i < n; i++) {
    const bx = x + (i / (n - 1)) * w;
    const by = y + Math.sin(i * 1.7) * 3;
    const r = (w / n) * 0.72;
    circle(ctx, bx, by, r, dark);
  }
  for (let i = 0; i < n; i++) {
    const bx = x + (i / (n - 1)) * w + 6;
    const by = y - h * 0.28 + Math.sin(i * 2.3) * 2;
    circle(ctx, bx, by, (w / n) * 0.42, light);
  }
}

/** A fluffy cloud made of three circles and a flat base. */
export function cloud(ctx, x, y, s, fill) {
  circle(ctx, x, y, 18 * s, fill);
  circle(ctx, x + 20 * s, y - 8 * s, 22 * s, fill);
  circle(ctx, x + 42 * s, y, 17 * s, fill);
  roundRect(ctx, x - 18 * s, y - 2 * s, 78 * s, 16 * s, 8 * s, fill);
}

/** A bird in flight: two short arcs forming a shallow "v". */
export function bird(ctx, x, y, s, stroke, flip = false) {
  ctx.beginPath();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  const dir = flip ? -1 : 1;
  ctx.moveTo(x - 11 * s * dir, y - 3 * s);
  ctx.quadraticCurveTo(x - 4 * s * dir, y - 10 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s * dir, y - 10 * s, x + 11 * s * dir, y - 3 * s);
  ctx.stroke();
}

/** A five-petal flower on a short stem. */
export function flower(ctx, x, y, petal, centre) {
  ctx.strokeStyle = '#2e7d32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x, y + 20);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, petal);
  }
  circle(ctx, x, y, 4.5, centre);
}

/** A butterfly: two wing pairs and a body, wings tinted by `wing`. */
export function butterfly(ctx, x, y, s, wing) {
  ctx.fillStyle = wing;
  ellipse(ctx, x - 7 * s, y - 4 * s, 8 * s, 6 * s, wing);
  ellipse(ctx, x + 7 * s, y - 4 * s, 8 * s, 6 * s, wing);
  ellipse(ctx, x - 6 * s, y + 5 * s, 6 * s, 4.5 * s, wing);
  ellipse(ctx, x + 6 * s, y + 5 * s, 6 * s, 4.5 * s, wing);
  ctx.strokeStyle = '#3e2723';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(x, y - 8 * s);
  ctx.lineTo(x, y + 8 * s);
  ctx.stroke();
}

/** A tea picker: conical caping hat, body, arms and a woven basket. */
export function picker(ctx, x, y, s, shirt, hat, basketFull) {
  // Legs and body.
  ctx.strokeStyle = '#4e342e';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 4 * s, y + 26 * s);
  ctx.lineTo(x - 6 * s, y + 44 * s);
  ctx.moveTo(x + 4 * s, y + 26 * s);
  ctx.lineTo(x + 6 * s, y + 44 * s);
  ctx.stroke();
  roundRect(ctx, x - 11 * s, y - 2 * s, 22 * s, 30 * s, 8 * s, shirt);
  // Arms reaching toward the bush.
  ctx.strokeStyle = shirt;
  ctx.lineWidth = 4.5 * s;
  ctx.beginPath();
  ctx.moveTo(x + 9 * s, y + 6 * s);
  ctx.lineTo(x + 22 * s, y + 12 * s);
  ctx.moveTo(x - 9 * s, y + 6 * s);
  ctx.lineTo(x - 20 * s, y + 16 * s);
  ctx.stroke();
  // Head and conical caping hat.
  circle(ctx, x, y - 8 * s, 8 * s, '#f2c89b');
  poly(ctx, [x - 17 * s, y - 12 * s, x, y - 30 * s, x + 17 * s, y - 12 * s], hat);
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y - 12 * s);
  ctx.lineTo(x + 17 * s, y - 12 * s);
  ctx.stroke();
  // Basket slung at the hip; full of leaves when basketFull is true.
  ctx.fillStyle = '#a1887f';
  ctx.beginPath();
  ctx.ellipse(x - 24 * s, y + 26 * s, 11 * s, 8 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  if (basketFull) {
    circle(ctx, x - 28 * s, y + 20 * s, 5 * s, '#558b2f');
    circle(ctx, x - 22 * s, y + 18 * s, 5 * s, '#7cb342');
    circle(ctx, x - 25 * s, y + 23 * s, 4 * s, '#33691e');
  }
}

/** A small wooden hut with a pitched roof, door, window and chimney. */
export function hut(ctx, x, y, s, opts = {}) {
  const wall = opts.wall || '#d7ccc8';
  const roof = opts.roof || '#8d6e63';
  const lit = opts.lit !== false;
  // Walls, roof, door.
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, 96 * s, 64 * s);
  poly(ctx, [x - 10 * s, y, x + 48 * s, y - 30 * s, x + 106 * s, y], roof);
  ctx.fillStyle = '#6d4c41';
  ctx.fillRect(x + 40 * s, y + 26 * s, 18 * s, 38 * s);
  circle(ctx, x + 54 * s, y + 46 * s, 2 * s, '#ffd54f');
  // Window: warm light when lit, dark glass when not.
  ctx.fillStyle = lit ? '#ffe082' : '#37474f';
  ctx.fillRect(x + 12 * s, y + 14 * s, 18 * s, 18 * s);
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2 * s;
  ctx.strokeRect(x + 12 * s, y + 14 * s, 18 * s, 18 * s);
  ctx.beginPath();
  ctx.moveTo(x + 21 * s, y + 14 * s);
  ctx.lineTo(x + 21 * s, y + 32 * s);
  ctx.stroke();
  // Chimney with a curl of smoke.
  ctx.fillStyle = '#795548';
  ctx.fillRect(x + 72 * s, y - 22 * s, 12 * s, 24 * s);
  if (opts.smoke !== false) {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    circle(ctx, x + 80 * s, y - 30 * s, 6 * s, 'rgba(255,255,255,0.75)');
    circle(ctx, x + 86 * s, y - 40 * s, 8 * s, 'rgba(255,255,255,0.6)');
    circle(ctx, x + 82 * s, y - 50 * s, 9 * s, 'rgba(255,255,255,0.45)');
  }
}

/** A round-crowned tree with a trunk. */
export function tree(ctx, x, y, s, leaf, trunk = '#6d4c41') {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - 4 * s, y, 8 * s, 26 * s);
  circle(ctx, x, y - 12 * s, 22 * s, leaf);
  circle(ctx, x - 16 * s, y - 2 * s, 14 * s, leaf);
  circle(ctx, x + 16 * s, y - 2 * s, 14 * s, leaf);
  circle(ctx, x, y - 26 * s, 13 * s, leaf);
}

/** The morning sun: a disc with short rays around it. */
export function sun(ctx, x, y, r, withRays = true) {  if (withRays) {
    ctx.strokeStyle = '#ffb300';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8));
      ctx.lineTo(x + Math.cos(a) * (r + 20), y + Math.sin(a) * (r + 20));
      ctx.stroke();
    }
  }
  circle(ctx, x, y, r, '#ffca28');
  circle(ctx, x - 8, y - 8, r * 0.45, '#ffe082');
}

/** A four-point sparkle star, used for the burst that celebrates a find. */
export function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
