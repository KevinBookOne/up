// ONE STAGE OF THE BUG FLOOD, seen from the side: an animated pixel picture (the flood's dev page; it was the top of the old report). stageShow(host) puts it there, with its clock, its energy and its seven steps.
// Numbers: src/stage.js (TIME 180 s, WARN 30 s).
function stageShow(host){
'use strict';
const NUM={TIME:180,WARN:30};
const {min, max, abs, sin, cos, floor, ceil, round, hypot, PI, sqrt} = Math;
const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
const col = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, span = (t, a, b) => max(0, min(1, (t - a) / (b - a)));
function noise(x, y) { const i = floor(x), j = floor(y), u = ease(x - i), v = ease(y - j); return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const ROCK = col('#14171a'), WALL = ['#120e09', '#1f180e', '#352a19', '#4f3e25', '#6d5533', '#947548', '#c49e64'].map(col), RIM = ['#30271a', '#4a3c27', '#6d5838', '#94794c', '#c9a468'].map(col);
const MOSS = ['#2f3d17', '#4a6122', '#6d8a30', '#93b544'].map(col);

// A picture w x h: buf, what is drawn; air: 1 cave, 2 room, 0 rock; dist: metres (pixels) to the rock's face.
function picture(w, h) {
  const img = new ImageData(w, h), buf = new Uint32Array(img.data.buffer), air = new Uint8Array(w * h), dist = new Float32Array(w * h);
  const P = {w, h, img, buf, air, dist, lamps: [],
    dot(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = c; },
    rect(x, y, a, b, c) { x = round(x); y = round(y); for (let j = max(0, y); j < min(h, y + b); j++) for (let i = max(0, x); i < min(w, x + a); i++) buf[j * w + i] = c; },
    line(x0, y0, x1, y1, c, fat) { const n = max(1, ceil(max(abs(x1 - x0), abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const x = round(mix(x0, x1, i / n)), y = round(mix(y0, y1, i / n)); P.dot(x, y, c); if (fat) P.dot(x + 1, y, c); } },
    sprite(x, y, rows, map, flip) { x = round(x); y = round(y); for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const c = map[rows[j][flip ? rows[j].length - 1 - i : i]]; if (c) P.dot(x + i, y + j, c); } },
    // Light of colour (r,g,b) round a point, in steps.
    glow(x, y, r, R, G, B, k, on) { for (let j = max(0, floor(y - r)); j < min(h, y + r); j++) for (let i = max(0, floor(x - r)); i < min(w, x + r); i++) { const d = hypot(i - x, j - y) / r; if (d >= 1 || on && !air[j * w + i]) continue; const a = floor((1 - d) * (1 - d) * k * 6 + bay(i, j) * .9) / 6; if (a <= 0) continue; const c = buf[j * w + i]; buf[j * w + i] = (0xff000000 | min(255, (c >> 16 & 255) + B * a) << 16 | min(255, (c >> 8 & 255) + G * a) << 8 | min(255, (c & 255) + R * a)) >>> 0; } },
  };
  return P;
}
// Shapes: how far inside the rock (below 0: open).
const box = (x, y, a, b, c, d, r = 0) => { const u = max(a + r - x, x - c + r), v = max(b + r - y, y - d + r); return (u > 0 && v > 0 ? hypot(u, v) : max(u, v)) - r; };
const tube = (x, y, a, b, c, d, r) => { const dx = c - a, dy = d - b, t = max(0, min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))); return hypot(x - a - dx * t, y - b - dy * t) - r; };

// Digs and lights the cave. open(x,y): the rough shapes; solid(x,y): exact ledges put back in (below 0: rock); lamps: [x, y, reach].
function dig(P, open, solid, lamps, x0 = 0, x1 = P.w) {
  const {w, h, buf, air, dist} = P;
  for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) {
    const rough = (noise(x / 9, y / 9) - .5) * 9 + (noise(x / 3.5 + 40, y / 3.5) - .5) * 4;
    const d = max(open(x, y) + rough, -solid(x, y)), i = y * w + x;
    dist[i] = d; air[i] = d < 0 ? 1 : 0;
  }
  for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) {
    const i = y * w + x, d = dist[i];
    let l = 0;
    if (d < 2.6) for (const [a, b, r] of lamps) {
      const q = hypot(a - x, b - y); if (q >= r) continue;
      // Rock between the lamp and here keeps the light out.
      let shut = 0; const n = ceil(q / 4); for (let k = 1; k < n - 1; k++) if (!air[round(mix(b, y, k / n)) * w + round(mix(a, x, k / n))]) shut++;
      l += (1 - q / r) ** 1.5 * (shut > 1 ? .12 : shut ? .5 : 1);
    }
    if (d < 0) {
      // The far wall: courses of old bricks here and there, else rough stone.
      const by = floor(y / 5), bx = floor((x + (by & 1) * 5) / 10), brick = noise(x / 26 + 9, y / 20) > .5, joint = brick && (y % 5 === 0 || (x + (by & 1) * 5) % 10 === 0);
      let v = .55 + l * 4.6 + (brick ? (hash(bx, by) - .5) * .9 : (noise(x / 5, y / 3) - .5) * 1.5) - (joint ? 1 : 0) - max(0, 1.6 + d * .5) * .6;
      buf[i] = WALL[max(0, min(6, floor(v + bay(x, y) * .9)))];
    } else if (d < 2.6) {
      const v = l * 3.6 + (d < 1.3 ? .7 : -.4) + bay(x, y) * .7;
      buf[i] = v < 0 ? ROCK : RIM[min(4, floor(v))];
      // Moss where it is flat and open above.
      if (y > 2 && air[i - w] || y > 3 && air[i - 2 * w] && hash(x, 3) > .4) if (air[max(0, i - 3 * w)] && air[max(0, i - 6 * w)]) buf[i] = MOSS[max(0, min(3, floor(l * 2.6 + hash(x, y) * 1.4)))];
    } else {
      const v = noise(x / 7, y / 4) * noise(x / 23, y / 19 + 5);
      buf[i] = d < 26 && v > .42 + d * .012 && bay(x, y) > .3 ? RIM[0] : ROCK;
    }
  }
}
const LAMP = {'#': col('#1a120a'), 'o': col('#ffe9b0'), '-': col('#5a3a1c')}, lamp = (P, x, y) => P.sprite(x - 2, y - 4, ['..-..', '.###.', '#ooo#', '#ooo#', '.###.'], LAMP);
const CRYSTAL = {a: col('#d6f4ff'), b: col('#6cc8f2'), c: col('#2f86b8'), d: col('#1a4f74')};
const crystal = (P, x, y, hit = 0) => P.sprite(x - 4, y - 5 + (hit ? 1 : 0), hit > 1 ? ['.........', '....b....', '..b.bd...', '..bcbd.c.', '.dbcbcbd.', '..bccbd..'] : ['....a....', '...abc...', '.b.abc.b.', '.babbcbc.', '.bcabcbd.', '..bbccd..'], CRYSTAL);
// A creature: three legs, webs, pale; in four attitudes. shade 0 light .. 3 dark.
const FOE = [['d...w...d', '.p..w..p.', '..pwwwp..', '...pwp...', '....p....', '....d....'], ['....d....', '....p....', '...wwp...', '.pwwwwpp.', 'dp.....pd'], ['.d.......', '..ww...pd', '..pwwwp..', '...pw....', '...p.....', '...d.....'], ['.......d.', 'dp...ww..', '..pwwwp..', '....wp...', '.....p...', '.....d...']];
const FOES = [['#efe8e2', '#c3bab6', '#5b524e'], ['#c9c1bc', '#9b928e', '#443c39'], ['#968d88', '#6f6763', '#332d2a'], ['#625a55', '#4a433f', '#29231f']].map(([w, p, d]) => ({w: col(w), p: col(p), d: col(d)}));
const foe = (P, x, y, k, shade = 0, flip) => P.sprite(x - 4, y - 3, FOE[k & 3], FOES[shade], flip);

// The ocean of creatures: fills the cave from below up to level.
function ocean(P, level, t, x0 = 0, x1 = P.w, rough = 1) {
  const {w, h, buf, air, dist} = P, top = x => level + rough * (2.4 * sin(x * .09 + t * 2.1) + 1.7 * sin(x * .21 - t * 3.3));
  if (level > h + 6) return;
  const base = col('#17120d');
  for (let x = x0; x < x1; x++) { const a = max(0, floor(top(x) + 2)); for (let y = a; y < h; y++) if (air[y * w + x] === 1) buf[y * w + x] = base; }
  const put = (x, y, rows, map, flip) => { for (let j = 0; j < rows.length; j++) for (let i = 0; i < 9; i++) { const c = map[rows[j][flip ? 8 - i : i]]; if (!c) continue; const a = x + i, b = y + j; if (a >= x0 && b >= 0 && a < x1 && b < h && air[b * w + a] === 1) buf[b * w + a] = c; } };
  for (let r = ceil((h - level) / 4.4); r >= 0; r--) {
    const deep = r < 2 ? 0 : r < 4 ? 1 : r < 7 ? 2 : 3;
    for (let n = floor(x0 / 7) - 1; n * 7 < x1; n++) {
      const s = hash(n, r + 71), x = n * 7 + (r & 1) * 3 + (s * 4 | 0), y = round(top(x) + r * 4.4 + 1.6 * sin(t * (3 + 3 * s) + s * 40));
      if (y > h + 4) continue;
      put(x - 4, y - 3, FOE[(floor(t * (2 + 3 * s) + s * 9)) & 3], FOES[deep], s > .5);
    }
  }
}
// The climber. m: {x, y: the feet, d: 1 looks right, pose, k: 0..1 or a count, wall: the rock's face}.
const MAN = {helm: col('#ffb271'), helm2: col('#e07b2c'), face: col('#f0d2a8'), coat: col('#7580a3'), coat2: col('#4c5474'), leg: col('#343950'), boot: col('#15151d'), steel: col('#dcdae8'), wood: col('#a5673a'), lamp: col('#fffbe0')};
function climber(P, m) {
  const {x, y, d = 1, pose} = m, C = MAN, L = P.line;
  const pick = (hx, hy, tx, ty) => { L(hx, hy, tx, ty, C.wood); const a = Math.atan2(ty - hy, tx - hx) + PI / 2; L(tx - cos(a) * 2, ty - sin(a) * 2, tx + cos(a) * 2.2, ty + sin(a) * 2.2, C.steel); };
  const body = (bx, by) => { P.rect(bx - 2, by - 11, 4, 6, C.coat); P.rect(d > 0 ? bx - 2 : bx + 1, by - 11, 1, 6, C.coat2); P.rect(bx - 2, by - 6, 4, 1, C.helm2); P.rect(bx - 2, by - 14, 4, 3, C.face); P.rect(bx - 2, by - 16, 4, 2, C.helm); P.rect(bx - 2 + (d > 0 ? -1 : 1), by - 14, 4, 1, C.helm2); P.dot(bx + (d > 0 ? 2 : -3), by - 15, C.lamp); };
  if (pose === 'climb') {
    const w = m.wall, up = m.k / 11, bx = w - 6 * d;
    for (const i of [0, 1]) { const f = up + i * .5, n = floor(f), hy = m.y0 - 19 - (n + ease((f - n - .55) / .45)) * 11 + i * 5.5; const out = f - n > .55 ? sin((f - n - .55) / .45 * PI) * 4 : 0; L(bx + d, y - 10, w - (3 + out) * d, hy + 4, i ? C.coat : C.coat2, 1); pick(w - (3 + out) * d, hy + 4, w - (out - .5) * d, hy); }
    const f = up % 1, a = y - 1 - (f < .5 ? 3 : 0), b = y - 1 - (f < .5 ? 0 : 3);
    L(bx, y - 5, bx + 3 * d, a - 3, C.leg, 1); L(bx + 3 * d, a - 3, w - d, a, C.leg); P.rect(w - 2 * (d > 0 ? 1 : 0), a, 2, 1, C.boot); L(bx, y - 5, bx + d, b - 1, C.leg, 1); L(bx + d, b - 1, w - d, b, C.leg);
    return body(bx, y);
  }
  let run = 0, lift = 0;
  if (pose === 'walk' || pose === 'run') { run = sin(m.k * PI * 2) * (pose === 'run' ? 5 : 3.6); lift = abs(cos(m.k * PI * 2)) * 1; }
  if (pose === 'jump') { L(x, y - 5, x - 3 * d, y - 2, C.leg, 1); L(x, y - 5, x + 3 * d, y - 4, C.leg, 1); L(x + d, y - 10, x + 6 * d, y - 15, C.coat, 1); pick(x + 6 * d, y - 15, x + 9 * d, y - 18); L(x - d, y - 10, x + 3 * d, y - 16, C.coat2, 1); return body(x, y); }
  const by = y - lift;
  L(x, by - 5, x + run, y - max(0, -cos(m.k * PI * 2) * 2), C.leg, 1); L(x, by - 5, x - run, y - max(0, cos(m.k * PI * 2) * 2), C.leg, 1); P.dot(x + run + d, y, C.boot); P.dot(x - run + d, y, C.boot);
  if (pose === 'hit') { // k: 0..1 per blow
    const a = m.k < .5 ? mix(-2.3, -2.6, m.k * 2) : mix(-2.6, -.35, ease((m.k - .5) * 3)), hx = x + cos(a) * 5 * d, hy = by - 9 + sin(a) * 5; body(x, by); L(x + d, by - 10, hx, hy, C.coat, 1); return pick(hx, hy, hx + cos(a + .25) * 6 * d, hy + sin(a + .25) * 6);
  }
  if (pose === 'hold' || pose === 'throw') { body(x, by); const a = pose === 'throw' ? mix(-2.6, .2, ease(m.k)) : -.5; return L(x + d, by - 10, x + cos(a) * 5 * d, by - 10 + sin(a) * 5, C.coat, 1); }
  L(x - d, by - 10, x - run * .7 - d, by - 6, C.coat2, 1); body(x, by); L(x + d, by - 10, x + run * .7 + 2 * d, by - 6, C.coat, 1); if (pose !== 'stand') pick(x + run * .7 + 2 * d, by - 6, x + run * .7 + 6 * d, by - 9);
}
const spark = (P, x, y, k, n, c, seed = 1, r = 14) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = hash(i, seed) * PI * 2, v = .35 + hash(i, seed + 9); P.dot(x + cos(a) * v * r * k, y + sin(a) * v * r * k + 16 * k * k - 5 * k, c[i % c.length]); } };
// A shield over a mouth: from (x, a) to (x, b), bulging out to side d.
function shield(P, x, a, b, d, t, k = 1) { if (k <= 0) return; const lit = col('#d8f5ff'), mid = col('#6cc8f2'), low = col('#2f6f93'); for (let y = a; y <= b; y++) { const u = (y - (a + b) / 2) / ((b - a) / 2 + .5), q = x + d * 7 * sqrt(max(0, 1 - u * u)); for (let i = 0; i < 7; i++) { const px = round(q - d * i), h = hash(px + floor(t * 6), y); if (bay(px, y) > k) continue; const c = i === 0 ? (h > .75 ? lit : mid) : i === 1 ? low : (px + y * 2 + floor(t * 9)) % 9 === 0 ? mid : 0; if (c) P.dot(px, y, c); } } }
// ------------------------------------------------------------------------------------------------------
// PART 1, the side view: one stage in LOOP seconds.
// ------------------------------------------------------------------------------------------------------
const LOOP = 21, STEPS = [[0, 'Leave the safe room'], [2.7, 'Climb on limited energy'], [6.3, 'Mine crystals, three hits each'], [8.6, 'Blast open a hidden short way'], [12.9, 'The bugs rise. Touched, you start over'], [17, 'Reach the next safe room'], [18.3, 'Three crystals buy one upgrade']];
const scene = (() => {
  const W = 540, H = 196, P = picture(W, H), LAMPS = [[156, 138, 62], [214, 92, 74], [160, 54, 58], [250, 52, 52], [352, 62, 66], [377, 36, 40]];
  const cave = (x, y) => min(
    box(x, y, 128, 124, 194, 172, 9), box(x, y, 182, 168, 197, 230, 2), box(x, y, 142, 40, 258, 128, 16), tube(x, y, 256, 58, 340, 58, 9), box(x, y, 334, 28, 388, 106, 12), box(x, y, 126, 154, 150, 178), box(x, y, 376, 32, 396, 56));
  const tunnel = (x, y) => min(tube(x, y, 262, 117, 300, 116, 8), tube(x, y, 300, 116, 326, 101, 8), tube(x, y, 326, 101, 346, 95, 8));
  const slope = x => x < 300 ? 126 : x < 338 ? mix(126, 104, (x - 300) / 38) : 104;
  const solid = shut => (x, y) => min(box(x, y, 60, 176, 180, 240), box(x, y, 196, 126, 262, 240), box(x, y, 100, 80, 164, 88), box(x, y, 338, 104, 420, 240), box(x, y, 388, 54, 470, 104), x >= 262 && x < 338 ? slope(x) - y < 0 ? -(y - slope(x)) - 1 : 9 : 9, shut ? box(x, y, 261, 60 + 34, 340, 130) : 9);
  dig(P, (x, y) => min(cave(x, y), tunnel(x, y)), solid(false), LAMPS); room(true); dress();
  const after = P.buf.slice(), airAfter = P.air.slice();
  dig(P, cave, solid(true), LAMPS); room(true); dress();
  // The cracked wall.
  const crack = col('#0e0b07'), pale = col('#b9a27c'), pale2 = col('#8f7a58'), pale3 = col('#5f4f38');
  for (let y = 90; y < 132; y++) for (let x = 254; x < 282; x++) {
    const i = y * W + x; if (P.air[i] || !airAfter[i]) continue;
    const c = noise(x / 3, y / 3.4), deep = (x - 262) / 18 + (bay(x, y) - .5) * .5; if (deep > 1) continue;
    P.buf[i] = abs(c - .5) < .045 || abs(noise(x / 4 + 9, y / 4) - .5) < .035 ? crack : deep > .55 ? pale3 : c > .52 ? pale : pale2;
  }
  const before = P.buf.slice(), airBefore = P.air.slice();

  // Both safe rooms: bright, a desk, screens.
  function room() {
    for (const [x0, y0, x1, y1] of [[72, 146, 127, 176], [395, 24, 456, 54]]) {
      const A = ['#8f989c', '#c5cdd0', '#e8eeef', '#5c666b', '#8a5a34', '#6d4526', '#2d3437'].map(col);
      P.rect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4, A[3]);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const v = 1 - (y - y0) / 40 + bay(x, y) * .25; P.buf[y * W + x] = y > y1 - 9 ? ((x & 3) ? A[4] : A[5]) : v > .98 ? A[2] : v > .55 ? A[1] : A[0]; P.air[y * W + x] = 2; }
      P.rect(x0 + 8, y0, x1 - x0 - 16, 2, col('#ffffff')); P.rect(x0, y1 - 1, x1 - x0, 1, A[6]);
      const right = x0 > 200, sx = right ? x1 - 34 : x0 + 5;
      for (let i = 0; i < 3; i++) { P.rect(sx + i * 9, y0 + 5, 8, 10, col('#0f3f42')); P.rect(sx + i * 9 + 1, y0 + 6, 6, 5, col('#1f7c78')); P.rect(sx + i * 9 + 1, y0 + 12, 6, 2, col('#7ff0e0')); }
      P.rect(sx - 1, y1 - 8, 28, 2, col('#dfe6e8')); P.rect(sx + 1, y1 - 6, 2, 5, A[3]); P.rect(sx + 22, y1 - 6, 2, 5, A[3]);
      // The mouth: a frame, open to the cave.
      const mx = right ? x0 - 4 : x1; for (let y = y1 - 20; y < y1; y++) for (let x = mx; x < mx + 4; x++) { P.buf[y * W + x] = y < y1 - 18 ? A[3] : A[0]; P.air[y * W + x] = 2; } P.rect(mx, y1 - 1, 4, 1, A[6]);
    }
  }
  function dress() {
    // The rope bridge of the long way, lanterns, gold rock.
    const plank = col('#a5673a'), dark = col('#5a3820'), rope = col('#c39a5e');
    for (let x = 164; x < 262; x++) { const y = round(78 + sin((x - 164) / 98 * PI) * 5 - (x - 164) * .1); P.dot(x, y, (x & 3) ? plank : dark); P.dot(x, y + 1, dark); P.dot(x, y - 7, rope); if (x % 8 === 4) P.line(x, y - 7, x, y, rope); }
    for (const [x, y] of LAMPS) { lamp(P, x, y); P.line(x, y - 9, x, y - 5, dark); }
    const gold = ['#7a3d10', '#c96a1c', '#f0932f', '#ffd27a'].map(col);
    for (const [x, y, r] of [[182, 146, 4], [174, 153, 3], [186, 157, 3], [166, 144, 2], [238, 80, 4], [230, 88, 3], [244, 90, 3], [222, 78, 2], [368, 74, 4], [376, 83, 3], [361, 70, 2], [372, 65, 2], [152, 66, 3], [146, 60, 2]]) for (let j = -r; j <= r; j++) for (let i = -r - 1; i <= r + 1; i++) { const q = hypot(i / (r + .9), j / (r + .2)); if (q < 1 && P.air[(y + j) * W + x + i]) P.dot(x + i, y + j, hypot(i + 1, j + 1) < 1.2 && r > 2 ? gold[3] : q > .8 ? gold[0] : j < 0 ? gold[2] : gold[1]); }
  }

  const GEMS = [[236, 116, 6.45, 7.95], [307, 113, 11.45, 11.95], [352, 93, 13, 14]];
  // The climber at t.
  function man(t) {
    const go = (a, b, x0, x1, y0, y1, pose, pace) => { const k = span(t, a, b); return {x: mix(x0, x1, k), y: mix(y0, y1, k), d: x1 < x0 ? -1 : 1, pose, k: abs(x1 - x0) / pace * k}; };
    if (t < 1.1) return {x: 98, y: 176, pose: 'stand', d: t < .5 ? -1 : 1, k: .25};
    if (t < 2.5) return go(1.1, 2.5, 98, 173, 176, 176, 'walk', 15);
    if (t < 3) { const k = span(t, 2.5, 3); return {x: mix(173, 190, k), y: 176 - sin(k * PI * .72) * 21, d: 1, pose: 'jump', k: 0}; }
    if (t < 5.5) { const k = span(t, 3, 5.5) * 32; return {x: 190, y: 160 - k, y0: 160, d: 1, pose: 'climb', k, wall: 196}; }
    if (t < 5.8) { const k = ease(span(t, 5.5, 5.8)); return {x: mix(190, 201, k), y: mix(128, 126, k), d: 1, pose: 'walk', k: .1}; }
    if (t < 6.4) return go(5.8, 6.4, 201, 227, 126, 126, 'walk', 15);
    if (t < 7.95) return {x: 227, y: 126, d: 1, pose: 'hit', k: (t - 6.4) / .5 % 1};
    if (t < 8.6) return go(7.95, 8.6, 227, 240, 126, 126, 'walk', 15);
    if (t < 9.3) return {x: 240, y: 126, d: 1, pose: 'hold', k: 0};
    if (t < 9.6) return {x: 240, y: 126, d: 1, pose: 'throw', k: span(t, 9.3, 9.6)};
    if (t < 10.2) return go(9.6, 10.2, 240, 212, 126, 126, 'run', 17);
    if (t < 10.9) return {x: 212, y: 126, d: 1, pose: 'stand', k: .25};
    if (t < 11.7) { const m = go(10.9, 11.7, 212, 298, 126, 126, 'run', 17); return m; }
    if (t < 12) return {x: 298, y: 126, d: 1, pose: 'hit', k: (t - 11.4) / .3 % 1};
    if (t < 12.6) { const m = go(12, 12.6, 298, 343, 126, 104, 'run', 17); m.y = slope(m.x); return m; }
    if (t < 14.1) return {x: 343, y: 104, d: 1, pose: t < 13 ? 'stand' : 'hit', k: t < 13 ? .25 : (t - 13) / .36 % 1};
    if (t < 14.5) return go(14.1, 14.5, 343, 382, 104, 104, 'run', 17);
    if (t < 16.8) { const k = span(t, 14.5, 16.8) * 48; return {x: 382, y: 104 - k, y0: 104, d: 1, pose: 'climb', k, wall: 388}; }
    if (t < 17.05) { const k = ease(span(t, 16.8, 17.05)); return {x: mix(382, 393, k), y: mix(56, 54, k), d: 1, pose: 'walk', k: .1}; }
    if (t < 18.1) return go(17.05, 18.1, 393, 419, 54, 54, 'walk', 13);
    return {x: 419, y: 54, d: 1, pose: t < 19.6 && t > 18.3 ? 'throw' : 'stand', k: t < 18.3 ? .25 : (t - 18.3) / .4 % 1};
  }
  const BOOM = 10.6, RISE = 12.9;
  const level = t => t < RISE ? 230 : t < 17.6 ? mix(214, 62, ((t - RISE) / 4.7) ** 1.45) : 62 - 22 * ease((t - 17.6) / 1.6);
  function draw(t) {
    const open = t >= BOOM; P.buf.set(open ? after : before); P.air.set(open ? airAfter : airBefore);
    const m = man(t);
    // A sleeper on the long way, breathing.
    foe(P, 150, 72 + (sin(t * 2) > 0 ? 0 : 1), 1, 0); foe(P, 236, 60, 2, 1);
    for (const [x, y, a, b] of GEMS) { const n = b - a > .9 ? 3 : 2, hits = t < a ? 0 : min(n, floor((t - a) / (b - a) * n + .15)); if (t < b && (open || x !== 307)) { crystal(P, x, y, hits); P.glow(x, y, 15, 40, 110, 150, .8, true); } if (t > a) for (let i = 1; i <= n; i++) spark(P, x, y, (t - a - (b - a) / n * i + .02) / .45, i === n ? 14 : 6, [CRYSTAL.a, CRYSTAL.b], i, i === n ? 17 : 9); }
    if (t > 2.4 && t < 17.3 || open) P.glow(m.x + 4 * (m.d || 1), m.y - 12, 26, 70, 52, 26, .8, true);
    // The bomb: thrown at 9.55, off at BOOM.
    if (t > 8.7 && t < BOOM) {
      const u = t - 9.55, bx = u < 0 ? m.x + 5 : min(257, 245 + u * 34), by = u < 0 ? (t < 9.3 ? 115 : mix(113, 108, span(t, 9.3, 9.55))) : min(123, 110 - 26 * u + 90 * u * u), tick = sin(PI * 2 * 1.4 * (t - 8.7) ** 1.75) > 0;
      P.rect(bx - 2, by - 2, 5, 5, tick ? col('#ff4a22') : col('#17171f')); P.dot(bx - 1, by - 1, col(tick ? '#ffd9c8' : '#8a8a9c')); P.dot(bx + 1, by - 3, col('#a5673a')); P.dot(bx + 2, by - 4, col(tick ? '#fff3b8' : '#ffb271')); if (tick) P.glow(bx, by, 17, 190, 60, 20, .9, true);
    }
    if (t >= BOOM && t < BOOM + 1.3) {
      const k = (t - BOOM) / 1.3, r = 26 * ease(k * 3.4), C = ['#fff7d6', '#ffd27a', '#ff9a3c', '#c4511c', '#6b4a35', '#4a3c27'].map(col);
      for (let j = -30; j <= 30; j++) for (let i = -34; i <= 34; i++) { const q = hypot(i, j) / (r + .1) + (noise(i / 4 + t * 7, j / 4) - .5) * .7, a = 266 + i, b = 113 + j - k * 6; if (q < 1 && P.air[round(b) * W + a] && bay(a, round(b)) > k * 1.15 - .2) P.dot(a, b, C[min(5, floor(q * 2.2 + k * 4.6))]); }
      P.glow(262, 112, 74 * (1 - k), 230, 130, 50, 1.2 * (1 - k), true);
      spark(P, 262, 114, (t - BOOM) / 1.1, 34, ['#b9a27c', '#8f7a58', '#ffd27a'].map(col), 5, 60);
    }
    climber(P, m);
    // Three crystals go into the desk; the screen answers.
    if (t > 18.3) { for (let i = 0; i < 3; i++) { const k = span(t, 18.35 + i * .4, 18.75 + i * .4); if (k > 0) { const x = mix(423, 429 + i * 5, k), y = mix(44, 45, k) - sin(k * PI) * 5; P.dot(x, y, CRYSTAL.a); P.dot(x, y - 1, CRYSTAL.b); P.dot(x, y + 1, CRYSTAL.c); } } if (t > 19.7) { P.rect(432, 30, 6, 5, floor(t * 6) % 2 && t < 20.2 ? col('#ffffff') : col('#7ff0e0')); P.sprite(433, 30, ['..#..', '.###.', '#####', '..#..', '..#..'], {'#': col('#0f3f42')}); P.glow(435, 34, 18, 30, 90, 80, .8); } }
    const shake = t > RISE - .6 && t < 17.8 ? 1 : 0;
    if (t > RISE) ocean(P, level(t), t, 128, 392);
    shield(P, 127, 156, 175, 1, t, 1 - ease((t - .55) / .5)); shield(P, 392, 35, 53, -1, t, ease((t - 17.25) / .35));
    // Dark at both ends of the loop.
    const dim = max(1 - t / .45, (t - LOOP + .5) / .5); if (dim > 0) for (let i = 0; i < P.buf.length; i++) if (bay(i % W, i / W | 0) < dim) P.buf[i] = ROCK;
    return {m, shake};
  }
  const keys = (t, list) => { let i = 0; while (i < list.length - 2 && t > list[i + 1][0]) i++; return mix(list[i][1], list[i + 1][1], span(t, list[i][0], list[i + 1][0])); };
  return {W, H, P, draw, man,
    // What the display shows: the stage's 3 minutes run from the first step out to the ocean.
    left: t => max(0, NUM.TIME * (1 - span(t, 1.9, RISE))),
    energy: t => keys(t, [[0, 100], [2.8, 100], [3, 94], [5.5, 42], [5.8, 42], [6.3, 100], [14.5, 100], [16.8, 26], [17.1, 26], [17.6, 100], [LOOP, 100]]),
    crystals: t => t > 18.75 ? max(0, 3 - floor((t - 18.35) / .4)) : GEMS.filter(g => t >= g[3]).length, bomb: t => t < 9.55};
})();

host.classList.add('stage');
host.innerHTML=`<div class="scene"><canvas class="px" aria-label="One stage from the side: you leave a safe room, climb, mine crystals, blast a wall, outrun the bugs and reach the next safe room"></canvas><div class="hud" aria-hidden="true"><b class="clock">3:00</b><div class="energy"><i></i></div><div class="carry"><i class="gem"></i><i class="gem"></i><i class="gem"></i><i class="bomb"></i></div></div><button type="button" class="pause">Pause</button></div><ol class="steps"></ol>`;
const $=q=>host.querySelector(q),canvas=$('canvas'),btn=$('.pause'),list=$('.steps'),ctx=canvas.getContext('2d'),clock=$('.clock'),energy=$('.energy i'),gems=[...host.querySelectorAll('.gem')],bomb=$('.bomb');
let t=STILL?15.4:0,on=!STILL,step=-1,view=400,seen=false,last=0,raf=0;
STEPS.forEach(([at,name])=>{const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{t=at+.02;show();};l.append(b);list.append(l);});const items=[...list.children];
function show(){
  const {m,shake}=scene.draw(t),x=round(view>410?264-view/2:max(56,min(472-view,m.x-view*.45)))+(shake?round(sin(t*41)):0);
  ctx.fillStyle='#14171a';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.putImageData(scene.P.img,-x,shake?round(sin(t*53)*.8):0);
  const left=ceil(scene.left(t)-1e-6);clock.textContent=floor(left/60)+':'+String(left%60).padStart(2,'0');clock.classList.toggle('red',left<=NUM.WARN);
  energy.style.transform=`scaleX(${scene.energy(t)/100})`;const n=scene.crystals(t);gems.forEach((g,i)=>g.classList.toggle('got',i<n));bomb.classList.toggle('got',scene.bomb(t));
  let s=0;while(s<STEPS.length-1&&t>=STEPS[s+1][0])s++;if(s!==step){step=s;items.forEach((e,i)=>{e.classList.toggle('on',i===s);e.style.setProperty('--k',i<s?1:0);});}
  items[s].style.setProperty('--k',span(t,STEPS[s][0],s<STEPS.length-1?STEPS[s+1][0]:LOOP).toFixed(3));
}
// As many whole pixels as fit: no half ones.
function fit(){const w=host.clientWidth;if(!w)return;const z=w>1500?3:w>1000?2.6:w>680?2.2:2;view=min(scene.W,ceil(w/z));canvas.width=view;canvas.height=scene.H;canvas.style.width='100%';show();}
let wide=0;new ResizeObserver(()=>{const w=host.clientWidth;if(w!==wide){wide=w;requestAnimationFrame(fit);}}).observe(host);
const frame=now=>{raf=0;const dt=min(.05,(now-last)/1000);last=now;if(!host.isConnected)return;if(on&&seen){t+=dt;if(t>=LOOP)t=0;show();raf=requestAnimationFrame(frame);}},wake=()=>{if(!raf&&on&&seen){last=performance.now();raf=requestAnimationFrame(frame);}};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;wake();}).observe(host);
btn.onclick=()=>{on=!on;btn.textContent=on?'Pause':'Play';wake();};btn.textContent=on?'Pause':'Play';
window.stageAt=s=>{on=false;btn.textContent='Play';t=s;show();};
}
