'use strict';
// THE BIG OLD BIRD in play (game.js: body, hold, key, look, update, view, halt), on top of ANY room that has the rope stick: bigBird(level, routes, o) -> the room with it. Its rules: bird.js.
// routes: as bird.js: plan. o: {scene, p, fight, room; frame(part) -> 16 numbers (left out: all is one); tellAt(r, t): bird.js; back(camp, r): you fell on the way: stand there again ({part, at, yaw, pitch}; left out: at once); on(what, d): 'take', 'land' (you have let go before the next wall), 'gift', ..;
//   calm(): it does not come now; ready(r): false: the rock you come down on is not there yet; see(r, t): {at or way, w}: what there is to see on the way (your frame); near(): {d, part}: how near something large goes by, or none; paint, scenes, mats: bigBirdMesh's (left out: the level's own look)}.
// room.bird: {B: the rules, S, flies: it has you, state, list, reset(), turn(m): your frame has turned}: the same names as ringPlay's, so that a level asks both in one way.
function bigBird(level,routes,o){
  const {scene,p,fight,room}=o,R=bigBirdRules,{min,max,abs,hypot,exp,sin,cos,atan2,asin,sqrt,PI}=Math,ID=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],frame=o.frame||(()=>ID),say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},K=level.space,the=()=>typeof game!=='undefined'?game:null,keys=()=>(o.keys?o.keys():the()&&the().keys)||new Set();
  const pouch=room.sticks,climb=room.climb,up=[0,1,0],told=(e,d)=>{if(o.on)o.on(e,d);};
  const B=R.make({routes,frame,up:()=>up,tellAt:o.tellAt||null,freeAt:o.freeAt||null,on:event}),S=B.S;
  // drop: you fall on the way: s of it (-1: no). watch: you have let go near rock: {r, y: under this one has fallen}. dark: s until you stand again. camp: where that is. idle: s since you moved the mouse. gust: what goes by pushes you.
  const U={drop:-1,watch:null,dark:-1,camp:null,idle:9,look:[0,0],gust:0,seen:0,said:0,wait:0,shake:0,clock:0,own:0,rides:0,line:'',push:[0,0,0]},mv={x:0,z:0},sound=typeof bigBirdSound==='undefined'?null:bigBirdSound(level);
  const inv=(m,v)=>{const x=v[0]-m[12],y=v[1]-m[13],z=v[2]-m[14];return [m[0]*x+m[1]*y+m[2]*z,m[4]*x+m[5]*y+m[6]*z,m[8]*x+m[9]*y+m[10]*z];},put=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i]),way=(m,v)=>[0,1,2].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]);
  function event(e,d){
    if(sound)sound.event(e,d,S);told(e,d);
    if(e==='stone'){U.shake=.4;say('ropeBump',.8);if(room.chips||room.fx)(room.chips||room.fx).dust({x:p.x,y:p.y+.4,z:p.z},{x:0,y:1,z:0},5);}
    if(e==='gift'){say('climbPeak');if(climb)climb.state.stam=climbRules.FULL;/* (On him they count: one more, as if mined: giant-crystals.js.) */const c=level.crystalsCount&&typeof game!=='undefined'&&game&&game.crystal;if(c){c.state.stock++;c.state.gotFlash=1;}}
    if(e==='call'||e==='again'&&S.rider)B.cry(1.1);
  }
  // The route that begins where you stand (or hang).
  function here(){
    if(o.calm&&o.calm()||flies()||U.watch)return -1;const m=p.ground||climb&&climb.active;if(!m&&S.st!=='round')return -1;
    for(const [i,r] of routes.entries()){if(r.open&&!r.open())continue;const q=r.from,a=put(frame(q.part),q.at);if(hypot(p.x-a[0],p.z-a[2])<(q.near||26)&&abs(p.y-a[1])<12)return i;}return -1;
  }
  const flies=()=>!!S.rider||U.drop>=0,out=()=>S.t-R.JOIN;

  // ---------- the rope stick asks (rope-stick.js: tow) ----------
  const tow=level.tow={
    hit:(a,u,l,t)=>B.hit(a,u,l,t),
    caught(s,r){
      const h=[p.x,p.y+R.HAND,p.z],q=B.rs[S.route].r,m=frame(q.from.part),f=q.from,e=p.ground?inv(m,[p.x,p.y,p.z]):[f.at[0]-f.n[0]*(f.on||0),f.at[1]+.05,f.at[2]-f.n[1]*(f.on||0)];U.camp={part:f.part,at:e,yaw:p.yaw,pitch:0};/* (off the wall: at the top of it) */
      p.ground=false;fight.trigger(false);U.rides++;U.drop=-1;U.watch=null;U.push.fill(0);B.take(h,[p.vx,p.vy,p.vz]);U.idle=0;U.own=s;tie(s);
      r.m=S.rider.m;r.len=S.rider.full;
    },
    hold(dt,r){step(dt);if(S.rider)hang(r,dt);},
    get rides(){return !!S.rider;},get airy(){return airy();},
    // Not before you hang still; and not into rock that is not there yet.
    may:()=>!!S.rider&&!S.rider.lift&&!(S.st==='land'&&o.ready&&!o.ready(B.rs[S.route].r)),
    lands:()=>S.st==='land'&&S.t>-4&&S.t<3.5&&tow.may(),
    off(why){
      if(U.quiet||!S.rider)return;
      const q=B.rs[S.route].r,fast=S.speed,d=B.letGo(),near=d&&S.landed||out()<1.6,v=d.vel;
      if(why!=='pick'&&why!=='ledge')Object.assign(p,{vx:v[0],vy:v[1]+(S.landed?0:why==='jump'?1.5:0),vz:v[2],ground:false,fling:true,ropeFling:true,jumpWait:0,swung:false});
      if(S.landed){told('land',{r:q,ok:d.ok,why});watch(q.to,q);}else if(near)watch(q.from,q);else if(why!=='swap'||climb&&!climb.active)U.drop=0;
      U.idle=0;
    },
    // Its rope goes with the ring as long as that is there.
    carry(s){if(S.st==='away'||S.size<.02)return false;tie(s);return true;},
  };
  function watch(q,r){const m=frame(q.part);U.watch={q,y:q.at[1]-15,r,t:0};}
  // The stick in the ring: it lies across it, its rope on its tail.
  function tie(s){const A=S.axes,h=stickRules.LENGTH/2,x=S.hook[0],y=S.hook[1]+.03,z=S.hook[2],d=s.d;const w=[A[0]*.25+A[6]*.12,.10,A[2]*.25+A[8]*.12],l=hypot(...w);d.x=-w[0]/l;d.y=-w[1]/l;d.z=-w[2]/l;s.at.x=x;s.at.y=y;s.at.z=z;s.tail.x=x-d.x*h*.55;s.tail.y=y-d.y*h*.55-.06;s.tail.z=z-d.z*h*.55;}

  // ---------- you under it ----------
  // On him (o.open), once off: nothing of him is near for the whole way. What F tells there is no rock (and nothing at all for a step, as your frame changes): the game's own last word on it (settle) must not push you then.
  const airy=()=>!!o.open&&!!S.rider&&S.st==='fly'&&out()>1.6;
  if(o.open&&level.settle){const old=level.settle;level.settle=function(...a){if(!airy())return old.apply(this,a);};}
  // Your feet hang under your hands, upright as it is upright for you (as your frame turns, you turn softly).
  function hang(r,dt){
    const q=S.rider,h=S.hands,y=h[1]-1.05*up[1]-.9,P=U.push;let x=h[0]-1.05*up[0],z=h[2]-1.05*up[2],f=y,ground=false;
    // As it lifts you, you go its way: rock in it pushes you aside, softly, and that fades softly: never to and fro.
    if(q.lift||P[0]||P[1]||P[2]){const k=exp(-dt*3.2),l=hypot(...P)*k;for(let i=0;i<3;i++)P[i]=l>.002?P[i]*k:0;x+=P[0];f+=P[1];z+=P[2];}
    // Rock: along it, not through it; down on it: you stand.
    // (o.open: on him: once off, nothing of him is near for the whole way, and his rock is not made there: what F says then is no rock.)
    if(!airy()&&level.F(x,f+.9,z)<4.5){const x0=x,f0=f,z0=z;
      // As it lifts you along rock: you keep a little off it, softly: (nearer than .4 m the game itself puts you out to .6 m, at once).
      // (Only as much as it lies beside you: the floor under you is no wall.)
      if(q.lift){const F=level.F,m=f+.9,d=F(x,m,z);if(d<1.3){const e=.12,n=[F(x+e,m,z)-F(x-e,m,z),F(x,m+e,z)-F(x,m-e,z),F(x,m,z+e)-F(x,m,z-e)],l=hypot(...n)||1,b=hypot(n[0],n[2])/l,v=dt*9*(1.3-d)*R.soft(q.t/.4)*R.ease(.35,.9,b)/l;x+=n[0]*v;z+=n[2]*v;P[0]+=n[0]*v;P[2]+=n[2]*v;}}
      // Swinging in, the wall takes you softly: the nearer it is, the slower you come (your legs).
      if(!q.lift&&S.st==='land'){const F=level.F,m=f+.9,d=F(x,m,z);if(d<1.8){const e=.12,n=[F(x+e,m,z)-F(x-e,m,z),F(x,m+e,z)-F(x,m-e,z),F(x,m,z+e)-F(x,m,z-e)],l=hypot(...n);if(l>.05&&n[1]<.6*l){const v=-(q.v[0]*n[0]+q.v[1]*n[1]+q.v[2]*n[2])/l,w=v-3.4*(d-.78);if(w>0){const a=min(w,dt*34)/l;for(let i=0;i<3;i++)q.v[i]+=n[i]*a;}}}}
      K.slideCircle(p.x,p.z,x,z,f,1.8,mv);let hit=false;if(mv.hit&&hypot(mv.x-x,mv.z-z)>1e-6){const n=[mv.nx,0,mv.nz],into=q.v[0]*n[0]+q.v[2]*n[2]+S.vel[0]*n[0]+S.vel[2]*n[2];if(into<0&&!q.lift){q.v[0]-=n[0]*into*1.15;q.v[2]-=n[2]*into*1.15;}if(!q.lift){q.r[0]+=mv.x-x;q.r[2]+=mv.z-z;}if(into<-1.5&&U.bump<=0){U.bump=.3;say('ropeBump',min(1,-into/9));}x=mv.x;z=mv.z;hit=true;}
      const g=K.floorAt(x,z,max(p.y,f));if(f<=g){if(!q.lift)q.r[1]+=g-f;f=q.lift&&g-f<.4?f+(g-f)*(1-exp(-dt*16)):g;/* (a step in the ledge: your feet go up it softly) */if(q.v[1]+S.vel[1]<0)q.v[1]=-S.vel[1]*.0;hit=true;if(!q.lift&&S.st==='land')ground=true;}
      // (Over some tenths of a second; only where the rock is very near, at once.)
      if(hit&&q.lift){const k=level.F(x0,f0+.9,z0)<.22?1:1-exp(-dt*4.5);x=x0+(x-x0)*k;z=z0+(z-z0)*k;P[0]+=x-x0;P[1]+=f-f0;P[2]+=z-z0;}else if(hit){h[0]=S.hook[0]+q.r[0];h[1]=S.hook[1]+q.r[1];h[2]=S.hook[2]+q.r[2];q.len=min(R.FULL+1,max(q.len,hypot(...q.r)));}
    }
    U.bump=(U.bump||0)-dt;const c=min(1,9/(S.speed||1));p.x=x;p.y=f;p.z=z;p.vx=q.v[0]+S.vel[0]*c;p.vy=q.v[1]+S.vel[1]*c;p.vz=q.v[2]+S.vel[2]*c;p.ground=false;r.len=q.len;tie(r.s);
    if(ground){pouch.letGo('stand');p.ground=true;p.vy=0;p.fling=p.ropeFling=false;p.skid=true;}
  }
  const E={near:-1,eye:null,keys:{climb:0,push:null}};
  function step(dt){
    const k=keys(),on=(...c)=>c.some(q=>k.has(q))?1:0,c=ropeRules.ropeKeys({w:on('KeyW'),a:on('KeyA'),s:on('KeyS'),d:on('KeyD'),shift:on('ShiftLeft','ShiftRight'),ctrl:on('ControlLeft','ControlRight'),c:on('KeyC')},true);
    E.near=here();E.eye=[p.x,p.y+(p.eye||1.68),p.z];E.keys.climb=c.climb;E.keys.push=ropeRules.pushDir(c.fwd,c.right,p.yaw);
    // What goes by, large, takes the air along: it pushes you away from it.
    if(S.rider&&!S.rider.lift&&o.near){U.gust-=dt;const q=o.near();if(q&&q.d<170&&q.fast>40&&S.st==='fly'){const a=min(5,(170-q.d)/170*q.fast*.035);S.rider.v[0]+=q.way[0]*a*dt;S.rider.v[2]+=q.way[2]*a*dt;if(U.gust<=0){U.gust=6;event('gust',q);}}}
    const g=exp(-dt*2.4);up[0]*=g;up[2]*=g;up[1]=1+(up[1]-1)*g;{const l=hypot(...up);for(let i=0;i<3;i++)up[i]/=l;}
    B.step(dt,E);
  }

  // ---------- falling on the way: into the dark, and at the last camp again ----------
  const FALL=1.5,DARK=.45;let veil=null;
  function fall(dt){
    U.drop+=dt;p.vy-=20.5*dt;p.vy=max(p.vy,-55);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.ground=false;if(U.drop>FALL&&U.dark<0){U.dark=0;say('climbTick');}
  }
  function back(){
    const c=U.camp,r=B.rs[S.route].r;U.drop=-1;U.watch=null;U.dark=-1;U.light=1;B.reset(2.2);told('back',c);if(!c)return;
    if(o.back)o.back(c,r);else{const a=put(frame(c.part),c.at);Object.assign(p,{x:a[0],y:a[1]+.02,z:a[2],yaw:c.yaw,pitch:.1,vx:0,vy:0,vz:0,ground:true,fling:false,ropeFling:false,skid:false,sliding:false,boost:0,landed:0,grace:.1});}
  }
  const body=dt=>{
    if(U.drop>=0){fight.trigger(false);return true;}const b=room.body(dt);
    if(S.rider)return true;return b;};
  function hold(dt){if(U.drop>=0){step(dt);return fall(dt);}room.hold(dt);}
  function update(dt){
    U.clock+=dt;U.idle+=dt;if(!flies())step(dt);if(S.rider||U.drop>=0)glance(dt);
    {const f=!!pouch.state.fly;if(U.flew&&!f&&!S.rider&&S.st==='round'&&abs(S.t)<4)S.missed++;U.flew=f;}
    if(U.watch){const w=U.watch,m=frame(w.q.part);w.t+=dt;if(p.ground||climb&&climb.active){U.watch=null;event('stand',{r:w.r});}else if(inv(m,[p.x,p.y,p.z])[1]<w.y&&U.dark<0){if(o.fell&&o.fell(w.r,w.q))U.watch=null;else{U.dark=0;say('climbTick');}}}
    if(U.dark>=0&&(U.dark+=dt)>DARK)back();
    room.update(dt);hints();
  }

  // ---------- the view: yours; left alone for a while it turns to what there is to see ----------
  const IDLE=3.2,SLOW=.42;
  function glance(dt){
    if(!S.rider||S.rider.lift&&S.rider.t<1.1)return;const w=out(),r=B.rs[S.route].r;let d=null,soon=IDLE;
    if(S.st==='land'||w>S.plan.T-6){const a=put(frame(r.to.part),r.to.at);d=[a[0]-p.x,a[1]+1.5-p.y-1.7,a[2]-p.z];soon=1.4;}
    else{const q=o.see&&o.see(r,w),v=S.to,l=q&&(q.way||[q.at[0]-p.x,q.at[1]-p.y,q.at[2]-p.z]),n=l?hypot(...l):1;d=[v[0],v[1]*.5-.10,v[2]];if(l)d=d.map((x,i)=>x*(1-q.w)+l[i]/n*q.w);}
    const k=R.ease(soon,soon+1.6,U.idle),y=atan2(-d[0],-d[2]),t=asin(max(-1,min(1,d[1]/(hypot(...d)||1))));let e=y-p.yaw;e-=2*PI*Math.round(e/(2*PI));const a=k*max(-SLOW,min(SLOW,e*.7)),b=k*max(-SLOW*.7,min(SLOW*.7,(t-p.pitch)*.7)),z=1-exp(-dt*3);
    U.look[0]+=(a-U.look[0])*z;U.look[1]+=(b-U.look[1])*z;p.yaw+=U.look[0]*dt;p.pitch=max(-1.5,min(1.5,p.pitch+U.look[1]*dt));
  }
  function look(dx,dy){if(abs(dx)+abs(dy)>0){U.idle=0;U.look[0]*=.5;U.look[1]*=.5;}if(room.look)room.look(dx,dy);}

  // ---------- one line of words ----------
  const slot=level.hints.length-5,part=level.part,KEY=k=>`<kbd>${k}</kbd>`,WASD=KEY('W')+KEY('A')+KEY('S')+KEY('D');level.hints.splice(slot,0,'');
  function hints(){
    let s='';const w=out(),q=S.rider,hand=pouch.state.hand;
    if(q){
      const t=S.things.find(t=>!t.done&&t.t-w>(t.kind==='gift'?.15:-.3)&&t.t-w<3.4);
      if(U.dark>=0||q.lift)s='';else if(S.st==='fly'){if(t){const A=S.axes,e=(S.hands[0]-t.at[0])*A[0]+(S.hands[2]-t.at[2])*A[2],c=(-sin(p.yaw)*S.to[0]-cos(p.yaw)*S.to[2])>-.2,left=c?'A':'D',right=c?'D':'A';/* (it keeps to the side it told, unless you are well over on the other) */if(!t.told||t.told*e<-1.1)t.told=e<0?-1:1;const is=t.told<0?left:right,not=t.told>0?left:right;s=t.kind==='gift'?abs(e)>1&&t.near>6?'A crystal: swing over to it '+KEY(is):'A crystal: right before you':abs(e)<t.r+2.2?'A stone: swing aside, hold '+KEY(not):'';}else if(w<11&&w>.5)s=WASD+' swing · '+KEY('Shift')+' up · '+KEY('Ctrl')+' down · look round';}
      else if(S.st==='land'){const k=S.t<3.2&&S.t>-3&&B.drop().ok&&tow.may();if(k)U.now=.22;s=(U.now=(U.now||0)-1/120)>0?'Now! Let go: '+KEY('Space'):S.t>3&&S.t<8?'It flies one more round':'It brakes before the wall: '+KEY('W')+' swing in, then '+KEY('Space');}
      if(w>S.plan.T-7&&S.st==='fly')s='The next wall: soon you let go '+KEY('Space');
    }else if(S.st==='round'&&S.in>1&&!U.watch)s=away()?'A bird comes: go nearer to the edge':hand>=0?KEY(hand?'RMB':'LMB')+' throw through its ring as it comes by · green: it holds':pouch.state.fly?'':'A bird comes: '+KEY('X')+' rope stick in hand';else if(U.watch&&S.landed)s='Down on the ledge · or a click: your pick in the wall';
    if(s!==U.line){U.line=s;level.hints[slot]=s;}
  }
  // How far you are from where it passes; from farther than that no stick flies as far as its ring (rope-stick.js: REACH).
  function away(){const f=B.rs[S.route].r.from,a=put(frame(f.part),f.at),h=f.up-R.KEEL-1.7,l=stickRules.REACH-.6;return hypot(p.x-a[0],p.z-a[2])>sqrt(max(0,l*l-h*h))-f.out;}
  level.part=q=>U.line?slot:S.rider||U.drop>=0?0:part(q);

  // ---------- keys ----------
  const PASS=/^(KeyT|Minus|BracketLeft|BracketRight|Item:next|Item:before)$/;
  function reset(){U.drop=U.dark=-1;U.watch=null;B.reset(1.5);}
  function key(code){if(PASS.test(code)&&(flies()||U.watch||S.st!=='away')){const r=pouch.state.rope;U.quiet=true;if(r&&r.s.tow)pouch.drop();U.quiet=false;reset();}if(U.drop>=0&&!PASS.test(code)&&code!=='KeyM')return 'eat';return room.key(code);}
  const mouse=(b,down)=>U.drop>=0&&down?true:room.mouse(b,down);

  // ---------- each picture ----------
  const art=typeof document!=='undefined'&&o.art!==false&&typeof bigBirdMesh!=='undefined'?bigBirdArt(scene,level,{...o,others:max(0,...routes.map(r=>r.others?r.others.n:0))}):null;let then=performance.now();
  if(typeof document!=='undefined'&&o.page!==false){veil=document.createElement('div');veil.id='birdVeil';veil.style.cssText='position:fixed;inset:0;background:#0b0705;opacity:0;pointer-events:none';document.body.insertBefore(veil,document.querySelector('main'));}
  let shown='0';
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;room.view(camera);
    U.shake*=exp(-dt*6);if(U.shake>.01){const q=U.clock*47;camera.rotation.z+=sin(q)*.012*U.shake;camera.position.y+=sin(q*1.3)*.03*U.shake;}
    U.light=max(0,(U.light||0)-dt*2.2);const v=(U.dark>=0?min(1,U.dark/DARK*1.2):U.light).toFixed(2);if(veil&&v!==shown)veil.style.opacity=shown=v;
    if(art)art.view(camera,B,dt,flock());if(sound)sound.step(dt,B,camera,p);
  }
  // Told in another frame: all of it, and which way is up for you. (You hang where the rope says, in this very picture: see B.turn.)
  function turn(m){
    B.turn(m);const T=R.turned(m),q=way(T,up),h=way(T,U.push);for(let i=0;i<3;i++){up[i]=q[i];U.push[i]=h[i];}
    if(S.rider){const h=S.hands,P=U.push;p.x=h[0]-1.05*up[0]+P[0];p.y=h[1]-1.05*up[1]-.9+P[1];p.z=h[2]-1.05*up[2]+P[2];}
  }
  // As ringPlay's (journey.js, journey-clear.js, journey-auto.js, birds.js ask it).
  // The others: round the first place with some that is not far.
  function flock(){for(const r of routes){const q=r.others,f=r.from;if(!q||r.open&&!r.open()&&!S.rider)continue;const m=frame(f.part),c=[0,1,2].map(i=>f.at[i]+(i===1?q.at[1]:f.s[i/2]*q.at[0]+f.n[i/2]*q.at[2])),d=put(m,c);if(hypot(d[0]-p.x,d[1]-p.y,d[2]-p.z)<900)return {n:q.n,wide:q.wide,at:v=>put(m,[c[0]+v[0],c[1]+v[1],c[2]+v[2]]),way:v=>[0,1,2].map(i=>m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2])};}return null;}
  const told1=(r,i)=>({i,q:{name:r.name,step:r.step,frame:r.frame,goal:r.goal,at:()=>put(frame(r.from.part),r.from.at),to(){const a=put(frame(r.to.part),r.to.at);return {x:a[0],y:a[1],z:a[2]};}}}),list=routes.map(told1),add=r=>{B.add(r);list.push(told1(r,list.length));};/* FRAME: add: a way that opens later */
  const state={get st(){return S.rider?'fly':U.drop>=0?'fly':'none';},get t(){return !S.rider?0:S.st==='land'?S.plan.T-.01:max(0,min(S.plan.T-.01,out()-2.2));},get fly(){return S.plan;},get now(){return S.rider||U.drop>=0?list[S.route]:null;},get rides(){return U.rides;}};
  const bird={add/* FRAME */,B,S,U,up,line:()=>U.line||S.rider||U.watch?slot:0/* (the rope stick's own words say Space: not up here) */,list,state,tow,art,sound,reset,turn,back,get flies(){return flies();}};
  return Object.assign(Object.create(room),{bird,body,hold,update,key,mouse,look,view,halt(){room.halt();if(sound)sound.halt();}});
}

// ---------- on the giant (journey.js: ?level=journey&bird=1) ----------
// w: {S: the play's, rings, starts, clear: clearPlay's, from(n): a part's metres -> yours, part(name), arrive(id)}.
function birdOnHim(scene,p,fight,level,room,w){
  const R=bigBirdRules,F=fullRules,{hypot,min,max}=Math,body=level.body,BS=body.S,W=level.world,world=W.world,U=W.cubes.U,STEPS=(typeof veteranTrip!=='undefined'?veteranTrip:tripRules).STEPS;
  const more=typeof location!=='undefined'&&/[?&]birds=([123])/.exec(location.search);// (&birds=3: two more circle there: to look at them)
  const routes=[...w.rings,...(level.birdWays||[])/* {name: in bigBirdRules.POINTS, step, goal, open()}: ways of other parts */].map(q=>Object.assign(R.onHim(q.name,level.walls,journeyRock),{step:q.step,goal:q.goal,open:q.open},more?{others:{n:more[1]-1,at:[0,44,75],wide:34}}:{}));
  // As he will stand t s after it set out. (Asked for the same moment several times: found out once.)
  const walks=t0=>{const u=BS.walk.u,T=BS.walk.tempo,s=R.JOIN-t0;return t=>T?T.ahead(u,s+t):u+F.PACE*(s+t);};// MOVES: his time then, as he walks on this part
  function tellAt(r,t){if(r.tell)return r.tell;const at=walks(t),M=new Map();return (part,t)=>{const k=Math.round(t*1e5);let s=M.get(k);if(!s){if(M.size>90)M.clear();const q=w.clear.see(r.frame,at(t));M.set(k,s=n=>({spot:v=>q.inC(n,v),way:v=>q.dirC(n,v)}));}return s(part);};}
  // What of him goes by, near and fast: asked ten times a second.
  const near={t:0,d:1e9,fast:0,way:[0,0,1],q:null},ask=e=>w.clear.last(e);
  function by(){if((near.t-=1/120)>0)return near.q;near.t=.1;const e=[p.x,p.y,p.z],q=ask(e);if(!q||!/^(arm|fore|hand|upper|elbow|index|thumb|finger)/.test(q.part)||q.d>220){near.d=1e9;return near.q=null;}
    const h=9,v=[0,1,2].map(i=>{const a=[...e],b=[...e];a[i]+=h;b[i]-=h;return ask(a).d-ask(b).d;}),l=hypot(...v)||1;near.fast=near.d<1e8?Math.abs(q.d-near.d)/.1:0;near.d=q.d;return near.q={d:q.d,part:q.part,fast:near.fast,way:v.map(x=>x/l)};}
  const night='float seen=shadowed(w+sun*4.,4.);vec3 l=giantLight(w,N,.95,seen);l+=nightKey(w.y)*thin*max(0.,-dot(N,sun))*seen;if(night>0.){float r=1.-abs(dot(N,V));l+=(nightGlow(w,N)*.30+skyCol*.42+sunCol*(.10+.85*r*r*r)*seen)*night*smoothstep(.62,.80,night);l*=mix(1.,.62/(1.+1.1*dot(l,vec3(.333))),smoothstep(.62,.80,night));c*=mix(1.,.42+2.2*dot(c,vec3(.333)),.8*smoothstep(.62,.80,night));/* (dark stays dark) */}c=show(air(c*.68*l+add*.8,w));/* (his rock is painted darker than what stands in the light of the rooms) */',
    paint={uniforms:{...world.U,ball:U.hole,here:U.here,eyeW:U.eyeW},head:world.glsl,top:'uniform vec4 ball;uniform mat4 here;',world:'cameraPosition+rel',turn:'mat3(here)',view:'mat3(viewMatrix)*mat3(here)',keep:'R>=ball.w',light:night,
      shine:'return mix(vec3(.17,.17,.10)*day,skyCol*1.3,smoothstep(-.3,.6,r.y))+sunCol*2.*pow(max(0.,dot(r,sun)),60.);'};
  // (As birds.js: far off it is drawn with his world, near you before the rock near you.)
  const mats=[m=>m,m=>new THREE.ShaderMaterial({uniforms:m.uniforms,side:m.side,vertexShader:giantCubes.eyes(m.vertexShader).replace('R>=ball.w','R<ball.w').replace('mat3(viewMatrix)*mat3(here)*r','mat3(viewMatrix)*r'),fragmentShader:giantCubes.eyes(m.fragmentShader)})];
  const ringed=on=>{if(typeof document!=='undefined')document.body.classList.toggle('ringed',on);};
  const out=bigBird(level,routes,{scene,p,fight,room,open:true,frame:n=>w.from(w.part(n)),tellAt,freeAt:(r,t)=>r.tell?r.free:w.clear.shape?R.freeOf(journeyClear,w.clear.shape,W.walk,r.frame,walks(t),F.PACE):null,paint,scenes:[world.scene,scene],mats,near:by,calm:()=>BS.wait||w.S.to!==null||w.S.done,ready:()=>body.near.ready(8,0)&&body.near.ready(30,1),
    see:(r,t)=>{const l=journeyFly.WAYS[r.name];if(!l)return null;/* FRAME: a way told by points looks ahead */const e=F.spot(w.from(w.part(l.look[0])),l.look.slice(1));return {at:e,w:l.gaze*R.ease(5,10,t)*(1-R.ease(r.long-11,r.long-7,t))};},
    fell:(r,q)=>q===r.to/* (from there on he is on the next climb: journey.js knows) */,
    back(c){w.S.falls++;room.climb.reset();body.put(w.part(c.part),c.at,c.yaw,.1);},
    on(e,d){if(e==='take')ringed(true);if(e==='back')ringed(false);if(e==='off')ringed(false);if(e==='land'&&d&&d.r)w.arrive(d.r.goal.id);}});
  // FRAME: a way that opens later: {name: in bigBirdRules.POINTS, step, goal, open()}.
  out.bird.opens=q=>out.bird.add(Object.assign(R.onHim(q.name,level.walls,journeyRock),{step:q.step,goal:q.goal,open:q.open}));
  out.ring=out.bird;return out;
}
