'use strict';
// HIS HIP (?level=wheel, "His hip"): the climb on his machines, high over the clouds at sunset, while he walks: a chain, a rod, the great wheel, the door (wheel-rules.js; the play: wheel-play.js; what is seen: wheel-art.js, wheel-sky.js; heard: wheel-sound.js).
// wheelLevel: the place, pure but for buildScene; wheelRoom: its play in the game.
function wheelLevel(){
  const {abs,min,max,hypot,PI}=Math,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],R=wheelRules,machine=wheelShape(),rock=wheelRock(),W=wheelShape,D=rock.DOOR;rock.field;
  const F=(x,y,z)=>{const a=rock.at(x,y,z);return a<=0?a:min(a,machine.F(x,y,z));},kit=caveKit(F,{top:90,bottom:-60}),M=kit.movement;
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  // Where one rests: the ledge one begins on, the one beside the chain, the planks on the sleeve, [between two teeth: wheel-play.js], the planks over the wheel. wide: it counts so far round it (m).
  const deck=W.along(-10.2,.1,W.DECK),at=(x,z,y,yaw,pitch,wide)=>({x,z,y:kit.floorAt(x,z,y+.6,.6),yaw,pitch,wide}),to=(x,z,a,c)=>Math.atan2(-(a-x),-(c-z));
  const LEDGES=[at(33.6,30.6,0,to(33.6,30.6,14,8),.42,9),at(33.3,30.4,17.6,to(33.3,30.4,31,20),.2,4.4),at(deck[0],deck[2],W.DECK,to(deck[0],deck[2],7,20),.02,8.5),at(5,20,30,PI/2,0,3),at(.4,6,W.ROOF,to(.4,6,2,30),.02,34)];
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'wheel',revolver:true,title:'HIS HIP',goal:'Climb his machines to the door',note:'Test room: a chain, a rod and the great wheel in the giant\'s hip. He walks: each step turns the wheel, and it carries you up.',
    live:false,bloomLuma:true,kit:[],noCrystals:true,egg:null,start:LEDGES[0],sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    LAND:999,TOP:90,LEDGES,LEANS:-.3,DOOR:D,machine,stone:rock.at,crag:rock,normal,rock:F,F,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>{const a=rock.at(q.x,q.y,q.z);machine.part(q.x,q.y,q.z);return {kind:a<machine.S.near+.01||machine.holds(q.x,q.y,q.z,n)?'stone':'bronze',tile:-1,lean:n.y<-.3};},
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(-60,kit.floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The first is the room's one line (wheelRoom); the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:()=>-1,
    demo:(scene,p,fight)=>teachRoom(p,fight,level,wheelRoom(scene,p,fight,level),()=>({near:{wheel:()=>false},past:()=>[]})),
    get map(){if(!tex){tex=stoneNoise(grain);tex.anisotropy=8;}return tex;},
    buildScene:(scene,shared,renderer)=>buildWheelScene(scene,shared,renderer,level),
  };
  return level;
}

// ---------- the play (game.js: body, hold, drag, mouse, key, look, view, update, halt) ----------
// The climbing room's; this adds how his machines and his step take you along (wheelPlay), the small picture of his legs (giant-gauge.js), time and falls at the edge, one line, and all that lets you see, hear and feel it in time.
function wheelRoom(scene,p,fight,level){
  const {min,max,exp,abs,sin,cos,hypot,random,floor}=Math,R=wheelRules,W=wheelShape,X=level.machine,CARRY=carryCourse,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},out=level.outside;let room=null,G=null;
  if(typeof audio!=='undefined'){if(typeof wheelSound!=='undefined')wheelSound.ready();if(typeof giantSound!=='undefined')giantSound.ready();}
  // jolt: the view shakes; lean: which way it leans (the way you are pulled); hum: how hard it trembles where you are.
  const J={jolt:0,lean:[0,0,0],hum:0,grit:0},SOFT=.7;
  level.moves={drag:()=>G.drag,share:d=>G.share(d),on(e,d){
      G.on(e,d);if(e==='launch')return;
      if(e==='bump'){say('ropeBump',min(1,d.v/2.4));J.jolt=max(J.jolt,.9);}else{say('pickSlip');say('climbOut');J.jolt=max(J.jolt,1);}},
    scratch(d){if(random()<.4&&room.fx)room.fx.chips(d.to,d.n,1,{speed:1.8});}};
  room=climbRoom(scene,p,fight,level);const {climb}=room,S=climb.state;
  G=wheelPlay(p,{level,climb:()=>climb,put(q){climb.reset();if(room.fx)room.fx.clear();Object.assign(p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:q.pitch,vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,ropeFling:false,skid:false,sliding:false,crouch:false,boost:0,kick:0,landed:0});},thrown(){say('pickSlip');J.jolt=max(J.jolt,1);}});
  // A pick on iron sounds of iron, and rust flies. (What it leaves in the rock, pick-marks.js, stays where it is: not on what moves, nor on iron.)
  if(room.fx){const fx=room.fx,mark=fx.mark,scratch=fx.scratch,iron=q=>{const w=G.partAt(q.x,q.y,q.z,.3);return w==='rock'?'':w;};
    fx.mark=(e,d)=>{const w=d&&d.at?iron(d.at):'';if(!w)return mark(e,d);if(e==='bite'||e==='chip'||e==='bounce'){const wood=w==='still'&&X.S.piece&&X.S.piece.mat==='wood';if(e==='bite'&&!wood)say('iron','grip',.8);out.puff([d.at.x+(d.n.x||0)*.05,d.at.y,d.at.z+(d.n.z||0)*.05],e==='bite'?9:5,{kind:'rust',wide:.05,v:1,out:[(d.n.x||0)*1.2,.6,(d.n.z||0)*1.2]});}};
    fx.scratch=(i,a,b,n)=>{if(!iron(b))scratch(i,a,b,n);};}

  // ---------- the screen ----------
  document.body.classList.add('giant-room');
  const css=document.createElement('style');
  css.textContent=`/* The letters of the cards (teach.js), thin, in whole letter pixels (--u), as in the other rooms. */
.level-wheel #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*36);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.level-wheel #climbHint kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#hipTell{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*3) calc(var(--u,2px)*14) calc(var(--u,2px)*4) calc(var(--u,2px)*7);pointer-events:none;white-space:nowrap;background:linear-gradient(90deg,#0b0705a8,#0b070580 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#d9c7ab;opacity:0}
.play #hipTell{opacity:1}body.reading #hipTell{opacity:0}#hipTell b{font-weight:400;color:#fff3e0;margin-right:calc(var(--u,2px)*8)}
#hipDark{position:fixed;inset:0;pointer-events:none;background:#0b0705;opacity:0}`;
  document.head.appendChild(css);
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},tell=div('hipTell'),dark=div('hipDark'),gauge=giantGauge();let shown='',shade=-1;
  const nav=document.querySelector('nav.climb');if(nav){for(const q of [...nav.children])if(/Ledge down|Last ledge|Empty stamina/.test(q.textContent))q.remove();nav.insertAdjacentHTML('afterbegin','<span><kbd>T</kbd> Your last rest</span><span><kbd>[</kbd><kbd>]</kbd> The rest before, the next one</span>');}
  // One line, few words: what to do here, what comes.
  let aboard=0,hung=0;
  function line(){
    if(G.fade)return '';if(G.done)return 'You are through';
    const w=G.part,near=R.coming(G.t),wheel=near.find(q=>q.name==='wheel'),b=R.bridge(G.t),h=p.y-W.ROOF;
    if(h>-.3&&p.x<3&&p.ground&&!G.done)return p.z<12?'To the light':'';
    if(w==='wheel'){if(h>-2.2&&p.z<9)return 'Off the wheel, onto the planks behind it';if(wheel)return wheel.wait>0?'It will turn: hold on':'';return aboard<7?'Brown iron holds your picks, green does not':'';}
    if(G.rest===0&&!hung)return 'Climb the chain: your picks hook into it';
    if(w==='still'&&p.ground&&abs(p.y-W.DECK)<.6)return b.out&&b.left>1.5?'Now: over the rod':'His step brings the rod out: wait for it';
    if(w==='rod'&&!b.out&&p.ground)return 'Hold on to the post';
    return '';
  }
  function screen(){
    const m=floor(G.time/60),s=floor(G.time%60),q=`<b>${m}:${s<10?'0':''}${s}</b>falls ${G.falls}`;if(q!==shown)tell.innerHTML=shown=q;
    const l=line();if(l!==level.hints[0])level.hints[0]=l;const d=Math.round(G.dark*20)/20;if(d!==shade)dark.style.opacity=shade=d;
  }

  // ---------- keys ----------
  function key(code){
    if(code==='KeyT'){G.back();return 'eat';}
    if(code==='Minus'){G.restart();aboard=hung=0;return 'eat';}
    if(code==='BracketLeft'||code==='BracketRight'){G.go(G.rest+(code==='BracketLeft'?-1:1));say('climbTick');return 'eat';}
    // (The edge that glowed has just gone past you: then this is no jump off the wheel.)
    if(code==='Space'&&climb.active&&S.ledge&&S.mode!=='mantle'&&!climb.ledge())return 'eat';
    return room.key(code);
  }

  // ---------- each step ----------
  // How loud something at q is for you (0..1), and from which side.
  const loud=(q,far)=>{const d=hypot(q[0]-p.x,q[1]-p.y-1.5,q[2]-p.z);return .22+.78/(1+(d/far)**2);},side=q=>{const x=q[0]-p.x,z=q[2]-p.z,l=hypot(x,z)||1;return (x*cos(p.yaw)-z*sin(p.yaw))/l;},from=to=>to[0]*cos(p.yaw)-to[2]*sin(p.yaw);
  const CLAW=[5,47,-24],HUB=R.AXLE,MOUTH=()=>W.along(1+X.S.out,0,W.DECK);
  let last=null,told='',swing=0,creak=3,wind=0,landed=0,far=0;
  function body(dt){G.body(dt);return room.body(dt);}
  function update(dt){
    const M=G.M,q=M.tell(),v=hypot(...M.S.v),t=G.t,{s}=R.when(t),on=G.part;
    // His step: as in the giant's room, a little less.
    if(q&&(!last||last.q!==q.q)){last={q:q.q,name:q.name,on:false};say('giant',{up:'rise',down:'sink'}[q.name]||'creak',.6,-.85*from(q.to));}
    if(q&&q.on&&!last.on){last.on=true;say('giant',{up:'lift',down:'drop'}[q.name]||'sweep',.55,-.6*from(q.to));J.jolt=max(J.jolt,.8);if(on==='chain')say('iron','chain',.7);}
    if(M.S.landed!==landed){landed=M.S.landed;J.jolt=max(J.jolt,1.2);far=.5;}if(far>0&&(far-=dt)<=0)say('giant','land',.55);
    // The machines: before they go, as they go, as they stop.
    for(const c of R.coming(t)){const k=c.name+floor((t+c.wait)/R.AT.all*3)+(c.wait>0?'?':'!');if(told.includes(k))continue;told=(told+' '+k).slice(-90);
      if(c.name==='wheel')say('iron',c.wait>0?'groan':'turn',(on==='wheel'?1:.75)*loud(on==='wheel'?[p.x+1,p.y+1,p.z]:HUB,30),side(HUB)*.6);
      else if(c.wait>0)say('iron','tick',.9*loud(MOUTH(),16),side(MOUTH()));else say('iron',c.name,loud(MOUTH(),20),side(MOUTH()));}
    if(s>=R.OUT.at+R.OUT.T-.12&&s-dt<R.OUT.at+R.OUT.T-.12||s>=R.IN.at+R.IN.T-.1&&s-dt<R.IN.at+R.IN.T-.1){say('iron','stop',loud(MOUTH(),20),side(MOUTH()));if(on==='rod')J.jolt=max(J.jolt,.7);}
    for(const e of out.step(dt,G)){if(e==='clack'){const k=loud(CLAW,34);say('iron','clack',on==='wheel'?max(.75,k):k,side(CLAW)*.7);J.jolt=max(J.jolt,on==='wheel'?1.3:.5*k);}if(e==='birds')say('giant','wings',.8*loud(CLAW,26));}
    if((creak-=dt)<=0){creak=2.5+random()*5;const w=on==='chain'?'chain':'tick';say('iron',w,(on==='chain'?.35:.4)*(.6+.4*random()),random()*1.4-.7);}
    const w=R.coming(t).find(q=>q.name==='wheel'),hum=on==='wheel'&&w?(w.wait>0?.75*w.near:.55):on==='rod'?R.coming(t).some(q=>q.name!=='wheel')?.5:0:0;J.hum+=((hum+(q?q.on?.35:.4*q.near:0))-J.hum)*(1-exp(-dt*8));
    const k=!q?0:q.on?max(min(1,hypot(...M.S.drag)/26),.42*min(1,v/6)):.42*q.near;for(let i=0;i<3;i++)J.lean[i]+=((q?q.to[i]*k*SOFT:0)-J.lean[i])*(1-exp(-dt*(q&&q.on?12:5)));
    const h=S.carry;if(h&&!h.keys&&(J.grit-=dt)<=0){J.grit=.11;say('giant','drag',min(.8,.3+hypot(h.u,h.w)*.13));}
    J.jolt*=exp(-dt*4.6);wind+=(min(1,v/9)-wind)*(1-exp(-dt*5));aboard=on==='wheel'?aboard+dt:aboard;if(on==='chain')hung=1;
    room.update(dt);screen();
  }

  // ---------- each frame ----------
  let clock=0,then=performance.now();
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);
    // As on his leg (giant-room.js): the view gives way to the pull; the shaking of a very large thing: slow and wide.
    const [x,y,z]=J.lean,c=cos(p.yaw),s=sin(p.yaw),over=x*c-z*s,ahead=-x*s-z*c,k=J.jolt,t=clock*31,m=J.hum*.0035,a=ahead>0?.17:.32,e=camera.position;
    e.x+=(c*over*.19-s*ahead*a)+sin(t)*k*.020+sin(clock*61)*m;e.y+=y*(y<0?.24:.2)+sin(t*1.27+1)*k*.026+sin(clock*73+1)*m;e.z+=(-s*over*.19-c*ahead*a)+sin(t*.83+2)*k*.020;
    camera.rotation.z-=over*.095-sin(t*.71)*k*.007;camera.rotation.x+=y*(y<0?.12:.09)-ahead*.03+sin(t*.93+1)*k*.006;
    {const d=level.rock(e.x,e.y,e.z);if(d<.2){const g=level.normal(e.x,e.y,e.z,.1);e.x+=g[0]*(.2-d);e.y+=g[1]*(.2-d);e.z+=g[2]*(.2-d);}}
    room.arms.pose(S,camera);out.view(camera,dt,G);
    const q=G.sign(),f=G.feet(),l=S.hands.find(h=>h.st==='stuck'),n=S.n||l&&l.n||{x:1,z:0};gauge.draw(dt,{sign:q,word:CARRY.WORD[q.name]||'',y:f.y,ahead:f.ahead,y2:f.y2,lean:0,f:Math.atan2(n.x,-n.z)});
    say('giantAir',.10+.45*wind,wind*.8);
  }
  return Object.assign(Object.create(room),{play:G,jolt:J,key,body,update,view,drag:G.free,go:i=>G.go(i),get tell(){return tell.textContent;},halt(){room.halt();say('giantAir',0);}});
}
