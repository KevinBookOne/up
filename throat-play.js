'use strict';
// LEVEL 1 · THE THROAT: the level's system (world.demo; throat.js has the rules, throat-room.js the stone,
// throat-gate.js the gate's fight). It owns what you carry (the kit grows as you find things: world.kit and the number
// keys follow it), the items lying about, the swarm in each section (a rising mass, or the chute's front), death and
// the respawn at the last safe room with that room's snapshot, the safe rooms (safe.js's own system, moved to each
// room in turn), the hints, the HUD and the end.
function throatSystem(scene,p,fight,level){
  const T=throatRules,V=THREE.Vector3,{min,max,abs,hypot,sin,cos,PI,random,floor,atan2}=Math;
  const $=id=>document.getElementById(id);
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const FROM=T.parseFrom(new URLSearchParams(location.search).get('from'));
  let G=null;
  const run=T.run0();
  let inv=T.fresh(),charges=0,gameReset=true,dying=null,lastSec=-1,overstay=0,wasIn=0,heavy=random()<.5?'flame':'rocket';
  const secs=T.SECTIONS.map(()=>({started:false,t:0}));

  // ---------- the HUD ----------
  const css=document.createElement('style');
  css.textContent=`.level-throat #safeHud,.level-throat #goal,.level-throat #crystalHint,.level-throat #skimHint{display:none!important}
    .level-throat #crystalHud{bottom:calc(5vh + 128px)}.level-throat #ammo{bottom:calc(5vh + 172px)}
    #thHud,#thHint,#thBanner,#thDeath,#thDone{position:fixed;pointer-events:none;font:600 11px Arial,sans-serif;letter-spacing:.14em;color:#ffe6c2;text-shadow:0 2px 5px #000;z-index:6;text-align:center}
    body:not(.play) #thHud,body:not(.play) #thHint,body:not(.play) #thBanner{display:none}
    #thHud{top:4.5vh;left:50%;transform:translateX(-50%);white-space:nowrap}#thHud .bar{width:240px;height:7px;margin:5px auto 0;border:1px solid #ffd9a888;background:#0008}
    #thHud .bar div{height:100%;background:linear-gradient(90deg,#f2b27c,#ffe8c8)}#thHud .warn{color:#ff9a7a}#thHud .safe{color:#bfe9ff}#thHud .sub{font-size:9px;opacity:.8;margin-top:4px}
    #thHint{bottom:15vh;left:50%;transform:translateX(-50%);font-size:11px;max-width:80vw;white-space:normal;transition:opacity .4s}
    #thBanner{top:30%;left:50%;transform:translate(-50%,-50%);font-size:30px;letter-spacing:.35em;transition:opacity .8s;opacity:0}
    #thDeath{inset:0;display:none;background:radial-gradient(#0000 25%,#3a0606ee);font-size:44px;letter-spacing:.3em;color:#ff7a6a;padding-top:38vh}
    #thDone{inset:0;display:none;background:#05070acc;font-size:13px;line-height:2.2;padding-top:30vh;pointer-events:auto;cursor:pointer}#thDone h2{font-size:34px;letter-spacing:.3em;color:#ffe0b0;margin:0 0 18px}`;
  document.head.appendChild(css);
  const hudEl=document.createElement('div');hudEl.id='thHud';
  const hintEl=document.createElement('div');hintEl.id='thHint';
  const bannerEl=document.createElement('div');bannerEl.id='thBanner';
  const deathEl=document.createElement('div');deathEl.id='thDeath';deathEl.textContent='SWARMED';
  const doneEl=document.createElement('div');doneEl.id='thDone';
  document.body.append(hudEl,hintEl,bannerEl,deathEl,doneEl);
  doneEl.onclick=()=>{location.href=location.pathname+'?level=throat';};
  const shown=new Set();let hintT=0,bannerT=0;
  function hint(text,key,sec=6){if(key&&shown.has(key))return;if(key)shown.add(key);hintEl.textContent=text;hintEl.style.opacity=1;hintT=sec;}
  function banner(text){bannerEl.textContent=text;bannerEl.style.opacity=1;bannerT=2.6;}

  // ---------- the swarm's look: a heaving mass of pale legs and dark bodies (one shader on a plane) ----------
  const massMat=vert=>new THREE.ShaderMaterial({uniforms:{t:{value:0}},side:THREE.DoubleSide,
    vertexShader:`uniform float t;varying vec3 wp;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec4 w=modelMatrix*vec4(position,1.);vec2 q=${vert?'w.xy':'w.xz'};
        float d=(n(q*.9+vec2(t*.7,-t*.5))-.5)*.5+(n(q*2.1-vec2(t*1.3,t*.6))-.5)*.25;
        w.${vert?'z':'y'}+=d;wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform float t;varying vec3 wp;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec2 q=${vert?'wp.xy':'wp.xz'}*1.6;
        float a=n(q+vec2(t*.8,-t*.5)),b=n(q*2.7-vec2(t*1.4,t*.4)),c=n(q*6.-vec2(t*2.,-t*1.7));
        float body=smoothstep(.42,.75,a*.65+b*.35),leg=smoothstep(.78,.92,c)*(1.-body*.6);
        vec3 col=mix(vec3(.035,.012,.016),vec3(.32,.07,.07),body)+vec3(.75,.68,.58)*leg*.55+vec3(.5,.1,.06)*pow(b,6.)*.8;
        float d=length(cameraPosition-wp);col=mix(col,vec3(.06,.065,.07),1.-exp(-d*.02));
        gl_FragColor=vec4(col,1.);}`});
  const massMeshes=T.SECTIONS.map(s=>{
    const m=s.mass;if(!m)return null;
    let mesh;
    if(m.kind==='rise'){const A=m.area;mesh=new THREE.Mesh(new THREE.PlaneGeometry(A.x1-A.x0,A.z1-A.z0,48,48).rotateX(-PI/2),massMat(false));mesh.position.set((A.x0+A.x1)/2,m.y0,(A.z0+A.z1)/2);}
    else{mesh=new THREE.Mesh(new THREE.PlaneGeometry(2*T.CHUTE.half,9,24,24),massMat(true));mesh.position.set(0,0,m.z0);}
    mesh.frustumCulled=false;scene.add(mesh);return mesh;
  });
  // The crevasses' floors: the swarm lies in them for good.
  const pits=T.CHUTE.gaps.map(g=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2*T.CHUTE.half,g.z0-g.z1,16,16).rotateX(-PI/2),massMat(false));m.position.set(0,g.bottom+.6,(g.z0+g.z1)/2);scene.add(m);return m;});
  const mats=[...massMeshes.filter(Boolean),...pits].map(m=>m.material);

  // ---------- small models (the items lying about) ----------
  function part(name,geos,color,metal=.2,rough=.7,emissive=0){
    const positions=[],normals=[],indices=[];
    for(const q of geos){const b=positions.length/3;positions.push(...q.attributes.position.array);normals.push(...q.attributes.normal.array);
      if(q.index)for(const i of q.index.array)indices.push(b+i);else for(let i=0;i<q.attributes.position.count;i++)indices.push(b+i);q.dispose();}
    return buildPart({name,positions,normals,indices,color,emissive,metalness:metal,roughness:rough},{value:0},false);
  }
  const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.35,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32);return new THREE.CanvasTexture(c);})();
  const halo=(hex,size)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:hex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(size);return s;};
  function itemModel(item){
    const g=new THREE.Group();
    if(item==='rope'){for(let i=0;i<4;i++)g.add(part('coil',[new THREE.TorusGeometry(.2-i*.012,.035,6,18).rotateX(PI/2).translate(0,.04+i*.05,0)],0x8a6a42,.02,.95));}
    else if(item==='glider'){g.add(part('cloth',[new THREE.BoxGeometry(.7,.12,.45).translate(0,.06,0),new THREE.BoxGeometry(.6,.06,.36).translate(.02,.15,-.02)],0xa89068,.02,.95),
      part('clothStrap',[new THREE.BoxGeometry(.72,.05,.05).translate(0,.13,.1)],0x4a3020,.05,.8));}
    else if(item==='turret'){g.add(part('turretPack',[new THREE.CylinderGeometry(.1,.13,.32,8).translate(0,.16,0),new THREE.BoxGeometry(.24,.16,.3).translate(0,.4,0),new THREE.CylinderGeometry(.03,.03,.36,8).rotateX(PI/2).translate(0,.4,-.28)],0x2b2e35,.8,.35));}
    else if(item==='grenade'){g.add(part('crate',[new THREE.BoxGeometry(.6,.3,.4).translate(0,.15,0)],0x3d3226,.05,.9));
      for(let i=0;i<3;i++)g.add(part('nade',[new THREE.IcosahedronGeometry(.08,1).translate(-.16+i*.16,.38,0)],0x5fb8f0,.6,.2,0x0e3c5a));}
    else if(item==='grapple'){g.add(part('hookGun',[new THREE.BoxGeometry(.12,.14,.42).translate(0,.1,0),new THREE.CylinderGeometry(.035,.035,.3,8).rotateX(PI/2).translate(0,.13,-.3)],0x34363c,.8,.35),
      part('hook',[new THREE.TorusGeometry(.09,.018,6,12,PI*1.3).translate(0,.2,-.48),new THREE.TorusGeometry(.09,.018,6,12,PI*1.3).rotateY(PI/2).translate(0,.2,-.48)],0x9aa0aa,.9,.3));}
    const h=halo(item==='rope'?0xffc890:item==='grapple'||item==='grenade'?0x9fe4ff:0xffe0b0,1.1);h.position.y=.35;g.add(h);g.userData.halo=h;
    return g;
  }
  const H=T.HALL,GT=T.GATE,CM=T.CHIM;
  const PICKS=[
    {item:'rope',x:1.7,y:0,z:-1.2,sec:0},{item:'rope',x:-1.9,y:0,z:-.6,sec:0},
    {item:'rope',x:-3,y:H.A.top,z:-22,sec:1},{item:'rope',x:3,y:H.A.top,z:-22,sec:1},
    {item:'glider',x:-1,y:H.C.top,z:-54.5,sec:1},
    {item:'turret',x:-5,y:GT.y,z:-86,sec:2},{item:'grenade',x:5,y:GT.y,z:-86,sec:2},
    {item:'grapple',x:0,y:T.CHUTE.top.y,z:T.CHUTE.top.z0-1.6,sec:3},
    {item:'rope',x:-2,y:CM.F,z:CM.cz+2.2,sec:4}].map(q=>{const m=itemModel(q.item);m.position.set(q.x,q.y,q.z);scene.add(m);return {...q,m,taken:false};});

  // ---------- the latch cover (the gate's walkers on your face; the swarm's last moment) ----------
  let gate=null;
  const cover=latchCover({onShed:src=>{if(src&&gate)gate.shed(src);}});
  gate=throatGate(scene,p,fight,level,{cover,die:why=>die(why),hint,dying:()=>!!dying});

  // ---------- the safe rooms: safe.js's system, moved to the room in use (its own frame through a proxy) ----------
  const O={x:0,y:0,z:0},group=new THREE.Group();scene.add(group);
  const fakeScene={add:(...o)=>group.add(...o),remove:o=>group.remove(o),get children(){return scene.children;}};
  const local=new Proxy(p,{get:(t,k)=>k==='x'?t.x-O.x:k==='y'?t.y-O.y:k==='z'?t.z-O.z:t[k],
    set:(t,k,v)=>{if(k==='x')t.x=v+O.x;else if(k==='y')t.y=v+O.y;else if(k==='z')t.z=v+O.z;else t[k]=v;return true;}});
  const safe=safeSystem(fakeScene,local,fight,level);
  safe.state.pending=false;
  let room=0;
  function useRoom(k,fresh){
    if(k===room&&!fresh)return;
    room=k;const S=T.SAFES[k];Object.assign(O,S.O);group.position.set(O.x,O.y,O.z);
    const lv={...safe.state.levels};safe.state.taken=[];safe.reset();safe.state.pending=false;
    safe.setLevels(lv);
    safe.deal(k===1&&!inv.owned.includes('gun')?['gun']:k===2&&!inv.owned.includes(heavy)?[heavy]:[]);
    syncKit();overstay=0;
  }
  const fakeCam={matrixWorld:new THREE.Matrix4(),quaternion:new THREE.Quaternion()};
  let shieldU=null;
  // Beacons: a cold light at each safe room's mouth.
  const beacons=T.SAFES.map(S=>{if(!S)return null;const h=halo(0x9fdcff,3.2);h.position.set(S.O.x,S.floor+1.6,S.mouth+.3);scene.add(h);return h;});

  // ---------- what you carry ----------
  function syncKit(){
    const K=level.kit;K.length=0;K.push(...inv.owned);
    if(G){const W=G.WEAPONS;W.length=0;W.push(...T.handOrder(inv.owned));}
    for(const it of ['gun','flame','rocket','grenade','turret','grapple','pick','rope','glider','crystal'])document.body.classList.toggle('no-'+it,!inv.owned.includes(it));
  }
  function own(item){if(!inv.owned.includes(item)){inv.owned.push(item);syncKit();}}
  function capture(){
    return {owned:inv.owned.slice(),ropes:G.rope.state.stock,sacks:G.sack.state.stock,chalk:G.chalk.state.stock,crystals:G.crystal.state.stock,
      levels:{...safe.state.levels},grapple:charges,weapon:fight.state.weapon==='none'?'pick':fight.state.weapon,mined:G.crystal.state.mined};
  }
  function applyInv(s){
    inv={...T.fresh(),...s,owned:s.owned.slice()};syncKit();
    G.rope.state.stock=s.ropes|0;G.sack.state.stock=s.sacks|0;G.chalk.state.stock=s.chalk|0;
    G.crystal.state.stock=(s.crystals|0)+max(0,G.crystal.state.mined-(s.mined==null?G.crystal.state.mined:s.mined));
    safe.setLevels(s.levels||{});
    charges=s.owned.includes('grapple')?T.GRAPPLE:0;
    const w=inv.owned.includes(s.weapon)&&T.HAND.includes(s.weapon)?s.weapon:'pick';
    fight.state.weapon=fight.state.from=w;fight.state.swap=0;
  }

  // ---------- sections ----------
  function resetSection(i){
    secs[i]={started:false,t:0};
    for(const q of PICKS)if(q.sec===i){q.taken=false;q.m.visible=true;}
    if(T.SECTIONS[i].id==='gate')gate.reset();
    const m=T.SECTIONS[i].mass;if(m&&massMeshes[i]){if(m.kind==='rise')massMeshes[i].position.y=m.y0;else massMeshes[i].position.z=m.z0;}
  }
  // Back to the last safe room reached (or the start): systems released, the snapshot's kit, sections from there on
  // fresh. counted: a death (false: the level's own start).
  function respawn(r){
    const to=r?r.to:T.respawnAt(run.safe),list=r?r.reset:T.SECTIONS.map((s,i)=>i).filter(i=>T.SECTIONS[i].from>=run.safe);
    // (The levels first: the rope's reset counts its extra ropes by them.)
    safe.setLevels(run.snap[run.safe].levels||{});
    for(const k of ['pick','rope','glider','grapple','sack','chalk','turret','nade','flame','rocket','sink'])if(G[k]&&G[k].reset)G[k].reset();
    G.crystal.state.bubble=null;
    if(sky){sky.set(0);skyOn=false;}
    cover.clear();
    for(const i of list)resetSection(i);
    applyInv(T.restore(run.snap[run.safe]));
    Object.assign(p,{x:to.x,y:to.y,z:to.z,yaw:to.yaw,pitch:to.pitch,vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,skid:false,sliding:false,crouch:false,landed:0,flash:0});
    fight.state.ammo=typeof handgun!=='undefined'?upgrades.ammo('gun',handgun.MAG):12;fight.state.reload=0;
    if(run.safe>0)useRoom(run.safe,true);else useRoom(1,true);
    // the section you start in: where you stand, or (in a safe room) the one ahead of it
    const k0=T.sectionAt(p);run.section=k0>=0?k0:Math.max(0,T.SECTIONS.findIndex(s=>s.from===run.safe));
    lastSec=-1;dying=null;deathEl.style.display='none';
  }
  function die(why){
    if(dying||run.done)return;
    dying={t:0,why,lock:{x:p.x,y:p.y,z:p.z}};
    say('bite');deathEl.textContent=why==='overstay'?'THEY GOT IN':'SWARMED';
  }

  // ---------- the hall's alien (skimmer.js), made on first use ----------
  let sky=null,skyOn=false;
  function makeSky(){
    const hs=level.solids.filter(s=>s.x1>-10&&s.x0<10&&s.z1>H.z1-2&&s.z0<H.z0+2&&s.y1>H.pit-2);
    const clearance=(x,y,z)=>{let b=Infinity;for(const s of hs){const dx=max(s.x0-x,0,x-s.x1),dy=max(s.y0-y,0,y-s.y1),dz=max(s.z0-z,0,z-s.z1);const d=hypot(dx,dy,dz);if(d<b)b=d;}return b;};
    sky=skimmerSystem(scene,p,fight,G.pick,{skimmers:{cx:H.sky.cx,cz:H.sky.cz,R:H.sky.R,top:H.sky.top,count:0},clearance,rayHit:level.rayHit,floorAt:level.floorAt,W:7.5});
    if(G.rope.setSky)G.rope.setSky(sky);
  }

  // ---------- first step after the game's own reset (the start) ----------
  function begin(){
    run.safe=FROM.safe;
    const d=FROM.at?T.devStart(FROM.at):null;
    const s=d?d.inv:FROM.safe?T.kitAt(FROM.safe):T.fresh();
    s.mined=0;run.snap[run.safe]=s;
    for(let i=0;i<T.SECTIONS.length;i++)resetSection(i);
    // From a later room, the clusters before it are gone (you mined them on the way).
    const before=FROM.safe>=2?[0,1,2,3,4,5]:FROM.safe>=1?[0,1,2]:[];
    if(G.crystal.mine)for(const i of before){const c=G.crystal.mine.list[i];if(c)c.hits=crystalRules.HITS;}
    hideClusters(before);
    // Items before the start room are taken.
    for(const q of PICKS)if(T.SECTIONS[q.sec].from<FROM.safe||(FROM.at&&q.sec<T.index(FROM.at))){q.taken=true;q.m.visible=false;}
    respawn({to:d?d.p:T.respawnAt(run.safe),reset:[]});
    if(!FROM.safe&&!FROM.at)banner('THE WELL');
    hint('LMB ON THE WALL: THE PICK BITES · SPACE HOPS UP · CLICK AGAIN TO CATCH · CLIMB OUT OF THE WELL','pick',9);
  }
  // crystal.js keeps its cluster meshes to itself: find them by where they stand.
  function hideClusters(list){
    const cl=level.clusters;
    for(const i of list){const q=cl[i];if(!q)continue;
      const g=scene.children.find(o=>o.isGroup&&abs(o.position.x-(q.x-q.n[0]*.12))<1e-3&&abs(o.position.y-q.y)<1e-3&&abs(o.position.z-(q.z-q.n[2]*.12))<1e-3);
      if(g)g.visible=false;}
  }

  // ---------- the step ----------
  let lastHook='ready',clock=0;
  function init(){
    G=game;
    const own0=fight.reset;
    fight.reset=(...a)=>{gameReset=true;return own0(...a);};
    // The hook: Q fires it only with charges left and the pick not in hand (Q chalks the pick there).
    const fire0=G.grapple.fire;
    G.grapple.fire=(...a)=>{if(!inv.owned.includes('grapple')||charges<=0||fight.state.weapon==='pick')return;return fire0(...a);};
    makeSky();
  }
  function update(dt){
    if(!G)init();
    if(gameReset){gameReset=false;begin();}
    clock+=dt;
    if(run.done){Object.assign(p,{vx:0,vy:0,vz:0});return;}
    run.t+=dt;
    for(const m of mats)m.uniforms.t.value=clock;
    if(hintT>0&&(hintT-=dt)<=0)hintEl.style.opacity=0;
    if(bannerT>0&&(bannerT-=dt)<=0)bannerEl.style.opacity=0;
    cover.update(dt);
    // Dying: the swarm pours over the view, then back to the last safe room.
    if(dying){
      dying.t+=dt;Object.assign(p,{...dying.lock,vx:0,vy:0,vz:0});
      if(cover.list.length<10&&random()<dt*30)cover.jumpOn('small');
      deathEl.style.display=dying.t>.5?'block':'none';
      if(dying.t>=2){const r=T.die(run,dying.why);respawn(r);}
      hud();return;
    }
    // What you carry: the crystal once you have one; the rack's weapons when taken; the hook's charges.
    if(!inv.owned.includes('crystal')&&G.crystal.state.stock>0){own('crystal');hint('KEY '+(T.handOrder(inv.owned).indexOf('crystal')+1)+': THE CRYSTAL · CLICK TO SET DOWN A BUBBLE NOTHING CROSSES · ITS BURST LAYS THEM OUT','crystal');}
    for(const k of level.kit.slice())if(!inv.owned.includes(k))own(k);
    if(level.kit.length!==inv.owned.length)syncKit();
    const hm=G.grapple.state.mode;if(hm==='hooked'&&lastHook!=='hooked')charges=max(0,charges-1);lastHook=hm;
    // Items lying about.
    for(const q of PICKS){
      if(q.taken)continue;
      q.m.rotation.y+=dt*.6;q.m.userData.halo.material.opacity=.55+.35*sin(clock*3+q.x);
      if(hypot(p.x-q.x,p.z-q.z)<1.1&&abs(p.y-q.y)<1.3){q.taken=true;q.m.visible=false;take(q.item);}
    }
    // Where you are: the section, its swarm.
    const k=T.sectionAt(p);
    if(k>=0&&k!==run.section){run.section=k;}
    if(k>=0&&k!==lastSec){lastSec=k;enter(k);}
    const awake=T.awake(run.section);
    gate.setActive(awake.has(2));
    gate.update(dt);
    const hanging=!!(G.pick&&G.pick.hanging);
    T.SECTIONS.forEach((s,i)=>{
      const m=s.mass,st=secs[i];if(!m)return;
      if(!st.started&&i===k&&T.trigger(s.id,p,hanging)){st.started=true;st.t=0;
        if(s.id==='well')hint('THE SWARM IS RISING · CLIMB','swarm-well',4);
        if(s.id==='chute')hint('THE SWARM POURS DOWN BEHIND YOU · RUN (SHIFT), CTRL SLIDES · Q HOOKS THE STONE PAST EACH GAP','swarm-chute',6);
        if(s.id==='chimney')hint('THE FLUE\'S WALLS SINK UNDER THE PICK: HOP FAST','swarm-chim',5);}
      if(!st.started)return;
      st.t+=dt;
      const mesh=massMeshes[i];
      if(m.kind==='rise')mesh.position.y=T.level(m,st.t);
      else{const z=T.frontZ(m,st.t),f=level.floorAt(0,z,40);mesh.position.set(0,(f>-1e8?f:0)+3.5,z);}
      if(awake.has(i)&&T.caught(m,st.t,p))die('swarm');
    });
    // The crevasses: a fall into one is into the swarm.
    for(const g of T.CHUTE.gaps)if(p.z<g.z0&&p.z>g.z1&&p.y<g.near-3)die('fell');
    // Three on your face.
    if(cover.onYou()>=T.ON_FACE_DEAD)die('walkers');
    if(cover.onYou())hint('ON YOUR FACE · SHAKE THE MOUSE OR TAP SPACE · THREE AND YOU ARE DONE','face',5);
    // The hall's alien: it wakes as you land on C (with the cloth) and hunts you across the glide.
    if(sky){const want=run.section===1&&p.z<H.C.z1-.5&&p.y>H.pit+4;if(want!==skyOn){skyOn=want;sky.set(want?1:0);if(want)hint('A GLIDER HUNTS HERE · IT MARKS YOU, THEN DIVES · THE ROPE CAN CATCH IT','alien',5);}
      if(skyOn)sky.update(dt);}
    // The safe rooms: the system follows you; reaching one, leaving it, staying too long.
    const want=p.z>-45?1:p.z>-200?2:3;if(want!==room&&!dying)useRoom(want);
    safe.update(dt);
    for(let s=1;s<=3;s++){
      const inside=T.inSafe(s,p);
      if(inside&&s>run.safe){T.reach(run,s,capture());onSafe(s);}
      if(s===run.safe){if(!inside&&wasIn===s)run.snap[s]={...capture()};if(inside)wasIn=s;else if(wasIn===s)wasIn=0;}
    }
    const st=safe.stats();
    if(room===run.safe&&T.inSafe(room,p)&&st.phase==='return'){overstay+=dt;if(overstay>8)die('overstay');}else overstay=0;
    hud();
  }
  function take(item){
    say('ropePickup');
    if(item==='rope'){G.rope.collect();if(!inv.owned.includes('rope'))own('rope');
      hint('KEY '+(T.handOrder(inv.owned).indexOf('rope')+1)+': THE ROPE · HOLD LMB TO WHIRL, LET GO TO THROW · AT THE PEG: SHIFT CLIMBS, SHIFT AGAIN STEPS ON','rope',8);return;}
    own(item);
    if(item==='glider')hint('KEY '+(T.handOrder(inv.owned).indexOf('glider')+1)+': THE CLOTH · JUMP OFF THE EDGE AND HOLD LMB: IT OPENS · GLIDE TO THE FAR LEDGE','glider',8);
    if(item==='turret')hint('F PLACES THE TURRET · IT SHOOTS WHAT COMES','turret',6);
    if(item==='grenade')hint('G THROWS A FREEZE GRENADE','grenade',6);
    if(item==='grapple'){charges=T.GRAPPLE;hint('Q FIRES THE HOOK ('+T.GRAPPLE+' CHARGES) · AIM HIGH AT THE STONE PAST A CREVASSE','grapple',7);}
  }
  function enter(k){
    const s=T.SECTIONS[k];
    if(!shown.has('banner-'+s.id)){shown.add('banner-'+s.id);banner(s.name);}
    if(s.id==='hall')hint('THROW AT THE BEAM · WALK OFF THE EDGE TO SWING · SPACE LETS GO','hall',7);
    if(s.id==='gate')hint('THE LEVER BY THE DOOR (E) OPENS IT · SLOWLY · TAKE WHAT LIES HERE FIRST','gate',7);
    if(s.id==='chimney')hint('INTO THE FLUE · PICK UP THE SACK · CLIMB','chimney',5);
  }
  function onSafe(s){
    say('crystalDeploy');
    if(s===3){finish();return;}
    banner('SAFE ROOM '+s);
    if(s===1)hint('SAFE · E TAKES THE HANDGUN · THE STATION UPGRADES FOR 3 CRYSTALS · THE WAY ON IS THE BACK DOOR','safe1',8);
    if(s===2)hint('SAFE · E TAKES THE '+(heavy==='flame'?'FLAMETHROWER':'LAUNCHER')+' · THE BACK DOOR LEADS DOWN','safe2',7);
  }
  function finish(){
    run.done=true;
    const spent=(G.crystal.state.deployed||0)+3*(safe.state.upgrades||0);run.spent=spent;
    doneEl.innerHTML='<h2>LEVEL COMPLETE</h2>THE THROAT · '+T.clock(run.t)+'<br>DEATHS '+run.deaths+' · CRYSTALS SPENT '+spent+'<br><br>CLICK FOR THE MENU';
    doneEl.style.display='block';window.__throatDone={t:run.t,deaths:run.deaths,spent,log:run.log};
    if(document.exitPointerLock)document.exitPointerLock();
  }
  let hudKey='';
  function hud(){
    let h='';
    if(dying)h='<div class="warn">SWARMED</div>';
    else{
      const k=run.section,S=T.SECTIONS[k],st=secs[k],sf=safe.stats();
      if(T.inSafe(room,p)&&sf.phase!=='off'){
        h=sf.phase==='on'||sf.phase==='warn'?'<div class="safe">SAFE ROOM '+room+' · SHIELD '+Math.ceil(sf.left)+' S</div>':sf.phase==='grace'?'<div class="safe">SHIELD DOWN · GO ON · '+Math.ceil(sf.grace)+' S</div>':'<div class="warn">THEY ARE CLIMBING IN · LEAVE</div>';
      }else if(S){
        h=S.name;
        if(S.id==='gate'){const g=gate.stats();if(g.t!=null&&!g.open)h+='<div class="bar"><div style="width:'+(T.doorK(g.t)*100).toFixed(1)+'%"></div></div><div class="sub">THE DOOR · HOLD OUT · '+Math.ceil(T.OPEN_T-g.t)+' S</div>';
          else if(g.open)h+='<div class="sub">THE DOOR IS OPEN</div>';else if(gate.near())h+='<div class="sub">E · PULL THE LEVER</div>';}
        else if(S.mass&&st.started)h+='<div class="sub warn">THE SWARM IS COMING</div>';
      }
      h+='<div class="sub">'+T.clock(run.t)+' · DEATHS '+run.deaths+(inv.owned.includes('grapple')?' · HOOK '+charges:'')+'</div>';
    }
    if(h!==hudKey){hudKey=h;hudEl.innerHTML=h;}
  }
  function key(code){
    if(dying||run.done)return 'eat';
    if(code==='KeyT'||code==='Minus')return 'eat';
    if(code==='KeyR'&&!inv.owned.includes('gun'))return 'eat';
    if(code==='Space'&&cover.onYou())cover.space();
    if(code==='Digit5'||code==='Digit6'){const w=G&&G.WEAPONS[code==='Digit5'?4:5];if(w)fight.select(w);return 'eat';}
    if(gate.key(code))return 'eat';
    if(code==='KeyE'||code==='KeyK'||(safe.state.menu&&/^(KeyW|KeyS|ArrowUp|ArrowDown)$/.test(code))){
      if(safe.key(code)){for(const k of level.kit.slice())if(!inv.owned.includes(k))own(k);syncKit();return 'eat';}
    }
    return false;
  }
  // The lamps the stone shader lights with: the NEAR nearest the eye (by distance less their reach).
  const lampOrder=level.lights.map((l,i)=>i);
  function lamps(camera){
    const U=level.look&&level.look.U;if(!U)return;
    const c=camera.position,d=i=>{const l=level.lights[i];return hypot(l[0]-c.x,l[1]-c.y,l[2]-c.z)-l[6];};
    lampOrder.sort((a,b)=>d(a)-d(b));
    for(let k=0;k<level.NEAR;k++){const l=level.lights[lampOrder[k]];U.lampPos.value[k].set(l[0],l[1],l[2]);U.lampCol.value[k].set(l[3],l[4],l[5],l[6]);}
  }
  function view(camera){
    lamps(camera);
    fakeCam.matrixWorld.copy(camera.matrixWorld);const e=fakeCam.matrixWorld.elements;e[12]-=O.x;e[13]-=O.y;e[14]-=O.z;fakeCam.quaternion.copy(camera.quaternion);
    safe.view(fakeCam);
    if(!shieldU){const m=group.children.find(o=>o.isMesh&&o.material&&o.material.uniforms&&o.material.uniforms.pop&&o.material.uniforms.center);if(m)shieldU=m.material.uniforms;}
    if(shieldU){shieldU.center.value.x+=O.x;shieldU.center.value.y+=O.y;shieldU.center.value.z+=O.z;shieldU.floorY.value+=O.y;}
    const t=performance.now()/1000;
    beacons.forEach((b,i)=>{if(b)b.material.opacity=(i>run.safe?.85:.35)+.15*sin(t*2+i);});
    gate.view();
    if(sky&&skyOn)sky.draw(camera);
    cover.view(camera);
  }
  function render(renderer,camera){cover.render(renderer,camera);safe.render(renderer,fakeCam);}
  function stats(){
    const k=run.section;
    return {t:run.t,section:k,id:T.SECTIONS[k]?T.SECTIONS[k].id:null,safe:run.safe,room,deaths:run.deaths,log:run.log.slice(),done:run.done,dying:!!dying,
      inv:{...inv,owned:inv.owned.slice()},charges,mass:secs.map((s,i)=>({started:s.started,t:+s.t.toFixed(2),at:T.SECTIONS[i].mass?(T.SECTIONS[i].mass.kind==='rise'?T.level(T.SECTIONS[i].mass,s.t):T.frontZ(T.SECTIONS[i].mass,s.t)):null})),
      gate:gate.stats(),onFace:cover.onYou(),picks:PICKS.map(q=>q.item+(q.taken?'+':'')),heavy,sky:sky&&skyOn?sky.list.map(o=>o.s.mode):[],safeRoom:safe.stats()};
  }
  syncKit();
  return {update,key,view,render,look:dx=>cover.look(dx),stats,run,gate,safe,cover,get sky(){return sky;},die,respawn:()=>respawn(null),PICKS};
}
