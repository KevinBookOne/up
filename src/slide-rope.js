'use strict';
// THE SLIDE ROPE (?level=slide; &slide=1 on ?level=veteran): in the war his enemies pulled a hawser over a gap in him, from a high post to a low one, and let their men and their loads down it. It still hangs there: hemp with iron wire laid in it, bound with iron where it broke. Hook a pick over it (E, or strike at it), and you are over there: 6 to 16 m/s. Let go whenever you like and fly on; the second pick across it is the brake.
// slideRope(level, list, o): hangs any number of them into a level, beside whatever stands there: call it once, after giantFoes, giantBolts, tornArmour, harpoon. How it looks: slide-rope-look.js, sounds: slide-rope-sound.js, its room: slide-rope-room.js; the riding: rope-ride.js, rope-legs.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js; v: the height one stands at beside the high post), wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still). Its own numbers: slideRope.NUMBERS, below: each may be left out.
// slideRopeRules: its form, as far as the rules need it (pure, Node-tested: slide-rope-tests.js). Its own metres: x along the wall to its low end, y up from the high stage, z out of the wall.
const slideRopeRules=(()=>{
  const {abs,min,max,hypot,sqrt}=Math,R=tautRules,N=R.KIND.slide,clamp=(x,a,b)=>max(a,min(b,x));
  // The two stages, along the rope from their post: [behind it, before it], how deep; ROPE: so far from the wall it runs. Each post is as high as it must be: whoever hangs on the rope clears the edge of the boards.
  const TOP=[-1.75,.95],LOW=[-1.55,3.6],DEEP=2.65,ROPE=1.62,THICK=.032,BAND=5.2;
  // q: {aside: m along the wall (+: to the right, as one looks at it; -: to the left), down: m, bow: so far it hangs down in the middle under somebody (m), deck: 1: stages of its own, 0: its posts stand on ledges of his}; out: how much farther out the rock is at the low end.
  function form(q={},out=0){
    const side=(q.aside===undefined?36:q.aside)<0?-1:1,X=clamp(abs(q.aside===undefined?36:q.aside),12,70),Y=clamp(q.down===undefined?11:q.down,2,X*.62),bow=clamp(q.bow===undefined?.05*X:q.bow,.3,.09*X),D0=hypot(X,Y,out),more=sqrt(D0*D0+4*bow*bow)-D0,deck=q.deck===undefined||!!q.deck;let a=2.8,b=2.4;
    // (Under somebody: so high over the boards, x m before the post.)
    const over=(a,b,end,x)=>{const r=R.rope([0,a,ROPE],[side*X,b-Y,ROPE+out],more),c=end?1-x/X:x/X;return R.under(r,c)[1]+(end?Y:0)-N.HAND;};
    for(let k=0;k<60&&over(a,b,0,TOP[1]+.3)<.12&&a<4.3;k++)a+=.04;for(let k=0;k<60&&min(over(a,b,1,LOW[1]+.2)-.04,over(a,b,1,1.3)+.10)<0&&b<3.6;k++)b+=.04;
    const A=[0,a,ROPE],B=[side*X,b-Y,ROPE+out],L=hypot(X,B[1]-A[1],out),clips=[];for(let s=3.1,i=0;s<L-3;i++){clips.push(s);s+=BAND*(.72+.56*((i*.618+.31)%1));}
    return {side,X,Y,out,A,B,more,deck,clips,ends:[{at:[0,0,0],s:side,H:a,run:TOP,low:false},{at:[side*X,-Y,out],s:-side,H:b,run:LOW,low:true}]};
  }
  const box=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=max(p,q,s);return m<=0?m-r:hypot(max(p,0),max(q,0),max(s,0))-r;},rod=(x,y,z,a,b,r)=>{const e=R.plus(b,a,-1),p=x-a[0],q=y-a[1],s=z-a[2],k=max(0,min(1,(e[0]*p+e[1]*q+e[2]*s)/R.dot(e,e)));return hypot(p-e[0]*k,q-e[1]*k,s-e[2]*k)-r;};
  // What is solid of it (not the rope): metres to it.
  function solid(f,x,y,z){
    let d=9;for(const e of f.ends){const a=(x-e.at[0])*e.s,b=y-e.at[1],c=z-e.at[2],m=max(e.run[0]-a,a-e.run[1],-3.6-b,b-e.H-.5,-1-c,c-DEEP-.2);if(m>1.2){d=min(d,m);continue;}
      if(f.deck){d=min(d,box(a-(e.run[0]+e.run[1])/2,b+.07,c-(DEEP-.7)/2,(e.run[1]-e.run[0])/2,.07,(DEEP+.7)/2,.02));for(const u of beams(e)){d=min(d,box(a-u,b+.33,c-(DEEP-1)/2,.14,.18,(DEEP+1)/2,.03),rod(a,b,c,[u,-2.7,-.6],[u,-.45,DEEP-.75],.13));}}
      d=min(d,rod(a,b,c,[0,-.5,ROPE],[0,e.H+.14,ROPE],.155));if(e.low)d=min(d,rod(a,b,c,[.03,1.05,ROPE],[.03,2.0,ROPE],.235));}
    return d;
  }
  // Where the beams under a stage lie, along it.
  const beams=e=>e.low?[-1.1,.75,2.75]:[-1.25,.55];
  return {N,form,solid,beams,box,rod,TOP,LOW,DEEP,ROPE,THICK};
})();

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.mayEdge; on the walking giant its posts and stages are one more solid beside what is there (near.js: S.more), and both its ends must stand on the same part of him.
function slideRope(level,list,o={}){
  const F=slideRopeRules,R=tautRules,N=F.N,{hypot,min,max,abs,sin,cos,PI,random,round}=Math,{dot,cross,unit}=R;
  const all=list.map((q,i)=>{
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),t=(q.turn||0)*PI/180,Z=[n[0]*cos(t)+n[2]*sin(t),0,n[2]*cos(t)-n[0]*sin(t)],X=cross([0,1,0],Z),b={i,q,X,Z,at:[q.x,q.y,q.z],part:w?w.part:null,mine:-1},rock=J?(x,y,z)=>x*w.n[0]+z*w.n[1]-J.high(x*w.s[0]+z*w.s[1],y):level.stone;
    if(J){const h=face(J,q.u,q.v);b.at=[w.n[0]*h+w.s[0]*q.u,q.v,w.n[1]*h+w.s[1]*q.u];}
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,Z)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+Z[0]*z,b.at[1]+y,b.at[2]+X[2]*x+Z[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,Z)];b.away=v=>[X[0]*v[0]+Z[0]*v[2],v[1],X[2]*v[0]+Z[2]*v[2]];
    // How far his rock stands out there, in its own metres.
    b.out=(x,y,from=5)=>{let z=from;for(let k=0;k<120&&z>-14;k++){const d=rock(...b.world([x,y,z]));if(d<.01)break;z-=max(.02,d*.7);}return z;};
    // (The low stage begins at the middle of what the rock does there.)
    const f0=F.form(q),l=[];for(const e of [-1,0,1,2])for(const y of [-.2,.9,1.8])l.push(b.out(f0.ends[1].at[0]+e*f0.ends[1].s,f0.ends[1].at[1]+y,14));l.sort((a,c)=>a-c);b.f=F.form(q,l[round(l.length*.6)]);b.rope=R.rope(b.f.A,b.f.B,b.f.more);b.id=i;b.clips=b.f.clips;b.lean=[0,0];b.vlean=[0,0];b.b=b;return b;
  });
  function face(J,u,v){const l=[];for(const e of [-1.4,-.7,0,.7])for(const f of [-.2,.8,1.8])l.push(J.high(u+e,v+f));l.sort((a,c)=>a-c);return l[round(l.length*.6)];}
  let body=null,p=null,room=null,near=null,was=null,rocks=null,fx=null,flies=null;
  const mine=()=>body?body.S.here:-1,here_=b=>!body||b.mine===body.S.here,on=()=>!body||!body.S.wait&&all.some(here_),at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- sounds, bits ----------
  function heard(v,P){if(!P||!p)return {v,pan:0};const q=here(P),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/20),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const say=(k,v=1,P=null,e)=>{if(typeof audio!=='undefined'&&audio.part&&typeof slideRopeSound!=='undefined')audio.part(slideRopeSound.next(k),{...heard(v,P),rate:slideRopeSound.RATE,...e});};
  const noise=(P,loud)=>{if(typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(here(P),loud);};// (noise.js: who listens hears it; without that file: nothing)
  const WOOD=()=>random()<.5?[.46,.40,.31]:[.30,.26,.20];
  // ---------- what is solid ----------
  let hot=null;
  function S3(x,y,z,most=1e9){let d=most;for(const b of all){if(!here_(b))continue;const P=b.own([x,y,z]),f=b.f,m=max(-2.5-P[0]*f.side,P[0]*f.side-f.X-2.5,-f.Y-4-P[1],P[1]-5.2);if(m>=d)continue;if(m>1.5){d=m;continue;}const t=F.solid(f,...P);if(t<d){d=t;hot=b;}}return d;}
  function whose(q,most=.16){if(!on())return null;const P=at(q);hot=null;const d=S3(P[0],P[1],P[2],most),h=hot;return h&&d<most&&!(rocks&&rocks(P[0],P[1],P[2])<d-.02)?h:null;}
  (level.more=level.more||[]).push(S3);// (a level that stands still asks these itself: slide-rope-room.js)
  const surface=level.surface,may=level.mayEdge,bareWood=b=>b&&{kind:'wood',tile:-1};
  level.surface=(q,n)=>{const w=whose(q);return w?{...bareWood(w),lean:n.y<-.3}:surface(q,n);};
  level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=whose({x,y:y-.05,z},.2);if(!w)return true;const q=w.own(at({x,y,z}));return w.f.deck&&w.f.ends.some(e=>{const a=(q[0]-e.at[0])*e.s,c=q[2]-e.at[2];return abs(q[1]-e.at[1])<.12&&a>e.run[0]+.15&&a<e.run[1]-.15&&c>-.3&&c<F.DEEP-.15;});};
  // The rock and all else that is solid but these here.
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine());if(!q)return 8;const d=near.own(q,x,y,z);return was&&was.part===mine()?min(d,was.F(x,y,z,d)):d;}:(x,y,z)=>{let d=level.stone(x,y,z);for(const f of level.more)if(f!==S3)d=min(d,f(x,y,z,d));return d;});
  // ---------- his moves ----------
  const M=()=>body?body.jolts.M:room&&room.giant?room.giant.M:room&&room.course?room.course.M:null,STILL={drag:[0,0,0],blow:[0,0,0],heave:0},moves=()=>{const m=M();return m?m.S:STILL;},tug=()=>{const s=moves();return min(1,max(hypot(...s.drag)/14,hypot(...s.blow)*1.2,abs(s.heave)*.9));};
  // ---------- the climber on it ----------
  const keys=()=>typeof game!=='undefined'&&game?game.keys:o.keys||new Set(),climb=()=>room.climb;
  /* (Not p.load: his pull sets that, too, carry.js; who carries a thing has it in both hands: 'bomb', diamond.js.) */const free=()=>{const s=climb().state;return s.mode!=='mantle'&&s.hands.every(h=>h.st!=='bomb')&&s.hands.some(h=>h.st==='free'||h.st==='stuck')&&!(room.sticks&&(room.sticks.swinging||room.sticks.state&&room.sticks.state.hand>=0));};
  // The iron stays pressed by itself, as if S were held (W and Space: as ever): stopped over the low boards, till he is calm and you are set down: else his pull draws you back up the rope, off them.
  const PRESSED={has:c=>c==='KeyS'||keys().has(c)},overLow=()=>{const r=S.ride;if(!r||r.off||r.t<.8||abs(r.h.v)>.7)return false;const e=r.q.b.f.ends[1],q=r.q.b.own(at(p)),a=(q[0]-e.at[0])*e.s,y=q[1]-e.at[1];return a>e.run[0]&&a<e.run[1]-.3&&y>-.3&&y<1.05;};
  // Nor does it ever draw you up it, against the high post, when you have just hooked on: pressed as long as it is stronger than your own weight on the slope (its sum as in tautRules.along).
  const drawnUp=()=>{const r=S.ride;if(!r||r.off||r.h.v>.05)return false;const t=R.tangent(r.q.rope,r.h.c).t,m=moves(),b=r.q.b;return t[1]<0&&dot(b.into(m.drag),t)*.45+dot(b.into(m.blow),t)*9-R.G*t[1]<0;},held=()=>{const k=keys();return !k.has('KeyW')&&!k.has('ArrowUp')&&(overLow()||drawnUp())?PRESSED:k;};
  const ride=ropeRide({level,N,room:()=>room,body:()=>p,all:()=>on()?all.filter(here_):[],at,here,moves,tug,keys:held,say,fx:()=>fx,flies:()=>flies||level.flies||null,noise,free,calm:()=>{const m=M();return !m||!(m.tell&&m.tell())&&tug()<.1;},on(e,d){
    if(e==='hit'){noise(at(p),.8);const b=d.q,i=d.end>0?1:0;b.vlean[i]+=.35;if(fx){const P=here(b.world([b.f.ends[i].at[0]+b.f.ends[i].s*.3,b.f.ends[i].at[1]+1.6,b.f.ends[i].at[2]+F.ROPE]));fx.chips(P,{x:0,z:0},16,{size:.02,speed:1.6,life:1,tint:[.42,.33,.20]});fx.dust(P,{x:0,z:0},4,{size:.16,life:1.4});}}
    // (Hooked on as one flies back towards the high post, thrown up by him: too near it to run out on the slope: the iron bites at once, the speed goes into your swing.)
    if(e==='grab'){say('creak',.6,at(p));const r=S.ride,h=r.h,{t}=R.tangent(d.q.rope,d.c),up=h.v*t[1]>0,left=(t[1]<0?d.c:1-d.c)*d.q.rope.D-N.START;if(up&&h.v*h.v>2*R.G*abs(t[1])*max(0,left)){const v=d.q.b.away(t);for(const k of [0,2])r.ov[k]+=v[k]*h.v*.4;h.v=0;}}}}),S=ride.S;
  // ---------- each step ----------
  function step(dt){
    ride.step(dt);if(flies)flies.step(dt);if(!on())return;solid();const m=moves(),r=S.ride;
    for(const b of all){if(!here_(b))continue;const mineIs=r&&r.q===b;if(!mineIs)R.sway(b.rope,dt,{at:null,pull:b.into(m.drag)});
      // (Its posts give way a little to whoever hangs on it, and to his moves.)
      const load=mineIs&&!r.off?1:0,c=mineIs?r.h.c:.5;for(const i of [0,1]){const to=load*(i?c:1-c)*.016+(b.rope.w[1]+b.rope.sag)*-.0008;b.vlean[i]+=((to-b.lean[i])*420-b.vlean[i]*11)*dt;b.lean[i]+=b.vlean[i]*dt;}}
    if(typeof audio!=='undefined'&&audio.partLoop&&typeof slideRopeSound!=='undefined'){const v=r?abs(r.h.v):0,k=min(1,v/16);audio.partLoop('slide rope',slideRopeSound.next('run'),v>.8?.10+.75*k:0,0,.62+.62*k,slideRopeSound.RATE);audio.partLoop('slide wind',slideRopeSound.next('wind'),v>3?.9*k*k:0,0,.75+.5*k,slideRopeSound.RATE);audio.partLoop('slide brake',slideRopeSound.next('brake'),r&&r.brake>.2&&v>.6?(.25+.75*k)*r.brake:0,.12*(r?r.main?-1:1:0),.75+.5*k,slideRopeSound.RATE);}
  }
  const fxOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  // ---------- what is said ----------
  const K=k=>`<kbd>${k}</kbd>`;
  function line(){
    const r=S.ride;if(!r)return '';const s=climb().state;if(s.ledge)return `${K('Space')} onto the ledge`;if(r.h.weary)return 'Tired: hang still and rest';if(r.blocked>0)return 'Rock in the way';if(r.alone)return `${K('1')} pickaxe back: up it one needs both hands`;
    return r.h.slides?`${K('S')} brake · ${K('Space')} let go`:`${K('W')} on · ${K('S')} hold · ${K('Space')} let go`;
  }
  // ---------- the play ----------
  const demo=level.demo;level.demo=(sc,q,fight)=>{
    const base=room=demo(sc,q,fight);p=q;body=level.body||null;
    if(body){near=body.near;for(const b of all)b.mine=body.part(b.part);was=near.S.more||null;let end=null;near.S.more={get part(){return mine();},get next(){return !was?end:was.part===mine()?was.next:was;},set next(m){if(was)was.next=m;else end=m;}/* (what was there before stays, and more may be hung on behind) */,F:(x,y,z,most=1e9)=>{const d=was&&was.part===mine()?min(most,was.F(x,y,z,most)):most;return all.some(here_)?min(d,S3(x,y,z,d)):d;}};}
    if(typeof slideRopeLook!=='undefined'&&(level.world||level.outside))for(const b of all)b.look=slideRopeLook(sc,level,b,S);
    if(typeof ropeFlies!=='undefined'&&typeof document!=='undefined'&&sc)flies=ropeFlies(sc);
    fx=level.fxHere=fxOf(base);if(fx&&fx.mark){const {chips,dust,mark}=fx,wood=(a,e=.25)=>!!(a&&a.x!==undefined&&whose(a,e));fx.chips=(a,n,c,e)=>e&&e.tint||!wood(a)?chips(a,n,c,e):chips(a,n,c,{size:.03,...e,tint:WOOD()});fx.mark=(e,d)=>{if(d&&d.at&&wood(d.at))return;return mark(e,d);};}
    // (On a rope of these you are "on a rope" for all that asks: he moves away from under you, nothing throws you, no fall is counted.)
    if(room.sticks){const d=Object.getOwnPropertyDescriptor(room.sticks,'swinging');Object.defineProperty(room.sticks,'swinging',{configurable:true,enumerable:true,get(){return !!S.ride||(d.get?d.get.call(room.sticks):d.value);}});
      // (Where such a rope holds in him: full-room.js. The top of the nearer post.)
      const more=room.sticks.hangs;room.sticks.hangs=()=>{const r=S.ride;return r?here(r.q.b.world(r.h.c<.5?r.q.rope.A:r.q.rope.B)):more?more():null;};}
    const own=level.hints.length-5,part=level.part,urgent=level.urgent;level.hints.splice(own,0,'');level.part=a=>{const l=line();if(l){if(level.hints[own]!==l)level.hints[own]=l;return own;}return part(a);};level.urgent=()=>!!S.ride||!!(urgent&&urgent());
    if(typeof document!=='undefined'){const e=document.createElement('style');e.textContent='body.slide-quiet #climbHint{opacity:0;transition:opacity .5s}';document.head.appendChild(e);}
    const mark=typeof document!=='undefined'?eMark():null;let then=typeof performance!=='undefined'?performance.now():0,legs=null,hang=null;
    const nav=typeof document!=='undefined'&&document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span><kbd>E</kbd> or a strike at it: a pick over the slide rope · <kbd>S</kbd> or the free hand: brake · <kbd>W</kbd> legs up: faster · <kbd>Space</kbd> let go</span>');
    return Object.assign(Object.create(base),{slideRope:level.slideRope,
      key(code){
        if(S.ride){if(S.ride.off)return code==='Space'||code==='KeyE'?'eat':base.key(code);if(code==='Space'){if(S.ride.ledge||S.ride.t-S.ride.glow<.4)ride.onto();else ride.leave('jump');return 'eat';}if(/^(KeyX|KeyB|KeyE|KeyQ|KeyG|Item:(next|before|bomb|rope)|Shift)/.test(code))return 'eat';}
        else if(code==='KeyE'&&!S.want){const n=S.near=ride.reach();if(n&&ride.hook(n))return 'eat';}
        if(code==='Minus'||code==='KeyT'||code==='BracketLeft'||code==='BracketRight')ride.leave('put');
        return base.key(code);
      },
      mouse(button,down){
        const i=button===0?0:button===2?1:-1;if(i>=0){
          if(S.ride){const w=down?ride.press(i):ride.lift(i);if(w==='eat')return true;}
          else if(S.want&&S.want.i===i)return true;
          else if(down&&climb().state.hands[i].st==='free'&&(climb().state.mode==='free')){const n=ride.looksAt();if(n&&ride.hook(n,i))return true;}
        }return base.mouse(button,down);
      },
      body(dt){const b=base.body(dt);ride.lost(on());return !!S.ride||b;},
      hold(dt){if(S.ride){ride.hold(dt);if(!S.ride&&climb().active)base.hold(dt);}else base.hold(dt);if(S.ride)S.last=at(p);},
      update(dt){base.update(dt);ride.lost(on());/* (put somewhere else in this very step, a camp's fade: no picture of him there with the rope) */step(dt);},
      view(camera){
        if(mark)document.body.classList.toggle('slide-quiet',!!S.ride&&S.ride.t>3&&!S.ride.ledge&&!S.ride.h.weary&&S.ride.h.slides&&!(S.ride.blocked>0));
        base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;if(!hang&&room.arms&&typeof ropeHang!=='undefined'&&typeof pickLook!=='undefined'&&pickLook.there()){hang=ropeHang(room.arms,fight&&fight.layer);}if(hang)hang.eyes(S.ride,camera,dt);ride.eyes(camera,dt);if(flies)flies.view(camera,dt);
        for(const b of all)if(b.look)b.look.view(camera,dt,body?near.parts.get(b.mine):null,body?body.S.here>=0:true);if(mark)mark(S.ride||S.want?null:S.near,camera);
        if(hang){legs=legs||ropeLegs(fight&&fight.layer);legs(S.ride,camera,dt);hang.show(S.ride,ride.wanted(),camera,climb().state,dt);}
      },
      halt(){if(base.halt)base.halt();if(S.ride)S.ride.press=false;}});
  };
  // What E takes: a word at it.
  function eMark(){
    const css=document.createElement('style');css.textContent='#slideMark{position:fixed;left:0;top:0;pointer-events:none;opacity:0;white-space:nowrap;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 1px 3px #000,0 0 5px #000}.play #slideMark.on{opacity:1}#slideMark kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);margin:0 calc(var(--u,2px)*4) 0 0;padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;font:inherit;line-height:calc(var(--u,2px)*12);background:#0b0705d8;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}';document.head.appendChild(css);
    const e=document.createElement('div');e.id='slideMark';e.innerHTML='<kbd>E</kbd>the rope';document.body.appendChild(e);const v=new THREE.Vector3(),inv=new THREE.Matrix4();
    return (n,camera)=>{e.classList.toggle('on',!!n);if(!n)return;camera.updateMatrixWorld();v.set(n.at.x,n.at.y,n.at.z).applyMatrix4(inv.copy(camera.matrixWorld).invert());let x=v.x,y=v.y;const back=v.z>-.05;v.applyMatrix4(camera.projectionMatrix);if(back){const l=hypot(x,y)||1;x=x/l*2;y=y/l*2;}else{x=v.x;y=v.y;}
      e.style.transform=`translate(${round((max(-.7,min(.7,x))+1)/2*innerWidth)}px,${round((1-max(-.2,min(.6,y)))/2*innerHeight)}px) translate(-50%,-50%)`;};
  }
  // Is that a good place for rope i? How much room there is along it for whoever hangs on it (m, the least; at: how far along), and round its stages. (For whoever builds a level: .1 s.)
  function check(i){
    const b=all[i],f=b.f;solid();let least=9,where=0;for(let c=1.2/b.rope.D;c<1-1.3/b.rope.D;c+=.4/b.rope.D){const P=R.under(b.rope,c);for(const h of [.15,.6,1.2,1.9,2.4]){const Q=b.world([P[0],P[1]-N.HAND+h,P[2]]),d=rocks(...Q);if(d<least){least=d;where=c*b.rope.D;}}}
    return {least:+least.toFixed(2),at:+where.toFixed(1),long:+b.rope.D.toFixed(1),posts:[f.A[1],f.B[1]+f.Y].map(v=>+v.toFixed(2)),low:f.out};
  }
  return level.slideRope={all,S,F:S3,check,whose,step,ride,here,at,get stands(){return !!p&&p.ground&&!!whose({x:p.x,y:p.y-.05,z:p.z},.22);}};
}
// ITS OWN NUMBERS, for whoever places it (the level editor): [name, word, least, most, step, first].
slideRope.NUMBERS=[['turn','turned (degrees)',-40,40,5,0],['aside','so far along the wall is its low end (m; less than 0: to the left)',-70,70,1,36],['down','and so far down (m)',2,30,1,11],['bow','so far it hangs down in the middle under somebody (m)',.3,5,.1,1.8],['deck','stages of its own (0: its posts stand on ledges)',0,1,1,1]];
// To try it on his foot (?level=veteran&slide=1: veteran.js): its low end is 14 m to the left of the first camp, its high end 18 m over it on the right.
slideRope.TRY=[{u:329,v:-522,aside:-28,down:14}];
if(typeof module!=='undefined')module.exports={slideRopeRules,slideRope};
