'use strict';
// CLIMBING ROOM's demo and jars (the room itself: cave-room.js; the climbing: climb.js).
// climbRoom: keys, hints, stamina bar, sounds; climbJars: the hanging jars' meshes.

// ---------- the room's demo (game.js: body, hold, mouse, key, look, view, update, halt) ----------
function climbRoom(scene,p,fight,level){
  const R=climbRules,{sin,min,max,exp,abs,hypot}=Math;
  const fx=level.look?climbFx(scene,level.look,level):null,mark=climbMark(scene),arms=climbArms(fight.layer),gun=level.revolver&&typeof climbRevolver!=='undefined'&&climbRevolver.there()?climbRevolver(fight.layer,arms):climbGun(fight.layer);arms.rock=level;/* (the fist keeps off it) */
  const shake={k:0,x:0,y:0,r:0};
  const at=new THREE.Vector3();
  const play=(name,...a)=>{if(typeof audio!=='undefined'&&audio[name])audio[name](...a);};
  const events=[];
  // A point on a crumbling stone: its middle (k 0) or anywhere on it (k 1).
  const spot=(q,k)=>q.spot(k*Math.random(),Math.random()*6.283);
  // Sounds, chips, scratches and the camera's jolt for what the climbing reports.
  function stone(at,n){shake.k=max(shake.k,.5);play('climbCrack',false);fx&&(fx.chips(at,n,12),fx.dust(at,n,3),fx.mark('chip',{at,n}));}
  function on(e,d){
    if(typeof giantNoise!=='undefined')giantNoise.climb(e,d,p);// NOISE: picks and gun are heard (noise.js)
    if(e!=='scratch'){events.push(e);if(events.length>400)events.shift();if(fx)fx.mark(e,d);}
    const q=d.tile>=0&&level.tiles[d.tile],out=q&&q.n||{x:0,z:1},mid=q&&spot(q,0);
    if(level.secrets&&(e==='bounce'||e==='attack'&&d.ok)&&level.secrets.knock(d.at))return;// SECRET: a hollow behind it
    if(e==='bite'||e==='bounce'||e==='whiff')through(e==='whiff'?R.REACH:Infinity);
    if(e==='bite'){shake.k=max(shake.k,d.deep?1:.7);if(d.kind==='cloth'){level.banners.play.struck(d);return;}/* BANNER */if(d.kind==='wood'&&(level.bolts||level.ladders/* LADDERS */||level.tips/* TIP */||level.clocks/* CLOCK */||level.jams/* JAM */||level.chains/* CHAIN */))play('stickHit',d.deep?1:.7);else/* VET: the wood of a giant bolt */play('climbCrack',d.deep);fx&&(fx.chips(d.at,d.n,d.deep?16:10),fx.dust(d.at,d.n,4));}
    else if(e==='attack'){
      // A jar in the way breaks; else chips fly off whatever is struck.
      const j=targets.rayHit(d.ray.origin.toArray(),d.ray.direction.toArray());
      // (level.struck: a room's crystals, climb-foes.js.)
      if(level.struck&&level.struck(d.ray,j?j.dist:Infinity))shake.k=max(shake.k,.8);
      else if(j&&j.dist<=R.SWIPE&&j.dist<level.rayDistance(d.ray)){shake.k=max(shake.k,.8);if(j.foe&&!j.shut)play('pickFlesh');targets.shoot(j,'pick');}
      else if(d.ok&&d.kind==='bronze'){shake.k=max(shake.k,.6);play('climbBounce');fight.spark(at.copy(d.at).addScaledVector(d.n,.05),'rock',12);if(fx)fx.mark('bounce',d);}
      else if(d.ok&&d.kind==='cloth')level.banners.play.struck(d,true);// BANNER
      else if(d.ok)stone(d.at,d.n);
      else if(d.near)stone(d.near.at,d.near.n);
      else play('pickWhiff');
    }
    else if(e==='whiff'){if(d.near)stone(d.near.at,d.near.n);else play('pickWhiff');}
    else if(e==='charged')play('climbTick');
    else if(e==='bounce'){shake.k=max(shake.k,1);play('climbBounce');fight.spark(at.copy(d.at).addScaledVector(d.n,.05),'rock',16);}
    else if(e==='launch'){play('climbLaunch',min(1,d.v/8.5));if(level.moves)level.moves.on(e,d);}
    else if(e==='hop')play('climbLaunch',.25);
    else if(e==='out'){if(!(d&&d.torn&&level.moves))play('climbOut');}// (torn off the giant: no sound)
    else if(e==='save'){shake.k=max(shake.k,min(2.2,.8+d.v*.07));}
    else if(e==='slip'){shake.k=max(shake.k,1);play('pickSlip');}
    else if(e==='scratch'){if(fx){fx.scratch(d.i,d.from,d.to,d.n);if(climb.state.mode!=='hang'&&Math.random()<.35){fx.chips(d.to,d.n,1);fx.dust(d.to,d.n,1);}if(level.moves&&climb.state.carry&&!climb.state.carry.keys)level.moves.scratch(d);}}
    else if(e==='creak'){play('pickCreak');if(fx&&d.at)fx.chips(d.at,d.n,4,{speed:.7});}
    else if(e==='crack'){play('climbCrumble',0);fx&&fx.dust(mid,out,5);}
    else if(e==='break'){play('climbCrumble',1);if(fx)for(let i=0;i<34;i++){const c=spot(q,1);fx.chips(c,out,1,{size:.075,life:1.2,speed:1.1,tint:[.66,.58,.42]});if(i%3===0)fx.dust(c,out,1,{size:.16});}}
    // (Spikes: spikes.js. Set by the room that has them.)
    else if(e==='rattle'||e==='stab'||e==='back'||e==='stabbed'){if(level.stabs)level.stabs.on(e,d);}
    else if(e==='mantle')play('ropeMantle');
    // (A wall that moves: carry.js. Set by the room that has it.)
    else if(e==='swept'||e==='bump'){if(level.moves)level.moves.on(e,d);}
    else if(e==='shot'){if(level.polished&&level.polished.play)d={...d,ray:level.polished.play.shot(d.ray)};/* BOUNCE: off polished iron it flies on (bounce.js) */shake.k=max(shake.k,gun.jolt||.35);if(!(gun.says&&gun.says(e,S().gun)))play('shot');if(level.banners)level.banners.play.shot(d.ray);/* BANNER */hits(d.ray);}
    else if(gun.says&&gun.says(e,S().gun));// (the revolver has its own sounds)
    else if(e==='draw'||e==='holster'||e==='load'||e==='loaded'||e==='dry')play('click');
  }
  // A held strike, or one that catches the wall, breaks a jar in its way too.
  function through(far){
    const o=eyeRay(),j=targets.rayHit(o.origin.toArray(),o.direction.toArray());
    if(j&&(j.jar||j.bell/* BELL */)&&j.dist<=min(far,R.REACH)&&j.dist<level.rayDistance(o)+.05)targets.shoot(j,j.bell?'pick':undefined);
  }
  const eyed=new THREE.Ray();
  function eyeRay(){eyed.origin.set(p.x,p.y+(p.eye||1.68),p.z);eyed.direction.set(-Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),-Math.cos(p.yaw)*Math.cos(p.pitch));return eyed;}
  // ---------- shooting: the jars ----------
  const marker=document.getElementById('marker');
  // (level.foes: a room's creatures, bomb-room.js: rayHit(o,d) -> {dist, foe, shut: a pick bounces off it} or null, shoot(hit, 'pick' or nothing).)
  const targets={
    rayHit(o,d){let b=level.foes?level.foes.rayHit(o,d):null;for(const j of level.jars){const t=!j.whole?Infinity:j.hit?j.hit(o,d):R.jarHit(o,d,j);if(t<(b?b.dist:Infinity))b={dist:t,jar:j};}return b;},
    shoot(h,how){
      if(h.foe)return level.foes.shoot(h,how);
      const j=h.jar;j.whole=false;if(j.smash)return j.smash();// (one on the ground, or a skeleton: remains.js)
      play('bottleSmash',level.jars.indexOf(j)%2);
      if(fx){const n={x:0,z:0},c=level.jarTint(j);for(let i=0;i<30;i++){const q={x:j.x+(Math.random()-.5)*j.r*1.6,y:j.y+(Math.random()-.5)*j.h*.8,z:j.z+(Math.random()-.5)*j.r*1.6};
        fx.chips(q,n,1,{size:.075,life:1.1,speed:2,tint:c});if(i%4===0)fx.dust(q,n,1,{size:.16});}}
      return true;
    }};
  fight.setTargets(targets);
  // A shot along the view: the nearest of a jar and the rock.
  function hits(ray){
    const h=fight.hitScan(ray);
    if(h.what==='target'){fight.state.hit=.18;const dead=targets.shoot(h.part,'gun');if(marker)marker.style.color=dead?'#ff7144':'#e6ffcc';}
    else if(h.what==='rock'){
      ray.at(max(0,h.dist-.045),at);let iron=false;if(level.secrets)level.secrets.knock(at,'gun');// SECRET
      // (The revolver: chips and dust, or it rings off iron.)
      if(gun.strikes){const d=ray.direction,[x,y,z]=level.normal?level.normal(at.x,at.y,at.z):[-d.x,-d.y,-d.z],n={x,y,z};iron=!!level.surface&&(level.surface(at,n)||{}).kind==='bronze';gun.strikes(fx,{x:at.x,y:at.y,z:at.z},n,h.dist,iron);}
      fight.spark(at,'rock',iron?16:8);if(level.stabs)level.stabs.prod(at.x,at.y,at.z);}
  }
  const climb=climbSystem(p,{revolver:level.revolver,holds:level.holds/* journey.js */,space:level.space,rayHit:level.rayHit,surface:level.surface,tiles:level.tiles,on,beside:level.beside,
    bubble:()=>{const c=typeof game!=='undefined'&&game?game.crystal:null,h=c&&c.hold;return h&&h.active?h:null;},
    keys:()=>typeof game!=='undefined'&&game?game.keys:null,carry:level.tug?level.tug(level.moves&&level.moves.drag):level.moves&&level.moves.drag/* VINES: they pull as well */,blow:level.moves&&level.moves.blow,heave:level.moves&&level.moves.heave,far:level.moves&&level.moves.far/* MOVES */,share:level.moves&&level.moves.share,tires:level.moves&&level.moves.tires||(level.tug&&!level.moves?()=>1:undefined)/* VINES */,front:level.moves&&level.moves.front,mayEdge:level.mayEdge,water:level.falls&&level.falls.water/* FALL */});
  const S=()=>climb.state;

  // ---------- the screen (hud.js) and one hint line ----------
  const HINTS=level.hints;
  const css=document.createElement('style');
  css.textContent=`body.climbing-room #goal,body.climbing-room nav.pick{display:none!important}body.climbing-room nav.climb{display:flex!important}
#climbHint{position:fixed;top:4.5vh;left:50%;transform:translateX(-50%);white-space:nowrap;padding:7px 16px;border-radius:4px;background:#0a0808a8;pointer-events:none;font:13px Arial,sans-serif;letter-spacing:.03em;color:#fff1df;text-shadow:0 2px 5px #000,0 0 3px #000;opacity:0;transition:opacity .2s}
.play #climbHint{opacity:1}#climbHint:empty{display:none}#climbHint kbd{padding:2px 5px;margin:0 2px}
#ledgeMark{position:fixed;left:0;top:0;pointer-events:none;opacity:0}.play #ledgeMark.on{opacity:1}
/* Letters and key: look A of docs/concepts/word-style, as the tutorial's cards; dark behind, to be read on bright rock. */
#ledgeMark kbd{display:block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0;padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*12) Thin,Arial,sans-serif;white-space:nowrap;color:#fff3e0;background:#0b0705d8;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#ledgeMark i{display:none;position:absolute;left:50%;top:50%;width:calc(var(--u,2px)*9);height:calc(var(--u,2px)*7);margin:calc(var(--u,2px)*-3.5) calc(var(--u,2px)*-4.5);background:#ffd08a;clip-path:polygon(50% 0,100% 100%,0 100%)}#ledgeMark.away i{display:block}`;
  document.head.appendChild(css);document.body.classList.add('climbing-room');
  const hint=document.createElement('div');hint.id='climbHint';document.body.appendChild(hint);
  screenHud.item('gun',()=>{const g=S().gun;return {look:g.rev?'revolver':null,n:g.ammo,max:R.mag(g),hand:g.hand>=0,load:g.load>0&&!g.rev?1-g.load/R.GUN.LOAD:0/* (the revolver: its number counts up, bullet by bullet) */};});
  const body100={};
  // A ledge in reach: its edge glows (climbGlow), with the key under it. Out of view: the key at the screen's rim, and
  // an arrow that points there; never so low that it lies on a card of the tutorial (tutorial.js).
  const ledgeEl=document.createElement('div');ledgeEl.id='ledgeMark';ledgeEl.innerHTML='<i></i><kbd>Space</kbd>';document.body.appendChild(ledgeEl);
  const glow=climbGlow(scene,p,level),lv=new THREE.Vector3();
  function ledgeMark(q,camera,dt){
    glow.show(q,dt);ledgeEl.classList.toggle('on',!!q);if(!q)return;
    const m=glow.middle||q;
    camera.updateMatrixWorld();lv.set(m.x,m.y,m.z).applyMatrix4(camera.matrixWorldInverse.copy(camera.matrixWorld).invert());
    let x=lv.x,y=lv.y;const behind=lv.z>-.05;lv.applyMatrix4(camera.projectionMatrix);
    if(behind){const l=hypot(x,y)||1;x=x/l*2;y=y/l*2;}else{x=lv.x;y=lv.y;}
    const cx=max(-.8,min(.8,x)),cy=max(-.24,min(.72,y)),away=behind||abs(x)>.95||abs(y)>.95;
    ledgeEl.classList.toggle('away',away);
    if(away){const a=Math.atan2((x-cx)*innerWidth,(y-cy)*innerHeight||1e-6);ledgeEl.firstChild.style.transform=`rotate(${a.toFixed(2)}rad) translateY(calc(var(--u,2px)*${(-13-15*abs(sin(a))).toFixed(1)}))`;}
    // (Whole pixels, or its letters blur.)
    ledgeEl.style.transform=`translate(${Math.round((cx+1)/2*innerWidth)}px,${Math.round((1-cy)/2*innerHeight)}px) translate(round(-50%,1px),calc(var(--u,2px)*${away?0:14}))`;
  }
  const nav=document.createElement('nav');nav.className='climb';
  nav.innerHTML='<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Move, also on the wall</span><span><kbd>Shift</kbd> Run (tap)</span><span><kbd>Mouse</kbd> Look / aim</span><span><kbd>LMB</kbd> Left pick</span><span><kbd>RMB</kbd> Right pick</span>'+
    '<span>Hold ½ s: grip the wall</span><span>Quick click: attack · in the air: catch the wall</span><span>Stuck pick: hold to move it, click to let go</span>'+
    '<span><kbd>Space</kbd> At a glowing edge: climb onto it</span><span><kbd>Space</kbd> Jump · on the wall: a firm grip jumps far for a third of your energy, by one pick far more; sliding, only a small hop</span><span><kbd>F</kbd> Shoot the handgun</span><span><kbd>1</kbd> Pickaxes</span><span><kbd>2</kbd><kbd>3</kbd> The two things you carry</span><span><kbd>R</kbd> Reload the handgun</span><span><kbd>-</kbd> Restart</span><span><kbd>T</kbd> Last ledge</span><span><kbd>[</kbd><kbd>]</kbd> Ledge down / up</span><span><kbd>K</kbd> Empty stamina</span><span><kbd>M</kbd> Audio</span><span><kbd>Esc</kbd> Pause</span>';
  if(level.revolver)nav.innerHTML=nav.innerHTML.replace('Shoot the handgun','Hold: shoot the revolver').replace('Reload the handgun','Load the revolver');
  const foot=document.querySelector('footer');if(foot)foot.appendChild(nav);
  const GUN_HELD=['LMB','RMB'].map(k=>`<kbd>${k}</kbd> or <kbd>F</kbd> shoot · <kbd>1</kbd> pickaxe back`);
  // (The revolver: its hammer wants the key held.)
  const REVOLVER_HELD=['LMB','RMB'].map(k=>[`Hold <kbd>F</kbd>: shoot · <kbd>R</kbd> load · <kbd>${k}</kbd> pickaxe back`,`Hold <kbd>${k}</kbd> or <kbd>F</kbd>: shoot · <kbd>R</kbd> load · <kbd>1</kbd> pickaxe back`]);
  let shown='',hudT=1;
  function hud(dt){
    // Pushing against the arms' reach: which hand to let go of; else the hint of this part of the room (level.urgent: it goes
    // before the handgun's).
    const s=S(),q=s.limit&&s.limit.t>.25?s.limit:null,both=s.hands.every(h=>h.st==='stuck'),m=HINTS.length-5,i=q?both&&q.hand>=0?m+q.hand:m+2:s.gun.hand>=0&&!(level.urgent&&level.urgent())?m+3+s.gun.hand:level.part(p);
    const no=s.nojump&&s.nojump.why,say=no==='one'?'Too tired by one pick: only a small jump, and your energy is gone':no==='tired'?'Too tired: only a small jump, and your energy is gone':i>=m+3&&s.gun.rev?REVOLVER_HELD[s.gun.hand][+s.gun.held]:i>=m+3&&s.gun.held?GUN_HELD[s.gun.hand]:HINTS[i];
    if(say!==shown)hint.innerHTML=shown=say;
    const c=typeof game!=='undefined'&&game?game.crystal:null,b=c&&c.bubble;
    screenHud.draw(Object.assign(body100,{full:!!p.load,hp:level.health?level.health.hp:screenHud.rules.FULL,mends:!!level.health&&level.health.mends,en:s.stam,tired:s.stam<R.JUMP_COST,warn:s.stam<R.WARN&&s.mode!=='free',crystals:c&&!level.noCrystals?level.crystals??c.state.stock:-1,got:!!c&&c.state.gotFlash>.4,
      bubble:b?b.left/c.bubbleLife:-1,left:b?Math.ceil(b.left):0}),dt);
  }

  // ---------- keys ----------
  // last: the highest ledge reached (or the one [ ] went to); T goes back there.
  let last=0,clock=0,vdt=0,time=0,topAt=-1,climbing=false;
  function put(q){
    climb.reset();if(fx)fx.clear();
    Object.assign(p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:q.pitch,vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,ropeFling:false,skid:false,sliding:false,crouch:false,boost:0,kick:0,landed:0});
  }
  function go(i){last=max(0,min(level.LEDGES.length-1,i));put(level.LEDGES[last]);}
  function key(code){
    if(code==='KeyR'){climb.reload();return 'eat';}
    if(code==='Minus'){const g=typeof game!=='undefined'?game:null;if(g)g.reset();for(const j of level.jars)j.whole=true;go(0);time=0;topAt=-1;climbing=false;return 'eat';}
    if(code==='KeyF'){climb.trigger();return 'eat';}// (let go: below)
    if(code==='Item:gun'){climb.wield();return 'eat';}
    if(code==='Digit1'){climb.holster();return 'eat';}
    if(code==='KeyT'){go(last);return 'eat';}
    if(code==='BracketLeft'){go(last-1);return 'eat';}
    if(code==='BracketRight'){go(last+1);return 'eat';}
    if(code==='KeyK'){climb.state.stam=0;return 'eat';}
    if(code==='Space'&&climb.jump())return 'eat';
  }
  // F is held for the revolver's hammer: let go, or the page no longer listens: it goes down again.
  addEventListener('keyup',e=>{if(e.code==='KeyF')climb.release();});addEventListener('blur',()=>climb.release());
  // The mouse buttons: left hand 0, right hand 2 (its look-drag is off here, freeLook).
  function mouse(button,down){
    const i=button===0?0:button===2?1:-1;
    if(i<0)return false;
    if(down)climb.press(i);else climb.lift(i);
    return true;
  }

  function body(dt){
    fight.state.weapon=fight.state.from='none';
    return climb.body(dt);
  }
  const mv={dx:0,dy:0,landed:0,ground:true,speed:0,stride:0,clock:0};let heard=0;
  function update(dt){
    clock+=dt;vdt+=dt;
    const at=p.onBubble?-1:level.ledgeAt(p);if(at>last)last=at;
    if(!climbing&&climb.active&&p.y<4){climbing=true;time=0;topAt=-1;}
    if(climbing){time+=dt;if(p.ground&&!p.onBubble&&p.y>level.LAND-.3){topAt=time;climbing=false;}}
    shake.k*=exp(-dt*11);
    if(fx)fx.update(dt);
    if(p.landed)mv.landed=max(mv.landed,p.landed);
    {const v=p.landed||0;if(v>heard&&typeof giantNoise!=='undefined')giantNoise.land(p,v);heard=v;}// NOISE: a hard landing
    if((hudT+=dt)>=1/75){hud(hudT);hudT=0;}   // FAST: once a picture, not in each of its steps
  }
  function look(dx,dy){mv.dx+=dx;mv.dy+=dy;}
  // Before the frame is drawn: the camera's jolt, the mark, the arms, the panels, the scrape's sound.
  function view(camera){
    const s=S(),dt=min(.1,vdt),w=s.warn?1:0;vdt=0;
    const j=.018*shake.k,t=clock*61;
    camera.position.x+=sin(t)*j*.6+sin(clock*47)*w*.004;camera.position.y+=sin(t*1.31+1)*j+sin(clock*53+2)*w*.004;
    camera.rotation.z+=sin(t*.83)*j*.35;
    const free=s.hands.some(h=>h.st==='free'||h.st==='wind');
    mark.show(free&&s.mode!=='mantle'?climb.aim():null);
    Object.assign(mv,{ground:p.ground&&s.mode==='free',speed:hypot(p.vx,p.vz),stride:p.step,clock});
    arms.step(s,mv,dt);gun.step(s,mv,dt,camera);camera.rotation.x+=gun.cam.pitch;mv.dx=mv.dy=mv.landed=0;
    arms.pose(s,camera);
    ledgeMark(s.ledge,camera,dt);
    if(fx)fx.draw();
    if(level.panels)level.panels.draw(clock);
    if(level.drawJars)level.drawJars();
    play('climbScrape',level.snails&&level.snails.play&&level.snails.play.slides?0/* SNAIL: in slime no stone is heard */:level.banners&&level.banners.play&&level.banners.play.rides?0/* BANNER: no stone is heard in cloth */:s.mode==='save'?1:s.mode==='scrape'?min(1,.55+s.sv*.05):s.mode==='hang'&&s.carry&&!s.carry.keys?min(1,.35+hypot(s.carry.u,s.carry.w)*.16):s.mode==='hang'&&!s.footed&&s.hands.some(h=>h.st==='stuck'&&!h.deep)&&!s.hands.some(h=>h.st==='stuck'&&h.deep)?.12:0,!!s.carry);
  }
  return {body,hold:climb.hold,mouse,key,look,view,update,freeLook:true,halt(){climb.halt();play('climbScrape',0);},climb,arms,gun,fx,mark,events,go,
    get time(){return time;},get topAt(){return topAt;},get last(){return last;},shake};
}

// The edge of the ledge in reach (climb.js S.ledge) glows in small blocks of ember; waves run outwards from its middle.
// show(q,dt): q the ledge or null, once a frame. The edge is searched from the body outwards, a few places a frame,
// again when the ledge in reach has moved on. middle: the point of the edge nearest to it, or null.
function climbGlow(scene,p,level){
  const {abs,min,max,cos,floor,hypot,atan2}=Math,HALF=.62,GRAIN=.0165,COL=.05,C=Math.ceil((HALF+.2)/COL),N=2*Math.round(HALF/GRAIN)+1,A_FRAME=7;
  const box=new THREE.BoxGeometry(1,1,1),of=o=>{const m=new THREE.InstancedMesh(box,new THREE.MeshBasicMaterial({fog:false,toneMapped:false,...o}),N);m.frustumCulled=false;m.visible=false;m.setColorAt(0,new THREE.Color());scene.add(m);return m;};
  const core=of({}),halo=of({transparent:true,opacity:.38,blending:THREE.AdditiveBlending,depthWrite:false});
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),at=new THREE.Vector3(),size=new THREE.Vector3(),tint=new THREE.Color(),mid={x:0,y:0,z:0};
  let edge=null,scan=null,k=0,clock=0,has=false;
  const begin=q=>{
    const l=hypot(q.x-p.x,q.z-p.z)||1,dx=(q.x-p.x)/l,dz=(q.z-p.z)/l;
    return {q:{x:q.x,y:q.y,z:q.z},x:p.x,z:p.z,dx,dz,rx:-dz,rz:dx,far:l+.45,j:0,pts:[]};
  };
  // Along one line away from the body: where the ground itself, not a foot beside it, first stands as high as the ledge.
  function place(s,t){
    const on=d=>{const f=level.space.floorAt(s.x+s.rx*t+s.dx*d,s.z+s.rz*t+s.dz*d,s.q.y+.3,0,0);return abs(f-s.q.y)<.3?f:NaN;};
    for(let d=-.2;d<s.far;d+=.06){
      let f=on(d);if(f!==f)continue;
      let a=d-.06,b=d;for(let i=0;i<4;i++){const m=(a+b)/2,g=on(m);if(g===g){b=m;f=g;}else a=m;}
      return {x:s.x+s.rx*t+s.dx*b,y:f,z:s.z+s.rz*t+s.dz*b};
    }
    return null;
  }
  function show(q,dt){
    clock+=dt;k=max(0,min(1,k+(q?dt/.16:-dt/.12)));
    if(q){
      const old=scan||edge;
      if(!old||k<.2&&!scan&&hypot(old.q.x-q.x,old.q.z-q.z)>.5||!scan&&hypot(old.q.x-q.x,old.q.y-q.y,old.q.z-q.z)>.12)scan=begin(q);
      if(scan){for(let i=0;i<A_FRAME&&scan.j<=2*C;i++,scan.j++)scan.pts.push(place(scan,(scan.j-C)*COL));if(scan.j>2*C){edge=scan;scan=null;}}
    }else scan=null;
    if(!q&&k===0)edge=null;
    const lit=!!edge&&k>0;core.visible=halo.visible=lit;has=false;if(!lit)return;
    const e=edge,g=q||e.q,tc=max(-.2,min(.2,(g.x-e.x)*e.rx+(g.z-e.z)*e.rz));Q.setFromAxisAngle(UP,atan2(e.dx,e.dz));
    for(let i=0;i<N;i++){
      const u=(i-(N-1)/2)*GRAIN,v=(tc+u)/COL+C,j=floor(v),a=e.pts[j],b=e.pts[j+1],h=v-j,far=abs(u)/HALF,s=max(0,1-(far/k)**2);
      if(!a||!b||s<.02||abs(a.y-b.y)>.15){size.set(0,0,0);M.compose(at,Q,size);core.setMatrixAt(i,M);halo.setMatrixAt(i,M);continue;}
      const x=a.x+(b.x-a.x)*h,y=a.y+(b.y-a.y)*h,z=a.z+(b.z-a.z)*h,w=.5+.5*cos((far-clock*1.5)*6.283),l=(.6+.4*w)*max(.25,s),t=.007+.006*w;
      at.set(x,y+.008,z);size.set(GRAIN,t*(.5+s/2),t);core.setMatrixAt(i,M.compose(at,Q,size));core.setColorAt(i,tint.setRGB(l+.1,.5*l*l+.05,.1*l));
      at.y=y+.012*s;size.set(GRAIN,.045*s*(.6+.6*w),.002);halo.setMatrixAt(i,M.compose(at,Q,size));halo.setColorAt(i,tint.setRGB(1,.35,.06));
      if(i===(N-1)/2){mid.x=x;mid.y=y;mid.z=z;has=true;}
    }
    for(const m of [core,halo]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}
  }
  return {show,get middle(){return has?mid:null;},get lit(){return core.visible;},get edge(){return edge;},HALF};
}

// The hanging jars' meshes and the ropes they hang by.
function climbJars(scene,level,U,common,lightsGLSL){
  const V=THREE.Vector3,L=level;
  // The jars (lootRules' amphora in fired clay with dark bands) and the ropes they hang by.
  const sh=lootRules.SHAPES[2],TINT=[[.72,.36,.2],[.76,.55,.29]];
  level.jarTint=j=>TINT[j.tint];
  const frag=common+lightsGLSL+`uniform vec3 tint;uniform float clay;varying vec3 p,nrm,lp;
      void main(){
        vec3 N=normalize(nrm),c=tint*(.8+.35*tex(vec2(atan(lp.z,lp.x),lp.y*3.)).r);
        if(clay>.5){float y=lp.y/${sh.H.toFixed(3)},z=abs(fract(atan(lp.z,lp.x)*.955)-.5);if(abs(y-.58-z*.12)<.045||abs(y-.42)<.02)c=tint*.32;}
        else c*=.7+.5*step(.5,fract(lp.y*14.));
        vec3 l=mix(vec3(.3,.31,.27),vec3(.62,.63,.56),N.y*.5+.5)+lamps(p,N);
        gl_FragColor=vec4(haze(c*l,p),1.);
      }`,vert=`varying vec3 p,nrm,lp;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const clay=(tint,k)=>new THREE.ShaderMaterial({uniforms:{...U,tint:{value:new V(...tint)},clay:{value:k}},vertexShader:vert,fragmentShader:frag});
  const jarGeo=new THREE.LatheGeometry(sh.prof.map(([r,y])=>new THREE.Vector2(r,y)),9),earGeo=new THREE.BoxGeometry(.03,.14,.035),mats=TINT.map(t=>clay(t,1)),cord=clay([.62,.5,.3],0);
  const meshes=L.jars.map(j=>{
    const g=new THREE.Group(),k=j.h/sh.H;g.add(new THREE.Mesh(jarGeo,mats[j.tint]));
    for(const m of [-1,1]){const e=new THREE.Mesh(earGeo,mats[j.tint]);e.position.set(m*.095,.4,0);g.add(e);}
    g.scale.setScalar(k);g.position.set(j.x,j.y-j.h/2,j.z);g.rotation.y=j.yaw;scene.add(g);return g;
  });
  for(const r of L.ropes){const m=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,r.y1-r.y0,5),cord);m.position.set(r.x,(r.y0+r.y1)/2,r.z);scene.add(m);}
  level.drawJars=()=>{meshes.forEach((m,i)=>{m.visible=L.jars[i].whole;});};
}
