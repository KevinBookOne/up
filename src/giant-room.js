'use strict';
// THE PLAY ON THE GIANT'S LEG (giant-leg.js), game.js: body, hold, drag, mouse, key, look, view, update, halt. The climbing room's, with bombs and rope sticks
// on his walk; this adds how he moves and what that does to you (carryPlay, carry.js), the list of what there is to feel, the one line that says what
// comes, and all that lets you see, hear and feel it in time. giantRoom: that; giantTeach: its page.
function giantRoom(scene,p,fight,level){
  const {min,max,exp,abs,sin,cos,hypot,random}=Math,R=carryRules,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},the=()=>typeof game!=='undefined'?game:null,keys=()=>the()&&the().keys;
  if(typeof giantSound!=='undefined'&&typeof audio!=='undefined')giantSound.ready();
  // rock: the climbing room under the bombs and ropes: its chips and dust, its shaking.
  let room=null,rock=null;const G=carryPlay(p,{level,climb:()=>room.climb,keys,put:i=>{if(room.sticks)room.sticks.drop();if(health.dead||!C.walking)health.reset();room.go(i);},thrown(){say('pickSlip');J.jolt=max(J.jolt,1);out.crumble([p.x,p.y+.2,p.z],8,{wide:.4});}}),C=G.course,M=G.M,out=level.outside,at=new THREE.Vector3();
  // jolt: the view shakes; lean: which way it leans (the way you are pulled); hum: how hard he trembles.
  const J={jolt:0,lean:[0,0,0],hum:0,grit:0};
  level.moves={drag:()=>G.drag,share:G.share,on(e,d){
      G.on(e,d);if(e==='launch')return;
      if(e==='bump'){say('ropeBump',min(1,d.v/2.4));J.jolt=max(J.jolt,.9);if(rock.fx)for(const h of room.climb.state.hands)if(h.st==='stuck')rock.fx.dust(h.at,h.n,5);}
      else{say('pickSlip');say('climbOut');J.jolt=max(J.jolt,1);out.crumble([p.x,p.y+1.6,p.z],14,{wide:.5});}},
    // The picks plough through the stone.
    scratch(d){if(random()<.5){rock.fx.chips(d.to,d.n,2,{speed:1.8});if(random()<.4)rock.fx.dust(d.to,d.n,1);}if(random()<.22)fight.spark(at.set(d.to.x+d.n.x*.05,d.to.y,d.to.z+d.n.z*.05),'rock',2);if(random()<.12)out.crumble([d.to.x+d.n.x*.08,d.to.y,d.to.z+d.n.z*.08],1,{wide:.05});}};
  // The walls that stab (spikes.js), on his walk only: these do take your health; without any you are back where you last rested, with all of it. A fall costs none.
  const health=level.health=bodyHealth({on(e){if(e==='dead')G.die();}}),thorns=new THREE.Group();scene.add(thorns);
  // Bombs (bombRoom): here they blow no rock away.
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],B=level.hints.length-5;level.hints.splice(B,0,...K.flatMap(k=>[k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': throw it']),'Get clear! The blast throws you, but does not hurt you');
  Object.assign(level,{hint:0,WAVE:0,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],base:(...a)=>rock=climbRoom(...a)});
  // The room's one line: what comes, or what you have just felt.
  level.part=()=>level.hint>0&&level.hint<6?B+level.hint-1:0;level.urgent=()=>!C.walking||!!C.line;
  room=ropeStickRoom(scene,p,fight,level,bombRoom);
  const walls=level.stabs=spikeWalls(thorns,p,fight,level,{fx:rock.fx,jolt:k=>{rock.shake.k=max(rock.shake.k,k);}}),stab=walls.on;walls.on=(e,d)=>{stab(e,d);if(e==='stabbed')health.hurt(spikeRules.HURT,'spikes');};
  const nav=document.querySelector('nav.climb');
  if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> Next thing to feel</span><span><kbd>Q</kbd> The one before</span><span><kbd>3</kbd> or <kbd>G</kbd> He moves at once</span>');

  // ---------- the list, the line, the dark ----------
  document.body.classList.add('giant-room');
  const css=document.createElement('style');
  css.textContent=`/* The letters of the cards (teach.js), thin, in whole letter pixels (--u). */
body.giant-room #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*36);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
body.giant-room #climbHint.good{color:#ffd08a}
body.giant-room :is(#climbHint,#giantList) kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;white-space:nowrap;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#giantList{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*9) calc(var(--u,2px)*7) calc(var(--u,2px)*6);pointer-events:none;background:linear-gradient(90deg,#0b0705b0,#0b070590 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*12) Thin,Arial,sans-serif;color:#d9c7ab;opacity:0;transition:opacity .4s}
.play #giantList{opacity:1}.play #giantList.off,body.reading #giantList{opacity:0}
#giantList p{position:relative;margin:0;padding:0 calc(var(--u,2px)*16) 0 calc(var(--u,2px)*20);white-space:nowrap;opacity:.72}#giantList p b{position:absolute;left:0;width:calc(var(--u,2px)*14);text-align:right;font-weight:400;color:#b99c7c}
#giantList p.ok{opacity:.9}#giantList p.on{opacity:1;color:#fff3e0;background:linear-gradient(90deg,#b98a5e55,#b98a5e00)}#giantList p.on b{color:#ffd08a}
#giantList p i{display:none;position:absolute;right:0;top:calc(var(--u,2px)*3);left:auto;border:0;box-shadow:none;transform:none;width:calc(var(--u,2px)*9);height:calc(var(--u,2px)*7);background:#ffd08a;clip-path:polygon(0 43%,14% 43%,14% 57%,28% 57%,28% 71%,43% 71%,43% 57%,57% 57%,57% 43%,71% 43%,71% 28%,86% 28%,86% 0,100% 0,100% 28%,86% 43%,86% 57%,71% 57%,71% 71%,57% 71%,57% 86%,43% 86%,43% 100%,28% 100%,28% 86%,14% 86%,14% 71%,0 71%)}#giantList p.ok i{display:block}
#giantList div{margin:calc(var(--u,2px)*5) 0 0 calc(var(--u,2px)*3);color:#cbb294}
#giantDark{position:fixed;inset:0;pointer-events:none;background:#0b0705;opacity:0}`;
  document.head.appendChild(css);
  const list=document.createElement('aside');list.id='giantList';list.innerHTML=C.LIST.map((q,i)=>`<p><b>${i+1}</b>${q.name}<i></i></p>`).join('')+'<div><kbd>E</kbd> next <kbd>Q</kbd> back <kbd>3</kbd> at once</div>';document.body.appendChild(list);
  const dark=document.createElement('div');dark.id='giantDark';document.body.insertBefore(dark,document.querySelector('main'));
  const rows=[...list.querySelectorAll('p')],hint=document.getElementById('climbHint');let drawn='',shade=-1,good=null;
  function draw(){
    const s=C.i+'|'+C.ok.map(Number).join('')+C.walking;if(s!==drawn){drawn=s;rows.forEach((e,i)=>{e.className=(C.ok[i]?'ok ':'')+(i===C.i?'on':'');});list.classList.toggle('off',C.walking);for(const id of ['bomb','rope'])screenHud.have(id,C.walking);level.spiked=thorns.visible=C.walking;}
    if(C.line!==level.hints[0])level.hints[0]=C.line;if(good!==C.good)hint.classList.toggle('good',good=C.good);
    const d=Math.round(G.dark*20)/20;if(d!==shade)dark.style.opacity=shade=d;
  }

  // ---------- keys ----------
  function key(code){
    if(code==='KeyG'||code==='Item:'){say(C.soon()?'climbTick':'click');return 'eat';}
    if(code==='KeyQ'){if(C.back())say('climbTick');return 'eat';}
    if(!C.walking){
      if(code==='KeyE'){C.go();say('climbTick');return 'eat';}
      // (Practice needs no bombs and no ropes; T: back on its ledge.)
      if(code==='KeyB'||code==='KeyX'){say('click');return 'eat';}
      if(code==='KeyT'||code==='BracketLeft'||code==='BracketRight'){C.place=true;return 'eat';}
    }
    if(code==='Minus'){const r=room.key(code);C.ok.fill(false);C.to(0);return r;}
    return room.key(code);
  }

  // ---------- each step ----------
  // last: the jolt told of; mark: which of its sounds have been.
  let last=null,ok=0,wind=0;
  function body(dt){G.body(dt);return room.body(dt);}
  // (On a rope he moves away from under you as well.)
  function hold(dt){if(room.sticks&&room.sticks.swinging){const d=G.drag;p.vx+=d[0]*dt;p.vy+=d[1]*dt;p.vz+=d[2]*dt;}room.hold(dt);}
  // Where small stones come loose: on the rock over you.
  function trickle(n,k=1){for(let i=0;i<n;i++){const f=Math.atan2(p.x,-p.z)/giantLeg.deg+(random()-.5)*34,w=level.wallAt(f,min(45,p.y+2.5+random()*4));out.crumble([w.x+w.n[0]*.1,w.y,w.z+w.n[2]*.1],2,{wide:.25,v:.5*k,size:k});if(rock.fx&&random()<.4)rock.fx.dust(w,{x:w.n[0],z:w.n[2]},2);}}
  function update(dt){
    const j=M.jolts(.05)[0],d=G.drag,near=j&&j.wait<j.warn&&j.wait>0,on=j&&j.wait<=0,h=room.climb.state.carry,dragged=!!h&&!h.keys;
    if(near&&(!last||last.q!==j.q||last.name!==j.name)){
      last=j;j.torn=false;if(j.name==='land')J.hush=1;else{say('giant','groan',1);trickle(5,.8);}
    }
    if(on&&last&&!last.torn){last.torn=true;J.hush=0;const f=j.name==='land';say('giant',f?'land':'tear',1);J.jolt=max(J.jolt,f?1.5:1.2);trickle(f?12:8,1.3);if(f)out.lands(1);}
    // He trembles before he moves; the view leans a little the way you will be pulled, more as it pulls.
    J.hum+=((near&&j.name!=='land'?1:on?.7:0)-J.hum)*(1-exp(-dt*8));
    const l=j?hypot(...j.dv)||1:1,to=near?.42:on?1:0;for(let i=0;i<3;i++)J.lean[i]+=((j&&to?-j.dv[i]/l*to:0)-J.lean[i])*(1-exp(-dt*(on?13:6)));
    if(out.step(dt,M,J.hum)){say('giant','thud',.55);J.jolt=max(J.jolt,.35);}
    if(near&&random()<dt*9)trickle(1,.7);
    // A move ends with a dull thud. (Not the soft way back.)
    const v=hypot(...M.S.v);if(J.fast>4&&v<.3&&last&&last.name!=='land'&&last.torn){say('giant','thud',.7);J.jolt=max(J.jolt,.45);last={...last,name:''};}J.fast=v<.3?0:max(J.fast||0,v);
    if(dragged&&(J.grit-=dt)<=0){J.grit=.11;say('giant','drag',min(1,.35+hypot(h.u,h.w)*.13));}
    J.jolt*=exp(-dt*4.6);
    wind+=((J.hush?0:min(1,v/12))-wind)*(1-exp(-dt*(J.hush?14:5)));
    const n=C.ok.filter(Boolean).length+C.part*.5;if(n>ok)say('climbPeak');ok=n;
    walls.update(dt);room.update(dt);draw();
  }

  // ---------- each frame ----------
  let clock=0,then=performance.now();
  function view(camera){
    const now=performance.now(),dt=min(.1,(now-then)/1000);then=now;clock+=dt;room.view(camera);
    // Down and to the side of the pull, a little; the shaking of a very large thing: slow and wide, not a rattle.
    const [x,y,z]=J.lean,c=cos(p.yaw),s=sin(p.yaw),side=x*c-z*s,ahead=-x*s-z*c,k=J.jolt,t=clock*31,m=J.hum*.0035;
    camera.position.x+=x*.09+sin(t)*k*.022+sin(clock*61)*m;camera.position.y+=y*.1+sin(t*1.27+1)*k*.03+sin(clock*73+1)*m;camera.position.z+=z*.09+sin(t*.83+2)*k*.022;
    camera.rotation.z-=side*.045-sin(t*.71)*k*.008;camera.rotation.x+=(y*.035-ahead*.02)+sin(t*.93+1)*k*.007;
    out.view(camera,M);walls.view();say('giantAir',C.M&&(the()?the().active:true)?.12+.88*wind:0,wind);
  }
  return Object.assign(Object.create(room),{giant:G,course:C,jolt:J,list,key,body,hold,update,view,drag:G.free,halt(){room.halt();say('giantAir',0);}});
}
// What the room teaches (teach.js): its page opens by itself the first time.
function giantTeach(p,fight,level,room){
  // (No card: the room has its own one line. Tab shows the page.)
  return teachRoom(p,fight,level,room,()=>({near:{giant:()=>false},past:()=>[]}));
}
