'use strict';
// THE CREATURE NEST (?level=nest; on the walking giant: put there with the level editor): a pale, breathing heap of skin in a crack of his rock. As one comes near a mouth of it swells for a second (the sign), bursts open, and one of the small three-legged creatures crawls out over its rim and hunts you; then the next mouth.
// The small ones are those of veteran-foes.js, climb-foes.js, latch.js, by their own code and their own fair rules. Here is only what bears them.
// Bullets do nothing to its skin. A shot INTO a mouth, while it swells or stands open, tears it: that little one never comes. After some of them, or with one bomb beside it, the nest dies, and stays dead until one starts again at a camp from before.
// nestRules: numbers. nestBrain: what it does, when (pure). nestBody: where it sits on his rock, what a bullet meets (pure). nestBrood: how the little ones come out of it (pure, over a foeHerd of veteran-foes.js). All Node-tested: tests/foe-nest-tests.js. Its shape: foe-nest-form.js; how it is drawn: foe-nest-look.js; heard: foe-nest-sound.js; its room: foe-nest-room.js.
// creatureNest(level, list, o): hangs them into a level, before its play begins (as giantFoes, veteran-foes.js), after it. list: {u, v} in the wall's own metres (aside, up), wall: its id, if it is not the first one; its other numbers: NUMBERS. Any number of them.
const nestRules=(()=>{
  const {min,max,hypot,round}=Math;
  // [least, most, first]. every: seconds from one little one to the next; most: how many of its own are alive at once; near: it wakes as you come nearer than this (m); shots: into its mouths until it is dead (0: nothing kills it); size; turn: how it lies (degrees).
  const NUMBERS={every:[2,30,6],most:[1,10,4],near:[5,60,18],shots:[0,10,3],size:[.7,1.8,1],turn:[-180,180,0]};
  const own=e=>{const o={};for(const k in NUMBERS){const [a,b,c]=NUMBERS[k],v=+(e||{})[k];o[k]=Number.isFinite(v)?max(a,min(b,v)):c;}o.most=round(o.most);o.shots=round(o.shots);return o;};
  // SWELL: the sign, always as long (s); OPEN: so long a mouth stands open; SHUT: it closes; OUT: so long a little one takes over the rim.
  const SWELL=1,OPEN=1.2,SHUT=.5,OUT=.95;
  // FREE: none is born nearer to you than this (m); CAMP: none within so far of a camp (m); STAYS: so much farther than `near` it goes back to sleep (m); FIRST: from waking to the first sign (s).
  const FREE=3,CAMP=12,STAYS=4,FIRST=.7;
  // HURT: after a shot into a mouth nothing swells for so long (s); HEALS: one that nothing kills: a torn mouth is whole again after so long (s); BLAST: a bomb so near its hem kills it (m).
  const HURT=2.2,HEALS=12,BLAST=2.2;
  // DIES: so long it caves in, GREY: so long until it is grey (s).
  const DIES=1.7,GREY=4.5;
  const mouths=size=>size<.9?3:size<1.4?4:5;
  return {NUMBERS,own,SWELL,OPEN,SHUT,OUT,FREE,CAMP,STAYS,FIRST,HURT,HEALS,BLAST,DIES,GREY,mouths};
})();

// What one does. own: nestRules.own(..). update(dt, q): q: {d: metres from you to it, hold: he moves, quiet: you fall, are in the bubble, or have just been set down: nothing comes now, alive: how many of its own live, free(m): is there a place for a little one from mouth m, far enough from you}.
// S.events: {type: wakes | sleeps | swells | sinks | bursts | shuts | screams | dies, m}: take them out. into(m): a shot into mouth m -> did it count; slap(): one into its skin; blast(): a bomb beside it. keep() -> what is torn or dead; back(that): so it is again.
function nestBrain(own){
  const R=nestRules,{min,max,exp,sin}=Math,n=R.mouths(own.size),S={st:'sleeps',t:0,clock:0,next:0,last:-1,hits:0,born:0,gone:0,shake:0,stir:0,breath:0,events:[],mouths:[]};
  // (More shots than mouths: some take more than one, so that the last one of all kills it.)
  for(let i=0;i<n;i++)S.mouths.push({st:'shut',t:0,swell:0,open:0,torn:0,hits:0,share:own.shots?max(1,Math.floor(own.shots/n)+(i<own.shots%n?1:0)):1e9,done:false,heals:0,cut:false});
  const tell=(type,m)=>S.events.push({type,m}),set=(M,st)=>{M.st=st;M.t=0;},swelling=()=>S.mouths.findIndex(M=>M.st==='swells');
  const choose=q=>{for(let i=1;i<=n;i++){const m=(S.last+i)%n,M=S.mouths[m];if(M.st==='shut'&&!M.done&&M.heals<=0&&q.free(m))return m;}return -1;};
  function update(dt,q){
    S.clock+=dt;S.t+=dt;S.shake*=exp(-dt*5.5);
    if(S.st==='dead'){S.gone+=dt;for(const M of S.mouths){M.swell=max(0,M.swell-dt*2);M.open+=((M.torn?.3:.12)-M.open)*(1-exp(-dt*3));}return;}
    // It breathes slowly asleep, quicker awake.
    S.stir+=((S.st==='awake'?1:0)-S.stir)*(1-exp(-dt*1.5));S.breath+=dt*(.27+.12*S.stir);
    if(S.st==='sleeps'){if(q.d<own.near&&!q.quiet){S.st='awake';S.t=0;S.next=R.FIRST;tell('wakes');}}
    else if(q.d>own.near+R.STAYS){S.st='sleeps';S.t=0;tell('sleeps');}
    if(!q.hold&&!q.quiet&&S.next>0)S.next-=dt;
    for(let m=0;m<n;m++){const M=S.mouths[m];if(M.heals>0&&(M.heals-=dt)<=0)M.torn=0;
      if(M.st==='swells'){
        if(q.quiet||S.st!=='awake'||!q.free(m)){set(M,'sinks');S.next=max(S.next,1.2);tell('sinks',m);}
        else if(!q.hold){M.t+=dt;if(M.t>=R.SWELL){set(M,'open');S.born++;S.next=max(.05,own.every-R.SWELL);tell('bursts',m);}}// (As he moves all cling: it waits, swollen.)
      }else if(M.st==='open'){if(!q.hold||M.t<R.OPEN*.5)M.t+=dt;if(M.t>=R.OPEN){set(M,'shuts');tell('shuts',m);}}
      else if(M.st==='shuts'||M.st==='sinks'){M.t+=dt;if(M.t>=R.SHUT){set(M,'shut');M.cut=false;}}
      const k=M.st==='swells'?min(1,M.t/R.SWELL):0,to=M.st==='swells'?k*k*(3-2*k)*.92+.08*min(1,M.t*6):0;M.swell+=(to-M.swell)*(1-exp(-dt*(M.st==='swells'?22:M.st==='open'?14:5)));
      // (It bursts at once, a little too wide, and comes back.)
      const o=M.st==='open'?1+.16*exp(-M.t*5)*Math.cos(M.t*17):M.st==='shuts'?max(0,1-(M.t/R.SHUT)**1.5):0;M.open=M.st==='open'?M.open+(o-M.open)*(1-exp(-dt*26)):max(o,M.open-dt*3);
    }
    if(S.st==='awake'&&S.next<=0&&!q.hold&&!q.quiet&&q.alive<own.most&&swelling()<0){const m=choose(q);if(m>=0){S.last=m;set(S.mouths[m],'swells');tell('swells',m);}}
  }
  const rests=dt=>{S.clock+=dt;if(S.st==='dead')S.gone+=dt;else S.breath+=dt*.27;};
  const bare=m=>{const M=S.mouths[m];return !!M&&S.st!=='dead'&&!M.cut&&(M.st==='swells'||M.st==='open'||M.st==='shuts'&&M.open>.35);};
  function die(){S.st='dead';S.gone=0;S.shake=1;for(const M of S.mouths)if(M.st!=='shut')set(M,'shut');tell('dies',-1);}
  function into(m){
    if(!bare(m))return false;const M=S.mouths[m];M.hits++;S.hits++;S.shake=1;set(M,'shuts');M.cut=true;M.open=max(M.open,.55);M.swell*=.3;tell('screams',m);S.next=max(S.next,R.HURT);
    if(!own.shots){M.torn=1;M.heals=R.HEALS;}else{M.torn=min(1,M.hits/M.share*.5+.5);M.done=M.hits>=M.share;if(S.hits>=own.shots)die();}return true;
  }
  function blast(){if(S.st==='dead')return false;S.shake=1;if(own.shots){for(const M of S.mouths)M.torn=max(M.torn,.7);die();return true;}for(const M of S.mouths)if(M.st==='swells'||M.st==='open')set(M,'shuts');S.next=R.HEALS;tell('screams',0);return false;}
  const keep=()=>({dead:S.st==='dead',hits:S.hits,m:S.mouths.map(M=>[M.hits,M.torn,M.done])});
  function back(k){S.events.length=0;S.st=k&&k.dead?'dead':'sleeps';S.gone=k&&k.dead?99:0;S.t=0;S.next=0;S.hits=k?k.hits:0;S.shake=0;S.mouths.forEach((M,i)=>{set(M,'shut');M.swell=M.open=M.heals=0;M.cut=false;[M.hits,M.torn,M.done]=k?k.m[i]:[0,0,false];});}
  return {S,own,n,update,rests,into,bare,blast,slap(k=.55){S.shake=max(S.shake,k);},keep,back};
}

// Where one sits. o: {F(x, y, z): metres to his rock, none: what F gives where it is not made yet, at: [x, y, z] near the wall's face, out: the way out of the wall, own, seed}, all in the metres of his part.
// settle() -> is his rock there; then: C: its middle on the rock, X, Y, N: aside, up, out; lay(rows): the relief of his rock under it, so many rows more: ready: all of it. mouth(m) -> {at: its foot, d: its way out, r}; seats[m]: places on his rock where a little one from mouth m comes to stand: [{p, n}]; hit(a, d): a ray (unit way d) -> {dist, m: the mouth it goes into, or -1: skin, at, n} or null; over(p, more): is p in its skin.
function nestBody(o){
  const R=nestRules,{min,max,abs,sin,cos,hypot,sqrt,floor,PI}=Math,own=o.own,k=own.size,F=o.F,none=(o.none??1e9)-.01,P=creatureNestForm.plan(R.mouths(k),o.seed||1),UP=[0,1,0];
  const add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],flat=(v,n)=>add(v,n,-dot(v,n)),f=p=>F(p[0],p[1],p[2]);
  const normal=(p,e=.12)=>unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);
  // From a along the unit way d to the rock: how far, or null.
  const meets=(a,d,most)=>{let t=0;for(let i=0;i<70&&t<most;i++){const q=f(add(a,d,t));if(q>=none)return NaN;if(q<.005)return t;t+=max(.008,q*.9);}return null;};
  // Its height table: what a bullet meets is asked often.
  const TN=57,TW=1.5,tab=P.tab||(P.tab=(()=>{const t=new Float32Array(TN*TN);for(let j=0;j<TN;j++)for(let i=0;i<TN;i++)t[j*TN+i]=creatureNestForm.high(P,(i/(TN-1)*2-1)*TW,(j/(TN-1)*2-1)*TW);return t;})());
  const ask=(t,n,w,x,y)=>{const a=max(0,min(n-1.001,(x/w+1)/2*(n-1))),b=max(0,min(n-1.001,(y/w+1)/2*(n-1))),i=floor(a),j=floor(b),u=a-i,v=b-j;return (t[j*n+i]*(1-u)+t[j*n+i+1]*u)*(1-v)+(t[(j+1)*n+i]*(1-u)+t[(j+1)*n+i+1]*u)*v;};
  // The relief of his rock under it (in its own metres): G x G places, +-W; good: 0 where there is none (an edge).
  const G=31,W=1.95,raw=new Float32Array(G*G),soft=new Float32Array(G*G),good=new Float32Array(G*G),T={own,P,k,C:null,X:null,Y:null,N:null,row:0,ready:false,seats:[],raw,soft,good,G,W,rev:0};
  function settle(){
    if(T.C)return true;let N=unit([o.out[0],o.out[1]||0,o.out[2]]);const from=w=>add(o.at,N,w);let p=null;for(const w of [4,2.6,1.5,.7]){const q=f(from(w));if(q>=none)return false;if(q<.25)continue;const t=meets(from(w),N.map(v=>-v),w+6);if(Number.isNaN(t))return false;if(t!==null){p=add(from(w),N,-t);break;}}if(!p){T.lost=true;return false;}
    // It lies as the rock lies under all of it, not as at one point.
    for(let i=0;i<2;i++){const X=unit(cross(abs(N[1])<.9?UP:[1,0,0],N)),Y=cross(N,X);let s=[0,0,0];for(const [a,b] of [[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6],[.42,.42],[-.42,.42],[.42,-.42],[-.42,-.42]]){const q=add(add(add(p,X,a*k),Y,b*k),N,1.1),t=meets(q,N.map(v=>-v),2.6);if(Number.isNaN(t))return false;if(t===null)continue;s=add(s,normal(add(q,N,-t),.3));}if(hypot(...s)>.5)N=unit(s);}
    const a=own.turn*PI/180,U=unit(flat(abs(N[1])<.96?UP:[1,0,0],N)),X0=cross(U,N);T.N=N;T.Y=add(U.map(v=>v*cos(a)),X0,sin(a));T.X=cross(T.Y,N);T.C=p;return true;
  }
  const out=(x,y,z)=>add(add(add(T.C,T.X,x*k),T.Y,y*k),T.N,z*k),into=p=>{const v=sub(p,T.C);return [dot(v,T.X)/k,dot(v,T.Y)/k,dot(v,T.N)/k];},turned=v=>[dot(v,T.X),dot(v,T.Y),dot(v,T.N)],back=v=>add(add(T.X.map(a=>a*v[0]),T.Y,v[1]),T.N,v[2]);
  function lay(rows){
    if(!T.C||T.ready)return;const D=T.N.map(v=>-v),TOP=1.15;for(;rows>0&&T.row<G;rows--){const j=T.row,y=(j/(G-1)*2-1)*W;for(let i=0;i<G;i++){const x=(i/(G-1)*2-1)*W,t=meets(out(x,y,TOP),D,2.1*k);if(Number.isNaN(t))return;/* (not made there yet: this row again) */const q=j*G+i;good[q]=t===null?0:1;raw[q]=t===null?-.5:TOP-t/k;}T.row++;}
    if(T.row<G)return;
    // (Its own skin lies over the small steps of the rock.)
    for(let j=0;j<G;j++)for(let i=0;i<G;i++){let s=0,w=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=G||y>=G)continue;const g=1/(1+a*a+b*b);s+=raw[y*G+x]*g;w+=g;}soft[j*G+i]=s/w;}
    find();T.ready=true;T.rev++;
  }
  const relief=(x,y,h=1)=>{const a=ask(soft,G,W,x,y);if(h>=.3)return a;const b=ask(raw,G,W,x,y);return b+(a-b)*max(0,h)/.3;};
  // Where the little ones come to stand: just off its hem, before their mouth, else a little aside; a second row farther off, for when you are near.
  function find(){
    T.seats=P.sacs.map(q=>{const a0=Math.atan2(q.y,q.x),l=[];for(const r of [1.18,1.62])for(const a of [0,.35,-.35,.7,-.7,1.05,-1.05]){const x=cos(a0+a)*r,y=sin(a0+a)*r;if(!ask(good,G,W,x,y))continue;const p0=out(x,y,relief(x,y,0)+.35/k),n0=normal(p0,.1),t=meets(p0,n0.map(v=>-v),1.2);if(t===null||Number.isNaN(t))continue;const p=add(p0,n0,-t),n=normal(p);if(abs(f(p))>.02||f(add(p,n,.3))<.14||f(add(p,n,.55))<.2||dot(n,T.N)<-.2)continue;l.push({p,n,far:r});}return l;});
  }
  const mouth=(m,z=0)=>{const q=P.sacs[m],h=creatureNestForm.sac(q,q.x,q.y)+relief(q.x,q.y);return {at:add(out(q.x,q.y,h),back(q.d),z*k),d:back(q.d),r:q.r*k};};
  // A ray against it. wide(m): how far mouth m stands open or swells, 0: shut.
  function hit(a,d,wide=()=>0){
    if(!T.ready)return null;const v=sub(T.C,a),s=dot(v,d),far2=dot(v,v)-s*s,B=1.75*k;if(far2>B*B||s<-B)return null;const A=into(a),D=turned(d).map(v=>v/k),l=hypot(...D);let best=null;
    P.sacs.forEach((q,m)=>{const w=wide(m),h=creatureNestForm.sac(q,q.x,q.y)+relief(q.x,q.y),c=[q.x+q.d[0]*q.r*.75,q.y+q.d[1]*q.r*.75,h+q.d[2]*q.r*.75],r=q.r*(w>0?1.28+.30*w:1.02),u=sub(c,A),t=dot(u,D)/(l*l),e=add(u,D,-t),g=dot(e,e);if(g>r*r||t<0)return;const dist=max(0,t-sqrt(r*r-g)/l),open=w>0&&dot(D,q.d)/l<.35;if(!best||dist-(open?.3:0)<best.dist-(best.m>=0?.3:0))best={dist,m:open?m:-1};});
    for(let t=max(0,s-sqrt(B*B-far2)),e=min(s+sqrt(B*B-far2),best?best.dist-(best.m>=0?.3:0):1e9);t<e;t+=.03){const q=add(A,D,t),h=ask(tab,TN,TW,q[0],q[1]);if(h>.02&&abs(q[0])<TW&&abs(q[1])<TW){const z=q[2]-relief(q[0],q[1],h);if(z<h&&z>-.4){best={dist:t,m:-1};break;}}}
    return best&&{...best,at:add(a,d,best.dist),n:T.N};
  }
  const over=(p,more=0)=>{if(!T.ready)return false;const q=into(p);if(abs(q[0])>TW||abs(q[1])>TW)return false;const h=ask(tab,TN,TW,q[0],q[1]);return h>.05&&hypot(q[0],q[1])<creatureNestForm.hem(P,Math.atan2(q[1],q[0]))&&abs(q[2]-relief(q[0],q[1],h))<h+more/k;};
  return Object.assign(T,{settle,lay,mouth,hit,over,out,into,back,relief,normal,find});
}

// How the little ones of one nest come out. H: a foeHerd (veteran-foes.js) whose first places are not theirs to sleep at; slots: those of H.pack.list that are this nest's; B: its nestBody.
// bear(m, seat): one begins to crawl out of mouth m, to come to stand at seat; step(dt, hold): before H's own step; stop(m): what is not out of m yet never comes -> where it was, or null; alive(); none(): all gone. pose(c, q): how one that is coming out holds itself: q: as it will stand.
function nestBrood(H,slots,B){
  const R=nestRules,{sin,cos,min,max,hypot,PI}=Math,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);},add=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  for(const c of slots){Object.assign(c,{seated:true,lost:false,dead:true,st:'off',birth:null,nest:B});c.home={x:B.C?B.C[0]:0,y:B.C?B.C[1]:0,z:B.C?B.C[2]:0};}
  const alive=()=>slots.filter(c=>c.st!=='off').length;
  function bear(m,seat){
    const c=slots.find(c=>c.st==='off');if(!c)return null;const {p,n}=seat;c.home={x:p[0],y:p[1],z:p[2]};H.pack.wake(c);
    const M=B.mouth(m),d=add(p,M.at,-1),f=add(d,n,-dot(d,n));if(hypot(...f)>.1)c.dir=unit(f);
    // Where each foot first holds: on the rim, the one towards its way first.
    const t=unit(add(d,M.d,-dot(d,M.d))),s=cross(M.d,t),rim=[.25,2.2,-1.9].map((a,i)=>add(add(add(M.at,t,cos(a)*M.r*1.42),s,sin(a)*M.r*1.42),M.d,M.r*.62)),near=new Set(),to=rim.map(q=>{let b=-1,l=9;c.feet.forEach((w,i)=>{const e=hypot(...add(w,q,-1));if(!near.has(i)&&e<l){l=e;b=i;}});near.add(b);return b;});
    Object.assign(c,{dead:false,st:'aggro',t:0,curl:.7,size:.5,near:Infinity,from:c.steps,feet0:null,lies:0,hug:0,birth:{m,t:0,T:R.OUT*(seat.far>1.4?1.35:1),M,rim,to}});return c;
  }
  function step(dt,hold){
    for(const c of slots){const b=c.birth;if(!b)continue;if(c.st!=='aggro'&&c.st!=='sleep'){if(c.st!=='dead')c.birth=null;continue;}
      if(!hold)b.t=min(1,b.t+dt/b.T);c.st='aggro';c.t=0;c.size=.5+.5*ease(0,.75,b.t);c.curl=.7-.35*ease(.7,1,b.t);if(b.t>=1){c.birth=null;c.size=1;}}
  }
  function stop(m){for(const c of slots)if(c.birth&&c.birth.m===m&&c.birth.t<.8&&c.st==='aggro'){const at=pose(c,H.pack.pose(c));c.st='off';c.dead=true;c.birth=null;return at;}return null;}
  // First it is drawn up inside; then a foot comes over the rim, and another; it heaves itself up between them, three times; tips over, and its feet go down onto the rock.
  function pose(c,q){
    const b=c.birth;if(!b)return q;const {M,rim,to}=b,t=b.t,u=max(0,min(1,t-.045*sin(t*6*PI))),r=M.r,A=add(M.at,M.d,-r*1.15),top=add(M.at,M.d,r*1.75),k=ease(.02,.58,u),g=ease(.5,1,u),up0=add(A,add(top,A,-1),k),hub=add(mix(up0,q.hub,g),M.d,r*.35*sin(PI*g)),up=unit(mix(M.d,q.up,g));
    const feet=q.feet.slice();rim.forEach((w,j)=>{const i=to[j],a=.06+.11*j,o=.50+.12*j,h=ease(a,a+.17,t),e=ease(o,o+.22,t),tuck=add(hub,add(w,M.at,-1),.32),p=add(mix(tuck,w,h),M.d,r*.8*sin(PI*h));feet[i]=e>0?add(mix(p,q.feet[i],e),M.d,r*.9*sin(PI*e)):p;});
    const f=add(q.f,up,-dot(q.f,up));return {...q,hub,up,f:hypot(...f)>.05?unit(f):q.f,feet,air:-1,h:q.h};
  }
  const none=()=>{for(const c of slots){c.birth=null;c.dead=true;c.st='off';c.air=false;c.step=null;}};
  return {slots,bear,step,stop,pose,alive,none};
}

// ---------- into a level ----------
function creatureNest(level,list,o={}){
  const R=nestRules,S=level.nests=level.nests||{list:[],play:null,hung:false};S.list.push(...list);const wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];S.wall=wall;
  // Nothing grows through one (look.js, air.js, journey-vines.js: bare, beds; on the small leg giant-grow.js: barren).
  const r=e=>creatureNestForm.ACROSS*R.own(e).size+.35;
  if(level.walls&&!o.leg){const l=list.map(e=>[wall(e),e.u,e.v,r(e)]);for(const [q,...b] of l)(q.beds=q.beds||[]).push(b);const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,u,v,w] of l)if(q.part===part&&Math.abs(y-v)<w&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<w)return true;return bare?bare(part,x,y,z,...a):0;};}
  else if(o.place){const at=list.map(e=>[...o.place(null,e.u,e.v),r(e)]),no=level.barren;level.barren=(x,y,z)=>at.some(b=>Math.hypot(x-b[0],y-b[1],z-b[2])<b[3])||!!no&&no(x,y,z);}
  S.fits=e=>S.play?S.play.fits(e):'';if(S.hung)return level;S.hung=true;
  const demo=level.demo;level.demo=(scene,p,fight)=>nestPlay(scene,p,fight,level,o,demo(scene,p,fight));
  // No pick holds in its skin. (Asked for from the beginning on: before the play is there.)
  const surface=level.surface;level.surface=(q,n,...a)=>S.play&&S.play.over(q)?{kind:'gone',tile:-1,lean:false}:surface(q,n,...a);return level;
}

// ---------- in the game (browser only) ----------
function nestPlay(scene,p,fight,level,o,room0){
  const R=nestRules,Q=giantFoeRules,{sin,cos,min,max,hypot,random}=Math,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},body=level.body,near=body.near,{spot,way}=fullRules,FAR=giantSkin.FAR,V=new THREE.Vector3();
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),S=level.nests,own=S.list.map(e=>R.own(e));
  // ---------- the little ones: a herd of the small creatures for each wall, as many as may be alive at once (veteran-foes.js, as it is) ----------
  const was=room0.herds||[],room=foesPlay(scene,p,fight,level,S.list.map((e,i)=>({u:e.u,v:e.v,wall:e.wall,n:own[i].most,wild:true})),o,room0),herds=room.herds,took=new Map();
  const all=S.list.map((e,i)=>{
    const q=S.wall(e),H=herds.find(h=>h.q===q),from=took.get(H)||0;took.set(H,from+own[i].most);
    const F=(x,y,z)=>H.own?near.own(H.own,x,y,z):FAR,B=nestBody({F,none:FAR,at:place(q,e.u,e.v),out:[q.n[0],0,q.n[1]],own:own[i],seed:1+Math.abs(Math.floor(e.u/8)*3+Math.floor(e.v/8)*7)%5}),N=nestBrain(own[i]),T={e,q,H,B,N,brood:nestBrood(H,H.pack.list.slice(from,from+own[i].most),B),rooted:0,sighed:false,told:0};return T;});
  // What foesPlay asks of its herds, and what it is told for these: those set down anew are all gone; the way to you is found round the nest before the first one comes; those that come out are drawn as they come out.
  for(const H of herds){const mine=all.filter(T=>T.H===H),pose=H.pose,home=H.home;H.pose=c=>{const q=pose(c);return c.birth?mine.find(T=>T.B===c.nest).brood.pose(c,q):q;};
    H.home=()=>{for(const T of mine)T.brood.none();home(false);};
    H.grow=n=>{if(!H.net.due())return;const at=H.at,l=mine.filter(T=>T.B.C&&T.B.ready);if(!l.length||!at)return;const e=H.pack.list.some(c=>c.st!=='off');H.net.grow(n,a=>l.some(T=>hypot(a[0]-T.B.C[0],a[1]-T.B.C[1],a[2]-T.B.C[2])<9)||e&&hypot(a[0]-at[0],a[1]-at[1],a[2]-at[2])<13);};}
  // Never more than two of ALL small creatures on you: those of the nests, and those that sleep here (they are another herd).
  const packs=level.packs={all:[...new Set([...(level.packs?level.packs.all:[]),...was,...herds])]},busy=()=>{let n=0;for(const H of level.packs?level.packs.all:[])n+=H.busy();return n;};
  for(const H of packs.all){const him=H.him||{},d=Object.getOwnPropertyDescriptor(him,'rest');if(d&&d.get)continue;let rest=!!him.rest;Object.defineProperty(him,'rest',{enumerable:true,configurable:true,get:()=>rest||busy()>=Q.MOST,set:v=>{rest=v;}});H.him=him;}
  const looks=herds.map(H=>{const l=all.filter(T=>T.H===H);return typeof nestLook!=='undefined'?nestLook(scene,level,l.map(T=>({B:T.B,S:T.N.S}))):null;});
  const over=q=>all.some(T=>T.H.on&&T.B.over(spot(T.H.to,[q.x,q.y,q.z]),.18));
  // ---------- what a bullet, a pick, a bomb does ----------
  const other=level.foes,wide=T=>m=>{const M=T.N.S.mouths[m];return T.N.bare(m)?max(.3,M.swell*.8,M.open):0;};
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const T of all)if(T.H.on){const h=T.B.hit(spot(T.H.to,a),way(T.H.to,d),wide(T));if(h&&(!b||h.dist<b.dist))b={dist:h.dist,foe:T,nest:T,m:h.m,shut:true,at:spot(T.H.fro,h.at),n:way(T.H.fro,h.n)};}return b;},
    shoot(h,how){if(!h.nest)return other?other.shoot(h,how):false;const T=h.nest,dead=T.N.S.st==='dead';
      if(h.m>=0&&how!=='pick'&&T.N.into(h.m)){if(fight.spark)fight.spark(V.set(...h.at),'flesh',26);return false;}
      T.N.slap(how==='pick'?.45:.6);if(fight.spark)fight.spark(V.set(...h.at),'rock',8);hear(dead?'dull':'slap',.75,h.at,6);if(!dead&&how!=='pick'&&T.told<2){T.told++;tell(own[all.indexOf(T)].shots?1:3,3);}return false;}};
  // A bomb near its hem. (Whoever throws one: level.blasts; the small ones that stand there burst.)
  function blast(at,r=0){let n=0;for(const T of all){if(!T.H.on||!T.B.C)continue;const a=spot(T.H.to,[at.x,at.y,at.z]),d=hypot(...a.map((v,i)=>v-T.B.C[i]))-creatureNestForm.ACROSS*T.B.k;if(d<max(R.BLAST,r*.6)&&T.N.blast())n++;for(const c of T.brood.slots)if(c.st!=='off'&&c.st!=='dead'&&hypot(...T.H.pack.where(c).map((v,i)=>v-a[i]))<max(3,r))T.H.pack.kill(c);}return n;}
  level.blasts=level.blasts||[];level.blasts.push(q=>blast(q.at,q.r||0));
  // ---------- what is said (the arms' five stay the last) ----------
  const at5=level.hints.length-5,part=level.part,urgent=level.urgent,told=[0,0,0,0,0];let hint=-1,left=0;
  level.hints.splice(at5,0,'A mouth swells: one comes out of it. Shoot into it now','Its skin feels no bullet. Shoot into a mouth as it opens','It is dead. Nothing more comes out of it','Nothing kills it. Get past it','That mouth is torn. It screams');
  const tell=(i,s,most=3)=>{if(told[i]++<most){hint=i;left=s;}};level.part=q=>left>0?at5+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();
  // ---------- heard ----------
  const N=typeof nestSound!=='undefined'?nestSound:null;let warm=.4;
  function hear(what,v,at,by,more){if(!N)return;const x=at[0]-p.x,y=at[1]-p.y-1.5,z=at[2]-p.z,d=hypot(x,y,z)||1,g=v/(1+(max(0,d-by*.4)/by)**1.5);if(g>.012)say('part',N.next(what),{v:2*g,pan:(x*cos(p.yaw)-z*sin(p.yaw))/d*min(1,d/2)*.9,rate:N.RATE,pitch:.96+.08*random(),wait:min(.4,d/343),...more});}
  // ---------- each step ----------
  // Dead stays dead, torn stays torn, until one starts again at a camp from before: then it is as it was when that camp was reached. (level.PLACES: where one starts again; a camp that is reached writes itself there.)
  let puts=near.S.puts||0,anew=false,clock=0,saves=all.map(T=>T.N.keep());const starts=()=>(level.PLACES||[]).map(q=>q.at),camps=starts();
  function saved(){const l=starts();let other=false;for(let i=0;i<l.length;i++)if(l[i]!==camps[i]){camps[i]=l[i];other=true;}if(other)saves=all.map(T=>T.N.keep());}
  // (On the great giant no key for 'all from the start' comes as far as here: there all fires go out at once.)
  let fires=null,burn=[];function out(){const V=typeof game!=='undefined'&&game.demo&&game.demo.veteran,F=V&&V.met||null;if(F&&F===fires&&burn.some(i=>!F.has(i)))anew=true;if(F!==fires||F&&F.size!==burn.length||anew)burn=F?[...F]:[];fires=F;}
  function update(dt){
    out();for(const H of herds)H.at=H.on?spot(H.to,[p.x,p.y+.95,p.z]):null;
    if((near.S.puts||0)!==puts){puts=near.S.puts;all.forEach((T,i)=>T.N.back(anew?null:saves[i]));if(anew)saves=all.map(T=>T.N.keep());anew=false;}else saved();
    const hold=room.foes.him.on;for(const T of all)T.brood.step(dt,hold);room.update(dt);stands(dt,hold);left=max(0,left-dt);if(body.S.wait)return;clock+=dt;if(N&&clock>warm)warm=N.warm()?clock+.1:Infinity;
    const him=room.foes.him,safe=!!level.safe&&level.safe();
    for(const T of all){
      const {H,B,brood}=T,s=T.N.S;if(!H.on){continue;}if(!B.ready){if(B.settle())B.lay(2);if(B.ready)roots(T);continue;}
      const at=spot(H.to,[p.x,p.y+.95,p.z]),d=hypot(...at.map((v,i)=>v-B.C[i]));
      // (In the editor, while one builds: it shows what it does, but nothing comes out of it.)
      if(d>90){const shows=!!level.edit&&p.y>1e4;if(shows)T.N.update(dt,{d:0,hold:false,quiet:false,alive:0,free:()=>true});else T.N.rests(dt);s.events.length=0;continue;}
      const seat=m=>B.seats[m].find(q=>hypot(...q.p.map((v,i)=>v-at[i]))>=R.FREE+.15);
      T.N.update(dt,{d,hold:him.on,quiet:him.rest||safe,alive:brood.alive(),free:m=>!!seat(m)});
      for(const e of s.events.splice(0)){const t=e.type,c=spot(H.fro,e.m>=0?B.mouth(e.m,.3).at:B.C);
        if(t==='wakes')hear('wakes',.9,c,12);else if(t==='swells'){hear('swells',1,c,12);if(own[all.indexOf(T)].shots)tell(0,2.2);}
        else if(t==='bursts'){const q=seat(e.m),k=q&&brood.bear(e.m,q);hear('bursts',1,c,12);if(fight.spark)fight.spark(V.set(...c),'flesh',9);}
        else if(t==='shuts')hear('shuts',.5,c,7);
        else if(t==='screams'){const w=brood.stop(e.m);if(w&&fight.spark)fight.spark(V.set(...spot(H.fro,w.hub)),'flesh',18);hear('screams',1,c,16);if(s.st!=='dead')tell(own[all.indexOf(T)].shots?4:3,2.5);}
        else if(t==='dies'){hear('dies',1,c,16);tell(2,4);}}
      // Its breath: once each time it breathes in, as one sees it.
      const b=s.breath%1;if(b<.5&&!T.sighed){T.sighed=true;if(s.st!=='dead')hear(s.st==='awake'?'breathes':'sleeps',.62,spot(H.fro,B.C),13);}else if(b>.5)T.sighed=false;
      aside(T,at);
    }
  }
  // Nobody waits it out on a ledge: as long as one of ITS little ones is on you, a ledge gives no strength back. (Else two of them take less than a ledge gives: 24 and 50 a second, and one could stand there for ever.)
  function stands(dt,hold){const C=room0.climb&&room0.climb.state;if(hold||!C||!(C.mode==='free'?p.ground:C.footed))return;if(all.some(T=>T.brood.slots.some(c=>c.st==='on')))C.stam=max(0,C.stam-climbRules.REFILL*dt);}
  // (The net of their ways begins where they come out.)
  const roots=T=>{for(const l of T.B.seats)for(const q of l.slice(0,3))T.H.net.root(q.p);};
  // It gives way under nobody: whoever comes into it is pushed aside, a little each step.
  function aside(T,at){
    const B=T.B,q=B.into(at),r=hypot(q[0],q[1]);if(r>1.1||q[2]>.9||q[2]<-.3)return;const h=creatureNestForm.high(B.P,q[0],q[1])+B.relief(q[0],q[1]);const deep=h+.24/B.k-q[2];if(h<.06||deep<=0||r>.95)return;
    const w=way(T.H.fro,B.X.map((v,i)=>v*q[0]/(r||1)+B.Y[i]*q[1]/(r||1))),k=min(.016,deep*.2),a=[p.x+w[0]*k,p.y+w[1]*k,p.z+w[2]*k];if(level.space&&!level.space.insideBody(a[0],a[1],a[2],p.crouch||p.sliding?1.25:1.8)){p.x=a[0];p.y=a[1];p.z=a[2];}
  }
  // Can one be there? '' yes; 'rock': too little rock under it; 'far': his rock is not made there yet; 'room': no free air before it.
  function fits(e){const q=S.wall(e),n=body.part(q.part),H=near.parts.get(n);if(!H)return 'far';const F=(x,y,z)=>near.own(H,x,y,z),B=nestBody({F,none:FAR,at:place(q,e.u,e.v),out:[q.n[0],0,q.n[1]],own:R.own(e),seed:1});if(!B.settle())return B.lost?'rock':'far';B.lay(99);if(!B.ready)return 'far';let good=0,all=0;for(let j=6;j<=24;j++)for(let i=6;i<=24;i++){all++;good+=B.good[j*B.G+i]&&Math.abs(B.raw[j*B.G+i])<.7?1:0;}if(good<all*.82||B.seats.filter(l=>l.length).length<2)return 'rock';return F(...B.out(0,0,1.4))<.5?'room':'';}
  function draw(camera){const wait=body.S.wait;if(wait&&N)N.warm();herds.forEach((H,i)=>{const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}if((wait||level.edit)&&H.on)for(const T of all)if(T.H===H&&!T.B.ready&&T.B.settle()){T.B.lay(wait?99:8);if(T.B.ready)roots(T);}/* (in the editor nothing takes its steps but what one points at) */if(looks[i])looks[i].view(camera,H.fro,H.on,wait);});}
  const api=S.play={all,herds,looks,over,fits,blast,get saves(){return saves;}};S.all=all;S.blast=blast;
  return Object.assign(Object.create(room),{nests:api,herds:[...was,...herds],update,key(code){if(code==='Minus')anew=true;return room.key(code);},view(camera){room.view(camera);draw(camera);}});
}
if(typeof module!=='undefined'){if(typeof creatureNestForm==='undefined')globalThis.creatureNestForm=require('./foe-nest-form.js').creatureNestForm;module.exports={nestRules,nestBrain,nestBody,nestBrood,creatureNest};}
