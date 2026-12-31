'use strict';
// THE HARPOON GUN (?level=harpoon; &harpoon=1 on ?level=veteran): with it his enemies once shot their ropes across to him, to board him. It still stands on its stage of timber, three bolts beside it. You use it yourself: hands on it (E), aim, fire: an iron bolt with a rope goes into rock up to 45 m off, a weight pulls the rope tight, and it stays: your own bridge, where you want it.
// harpoon(level, list, o): hangs it into a level, beside whatever stands there, as giantBolts does (veteran-bolts.js): call it once, after giantFoes, giantBolts, tornArmour. How it looks: harpoon-look.js, sounds: harpoon-sound.js, its room: harpoon-room.js.
//   list: any number of plain places: {u, v} in the wall's own numbers (journey-rock.js; v: the height one stands at), wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still). Its own numbers: harpoon.NUMBERS, below: each may be left out.
// harpoonRules: the gun, the bolt's flight, the rope and who hangs on it (pure, Node-tested: harpoon-tests.js). Its own metres: x along the wall, y up from its deck, z out of the wall.
const harpoonRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,PI,atan2,asin,sign}=Math,D2=PI/180,G=20.5;
  const mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  // ---------- its form, as far as the rules need it ----------
  // STAND: so far behind it one stands; TIP: so far before what it turns about is the tip of the bolt in it; RING: so far behind its tip its rope is tied; LONG: a bolt (m).
  // form(q): of one of the list. deck: its boards, their top at y 0 (0: none: it stands on a ledge of his, out m from the wall); size: how wide its stage is; PIVOT: what it turns about; POST, ARM: they carry the wheels over which the ropes run (hook), over one's head, outside the deck; hang: where each rope's weight hangs, beyond the post, out of everybody's way.
  const STAND=1.32,TIP=1.34,LONG=1.62,RING=.62,clamp=(x,a,b)=>max(a,min(b,x));
  function form(q={}){
    const s=clamp(q.size||1,.85,1.5),n=clamp(Math.round(q.bolts||3),1,6),side=q.side<0?-1:1,deck=q.deck===undefined||!!q.deck,z=deck?2.2*s:clamp(q.out||1.9,1.7,4),POST=deck?[1.66*s,4.22*s]:[1.85*s,z+.35],x=POST[0]+.40,m=deck?POST[1]-.60:z+.05,gap=min(.42,1.3/n),far_=n>3?.40:.52,hang=i=>POST[1]+.62+far_*i;
    return {s,n,side,deck,reach:clamp(q.reach||45,12,45),PIVOT:[0,1.32,z],DECK:deck?{x0:-1.9*s,x1:1.9*s,z0:-.7,z1:4.5*s}:null,POST,ARM:[x,2.80,m],OUT:hang(n-1)+.30,hang:i=>[x*side,2.52,hang(i)],hook:i=>[x*side,2.52,m+(n-1)*gap/2-gap*i]};
  }
  const box=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=max(p,q,s);return m<=0?m-r:hypot(max(p,0),max(q,0),max(s,0))-r;},rod=(x,y,z,a,b,r)=>{const e=plus(b,a,-1),p=x-a[0],q=y-a[1],s=z-a[2],k=max(0,min(1,(e[0]*p+e[1]*q+e[2]*s)/dot(e,e)));return hypot(p-e[0]*k,q-e[1]*k,s-e[2]*k)-r;};
  // What is solid of it: metres to it; what: 'wood' or 'iron'.
  let what='wood';
  function tower(f,x,y,z){
    const {DECK,POST,ARM,PIVOT}=f,q=f.s;x*=f.side;what='wood';const m=max(abs(x)-2.2*q-.3,-4-y,y-3.2,z-f.OUT-.2);if(m>1.2)return m;let d=9,e;
    if(DECK){d=box(x,y+.07,z-(DECK.z0+DECK.z1)/2,DECK.x1,.07,(DECK.z1-DECK.z0)/2,.02);for(const s of [-1,1]){e=box(x-s*1.3*q,y+.35,z-(4.8*q-2.2)/2,.17,.21,(4.8*q+2.2)/2,.03);if(e<d)d=e;e=rod(x,y,z,[s*1.3*q,-3.3,-.9],[s*1.3*q,-.5,3.3*q],.15);if(e<d)d=e;}}
    e=rod(x,y,z,[POST[0],-.5,POST[1]],[POST[0],2.86,POST[1]],.13);if(e<d)d=e;e=box(x-ARM[0],y-ARM[1],z-(ARM[2]-.8+f.OUT)/2,.07,.09,(f.OUT-ARM[2]+.8)/2,.02);if(e<d)d=e;
    {const p=hypot(x,z-PIVOT[2])-.27,q=max(-y,y-1.52);e=p>0&&q>0?hypot(p,q):max(p,q);if(e<d){d=e;what='iron';}}
    return d;
  }

  // ---------- the gun ----------
  // YAW, DOWN, UP: how far it turns from straight out, and down and up (rad). It is heavy: it follows your eyes with PULL (1/s2), CALM (1/s).
  const YAW=118*D2,DOWN=-34*D2,UP=50*D2,PULL=150,CALM=22;
  // SPEED: of the bolt (m/s), DROP: how it sinks (m/s2), REACH: so long is a rope at most (m), FLAT: flatter than this to the rock (cosine) it glances off, IN: so deep it goes in (m).
  const SPEED=74,DROP=8,REACH=45,FLAT=.24,IN=.54,STEP=1/60;
  // LOAD: to lay a bolt in (s), COOL: after a shot; FALLS: one that found no hold falls so long, WIND: and is wound in (s). BOLTS: so many there are at first (form: n): with none left the next shot is a pull at the oldest rope: its bolt tears out and comes back.
  const LOAD=1.35,COOL=.8,FALLS=.55,WIND=1.5,TIGHT=.14;
  const way=(yaw,pitch)=>[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],look=d=>({yaw:atan2(d[0],d[2]),pitch:asin(max(-1,min(1,d[1]/(hypot(...d)||1))))});
  const muzzle=S=>plus(S.f.PIVOT,way(S.yaw,S.pitch),TIP),behind=(f,yaw)=>[-sin(yaw)*STAND,0,f.PIVOT[2]-cos(yaw)*STAND];
  // The whole flight from there, dir: unit. w: {rock(x,y,z): metres to anything solid, meets(P, dir): what it is there: {kind: 'rock', 'iron', .., n: its way out}}.
  // -> {kind: 'holds', 'iron' (it rings off), 'flat' (it glances off) or 'far' (its rope ends), to, dir: how it comes there, n, T: s, long: m of rope}
  const spot=(f,d,t)=>[f[0]+d[0]*SPEED*t,f[1]+d[1]*SPEED*t-DROP*t*t/2,f[2]+d[2]*SPEED*t],heading=(d,t)=>unit([d[0]*SPEED,d[1]*SPEED-DROP*t,d[2]*SPEED]);
  function flight(from,dir,w,reach=REACH){
    let a=from,t=0,run=0;for(let k=0;k<90;k++){
      const b=spot(from,dir,t+STEP),l=far(a,b),u=unit(plus(b,a,-1));
      for(let s=0,d=w.rock(...a);s<l;){if(d<.012){const T=t+STEP*s/l,to=plus(a,u,s),q=w.meets(to,u),c=-dot(u,q.n);return {kind:q.kind!=='rock'?q.kind:c<FLAT?'flat':'holds',to,dir:heading(dir,T),n:q.n,T,long:run+s};}
        const g=max(.03,d*.8);s+=g;if(s<l){const p=plus(a,u,s),e=w.rock(...p);if(e<0){s-=g*-e/(d-e||1);d=0;}else d=e;}else if(w.rock(...b)<0)s=l-1e-6,d=0;}
      run+=l;t+=STEP;a=b;if(far(from,a)>=reach-1)return {kind:'far',to:a,dir:heading(dir,t),n:[0,0,1],T:t,long:run};}
    return {kind:'far',to:a,dir:heading(dir,t),n:[0,0,1],T:t,long:run};
  }
  // st of a bolt: 'rack' (beside the gun), 'gun', 'flies', 'holds', 'falls', 'back' (it is wound in). pos: its tip, d: the way it points; rope: from its wheel to it.
  const make=(q={},f=form(q))=>({q,f,yaw:f.side*.75,pitch:.02,vy:0,vp:0,kick:0,cool:0,asked:0,loads:null,shots:0,order:0,events:[],bolts:Array.from({length:f.n},(_,i)=>({i,st:'rack',t:0,n:0,pos:[0,0,0],d:[0,0,1],v:[0,0,0],end:null,rope:null,twang:0}))});
  const say=(S,type,o)=>S.events.push({type,...o}),ringOf=b=>plus(b.pos,b.d,-RING),inGun=S=>S.bolts.find(b=>b.st==='gun')||null,out=S=>S.bolts.filter(b=>b.st==='holds').sort((a,b)=>a.n-b.n);
  function step(S,dt,e={}){
    if(e.want)for(const [k,v,lo,hi] of [['yaw','vy',-YAW,YAW],['pitch','vp',DOWN,UP]]){const to=max(lo,min(hi,e.want[k]));S[v]+=((to-S[k])*PULL-S[v]*CALM)*dt;S[k]=max(lo,min(hi,S[k]+S[v]*dt));}else S.vy=S.vp=0;
    S.kick*=exp(-dt*6.5);S.cool=max(0,S.cool-dt);S.asked=max(0,S.asked-dt);if(e.fire)S.asked=.3;
    for(const b of S.bolts){
      b.t+=dt;
      if(b.st==='gun'){b.d=way(S.yaw,S.pitch);b.pos=plus(muzzle(S),b.d,-.06*S.kick);}
      else if(b.st==='flies'){const t=min(b.t,b.end.T);b.pos=spot(b.from,b.dir,t);b.d=heading(b.dir,t);if(b.t>=b.end.T)lands(S,b);}
      else if(b.st==='holds'){if(b.twang>0&&(b.twang-=dt)<=0){b.rope.w=[0,-.085*b.rope.D,0];say(S,'tight',{i:b.i,at:b.rope.A});}if(b.rope&&!(e.used&&e.used(b.i)))sway(b.rope,dt,{at:null,pull:e.pull||[0,0,0]});}
      else if(b.st==='falls'){b.v[1]-=G*.8*dt;b.pos=plus(b.pos,b.v,dt);b.d=unit(plus(b.d,[0,-1,0],dt*3.4));if(b.t>=FALLS){b.st='back';b.t=0;b.from=b.pos;}}
      else if(b.st==='back'){const k=ease(0,WIND,b.t),H=S.f.hook(b.i),h=plus(H,[.5*S.f.side,-.45,.15]);b.pos=lerp(b.from,h,k);b.pos[1]-=sin(k*PI)*.10*far(b.from,h);/* (its rope draws it by the ring: tip first) */b.d=unit(plus(b.d,unit(plus(plus(H,[0,.4,0]),b.pos,-1)),dt*7));if(b.t>=WIND){b.st='rack';b.t=0;say(S,'back',{i:b.i});}}
    }
    // A bolt is laid in, as long as somebody stands there.
    if(!e.man)S.loads=null;else if(!S.loads&&!inGun(S)&&S.cool<=0){const b=S.bolts.find(b=>b.st==='rack');if(b){S.loads={i:b.i,t:0};say(S,'load',{i:b.i});}}
    if(S.loads&&(S.loads.t+=dt)>=LOAD){const b=S.bolts[S.loads.i];b.st='gun';b.t=0;S.loads=null;say(S,'loaded',{i:b.i});}
    if(S.asked>0&&e.man){
      const b=inGun(S);if(b&&S.cool<=0)shoot(S,b,e);
      else if(!b&&S.bolts.every(b=>b.st==='holds')&&S.cool<=0){S.asked=0;const o=out(S).find(b=>!(e.used&&e.used(b.i)));if(o)gives(S,o);else say(S,'dry',{});}
    }
  }
  function shoot(S,b,e){S.asked=0;b.from=muzzle(S);b.dir=way(S.yaw,S.pitch);b.end=e.flight(b.from,b.dir);b.st='flies';b.t=0;b.pos=b.from;S.kick=1;S.cool=COOL;S.shots++;say(S,'shot',{i:b.i,at:b.from,dir:b.dir,end:b.end});}
  function lands(S,b){
    const q=b.end;b.d=q.dir;b.t=0;if(q.kind==='holds'){b.st='holds';b.n=++S.order;b.pos=plus(q.to,q.dir,IN);b.rope=rope(S.f.hook(b.i),plus(q.to,q.dir,IN-RING));b.twang=TIGHT;say(S,'holds',{i:b.i,at:q.to,dir:q.dir,n:q.n,long:b.rope.D});return;}
    b.st='falls';b.pos=q.to;const k=2*dot(q.dir,q.n);b.v=q.kind==='far'?[q.dir[0]*3,1,q.dir[2]*3]:plus(plus([0,0,0],q.dir,q.kind==='flat'?14:5),q.n,-k*(q.kind==='flat'?14:5)*.7);say(S,q.kind==='far'?'ends':'rings',{i:b.i,at:q.to,dir:q.dir,n:q.n,kind:q.kind});
  }
  function gives(S,b){b.st='falls';b.t=0;b.v=[0,0,0];b.v=plus([0,-1,0],unit(plus(b.rope.A,b.pos,-1)),4);b.rope=null;S.cool=.2;say(S,'gives',{i:b.i,at:b.pos});}

  // ---------- the rope ----------
  // From its wheel A to the bolt's ring B; it, and his way along it: those of every tight rope (rope-ride.js, tautRules), with the numbers of this one: KIND.harpoon.
  const T=tautRules,N=T.KIND.harpoon,{rope,bend,line,under,shape,tangent,sway,hangs}=T,from=r=>T.from(r,N),till=r=>T.till(r,N),along=(h,r,dt,i)=>T.along(h,r,dt,i,N),nearest=(r,P)=>T.nearest(r,P,N);
  return {G,STAND,TIP,LONG,RING,form,YAW,DOWN,UP,SPEED,DROP,REACH,FLAT,IN,LOAD,COOL,FALLS,WIND,TIGHT,tower,way,look,muzzle,behind,flight,spot,heading,make,step,ringOf,inGun,out,rope,bend,line,under,shape,tangent,sway,...N,REACH,hangs,from,till,along,nearest,mix,ease,dot,plus,cross,unit,far,lerp,box,get what(){return what;}};
})();

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.mayEdge; on the walking giant it is one more solid beside what is there (near.js: S.more). A rope holds only in the same part of him as the gun. The guns of one list may stand on several parts of him: only those of the part you are on are there for you.
function harpoon(level,list,o={}){
  const R=harpoonRules,{hypot,min,max,abs,sin,cos,sqrt,exp,PI,random,atan2,sign,round}=Math,{dot,plus,cross,unit}=R;
  const all=list.map((q,i)=>{
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),t=(q.turn||0)*PI/180,Z=[n[0]*cos(t)+n[2]*sin(t),0,n[2]*cos(t)-n[0]*sin(t)],X=cross([0,1,0],Z);
    const b={i,q,S:R.make(q),X,Y:[0,1,0],Z,at:[q.x,q.y,q.z],part:w?w.part:null,mine:-1},rock=J?(x,y,z)=>x*w.n[0]+z*w.n[1]-J.high(x*w.s[0]+z*w.s[1],y):level.stone;
    // (Its deck begins at the middle of what the rock does there.)
    if(J){const l=[];for(const e of [-1.6,-.8,0,.8,1.6])for(const f of [-.2,.8,1.8])l.push(J.high(q.u+e,q.v+f));l.sort((a,c)=>a-c);const h=l[b.S.f.deck?round(l.length*.7):0];b.at=[w.n[0]*h+w.s[0]*q.u,q.v,w.n[1]*h+w.s[1]*q.u];}
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,Z)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+Z[0]*z,b.at[1]+y,b.at[2]+X[2]*x+Z[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,Z)];b.away=v=>[X[0]*v[0]+Z[0]*v[2],v[1],X[2]*v[0]+Z[2]*v[2]];
    b.out=(x,y)=>{let z=4;for(let k=0;k<90&&z>-6;k++){const d=rock(...b.world([x,y,z]));if(d<.01)break;z-=max(.02,d*.7);}return z;};return b;
  });
  // gun: the one you have your hands on; ride: the ride of rope-ride.js, its q: {b, i: which bolt's rope, rope}; near: what E takes: {what: 'gun' or 'rope', ..}.
  const S={gun:null,get ride(){return rides?rides.S.ride:null;},near:null,on:0,shake:0,said:'',tells:0,aim:null,told:0,grabs:0,shots:0,bumps:0,fx:null,last:null,rung:0};
  let body=null,p=null,room=null,base=null,near=null,was=null,rocks=null,rides=null,flies=null;
  const mine=()=>body?body.S.here:-1,here_=b=>!body||b.mine===body.S.here,on=()=>!body||!body.S.wait&&all.some(here_),at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- sounds, bits ----------
  function heard(v,P){if(!P||!p)return {v,pan:0};const q=here(P),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/20),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const say=(k,v=1,P=null,e)=>{if(typeof audio!=='undefined'&&audio.part&&typeof harpoonSound!=='undefined')audio.part(harpoonSound.next(k),{...heard(v,P),rate:harpoonSound.RATE,...e});};
  const noise=(P,loud)=>{if(typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(here(P),loud);};// (noise.js: who listens hears it; without that file: nothing)
  const WOOD=()=>random()<.5?[.46,.40,.31]:[.30,.26,.20],HEMP=[.42,.33,.20];
  function bits(P,n,k,e){const f=S.fx;if(!f)return;const q=here(P);f.chips(q,n,k,e);f.dust(q,n,Math.ceil(k/3),{size:.16,life:1.5});}
  // ---------- what is solid ----------
  let hot=null;
  function F(x,y,z,most=1e9){let d=most;for(const b of all){if(!here_(b))continue;const a=x-b.at[0],c=y-b.at[1],e=z-b.at[2],l=sqrt(a*a+c*c+e*e)-5.4-3.4*b.S.f.s;if(l>=d)continue;if(l>2.5){d=l;continue;}const t=R.tower(b.S.f,a*b.X[0]+e*b.X[2],c,a*b.Z[0]+e*b.Z[2]);if(t<d){d=t;hot={b,what:R.what};}}return d;}
  // Which one is at a place of yours, or null: none there, or his rock is nearer.
  function whose(q,most=.16){if(!on())return null;const P=at(q);hot=null;const d=F(P[0],P[1],P[2],most),h=hot;return h&&d<most&&!(rocks&&rocks(P[0],P[1],P[2])<d-.02)?h:null;}
  (level.more=level.more||[]).push(F);// (a level that stands still asks these itself: harpoon-room.js)
  const surface=level.surface,may=level.mayEdge;
  level.surface=(q,n)=>{const w=whose(q);return w?{kind:w.what==='iron'?'bronze':'wood',tile:-1,lean:n.y<-.3}:surface(q,n);};
  level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=whose({x,y:y-.05,z},.2);if(!w)return true;const q=w.b.own(at({x,y,z})),D=w.b.S.f.DECK;return w.what==='wood'&&!!D&&q[0]>D.x0+.15&&q[0]<D.x1-.15&&q[2]>D.z0+.1&&q[2]<D.z1-.15&&abs(q[1])<.12;};
  // The rock and all else that is solid but these here.
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine());if(!q)return 8;const d=near.own(q,x,y,z);return was&&was.part===mine()?min(d,was.F(x,y,z,d)):d;}:(x,y,z)=>{let d=level.stone(x,y,z);for(const f of level.more)if(f!==F)d=min(d,f(x,y,z,d));return d;});
  const grad=(P,e=.14)=>{const [x,y,z]=P,f=rocks;return unit([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)]);};
  // Where a bolt goes: b's own metres.
  function flight(b,from,dir){
    solid();const q=R.flight(from,dir,{rock:(x,y,z)=>rocks(...b.world([x,y,z])),meets(P){const W=b.world(P),n=grad(W,.22),s=surface(here(W),{x:n[0],y:n[1],z:n[2]});return {kind:climbRules.strikes(s.kind)==='stick'?'rock':'iron',n:b.into(n)};}},b.S.f.reach);
    // (A creature in its way.)
    if(level.foes&&room){const a=here(b.world(from)),e=b.world(q.to),c=here(e),d=[c.x-a.x,c.y-a.y,c.z-a.z],l=hypot(...d)||1,f=level.foes.rayHit([a.x,a.y,a.z],d.map(v=>v/l));if(f&&f.dist<l-.2)return {...q,kind:'foe',foe:f,to:R.lerp(from,q.to,f.dist/l),T:q.T*f.dist/l,n:dir.map(v=>-v)};}
    return q;
  }

  // ---------- his moves ----------
  const M=()=>body?body.jolts.M:room&&room.giant?room.giant.M:room&&room.course?room.course.M:null,STILL={drag:[0,0,0],blow:[0,0,0],heave:0},moves=()=>{const m=M();return m?m.S:STILL;},tug=()=>{const s=moves();return min(1,max(hypot(...s.drag)/14,hypot(...s.blow)*1.2,abs(s.heave)*.9));};

  // ---------- hands on the gun ----------
  const climb=()=>room.climb,hands=()=>climb().state.hands,claim=()=>{for(const h of hands()){climbRules.rest(h,0);h.st='rope';}},open=()=>{for(const h of hands())if(h.st==='rope'||h.hooked){climbRules.rest(h,.05);h.hooked=false;}};
  const free=()=>{const s=climb().state;if(s.gun.hand>=0)climb().holster();if(room.sticks)room.sticks.drop();return s.hands.every(h=>h.st!=='bomb'&&h.st!=='stuck');/* (Whoever carries a thing has it in his hands. p.load does not tell: carry.js sets it also while he pulls at you.) */};
  function man(b){if(!free())return false;S.ride&&rides.leave('put');S.gun=b;S.t=0;S.from=at(p);claim();const v=b.away(R.way(b.S.yaw,b.S.pitch));Object.assign(p,{yaw:atan2(-v[0],-v[2]),pitch:b.S.pitch,vx:0,vy:0,vz:0,sliding:false,crouch:false,skid:false});S.last=null;say('take',.8);S.told=0;return true;}
  function unman(){if(!S.gun)return;S.gun=null;open();p.ground=true;S.last=null;say('take',.5);}
  const view=()=>[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)];
  // You stand behind it and go round with it; no farther than it turns.
  function holdGun(dt){
    const b=S.gun,q=R.look(b.into(view()));if(abs(q.yaw)>R.YAW){const v=b.away(R.way(sign(q.yaw)*R.YAW,0));p.yaw=atan2(-v[0],-v[2]);}p.pitch=max(R.DOWN-.02,min(R.UP+.02,p.pitch));
    S.t+=dt;const to=here(b.world(R.behind(b.S.f,b.S.yaw))),g=level.space.floorAt(to.x,to.z,to.y+.3),k=min(1,S.t/.28),e=k*k*(3-2*k),f=here(S.from);p.x=R.mix(f.x,to.x,e);p.z=R.mix(f.z,to.z,e);p.y=R.mix(f.y,abs(g-to.y)<.6?g:to.y,e);p.vx=p.vy=p.vz=0;p.ground=true;p.grace=.1;
  }

  // ---------- on a rope ----------
  // Each rope that holds, for the riding (the same thing as long as it is the same rope).
  const taut=(b,v)=>v.taut&&v.taut.rope===v.rope?v.taut:v.taut={b,i:v.i,rope:v.rope},ropes=()=>{const l=[],r=S.ride;if(on())for(const b of all)if(here_(b))for(const v of b.S.bolts)if(v.st==='holds'&&v.rope&&(!(v.twang>0)||r&&r.q===v.taut))l.push(taut(b,v));return l;};
  // Its sounds are the gun's own.
  const SOUND={hook:['grab',.9],jerk:['grab',1],hand:['hook',1],press:['hook',1],bump:['bump',1],letgo:['letgo',.8]};
  rides=ropeRide({level,N:tautRules.KIND.harpoon,room:()=>room,body:()=>p,all:ropes,at,here,moves,tug,keys:()=>typeof game!=='undefined'&&game?game.keys:o.keys||new Set(),say:(k,v=1,P,e)=>{const q=SOUND[k];if(q)say(q[0],q[1]*v,P,e);},fx:()=>S.fx,flies:()=>flies,noise,
    free:()=>{const s=climb().state;if(room.sticks)room.sticks.drop();return s.mode!=='mantle'&&s.hands.every(h=>h.st!=='bomb')&&s.hands.some(h=>h.st==='free'||h.st==='stuck');},
    /* (The crane's own beam is no ledge: over its stage only the stage counts.) */ledge:(x,z)=>{const b=S.ride.q.b,f=b.S.f,q=b.own(at({x,y:p.y,z}));return !(abs(q[0])<2.3*f.s&&q[2]>.2&&q[2]<f.OUT+.4);}});
  // What E takes: the gun, or a rope, whichever is nearer.
  function reach(){
    if(!on()||S.gun||S.ride||climb().state.mode==='mantle')return null;const P=at({x:p.x,y:p.y+R.HAND,z:p.z});let best=null;
    if(p.ground&&climb().state.mode==='free')for(const b of all)if(here_(b)){const V=b.S.f.PIVOT,O=b.own(P),d=hypot(O[0]-V[0],O[2]-V[2]);if(d<1.6&&abs(O[1]-R.HAND)<.7&&(!best||d<best.d))best={what:'gun',b,d,at:here(b.world(plus(V,R.way(b.S.yaw,b.S.pitch),-.9)))};}
    const n=rides.reach();return n&&(!best||n.d<best.d)?{what:'rope',b:n.q.b,i:n.q.i,...n}:best;
  }
  // Rock in reach of a pick, where you look.
  const stone=()=>{const a=climb().aim();return a.ok&&a.act==='stick';};

  // ---------- each step ----------
  let clock=0;
  function lost(){// (put somewhere else, or thrown off: nothing is in your hands any more)
    rides.lost(on());if(!S.gun)return;const q=at(p),l=S.last;if(!on()||climb().active||l&&hypot(q[0]-l[0],q[1]-l[1],q[2]-l[2])>1.5||!hands().every(h=>h.st==='rope')){S.gun=null;open();S.last=null;}
  }
  function step(dt){
    clock+=dt;S.shake*=exp(-dt*7);S.on+=((S.gun?1:0)-S.on)*(1-exp(-dt*11));S.tells=max(0,S.tells-dt);if(!on())return;solid();
    const m=moves();for(const b of all){if(!here_(b))continue;
      const e=b.e=b.e||{flight:(a,d)=>flight(b,a,d),used:i=>!!S.ride&&S.ride.q.b===b&&S.ride.q.i===i};e.man=S.gun===b&&S.t>.2;e.want=S.gun===b?R.look(b.into(view())):null;e.fire=S.gun===b&&S.fire;e.pull=b.into(m.drag);
      // (One's own rope is moved where one hangs on it: rope-ride.js, hold.)
      R.step(b.S,dt,e);for(const v of b.S.events.splice(0))tells(b,v);
    }
    rides.step(dt);if(flies)flies.step(dt);S.fire=false;const c=S.gun;S.aim=c&&R.inGun(c.S)?flight(c,R.muzzle(c.S),R.way(c.S.yaw,c.S.pitch)):null;
    if((S.look=(S.look||0)-dt)<=0){S.look=.05;S.near=reach();}
    if(typeof audio!=='undefined'&&audio.partLoop&&typeof harpoonSound!=='undefined'){const v=S.ride?abs(S.ride.h.v):0;audio.partLoop('harpoon slide',harpoonSound.next('slide'),v>2.6?min(.8,(v-2.2)/11):0,0,.7+v*.045);}
  }
  function tells(b,v){
    const P=v.at?b.world(v.at):b.world(b.S.f.PIVOT),D=v.dir?b.away(v.dir):[0,0,0],n={x:-D[0],y:0,z:-D[2]};
    if(v.type==='load')say('load',.8,P);else if(v.type==='loaded')say('loaded',.9,P);
    else if(v.type==='shot'){S.shots++;S.shake=max(S.shake,1.1);say('shot',1,P);noise(P,1);}
    else if(v.type==='holds'){say('strike',1,P);bits(P,n,22,{size:.06,life:1.2,speed:2.2});noise(P,.6);}
    else if(v.type==='tight'){say('tight',.9,P);if(S.fx){const r=b.S.bolts[v.i].rope;for(let k=0;k<14;k++)S.fx.chips(here(b.world(R.shape(r,.03+.4*random()**2))),{x:0,z:0},1,{size:.012,speed:.5,life:.9,tint:HEMP});}}
    else if(v.type==='rings'){say(v.kind==='flat'?'strike':'rings',.9,P);if(v.kind==='foe'&&b.S.bolts[v.i].end.foe)level.foes.shoot(b.S.bolts[v.i].end.foe,'stick');else if(sparks&&v.kind==='iron')sparks(here(P));else bits(P,n,10,{size:.05,life:1,speed:2});noise(P,.6);S.tells=2.6;S.said=v.kind==='iron'?'Iron: it rings off. It holds only in rock':v.kind==='flat'?'It glances off: hit the rock more from before':'';}
    else if(v.type==='ends'){say('tight',.5,P);S.tells=2.6;S.said='Too far: its rope is '+b.S.f.reach+' m long';}
    else if(v.type==='gives'){say('gives',.9,P);bits(P,{x:0,z:0},12,{size:.06,life:1.1,speed:1.4});say('winds',.7,null,{wait:R.FALLS});}
    else if(v.type==='back')say('loaded',.35,P);else if(v.type==='dry')say('hook',.6);
    if(b.look)b.look.tell(v);
  }
  let sparks=null;
  const fxOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  // ---------- what is said ----------
  const K=k=>`<kbd>${k}</kbd>`;
  function line(){
    const g=S.gun,r=S.ride;
    if(g){if(S.tells>0&&S.said)return S.said;const l=g.S.bolts,a=S.aim;if(!a)return l.every(b=>b.st==='holds')?`No bolt left: ${K('LMB')} winds your oldest rope back in`:'A bolt is laid in';return a.kind==='holds'?`${K('LMB')} shoot · ${round(a.long)} m`:a.kind==='iron'?'Iron: it rings off':a.kind==='flat'?'Too flat':a.kind==='foe'?`${K('LMB')} shoot`:'Too far';}
    if(r){const c=climb().state,t=tug();return r.off?'Onto your feet':c.ledge?`${K('Space')} onto the ledge`:t>.45?r.h.hauls?'He moves: hold still!':'Hold on':r.h.weary?'Tired: hang still and rest':rides.stone()?`${K('LMB')} ½ s: a pick into the rock`:r.blocked>0?'Rock in the way':`${K('W')} on · ${K('S')} brake · ${K('Space')} let go`;}
    return '';
  }

  // ---------- the play ----------
const demo=level.demo;level.demo=(sc,q,fight)=>{
    base=room=demo(sc,q,fight);p=q;body=level.body||null;
    if(body){near=body.near;for(const b of all)b.mine=body.part(b.part);was=near.S.more||null;let end=null;near.S.more={get part(){return mine();},get next(){return !was?end:was.part===mine()?was.next:was;},set next(m){if(was)was.next=m;else end=m;}/* (what was there before stays, and more may be hung on behind) */,F:(x,y,z,most=1e9)=>{const d=was&&was.part===mine()?min(most,was.F(x,y,z,most)):most;return all.some(here_)?min(d,F(x,y,z,d)):d;}};}
    const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark&&v3?a=>{for(let i=0;i<3;i++)fight.spark(v3.set(a.x,a.y,a.z),'rock',16);}:null;
    if(typeof harpoonLook!=='undefined'&&(level.world||level.outside)){for(const b of all)b.look=harpoonLook(sc,level,b,S,fight&&fight.layer);}
    const fx=S.fx=fxOf(base);if(fx&&fx.mark){const {chips,dust,mark}=fx,wood=(a,e=.25)=>{const w=a&&a.x!==undefined&&whose(a,e);return !!w&&w.what==='wood';};fx.chips=(a,n,c,e)=>e&&e.tint||!wood(a)?chips(a,n,c,e):chips(a,n,c,{size:.03,...e,tint:WOOD()});fx.dust=(a,n,c,e)=>wood(a)?undefined:dust(a,n,c,e);fx.mark=(e,d)=>{if(d&&d.at&&wood(d.at))return;return mark(e,d);};}
    // (On a rope of these you are "on a rope" for all that asks: he moves away from under you, nothing throws you, no fall is counted.)
    if(room.sticks){const d=Object.getOwnPropertyDescriptor(room.sticks,'swinging');Object.defineProperty(room.sticks,'swinging',{configurable:true,enumerable:true,get(){return !!S.ride||(d.get?d.get.call(room.sticks):d.value);}});/* (where such a rope holds in him: full-room.js) */const hung=room.sticks.hangs;room.sticks.hangs=()=>{const r=S.ride,q=r&&r.q;return q?here(q.b.world(q.rope.B)):hung?hung():null;};}
    const own=level.hints.length-5,part=level.part,urgent=level.urgent;level.hints.splice(own,0,'');level.part=a=>{const l=line();if(l){if(level.hints[own]!==l)level.hints[own]=l;return own;}return part(a);};level.urgent=()=>!!(S.gun||S.ride)||!!(urgent&&urgent());
    // (The line of words leaves the gun free: up in the sky as long as you stand there; on the rope it goes after some seconds, if there is nothing new to say.)
    if(typeof document!=='undefined'){const e=document.createElement('style');e.textContent='body.harpoon-gun #climbHint{bottom:auto;top:4.5vh}body.harpoon-quiet #climbHint{opacity:0;transition:opacity .5s}';document.head.appendChild(e);}
    if(typeof ropeFlies!=='undefined'&&typeof document!=='undefined'&&sc)flies=ropeFlies(sc);
    const mark=typeof document!=='undefined'?eMark():null;let hang=null,legs=null,then=typeof performance!=='undefined'?performance.now():0;
    const nav=typeof document!=='undefined'&&document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> Hands on the harpoon gun, a rope · on a rope: <kbd>W</kbd> <kbd>S</kbd> along it, <kbd>Space</kbd> let go</span>');
    return Object.assign(Object.create(base),{harpoon:level.harpoon,
      key(code){
        if(S.gun){if(code==='KeyE'||code==='Space'){unman();return 'eat';}if(code==='KeyF'||code==='Enter'){S.fire=true;return 'eat';}if(/^(KeyX|KeyB|KeyR|KeyQ|KeyG|Digit|Item)/.test(code))return 'eat';}
        else if(S.ride){if(S.ride.off)return code==='Space'||code==='KeyE'?'eat':base.key(code);if(code==='Space'){if(S.ride.ledge||S.ride.t-S.ride.glow<.4)rides.onto();else rides.leave('jump');return 'eat';}if(/^(KeyX|KeyB|KeyE|KeyQ|KeyG|Item:(next|before|bomb|rope)|Shift)/.test(code))return 'eat';}
        else if(code==='KeyE'&&!rides.S.want){const n=S.near=reach();if(n&&(n.what==='gun'?man(n.b):rides.hook(n)))return 'eat';}
        if(code==='Minus'||code==='KeyT'||code==='BracketLeft'||code==='BracketRight'){rides.leave('put');if(S.gun){S.gun=null;open();}if(code==='Minus')for(const b of all)Object.assign(b.S,R.make(b.q));}
        return base.key(code);
      },
      mouse(button,down){
        if(S.gun){if(down&&button===0)S.fire=true;return true;}
        const i=button===0?0:button===2?1:-1;if(i>=0){if(S.ride){if((down?rides.press(i):rides.lift(i))==='eat')return true;}else if(rides.S.want&&rides.S.want.i===i)return true;}
        return base.mouse(button,down);
      },
      body(dt){const b=base.body(dt);lost();return !!(S.gun||S.ride)||b;},
      hold(dt){if(S.gun)holdGun(dt);else if(S.ride){rides.hold(dt);if(!S.ride&&climb().active)base.hold(dt);}else base.hold(dt);if(S.gun)S.last=at(p);if(S.ride)rides.S.last=at(p);},
      update(dt){base.update(dt);step(dt);},
      view(camera){
        if(mark){const c=document.body.classList;c.toggle('harpoon-gun',!!S.gun);c.toggle('harpoon-quiet',!!S.ride&&S.ride.t>4&&!S.ride.ledge&&!S.ride.h.weary&&tug()<.45&&!(S.ride.blocked>0));}
        base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;if(!hang&&room.arms&&typeof ropeHang!=='undefined'&&typeof pickLook!=='undefined'&&pickLook.there()){hang=ropeHang(room.arms,fight&&fight.layer);legs=ropeLegs(fight&&fight.layer);}eyes(camera,dt);if(hang)hang.eyes(S.ride,camera,dt);rides.eyes(camera,dt);if(flies)flies.view(camera,dt);
        for(const b of all)if(b.look)b.look.view(camera,dt,body?near.parts.get(b.mine):null,body?body.S.here>=0:true);if(mark)mark(S.gun||S.ride||rides.S.want?null:S.near,camera);
        if(hang){legs(S.ride,camera,dt);hang.show(S.ride,rides.wanted(),camera,climb().state,dt);}
      },
      halt(){if(base.halt)base.halt();S.fire=false;}});
  };
  // At the gun your eyes go up and down behind it with it; each shot knocks it back.
  function eyes(camera,dt){
    const s=S.shake,t=clock*49;if(S.on>.01){const b=S.gun||S.lastGun;if(S.gun)S.lastGun=b;if(b){const q=b.S.pitch*(b.S.pitch>0?.92:.6)-.02*b.S.kick,/* (up: one goes down behind it) */d=R.way(b.S.yaw,q),y=[-sin(b.S.yaw)*sin(q),cos(q),-cos(b.S.yaw)*sin(q)],E=here(b.world(plus(plus(b.S.f.PIVOT,d,-R.STAND-back(b,d,y)-.10*b.S.kick),y,.46))),k=S.gun?S.on:0;if(k){camera.position.x+=(E.x-camera.position.x)*k;camera.position.y+=(E.y-camera.position.y)*k;camera.position.z+=(E.z-camera.position.z)*k;camera.rotation.x+=b.S.kick*.035;}}}
    if(s>.01){camera.position.x+=sin(t)*s*.016;camera.position.y+=sin(t*1.31+1)*s*.024;camera.rotation.z+=sin(t*.9)*s*.010;}
  }
  // (Your eyes a little behind it, so that you see your hands: as far as the rock behind you leaves room.)
  let away_=.28;const back=(b,d,y)=>{let k=.28;if(rocks)for(;k>-.1&&rocks(...b.world(plus(plus(b.S.f.PIVOT,d,-R.STAND-k),y,.46)))<.2;k-=.06);return away_+=(k-away_)*.2;};
  // What E takes: a word at it.
  function eMark(){
    const css=document.createElement('style');css.textContent='#harpoonMark{position:fixed;left:0;top:0;pointer-events:none;opacity:0;white-space:nowrap;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 1px 3px #000,0 0 5px #000}.play #harpoonMark.on{opacity:1}#harpoonMark kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);margin:0 calc(var(--u,2px)*4) 0 0;padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;font:inherit;line-height:calc(var(--u,2px)*12);background:#0b0705d8;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}';document.head.appendChild(css);
    const e=document.createElement('div');e.id='harpoonMark';document.body.appendChild(e);const v=new THREE.Vector3(),inv=new THREE.Matrix4();let shown='';
    return (n,camera)=>{e.classList.toggle('on',!!n);if(!n)return;const s=n.what==='gun'?'the harpoon gun':'the rope';if(s!==shown)e.innerHTML='<kbd>E</kbd>'+(shown=s);camera.updateMatrixWorld();v.set(n.at.x,n.at.y,n.at.z).applyMatrix4(inv.copy(camera.matrixWorld).invert());let x=v.x,y=v.y;const back=v.z>-.05;v.applyMatrix4(camera.projectionMatrix);if(back){const l=hypot(x,y)||1;x=x/l*2;y=y/l*2;}else{x=v.x;y=v.y;}
      e.style.transform=`translate(${round((max(-.7,min(.7,x))+1)/2*innerWidth)}px,${round((1-max(-.2,min(.6,y)))/2*innerHeight)}px) translate(-50%,-50%)`;};
  }
  // Is that a good place for gun i? {room: one can stand behind it, holds: of 100 ways one can aim, so many hold more than 8 m off}. (For whoever builds a level: .1 s.)
  function check(i){
    const b=all[i],f=b.S.f;solid();let room=true,n=0,m=0;for(let y=-60;y<=100;y+=20){const P=b.world(R.behind(f,y*f.side*PI/180));for(const h of [.35,1,1.7])if(rocks(P[0],P[1]+h,P[2])<.26)room=false;}
    for(let y=-110;y<=110;y+=20)for(let q=-25;q<=45;q+=10){const e={f,yaw:y*PI/180,pitch:q*PI/180},a=flight(b,R.muzzle(e),R.way(e.yaw,e.pitch));m++;if(a.kind==='holds'&&a.long>8)n++;}return {room,holds:round(100*n/m)};
  }
  return level.harpoon={all,S,F,check,whose,step,flight,reach,man,unman,ride:rides,here,at,get stands(){return !!p&&p.ground&&!!whose({x:p.x,y:p.y-.05,z:p.z},.22);}};
}
// ITS OWN NUMBERS, for whoever places it (the level editor): [name, word, least, most, step, first].
harpoon.NUMBERS=[['turn','turned (degrees)',-60,60,5,0],['size','how wide its stage is',.85,1.5,.05,1],['deck','a stage of its own (0: it stands on a ledge)',0,1,1,1],['out','without a stage: so far from the wall (m)',1.7,4,.05,1.9],['side','its ropes run off to the right (1) or the left (-1)',-1,1,2,1],['bolts','bolts, and ropes at once',1,6,1,3],['reach','how long a rope is (m)',12,45,1,45]];
// To try it on his foot (?level=veteran&harpoon=1: veteran.js): beside the first camp.
harpoon.TRY=[{u:309,v:-540}];
if(typeof module!=='undefined')module.exports={harpoonRules,harpoon};
