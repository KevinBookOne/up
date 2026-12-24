'use strict';
// Shared interior layout for all five temple concepts: a 56 m square hall, ~32 m tall,
// with a sunken hazard basin, central dais, two gallery rings, a high ledge ring, stairs and bridges.
const HALL = (() => {
  const { THREE } = L;
  const { R, RR, block, box, mat } = L;
  const A = 28;            // half size
  const ISL = 8, RING = 22; // island half size, ring inner edge
  const G = [{ y: 8, d: 6 }, { y: 16, d: 4 }, { y: 24, d: 2.5 }];
  const surfaces = [];      // walkable rectangles for grass/rubble
  const hooks = [];
  const surf = (x0, x1, z0, z1, y, w = 1) => surfaces.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y, w });

  // ---------- textures for grass and vines ----------
  function grassTex(c1, c2, tall = 1) {
    const [c, g] = L.makeCanvas(128, 128);
    for (let i = 0; i < 70; i++) {
      const x = RR(10, 118), h = RR(50, 124) * tall, lean = RR(-22, 22), w = RR(3, 6);
      const col = new THREE.Color(c1).lerp(new THREE.Color(c2), R());
      g.fillStyle = col.getStyle();
      g.beginPath(); g.moveTo(x - w / 2, 128); g.quadraticCurveTo(x + lean * .3, 128 - h * .5, x + lean, 128 - h); g.quadraticCurveTo(x + lean * .3 + w * .3, 128 - h * .5, x + w / 2, 128); g.fill();
    }
    return L.finish(c, true, false);
  }
  function vineTex(c1, c2) {
    const [c, g] = L.makeCanvas(32, 256);
    let x = 16; g.strokeStyle = new THREE.Color(c1).multiplyScalar(.6).getStyle(); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, 0);
    const pts = [];
    for (let y = 0; y <= 256; y += 8) { x = Math.max(6, Math.min(26, x + RR(-3, 3))); g.lineTo(x, y); pts.push([x, y]); }
    g.stroke();
    for (const [px, py] of pts) for (let k = 0; k < 2; k++) if (R() < .85) {
      g.fillStyle = new THREE.Color(c1).lerp(new THREE.Color(c2), R()).getStyle();
      g.beginPath(); g.ellipse(px + RR(-7, 7), py + RR(-4, 4), RR(3, 6), RR(2, 4), R() * 3, 0, 7); g.fill();
    }
    return L.finish(c, true, false);
  }
  function patchTex(c1) {
    const [c, g] = L.makeCanvas(128, 128);
    for (let i = 0; i < 90; i++) {
      const x = 64 + RR(-40, 40), y = 64 + RR(-40, 40), r = RR(4, 16);
      g.fillStyle = new THREE.Color(c1).multiplyScalar(RR(.65, 1.05)).getStyle(); g.globalAlpha = RR(.5, .9);
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    return L.finish(c, true, false);
  }

  // ---------- building blocks ----------
  function stair(x0, y0, z0, x1, y1, z1, w, m, base) {
    const n = Math.max(2, Math.round((y1 - y0) / .5)), dx = (x1 - x0) / n, dz = (z1 - z0) / n, dy = (y1 - y0) / n;
    const along = Math.abs(dx) > Math.abs(dz);
    for (let i = 0; i < n; i++) {
      const x = x0 + dx * (i + .5), z = z0 + dz * (i + .5), y = y0 + dy * (i + 1);
      const sx = along ? Math.abs(dx) + .02 : w, sz = along ? w : Math.abs(dz) + .02;
      block(sx, y - base, sz, m, x, base, z, 0, 2);
      if (i % 2 === 0) surf(x - sx / 2, x + sx / 2, z - sz / 2, z + sz / 2, y, .5);
    }
  }
  function figure(x, y, z, ry = 0, color = 0x15110e) {
    const m = mat({ color, rough: 1 }), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
    const b = (w, h, d, px, py, pz) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(px, py, pz); me.castShadow = true; g.add(me); };
    b(.17, .85, .2, -.11, .43, 0); b(.17, .85, .2, .11, .43, 0); b(.46, .62, .26, 0, 1.17, 0); b(.13, .6, .15, -.31, 1.12, 0); b(.13, .6, .15, .31, 1.12, 0); b(.22, .26, .24, 0, 1.63, 0);
    L.world.add(g); return g;
  }
  function chain(x, z, yTop, yBot, m, lampColor, lampI = 8) {
    const n = Math.round((yTop - yBot) / .5);
    for (let i = 0; i < n; i++) {
      const link = new THREE.Mesh(new THREE.TorusGeometry(.13, .04, 4, 6), m);
      link.position.set(x, yTop - i * .5, z); link.rotation.y = i % 2 ? 0 : Math.PI / 2; L.world.add(link);
    }
    if (lampColor !== undefined && lampColor !== null) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.55, .07, 4, 8), m); ring.rotation.x = Math.PI / 2; ring.position.set(x, yBot, z); L.world.add(ring);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), new THREE.MeshBasicMaterial({ color: lampColor }));
      fl.position.set(x, yBot - .45, z); L.world.add(fl);
      L.point(lampColor, lampI, x, yBot - .6, z);
      L.glowSprite(x, yBot - .45, z, 2.2, lampColor, .35);
    }
    hooks.push([x, yBot, z]);
  }
  function doorway(x, y, z, face, w, h, frameM, eye = 0xff3018) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = face; L.world.add(g);
    const black = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
    black.position.set(0, h / 2, .06); g.add(black);
    // a little depth: dark inner jambs
    for (const sx of [-1, 1]) { const j = new THREE.Mesh(new THREE.BoxGeometry(.9, h + 1.2, 1.3), frameM); j.position.set(sx * (w / 2 + .45), (h + 1.2) / 2, .5); L.add(j, g); }
    const lin = new THREE.Mesh(L.boxGeo(w + 2.6, 1.2, 1.5), frameM); lin.position.set(0, h + .6, .55); L.add(lin, g);
    for (let i = 0; i < 2; i++) {
      const ex = RR(-w / 4, w / 4), ey = RR(h * .3, h * .6);
      for (const o of [-.1, .1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: eye })); e.position.set(ex + o, ey, .1); g.add(e); }
    }
    return g;
  }

  // ---------- the whole hall ----------
  function build(o) {
    const M = o.mats;
    const H = o.height || 32;
    const hz = o.hazardFloor ?? -6;

    // walls
    for (const s of [-1, 1]) {
      block(2 * A + 4, H - hz + 4, 2, M.wall, 0, hz - 2, s * (A + 1));
      block(2, H - hz + 4, 2 * A, M.wall, s * (A + 1), hz - 2, 0);
    }
    // ground ring (walkable), island, causeways — solid down to hazard floor
    const depth = -hz + 1;
    const slab = (w, d, x, z) => block(w, depth, d, M.floor, x, hz - 1, z);
    slab(2 * A, A - RING, 0, -(A + RING) / 2); slab(2 * A, A - RING, 0, (A + RING) / 2);
    slab(A - RING, 2 * RING, -(A + RING) / 2, 0); slab(A - RING, 2 * RING, (A + RING) / 2, 0);
    surf(-A, A, -A, -RING, 0); surf(-A, A, RING, A, 0); surf(-A, -RING, -RING, RING, 0); surf(RING, A, -RING, RING, 0);
    slab(2 * ISL, 2 * ISL, 0, 0); surf(-ISL, ISL, -ISL, ISL, 0);
    for (const [x, z, w, d] of [[0, (ISL + RING) / 2, 4.5, RING - ISL], [0, -(ISL + RING) / 2, 4.5, RING - ISL], [(ISL + RING) / 2, 0, RING - ISL, 4.5], [-(ISL + RING) / 2, 0, RING - ISL, 4.5]]) {
      slab(w, d, x, z); surf(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, .6);
    }
    block(2 * RING + 2, 1, 2 * RING + 2, M.pit || M.floor, 0, hz - 1, 0); // hazard floor

    // galleries
    let prevY = 0, prevEdge = RING;
    for (let k = 0; k < G.length; k++) {
      const { y, d } = G[k], e = A - d, t = k === 2 ? .8 : 1.1;
      const gm = M.gallery || M.floor;
      block(2 * A, t, d, gm, 0, y - t, -(A - d / 2)); block(2 * A, t, d, gm, 0, y - t, A - d / 2);
      block(d, t, 2 * e, gm, -(A - d / 2), y - t, 0); block(d, t, 2 * e, gm, A - d / 2, y - t, 0);
      surf(-A, A, -A, -e, y); surf(-A, A, e, A, y); surf(-A, -e, -e, e, y); surf(e, A, -e, e, y);
      // projecting edge trim
      const tm = M.trim || gm;
      for (const s of [-1, 1]) { block(2 * e + .6, .45, .6, tm, 0, y - t - .2, s * (e + .1)); block(.6, .45, 2 * e + .6, tm, s * (e + .1), y - t - .2, 0); }
      // balustrade with broken gaps
      if (k < 2) for (const s of [-1, 1]) for (const ax of ['x', 'z']) {
        for (let u = -e + 1; u < e - 1; u += 3) {
          if (R() < .28) continue;
          const len = RR(1.6, 2.8), h = R() < .2 ? RR(.3, .6) : 1;
          if (ax === 'x') block(len, h, .35, tm, u + 1.5, y, s * (e + .25)); else block(.35, h, len, tm, s * (e + .25), y, u + 1.5);
        }
      }
      // supports at the gallery edge, standing on the level below
      if (k < 2) {
        const step = 7;
        for (let u = -e + 3; u <= e - 3 + .01; u += step) for (const s of [-1, 1]) {
          for (const [x, z] of [[u, s * (e + .7)], [s * (e + .7), u]]) {
            if (o.skipColumn && o.skipColumn(x, prevY, z, k)) continue;
            o.column(x, prevY, z, y - t - .45 - prevY, 1, k);
            hooks.push([x, y - 1, z]);
          }
        }
      } else {
        // corbels under the high ledge
        for (let u = -A + 2; u < A - 1; u += 4) for (const s of [-1, 1]) { block(1, 1.2, 1.6, tm, u, y - t - 1.6, s * (A - 1.3)); block(1.6, 1.2, 1, tm, s * (A - 1.3), y - t - 1.6, u); }
      }
      prevY = y; prevEdge = e;
    }

    // stairs ground -> gallery 1 (along south and north ring edges, over the basin)
    const sm = M.stair || M.floor;
    stair(-5, 0, RING - 1.5, -19.5, 8, RING - 1.5, 3, sm, hz);
    stair(5, 0, -(RING - 1.5), 19.5, 8, -(RING - 1.5), 3, sm, hz);
    // gallery 1 -> gallery 2 along west and east walls
    stair(-(A - 5), 8, 10, -(A - 5), 16, -4, 2, sm, 8);
    stair(A - 5, 8, -10, A - 5, 16, 4, 2, sm, 8);

    // bridges: E-W at gallery 1 height, N-S at gallery 2 height (broken in the middle)
    const bm = M.bridge || M.trim || M.floor;
    const bz = -13;
    block(2 * (A - 6), .9, 3.2, bm, 0, 8 - .9, bz); surf(-(A - 6), A - 6, bz - 1.6, bz + 1.6, 8, .8);
    for (const s of [-1, 1]) for (let u = -20; u < 20; u += 2.5) if (R() < .7) block(2, .7, .3, bm, u + 1, 8, bz + s * 1.45);
    // arch supports under bridge 1
    for (const x of [-8, 8]) block(1.6, 3, 1.6, bm, x, 4.1, bz);
    const bx = 9.5, gap = [-1, 5];
    for (const [z0, z1] of [[-(A - 4), gap[0]], [gap[1], A - 4]]) {
      block(3, .9, z1 - z0, bm, bx, 16 - .9, (z0 + z1) / 2); surf(bx - 1.5, bx + 1.5, z0, z1, 16, .8);
      for (const s of [-1, 1]) for (let u = z0; u < z1 - 2; u += 2.5) if (R() < .7) block(.3, .7, 2, bm, bx + s * 1.35, 16, u + 1);
    }
    // broken bridge ends: hanging fragments
    box(3, .9, 1.4, bm, bx, 15.2, gap[0] + .9, 0); box(3, .9, 1.4, bm, bx, 14.8, gap[1] - .8, 0);

    // dais + egg
    const dm = M.dais || M.trim || M.floor;
    block(10, .5, 10, dm, 0, 0, 0); block(7.5, .5, 7.5, M.floor, 0, .5, 0); block(5, .6, 5, dm, 0, 1, 0);
    for (let i = 0; i < 3; i++) block(3, .5, .8, dm, 0, i * .5, 5.4 + (2 - i) * .7 - 1.4);
    L.egg(0, 1.6, 0, o.egg || {});

    // giant freestanding pillars rising from the hazard to the roof
    for (const [x, z] of [[-15, -9], [15, -9], [-15, 9], [15, 9]]) {
      o.column(x, hz, z, H - hz, 2.2, 'big');
      hooks.push([x, 20, z]);
    }

    // doors: ground north, gallery 1 east, gallery 2 west
    const fm = M.trim || M.wall;
    doorway(0, 0, -A + .02, 0, 4, 5.5, fm, o.eye);
    doorway(A - .02, 8, 3, -Math.PI / 2, 3.4, 4.8, fm, o.eye);
    doorway(-A + .02, 16, -8, Math.PI / 2, 3.2, 4.4, fm, o.eye);

    // ceiling grid with holes
    const cell = 4;
    const cm = M.ceiling || M.wall;
    for (let i = -7; i < 7; i++) for (let j = -7; j < 7; j++) {
      const x = i * cell + 2, z = j * cell + 2;
      if (o.ceilingHole && o.ceilingHole(x, z)) continue;
      const th = o.ceilingThick ?? 1.6;
      const c = block(cell + .02, th, cell + .02, cm, x, H, z); c.userData.ceiling = true;
    }
    return { A, H, G, hz, surfaces, hooks, bz, bx, gap };
  }

  // ---------- overgrowth ----------
  function overgrow(o) {
    const tA = grassTex(o.grass[0], o.grass[1], 1), tB = grassTex(o.grass[0], o.grass[2] || o.grass[1], .7);
    const mk = t => new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: 1, color: o.grassTint ?? 0xffffff, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: o.grassGlow ?? .22 });
    const mats = [mk(tA), mk(tB)];
    const geo = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0);
    { const nn = geo.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setXYZ(i, 0, 1, 0); }
    const tufts = [[], []];
    const total = surfaces.reduce((a, s) => a + (s.x1 - s.x0) * (s.z1 - s.z0) * s.w, 0);
    const n = o.count || 2600;
    const pickS = () => { let r = R() * total; for (const s of surfaces) { r -= (s.x1 - s.x0) * (s.z1 - s.z0) * s.w; if (r <= 0) return s; } return surfaces[0]; };
    // clustered tufts
    for (let c = 0; c < n / 12; c++) {
      const s = pickS(), cx = RR(s.x0, s.x1), cz = RR(s.z0, s.z1), rad = RR(.6, 2.4);
      const k = 6 + R() * 14 | 0;
      for (let i = 0; i < k; i++) {
        const x = Math.max(s.x0 + .1, Math.min(s.x1 - .1, cx + RR(-rad, rad))), z = Math.max(s.z0 + .1, Math.min(s.z1 - .1, cz + RR(-rad, rad)));
        const sc = RR(.45, 1.1) * (o.size || 1);
        for (let q = 0; q < 2; q++) tufts[R() < .5 ? 0 : 1].push([x, s.y, z, R() * 3 + q * 1.57, sc]);
      }
      if (o.patch !== false && R() < .6) {
        const pt = o._pt || (o._pt = patchTex(o.grass[0]));
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(rad * 2.4, rad * 2.4), new THREE.MeshStandardMaterial({ map: pt, transparent: true, depthWrite: false, roughness: 1, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2 }));
        pm.rotation.x = -Math.PI / 2; pm.position.set(cx, s.y + .03, cz); pm.receiveShadow = true; L.world.add(pm);
      }
    }
    const dummy = new THREE.Object3D();
    tufts.forEach((list, i) => {
      const im = new THREE.InstancedMesh(geo, mats[i], list.length);
      list.forEach(([x, y, z, r, s], k) => { dummy.position.set(x, y, z); dummy.rotation.set(0, r, 0); dummy.scale.set(s * 1.3, s, s); dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); });
      im.receiveShadow = false; im.castShadow = false; L.world.add(im);
    });
    // vines hanging off gallery edges and the high ledge
    if (o.vines) {
      const vt = vineTex(o.vines[0], o.vines[1]);
      const vm = new THREE.MeshStandardMaterial({ map: vt, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 });
      for (let k = 0; k < G.length; k++) {
        const { y, d } = G[k], e = A - d;
        for (let i = 0; i < (o.vineCount || 60); i++) {
          const u = RR(-e, e), s = R() < .5 ? -1 : 1, ax = R() < .5;
          const len = RR(2, y - 1.5 > 9 ? 9 : y - 1.5) * (o.vineLen || 1);
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(.9, len), vm);
          const [x, z] = ax ? [u, s * (e + .45)] : [s * (e + .45), u];
          pl.position.set(x, y - 1.1 - len / 2, z); pl.rotation.y = ax ? 0 : Math.PI / 2; pl.rotation.y += RR(-.3, .3);
          L.world.add(pl);
        }
      }
      // from bridges
      for (let i = 0; i < 16; i++) { const len = RR(1.5, 5), pl = new THREE.Mesh(new THREE.PlaneGeometry(.8, len), vm); pl.position.set(RR(-20, 20), 7.1 - len / 2, -13 + (R() < .5 ? -1.65 : 1.65)); L.world.add(pl); }
    }
  }
  // fallen blocks and broken drums
  function rubble(m, n = 120, drumM) {
    for (let i = 0; i < n; i++) {
      const s = surfaces[R() * surfaces.length | 0];
      if ((s.x1 - s.x0) < 2 && (s.z1 - s.z0) < 2) continue;
      const x = RR(s.x0, s.x1), z = RR(s.z0, s.z1), w = RR(.3, 1.4) * (R() < .1 ? 2 : 1);
      if (Math.abs(x) < 3.5 && z > 9 && s.y < 1) continue;
      const b = box(w, w * RR(.5, 1), w * RR(.6, 1.2), m, x, s.y + w * .3, z, R() * 3);
      b.rotation.x = RR(-.3, .3); b.rotation.z = RR(-.3, .3);
    }
    if (drumM) for (let i = 0; i < 10; i++) {
      const s = surfaces[R() * 4 | 0], x = RR(s.x0 + 1, s.x1 - 1), z = RR(s.z0 + 1, s.z1 - 1);
      const d = new THREE.Mesh(L.cylGeo(1, 1, RR(1, 1.8), 14), drumM); d.rotation.set(Math.PI / 2, 0, R() * 3); d.rotation.order = 'ZXY';
      d.position.set(x, s.y + 1, z); L.add(d);
    }
  }
  // remove the near (south) wall and galleries from view, keeping their shadows
  function cutaway(zCut = 21.9) {
    const v = new THREE.Vector3(), box3 = new THREE.Box3(), m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    L.world.traverse(o => {
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); m4.decompose(p, q, sc); if (p.z > zCut && p.y > .5) { m4.makeScale(0, 0, 0); o.setMatrixAt(i, m4); } }
        o.instanceMatrix.needsUpdate = true; return;
      }
      if (!o.isMesh) return;
      box3.setFromObject(o); box3.getCenter(v);
      if (v.z > zCut && box3.max.y > 1.0) {
        o.material = o.material.clone(); o.material.colorWrite = false; o.material.depthWrite = false;
      }
    });
  }
  return { A, ISL, RING, G, build, cutaway, overgrow, rubble, figure, chain, stair, doorway, grassTex, vineTex, surfaces, hooks };
})();
