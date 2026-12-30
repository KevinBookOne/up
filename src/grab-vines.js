'use strict';
// VINES THAT GET YOU: dark red, with hooks of bone, on a piece of his rock; they reach for whoever climbs there. Hard to pass, but it can be done; burning oil clears them (oil-lamps.js), and then it is easy.
// How they play. They feel the blow of a pick. An arm near it rises off the rock, its hooks open, it glows from its root to its tip and creaks: the sign, one second long, always the same; then it lashes at that pick. Whoever has moved that hand on by then is gone; whoever hangs still is caught. So: go on, hand over hand, without a rest.
// Caught: it winds round the pick, drags you down with it and takes your energy. Shake it off as you shake off the creatures (the mouse, left and right); a quick click of the free pick cuts it, also before it strikes; a jump tears you loose. After HOLD s it pulls you off the wall and lets go by itself: never more than a fall.
// One arm at a time. None while he moves or is about to, none just after a fall, none at who stands. Bullets do nothing to them.
// grabRules: the numbers; grabPatch: one such place, told in the metres of what it grows on; grabHold: what it does to a climber (all pure, Node-tested: tests/grab-vines-tests.js). grabVines(level, list, o): hangs them into any level; grabPlay: the browser's part; how they look: grab-vines-look.js.
// list: {u, v (as o.place knows them; on the giant: his wall's own numbers) or at: [x, y, z] near the face and out: [x, 0, z] the way out of it, w, h: how wide and high (m), turn: turned on the rock by so many degrees, to the left, size: so many times as large, seed: other dice, wall: its id, id: a name, for a lamp}. o: {place(q, u, v) -> [x, y, z], again: s until they grow anew after a fire (0: never), key: a key that brings all back}.
const grabRules=(()=>{
  const {min,max,hypot}=Math,ease=k=>(k=max(0,min(1,k)),k*k*(3-2*k));
  // SEES: from so far their tips turn to you. REACH: an arm rises only for a pick so near to its root. (m)
  const SEES=8,REACH=2.1;
  // WARN: the sign; LASH: from there until it is where that pick was (s); HIT: caught, if a pick is so near to that place (m, along the rock). FELT: so long after the blow an arm rises; FRESH: later than that by so much it has not felt it; STILL: who strikes no blow for so long it finds as well (s).
  const WARN=1,LASH=.14,HIT=.42,FELT=.12,FRESH=.25,STILL=1.2;
  // GAP: from the end of one lash until the next arm rises: first, and once they are all awake: WAKES s after one has come among them. So whoever goes through quickly meets few.  AGAIN: before the same arm does; CALM: after you got free; SHY: after one was cut: so cutting buys time; FELL: after a fall. SOON: none rises if he moves within so long after the lash. (s)
  const GAP=[.5,.15],WAKES=4.5,AGAIN=2.4,CALM=2.4,SHY=1.8,FELL=2,SOON=.4;
  // HOLD: it holds you no longer than this (s), PULL: so fast your picks plough down through the rock (m/s), DRAIN: energy a second. CLING: energy a second, all the while one hangs among them: small tendrils cling to him (not while he moves). So nobody waits in there. Being caught costs a good climber a metre and some two seconds: some get up all the same; caught twice, hardly anybody.
  const HOLD=1.8,PULL=1.1,DRAIN=14,CLING=4.7;
  // SLAP: it lies on the rock where it missed you, BACK: drawn back again; CUT: until an arm that was cut has grown anew. (s) NEAR: a pick cuts it, if it passes so near; WIDE: the one that has risen; BESIDE, OFF: it rises so far beside your pick, and before the rock (m).
  const SLAP=.35,BACK=.5,CUT=20,NEAR=.15,WIDE=.34,BESIDE=.34,OFF=.24;
  // THE FIRE. Oil runs down, creeps aside, climbs a little (m/s): so long after it touched them each place begins to burn. BURN: so long it burns; HEAT: from so near it throws you off (m); GLOW: so long the ash glows on; GROW: they grow back in so many s, once you are AWAY m from them.
  const DOWN=2.1,SIDE=1.15,UP=.7,BURN=3.6,HEAT=.55,GLOW=26,GROW=4,AWAY=2.5;
  // How long after the oil has touched them at (0, 0) it burns at (a, b): aside, up. (The same line is in the shader: grab-vines-look.js.)
  const when=(a,b)=>hypot(a/SIDE,b<0?b/DOWN:b/UP);
  // One arm: how long, how far apart their roots are (m).
  const LONG=[1.5,2.1],APART=[1.65,1.5],ARMS=(w,h)=>[max(1,Math.round(w/APART[0])),max(1,Math.round(h/APART[1]))];
  return {ease,SEES,REACH,WARN,LASH,HIT,FELT,FRESH,STILL,GAP,WAKES,AGAIN,CALM,SHY,FELL,SOON,HOLD,PULL,DRAIN,CLING,SLAP,BACK,CUT,NEAR,WIDE,BESIDE,OFF,DOWN,SIDE,UP,BURN,HEAT,GLOW,GROW,AWAY,when,LONG,APART,ARMS,N:20};
})();

// One place where they grow. o: {F(x, y, z): metres to the rock there (FAR where it is not made yet), at: the middle of it, near the face, out: [x, 0, z] the way out, w, h, seed, again, FAR}.
// seat(made): finds their roots on the rock; true once it is done. update(dt, you): you: {at: the middle of your body, hangs: you hang on the wall, quiet: no lash now, picks: [{at: [x, y, z], age: s since it bit} or null, the same]}. look(dx): the mouse went dx pixels aside. light(p): burning oil touches them there. hit(o, d): where a ray meets an arm. cut(arm). reset().
// arms: each {st, t, root, n, ..}; st: 'rest', 'warn', 'lash', 'slap', 'hold', 'back', 'cut', 'burnt'. held: the arm that has you, or null. events: {type: 'sign', 'lash', 'slap', 'catch', 'free' (how: 'shake', 'cut', 'jump', 'let'), 'tear', 'cut', 'fire', 'burnt', 'grown', arm}. curve(arm): where it runs, N points.
function grabPatch(o){
  const R=grabRules,{min,max,hypot,sin,cos,abs,floor,PI,exp}=Math,FAR=o.FAR??8,F=o.F,n=o.out,s=[n[2],0,-n[0]],big=o.size||1,w=o.w*big,h=o.h*big,W=w/2,H=h/2,again=o.again??0,tilt=(o.turn||0)*PI/180,ct=cos(tilt),st=sin(tilt);
  let seed=o.seed||4242;const die=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),add=(p,q,k=1)=>[p[0]+q[0]*k,p[1]+q[1]*k,p[2]+q[2]*k],mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k],unit=v=>{const l=hypot(...v)||1;return [v[0]/l,v[1]/l,v[2]/l];};
  // u, v: aside and up, in the turned rectangle; fire asks only what lies under what: when(du, dv).
  const place=(u,v,out=0)=>{const a=u*ct-v*st,b=u*st+v*ct;return [o.at[0]+s[0]*a+n[0]*out,o.at[1]+b,o.at[2]+s[2]*a+n[2]*out];},uv=p=>{const x=p[0]-o.at[0],y=p[1]-o.at[1],z=p[2]-o.at[2],a=x*s[0]+z*s[2];return [a*ct+y*st,y*ct-a*st,x*n[0]+z*n[2]];},when=(du,dv)=>R.when(du*ct-dv*st,du*st+dv*ct);
  const normal=(p,e=.08)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // From outside straight in to the rock: {p, n}; null: none there.
  function face(u,v,from=3){let e=from;for(let i=0;i<70&&e>-4;i++){const p=place(u,v,e),d=F(...p);if(d>=FAR-.01)return null;if(d<.012)return {p,n:normal(p)};e-=max(.012,d*.8);}return null;}
  const S={t:0,arms:[],seated:false,held:null,heldT:0,limb:null,gap:0,calm:0,watch:0,wake:0,near:Infinity,fire:null,burnt:0,grown:1,events:[],shake:null,dx:0,signs:0,catches:0,misses:0},tell=(type,arm,d)=>S.events.push({type,arm,...d});
  // ---------- their roots, and how each lies there ----------
  function seat(made=()=>true){
    if(S.seated)return true;if(!made(o.at))return false;const [nx,ny]=R.ARMS(w,h);
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const u=((i+.5+(die()-.5)*.5+(j%2?.18:-.18))/nx-.5)*w,v=((j+.5+(die()-.5)*.5)/ny-.5)*h,f=face(max(-W+.1,min(W-.1,u)),v),L=R.LONG[0]+(R.LONG[1]-R.LONG[0])*die(),a=-PI/2+(die()-.5)*2.5,q={i:S.arms.length,u,v,L,a,phase:die()*6.28,dice:die(),st:'rest',t:0,cool:die()*1.5,turn:0,raise:0,open:0,glow:0,aim:null,from:null,bed:[]};
      if(!f)continue;q.root=f.p;q.n=f.n;
      // Where it lies: along the rock, from its root on.
      for(let k=0;k<=8;k++){const e=face(u+cos(a+k*.09*(q.dice-.5)*6)*L*k/8,v+sin(a+k*.09*(q.dice-.5)*6)*L*k/8);q.bed.push(e?add(e.p,e.n,.05):q.bed[k-1]||f.p);}S.arms.push(q);
    }
    return S.seated=true;
  }
  // ---------- where an arm runs ----------
  // Its points, from the root to the tip, into out[k]: at rest along the rock, its end curled up; rising like a snake; stretched to where it strikes; wound round what it has caught.
  const N=R.N;
  function curve(q,out=[],you=S.you){
    const t=S.t,rise=q.raise,L=q.L,to=q.tip||q.root,K=(l,i)=>l[max(0,min(l.length-1,i))],r=q.root,m=q.n;
    // (rest) the bed, softly drawn through, off the rock by its own swelling; its last third curls.
    for(let k=0;k<=N;k++){
      const x=k/N,e=x*8,i=floor(e),f=e-i,a=K(q.bed,i-1),b=K(q.bed,i),c=K(q.bed,i+1),d=K(q.bed,i+2),p=[0,0,0];
      for(let j=0;j<3;j++)p[j]=.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f);
      const breath=sin(t*1.15+q.phase+x*3.4),lift=.05+.13*sin(PI*min(1,x*1.15))*(1+.35*breath)+.07*q.turn*x;
      for(let j=0;j<3;j++)p[j]+=m[j]*lift;const side=.055*x*sin(t*.8+q.phase*2+x*5);p[0]+=s[0]*side;p[2]+=s[2]*side;p[1]+=.03*x*sin(t*.63+q.phase);out[k]=p;
    }
    // Its curled end: a snail's turn that opens as it wakes and points at you.
    {const k0=round_(N*.62),b=out[k0],a=out[k0-1],dir=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),C=(1-.75*q.turn)*(1-rise)*5.2;let g=0,p=b;const e=unit(add(m,dir,-(m[0]*dir[0]+m[1]*dir[1]+m[2]*dir[2])));let D=dir;
      if(q.turn>0&&you){const v=unit([you.at[0]-b[0],you.at[1]-b[1],you.at[2]-b[2]]);D=unit(mix(dir,add(v,m,.5),.75*q.turn));}
      const E=unit(add(e,D,-(e[0]*D[0]+e[1]*D[1]+e[2]*D[2]))),l=L/N;for(let k=k0+1;k<=N;k++){const x=(k-k0)/(N-k0);g+=C*x*.42*(1/(N-k0))*7/5.2;p=[0,1,2].map(j=>p[j]+(D[j]*cos(g)+E[j]*sin(g))*l*(1-.35*x));out[k]=p;}}
    if(rise>0){
      // Off the rock: from the root out, over, to its tip.
      const o1=add(add(r,m,.30+.42*(1-q.stretch)),[0,1,0],.16*(1-q.stretch)),far=dist(r,to),o2=add(add(to,m,.16+.10*(1-q.stretch)),unit([r[0]-to[0],r[1]-to[1],r[2]-to[2]]),far*.30*(.4+.6*q.stretch)),tremble=q.st==='warn'?.022*q.glow:q.st==='hold'?.012:0;
      for(let k=0;k<=N;k++){const x=k/N,y=1-x,a=y*y*y,b=3*y*y*x,c=3*y*x*x,d=x*x*x,p=[0,1,2].map(j=>r[j]*a+o1[j]*b+o2[j]*c+to[j]*d+tremble*x*sin(t*61+k*1.9+j*2.1));out[k]=mix(out[k],p,rise);}
    }
    // Wound round it: the last third, three turns.
    if(q.st==='hold'&&S.limb){const k0=round_(N*.62),x=S.limb,A=x.along,g=R.ease(q.t/.22),B=unit(abs(A[1])>.9?[A[1],-A[0],0]:[A[2],0,-A[0]]),C=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];
      for(let k=k0;k<=N;k++){const f=(k-k0)/(N-k0),a=f*3*6.283*g,rr=x.r*(1.15-.15*f),p=[0,1,2].map(j=>x.at[j]+A[j]*(f-.5)*x.long+(B[j]*cos(a)+C[j]*sin(a))*rr);out[k]=mix(out[k],p,g*min(1,(k-k0+1)/2));}}
    return out;
  }
  const round_=Math.round;
  // ---------- catching, letting go ----------
  const gap=()=>R.GAP[0]+(R.GAP[1]-R.GAP[0])*S.wake,active=()=>S.arms.find(q=>q.st==='warn'||q.st==='lash')||null;
  function back(q){q.st='back';q.t=0;q.cool=R.AGAIN;}
  function letGo(how){const q=S.held;if(!q)return;S.held=null;S.limb=null;S.calm=max(S.calm,R.CALM);S.gap=gap();tell(how==='tear'?'tear':'free',q,{how,after:S.heldT});if(q.st==='hold')back(q);}
  // Where it is wound round: the pick, just under your fist. (along: which way it runs, r: how thick.)
  function follow(you){const x=S.limb,p=you.picks[x.i];if(p)Object.assign(x,{at:add(add(p.at,n,.15),[0,-1,0],.09),along:unit([n[0]*.55,-.8,n[2]*.55]),r:.085,long:.22});return !!p;}
  // ---------- each step ----------
  function burns(p){if(!S.fire)return null;const [a,b]=uv(p);if(abs(a)>W+.45||b>H+.45||b<-H-.45)return null;const t=when(max(-W,min(W,a))-S.fire.a,max(-H,min(H,b))-S.fire.b);return S.fire.t-t;}
  // Is it hot there: 0: no; under 1: it will be, so soon; 1: it burns. (Round him, not only at one point.)
  function heat(p){if(!S.fire)return 0;let k=0;for(const [a,b] of [[0,0],[R.HEAT,0],[-R.HEAT,0],[0,R.HEAT*1.5],[0,-R.HEAT*1.5]]){const q=uv(p);if(q[2]>1.6||q[2]<-1.6)return 0;const t=burns(place(q[0]+a,q[1]+b));if(t===null||t>R.BURN)continue;k=max(k,t>=0?1:t>-1.2?1+t/1.25:0);}return k;}
  function update(dt,you){
    S.t+=dt;S.you=you;if(!S.seated)return;const e=uv(you.at),d=hypot(max(0,abs(e[0])-W),max(0,abs(e[1])-H),max(0,abs(e[2])-1));S.near=d;S.wake=max(0,min(1,S.wake+(you.hangs&&d<.3?dt/R.WAKES:-dt/5)));S.watch+=((d<R.SEES-2?1:0)-S.watch)*(1-exp(-dt*2));S.gap=max(0,S.gap-dt);S.calm=max(0,S.calm-dt);if(you.fell)S.calm=max(S.calm,R.FELL);
    // ---------- the fire ----------
    if(S.fire){
      const f=S.fire;f.t+=dt;if(S.held)letGo('let');let left=0;for(const q of S.arms){if(q.st==='burnt')continue;const t=f.t-when(q.u-f.a,q.v-f.b);if(t>=R.BURN*.45){q.st='burnt';q.t=0;q.raise=q.glow=0;}else left++;if(q.st==='warn'||q.st==='lash')back(q);}
      if(!f.done&&!left&&f.t>f.long+R.BURN){f.done=true;S.burnt=1;S.grown=0;tell('burnt',null);}
      if(f.done&&again>0&&f.t>f.long+R.BURN+again&&d>R.AWAY)regrow();
      if(f.done||S.fire===null)return;
    }else if(S.grown<1){S.grown=min(1,S.grown+dt/R.GROW);if(S.grown===1)tell('grown',null);}
    // ---------- who has you ----------
    if(S.held){
      const q=S.held;S.heldT+=dt;q.t+=dt;const has=follow(you);q.tip=S.limb.at;q.stretch+=(1-q.stretch)*(1-exp(-dt*12));if(typeof latchRules!=='undefined'){const G=latchRules;if(G.shakeFeed(S.shake,S.dx,dt))letGo('shake');}
      if(S.held){if(you.quiet||!you.hangs||!has)letGo(you.left?'jump':'let');else if(S.heldT>=R.HOLD)letGo('tear');}
    }
    S.dx=0;
    // ---------- the arms ----------
    const on=active(),free=you.hangs&&!you.quiet&&!S.held&&!S.fire&&S.grown===1;
    if(free&&!on&&S.gap<=0&&S.calm<=0){
      // The pick that has just bitten; if none has for a while, the one that is in the rock the shortest.
      let p=null,i=-1;you.picks.forEach((k,j)=>{if(k&&(!p||k.age<p.age)){p=k;i=j;}});if(p){const [a,c]=uv(p.at);if(abs(a)>W+.6||abs(c)>H+.5)p=null;}let b=null,m=Infinity;
      if(p&&(p.age>=R.FELT&&p.age<R.FELT+R.FRESH||p.age>R.STILL))for(const q of S.arms){if(q.st!=='rest'||q.cool>0)continue;const l=dist(q.root,p.at);if(l>R.REACH||l<.45)continue;const v=l+die()*.8;if(v<m){m=v;b=q;}}
      if(b){b.st='warn';b.t=0;b.aim=p.at.slice();b.hand=i;b.from=null;S.signs++;tell('sign',b,{hand:i});}
    }
    for(const q of S.arms){
      if(q.st!=='rest'&&q.st!=='hold')q.t+=dt;else q.cool=max(0,q.cool-dt);const to=k=>1-exp(-dt*k);
      q.turn+=((q.st==='rest'?S.watch*(q.cool>0?.3:1)*max(0,min(1,(R.SEES-dist(q.root,you.at))/3)):q.st==='cut'||q.st==='burnt'?0:1)-q.turn)*to(2.6);
      if(q.st==='warn'){
        // Up, back, its hooks wide open; it points at that pick.
        // (Right beside it, close before the rock: there he looks, and there his other pick can strike it.)
        const k=R.ease(q.t/.35),e=R.ease((q.t-.45)/.5),g=((q.root[0]-q.aim[0])*s[0]+(q.root[2]-q.aim[2])*s[2]<0?-1:1)*(R.BESIDE+.08*e),b=add(add(q.aim,s,g),n,R.OFF+.06*e);b[1]+=max(-.10,min(.16,(q.root[1]-q.aim[1])*.2));q.raise=k;q.stretch=0;q.tip=b;q.open=R.ease((q.t-.12)/.4);q.glow=min(1,q.t/R.WARN*1.1);
        if(!you.hangs||you.quiet||S.fire||S.held&&S.held!==q)back(q);else if(q.t>=R.WARN){q.st='lash';q.t=0;q.from=b;tell('lash',q);}
      }else if(q.st==='lash'){
        const k=min(1,q.t/R.LASH),end=add(q.aim,n,.10);q.stretch=k;q.tip=mix(q.from,end,k*k);q.glow=1;
        if(q.t>=R.LASH){
          const b=uv(q.aim);let near=Infinity,i=-1;you.picks.forEach((k,j)=>{if(!k)return;const a=uv(k.at),l=hypot(a[0]-b[0],a[1]-b[1],(a[2]-b[2])*.5);if(l<near){near=l;i=j;}});
          if(near<R.HIT&&you.hangs&&!you.quiet&&!S.held){q.st='hold';q.t=0;S.held=q;S.heldT=0;S.catches++;S.limb={what:'pick',i};S.shake=typeof latchRules!=='undefined'?latchRules.shake():null;S.dx=0;follow(you);tell('catch',q,{hand:i});}
          else{q.st='slap';q.t=0;S.gap=gap();S.misses++;tell('slap',q,{near});}
        }
      }else if(q.st==='hold'){q.raise=1;q.open+=(.15-q.open)*to(20);q.glow=.75+.25*sin(S.t*17);}
      else if(q.st==='slap'){q.open+=(.1-q.open)*to(14);q.glow*=exp(-dt*5);if(q.t>R.SLAP)back(q);}
      else if(q.st==='back'){q.raise=1-R.ease(q.t/R.BACK);q.stretch=0;q.open*=exp(-dt*8);q.glow*=exp(-dt*6);if(q.t>=R.BACK){q.st='rest';q.raise=0;q.t=0;}}
      else if(q.st==='cut'){q.raise*=exp(-dt*6);q.glow*=exp(-dt*9);q.open=0;if(q.t>R.CUT){q.st='rest';q.t=0;q.cool=1;}}
      else if(q.st==='rest'){q.raise=0;q.open*=exp(-dt*6);q.glow*=exp(-dt*6);if(S.fire)q.raise=0;}
    }
  }
  // ---------- struck by a pick ----------
  // (The one that has risen, or has you, first of all, and generously: it is the one he means.)
  // (Where it is seen: q.line, laid by grab-vines-look.js; without a picture: its plain line.)
  const at9=[];
  function hit(a,b,most=2.2){let best=null;const on=active()||S.held;for(const q of S.arms){if(q.st==='cut'||q.st==='burnt'||S.grown<1||dist(a,q.root)>most+3)continue;const l=q===on?R.WIDE:R.NEAR;const l9=q.line||curve(q,at9);for(let k=2;k<l9.length;k++){const p=l9[k],x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],t=x*b[0]+y*b[1]+z*b[2];if(t<0||t>most||best&&(best.arm===on&&q!==on||best.dist<=t&&(q!==on||best.arm===on)))continue;if(hypot(x-b[0]*t,y-b[1]*t,z-b[2]*t)<l)best={dist:t,arm:q,at:p.slice()};}}return best;}
  function cut(q){if(q.st==='cut'||q.st==='burnt')return false;const had=S.held===q;tell('cut',q);if(had)letGo('cut');q.st='cut';q.t=0;S.calm=max(S.calm,R.SHY);return true;}
  // Is that place among them? (Not once they are burned.)
  const among=p=>{if(S.fire||S.grown<1)return false;const [a,b,c]=uv(p);return abs(a)<W+.2&&abs(b)<H+.3&&abs(c)<1.6;};
  // ---------- burning oil ----------
  function light(p){
    if(S.fire||S.burnt)return false;const [a,b]=uv(p),A=max(-W,min(W,a)),B=max(-H,min(H,b));let long=0;for(const u of [-W,W])for(const v of [-H,H])long=max(long,when(u-A,v-B));S.fire={t:0,a:A,b:B,long};S.gap=9;tell('fire',null);return true;
  }
  function regrow(){S.fire=null;S.burnt=0;S.grown=0;for(const q of S.arms)Object.assign(q,{st:'rest',t:0,cool:1+q.dice,raise:0,open:0,glow:0,tip:null});}
  function reset(){if(S.held)S.held=null;S.limb=null;S.gap=S.calm=S.wake=0;S.dx=0;S.events.length=0;S.fire=null;S.burnt=0;S.grown=1;for(const q of S.arms)Object.assign(q,{st:'rest',t:0,cool:q.dice,raise:0,open:0,glow:0,tip:null,turn:0});}
  return Object.assign(S,{o,W,H,n,s,tilt:[ct,st],when,place,uv,face,seat,update,curve,hit,cut,among,light,regrow,reset,heat,burns,letGo,look(dx){S.dx+=dx;},active});
}

// What they do to who climbs. o: {patches, p: the body as game.js keeps it, climb: climbSystem, frame(P): {to(q): a place of yours in that patch's metres, way(v), back(v): one of its directions in yours}, on(P): is it near you, tell(e, P): each event, once; quiet(s): he moves, or will within s; fell(): you have been thrown or are falling}.
// step(dt); look(dx): the mouse; tug(d): what drags at you (climb.js: carry), with their pull; held: the patch that has you, or null; heat: 0..1 how near the fire is; among: you hang among them.
function grabHold(o){
  const R=grabRules,{hypot,max,min}=Math,{p,climb}=o,S={held:null,heat:0,among:0,burned:0,pull:[0,0,0],launches:0,burns:0},s=climb.state,C=typeof carryRules!=='undefined'?carryRules:null;
  const age=[-1,-1],last=[null,null],bit=[null,null],mine=new Map();
  // The hand it has does not come out: the pick is held fast.
  const press=climb.press;climb.press=i=>{if(S.held&&S.held.limb&&S.held.limb.i===i&&s.hands[i].st==='stuck'){o.tell({type:'bound',hand:i},S.held);return null;}return press(i);};
  function tug(d){
    const P=S.held;if(!P||!C)return d;const list=s.hands.filter(h=>h.st==='stuck'),firm=min(2,list.filter(h=>h.deep).length);if(!list.length)return d;
    // To its root, and down: just so hard that the picks go as fast as PULL says, however many hold. (carry.js: hold.)
    const k=min(1,P.heldT/.12),f=(C.HOLD[firm]*(firm||list.length<2?1:1.2)+C.RUB[firm]*R.PULL/C.FAR)*k,q=S.way||[0,-1,0];S.pull=[d[0]+q[0]*f,d[1]+q[1]*f,d[2]+q[2]*f];return S.pull;
  }
  function step(dt){
    const m=s.mode,hangs=m!=='free'&&m!=='mantle'&&!s.footed,quiet=o.quiet(R.WARN+R.LASH+R.SOON),now=o.quiet(0),fell=o.fell(),left=s.launches>S.launches;S.launches=s.launches;
    // (A new bite: the hand was out before it, or its pick is far from where it was.)
    s.hands.forEach((h,i)=>{const b=h.st==='stuck'&&h.at;if(!b){age[i]=-1;last[i]=null;return;}age[i]=age[i]<0||last[i]!==h.at&&hypot(h.at.x-bit[i][0],h.at.y-bit[i][1],h.at.z-bit[i][2])>.5?0:age[i]+dt;last[i]=h.at;bit[i]=[h.at.x,h.at.y,h.at.z];});
    S.held=null;S.heat=S.among=0;S.burned=max(0,S.burned-dt);
    for(const P of o.patches){
      if(!P.seated||!o.on(P)){if(P.held)P.letGo('let');continue;}
      const A=o.frame(P);let you=mine.get(P);if(!you)mine.set(P,you={picks:[null,null]});
      Object.assign(you,{at:A.to([p.x,p.y+.95,p.z]),hangs,fell,left});for(let i=0;i<2;i++)you.picks[i]=age[i]<0?null:{at:A.to(bit[i]),age:age[i]};
      // (One that has risen strikes before he begins; none rises that could not, or while another has begun.)
      you.quiet=P.active()||P.held?now:quiet||o.patches.some(Q=>Q!==P&&(Q.active()||Q.held));P.update(dt,you);
      if(P.held){S.held=P;const r=P.held.root,x=r[0]-you.at[0],z=r[2]-you.at[2],n=P.n,k=x*n[0]+z*n[2],a=[x-n[0]*k,0,z-n[2]*k],l=max(.6,hypot(...a)),v=A.back([a[0]/l*.45,-.9,a[2]/l*.45]),e=hypot(...v);S.way=v.map(c=>c/e);const u=min(s.stam,R.DRAIN*dt);s.stam-=u;s.used+=u;}
      if(P.among(you.at)){S.among=1;if(hangs&&!now&&!P.held){const u=min(s.stam,R.CLING*dt);s.stam-=u;s.used+=u;}}
      const h=P.heat(you.at);S.heat=max(S.heat,h);
      for(const e of P.events.splice(0)){
        if(e.type==='tear'){const v=A.back([P.n[0]*1.6,-1.2,P.n[2]*1.6]);if(climb.active)climb.fling({x:v[0],y:v[1],z:v[2]});for(const q of s.hands)q.cool=0;}
        o.tell(e,P);
      }
      // Fire: it throws you off, away from it; never twice at once.
      if(h>=1&&!S.burned&&(climb.active||!p.ground)){S.burned=1.2;S.burns++;const v=A.back([P.n[0]*3.2,1.2,P.n[2]*3.2]);if(climb.active)climb.fling({x:v[0],y:v[1],z:v[2]});else Object.assign(p,{vx:v[0],vz:v[2],fling:true,ropeFling:true});const u=min(s.stam,12);s.stam-=u;s.used+=u;o.tell({type:'burned'},P);}
    }
  }
  return Object.assign(S,{step,tug,look(dx){for(const P of o.patches)if(P.held)P.look(dx);}});
}

// ==================== in a level ====================
function grabVines(level,list,o={}){
  // Nothing harmless grows among them (journey-vines.js: beds; look.js, air.js: bare).
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls&&level.walls[0],B=[];
  for(const e of list)if(e.u!==undefined&&wall(e)){const q=wall(e),z=e.size||1,W=e.w*z/2,H=e.h*z/2,g=(e.turn||0)*Math.PI/180,c=Math.cos(g),d=Math.sin(g);for(let a=-W;a<=W+.1;a+=1.2)for(let b=-H;b<=H+.1;b+=1.2)(q.beds=q.beds||[]).push([e.u+a*c-b*d,e.v+a*d+b*c,.9]);B.push([q,e,W+.4,H+.4,c,d]);}
  if(B.length){const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,e,W,H,c,d] of B)if(q.part===part){const u=x*q.s[0]+z*q.s[1]-e.u,v=y-e.v;if(Math.abs(u*c+v*d)<W&&Math.abs(v*c-u*d)<H)return true;}return bare?bare(part,x,y,z,...a):0;};}
  // What drags at you, with their pull (climb-room.js: carry). Where nothing else drags, hanging costs what it always does.
  let G=null;level.tug=was=>was||list.length?()=>{const d=was?was():[0,0,0];return G?G.vines.hold.tug(d):d;}:undefined;
  const demo=level.demo;level.demo=(scene,p,fight)=>G=grabPlay(scene,p,fight,level,list,{...o,wall},demo(scene,p,fight));return level;
}

function grabPlay(scene,p,fight,level,list,o,room){
  const R=grabRules,{climb}=room,s=climb.state,{min,max,hypot,sin,cos,random}=Math,light=levelLight(level),sound=typeof vinesSound!=='undefined'?vinesSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);};
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0));
  const patches=list.map((e,i)=>{const q=e.at?null:o.wall(e),H=levelFrame(level,q&&q.part),P=grabPatch({F:(x,y,z)=>H.F(x,y,z),FAR:H.FAR,at:e.at||place(q,e.u,e.v),out:e.out||[q.n[0],0,q.n[1]],w:e.w,h:e.h,turn:e.turn,size:e.size,seed:e.seed||(i+1)*977,again:e.again??o.again??0});P.id=e.id||'';P.entry=e;P.host=H;P.art=grabArt(scene,P,light);
    P.fr={to:v=>frameAt(H.to,v),way:v=>frameWay(H.to,v),back:v=>frameWay(H.fro,v),out:v=>frameAt(H.fro,v)};return P;});
  // ---------- he moves; one has fallen ----------
  const moved=()=>level.body?level.body.jolts.M:room.play&&room.play.M||room.giant&&room.giant.M||null;let rest=0,falls=false;
  // (One danger at a time: creatures on you, or another that has begun: level.perils: [{on(): it has}], as foe-beetle.js has it.)
  const mine={on:()=>patches.some(P=>P.held||P.active())};(level.perils=level.perils||[]).push(mine);
  const quiet=t=>{const M=moved();if(rest>0||t>0&&(room.cover&&room.cover.onYou&&room.cover.onYou()>0||level.perils.some(q=>q!==mine&&q.on())))return true;if(!M)return false;const q=M.tell();if(q&&q.on)return true;return M.S.moves.some(m=>m.m.jolts.length&&m.t0>M.S.t&&m.t0-M.S.t<t);};
  let mode='',still=0,strain=0;const V=THREE.Vector3,E=new V(),view={x:0,y:0,r:0,k:0};
  // ---------- what is told: heard, seen, felt ----------
  const shake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);else if(room.jolt)room.jolt.jolt=max(room.jolt.jolt,k*.6);},SAP={tint:[.115,.012,.020]},BARK={tint:[.085,.062,.048]};
  const chips=(P,at,n,o)=>{const f=room.fx;if(!f)return;const a=P.fr.out(at),b=P.fr.back(P.n);f.chips({x:a[0],y:a[1],z:a[2]},{x:b[0],z:b[2]},n,o);};
  const hold=grabHold({patches,p,climb,frame:P=>P.fr,on:P=>P.host.on(),quiet,fell:()=>falls,tell(e,P){
    const q=e.arm,at=q?P.fr.out(q.tip||q.root):null;
    if(e.type==='sign')say('sign',1,P.fr.out(q.aim));
    else if(e.type==='lash')say('lash',.9,P.fr.out(q.aim));
    else if(e.type==='slap'){say('slap',.8,at);chips(P,q.aim,5,{size:.03,speed:1.4});if(room.fx){const a=P.fr.out(q.aim);room.fx.dust({x:a[0],y:a[1],z:a[2]},{x:0,z:0},3);}}
    else if(e.type==='catch'){say('catch',1,at);shake(1.1);view.k=1;}
    else if(e.type==='free'){if(e.how!=='let')say('free',.9,at);chips(P,q.tip||q.root,12,{...BARK,size:.028,speed:2.2});}
    else if(e.type==='tear'){say('tear',1,at);shake(1.2);}
    else if(e.type==='cut'){say('cut',1,at);chips(P,q.cutAt||q.tip||q.root,12,{...SAP,size:.026,speed:2.4});chips(P,q.cutAt||q.root,12,{...BARK,size:.034,speed:2.8});shake(.8);}
    else if(e.type==='bound'){if((strain-=1)<0){strain=0;say('strain',.6,null);}}
    else if(e.type==='burned'){say('singe',1,null);shake(1.2);}
    if(level.onVines)level.onVines(e,P);}});
  // ---------- the pickaxe; bullets do nothing: some sap flies ----------
  const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const P of patches){if(!P.host.on()||P.near>4)continue;const h=P.hit(P.fr.to(a),P.fr.way(d));if(h&&(!b||h.dist<b.dist))b={dist:h.dist,foe:h.arm,vine:P,at:h.at};}return b;},
    shoot(h,how){if(!h.vine)return other.shoot(h,how);if(how==='pick'){h.foe.cutAt=h.at;h.vine.art.struck(h.foe,h.at);return h.vine.cut(h.foe);}h.vine.art.jolt(h.vine.uv(h.at),1.6);chips(h.vine,h.at,7,{...BARK,size:.026,speed:2.2});return false;}};
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,burning=()=>patches.some(P=>P.fire&&!P.fire.done&&P.near<12);
  level.hints.splice(own,0,'It has your pick! Whip the mouse, or cut it: a quick click','It comes for your pick: cut it (a quick click), or move that hand','Too hot! Let it burn out');
  let warned=0;level.part=q=>hold.held?own:hold.heat>.2?own+2:warned>0?own+1:part(q);
  // ---------- each step ----------
  function fair(dt){const m=s.mode,air=m==='free'&&!p.ground;falls=air&&p.vy<-6||m==='save'||m==='scrape'&&s.sv>3;if(mode==='free'&&m!=='free'&&falls)rest=max(rest,.6);mode=m;rest=max(0,rest-dt);}
  function update(dt){
    room.update(dt);if(level.body&&level.body.S.wait)return;fair(dt);light.tick('vines',dt);
    for(const P of patches){P.host.turn();if(!P.seated&&P.host.on()&&P.seat(P.host.made))P.art.begin();}
    hold.step(dt);const a=patches.find(P=>P.active()&&P.active().st==='warn');warned=a?1:max(0,warned-dt*4);
    // (All the while: they stir; the one that holds you strains; the fire: oil-lamps.js.)
    if(sound){let v=0,at=null;for(const P of patches)if(P.host.on()&&!P.fire&&P.near<9&&P.grown===1){const k=(1-P.near/9)*(.35+.4*P.wake);if(k>v){v=k;at=P.fr.out(P.o.at);}}sound.level('stir',v,at);sound.level('hold',hold.held?.8:0,null);sound.step(dt);}
  }
  function key(code){
    if(o.key&&code===o.key){if(room.veteran&&room.key(code)==='eat')return 'eat';/* CAMP FIRE: beside a cold one E lights it */for(const P of patches)P.reset();if(level.onVines)level.onVines({type:'anew'},null);return 'eat';}
    if(code==='Minus')for(const P of patches)P.reset();return room.key(code);
  }
  function look(dx,dy){hold.look(dx);if(room.look)room.look(dx,dy);}
  // ---------- each picture ----------
  // (What shines through the skin of the arm that has risen falls on the rock beside it: hardly seen by day.)
  const coil=grabCoil(fight.layer),cold=light.slots(1);let then=light.time.value;
  function draw(camera){
    // (By the game's own clock: in a pause they stand still.)
    const now=light.time.value,dt=min(.1,(now-then+1000)%1000);then=now;room.view(camera);light.step();
    // It drags at your view: down to that side, trembling.
    const H=hold.held,to=H?1:0;view.k+=(to-view.k)*(1-Math.exp(-dt*(to?9:6)));if(view.k>.01){const side=H?(H.limb.i?1:-1):view.side||1;view.side=side;const w=light.time.value;camera.rotation.z+=-side*.05*view.k;camera.rotation.x-=.045*view.k;camera.position.y-=.05*view.k;camera.position.x+=sin(w*53)*.004*view.k;camera.position.y+=sin(w*61+1)*.005*view.k;if(room.arms)room.arms.pose(s,camera);}
    camera.updateMatrixWorld();E.setFromMatrixPosition(camera.matrixWorld);const tug=level.body?level.body.carry():(M=>M&&M.tug?M.tug():null)(moved());
    for(const P of patches){P.art.draw(P.host.on(),P.host.fro,E,dt,tug&&P.fr.way([tug[0],tug[1],tug[2]]));
      // (As it tears itself off the rock: crumbs, dust.)
      if(P.art.off.length){for(const a of P.art.off.splice(0)){chips(P,a,2,{...BARK,size:.018,speed:.7,life:.9});const g=P.fr.out(a);if(room.fx&&random()<.5)room.fx.dust({x:g[0],y:g[1],z:g[2]},{x:0,z:0},1);}}}
    {const P=patches.find(P=>P.held||P.active()),a=P&&(P.held||P.active()),k=a?a.glow*(.8+.2*sin(light.time.value*24)):0,part=P&&P.host.part;if(k>.02&&a.tip)cold.set(0,P.fr.out([a.tip[0]+P.n[0]*.25,a.tip[1]-.1,a.tip[2]+P.n[2]*.25]),1.5,[.42*k,.035*k,.20*k],part&&{part,at:a.tip});else cold.set(0,null);}
    coil.draw(room.arms,H?H.limb.i:-1,H?H.heldT:0,light.time.value);
  }
  return Object.assign(Object.create(room),{update,key,look,view:draw,vines:{patches,hold,light},hold:room.hold,halt(){room.halt();if(sound)sound.halt();}});
}
// To try them out on the walking giant: ?level=veteran&vines=1: on his foot, over the ledge at 311.7, -524.4, under the one at 311.5, -511.6; a nest of three sleeps among them, which the fire clears as well; and a smaller, turned piece beside it. (E: all is there again.)
grabVines.try=(level,q)=>{const w={wall:q.id},o={key:'KeyE',again:20};giantFoes(level,[{u:309.6,v:-517.4,n:3,...w}]);
  grabVines(level,[{u:309.4,v:-518,w:5.2,h:6.4,seed:31,...w},{u:322.6,v:-524,w:4.6,h:7,turn:-38,size:.8,seed:12,...w}],o);oilLamps(level,[{u:307.6,v:-511.4,out_:1.9,chain:3.3,clears:6,...w},{u:321,v:-517.6,out_:1.4,chain:2.4,size:.8,...w}],o);};
if(typeof module!=='undefined')module.exports={grabRules,grabPatch,grabHold};
