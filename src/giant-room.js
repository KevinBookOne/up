'use strict';
// THE PLAY ON THE GIANT'S LEG (giant-leg.js), game.js: body, hold, drag, mouse, key, look, view, update, halt. The climbing room's, with bombs and rope sticks
// on his walk; this adds how he moves and what that does to you (carryPlay, carry.js), the list of what there is to feel, the one line that says what
// comes, and all that lets you see, hear and feel it in time. giantRoom: that; giantTeach: its page.
function giantRoom(scene,p,fight,level){
  const {min,max,exp,abs,sin,cos,hypot,random}=Math,R=carryRules,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},the=()=>typeof game!=='undefined'?game:null,keys=()=>the()&&the().keys;
  if(typeof giantSound!=='undefined'&&typeof audio!=='undefined')giantSound.ready();
  // rock: the climbing room under the bombs and ropes: its chips and dust, its shaking.
  let room=null,rock=null;const G=carryPlay(p,{i:level.course??+(new URLSearchParams(location.search).get('at')||1)-1,/* BEETLE, FALL: a room may begin with his walk *//* LIFT: ?level=giant&at=13: begins there */level,climb:()=>room.climb,rope:()=>!!room.sticks&&room.sticks.swinging/* SWING */,keys,put:i=>{if(room.sticks)room.sticks.drop();if(health.dead||!C.walking)health.reset();room.go(i);},thrown(){J.jolt=max(J.jolt,1);along();/* (no sound as one flies off: the owner's wish) */}}),C=G.course,M=G.M,out=level.outside,at=new THREE.Vector3();
  // Torn or thrown off: bits of vine, leaves, dust and crumbs fly the way you do.
  function along(){const at=[p.x,p.y+1.2,p.z],how={wide:.7,v:1.2,out:[p.vx,p.vz]};out.crumble(at,24,{...how,kind:'leaf',size:.75});out.crumble(at,14,{...how,wide:.9,kind:'vine'});out.crumble(at,46,{...how,kind:'dust',size:1.3});out.crumble(at,10,how);}
  // jolt: the view shakes; lean: which way it leans (the way you are pulled); hum: how hard he trembles.
  const J={jolt:0,lean:[0,0,0],hum:0,grit:0};
  level.moves={drag:()=>G.drag,blow:()=>G.blow,heave:()=>M.S.heave,share:G.share,on(e,d){
      G.on(e,d);if(e==='launch')return;
      if(e==='bump'){say('ropeBump',min(1,d.v/2.4));J.jolt=max(J.jolt,.9);if(rock.fx)for(const h of room.climb.state.hands)if(h.st==='stuck')rock.fx.dust(h.at,h.n,5);}
      else{J.jolt=max(J.jolt,1);if(e==='swept')along();}},
    // The picks plough through the stone.
    scratch(d){if(random()<.5){rock.fx.chips(d.to,d.n,2,{speed:1.8});if(random()<.4)rock.fx.dust(d.to,d.n,1);}if(random()<.12)out.crumble([d.to.x+d.n.x*.08,d.to.y,d.to.z+d.n.z*.08],1,{wide:.05});}};
  if(level.jams)level.jams.holds(level.moves);// JAM: a firm pick in the oak of the great wheels holds (jam-wheels.js)
  if(level.banners)level.banners.holds(level.moves);// BANNER: whoever hangs by the cloth goes with it (war-banner.js)
  if(level.siege)level.siege.holds(level.moves);// SIEGEARM: a firm pick in its timber (siege-arm.js)
  if(level.clocks)level.clocks.holds(level.moves);// CLOCK: whoever hangs on a hand of his clock goes with it (his-clock.js)
  if(level.crabs)level.crabs.holds(level.moves);// CRAB: whoever hangs on it is safe from his moves (crab.js)
  if(level.tips)level.tips.holds(level.moves);// TIP: a firm pick in the oak of a tipping plate (tip.js)
  if(level.snails)level.snails.holds(level.moves);// SNAIL: a firm pick in its shell
  if(level.shelter)level.shelter(level.moves);// THIEF: a room with a bubble: in it he does nothing to you (as full-room.js)
  if(level.floats)level.floats.holds(level.moves);// PIECES: a firm pick in a piece of his crown (floating-pieces.js)
  // The walls that stab (spikes.js), on his walk only: these do take your health; without any you are back where you last rested, with all of it. A fall costs none.
  const health=level.health=bodyHealth({on(e){if(e==='dead')G.die();}}),thorns=new THREE.Group();scene.add(thorns);
  // Bombs (bombRoom): here they blow no rock away.
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],B=level.hints.length-5;level.hints.splice(B,0,...K.flatMap(k=>[k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': throw it']),'Get clear! The blast throws you, but does not hurt you');
  Object.assign(level,{hint:0,WAVE:0,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],base:(...a)=>rock=climbRoom(...a)});
  // The room's one line: what comes, or what you have just felt.
  level.part=()=>level.hint>0&&level.hint<6?B+level.hint-1:0;level.urgent=()=>!C.walking||!!C.line;
  level.ride={S:()=>M.S,tell:()=>M.tell(),tug:()=>M.tug()};// SWING: a rope goes with him (swing.js)
  room=ropeStickRoom(scene,p,fight,level,bombRoom);
  const walls=level.stabs=spikeWalls(thorns,p,fight,level,{fx:rock.fx,jolt:k=>{rock.shake.k=max(rock.shake.k,k);}}),stab=walls.on;walls.on=(e,d)=>{stab(e,d);if(e==='stabbed')health.hurt(spikeRules.HURT,'spikes');};
  // (AUTOPLAY: what its climber is told of him: giant-auto.js; game.js: P.)
  level.auto=giantAuto(level,G);
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> Next thing to feel</span><span><kbd>Q</kbd> The one before</span><span><kbd>3</kbd> or <kbd>G</kbd> He moves at once</span><span><kbd>P</kbd> It climbs by itself · again: faster · <kbd>←</kbd> <kbd>→</kbd> three bots: plays well, plays badly, tries to break it</span>');// BOTS

  // ---------- the list, the line, the dark ----------
  document.body.classList.add('giant-room');
  const css=document.createElement('style');
  css.textContent=`/* The letters of the cards (teach.js), thin, in whole letter pixels (--u). */
body.giant-room #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*36 + var(--lift2));box-sizing:border-box;width:max-content;max-width:calc(100vw - var(--u,2px)*8);white-space:normal;text-align:center;text-wrap:balance;padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
body.giant-room #climbHint.good{color:#ffd08a}
body.giant-room :is(#climbHint,#giantList) kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;white-space:nowrap;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#giantList{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*9) calc(var(--u,2px)*7) calc(var(--u,2px)*6);pointer-events:none;background:linear-gradient(90deg,#0b0705b0,#0b070590 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*12 - clamp(0px,var(--narrow),var(--u,2px))) Thin,Arial,sans-serif;color:#d9c7ab;opacity:0;transition:opacity .4s}
/* (A low screen, under 340 letter pixels: only the exercise you are in, the one before, the one after.) */
@media (max-height:339px),(min-height:540px) and (max-height:679px),(min-height:900px) and (max-height:1019px),(min-height:1260px) and (max-height:1359px){#giantList p:not(.on,.on + p,:has(+ .on)){display:none}}
.play #giantList{opacity:1}.play #giantList.off,body.reading #giantList{opacity:0}
#giantList p{position:relative;margin:0;padding:0 calc(var(--u,2px)*16) 0 calc(var(--u,2px)*20);white-space:nowrap;opacity:.72}#giantList p b{position:absolute;left:0;width:calc(var(--u,2px)*14);text-align:right;font-weight:400;color:#b99c7c}
#giantList p.ok{opacity:.9}#giantList p.on{opacity:1;color:#fff3e0;background:linear-gradient(90deg,#b98a5e55,#b98a5e00)}#giantList p.on b{color:#ffd08a}
#giantList p i{display:none;position:absolute;right:0;top:calc(var(--u,2px)*3);left:auto;border:0;box-shadow:none;transform:none;width:calc(var(--u,2px)*9);height:calc(var(--u,2px)*7);background:#ffd08a;clip-path:polygon(0 43%,14% 43%,14% 57%,28% 57%,28% 71%,43% 71%,43% 57%,57% 57%,57% 43%,71% 43%,71% 28%,86% 28%,86% 0,100% 0,100% 28%,86% 43%,86% 57%,71% 57%,71% 71%,57% 71%,57% 86%,43% 86%,43% 100%,28% 100%,28% 86%,14% 86%,14% 71%,0 71%)}#giantList p.ok i{display:block}
#giantList div{margin:calc(var(--u,2px)*5) 0 0 calc(var(--u,2px)*3);color:#cbb294}
#giantDark{position:fixed;inset:0;pointer-events:none;background:#0b0705;opacity:0}`;
  document.head.appendChild(css);
  const list=document.createElement('aside');list.id='giantList';list.innerHTML=C.LIST.map((q,i)=>`<p><b>${i+1}</b>${q.name}<i></i></p>`).join('')+'<div><kbd>E</kbd> next <kbd>Q</kbd> back <kbd>3</kbd> at once <kbd>P</kbd> watch</div><div><kbd>X</kbd> rope: throw it, step off, swing with him</div>';/* BOTS */document.body.appendChild(list);
  const dark=document.createElement('div');dark.id='giantDark';document.body.insertBefore(dark,document.querySelector('main'));
  const rows=[...list.querySelectorAll('p')],hint=document.getElementById('climbHint');let drawn='',shade=-1,good=null;
  function draw(){
    const s=C.i+'|'+C.ok.map(Number).join('')+C.walking;if(s!==drawn){drawn=s;rows.forEach((e,i)=>{e.className=(C.ok[i]?'ok ':'')+(i===C.i?'on':'');});list.classList.toggle('off',C.walking);screenHud.have('bomb',C.walking);screenHud.have('rope',true);/* SWING: a rope everywhere */level.spiked=thorns.visible=C.walking&&!level.thornless/* BEETLE, FALL */;}
    if(C.line!==level.hints[0])level.hints[0]=C.line;if(good!==C.good)hint.classList.toggle('good',good=C.good);
    const d=Math.round(G.dark*20)/20;if(d!==shade)dark.style.opacity=shade=d;
  }

  // ---------- keys ----------
  function key(code){
    if(code==='KeyG'||code==='Item:'){say(C.soon()?'climbTick':'click');return 'eat';}
    if(code==='KeyQ'){if(C.back())say('climbTick');return 'eat';}
    if(code==='KeyE'&&C.walking&&!(room.sticks&&room.sticks.state.sticks.length)&&C.go()){say('climbTick');return 'eat';}// LIFT: on from his walk too, while no rope hangs anywhere
    if(!C.walking){
      if(code==='KeyE'){C.go();say('climbTick');return 'eat';}
      // (Practice needs no bombs; T: back on its ledge. SWING: but a rope.)
      if(code==='KeyB'){say('click');return 'eat';}
      if(code==='KeyT'||code==='BracketLeft'||code==='BracketRight'){C.place=true;return 'eat';}
    }
    if(code==='Minus'){const r=room.key(code);C.ok.fill(false);C.to(0);return r;}
    return room.key(code);
  }

  // ---------- each step ----------
  // last: the move that was told of; far: s until the thud of his foot, 150 m below, has come up to you.
  let last=null,ok=0,wind=0,landed=0,far=0;
  function body(dt){G.body(dt);return room.body(dt);}
  // (SWING: on a rope he moves away from under you as well: level.ride.)
  function hold(dt){room.hold(dt);}
  // Dust off the edges of his ledges near you.
  function dust(){for(const q of level.LEDGES)if(hypot(q.x-p.x,q.y-p.y-1.5,q.z-p.z)<8)for(let i=0;i<5;i++)out.crumble([q.x*1.06,q.y+.05,q.z*1.06],3,{wide:.9,v:.3,kind:'dust',size:1.3});}
  // Small stones come loose on the rock over you.
  function trickle(n,k=1){for(let i=0;i<n;i++){const f=Math.atan2(p.x,-p.z)/giantLeg.deg+(random()-.5)*34,w=level.wallAt(f,min(45,p.y+2.5+random()*4));out.crumble([w.x+w.n[0]*.1,w.y,w.z+w.n[2]*.1],2,{wide:.25,v:.5*k,size:k});if(rock.fx&&random()<.4)rock.fx.dust(w,{x:w.n[0],z:w.n[2]},2);}}
  // From which side it is heard: to: a way [x,y,z].
  const side=to=>to[0]*cos(p.yaw)-to[2]*sin(p.yaw);
  const BEFORE={up:'rise',down:'sink'},AS={up:'lift',down:'drop'};
  function update(dt){
    const q=M.tell(),S=M.S,h=room.climb.state.carry,dragged=!!h&&h.drags,v=hypot(...S.v);
    // He strains, and goes: each way has its own voice, from the side he goes to.
    if(q&&(!last||last.q!==q.q)){last={q:q.q,name:q.name,on:false};say('giant',BEFORE[q.name]||'creak',1,-.85*side(q.to));trickle(4,.8);}
    if(q&&q.on&&!last.on){last.on=true;say('giant',AS[q.name]||'sweep',1,-.6*side(q.to));J.jolt=max(J.jolt,1.2);trickle(q.name==='down'?2:8,1.3);dust();}
    J.hum+=((q?q.on?.7:q.near:0)-J.hum)*(1-exp(-dt*8));
    // How the view gives way: a little before, all of it as he starts, some of it as long as he moves.
    const k=!q?0:q.on?max(min(1,hypot(...S.drag)/26),.42*min(1,v/6)):.42*q.near;for(let i=0;i<3;i++)J.lean[i]+=((q?q.to[i]*k:0)-J.lean[i])*(1-exp(-dt*(q&&q.on?12:5)));
    // His foot comes down: he shakes at once, the dust runs out far below, and then you hear it.
    if(S.landed!==landed){landed=S.landed;J.jolt=max(J.jolt,1.7);out.lands(1);far=.3;trickle(10,1.3);dust();}
    if(far>0&&(far-=dt)<=0)say('giant','land',1);
    const e=out.step(dt,M);if(e.thud){say('giant','thud',.55);J.jolt=max(J.jolt,.35);}if(e.birds)say('giant','wings',1);
    // A move ends with a dull thud. (Not the soft way back; down has its own.)
    if(J.fast>4&&v<.3&&last&&last.name){if(last.name!=='down'){say('giant','thud',.6);J.jolt=max(J.jolt,.4);}last.name='';}J.fast=v<.3?0:max(J.fast||0,v);
    if(dragged&&(J.grit-=dt)<=0){J.grit=.11;say('giant','drag',min(1,.35+hypot(h.u,h.w)*.13));}
    J.jolt*=exp(-dt*4.6);
    wind+=(min(1,v/12)-wind)*(1-exp(-dt*5));
    const n=C.ok.filter(Boolean).length+C.part*.5;if(n>ok)say('climbPeak');ok=n;
    walls.update(dt);room.update(dt);draw();gone+=dt;
  }

  // ---------- each frame ----------
  let clock=0,then=performance.now(),gone=0;const gauge=giantGauge(),flesh=carryBody(),clear=carryEye(),soft=carrySoft();
  function view(camera){
    const now=performance.now(),dt=min(.1,(now-then)/1000);then=now;clock+=dt;room.view(camera);
    // The view gives way to the pull: up: it presses you down, your eyes sink and dip; down: they are lifted; along: they are thrown over, and roll; off the wall: it
    // goes away from you; on: it comes close. And the shaking of a very large thing: slow and wide, not a rattle.
    const [x,y,z]=room.sticks.swinging?swingRules.STILL.drag:J.lean,c=cos(p.yaw),s=sin(p.yaw),over=x*c-z*s,ahead=-x*s-z*c,k=J.jolt*(room.sticks.swinging?.25:1)/* SWING */,t=clock*31,m=J.hum*.0035,a=ahead>0?.17:.12;
    camera.position.x+=(c*over*.19-s*ahead*a)+sin(t)*k*.022+sin(clock*61)*m;camera.position.y+=y*(y<0?.24:.2)+sin(t*1.27+1)*k*.03+sin(clock*73+1)*m;camera.position.z+=(-s*over*.19-c*ahead*a)+sin(t*.83+2)*k*.022;
    camera.rotation.z-=over*.095-sin(t*.71)*k*.008;camera.rotation.x+=y*(y<0?.12:.09)-ahead*.03+sin(t*.93+1)*k*.007;
    {const s=room.climb.state,l=s.hands.filter(h=>h.st==='stuck'),n=s.n||l[0]&&l[0].n,g=n?null:level.normal(p.x,p.y+1,p.z);const on=!room.sticks.swinging,none=swingRules.STILL;/* SWING: on a rope all of you goes */flesh.step(dt,{blow:(on?M.S:none).blow,heave:on?M.S.heave:0,feet:p.ground&&s.mode==='free'||s.footed,held:l.some(h=>h.deep),n:n||{x:g[0],z:g[2]}});flesh.on(camera,p.yaw);flesh.arms(room.arms);}
    {const s=room.climb.state,v=room.climb.active?s.v:{x:p.vx,y:p.vy,z:p.vz};soft.step(camera.position,[p.x,p.y,p.z],[v.x,v.y,v.z],gone);gone=0;}clear.step(camera.position,level.rock,dt);// (carry.js: carrySoft, carryEye)
    // (The picks stay in their holes, however far the view has given way.)
    room.arms.pose(room.climb.state,camera);
    out.view(camera,M);walls.view();
    {const q=C.sign(),S=M.S;
      gauge.draw(dt,{sign:q,word:carryCourse.WORD[q.name]||'',y:S.at[1],ahead:out.foot2[2]-S.at[2],y2:out.foot2[1],lean:S.at[0]-out.stood,f:Math.atan2(p.x,-p.z)});}
    say('giantAir',C.M&&(the()?the().active:true)?.12+.88*wind:0,wind);
  }
  return Object.assign(Object.create(room),{giant:G,course:C,jolt:J,list,key,body,hold,update,view,drag:G.free,halt(){room.halt();say('giantAir',0);}});
}
// What the room teaches (teach.js): its page opens by itself the first time.
function giantTeach(p,fight,level,room){
  // (No card: the room has its own one line. Tab shows the page.)
  return teachRoom(p,fight,level,room,()=>({near:{giant:()=>false},past:()=>[]}));
}
