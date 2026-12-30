'use strict';
// THE SAFE SPOT (the owner, 2026-12-21: "the goal of the game is to move from one safe spot to the next by climbing; the
// safe spot is a small room that has: 1. one or two weapons 2. a bubble shield around it 3. a station that I can upgrade
// my items on 4. for upgrading, we use crystals ... add an animation for me on putting three crystals into the machine";
// "it last 60 secs, and after one minute passed, the shield breaks and enemies paralysed for a while ... if the player
// doesn't leave the room, the creatures can climb back after a while and eat you").
// safeRules / upgradeRules: the pure rules (Node-tested). safeSystem (browser): the room's demo in SAFE ROOM
// (safe-room.js): the shield over the chamber, the weapon rack, the upgrade station and its three-crystal animation,
// the break, the grace and the overstay. It drives crystal.js's swarm through its public pieces (list, clock, hub,
// setCap, update) without changing crystal.js.
// sizedSafe(size): the rules for a room of that size (level.size; safe-room.js's SAFE_SIZE); safeRules: the small chamber
// (Level 1's three safe rooms), whose numbers are the defaults.
function sizedSafe(size={}){
  const {min,max,abs,hypot,sqrt,floor}=Math;
  // SHIELD: its life from the player's first step into the chamber (s); WARN: the flicker before it breaks; GRACE: the
  // swarm lies paralysed this long after the break; then (RETURN) they get up and climb in. SKIP_LEFT: K jumps to this
  // much shield left. EATEN_RESET: s from EATEN to the room starting again. LETHAL: real death is off (no damage yet).
  const SHIELD=60,WARN=10,GRACE=20,SKIP_LEFT=12,EATEN_RESET=3,LETHAL=false;
  // The shaft (half width W, wall T, TOP), the chamber (half width CW, depth CD, floor CH up, CHH high, LEDGE out into
  // the shaft) and the next ledge NEXT_UP over the chamber's floor.
  // FRONT: the depth of the mouth's passage through the shaft's wall (0: the chamber opens straight into the shaft);
  // MW, MH: the mouth's half width and height.
  const W=7,T=1,TOP=40,CH=2.6,LEDGE=1,NEXT_UP=12;
  const {CW=2.5,CD=5,CHH=3,FRONT=0}=size,{MW=CW,MH=CHH}=size,ZF=-W-FRONT,ZB=ZF-CD;
  // The shield: a sphere SHIELD_R round CENTER (it holds the chamber and its ledge), growing in FORM s. GOAL: the
  // point the pile on it climbs toward (in front of the chamber's mouth, so they heap over it in the shaft).
  const {SHIELD_R=4.8,CENTER=[0,CH+1.5,-W-1.5],GOAL=[0,CH+2,-W+2]}=size,FORM=.6;
  // The break's shock: out to SHOCK_WIDE m across the ground in SHOCK_T s (eased out); everyone it passes is paralysed.
  const SHOCK_WIDE=30,SHOCK_T=1.1;
  // REACH: a creature this near the player on the chamber floor has got you; CAP: the swarm's size here; CRYSTALS:
  // the room's starting crystals.
  const REACH=1.1,{CAP=300}=size,CRYSTALS=9;
  // The station's stone base (x from x0 to the east wall, z0..z1, h high) and its sockets' and cradle's spots.
  const STATION={x0:CW-.8,z0:-W-3.2,z1:-W-1.8,h:1};
  // The ledge face's climbing profile [out from the face, height]: floor strip, rounded foot, up, over and in.
  const LEDGE_PROFILE=[[2.6,0],[.7,0],[.25,.05],[.04,.35],[0,.8],[0,CH-.45],[-.04,CH-.12],[-.3,CH],[-.9,CH],[-2.2,CH]];

  // ---------- the shield's timeline (t: s since it came on; null: not yet) ----------
  function phase(t){
    if(t==null||t<0)return 'off';
    if(t<SHIELD-WARN)return 'on';
    if(t<SHIELD)return 'warn';
    if(t<SHIELD+GRACE)return 'grace';
    return 'return';
  }
  const up=ph=>ph==='on'||ph==='warn';
  const left=t=>max(0,SHIELD-t),graceLeft=t=>max(0,SHIELD+GRACE-t);
  const warnK=t=>min(1,max(0,(t-(SHIELD-WARN))/WARN));
  // (It grows out from half size, so it does not start as a small ball in the middle of the chamber.)
  function radius(t){if(!up(phase(t)))return 0;const k=min(1,t/FORM);return SHIELD_R*(.5+.5*(1-(1-k)**3));}
  // Its brightness: 1, but in the warning it drops out, faster and longer toward the break.
  function flicker(t){const k=warnK(t);if(k<=0)return 1;const f=((t-(SHIELD-WARN))*(1.5+6.5*k))%1;return f<.12+.33*k?.35:1;}
  // The skip: at least SKIP_LEFT short of the break.
  const skip=t=>t==null?t:max(t,SHIELD-SKIP_LEFT);
  // The player's feet (x, y, z) in the chamber or on its ledge.
  const inChamber=(x,y,z)=>abs(x)<(z<ZF?CW:MW)+.05&&z>ZB-.05&&z<-W+LEDGE+.05&&y>CH-.5&&y<CH+(z<ZF?CHH:MH)-.3;
  // When the grace ends: still inside, eaten; gone on up, free.
  const outcome=inside=>inside?'eaten':'free';
  // When the break's front reaches distance d (s), or null past SHOCK_WIDE.
  const shockAt=d=>d<0||d>SHOCK_WIDE?null:SHOCK_T*(1-sqrt(1-d/SHOCK_WIDE));

  // ---------- the rack: one or two weapons, seeded ----------
  const POOL=['gun','flame','rocket','grenade','turret'];
  const NAMES={gun:'Handgun',flame:'Flamethrower',rocket:'Rocket launcher',grenade:'Freeze grenade',turret:'Turret',rifle:'Assault rifle',
    pick:'Pickaxe',crystal:'Crystal bubble',rope:'Rope',glider:'Glider',chalk:'Chalk'};
  const lcg=seed=>{let s=seed>>>0||1;return()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);};
  // Where you climb you have a handgun, and carry one thing more: no other handgun, nothing that is only thrown.
  const HELD=['flame','rocket','turret'];
  function roll(seed,from=POOL){
    const r=lcg(seed);r();
    const n=r()<.5?1:2,pool=from.slice(),out=[];
    for(let i=0;i<n;i++)out.push(pool.splice(floor(r()*pool.length),1)[0]);
    return out;
  }

  // The visit's three offers: different items of pool (what you own and what the rack hands out), none at max level
  // (levels: item -> level), seeded; null where there are not three.
  function offers(seed,pool,levels={},most=3){
    const r=lcg(seed),left=[...new Set(pool)].filter(i=>(levels[i]||0)<most);r();
    return [0,1,2].map(()=>left.length?left.splice(floor(r()*left.length),1)[0]:null);
  }

  // ---------- the big room's desk: SLOTS sockets under each screen, filled and emptied one crystal at a time ----------
  // desk: {seats: per screen, 1 for each socket with a crystal in it; bought: the finished screen, or -1}. A crystal is
  // in your stock, in a socket or spent: carry and settle only move them.
  const SLOTS=3,seated=(d,i)=>(i==null?d.seats.flat():d.seats[i]).reduce((a,b)=>a+b,0);
  const emptyDesk=()=>({seats:[0,1,2].map(()=>Array(SLOTS).fill(0)),bought:-1});
  // What E does at screen i, socket slot (-1: at the screen itself, its next empty one): act 'place' or 'take' at slot,
  // or '' and why: 'down' (no shield), 'done' (this screen is finished), 'once' (another is), 'none', 'crystals'.
  function plan({seats,bought,offers,phase:ph,crystals},i,slot=-1){
    if(!up(ph))return {act:'',why:'down'};
    if(slot>=0&&seats[i][slot])return {act:'take',slot};
    if(bought>=0)return {act:'',why:bought===i?'done':'once'};
    if(!offers[i])return {act:'',why:'none'};
    if(!(crystals>0))return {act:'',why:'crystals'};
    return {act:'place',slot:slot>=0?slot:seats[i].indexOf(0)};
  }
  // That done: the desk after it, and what your stock (crystals) and the item's level gain. The last crystal in turns
  // the upgrade on; any one off the finished screen turns it off again.
  function carry(d,i,act,slot){
    const seats=d.seats.map(a=>a.slice()),put=act==='place';seats[i][slot]=put?1:0;
    const level=put?(seats[i].includes(0)?0:1):d.bought===i?-1:0;
    return {seats,bought:level>0?i:level<0?-1:d.bought,crystals:put?-1:1,level};
  }
  // The shield is down: the finished screen's crystals are spent, the others come back; bought stays for the screens.
  function settle(d){
    const spent=d.bought>=0?seated(d,d.bought):0;
    return {...emptyDesk(),bought:d.bought,back:seated(d)-spent,spent};
  }
  // nearDesk: from here the desk answers to E. atDesk: and looking at its screens (p: x, y, z, yaw): what you hold goes down out of the view, REST s
  // long, and comes up twice as fast. resting: k 0 (up) .. 1 (down), a step of dt further.
  const REST=.35,nearDesk=p=>{const D=size.DESK;if(!D||!inChamber(p.x,p.y,p.z)||p.z>D.z-2.2)return false;const r=hypot(p.x-D.x,p.z-D.z);return r>D.r0-2.3&&r<D.r0+.1;},atDesk=p=>nearDesk(p)&&Math.cos(p.yaw)>.35;
  const resting=(k,dt,on)=>on?min(1,k+dt/REST):max(0,k-2*dt/REST);
  // One crystal's motion, MOVE s: it is in (or off) at ACT_AT. out: how far the hand is (0 you, 1 the socket); gem: it
  // has the crystal.
  const MOVE=.4,ACT_AT={place:.26,take:.16};
  function motion(act,t){
    const a=ACT_AT[act],k=min(1,max(0,t<a?t/a:1-(t-a)/(MOVE-a)));
    return {out:k*k*(3-2*k),gem:(act==='place')===(t<a)};
  }
  // The point (of a list) nearest the ray (o, d: unit), within r of it, or -1.
  function pointAt(o,d,points,r=.14){
    let best=-1;
    points.forEach((q,i)=>{
      const v=q.map((c,k)=>c-o[k]),t=v[0]*d[0]+v[1]*d[1]+v[2]*d[2],off=hypot(...v.map((c,k)=>c-d[k]*t));
      if(t>0&&off<r){best=i;r=off;}
    });
    return best;
  }

  // ---------- the small room's upgrade animation (t: s since E) ----------
  // Per crystal SEAT s: the hand reaches over the socket (REACH_T), pushes it in (PUSH: it seats with a click, spent),
  // comes back. Then HUM (the machine hums, the item flashes) and HAND (the item is handed back). Total ≈ 3 s.
  const SEAT=.6,REACH_T=.35,PUSH=.1,HUM=.6,HAND=.6,N=3,TOTAL=N*SEAT+HUM+HAND;
  const CLICKS=[0,1,2].map(i=>+(i*SEAT+REACH_T+PUSH).toFixed(6));
  function anim(t){
    const seated=CLICKS.filter(c=>t>=c).length;
    if(t<0)return {phase:'idle',i:0,k:0,seated:0};
    if(t<N*SEAT){
      const i=min(N-1,floor(t/SEAT)),u=t-i*SEAT,ph=u<REACH_T?'reach':u<REACH_T+PUSH?'push':'back';
      const k=ph==='reach'?u/REACH_T:ph==='push'?(u-REACH_T)/PUSH:(u-REACH_T-PUSH)/(SEAT-REACH_T-PUSH);
      return {phase:ph,i,k,seated};
    }
    if(t<N*SEAT+HUM)return {phase:'hum',i:N,k:(t-N*SEAT)/HUM,seated};
    if(t<TOTAL)return {phase:'hand',i:N,k:(t-N*SEAT-HUM)/HAND,seated};
    return {phase:'done',i:N,k:1,seated};
  }
  // It can be called off only before the first crystal is in.
  const cancellable=t=>t<CLICKS[0];

  // ---------- the swarm (crystal.js's crystalSwarm) through the shield's life ----------
  // The env for its update: with the shield up, the shield is its bubble and the pile climbs toward GOAL.
  function env(ph,t,player,bubble=null){
    return up(ph)?{player:GOAL.slice(),bubble:{c:CENTER.slice(),r:radius(t),age:t}}:{player,bubble};
  }
  // The break: every creature within SHOCK_WIDE across the ground is struck as the front passes (those on the
  // shield's pile at once, so they drop paralysed). Returns how many.
  function strikeAll(sw,c=CENTER){
    let n=0;
    for(const k of sw.list){
      const q=k.mode==='fly'?k.p:sw.hub(k),a=shockAt(hypot(q[0]-c[0],q[2]-c[2]));
      if(a==null)continue;
      k.shockAt=sw.clock+(k.mode==='climb'||k.mode==='scale'?0:a);n++;
    }
    return n;
  }
  // During the grace: the paralysed stay down (their clock turned back before they would get up). Returns how many
  // are down or on their way down.
  function hold(sw){
    const P=crystalRules.PARALYSE;let n=0;
    for(const k of sw.list){
      if(k.para!=null){if(sw.clock-k.para>P-.4)k.para+=P-1.2;n++;}
      else if(k.paraLand||k.shockAt!=null)n++;
    }
    return n;
  }
  // The end of the grace: all get up within 0.8 s (plus crystalRules.RIGHT to roll over).
  function release(sw,rand=Math.random){
    const P=crystalRules.PARALYSE;
    for(const k of sw.list)if(k.para!=null)k.para=sw.clock-P+rand()*.8;
  }
  // A creature on the chamber floor within REACH of the player (feet x, z), neither down nor frozen.
  function reached(sw,px,pz){
    for(const k of sw.list){
      if(k.mode!=='walk'||k.fy<CH-.1||k.para!=null||k.frozen>0)continue;
      const f=k.w.feet,mx=(f[0][0]+f[1][0]+f[2][0])/3,mz=(f[0][1]+f[1][1]+f[2][1])/3;
      if(hypot(mx-px,mz-pz)<REACH)return true;
    }
    return false;
  }
  return {SHIELD,WARN,GRACE,SKIP_LEFT,EATEN_RESET,LETHAL,W,T,TOP,CW,CD,CH,CHH,FRONT,MW,MH,ZF,ZB,LEDGE,NEXT_UP,SHIELD_R,CENTER,FORM,GOAL,SHOCK_WIDE,SHOCK_T,
    REACH,CAP,CRYSTALS,STATION,LEDGE_PROFILE,phase,up,left,graceLeft,warnK,radius,flicker,skip,inChamber,outcome,shockAt,
    POOL,NAMES,roll,HELD,offers,SLOTS,seated,emptyDesk,plan,carry,settle,nearDesk,atDesk,resting,MOVE,ACT_AT,motion,pointAt,SEAT,REACH_T,PUSH,HUM,HAND,TOTAL,CLICKS,anim,cancellable,env,strikeAll,hold,release,reached};
}
const safeRules=sizedSafe();

// Upgrades at the station: COST crystals each, up to MAX per item. apply(item, level): the item's numbers at that level.
const upgradeRules=(()=>{
  const {min,max}=Math;
  const COST=3,MAX=3;
  const WEAPONS=['gun','flame','rocket','grenade','turret','rifle'];
  const ITEMS=['pick','rope','glider','chalk','crystal',...WEAPONS];
  const base=()=>({grip:typeof pickRules!=='undefined'?pickRules.GRIP:10,
    life:typeof crystalRules!=='undefined'?crystalRules.LIFE:5,shock:typeof crystalRules!=='undefined'?crystalRules.SHOCK_RADIUS:8});
  // Whether an item at level can go up with crystals in hand: {ok} or {ok:false, why:'max'|'crystals', have, need}.
  function check(level,crystals){
    if(level>=MAX)return {ok:false,why:'max'};
    if(!(crystals>=COST))return {ok:false,why:'crystals',have:crystals,need:COST};
    return {ok:true};
  }
  // pick: grip s per bite, drain (times: the stamina two picks cost, climb.js); rope: throw (times its reach), ropes (extra); glider: glide (times its glide ratio); chalk:
  // lasts (times); crystal: life (s), shock (m); weapons: ammo and damage (times).
  function apply(item,level){
    const L=max(0,min(MAX,level|0)),b=base();
    if(item==='pick')return {grip:b.grip+3*L,drain:1-.1*L};
    if(item==='rope')return {throw:1+.2*L,ropes:L};
    if(item==='glider')return {glide:1+.15*L};
    if(item==='chalk')return {lasts:1+.3*L};
    if(item==='crystal')return {life:b.life+1.5*L,shock:b.shock+2*L};
    if(WEAPONS.includes(item))return {ammo:1+.25*L,damage:1+.2*L};
    return {};
  }
  // What the next level gives, in a few words (the menu). where 'climb': a level climbed with two picks (climb.js).
  function next(item,level,where){
    const a=apply(item,level),b=apply(item,level+1);
    if(where==='climb'&&item==='pick')return 'Hanging costs '+Math.round(100-b.drain*100)+'% less energy';
    if(where==='climb'&&item==='gun')return '+25% rounds ('+Math.ceil(12*b.ammo)+')';
    if(where==='climb'&&item==='rifle')return '+25% rounds ('+Math.ceil(30*b.ammo)+')';
    if(item==='pick')return '+3 s grip ('+b.grip+' s)';
    if(item==='rope')return '+20% throw, +1 rope';
    if(item==='glider')return '+15% glide';
    if(item==='chalk')return '+30% longer hold';
    if(item==='grenade')return '+25% sooner, +20% freeze reach';
    if(item==='crystal')return '+1.5 s bubble, +2 m shock ('+b.life.toFixed(1)+' s, '+b.shock+' m)';
    if(WEAPONS.includes(item))return '+25% ammo, +20% damage';
    return a?'':'';
  }
  // The crystals left once seated of the COST are in (they are spent one at a time).
  const after=(crystals,seated)=>crystals-min(max(0,seated),COST);
  return {COST,MAX,WEAPONS,ITEMS,check,apply,next,after};
})();

// The hook a rising mass may read: true while the swarm lies paralysed after a shield's break (nothing rises then).
const safe={calm:()=>false,system:null};

// ---------- the browser side ----------
// The room's demo (game.js: update, key, view, render, look). p: the player; fight: combat.js (its layer, the item in
// hand); level: safe-room.js's level (its room state is the swarm hooks' switch).
// A level with a size (level.size, safe-decor.js's SAFE_SIZE) is the big room: a wall of screens with three offers, one
// upgrade a visit (a visit: one shield's life), the crystals put in and taken off by hand. Without one, the small chamber with its station and menu (Level 1).
function safeSystem(scene,p,fight,level){
  const Z=level.size||null,S=Z?sizedSafe(Z):safeRules,U=upgradeRules,R=crystalRules,V=THREE.Vector3,{min,max,sin,cos,PI,hypot,atan2,random}=Math;
  const {W,CW,CH,STATION:ST}=S;
  const $=id=>document.getElementById(id);
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const state={t:null,broken:false,released:false,fate:'',eaten:-1,over:0,rolls:0,rack:[],taken:[],levels:{},menu:null,
    anim:null,crystals:S.CRYSTALS,lastStock:null,pending:true,msg:'',msgT:0,struck:0,held:0,shieldAt:-1,breakAt:-1,graceEnd:-1,upgrades:0,
    offers:[null,null,null],...S.emptyDesk(),hover:-1,slot:-1,move:null,visits:0};
  const g=()=>typeof game!=='undefined'?game:null;
  const crystalSys=()=>g()&&g().crystal;
  const swarm=()=>{const c=crystalSys();return c&&c.swarm;};
  const part=(name,geos,color,metal=.3,rough=.6,emissive=0)=>{
    const positions=[],normals=[],indices=[];
    for(const q of geos){const b=positions.length/3;positions.push(...q.attributes.position.array);normals.push(...q.attributes.normal.array);if(q.index)for(const i of q.index.array)indices.push(b+i);else for(let i=0;i<q.attributes.position.count;i++)indices.push(b+i);q.dispose();}
    return buildPart({name,positions,normals,indices,color,emissive,metalness:metal,roughness:rough},{value:0},false);
  };
  const boxG=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
  const halo=(col,size)=>{
    const c=document.createElement('canvas');c.width=c.height=32;
    const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);
    gr.addColorStop(0,col.replace('A','.8'));gr.addColorStop(.35,col.replace('A','.25'));gr.addColorStop(1,col.replace('A','0'));
    x.fillStyle=gr;x.fillRect(0,0,32,32);
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
    s.scale.setScalar(size);return s;
  };

  // ----- the shield: the crystal bubble's own look (its material, cloned), centred on the chamber -----
  let shield=null,shieldU=null;
  const ring=new THREE.Mesh(new THREE.RingGeometry(.94,1,128).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0xaee8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
  const ring2=ring.clone();ring2.material=ring.material;
  const shell=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshBasicMaterial({color:0xbfeaff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));
  ring.visible=ring2.visible=shell.visible=false;scene.add(ring,ring2,shell);
  function makeShield(){
    const src=scene.children.find(o=>o.isMesh&&o.material&&o.material.uniforms&&o.material.uniforms.pop&&o.material.uniforms.crack&&o.material.uniforms.center);
    if(src){shield=new THREE.Mesh(src.geometry,src.material.clone());shieldU=shield.material.uniforms;}
    else{shield=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshBasicMaterial({color:0x8fd0ff,transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide}));}
    shield.renderOrder=2;shield.visible=false;shield.position.set(...S.CENTER);scene.add(shield);
  }

  // ----- the weapon rack on the west wall: a dark plank on two brackets, a peg pair per slot -----
  const SLOTS=Z?Z.RACK.slots.map(z=>({z})):[{z:-W-1.6},{z:-W-3.3}];
  const rackY=Z?Z.RACK.y:CH+1.3,rackX=Z?Z.RACK.x:-CW,rackK=Z?1.7:1;
  const decor=Z&&typeof safeDecor==='function'?safeDecor(scene,S,Z):null;
  const rack=new THREE.Group();scene.add(rack);
  if(!Z)rack.add(part('rackPlank',[boxG(.1,.12,3.1,rackX+.05,rackY-.2,-W-2.45),boxG(.06,.5,.06,rackX+.04,rackY-.45,-W-1.1),boxG(.06,.5,.06,rackX+.04,rackY-.45,-W-3.8)],0x3a2a1e,.05,.9));
  if(!Z)for(const s of SLOTS)rack.add(part('rackPegs',[-.18,.18].map(o=>new THREE.CylinderGeometry(.015,.015,.2,6).rotateZ(PI/2).translate(rackX+.1,rackY-.06,s.z+o)),0x5a5e66,.7,.4));
  // A weapon's display model: the game's own first-person model without the gloves and sleeves (handgun, flamethrower,
  // launcher, pickaxe), or a small one of its own (grenade, turret, crystal); centred and scaled to fit size m.
  function model(item,size=.42){
    const holder=new THREE.Group(),inner=new THREE.Group();holder.add(inner);
    let src=null;
    if(item==='gun'&&level.revolver&&typeof revolverLook!=='undefined'&&revolverLook.there())src=revolverLook.build().gun;
    else if(item==='gun'&&typeof handgun!=='undefined')src=handgun.build(buildPart,{value:0}).group;
    else if(item==='flame'&&typeof flamer!=='undefined')src=flamer.build(buildPart).group;
    else if(item==='rocket'&&typeof launcher!=='undefined')src=launcher.build(buildPart).group;
    else if(item==='rifle'&&typeof rifler!=='undefined')src=rifler.build(buildPart).group;
    else if(item==='pick'&&typeof pickaxe!=='undefined')src=pickaxe.build(buildPart,1,true).group;
    else if(item==='grenade'){const q=new THREE.IcosahedronGeometry(.09,1);src=new THREE.Group();src.add(part('nadeBody',[q],0x5fb8f0,.6,.2,0x0e3c5a),part('nadePin',[new THREE.TorusGeometry(.025,.006,6,12).translate(0,.1,0)],0x9aa0aa,.8,.3));}
    else if(item==='turret'&&typeof turretArt!=='undefined'){src=new THREE.Group();src.add(turretArt.folded(level.look));}
    else if(item==='crystal'&&typeof crystalArt!=='undefined'){src=crystalArt(.32).group;}
    if(!src)src=new THREE.Mesh(new THREE.BoxGeometry(.3,.1,.1),new THREE.MeshBasicMaterial({color:0x888888}));
    src.traverse(o=>{if(o.isMesh&&/glove|finger|cuff|hem|sleeve|chalk/i.test(o.name))o.visible=false;if(o.isMesh)o.frustumCulled=false;});
    // Lying down: its longest side turned along z (a grenade or crystal stays as it is).
    const orient=new THREE.Group();orient.add(src);inner.add(orient);
    const box=()=>{orient.updateMatrixWorld(true);const bb=new THREE.Box3(),tmp=new THREE.Box3();
      src.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry){o.geometry.computeBoundingBox();tmp.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bb.union(tmp);}});return bb;};
    let bb=box();
    if(!bb.isEmpty()&&item!=='grenade'&&item!=='crystal'&&item!=='turret'){
      const sz=bb.getSize(new V());
      if(sz.y>sz.z&&sz.y>=sz.x)orient.rotation.x=PI/2;else if(sz.x>sz.z)orient.rotation.y=PI/2;
      bb=box();
    }
    if(!bb.isEmpty()){const c=bb.getCenter(new V()),sz=bb.getSize(new V()),k=size/max(sz.x,sz.y,sz.z,1e-3);inner.scale.setScalar(k);inner.position.copy(c).multiplyScalar(-k);}
    return holder;
  }
  // The rack's models, made once per item, hung on their slot's pegs (lying along the wall, turned to the room).
  const rackModels={};
  function showRack(){
    for(const k in rackModels)rackModels[k].visible=false;
    state.rack.forEach((item,i)=>{
      const m=rackModels[item]||(rackModels[item]=model(item,(item==='grenade'?.2:item==='turret'?.42:item==='rifle'?.52:.48)*rackK));
      if(!m.parent)scene.add(m);
      // On the pegs; the turret stands on the floor (the big room: on the bench) under its slot.
      if(Z&&item==='turret')m.position.set(rackX+.36,CH+Z.RACK.bench+.21*rackK,SLOTS[i].z);
      else if(item==='turret')m.position.set(rackX+.4,CH+.21,SLOTS[i].z);
      else m.position.set(rackX+.16,rackY+(item==='grenade'?.07:.09)*rackK,SLOTS[i].z);
      m.rotation.set(0,item==='turret'?-PI/2:0,0);
      m.visible=!state.taken.includes(item);
    });
  }

  // ----- the upgrade station on the east wall: a machine on the stone base: a panel with three crystal sockets in a
  // row, a cradle in front for the item, a back plate with a lamp; its parts light up as the crystals go in -----
  const station=new THREE.Group();scene.add(station);
  const top=CH+ST.h,mz=(ST.z0+ST.z1)/2;
  if(!Z)station.add(part('stationTop',[boxG(.78,.08,1.36,ST.x0+.41,top+.04,mz)],0x2b2e35,.7,.45),
    part('stationBack',[boxG(.12,.62,1.36,CW-.06,top+.31,mz),boxG(.16,.05,1.2,CW-.1,top+.6,mz),boxG(.05,.05,1.1,CW-.15,top+.42,mz)],0x3a3e46,.6,.5),
    part('stationCradle',[boxG(.34,.05,.62,ST.x0+.2,top+.1,mz),boxG(.34,.08,.04,ST.x0+.2,top+.15,mz-.31),boxG(.34,.08,.04,ST.x0+.2,top+.15,mz+.31),boxG(.04,.08,.62,ST.x0+.03,top+.15,mz)],0x5a5e66,.75,.35));
  // (The big room: nine on the desk, three under each screen (screen, slot), bigger ones.)
  const seats=Z?safeDecorRules.sockets(Z):[-.34,0,.34].map(o=>({at:[CW-.38,top+.08,mz+o]})),GEM=Z?.27:.2,sk=Z?1.25:1;
  station.add(part('socketCups',seats.map(q=>new THREE.CylinderGeometry(.075*sk,.06*sk,.06,12).translate(q.at[0],q.at[1]+.03,q.at[2])),0x15161a,.6,.6));
  const litG=new THREE.TorusGeometry(.078*sk,.012*sk,6,20).rotateX(PI/2);
  const sockets=seats.map(q=>{
    const at=new V(...q.at),lit=new THREE.Mesh(litG,new THREE.MeshBasicMaterial({color:0x10263a}));
    lit.position.set(at.x,at.y+.062,at.z);
    const glow=halo('rgba(140,215,255,A)',.45);glow.position.set(at.x,at.y+.12,at.z);glow.visible=false;
    const gem=crystalArt(.32);gem.group.scale.setScalar(GEM);gem.group.position.set(at.x,at.y+GEM/2,at.z);gem.group.visible=false;
    station.add(lit,glow,gem.group);
    return {...q,at,lit,glow,gem,on:0,size:0};
  });
  const lampMat=new THREE.MeshBasicMaterial({color:0x332211});
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),lampMat);lamp.position.set(CW-.16,top+.68,mz);if(!Z)station.add(lamp);
  const cradleAt=new V(ST.x0+.2,top+.2,mz);
  const flashGlow=halo('rgba(200,240,255,A)',.9);flashGlow.position.copy(cradleAt);flashGlow.visible=false;scene.add(flashGlow);
  let cradleItem=null;
  const SOCK_REST=new THREE.Color(0x10263a),SOCK_ON=new THREE.Color(0x9fe4ff);

  // ----- the computer (the big room): safe-screen.js's wall of screens, made once the game is there (its renderer) -----
  let screens=null;
  function makeScreens(G){
    if(!Z||screens||typeof safeScreens!=='function')return;
    const real=G.scene||scene;
    screens=safeScreens(scene,{...Z.SCREEN,renderer:G.renderer,scene:real,cameras:Z.CAMERAS});
    dealOffers();
  }
  // A new visit: three offers out of what you own and what the rack hands out here.
  function dealOffers(){
    if(!Z)return;
    // (Crystals still in the sockets go back first.)
    settleDesk();state.move=null;Object.assign(state,S.emptyDesk());
    const own=kitItems();state.visits++;state.hover=state.slot=-1;
    state.offers=S.offers(20261223+state.visits*6151,[...own,...(level.upgradable&&!level.offerRack?[]:state.rack)],state.levels,U.MAX);
    if(!screens)return;
    screens.reset();
    screens.setOffers(state.offers.map(i=>{if(!i)return null;const L=state.levels[i]||0;
      return {item:i,name:S.NAMES[i],level:L,next:L+1,text:U.next(i,L,level.climbs?'climb':''),cost:U.COST};}));
  }
  const deskPlan=(i,slot)=>{const c=crystalSys();return S.plan({...state,phase:S.phase(state.t),crystals:c?c.state.stock:0},i,slot);};
  // Looked at from the desk's front: a socket (state.hover its screen, state.slot) or a screen (slot -1); hover -1: none.
  const gaze=new THREE.Ray(),D=Z&&Z.DESK;
  const points=Z?seats.map(q=>[q.at[0],q.at[1]+.1,q.at[2]]):[];
  function lookedAt(){
    state.hover=state.slot=-1;
    if(!screens)return;
    if(!S.nearDesk(p))return;
    gaze.origin.set(p.x,p.y+(p.eye||1.68),p.z);
    gaze.direction.set(-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch));
    const o=gaze.origin.toArray(),d=gaze.direction.toArray(),n=S.pointAt(o,d,points);
    if(n>=0){state.hover=seats[n].screen;state.slot=seats[n].slot;}
    // (Any of the three, dark ones too: the prompt says why not.)
    else state.hover=safeScreenRules.hit(o,d,screens.big);
  }
  const DESK_SAYS={place:'E  PLACE A CRYSTAL',take:'E  TAKE IT OFF',down:'THE SHIELD IS DOWN',done:'UPGRADED',once:'ONE UPGRADE PER VISIT',none:'',crystals:'NO CRYSTALS'};
  // E at the desk: one crystal on its way (one at a time; you stay free to move).
  function useDesk(i,slot){
    if(state.move)return;
    const q=deskPlan(i,slot);
    if(q.act){state.move={act:q.act,i,slot:q.slot,t:0,did:false};state.msg='';}else say('click');
  }
  // The crystal changes place at one moment, checked again then: a motion cut short moves nothing.
  function deskStep(dt){
    const m=state.move;
    if(m){
      m.t+=dt;
      if(!m.did&&m.t>=S.ACT_AT[m.act]){m.did=true;if(deskPlan(m.i,m.slot).act===m.act)moveCrystal(m);else state.move=null;}
      if(m.t>=S.MOVE)state.move=null;
    }
    if(!S.up(S.phase(state.t)))settleDesk();
  }
  function moveCrystal({i,act,slot}){
    const r=S.carry(state,i,act,slot),item=state.offers[i];
    state.seats=r.seats;state.bought=r.bought;crystalSys().state.stock+=r.crystals;
    if(act==='place'){say('rocketSeat');say('click');}else say('crystalTake');
    if(!r.level)return;
    const L=(state.levels[item]||0)+r.level,lv={...state.levels,[item]:L};if(!L)delete lv[item];
    setLevels(lv);state.upgrades+=r.level;
    if(r.level>0){say('crystalDeploy');setMsg(S.NAMES[item].toUpperCase()+' UPGRADED TO L'+L,1.5);}
  }
  // No going back any more (the shield is down, or a new visit): see safeRules.settle.
  function settleDesk(){
    if(!S.seated(state))return;
    const r=S.settle(state),c=crystalSys();
    state.seats=r.seats;if(c)c.state.stock+=r.back;
    if(r.back)setMsg(r.back+' CRYSTAL'+(r.back>1?'S':'')+' BACK');
  }
  // The levels: kept here, and passed on to upgrades.js, where every item reads its own.
  function setLevels(lv){
    state.levels={...lv};
    if(typeof upgrades!=='undefined'){upgrades.reset();for(const i in lv)upgrades.set(i,lv[i]);}
  }

  // ----- the hand that seats the crystals (in the world, placed from the camera each frame): an open glove, its
  // fingers down, a light-blue crystal (crystal.js's art) at the fingertips -----
  const hand=new THREE.Group(),glove=new THREE.Group();hand.add(glove);
  // The back of the hand, four fingers curled down over the crystal (two pieces each), a thumb from the side, a pale
  // cuff band and a short sleeve.
  const fing=[],tips=[];
  [-.03,-.01,.01,.03].forEach((x,i)=>{const l=i===0||i===3?.026:.032;
    fing.push(boxG(.017,.017,l,x,-.002,-.045-l/2));
    tips.push(new THREE.BoxGeometry(.016,.03,.016).rotateX(-.35).translate(x,-.02,-.05-l));});
  glove.add(part('safeGlove',[boxG(.08,.028,.085,0,0,0),boxG(.07,.02,.03,0,.006,.045)],0x5c6068,.05,.85),
    part('safeFingers',[...fing,boxG(.018,.018,.045,.05,-.01,-.02).rotateY(-.5)],0x8e929a,.05,.8),
    part('safeTips',[...tips,new THREE.BoxGeometry(.016,.028,.016).rotateZ(.4).translate(.058,-.03,-.045)],0x767a82,.05,.8),
    part('safeCuff',[new THREE.CylinderGeometry(.03,.03,.022,10).rotateX(PI/2).translate(0,0,.07)],0x9aa0aa,.2,.6),
    part('safeSleeve',[new THREE.CylinderGeometry(.026,.032,.7,10,1,true).rotateX(PI/2).translate(0,0,.43)],0x363940,.05,.9));
  // The crystal pinched under the fingertips; the hand drawn HAND_K times life size (as the view's own hands read).
  const HAND_K=2;
  const held=crystalArt(.32);held.group.scale.setScalar(.2/HAND_K);held.group.position.set(0,-.05,-.08);glove.add(held.group);
  const TIP=new V(0,-.05,-.08).multiplyScalar(HAND_K);hand.scale.setScalar(HAND_K);
  hand.visible=false;scene.add(hand);
  hand.traverse(o=>{if(o.isMesh||o.isSprite)o.frustumCulled=false;});

  // ----- the eaten cover: latch.js's cover, filled fast (as the rising mass does) -----
  const cover=typeof latchCover==='function'?latchCover({big:false}):null;

  // ----- the HUD -----
  const css=document.createElement('style');
  css.textContent=`#safeHud,#safePrompt,#safeMenu,#safeItems,#safeEaten{position:fixed;pointer-events:none;font:600 11px Arial,sans-serif;letter-spacing:.14em;color:#ffe6c2;text-shadow:0 2px 5px #000;z-index:5;white-space:nowrap}
    body:not(.play) #safeHud,body:not(.play) #safePrompt,body:not(.play) #safeMenu,body:not(.play) #safeItems,body:not(.play) #safeEaten{display:none}
    #safeHud{top:4.5vh;left:50%;transform:translateX(-50%);text-align:center;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;text-shadow:0 0 2px #000,0 0 5px #000,0 0 5px #000}
    #safeHud .bar{width:calc(var(--u,2px)*120);height:calc(var(--u,2px)*4);margin:calc(var(--u,2px)*3) auto 0;border:1px solid #bfe9ffaa;background:#0008}#safeHud .bar div{height:100%;background:linear-gradient(90deg,#7cc8f2,#d7f3ff)}
    #safeHud.warn{color:#ffd0a0}#safeHud.warn .bar div{background:linear-gradient(90deg,#f2a07c,#ffe0c8)}#safeHud.go{color:#c8ffd0}#safeHud.go .bar div{background:linear-gradient(90deg,#7cf29a,#d7ffe0)}
    #safeHud.bad{color:#ff9a8a}#safeHud .hint{opacity:.75;margin-top:calc(var(--u,2px)*2)}
    #safePrompt{bottom:22vh;left:50%;transform:translateX(-50%);font-size:12px}
    #safeItems{right:2.2vw;top:4.5vh;text-align:right;line-height:1.7;font-size:10px}
    #safeMenu{top:50%;left:50%;transform:translate(-50%,-50%);background:#0a0c10d8;border:1px solid #9fe4ff88;padding:14px 18px;line-height:1.9;font-size:11px;display:none}
    #safeMenu .on{color:#9fe4ff}#safeMenu .dim{opacity:.45}#safeMenu .k{font-size:9px;opacity:.7;margin-top:6px}
    #safeEaten{top:40%;left:50%;transform:translate(-50%,-50%);font-size:46px;letter-spacing:.3em;color:#ff7a6a;display:none}`;
  const hudEl=document.createElement('div');hudEl.id='safeHud';
  const promptEl=document.createElement('div');promptEl.id='safePrompt';
  const itemsEl=document.createElement('div');itemsEl.id='safeItems';
  const menuEl=document.createElement('div');menuEl.id='safeMenu';
  const eatenEl=document.createElement('div');eatenEl.id='safeEaten';eatenEl.textContent='EATEN';
  document.head.appendChild(css);document.body.append(hudEl,promptEl,itemsEl,menuEl,eatenEl);
  let hudKey='';
  function hud(){
    const ph=S.phase(state.t),c=crystalSys(),stock=c?c.state.stock:0;
    let html='',cls='';
    if(state.eaten>=0){html='EATEN';cls='bad';}
    else if(ph==='off')html='SAFE SPOT ABOVE · CLIMB IN<div class="hint">'+(Z?'- RESTART · E TAKE / PLACE':'R RESTART · E TAKE / UPGRADE')+' · K SKIP SHIELD</div>';
    else if(ph==='on'||ph==='warn'){const l=S.left(state.t);cls=ph==='warn'?'warn':'';
      html='SHIELD '+Math.ceil(l)+' S<div class="bar"><div style="width:'+(l/S.SHIELD*100).toFixed(1)+'%"></div></div><div class="hint">'+(ph==='warn'?'IT IS BREAKING':'SAFE FOR NOW')+' · K SKIP</div>';}
    else if(ph==='grace'){const l=S.graceLeft(state.t);cls='go';
      html='SHIELD DOWN — GO · '+Math.ceil(l)+' S<div class="bar"><div style="width:'+(l/S.GRACE*100).toFixed(1)+'%"></div></div><div class="hint">THEY ARE STUNNED · CLIMB TO THE LIGHT</div>';}
    else{cls=state.fate==='eaten'?'bad':'go';html=state.fate==='eaten'?'THEY ARE CLIMBING IN':'THEY ARE UP · KEEP CLIMBING';}
    const items=kitItems().map(i=>S.NAMES[i]+' <b>L'+(state.levels[i]||0)+'</b>').join('<br>');
    const key=html+'|'+cls+'|'+stock+'|'+items+'|'+state.msg+'|'+promptText+'|'+menuKey();
    if(key===hudKey)return;hudKey=key;
    hudEl.className=cls;hudEl.innerHTML=html;
    itemsEl.innerHTML='CRYSTALS '+(stock===Infinity?'∞':stock)+'<br>'+items;
    promptEl.textContent=state.msg||promptText;
    eatenEl.style.display=state.eaten>=0?'block':'none';
    drawMenu();
  }
  // The items you can upgrade here: what your kit holds (weapons taken from the rack too) and level.upgradable, what a
  // level climbed with two picks gives you besides.
  const kitItems=()=>U.ITEMS.filter(i=>level.upgradable&&level.upgradable.includes(i)||kitRules.has(level.kit,i));

  // ----- the upgrade menu -----
  function menuKey(){return state.menu?state.menu.i+':'+state.menu.items.join(','):'';}
  function drawMenu(){
    const m=state.menu;
    if(!m){menuEl.style.display='none';return;}
    menuEl.style.display='block';
    const c=crystalSys(),stock=c?c.state.stock:0;
    menuEl.innerHTML='UPGRADE · '+U.COST+' CRYSTALS EACH · YOU HAVE '+stock+'<br>'+m.items.map((it,i)=>{
      const L=state.levels[it]||0,maxed=L>=U.MAX;
      return '<div class="'+(i===m.i?'on':'')+(maxed?' dim':'')+'">'+(i===m.i?'&gt; ':'&nbsp;&nbsp; ')+S.NAMES[it]+' L'+L+(maxed?' · MAX':' TO L'+(L+1)+' · '+U.next(it,L))+'</div>';
    }).join('')+'<div class="k">UP DOWN / W S CHOOSE · E UPGRADE · ESC CANCEL</div>';
  }
  let promptText='';
  function setMsg(t,sec=2){state.msg=t;state.msgT=sec;}

  // ----- the room -----
  // (level.rack: what is always on it, before the weapons rolled.)
  function rerollRack(){state.rack=[...(level.rack||[]),...S.roll(20261221+state.rolls*7919,level.climbs?S.HELD:S.POOL)].slice(0,SLOTS.length);state.rolls++;state.taken=[];showRack();}
  // Back to the start: shield off, weapons dealt again, 9 crystals, no levels; the kit back to the level's own.
  function roomReset(){
    state.t=null;state.broken=state.released=false;state.fate='';state.eaten=-1;state.over=0;state.menu=null;state.struck=state.held=0;
    if(state.anim)endAnim(false);state.anim=null;setLevels({});state.shieldAt=state.breakAt=state.graceEnd=-1;state.msg='';
    const ws=state.taken.slice();
    for(const w of ws){const i=level.kit.indexOf(w);if(i>=0)level.kit.splice(i,1);document.body.classList.add('no-'+w);}
    state.taken=[];syncWeapons();
    if(!kitRules.has(level.kit,fight.state.weapon)&&fight.state.weapon!=='none'){fight.state.weapon=fight.state.from=PICKS;fight.state.swap=0;}
    rerollRack();dealOffers();state.msg='';
    if(cover)cover.clear();
    level.room.shield=level.room.climb=false;
    const sw=swarm();if(sw&&state.cap0)sw.setCap(state.cap0);
    if(!Z)sockets.forEach(s=>{s.on=0;s.gem.group.visible=false;});
    if(cradleItem)cradleItem.visible=false;
    state.pending=true;
  }
  // The number keys and the wheel: the level's own items first (climbed with two picks: 1 is those, 'none' in combat.js's
  // hand), then the weapons in the order taken.
  const PICKS=level.climbs?'none':'pick',BASE=level.climbs?[PICKS]:kitRules.weapons(level.kit);
  function syncWeapons(){
    const G=g();if(!G)return;
    const ws=[...BASE,...state.taken.filter(w=>kitRules.HAND.includes(w))];
    G.WEAPONS.length=0;G.WEAPONS.push(...ws);
  }
  // The one you had goes back on the rack.
  function putBack(){
    for(const w of state.taken){
      const i=level.kit.indexOf(w);if(i>=0)level.kit.splice(i,1);document.body.classList.add('no-'+w);if(w==='turret')g().turret.drop();
      if(fight.state.weapon===w){fight.state.weapon=fight.state.from=PICKS;fight.state.swap=0;}
    }
    state.taken=[];
  }
  function take(item){
    if(state.taken.includes(item))return;
    if(level.climbs&&!level.bag)putBack();
    state.taken.push(item);if(!level.kit.includes(item))level.kit.push(item);
    document.body.classList.remove('no-'+item);
    syncWeapons();showRack();
    say('clank');say('ropePickup');
    if(kitRules.HAND.includes(item)){fight.select(item);const n=level.climbs?3:g().WEAPONS.indexOf(item)+1;setMsg(S.NAMES[item].toUpperCase()+' TAKEN · KEY '+n);}
    else if(item==='turret'&&level.climbs){g().turret.give();setMsg('TURRET TAKEN · KEY 3');}
    else setMsg(S.NAMES[item].toUpperCase()+' TAKEN · '+(item==='grenade'?'G THROWS':'F PLACES'));
  }

  // ----- the shield's life -----
  let lastFlick=1;
  function shieldOn(){state.t=0;state.shieldAt=g()?time:0;say('crystalDeploy');level.room.shield=true;}
  function breakShield(){
    const sw=swarm();state.broken=true;state.breakAt=time;
    level.room.shield=false;
    if(sw){state.cap0=state.cap0||sw.cap;state.struck=S.strikeAll(sw);sw.setCap(sw.list.length);}
    shock={t:0};say('crystalBurst');
    if(fight.spark)fight.spark(new V(...S.CENTER),'ice',60);
  }
  function releaseSwarm(){
    const sw=swarm();state.released=true;state.graceEnd=time;
    if(sw){S.release(sw,random);if(state.cap0)sw.setCap(state.cap0);}
    state.fate=S.outcome(S.inChamber(p.x,p.y,p.z));
    level.room.climb=true;
  }
  let shock=null,time=0;
  // The swarm's update through the shield: crystal.js calls swarm.update(dt, env); this one passes the shield as the
  // bubble while it is up and holds the paralysed down in the grace.
  function hookSwarm(){
    const sw=swarm();if(!sw||sw.__safe)return;
    const orig=sw.update;sw.__safe=true;
    sw.update=(dt,env)=>{
      const ph=S.phase(state.t);
      orig(dt,S.up(ph)?S.env(ph,state.t,env.player):env);
      if(ph==='grace')state.held=S.hold(sw);
    };
  }

  // ----- the small room's upgrade animation -----
  const lockAt={x:0,y:0,z:0};
  function lock(){Object.assign(lockAt,{x:p.x,y:p.y,z:p.z});}
  function startAnim(item){
    const c=crystalSys();
    state.anim={item,t:0,seated:0,prev:fight.state.weapon,yaw0:p.yaw,pitch0:p.pitch};
    // Look at the middle socket.
    const eye=[p.x,p.y+(p.eye||1.68),p.z],to=sockets[1].at;
    state.anim.yaw=atan2(-(to.x-eye[0]),-(to.z-eye[2]));state.anim.pitch=atan2(to.y-eye[1],hypot(to.x-eye[0],to.z-eye[2]));
    fight.state.weapon=fight.state.from='none';fight.state.swap=0;
    if(cradleItem){scene.remove(cradleItem);}
    cradleItem=model(item,item==='grenade'?.16:item==='crystal'?.22:.34);cradleItem.position.copy(cradleAt);cradleItem.rotation.set(0,item==='turret'?0:0,0);scene.add(cradleItem);
    hand.visible=true;held.group.visible=true;
    state.menu=null;
    say('click');
    if(c)state.anim.stock0=c.state.stock;
  }
  function endAnim(done){
    const a=state.anim;if(!a)return;
    hand.visible=false;flashGlow.visible=false;station.position.set(0,0,0);
    if(cradleItem)cradleItem.visible=false;
    sockets.forEach(s=>{s.on=0;s.gem.group.visible=false;});
    if(done){setLevels({...state.levels,[a.item]:(state.levels[a.item]||0)+1});state.upgrades++;setMsg(S.NAMES[a.item].toUpperCase()+' UPGRADED TO L'+state.levels[a.item],2.5);}
    const back=kitRules.has(level.kit,a.prev)?a.prev:'pick';
    fight.state.weapon='none';fight.select(back);
    state.anim=null;
  }
  function animStep(dt){
    const a=state.anim,c=crystalSys();
    a.t+=dt;
    const s=S.anim(a.t);
    // Each crystal spent as it seats: one at a time.
    while(a.seated<s.seated){
      if(c&&c.state.stock!==Infinity)c.state.stock=max(0,c.state.stock-1);
      const k=sockets[a.seated];k.on=1;k.gem.group.visible=true;a.seated++;
      say('rocketSeat');say('click');
    }
    if(s.phase==='hum'&&!a.hummed){a.hummed=true;say('crystalDeploy');}
    if(s.phase==='done')endAnim(true);
  }
  // The hand and the machine drawn for the animation's moment (camera: the game's).
  const ease=k=>k*k*(3-2*k);
  const tmpV=new V(),tmpQ=new THREE.Quaternion(),aimM=new THREE.Matrix4(),roll=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Z?.35:-.35));
  // The hand with its fingertips at tip. The arm from a shoulder low behind the view (right; the big room: left, clear
  // of the item in hand): the glove's +z (its sleeve) points back at the shoulder, its top as near the view's up as
  // that allows, a little rolled.
  function placeHand(camera,tip){
    const shoulder=new V(Z?-.55:.55,-.35,-.1).applyMatrix4(camera.matrixWorld),upV=new V(0,1,0).applyQuaternion(camera.quaternion);
    aimM.lookAt(shoulder,tip,upV);tmpQ.setFromRotationMatrix(aimM).multiply(roll);hand.quaternion.copy(tmpQ);
    hand.position.copy(tip).sub(tmpV.copy(TIP).applyQuaternion(tmpQ));
  }
  // The desk: the crystal on its way (past ARM m the hand stops and the crystal goes on alone), the rings: dark when
  // they take none, blue when they do, bright round a crystal, the one aimed at pulsing.
  const ARM=.95,RING_OPEN=new THREE.Color(0x58c4e8),RING_AIM=new THREE.Color(0xe8fbff),RING_DONE=new THREE.Color(0x5fffd8);
  if(Z){glove.remove(held.group);held.group.scale.setScalar(GEM);held.group.visible=false;scene.add(held.group);}
  function drawDesk(camera,dt){
    const m=state.move,q=m&&S.motion(m.act,m.t);
    hand.visible=!!m;held.group.visible=!!m&&q.gem;
    if(m){
      const at=new V(-.2,-.34,-.4).applyMatrix4(camera.matrixWorld).lerp(sockets[m.i*S.SLOTS+m.slot].gem.group.position,q.out);
      at.y+=.12*sin(PI*q.out);held.group.position.copy(at);held.group.rotation.y+=dt*3;
      const eye=tmpV.setFromMatrixPosition(camera.matrixWorld).clone(),far=at.clone().sub(eye);
      placeHand(camera,far.length()>ARM?eye.add(far.setLength(ARM)):at);
    }
    const open=S.up(S.phase(state.t))&&state.bought<0,pulse=.5+.5*sin(time*7);
    for(const k of sockets){
      const was=k.on;k.on=state.seats[k.screen][k.slot];
      // In with a small jump, off at once into the hand, away softly when the desk settles.
      if(k.on)k.size=was?k.size+(1-k.size)*min(1,dt*12):1.35;
      else k.size=m&&m.did&&m.act==='take'&&m.i===k.screen&&m.slot===k.slot?0:max(0,k.size-dt*2.5);
      const done=k.on&&state.bought===k.screen;
      k.lit.material.color.copy(k.on?done?RING_DONE:SOCK_ON:open&&state.offers[k.screen]?RING_OPEN:SOCK_REST);
      if(state.hover===k.screen&&state.slot===k.slot)k.lit.material.color.lerp(RING_AIM,.35+.65*pulse);
      k.glow.visible=k.gem.group.visible=k.size>.01;k.glow.material.opacity=min(1,k.size)*(done?.7+.3*pulse:.6);
      k.gem.group.scale.setScalar(GEM*max(.01,k.size));k.gem.group.rotation.y+=dt*(done?3:.8);
    }
  }
  function drawAnim(camera,dt){
    const a=state.anim;if(!a)return;
    const s=S.anim(a.t),rest=new V(.2,-.32,-.4).applyMatrix4(camera.matrixWorld);
    const over=i=>sockets[min(2,i)].at.clone().add(new V(0,.2,0)),seat=i=>sockets[min(2,i)].at.clone().add(new V(0,.1,0));
    let tip=rest,carry=true;
    if(s.phase==='reach'){const e=ease(s.k);tip=rest.clone().lerp(over(s.i),e);tip.y+=.06*sin(PI*s.k);}
    else if(s.phase==='push'){tip=over(s.i).lerp(seat(s.i),ease(s.k));}
    else if(s.phase==='back'){tip=seat(s.i).lerp(rest,ease(s.k));carry=false;}
    else{tip=rest;carry=false;}
    hand.visible=s.phase==='reach'||s.phase==='push'||s.phase==='back';
    held.group.visible=carry;
    held.group.rotation.y+=dt*1.2;
    placeHand(camera,tip);
    // Sockets: lit ones glow; the hum pulses them all and the cradle flashes; then the item rises to you.
    const T=performance.now()/1000;
    sockets.forEach((k,i)=>{
      const pulse=s.phase==='hum'?.5+.5*sin(a.t*40+i):s.phase==='hand'?1-s.k:1;
      k.lit.material.color.copy(SOCK_REST).lerp(SOCK_ON,k.on*pulse);k.glow.visible=k.on>0&&pulse>.05;k.glow.material.opacity=k.on*pulse;
      if(k.on)k.gem.group.rotation.y+=dt*(s.phase==='hum'?14:2);
      if(s.phase==='hand')k.gem.group.scale.setScalar(.2*(1-s.k));
    });
    lampMat.color.setRGB(s.phase==='hum'?.6+.4*sin(a.t*30):.2,s.phase==='hum'?.9:.13,s.phase==='hum'?1:.07);
    station.position.set(s.phase==='hum'?.003*sin(a.t*90):0,0,0);
    if(cradleItem){
      cradleItem.visible=true;
      if(s.phase==='hum'){flashGlow.visible=true;flashGlow.material.opacity=.5+.5*sin(a.t*25);flashGlow.scale.setScalar(.7+.5*s.k);cradleItem.scale.setScalar(1+.06*sin(a.t*50));cradleItem.rotation.y+=dt*3;}
      else if(s.phase==='hand'){
        flashGlow.visible=s.k<.3;const e=ease(s.k),to=new V(0,-.16,-.42).applyMatrix4(camera.matrixWorld);
        cradleItem.position.copy(cradleAt).lerp(to,e);cradleItem.position.y+=.15*sin(PI*s.k);cradleItem.scale.setScalar(1-.6*e);cradleItem.rotation.y+=dt*4;
      }else{cradleItem.position.copy(cradleAt);cradleItem.scale.setScalar(1);cradleItem.rotation.y+=dt*.6;}
    }
  }

  // ----- the step -----
  function update(dt){
    time+=dt;
    const G=g(),c=crystalSys(),sw=swarm();
    if(!G)return;
    if(!shield)makeShield();
    makeScreens(G);
    hookSwarm();
    if(state.pending){state.pending=false;if(c)c.state.stock=S.CRYSTALS;syncWeapons();if(!state.rack.length){rerollRack();dealOffers();}}
    state.msgT-=dt;if(state.msgT<=0)state.msg='';
    // The eaten: the cover pours on, EATEN, then the room starts again.
    if(state.eaten>=0){
      state.eaten+=dt;
      if(cover){if(cover.list.length<((typeof latchRules!=='undefined'&&latchRules.MAX_ON)||10)&&random()<dt*40)cover.jumpOn('small');cover.update(dt);}
      Object.assign(p,{x:lockAt.x,y:lockAt.y,z:lockAt.z,vx:0,vy:0,vz:0});
      if(state.eaten>=S.EATEN_RESET){roomReset();G.reset();fight.state.weapon=fight.state.from=PICKS;if(c)c.state.stock=S.CRYSTALS;state.pending=false;}
      hud();return;
    }
    // The shield's clock: on at the first step into the chamber; the break; the grace; the return.
    const inside=S.inChamber(p.x,p.y,p.z);
    if(state.t==null&&inside)shieldOn();
    if(state.t!=null){
      const was=S.phase(state.t);state.t+=dt;const ph=S.phase(state.t);
      if(ph==='warn'){const f=S.flicker(state.t);if(f<1&&lastFlick===1)say('crystalCrack',S.warnK(state.t));lastFlick=f;}
      if((was==='on'||was==='warn')&&(ph==='grace'||ph==='return')&&!state.broken)breakShield();
      if(ph==='return'&&!state.released)releaseSwarm();
      // Overstay: one of them reaches you in the chamber.
      if(state.released&&sw&&inside&&S.reached(sw,p.x,p.z)){state.eaten=0;lock();say('bite');state.fate='eaten';}
    }
    if(Z)deskStep(dt);
    // The rack and the station: what is in reach.
    promptText='';
    if(!state.anim&&!state.menu){
      const fx=-sin(p.yaw),fz=-cos(p.yaw);
      // (Of two in reach, the one you look at.)
      let most=.55;
      state.rack.forEach((item,i)=>{
        if(level.bag||state.taken.includes(item))return;// (bag.js takes it off the rack)
        const dx=rackX-p.x,dz=SLOTS[i].z-p.z,d=hypot(dx,dz),k=(dx*fx+dz*fz)/d;
        if(inside&&d<(Z?2.1:1.7)&&k>most){most=k;promptText='E  TAKE '+S.NAMES[item].toUpperCase();state.near={kind:'rack',item};}
      });
      const sdx=ST.x0-p.x,sdz=mz-p.z,sd=hypot(sdx,sdz);
      lookedAt();
      if(!promptText&&state.hover>=0){
        const q=deskPlan(state.hover,state.slot);state.near={kind:'screen',i:state.hover,slot:state.slot};
        promptText=DESK_SAYS[q.act||q.why];
      }
      if(!Z&&!promptText&&inside&&sd<1.6&&(sdx*fx+sdz*fz)/sd>.4){
        const n=c?c.state.stock:0;
        promptText=n>=U.COST?'E  UPGRADE · '+U.COST+' CRYSTALS (HAVE '+n+')':'NEED '+U.COST+' CRYSTALS (HAVE '+n+')';state.near={kind:'station'};
      }
      if(!promptText)state.near=null;
    }
    // In the menu or the animation: you stay where you are; the animation turns you to the sockets.
    if(state.menu||state.anim){
      Object.assign(p,{x:lockAt.x,y:lockAt.y,z:lockAt.z,vx:0,vy:0,vz:0,jumpWait:0});
      if(state.anim){
        const a=state.anim,k=1-Math.exp(-dt*10);
        p.yaw+=Math.atan2(sin(a.yaw-p.yaw),cos(a.yaw-p.yaw))*k;p.pitch+=(a.pitch-p.pitch)*k;
        fight.state.weapon=fight.state.from='none';
        animStep(dt);
      }
    }
    if(shock){shock.t+=dt;if(shock.t>S.SHOCK_T+.5)shock=null;}
    level.room.shield=S.up(S.phase(state.t));
    hud();
  }
  function key(code){
    if(state.eaten>=0)return true;
    if(state.menu){
      const m=state.menu;
      if(code==='ArrowUp'||code==='KeyW'){m.i=(m.i+m.items.length-1)%m.items.length;hud();return true;}
      if(code==='ArrowDown'||code==='KeyS'){m.i=(m.i+1)%m.items.length;hud();return true;}
      if(code==='KeyE'){
        const it=m.items[m.i],c=crystalSys(),r=U.check(state.levels[it]||0,c?c.state.stock:0);
        if(r.ok)startAnim(it);else{setMsg(r.why==='max'?S.NAMES[it].toUpperCase()+' IS AT MAX':'NEED '+U.COST+' CRYSTALS (HAVE '+r.have+')');say('click');}
        hud();return true;
      }
      return true;
    }
    if(code==='KeyK'){if(state.t!=null&&S.up(S.phase(state.t))){state.t=S.skip(state.t);setMsg('SHIELD SKIPPED TO '+S.SKIP_LEFT+' S',1.5);}return true;}
    if(code==='KeyE'&&!state.anim&&state.near){
      if(state.near.kind==='rack')take(state.near.item);
      else if(state.near.kind==='screen')useDesk(state.near.i,state.near.slot);
      else{
        const c=crystalSys(),n=c?c.state.stock:0;
        if(n<U.COST){setMsg('NEED '+U.COST+' CRYSTALS (HAVE '+n+')');say('click');}
        else{state.menu={i:0,items:kitItems()};lock();}
      }
      hud();return true;
    }
    return false;
  }
  // Esc: the menu (or the animation before its first crystal) is called off; the game pauses as always.
  addEventListener('keydown',e=>{
    if(e.code!=='Escape')return;
    if(state.menu){state.menu=null;hud();}
    if(state.anim&&S.cancellable(state.anim.t))endAnim(false);
  });
  safe.calm=()=>S.phase(state.t)==='grace';
  // Draw: the shield, the break's ring and shell, the hand, the cover.
  function view(camera){
    const dt=1/60;
    const ph=S.phase(state.t);
    if(shield){
      const r=S.radius(state.t);
      shield.visible=r>0;
      if(r>0){
        shield.scale.setScalar(r);
        if(shieldU){shieldU.t.value=time;shieldU.alpha.value=1;shieldU.flick.value=S.flicker(state.t);shieldU.crack.value=S.warnK(state.t);
          shieldU.center.value.set(...S.CENTER);shieldU.floorY.value=CH;shieldU.pop.value=max(0,1-state.t/.4)*.6;}
      }
    }
    if(shock){
      const s=shock.t,k=min(1,s/S.SHOCK_T),front=S.SHOCK_WIDE*(1-(1-k)**2);
      ring.visible=ring2.visible=true;ring.position.set(S.CENTER[0],.06,S.CENTER[2]);ring2.position.set(S.CENTER[0],CH+.06,S.CENTER[2]);
      ring.scale.setScalar(max(.05,front));ring2.scale.setScalar(max(.05,min(front,Z?9:6)));
      ring.material.opacity=.95*max(0,1-max(0,s-S.SHOCK_T)/.4)*(1-.4*k);
      shell.visible=s<.5;shell.position.set(...S.CENTER);shell.scale.setScalar(S.SHIELD_R*(1+.6*min(1,s/.3)));shell.material.opacity=.7*max(0,1-s/.45);
    }else ring.visible=ring2.visible=shell.visible=false;
    if(level.beacon){const k=ph==='grace'?.5+.5*sin(time*6):1;level.beacon.halo.scale.setScalar(2.2*(ph==='grace'?1.3:1)*k+.4);}
    if(Z)drawDesk(camera,dt);else drawAnim(camera,dt);
    if(decor)decor.light(ph,S.flicker(state.t||0),dt);
    if(screens){
      const c=crystalSys();
      screens.setState({shield:level.holds?Infinity:state.t==null?S.SHIELD:S.left(state.t),phase:ph,crystals:c?c.state.stock:0,bought:state.bought,seats:state.seats.map((q,i)=>S.seated(state,i))});
      screens.setHover(state.hover);screens.update(dt);
      // The live views: only while you are up here (one small picture at a time).
      if(p.y>CH-1&&p.z<-W+S.LEDGE)screens.render(g().renderer,camera);
    }
    if(cover&&state.eaten>=0)cover.view(camera);
  }
  function render(renderer,camera){if(cover&&state.eaten>=0)cover.render(renderer,camera);}
  // For checks.
  function stats(){
    const sw=swarm(),ph=S.phase(state.t),c=crystalSys();
    const s=sw?sw.stats(S.up(ph)?{player:S.GOAL,bubble:{c:S.CENTER,r:S.radius(state.t),age:state.t}}:{player:[p.x,p.y+1,p.z],bubble:null}):null;
    let chamber=0,ledge=0;if(sw)for(const k of sw.list){if(k.mode==='walk'&&k.fy>=CH-.1)chamber++;if(k.mode==='scale')ledge++;}
    return {phase:ph,t:state.t,left:state.t==null?null:S.left(state.t),grace:state.t==null?null:S.graceLeft(state.t),fate:state.fate,eaten:state.eaten,
      inside:s?s.inside:0,alive:s?s.alive:0,climb:s?s.climb:0,walk:s?s.walk:0,fly:s?s.fly:0,para:s?s.para:0,chamber,ledge,struck:state.struck,
      stock:c?c.state.stock:0,levels:{...state.levels},rack:state.rack.slice(),taken:state.taken.slice(),kit:level.kit.slice(),
      weapons:g()?g().WEAPONS.slice():[],menu:state.menu?{...state.menu}:null,anim:state.anim?{item:state.anim.item,t:state.anim.t,seated:state.anim.seated}:null,
      near:state.near||null,offers:state.offers.slice(),bought:state.bought,seats:state.seats.map(a=>a.slice()),move:state.move?{...state.move}:null,hover:state.hover,slot:state.slot,visits:state.visits,prompt:promptText,msg:state.msg,inChamber:S.inChamber(p.x,p.y,p.z),cover:cover?cover.list.length:0,upgrades:state.upgrades};
  }
  return {update,key,view,render,stats,state,model,atDesk:()=>S.atDesk(p),reset:roomReset,setLevels,take,settle:settleDesk,sockets,rack:rackModels,
    deal(items){state.rack=items.slice();state.taken=[];showRack();},
    skip(){if(state.t!=null)state.t=S.skip(state.t);},setT(t){state.t=t;}};
}
