'use strict';
// THE WIND RING, in play (game.js: body, hold, key, mouse, look, update, view, halt), on top of ANY room: ringPlay(scene, p, fight, level, room, o). Its rules: ring-rules.js.
// o.rings: [{ (all places in metres of the frame your body is in now; each is asked again at every step, t: s of play)
//   at(t): [x, y, z]: the top of its round stone, middle;            out(t): which way it throws you (unit);
//   way(t): [[x, y, z] ..]: what you fly through in between;          to(t): {x, y, z, yaw, pitch}: where your feet come down and how you look there; into(t): which way you come in (left out: from the last point);
//   long: s of the flight, or pace: m/s in its middle;                see(q): {at: [x, y, z], or way: [x, y, z]: only which way, for what is very far off; w: how much of your look it gets, 0..1} or null: what there is to see; q: {t, T, at, to};
//   whole(): the points, out and into in one, from the first ring's middle to the second's, in place of way, out, into (or none);  up(t): its upright (left out: [0, 1, 0]);                         stone, land: false: no stone under it, none where you come down; open(): false: it does not take you}]
// o: {F(x, y, z): metres to rock (left out: level.F; it keeps you off it as you drift); ready(ring): false: the second ring holds you still (the rock there is not made yet); guard(S, dt): so far off the way one is put, in your frame (m), or none; on(what, ring): 'take', 'throw', 'free' (you looked round
// yourself), 'catch', 'down'; keys(): the held keys (tests), night(): 0 day .. 1 night, art: false: nothing drawn, page: false: nothing on the screen (tests)}.
// room.ring: {state: S, list, flies: it has you, reset(), turn(m): your frame has turned: m: a matrix's 16 numbers, old -> new, look: ringArt's}.
function ringPlay(scene,p,fight,level,room,o){
  const R=ringRules,{min,max,abs,hypot,exp,sin,cos}=Math,F=o.F||level.F,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},the=()=>typeof game!=='undefined'?game:null,told=(e,q)=>{if(o.on)o.on(e,q);},UP=[0,1,0];
  // st: 'none', 'wait' (it draws you in and winds up), 'fly', 'caught' (the second one has you), 'set' (it lets you down); t: s of that; now: the ring; fly: the flight (ringRules.flight).
  // from, fast: how far off its middle you were as it took you, and how fast (m, m/s). off: how far W A S D have you off the way. v: how fast you fly (m/s), to: which way; roll: how far the horizon tips; own: how much of the view you turned yourself on this flight (rad); ways: ringRules.heed's.
  const S={st:'none',t:0,now:null,fly:null,from:[0,0,0],fast:[0,0,0],off:{x:0,y:0,u:0,v:0},v:0,to:[0,0,-1],roll:0,look:{idle:9,k:0,a:0,b:0},own:0,ways:[0,0,0],dx:0,rides:0,clock:0,shake:0,low:0,wide:0};
  // shut: it took you, or you came down in it: only once you are out of it does it take you again. run: how it has turned, drawn: ring-art.js.
  const list=o.rings.map((q,i)=>({q,i,shut:false,run:0,drawn:0,hot:0,near:9e9}));
  const at=q=>q.at(S.clock),up=q=>q.up?q.up(S.clock):UP,mid=q=>{const a=at(q),u=up(q);return [a[0]+u[0]*R.HIGH,a[1]+u[1]*R.HIGH,a[2]+u[2]*R.HIGH];};
  const end=q=>{const a=q.to(S.clock),u=up(q);return [a.x+u[0]*R.HIGH,a.y+u[1]*R.HIGH,a.z+u[2]*R.HIGH];};
  // (q.whole: all of it told at once: journey-clear.js.)
  const course=q=>{if(q.whole)return q.whole();/* CLEAR */const P=[mid(q),...q.way(S.clock),end(q)];let into=q.into&&q.into(S.clock);if(!into){const a=P[P.length-2],b=P[P.length-1],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;into=b.map((v,k)=>(v-a[k])/l);}return [P,q.out(S.clock),into];};
  const flight=q=>{const c=course(q);return R.flight(...c,q.long||R.lasts(R.way(...c).L,q.pace));};
  const flies=()=>S.st!=='none';

  // ---------- it takes you, it lets you go ----------
  function take(n){
    const q=n.q,m=mid(q),sticks=room.sticks,climb=room.climb;
    if(room.horse&&room.horse.rides)room.horse.away();if(sticks&&sticks.state.rope)sticks.letGo('ring');if(climb)climb.halt();fight.trigger(false);
    Object.assign(S,{st:'wait',t:0,now:n,fly:null,from:[p.x-m[0],p.y+R.HOLD-m[1],p.z-m[2]],fast:[p.vx,p.vy,p.vz],off:{x:0,y:0,u:0,v:0},v:0,roll:0,own:0,to:q.out(S.clock)});Object.assign(S.look,{idle:R.HANDS,k:0,a:0,b:0});
    n.shut=true;S.rides++;say('ring','take',1);told('take',n);
  }
  // Out of it at once (another place, a restart).
  function reset(){S.st='none';S.now=S.fly=null;S.t=S.v=S.roll=0;for(const n of list)n.shut=true;say('ring',null);say('ringAir',0);}
  function turn(m){for(const v of [S.from,S.fast,S.to]){const [x,y,z]=v;v[0]=m[0]*x+m[4]*y+m[8]*z;v[1]=m[1]*x+m[5]*y+m[9]*z;v[2]=m[2]*x+m[6]*y+m[10]*z;}if(S.st==='fly')S.turned=m;/* CLEAR */}
  const still=()=>Object.assign(p,{vx:0,vy:0,vz:0,ground:true,grace:.1,jumpWait:0,fling:false,ropeFling:false,skid:false,sliding:false,crouch:false,boost:0,landed:0,run:false,runArmed:false});
  const put=(m,u,x=0,y=0,z=0)=>{p.x=m[0]-u[0]*R.HOLD+x;p.y=m[1]-u[1]*R.HOLD+y;p.z=m[2]-u[2]*R.HOLD+z;};

  // ---------- the flight ----------
  const A={at:[0,0,0],to:[0,0,1],bend:[0,0,0]},B={at:[0,0,0],to:[0,0,1],bend:[0,0,0]},C={at:[0,0,0],to:[0,0,1],bend:[0,0,0]},X={x:[0,0,0],y:[0,1,0]},unit=v=>{const l=hypot(...v);return l>1e-6?v.map(x=>x/l):null;};
  // The view it should have t s after the throw, from the way itself.
  function wants(t,q,into,keep){
    const f=S.fly,T=f.T;f.at(min(T,t),B);f.at(min(T,t+.85),C);const e=q.to(S.clock),eye=B.at,m=end(q),a=unit(C.at.map((v,k)=>v-eye[k]+B.to[k]*2)),s=q.see&&q.see({t,T,at:eye,to:B.to}),d=s&&s.w>0?unit(s.way||s.at.map((v,k)=>v-eye[k])):null;
    return R.heed(t,T,a,d,d?s.w:0,unit(m.map((v,k)=>v-eye[k]+into[k]*2.5)),[e.yaw,e.pitch],S.ways,keep);
  }
  function fly(dt){
    const n=S.now,q=n.q,f=S.fly,T=f.T,[P,out,into]=course(q);S.t+=dt;const t=S.t;f.way.set(P,out,into);
    if(t>=T){S.st='caught';S.t=t-T;S.v=0;say('ring','hold',1);return caught(0);}
    f.at(t,A);S.v=f.fast(t);for(let k=0;k<3;k++)S.to[k]=A.to[k];
    // Off the way: across it and over it, as far as rock leaves room (here, and where you are in a moment).
    const free=R.free(t,T),k=(o.keys||(()=>the()&&the().keys))(),on=c=>k&&k.has(c)?1:0;let room=R.SHIFT;
    if(F&&free>0)for(const s of [0,.2,.45]){const g=f.at(min(T,t+s),B).at;room=min(room,F(g[0],g[1],g[2])-R.BODY);}
    R.drift(S.off,(on('KeyD')-on('KeyA'))*free,(on('KeyW')-on('KeyS'))*free,room,dt);
    // CLEAR: told in another frame since the last picture: how far off the way you are goes on the same, across and over it as these are now.
    {const m=S.turned,K=m&&R.sides(R.back(m,A.to)),q=S.off;R.sides(A.to,X);if(m){S.turned=null;for(const [a,b] of [['x','y'],['u','v']]){const w=[0,1,2].map(k=>K.x[k]*q[a]+K.y[k]*q[b]),r=[0,1,2].map(k=>m[k]*w[0]+m[k+4]*w[1]+m[k+8]*w[2]);q[a]=X.x[0]*r[0]+X.x[1]*r[1]+X.x[2]*r[2];q[b]=X.y[0]*r[0]+X.y[1]*r[1]+X.y[2]*r[2];}}}
    const {x:dx,y:dy}=S.off;
    const G=o.guard?o.guard(S,dt):[0,0,0];/* CLEAR: led round what is in the way */put(A.at,up(q),X.x[0]*dx+X.y[0]*dy+G[0],X.x[1]*dx+X.y[1]*dy+G[1],X.x[2]*dx+X.y[2]*dy+G[2]);
    S.roll+=(R.bank(A.to,A.bend,S.v)-.012*S.off.u*free-S.roll)*(1-exp(-dt*5));
    const a=wants(t,q,into,true),b=wants(t+.02,q,into,false);R.look(S.look,p,a,t+.02<T?[R.turn(b[0]-a[0])/.02,(b[1]-a[1])/.02]:[0,0],dt);
    if(t>=T-1.1&&t-dt<T-1.1){say('ring','catch',1);told('catch',n);}
  }
  function caught(dt){
    const q=S.now.q,e=q.to(S.clock),m=end(q),u=up(q);S.t+=dt;put(m,u);S.roll*=exp(-dt*5);R.look(S.look,p,[e.yaw,e.pitch],[0,0],dt);
    if(S.st==='caught'){if(S.t<R.CATCH||o.ready&&!o.ready(S.now))return;S.st='set';S.t=o.ready?0:S.t-R.CATCH;}
    const k=R.soft(min(1,S.t/R.SET)),d=(R.HIGH-R.HOLD)*k;p.x-=u[0]*d;p.y-=u[1]*d;p.z-=u[2]*d;
    if(S.t>=R.SET){Object.assign(p,{x:e.x,y:e.y,z:e.z});const n=S.now;S.st='none';S.now=S.fly=null;S.look.a=S.look.b=0;for(const l of list)if(R.takes(mid(l.q),p))l.shut=true;say('ring','down',1);told('down',n);}
  }
  function hold(dt){
    if(!flies())return room.hold(dt);
    still();if(S.st==='fly')return fly(dt);if(S.st!=='wait')return caught(dt);
    const q=S.now.q,m=mid(q),all=R.DRAW+R.WIND;S.t+=dt;
    // To its middle, from where and as fast as you came in.
    const x=min(1,S.t/R.DRAW),a=1-R.soft(x),b=x*(1-x)**3*R.DRAW;put(m,up(q),...S.from.map((v,k)=>v*a+S.fast[k]*b));
    const v=q.out(S.clock);R.look(S.look,p,R.facing(...v),[0,0],dt,2.2);
    if(S.t>=all){const over=S.t-all;S.fly=flight(q);S.st='fly';S.ways.fill(0);S.t=0;S.shake=1;S.look.idle=max(S.look.idle,0);say('ring','throw',1);told('throw',S.now);fly(over);}
  }
  function body(dt){
    if(!flies()){
      if(!(room.climb&&room.climb.active)&&!(level.health&&level.health.dead))for(const n of list){
        const m=mid(n.q),inside=R.takes(m,p);if(!inside){n.shut=false;continue;}
        if(!n.shut&&(!n.q.open||n.q.open())){take(n);break;}
      }
      if(!flies())return room.body(dt);
    }
    fight.trigger(false);fight.state.weapon=fight.state.from='none';return true;
  }

  // ---------- keys, the mouse ----------
  // While it has you, no key does anything but the way back to a place, and the sound.
  const PASS=/^(KeyT|Minus|BracketLeft|BracketRight|Item:next|Item:before)$/;
  function key(code){if(PASS.test(code)){reset();return room.key(code);}return flies()?code==='KeyM'?undefined:'eat':room.key(code);}
  const mouse=(b,down)=>flies()&&down?true:room.mouse(b,down);
  function look(dx,dy){
    if(flies()){S.dx=S.dx+abs(dx)+abs(dy);if(S.dx>5)S.look.idle=0;if(S.st==='fly'){const was=S.own;S.own+=abs(dx)*.00215;if(was<.8&&S.own>=.8)told('free',S.now);}}
    if(room.look)room.look(dx,dy);
  }
  function update(dt){S.clock+=dt;S.dx*=exp(-dt*5);room.update(dt);}

  // ---------- each picture ----------
  const art=o.art===false||!level.look||typeof ringArt==='undefined'?null:ringArt(scene,level.look,list.map(n=>n.q));
  if(typeof ringSound!=='undefined'&&typeof audio!=='undefined')ringSound.ready();
  const page=typeof document!=='undefined'&&o.page!==false,css=page&&document.createElement('style');if(css){css.textContent='body.ringed #dot,body.ringed #marker,body.ringed #ledgeMark{visibility:hidden}#barsRight{transition:opacity .3s}body.ringed #barsRight{opacity:0}';document.head.appendChild(css);}
  let then=performance.now(),added=0,dark=false,low=0;const shown=list.map(()=>null);
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;const arms=room.arms&&room.arms.arms;
    // (What this added last time comes off first: a room under it may set these itself.)
    if(added){camera.fov-=added;added=0;}if(arms&&low)for(const a of arms)a.root.position.y+=low;
    room.view(camera);if(flies()&&room.mark)room.mark.show(null);
    const on=flies(),wait=S.st==='wait',w=wait?R.soft(min(1,S.t/(R.DRAW+R.WIND))):0;
    // Your picks go away, and come back as you stand.
    S.low+=((on&&S.st!=='set'?1:0)-S.low)*(1-exp(-dt*(on?9:7)));low=S.low<.01?0:.8*S.low;if(arms&&low)for(const a of arms)a.root.position.y-=low;
    S.shake*=exp(-dt*3.2);const j=.010*w*w+.030*S.shake,q=S.clock*31;
    camera.position.x+=sin(q)*j*.7;camera.position.y+=sin(q*1.27+1)*j;camera.position.z+=sin(q*.83+2)*j*.7;camera.rotation.x+=sin(q*.93+1)*j*.22;
    // The horizon tips as much as you look along your way; looking back, the other way.
    const h=hypot(S.to[0],S.to[2])||1;camera.rotation.z+=S.roll*(-sin(p.yaw)*S.to[0]-cos(p.yaw)*S.to[2])/h+sin(q*.71)*j*.25;
    const to=S.st==='fly'?R.wide(S.v,S.t):-2.5*w;S.wide+=(to-S.wide)*(1-exp(-dt*(S.st==='fly'?7:4)));if(abs(S.wide)>.01)added=S.wide;
    if(added||S.wide){camera.fov+=added;camera.updateProjectionMatrix();if(!added)S.wide=0;}
    if(dark!==on&&page){dark=on;document.body.classList.toggle('ringed',on);}
    // Each ring: how it turns, how far it is drawn out; what is heard of the nearest.
    const e=camera.position;let best=null,least=1e9;
    for(const n of list){
      const m=mid(n.q),d=n.near=hypot(e.x-m[0],e.y-m[1],e.z-m[2]),mine=S.now===n&&(wait||S.st==='fly'&&S.t<1.2),s=mine?wait?R.spin(S.t):R.spin(9)*exp(-S.t*1.6)+R.REST:R.REST,g=mine?wait?R.drawn(S.t):exp(-S.t*2.6):0;
      n.run+=dt*s;n.drawn=g;n.hot+=((mine?1:0)-n.hot)*(1-exp(-dt*(mine?2.6:.9)));if(d<least){least=d;best=n;}shown[n.i]=m;
    }
    if(best){const c=shown[best.i],x=c[0]-e.x,z=c[2]-e.z,l=hypot(x,z),mine=S.now===best&&wait;say('ringHum',(1/(1+max(0,least-2)*.16))**1.5*(1+.9*w),l>.5?(x*cos(p.yaw)-z*sin(p.yaw))/l:0,mine?w:0);}
    say('ringAir',on&&S.st!=='wait'?R.ease(2,75,S.v)*.95+.05:0,min(1,S.v/90));
    if(art)art.view(camera,dt,{S,list,p,course,night:o.night?o.night():0});
  }
  const ring={state:S,list,rules:R,look:art,take,reset,turn,mid,course,flight,get flies(){return flies();}};
  return Object.assign(Object.create(room),{ring,body,hold,key,mouse,look,update,view,halt(){room.halt();say('ringHum',0);say('ringAir',0);}});
}
