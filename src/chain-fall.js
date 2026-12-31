'use strict';
// THE CHAIN: what the war has left hanging on him by one rusty chain: an old bridge, half let down for a hundred years, or an iron plate out of his armour. One shot into the chain: it bursts, its ends whip apart, the old hinge still holds for a breath, groans, and then it all comes down and strikes like a tree: and is a way over the gap, or something to hide behind.
// Nobody is crushed: whoever is in its way is thrown clear, not hurt; it is solid again only once nobody is inside. Without the shot there is always another, longer way.
// chainRules: the numbers; chainStrand: a chain, link by link; chainBridge, chainPlate: the two things that hang (all pure, Node-tested: tests/chain-tests.js; told in metres of their own: x along the way it falls, y up, z out of the wall, from the hinge, or from where the plate's foot will stand).
// rustyChains(level, list, o): hangs them into any level: a room that stands still, the kit's rooms, any part of the walking giant (level-frame.js, level-solid.js). How they look: chain-fall-look.js; heard: chain-fall-sound.js; its room: chain-fall-room.js.
// list: plain numbers, any number of them (chainRules.NUMBERS: least, most, first): {kind: 'bridge' | 'plate', u, v: in the wall's own numbers (or at: [x, y, z] and out: [x, 0, z]): of a bridge the hinge, as high as one walks there; of a plate the place where it will stand, on a ledge; side: 1: it falls towards +u, -1: towards -u; turn: degrees away from the wall's own way out; wall: its id; seed;
//   a bridge: long, wide, up: how steep it hangs (degrees), slope: how it lies in the end (+: its far end higher), out_: farther out from the rock (m); a plate: drop: so high it hangs over its place, wide, high, lean}.
// o: {place, again: s until it hangs there once more (0: never), key: a key that does it at once}.
// level.chains: {list, all, set(list): another list at once, fits(entry): '' = it hangs well there, else 'rock': nothing to hold its ring or its arm, 'way': something stands where it swings, falls or where one walks on it, 'ledge': a plate finds no floor under it, 'far': his rock is not made there yet: go nearer and ask again; struck: [f({S, at, k})]: called as one strikes: at: where (yours), k: how hard}.
const chainRules=(()=>{
  // G: how fast things fall (m/s2). HIT: a shot counts so near to a link (m), FAR: from so far. PITCH, WIRE: from link to link, how thick its iron is (m).
  // DROP: so far the bridge drops as the chain bursts (rad), in SLIP s; then the hinge holds it for HOLD s. BACK: so much of its speed it keeps when it strikes and leaps up again.
  const G=13,HIT=.40,FAR=70,PITCH=.46,WIRE=.062,DROP=.055,SLIP=.17,HOLD=.42,BACK=.15,RISE=5.5,NEAR=7;
  // T: its planks' upper side over the hinge (m), LOW: its beams' under side. STAGE: so far the landings at both ends go (m).
  const T=.20,LOW=-.36,STAGE=.95;
  // A plate: THICK (m); DIG: so deep its point goes into the ledge.
  const THICK=.17,DIG=.30;
  const NUMBERS={bridge:{long:[4,14,9],wide:[1.4,3.6,2.6],up:[38,78,54],slope:[-14,14,0],out_:[0,3,0],turn:[-50,50,0]},plate:{drop:[2,9,4.2],wide:[1.4,3.2,2.3],high:[1.8,4,2.9],lean:[-10,10,5],out_:[0,3,0],turn:[-90,90,0]}};
  const own=e=>{const kind=e.kind==='plate'?'plate':'bridge',o={kind,side:e.side<0?-1:1,seed:e.seed||1};for(const k in NUMBERS[kind]){const [a,b,f]=NUMBERS[kind][k],v=+(e[k]??f);o[k]=Math.max(a,Math.min(b,Number.isFinite(v)?v:f));}return o;};
  const dice=s=>()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
  // Does it hang well there? S: chainBridge's or chainPlate's; F(x, y, z): metres to all else, in its own metres.
  function fits(S,F){
    const H=S.H_,[rx,ry,rz]=S.RING;
    if(S.kind==='bridge'){
      if(Math.min(...[-.35,0,.35].map(d=>F(rx,ry+d,rz-.45)))>.30)return 'rock';
      for(let k=0;k<=8;k++){const th=S.REST+.10+(S.UP-S.REST-.10)*k/8;for(let a=.9;a<=S.L;a+=.7)for(const b of [LOW,T])for(const c of [-H,-H*.4,H*.4,H]){const [x,y,z]=S.world([a,b,c],th);if(F(x,y,z)<.03)return 'way';}}
      for(let a=.3;a<S.L;a+=.6)for(const h of [.5,1.1,1.75]){const [x,y]=S.world([a,T,0],S.REST);if(F(x,y+h,0)<.33)return 'way';}return '';}
    if(S.arm>5||F(0,ry+.30,-S.arm-.55)>.35)return 'rock';for(const z of [-.75*H,0,.75*H])if(F(0,-.22,z)>.06)return 'ledge';
    for(let y=.45;y<S.DROP+S.h+1.6;y+=.4)for(const z of [-.9*H,0,.9*H])if(F(0,y,z)<.09)return 'way';return '';}
  return {G,HIT,FAR,PITCH,WIRE,DROP,SLIP,HOLD,BACK,RISE,NEAR,T,LOW,STAGE,THICK,DIG,NUMBERS,own,dice,fits};
})();

// ---------- a chain: its joints P[0] .. P[n], link j lies between j and j + 1; the first joint hangs on the ring, the last on what it carries ----------
// cut(j, pull): link j is gone, both ends fly apart. step(dt, a, b, {g: [x, y, z], keep(p, r): moves a joint out of rock and wood}): a, b: where its two ends are held now.
function chainStrand(a,b,o={}){
  const {hypot,round,max,min,sqrt}=Math,R=chainRules,rnd=R.dice((o.seed||1)*977+5),far=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=max(4,round(far*1.012/(o.pitch||R.PITCH))),pitch=far*1.012/n;
  const P=[],Q=[],S={P,Q,n,pitch,gone:-1,still:0,t:0,laid:0};let from=null;
  function lay(a,b,sag=.05){P.length=Q.length=0;for(let i=0;i<=n;i++){const k=i/n,y=-4*k*(1-k)*sag*far;P.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k+y,a[2]+(b[2]-a[2])*k]);Q.push(P[i].slice());}S.gone=-1;S.still=0;}
  lay(a,b);
  function cut(j,pull=8){
    if(S.gone>=0)return false;S.gone=j=max(1,min(n-2,j));S.still=0;const h=1/120;
    // It was stretched: each end goes back the way it was pulled, the nearer to the break the faster, and out of the line.
    for(let i=1;i<n;i++){const up=i<=j,e=up?P[0]:P[n],k=up?i/j:(n-i)/(n-j-1),d=[0,1,2].map(q=>e[q]-P[i][q]),l=hypot(...d)||1,s=pull*k*(up?1:.75);for(let q=0;q<3;q++)Q[i][q]=P[i][q]-(d[q]/l*s+(rnd()-.5)*4.5*k+(q===2?1.6*k:0)+(q===1&&!up?2.2*k:0))*h;}
    return true;
  }
  // Drawn tight between its two ends again (its room only).
  function mend(k,a,b){if(!from)from=P.map(p=>p.slice());for(let i=0;i<=n;i++){const u=i/n,y=-4*u*(1-u)*.05*far;for(let q=0;q<3;q++){P[i][q]=from[i][q]+(a[q]+(b[q]-a[q])*u+(q===1?y:0)-from[i][q])*k;Q[i][q]=P[i][q];}}if(k>=1){from=null;S.gone=-1;S.still=0;}}
  let left=0;
  function step(dt,a,b,env={}){
    const g=env.g||[0,-R.G,0],H=1/120;left+=min(dt,.1);
    while(left>=H-1e-9){left-=H;S.t+=H;let most=0;
      for(let i=0;i<=n;i++){const p=P[i],q=Q[i];for(let k=0;k<3;k++){const v=(p[k]-q[k])*.9965;q[k]=p[k];p[k]+=v+g[k]*H*H;most=max(most,Math.abs(v));}}
      for(let it=0;it<16;it++){for(let k=0;k<3;k++){P[0][k]=a[k];P[n][k]=b[k];}
        for(let i=0;i<n;i++){if(i===S.gone)continue;const p=P[i],q=P[i+1],x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],l=hypot(x,y,z)||1e-6;if(l<=pitch&&S.gone>=0&&l>pitch*.55)continue;const want=l<pitch*.55?pitch*.55:pitch,u=i===0?0:i+1===n?1:.5,e=(l-want)/l;p[0]+=x*e*u;p[1]+=y*e*u;p[2]+=z*e*u;q[0]-=x*e*(1-u);q[1]-=y*e*(1-u);q[2]-=z*e*(1-u);}}
      if(env.keep)for(let i=1;i<n;i++){const p=P[i],q=Q[i],x=p[0],y=p[1],z=p[2];if(env.keep(p,.07)){/* (where it lies it does not slide) */for(let k=0;k<3;k++)q[k]+=(p[k]-q[k])*.35;const d=hypot(p[0]-x,p[1]-y,p[2]-z);if(d>.03&&env.hit&&hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>.035)env.hit(p,i);}}
      S.still=most<.0006?S.still+H:0;}
  }
  // The nearest link to a ray: {t, j, off} or null.
  function ray(o,d,r){let best=null;for(let j=0;j<n;j++){if(j===S.gone)continue;const p=P[j],q=P[j+1],m=[(p[0]+q[0])/2-o[0],(p[1]+q[1])/2-o[1],(p[2]+q[2])/2-o[2]],t=m[0]*d[0]+m[1]*d[1]+m[2]*d[2],e=hypot(m[0]-d[0]*t,m[1]-d[1]*t,m[2]-d[2]*t);if(t>0&&e<r&&(!best||e<best.off))best={t,j,off:e};}return best;}
  const middle=j=>[0,1,2].map(k=>(P[j][k]+P[j+1][k])/2);
  return Object.assign(S,{lay,cut,mend,step,ray,middle,far});
}

// ---------- the bridge ----------
// o: {long, wide, up, slope (degrees), gap: from its inner edge to the rock (m), seed}. th: how steep it stands (rad); state: 'hangs', 'slips' (the chain is gone, the hinge holds), 'falls', 'lies', 'rises'.
// step(dt, {tug: what he pulls at it, in its own metres, clear(F): is nobody inside of that}); events: 'snap', 'jolt' (it drops into the hinge), 'groan', 'falls' {s: so long until it strikes}, 'crash' {v}, 'thud' {v}, 'lies', 'clack' (a plank comes down again), 'jerk' (he moves: the chain draws tight), 'creak', 'winds', 'hung'.
function chainBridge(o){
  const R=chainRules,{sin,cos,abs,max,min,hypot,sqrt,PI,exp,ceil}=Math,D=PI/180,L=o.long,W=o.wide,UP=o.up*D,REST=o.slope*D,rnd=R.dice((o.seed||1)*7919+13),gap=o.gap??.3;
  const S={kind:'bridge',state:'hangs',t:0,th:UP,w:0,sway:0,vs:0,flex:0,vf:0,sag:0,hits:0,solid:true,events:[],o,L,W,UP,REST,gap,LAND:[L*cos(REST),L*sin(REST)]};
  // Its planks: a: where its middle lies along the bridge, wide; up, v: how high it has leapt from its beams (m); r: how askew it is just then; off: it is gone.
  const N=ceil(L/.37),BIT=L/N,planks=S.planks=Array.from({length:N},(_,i)=>({a:(i+.5)*BIT,wide:BIT-.018-.012*rnd(),up:0,v:0,r:0,vr:0,roll:0,vl:0,off:false,ends:[rnd()*.13-.03,rnd()*.13-.03],tilt:(rnd()-.5)*.018,low:(rnd()-.3)*.018,seed:rnd()}));S.BIT=BIT;
  // (Two that are rotten: they do not live through it.)
  const weak=S.weak=[Math.floor(N*(.34+.1*rnd())),Math.floor(N*(.68+.12*rnd()))];
  // From the deck's own metres (a: along it, b: up from it, c: aside) to x, y, z; and back.
  const world=([a,b,c],th=S.th)=>[a*cos(th)-b*sin(th),a*sin(th)+b*cos(th),c],deck=([x,y,z],th=S.th)=>[x*cos(th)+y*sin(th),-x*sin(th)+y*cos(th),z];
  // Where the chain takes hold of it; where the ring sits in the rock: over it and a little back, at the wall: so steep that one sees the chain over its end from below, from the far side of the gap.
  const EYE=[L-.62,R.T+.20,0],eye=()=>world(EYE),e0=world(EYE,UP),long=max(2.8,min(6,L*.54)),RING=S.RING=[e0[0]-long*.30,e0[1]+long*.90,-(W/2+gap)+.24];if(o.rock){const z=o.rock(RING[0],RING[1]);if(Number.isFinite(z))RING[2]=z+.24;}
  const chain=S.chain=chainStrand(RING,e0,{seed:o.seed});S.mark=Math.round(chain.n*.36);// (mark: the link that is nearly rusted through: it shines)
  // ---------- what is solid ----------
  const box=(x,y,z,a0,a1,b0,b1,c)=>{const u=max(a0-x,x-a1),v=max(b0-y,y-b1),w=abs(z)-c;return u<=0&&v<=0&&w<=0?max(u,v,w):hypot(max(u,0),max(v,0),max(w,0));};
  const [LX,LY]=S.LAND,H=W/2,CS=cos(REST),SN=sin(REST);
  // The two landings: one behind the hinge, one behind its far end, as high as its planks; a sill under that end.
  const stages=(x,y,z)=>min(box(x,y,z,-R.STAGE,-.10,R.T-.40,R.T,H+.05),box(x,y,z,LX-SN*R.T+.07,LX+R.STAGE,LY+R.T*CS-.40,LY+R.T*CS,H+.05));
  const deckAt=(x,y,z,th)=>{const a=x*cos(th)+y*sin(th),b=-x*sin(th)+y*cos(th);return box(a,b,z,-.06,L+.05,R.LOW+.02,R.T,H);};
  let shut=UP;// (so steep it is solid, or null)
  const F=(x,y,z,most=1e3)=>{if(x<-R.STAGE-most||y<min(0,LY)-1-most||abs(z)-H-.1>most)return most;const d=stages(x,y,z);if(d<most)most=d;if(shut!==null){const e=deckAt(x,y,z,shut);if(e<most)most=e;}return most;};
  const say=(type,more={})=>S.events.push({type,...more});
  // ---------- the shot ----------
  function hit(p,d){if(S.state!=='hangs')return null;const q=chain.ray(p,d,R.HIT);return q&&q.t<R.FAR?{dist:max(0,q.t-.12),j:q.j}:null;}
  function shot(j){if(S.state!=='hangs')return false;S.broke=chain.middle(max(1,min(chain.n-2,j)));if(!chain.cut(j))return false;S.state='slips';S.t=0;S.from=S.th;S.vs=0;say('snap',{at:S.broke,j:chain.gone});return true;}
  // So long it falls (s): counted once, from where the hinge lets go.
  const K=1.5*R.G/L,time=(()=>{let th=UP-R.DROP,w=.05,t=0;while(th>REST&&t<9){w+=K*cos(th)*(1-.75*exp(-t*3.2))/240;th-=w/240;t+=1/240;}return t;})();S.time=time;
  // It strikes: v: how fast its end comes (m/s). All that is not nailed fast leaps.
  function strikes(v,k){for(const p of planks){if(p.off)continue;const q=p.a/L;p.v=max(p.v,(.55+2.6*rnd())*k*(.25+.75*q)*min(1.3,v/15));p.vr=(rnd()-.5)*2.6*k;p.vl=(rnd()-.5)*1.4*k;}S.vf-=3.4*k*min(1.3,v/15);}
  function sub(dt,env){
    S.t+=dt;const tug=env.tug||[0,0,0];
    if(S.state==='hangs'){
      // It hangs in its chain: that gives way upwards only; he moves: it lifts a little, and falls back into the chain.
      const push=tug[0]*.010+tug[1]*.006;S.vs+=(-26*S.sway-1.4*S.vs+push*2.2)*dt;S.sway+=S.vs*dt;if(S.sway<0){if(S.vs<-.045)say('jerk',{v:min(1,-S.vs*5)});S.sway=0;S.vs*=-.28;if(abs(S.vs)<.004)S.vs=0;}if(S.sway>.10){S.sway=.10;S.vs=min(0,S.vs);}S.th=UP+S.sway;}
    else if(S.state==='slips'){
      const t=S.t;if(t<R.SLIP){const k=t/R.SLIP;S.th=S.from-R.DROP*k*k;}
      else{if(!S.held){S.held=true;S.vf-=.7;say('jolt');say('groan',{s:R.HOLD});}const q=(t-R.SLIP)/R.HOLD;S.th=S.from-R.DROP-.020*q*q+.0022*sin(t*96)*q;if(q>=1){S.state='falls';S.t=0;S.w=.05;S.held=false;S.hits=0;shut=null;S.solid=false;say('falls',{s:time});}}}
    else if(S.state==='falls'){
      // (Rust in the hinge: at first it goes against it.)
      S.w+=K*cos(S.th)*(S.hits?1:1-.75*exp(-S.t*3.2))*dt;S.th-=S.w*dt;
      if(S.th<=REST&&S.w>0){const v=S.w*L;S.th=REST;S.hits++;if(S.hits===1){say('crash',{v});strikes(v,1);for(const i of weak)planks[i].off=true;S.w*=-R.BACK;}else{if(v>.35)say('thud',{v});strikes(v,.55*min(1,v/2.2));S.w*=-.30;}if(abs(S.w)*L<.22){S.state='lies';S.t=0;S.w=0;say('lies');}}}
    else if(S.state==='rises'){const k=min(1,S.t/R.RISE),e=k*k*(3-2*k);S.th=REST+(UP-REST)*e+.004*sin(S.t*21)*(1-k);
      if(k>=1){const q=min(1,(S.t-R.RISE)/.6);S.th=UP;chain.mend(q,RING,e0);if(q>=1){for(const p of planks)Object.assign(p,{off:false,up:0,v:0,r:0,vr:0,roll:0,vl:0});S.state='hangs';S.t=0;S.sway=S.vs=0;shut=UP;S.solid=true;say('hung');}}}
    // Its beams shake like a struck board.
    S.vf+=(-1500*S.flex-7.5*S.vf)*dt;S.flex+=S.vf*dt;
    for(const p of planks){if(p.off||!p.up&&p.v<=0)continue;p.v-=R.G*dt;p.up+=p.v*dt;p.r+=p.vr*dt;p.roll+=p.vl*dt;if(p.up<=0){const v=-p.v;p.up=0;if(v>.7){p.v=v*.26;p.vr*=-.5;p.vl*=-.5;if(v>1.1)say('clack',{v:min(1,v/3),at:world([p.a,R.T,0])});}else p.v=0;p.r*=.35;p.roll*=.35;if(!p.v)p.r=p.roll=p.vr=p.vl=0;}}
  }
  let rest=0;
  function step(dt,env={}){
    rest+=min(dt,.25);const h=1/240;while(rest>=h-1e-9){rest-=h;sub(h,env);}
    // Lying there it bears whoever steps on it: as soon as nobody is inside of it any more.
    if(S.state==='lies'&&shut===null&&(!env.clear||env.clear((x,y,z,m=1e3)=>min(m,deckAt(x,y,z,REST))))){shut=REST;S.solid=true;}
    if(S.state!=='rises'||S.t<R.RISE)chain.step(dt,RING,eye(),{g:[(env.tug||[0,0,0])[0]*.5,-R.G+(env.tug||[0,0,0])[1]*.5,(env.tug||[0,0,0])[2]*.5],keep,hit:env.links});
  }
  // The chain lies on the deck, on the landings; not in the rock.
  const back=-(W/2+gap)+.02;
  function keep(p,r){
    let moved=false;if(p[2]<back+r){p[2]=back+r;moved=true;}
    const [a,b]=deck(p);if(a>-.1&&a<L+.05&&abs(p[2])<H){if(b<R.T+r&&b>R.T-.55){const q=world([a,R.T+r,p[2]]);p[0]=q[0];p[1]=q[1];moved=true;}}
    else if(p[0]>LX+.05&&p[0]<LX+R.STAGE&&abs(p[2])<H&&p[1]<LY+R.T*CS+r&&p[1]>LY-.3){p[1]=LY+R.T*CS+r;moved=true;}return moved;
  }
  // Is a body (its feet at x, y, z) in the way of the falling deck? The deck's own way there, as fast as it comes: [x, y, z], or null.
  function sweeps(q,tall=1.8,wide=.35){
    if(S.state!=='falls'||S.w<=0)return null;const reach=max(.5,S.w*L*.05);
    for(const h of [tall,tall*.6,.2]){const [a,b]=deck([q[0],q[1]+h,q[2]]);if(a<-.1||a>L+wide||abs(q[2])>H+wide)continue;if(b<R.T+.05&&b>R.LOW-reach){const v=S.w*a;return {a,v,push:a>L-2.2?[6.2,3.2,0]:[sin(S.th)*min(5,v*.5),-min(4,v*.3),4.6]};}}return null;}
  // Whoever is still inside when it lies there: up onto it: so high (m), or null.
  const lift=q=>{const [a,b]=deck([q[0],q[1],q[2]],REST);return a>-.4&&a<L+.4&&abs(q[2])<H+.35&&b<R.T&&b>R.LOW-1.9?world([max(0,min(L,a)),R.T+.02,0],REST)[1]:null;};
  // Is a place so near that it must not be drawn up now?
  const near=q=>{const [a,b]=deck(q,REST);return a>-3&&a<L+3&&b>-4&&b<L+2&&abs(q[2])<H+3;};
  function anew(slow){if(S.state==='hangs')return;S.t=0;S.held=false;if(slow){shut=null;S.solid=false;S.state='rises';S.w=0;say('winds');return;}S.state='hangs';S.th=UP;S.w=S.sway=S.vs=S.flex=S.vf=0;shut=UP;S.solid=true;for(const p of planks)Object.assign(p,{off:false,up:0,v:0,r:0,vr:0,roll:0,vl:0});chain.lay(RING,e0);}
  // How far the deck is bent there (m).
  const bent=a=>S.flex*sin(PI*max(0,min(1,a/L)));
  return Object.assign(S,{world,deck,F,hit,shot,step,anew,sweeps,lift,near,eye,bent,EYE,H_:H});
}

// ---------- the plate ----------
// o: {drop, wide, high, lean (degrees), gap, seed}. Its place is the ledge under it: there its foot stands in the end, edge on to the rock: x: across it, z: out of the wall.
// y: how high its foot hangs over its place; ax, az: how it swings in its chain; lean: how it stands there. State and events as the bridge's; as it strikes ('crash') its point goes into the stone.
function chainPlate(o){
  const R=chainRules,{sin,cos,abs,max,min,hypot,sqrt,exp}=Math,D=Math.PI/180,W=o.wide,h=o.high,H=W/2,DROP=o.drop,LEAN=o.lean*D,gap=o.gap??.1,TOP=h-R.DIG,LONG=2.5;
  const S={kind:'plate',state:'hangs',t:0,y:DROP,v:0,ax:0,az:0,vx:0,vz:0,lean:0,vl:0,yaw:0,hits:0,solid:true,events:[],o,W,h,H_:H,DROP,TOP,gap,th:0,w:0,LAND:[0,0]};
  const RING=S.RING=[0,DROP+TOP+LONG,0],EYE=[0,TOP+.17,0];S.arm=H+gap;
  // (Its arm goes back as far as his rock stands up there: at most 5 m.)
  if(o.rock){const l=[.30,1.78].map(y=>o.rock(0,RING[1]+y)).filter(Number.isFinite);if(l.length)S.arm=max(H+.02,-min(...l));}
  // From its own metres (y 0: where the stone's surface will be) to its place's; and back.
  function world([a,b,c],P=S){
    if(P.state==='hangs'||P.state==='slips'){const y=b+P.y-RING[1],s=sin(P.ax),k=cos(P.ax),u=sin(P.az),q=cos(P.az),x1=a*k-y*s,y1=a*s+y*k;return [x1,RING[1]+y1*q-c*u,y1*u+c*q];}
    const s=sin(P.lean),k=cos(P.lean);return [a*k+b*s,-a*s+b*k+P.y,c];}
  const own=([x,y,z],P=S)=>{const s=sin(P.lean),k=cos(P.lean),b=y-P.y;return [x*k-b*s,x*s+b*k,z];},eye=()=>world(EYE);
  const chain=S.chain=chainStrand(RING,eye(),{seed:o.seed});S.mark=max(1,Math.round(chain.n*.45));
  const T=R.THICK/2,box=(a,b,c)=>{const u=abs(a)-T,v=max(-R.DIG-b,b-TOP),w=abs(c)-H;return u<=0&&v<=0&&w<=0?max(u,v,w):hypot(max(u,0),max(v,0),max(w,0));};
  let shut={y:DROP,lean:0};
  const F=(x,y,z,most=1e3)=>{if(!shut||abs(z)-H>most||abs(x)-1.2>most||y-shut.y-h>most||shut.y-R.DIG-y>most)return most;const q=own([x,y,z],shut),d=box(q[0],q[1],q[2]);return d<most?d:most;};
  const say=(type,more={})=>S.events.push({type,...more});
  function hit(p,d){if(S.state!=='hangs')return null;const q=chain.ray(p,d,R.HIT);return q&&q.t<R.FAR?{dist:max(0,q.t-.12),j:q.j}:null;}
  function shot(j){if(S.state!=='hangs')return false;S.broke=chain.middle(max(1,min(chain.n-2,j)));S.link=max(1,min(chain.n-2,j));S.state='slips';S.t=0;say('snap',{at:S.broke,j:S.link});return true;}
  const time=S.time=sqrt(2*(DROP-.12)/R.G);let rang=false;
  function sub(dt,env){
    S.t+=dt;const tug=env.tug||[0,0,0];
    if(S.state==='hangs'||S.state==='slips'){
      // It swings a little as he moves: a heavy thing on a short chain; towards the rock there is no room: it rings on it.
      S.vx+=(-3.1*S.ax-.55*S.vx-tug[0]*.012)*dt;S.vz+=(-3.1*S.az-.55*S.vz-tug[2]*.012)*dt;S.ax+=S.vx*dt;S.az+=S.vz*dt;const low=-gap*.8/(RING[1]-DROP);if(S.az<low){S.az=low;if(S.vz<-.05)say('jerk',{v:min(1,-S.vz*4)});S.vz*=-.3;}for(const [a,v] of [['ax','vx'],['az','vz']])if(S[a]>.14||S[a]<-.14){S[a]=max(-.14,min(.14,S[a]));S[v]*=-.2;}
      if(S.state==='slips'){const t=S.t;if(t<R.SLIP){const k=t/R.SLIP;S.y=DROP-.10*k*k;}else{if(!S.held){S.held=true;say('jolt');say('groan',{s:R.HOLD});}const q=(t-R.SLIP)/R.HOLD;S.y=DROP-.10-.02*q*q+.003*sin(t*90)*q;
        if(q>=1){const at=world([0,0,0]);chain.cut(S.link);S.state='falls';S.t=0;S.v=0;S.held=false;S.hits=0;S.lean=-S.ax;S.vl=(LEAN<0?-1:1)*.25;shut=null;S.solid=false;say('falls',{s:time});}}}}
    else if(S.state==='falls'){
      if(!S.hits){S.v+=R.G*dt;S.y-=S.v*dt;S.lean+=S.vl*dt;if(S.y<=0){const v=S.v;S.y=0;S.v=0;S.hits=1;S.t=0;S.vl=(LEAN<0?-1:1)*1.55;rang=false;say('crash',{v});}}
      else{// Fast in the stone it rocks, and leans in the end.
        const a=S.vl;S.vl+=(-95*(S.lean-LEAN)-6.5*S.vl)*dt;S.lean+=S.vl*dt;if(!rang&&a*S.vl<0){rang=true;say('thud',{v:1.6});}if(S.t>1.1){S.state='lies';S.t=0;S.lean=LEAN;S.vl=0;say('lies');}}}
    else if(S.state==='rises'){const k=min(1,S.t/R.RISE),e=k*k*(3-2*k);S.y=DROP*e;S.lean=LEAN*(1-min(1,k*4))+.01*sin(S.t*9)*(1-k);
      if(k>=1){const q=min(1,(S.t-R.RISE)/.6);S.y=DROP;S.lean=0;chain.mend(q,RING,[0,DROP+EYE[1],0]);if(q>=1){Object.assign(S,{state:'hangs',t:0,ax:0,az:0,vx:0,vz:0,solid:true});shut={y:DROP,lean:0};say('hung');}}}
  }
  let rest=0;
  function step(dt,env={}){
    rest+=min(dt,.25);const q=1/240;while(rest>=q-1e-9){rest-=q;sub(q,env);}
    if((S.state==='lies'||S.state==='falls'&&S.hits&&S.t>.05)&&shut===null){const P={y:0,lean:LEAN};if(!env.clear||env.clear((x,y,z,m=1e3)=>{const e=own([x,y,z],P);return min(m,box(e[0],e[1],e[2]));})){shut=P;S.solid=true;}}
    const g=env.tug||[0,0,0];if(S.state!=='rises'||S.t<R.RISE)chain.step(dt,RING,eye(),{g:[g[0]*.5,-R.G+g[1]*.5,g[2]*.5],keep});
  }
  const back=-(H+gap)+.02;
  function keep(p,r){let moved=false;if(p[2]<back+r){p[2]=back+r;moved=true;}if(p[1]<r&&S.hits&&p[1]>-.5){p[1]=r;moved=true;}
    // (The loose end lies over its edge, hangs down beside it.)
    const [a,b,c]=own(p);if(S.state!=='hangs'&&S.state!=='slips'&&abs(a)<T+r&&abs(c)<H&&b<TOP+r&&b>-.2){const u=T+r-abs(a),v=TOP+r-b,q=v<u?world([a,TOP+r,c]):world([(a<0?-1:1)*(T+r),b,c]);p[0]=q[0];p[1]=q[1];p[2]=q[2];moved=true;}return moved;}
  // Is a body under it as it comes, or beside it so near that it would strike him?
  function sweeps(q,tall=1.8,wide=.38){if(S.state!=='falls'||S.hits)return null;const [x,y,z]=q;if(abs(x)>T+wide||abs(z)>H+wide)return null;const foot=S.y-R.DIG;return foot>y+tall+max(.5,S.v*.10)||S.y+TOP<y?null:{a:0,v:S.v,push:[(x<0?-1:1)*4.6,2.4,.3]};}
  // (Whoever is still inside of it: a step aside.)
  const lift=()=>null,aside=q=>{const [a,b,c]=own(q,{y:0,lean:LEAN});return abs(a)<T+.36&&abs(c)<H+.36&&b<TOP&&b>-1.9?[(a<0?-1:1)*(T+.42),q[1],q[2]]:null;},near=q=>abs(q[0])<4&&abs(q[2])<H+4&&q[1]>-3&&q[1]<DROP+h+3;
  function anew(slow){if(S.state==='hangs')return;S.t=0;S.held=false;S.hits=0;if(slow){shut=null;S.solid=false;S.state='rises';say('winds');return;}Object.assign(S,{state:'hangs',y:DROP,ax:0,az:0,vx:0,vz:0,lean:0,vl:0,solid:true});shut={y:DROP,lean:0};chain.lay(RING,eye());}
  return Object.assign(S,{world,own,F,hit,shot,step,anew,sweeps,lift,aside,near,eye,EYE});
}

// ==================== in a level ====================
function rustyChains(level,list,o={}){
  const C=level.chains=level.chains||{list:[],all:[],o:{},play:null,struck:[]};C.list.push(...list);Object.assign(C.o,o);if(C.hung){C.set(C.list);return level;}C.hung=true;
  const D=Math.PI/180,R=chainRules,rock=(...a)=>(C.o.rock||((q,u,v)=>journeyRock.at(q).high(u,v)))(...a),wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];
  // Where one of them is: O: its hinge, or its foot, X, Y, Z: its own ways, in the metres of what it hangs on.
  function hang(e,no=0){
    const n=R.own(e),q=e.at?null:wall(e),N0=e.out||[q.n[0],0,q.n[1]],s=q?[q.s[0],0,q.s[1]]:[N0[2],0,-N0[0]],t=n.turn*D,c=Math.cos(t),d=Math.sin(t),X=s.map((v,i)=>v*n.side*c+N0[i]*d),Z=N0.map((v,i)=>v*c-s[i]*n.side*d);
    // How far his rock stands out there (m), x along it, y up: seen from the wall's own numbers; nothing said: as it stands.
    const along=X[0]*s[0]+X[2]*s[2],away=X[0]*N0[0]+X[2]*N0[2],high=(x,y)=>e.face?e.face(x,y):q?rock(q,e.u+x*along,e.v+y)-x*away:null;let O=e.at,out=0,gap=e.gap??.3;
    if(q&&n.kind==='bridge'){// It keeps clear of his rock wherever it swings, and where one walks on it.
const L=n.long,l=[],R1=L+.91,c1=Math.tan(n.slope*D);for(let x=-.9;x<=R1;x+=.5)for(const y of [x<.9||x>L-1.4?.12:-.35/* (at both ends it may lie on a ledge) */,.2,.8,1.4,1.95])l.push(high(x,y+x*c1));for(let a=6;a<=n.up;a+=(n.up-6)/9)for(let k=1.2;k<=L+.05;k+=.8)l.push(high(Math.cos(a*D)*k,Math.sin(a*D)*k));const top=Math.max(...l);l.sort((a,b)=>a-b);gap=top+.18+n.out_-l[l.length>>1];out=top+.18+n.out_+n.wide/2;}
    else if(q){const l=[];for(const x of [-.25,0,.25])for(let y=.2;y<n.drop+n.high+1.8;y+=.3)l.push(high(x,y));const top=Math.max(...l);gap=.16+n.out_;out=top+gap+n.wide/2;}
    if(q)O=[q.n[0]*out+q.s[0]*e.u,e.v,q.n[1]*out+q.s[1]*e.u];
    if(n.kind==='bridge')O=[O[0],O[1]-R.T,O[2]];
    const S=(n.kind==='plate'?chainPlate:chainBridge)({...n,gap,rock:!q&&!e.face?null:!q&&n.kind==='plate'?null:(x,y)=>{let z=high(x,y)-out;/* (turned away from the wall: there his rock is another one) */if(q&&n.turn)for(let i=0;i<5;i++){const w=x*X[0]+z*Z[0]+O[0],k=x*X[2]+z*Z[2]+O[2];z+=(rock(q,w*q.s[0]+k*q.s[1],e.v+y)-w*q.n[0]-k*q.n[1])/Math.max(.4,Z[0]*q.n[0]+Z[2]*q.n[1]);}return z;}});
    const back=p=>[O[0]+X[0]*p[0]+Z[0]*p[2],O[1]+p[1],O[2]+X[2]*p[0]+Z[2]*p[2]],own=p=>{const x=p[0]-O[0],z=p[2]-O[2];return [x*X[0]+z*X[2],p[1]-O[1],x*Z[0]+z*Z[2]];},way=v=>[v[0]*X[0]+v[2]*X[2],v[1],v[0]*Z[0]+v[2]*Z[2]],turn=v=>[v[0]*X[0]+v[2]*Z[0],v[1],v[0]*X[2]+v[2]*Z[2]];
    return Object.assign(S,{entry:e,part:q?q.part:e.part||null,again:e.again??C.o.again??0,no,O,X,Z,back,own,way,turn,solidF:(x,y,z,m)=>{const a=x-O[0],b=z-O[2];return S.F(a*X[0]+b*X[2],y-O[1],a*Z[0]+b*Z[2],m);}});
  }
  C.hang=hang;C.all=C.list.map(hang);
  // One solid with what it hangs on; a pick holds in old timber, not in iron.
  const parts=[...new Set(!level.walls?[null]:C.all.length?C.all.map(S=>S.part):level.walls.map(w=>w.part)/* (nothing yet: the level editor: wherever it puts one) */)],solid=levelSolid(level,parts.flatMap(part=>[['bridge','wood'],['plate','bronze']].map(([kind,meets])=>({part,kind:meets,edge:kind==='bridge',F(x,y,z,d){for(const S of C.all)if(S.part===part&&S.kind===kind)d=S.solidF(x,y,z,d);return d;}}))));
  const demo=level.demo;level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);solid.attach();return C.play=chainPlay(scene,p,fight,level,C.o,room);};
  // (Asked without its own old self in the way.)
  C.fits=e=>{const S=hang(e),H=levelFrame(level,S.part),was=C.all;H.turn();if(!H.on()||!H.made(S.back([S.kind==='bridge'?S.L/2:0,1,0]),S.kind==='bridge'?S.L/2+1:3))return 'far';C.all=[];/* (on him: with all that sticks in him: armour, bolts, other things) */const near=level.body&&level.body.near;try{return R.fits(S,near&&S.part?(x,y,z)=>near.F(...frameAt(H.fro,S.back([x,y,z]))):(x,y,z)=>H.F(...S.back([x,y,z])));}finally{C.all=was;}};
  // Another list, at once (the level editor).
  C.set=l=>{C.list=l.slice();C.all=C.list.map(hang);if(C.play)C.play.make();};
  return level;
}

// To try them on him: ?level=veteran&part=foot&chain=1: from the first camp one shoots a bridge down to one's feet, that leads over to the left (from the right a bulge of his would hide the chain); and a plate, on the camp's floor, against whatever shoots from the right.
rustyChains.TRY=[{u:303.5,v:-540.2,long:9,wide:2.4,up:60,turn:-28,seed:4},{kind:'plate',u:318,v:-540,drop:3.6,wide:2.2,high:2.7,seed:9}];

// ---------- in the game (browser only) ----------
function chainPlay(scene,p,fight,level,o,room){
  const R=chainRules,{hypot,min,max,random,sin,cos,exp,PI,abs}=Math,C=level.chains,light=levelLight(level),sound=typeof chainSound!=='undefined'?chainSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);},A=(a,b)=>a+(b-a)*random(),climb=()=>room.climb;
  const moved=()=>level.body?level.body.jolts.M:room.play&&room.play.M||room.giant&&room.giant.M||null,tug=()=>level.body?level.body.carry():(M=>M?M.tug():[0,0,0])(moved()),fx=()=>room.fx,v3=a=>({x:a[0],y:a[1],z:a[2]});
  const dusts=new Map(),slots=light.slots(2);let shine=null,arts=[];
  function make(){
    for(const a of arts)a.draw(false);arts=[];if(shine){scene.remove(shine.mesh);shine=null;}
    for(const S of C.all){S.H=levelFrame(level,S.part);S.base=new THREE.Matrix4().makeBasis(new THREE.Vector3(...S.X),new THREE.Vector3(0,1,0),new THREE.Vector3(...S.Z)).setPosition(...S.O);S.art=chainArt(scene,level,S,S.base);arts.push(S.art);
      if(!dusts.has(S.part)){const d=chainDust(scene,light,level,S.H);d.F=(x,y,z)=>{let e=S.H.F(x,y,z);for(const Q of C.all)if(Q.part===S.part)e=Q.solidF(x,y,z,e);return e;};dusts.set(S.part,d);}S.dust=dusts.get(S.part);}
    if(C.all.length)shine=shotShine(scene,C.all.length);
  }
  // (How large a point of the picture is, for its surface: old-kit.js; the kit's rooms do not say it.)
  const dots=level.outside&&!level.outside.dotAt?level.outside.dotAt={value:.001}:null,size=new THREE.Vector2();
  make();
  // From its own metres to yours.
  const yours=(S,q)=>frameAt(S.H.fro,S.back(q)),turned=(S,v)=>frameWay(S.H.fro,S.turn(v)),mine=(S,q)=>S.own(frameAt(S.H.to,q)),feet=()=>[p.x,p.y,p.z];
  const puff=(S,at,o)=>S.dust.puff(S.back(at),{...o,v:S.turn(o.v)}),toss=(S,kind,at,v,s,life,spin)=>S.dust.toss(kind,S.back(at),S.turn(v),s,life,spin);
  // Does one stand on one of them? (Then the iron round his wound does not shake one off: journey.js.)
  Object.defineProperty(C,'stands',{configurable:true,get:()=>!!p.ground&&C.all.some(S=>S.solid&&S.H.on()&&S.F(...mine(S,[p.x,p.y-.05,p.z]),1)<.2)});
  // ---------- what one feels of it ----------
  const shock={k:0,t:9,side:1};
  function shakes(S,at,k,far=9){const q=yours(S,at),d=hypot(q[0]-p.x,q[1]-p.y,q[2]-p.z),v=k/(1+(d/far)**2);if(v>shock.k*exp(-shock.t*3)){shock.k=v;shock.t=0;shock.side=-shock.side;}return {q,d};}
  // It strikes at `at` (its own metres), n: how wide: dust runs out to all sides, stones and splinters fly, whoever stands near feels the floor give.
  function strikes(S,at,k,wide,wood){
    const [x,y]=at,z=()=>A(-wide,wide),many=(n,f)=>{for(let i=0;i<Math.round(n*k);i++)f(i);};
    // (Low, fast, along the ledge; then the thick of it, slower; then what is blown out at both sides.)
    many(30,()=>puff(S,[x+A(-.2,.3),y+A(-.15,.05),z()],{v:[A(3,13)*(random()<.72?1:-.8),A(.0,.9),A(-3,3)],size:[A(.14,.28),A(.45,1.0)],life:A(.8,1.9),thick:A(.35,.62),pale:A(.55,1),drag:4.4,rise:.05}));
    many(16,()=>puff(S,[x+A(-.4,.4),y+A(-.1,.2),z()],{v:[A(-3,4),A(.8,4.2),A(-3,3)],size:[A(.2,.4),A(.7,1.5)],life:A(1.3,2.8),thick:A(.22,.42),pale:A(.45,.9),drag:3.4,rise:A(-.3,.15)}));
    many(18,i=>{const s=i&1?1:-1;puff(S,[x+A(-1.4,.4),y+A(-.3,.1),s*wide],{v:[A(-2,3),A(.2,2.6),s*A(3,10)],size:[A(.18,.34),A(.6,1.3)],life:A(1.2,2.6),thick:A(.3,.55),pale:A(.5,1),drag:3.6});});
    many(22,()=>toss(S,0,[x+A(-.2,.3),y+.05,z()],[A(-2.5,6),A(1.5,8),A(-4,4)],(s=>[s,s*A(.6,1),s*A(.7,1.1)])(A(.025,.095)),A(2.5,5)));
    if(wood)many(24,()=>toss(S,1,[x+A(-2.5,.1),y+.2,z()],[A(-2,6),A(2,7.5),A(-4,4)],(s=>[s,s*A(.5,.9),s*A(.5,.9)])(A(.05,.17)),A(2.5,5),20));
    const {q,d}=shakes(S,at,1.25*k,10);
    // The floor under his feet: his knees give; the air it pushes drives him a step back.
    if(p.ground){const e=max(0,1-d/11);p.eyeV=(p.eyeV||0)-2.6*k*e;const w=turned(S,[1,0,0]),n=max(0,1-d/6)*3.2*k;p.vx+=w[0]*n;p.vz+=w[2]*n;}
    if(typeof giantNoise!=='undefined')giantNoise.make(v3(q),.9*k);for(const f of C.struck)f({S,at:v3(q),k});return {q,d};
  }
  const late=[];const after=(s,f)=>late.push({s,f});
  function heard(S,e){
    const L=S.L,b=S.kind==='bridge',mid=b?[L*.5*cos(S.th),L*.5*sin(S.th),0]:[0,S.y+S.TOP/2,0];
    if(e.type==='snap'){
      const at=yours(S,e.at);say('snap',1,at);say('whips',.9,at,{wait:.03});fight.spark(new THREE.Vector3(...at),'rock',22);for(let i=0;i<4;i++)puff(S,e.at,{v:[A(-1,1),A(-.5,1),A(-1,1)],size:[.05,A(.18,.34)],life:A(.5,1),thick:.5,pale:.1});
      // Its two halves, bits of rust.
      for(let i=0;i<7;i++)toss(S,2,e.at,[A(-4,4),A(0,5),A(-1,6)],(s=>[s*1.4,s*.7,s*.7])(A(.02,.05)),A(2,4),26);shakes(S,mid,.18);}
    else if(e.type==='jolt'){say('jolt',.95,yours(S,b?[0,0,0]:mid));shakes(S,mid,.35);if(b){for(let i=0;i<14;i++)puff(S,[A(-.2,.6),A(-.3,.2),A(-S.H_,S.H_)],{v:[A(-.6,.6),A(-.6,.6),A(-.4,.4)],size:[A(.10,.2),A(.35,.8)],life:A(.9,1.8),thick:.5,rise:-.6});for(let i=0;i<8;i++)toss(S,random()<.5?0:1,[A(0,.4),-.1,A(-S.H_,S.H_)],[A(-1,1),A(-1,1.5),A(-1,1)],(s=>[s,s,s])(A(.015,.045)),3);}}
    else if(e.type==='groan')say('groan',1,yours(S,[0,0,0]));
    else if(e.type==='falls'){say('falls',1,yours(S,mid),{pitch:1.32/max(.3,e.s)});S.sheds=0;}
    else if(e.type==='crash'){
      const at=b?[S.LAND[0],S.LAND[1]+R.LOW+.1,0]:[0,0,0],{q}=strikes(S,at,b?1:.8,b?S.H_:S.W*.5,b);say(b?'crash':'iron',1,q);say('stones',.9,q,{wait:.35});say('stones',.6,yours(S,mid),{wait:.9,pitch:.9});
      if(b){// Dust shaken out of all its joints; two rotten planks do not live through it.
        for(let i=0;i<30;i++){const a=A(.3,L),s=i&1?1:-1;puff(S,S.world([a,i%3?R.LOW:R.T,i%3?s*S.H_:A(-S.H_,S.H_)],S.REST),{v:[A(-.8,.8),i%3?A(-1.2,.6):A(1.2,4),i%3?s*A(.6,3):A(-.5,.5)],size:[A(.12,.26),A(.45,1.15)],life:A(1.2,2.6),thick:A(.35,.6),drag:2.6,rise:-.35,wait:A(0,.06)});}
        for(const i of S.weak){const a=S.planks[i].a/L;S.art.flies(i,[A(-1,1.5),A(5.5,7.5)*(.6+.5*a),A(2.2,3.6)],[A(-3,3),A(-2,2),A(-6,6)]);for(let k=0;k<8;k++)toss(S,1,S.world([S.planks[i].a,R.T,A(-S.H_,S.H_)],S.REST),[A(-2,2),A(2,6),A(-2,3)],(s=>[s,s*.7,s*.7])(A(.05,.16)),A(2,4),20);}
        // Small stones run off the edge for a while.
        for(let k=0;k<9;k++)after(.25+k*.22+A(0,.12),()=>{for(let i=0;i<2;i++)toss(S,0,[S.LAND[0]+A(-.1,.05),S.LAND[1]+R.LOW-.3,A(-S.H_,S.H_)],[A(-1.2,0),A(-.4,.6),A(-.5,.5)],(s=>[s,s,s])(A(.015,.04)),3);if(k%2)puff(S,[S.LAND[0]-.1,S.LAND[1]-.5,A(-S.H_,S.H_)],{v:[A(-.5,0),-.6,0],size:[.08,A(.25,.5)],life:1.2,thick:.3,rise:-.7});});}
    }
    else if(e.type==='thud'){const at=b?[S.LAND[0],S.LAND[1]+R.LOW,0]:[0,0,0],k=min(1,e.v/3);say('thud',.35+.65*k,yours(S,at),{pitch:b?1:1.15});shakes(S,at,.42*k);for(let i=0;i<12*k;i++)puff(S,[at[0]+A(-.3,.2),at[1],A(-1.3,1.3)],{v:[A(-2,4),A(.2,1.4),A(-1.5,1.5)],size:[A(.15,.3),A(.4,.9)],life:A(.9,1.8),thick:.45});}
    else if(e.type==='clack')say('clack',.25+.6*e.v,yours(S,e.at),{pitch:A(.85,1.15)});
    else if(e.type==='jerk')say('jerk',.3+.7*e.v,yours(S,S.chain.middle(S.mark)));
    else if(e.type==='winds'){S.click=0;}
    else if(e.type==='hung')say('jolt',.5,yours(S,mid),{pitch:1.2});
  }
  // Nobody is crushed: whoever is in its way is thrown clear.
  function clears(S,dt){
    S.tossed=(S.tossed||0)-dt;const c=climb(),q=mine(S,feet()),w=S.sweeps(q);
    if(w&&S.tossed<=0){S.tossed=.7;let push=w.push;
      // (From under a plate: to the side where his ledge goes on.)
      if(S.kind==='plate'){const ledge=k=>{const a=S.back([q[0]+k*2.3,q[1]+.3,q[2]+.15]);for(let y=0;y<1.7;y+=.2)if(S.H.F(a[0],a[1]-y,a[2])<.05)return true;return false;},k=Math.sign(push[0]);if(!ledge(k)&&ledge(-k))push=[-push[0],push[1],push[2]];}
      const v=turned(S,push),l={x:v[0],y:v[1],z:v[2]};if(c&&c.active)c.fling(l);else Object.assign(p,{vx:l.x,vy:l.y,vz:l.z,ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});C.thrown=(C.thrown||0)+1;shock.k=max(shock.k,.6);shock.t=0;}
    // (Still inside as it lies there: up onto it, or a step aside.)
    if((S.state==='lies'||S.hits&&S.kind==='plate')&&!S.solid){if((S.inside=(S.inside||0)+dt)>.1){const w=S.aside&&S.aside(q);if(w){const u=yours(S,w);p.x+=(u[0]-p.x)*.2;p.z+=(u[2]-p.z)*.2;return;}const y=S.lift(q);if(y!==null&&!c.active){const u=yours(S,[q[0],y,q[2]]);if(!level.insideBody||!level.insideBody(u[0],u[1]+.02,u[2],1.75)){p.x=u[0];p.y=u[1]+.02;p.z=u[2];p.vy=max(0,p.vy);}}}}else S.inside=0;
  }
  const clear=S=>F=>{for(const h of [.2,.7,1.2,1.7]){const q=mine(S,[p.x,p.y+h,p.z]);if(F(q[0],q[1],q[2],1)<.31)return false;}return true;};
  // ---------- the shot ----------
  const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const S of C.all){if(!S.H||!S.H.on())continue;const h=S.hit(mine(S,a),S.way(frameWay(S.H.to,d)));if(h&&h.dist<(b?b.dist:Infinity))b={dist:h.dist,foe:S,chained:S,link:h.j,shut:true};}return b;},
    // (A pickaxe only makes it ring: it is a bullet that breaks it.)
    shoot(h,how){if(!h.chained)return other.shoot(h,how);const S=h.chained;if(how==='pick'){say('ring',.6,yours(S,S.chain.middle(h.link)));S.vs+=.05;return false;}return S.shot(h.link);}};
  // ---------- each step ----------
  function update(dt){
    room.update(dt);if(level.body&&level.body.S.wait)return;const T=tug();shock.t+=dt;
    for(let i=late.length;i--;)if((late[i].s-=dt)<=0)late.splice(i,1)[0].f();
    for(const S of C.all){S.H.turn();if(!S.H.on())continue;S.step(dt,{tug:S.way(frameWay(S.H.to,T)),clear:clear(S)});clears(S,dt);for(const e of S.events.splice(0))heard(S,e);
      // As it falls, the dirt of a hundred years slides off it.
      if(S.state==='falls'&&!S.hits&&S.kind==='bridge'&&(S.sheds-=dt)<=0){S.sheds=.028;const a=A(1,S.L),v=S.w*a;puff(S,S.world([a,R.T,A(-S.H_,S.H_)]),{v:[sin(S.th)*v*.35,-cos(S.th)*v*.35,A(-.4,.4)],size:[A(.08,.16),A(.3,.7)],life:A(.7,1.5),thick:.38,pale:.5,drag:2.2,rise:-.3});}
      if(S.state==='rises'&&(S.click-=dt)<=0&&S.t<R.RISE){S.click=.21;say('winch',.7,yours(S,S.RING),{pitch:A(.95,1.05)});}
      const gone=S.state==='lies';if(gone&&(S.soon||S.again>0&&S.t>S.again)&&!S.near(mine(S,[p.x,p.y+.5,p.z]))){S.soon=false;S.anew(true);}
    }
    for(const d of dusts.values())d.step(dt);
  }
  // (Only while nobody is on it or near it; else as soon as he has gone.)
  const all=()=>{for(const S of C.all){if(S.state!=='lies')continue;S.soon=true;}};
  function key(code){if(o.key&&code===o.key){all();return 'eat';}if(code==='Minus'){for(const S of C.all)S.anew(false);for(const d of dusts.values())d.clear();late.length=0;}return room.key(code);}
  // ---------- each picture ----------
  let then=performance.now(),clock=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);if(light.tick)light.tick('chain',dt);else light.time.value=(light.time.value+dt)%1000;light.step();if(dots&&typeof game!=='undefined'&&game)dots.value=2*Math.tan(camera.fov*PI/360)/game.renderer.getDrawingBufferSize(size).y;
    // The blow goes through him: down, up, and still.
    {const t=shock.t,k=shock.k;if(t<1.6&&k>.01){const a=k*exp(-t*5.2),b=k*exp(-t*2.6);camera.position.y+=-.17*a*cos(t*31)+.018*b*sin(t*83);camera.position.x+=.022*b*sin(t*71+1);camera.position.z+=.022*b*sin(t*67+2);camera.rotation.x-=.020*a*cos(t*27);camera.rotation.z+=shock.side*(.017*a*sin(t*23)+.004*b*sin(t*59));}}
    camera.updateMatrixWorld();let seen=0;
    C.all.forEach((S,i)=>{const on=S.H.on();S.art.draw(on,S.H.fro,dt);const m=S.back(S.chain.middle(S.mark)),q=frameAt(S.H.fro,m),lit=on&&S.state==='hangs';if(shine)shine.set(i,q,.20,lit?1:0);
      // A little light of it on the links beside it, and on his rock.
      if(lit&&seen<2){const k=.8+.2*sin(clock*3.1+i),z=S.turn([0,0,.3]);slots.set(seen++,q.map((v,j)=>v+z[j]),3.4,[1.3*k,.58*k,.17*k],S.part&&{part:S.part,at:m});}});
    while(seen<2)slots.set(seen++,null);if(shine)shine.view(camera,clock);for(const [part,d] of dusts){const S=C.all.find(q=>q.part===part);d.view(camera,!!S&&S.H.on());}
  }
  return Object.assign(Object.create(room),{update,key,view,chains:C,make,all,halt(){room.halt();}});
}
if(typeof module!=='undefined')module.exports={chainRules,chainStrand,chainBridge,chainPlate,rustyChains};
