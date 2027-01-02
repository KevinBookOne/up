'use strict';
// THE SMALL CREATURES ON THE WALKING GIANT: those of the Climbing Room, by its own code and with its numbers (climb-foes.js, latch.js), asleep on his rock. New here is only that the ground walks.
// giantFoes(level, list, o): hangs them into a level whose walls are journey-walls.js's, before its play begins. list: {u, v} in the wall's own numbers (aside, up); n: a nest of so many round it; wild: awake: it comes from below as you get near; wall: its id, if it is not the first one.
//   o.place(q, u, v) -> [x, y, z] in his part's metres, near the face: for a wall that journey-rock.js does not know.
// giantFoeRules: what is different on him, and why; foeNet: the way to you over his rock, found bit by bit as the rock is made; foeHerd: the creatures of one of his parts, told in that part's metres (both pure, Node-tested); foesPlay: the browser's part.
const giantFoeRules=(()=>{
  // Fair on a wall. MOST: never more of them than this on you, or about to be. CALM: s without an attack once he has thrown you or you have caught yourself after a fall: FELL: falling faster than this counts as one (m/s).
  const MOST=2,CALM=2,FELL=6;
  // Their pace. On level rock their own (one STEP in STEP_TIME and PAUSE, creature.js: 2.57 m/s): there you run away from them. On a wall a climber makes 1.1 m/s for a long while, up to 1.9 for some seconds (measured on his foot): there they go at WALL of it, so whoever goes on climbing gets away. (On a wall that stands still, in the Climbing Room, they are faster than you: here you must also stop for each of his moves.)
  // LEVEL, STEEP: |up| of the rock's way out: from here on it is level, from here on a wall.
  const WALL=.4,LEVEL=.75,STEEP=.4,pace=y=>{const k=Math.max(0,Math.min(1,(y-STEEP)/(LEVEL-STEEP)));return WALL+(1-WALL)*k*k*(3-2*k);};
  // As he moves they stop and cling, all through UP, FORWARD and DOWN: one rule for them and for you. FINISH: a step they are in is ended so much quicker; HUG: so far they press themselves down (m), within HOLDS s.
  // One that is crouched to leap, or in the air, as he begins is carried off, and whoever is shaken off meanwhile. TAKES: out from the wall, at least (m/s). GONE: s in the air: then it is gone; nobody sees it any more.
  // MISS: a leap that has met nobody after so long is a fall (s): in the cave there is a floor under it, here only air. ROOM: so far from the rock its whole line has to be (m), else it comes nearer first: under a ledge it would leap at the edge.
  const MISS=.8,ROOM=.13;
  // Those on you cling, too: they take no energy as long as he moves (it is his moves you pay for then).
  const FINISH=1.8,HUG=.07,HOLDS=.16,TAKES=3.4,GONE=3.2;
  // BACK: one that is shaken off goes so fast to the wall beside you (m/s; .6 in the cave, whose walls come round to it: here it would fall 15 m first, and lie there asleep): it catches it, and after 3 s it comes again, as there.
  const BACK=1.7;
  // WAIT: those whose turn it is not stay so far off you (m). LOST: steps without getting nearer: then it casts about for CAST steps. (Steps, not seconds: on a wall, and as he moves, they are slow.)
  const WAIT=3.1,LOST=8,CAST=3;
  // To be seen from 15 m: asleep they lie wider than in the cave (LIES: their feet, in leg lengths; there .28), and breathe deeper (BREATH, m); nothing grows within BED m of one.
  const LIES=.46,BREATH=.045,BED=2.1;
  // The bed under each, as under a nest: bare dark rock, scratched by its claws, pale dirt running down from it. It lies on the rock as a sheet: so far aside, down and up (m), so many places across and up. big: all that is painted on it is so many times as large as its numbers say (from below one sees the wall aslant).
  const SHEET={side:2,down:3,up:1.75,nx:17,ny:21,big:1.33};
  // CLEAR: so far they keep from whatever sticks in him, the giant bolts (veteran-bolts.js) (m): their boards are too thin to crawl round, the slabs at their foot too sharp. Whoever stands far out on one is out of their reach. LEAST: their body's middle is never nearer to rock or wood (m).
  const CLEAR=.5,LEAST=.03;
  // WILD: they come from so far (m). NEST: how far apart they sleep in a nest (m).
  const WILD=26,NEST=.95,nest=i=>{const r=NEST*Math.sqrt(i)*.92,a=i*2.4+.6;return i?[Math.cos(a)*r,Math.sin(a)*r*.85]:[0,0];};
  return {MOST,CALM,FELL,WALL,LEVEL,STEEP,pace,FINISH,HUG,HOLDS,TAKES,GONE,MISS,ROOM,BACK,LIES,BREATH,BED,SHEET,WAIT,LOST,CAST,CLEAR,LEAST,WILD,NEST,nest};
})();

// The net over his rock's face along which they find you: as foePack's own, but it grows from where they sleep, a few cells at a time, only where the rock is made (F gives FAR where it is not): his wall is too large, and most of it is not there yet as the page loads.
// o: {F, snap, normal, C: how wide its meshes are, FAR, reach: so far along the rock the way is worked out (m)}. root(p): grows from there; grow(n, near): looks at n cells more, only within near(p); survey(at), work(n): how far it is to you from every node; down(c): the heading that leads c to you, or null.
function foeNet(o){
  const {F,snap,normal,bars=()=>false,C=.45,FAR=8,reach=26}=o,{floor,hypot,min,max}=Math,P=[],N=[],TO=[],D=[],B=.1;
  const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cell=p=>[floor(p[0]/C),floor(p[1]/C),floor(p[2]/C)];
  // Which node is in a cell (-1: none, undefined: not looked at yet). A table of a fixed size, told from the first cell: a Map stops for 15 ms each time it has to grow.
  const SIZE=1<<18,KEYS=new Int32Array(SIZE).fill(-1),VALS=new Int32Array(SIZE);let base=null,used=0;
  const key=(i,j,k)=>((i-base[0]&1023)<<20|(j-base[1]&1023)<<10|(k-base[2]&1023)),slot=id=>{let h=Math.imul(id,0x9E3779B1)>>>14;while(KEYS[h]!==-1&&KEYS[h]!==id)h=h+1&SIZE-1;return h;};
  const at={get(id){const h=slot(id);return KEYS[h]===-1?undefined:VALS[h];},set(id,v){const h=slot(id);if(KEYS[h]===-1){KEYS[h]=id;used++;}VALS[h]=v;}};
  let front=[],later=[],road=new Float32Array(4096).fill(Infinity),next=new Float32Array(4096).fill(Infinity),job=null,goal=null,sat=0;
  function add(p,n,c){
    const i=P.length;P.push(p);N.push(n);TO.push([]);D.push([]);at.set(key(...c),i);front.push(i);
    if(i>=road.length){const a=new Float32Array(i*2).fill(Infinity),b=new Float32Array(i*2).fill(Infinity);a.set(road);b.set(next);road=a;next=b;}
    for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const j=at.get(key(c[0]+x,c[1]+y,c[2]+z));if(j===undefined||j<0||j===i)continue;const q=P[j],m=N[j],d=dist(p,q);
      // (Not through a thin wall, nor through an edge.)
      if(d<C*2.1&&dot(n,m)>-.5&&F((p[0]+q[0]+(n[0]+m[0])*.12)/2,(p[1]+q[1]+(n[1]+m[1])*.12)/2,(p[2]+q[2]+(n[2]+m[2])*.12)/2)>.02){TO[i].push(j);D[i].push(d);TO[j].push(i);D[j].push(d);}}
    return i;
  }
  // One cell: is his face in it, with room over it? -> false: his rock is not made there yet.
  function look(i,j,k){
    const id=key(i,j,k);if(at.get(id)!==undefined||used>SIZE*.7)return true;const q=[(i+.5)*C,(j+.5)*C,(k+.5)*C],d=F(...q);if(d>=FAR-.01)return false;at.set(id,-1);if(Math.abs(d)>C*.8)return true;
    const s=snap(q);if(dist(s,q)>C*.85||Math.abs(F(...s))>.02)return true;if(bars(s))return true;const n=normal(s);if(F(s[0]+n[0]*.3,s[1]+n[1]*.3,s[2]+n[2]*.3)>=.12)add(s,n,[i,j,k]);return true;
  }
  function root(p){const c=cell(p);if(!base)base=c.map(v=>v-512);for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)look(c[0]+x,c[1]+y,c[2]+z);}
  // (What lay too far off, or was not made, is asked for again every now and then.)
  const due=()=>{if(!front.length&&later.length&&++sat>120){sat=0;front=later;later=[];}return front.length>0;};
  function grow(n,near){
    for(let g=0;n>0&&g<front.length&&g<400;){const i=front.shift();g++;if(!near(P[i])){later.push(i);n-=.2;continue;}const c=cell(P[i]);let all=true;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){if(at.get(key(c[0]+x,c[1]+y,c[2]+z))!==undefined)continue;n--;if(!look(c[0]+x,c[1]+y,c[2]+z))all=false;}if(!all)later.push(i);}
  }
  // The nodes within r cells of p.
  function close(p,r,f){if(!base)return;const c=cell(p);for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++)for(let z=-r;z<=r;z++){const i=at.get(key(c[0]+x,c[1]+y,c[2]+z));if(i>=0)f(i);}}
  // Metres along the rock to you, for every node within reach: worked out a part at a time, as in foePack; until it is done the last one stands. (Anew as you move on; and as the net has grown: what is new in it knows no way yet, however still you hang.)
  let had=0,since=0;
  function survey(to){
    since++;if(job||goal&&dist(goal,to)<.4&&!(P.length>had&&since>90))return;had=P.length;since=0;const q=[],push=(i,d)=>{next[i]=d;const b=(d/B)|0;(q[b]||(q[b]=[])).push(i);};next.fill(Infinity);let any=false;close(to,4,i=>{const d=dist(P[i],to);if(d<1.7){push(i,d);any=true;}});
    if(!any){let b=-1,m=Infinity;for(let i=0;i<P.length;i++){const d=dist(P[i],to);if(d<m){m=d;b=i;}}if(b<0)return;push(b,m);}goal=to.slice();job={b:0,i:0,q};
  }
  function work(n=300){
    if(!job)return;const Q=job.q;while(n>0){const l=Q[job.b];if(!l||job.i>=l.length){job.b++;job.i=0;if(job.b>=Q.length||job.b*B>=reach){const r=road;road=next;next=r;job=null;return;}continue;}
      const i=l[job.i++],d0=next[i];if(((d0/B)|0)!==job.b)continue;n--;const t=TO[i],w=D[i];for(let e=0;e<t.length;e++){const d=d0+w[e];if(d<next[t[e]]-1e-6){next[t[e]]=d;const b=(d/B)|0;(Q[b]||(Q[b]=[])).push(t[e]);}}}
  }
  const nearest=(p,n)=>{let b=-1,m=Infinity;close(p,1,i=>{if(dot(N[i],n)>.1){const d=road[i]+dist(P[i],p);if(d<m){m=d;b=i;}}});return [b,m];};
  const left=(p,n)=>nearest(p,n)[1];
  function down(p,n,s=1.1){
    let [b]=nearest(p,n);if(b<0||road[b]===Infinity)return null;for(let k=0,l=0;k<8&&l<s;k++){let j=-1,v=road[b];const t=TO[b],w=D[b];for(let e=0;e<t.length;e++){const r=road[t[e]]+w[e]*.5;if(r<v){v=r;j=e;}}if(j<0)break;l+=w[j];b=t[j];}
    return [P[b][0]-p[0],P[b][1]-p[1],P[b][2]-p[2]];
  }
  return {root,due,grow,survey,work,left,down,forget(){goal=job=null;road.fill(Infinity);},get size(){return P.length;},get open(){return front.length;},P,N};
}

// The creatures on one of his parts. o: {F: metres to his rock there (FAR where it is not made), spots: [{at: [x, y, z] near the face, out: [x, y, z] the way out of the wall, wild}], made(p): is all the rock round p there, rand, FAR, solid(x, y, z, most): metres to what sticks in him, no more than most; may be left out}.
// update(dt, env, him): env: foePack's; him: {on: he moves, drag, blow: what that does to whatever is in the air (carry.js), rest: you have been thrown or have fallen: no attack now}. home(all): asleep again at their places; all: the dead and the fallen, too.
// grow(n): the net, n cells more; seat(): those whose rock is there by now are put on it. pack: the foePack, with events; stats: {carried, gone}.
function foeHerd(o){
  const R=giantFoeRules,Q=foeRules,{hypot,min,max,random}=Math,FAR=o.FAR??8,rock=o.F,solid=o.solid,rand=o.rand||random,dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  // (sure: for the net: where his rock is not made nothing is told of the wood either: it has to ask there again.)
  const F=solid?(x,y,z)=>{const d=rock(x,y,z);return min(d,solid(x,y,z,d));}:rock,sure=solid?(x,y,z)=>{const d=rock(x,y,z);return d<FAR?min(d,solid(x,y,z,d)):d;}:rock,bars=p=>!!solid&&solid(p[0],p[1],p[2],R.CLEAR)<R.CLEAR;
  const S={him:null,env:null,was:false,clock:0,look:0,carried:0,gone:0},none={x0:0,x1:0,y0:0,y1:0,z0:0,z1:0};
  const busy=()=>{let n=0;for(const c of pack.list)if(c.st==='on'||c.st==='leap'||c.st==='crouch')n++;return n;};
  const waits=()=>S.him.rest||busy()>=R.MOST;
  // Is there room for its body all the way from its place to p?
  const open=(c,p)=>{const a=c.pos.map((v,i)=>v+c.n[i]*.3),d=dist(a,p);for(let t=0;t<d-.45;){const e=F(a[0]+(p[0]-a[0])*t/d,a[1]+(p[1]-a[1])*t/d,a[2]+(p[2]-a[2])*t/d);if(e<R.ROOM)return false;t+=max(.08,e*.8);}return true;};
  // (box: none: foePack makes no net of its own; the way is found here.)
  // (barred: no foot where two faces meet so sharply that it finds none of them; and who has been thrown onto the wood may walk off it.)
  const pack=foePack({F,barred:(q,n,c)=>Math.abs(F(...q))>.03||bars(q)&&!bars(c.pos),box:none,top:1e6,rand,give:Infinity,turns:1,spots:o.spots.map(s=>({x:s.at[0],y:s.at[1],z:s.at[2]})),way,holds:c=>S.him.on||waits()||!open(c,S.env.eye)&&(pack.clear(c.pos.map((v,i)=>v+c.n[i]*.3),S.env.eye)||!open(c,S.env.at)),pace:c=>S.him.on?c.step?R.FINISH:0:R.pace(c.n[1])}),net=foeNet({F:sure,snap:pack.snap,normal:pack.normal,bars,FAR});
  pack.list.forEach((c,i)=>{Object.assign(c,{st:'off',seated:false,dead:false,wild:!!o.spots[i].wild,hug:0,lies:1,feet0:null,bed:null,near:Infinity,from:0,spot:o.spots[i]});});
  const flat=(t,n)=>{const k=dot(t,n),g=[t[0]-n[0]*k,t[1]-n[1]*k,t[2]-n[2]*k],l=hypot(...g);return l>1e-4?g.map(v=>v/l):null;};
  function way(c,env){
    const d=dist(c.pos,env.at),to=flat([env.at[0]-c.pos[0],env.at[1]-c.pos[1],env.at[2]-c.pos[2]],c.n)||c.dir;if(d<R.WAIT&&waits())return null;
    const now=net.left(c.pos,c.n);if(now<c.near-.2||c.steps<c.from||c.steps-c.from>R.LOST+R.CAST){c.near=now;c.from=c.steps;}
    if(c.steps-c.from>R.LOST){const a=rand()*6.28,l=[c.n[1]*to[2]-c.n[2]*to[1],c.n[2]*to[0]-c.n[0]*to[2],c.n[0]*to[1]-c.n[1]*to[0]];return to.map((v,i)=>v*Math.cos(a)+l[i]*Math.sin(a));}
    if(d<1.3)return to;const q=net.down(c.pos,c.n);return q&&flat(q,c.n)||to;
  }
  // ---------- their places ----------
  // From outside straight in to the face; null: no rock there, or no room over it.
  function face(s){
    for(const w0 of [5,3.5,2.4,1.5,.8]){let w=w0;const at=()=>s.at.map((v,i)=>v+s.out[i]*w);if(F(...at())<.3)continue;for(let i=0;i<90&&w>-7;i++){const d=F(...at());if(d>=FAR-.01)return null;if(d<.02){const p=pack.snap(at()),n=pack.normal(p);if(Math.abs(F(...p))<.01&&F(p[0]+n[0]*.3,p[1]+n[1]*.3,p[2]+n[2]*.3)>.12)return p;break;}w-=max(.02,d*.8);}}
    return null;
  }
  function seat(){for(const c of pack.list){if(c.seated||!o.made(c.spot.at))continue;const p=face(c.spot);c.seated=true;if(!p){c.lost=true;continue;}c.home={x:p[0],y:p[1],z:p[2]};pack.wake(c);settle(c);net.root(p);if(!c.wild)c.bed=sheet(c);}}
  // Asleep: its feet on the rock round it, found once.
  function settle(c){const g=pack.gait.REACH*R.LIES;c.feet0=c.feet.map(q=>{const d=flat([q[0]-c.pos[0],q[1]-c.pos[1],q[2]-c.pos[2]],c.n)||c.dir;return pack.snap(c.pos.map((v,i)=>v+d[i]*g));});}
  // Its bed: places on the rock [x, y, z], [aside, up] of each; row: the next one to find (a row at a time: lay).
  function sheet(c){const {side,down,up,nx,ny}=R.SHEET,U=flat([0,1,0],c.n)||c.dir,n=c.n,A=[U[1]*n[2]-U[2]*n[1],U[2]*n[0]-U[0]*n[2],U[0]*n[1]-U[1]*n[0]];return {at:c.pos.slice(),A,U,row:0,P:new Float32Array(nx*ny*3),Q:new Float32Array(nx*ny*2),ok:new Float32Array(nx*ny),fresh:false};}
  function lay(rows=1){
    const {side,down,up,nx,ny}=R.SHEET;for(const c of pack.list){const b=c.bed;for(;b&&b.row<ny&&rows>0;rows--){const j=b.row++,h=(j/(ny-1))*(up+down)-down;
      for(let i=0;i<nx;i++){const a=(i/(nx-1)*2-1)*side,k=j*nx+i,p=pack.snap(b.at.map((v,t)=>v+b.A[t]*a+b.U[t]*h)),n=pack.normal(p),d=F(...p);b.P.set(p.map((v,t)=>v+n[t]*.035),k*3);/* (so far off the rock, and drawn as deep as it lies: drawn nearer it would lie over the creature from afar) */b.Q.set([a,h],k*2);b.ok[k]=Math.abs(d)<.02?1:0;}
      if(b.row===ny)b.fresh=true;}if(rows<=0)return;}
  }
  function home(all=false){for(const c of pack.list){if(!c.seated||c.lost)continue;if(all)c.dead=false;if(c.dead)c.st='off';else{pack.wake(c);settle(c);c.lies=1;}c.hug=0;}net.forget();pack.events.length=0;S.was=false;}
  // The net grows round those that sleep near you, and round you once one is awake.
  const wakes=()=>pack.list.some(c=>c.st!=='off'&&c.st!=='sleep');
  function grow(n){if(!net.due())return;const e=S.env,up=e&&wakes(),l=pack.list.filter(c=>c.seated&&!c.lost&&!c.dead&&(!e||dist(c.pos,e.at)<45));net.grow(n,p=>up&&dist(p,e.at)<13||l.some(c=>dist(p,c.pos)<9||dist(p,[c.home.x,c.home.y,c.home.z])<9));}
  // ---------- he moves ----------
  function carry(c){
    S.carried++;const air=c.st==='leap',p=air?c.p:c.pos.map((v,i)=>v+c.n[i]*.16),n=c.n,v=air?c.v.map(w=>w*.5):[0,0,0],k=dot(v,c.spot.out);
    pack.drop(c,p,v.map((w,i)=>w+c.spot.out[i]*max(0,R.TAKES-k)+n[i]*.6),9,false);pack.events.push({type:'carried',c});
  }
  function update(dt,env,him){
    S.env=env;S.him=him;S.clock+=dt;if((S.look-=dt)<=0){S.look=.3;seat();}lay();
    if(him.on&&!S.was)for(const c of pack.list)if(c.st==='leap'||c.st==='crouch')carry(c);S.was=him.on;
    if(him.on)for(const c of pack.list)if(c.st==='fall'){c.grips=false;for(let i=0;i<3;i++)c.v[i]+=him.drag[i]*dt+him.blow[i]*22*dt;}
    if(wakes()){net.survey(env.at);net.work();}
    pack.update(dt,env);
    for(const c of pack.list){
      if(c.st==='off')continue;const far=dist(c.st==='fall'||c.st==='leap'?c.p:c.pos,env.at);
      if(c.st==='sleep'&&c.curl>=1&&!c.step){if(!c.feet0){settle(c);c.lies=0;}c.lies=min(1,c.lies+dt/.9);}else if(c.feet0&&!(c.lies=max(0,c.lies-dt/.25)))c.feet0=null;
      c.hug=him.on&&!c.air?min(1,c.hug+dt/R.HOLDS):max(0,c.hug-dt/(R.HOLDS*2));
      if(c.st==='leap'&&c.t>R.MISS){c.st='fall';c.grips=!him.on;c.wait=.5;c.turn=[1,.4,0];}// (its time goes on: after GONE it is gone)
      if(c.wild&&c.st==='sleep'&&far<R.WILD){c.st='aggro';c.t=0;c.near=Infinity;c.from=c.steps;pack.events.push({type:'aggro',c});}
      else if(c.st==='aggro'&&!c.step&&far>(c.wild?R.WILD+8:Q.GIVE)){c.st='sleep';c.t=0;}
      else if(c.st==='fall'&&c.t>R.GONE){c.st='off';c.air=false;c.dead=true;S.gone++;pack.events.push({type:'gone',c});}
      if(c.st==='dead')c.dead=true;
    }
  }
  // Asleep it lies spread and breathes; pressed to the rock as he moves.
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const pose=c=>{let q;const s=c.feet0&&!c.air?c.lies*c.lies*(3-2*c.lies):0;if(s<1)q=pack.pose(c);
    if(s){const b=Math.sin(S.clock*1.7+c.id*2),h=Q.CURLED+b*R.BREATH,own={hub:c.pos.map((v,i)=>v+c.up[i]*h),up:c.up,f:c.dir,feet:c.feet0.map(f=>mix(f,c.pos,.05*b)),air:-1,s:0,glow:c.glow,h};q=q?{...q,hub:mix(q.hub,own.hub,s),feet:q.feet.map((f,i)=>mix(f,own.feet[i],s)),h:q.h+(own.h-q.h)*s}:own;}
    if(c.hug>0&&!c.air){const k=c.hug*c.hug*(3-2*c.hug)*min(R.HUG,q.h*.45),t=.006*c.hug*Math.sin(S.clock*37+c.id*2);q.hub=q.hub.map((v,i)=>v-q.up[i]*(k+t));q.h-=k+t;}
    // (Round a sharp edge its body would dip into it: never nearer than LEAST.)
    if(!c.air&&c.st!=='on'){const d=F(...q.hub);if(d<R.LEAST){const n=pack.normal(q.hub,.1);q.hub=q.hub.map((v,i)=>v+n[i]*(R.LEAST-d));}}return q;};
  return {pack,net,update,seat,lay,home,grow,pose,face,stats:S,busy};
}

function giantFoes(level,list,o={}){
  // Nothing grows where one lies (journey-vines.js: beds; look.js, air.js: bare).
  const R=giantFoeRules,beds=[];for(const e of list){const q=e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];if(!e.wild)for(let i=0;i<(e.n||1);i++){const [a,b]=R.nest(i);(q.beds=q.beds||[]).push([e.u+a,e.v+b,R.BED]);beds.push([q,e.u+a,e.v+b]);}}
  const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,u,v] of beds)if(q.part===part&&Math.abs(y-v)<R.BED&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<R.BED)return true;return bare?bare(part,x,y,z,...a):0;};
  const demo=level.demo;level.demo=(scene,p,fight)=>foesPlay(scene,p,fight,level,list,o,demo(scene,p,fight));return level;}
// (To try them out: ?level=journey&climb=foot&foes=1; &foes=2: a wild one; &foes=8: a nest of 8, for the cost of it.)
giantFoes.few=n=>n<2?[{u:294,v:-534,sleeps:true},{u:300,v:-501,sleeps:true},{u:310,v:-487,n:3},{u:306,v:-471,sleeps:true}]:n<3?[{u:290,v:-549,wild:true}]:[{u:293,v:-530,n}];

// The beds of a herd: one sheet each, all in one draw. put(): those found on the rock by now; see(fro: his part -> your frame, day: how light it is, eye).
function foeBedArt(scene,herd){
  const {nx,ny,big}=giantFoeRules.SHEET,[side,down,up]=['side','down','up'].map(k=>giantFoeRules.SHEET[k]/big),N=nx*ny,l=herd.pack.list.filter(c=>!c.wild),g=new THREE.BufferGeometry(),A=(n,k)=>{const a=new THREE.BufferAttribute(new Float32Array(Math.max(1,l.length)*N*k),k);g.setAttribute(n,a);return a;},pos=A('position',3),at=A('at',2),more=A('more',2),I=[];
  l.forEach((c,b)=>{for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const k=b*N+j*nx+i;I.push(k,k+1,k+nx,k+1,k+nx+1,k+nx);}});g.setIndex(I);
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{day:{value:1}},
    vertexShader:`attribute vec2 at,more;varying vec2 q,m;varying float far;void main(){q=at/${big.toFixed(3)};m=more;vec4 e=modelViewMatrix*vec4(position,1.);far=length(e.xyz);gl_Position=projectionMatrix*e;}`,
    fragmentShader:`uniform float day;varying vec2 q,m;varying float far;
      float h(float n){return fract(sin(n*78.233+m.x*12.9898)*43758.5453);}
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+m.x*7.3)*43758.5453);}
      float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
      // How near p is to the stretch a..b, 1 on it, thinner towards its ends.
      float line(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.),r=length(p-a-d*k),e=max(fwidth(r),.002),t=w*(1.-.75*abs(k*2.-1.));return (1.-smoothstep(t,t+e,r))*min(1.,w/e*1.6);}
      void main(){
        float r=length(q*vec2(1.,q.y<0.?.82:1.05)),rough=no(q*3.1)*.5+no(q*9.)*.22;if(m.y<.99)discard;
        // Bare dark rock, worn: darkest under it, its rim uneven.
        float bare=1.-smoothstep(.42,1.22,r+(rough-.36)*.62);vec3 c=vec3(.045,.038,.032);float a=bare*(.70+.12*rough);
        // Its claws: three thin lines side by side, here and there round it, as it has turned and scraped to lie down.
        float s=0.;for(int i=0;i<8;i++){float n=float(i),w=n*.785+h(n)*1.3,d=.40+.50*h(n+20.),t=w+(h(n+40.)-.5)*1.9,l=.07+.12*h(n+60.);vec2 o=vec2(cos(w),sin(w))*d,v=vec2(cos(t),sin(t)),x=vec2(-v.y,v.x)*(.030+.014*h(n+70.));for(int j=-1;j<2;j++){float k=float(j);s=max(s,line(q,o+x*k-v*l*(1.-.5*h(n*3.+k+80.)),o+x*k*1.25+v*l*(1.-.4*h(n*5.+k+90.)),.0078));}}
        c=mix(c,vec3(.62,.57,.48)*day,s*.88);a=max(a,s*.74*(1.-smoothstep(.9,1.3,r)));
        // Pale dirt: runs down from under it, splashes about: duller than it is, and not right under it: it stays the brightest there.
        float p=0.;for(int i=0;i<6;i++){float n=float(i)+100.,x=(h(n)-.5)*.80,l=.20+1.5*h(n+10.)*h(n+20.),y=-.36-.16*h(n+50.)-q.y,k=clamp(y/l,0.,1.),w=(.010+.022*h(n+30.))*(1.-.55*k)*(.8+.5*no(vec2(q.x*5.,q.y*7.)));if(y>0.&&y<l+.05)p=max(p,(1.-smoothstep(w*.35,w*1.35+fwidth(q.x),abs(q.x-x-.05*sin(q.y*4.+n)-.02*sin(q.y*13.+n))))*(1.-smoothstep(l*.75,l,y)));}
        for(int i=0;i<12;i++){float n=float(i)+200.,g=h(n)*6.283,d=.28+.62*h(n+20.);vec2 o=vec2(cos(g)*d*.8,sin(g)*d*.55-.75);float w=.018+.034*h(n+40.)*h(n+50.);p=max(p,1.-smoothstep(w*.45,w*1.1+fwidth(q.x),length(q-o)*(1.+.35*no(q*30.))));}
        p*=.40+.60*smoothstep(.15,.6,no(q*vec2(26.,11.))*.6+no(q*47.)*.4);c=mix(c,vec3(.64,.62,.53)*day,p);a=max(a,p*.80);
        a*=(1.-smoothstep(56.,70.,far))*(1.-smoothstep(${(side*.86).toFixed(2)},${side.toFixed(2)},abs(q.x)))*smoothstep(${(-down).toFixed(2)},${(-down+.2).toFixed(2)},q.y)*(1.-smoothstep(${(up-.15).toFixed(2)},${up.toFixed(2)},q.y));if(a<.01)discard;gl_FragColor=vec4(c,a);}`});
  const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=-1;mesh.name='beds';scene.add(mesh);let made=0;
  return {mesh,put(){l.forEach((c,b)=>{const q=c.bed;if(!q||!q.fresh)return;q.fresh=false;made++;pos.array.set(q.P,b*N*3);at.array.set(q.Q,b*N*2);for(let i=0;i<N;i++){more.array[(b*N+i)*2]=(b*7+3)%31/31*9+1;more.array[(b*N+i)*2+1]=q.ok[i];}for(const [a,k] of [[pos,3],[at,2],[more,2]]){a.addUpdateRange(b*N*k,N*k);a.needsUpdate=true;}});},
    see(fro,day,on){mesh.visible=on;if(!on)return;mat.uniforms.day.value=day;mesh.matrix.fromArray(fro);mesh.matrixWorldNeedsUpdate=true;},get made(){return made;}};
}

function foesPlay(scene,p,fight,level,list,o,room){
  const R=giantFoeRules,Q=foeRules,V=THREE.Vector3,{sin,cos,min,max,random,hypot}=Math,{spot,way}=fullRules,body=level.body,near=body.near,B=body.S,climb=room.climb,K=giantSkin,SHOW=70,I=new THREE.Matrix4(),look=typeof smallLook!=='undefined'&&level.world&&level.world.cubes?smallLook:null;let day=1;// SMALL: look: their own skin on him (veteran-foes-look.js); null: that of the Climbing Room
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),wide=K.wide(0),eyeY=()=>p.y+(p.eye||1.68);
  // ---------- a herd for each wall ----------
  const all=new Map();for(const e of list){const q=e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];if(!all.has(q))all.set(q,[]);for(let i=0;i<(e.n||1);i++){const [a,b]=R.nest(i);all.get(q).push({at:place(q,e.u+a,e.v+b),out:[q.n[0],0,q.n[1]],wild:!!e.wild});}}
  const herds=[...all].map(([q,spots])=>{
    const n=body.part(q.part),H={q,n,own:null,to:I.elements,fro:I.elements,on:false},F=(x,y,z)=>H.own?near.own(H.own,x,y,z):K.FAR,cube=(x,y,z)=>[x,y,z].map(v=>Math.floor(v/wide));
    // (All the cubes round a place: 2.4 m to each side.)
    const made=([x,y,z])=>{const l=[];for(const a of [-2.4,2.4])for(const b of [-2.4,2.4])for(const c of [-2.4,2.4])l.push(cube(x+a,y+b,z+c));return near.made({part:n,cubes:l});};
    const solid=(x,y,z,most)=>{const s=near.S.more;return s&&s.part===n?s.F(x,y,z,most):most;};
    Object.assign(H,foeHerd({F,solid,spots,made,FAR:K.FAR}));for(const c of H.pack.list)c.herd=H;
    // What draws them and what is heard of them is told in your frame: a creature as it is, but its place on the rock turned over.
    H.shown=H.pack.list.map(c=>Object.assign(Object.create(c),{real:c,pos:[0,0,0],n:[0,1,0]}));H.seen=[];
    H.F=F;H.look={list:H.seen,gait:H.pack.gait,sore:c=>H.pack.sore(c.real),where:c=>spot(H.fro,H.pack.where(c.real||c)),pose(c){const s=H.pose(c.real);return {...s,hub:spot(H.fro,s.hub),up:way(H.fro,s.up),f:way(H.fro,s.f),feet:s.feet.map(w=>spot(H.fro,w))};}};
    H.said={events:[],where:H.look.where};
    const L={...H.look,list:H.shown};H.art=look?look.herd(scene,L,level):foeCrowd(scene,L,{shade:()=>day});H.left=look?look.burst(scene,H,level):null;H.at=0;/* SMALL */L.list=H.seen;H.beds=foeBedArt(scene,H);return H;
  });
  // Where his part is now, seen from you. False: far away.
  function turn(H){const q=near.parts.get(H.n);H.own=q||null;H.on=!!(q&&q.e);if(H.on){H.to=q.at.elements;H.fro=q.back.elements;}return H.on;}
  // ---------- on your view ----------
  function letGo(c){
    const H=c.herd,n=climb.active&&climb.state.n,a=p.yaw+(random()<.5?1.3:-1.3),s=n?[n.z,-n.x]:[-sin(a),-cos(a)],k=(n&&random()<.5?-1:1)*(1.6+random());
    H.pack.shed(c,spot(H.to,[p.x,eyeY()-.15,p.z]),way(H.to,[s[0]*k-(n?n.x*R.BACK:0),.4,s[1]*k-(n?n.z*R.BACK:0)]));
  }
  const cover=latchCover({big:false,onShed:letGo,small:look?o=>look.view(level,fight.camera,o):null/* SMALL */}),feet=typeof audio!=='undefined'&&audio.creatureFeet?audio.creatureFeet():null,heard=herds.map(H=>foeHeard({pack:H.said,p,fight,cover,feet,left:H.left&&{pop:e=>H.left.pop(e.own,hypot(e.at[0]-p.x,e.at[1]-eyeY(),e.at[2]-p.z)),hurt:e=>H.left.hurt(e.own.at,e.c.n)}/* SMALL */}));
  // Both bodies that can be on your view are made now, and their shaders with all the others (full-room.js: warm): so nothing stops as the first one comes.
  for(let i=0;i<R.MOST;i++)cover.jumpOn('small');if(level.warm)for(const c of cover.list)level.warm.push([c.body.scene,fight.camera]);cover.clear();
  // ---------- the pickaxe, the handgun ----------
  const other=level.foes;
  level.foes={
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const H of herds)if(H.on){const h=H.pack.rayHit(spot(H.to,a),way(H.to,d));if(h&&(!b||h.dist<b.dist))b={...h,own:true};}return b;},
    shoot(h,how){if(!h.own)return other.shoot(h,how);const H=h.foe.herd;return H.pack.kill(h.foe,way(H.to,[-sin(p.yaw)*2,1,-cos(p.yaw)*2]));}};
  // ---------- the hints (the arms' five stay the last) ----------
  document.body.classList.add('climb-foes');const own=level.hints.length-5,part=level.part;
  level.hints.splice(own,0,'Shake it off: whip the mouse left and right, or tap <kbd>Space</kbd>','It wakes: strike it, shoot it, or get away');
  level.part=q=>cover.onYou()?own:herds.some(H=>H.on&&H.pack.list.some(c=>c.st==='warn'||c.st==='aggro'&&c.t<2))?own+1:part(q);
  // ---------- each step ----------
  // rest: s without an attack; fell: you were thrown, or fell, and hold on to nothing yet.
  let rest=0,fell=false,thrown=body.jolts.thrown,puts=near.S.puts||0,anew=false;const him={on:false,drag:[0,0,0],blow:[0,0,0],rest:false,t:9,name:''};
  if(level.moves){const on=level.moves.on;level.moves.on=(e,d)=>{if(e==='swept')fell=true;return on(e,d);};}
  function fair(dt){
    const m=climb.state.mode,air=m==='free'&&!p.ground;if(body.jolts.thrown!==thrown){thrown=body.jolts.thrown;fell=true;}if(air&&p.vy<-R.FELL||m==='save'||m==='scrape')fell=true;
    if(fell){rest=R.CALM;if(!air&&m!=='save'&&m!=='scrape')fell=false;}else rest=max(0,rest-dt);
  }
  function update(dt){
    room.update(dt);
    // Set down somewhere else: those on you are off, all lie at their places again.
    if((near.S.puts||0)!==puts){puts=near.S.puts;cover.clear();if(feet)feet.hush();for(const H of herds){H.home(anew);if(H.left)H.left.clear();}anew=false;rest=R.CALM;fell=false;}
    if(B.wait)return;fair(dt);const M=body.jolts.M,q=M.tell();him.on=!!q&&q.on;him.name=q?q.name:'';him.t=q?q.t:9;him.rest=rest>0||fell||!!level.perils&&level.perils.some(q=>q.on());/* BEETLE: one danger at a time (foe-beetle.js) */
    const s=climb.state,v=climb.active?s.v:{x:p.vx,y:p.vy,z:p.vz},at=[p.x,p.y+.95,p.z];
    herds.forEach((H,i)=>{
      if(!turn(H))return;const a=spot(H.to,at);H.him=H.him||{};Object.assign(H.him,{on:him.on,rest:him.rest,drag:way(H.to,M.S.air),blow:way(H.to,M.S.blow)});
      H.update(dt,{at:a,y:a[1]-.95,v:way(H.to,[v.x,v.y,v.z]),eye:spot(H.to,[p.x,eyeY(),p.z]),bubble:level.bubble?level.bubble(H.to):null/* CRYSTALS */},H.him);H.grow(12);
      for(const e of H.pack.events.splice(0))if(e.type==='carried'){if(typeof audio!=='undefined'&&audio.latch)audio.latch.shed(0);}else if(e.type!=='gone')H.said.events.push({...e,own:e,...e.at?{at:spot(H.fro,e.at)}:null,...e.feet?{feet:e.feet.map(f=>spot(H.fro,f))}:null,...e.n?{n:way(H.fro,e.n)}:null});heard[i](at);
    });
    if(feet)feet.hear(dt);
    // Each one on you drains your energy, on top of the hanging; not while he moves.
    const n=cover.onYou();if(n&&!him.on){const u=min(s.stam,Q.DRAIN*n*dt);s.stam-=u;s.used+=u;}cover.update(dt);
  }
  // Space shakes them off; as he goes DOWN it also throws you up, as ever.
  function key(code){
    if(code==='Space'&&cover.onYou()){cover.space();if(!(him.name==='down'&&him.t>-carryRules.EARLY&&him.t<carryRules.LATE))return 'eat';}
    if(code==='Minus')anew=true;return room.key(code);
  }
  // ---------- each picture ----------
  const E=new V();
  function draw(camera){
    E.copy(camera.position);const night=level.world.world.night;day=1-.55*(night?night.k:0);
    for(const H of herds){
      const waits=B.wait,on=turn(H);if(waits){H.seat();H.lay(40);H.grow(400);}H.beds.put();
      H.seen.length=0;if(on)for(const c of H.shown){const r=c.real;if(r.st==='off'||r.st==='on')continue;const w=H.look.where(r),d=hypot(w[0]-E.x,w[1]-E.y,w[2]-E.z);if(d>SHOW)continue;c.pos=spot(H.fro,r.pos);c.n=way(H.fro,r.n);c.size=r.size*min(1,(SHOW-d)/8);
        // (Its round shadow is drawn a little nearer than it lies: from afar it would lie over the creature. So only near you, and none in its bed. climb-foes.js: 1.15-.35*curl: how wide.)
        {const k=r.st==='sleep'?0:max(0,min(1,(8-d)/4));c.curl=(1.15-k*(1.15-.35*r.curl))/.35;}H.seen.push(c);}
      // (Behind the dark at the start one of no size is drawn: the graphics card makes its shaders then.)
      const f=H.art.bodies[0].frame,show=waits||H.seen.length>0;f.visible=show;if(show)H.art.draw(camera);if(H.left){H.left.draw(H.stats.clock-H.at,H.fro,way(H.to,[0,-1,0]),waits);H.left.frame.visible=H.left.frame.visible&&(waits||on);H.at=H.stats.clock;}/* SMALL */
      H.beds.see(H.fro,day,waits||on&&H.pack.list.some(c=>c.bed&&hypot(...spot(H.fro,c.bed.at).map((v,i)=>v-E.getComponent(i)))<SHOW));
    }
  }
  return Object.assign(Object.create(room),{update,key,cover,herds,foes:{herds,him,get rest(){return rest;}},
    look(dx,dy){if(room.look)room.look(dx,dy);cover.look(dx);},halt(){room.halt();if(feet)feet.hush();cover.quiet();},
    view(camera){room.view(camera);draw(camera);cover.view(camera);},render(renderer,camera){if(room.render)room.render(renderer,camera);cover.render(renderer,camera);}});
}
if(typeof module!=='undefined')module.exports={giantFoeRules,foeNet,foeHerd,giantFoes};
