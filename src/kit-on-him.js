'use strict';
// A MACHINE OF THE KIT, OUTSIDE ON THE WALKING GIANT (the pistons: giant-pistons.js; any other of src/parts/): it stands on his wall and goes with him; how one rides on it, holds on, slips, is pushed aside is the kit's own (parts/kit-play.js): the same as in its test room. After the lying wheel (carousel.js), which found out how this goes.
// kitOnHim(level, name, machines, o) -> {X, F, whose, on, play, look}: call it once, as the level is made, after giantBolts, giantFoes and tornArmour. It hangs itself round level.demo, level.surface, level.rayHit, level.mayEdge.
// machines: [{id, room: the machine (bodies, start, step ..), at: [x, y, z], turn: rad} ..] (giant-parts.js), all of them on one part of him: o.part, in his part's metres. o: {look(scene, level, X, part) -> {view(body, on, dt, camera)}, sound(name, v, at): what the kit's own sounds do not know}.
// In shared files, one line each: full-room.js: level.grips (what his moves do to who holds on to its wood: the same line as the lying wheel's), body.BEATS, body.PACE (his other foot).
function kitOnHim(level,name,machines,o={}){
  const {min,max,hypot}=Math,m=giantParts(machines),X=partShape(m),NEAR=6;let body=null,p=null,mine=-2,G=null,base=null,off=false,on=false;X.start();
  // So far from its middle there is nothing of it: for each machine a ball round all it can reach.
  const balls=m.machines.map(q=>{let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const b of X.B)if(m.of(b.id)===q)for(let i=0;i<3;i++){lo[i]=min(lo[i],b.T[i]-b.reach);hi[i]=max(hi[i],b.T[i]+b.reach);}const r=q.room.rises||6;hi[1]+=r;lo[1]-=1;return {c:lo.map((v,i)=>(v+hi[i])/2),h:lo.map((v,i)=>(hi[i]-v)/2)};}),A=()=>body?body.S.at:{x:0,y:0,z:0};
  const gap=(x,y,z)=>{let d=1e9;for(const {c,h} of balls)d=min(d,hypot(max(0,Math.abs(x-c[0])-h[0]),max(0,Math.abs(y-c[1])-h[1]),max(0,Math.abs(z-c[2])-h[2])));return d;};
  // Metres to it: a place of that part of him, in its metres. (As far off as d it is not asked for.)
  function F(x,y,z,d=1e9){if(off)return d;const g=gap(x,y,z);if(g>=d)return d;if(g>1.5)return g;return X.F(x,y,z,d);}
  // The kit told in your frame: its metres less the origin you carry along.
  const add=q=>{const a=A();q.x+=a.x;q.y+=a.y;q.z+=a.z;},sub=q=>{const a=A();q.x-=a.x;q.y-=a.y;q.z-=a.z;},here=v=>{const a=A();return [v[0]-a.x,v[1]-a.y,v[2]-a.z];};
  const Y={M:X.M,S:X.S,by:X.by,B:X.B,start(){},again:X.again,whose(x,y,z,...a){const o=A();return off?null:X.whose(x+o.x,y+o.y,z+o.z,...a);},go(q,w){add(q);const r=X.go(q,w);sub(q);return r;},slide(q,w,d){add(q);const r=X.slide(q,w,d);sub(q);return r;},way:X.way,axis:X.axis,
    world:(id,v)=>here(X.world(id,v)),own(id,v){const a=A();return X.own(id,[v[0]+a.x,v[1]+a.y,v[2]+a.z]);},focus(x,y,z){const a=A();X.focus(x+a.x,y+a.y,z+a.z);},
    advance(dt,you){const a=A();X.advance(dt,Object.assign(Object.create(you),{x:you.x+a.x,y:you.y+a.y,z:you.z+a.z}));}};
  // What is at a place of yours, if his rock is not nearer: {b, f} or null.
  const stone=(x,y,z)=>{off=true;const d=body.F(x,y,z);off=false;return d;};
  function whose(q,most=.2){if(!on)return null;const w=Y.whose(q.x,q.y,q.z,most);return w&&X.S.near<=stone(q.x,q.y,q.z)+.02?w:null;}
  // ---------- what a pick meets ----------
  const surface=level.surface,rayHit=level.rayHit,may=level.mayEdge;
  level.surface=(q,n)=>{const w=whose(q,.3);return w?{kind:!w.f.hold?'bronze':w.f.kind==='rust'?'stone':'wood',tile:-1,lean:n.y<-.3}:surface(q,n);};
  // (A thin thing is held from any side: its way out is towards you: kit.js.)
  level.rayHit=(ray,r={})=>{rayHit(ray,r);if(!on||!(r.dist<3))return r;const a=ray.origin,b=ray.direction,t=r.dist,w=whose({x:a.x+b.x*t,y:a.y+b.y*t,z:a.z+b.z*t},.12);if(!w||!w.f.thin||!w.f.hold)return r;
    let x=-b.x,z=-b.z,l=hypot(x,z);if(l<.05)return r;x/=l;z/=l;const q=X.axis(w),e=hypot(...q)||1,u=q[0]/e,v=q[2]/e,h=u*u+v*v;if(h>.3){const k=(x*u+z*v)/h,c=x-u*k,d=z-v*k,n=hypot(c,d);if(n>.35){x=c/n;z=d/n;}}r.nx=x;r.ny=0;r.nz=z;return r;};
  level.mayEdge=(x,y,z)=>{const w=whose({x,y:y-.05,z},.3);return w?w.f.edge&&level.space.grad(x,y+.03,z)[1]>.88:!may||may(x,y,z);};
  // ---------- his moves ----------
  // A firm pick in its wood holds whatever he does, as in the mast of its test room.
  const STILL=[0,0,0],picks=()=>base?base.climb.state.hands.filter(h=>h.st==='stuck'):[],held=()=>picks().some(h=>h.deep&&h[name]);
  (level.grips=level.grips||[]).push(v=>{const {drag,blow,heave,front}=v;v.drag=()=>held()?STILL:drag();v.blow=()=>held()?STILL:blow();v.heave=()=>held()?0:heave();v.front=()=>{const l=picks();return l.length>0&&l.every(h=>h[name]||h.wood)||!!front&&front();};});
  // The same moves of his other foot: half a stride apart.
  const walk2=carryMotion();let next2=-Infinity,was2=-Infinity;m.walk2=walk2;function otherFoot(dt){
    const w=body.S.walk,S=2*fullRules.OWN;if(!body.BEATS||w.rate<=0){walk2.S.moves.length=0;next2=-Infinity;return;}
    if(w.u<was2-1e-3)next2=-Infinity;was2=w.u;/* (as in full-room.js) */if(w.go&&w.rate>.9){const t=((w.u%S)+S)%S,own=/R$/.test(o.part)?fullRules.OWN:0,d=(((t-own+fullRules.OWN)%S)+S)%S;for(const [a,n,far] of body.BEATS){const u=w.u-d+a,wait=u>w.u?body.secs(w.u,u)/w.rate:0;/* MOVES */if(wait<=0||wait>carryRules.WARN||u<=next2+1e-6)continue;next2=u;walk2.add(carryRules.go(n,far),wait);break;}}
    walk2.step(dt);
  }
  // ---------- the play ----------
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},R={m,X,near:Y/* (told in your frame) */,F,whose,look:null,get on(){return on;},get play(){return G;}};
  const demo=level.demo;level.demo=(scene,q,fight)=>{
    base=demo(scene,q,fight);p=q;body=level.body;const near=body.near;mine=body.part(o.part);const was=near.S.more,sound=typeof partSound!=='undefined'?partSound(p):null,moves=body.jolts.M;
    /* (One solid with what sticks there already; what sticks in other parts of him: before it, near.js: next.) */{let m=was,z=null;while(m&&m.part!==mine){z=m;m=m.next;}if(m){const f=m.F.bind(m);m.F=(x,y,z,d)=>F(x,y,z,f(x,y,z,d));}else{const q={part:mine,F};if(z)z.next=q;else near.S.more=q;}}if(typeof wheelSound!=='undefined'&&wheelSound.ready)wheelSound.ready();
    // How one goes along, slips, is pushed aside, lets go: the kit's; its falls, its rests and its walk are not wanted here.
    const L={space:level.space,F:(x,y,z)=>body.F(x,y,z),stone,soft:0,gliding:false};
    G=partPlay(p,{level:L,X:Y,room:{rests:[{x:0,y:-1e7,z:0}],deep:1e9,low:-1e12,walks:false,fling:(M,q)=>{const a=A();return m.fling(M,{...q,x:q.x+a.x,y:q.y+a.y,z:q.z+a.z});}/* (how a machine throws who jumps off it) */},climb:()=>base.climb,put(){},tell(e,d){if(e==='pushed'||e==='freed')say('ropeBump',.8);else if(e==='loose')say('climbOut');}});X.M.walk=moves;for(const k of m.machines)k.M.walk=moves;
    if(level.moves){const old=level.moves.on;level.moves.on=(e,d)=>{G.on(e,d);return old(e,d);};}
    X.M.say=(n,v=1,how)=>{if(!sound)return;const h=Array.isArray(how)||typeof how==='string'?{at:how}:how||{},b=typeof h.at==='string'?X.by[h.at]:null;sound.say(n,v,b?here(b.T):h.at?here(h.at):null,h);};
    X.M.dust=(at,n=10)=>{const f=base.fx;if(!f)return;const v=here(at),q={x:v[0],y:v[1],z:v[2]},w={x:0,z:0};f.chips(q,w,min(40,n),{speed:.9,life:1.5,size:.03});f.dust(q,w,n>>1,{size:.14,life:1.5});};
    // (No scar of a pick stays where wood or iron goes on moving: only some chips.)
    const fx=base.fx;if(fx){const {mark,scratch,chips}=fx;fx.mark=(e,d)=>{const w=d&&d.at&&whose(d.at,.3);if(!w)return mark(e,d);if(['bite','chip','bounce'].includes(e))chips(d.at,d.n,6,{speed:1.4,life:.7,size:.014,tint:w.f.kind==='wood'||w.f.kind==='rope'?[.40,.33,.24]:[.34,.17,.08]});};fx.scratch=(i,a,b,n)=>{if(!whose(b,.3))scratch(i,a,b,n);};}
    const sticks=()=>{for(const s of base.sticks&&base.sticks.state?base.sticks.state.sticks:[])if(s.st==='in'){const w=Y.whose(s.at.x,s.at.y,s.at.z,.3);if(w&&w.b.drag&&X.S.near<stone(s.at.x,s.at.y,s.at.z)+.02){if(s.tail)Y.go(s.tail,w);Y.go(s.at,w);}}};
    R.look=o.look&&level.world?o.look(scene,level,X,mine,R):null;
    // He goes DOWN: whoever stands on it is not thrown up: it would go on without him. (One DOWN counts once: carry.js, had.)
    const sinks=()=>moves.S.moves.find(q=>q.m.heave>0&&q.t0<=moves.S.t&&moves.S.t-q.t0<q.m.lands)||null;
    let clock=0,last=-9;const OVER=1.6;
    function step(dt){
      on=body.S.here===mine&&!body.S.wait;if(on)otherFoot(dt);const a=A(),d=on?gap(p.x+a.x,p.y+a.y,p.z+a.z):1e9;
      if(d>NEAR){if(G.wasOn){G.wasOn=null;G.at[0]=G.at[1]=G.bites[0]=G.bites[1]=null;}for(const h of base.climb.state.hands)h[name]=false;X.focus(0,-1e6,0);X.advance(dt,{x:0,y:-1e6,z:0,on:[],load:{},hit:{},stands:''});if(sound)sound.step(dt);return;}
      G.body(dt);for(const [i,h] of base.climb.state.hands.entries())h[name]=h.st==='stuck'&&!!G.at[i]&&['wood','rope'].includes(G.at[i].f.kind);
      clock+=dt;if(G.floor||G.part)last=clock;/* (nor who is just on his way from one of its floors to the next: his DOWN would throw him up out of the jump and draw him back to where he stood) */if(clock-last<OVER&&sinks())body.jolts.had=sinks();sticks();if(sound)sound.step(dt);
    }
    let then=performance.now();
    return Object.assign(Object.create(base),{[name]:R,body(dt){step(dt);return base.body(dt);},drag(dt){if(on&&!p.ground&&G.calm>0)return;/* (thrown by the machine: his moves do not reach him till he lands) */if(on&&(G.floor||X.M.push))G.free(dt);if(base.drag)base.drag(dt);},
      halt(){base.halt();if(sound)sound.halt();},view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;if(R.look)R.look.view(body,!body.S.wait&&body.S.here===mine,dt,camera);}});
  };
  return R;
}
