'use strict';
// A ROOM FOR ONE OF HIS PARTS (?level=part-NAME; CONTRACT.md): the mechanism: NAME.js; its forms and the rock: kit-shape.js; how it takes you along: kit-play.js; what is seen: kit-art.js, kit-looks.js, kit-sky.js; heard: kit-sound.js.
// partLevel(name): the place, pure but for buildScene; partRoom: its play in the game.
function partLevel(name=LEVEL.slice(5)){
  const {abs,min,max,hypot}=Math,room=partRooms[name],KEYS=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];if(!room)throw new Error('src/parts/'+name+'.js does not set partRooms.'+name);
  let say=()=>{};const X=partShape(room,(...a)=>say(...a)),rock=partRock(room);rock.field;X.start();
  // F: what is in a body's way; all of it, the ropes too: what a pick meets.
  const F=(x,y,z)=>{const a=rock.at(x,y,z);return a<=0?a:X.F(x,y,z,a,true);},all=(x,y,z)=>{const a=rock.at(x,y,z);return a<=0?a:X.F(x,y,z,a);},top=rock.W.y1+30,o={top,bottom:rock.box.y0-14},kit=caveKit(F,o),picks=caveKit(all,o),M=kit.movement;
  // Straight down from (x,top,z), not lower than least: the first floor one can stand on, or -Infinity. (Climb.js looks for edges with it: many times, so nothing in vain.)
  kit.over=(x,z,top,least)=>{let y=top,d=F(x,y,z);if(d<=0)return -Infinity;while(d>.002){const s=max(.004,d*.75);y-=s;if(y<least)return -Infinity;const e=F(x,y,z);if(e<=0){y+=s*-e/(d-e);break;}d=e;}return kit.grad(x,y,z)[1]>=kit.WALK?y:-Infinity;};
  function normal(x,y,z,e=.1){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  // A thin thing (a rope, a bar) is held from any side: its way out is towards you.
  function rayHit(ray,out={}){
    picks.rayHit(ray,out);if(!(out.dist<3))return out;const a=ray.origin,b=ray.direction,t=out.dist,w=X.whose(a.x+b.x*t,a.y+b.y*t,a.z+b.z*t,.12);if(!w||!w.f.thin||!w.f.hold)return out;
    let x=-b.x,z=-b.z,l=hypot(x,z);if(l<.05)return out;x/=l;z/=l;const q=X.axis(w),e=hypot(...q)||1,u=q[0]/e,v=q[2]/e,h=u*u+v*v;if(h>.3){const k=(x*u+z*v)/h,c=x-u*k,d=z-v*k,m=hypot(c,d);if(m>.35){x=c/m;z=d/m;}}out.nx=x;out.ny=0;out.nz=z;return out;
  }
  // ---------- pushed aside, but not in one leap ----------
  // Where something is suddenly in his way (an edge that comes past his knees), he is out of it in a few steps, not in one: `soft` metres in all in a step beyond his own way (kit-play.js sets it anew in each; whatever moves him aside takes from it).
  // From x0,z0 he wants to x1,z1 and would come to out: that much of it as is left.
  function few(x0,z0,x1,z1,out){
    const a=out.x-x0,b=out.z-z0,d=hypot(a,b),off=hypot(out.x-x1,out.z-z1),own=hypot(x1-x0,z1-z0);if(off<1e-4)return out;const most=own+level.soft,k=d>most?most/d:1;out.x=x0+a*k;out.z=z0+b*k;level.soft=max(0,level.soft-max(0,d*k-own));return out;
  }
  function move(p,x,z,probing,out){
    if(level.gliding){out.x=p.x;out.z=p.z;return out;}M.move(p,x,z,probing,out);return few(p.x,p.z,x,z,out);
  }
  // (The same for who hangs: climb.js moves him with this.)
  const space={...kit,soft:()=>level.soft,slideCircle(x0,z0,x1,z1,y,h,out){kit.slideCircle(x0,z0,x1,z1,y,h,out);return few(x0,z0,x1,z1,out);}};
  function settle(p,ox,oy,oz){
    if(level.gliding)return;const h=kit.height(p);if(!kit.insideBody(p.x,p.y,p.z,h,p.slim||kit.FOOT))return M.settle(p,ox,oy,oz);p.slim=0;
    const d=kit.pushOut(p.x,p.z,p.y+kit.STEP,p.y+h,kit.R),x=kit.pos[0],z=kit.pos[1];
    if(d<.7&&!kit.insideBody(x,p.y,z,h)){const k=min(1,level.soft/(d||1));p.x+=(x-p.x)*k;p.z+=(z-p.z)*k;level.soft=max(0,level.soft-d*k);}
    // (His own step brought him in: back. Else it has come to him: kit-play.js, aside.)
    else if(!kit.insideBody(ox,oy,oz,h)){p.x=ox;p.y=oy;p.z=oz;}
  }
  const holds=(x,y,z)=>{const d=rock.at(x,y,z),w=X.whose(x,y,z,.3);return w&&X.S.near<d+.02?w.f.hold:!rock.slick(x,y,z);};
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'part-'+name,revolver:true,title:room.title||name,goal:room.goal||'',note:'A part of the giant, alone in a test room. Nothing hurts you here.',part_:room,
    live:false,bloomLuma:true,kit:[],noCrystals:true,egg:null,start:{x:0,y:0,z:1,yaw:0,pitch:0},sight:9000,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space,
    LAND:999,TOP:top,LEDGES:[],LEANS:-.3,room,X,stone:rock.at,crag:rock,normal,rock:F,F,holds,centre:()=>[0,0],
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],
    surface:(q,n)=>({kind:holds(q.x,q.y,q.z)?'stone':'bronze',tile:-1,lean:n.y<-.3}),
    mayEdge:(x,y,z)=>{const w=X.whose(x,y-.05,z,.3,true);return !w||w.f.edge&&kit.grad(x,y+.03,z)[1]>.88;},
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:picks.rayDistance,rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(rock.box.y0,kit.floorAt(x,z,1)),walkable:()=>false,
    move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle,soft:.06,gliding:false,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The first is the room's one line (partRoom); the last five are the arms' (climbRoom).
    hints:['','Left arm at full reach: click '+KEYS[0]+' to let go','Right arm at full reach: click '+KEYS[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+KEYS[0]+' pickaxe back','<kbd>F</kbd> shoot · '+KEYS[1]+' pickaxe back'],
    part:()=>0,ledgeAt:()=>-1,hears(f){say=f;},
    demo:(scene,p,fight)=>partRoom(scene,p,fight,level),
    get map(){if(!tex){tex=stoneNoise(grain);tex.anisotropy=8;}return tex;},
    buildScene:(scene,shared,renderer)=>buildPartScene(scene,shared,renderer,level),
  };
  // (Where one begins, before the play is there to say it.)
  if(room.foes)level.foes=room.foes(X);// CAROUSEL: what one shoots at in it
  const q=(room.rests||[])[0];if(q){const [x,y,z]=q.on?X.world(q.on,[q.x,q.y,q.z]):[q.x,q.y,q.z],f=kit.floorAt(x,z,y+.5,.3);level.start={x,y:f>y-1.2?f:y,z,yaw:q.yaw||0,pitch:q.pitch||0};}level.LEDGES=[level.start];
  return level;
}

// ---------- the play (game.js: body, hold, drag, mouse, key, look, view, update, halt) ----------
// The climbing room's; this adds the mechanism (partPlay), time and falls at the edge, one line, and all that lets you see, hear and feel it.
function partRoom(scene,p,fight,level){
  const {min,max,exp,abs,sin,cos,hypot,random,floor,ceil}=Math,X=level.X,part=level.room,out=level.outside,play=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};let room=null,G=null;
  const sound=typeof partSound!=='undefined'?partSound(p):null;if(typeof audio!=='undefined'&&typeof wheelSound!=='undefined')wheelSound.ready();
  // jolt: the view shakes; lean: which way it leans (his walk).
  const J={jolt:0,lean:[0,0,0]};
  level.moves={drag:part.walks?()=>G.drag:undefined,share:d=>G.share(d),tires:c=>G.tires(c),front:()=>G.front(),on(e,d){G.on(e,d);if(e==='launch')return;if(e==='bump'){play('ropeBump',min(1,d.v/2.4));J.jolt=max(J.jolt,.9);}else{play('pickSlip');J.jolt=max(J.jolt,1);}},
    scratch(d){if(random()<.4&&room.fx)room.fx.chips(d.to,d.n,1,{speed:1.8});}};
  room=climbRoom(scene,p,fight,level);const {climb}=room,S=climb.state;
  const heard=(name,v=1,how)=>{if(!sound)return;const h=Array.isArray(how)||typeof how==='string'?{at:how}:how||{};let at=h.at;if(typeof at==='string'){const b=X.by[at];at=b?b.T:null;}sound.say(name,v,at,h);};
  G=partPlay(p,{level,X,room:part,climb:()=>climb,
    put(q){climb.reset();if(room.fx)room.fx.clear();Object.assign(p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:q.pitch,vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,ropeFling:false,skid:false,sliding:false,crouch:false,boost:0,kick:0,landed:0});},
    tell(e,d){
      if(e==='thrown'){play('climbLaunch',min(1,d.v/12));J.jolt=max(J.jolt,min(1.2,d.v/10));}
      if(e==='pushed'||e==='freed'){play('ropeBump',.8);J.jolt=max(J.jolt,.9);}
      if(e==='loose'||e==='knock'){play(e==='knock'?'climbBounce':'climbOut');J.jolt=max(J.jolt,.6);if(room.fx)room.fx.chips(d.at,{x:d.n.x,y:0,z:d.n.z},e==='knock'?10:4,{speed:1.6});if(e==='knock')fight.spark(new THREE.Vector3(d.at.x+d.n.x*.05,d.at.y,d.at.z+d.n.z*.05),'rock',14);}
      if(e==='rest'&&d.i>0)play('climbTick');if(e==='done'){play('climbTick');if(sound)sound.say('bell',.35,null,{pitch:1.5});}
    }});
  level.hears(heard);X.M.dust=(at,n=10)=>{const f=room.fx;if(!f||!at.every(Number.isFinite))return;const q={x:at[0],y:at[1],z:at[2]},o={x:0,z:0};n=min(40,n);f.chips(q,o,n,{speed:.9,life:1.5,size:.035});f.dust(q,o,ceil(n/2),{size:.16,life:1.6});};
  out.puff=(at,n)=>{const f=room.fx,q={x:at[0],y:at[1],z:at[2]};if(f)f.chips(q,{x:0,z:1},n,{speed:1.5,life:.6,size:.014,tint:[.34,.17,.08]});};
  // A pick on iron sounds of iron. (What it leaves in the rock, pick-marks.js, stays where it is: not on what moves, nor on iron.)
  if(room.fx){const fx=room.fx,mark=fx.mark,scratch=fx.scratch,on=q=>{const w=X.whose(q.x,q.y,q.z,.3);return w&&X.S.near<level.stone(q.x,q.y,q.z)+.02?w:null;};
    fx.mark=(e,d)=>{const w=d&&d.at?on(d.at):null;if(!w)return mark(e,d);if(e==='bite'&&['rust','plate','steel','gold'].includes(w.f.kind))play('iron','grip',.8);if(e==='bite'||e==='chip'||e==='bounce')if(out.puff)out.puff([d.at.x+(d.n.x||0)*.05,d.at.y,d.at.z+(d.n.z||0)*.05],5,{small:true});};
    fx.scratch=(i,a,b,n)=>{if(!on(b))scratch(i,a,b,n);};}

  // ---------- the screen ----------
  const css=document.createElement('style');
  css.textContent=`body.climbing-room.part-room #climbHint{top:auto;bottom:calc(var(--bars) + var(--u,2px)*36);padding:calc(var(--u,2px)*4) calc(var(--u,2px)*10);border-radius:0;background:#0b0705b8;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;letter-spacing:0;color:#f6ead6;text-shadow:none}
.part-room #climbHint kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);min-width:0;margin:0 calc(var(--u,2px)*2);padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;background:none;color:#fff3e0;font:inherit;line-height:calc(var(--u,2px)*12);text-align:center;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}
#partTell{position:fixed;left:0;top:calc(var(--u,2px)*6);padding:calc(var(--u,2px)*3) calc(var(--u,2px)*14) calc(var(--u,2px)*4) calc(var(--u,2px)*7);pointer-events:none;white-space:nowrap;background:linear-gradient(90deg,#0b0705a8,#0b070580 70%,#0b070500);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#d9c7ab;opacity:0}
.play #partTell{opacity:1}#partTell b{font-weight:400;color:#fff3e0;margin-right:calc(var(--u,2px)*8)}
#partDark{position:fixed;inset:0;pointer-events:none;background:#0b0705;opacity:0}`;
  document.head.appendChild(css);document.body.classList.add('part-room');
  const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},tell=div('partTell'),dark=div('partDark'),gauge=part.walks&&typeof giantGauge!=='undefined'?giantGauge():null;let shown='',shade=-1,moved=0;if(gauge)document.body.classList.add('giant-room');
  const nav=document.querySelector('nav.climb');if(nav){for(const q of [...nav.children])if(/Ledge down|Last ledge|Empty stamina/.test(q.textContent))q.remove();nav.insertAdjacentHTML('afterbegin','<span><kbd>T</kbd> Your last rest</span><span><kbd>[</kbd><kbd>]</kbd> The rest before, the next one</span>');}
  // One line, few words. (part.line(M, you): its own, for now.)
  function line(){if(G.fade)return '';if(G.done)return 'You made it · <kbd>-</kbd> once more';const l=part.line&&part.line(X.M,G.you);if(l)return l;return moved<7?part.hint||part.goal||'':'';}
  function screen(){
    const m=floor(G.time/60),s=floor(G.time%60),q=`<b>${m}:${s<10?'0':''}${s}</b>falls ${G.falls}`;if(q!==shown)tell.innerHTML=shown=q;
    const l=line();if(l!==level.hints[0])level.hints[0]=l;const d=Math.round(G.dark*20)/20;if(d!==shade)dark.style.opacity=shade=d;
  }

  // ---------- keys ----------
  function key(code){
    if(code==='KeyT'){G.back();return 'eat';}
    if(code==='Minus'){G.restart();moved=0;return 'eat';}
    if(code==='BracketLeft'||code==='BracketRight'){G.go(G.rest+(code==='BracketLeft'?-1:1));play('climbTick');return 'eat';}
    // (The edge that glowed has just gone past you: then this is no jump.)
    if(code==='Space'&&climb.active&&S.ledge&&S.mode!=='mantle'&&!climb.ledge())return 'eat';
    return room.key(code);
  }

  // ---------- each step ----------
  let last=null,landed=0;
  function body(dt){G.body(dt);return room.body(dt);}
  function update(dt){
    const M=G.M;if(hypot(p.vx,p.vz)>.5||climb.active)moved+=dt;
    if(M){
      const q=M.tell(),from=to=>to[0]*cos(p.yaw)-to[2]*sin(p.yaw);
      if(q&&(!last||last.q!==q.q)){last={q:q.q,on:false};play('giant',{up:'rise',down:'sink'}[q.name]||'creak',.6,-.85*from(q.to));}
      if(q&&q.on&&!last.on){last.on=true;play('giant',{up:'lift',down:'drop'}[q.name]||'sweep',.55,-.6*from(q.to));J.jolt=max(J.jolt,.8);}
      if(M.S.landed!==landed){landed=M.S.landed;J.jolt=max(J.jolt,1.2);play('giant','land',.55);}
      const v=hypot(...M.S.v),k=!q?0:q.on?max(min(1,hypot(...M.S.drag)/26),.42*min(1,v/6)):.42*q.near;for(let i=0;i<3;i++)J.lean[i]+=((q?q.to[i]*k*.7:0)-J.lean[i])*(1-exp(-dt*(q&&q.on?12:5)));
    }
    J.jolt*=exp(-dt*4.6);if(sound)sound.step(dt);room.update(dt);screen();
  }

  // ---------- each frame ----------
  let clock=0,then=performance.now();const old=new THREE.Vector3();
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);
    // (On his walk the view gives way to the pull; shaking: slow and wide.)
    const [x,y,z]=J.lean,c=cos(p.yaw),s=sin(p.yaw),over=x*c-z*s,ahead=-x*s-z*c,k=J.jolt,t=clock*31,m=G.shake*.012,a=ahead>0?.17:.32,e=camera.position;
    e.x+=(c*over*.19-s*ahead*a)+sin(t)*k*.020+sin(clock*61)*m;e.y+=y*(y<0?.24:.2)+sin(t*1.27+1)*k*.026+sin(clock*73+1)*m;e.z+=(-s*over*.19-c*ahead*a)+sin(t*.83+2)*k*.020;
    camera.rotation.z-=over*.095-sin(t*.71)*k*.007;camera.rotation.x+=y*(y<0?.12:.09)-ahead*.03+sin(t*.93+1)*k*.006;
    {const f=X.M.far;if(f&&(f[0]||f[1])){e.x+=f[0]*.42;e.z+=f[1]*.42;camera.rotation.z-=(f[0]*c-f[1]*s)*.13;camera.rotation.x+=(f[0]*s+f[1]*c)*.05;}}// CAROUSEL: what turns draws him outwards: the arms grow long, the view leans
    {const d=level.F(e.x,e.y,e.z);if(d<.12){const g=level.normal(e.x,e.y,e.z,.08);e.x+=g[0]*(.12-d);e.y+=g[1]*(.12-d);e.z+=g[2]*(.12-d);}}
    room.arms.pose(S,camera);out.view(camera,dt,G);
    if(gauge){const q=G.M.tell(),l=S.hands.find(h=>h.st==='stuck'),n=S.n||l&&l.n||{x:0,z:1};gauge.draw(dt,{sign:{name:q?q.name:'',near:q?q.near:0,on:!!q&&q.on,to:q?q.to:null,left:1},word:carryCourse.WORD[q?q.name:'']||'',y:0,ahead:0,y2:0,lean:0,f:Math.atan2(n.x,-n.z)});}
    play('giantAir',.10+(G.M?.4*min(1,hypot(...G.M.S.v)/9):0),.2);
  }
  return Object.assign(Object.create(room),{play:G,X,jolt:J,key,body,update,view,drag:G.free,go:i=>G.go(i),get tell(){return tell.textContent;},halt(){room.halt();play('giantAir',0);if(sound)sound.halt();}});
}
