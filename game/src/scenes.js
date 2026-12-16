// scenes.js — the three tea-garden scenes of "Kebun Teh Pagi".
// Each level paints one original Indonesian tea-garden scene twice: the left
// panel is the reference, the right panel is the same painting with a handful
// of fair-but-hidden changes. A difference is either omitted from the right
// panel (its id sits in the `omit` set the base painter receives) or redrawn
// by its own `apply` painter (colour swaps, moved or added elements).
// Panel space is 560 x 540 for every level; all positions are fixed so the
// two panels always agree except for the listed differences.

import {
  bird, butterfly, circle, cloud, ellipse, flower, hill, hut, picker,
  poly, roundRect, skyGradient, sun, teaBush, tree,
} from './draw.js';

export const PANEL_W = 560;
export const PANEL_H = 540;

/** Paint one level's scene. `variant` is 'left' or 'right'. */
export function drawScene(ctx, levelIndex, variant) {
  const level = LEVELS[levelIndex];
  const omit = new Set();
  if (variant === 'right') {
    for (const d of level.diffs) if (d.omit) omit.add(d.id);
  }
  level.drawBase(ctx, omit);
  if (variant === 'right') {
    for (const d of level.diffs) if (d.apply) d.apply(ctx);
  }
}

// ---------------------------------------------------------------- level 1 --
// "Pagi di Kebun Teh" — a bright morning: sun, hills, terraces, one picker,
// a hut, flowers and a butterfly. 7 differences, 150 seconds, 3 hints.
const level1 = {
  name: 'Pagi di Kebun Teh',
  subtitle: 'Level 1 — 7 perbedaan · 2:30',
  timeLimit: 150,
  hints: 3,
  drawBase(ctx, omit) {
    skyGradient(ctx, PANEL_W, PANEL_H, '#a8d8f0', '#fff3c4');
    sun(ctx, 465, 75, 30, !omit.has('sun-rays'));
    cloud(ctx, 60, 55, 1, '#ffffff');
    cloud(ctx, 290, 40, 0.8, '#ffffff');
    cloud(ctx, 420, 135, 0.65, 'rgba(255,255,255,0.9)');
    bird(ctx, 150, 95, 1, '#37474f');
    if (!omit.has('bird')) bird(ctx, 200, 70, 1, '#37474f');
    bird(ctx, 258, 108, 0.9, '#37474f');
    hill(ctx, 140, 305, 270, 95, '#a5d6a7');
    hill(ctx, 430, 315, 290, 105, '#81c784');
    // Tea terraces sweeping down the hillside.
    teaBush(ctx, 20, 335, 520, 34, '#2e7d32', '#66bb6a');
    teaBush(ctx, 30, 390, 500, 36, '#388e3c', '#7cb342');
    teaBush(ctx, 20, 445, 520, 38, '#2e7d32', '#66bb6a');
    // Foreground grass and the dirt path to the hut.
    ctx.fillStyle = '#8bc34a';
    ctx.fillRect(0, 478, PANEL_W, 62);
    ctx.fillStyle = '#bcaaa4';
    poly(ctx, [250, 540, 290, 478, 310, 478, 330, 540], '#bcaaa4');
    hut(ctx, 60, 250, 0.9, { lit: !omit.has('window') });
    picker(ctx, 300, 400, 1, '#e53935', '#f9d976', !omit.has('basket'));
    tree(ctx, 505, 205, 0.9, '#43a047');
    // Flowers along the bottom edge; one changes colour on the right.
    flower(ctx, 120, 500, omit.has('flower') ? '#fdd835' : '#e53935', '#ffeb3b');
    flower(ctx, 180, 512, '#fdd835', '#f57f17');
    flower(ctx, 350, 505, '#ffffff', '#fdd835');
    flower(ctx, 470, 500, '#e53935', '#ffeb3b');
    flower(ctx, 520, 515, '#fdd835', '#f57f17');
    if (!omit.has('butterfly')) butterfly(ctx, 430, 470, 1, '#ab47bc');
    // Grass tufts for texture.
    ctx.strokeStyle = '#558b2f';
    ctx.lineWidth = 2;
    for (const [gx, gy] of [[40, 530], [210, 525], [400, 530], [545, 505]]) {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 4, gy - 10);
      ctx.moveTo(gx + 4, gy);
      ctx.lineTo(gx + 8, gy - 9);
      ctx.stroke();
    }
  },
  diffs: [
    { id: 'sun-rays', x: 465, y: 75, r: 40, label: 'Sinar matahari hilang', omit: true },
    { id: 'bird', x: 200, y: 70, r: 22, label: 'Seekor burung hilang', omit: true },
    { id: 'basket', x: 276, y: 426, r: 30, label: 'Keranjang pemetik kosong', omit: true },
    { id: 'flower', x: 120, y: 500, r: 18, label: 'Bunga merah jadi kuning', omit: true },
    { id: 'window', x: 81, y: 277, r: 22, label: 'Jendela gubuk gelap', omit: true },
    { id: 'butterfly', x: 430, y: 470, r: 20, label: 'Kupu-kupu hilang', omit: true },
    {
      id: 'tree', x: 95, y: 200, r: 26, label: 'Ada pohon kecil tambahan',
      apply(ctx) { tree(ctx, 95, 200, 0.55, '#66bb6a'); },
    },
  ],
};

// ---------------------------------------------------------------- level 2 --
// "Panen di Lereng" — harvest day on a steeper slope: two pickers, a cart of
// tea sacks, a flag on the hut and a teapot resting on a table.
// 10 differences, 180 seconds, 2 hints.
const level2 = {
  name: 'Panen di Lereng',
  subtitle: 'Level 2 — 10 perbedaan · 3:00',
  timeLimit: 180,
  hints: 2,
  drawBase(ctx, omit) {
    skyGradient(ctx, PANEL_W, PANEL_H, '#9ed1f2', '#fff0b8');
    if (!omit.has('sun')) sun(ctx, 470, 60, 26, true);
    cloud(ctx, 80, 50, 0.9, '#ffffff');
    cloud(ctx, 350, 60, 1, '#ffffff');
    bird(ctx, 160, 90, 1, '#37474f');
    bird(ctx, 250, 120, 0.9, '#37474f');
    if (!omit.has('bird-flip')) bird(ctx, 300, 80, 1, '#37474f');
    hill(ctx, 120, 300, 300, 110, '#9ccc65');
    hill(ctx, 450, 310, 300, 120, '#7cb342');
    // Steep diagonal terrace rows.
    teaBush(ctx, 10, 320, 540, 34, '#33691e', '#689f38');
    teaBush(ctx, 25, 375, 510, 36, '#2e7d32', '#7cb342');
    teaBush(ctx, 10, 430, 540, 38, '#33691e', '#689f38');
    ctx.fillStyle = '#8bc34a';
    ctx.fillRect(0, 470, PANEL_W, 70);
    // Dirt path with three stepping stones; one is gone on the right.
    ctx.fillStyle = '#bcaaa4';
    poly(ctx, [255, 540, 285, 470, 305, 470, 325, 540], '#bcaaa4');
    ellipse(ctx, 278, 520, 12, 7, '#8d6e63');
    if (!omit.has('stone')) ellipse(ctx, 296, 495, 11, 6, '#8d6e63');
    ellipse(ctx, 292, 470, 10, 6, '#8d6e63');
    // Hut with a flag pole; the flag swaps colour on the right.
    hut(ctx, 120, 245, 0.85, { lit: true });
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(120 + 95 * 0.85, 245 - 26 * 0.85);
    ctx.lineTo(120 + 95 * 0.85, 245 - 66 * 0.85);
    ctx.stroke();
    poly(ctx, [
      120 + 95 * 0.85, 245 - 66 * 0.85,
      120 + 95 * 0.85 + 26, 245 - 58 * 0.85,
      120 + 95 * 0.85, 245 - 50 * 0.85,
    ], omit.has('flag') ? '#1e88e5' : '#e53935');
    // A small table with a teapot beside the hut; the teapot is gone on the right.
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(225, 300, 44, 6);
    ctx.fillRect(230, 306, 5, 22);
    ctx.fillRect(259, 306, 5, 22);
    if (!omit.has('teapot')) {
      circle(ctx, 247, 292, 10, '#5e35b1');
      roundRect(ctx, 237, 284, 20, 8, 4, '#7e57c2');
      ctx.strokeStyle = '#5e35b1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(257, 290);
      ctx.quadraticCurveTo(266, 288, 262, 296);
      ctx.stroke();
    }
    // Two pickers at work.
    picker(ctx, 285, 405, 1, '#1e88e5', '#f9d976', !omit.has('basket'));
    picker(ctx, 425, 425, 0.95, '#fb8c00', omit.has('hat') ? '#66bb6a' : '#f9d976', true);
    // A cart loaded with tea sacks.
    ctx.fillStyle = '#8d6e63';
    ctx.fillRect(150, 480, 90, 26);
    circle(ctx, 168, 510, 12, '#5d4037');
    circle(ctx, 222, 510, 12, '#5d4037');
    ellipse(ctx, 175, 472, 20, 12, '#a1887f');
    ellipse(ctx, 205, 470, 22, 13, '#bcaaa4');
    ellipse(ctx, 190, 462, 18, 11, '#8d6e63');
    tree(ctx, 55, 195, 1, '#43a047');
    // One bush carries a pale leaf cluster on the right.
    flower(ctx, 90, 505, omit.has('flower') ? '#ab47bc' : '#e53935', '#ffeb3b');
    flower(ctx, 480, 500, '#fdd835', '#f57f17');
    flower(ctx, 520, 520, '#ffffff', '#fdd835');
    butterfly(ctx, 360, 500, 0.9, '#ff7043');
  },
  diffs: [
    {
      id: 'cloud', x: 392, y: 52, r: 26, label: 'Awan bertambah gumpal',
      apply(ctx) { circle(ctx, 392, 52, 14, '#ffffff'); },
    },
    { id: 'flag', x: 207, y: 196, r: 22, label: 'Bendera gubuk jadi biru', omit: true },
    { id: 'hat', x: 425, y: 398, r: 22, label: 'Topi pemetik jadi hijau', omit: true },
    { id: 'stone', x: 296, y: 495, r: 18, label: 'Batu pijakan hilang', omit: true },
    { id: 'teapot', x: 247, y: 292, r: 20, label: 'Teko di meja hilang', omit: true },
    { id: 'flower', x: 90, y: 505, r: 18, label: 'Bunga merah jadi ungu', omit: true },
    {
      id: 'bush-leaf', x: 480, y: 368, r: 24, label: 'Semak bertambah daun muda',
      apply(ctx) { circle(ctx, 480, 368, 12, '#aed581'); circle(ctx, 492, 362, 9, '#c5e1a5'); },
    },
    {
      id: 'sun', x: 470, y: 74, r: 36, label: 'Matahari turun sedikit',
      omit: true,
      apply(ctx) { sun(ctx, 470, 88, 26, true); },
    },
    {
      id: 'bird-flip', x: 300, y: 80, r: 20, label: 'Burung terbang berbalik arah',
      omit: true,
      apply(ctx) { bird(ctx, 300, 80, 1, '#37474f', true); },
    },
    { id: 'basket', x: 261, y: 431, r: 30, label: 'Keranjang pemetik kosong', omit: true },
  ],
};

// ---------------------------------------------------------------- level 3 --
// "Senja di Kebun" — dusk falls: a crescent moon, paper lanterns along the
// path, fireflies, mist and an owl watching from the old tree.
// 12 differences, 210 seconds, 2 hints.
const level3 = {
  name: 'Senja di Kebun',
  subtitle: 'Level 3 — 12 perbedaan · 3:30',
  timeLimit: 210,
  hints: 2,
  drawBase(ctx, omit) {
    skyGradient(ctx, PANEL_W, PANEL_H, '#5c6bc0', '#ffb74d');
    // Crescent moon; on the right it is drawn full by the difference painter.
    // The bite is painted with the same sky gradient, so it blends seamlessly.
    if (!omit.has('moon')) {
      circle(ctx, 480, 70, 24, '#fff8e1');
      const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
      sky.addColorStop(0, '#5c6bc0');
      sky.addColorStop(1, '#ffb74d');
      circle(ctx, 490, 64, 20, sky);
    }
    // Stars; one is missing on the right.
    ctx.fillStyle = '#fffde7';
    for (const [sx, sy, sr] of [[80, 50, 2.5], [150, 35, 2], [230, 60, 2.5], [330, 40, 2], [400, 90, 2.5], [520, 130, 2]]) {
      if (omit.has('star') && sx === 230) continue;
      circle(ctx, sx, sy, sr, '#fffde7');
    }
    cloud(ctx, 90, 90, 0.9, 'rgba(255,255,255,0.55)');
    cloud(ctx, 320, 70, 0.8, 'rgba(255,255,255,0.5)');
    hill(ctx, 140, 305, 270, 95, '#558b2f');
    hill(ctx, 430, 315, 290, 105, '#33691e');
    teaBush(ctx, 20, 335, 520, 34, '#1b5e20', '#43a047');
    teaBush(ctx, 30, 390, 500, 36, '#2e7d32', '#558b2f');
    teaBush(ctx, 20, 445, 520, 38, '#1b5e20', '#43a047');
    ctx.fillStyle = '#4e7a3a';
    ctx.fillRect(0, 478, PANEL_W, 62);
    // The old tree with the owl; its eyes close on the right.
    tree(ctx, 60, 200, 1.05, '#2e7d32', '#4e342e');
    circle(ctx, 60, 168, 11, '#6d4c41');
    if (omit.has('owl-eyes')) {
      ctx.strokeStyle = '#fff8e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(52, 166); ctx.lineTo(58, 166);
      ctx.moveTo(62, 166); ctx.lineTo(68, 166);
      ctx.stroke();
    } else {
      circle(ctx, 55, 166, 2.5, '#fff8e1');
      circle(ctx, 65, 166, 2.5, '#fff8e1');
    }
    // Hut with a warm window; its chimney smoke is gone on the right.
    hut(ctx, 330, 250, 0.9, { lit: true, smoke: !omit.has('smoke') });
    picker(ctx, 240, 405, 1, '#7e57c2', omit.has('hat') ? '#ef5350' : '#f9d976', true);
    // Paper lanterns along the path; the middle one is dark on the right.
    for (const [lx, lit] of [[180, true], [290, !omit.has('lantern')], [400, true]]) {
      ctx.strokeStyle = '#4e342e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 470);
      ctx.lineTo(lx, 500);
      ctx.stroke();
      circle(ctx, lx, 506, 13, lit ? '#ff7043' : '#616161');
      ctx.fillStyle = lit ? '#ffe082' : '#9e9e9e';
      ctx.fillRect(lx - 8, 500, 16, 3);
      ctx.fillRect(lx - 8, 512, 16, 3);
    }
    // Mist drifting over the lower terraces; one patch is gone on the right.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ellipse(ctx, 150, 430, 70, 14, 'rgba(255,255,255,0.35)');
    if (!omit.has('mist')) ellipse(ctx, 420, 420, 80, 16, 'rgba(255,255,255,0.35)');
    // Fireflies; one is missing on the right.
    ctx.fillStyle = '#ffee58';
    circle(ctx, 140, 380, 3, '#ffee58');
    circle(ctx, 330, 360, 3, '#ffee58');
    if (!omit.has('firefly')) circle(ctx, 470, 380, 3, '#ffee58');
    circle(ctx, 500, 460, 3, '#ffee58');
    // Flowers in the dusk; one swaps colour on the right.
    flower(ctx, 110, 505, omit.has('flower') ? '#f06292' : '#ffffff', '#fdd835');
    flower(ctx, 520, 510, '#fdd835', '#f57f17');
    // A pile of picked leaves by the path; gone on the right.
    if (!omit.has('leaves')) {
      ellipse(ctx, 350, 525, 22, 9, '#558b2f');
      ellipse(ctx, 362, 518, 16, 8, '#7cb342');
    }
    // A fence post at the path's edge; gone on the right.
    if (!omit.has('fence')) {
      ctx.fillStyle = '#6d4c41';
      ctx.fillRect(505, 480, 8, 34);
      ctx.fillStyle = '#8d6e63';
      ctx.fillRect(500, 474, 18, 8);
    }
  },
  diffs: [
    { id: 'star', x: 230, y: 60, r: 16, label: 'Sebuah bintang hilang', omit: true },
    { id: 'lantern', x: 290, y: 506, r: 22, label: 'Lampion tengah padam', omit: true },
    { id: 'mist', x: 420, y: 420, r: 30, label: 'Kabut di kanan hilang', omit: true },
    { id: 'firefly', x: 470, y: 380, r: 16, label: 'Seekor kunang-kunang hilang', omit: true },
    { id: 'hat', x: 240, y: 377, r: 22, label: 'Topi pemetik jadi merah', omit: true },
    { id: 'smoke', x: 410, y: 205, r: 26, label: 'Asap cerobong hilang', omit: true },
    { id: 'flower', x: 110, y: 505, r: 18, label: 'Bunga putih jadi merah muda', omit: true },
    { id: 'owl-eyes', x: 60, y: 166, r: 18, label: 'Mata burung hantu tertutup', omit: true },
    {
      id: 'moon', x: 480, y: 70, r: 30, label: 'Bulan sabit jadi purnama',
      omit: true,
      apply(ctx) { circle(ctx, 480, 70, 24, '#fff8e1'); },
    },
    { id: 'leaves', x: 355, y: 522, r: 24, label: 'Tumpukan daun hilang', omit: true },
    { id: 'fence', x: 508, y: 495, r: 20, label: 'Tiang pagar hilang', omit: true },
    {
      id: 'bush-flower', x: 300, y: 338, r: 22, label: 'Bunga liar di semak muncul',
      apply(ctx) { flower(ctx, 300, 338, '#f06292', '#fdd835'); },
    },
  ],
};

export const LEVELS = [level1, level2, level3];
