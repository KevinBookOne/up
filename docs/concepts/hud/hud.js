'use strict';
// Six looks for health, energy and what you carry, drawn on the game's own pixels (480 x 300, three screen pixels each).
// HUD.draw[id](g, s, t): g: a 2D context, s: {hp, en, trail: the health just lost, item: 'gun','bomb','rope', n, max, crystals}, t: seconds.
const HUD = (() => {
  const {min, max, round, floor, ceil, sin, cos, abs, hypot, PI} = Math, W = 480, H = 300;
  const C = {dark: '#0b0705', iron: '#2a2624', edge: '#57504a', lit: '#8d8378', bone: '#fff3e0', dim: '#b99c7c', gold: '#ffd08a',
    red: '#d6402f', red2: '#ff8a68', red3: '#7c1f19', amb: '#f0a04c', amb2: '#ffe0a0', amb3: '#8a5222', ice: '#9fe4ff', ice2: '#e6faff', ice3: '#3f86b8'};
  const R = (g, x, y, w, h, c, a = 1) => { if (w <= 0 || h <= 0) return; g.globalAlpha = a; g.fillStyle = c; g.fillRect(round(x), round(y), round(w), round(h)); g.globalAlpha = 1; };
  // Letters: the chosen ones (Thin), made hard-edged.
  const kept = new Map();
  function word(s, c, font) {
    const k = s + c + font; if (kept.has(k)) return kept.get(k);
    const m = document.createElement('canvas'), q = m.getContext('2d', {willReadFrequently: true}); q.font = font; m.width = ceil(q.measureText(s).width) + 4; m.height = 32;
    q.font = font; q.textBaseline = 'alphabetic'; q.fillStyle = '#fff'; q.fillText(s, 1, 24);
    const d = q.getImageData(0, 0, m.width, 32), n = parseInt(c.slice(1), 16);
    for (let i = 0; i < d.data.length; i += 4) { const on = d.data[i + 3] > 110; d.data[i] = n >> 16; d.data[i + 1] = n >> 8 & 255; d.data[i + 2] = n & 255; d.data[i + 3] = on ? 255 : 0; }
    q.putImageData(d, 0, 0); kept.set(k, m); return m;
  }
  // y: the foot of the letters; way: 0 from x on, .5 round it, 1 up to it. shade: a dark edge, for letters without a ground.
  function text(g, s, x, y, c = C.bone, {way = 0, big = false, shade = true} = {}) {
    const f = big ? "24px 'Thin Title'" : '14px Thin', m = word(String(s), c, f), X = round(x - (m.width - 4) * way) - 1, Y = round(y) - 24;
    if (shade) { const k = word(String(s), '#0b0705', f); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) g.drawImage(k, X + i, Y + j); }
    g.drawImage(m, X, Y); return m.width - 4;
  }
  // Numbers of blocks, fat enough to read in a fight: 5 x 7, k times.
  const DIGITS = {0: '01110110111101111011110111101101110', 1: '00110011100011000110001100011001111', 2: '11110000110001101110110001100011111', 3: '11110000110001101110000110001111110', 4: '11011110111101111111000110001100011',
    5: '11111110001100011110000110001111110', 6: '01110110001100011110110111101101110', 7: '11111000110001100110001100110001100', 8: '01110110111101101110110111101101110', 9: '01110110111101101111000110001101110', x: '00000000001000101010001000101010001', '/': '00001000110001000110011000100011000'};
  function num(g, s, x, y, c = C.bone, k = 1, way = 0, shade = true) {
    s = String(s); const w = s.length * 6 * k - k; x = round(x - w * way);
    const dots = (dx, dy, col) => { g.fillStyle = col; [...s].forEach((d, i) => { const b = DIGITS[d]; if (b) for (let q = 0; q < 35; q++) if (b[q] === '1') g.fillRect(x + dx + i * 6 * k + q % 5 * k, round(y) + dy + floor(q / 5) * k, k, k); }); };
    if (shade) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]]) dots(i, j, C.dark);
    dots(0, 0, c); return w;
  }
  const sprite = (g, rows, pal, x, y) => rows.forEach((r, j) => [...r].forEach((q, i) => { if (pal[q]) R(g, x + i, y + j, 1, 1, pal[q]); }));
  const HEART = ['.kk.kk..', 'krrkrrk.', 'krlrrrrk', 'krrrrrrk', '.krrrrk.', '..krrk..', '...kk...'].map(r => r.padEnd(8, '.')), BOLT = ['...kk.', '..kak.', '.kaak.', 'kaaakk', 'kklaak', '.kaak.', '.kak..', '.kk...'];
  const heart = (g, x, y, a = false) => sprite(g, HEART, {k: C.dark, r: a ? C.red2 : C.red, l: a ? C.bone : C.red2}, x, y), bolt = (g, x, y) => sprite(g, BOLT, {k: C.dark, a: C.amb, l: C.amb2}, x, y);
  const gem = (g, x, y) => sprite(g, ['..kk..', '.kwik.', 'kwiidk', 'kwiidk', 'kiiddk', '.kidk.', '..kk..'], {k: C.dark, w: C.ice2, i: C.ice, d: C.ice3}, x, y);
  // What you can carry, 24 x 20.
  const ICONS = {
    gun: (g, x, y) => sprite(g, ['.kkkkkkkkkkkkkkkkkkkk..', 'khhhhhhhhhhhhhhhhhhhhk.', 'klldldldllllllllllllgk.', 'kgggggggggggkkggggggkk.', 'kggggggggggggggggggk...', '.kkgggggggkkkkkkkkk....', '..kooookkgk............', '..kopook.kgk...........', '.kooook..kgk...........', '.kopookkkkk............', '.kooook................', 'kopook.................', 'kooook.................', 'kkkkkk.................'],
      {k: '#0b0806', h: '#c9cad6', l: '#8f92a6', d: '#4a4c5e', g: '#62647a', o: '#c8642c', p: '#8e4119'}, x + 1, y + 3),
    bomb(g, x, y) {
      const X = x + 10.5, Y = y + 12.5; for (let j = 0; j < 20; j++) for (let i = 0; i < 22; i++) { const d = hypot(x + i - X + .5, y + j - Y + .5); if (d < 7.6) { const l = hypot(x + i - X + 3, y + j - Y + 3.4); R(g, x + i, y + j, 1, 1, d > 6.5 ? '#08070a' : l < 1.6 ? '#dfe3f2' : l < 3.2 ? '#6b7088' : l < 6.4 ? '#343647' : '#1f202b'); } }
      R(g, x + 11, y + 3, 6, 4, '#08070a'); R(g, x + 12, y + 4, 4, 2, '#c98f3e'); R(g, x + 15, y + 2, 1, 2, '#d9c7a0'); R(g, x + 16, y + 1, 2, 1, '#d9c7a0'); R(g, x + 18, y + 2, 1, 1, '#d9c7a0');
      R(g, x + 19, y + 2, 2, 2, '#ffde7a'); R(g, x + 20, y + 1, 1, 1, '#ff8a3a'); R(g, x + 21, y + 3, 1, 1, '#ff8a3a'); R(g, x + 19, y + 4, 1, 1, '#ff8a3a');
    },
    rope(g, x, y) {
      // The stick, its steel head up, and the coil on it.
      for (let i = 0; i < 17; i++) { R(g, x + 1 + i, y + 17 - i, 4, 3, '#0b0806'); } for (let i = 0; i < 16; i++) { R(g, x + 2 + i, y + 18 - i, 2, 1, i % 4 ? '#c88640' : '#8f5a26'); }
      sprite(g, ['...kkkk', '..khhhk', '.khhlk.', 'khhllk.', 'kllgk..', '.kkk...'], {k: '#0b0806', h: '#e4e6f0', l: '#a5a8bb', g: '#62647a'}, x + 16, y);
      const ring = (ox, oy, c) => { for (let a = 0; a < 40; a++) R(g, x + ox + round(cos(a * PI / 20) * 4.6), y + oy + round(sin(a * PI / 20) * 3.4), 1, 1, c); };
      ring(10, 13, '#0b0806'); ring(12, 15, '#0b0806'); ring(11, 13, '#e2c28c'); ring(11, 14, '#a67c44'); ring(12, 14, '#e2c28c');
    }};
  const NAME = {gun: 'Handgun', bomb: 'Bombs', rope: 'Rope sticks'};
  const low = s => s.hp <= 30, beat = (s, t) => low(s) && sin(t * 9) > 0;
  // A framed box of iron: x, y, w, h.
  function plate(g, x, y, w, h, a = .82) { R(g, x + 1, y, w - 2, h, C.dark, a); R(g, x, y + 1, 1, h - 2, C.dark, a); R(g, x + w - 1, y + 1, 1, h - 2, C.dark, a); }
  function frame(g, x, y, w, h, c = '#b98a5e') { R(g, x + 1, y, w - 2, 1, c); R(g, x + 1, y + h - 1, w - 2, 1, c); R(g, x, y + 1, 1, h - 2, c); R(g, x + w - 1, y + 1, 1, h - 2, c); }
  // How many: rounds for the gun, pieces for the rest.
  const count = s => s.item === 'gun' ? s.n + '/' + s.max : 'x' + s.n;
  // A smooth bar: a light line on top, a dark one below; what was just lost stays white a moment. way -1: it empties to the right.
  function bar(g, x, y, w, h, k, last, c, way = 1) {
    plate(g, x - 2, y - 2, w + 4, h + 4, .88); R(g, x, y, w, h, '#241612');
    const n = round(w * k), m = round(w * last), X = (a, b) => way > 0 ? x + a : x + w - a - b;
    R(g, X(n, m - n), y, m - n, h, C.bone, .85); R(g, X(0, n), y, n, h, c[0]); R(g, X(0, n), y, n, 1, c[1]); if (h > 3) R(g, X(0, n), y + h - 1, n, 1, c[2]); if (n) R(g, X(n - 1, 1), y, 1, h, c[1]);
  }
  const RED = [C.red, C.red2, C.red3], AMB = [C.amb, C.amb2, C.amb3];

  const draw = {
    // A: all of it in one corner.
    corner(g, s, t) {
      const x = 14, y = H - 46, b = beat(s, t);
      plate(g, x, y, 32, 32); frame(g, x, y, 32, 32); ICONS[s.item](g, x + 4, y + 3); num(g, count(s), x + 30, y + 23, C.bone, 1, 1);
      heart(g, x + 37, y + 3, b); bar(g, x + 49, y + 3, 100, 8, s.hp / 100, s.trail / 100, b ? [C.red2, C.bone, C.red] : RED); num(g, ceil(s.hp), x + 155, y, b ? C.red2 : C.bone, 2);
      bolt(g, x + 38, y + 18); bar(g, x + 49, y + 19, 100, 5, s.en / 100, 0, AMB);
      gem(g, x + 155, y + 18); num(g, s.crystals, x + 164, y + 18, C.ice2);
    },
    // B: a belt: what you carry is the buckle, health to its left, energy to its right.
    belt(g, s, t) {
      const X = 240, y = H - 42, b = beat(s, t), L = 116;
      R(g, X - L - 26, y + 9, 2 * L + 52, 15, '#1c100a', .92); R(g, X - L - 26, y + 9, 2 * L + 52, 1, '#6b4427'); R(g, X - L - 26, y + 23, 2 * L + 52, 1, '#3d2414');
      for (let i = 0; i < 2 * L + 52; i += 5) { R(g, X - L - 25 + i, y + 11, 2, 1, '#8a5e38', .7); R(g, X - L - 25 + i, y + 21, 2, 1, '#8a5e38', .7); }
      bar(g, X - 21 - L, y + 13, L, 7, s.hp / 100, s.trail / 100, b ? [C.red2, C.bone, C.red] : RED, -1); bar(g, X + 21, y + 13, L, 7, s.en / 100, 0, AMB);
      plate(g, X - 18, y, 36, 33, 1); frame(g, X - 18, y, 36, 33, '#c9a06a'); frame(g, X - 17, y + 1, 34, 31, '#7a5733'); ICONS[s.item](g, X - 12, y + 3); num(g, count(s), X, y + 23, C.bone, 1, .5);
      heart(g, X - L - 19, y - 2, b); num(g, ceil(s.hp), X - L - 9, y - 6, b ? C.red2 : C.bone, 2); bolt(g, X + L + 12, y - 2); num(g, ceil(s.en), X + L + 9, y - 1, C.amb2, 1, 1);
      gem(g, X + 24, y - 2); num(g, s.crystals, X + 33, y - 2, C.ice2);
    },
    // C: ten blocks each: you count them. The bag on the right, with the places you do not have yet.
    blocks(g, s, t) {
      const x = 14, y = H - 42, b = beat(s, t);
      const row = (Y, n, h, c, k) => { for (let i = 0; i < 10; i++) { const f = max(0, min(1, k / 10 - i)), X = x + 11 + i * 11; plate(g, X - 1, Y - 1, 11, h + 2, .88); R(g, X, Y, 9, h, '#241612'); const w = round(9 * f); if (w) { R(g, X, Y, w, h, c[0]); R(g, X, Y, w, 1, c[1]); R(g, X, Y, 1, h, c[1]); R(g, X, Y + h - 1, w, 1, c[2]); } } };
      heart(g, x, y + 1, b); row(y, 10, 9, b ? [C.red2, C.bone, C.red] : RED, s.hp); num(g, ceil(s.hp), x + 127, y - 2, b ? C.red2 : C.bone, 2);
      bolt(g, x + 1, y + 17); row(y + 18, 10, 6, AMB, s.en); num(g, ceil(s.en), x + 127, y + 18, C.amb2);
      const X = W - 14 - 34, Y = H - 48; plate(g, X, Y, 34, 34); frame(g, X, Y, 34, 34, C.gold); ICONS[s.item](g, X + 5, Y + 4); num(g, count(s), X + 32, Y + 25, C.bone, 1, 1);
      for (const i of [1, 2]) { const q = X - i * 25; plate(g, q, Y + 12, 22, 22, .5); frame(g, q, Y + 12, 22, 22, '#5b4634'); R(g, q + 9, Y + 19, 4, 1, '#6d5540'); R(g, q + 8, Y + 20, 1, 3, '#6d5540'); R(g, q + 13, Y + 20, 1, 3, '#6d5540'); R(g, q + 7, Y + 23, 8, 5, '#6d5540'); }
      text(g, NAME[s.item], X - 3, Y + 8, C.gold, {way: 1}); gem(g, X - 60, Y + 25); num(g, s.crystals, X - 62, Y + 25, C.ice2, 1, 1);
    },
    // D: a climber's gear: health is a rope, energy a fuse that burns down; what you carry hangs on the rope.
    gear(g, s, t) {
      const x = 20, y = H - 41, L = 150, b = beat(s, t), sag = i => round(4 * sin(PI * i / L)), n = round(L * s.hp / 100);
      const peg = X => { R(g, X - 2, y - 4, 5, 9, '#0b0806'); R(g, X - 1, y - 3, 3, 7, C.lit); R(g, X - 1, y - 3, 1, 7, '#d3cabd'); };
      for (let i = 0; i < L; i++) { const Y = y + sag(i); if (i < n) { R(g, x + i, Y - 3, 1, 8, '#0b0806'); const q = (i + 60) % 6, tw = q < 3; R(g, x + i, Y - 2, 1, 6, tw ? (b ? C.red2 : C.red) : C.red3); R(g, x + i, Y - 2 + q, 1, 1, C.red2); } else if (i % 3 === 0) R(g, x + i, Y, 2, 1, '#0b0806', .8), R(g, x + i, Y - 1, 1, 1, '#a5735a', .55); }
      if (n < L && n > 0) for (let i = 0; i < 6; i++) R(g, x + n + i % 3, y + sag(n) - 3 + i + (i % 2), 2 + i % 2, 1, i % 2 ? C.red2 : C.red);
      peg(x - 2); peg(x + L + 1); num(g, ceil(s.hp), x + L + 10, y - 7, b ? C.red2 : C.bone, 2);
      const Y = y + 18, m = round(L * s.en / 100); R(g, x, Y - 1, L, 4, '#0b0806', .85); for (let i = 0; i < L; i++) if (i < m) R(g, x + i, Y, 1, 2, i % 4 < 2 ? '#e6d3a6' : '#a98a55'); else if (i % 2) R(g, x + i, Y + 1, 1, 1, '#4b3d30');
      if (m) { const f = s.used ? 1 : .35, X = x + m; R(g, X - 1, Y - 1, 3, 4, C.amb2); R(g, X, Y, 2, 2, '#fff'); for (let i = 0; i < 5 * f; i++) { const a = t * 13 + i * 2.4, d = 2 + (t * 9 + i * 1.7) % 4; R(g, X + cos(a) * d, Y + sin(a) * d, 1, 1, i % 2 ? '#ff8a3a' : '#ffde7a'); } }
      const X = x + L + 58, hook = ['...kkkkk...', '..kllllhk..', '.klkkkklhk.', '.klk..kkhk.', '.klk...klk.', '.klk...kok.', '.klkk.kkok.', '..kllllok..', '...kkkkk...']; plate(g, X - 5, y - 1, 34, 34, .6); frame(g, X - 5, y - 1, 34, 34, '#6b5843'); sprite(g, hook, {k: '#0b0806', l: '#b9b2a6', h: '#f1ece2', o: C.red}, X + 6, y - 8); ICONS[s.item](g, X, y + 3); num(g, count(s), X + 27, y + 24, C.bone, 1, 1); gem(g, x + L + 11, Y - 3); num(g, s.crystals, x + L + 20, Y - 3, C.ice2);
    },
    // E: two upright tubes on your pack, what you carry between them.
    tubes(g, s, t) {
      const x = 14, y = H - 58, b = beat(s, t); plate(g, x, y, 76, 46, .9); frame(g, x, y, 76, 46, '#6b5843'); for (const [i, j] of [[3, 3], [72, 3], [3, 42], [72, 42]]) R(g, x + i, y + j, 1, 1, C.lit);
      const tube = (X, k, last, c) => { const h = 34, n = round(h * k), m = round(h * last), w = round(sin(t * 3) * .5); frame(g, X, y + 5, 12, h + 2, '#a89a86'); R(g, X + 1, y + 6, 10, h, '#1a100d'); R(g, X + 1, y + 6 + h - m, 10, m - n, C.bone, .85); R(g, X + 1, y + 6 + h - n, 10, n, c[0]); if (n) { R(g, X + 1, y + 6 + h - n, 10, 1, c[1]); R(g, X + 3 + w, y + 5 + h - n * .5, 1, 1, c[1]); R(g, X + 7 - w, y + 5 + h - n * .3, 1, 1, c[1]); } R(g, X + 2, y + 7, 1, h - 3, '#fff', .28); for (let i = 1; i < 4; i++) R(g, X + 8, y + 6 + i * h / 4, 3, 1, C.dark, .7); };
      tube(x + 7, s.hp / 100, s.trail / 100, b ? [C.red2, C.bone, C.red] : RED); tube(x + 57, s.en / 100, 0, AMB);
      frame(g, x + 23, y + 5, 30, 28, '#4a3c2c'); ICONS[s.item](g, x + 26, y + 8); num(g, count(s), x + 38, y + 36, C.bone, 1, .5);
      heart(g, x + 80, y + 6, b); num(g, ceil(s.hp), x + 91, y + 3, b ? C.red2 : C.bone, 2); bolt(g, x + 81, y + 22); num(g, ceil(s.en), x + 91, y + 22, C.amb2); gem(g, x + 81, y + 35); num(g, s.crystals, x + 91, y + 35, C.ice2);
    },
    // F: as little as can be: thin lines, no boxes; the energy shows at the aim, and only while it is not full.
    quiet(g, s, t) {
      const x = 16, y = H - 18, b = beat(s, t), w = num(g, ceil(s.hp), x, y - 19, b ? C.red2 : C.bone, 2);
      R(g, x - 1, y - 1, 102, 4, C.dark, .75); R(g, x, y, 100, 2, '#4a2620'); R(g, x, y, s.trail, 2, C.bone, .85); R(g, x, y, s.hp, 2, b ? C.red2 : C.red); gem(g, x + w + 10, y - 13); num(g, s.crystals, x + w + 19, y - 13, C.ice2);
      if (s.en < 99.5) { const X = 220, Y = 172; R(g, X - 1, Y - 1, 42, 4, C.dark, .75); R(g, X, Y, 40, 2, '#4a3320'); R(g, X, Y, 40 * s.en / 100, 2, s.en < 25 && sin(t * 9) > 0 ? C.bone : C.amb); }
      ICONS[s.item](g, W - 42, y - 17); num(g, count(s), W - 47, y - 5, C.bone, 1, 1);
    }};
  const LIST = [['corner', 'One corner', 'All in one place, bottom left. One look and you know.'], ['belt', 'Belt', 'Your item is the buckle. Health to the left, energy to the right.'],
    ['blocks', 'Ten blocks', 'You can count them. Your bag is on the right, with room to grow.'], ['gear', 'Climber\'s gear', 'Health is a rope that gets shorter. Energy is a burning fuse.'],
    ['tubes', 'Two tubes', 'Red and amber run out like water. Your item sits between them.'], ['quiet', 'Quiet', 'Thin lines. Energy shows at your aim, only while you use it.']];
  // The moments of the game: the picture behind, and how you are. to: where it goes within the moment (6 s).
  const MOMENTS = [
    {id: 'gun', name: 'Start', s: {hp: 100, en: 100, item: 'gun', n: 12, max: 12, crystals: 0}},
    {id: 'bomb', name: 'Bombs', s: {hp: 82, en: 100, item: 'bomb', n: 5, max: 5, crystals: 2}},
    {id: 'rope', name: 'Ropes', s: {hp: 82, en: 64, item: 'rope', n: 3, max: 3, crystals: 2}},
    {id: 'wall', name: 'Climbing', s: {hp: 64, en: 88, item: 'gun', n: 7, max: 12, crystals: 2}, to: {en: 12}, used: true},
    {id: 'bite', name: 'Attacked', s: {hp: 58, en: 70, item: 'gun', n: 4, max: 12, crystals: 1}, to: {hp: 18}, steps: 5}];
  function at(m, t) {
    const s = {...m.s, trail: m.s.hp, used: m.used}, k = min(1, max(0, (t - .8) / 4.2)); if (!m.to) return s;
    for (const q in m.to) { const f = m.steps ? floor(k * m.steps) / m.steps : k; s[q] = m.s[q] + (m.to[q] - m.s[q]) * f; }
    if (m.steps) { const f = floor(max(0, (t - 1.15) / 4.2) * m.steps) / m.steps; s.trail = max(s.hp, m.s.hp + (m.to.hp - m.s.hp) * min(1, max(0, f))); }
    return s;
  }
  const ready = () => Promise.all(["14px Thin", "24px 'Thin Title'"].map(f => document.fonts.load(f)));
  return {W, H, draw, LIST, MOMENTS, at, ready};
})();
