'use strict';
// Shared helpers for the temple concept scenes. Everything procedural.
const L = (() => {
  const W = 480, H = 270;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = false;

  const scene = new THREE.Scene();
  const world = new THREE.Group();
  scene.add(world);
  const camera = new THREE.PerspectiveCamera(72, W / H, 0.05, 400);

  // ---------- random ----------
  let s = 1;
  const setSeed = v => { s = v >>> 0 || 1; };
  const R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const RR = (a, b) => a + (b - a) * R();
  const pick = a => a[Math.floor(R() * a.length)];
  const col = c => new THREE.Color(c);

  // ---------- canvas textures ----------
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function finish(c, srgb = true, repeat = true) {
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    t.anisotropy = 1;
    t.needsUpdate = true;
    return t;
  }
  function speckle(g, w, h, n, alpha, light = true) {
    for (let i = 0; i < n; i++) {
      const v = light ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${R() * alpha})`;
      const sz = R() < .9 ? 1 : 2;
      g.fillRect(R() * w | 0, R() * h | 0, sz, sz);
    }
  }
  // Ashlar blocks: rows of blocks, mortar lines, per-block shade, cracks, chips, optional moss.
  function stoneTex(o = {}) {
    const size = 256, rows = o.rows || 4, [c, g] = makeCanvas(size, size);
    const base = col(o.base || '#9a9a90'), mortar = o.mortar || 'rgba(0,0,0,.55)';
    g.fillStyle = mortar; g.fillRect(0, 0, size, size);
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      let x = (r % 2) * (o.offset ?? .5) * size / (o.cols || 2) - size;
      while (x < size) {
        const bw = size / (o.cols || 2) * RR(.7, 1.3);
        const k = RR(1 - (o.var ?? .25), 1 + (o.var ?? .25));
        const cc = base.clone().multiplyScalar(k);
        if (o.tintVar) cc.offsetHSL(RR(-o.tintVar, o.tintVar), 0, 0);
        g.fillStyle = cc.getStyle();
        const gap = o.gap ?? 2;
        for (const dx of [0, size]) g.fillRect(x + gap + dx, r * rh + gap, bw - gap * 2, rh - gap * 2);
        // bevel: light top edge, dark bottom edge
        g.fillStyle = 'rgba(255,255,255,.10)'; for (const dx of [0, size]) g.fillRect(x + gap + dx, r * rh + gap, bw - gap * 2, 2);
        g.fillStyle = 'rgba(0,0,0,.22)'; for (const dx of [0, size]) g.fillRect(x + gap + dx, r * rh + rh - gap - 3, bw - gap * 2, 3);
        x += bw;
      }
    }
    speckle(g, size, size, 5000, .14, true);
    speckle(g, size, size, 5000, .22, false);
    // cracks
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1;
    for (let i = 0; i < (o.cracks ?? 10); i++) {
      let x = R() * size, y = R() * size; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 6; j++) { x += RR(-12, 12); y += RR(-12, 12); g.lineTo(x, y); }
      g.stroke();
    }
    // carved glyph panels
    if (o.glyphs) {
      g.strokeStyle = o.glyphColor || 'rgba(0,0,0,.45)'; g.lineWidth = 2;
      for (let i = 0; i < o.glyphs; i++) {
        const x = (R() * 8 | 0) * size / 8 + 6, y = (R() * rows | 0) * rh + 8, s2 = Math.min(rh - 16, 22);
        g.strokeRect(x, y, s2, s2);
        g.beginPath();
        for (let j = 0; j < 3; j++) { g.moveTo(x + RR(3, s2 - 3), y + RR(3, s2 - 3)); g.lineTo(x + RR(3, s2 - 3), y + RR(3, s2 - 3)); }
        g.stroke();
      }
    }
    if (o.moss) {
      const mc = col(o.mossColor || '#4f6b2a');
      for (let i = 0; i < 900 * o.moss; i++) {
        const x = R() * size, y = R() * size, r = RR(2, 10);
        g.fillStyle = mc.clone().multiplyScalar(RR(.6, 1.3)).getStyle().replace('rgb', 'rgba').replace(')', `,${RR(.25, .7)})`);
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    }
    if (o.stain) { // vertical drip streaks
      for (let i = 0; i < 40; i++) {
        const x = R() * size, w = RR(2, 8), gr = g.createLinearGradient(0, 0, 0, size);
        gr.addColorStop(0, `rgba(0,0,0,${RR(.1, .35)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x, 0, w, size * RR(.3, 1));
      }
    }
    return finish(c);
  }
  function noiseTex(o = {}) {
    const size = 128, [c, g] = makeCanvas(size, size);
    g.fillStyle = o.base || '#808080'; g.fillRect(0, 0, size, size);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(${R() < .5 ? '0,0,0' : '255,255,255'},${RR(.02, .08)})`;
      g.beginPath(); g.arc(R() * size, R() * size, RR(3, 18), 0, 7); g.fill();
    }
    speckle(g, size, size, 3000, .15, true); speckle(g, size, size, 3000, .2, false);
    return finish(c);
  }
  // Vertical gradient blob for mist / glows.
  function radialTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
    const [c, g] = makeCanvas(128, 128);
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner); gr.addColorStop(1, outer);
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return finish(c, true, false);
  }
  function cloudTex() {
    const [c, g] = makeCanvas(256, 256);
    for (let i = 0; i < 60; i++) {
      const x = RR(50, 206), y = RR(70, 186), r = RR(20, 60);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
    return finish(c, true, false);
  }

  // Box with UVs scaled to world size so textures keep their scale.
  function boxGeo(w, h, d, uv = 2) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const a = geo.attributes.uv, ou = R() * 10, ov = R() * 10;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
      const k = f * 4 + i;
      a.setXY(k, a.getX(k) * dims[f][0] / uv + ou, a.getY(k) * dims[f][1] / uv + ov);
    }
    return geo;
  }
  const matCache = new Map();
  function mat(o = {}) {
    const m = new THREE.MeshStandardMaterial({
      color: o.color ?? 0xffffff, map: o.map || null, roughness: o.rough ?? .9, metalness: o.metal ?? 0,
      emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 1, emissiveMap: o.emap || null,
      side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, opacity: o.opacity ?? 1, flatShading: !!o.flat,
      vertexColors: !!o.vc,
    });
    return m;
  }
  function add(mesh, parent = world, shadows = true) {
    if (shadows) { mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh); return mesh;
  }
  function box(w, h, d, m, x, y, z, ry = 0, uv = 2, parent) {
    const mesh = new THREE.Mesh(boxGeo(w, h, d, uv), m);
    mesh.position.set(x, y, z); mesh.rotation.y = ry;
    return add(mesh, parent);
  }
  // Box resting on y (y = bottom).
  const block = (w, h, d, m, x, y, z, ry = 0, uv = 2, parent) => box(w, h, d, m, x, y + h / 2, z, ry, uv, parent);
  function cylGeo(rt, rb, h, seg = 16, uv = 2, open = false) {
    const geo = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);
    const a = geo.attributes.uv, circ = Math.PI * (rt + rb);
    for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * circ / uv, a.getY(i) * h / uv);
    return geo;
  }
  function cyl(rt, rb, h, m, x, y, z, seg = 16, uv = 2, parent) {
    const mesh = new THREE.Mesh(cylGeo(rt, rb, h, seg, uv), m);
    mesh.position.set(x, y + h / 2, z);
    return add(mesh, parent);
  }
  // Fluted column: many-sided cylinder with alternating radii.
  function flutedGeo(r, h, flutes = 16, depth = .06, uv = 2) {
    const pts = [], seg = flutes * 2;
    const geo = new THREE.CylinderGeometry(r, r, h, seg, 1, false);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
      if (Math.abs(y) < h / 2 - 1e-4 || Math.hypot(x, z) > r * .5) {
        const ang = Math.atan2(z, x), k = Math.round((ang / (Math.PI * 2)) * seg);
        const rr = (k % 2 === 0) ? r : r - depth;
        const len = Math.hypot(x, z) || 1;
        if (len > r * .5) { p.setX(i, x / len * rr); p.setZ(i, z / len * rr); }
      }
    }
    geo.computeVertexNormals();
    const a = geo.attributes.uv;
    for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 2 * Math.PI * r / uv, a.getY(i) * h / uv);
    return geo;
  }

  // ---------- lights ----------
  function sun(color, intensity, dir, o = {}) {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(dir[0], dir[1], dir[2]).normalize().multiplyScalar(60);
    l.target.position.set(0, 0, 0);
    if (o.shadow !== false) {
      l.castShadow = true;
      l.shadow.mapSize.set(o.map || 2048, o.map || 2048);
      const e = o.extent || 34;
      Object.assign(l.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 1, far: 140 });
      l.shadow.bias = o.bias ?? -0.0006;
      l.shadow.normalBias = o.normalBias ?? 0.04;
    }
    world.add(l); world.add(l.target);
    return l;
  }
  function point(color, intensity, x, y, z, dist = 0, decay = 2, shadow = false) {
    const l = new THREE.PointLight(color, intensity, dist, decay);
    l.position.set(x, y, z);
    if (shadow) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.002; l.shadow.camera.near = .2; }
    world.add(l); return l;
  }
  function hemi(sky, ground, i) { const l = new THREE.HemisphereLight(sky, ground, i); world.add(l); return l; }
  function spot(color, intensity, from, to, angle = .3, pen = .4, shadow = true) {
    const l = new THREE.SpotLight(color, intensity, 0, angle, pen, 1.2);
    l.position.set(...from); l.target.position.set(...to);
    if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0008; l.shadow.normalBias = .03; }
    world.add(l); world.add(l.target); return l;
  }

  // ---------- effects ----------
  // Additive light shaft from `top` towards `bottom`, soft at edges and fading along its length.
  function shaft(top, bottom, rTop, rBot, color, strength = .5, o = {}) {
    const a = new THREE.Vector3(...top), b = new THREE.Vector3(...bottom);
    const len = a.distanceTo(b);
    const geo = new THREE.CylinderGeometry(rTop, rBot, len, 24, 8, true);
    const m = new THREE.ShaderMaterial({
      uniforms: { color: { value: col(color) }, strength: { value: strength }, fadeTop: { value: o.fadeTop ?? .08 } },
      vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ vY=uv.y; vec4 wp=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-wp.xyz);
        gl_Position=projectionMatrix*viewMatrix*wp; }`,
      fragmentShader: `uniform vec3 color; uniform float strength; uniform float fadeTop; varying float vY; varying vec3 vN; varying vec3 vV;
        void main(){ float edge=pow(abs(dot(normalize(vN),normalize(vV))),2.2);
        float along=smoothstep(0.,.55,vY)*smoothstep(1.,1.-fadeTop,vY);
        gl_FragColor=vec4(color*strength*edge*along,1.); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.copy(a).add(b).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.clone().sub(b).normalize());
    world.add(mesh); return mesh;
  }
  const radCache = {};
  function glowSprite(x, y, z, size, color, opacity = 1, additive = true) {
    radCache.w = radCache.w || radialTex();
    const m = new THREE.SpriteMaterial({ map: radCache.w, color: col(color), transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true });
    const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.set(size, size, 1);
    world.add(sp); return sp;
  }
  // Flat layer of mist (horizontal soft quad).
  function mist(x, y, z, size, color, opacity = .25, additive = false) {
    radCache.c = radCache.c || cloudTex();
    const m = new THREE.MeshBasicMaterial({ map: radCache.c, color: col(color), transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
    mesh.rotation.x = -Math.PI / 2; mesh.rotation.z = R() * 6; mesh.position.set(x, y, z);
    world.add(mesh); return mesh;
  }
  // Upright mist card that always faces the camera (billboard sprite, normal blending).
  function mistCard(x, y, z, w, h, color, opacity = .2) {
    radCache.c = radCache.c || cloudTex();
    const m = new THREE.SpriteMaterial({ map: radCache.c, color: col(color), transparent: true, opacity, depthWrite: false, fog: true });
    const sp = new THREE.Sprite(m); sp.position.set(x, y, z); sp.scale.set(w, h, 1); world.add(sp); return sp;
  }
  function particles(n, fn, color, size = .08, opacity = 1, additive = true) {
    const pos = [];
    for (let i = 0; i < n; i++) pos.push(...fn(i));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    radCache.w = radCache.w || radialTex();
    const m = new THREE.PointsMaterial({ color: col(color), size, map: radCache.w, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    const p = new THREE.Points(g, m); world.add(p); return p;
  }
  function skyDome(top, mid, bottom, o = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: { top: { value: col(top) }, mid: { value: col(mid) }, bot: { value: col(bottom) }, midH: { value: o.midH ?? .15 } },
      vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `uniform vec3 top,mid,bot; uniform float midH; varying vec3 vP;
        void main(){ float h=vP.y; vec3 c= h>midH? mix(mid,top,smoothstep(midH,.75,h)) : mix(bot,mid,smoothstep(-.2,midH,h)); gl_FragColor=vec4(c,1.); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), m);
    mesh.renderOrder = -10; world.add(mesh); return mesh;
  }

  // ---------- gameplay props ----------
  function veinTex() {
    const [c, g] = makeCanvas(128, 256);
    g.fillStyle = '#0d2a08'; g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 9; i++) {
      let x = i * 128 / 9 + RR(-3, 3);
      g.strokeStyle = '#d8ff3a'; g.lineWidth = RR(2, 4); g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= 256; y += 16) { x += RR(-4, 4); g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(160,255,60,${RR(.1, .4)})`; g.beginPath(); g.arc(R() * 128, R() * 256, RR(2, 7), 0, 7); g.fill(); }
    return finish(c);
  }
  // Brood egg, ~2 m tall, sitting with its base at (x,y,z).
  function egg(x, y, z, o = {}) {
    const grp = new THREE.Group(); grp.position.set(x, y, z);
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, a = t * Math.PI;
      const r = Math.sin(a) * (0.62 + 0.18 * (1 - t)) * (t < .1 ? .9 : 1);
      pts.push(new THREE.Vector2(Math.max(.001, r), (1 - Math.cos(a)) * 1.0));
    }
    const vt = veinTex();
    const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat({ color: 0x3f8a1c, map: vt, emissive: 0x9cff28, emap: vt, ei: o.ei ?? 2.2, rough: .45 }));
    shell.castShadow = true; grp.add(shell);
    const base = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), mat({ color: 0x2a1626, rough: .6, emissive: 0x1a0418 }));
    base.scale.set(1.15, .28, 1.15); grp.add(base);
    for (let i = 0; i < 7; i++) { // fleshy tendrils lying on the ground
      const arm = new THREE.Group(); arm.rotation.y = i / 7 * 6.28 + RR(-.3, .3);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(.03, .13, 1.7, 5), base.material);
      t.rotation.z = Math.PI / 2; t.position.set(1.4, .06, 0); arm.add(t); grp.add(arm);
    }
    world.add(grp);
    const l = point(0x8cff3a, o.light ?? 60, x, y + 1.3, z, 0, 2, false);
    glowSprite(x, y + 1.0, z, o.glow ?? 6, 0x78ff30, o.glowOp ?? .35);
    return grp;
  }
  // Dark opening in a wall: frame plus deep black void, centred at x,z, facing angle `face` (radians, direction it opens towards).
  function doorway(x, z, face, w, h, frameMat, o = {}) {
    const grp = new THREE.Group(); grp.position.set(x, o.y || 0, z); grp.rotation.y = face;
    const t = o.thick || 1.2, d = o.depth || 2;
    const voidM = new THREE.MeshBasicMaterial({ color: 0x000000, fog: false });
    const v = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), voidM); v.position.set(0, h / 2, -d / 2 + .05); grp.add(v);
    if (frameMat) {
      for (const sx of [-1, 1]) { const p = new THREE.Mesh(boxGeo(t, h + t, t * 1.3), frameMat); p.position.set(sx * (w / 2 + t / 2), (h + t) / 2, .1); add(p, grp); }
      const lin = new THREE.Mesh(boxGeo(w + t * 2.6, t, t * 1.5), frameMat); lin.position.set(0, h + t / 2, .15); add(lin, grp);
    }
    if (o.eyes !== false) for (let i = 0; i < 2; i++) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: o.eyeColor || 0xff3a20 }));
      const ex = RR(-w / 4, w / 4), ey = RR(h * .35, h * .6);
      e.position.set(ex - .09, ey, -d * .6); grp.add(e);
      const e2 = e.clone(); e2.position.x += .18; grp.add(e2);
    }
    world.add(grp); return grp;
  }

  // ---------- water with planar reflection ----------
  let mirror = null;
  function water(o) {
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    const uniforms = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      refl: { value: null }, deep: { value: col(o.deep || 0x020406) }, tint: { value: col(o.tint || 0xffffff) },
      glow: { value: col(o.glow || 0x000000) }, res: { value: new THREE.Vector2(W, H) }, strength: { value: o.reflect ?? .8 },
      ripple: { value: o.ripple ?? .006 }, glowNoise: { value: o.glowNoise ?? 0 },
    }]);
    uniforms.refl.value = rt.texture;
    const m = new THREE.ShaderMaterial({
      uniforms, fog: true, transparent: false,
      vertexShader: `varying vec3 vW; #include <fog_pars_vertex>
        void main(){ vec4 wp=modelMatrix*vec4(position,1.); vW=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
        }`.replace('#include <fog_pars_vertex>', '\n#include <fog_pars_vertex>\n'),
      fragmentShader: `uniform sampler2D refl; uniform vec3 deep,tint,glow; uniform vec2 res; uniform float strength,ripple,glowNoise; varying vec3 vW;
        #include <fog_pars_fragment>
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
        void main(){
          vec2 uv=gl_FragCoord.xy/res;
          vec2 w=vec2(n(vW.xz*1.7)+n(vW.xz*4.1)*.5, n(vW.xz*1.9+7.)+n(vW.xz*3.7+3.)*.5)-.75;
          vec3 V=normalize(cameraPosition-vW);
          float fres=.25+.75*pow(1.-max(V.y,0.),3.);
          vec3 r=texture2D(refl,uv+w*ripple).rgb*tint;
          vec3 c=mix(deep,r,fres*strength);
          float gn = glowNoise>0.? mix(1.,n(vW.xz*.35)*1.4+n(vW.xz*1.3)*.6, glowNoise) : 1.;
          c+=glow*gn;
          gl_FragColor=vec4(c,1.);
          #include <fog_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(o.geo || new THREE.PlaneGeometry(o.size || 200, o.size || 200).rotateX(-Math.PI / 2), m);
    mesh.position.y = o.y;
    scene.add(mesh);
    mirror = { rt, mesh, y: o.y };
    return mesh;
  }

  // ---------- post ----------
  const frame = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
  const post = {
    bloom: .7, thresh: .9, exposure: 1, tint: col(0xffffff), lift: col(0x000000), sat: 1, vignette: .25, contrast: 1.05,
  };
  const postMat = new THREE.ShaderMaterial({
    uniforms: { frame: { value: frame.texture }, bloom: { value: 0 }, thresh: { value: 0 }, exposure: { value: 1 }, tint: { value: col(0xffffff) }, lift: { value: col(0) }, sat: { value: 1 }, vignette: { value: .25 }, contrast: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `uniform sampler2D frame; uniform float bloom,thresh,exposure,sat,vignette,contrast; uniform vec3 tint,lift; varying vec2 vUv;
      vec3 g(float l){ vec3 c=textureLod(frame,vUv,l).rgb; return max(c-thresh,0.); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){
        vec3 c=texture2D(frame,vUv).rgb;
        vec3 b=g(1.5)*.25+g(3.)*.35+g(4.5)*.5+g(6.)*.6;
        c+=b*bloom*tint;
        c*=exposure;
        c=aces(c);
        c=pow(c,vec3(1./2.2));
        c=(c-.5)*contrast+.5;
        float l=dot(c,vec3(.3,.58,.12)); c=mix(vec3(l),c,sat);
        c+=lift*(1.-c);
        vec2 r=(vUv-.5)*2.; c*=1.-vignette*dot(r,r);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        c+=(grain-.5)*.03;
        gl_FragColor=vec4(c,1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); quad.frustumCulled = false; postScene.add(quad);

  function render(view) {
    camera.fov = view.fov || 72; camera.aspect = W / H; camera.updateProjectionMatrix();
    camera.position.set(...view.pos); camera.lookAt(...view.look);
    camera.updateMatrixWorld();
    if (mirror) {
      mirror.mesh.visible = false;
      world.scale.y = -1; world.position.y = 2 * mirror.y; world.updateMatrixWorld(true);
      renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), mirror.y + .01)];
      renderer.setRenderTarget(mirror.rt); renderer.render(scene, camera);
      renderer.clippingPlanes = [];
      world.scale.y = 1; world.position.y = 0; world.updateMatrixWorld(true);
      mirror.mesh.visible = true;
    }
    renderer.setRenderTarget(frame); renderer.render(scene, camera);
    const u = postMat.uniforms;
    u.bloom.value = post.bloom; u.thresh.value = post.thresh; u.exposure.value = post.exposure; u.tint.value = col(post.tint);
    u.lift.value = col(post.lift); u.sat.value = post.sat; u.vignette.value = post.vignette; u.contrast.value = post.contrast;
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);
    // upscale x3, hard pixels
    const [big, g] = makeCanvas(W * 3, H * 3);
    g.imageSmoothingEnabled = false; g.drawImage(canvas, 0, 0, W * 3, H * 3);
    return big.toDataURL('image/png');
  }

  return { THREE, W, H, renderer, scene, world, camera, post, setSeed, R, RR, pick, col, stoneTex, noiseTex, radialTex, boxGeo, cylGeo, flutedGeo, mat, add, box, block, cyl,
    sun, point, hemi, spot, shaft, glowSprite, mist, mistCard, particles, skyDome, egg, doorway, water, render, makeCanvas, finish, speckle };
})();
