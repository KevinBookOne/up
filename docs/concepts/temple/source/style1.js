// 1. Jungle step-pyramid — the great inner hall of the pyramid
function STYLE(L) {
  const { THREE, R, RR, box, block, cyl, mat } = L;
  L.setSeed(11);
  L.scene.fog = new THREE.FogExp2(0x283028, 0.018);
  L.skyDome(0xd8d090, 0x8a9a58, 0x2a3420, { midH: .3 });

  const stone = mat({ map: L.stoneTex({ base: '#8a8c82', rows: 4, cols: 2, moss: .8, mossColor: '#55722a', glyphs: 4, stain: true }), color: 0xd8d8cc });
  const floor = mat({ map: L.stoneTex({ base: '#7e8076', rows: 4, cols: 3, offset: .3, moss: 1.0, mossColor: '#4f6e26', cracks: 30 }), color: 0xd0d2c4 });
  const dark = mat({ map: L.stoneTex({ base: '#6a6e62', rows: 3, cols: 2, moss: 1.4, mossColor: '#4b6a22', stain: true }), color: 0xc0c4b4 });
  const carved = mat({ map: L.stoneTex({ base: '#9a9a8c', rows: 6, cols: 4, glyphs: 34, moss: .4, mossColor: '#5a7a2a' }), color: 0xe0ded2 });

  function column(x, y0, z, h, s, k) {
    const w = s === 1 ? 1.3 : 3.2;
    block(w + .5, .6, w + .5, stone, x, y0, z);
    if (s === 1) {
      block(w, h - 1.4, w, carved, x, y0 + .6, z);
      block(w + .6, .8, w + .6, stone, x, y0 + h - .8, z);
    } else { // big stepped pillar with mask tiers
      let y = y0 + .6, ww = w + .8, seg = 0;
      while (y < y0 + h - 1) {
        const hh = Math.min(5, y0 + h - y);
        block(ww, hh - .6, ww, seg % 2 ? carved : dark, x, y, z, 0);
        block(ww + .6, .6, ww + .6, stone, x, y + hh - .6, z);
        y += hh; ww = seg % 2 ? w + .8 : w; seg++;
      }
    }
  }
  const S = HALL.build({
    mats: { wall: dark, floor, trim: stone, gallery: stone, stair: carved, dais: carved, bridge: stone, ceiling: dark },
    height: 32, hazardFloor: -5, column,
    egg: { light: 90, glow: 7, glowOp: .45 },
    ceilingHole: (x, z) => Math.abs(x - 2) < 6.1 && Math.abs(z - 6) < 6.1 || (x === -18 && z === -14) || (x === 14 && z === -22) || (x === -22 && z === 18),
  });
  // corbel vault: stepped rings closing in under the roof
  for (let k = 0; k < 4; k++) {
    const y = 26.5 + k * 1.4, d = 2.5 + k * 2.2;
    for (const s of [-1, 1]) { block(56, 1.4, d, k % 2 ? stone : dark, 0, y, s * (28 - d / 2)); block(d, 1.4, 56 - 2 * d, k % 2 ? stone : dark, s * (28 - d / 2), y, 0); }
  }
  // dark water
  L.water({ y: -1.4, deep: 0x040a06, tint: 0x9ab080, glow: 0x010301, reflect: .95, ripple: .007 });
  // serpent heads at the foot of the main stairs
  for (const [x, z, r] of [[-4.5, 20.5, -Math.PI / 2], [4.5, -20.5, Math.PI / 2]]) { block(1.6, 1.4, 2.4, carved, x, 0, z, r); block(1.8, .5, 2.6, stone, x, 1.4, z, r); }
  // wall reliefs on each level
  for (const y of [1.5, 9.5, 17.5]) for (let u = -21; u <= 21; u += 7) {
    block(4, 4.5, .3, carved, u, y, -27.85); block(.3, 4.5, 4, carved, -27.85, y, u); block(.3, 4.5, 4, carved, 27.85, y, u);
  }
  HALL.overgrow({ grass: ['#3f7a1c', '#9acb3a', '#c8d850'], count: 5200, vines: ['#3a6a1c', '#7ab03a'], vineCount: 70, size: 1.1 });
  HALL.rubble(stone, 140, carved);
  const iron = mat({ color: 0x3a3a34, metal: .7, rough: .5 });
  for (const [x, z, yb] of [[-8, -4, 14], [8, 4, 12], [-6, 14, 18], [10, -16, 17], [-14, 0, 20]]) HALL.chain(x, z, 30.4, yb, iron, 0xffa040, 10);
  for (const y of [0, 8, 16]) for (const u of [-17.5, -3.5, 10.5]) for (const [px, pz, ry] of [[u, -27.4, 0], [-27.4, u, 1], [27.4, -u, 1]]) { L.point(0xff9a40, 14, px * .97, y + 2.4, pz * .97); L.glowSprite(px, y + 2.4, pz, 1.3, 0xffa040, .9); block(.4, .8, .4, stone, px, y + 1.6, pz); }
  HALL.figure(-2.6, 0, 11, .3); HALL.figure(-12, 8, -24.6, .6); HALL.figure(9.8, 16, -18, 2.6);
  const leaf = mat({ map: L.noiseTex({ base: '#2f5a1c' }), color: 0x7aa84e, flat: true, rough: 1 });
  for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(RR(2, 4), 0), leaf); b.position.set(2 + RR(-8, 8), RR(32.5, 35), 6 + RR(-8, 8)); b.scale.y = .5; L.add(b); }

  L.hemi(0xc0c4b0, 0x2a3024, 2.6);
  const sdir = [.1, 1, .2];
  L.sun(0xffd070, 9, sdir, { extent: 36 });
  const sd = new THREE.Vector3(...sdir).normalize();
  const shafts = [];
  shafts.push(L.shaft([2, 32, 6], [2 - sd.x / sd.y * 33, -1, 6 - sd.z / sd.y * 33], 5.2, 6, 0xf0e090, .10, { fadeTop: .02 }));
  for (const [x, z] of [[-18, -14], [14, -22], [-22, 18]]) shafts.push(L.shaft([x, 32, z], [x - sd.x / sd.y * 32, 0, z - sd.z / sd.y * 32], 1.6, 1.9, 0xf0e090, .08, { fadeTop: .02 }));
  for (let i = 0; i < 40; i++) L.mist(RR(-21, 21), RR(-1.2, -.6), RR(-21, 21), RR(6, 12), 0xb0c8a0, .12);
  L.particles(320, () => [RR(-26, 26), RR(.3, 28), RR(-26, 26)], 0xe8ff90, .1, .9);

  Object.assign(L.post, { bloom: .9, thresh: .8, exposure: 1.25, tint: 0xffe0a0, lift: 0x050807, sat: .95, vignette: .3, contrast: 1.08 });
  return {
    views: {
      fp: { pos: [0, 1.7, 21.5], look: [0, 6.5, 0], fov: 76 },
      ov: { pos: [0, 27, 52], look: [0, 5, -4], fov: 58, setup() { HALL.cutaway(); shafts.forEach(m => m.material.uniforms.strength.value *= .5); L.post.exposure = 1.35; } },
    },
  };
}
