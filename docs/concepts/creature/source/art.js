'use strict';
// Creature look concepts: a small procedural Three.js scene. Each style builds the three legs, the core and a
// shot-off stump from swept tubes whose radius, colour, roughness and glow are written per vertex.
const A = (() => {
  const V = THREE.Vector3, W = 480, H = 270, PI = Math.PI;
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  const scene = new THREE.Scene();
  let root = new THREE.Group(); scene.add(root);
  const cam = new THREE.PerspectiveCamera(70, W / H, .01, 60);

  // ---------- small maths ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const wrap = a => { a = (a + PI) % (2 * PI); if (a < 0) a += 2 * PI; return a - PI; };
  function h3(x, y, z) { let n = (x * 374761393 + y * 668265263 + z * 1440662683) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  function vn(x, y, z) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let u = x - X, v = y - Y, w = z - Z;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(h3(X, Y, Z), h3(X + 1, Y, Z), u), l(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), u), v),
      l(l(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), u), l(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), u), v), w);
  }
  function fbm(x, y, z, o = 4) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x, y, z); n += a; x *= 2.07; y *= 2.07; z *= 2.07; a *= .5; } return s / n; }
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const C = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const ZERO = [0, 0, 0], RED = [1, .09, .035];

  // ---------- black mode (the small swarm): everything near-black, no glow ----------
  let BK = false;
  const blk = c => BK ? mix(mul(c, .1), [.0035, .0035, .005], .5) : c;

  // ---------- material with per-vertex roughness and glow ----------
  function vmat(o = {}) {
    const P = o.phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const m = new P({ vertexColors: true, roughness: 1, metalness: o.metal || 0, envMapIntensity: o.env ?? .35, side: o.side || THREE.FrontSide });
    if (o.phys) { m.sheen = o.sheen ?? 0; m.sheenColor = new THREE.Color(o.sheenColor || 0xffffff); m.sheenRoughness = o.sheenRough ?? .5; m.clearcoat = o.clearcoat || 0; m.clearcoatRoughness = o.ccr ?? .3; }
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aGlow;attribute float aRough;varying vec3 vGlow;varying float vRough;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow=aGlow;vRough=aRough;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGlow;varying float vRough;')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vRough;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vGlow;');
    };
    if (BK) { m.sheen = 0; m.clearcoat = 0; }
    return m;
  }
  function finishGeo(pos, col, glw, ro, idx) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('aGlow', new THREE.Float32BufferAttribute(glw, 3));
    g.setAttribute('aRough', new THREE.Float32BufferAttribute(ro, 1));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function pushV(o, p, r) {
    o.pos.push(p.x, p.y, p.z); const c = blk(r.c || [.5, .5, .5]); o.col.push(c[0], c[1], c[2]);
    const g = BK ? ZERO : (r.g || ZERO); o.glw.push(g[0], g[1], g[2]); o.ro.push(BK ? Math.max(.38, r.ro ?? .5) : (r.ro ?? .5));
  }
  const mesh = (g, m, shadow = true) => { const x = new THREE.Mesh(g, m); x.castShadow = shadow; x.receiveShadow = true; return x; };

  // Sweep a ring of `ring` points along curve(t), t 0..1, with parallel-transported frames (n0: theta 0).
  // prof(t, th, fr) -> {r, c, g, ro}. Returns {mesh, frames, len, at(t)}.
  function sweep(curve, n, ring, prof, o = {}) {
    const pts = []; for (let i = 0; i <= n; i++) pts.push(curve(i / n));
    const Ts = pts.map((p, i) => pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize());
    let N = (o.n0 || new V(0, 1, 0)).clone(); N.addScaledVector(Ts[0], -N.dot(Ts[0]));
    if (N.lengthSq() < 1e-8) { N = new V(1, 0, 0).addScaledVector(Ts[0], -Ts[0].x); if (N.lengthSq() < 1e-8) N = new V(0, 0, 1).addScaledVector(Ts[0], -Ts[0].z); }
    N.normalize();
    let len = 0; for (let i = 1; i <= n; i++) len += pts[i].distanceTo(pts[i - 1]);
    const out = { pos: [], col: [], glw: [], ro: [] }, idx = [], frames = [];
    const dir = new V(), q = new V();
    for (let i = 0; i <= n; i++) {
      const T = Ts[i]; if (i > 0) { N.addScaledVector(T, -N.dot(T)).normalize(); }
      const B = new V().crossVectors(T, N);
      const fr = { P: pts[i], T, N: N.clone(), B, len, dir };
      frames.push(fr);
      for (let j = 0; j < ring; j++) {
        const th = j / ring * 2 * PI; dir.copy(fr.N).multiplyScalar(Math.cos(th)).addScaledVector(B, Math.sin(th));
        const r = prof(i / n, th, fr, j);
        q.copy(pts[i]).addScaledVector(dir, r.r); if (r.off) q.add(r.off);
        pushV(out, q, r);
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < ring; j++) {
      const a = i * ring + j, b = i * ring + (j + 1) % ring, c = a + ring, d = b + ring; idx.push(a, b, c, b, d, c);
    }
    if (o.cap !== false) {
      const fr = frames[n], ap = pts[n].clone().addScaledVector(fr.T, o.capLen || 0);
      const r = o.capProf ? o.capProf() : prof(1, 0, fr, 0); pushV(out, ap, r);
      const a0 = n * ring, k = (n + 1) * ring; for (let j = 0; j < ring; j++) idx.push(a0 + j, a0 + (j + 1) % ring, k);
    }
    const m = mesh(finishGeo(out.pos, out.col, out.glw, out.ro, idx), o.mat || vmat(o.matOpts));
    const at = t => frames[Math.round(clamp(t) * n)];
    return { mesh: m, frames, len, at };
  }
  // A deformed ellipsoid: fn(d unit dir) -> {r, c, g, ro}.
  function blob(rx, ry, rz, fn, mo, ws = 44, hs = 30) {
    const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position, out = { pos: [], col: [], glw: [], ro: [] }, d = new V();
    for (let i = 0; i < p.count; i++) {
      d.set(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const r = fn(d);
      pushV(out, new V(d.x * rx * r.r, d.y * ry * r.r, d.z * rz * r.r), r);
    }
    return mesh(finishGeo(out.pos, out.col, out.glw, out.ro, [...g.index.array]), vmat(mo));
  }
  // A tapering spike/hair from base along dir, bending toward bend (a vector) by amount.
  function spike(base, dir, len, r0, col, o = {}) {
    const d = dir.clone().normalize(), b = (o.bend || new V()).clone();
    const curve = t => base.clone().addScaledVector(d, t * len).addScaledVector(b, t * t * len);
    return sweep(curve, o.n || 5, o.ring || 5, (t) => ({ r: r0 * Math.pow(1 - t, o.pow ?? 1) + r0 * .05, c: o.colFn ? o.colFn(t) : col, ro: o.ro ?? .5, g: o.glow }), { matOpts: o.mo, n0: o.n0 }).mesh;
  }
  // Radial glow texture + additive sprite.
  const radTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  function glowSprite(pos, size, color, op = .6) { if (BK) return null; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radTex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(pos); s.scale.setScalar(size); return s; }

  // ---------- environment & stage ----------
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = (() => {
    const s = new THREE.Scene(), c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, '#2c2826'); gr.addColorStop(.48, '#5a4c3c'); gr.addColorStop(.52, '#2a2018'); gr.addColorStop(1, '#100c08');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide })));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4, 3) })); p.position.set(-3, 6, 3); p.lookAt(0, 0, 0); s.add(p);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1.4, 2.2) })); p2.position.set(5, 3, -4); p2.lookAt(0, 0, 0); s.add(p2);
    return pmrem.fromScene(s, .02).texture;
  })();
  function stoneTex(w, h, rows, cols, base, o = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = '#0c0907'; g.fillRect(0, 0, w, h);
    const rh = h / rows; let s0 = o.seed || 3; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
    for (let r = 0; r < rows; r++) {
      let x = -R() * w / cols;
      while (x < w) {
        const bw = w / cols * (.7 + .6 * R()), k = .75 + .45 * R(), cc = new THREE.Color(base).multiplyScalar(k);
        for (const dx of [0, w]) { g.fillStyle = '#' + cc.getHexString(); g.fillRect(x + 3 - dx, r * rh + 3, bw - 6, rh - 6); g.fillStyle = 'rgba(255,240,210,.08)'; g.fillRect(x + 3 - dx, r * rh + 3, bw - 6, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 3 - dx, r * rh + rh - 7, bw - 6, 4); }
        x += bw;
      }
    }
    for (let i = 0; i < 9000; i++) { g.fillStyle = R() < .5 ? `rgba(255,240,220,${R() * .1})` : `rgba(0,0,0,${R() * .22})`; g.fillRect(R() * w | 0, R() * h | 0, R() < .9 ? 1 : 2, 1); }
    g.strokeStyle = 'rgba(0,0,0,.5)'; for (let i = 0; i < 14; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (R() - .5) * 24; y += (R() - .5) * 24; g.lineTo(x, y); } g.stroke(); }
    if (o.moss) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${60 + R() * 30},${80 + R() * 40},30,${R() * .35})`; g.beginPath(); g.arc(R() * w, (Math.floor(R() * rows) + (R() < .5 ? 0 : 1)) * rh + (R() - .5) * 8, 2 + R() * 6, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const floorTex = stoneTex(512, 512, 4, 3, '#4e4a42', { moss: true, seed: 7 }), wallTex = stoneTex(512, 512, 6, 3, '#4a4036', { seed: 11, moss: true });
  function stage(o = {}) {
    scene.remove(root); root = new THREE.Group(); scene.add(root);
    scene.background = new THREE.Color(o.bg ?? 0x140e0b); scene.fog = new THREE.Fog(o.bg ?? 0x140e0b, o.fogNear ?? 3.5, o.fogFar ?? 11);
    const ft = floorTex.clone(); ft.needsUpdate = true; ft.repeat.set(8, 8);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: ft, roughness: .92, envMapIntensity: .25 }));
    floor.rotation.x = -PI / 2; floor.receiveShadow = true; root.add(floor);
    const wt = wallTex.clone(); wt.needsUpdate = true; wt.repeat.set(4, 1.5);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshStandardMaterial({ map: wt, roughness: .95, envMapIntensity: .2 }));
    wall.position.set(0, 3, o.wallZ ?? -3.2); wall.receiveShadow = true; root.add(wall);
    const wall2 = wall.clone(); wall2.rotation.y = PI / 2; wall2.position.set(o.wallX ?? -3.4, 3, 0); root.add(wall2);
    root.add(new THREE.HemisphereLight(0x8a7a6a, 0x3a1a0a, .55));
    const key = new THREE.DirectionalLight(0xffd6a8, 2.1); key.position.set(2.2, 4.2, -1.2); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = sc.bottom = -3; sc.right = sc.top = 3; sc.near = .5; sc.far = 12; key.shadow.bias = -.0004; key.shadow.normalBias = .01;
    root.add(key, key.target);
    const rim = new THREE.DirectionalLight(0x9ab0ff, 1.3); rim.position.set(-2.5, 2.5, 3); root.add(rim);
    const bounce = new THREE.PointLight(0xff6a2a, 1.5, 6, 2); bounce.position.set(2, .2, 1.5); root.add(bounce);
  }

  // ---------- leg geometry helpers ----------
  const bez = (q, t) => new V().addScaledVector(q[0], (1 - t) * (1 - t)).addScaledVector(q[1], 2 * t * (1 - t)).addScaledVector(q[2], t * t);
  // The leg's curve and theta-0 direction (the outside of the bow: the back of the leg).
  function legSetup(q, fb) {
    const K = q[1].clone().sub(q[0].clone().add(q[2]).multiplyScalar(.5));
    let n0 = K.clone().negate(); if (n0.length() < .02) n0 = fb ? fb.clone() : new V(0, 1, 0);
    return { curve: t => bez(q, t), n0: n0.normalize() };
  }

  // ---------- pose (from the game's flipper walk) ----------
  function getPose(S, s, o = {}) {
    const F = flipperKind({ scale: S }), heading = o.heading || 0;
    const w = F.walker(o.start || [0, 0], heading, { rand: () => .5, side: o.side || 1 });
    if (s > 0) F.advance(w, F.PAUSE + s * F.STEP_TIME, F.dirOf(heading));
    const p = F.pose(w), tall = clamp((p.hub[1] - F.LOW) / (F.TALL - F.LOW)), Y = .02 * S;
    const v = a => new V(a[0], a[1] + Y, a[2]);
    if (o.low ?? LOWP) {
      // low spider stance: the junction near the ground, legs arching up to a knee above it, feet planted wide
      const hy = .13 * S + (p.hub[1] - F.LOW) * .55, hub = [p.hub[0], hy, p.hub[2]];
      // feet spread around the junction like a tripod (the walk puts them almost on a line)
      const pl = [0, 1, 2].filter(i => p.air !== i), dir = {}, rad = {};
      for (const i of pl) { const dx = p.feet[i][0] - hub[0], dz = p.feet[i][2] - hub[2], l = Math.hypot(dx, dz) || 1e-6; dir[i] = [dx / l, dz / l]; rad[i] = Math.max(l * 1.15, .62 * S); }
      for (let it = 0; it < 4; it++) for (const i of pl) { let mx = 0, mz = 0; for (const j of pl) if (j !== i) { mx += dir[j][0]; mz += dir[j][1]; } const n = pl.length - 1; let x = dir[i][0] - .45 * mx / n, z = dir[i][1] - .45 * mz / n, l = Math.hypot(x, z) || 1; dir[i] = [x / l, z / l]; }
      const legs = [0, 1, 2].map(i => {
        if (p.air === i) return { q: F.legCurve(hub, p.feet[i], p.f, true, p.s, tall).map(v), air: true };
        const dx = dir[i][0] * rad[i], dz = dir[i][1] * rad[i], ft = [hub[0] + dx, 0, hub[2] + dz];
        const apex = hy + .17 * S, q1 = [hub[0] + dx * .5, 2 * apex - (hy + ft[1]) / 2, hub[2] + dz * .5];
        return { q: [hub, q1, ft].map(v), air: false };
      });
      return { hub: v(hub), legs, f: p.f, S, heading: Math.atan2(-p.f[0], -p.f[1]) };
    }
    const legs = [0, 1, 2].map(i => ({ q: F.legCurve(p.hub, p.feet[i], p.f, p.air === i, p.s, tall).map(v), air: p.air === i }));
    return { hub: v(p.hub), legs, f: p.f, S, heading: Math.atan2(-p.f[0], -p.f[1]) };
  }

  let LOWP = false;
  // ---------- build a creature of a style ----------
  function creature(st, pose, o = {}) {
    BK = !!o.black; seed = o.seed || 5;
    const g = new THREE.Group(), S = pose.S, fb = new V(-pose.f[0], 0, -pose.f[1]);
    pose.legs.forEach((L, i) => {
      if (o.gone && o.gone[i]) {
        const d = L.q[1].clone().sub(L.q[0]).normalize(); d.y = Math.max(d.y, .15); d.normalize();
        g.add(st.stump(pose.hub, d, { S, i }));
        return;
      }
      g.add(st.leg(L.q, { S, air: L.air && !o.noAir, i, fb }));
    });
    const core = st.core({ S }); core.position.copy(pose.hub); core.rotation.y = pose.heading; g.add(core);
    if (st.webs) { BK = !!o.black; g.add(st.webs(pose, o)); }
    if (!BK && st.light) { const l = new THREE.PointLight(st.light, (st.lightI ?? 1.2) * (o.lightK ?? 1), .9 * S + .4, 2); l.position.copy(pose.hub); if (st.lightShadow && !o.noShadowLight) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -.002; } g.add(l); }
    const gs = !BK && st.glowSize ? glowSprite(pose.hub, st.glowSize * S, st.light, st.glowOp ?? .45) : null; if (gs) g.add(gs);
    BK = false; return g;
  }
  // A plain leg sweep with a style's profile.
  function legSweep(q, ctx, prof, o = {}) {
    const L = legSetup(q, ctx.fb);
    return sweep(L.curve, o.n || 110, o.ring || 16, (t, th, fr, j) => prof(t, th, fr, ctx, j), { n0: L.n0, matOpts: o.mo, capLen: o.capLen, cap: o.cap });
  }
  // A stump: the first part of the leg along dir, a torn end, and the style's wound.
  function stumpSweep(hub, dir, ctx, prof, wound, o = {}) {
    const Ls = (o.len || .2) * ctx.S, curve = t => hub.clone().addScaledVector(dir, t * Ls);
    const j0 = o.jag ?? .35;
    const sw = sweep(curve, 24, 16, (t, th, fr, j) => {
      const r = prof(t * (o.span || .26), th, fr, ctx, j);
      if (t > .92) { const k = ss(.92, 1, t); r.r *= 1 + (h3(j, 3, ctx.i) - .5) * j0 * k * 2; r.c = mix(r.c, wound.c, .6 * k); r.g = mix(r.g || ZERO, wound.g, k * .5); }
      return r;
    }, { n0: new V(0, 1, 0), matOpts: o.mo, capLen: -(o.recess ?? .02) * ctx.S, capProf: () => ({ c: wound.c, g: wound.g, ro: .2 }) });
    return sw;
  }

  // =====================================================================================
  // Styles
  // =====================================================================================
  const ORANGE = [1, .23, .05];
  const ST = {};

  // ---- 0: the current look (glossy black tubes, orange ball) ----
  ST.current = {
    name: 'Current', light: 0xff3a0c, lightI: .6, glowSize: .55, glowOp: .3,
    leg(q, ctx) {
      const S = ctx.S, sw = legSweep(q, ctx, (t) => ({ r: S * (.07 - .03 * t), c: C('#0b0b10'), ro: .25, g: ctx.air ? RED : ZERO }), { mo: { metal: .7, env: 1 }, ring: 10, n: 40 });
      const g = new THREE.Group(); g.add(sw.mesh);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(.045 * S, 10, 8), sw.mesh.material); tip.position.copy(q[2]); tip.castShadow = true; g.add(tip);
      return g;
    },
    core(ctx) { const m = new THREE.Mesh(new THREE.SphereGeometry(.13 * ctx.S, 16, 12), BK ? new THREE.MeshStandardMaterial({ color: 0x0b0b10, metalness: .7, roughness: .25 }) : new THREE.MeshStandardMaterial({ color: 0x3a0800, emissive: 0xff3a0c, metalness: .3, roughness: .4 })); m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; },
    stump(hub, dir, ctx) {
      const S = ctx.S, g = new THREE.Group();
      const c = new THREE.Mesh(new THREE.CylinderGeometry(.045 * S, .06 * S, .1 * S, 7).translate(0, .05 * S, 0), new THREE.MeshBasicMaterial({ color: 0xff6a22 }));
      c.quaternion.setFromUnitVectors(new V(0, 1, 0), dir); c.position.copy(hub).addScaledVector(dir, .1 * S); g.add(c); return g;
    },
  };

  // ---- 1: Chitin ----
  {
    const J = [.34, .6, .84];
    const segOf = t => { let a = 0; for (let k = 0; k < 3; k++) { if (t < J[k]) return { k, u: (t - a) / (J[k] - a) }; a = J[k]; } return { k: 3, u: (t - a) / (1 - a) }; };
    const prof = (t, th, fr, ctx, j) => {
      const S = ctx.S, { k, u } = segOf(t), tw = wrap(th);
      let r = S * (.064 - .04 * t);
      if (k === 3) r = S * (.022 * Math.pow(1 - u, .75) + .0015);
      r *= 1 + .26 * Math.pow(Math.sin(PI * Math.min(1, u * 1.1)), 1.3);
      const jd = Math.min(...J.map(x => Math.abs(t - x))), pinch = Math.exp(-((jd / .011) ** 2));
      r *= 1 - .42 * pinch;
      const pl = (u * (k === 0 ? 1.6 : 1.4)) % 1; r *= 1 + .085 * pl * (1 - pinch);
      const keel = Math.exp(-(tw * tw) / .05); r *= 1 + (.3 * keel + .05 * Math.cos(6 * th)) * (1 - pinch);
      const n = fbm(t * 40, Math.cos(th) * 3, Math.sin(th) * 3, 3), n2 = fbm(t * 160, Math.cos(th) * 8, Math.sin(th) * 8, 2);
      const stri = Math.pow(Math.abs(Math.sin(th * 9 + t * 4)), 6); r *= 1 - .025 * stri * (1 - pinch);
      let c = C('#150e0c');
      c = mix(c, C('#2a1810'), ss(1.6, 2.6, Math.abs(tw)));
      c = mix(c, C('#5a2810'), ss(.6, 1, u) * .55 * (1 - keel * .5));
      c = mix(c, C('#7a3a18'), ss(.82, .97, pl) * .5);
      c = mix(c, C('#4a3028'), ss(.25, .7, pinch));
      if (k === 3) c = mix(c, C('#a07038'), ss(.6, 1, u));
      c = mul(c, (.7 + .5 * n) * (.7 + .6 * n2) * (1 - .35 * stri));
      const ro = pinch > .3 ? .75 : (.25 + .45 * n2 + .2 * stri + .2 * ss(.82, .97, pl));
      let g = ZERO; if (ctx.air) g = mul(RED, 2.2 * ss(.2, .7, pinch));
      return { r, c, ro, g };
    };
    ST.chitin = {
      name: 'Chitin', light: 0xff5a14, lightI: 1.0, glowSize: .45, glowOp: .3, prof,
      leg(q, ctx) {
        const S = ctx.S, sw = legSweep(q, ctx, prof, { n: 140, ring: 16 }), g = new THREE.Group(); g.add(sw.mesh);
        const dark = C('#120a08');
        J.forEach((jt, ji) => {
          // keel spine just before each joint, bristles ringing the joint
          const f = sw.at(jt - .035), up = f.N.clone(), sp = spike(f.P.clone().addScaledVector(up, .05 * S * (1 - jt * .6)), up.clone().multiplyScalar(.5).add(f.T), .05 * S, .008 * S, C('#2a140c'), { ro: .3, bend: f.T.clone().multiplyScalar(.4) });
          g.add(sp);
          const fj = sw.at(jt + .006);
          for (let b = 0; b < 9; b++) {
            const a = b / 9 * 2 * PI + ji, d = fj.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(fj.B, Math.sin(a));
            g.add(spike(fj.P.clone().addScaledVector(d, .022 * S * (1 - jt * .5)), d.clone().addScaledVector(fj.T, .9), (.035 + .02 * h3(b, ji, 1)) * S, .0035 * S, dark, { ring: 3, n: 3 }));
          }
        });
        // hooked spur at the last joint and the claw tip
        const fs = sw.at(.86); g.add(spike(fs.P.clone().addScaledVector(fs.N, .012 * S), fs.N.clone().addScaledVector(fs.T, .6), .07 * S, .009 * S, C('#3a1c0c'), { bend: fs.T.clone().multiplyScalar(-.1).addScaledVector(fs.N, -.6), pow: .9, ro: .3, colFn: t => mix(C('#2a140a'), C('#b08048'), t) }));
        return g;
      },
      core(ctx) {
        const S = ctx.S, g = new THREE.Group();
        const body = blob(.135 * S, .11 * S, .175 * S, d => {
          const plate = ((d.z * .5 + .5) * 5) % 1, groove = ss(.86, 1, plate);
          const slit = Math.exp(-((d.x / .07) ** 2)) * ss(-.35, .2, d.y);
          const keel = Math.exp(-(((Math.abs(d.x) - .32) / .07) ** 2)) * ss(0, .5, d.y);
          let r = 1 + .07 * plate - .05 * groove - .3 * slit + .1 * keel;
          const n = fbm(d.x * 6, d.y * 6, d.z * 6, 3);
          let c = mix(C('#170e0b'), C('#4a2210'), plate * .5); c = mix(c, C('#2a1a12'), ss(-.2, -.7, d.y)); c = mul(c, .7 + .6 * n);
          c = mix(c, C('#ff8a3a'), slit * .4);
          return { r, c, ro: .25 + .35 * groove + .2 * n, g: mul([1, .3, .06], 4.5 * ss(.35, .9, slit)) };
        }, {}, 48, 32);
        g.add(body);
        // mandibles at the front, three small dorsal spines
        for (const sx of [-1, 1]) g.add(spike(new V(sx * .05 * S, -.04 * S, -.15 * S), new V(sx * .3, -.5, -1), .085 * S, .014 * S, C('#2a1208'), { bend: new V(-sx * .9, -.1, -.2), pow: .8, ro: .3, colFn: t => mix(C('#1a0c08'), C('#b08048'), t) }));
        for (let k = 0; k < 3; k++) for (const sx of [-1, 1]) g.add(spike(new V(sx * .045 * S, .095 * S, (-.06 + k * .07) * S), new V(sx * .4, 1, .5), .05 * S, .008 * S, C('#24120a'), { ro: .3 }));
        return g;
      },
      stump(hub, dir, ctx) {
        const S = ctx.S, g = new THREE.Group(), w = { c: C('#e0a030'), g: [1.6, .8, .12] };
        const sw = stumpSweep(hub, dir, ctx, prof, w, { jag: .7, recess: .025 }); g.add(sw.mesh);
        // jagged shell shards and a drop of glowing ichor
        const e = sw.at(1);
        for (let k = 0; k < 4; k++) { const a = k * 1.7, d = e.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.B, Math.sin(a)); g.add(spike(e.P.clone().addScaledVector(d, .045 * S), e.T.clone().addScaledVector(d, .3), (.025 + .02 * h3(k, 2, 2)) * S, .012 * S, C('#24140c'), { ring: 4, n: 3 })); }
        const drop = blob(.012 * S, .03 * S, .012 * S, () => ({ r: 1, c: C('#ffb040'), g: BK ? ZERO : [2, 1, .2], ro: .1 }), {}, 10, 8);
        drop.position.copy(e.P).addScaledVector(e.N, -.05 * S).add(new V(0, -.03 * S, 0)); g.add(drop);
        const gs = glowSprite(e.P, .12 * S, 0xffa030, .5); if (gs) g.add(gs);
        return g;
      },
    };
  }

  // ---- 2: Sinew ----
  {
    const prof = (t, th, fr, ctx) => {
      const S = ctx.S, a = t * fr.len / S;
      let r = S * (.066 * Math.pow(1 - t, .7) + .011);
      r *= 1 + .42 * Math.exp(-(((t - .27) / .1) ** 2)) + .2 * Math.exp(-(((t - .62) / .08) ** 2));
      const str = .5 + .5 * Math.cos(6 * (th + t * 3.2) + .7 * fbm(a * 4, 1, 1, 2)), gl = fbm(a * 6 + 4, Math.cos(th) * 2, Math.sin(th) * 2, 3);
      let cord = 0; for (const cc of [PI - .55, PI + .55]) cord += Math.exp(-((wrap(th - cc) / .17) ** 2)) * ss(.08, .2, t) * (1 - ss(.62, .76, t));
      const vv = Math.abs(fbm(a * 7, Math.cos(th) * 1.6, Math.sin(th) * 1.6, 4) - .5), vein = 1 - ss(0, .03, vv);
      const hoof = ss(.88, .92, t);
      r *= 1 + .4 * str * str - .16 + .26 * cord + .09 * vein * (1 - cord);
      if (t > .9) r = S * (.022 + .01 * Math.exp(-(((t - .94) / .025) ** 2))) * (1 - ss(.97, 1, t) * .7);
      let c = mix(C('#0e0203'), C('#8a2218'), Math.pow(str, 1.5)); c = mix(c, C('#4a1210'), .15);
      c = mix(c, C('#c09a86'), ss(.3, .7, cord)); c = mix(c, C('#3a2a6a'), vein * .9 * (1 - cord));
      c = mix(c, C('#1a120e'), hoof);
      c = mul(c, .8 + .4 * fbm(a * 20, th, 3, 2));
      const ro = hoof ? .55 : .3 + .3 * (1 - str) + .35 * ss(.4, .7, gl) + .2 * cord;
      const g = ctx.air ? mul(RED, 1.6 * (1 - str) * (1 - cord) * (1 - hoof)) : ZERO;
      return { r, c, ro, g };
    };
    ST.sinew = {
      name: 'Sinew', light: 0xff4a1a, lightI: 1.1, glowSize: .5, glowOp: .32, prof,
      leg(q, ctx) {
        const S = ctx.S, sw = legSweep(q, ctx, prof, { n: 160, ring: 30 }), g = new THREE.Group(); g.add(sw.mesh);
        // a loose tendon cord bridging the knee, and a hanging drip
        const a = sw.at(.2), b = sw.at(.58), m = a.P.clone().lerp(b.P, .5).addScaledVector(a.N.clone().add(b.N).normalize(), -.07 * S);
        const k = sweep(t => bez([a.P.clone().addScaledVector(a.N, -.04 * S), m, b.P.clone().addScaledVector(b.N, -.02 * S)], t), 24, 6, t => ({ r: .007 * S * (1 + .5 * Math.sin(t * PI)), c: C('#b89482'), ro: .3 }), { cap: false });
        g.add(k.mesh);
        const d = sw.at(.45), drop = blob(.008 * S, .02 * S, .008 * S, () => ({ r: 1, c: C('#5a0a0a'), ro: .05 }), {}, 8, 6);
        drop.position.copy(d.P).add(new V(0, -.06 * S, 0)); g.add(drop);
        return g;
      },
      core(ctx) {
        const S = ctx.S, g = new THREE.Group();
        g.add(blob(.15 * S, .13 * S, .155 * S, d => {
          const lump = fbm(d.x * 2.2 + 3, d.y * 2.2, d.z * 2.2, 3);
          const vv = Math.abs(fbm(d.x * 3.5, d.y * 3.5 + 7, d.z * 3.5, 4) - .5), vein = 1 - ss(0, .045, vv);
          const patch = ss(.55, .8, fbm(d.x * 2 + 5, d.y * 2, d.z * 2, 3));
          let c = mix(C('#4a1210'), C('#8a2a1c'), patch); c = mix(c, C('#1c0408'), vein);
          return { r: 1 + .22 * (lump - .5) + .06 * vein, c, ro: .32 + .3 * vein + .2 * lump, g: mul([1, .3, .06], 1.5 * patch * (1 - vein)) };
        }, { phys: true, sheen: .4, sheenColor: 0xff8a6a }, 64, 44));
        return g;
      },
      stump(hub, dir, ctx) {
        const S = ctx.S, g = new THREE.Group(), w = { c: C('#b01a14'), g: [.9, .05, .02] };
        const sw = stumpSweep(hub, dir, ctx, prof, w, { jag: .5 }); g.add(sw.mesh);
        const e = sw.at(1);
        for (let k = 0; k < 6; k++) {
          const a = k * 1.05 + .3, d = e.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.B, Math.sin(a)), base = e.P.clone().addScaledVector(d, .04 * S);
          const L = (.04 + .06 * h3(k, 7, 1)) * S;
          g.add(spike(base, e.T.clone().addScaledVector(d, .4), L, .008 * S, C('#8a1c16'), { bend: new V(0, -1.4, 0), pow: .6, ro: .15, colFn: t => mix(C('#6a1612'), C('#c09080'), t * (k % 2)) }));
        }
        const gs = glowSprite(e.P, .1 * S, 0xff2a10, .35); if (gs) g.add(gs);
        return g;
      },
    };
  }

  // ---- 3: Bone ----
  {
    const J = [.31, .6, .87];
    const prof = (t, th, fr, ctx) => {
      const S = ctx.S, a = t * fr.len / S, tw = wrap(th);
      let kn = 0; for (const j of J) kn = Math.max(kn, Math.exp(-(((t - j) / .042) ** 4)));
      let r = S * (.03 - .007 * t) * (1 + .75 * kn) * (1 + .22 * kn * Math.abs(Math.cos(th))) * (1 + .07 * Math.exp(-(tw * tw) / .15));
      if (t > .9) r = S * (.026 * Math.pow(1 - ss(.9, 1, t), .9) + .001);
      // dried sinew wrapped around the middle of each bone
      let wrapZ = 0; for (const z of [.17, .46, .74]) wrapZ = Math.max(wrapZ, 1 - ss(.035, .05, Math.abs(t - z) + .025 * (fbm(a * 9, Math.cos(th), Math.sin(th), 2) - .5)));
      const band = ((a / .022 + th / (2 * PI) + .3 * fbm(a * 20, Math.cos(th), Math.sin(th), 2)) % 1 + 1) % 1, wr = wrapZ * (band < .8 ? 1 : 0);
      r += S * .0075 * wr;
      const n = fbm(a * 14, Math.cos(th) * 2, Math.sin(th) * 2, 4);
      const crack = 1 - ss(0, .014, Math.abs(fbm(a * 9 + 3, Math.cos(th) * 1.4, Math.sin(th) * 1.4, 3) - .5));
      let c = mul(C('#b4a682'), .62 + .5 * n);
      c = mix(c, C('#4a3a26'), clamp(kn * .35 + ss(.8, 1, t) * .45 + ss(1.8, 2.8, Math.abs(tw)) * .3));
      c = mix(c, C('#2a1c12'), crack * .8);
      const wc = mix(C('#3a2012'), C('#6a3c20'), fbm(a * 60, Math.cos(th) * 3, Math.sin(th) * 3, 2));
      c = mix(c, wc, wr);
      const ro = wr ? .92 : .55 + .2 * n;
      const g = ctx.air ? mul([1, .25, .04], 3 * crack * (1 - wr)) : ZERO;
      return { r, c, ro, g };
    };
    const strip = (P, S, col, len) => sweep(t => P.clone().add(new V(.01 * S * Math.sin(t * 5), -t * len, .008 * S * t)), 8, 3, t => ({ r: .004 * S * (1 - t * .6), c: col, ro: .9 }), {}).mesh;
    ST.bone = {
      name: 'Bone', light: 0xff6a1c, lightI: .75, lightShadow: true, glowSize: .45, glowOp: .4, prof,
      leg(q, ctx) {
        const S = ctx.S, sw = legSweep(q, ctx, prof, { n: 150, ring: 14 }), g = new THREE.Group(); g.add(sw.mesh);
        const f = sw.at(.46); g.add(strip(f.P.clone().addScaledVector(f.N, -.03 * S), S, C('#2a170e'), .07 * S));
        const f2 = sw.at(.74); g.add(strip(f2.P.clone().addScaledVector(f2.B, .03 * S), S, C('#3a2214'), .05 * S));
        return g;
      },
      core(ctx) {
        const S = ctx.S, g = new THREE.Group(), boneC = C('#a89a78');
        // ember
        g.add(blob(.068 * S, .062 * S, .07 * S, d => { const n = fbm(d.x * 4, d.y * 4, d.z * 4, 4), crust = ss(.55, .7, n); return { r: 1 + .15 * (n - .5), c: mix(C('#ff8a2a'), C('#1a0c06'), crust), g: mul([1, .38, .08], 2.6 * (1 - crust)), ro: .8 }; }, {}, 24, 16));
        // spine with vertebrae, 6 rib pairs, sternum; one rib broken
        g.add(sweep(t => new V(0, .14 * S - .01 * S * Math.sin(t * PI), (-.17 + .34 * t) * S), 30, 8, t => ({ r: .014 * S * (1 + .35 * Math.abs(Math.sin(t * PI * 6))), c: mul(boneC, .85 + .2 * Math.sin(t * 40)), ro: .6 }), {}).mesh);
        for (let k = 0; k < 4; k++) {
          const z = (-.15 + k * .075) * S, R = .15 * S * (1 - k * .07);
          for (const sx of [-1, 1]) {
            const broken = k === 2 && sx > 0, end = broken ? .45 : .74 - .1 * h3(k, sx + 3, 1), tilt = .15 * (k - 1.5);
            const curve = t => { const a = t * end * PI; return new V(sx * R * Math.sin(a) * (1 + .08 * Math.sin(a * 2)), R * Math.cos(a) * .9, z + (.55 + tilt) * R * (1 - Math.cos(a)) * .45); };
            g.add(sweep(curve, 22, 7, t => ({ r: .016 * S * (1 - .4 * t) * (1 + .25 * Math.sin(t * 9 + k)) * (broken && t > .9 ? .6 : 1), c: mix(boneC, C('#3a2c1c'), .3 + .5 * t * h3(k, sx + 2, 9)), ro: .65 }), { n0: new V(0, 0, 1) }).mesh);
          }
        }
        g.add(sweep(t => new V(0, -.135 * S, (-.12 + .24 * t) * S), 10, 6, () => ({ r: .015 * S, c: mul(boneC, .8), ro: .6 }), {}).mesh);
        return g;
      },
      stump(hub, dir, ctx) {
        const S = ctx.S, g = new THREE.Group(), w = { c: C('#5a0e08'), g: [.5, .06, .02] };
        const sw = stumpSweep(hub, dir, ctx, prof, w, { jag: .9, span: .34, recess: .01 }); g.add(sw.mesh);
        const e = sw.at(1);
        for (let k = 0; k < 3; k++) { const a = k * 2.3 + .4, d = e.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.B, Math.sin(a)); g.add(spike(e.P.clone().addScaledVector(d, .02 * S), e.T.clone().addScaledVector(d, .15), (.03 + .03 * h3(k, 1, 4)) * S, .008 * S, C('#d0c4a0'), { ring: 4, n: 3, ro: .5 })); }
        g.add(strip(e.P.clone().addScaledVector(e.N, .03 * S), S, C('#2a170e'), .08 * S));
        return g;
      },
    };
  }

  // ---- 4: Root ----
  {
    const prof = (t, th, fr, ctx) => {
      const S = ctx.S, a = t * fr.len / S, sd = ctx.i * 7.3;
      const ang = th + 1.2 * t + .5 * fbm(a * 1.5 + sd, 1, 1, 2);
      const crack = Math.exp(-((Math.sin(ang * 4 + 2 * fbm(a * 5 + sd, Math.cos(th), Math.sin(th), 2)) / .3) ** 2)), ridge = Math.pow(Math.abs(Math.cos(ang * 4)), 2);
      const lump = fbm(a * 3 + sd, Math.cos(th) * 1.2, Math.sin(th) * 1.2, 3);
      let r = S * (.07 * Math.pow(1 - t, .65) + .008) * (1 + .5 * (lump - .5)) * (1 - .3 * crack + .06 * ridge);
      r *= 1 + .3 * Math.exp(-(((t - .5) / .04) ** 2)) * ss(0, 1, Math.cos(th - 1));
      if (t > .82) r *= 1 - .7 * ss(.82, 1, t);
      const up = fr.dir.y, n = fbm(a * 25, Math.cos(th) * 4, Math.sin(th) * 4, 3);
      let c = mul(mix(C('#3a3024'), C('#7a6a52'), ridge * ss(.3, .8, n)), .6 + .6 * n); c = mix(c, C('#0a0605'), crack * .95);
      const moss = ss(.4, .65, crack * .5 + fbm(a * 6 + 9, Math.cos(th) * 2, Math.sin(th) * 2, 3) * .9) * ss(-.15, .5, up) * (1 - ss(.55, .8, t));
      c = mix(c, mix(C('#3a5418'), C('#6a8a2a'), n), moss);
      const g = ctx.air ? mul([1, .2, .04], 2.4 * crack * (1 - moss)) : ZERO;
      return { r, c, ro: .85 + .1 * moss, g };
    };
    ST.root = {
      name: 'Root', light: 0xffa040, lightI: 1.0, glowSize: .4, glowOp: .35, prof,
      leg(q, ctx) {
        const S = ctx.S, sw = legSweep(q, ctx, prof, { n: 170, ring: 36 }), g = new THREE.Group(); g.add(sw.mesh);
        const bark = C('#2e2418'), foot = q[2];
        // rootlets fraying from the lower leg to the ground (or hanging, in the air)
        for (let k = 0; k < 6; k++) {
          const t0 = .74 + .03 * k, f = sw.at(t0), a = k * 1.1 + ctx.i, R = (.05 + .07 * h3(k, ctx.i, 3)) * S;
          let end;
          if (ctx.air) end = sw.at(.97).P.clone().addScaledVector(f.N, Math.cos(a) * R * .8).addScaledVector(f.B, Math.sin(a) * R * .8).addScaledVector(f.T, .05 * S).add(new V(0, -.04 * S, 0));
          else end = new V(foot.x + Math.cos(a) * R, .004 * S, foot.z + Math.sin(a) * R);
          const mid = f.P.clone().lerp(end, .5).addScaledVector(f.T, .03 * S).add(new V(0, .02 * S, 0));
          g.add(sweep(t => bez([f.P.clone(), mid, end], t), 14, 5, t => ({ r: .008 * S * Math.pow(1 - t, .8) + .0012 * S, c: mul(bark, .8 + .4 * h3(k, 1, 1)), ro: .9 }), {}).mesh);
        }
        // hanging moss threads and little hair-roots
        for (let k = 0; k < 3; k++) {
          const f = sw.at(.3 + .15 * k), P = f.P.clone().addScaledVector(f.N, -.035 * S), L = (.06 + .05 * h3(k, 4, ctx.i)) * S;
          g.add(sweep(t => P.clone().add(new V(.01 * S * Math.sin(t * 4 + k), -t * L, 0)), 8, 3, t => ({ r: .0035 * S * (1 - .5 * t), c: C('#5a6a3a'), ro: .95 }), {}).mesh);
        }
        return g;
      },
      core(ctx) {
        const S = ctx.S, g = new THREE.Group();
        g.add(blob(.155 * S, .14 * S, .16 * S, d => {
          const lump = fbm(d.x * 1.8 + 2, d.y * 1.8, d.z * 1.8, 3), ridges = Math.exp(-((Math.sin((Math.atan2(d.x, d.z) + d.y * 2) * 5 + 3 * lump) / .25) ** 2));
          const cx = d.x + .18 * Math.sin(d.y * 5 + d.z * 3), crack = Math.exp(-((cx / .1) ** 2)) * ss(-.4, .1, -d.z * .6 + d.y * .8);
          const n = fbm(d.x * 9, d.y * 9, d.z * 9, 3);
          let c = mul(C('#3a2c1e'), .55 + .7 * n); c = mix(c, C('#100a06'), ridges * .7);
          c = mix(c, C('#4e6a20'), ss(.55, .8, fbm(d.x * 3 + 4, d.y * 3, d.z * 3, 3)) * ss(.2, .7, d.y));
          c = mix(c, C('#ffb050'), crack * .3);
          return { r: 1 + .42 * (lump - .5) - .06 * ridges - .32 * crack, c, ro: .85, g: mul([1, .5, .12], 2 * ss(.35, .9, crack)) };
        }, {}, 48, 32));
        // two sprouting leaves on top
        for (const sx of [-1, 1]) {
          const base = new V(sx * .02 * S, .13 * S, .03 * S);
          g.add(sweep(t => base.clone().add(new V(sx * .05 * S * t, .06 * S * Math.sin(t * 2), .02 * S * t)), 10, 6, t => ({ r: .016 * S * Math.sin(t * PI) + .001 * S, c: C('#3a5a1a'), ro: .7 }), { n0: new V(0, 1, 0) }).mesh);
        }
        return g;
      },
      stump(hub, dir, ctx) {
        const S = ctx.S, g = new THREE.Group(), w = { c: C('#b89a6a'), g: ZERO };
        const sw = stumpSweep(hub, dir, ctx, prof, w, { jag: .8, recess: -.005 }); g.add(sw.mesh);
        const e = sw.at(1);
        for (let k = 0; k < 6; k++) { const a = k * 1.05, d = e.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.B, Math.sin(a)); g.add(spike(e.P.clone().addScaledVector(d, .03 * S), e.T.clone().addScaledVector(d, .1), (.02 + .04 * h3(k, 9, 2)) * S, .007 * S, C('#c0a070'), { ring: 4, n: 3, ro: .8 })); }
        for (let k = 0; k < 3; k++) { const b = blob(.008 * S, .011 * S, .008 * S, () => ({ r: 1, c: C('#ffb040'), g: [1.8, .9, .15], ro: .1 }), {}, 8, 6); b.position.copy(e.P).addScaledVector(e.N, (k - 1) * .025 * S).add(new V(0, -.03 * S * (1 + k * .4), 0)); g.add(b); }
        const gs = glowSprite(e.P, .1 * S, 0xffa040, .35); if (gs) g.add(gs);
        return g;
      },
    };
  }

  // ---- 5: Abyss ----
  {
    const TEAL = [.12, .9, .75];
    const prof = (t, th, fr, ctx) => {
      const S = ctx.S, a = t * fr.len / S, tw = wrap(th);
      let r = S * (.066 * Math.pow(1 - t, 1.25) + .004) * (1 + .05 * Math.sin(a * 55)) * (1 - .2 * Math.max(0, -Math.cos(th)));
      const ven = (1 - Math.cos(th)) / 2, n = fbm(a * 10, Math.cos(th) * 2, Math.sin(th) * 2, 4);
      let c = mix(C('#140a22'), C('#5a3a62'), Math.pow(ven, 1.5)); c = mix(c, C('#06030c'), ss(.55, .7, n) * (1 - ven));
      const lat = Math.exp(-(((Math.abs(tw) - PI / 2) / .08) ** 2));
      const dot = lat * (1 - ss(.03, .08, Math.abs(((a / .11) % 1) - .5)));
      const lineK = .14 * lat * (1 - t) + .7 * dot * (1 - t * .6);
      const g = ctx.air ? mul(RED, 1.6 * lat + .3) : mul(TEAL, lineK);
      return { r, c, ro: .32 + .15 * n, g };
    };
    const mo = { phys: true, sheen: 1, sheenColor: 0x7a5aaa, sheenRough: .45, env: .5 };
    ST.abyss = {
      name: 'Abyss', light: 0xff6a1a, lightI: .8, glowSize: .4, glowOp: .3, prof,
      leg(q, ctx) {
        const S = ctx.S, L = legSetup(q, ctx.fb), g = new THREE.Group();
        const sw = sweep(L.curve, 140, 16, (t, th, fr) => prof(t, th, fr, ctx), { n0: L.n0, matOpts: mo }); g.add(sw.mesh);
        // suckers along the underside
        const tor = new THREE.TorusGeometry(1, .32, 5, 10);
        const sm = new THREE.MeshStandardMaterial({ color: BK ? 0x08080c : 0x9a7aa0, roughness: .4, envMapIntensity: .4 });
        for (let t = .2; t < .9; t += .05) for (const off of [-.42, .42]) {
          const f = sw.at(t), th = PI + off, d = f.N.clone().multiplyScalar(Math.cos(th)).addScaledVector(f.B, Math.sin(th));
          const rr = S * (.066 * Math.pow(1 - t, 1.25) + .004) * .8, s = (.011 * (1 - t) + .003) * S;
          const m = new THREE.Mesh(tor, sm); m.position.copy(f.P).addScaledVector(d, rr); m.quaternion.setFromUnitVectors(new V(0, 0, 1), d); m.scale.setScalar(s); g.add(m);
        }
        // the whip tip curls: on the ground flat, in the air upward
        const e = sw.at(1), h = new V(e.T.x, 0, e.T.z); if (h.lengthSq() < 1e-4) h.set(L.n0.x, 0, L.n0.z); h.normalize();
        const side = ctx.air ? L.n0.clone().negate() : new V().crossVectors(new V(0, 1, 0), h), dir0 = ctx.air ? e.T.clone() : h;
        g.add(sweep(u => { const an = u * 1.7 * PI, rho = .045 * S * (1 - .55 * u); return e.P.clone().addScaledVector(dir0, rho * Math.sin(an)).addScaledVector(side, rho * (1 - Math.cos(an))); }, 30, 6, u => ({ r: .004 * S * (1 - .7 * u), c: C('#2a1a38'), ro: .35, g: BK ? ZERO : mul(TEAL, .15) }), { matOpts: mo }).mesh);
        return g;
      },
      core(ctx) {
        const S = ctx.S, g = new THREE.Group();
        g.add(blob(.15 * S, .125 * S, .15 * S, d => {
          const fold = Math.sin(Math.atan2(d.x, d.z) * 7 + d.y * 3) * (1 - Math.abs(d.y)), n = fbm(d.x * 5, d.y * 5, d.z * 5, 3);
          let c = mix(C('#1a0e2a'), C('#4a3058'), ss(0, -.8, d.y)); c = mix(c, C('#08040e'), ss(.55, .7, n));
          return { r: 1 + .05 * fold + .06 * (n - .5), c, ro: .35, g: mul(TEAL, .18 * (1 - ss(.02, .05, Math.abs(fbm(d.x * 7 + 3, d.y * 7, d.z * 7, 2) - .5) * 4))) };
        }, mo));
        // lidded eye on the front
        const eye = new THREE.Group(); eye.position.set(0, .05 * S, -.1 * S); eye.lookAt(new V(.5, .45, -1)); g.add(eye);
        eye.add(blob(.078 * S, .078 * S, .078 * S, d => {
          const ang = Math.acos(clamp(d.z, -1, 1)), iris = 1 - ss(.55, .65, ang), pupil = Math.exp(-((d.x / .1) ** 2)) * (1 - ss(.35, .5, ang)) * ss(-1, .9, 1);
          let c = mix(C('#1a1018'), C('#ff7a2a'), iris); c = mix(c, C('#050203'), pupil);
          return { r: 1, c, ro: .1, g: mul([1, .35, .07], 4 * iris * (1 - pupil) * (.6 + .4 * Math.cos(ang * 9))) };
        }, {}, 32, 24));
        const lidM = vmat(mo);
        for (const sy of [1, -1]) {
          const lid = blob(.088 * S, .088 * S, .088 * S, d => { const w = sy * d.y > .02 ? 1 : .0; return { r: w ? 1 + .03 * Math.sin(d.y * 40) : .5, c: C(sy > 0 ? '#2a1a3a' : '#4a3058'), ro: .35 }; }, mo, 32, 24);
          lid.rotation.x = -sy * .32; eye.add(lid);
        }
        // nodules
        for (let k = 0; k < 9; k++) { const a = k * 2.4, y = -.5 + .9 * h3(k, 2, 7), d = new V(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)); if (d.z < -.5 && d.y > -.2) continue; const m = blob(.012 * S, .012 * S, .012 * S, () => ({ r: 1, c: C('#6a4a7a'), ro: .3, g: mul(TEAL, .6) }), {}, 8, 6); m.position.set(d.x * .145 * S, d.y * .12 * S, d.z * .145 * S); g.add(m); }
        return g;
      },
      stump(hub, dir, ctx) {
        const S = ctx.S, g = new THREE.Group(), w = { c: C('#3a2048'), g: mul(TEAL, 1.2) };
        const sw = stumpSweep(hub, dir, ctx, (t, th, fr, c) => { const r = prof(t, th, fr, c); r.r *= 1 - .5 * ss(.14, .26, t) + .08 * Math.sin(th * 7) * ss(.18, .26, t); return r; }, w, { jag: .1, recess: -.01, mo }); g.add(sw.mesh);
        const e = sw.at(1);
        for (let k = 0; k < 3; k++) { const b = blob(.007 * S, .012 * S, .007 * S, () => ({ r: 1, c: C('#40ffd0'), g: mul(TEAL, 2), ro: .1 }), {}, 8, 6); b.position.copy(e.P).add(new V((k - 1) * .015 * S, -(.025 + .03 * k) * S, 0)); g.add(b); }
        const gs = glowSprite(e.P, .1 * S, 0x30e0c0, .35); if (gs) g.add(gs);
        return g;
      },
    };
  }

  // ---- Round 2: plain fleshy aliens (6-9), one family with different skins ----
  function fleshStyle(o) {
    const P = o.c;
    const prof = (t, th, fr, ctx) => {
      const S = ctx.S, a = t * fr.len / S, tw = wrap(th), sd = ctx.i * 5.1 + (o.seed || 0);
      // soft taper: thick root, whip-thin tip; a slight knee bulge on the back of the leg
      let r = S * (o.r0 * (1 - .4 * t) * Math.pow(1 - ss(.45, 1.02, t), o.taper) + o.r1);
      r *= 1 + .16 * Math.exp(-(((t - .25) / .1) ** 2)) + .12 * Math.exp(-(((t - .5) / .045) ** 2)) - .08 * Math.exp(-(((t - .4) / .06) ** 2));
      r += S * .007 * Math.exp(-(((t - .955) / .03) ** 2));
      r *= 1 + .1 * (fbm(a * 3 + sd, Math.cos(th), Math.sin(th), 2) - .5);
      // tendons under the skin (two cords on the underside) and veins
      let tend = 0; for (const cc of [PI - .7, PI + .6]) tend += Math.exp(-((wrap(th - cc) / .2) ** 2)) * ss(.1, .22, t) * (1 - ss(.7, .85, t));
      const vv = Math.abs(fbm(a * 6 + sd, Math.cos(th) * 1.4, Math.sin(th) * 1.4, 4) - .5), vein = (1 - ss(.01, .04, vv)) * (1 - ss(.75, .95, t));
      // wrinkles at the knee and the root
      const wr = (Math.exp(-(((t - .52) / .06) ** 2)) + .7 * Math.exp(-(((t - .17) / .05) ** 2))) * Math.pow(Math.abs(Math.sin(a * 70 + 2 * fbm(a * 4, th, 1, 2))), 3);
      r *= 1 + .1 * tend + .035 * vein - .03 * wr;
      let nod = 0;
      if (o.nodules) { const cell = Math.floor(a / .05), u = (a / .05) - cell, side = h3(cell, ctx.i, 4) < .5 ? 1.2 : -1.3; nod = Math.exp(-((u - .5) ** 2 / .02) - (wrap(th - side) ** 2 / .05)) * (t > .15 && t < .85 && h3(cell, ctx.i, 5) < .7 ? 1 : 0); r *= 1 + .18 * nod; }
      // colour: mottled skin, darker blotches, paler belly, darker tips
      const n = fbm(a * 9 + sd, Math.cos(th) * 2, Math.sin(th) * 2, 4), m = ss(.5, .68, fbm(a * 4 + sd + 9, Math.cos(th) * 1.5, Math.sin(th) * 1.5, 3));
      let c = mix(P.skin, P.belly, ss(1.6, 2.8, Math.abs(tw)));
      c = mix(c, P.blotch, m * o.blotch);
      if (o.spots) c = mix(c, P.blotch, (1 - ss(.08, .13, Math.abs(fbm(a * 14 + sd, Math.cos(th) * 3, Math.sin(th) * 3, 2) - .62))) * .9);
      c = mix(c, P.tendon, tend * .45); c = mix(c, P.vein, vein * o.veinK);
      c = mix(c, P.tip, ss(o.tipFrom, o.tipFrom + .3, t));
      c = mix(c, P.nod || P.belly, nod * .7);
      if (TELL) { const tl = 1 - ss(.1, .3, t); c = mix(c, C('#5e3c52'), tl * .8); c = mix(c, C('#2e1a34'), vein * tl); }
      c = mul(c, (.82 + .36 * n) * (1 - .35 * wr));
      // wet: mostly matte skin with small glints
      const glint = ss(.62, .72, fbm(a * 30 + sd, Math.cos(th) * 6, Math.sin(th) * 6, 2));
      const ro = clamp(o.rough - o.wet * glint - .15 * tend + .25 * wr, .08, 1);
      // the leg in the air: veins flush
      const g = ctx.air ? add(mul(o.flush, .75 * vein), mul(o.flush, .02 + .05 * tend)) : (o.veinGlow ? mul(o.veinGlow, vein * (1 - ss(.1, .4, t))) : ZERO);
      // a small bend at the knee: the leg's line kinks backward a little
      const off = fr.N.clone().multiplyScalar(S * .04 * Math.exp(-(((t - .5) / .1) ** 2)));
      return { r, c, ro, g, off };
    };
    const mo = { phys: true, sheen: o.sheen ?? .3, sheenColor: o.sheenColor || 0xffffff, sheenRough: .5, env: o.env ?? .3 };
    return {
      name: o.name, light: o.light, lightI: o.lightI ?? .5, glowSize: o.glowSize ?? 0, glowOp: .25, prof,
      leg(q, ctx) {
        const S = ctx.S, g = new THREE.Group();
        const sw = legSweep(q, ctx, prof, { n: 160, ring: 24, mo }); g.add(sw.mesh);
        return g;
      },
      core(ctx) {
        const S = ctx.S, g = new THREE.Group(), sd = o.seed || 0;
        g.add(blob(o.core[0] * S, o.core[1] * S, o.core[2] * S, d => {
          const big = fbm(d.x * 1.3 + sd, d.y * 1.3, d.z * 1.3, 2), lump = fbm(d.x * 2.6 + 3 + sd, d.y * 2.6, d.z * 2.6, 3);
          let r = (1 + .5 * (big - .5) + .22 * (lump - .5)) * (1 + .16 * Math.max(0, d.x) - .08 * Math.max(0, -d.y) + .1 * Math.max(0, d.y * -d.z));
          const vv = Math.abs(fbm(d.x * 3 + 7, d.y * 3, d.z * 3, 4) - .5), vein = 1 - ss(0, .025, vv);
          const wr = Math.pow(Math.abs(Math.sin((d.y * 9 + 3 * lump) * 3)), 4) * ss(-.2, -.8, d.y);
          const n = fbm(d.x * 8, d.y * 8, d.z * 8, 4), m = ss(.5, .68, fbm(d.x * 3 + 9, d.y * 3, d.z * 3, 3));
          let c = mix(P.skin, P.belly, ss(-.1, -.8, d.y)); c = mix(c, P.blotch, m * o.blotch); c = mix(c, P.vein, vein * o.veinK);
          let gl = ZERO, ro = clamp(o.rough - o.wet * ss(.62, .72, fbm(d.x * 14, d.y * 14, d.z * 14, 2)), .08, 1);
          const f = o.coreFeature;
          if (f === 'patch') { const p = ss(.55, .8, d.dot(new V(-.9, .15, .3).normalize()) + .25 * (lump - .5)); c = mix(c, P.patch, p * .7); r *= 1 - .04 * p; }
          if (f === 'seam') { const sx = d.x - .12 * Math.sin(d.z * 5), s = Math.exp(-((sx / .07) ** 2)) * ss(-.2, .3, d.y); const pk = s * Math.abs(Math.sin(d.z * 40)); r *= 1 - .14 * s + .03 * pk; c = mix(c, P.patch, s * .9); ro = Math.min(ro, .2 + .3 * (1 - s)); gl = mul(o.flush, .35 * s); }
          if (f === 'eyes') { for (const e of o.eyes) { const k = Math.exp(-((d.distanceTo(new V(...e).normalize()) / .1) ** 2)); c = mix(c, [.01, .008, .006], k); ro = Math.min(ro, .4 - .3 * k); r *= 1 + .03 * k; } }
          if (f === 'ember') { const thin = ss(.62, .78, fbm(d.x * 2.2 + 5, d.y * 2.2, d.z * 2.2, 3)) * (1 - vein); gl = mul([1, .28, .05], 1.1 * thin * ss(-.3, .4, d.y + .3)); c = mix(c, [.12, .03, .01], thin * .5); }
          c = mul(c, (.8 + .4 * n) * (1 - .3 * wr));
          return { r: r * (1 + .03 * vein - .03 * wr), c, ro, g: gl };
        }, mo, 56, 40));
        return g;
      },
      stump(hub, dir, ctx) {
        const S = ctx.S, g = new THREE.Group(), w = { c: o.wound, g: o.woundGlow || ZERO };
        const sw = stumpSweep(hub, dir, ctx, prof, w, { jag: .45, span: .3, recess: .015, mo }); g.add(sw.mesh);
        const e = sw.at(1);
        for (let k = 0; k < 4; k++) { const a = k * 1.6 + .5, d = e.N.clone().multiplyScalar(Math.cos(a)).addScaledVector(e.B, Math.sin(a)); g.add(spike(e.P.clone().addScaledVector(d, .03 * S), e.T.clone().addScaledVector(d, .3), (.025 + .035 * h3(k, 3, 8)) * S, .007 * S, o.wound, { bend: new V(0, -1.3, 0), pow: .6, ro: .2, colFn: t => mix(P.skin, o.wound, .4 + .6 * t) })); }
        const drop = blob(.008 * S, .02 * S, .008 * S, () => ({ r: 1, c: o.blood, g: o.woundGlow || ZERO, ro: .05 }), {}, 8, 6); drop.position.copy(e.P).add(new V(0, -.05 * S, 0)); g.add(drop);
        return g;
      },
    };
  }
  ST.pale = fleshStyle({ name: 'Pale', seed: 1, r0: .062, r1: .005, taper: .9, tipFrom: .55, blotch: .35, veinK: .35, rough: .55, wet: .35, sheen: .4, sheenColor: 0xd8e0f0,
    c: { skin: C('#b8b2a8'), belly: C('#d2ccc0'), blotch: C('#8a8478'), tendon: C('#e0dad0'), vein: C('#6a7aa0'), tip: C('#1e1a1c'), patch: C('#4a3238') },
    flush: [.9, .1, .05], coreFeature: 'patch', core: [.13, .12, .15], wound: C('#6a1418'), blood: C('#4a0a0e') });
  ST.raw = fleshStyle({ name: 'Raw', seed: 2, r0: .078, r1: .003, taper: 1.5, tipFrom: .6, blotch: .55, veinK: .45, rough: .5, wet: .4, sheen: .3, sheenColor: 0xffc0a8,
    c: { skin: C('#b88068'), belly: C('#cc9a80'), blotch: C('#6a3428'), tendon: C('#e0b8a0'), vein: C('#6a2030'), tip: C('#4a2018'), patch: C('#5a1418') },
    flush: [1, .12, .06], coreFeature: 'seam', core: [.15, .115, .14], wound: C('#8a1010'), blood: C('#6a0808') });
  ST.mottled = fleshStyle({ name: 'Mottled', seed: 3, r0: .064, r1: .004, taper: 1, tipFrom: .6, blotch: .5, veinK: .3, rough: .45, wet: .3, sheen: .7, sheenColor: 0xd8e090, spots: true, nodules: true,
    c: { skin: C('#6a6a3e'), belly: C('#a8a070'), blotch: C('#2e3018'), tendon: C('#8a8a5a'), vein: C('#3a3a20'), tip: C('#2a2418'), nod: C('#b0a878'), patch: C('#202010') },
    flush: [1, .25, .05], coreFeature: 'eyes', eyes: [[.3, .8, -.4], [-.12, .85, -.38], [.62, .5, -.5]], core: [.14, .11, .145], wound: C('#7a3a1a'), blood: C('#5a3a10') });
  ST.dark = fleshStyle({ name: 'Dark', seed: 4, r0: .062, r1: .004, taper: 1, tipFrom: .8, blotch: .5, veinK: .5, rough: .5, wet: .38, sheen: .35, sheenColor: 0x8a7a8a, env: .45,
    c: { skin: C('#1a1618'), belly: C('#2a2224'), blotch: C('#0a0809'), tendon: C('#2e2628'), vein: C('#3a1410'), tip: C('#060506'), patch: C('#000000') },
    flush: [1, .18, .04], coreFeature: 'ember', core: [.14, .11, .15], light: 0xff4a10, lightI: .5, glowSize: .25, wound: C('#2a0806'), woundGlow: [.9, .2, .03], blood: C('#ff5a10') });

  // ---- Round 3: Pale with skin webbing between the legs, no core ball, low spider stance ----
  let TELL = false;
  // One web of skin between leg curves qa and qb (hub -> foot), spanning the crotch in a concave U.
  function webSheet(qa, qb, o) {
    const S = o.S, NU = 30, NV = 18, out = { pos: [], col: [], glw: [], ro: [] }, idx = [];
    const VMAX = .56, VMIN = .44, skin = C('#c8c2b8'), thin = C('#e8d6cc'), veinC = C('#8a7aa8'), bruise = C('#5e3c52');
    const flush = [.9, .1, .05], up = new V(0, 1, 0), sd = o.seed || 0;
    for (let iu = 0; iu <= NU; iu++) for (let iv = 0; iv <= NV; iv++) {
      const u = iu / NU, w = iv / NV;
      let e = VMAX - (VMAX - VMIN) * Math.pow(Math.sin(PI * u), 1.5), uu = u;
      if (o.flap) { uu = u * .5; e = (VMIN + (VMAX - VMIN) * Math.pow(1 - u, 2)) * (.55 + .6 * h3(iu, 3, sd)); }
      const v = w * e, A = bez(qa, v), B = bez(qb, v), dA = bez(qa, Math.min(1, v + .01)).sub(A);
      const P = A.clone().lerp(B, uu), span = B.clone().sub(A);
      const width = span.length(), n = span.clone().cross(dA).normalize(); if (n.dot(up) < 0) n.negate();
      const slack = 1 - ss(.1 * S, .35 * S, width / Math.max(v, .05) * .25);
      P.addScaledVector(n, S * (.004 + .014 * slack) * Math.sin(uu * PI * 9) * Math.sin(PI * uu) * w);
      P.y -= S * .015 * Math.sin(PI * uu) * w;
      if (o.flap) { P.y -= S * .12 * u * u * (.4 + w); P.addScaledVector(span.clone().normalize(), -S * .05 * u); P.y = Math.max(P.y, .004); }
      const fan = Math.abs(((uu * 7 + .5 * fbm(w * 3 + sd, uu * 4, 1, 2)) % 1) - .5), fan2 = Math.abs(((uu * 15 + .7 * fbm(w * 4, uu * 6 + sd, 2, 2)) % 1) - .5);
      const vein = Math.max((1 - ss(.015, .05, fan)) * (1 - ss(.75, 1, w)), (1 - ss(.012, .04, fan2)) * ss(.35, .6, w) * (1 - ss(.85, 1, w)) * .7);
      const crease = (Math.exp(-((uu / .1) ** 2)) + Math.exp(-(((1 - uu) / .1) ** 2))) * Math.pow(Math.abs(Math.sin(w * 28)), 4) + slack * .5 * Math.pow(Math.abs(Math.sin(uu * PI * 9)), 6);
      let c = mix(skin, thin, ss(.2, .9, w) * .8); c = mix(c, veinC, vein * .85); c = mul(c, (1 - .35 * crease) * (.9 + .2 * fbm(uu * 9, w * 9, sd, 3)));
      if (TELL && !o.flap) { const tl = 1 - ss(.2 * S, .34 * S, P.distanceTo(qa[0]) + .03 * S * (fbm(uu * 6, w * 6, 9, 2) - .5)); c = mix(c, bruise, tl * .85); const dv = 1 - ss(.01, .03, Math.abs(((uu * 18 + fbm(w * 6, uu * 5, 3, 2)) % 1) - .5)); c = mix(c, C('#3a2440'), dv * tl * .8); }
      if (o.flap && w > .85) c = mix(c, C('#7a1a1e'), ss(.85, 1, w));
      let g = mul([1, .92, .86], .05 + .08 * w);
      if (o.airSide >= 0) { const k = o.airSide === 0 ? 1 - uu : uu; g = add(g, mul(flush, vein * (.25 + .9 * k))); }
      pushV(out, P, { c, g, ro: .45 - .15 * ss(.6, .7, fbm(uu * 20, w * 20, 4, 2)) + .2 * crease });
    }
    for (let iu = 0; iu < NU; iu++) for (let iv = 0; iv < NV; iv++) { const a = iu * (NV + 1) + iv, b = a + 1, c = a + NV + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const m = vmat({ phys: true, sheen: .6, sheenColor: 0xf0e0e0, side: THREE.DoubleSide, env: .3 });
    // (opaque: transparent sorting hid the webs)
    return mesh(finishGeo(out.pos, out.col, out.glw, out.ro, idx), m);
  }
  function webbedStyle(name, pairs) {
    return Object.assign({}, ST.pale, {
      name, light: null, glowSize: 0, low: true,
      core(ctx) {
        const S = ctx.S, g = new THREE.Group();
        const sad = blob(.075 * S, .05 * S, .075 * S, d => {
          const n = fbm(d.x * 5, d.y * 5, d.z * 5, 3), vv = Math.abs(fbm(d.x * 4 + 2, d.y * 4, d.z * 4, 4) - .5);
          let c = mul(C('#c8c2b8'), .85 + .3 * n); const vein = 1 - ss(.01, TELL ? .06 : .03, vv);
          if (TELL) c = mix(c, C('#5e3c52'), ss(-.2, .5, d.y) * .75);
          c = mix(c, C(TELL ? '#3a2440' : '#7a8aa8'), vein * (TELL ? .8 : .35));
          return { r: 1 + .1 * (n - .5), c, ro: .5 };
        }, { phys: true, sheen: .4, sheenColor: 0xd8e0f0 }, 32, 24); sad.position.y = .015 * S; g.add(sad);
        return g;
      },
      webs(pose, o) {
        const g = new THREE.Group(), S = pose.S;
        for (const [i, j] of pairs) {
          const gi = o.gone && o.gone[i], gj = o.gone && o.gone[j];
          if (gi && gj) continue;
          const air = pose.legs[i].air ? 0 : pose.legs[j].air ? 1 : -1;
          if (gi || gj) { const [k, l] = gi ? [j, i] : [i, j]; g.add(webSheet(pose.legs[k].q, pose.legs[l].q, { S, flap: true, airSide: -1, seed: k * 3 + l })); }
          else g.add(webSheet(pose.legs[i].q, pose.legs[j].q, { S, airSide: air, seed: i * 3 + j }));
        }
        return g;
      },
    });
  }
  ST.webbedA = webbedStyle('Pale, three webs', [[0, 1], [1, 2], [2, 0]]);
  ST.webbedB = webbedStyle('Pale, one web (legs 2–3)', [[1, 2]]);

  // =====================================================================================
  // Views
  // =====================================================================================
  function shot(camPos, look, fov = 70) {
    cam.fov = fov; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.copy(camPos); cam.lookAt(look);
    renderer.render(scene, cam);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(canvas, 0, 0); return c;
  }
  const HERO_S = .22;
  function heroView(st, o = {}) { LOWP = !!st.low;
    stage();
    const p = getPose(1, HERO_S);
    root.add(creature(st, p));
    const h = p.hub; if (st.low) return shot(new V(h.x + 1.25, 1.0, h.z - .85), new V(h.x - .05, .36, h.z + .12), 70); return shot(new V(h.x + 1.05, .82, h.z - .45), new V(h.x - .05, .6, h.z + .12), 70);
  }
  function sideView(st, s) { LOWP = !!st.low;
    stage({ wallX: -3.4, wallZ: -6 });
    const p = getPose(1, s); root.add(creature(st, p));
    const zc = p.legs.map(l => l.q[2].z).concat([p.hub.z]); const mid = (Math.min(...zc) + Math.max(...zc)) / 2;
    return shot(new V(2.15, .62, mid - .2), new V(0, .58, mid), 52);
  }
  function legClose(st) { LOWP = !!st.low;
    stage();
    const p = getPose(1, 0); root.add(creature(st, p));
    const q = p.legs[1].q, P = bez(q, .5), P2 = bez(q, .6);
    return shot(P.clone().add(new V(.5, .16, -.12)), P2.clone().lerp(P, .5).add(new V(0, -.02, 0)), 55);
  }
  function coreClose(st) { LOWP = !!st.low;
    stage();
    const p = getPose(1, 0); root.add(creature(st, p));
    const h = p.hub, d = new V(-p.f[0], 0, -p.f[1]).multiplyScalar(-1); // forward
    const sd = new V(p.f[1], 0, -p.f[0]); return shot(h.clone().addScaledVector(sd, .3).addScaledVector(new V(p.f[0], 0, p.f[1]), .2).add(new V(0, .36, 0)), h.clone().add(new V(0, -.03, 0)), 55);
  }
  function swarmView(st) { LOWP = !!st.low;
    stage({ fogNear: 2.5, fogFar: 9 });
    let s0 = 17; const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
    const spots = []; for (let k = 0; k < 14; k++) {
      let x, z, ok = false; for (let tries = 0; tries < 40 && !ok; tries++) { x = (R() - .5) * 3.4; z = -R() * 3 + .4; ok = spots.every(sp => Math.hypot(sp[0] - x, sp[1] - z) > .55); }
      spots.push([x, z]);
      const p = getPose(.5, [0, .2, .4, .58, .8, .1, .3][k % 7], { start: [x, z], heading: R() * 6.28 });
      root.add(creature(st, p, { black: true, seed: k + 3 }));
    }
    return shot(new V(.3, 1.3, 1.5), new V(-.1, .1, -.9), 70);
  }
  function shotView(st) { LOWP = !!st.low;
    stage();
    const p = getPose(1, 0); root.add(creature(st, p, { gone: [true, false, false], lightK: .8 }));
    const h = p.hub; return shot(new V(h.x + .62, .72, h.z + .72), new V(h.x - .05, .33, h.z + .02), 60);
  }


  function topView(st, s = 0) { LOWP = !!st.low; stage(); const p = getPose(1, s); root.add(creature(st, p)); const h = p.hub; return shot(new V(h.x + .05, 1.75, h.z + .02), new V(h.x, 0, h.z), 60); }
  function webClose(st) { LOWP = !!st.low; stage(); const p = getPose(1, .58); root.add(creature(st, p)); const h = p.hub; return shot(new V(h.x + .8, h.y + .15, h.z - .1), new V(h.x, h.y - .05, h.z + .05), 50); }
  function tellView(st, tell) { LOWP = !!st.low; TELL = tell; stage(); const p = getPose(1, 0); root.add(creature(st, p)); TELL = false; const h = p.hub; return shot(new V(h.x + .55, h.y + .75, h.z - .4), new V(h.x, h.y - .02, h.z + .03), 50); }
  function goneView(st, gone) { LOWP = !!st.low; stage(); const p = getPose(1, 0); root.add(creature(st, p, { gone })); const h = p.hub; return shot(new V(h.x + .95, 1.15, h.z + .45), new V(h.x - .1, .1, h.z - .1), 60); }
  function heightView() {
    stage({ wallX: -3.4, wallZ: -6 }); LOWP = false;
    const p0 = getPose(1, 0, { start: [0, -1.1] }), p1 = getPose(1, 0, { start: [0, 1.1], low: true });
    root.add(creature(ST.pale, p0, { noAir: true }), creature(ST.webbedA, p1));
    return shot(new V(2.6, .45, 0), new V(0, .3, 0), 50);
  }
  function sheet3(notes) {
    const A_ = ST.webbedA, B_ = ST.webbedB, K = 2, PW = W * K, PH = H * K, G = 12;
    const panels = [
      ['10A · side · all feet down (low)', sideView(A_, 0)], ['10A · tall stalk: webs pulled wide', sideView(A_, .58)], ['10A · landing', sideView(A_, .86)], ['Height: today (left) vs low (right)', heightView()],
      ['10A · from above: junction', topView(A_)], ['10B · from above', topView(B_)], ['Web close-up (stretched)', webClose(A_)], ['10B · tall stalk', sideView(B_, .58)],
      ['Option a · anatomy only', tellView(A_, false)], ['Option b · bruise + veins tell', tellView(A_, true)], ['One leg shot off: webs torn', goneView(A_, [true, false, false])], ['Two shot off: one leg left', goneView(A_, [true, false, true])],
      ['Swarm 10A (small, all black)', swarmView(A_)], ['Swarm 10B (small, all black)', swarmView(B_)], ['10B · landing', sideView(B_, .86)], null];
    const cols = 4, rows = 4, out = document.createElement('canvas'); out.width = cols * PW + (cols + 1) * G; out.height = rows * PH + (rows + 1) * G + 70; const g = out.getContext('2d');
    g.fillStyle = '#0d0c0b'; g.fillRect(0, 0, out.width, out.height);
    g.font = '700 40px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffcf7a'; g.textBaseline = 'top'; g.fillText(notes.title, G, 16);
    panels.forEach((p, i) => {
      const x = G + (i % cols) * (PW + G), y = 70 + G + Math.floor(i / cols) * (PH + G);
      if (!p) { g.fillStyle = '#171513'; g.fillRect(x, y, PW, PH); let yy = y + 22; for (const [k, v] of notes.lines) { g.fillStyle = '#ffcf7a'; g.font = '600 23px "DejaVu Sans", sans-serif'; g.fillText(k, x + 22, yy); yy += 30; g.fillStyle = '#d9d2c5'; g.font = '21px "DejaVu Sans", sans-serif'; yy = wrapText(g, v, x + 22, yy, PW - 44, 26); } return; }
      g.drawImage(up(p[1], K), x, y); label(g, x + 16, y + 14, p[0], 24);
    });
    return toURL(out);
  }
  // ---------- composing ----------
  function up(c, k) { const o = document.createElement('canvas'); o.width = c.width * k; o.height = c.height * k; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o; }
  function label(g, x, y, text, size = 26, color = '#f0e6d2') {
    g.font = `600 ${size}px "DejaVu Sans", sans-serif`; g.textBaseline = 'top';
    const w = g.measureText(text).width; g.fillStyle = 'rgba(10,8,6,.72)'; g.fillRect(x - 8, y - 6, w + 16, size + 14); g.fillStyle = color; g.fillText(text, x, y);
  }
  function wrapText(g, text, x, y, maxW, lh) {
    for (const para of text.split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = word; } else line = t; } g.fillText(line, x, y); y += lh * 1.35; }
    return y;
  }
  const toURL = c => c.toDataURL('image/png');
  function hero(name) { return toURL(up(heroView(ST[name]), 3)); }
  function sheet(name, notes) {
    const st = ST[name], K = 2, PW = W * K, PH = H * K, G = 12;
    const panels = [
      ['Side · all feet down', sideView(st, 0)], ['Side · tall stalk', sideView(st, .58)], ['Side · landing', sideView(st, .86)], ['Leg surface', legClose(st)],
      ['Core', coreClose(st)], ['Swarm (small, all black)', swarmView(st)], ['One leg shot off', shotView(st)], null];
    const out = document.createElement('canvas'); out.width = 4 * PW + 5 * G; out.height = 2 * PH + 3 * G + 70; const g = out.getContext('2d');
    g.fillStyle = '#0d0c0b'; g.fillRect(0, 0, out.width, out.height);
    g.font = '700 40px "DejaVu Sans", sans-serif'; g.fillStyle = '#ffcf7a'; g.textBaseline = 'top'; g.fillText(notes.title, G, 16);
    panels.forEach((p, i) => {
      const x = G + (i % 4) * (PW + G), y = 70 + G + Math.floor(i / 4) * (PH + G);
      if (!p) {
        g.fillStyle = '#171513'; g.fillRect(x, y, PW, PH); g.fillStyle = '#d9d2c5'; g.font = '26px "DejaVu Sans", sans-serif';
        let yy = y + 28; for (const [k, v] of notes.lines) { g.fillStyle = '#ffcf7a'; g.font = '600 26px "DejaVu Sans", sans-serif'; g.fillText(k, x + 28, yy); yy += 36; g.fillStyle = '#d9d2c5'; g.font = '25px "DejaVu Sans", sans-serif'; yy = wrapText(g, v, x + 28, yy, PW - 56, 33); }
        return;
      }
      g.drawImage(up(p[1], K), x, y); label(g, x + 16, y + 14, p[0]);
    });
    return toURL(out);
  }
  function overview(names, titles, cols = 3) {
    const K = 2, PW = W * K, PH = H * K, G = 12, rows = Math.ceil(names.length / cols);
    const out = document.createElement('canvas'); out.width = cols * PW + (cols + 1) * G; out.height = rows * PH + (rows + 1) * G; const g = out.getContext('2d');
    g.fillStyle = '#0d0c0b'; g.fillRect(0, 0, out.width, out.height);
    names.forEach((n, i) => { const x = G + (i % cols) * (PW + G), y = G + Math.floor(i / cols) * (PH + G); g.drawImage(up(heroView(ST[n]), K), x, y); label(g, x + 18, y + 16, titles[i], 40, i ? '#ffcf7a' : '#c9c0b0'); });
    return toURL(out);
  }
  function single(name, view) { const f = { height: heightView, top: topView, web: webClose, tellA: st => tellView(st, false), tellB: st => tellView(st, true), gone1: st => goneView(st, [true, false, false]), gone2: st => goneView(st, [true, false, true]), hero: heroView, legClose, coreClose, swarm: swarmView, shot: shotView, side0: s => sideView(s, 0), side58: s => sideView(s, .58), side86: s => sideView(s, .86) }[view]; return toURL(up(f(ST[name]), 2)); }
  return { hero, sheet, sheet3, overview, single, ST, getPose, creature, setTell: v => { TELL = v; } };
})();
window.__ready = true;
