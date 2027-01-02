'use strict';
// THE PENDULUM (?level=pendulum; on the giant: pendulum(level, list) in src/pendulum.js): a weight of his old clock on a long chain, high under an iron arm. The clock is gone; it swings on, along the wall, over a gap, wider when he has moved. It comes to the one who waits: a pick into the old ropes round it, it takes him along, and as it rises on the other side he lets go and flies on.
// pendulumRules: how it is made (forms of the kit: kit-shape.js), how it swings, what it gives to who leaps off. partRooms.pendulum: its test room. Pure (Node-tested: tests/parts/pendulum.js).
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const pendulumRules=(()=>{
  const {min,max,abs,sin,cos,exp,hypot,sign,sqrt,atan2,asin,PI,floor,round}=Math,D=PI/180,UP=[0,0,PI/2],ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x);};
  // NUMBERS: what each may have of its own: [least, most, first]. long: its chain (m); wide: how far it swings by itself, to each side (degrees), more: and so much further when he has moved; out: free room between the wall and the weight (m); size: of the weight; from: where in its swing it begins (0..1; 0: over there on the left); skew: how far its way is turned out of the wall's (degrees); back: 1: one waits on the right and flies to the left; decks: 1: with a timber stage at either end, where the rock has no ledges.
  const NUMBERS={long:[9,26,16],wide:[28,42,34],more:[0,8,7],out:[2.4,7,3.9],size:[.75,1.6,1.35],from:[0,1,0],skew:[-40,40,0],back:[0,1,0],decks:[0,1,1]},own=e=>{const o={};for(const k in NUMBERS){const [a,b,f]=NUMBERS[k],v=+(e[k]??f);o[k]=max(a,min(b,v===v?v:f));}return o;};
  // Its own frame: the bolt it hangs on; x along the wall (it swings that way), y up, z out of the wall. a: how far it has swung (rad, + to +x), b: how far it leans out of the wall, e: how much the weight hangs behind its chain, s: how far it has turned round it, c: a shiver that runs in the chain (m).
  // TOP: from the end of the chain down to the middle of the weight; R: how thick it is, LOW: how far it goes down from there (m, size 1). G: how hard it is drawn down (m/s2): less than he who hangs on it: it is large, it takes its time.
  const TOP=2.72,R=1.5,LOW=2.28,G=13;
  // HOLD: it comes back to the width it has by itself: so much a second; WIDER, SLOWER: how soon his move makes it wider, and how long that lasts (1/s, s); FEELS: from which pull on (m/s2).
  // SHOVE: his pull itself; LEAN: aside, out of the wall and into it (rad); LAG: the weight on its bolt: how fast it nods, how soon it is still; TWIST: how far and how slowly it turns on its chain.
  const Q={HOLD:.42,WIDER:1.5,SLOWER:13,FEELS:5,SHOVE:.10,LEAN:[-.004,.030],LAG:[3.9,.55],TWIST:[.10,.42,.10],SHIVER:[5.2,.5]};
  // Whoever leaps off it: its whole speed is his; and besides FAR m/s the way it swings and HIGH m/s up.
  const LEAP={FAR:3.4,HIGH:7.4,LEAST:1.2};
  const length=e=>e.long+TOP*e.size,omega=e=>sqrt(G/length(e));

  // ---------- turning ----------
  const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const about=(x,y,z,a)=>{const l=hypot(x,y,z)||1,s=sin(a/2)/l;return [x*s,y*s,z*s,cos(a/2)];},turned=(q,[x,y,z])=>{const [a,b,c,w]=q,u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);return [x+w*u+b*t-c*v,y+w*v+c*u-a*t,z+w*t+a*v-b*u];};

  // ---------- how it swings ----------
  // (from: a quarter of the way is a quarter of its time: 0: all the way over on -x, about to come back.)
  function fresh(e){const A=e.wide*D,f=e.from*2*PI,W=omega(e)*(1-A*A/16);return {a:-A*cos(f),w:A*W*sin(f),b:0,bw:0,e:0,ew:0,s:.05,sw:0,c:0,cw:0,push:0,was:0,load:1,turns:0,low:0};}
  // One step. d: his pull [x, y, z] in its own frame (m/s2).
  function swing(q,e,d,dt){
    const L=length(e),k=G/L,pull=hypot(...d),lim=v=>max(-26,min(26,v)),x=lim(d[0]),z=lim(d[2]),y=lim(d[1]);
    if(pull>Q.FEELS)q.push+=(1-q.push)*(1-exp(-dt*Q.WIDER));else q.push*=exp(-dt/Q.SLOWER);
    const A=(e.wide+e.more*q.push)*D,E=.5*q.w*q.w+k*(1-cos(q.a)),to=k*(1-cos(A)),was=q.w;
    q.w+=(-k*sin(q.a)+Q.HOLD*(to-E)/to*q.w+Q.SHOVE*x*cos(q.a)/L)*dt;q.a+=q.w*dt;const acc=(q.w-was)/dt;
    // (Should he ever push it further: never past MOST.)
    const MOST=(e.wide+e.more+5)*D;if(abs(q.a)>MOST){q.a=sign(q.a)*MOST;q.w*=.5;}
    q.bw+=(-k*1.6*q.b-.5*q.bw+z*.0062)*dt;q.b+=q.bw*dt;const [lo,hi]=Q.LEAN;if(q.b<lo){q.b=lo;q.bw=max(0,q.bw);}if(q.b>hi){q.b=hi;q.bw=min(0,q.bw);}
    // The weight nods on its bolt as it is braked and drawn on again, and as he moves.
    const [W,C]=Q.LAG;q.ew+=(-W*W*q.e-2*C*W*.5*q.ew-acc*.34+(x*.004+y*.0016))*dt;q.e+=q.ew*dt;q.e=max(-.09,min(.09,q.e));
    const [far,slow,calm]=Q.TWIST;q.sw+=(-slow*slow*q.s-calm*q.sw+(x+z)*.0011)*dt;q.s+=q.sw*dt;q.s=max(-far,min(far,q.s));
    const [cv,cc]=Q.SHIVER;q.cw+=(-cv*cv*q.c-cc*q.cw+y*.05+x*.03)*dt;q.c+=q.cw*dt;q.c=max(-.16,min(.16,q.c));
    // How heavy it hangs in its chain: 1: at rest.
    q.load=cos(q.a)+q.w*q.w*L/G;
  }
  // Somebody has come onto it with that speed, at that place (its own metres): it hardly feels it: a nod, a little turn.
  function caught(q,v,at){const m=min(1,hypot(...v)/9);q.ew+=sign(v[0]||-.3)*.035*m;q.sw+=max(-.03,min(.03,(at[2]*v[0]-at[0]*v[2])*.0022));q.cw+=.35*m;}
  // How it lies: the end of its chain, the middle of the weight, how the weight is turned.
  const down=(a,b)=>[sin(a)*cos(b),-cos(a)*cos(b),sin(b)];
  function lies(q,e){const p=down(q.a,q.b),w=down(q.a+q.e,q.b),T=TOP*e.size,end=p.map(v=>v*e.long);return {end,at:end.map((v,i)=>v+w[i]*T),q:mul(mul(about(0,0,1,q.a+q.e),about(-1,0,0,q.b)),about(0,1,0,q.s))};}
  // Its chain: N points from the bolt to its end: drawn tight, a little slack downwards as it hangs aside, the shiver in it.
  const N=17;function chain(q,e){const p=down(q.a,q.b),n=[cos(q.a),sin(q.a)],l=[],sag=-.26*(e.long/17)*sin(q.a)/max(.6,q.load);for(let i=0;i<N;i++){const s=i/(N-1),o=sag*sin(PI*s)+q.c*sin(2*PI*s);l.push([p[0]*e.long*s+n[0]*o,p[1]*e.long*s+n[1]*o,p[2]*e.long*s]);}return l;}
  // How fast its middle goes: [x, y].
  const speed=(q,e)=>{const L=length(e);return [q.w*L*cos(q.a),q.w*L*sin(q.a)];};
  // Off it. v: how fast the place goes that he held; jumped: with Space, else he has only let go.
  function leaps(v,jumped){if(!jumped)return {v:[v[0],v[1]>0?v[1]:v[1]*.5,v[2]*.4],free:.35};const s=abs(v[0])>LEAP.LEAST?sign(v[0]):0;return {v:[v[0]+s*LEAP.FAR,max(0,v[1])+LEAP.HIGH,v[2]*.3],free:1.4};}
  // Where it turns by itself, and at its widest: x of its middle, y of its middle under the bolt (m).
  const ends=e=>[e.wide,e.wide+e.more].map(g=>[length(e)*sin(g*D),-length(e)*cos(g*D)]);

  // ---------- where one waits for it, where one lands ----------
  // (In its own frame, from the bolt.) FLOOR: there one stands and waits: its ropes come to his shoulders; LIP: the edge there, GAP m before its ropes; DROP: so much lower is the floor over there.
  const GAP=1.06,DROP=1.9,floorY=e=>-length(e)*cos(e.wide*D)-(1.68-.19*e.size),lip=e=>-(R*e.size+GAP);
  // Off it with Space at g degrees, his feet come down over there at: x (his feet hang 1.65 m under its middle, he a little behind it).
  function flight(e,g){const L=length(e),a=g*D,v=sqrt(max(0,2*G*L*(cos(a)-cos(e.wide*D)))),x=L*sin(a)-.9,y=-L*cos(a)-1.65-(floorY(e)-DROP),u=v*sin(a)+LEAP.HIGH,k=u*u+41*y;return k<0?-1e9:x+(v*cos(a)+LEAP.FAR)*(u+sqrt(k))/20.5;}
  // The edge over there: whoever lets go in the last third of its way up, but for the very end of it, gets there.
  // (And never where the weight itself comes at its widest.)
  const over=e=>max(min(...[.60,.66,.72,.78,.84,.9].map(k=>flight(e,e.wide*k)))-.75,ends(e)[1][0]+R*e.size*.9);

  // ---------------- its forms ----------------
  let seed=20261229;const rnd=()=>((seed=Math.imul(48271,seed)>>>0)%2147483647)/2147483647,R_=(a,b)=>a+(b-a)*rnd();
  // The outline of the weight: [y, how wide], from its foot to its shoulder.
  const LINE=[[-2.28,0],[-2.25,.40],[-2.08,.84],[-1.76,1.18],[-1.34,1.41],[-.88,1.5],[-.36,1.47],[.24,1.38],[.80,1.265],[1.17,1.17],[1.36,1.09],[1.46,.95],[1.50,.62],[1.50,0]];
  // (A round line through them, close enough for the hand.)
  const FINE=(()=>{const l=[],n=6,P=LINE;for(let i=0;i<P.length-1;i++){const g=k=>P[max(0,min(P.length-1,k))],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)],hard=i===0||i>=P.length-3;for(let j=0;j<n;j++){const t=j/n;l.push([0,1].map(k=>hard?b[k]+(c[k]-b[k])*t:.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));}}l.push(P[P.length-1]);return l.map(([y,r])=>[y,max(0,r)]);})();
  const wide=y=>{if(y<=FINE[0][0]||y>=1.5)return 0;let i=1;while(FINE[i][0]<y)i++;const [a,b]=[FINE[i-1],FINE[i]],t=(y-a[0])/(b[0]-a[0]||1);return a[1]+(b[1]-a[1])*t;};
  const profile=(y,r)=>{let d=1e9;for(let i=1;i<LINE.length;i++){const [a,b]=LINE[i-1],[c,e]=LINE[i],u=c-a,v=e-b,k=max(0,min(1,((y-a)*u+(r-b)*v)/(u*u+v*v))),h=(y-a-u*k)**2+(r-b-v*k)**2;if(h<d)d=h;}d=sqrt(d);if(y<=-2.28||y>=1.5)return d;let i=1;while(LINE[i][0]<y)i++;const [a,b]=LINE[i-1],[c,e]=LINE[i];return r<b+(e-b)*(y-a)/(c-a||1)?-d:d;};
  // A net of places u (round) by v (along), closed round: its triangles.
  const net=(nu,nv)=>{const I=[];for(let j=0;j<nv-1;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=a+nu,d=b+nu;I.push(a,b,c,b,d,c);}return I;};
  // (Its faces look outwards.)
  const outward=g=>{const {pos:P,idx:I}=g;let v=0;for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3];v+=P[a]*(P[b+1]*P[c+2]-P[b+2]*P[c+1])+P[a+1]*(P[b+2]*P[c]-P[b]*P[c+2])+P[a+2]*(P[b]*P[c+1]-P[b+1]*P[c]);}if(v<0)for(let i=0;i<I.length;i+=3){const a=I[i+1];I[i+1]=I[i+2];I[i+2]=a;}return g;};
  // The iron itself: cast long ago, dented, scarred, two hoops cast on. k: size.
  const HOOPS=[[-1.52,-1.24,.050],[.90,1.12,.042]],bump=(()=>{const l=[];for(let i=0;i<26;i++)l.push([R_(0,2*PI),R_(-1.9,1.2),R_(.16,.52),R_(.012,.055)*(i<7?1.5:1)]);const cuts=[];for(let i=0;i<11;i++)cuts.push([R_(0,2*PI),R_(-1.7,.2),R_(-.5,.5),R_(.3,.9),R_(.014,.03)]);return {l,cuts};})();
  function skin(k){
    const NU=192,rows=[];for(let i=1;i<FINE.length;i++){const [a,b]=[FINE[i-1],FINE[i]],n=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/.055));for(let j=0;j<n;j++)rows.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}
    // (A hoop has sharp edges: two rows close together at each.)
    for(const [lo,hi] of HOOPS)for(const y of [lo,hi])for(const e of [-.016,.016])rows.push([y+e,wide(y+e)]);rows.push([1.4999,0]);rows.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
    const pos=[],edge=[];for(const [y,r] of rows){const e=.03,ny=-(wide(min(1.49,y+e))-wide(y-e))/(2*e),l=hypot(1,ny);for(let i=0;i<NU;i++){
      const f=i/NU*2*PI;let o=0,w=0;for(const [lo,hi,h] of HOOPS)if(y>=lo&&y<=hi){o+=h;w=max(w,.52*(1-min(1,min(y-lo,hi-y)/.045)));}
      for(const [g,v,s,h] of bump.l){let u=f-g;u-=2*PI*round(u/(2*PI));const q=((u*max(.4,r))**2+(y-v)**2)/(s*s);if(q<1){o-=h*(1-q)**2;w=max(w,q>.55&&q<.95?.30:0);}}
      for(const [g,v,c,len,h] of bump.cuts){let u=f-g;u-=2*PI*round(u/(2*PI));const x=u*max(.4,r),z=y-v,t=x*cos(c)+z*sin(c),n=-x*sin(c)+z*cos(c);if(abs(t)<len&&abs(n)<.07){const q=1-abs(n)/.07;o-=h*q*(1-(t/len)**2);w=max(w,q>.3?.55:.25);}}
      o+=.006*sin(f*7+y*5)+.005*sin(f*13-y*11+2);if(y<-1.2)w=max(w,.42*ease((-1.2-y)/.6));if(r<.05)o=0;
      const rr=max(0,r+o/l);pos.push(rr*cos(f)*k,(y+(r<.05?0:o*ny/l))*k,rr*sin(f)*k);edge.push(w);}}
    return outward({pos,idx:net(NU,rows.length),edge});
  }
  // A ring of round iron, t thick, lying round the z axis.
  const loop=(r,t,o={})=>({own:{d:(x,y,z)=>hypot(hypot(x,y)-r,z)-t,reach:r+t,size:[2*(r+t),2*(r+t),2*t],skin(){const A=48,B=14,pos=[],edge=[],uv=[];for(let j=0;j<=A;j++)for(let i=0;i<B;i++){const f=j/A*2*PI,g=i/B*2*PI,w=t*(1+.05*sin(f*3+1)),q=r+w*cos(g);pos.push(q*cos(f),q*sin(f),w*sin(g));edge.push(.5+.5*abs(sin(f)));uv.push(f*r,i/B);}return outward({pos,idx:net(B,A+1),edge,uv});}},...o});
  // The old hawser round its belly: so that it would not strike sparks where it grazed; where the picks go in. Each turn lies on the one below, three strands, one rope.
  const WRAP={y:-.34,rise:.238,turns:4.5,r:.126},bed=y=>wide(y)+WRAP.r*.80;
  // (LAY: so much of the kit's rope for a metre of this one: its strands lie where the kit's light and dark lie.)
  const LAY=.58,strand=(far,g)=>abs(sin(.5*(46*far*LAY+3*g)+PI/4));
  // A rope along points [x, y, z], r(i) thick; out(i): which way is up on it.
  function rope(path,r,out,B,k,o={pos:[],idx:[],edge:[],uv:[]}){
    const n=path.length,base=o.pos.length/3;let far=0;for(let j=0;j<n;j++){const p=path[j],a=path[max(0,j-1)],b=path[min(n-1,j+1)],T=b.map((v,i)=>v-a[i]),l=hypot(...T)||1;for(let i=0;i<3;i++)T[i]/=l;if(j)far+=hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);
      const O=out(j),d=O[0]*T[0]+O[1]*T[1]+O[2]*T[2],X=O.map((v,i)=>v-T[i]*d),m=hypot(...X)||1;for(let i=0;i<3;i++)X[i]/=m;const Z=[T[1]*X[2]-T[2]*X[1],T[2]*X[0]-T[0]*X[2],T[0]*X[1]-T[1]*X[0]],R=r(j);
      for(let i=0;i<=B;i++){const g=i/B*2*PI,q=R*(.80+.23*sqrt(strand(far*.126/R,g)))*(1+.025*sin(far*1.9+2)),c=cos(g)*q,s=sin(g)*q;o.pos.push(...[0,1,2].map(m=>(p[m]+X[m]*c+Z[m]*s)*k));o.edge.push(0);o.uv.push(far*.126/R*LAY,i/B);}}
    const W=B+1;for(let j=0;j<n-1;j++)for(let i=0;i<B;i++){const a=base+j*W+i;o.idx.push(a,a+1,a+W,a+1,a+W+1,a+W);}return o;
  }
  function hawser(k){
    const {y:Y,rise,turns,r}=WRAP,n=round(turns*230),at=j=>{const t=j/n*turns,f=t*2*PI+.7,s=min(t,turns-t)*2*PI,tuck=1-ease(s/.55),y=Y+rise*t,q=bed(y)-tuck*.24+.010*sin(t*17)+.008*sin(t*41+1);return [q*cos(f),y+.008*sin(t*23),q*sin(f)];};
    return outward(rope(Array.from({length:n+1},(_,j)=>at(j)),()=>r,j=>{const f=j/n*turns*2*PI+.7;return [cos(f),0,sin(f)];},22,k));
  }
  // What keeps its turns together: a thinner rope drawn over them all, three times at each place, pressed into them.
  const LASH=[.95,2.75,4.55,5.7];
  function lashings(k){
    const {y:Y,rise,turns,r}=WRAP,o={pos:[],idx:[],edge:[],uv:[]},T=.040,over=(y,f)=>{let m=wide(y);const u0=(f-.7)/(2*PI),u=u0-floor(u0);for(let v=u;v<=turns;v++){const g=Y+rise*v,d=y-g;if(abs(d)<r+T)m=max(m,bed(g)+sqrt((r+T)**2-d*d));}return m;};
    LASH.forEach((f0,n)=>{for(let e=-1;e<=1;e++){const f=f0+e*.052+.012*sin(n*3+e),y0=Y-.10+.03*e,y1=Y+rise*turns+.13+.02*e,path=[],N=70;for(let j=0;j<=N;j++){const y=y0+(y1-y0)*j/N,q=j/N,tuck=1-ease(min(q,1-q)/.06),g=f+.05*(q-.5)*(n%2?1:-1);let h=0;for(const d of [-.05,-.025,0,.025,.05])h+=over(y+d,g)/5;const R=h+.012-tuck*.09;path.push([R*cos(g),y,R*sin(g)]);}rope(path,()=>T,()=>[cos(f),0,sin(f)],8,k,o);}});
    return outward(o);
  }
  const ropes=(x,y,z)=>{const h=hypot(x,z),f=(atan2(z,x)-.7)/(2*PI),u=f-floor(f);let d=1e9;for(let v=u+max(0,round((y-WRAP.y)/WRAP.rise-u)-1),i=0;i<3&&v<=WRAP.turns;i++,v++){const g=WRAP.y+WRAP.rise*v;d=min(d,hypot(h-bed(g),y-g));}if(d>1e8)d=hypot(h-bed(WRAP.y),y-WRAP.y-WRAP.rise*WRAP.turns);return d-WRAP.r;};
  // Bands of iron from its shoulder down over its belly, WIDE wide, riveted on.
  const BANDS=6,BAND={from:1.44,to:-2.02,w:.13,t:.055};
  function bands(k){
    const pos=[],edge=[],idx=[],ys=[];for(let y=BAND.to;y<=BAND.from+1e-6;y+=.06)ys.push(y);
    for(let b=0;b<BANDS;b++){const f=(b+.32)/BANDS*2*PI,C=cos(f),S=sin(f),base=pos.length/3,cols=[[-1,0],[-1,.8],[-.86,1],[-.3,1],[.3,1],[.86,1],[1,.8],[1,0]];
      ys.forEach((y,j)=>{const r=wide(y),e=.03,ny=-(wide(min(1.49,y+e))-wide(y-e))/(2*e),l=hypot(1,ny),h=HOOPS.reduce((m,[lo,hi,t])=>max(m,y>lo-.05&&y<hi+.05?t:0),0);for(const [u,v] of cols){const o=(v*BAND.t+h+.004*sin(y*9+b*3+u*2))-.02*(1-v),q=(r+o/l),x=q*C-S*u*BAND.w,z=q*S+C*u*BAND.w;pos.push(x*k,(y+o*ny/l)*k,z*k);edge.push(v>.5&&abs(u)>.8?.50:j===0||j===ys.length-1?.45:.10);}});
      const n=cols.length;for(let j=0;j<ys.length-1;j++)for(let i=0;i<n-1;i++){const a=base+j*n+i;idx.push(a,a+n,a+1,a+1,a+n,a+n+1);}
    }return {pos,idx,edge};
  }
  // Which way a thing that lies along x has to be turned to point that way.
  const aim=(x,y,z)=>{const n=hypot(x,y,z)||1;return [0,atan2(-z,x),asin(y/n)];};
  // His marks, as on the dial of his clock: a door, a tree, steps, a flame, a mountain; bronze, let into the iron.
  const MARKS=[[[-.16,.02,.07,.46],[.16,.02,.07,.46],[0,.24,.40,.07]],[[0,0,.07,.52],[-.15,.12,.30,.07,.7],[.15,.12,.30,.07,-.7]],[[-.19,-.10,.13,.20],[0,-.02,.13,.36],[.19,.06,.13,.52]],[[0,.10,.25,.25,PI/4],[0,-.18,.07,.22]],[[-.13,0,.50,.07,.95],[.15,0,.50,.07,-.95]]];
  function marks(k){
    const l=[],y0=-.86;MARKS.forEach((m,i)=>{const f=(i+.82)/BANDS*2*PI,C=cos(f),S=sin(f);for(const [x,y,w,h,r=0] of [...m,[0,-.33,.62,.06]]){const v=y0+y*.92,q=wide(v)+.012;l.push({box:[w*.92*k,h*.92*k,.07*k],kind:'gold',at:[(q*C-S*x*.92)*k,v*k,(q*S+C*x*.92)*k],turn:[0,PI/2-f,r],ghost:true,tone:.62});}});return l;
  }
  // All of the weight, its middle at 0. What is left of the war in it: arrows, a broken spear.
  function weight(k=1){
    const s=v=>v.map(q=>q*k),l=[
      {own:{d:(x,y,z)=>profile(y/k,hypot(x,z)/k)*k,reach:2.45*k,size:s([3,3.78,3]),skin:()=>skin(k)},kind:'rust',tone:.92},
      {own:{d:(x,y,z)=>ropes(x/k,y/k,z/k)*k,reach:1.95*k,size:s([3.3,1.4,3.3]),skin:()=>hawser(k)},kind:'hawser',tone:.92,edge:false},
      {own:{d:()=>9,reach:1.95*k,size:s([3.4,1.6,3.4]),skin:()=>lashings(k)},kind:'hawser',tone:.72,ghost:true},
      {own:{d:()=>9,reach:2.45*k,size:s([3,3.78,3]),skin:()=>bands(k)},kind:'rust',tone:1.22,ghost:true},...marks(k)];
    for(let b=0;b<BANDS;b++){const f=(b+.32)/BANDS*2*PI;for(const y of [1.24,1.01,.74,-.50,-.80,-1.10,-1.38,-1.66,-1.90]){const e=.03,ny=-(wide(y+e)-wide(y-e))/(2*e),n=hypot(1,ny),h=HOOPS.reduce((m,[lo,hi,t])=>max(m,y>lo-.05&&y<hi+.05?t:0),0),q=wide(y)+(BAND.t+h+.008)/n;l.push({rod:[.046*k,.05*k],kind:'rust',tone:1.35,at:[q*cos(f)*k,(y+.05*ny/n)*k,q*sin(f)*k],turn:aim(cos(f)/n,ny/n,sin(f)/n),ghost:true});}}
    // Its collar, the eye forged on, the shackle in that.
    l.push({turned:s([]).concat([[1.44*k,.70*k],[1.62*k,.62*k],[1.78*k,.46*k],[1.86*k,.20*k]]),thick:.12*k,kind:'gold',tone:.6,at:[0,0,0],turn:UP},{rod:[.46*k,.30*k],at:[0,1.62*k,0],turn:UP,kind:'rust'});
    l.push(loop(.37*k,.145*k,{at:[0,2.12*k,0],kind:'rust',tone:1.1,thin:true}),loop(.27*k,.105*k,{at:[0,2.52*k,0],turn:[0,PI/2,0],kind:'rust',tone:1.2,thin:true}));
    for(const [f,y,a,b,n] of [[1.2,.30,.35,.25,.78],[1.55,.05,-.2,.30,.70],[2.05,.52,.15,.55,.80],[.55,-.62,.5,-.2,.50],[2.5,-.02,-.4,.1,.62]]){const C=cos(f+a),S=sin(f+a),q=wide(y)+.10,v=[C*cos(b),sin(b),S*cos(b)],p=[q*cos(f),y,q*sin(f)];l.push({rod:[.017*k,n*k],kind:'wood',at:p.map((c,i)=>(c+v[i]*n/2)*k),turn:aim(...v),ghost:true},{box:[.13*k,.10*k,.010*k],kind:'leather',tone:1.5,at:p.map((c,i)=>(c+v[i]*(n-.09))*k),turn:aim(...v),ghost:true});}
    {const f=1.85,b=.62,v=[cos(f)*cos(b),sin(b),sin(f)*cos(b)],p=[wide(.86)*cos(f),.86,wide(.86)*sin(f)];l.push({rod:[.042*k,1.5*k],kind:'wood',tone:.8,at:p.map((c,i)=>(c+v[i]*.75)*k),turn:aim(...v),ghost:true});}
    return l;
  }
  // What holds it: an arm of two beams out of the wall, struts under it, a bolt across; deep: m from the bolt to the wall.
  function arm(deep){
    const l=[],box=(w,h,d,kind,at,turn=[0,0,0],o={})=>l.push({box:[w,h,d],kind,at,turn,hold:false,...o}),strut=(a,b,w,kind='rust',o={})=>{const v=b.map((q,i)=>q-a[i]),n=hypot(...v);box(n+.3,w,w,kind,a.map((q,i)=>(q+b[i])/2),aim(...v),o);};
    for(const s of [-1,1]){box(.36,.82,deep+2.3,'rust',[s*.62,.92,-deep/2+.25]);box(.52,.10,deep+2.2,'plate',[s*.62,1.37,-deep/2+.25]);box(.52,.10,deep+2.2,'plate',[s*.62,.48,-deep/2+.25]);strut([s*.62,.45,-.5],[s*1.05,-3.9,-deep-.3],.34);strut([s*.62,.45,-deep*.55],[s*.95,-2.2,-deep-.3],.24);box(.16,1.25,1.25,'plate',[s*.88,.62,0]);l.push({rod:[.30,.12],kind:'rust',at:[s*1.0,.44,0],hold:false,tone:1.2});}
    for(const z of [.95,-1.25,-deep*.62])box(1.1,.62,.20,'rust',[0,.92,z]);for(const z of [-deep*.36,-deep*.82])box(1.75,.26,.42,'wood',[0,1.55,z],[0,.04,0],{tone:.7});
    l.push({rod:[.17,2.1],kind:'steel',at:[0,.44,0],hold:false,tone:.7},loop(.33,.13,{at:[0,.14,0],turn:[0,PI/2,0],kind:'rust',tone:1.1,hold:false}));box(3.0,2.0,.26,'plate',[0,.9,-deep+.02]);box(2.7,.9,.24,'plate',[0,-3.9,-deep+.02]);
    for(const [x,y] of [[-1.25,1.65],[1.25,1.65],[-1.25,.15],[1.25,.15],[-1.1,-3.7],[1.1,-3.7],[0,-3.7]])l.push({rod:[.12,.16],kind:'steel',at:[x,y,-deep+.20],turn:[0,PI/2,0],hold:false,tone:.6});
    return l;
  }
  // Two stages of old timber, where the rock has no ledges: a mast on each to hold on to while he moves; da, db: how far the rock lies behind the weight's way, here and there (m).
  // (stages: their boards, in its own frame, x the way one is carried.)
  const stages=(e,da,db)=>{const [a,b]=ends(e).map(v=>v[0]),T=floorY(e),z1=lip(e),x=over(e);return [{x0:-b-2.4,x1:-a+2.0,y:T,z0:min(z1-2.6,-da-.3),z1,rock:-da},{x0:x,x1:x+5.6,y:T-DROP,z0:min(z1-1,-db-.3),z1:.8,rock:-db}];};
  function decks(e,da,db){
    const l=[],o=e.back>.5?-1:1,box=(w,h,d,kind,at,turn=[0,0,0],q={})=>l.push({box:[w,h,d],kind,at:[at[0]*o,at[1],at[2]],turn:[turn[0],turn[1]*o,turn[2]*o],...q});
    const post=(x,y,z,h)=>{l.push({rod:[.11,h+.6],kind:'wood',at:[x*o,y+(h-.6)/2,z],turn:UP},{rod:[.14,1.0],kind:'rope',at:[x*o,y+1.35,z],turn:UP,seen:false,thin:true},{ring:[.10,.165,.068],kind:'rope',at:[x*o,y+.9,z],turn:UP,repeat:[13,0,.075,0],ghost:true,tone:.55});};
    const stage=(x0,x1,y,z0,z1,rock)=>{const w=x1-x0,d=z1-z0,n=floor(w/.34),x=(x0+x1)/2;l.push({box:[.325,.11,d],kind:'wood',at:[(x0+.17)*o,y-.055,(z0+z1)/2],repeat:[n,.34*o,0,0]});
      for(const z of [z1-.35,max(z0+.4,z1-2.6)])box(w,.30,.24,'wood',[x,y-.26,z],[0,0,0],{tone:.8});for(const p of [x0+.5,x1-.5]){box(.24,.28,d,'wood',[p,y-.54,(z0+z1)/2],[0,0,0],{tone:.7});const v=[0,-min(3.6,d*.9),-(z1-.6-rock)-.4],h=hypot(...v);l.push({box:[h+.3,.24,.24],kind:'wood',tone:.75,at:[p*o,y-.6+v[1]/2,z1-.6+v[2]/2],turn:aim(1e-4,v[1],v[2])});}
      l.push({box:[w+.04,.13,.05],kind:'rust',at:[x*o,y-.10,z1+.02],turn:[0,0,0],hold:false});};
    const S=stages(e,da,db),{x0:x,y}=S[1];for(const s of S)stage(s.x0,s.x1,s.y,s.z0,s.z1,s.rock);post(S[0].x0+.5,S[0].y,S[0].z1-.6,2.3);post(x+3.1,y,-1.4,2.3);
    // (A rail at its far end and on its outer side: who comes in fast does not run off it again.)
    box(.08,.12,.8+min(db,6),'wood',[x+5.5,y+.86,.4-min(db,6)/2]);box(3.0,.12,.08,'wood',[x+4.1,y+.86,.72]);for(const [p,z] of [[x+2.6,.72],[x+5.5,.72],[x+5.5,-min(db,6)*.6]])l.push({rod:[.08,1.05],kind:'wood',at:[p*o,y+.5,z],turn:UP});
    return l;
  }
  // Two chains hold up the end of the arm, from the wall over it.
  const stay=(s,deep)=>{const a=[s*.62,1.36,.55],b=[s*2.3,7.0,-deep+.1],l=[];for(let i=0;i<=8;i++){const k=i/8;l.push([0,1,2].map(j=>a[j]+(b[j]-a[j])*k-(j===1?.30*sin(PI*k):0)));}return l;};

  // ---------- one or more of them as a mechanism of the kit ----------
  // An entry: {at: [x, y, z]: the bolt, turn: rad: which way its x lies, deep: m to the wall, id: a name before those of its bodies, and its NUMBERS}.
  const TAILS=[[1.05,-.34,1.75,.060],[2.35,-.30,1.25,.052],[5.05,-.32,.9,.050]],TN=8;
  function machine(list){
    const all=list.map((e,i)=>({turn:0,id:list.length>1?i+'/':'',...e,...own(e)})),bodies=[];for(const e of all)e.deep=e.deep??e.out+R*e.size;
    for(const e of all){e.weight=e.id+'weight';e.arm=e.id+'arm';e.chain=e.id+'chain';e.base=about(0,1,0,e.turn);
      bodies.push({id:e.weight,drag:false,tows:true,soft:.3,forms:[...weight(e.size),...TAILS.map((t,i)=>({rope:e.id+'tail'+i,r:t[3]*e.size,kind:'rope',ghost:true,tone:.6}))]},{id:e.chain,drag:false,forms:[{rope:e.chain,r:.25*e.size,links:.74*e.size,kind:'rust',tone:1.1,solid:false}]},...(e.decks>.5&&e.da!==undefined?[{id:e.id+'decks',forms:decks(e,e.da,e.db)}]:[]),{id:e.arm,forms:[...arm(e.deep),...[-1,1].map(s=>({rope:e.id+'stay'+(s>0?1:0),r:.13,links:.42,kind:'rust',ghost:true}))]});}
    const put=(e,v)=>{const o=turned(e.base,v);return [e.at[0]+o[0],e.at[1]+o[1],e.at[2]+o[2]];};
    function lay(M,e,q){
      const o=lies(q,e),[x,y,z]=put(e,o.at),A=mul(e.base,o.q);M.b[e.weight]={x,y,z,q:A};M.b[e.chain]={x:0,y:0,z:0};M.rope[e.chain]=chain(q,e).map(v=>put(e,v));e.mid=[x,y,z];e.q=A;
    }
    // The loose ends of the hawser: they trail behind it.
    function trails(M,e,q,dt){
      const K=e.size;TAILS.forEach(([f,y,len,r],n)=>{const top=turned(e.q,[bed(y)*cos(f)*K,y*K,bed(y)*sin(f)*K]).map((v,i)=>v+e.mid[i]),T=q.tails[n]||(q.tails[n]=Array.from({length:TN},(_,i)=>[top[0],top[1]-i*len*K/(TN-1),top[2]])),O=q.olds[n]||(q.olds[n]=T.map(v=>[...v])),part=len*K/(TN-1);
        if(hypot(T[0][0]-top[0],T[0][1]-top[1],T[0][2]-top[2])>2)for(let i=0;i<TN;i++){T[i]=[top[0],top[1]-i*part,top[2]];O[i]=[...T[i]];}
        for(let i=1;i<TN;i++)for(let j=0;j<3;j++){const v=(T[i][j]-O[i][j])*(1-1.1*dt);O[i][j]=T[i][j];T[i][j]+=v+(j===1?-G*1.1*dt*dt:0);}
        T[0]=top;for(let g=0;g<4;g++)for(let i=1;i<TN;i++){const a=T[i-1],b=T[i],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,o=(l-part)/l,w=i===1?1:.5;for(let j=0;j<3;j++){if(i>1)a[j]+=d[j]*o*(1-w);b[j]-=d[j]*o*w;}
          // (Not through the iron.)
          const c=[b[0]-e.mid[0],b[1]-e.mid[1],b[2]-e.mid[2]],up=turned(e.q,[0,1,0]),h=c[0]*up[0]+c[1]*up[1]+c[2]*up[2],p=c.map((v,j)=>v-up[j]*h),s=hypot(...p)||1,m=(wide(h/K)+.07)*K;if(s<m&&abs(h)<2.2*K)for(let j=0;j<3;j++)b[j]+=p[j]/s*(m-s);}
        M.rope[e.id+'tail'+n]=T.map(v=>[...v]);});
    }
    const inner=(e,[x,y,z])=>turned([-e.base[0],-e.base[1],-e.base[2],e.base[3]],[x,y,z]);
    const m={all,bodies,put,inner,
      start(M){M.any.swings=all.map(e=>Object.assign(fresh(e),{tails:[],olds:[],creak:0,held:0}));all.forEach((e,i)=>{const q=M.any.swings[i];M.b[e.arm]={x:e.at[0],y:e.at[1],z:e.at[2],turn:[0,1,0],a:e.turn};if(M.b&&e.decks>.5&&e.da!==undefined)M.b[e.id+'decks']={...M.b[e.arm]};for(const s of [0,1])M.rope[e.id+'stay'+s]=stay(s?1:-1,e.deep).map(v=>put(e,v));lay(M,e,q);trails(M,e,q,0);});},
      step(M,dt,you){
        const P=M.walk?(M.walk.his?M.walk.his()/* CALM: from his hip up the climber feels nothing of his walk, the weight does: full-room.js */:M.walk).S.drag:[0,0,0];let ride=null;
        all.forEach((e,i)=>{const q=M.any.swings[i];
          const h=you.hit[e.weight];if(h){caught(q,inner(e,h),[0,0,-1]);M.shake(.22);say(M,'clack',.5,e.weight,{pitch:.55});say(M,'chain',.45,e.chain,{pitch:.7,wait:.05});}
          swing(q,e,inner(e,P),dt);lay(M,e,q);trails(M,e,q,dt);
          const on=you.stands===e.weight||you.on.some(o=>o.body===e.weight||o.body===e.chain);q.held=on?min(1,q.held+dt/.45):max(0,q.held-dt/.25);if(q.held>0&&(!ride||q.held>ride.k))ride={k:q.held,q,e,hangs:!you.stands};heard(M,e,q,hypot(...P),dt);});
        // What his eye tells of it (pendulum.js, tilts): how far all of it leans, how heavy he is on his arms.
        M.ride=ride?{i:all.indexOf(ride.e),k:ease(ride.k),a:ride.q.a+ride.q.e,load:ride.q.load,hangs:ride.hangs,axis:turned(ride.e.base,[0,0,1]),along:turned(ride.e.base,[1,0,0])}:null;
      },
      // For the kit (kit-play.js, fling): who lets go of it, or leaps off.
      fling(M,o){const e=all.find(e=>e.weight===o.body||e.chain===o.body);if(!e)return null;const r=leaps(inner(e,o.v),o.jumped);r.v=turned(e.base,r.v);return r;},
    };
    // The air it shoves aside, deepest where it is fastest; at each end the links settle, one hears where it is with one's eyes shut; the bolt groans where it hangs heaviest.
    function heard(M,e,q,pull,dt){
      const v=abs(q.w)*length(e);q.creak=max(0,q.creak-dt);say(M,'rush',v<.8?0:min(1,.02+(v/11)**2*.95),e.mid,{pitch:.40+.022*v});
      const s=sign(q.w)||1;if(s!==q.was){if(q.was){q.turns++;say(M,'chain',.55,e.mid,{pitch:.62});say(M,'groan',.34,e.at,{pitch:.62,wait:.1});}q.was=s;}
      const low=sign(q.a)||1;if(low!==q.low){if(q.low)say(M,'groan',.42,e.mid,{pitch:.5});q.low=low;}
      if(pull>7&&!q.creak){q.creak=1.6;say(M,'chain',.6,e.mid,{pitch:.7});say(M,'groan',.5,e.at,{pitch:.7});}
    }
    return m;
  }
  const say=(M,name,v,at,o)=>M.say(name,v,{at,...o});
  return {NUMBERS,own,TOP,R,LOW,G,Q,LEAP,length,omega,fresh,swing,caught,lies,chain,speed,leaps,ends,floorY,lip,DROP,flight,over,wide,profile,weight,arm,stages,decks,machine,mul,about,turned,ease,WRAP,bed,TAILS};
})();

// ---------- its test room ----------
partRooms.pendulum=(()=>{
  // T: the first ledge; the weight comes to its edge, its ropes at one's shoulders. Over there: a ledge lower than that, for who lets go as it still climbs; behind it a higher one, for the best leap.
  const T=7,OUT=3.9,P=pendulumRules,e=P.own({out:OUT,decks:0}),L=P.length(e),Z=OUT+P.R*e.size,turnY=T+1.42,AT=[0,turnY+L*Math.cos(e.wide*Math.PI/180),Z],FAR=14.8,HIGH=19.4;
  const m=P.machine([{at:AT,deep:Z+.35,out:OUT,decks:0}]);
  return {...m,ready:true,title:'THE PENDULUM',walks:true,shoves:17,tires:.3,deep:9,low:-6,moss:.42,
    walk:[['up',8,4],['forward',9,7],['down',8,9]],
    ledges:[{x:-14.2,y:T,z:1.42,w:11.6,d:2.84,h:1.9},{x:FAR+2.9,y:T-1.9,z:3.3,w:5.8,d:6.6,h:1.8},{x:HIGH+3.6,y:T+.25,z:2.7,w:7.2,d:5.4,h:3.2}],
    wall:{x0:-20,x1:28,y0:-10,y1:AT[1]+9,holes:[]},
    rests:[{x:-12.6,y:T,z:1.35,yaw:-2.05,pitch:.06},{x:FAR+2.2,y:T-1.9,z:2.8,yaw:-Math.PI/2,pitch:.12}],
    end:{x:HIGH+3.6,y:T+.25,z:2.5,r:2.2},
    AT,T,OUT,Z,FAR,HIGH,e,
    // One line: first how one gets onto it, then, on it, how one gets off.
    line(M,you){const on=you.on.some(h=>h.body==='weight'||h.body==='chain');if(on)M.any.rode=true;return on?'Let go as it climbs: <kbd>Space</kbd>. You fly on with its speed':!M.any.rode&&you.x<-8?'It comes to the pale edge: a pick into its ropes, and hold on':'';},
    look:(scene,M,level,sky)=>typeof pendulum!=='undefined'?pendulum.room(scene,M,level,sky):null,
  };
})();
if(typeof module!=='undefined')module.exports={pendulumRules};
