'use strict';
// THE WORM: it digs just under the rock's face, where nothing can hit it, and leaves a ridge of broken rock behind it. It hears
// or feels you, digs straight for you, the rock swells, it leaps at your chest and dives into the rock behind you. Whenever it is
// out of the rock any hit kills it; a bomb near it kills it in the rock too.
// wormRules: numbers and small sums; wormPack: up to three of them (pure, Node-tested). Its look: worm-art.js, its room: worm-room.js.
const wormRules=(()=>{
  const {min,max,abs,hypot,cos,tan,PI}=Math;
  // Metres and seconds. NEAR: it feels you, SHOT, RUN: hears a shot, a run; LOST: too far, TIRE: this long without getting CLOSE.
  // CALM: this long after it came, or lost you, it does not feel you (a shot it still hears); KEEN: this long after that it feels
  // you from further and further, SPREAD m more each second. SHOW: one that comes while you are there digs so long before you, then
  // comes for you. Once it has hunted you it comes again from as far as LOST, REST s after it dived, until it loses you.
  const DIG=1.3,HUNT=3.4,NEAR=9,SHOT=14,RUN=12,LOST=18,TIRE=12,CLOSE=4.5,CALM=5,KEEN=1,SPREAD=3,SHOW=2.5;
  // From where it leaps: STAND: this far from your middle, HANG: while you hang on a wall; ANY: how often from anywhere (never the
  // first time); ONE: s from the end of one leap to the next one's swell.
  const STAND=[2.1,3.9],HANG=[1.3,2.5],ANY=1/3,ONE=.8;
  // Else from where you see it: within SEE of the middle of your picture (rad: to a side, up or down). While there is no such place
  // it digs about in sight, and what will do widens. WAIT: s until it begins to, until it is the whole picture (EDGE), until it is
  // any place at all (from ROUND on, the angle to where you look). SEEN: s you see it dig before its first attack.
  const SEE=[.61,.46],EDGE=[.8,.54],ROUND=.9,WAIT=[1.2,3.2,5],SEEN=.8;
  // The leap: OPEN: from when to when its mouth is open; BITE: its head this near your chest at the end; HURT: how much a bite takes.
  const SWELL=.75,LEAP=.7,OPEN=[.12,.6],WIDE=.12,BITE=.9,HURT=20,REST=[3,5],FLEE=5,STUN=4,GRAVITY=12;
  // AGAIN: from the end of a dead one until the next comes, COME: how far off, m.
  const DIE=.3,AGAIN=3.4,COME=[7,12],MOST=3;
  // The trail: a piece every GAP m, gone after TRAIL s; PIECES: at most. DEEP: its head under the face as it digs.
  const GAP=.12,TRAIL=25,PIECES=1200,HOLES=8,DEEP=.28,HOLE=.34;
  // It keeps off rock whose way out points further down than STEEP, and never goes past LIMIT (45 degrees).
  const STEEP=-.62,LIMIT=-.707;
  const KINDS=['pale','legs','mouth'],BODY={pale:{len:2,r:.2},legs:{len:2.3,r:.17},mouth:{len:2.1,r:.22}};
  const kind=(last,rand)=>{const l=KINDS.filter(k=>k!==last);return l[min(l.length-1,rand()*l.length|0)];};
  const soft=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
  // t s into the leap: how wide the mouth is.
  const open=t=>min(soft((t-OPEN[0]+.05)/.1),1-soft((t-OPEN[1]+.05)/.1));
  // The leap's way: from a to c, bulging by b; u: 0..1. slope: metres per u.
  const arc=(a,b,c,u,o)=>{const k=4*u*(1-u);for(let i=0;i<3;i++)o[i]=a[i]+(c[i]-a[i])*u+b[i]*k;return o;};
  const slope=(a,b,c,u,o)=>{const k=4-8*u;for(let i=0;i<3;i++)o[i]=c[i]-a[i]+b[i]*k;return o;};
  // Out of the rock (n) and up (not from under an overhang), more for a long way.
  const bulge=(a,n,c,o)=>{const h=.28+.1*hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]),x=n[0],y=n[1]+.8*max(0,1+min(0,n[1])*1.6),z=n[2],l=hypot(x,y,z)||1;o[0]=x/l*h;o[1]=y/l*h;o[2]=z/l*h;return o;};
  // Your chest, between your middle and your eyes.
  const chest=(env,o)=>{for(let i=0;i<3;i++)o[i]=env.at[i]+(env.eye[i]-env.at[i])*.4;return o;};
  // Will a place do that you see at x (to the right), y (up), z (ahead), after s seconds without a better one?
  const within=(x,y,z,s)=>{
    if(s>=WAIT[2])return true;if(s>WAIT[1])return z>=hypot(x,y,z)*cos(ROUND+(PI-ROUND)*(s-WAIT[1])/(WAIT[2]-WAIT[1]));
    const k=max(0,(s-WAIT[0])/(WAIT[1]-WAIT[0]));return z>0&&abs(x)<=z*tan(SEE[0]+(EDGE[0]-SEE[0])*k)&&abs(y)<=z*tan(SEE[1]+(EDGE[1]-SEE[1])*k);
  };
  return {DIG,HUNT,NEAR,SHOT,RUN,LOST,TIRE,CLOSE,CALM,KEEN,SPREAD,SHOW,STAND,HANG,ANY,ONE,SEE,EDGE,ROUND,WAIT,SEEN,within,SWELL,LEAP,OPEN,WIDE,BITE,HURT,REST,FLEE,STUN,GRAVITY,DIE,AGAIN,COME,MOST,
    GAP,TRAIL,PIECES,HOLES,DEEP,HOLE,STEEP,LIMIT,KINDS,BODY,kind,soft,open,arc,slope,bulge,chest};
})();

// cfg: {F: metres to the rock's face (positive in the open), box: {x0,x1,y0,y1,z0,z1}, top: no higher than this, rand,
// spots: places on the rock, the first worm's first, [x,y,z] or {x,y,z}}. update(dt,env): env as in the test (worm-tests.js).
// A worm: id: its place in the list, 0..2; st: 'dig','hunt','swell','leap','dive' (from the end of the leap until all of it is
// in the rock again; also while it lies stunned),'dead','gone'. at: on the rock's face over its head; its head itself while it is out.
function wormPack(cfg){
  const R=wormRules,F=cfg.F,rand=cfg.rand||Math.random,{min,max,abs,hypot,sin,cos,ceil,sqrt,exp,atan2,PI}=Math;
  const v3=()=>[0,0,0],set=(o,a)=>{o[0]=a[0];o[1]=a[1];o[2]=a[2];return o;},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),f3=q=>F(q[0],q[1],q[2]);
  const unit=o=>{const l=hypot(o[0],o[1],o[2])||1;o[0]/=l;o[1]/=l;o[2]/=l;return o;};

  // ---------- on the rock ----------
  // The way out of the rock at p, in o; how fast the field grows that way (a true distance: 1).
  function normal(p,o,e=.14){
    const x=p[0],y=p[1],z=p[2],a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1e-9;
    o[0]=a/l;o[1]=b/l;o[2]=c/l;return l/(2*e);
  }
  const N=v3(),Q=v3(),D=v3();
  // Puts p on the nearest point of the face.
  function snap(p,n=4,most=.06){
    for(let i=0;i<n;i++){const d=f3(p);if(abs(d)<.0015)break;const g=max(.35,normal(p,N,.06)),k=max(-most,min(most,d/g));for(let j=0;j<3;j++)p[j]-=N[j]*k;}
    return p;
  }
  // Takes n out of f, leaves f unit; false: nothing left.
  function flat(f,n){const k=dot(f,n);for(let i=0;i<3;i++)f[i]-=n[i]*k;const l=hypot(f[0],f[1],f[2]);if(l<1e-4)return false;f[0]/=l;f[1]/=l;f[2]/=l;return true;}
  // f, along the rock where its way out is a, turned with the rock to where it is b.
  function bend(f,a,b){
    const x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0],c=dot(a,b);
    if(c>-.9){const k=(x*f[0]+y*f[1]+z*f[2])/(1+c),p=f[0]*c+y*f[2]-z*f[1]+x*k,q=f[1]*c+z*f[0]-x*f[2]+y*k,r=f[2]*c+x*f[1]-y*f[0]+z*k;f[0]=p;f[1]=q;f[2]=r;}
    if(!flat(f,b))anyWay(b,f);
  }
  function anyWay(n,o){o[0]=0;o[1]=0;o[2]=0;o[abs(n[1])<.9?1:0]=1;flat(o,n);return o;}
  // Turns f round n by a.
  function spin(f,n,a){const s=sin(a),c=cos(a),x=n[1]*f[2]-n[2]*f[1],y=n[2]*f[0]-n[0]*f[2],z=n[0]*f[1]-n[1]*f[0];f[0]=f[0]*c+x*s;f[1]=f[1]*c+y*s;f[2]=f[2]*c+z*s;return f;}

  // ---------- the net over the rock's face, and ways over it ----------
  const C=.4,B=cfg.box,TOP=min(B.y1,cfg.top??1e3),NX=ceil((B.x1-B.x0)/C),NY=ceil((TOP-B.y0)/C),NZ=ceil((B.z1-B.z0)/C);
  const cell=new Int32Array(NX*NY*NZ).fill(-1),nodes=[];
  for(let j=0;j<NY;j++)for(let k=0;k<NZ;k++)for(let l=0;l<NX;l++){
    const q=[B.x0+(l+.5)*C,B.y0+(j+.5)*C,B.z0+(k+.5)*C];if(abs(f3(q))>C*.8)continue;
    const p=snap(q.slice(),8,.2),n=v3();if(dist(p,q)>C*.9||abs(f3(p))>.02)continue;
    normal(p,n);if(n[1]<R.STEEP||p[1]>TOP-.5||F(p[0]+n[0]*.35,p[1]+n[1]*.35,p[2]+n[2]*.35)<.19)continue;
    // Nor into a narrow cleft, nor into rock thinner than itself.
    if(F(p[0]-n[0]*.3,p[1]-n[1]*.3,p[2]-n[2]*.3)>-.12)continue;
    cell[(j*NZ+k)*NX+l]=nodes.length;nodes.push({p,n,l,j,k});
  }
  const first=new Int32Array(nodes.length+1),LINK=[],OFF=[];
  nodes.forEach((q,m)=>{
    for(let b=max(0,q.j-1);b<=min(NY-1,q.j+1);b++)for(let c=max(0,q.k-1);c<=min(NZ-1,q.k+1);c++)for(let a=max(0,q.l-1);a<=min(NX-1,q.l+1);a++){
      const i=cell[(b*NZ+c)*NX+a];if(i<0||i===m)continue;const o=nodes[i],d=dist(o.p,q.p);
      if(d<C*2.1&&dot(o.n,q.n)>-.3&&F((o.p[0]+q.p[0]+(o.n[0]+q.n[0])*.12)/2,(o.p[1]+q.p[1]+(o.n[1]+q.n[1])*.12)/2,(o.p[2]+q.p[2]+(o.n[2]+q.n[2])*.12)/2)>.01){LINK.push(i);OFF.push(d);}
    }
    first[m+1]=LINK.length;
  });
  const link=Int32Array.from(LINK),off=Float32Array.from(OFF),COUNT=nodes.length;
  // Only the largest part that hangs together counts: main.
  const main=[];{
    const part=new Int32Array(COUNT).fill(-1);let best=-1,size=0,id=0;
    for(let m=0;m<COUNT;m++){if(part[m]>=0)continue;const s=[m];part[m]=id;let n=0;while(s.length){const i=s.pop();n++;for(let e=first[i];e<first[i+1];e++)if(part[link[e]]<0){part[link[e]]=id;s.push(link[e]);}}if(n>size){size=n;best=id;}id++;}
    for(let m=0;m<COUNT;m++){if(part[m]===best)main.push(m);else cell[(nodes[m].j*NZ+nodes[m].k)*NX+nodes[m].l]=-1;}
  }
  // The net's place nearest to p within r cells, on rock that faces about as n does; -1: none.
  function nearest(p,n,r=1){
    const l=((p[0]-B.x0)/C)|0,j=((p[1]-B.y0)/C)|0,k=((p[2]-B.z0)/C)|0;let b=-1,m=Infinity;
    for(let y=max(0,j-r);y<=min(NY-1,j+r);y++)for(let z=max(0,k-r);z<=min(NZ-1,k+r);z++)for(let x=max(0,l-r);x<=min(NX-1,l+r);x++){
      const i=cell[(y*NZ+z)*NX+x];if(i<0)continue;const q=nodes[i],u=q.p[0]-p[0],v=q.p[1]-p[1],w=q.p[2]-p[2];let d=u*u+v*v+w*w;if(n&&dot(q.n,n)<.2)d+=.6;if(d<m){m=d;b=i;}
    }
    return b;
  }
  // Metres over the rock from every place of the net to a goal, worked out a part at a time; till then the last one stands.
  const WORK=260,HEAP=LINK.length+COUNT+8;
  function road(){
    let now=new Float32Array(COUNT).fill(Infinity),next=new Float32Array(COUNT),goal=-1,to=-1,n=0,start=-1,after=Infinity;
    const hi=new Int32Array(HEAP),hd=new Float32Array(HEAP);
    const push=(i,d)=>{let a=n++;while(a>0){const b=(a-1)>>1;if(hd[b]<=d)break;hi[a]=hi[b];hd[a]=hd[b];a=b;}hi[a]=i;hd[a]=d;};
    const pop=()=>{const i=hi[0],d=hd[--n],l=hi[n];let a=0;for(;;){let b=2*a+1;if(b>=n)break;if(b+1<n&&hd[b+1]<hd[b])b++;if(hd[b]>=d)break;hi[a]=hi[b];hd[a]=hd[b];a=b;}hi[a]=l;hd[a]=d;return i;};
    return {
      clear(){now.fill(Infinity);goal=to=start=-1;n=0;},
      // i: the goal, from: where it is asked from (a little past it is far enough).
      ask(i,from){if(i===(to>=0?to:goal))return;to=i;start=from;after=Infinity;next.fill(Infinity);n=0;next[i]=0;push(i,0);},
      work(){
        if(to<0)return;
        for(let w=WORK;w>0;w--){
          if(!n){const r=now;now=next;next=r;goal=to;to=-1;return;}
          const d=hd[0],i=pop();if(d>next[i]+1e-6)continue;if(i===start)after=d+4;if(d>after){n=0;continue;}
          for(let e=first[i];e<first[i+1];e++){const j=link[e],s=d+off[e];if(s<next[j]-1e-6){next[j]=s;push(j,s);}}
        }
      },
      at:i=>now[i],get goal(){return goal;},get busy(){return to>=0;},
      // From i, s steps on.
      along(i,s){for(;s>0;s--){let b=i,m=now[i];for(let e=first[i];e<first[i+1];e++){const j=link[e];if(now[j]<m){m=now[j];b=j;}}if(b===i)break;i=b;}return i;},
    };
  }

  // ---------- the worms ----------
  const events=[],WAY=320,CHAIN=18;let clock=0,lastKind='',ended=-9;
  const trail=Array.from({length:R.PIECES},()=>({p:v3(),n:[0,1,0],f:[1,0,0],s:0,born:-99,w:-1,on:false})),holes=Array.from({length:R.HOLES},()=>({p:v3(),n:[0,1,0],born:-99,r:0,on:false}));
  let laid=0,bored=0;const seen=new Float32Array(COUNT).fill(-60);
  const list=Array.from({length:R.MOST},(_,id)=>({id,kind:'pale',st:'gone',t:0,at:v3(),n:[0,1,0],f:[1,0,0],v:0,k:0,open:0,len:2,r:.2,
    // Its own: m: the true way out at `at`, depth: its head under the face, turn: rad/s, node: its place in the net, step: m since the last piece.
    m:[0,1,0],head:v3(),depth:0,turn:0,node:-1,step:0,road:road(),spot:-1,front:true,look:0,far:0,calm:0,rest:0,flee:0,phase:0,back:Infinity,stun:0,shockIn:-1,sink:false,none:0,home:null,leaps:0,angry:false,fromShock:null,fresh:false,said:false,left:0,reach:0,lag:0,stuck:0,bad:-1,air:false,hops:0,into:0,keen:0,any:false,shown:false,tried:0,best:Infinity,idle:0,ask:0,seen:0,
    a:v3(),b:v3(),c:v3(),vel:v3(),
    // The way its head went: WAY points, the last at end-1; ways: metres along it.
    way:new Float32Array(WAY*3),ways:new Float32Array(WAY),end:0,
    // Dead or stunned: a chain; held: this far along the way still in the rock (-1: free).
    chain:Array.from({length:CHAIN},()=>({p:v3(),q:v3(),held:-1}))}));
  const say=(type,w,more)=>{events.push({type,w,at:w.at.slice(),...more});};
  const go=(w,st)=>{w.st=st;w.t=0;};
  const isOut=w=>w.st==='leap'||w.st==='dive';

  // ---------- the way its head went ----------
  function mark(w){
    const h=w.head,i=(w.end-1+WAY)%WAY;
    if(w.end){const d=hypot(h[0]-w.way[i*3],h[1]-w.way[i*3+1],h[2]-w.way[i*3+2]);if(d<.035)return;w.ways[w.end%WAY]=w.ways[i]+d;}else w.ways[0]=0;
    w.way.set(h,(w.end%WAY)*3);w.end++;
  }
  const last=w=>w.ways[(w.end-1)%WAY];
  // The place s metres along the way (from:, a hint: the point to start looking back from); the head itself past its end.
  let hint=0;
  function wayAt(w,s,o){
    const e=w.end-1,L=last(w);if(s>=L){const d=dist(w.head,[w.way[(e%WAY)*3],w.way[(e%WAY)*3+1],w.way[(e%WAY)*3+2]]),k=d>1e-6?min(1,(s-L)/d):1;for(let j=0;j<3;j++){const a=w.way[(e%WAY)*3+j];o[j]=a+(w.head[j]-a)*k;}hint=e;return o;}
    const low=max(0,w.end-WAY);let i=min(hint,e);while(i>low&&w.ways[i%WAY]>s)i--;hint=i+1;
    const a=i%WAY,b=(i+1)%WAY,g=w.ways[b]-w.ways[a],k=g>1e-6?max(0,min(1,(s-w.ways[a])/g)):0;
    for(let j=0;j<3;j++)o[j]=w.way[a*3+j]+(w.way[b*3+j]-w.way[a*3+j])*k;return o;
  }
  const headAlong=w=>{const e=(w.end-1)%WAY;return last(w)+hypot(w.head[0]-w.way[e*3],w.head[1]-w.way[e*3+1],w.head[2]-w.way[e*3+2]);};
  // n points from the head to the tail, in out ([[x,y,z],..], or a flat Float32Array).
  const P=v3();
  function spine(w,n,out=[]){
    const put=ArrayBuffer.isView(out)?(i,p)=>out.set(p,i*3):(i,p)=>{if(out[i])set(out[i],p);else out[i]=p.slice();};
    if(w.st==='dead'||w.stun>0){
      const c=w.chain;for(let i=0;i<n;i++){
        const x=i/(n-1)*(CHAIN-1),k=min(CHAIN-2,x|0),u=x-k,a=c[max(0,k-1)].p,b=c[k].p,d=c[k+1].p,e=c[min(CHAIN-1,k+2)].p;
        for(let j=0;j<3;j++)P[j]=b[j]+.5*u*(d[j]-a[j]+u*(2*a[j]-5*b[j]+4*d[j]-e[j]+u*(3*(b[j]-d[j])+e[j]-a[j])));put(i,P);
      }
      return out;
    }
    const s=headAlong(w);hint=w.end;for(let i=0;i<n;i++)put(i,wayAt(w,s-w.len*i/(n-1),P));return out;
  }

  // ---------- digging ----------
  function lay(w){
    const q=trail[laid++%trail.length],k=max(0,min(1,(w.v-R.DIG)/(R.HUNT-R.DIG)));
    set(q.p,w.at);set(q.n,w.m);set(q.f,w.f);q.s=(1+.4*k)*(.9+.2*rand())*min(1,max(.35,1.25-(w.depth-R.DEEP)*1.2));q.born=clock;q.w=w.id;q.on=true;
  }
  function hole(p,n,r=R.HOLE){const q=holes[bored++%holes.length];set(q.p,p);set(q.n,n);q.r=r;q.born=clock;q.on=true;}
  // On by v*dt along f, round every bend of the rock.
  const O=v3();
  function crawl(w,dt){
    const s=w.v*dt;if(s>1e-7){
      const k=ceil(s/.06);for(let i=0;i<k;i++){
        // Never on into rock that is too steep: it turns aside, no more than it must.
        for(let a=0;a<26;a++){
          set(Q,w.at);for(let j=0;j<3;j++)Q[j]+=w.f[j]*s/k;snap(Q,3,.05);normal(Q,O);if(O[1]>=R.LIMIT||O[1]>w.m[1]+1e-4||a===25)break;
          spin(w.f,w.m,(a%2?-1:1)*(a+1)*.12*(w.turn<0?-1:1));
        }
        // Wedged in a corner: it turns away.
        const far=dist(Q,w.at),most=s/k*1.5+.02;w.stuck=far<s/k*.4?w.stuck+1:0;for(let j=0;j<3;j++)w.at[j]+=(Q[j]-w.at[j])*(far>most?most/far:1);bend(w.f,w.m,O);set(w.m,O);if(w.stuck>10){w.stuck=0;spin(w.f,w.m,2);}}
      w.step+=s;while(w.step>=R.GAP){w.step-=R.GAP;lay(w);}
    }
    ease(w,1-exp(-s/.14-dt*1.5));under(w);
  }
  // The way out as others see it eases round the edges.
  function ease(w,k){for(let j=0;j<3;j++)w.n[j]+=(w.m[j]-w.n[j])*k;unit(w.n);}
  function under(w){for(let j=0;j<3;j++)w.head[j]=w.at[j]-w.n[j]*w.depth;mark(w);}
  // Turns towards D (a direction), at most W rad/s, and with no jerk.
  function steer(w,dt,W){
    if(!flat(D,w.m))return;const f=w.f,x=f[1]*D[2]-f[2]*D[1],y=f[2]*D[0]-f[0]*D[2],z=f[0]*D[1]-f[1]*D[0],a=atan2(x*w.m[0]+y*w.m[1]+z*w.m[2],dot(f,D));
    w.turn+=(max(-W,min(W,a*7))-w.turn)*(1-exp(-dt*12));spin(f,w.m,w.turn*dt);
  }
  // Three steps on; round an edge of the rock only the next.
  function ahead3(w){const i=w.road.along(w.node,3);return dot(nodes[i].n,w.m)<.3?w.road.along(w.node,1):i;}
  // Along the road to its goal; wind: how far it winds from side to side (rad). Metres still to go.
  function follow(w,dt,W,wind=0){
    const r=w.road;r.work();const i=nearest(w.at,w.m,1);if(i>=0)w.node=i;
    // Off the net (on rock that is too steep): back to it first.
    const astray=i<0&&w.node>=0;if(astray){const k=nearest(w.at,w.m,3);if(k>=0)w.node=k;}
    // Not towards where it cannot dig.
    for(let j=0;j<3;j++)Q[j]=w.at[j]+w.f[j]*.6;const edge=i<0||nearest(Q,w.m,1)<0;
    const to=w.node<0?null:r.goal<0||r.at(w.node)===Infinity||astray&&dist(nodes[w.node].p,w.at)>.25?nodes[w.node]:nodes[ahead3(w)];if(!to)return Infinity;
    for(let j=0;j<3;j++)D[j]=to.p[j]-w.at[j];
    if(wind&&!edge&&flat(D,w.m)){
      set(W3,D);spin(D,w.m,wind*(.75*sin(w.phase*1.15+w.id*2)+.45*sin(w.phase*.47+1.3*w.id)));
      for(let j=0;j<3;j++)Q[j]=w.at[j]+D[j]*.8;if(nearest(Q,w.m,1)<0)set(D,W3);
    }
    steer(w,dt,edge?W*2:W);return w.node<0||r.goal<0?Infinity:r.at(w.node);
  }
  const W3=v3();
  const pick=()=>main[min(main.length-1,rand()*main.length|0)];
  // Where to next: somewhere none has been for a while, and by and by nearer to you; from: away from there, some far metres.
  function wander(w,from,far=7,you=null){
    let b=-1,m=-Infinity;const draw=you&&!w.home&&dist(w.at,you)<60?min(8,w.t*.5):0;
    for(let i=0,n=0;i<400&&n<16;i++){
      const k=pick(),q=nodes[k],d=dist(q.p,w.at);if(w.home&&dist(q.p,w.home)>4)continue;n++;
      const s=from?-abs(dist(q.p,from)-far)-.15*d:min(70,clock-seen[k])+25*rand()-(d<(w.home?1.2:2.5)?40:0)-max(0,d-9)*2-(draw?draw*max(0,dist(q.p,you)-6):0);if(s>m){m=s;b=k;}
    }
    if(b<0)b=pick();w.road.ask(b,w.node);
  }

  // ---------- where to leap from ----------
  const chest=v3(),aim=v3(),view=v3(),E1=v3(),E2=v3(),E3=v3();
  // What you see: view, and to the right and up of it. seen: a place in your picture: [to the right, up, ahead], m.
  const side=v3(),high=v3(),G=v3();
  // (ahead: rad you will have turned by the time it is out, as you turn now.)
  let ahead=0,turning=0,yaw0=null;
  function looking(env){const y=(env.yaw||0)+ahead,p=env.pitch||0;view[0]=-sin(y)*cos(p);view[1]=sin(p);view[2]=-cos(y)*cos(p);side[0]=cos(y);side[2]=-sin(y);high[0]=sin(y)*sin(p);high[1]=cos(p);high[2]=cos(y)*sin(p);}
  function spot(env,x,y,z){x-=env.eye[0];y-=env.eye[1];z-=env.eye[2];G[0]=x*side[0]+z*side[2];G[1]=x*high[0]+y*high[1]+z*high[2];G[2]=x*view[0]+y*view[1]+z*view[2];return G;}
  // Nothing but air from your eye to it.
  function bare(env,x,y,z){const e=env.eye,a=x-e[0],b=y-e[1],c=z-e[2],l=hypot(a,b,c);for(let t=.12;t<l-.1;){const d=F(e[0]+a*t/l,e[1]+b*t/l,e[2]+c*t/l);if(d<.01)return false;t+=max(.06,d*.8);}return true;}
  // Do you see the rock swell at p, n: where it will do after s seconds, and nothing before it?
  const shows=(p,n,env,s)=>{const x=p[0]+n[0]*.3,y=p[1]+n[1]*.3,z=p[2]+n[2]*.3,g=spot(env,x,y,z);return R.within(g[0],g[1],g[2],s)&&(s>R.WAIT[1]||bare(env,x,y,z));};
  // Do you see it dig now? (Asked every s seconds.)
  const seenDig=(w,env,s)=>{const x=w.at[0]+w.n[0]*.15,y=w.at[1]+w.n[1]*.15,z=w.at[2]+w.n[2]*.15,g=spot(env,x,y,z);if(!R.within(g[0],g[1],g[2],R.WAIT[1])||!bare(env,x,y,z))return false;w.seen+=s;return true;};
  // The net's place on the rock you see at x, y in your picture (tangents), no further than far; -1: none.
  function glance(env,x,y,far){
    const e=env.eye,l=hypot(x,y,1);for(let j=0;j<3;j++)D[j]=(view[j]+side[j]*x+high[j]*y)/l;
    for(let t=.3;t<far;){const d=F(e[0]+D[0]*t,e[1]+D[1]*t,e[2]+D[2]*t);if(d<.03){for(let j=0;j<3;j++)Q[j]=e[j]+D[j]*t;return nearest(Q,null,1);}t+=max(.05,d*.8);}
    return -1;
  }
  // Where the head shall be at the end: past your chest, not through your eyes, on the side where you see its mouth to the end of
  // the time to strike. (a, n: from, o: out)
  // (lost: how much of that you will not see: 0..2.)
  let lost=0;const LATE=[(R.OPEN[0]+R.OPEN[1]*2)/3/R.LEAP,R.OPEN[1]/R.LEAP];
  function target(env,a,n,o,see=.4){
    R.chest(env,o);for(let j=0;j<3;j++)o[j]+=max(-.6,min(.6,(env.v?env.v[j]:0)*(j===1?0:.2)));
    for(let j=0;j<3;j++)E1[j]=o[j]-a[j];unit(E1);anyWay(E1,E2);let m=-Infinity;const X=o[0],Y=o[1],Z=o[2],b=R.bulge(a,n,o,E3);
    for(let i=0;i<32;i++){
      // (r: how far past it, q: how far short of it: both together well within a bite.)
      spin(E2,E1,PI/4);const r=i&8?.55:.36,q=i&16?.45:0,x=X+E2[0]*r-E1[0]*q,y=Y+E2[1]*r-E1[1]*q,z=Z+E2[2]*r-E1[2]*q;const off=hypot(x-env.eye[0],y-env.eye[1],z-env.eye[2]),rock=F(x,y,z);let hid=0,s=min(.7,off)-3*max(0,.5-off)+min(.3,rock)-3*max(0,.15-rock)-(y>Y+.1?.15:0)-(r+q)*.3;
      for(const u of LATE){const k=4*u*(1-u),g=spot(env,a[0]+(x-a[0])*u+b[0]*k,a[1]+(y-a[1])*u+b[1]*k,a[2]+(z-a[2])*u+b[2]*k),h=max(.05,g[2]);hid+=min(1,max(0,abs(g[0])/h-.9)+max(0,abs(g[1])/h-.5));}
      s-=see*hid;if(s>m){m=s;lost=hid;o[0]=x;o[1]=y;o[2]=z;}
    }
    return o;
  }
  // Can it leap at you from p, n, after s seconds without a place where you see it? loose: it found none for long (you hang on a thin
  // pillar): any rock in reach will do.
  let loose=false;
  function fits(p,n,env,s){
    const d=dist(p,env.at),h=env.hang,k=h?R.HANG:R.STAND;if(d<k[0]||d>(loose?R.STAND:k)[1])return false;
    if(h&&!loose&&(dot(n,h)<.4||p[1]<env.at[1]-.55))return false;
    if(F(p[0]+n[0]*.3,p[1]+n[1]*.3,p[2]+n[2]*.3)<.12||!shows(p,n,env,s))return false;
    return (flies(p,n,env,.08)||s>=R.WAIT[1]&&flies(p,n,env,.08,0))&&(s>=R.WAIT[1]||lost<=.3+1.7*max(0,(s-R.WAIT[0])/(R.WAIT[1]-R.WAIT[0])));
  }
  // Is the way of the leap free; at least this far off the rock.
  function flies(p,n,env,room,see){target(env,p,n,aim,see);R.bulge(p,n,aim,E1);for(let u=.05;u<1.01;u+=.05)if(f3(R.arc(p,E1,aim,min(1,u),E2))<min(room,u*.5))return false;return true;}
  const TRY=20,best=new Int32Array(TRY),score=new Float32Array(TRY);
  // The place to leap from, after s seconds without one; -1: none now.
  function choose(w,env,s=wait(w)){
    const c=env.at,near=env.hang?loose?[R.HANG[0],R.STAND[1]]:R.HANG:R.STAND,r=ceil(near[1]/C),l=((c[0]-B.x0)/C)|0,j=((c[1]-B.y0)/C)|0,k=((c[2]-B.z0)/C)|0;
    // Without a place for a while: rather one close to it, others than before, and it waits there until you look that way.
    const tired=.55+max(0,min(12,w.tried-4))*.12,salt=w.tried/4|0;let n=0;
    for(let y=max(0,j-r);y<=min(NY-1,j+r);y++)for(let z=max(0,k-r);z<=min(NZ-1,k+r);z++)for(let x=max(0,l-r);x<=min(NX-1,l+r);x++){
      const i=cell[(y*NZ+z)*NX+x];if(i<0||i===w.bad)continue;const q=nodes[i],d=dist(q.p,c);if(d<near[0]+.1||d>near[1]-.1)continue;
      const g=spot(env,q.p[0]+q.n[0]*.3,q.p[1]+q.n[1]*.3,q.p[2]+q.n[2]*.3),far=dist(q.p,w.at),u=atan2(g[0],g[2]),v=abs(atan2(g[1],hypot(g[0],g[2])));if(!R.within(g[0],g[1],g[2],s))continue;
      if(list.some(o=>o!==w&&o.spot>=0&&dist(nodes[o.spot].p,q.p)<1.6))continue;
      // (What is out of the picture's middle only as far as it must be. After long waiting: any, a few others each time.)
      const m=loose?rand()*9:min(8,far)*tired+(w.front?abs(u+turning*min(1.2,far/R.HUNT))*1.2+9*(max(0,abs(u)-R.SEE[0])+max(0,v-R.SEE[1])):0)+abs(d-(near[0]+near[1])/2)*.5+((i+salt*31)*7919%97)/97*1.4-(i===w.spot?1.5:0);
      if(n===TRY&&m>=score[n-1])continue;let a=n<TRY?n++:n-1;while(a>0&&score[a-1]>m){score[a]=score[a-1];best[a]=best[a-1];a--;}score[a]=m;best[a]=i;
    }
    for(let a=0;a<n;a++){const q=nodes[best[a]];if(fits(q.p,q.n,env,s))return best[a];}
    return -1;
  }
  // A place to go round you while it cannot leap: out: this far from c.
  function round(w,c,out){
    let b=-1,m=Infinity;const s=w.id%2?1:-1;
    // On round, the way it goes already.
    const x=w.at[0]-c[0],z=w.at[2]-c[2],a=atan2(x,z)+s*(.7+.5*rand());
    for(let i=0;i<200;i++){const k=pick(),q=nodes[k].p,d=abs(dist(q,c)-out)*1.5+(d2(q[0]-c[0]-sin(a)*out,q[2]-c[2]-cos(a)*out)+abs(q[1]-c[1])*.4)*.6+rand();if(d<m){m=d;b=k;}}
    w.road.ask(b,w.node);
  }
  const d2=(x,z)=>sqrt(x*x+z*z);
  // How long it has been without a place, as far as it cares.
  const wait=w=>w.front?w.none:Infinity;
  // While there is none it digs about where you see it, near you; if you see no rock, round you.
  function show(w,env){
    const near=env.hang?1.9:3;let b=-1,m=Infinity;for(let i=0;i<16;i++){const x=(rand()*2-1)*.95,y=(rand()*2-1)*.58,k=glance(env,x,y,R.LOST-3);if(k<0)continue;const q=nodes[k].p,d=dist(q,env.at);if(d<.6||d>R.LOST-4)continue;const s=abs(d-near)+hypot(x,y)+rand()*1.5+(dist(q,w.at)<(env.hang?.7:1.3)?4:0);if(s<m){m=s;b=k;}}
    w.shown=b>=0;if(b<0)round(w,env.at,3);else w.road.ask(b,w.node);
  }
  const free=w=>clock-ended>=R.ONE&&!list.some(o=>o!==w&&(o.st==='swell'||o.st==='leap'||o.st==='dive'&&(o.air||o.stun>0)));

  function dig(w,dt,env){
    const d=dist(w.at,env.at),fleeing=w.flee>0,off=w.rest>0||fleeing;
    w.flee=max(0,w.flee-dt);w.rest=max(0,w.rest-dt);w.calm=max(0,w.calm-dt);
    const v=off?R.HUNT*.92:R.DIG*(1+.12*sin(w.phase*.8));w.v+=(v-w.v)*(1-exp(-dt*(off?5:2.5)));w.phase+=w.v*dt;w.depth+=(R.DEEP-w.depth)*(1-exp(-dt*1.6));
    const left=follow(w,dt,off?5:2.6,off?.35:1);if(!w.road.busy&&(left<1||w.road.goal<0))wander(w,fleeing?w.fromShock:off?env.at:null,fleeing?12:7,env.at);
    crawl(w,dt);
    if((w.look-=dt)<=0){w.look=.25;seenDig(w,env,.25);if(w.node>=0){seen[w.node]=clock;for(let e=first[w.node];e<first[w.node+1];e++)seen[link[e]]=clock;}}
    if(off)return;
    const shot=env.noise!==undefined&&env.noise!==null&&env.noise<.15&&d<R.SHOT;
    w.keen=w.calm>0?0:w.keen+dt;
    if(shot||w.calm<=0&&(d<=(w.angry?R.LOST:min(R.LOST-2,R.NEAR+max(0,w.keen-R.KEEN)*R.SPREAD))||env.run&&d<=R.RUN)){
      go(w,'hunt');w.home=null;w.angry=true;w.spot=w.bad=-1;w.look=w.far=w.left=w.keen=w.ask=w.tried=w.idle=0;w.any=false;w.none=w.leaps?R.WAIT[0]:0;w.fresh=true;w.front=w.leaps===0||rand()>=R.ANY;say('notice',w);
    }
  }
  const lose=w=>{go(w,'dig');w.angry=false;w.calm=R.CALM;w.keen=0;w.spot=-1;w.look=0;wander(w,null);say('lose',w);};
  // chose: one has looked for a place in this step (one at a time: it is the costliest thing they do).
  let chose=false;
  // Time for a new place to go: it is there, or has none.
  const there=w=>w.fresh||!w.road.busy&&(w.road.goal<0||w.left<.9);
  function hunt(w,dt,env){
    const d=dist(w.at,env.at),b=env.bubble;
    // (While it waits for you to look at a place it could leap from, it is not far.)
    if(d<R.CLOSE||b||w.any&&w.spot<0)w.far=0;else w.far+=dt;
    if(d>R.LOST||w.far>R.TIRE){lose(w);return;}
    w.depth+=(R.DEEP-w.depth)*(1-exp(-dt*5));w.phase+=w.v*dt;w.look-=dt;
    if(b||!free(w)){
      if(w.spot>=0||there(w)){w.spot=-1;round(w,b?b.c:env.at,b?b.r+.9:4.2);}
      w.fresh=false;w.tried=0;
    }else if(w.look<=0&&!chose){
      chose=true;w.fresh=false;
      // Where it is by now will do, if you look that way; else on to the best place.
      w.look=.2;w.tried+=.2;loose=w.tried>9;const seen=seenDig(w,env,.2),ready=w.leaps>0||w.seen>=R.SEEN||w.none>=R.WAIT[0];let s=-1;if(w.tried>6)w.none+=.12;
      if(ready&&d<R.STAND[1]+.3){for(let j=0;j<3;j++)Q[j]=w.at[j]+w.f[j]*.3;s=nearest(Q,w.m,1);if(s>=0&&(s===w.bad||!fits(nodes[s].p,nodes[s].n,env,w.front?min(w.none,R.WAIT[1]):Infinity)))s=-1;}
      // (After long waiting it keeps to one it has found.)
      if(s<0&&loose&&w.spot>=0&&fits(nodes[w.spot].p,nodes[w.spot].n,env,wait(w)))s=w.spot;
      // (Is there any place at all? Asked now and then, in place of the search for a good one.)
      const ask=s<0&&w.none>0&&(w.ask-=.2)<=0;if(ask){w.ask=1;w.any=choose(w,env,Infinity)>=0;}else if(s<0)s=choose(w,env);
      if(s>=0){w.spot=s;w.road.ask(s,w.node);}
      else if(!ask||w.spot<0){
        // (On its way to where you see it the waiting has hardly begun; far below your ledge it soon has enough of it.)
        w.none+=seen?d>6?.5:.2:w.shown&&w.left>1&&w.tried<6?.04:.2;
        if(w.spot>=0||there(w)){w.spot=-1;show(w,env);}
      }
    }
    w.left=follow(w,dt,6.5,w.spot>=0&&w.left>3?.3:0);
    // It makes no way (it circles over an edge): another place, by another road.
    if(w.spot<0||w.left<w.best-.15){w.best=w.spot<0?Infinity:w.left;w.idle=0;}else if((w.idle+=dt)>2.5&&free(w)){w.bad=w.spot;w.spot=-1;w.idle=0;w.look=1;round(w,env.at,4.2);}
    let s=Infinity;if(w.spot>=0){s=dist(nodes[w.spot].p,w.at);if(s<1.1){for(let j=0;j<3;j++)D[j]=nodes[w.spot].p[j]-w.at[j];steer(w,dt,7);}}
    // Slower as it gets there, while it waits, and until it knows the way.
    w.v=min(w.v+((w.road.goal<0?R.DIG:w.any&&w.spot<0&&d<4?R.HUNT*.65:R.HUNT)-w.v)*(1-exp(-dt*4)),.5+s*3.2);crawl(w,dt);
    if(s<.2&&free(w)){
      loose=w.tried>9;
      // (Not before you have seen it: a little further first.)
      if(!w.leaps&&w.seen<R.SEEN&&w.none<R.WAIT[0]){w.spot=-1;w.look=.45;show(w,env);}
      else if(fits(w.at,w.m,env,wait(w)+.3)){go(w,'swell');w.k=0;w.sink=false;say('swell',w);}
      else{w.bad=w.spot;w.spot=-1;w.look=0;}
    }
  }
  function swell(w,dt,env){
    w.v*=exp(-dt*20);if(w.v>.02)crawl(w,dt);else w.v=0;
    if(!w.sink&&(env.bubble||dist(w.at,env.at)>6))w.sink=true;
    w.k=max(0,min(1,w.k+dt*(w.sink?-3:1/R.SWELL)));w.depth=R.DEEP*(1-R.soft(w.k));ease(w,1-exp(-dt*10));under(w);
    if(w.sink&&w.k<=0){go(w,'hunt');w.spot=-1;w.look=0;w.left=0;w.fresh=true;return;}
    if(w.sink||w.k<1-1e-9)return;
    const see=flies(w.at,w.m,env,.02)?.4:0;if(!see&&!flies(w.at,w.m,env,.02,0)){w.sink=true;w.bad=w.spot;return;}
    // Out of the rock.
    set(w.a,w.at);target(env,w.a,w.m,w.c,see);
    // (No further than it can fly.)
    const l=dist(w.a,w.c);if(l>5)for(let j=0;j<3;j++)w.c[j]=w.a[j]+(w.c[j]-w.a[j])*5/l;
    R.bulge(w.a,w.m,w.c,w.b);go(w,'leap');w.spot=-1;w.air=true;w.open=0;w.leaps++;w.said=false;w.hops=0;hole(w.a,w.m);say('leap',w);
  }
  // ---------- out of the rock ----------
  function fly(w,dt){
    // Its heading: where it goes.
    const l=hypot(w.vel[0],w.vel[1],w.vel[2]);w.v=l;if(l>.1)for(let j=0;j<3;j++)w.f[j]=w.vel[j]/l;
    normal(w.head,O);const k=1-exp(-dt*9);if(dot(O,w.n)>-.95){for(let j=0;j<3;j++)w.n[j]+=(O[j]-w.n[j])*k;unit(w.n);}
    set(w.at,w.head);mark(w);
  }
  // The bubble throws it off.
  function thrown(w,env){
    const b=env.bubble;if(!b)return false;const d=dist(w.head,b.c);if(d>b.r+.15)return false;
    for(let j=0;j<3;j++)N[j]=(w.head[j]-b.c[j])/(d||1);const k=dot(w.vel,N);if(k>=2)return false;
    for(let j=0;j<3;j++)w.vel[j]=(w.vel[j]-N[j]*k)*.5+N[j]*3.5;return true;
  }
  function leap(w,dt,env){
    const u=min(1,w.t/R.LEAP);R.arc(w.a,w.b,w.c,u,w.head);R.slope(w.a,w.b,w.c,u,w.vel);for(let j=0;j<3;j++)w.vel[j]/=R.LEAP;fly(w,dt);
    w.open=R.open(w.t);
    if(!w.said&&w.t>=R.OPEN[0]){w.said=true;say('open',w);}
    if(thrown(w,env)){ended=clock;go(w,'dive');w.k=0;say('miss',w);return;}
    if(w.t>.15&&f3(w.head)<.02){ended=clock;say('miss',w);go(w,'dive');w.k=0;return;}
    if(u<1)return;
    ended=clock;const near=dist(R.chest(env,chest),w.head)<=R.BITE;say(near?'bite':'miss',w,near?{amount:R.HURT}:undefined);go(w,'dive');w.k=0;
  }
  function dive(w,dt,env){
    w.open=max(0,w.open-dt/(w.stun>0?1e9:.08));
    if(w.stun>0){
      w.stun-=dt;w.open=.7;chain(w,dt,w.t<.5?.4:.12);set(w.head,w.chain[0].p);set(w.at,w.head);w.v=0;normal(w.head,O);for(let j=0;j<3;j++)w.n[j]+=(O[j]-w.n[j])*min(1,dt*8);unit(w.n);
      if(w.stun<=0){w.stun=0;unchain(w);normal(w.head,O);for(let j=0;j<3;j++)w.vel[j]=-O[j]*2.5;w.hops=9;}
      return;
    }
    if(w.air){
      w.vel[1]-=R.GRAVITY*dt;for(let j=0;j<3;j++)w.head[j]+=w.vel[j]*dt;thrown(w,env);fly(w,dt);const d=f3(w.head);
      if(w.head[1]<B.y0-1||w.t>6){leave(w,1);return;}
      if(d>.03)return;normal(w.head,O);const k=dot(w.vel,O);if(k>0&&d>-.05)return;
      set(Q,w.head);snap(Q,8,.1);const i=nearest(Q,O,1);
      // Where it cannot dig it knocks against the rock and falls on.
      if((i<0||O[1]<R.STEEP)&&w.hops<8){w.hops++;for(let j=0;j<3;j++){w.vel[j]-=O[j]*(k*1.35-.3);w.head[j]=Q[j]+O[j]*.05;}return;}
      if(i<0){leave(w,1);return;}
      w.air=false;w.node=i;set(w.at,Q);normal(w.at,w.m);set(w.f,w.vel);
      if(!flat(w.f,w.m)||hypot(w.vel[0]-w.m[0]*k,w.vel[1]-w.m[1]*k,w.vel[2]-w.m[2]*k)<.4){for(let j=0;j<3;j++)w.f[j]=w.at[j]-env.at[j];if(!flat(w.f,w.m))anyWay(w.m,w.f);}
      w.v=min(5,max(3.4,w.v));w.depth=0;w.into=0;w.step=0;w.turn=0;w.road.clear();wander(w,env.at);hole(w.at,w.m,R.HOLE*.9);w.rest=R.REST[0]+(R.REST[1]-R.REST[0])*rand();say('dive',w);return;
    }
    w.rest=max(0,w.rest-dt);w.v+=(R.HUNT-w.v)*(1-exp(-dt*2));w.into+=w.v*dt;w.depth=(R.DEEP+.05)*R.soft(w.into/.55);w.phase+=w.v*dt;follow(w,dt,5);crawl(w,dt);w.k=min(1,w.into/w.len);
    if(w.k>=1){go(w,'dig');w.open=0;w.look=0;w.calm=0;}
  }
  // ---------- limp: dead or stunned ----------
  function limp(w,keep){
    const s=headAlong(w),L=w.len/(CHAIN-1);hint=w.end;const c=w.chain;
    for(let i=0;i<CHAIN;i++){const q=c[i];wayAt(w,s-L*i,q.p);set(q.q,q.p);q.held=f3(q.p)<.02?s-L*i:-1;}
    // Some of its speed stays, along itself; the head is thrown back.
    for(let i=0;i<CHAIN;i++){const q=c[i],a=c[max(0,i-1)].p,b=c[min(CHAIN-1,i+1)].p,l=dist(a,b)||1,v=min(5,w.v)*(i<3?-.1:keep)/120;if(q.held<0)for(let j=0;j<3;j++)q.q[j]=q.p[j]-(a[j]-b[j])/l*v;}
    w.reach=s;w.lag=0;
  }
  // dt: its own step is 1/120 s; wild: 0..1 how much it writhes.
  function chain(w,dt,wild){
    w.lag+=dt;for(let g=0;w.lag>=1/120-1e-9&&g<6;g++){w.lag-=1/120;link1(w,1/120,wild);}
  }
  function link1(w,h,wild){
    const c=w.chain,L=w.len/(CHAIN-1),r=w.r*.9,t=clock;
    // What is still in the rock is drawn out of the hole by the weight of the rest.
    const g0=c.findIndex(q=>q.held>=0),pull=g0<0?0:g0?max(0,min(4*h,dist(c[g0-1].p,c[g0].p)-L)):2*h;
    for(let i=0;i<CHAIN;i++){
      const q=c[i],p=q.p;
      if(q.held>=0){q.held+=pull;hint=w.end;wayAt(w,min(q.held,w.reach),p);set(q.q,p);if(f3(p)>r*.5||q.held>=w.reach)q.held=-1;continue;}
      const a=c[max(0,i-1)].p,b=c[min(CHAIN-1,i+1)].p,x=a[2]-b[2],z=b[0]-a[0],l=hypot(x,z)||1,s=sin(t*21+i*.7)*62*wild,u=max(0,sin(t*15+i*1.25+1))*34*wild;
      const m=.995,dx=(p[0]-q.q[0])*m+x/l*s*h*h,dy=(p[1]-q.q[1])*m+(u-14)*h*h,dz=(p[2]-q.q[2])*m+z/l*s*h*h,v=hypot(dx,dy,dz),k=v>.07?.07/v:1;
      set(q.q,p);p[0]+=dx*k;p[1]+=dy*k;p[2]+=dz*k;
    }
    for(let g=0;g<5;g++){
      for(let i=0;i<CHAIN-1;i++)join(c[i],c[i+1],L,1);
      // It curls a little, and does not fold sharply.
      for(let i=0;i<CHAIN-2;i++)if(dist(c[i].p,c[i+2].p)<L*1.72)join(c[i],c[i+2],L*1.72,.6);
      for(let i=0;i<CHAIN-3;i++){const a=c[i],b=c[i+3],d=dist(a.p,b.p);if(w.st==='dead'&&d>L*2.6)join(a,b,L*2.6,.05);}
    }
    for(let i=0;i<CHAIN;i++){
      const q=c[i],p=q.p;if(q.held>=0)continue;const d=f3(p);if(d>=r)continue;
      const g=max(.5,normal(p,N,.08)),k=min(.05,(r-d)/g);for(let j=0;j<3;j++)p[j]+=N[j]*k;
      const m=N[1]>.35?.72:.97;for(let j=0;j<3;j++)q.q[j]+=N[j]*k*.8+(p[j]-q.q[j]-N[j]*k*.8)*(1-m);
    }
  }
  function join(a,b,L,k){
    const p=a.p,q=b.p,x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],d=hypot(x,y,z)||1e-6,A=a.held>=0?0:1,E=b.held>=0?0:1;if(!(A+E))return;
    const s=(d-L)/d*k/(A+E);p[0]+=x*s*A;p[1]+=y*s*A;p[2]+=z*s*A;q[0]-=x*s*E;q[1]-=y*s*E;q[2]-=z*s*E;
  }
  // Up again: the way is now as it lies.
  function unchain(w){w.end=0;for(let i=CHAIN-1;i>=0;i--){set(w.head,w.chain[i].p);mark(w);}set(w.head,w.chain[0].p);w.air=true;}
  function die(w){
    limp(w,.3);w.stun=0;w.spot=-1;w.air=false;ended=clock;go(w,'dead');w.k=0;say('die',w);
  }
  // It bursts along all of its body that is out of the rock.
  function burst(w){
    const l=spine(w,7,Array.from({length:7},v3)).filter(p=>f3(p)>-.05);say('burst',w,{line:l.length?l:[w.at.map((v,i)=>v+w.n[i]*.2)],kind:w.kind});
  }
  function leave(w,back=R.AGAIN){go(w,'gone');w.back=back;w.k=0;w.open=0;w.v=0;w.stun=0;w.spot=-1;w.air=false;say('gone',w);}
  const from=(cfg.spots||[]).map(q=>Array.isArray(q)?q.slice(0,3):[q.x,q.y,q.z]).map(q=>snap(q.slice(),12,.2)).filter(p=>nearest(p,null,1)>=0);
  // A new one, out of the rock (or at place): of a wall some way off, where you see it, if there is one.
  function come(w,place,env){
    let p=place;
    if(!p){
      let m=-Infinity;const e=env||SAFE;looking(e);
      const see=q=>{
        normal(q,O);const d=dist(q,e.at),g=spot(e,q[0]+O[0]*.2,q[1]+O[1]*.2,q[2]+O[2]*.2);
        const s=rand()*3-5*max(0,R.COME[0]-d)-2*max(0,d-R.COME[1])-(list.some(o=>o!==w&&o.st!=='gone'&&dist(o.at,q)<2.5)?9:0)+(abs(O[1])<.5?4:0)+(R.within(g[0],g[1],g[2],0)&&bare(e,q[0]+O[0]*.2,q[1]+O[1]*.2,q[2]+O[2]*.2)?8:0);
        if(s>m){m=s;p=q;}
      };
      for(const q of from)see(q);for(let i=0;i<30;i++){see(nodes[pick()].p);const k=glance(e,(rand()*2-1)*.6,(rand()*2-1)*.4,R.COME[1]+3);if(k>=0)see(nodes[k].p);}
    }
    const K=lastKind=R.kind(lastKind,rand);
    Object.assign(w,{kind:K,...R.BODY[K],st:'dig',t:0,v:.3,k:0,open:0,depth:1.1,turn:0,step:0,spot:-1,bad:-1,front:true,look:0,far:0,left:0,calm:place?R.CALM:R.SHOW,keen:0,seen:0,rest:0,flee:0,phase:rand()*20,back:Infinity,stun:0,shockIn:-1,sink:false,none:0,home:null,leaps:0,angry:!place,air:false,hops:0,into:0,end:0});
    set(w.at,p);snap(w.at,8,.1);normal(w.at,w.m);set(w.n,w.m);anyWay(w.m,w.f);spin(w.f,w.m,PI/2*(rand()<.5?1:-1)+rand()-.5);w.node=nearest(w.at,w.m,2);w.road.clear();
    // Its body lies in the rock behind it.
    for(let i=20;i>=0;i--){for(let j=0;j<3;j++)w.head[j]=w.at[j]-w.m[j]*w.depth-w.f[j]*i*.14;mark(w);}
    say('come',w);return w;
  }

  const SAFE={at:[0,-1e4,0],eye:[0,-1e4,0],yaw:0,pitch:0,v:[0,0,0],y:-1e4,hang:null,run:false,noise:99,bubble:null};let lastEnv=SAFE;
  function step(dt,env){
    clock+=dt;
    if(yaw0!==null){let a=(env.yaw||0)-yaw0;a-=2*PI*Math.round(a/2/PI);turning+=(a/dt-turning)*(1-exp(-dt*2.5));}yaw0=env.yaw||0;ahead=max(-.45,min(.45,turning*.6));looking(env);chose=false;
    for(const w of list){
      w.t+=dt;
      if(w.shockIn>=0&&(w.shockIn-=dt)<0)struck(w);
      if(w.st==='dig')dig(w,dt,env);else if(w.st==='hunt')hunt(w,dt,env);else if(w.st==='swell')swell(w,dt,env);else if(w.st==='leap')leap(w,dt,env);else if(w.st==='dive')dive(w,dt,env);
      else if(w.st==='dead'){w.open=max(.25,w.open-dt/.6);chain(w,dt,max(0,1-w.t/1.1)**.7);set(w.head,w.chain[0].p);set(w.at,w.head);w.v=0;w.k=min(1,w.t/R.DIE);if(w.t>=R.DIE){burst(w);leave(w);}}
      else if(w.back!==Infinity&&(w.back-=dt)<=0)come(w,null,env);
    }
  }
  let swept=0;
  function update(dt,env){
    lastEnv=env;for(let g=0;dt>1e-9&&g<12;g++){const s=min(dt,1/60);step(s,env);dt-=s;}
    // What is too old is gone.
    for(let i=0;i<40;i++){const q=trail[swept++%trail.length];if(q.on&&clock-q.born>R.TRAIL)q.on=false;}
    for(const q of holes)if(q.on&&clock-q.born>R.TRAIL)q.on=false;
  }
  // The burst at c: those out are stunned as its front reaches them, those in the rock flee.
  function shock(c){
    c=c.slice?c.slice():[c.x,c.y,c.z];let n=0;const reach=d=>typeof crystalRules!=='undefined'&&crystalRules.shockReach?crystalRules.shockReach(d):d<8?d*.04:null;
    for(const w of list){if(w.st==='gone'||w.st==='dead')continue;const t=reach(dist(w.at,c));if(t===null)continue;w.shockIn=max(0,t);w.fromShock=c;n++;}
    return n;
  }
  function struck(w){
    w.shockIn=-1;
    if(isOut(w)&&w.air){limp(w,.25);if(w.st==='leap')ended=clock;go(w,'dive');w.k=0;w.stun=R.STUN;return;}
    if(w.st==='dig'||w.st==='hunt'||w.st==='swell'){if(w.st!=='dig')go(w,'dig');w.k=0;w.spot=-1;w.flee=R.FLEE;w.calm=2;wander(w,w.fromShock,12);}
  }

  // ---------- hits ----------
  const S=Array.from({length:16},v3),Z=v3();
  // The first body out of the rock along the ray from o along d (unit): {dist, foe, nx,ny,nz}. (A little generous.)
  function rayHit(o,d){
    let b=null;
    for(const w of list){
      if(!isOut(w))continue;const r=w.r+R.WIDE,n=S.length;spine(w,n,S);
      for(let i=0;i<n-1;i++){
        const p=S[i],q=S[i+1];if(f3(p)<-.03&&f3(q)<-.03)continue;
        // The nearest approach of the ray and this part of its body.
        const ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],wx=o[0]-p[0],wy=o[1]-p[1],wz=o[2]-p[2],B=ux*d[0]+uy*d[1]+uz*d[2],A=ux*ux+uy*uy+uz*uz,E=wx*d[0]+wy*d[1]+wz*d[2],G=ux*wx+uy*wy+uz*wz,k=A-B*B;
        let s=k>1e-9?(G-B*E)/k:0;s=s<0?0:s>1?1:s;const t=s*B-E;if(t<0)continue;
        const x=o[0]+d[0]*t-p[0]-ux*s,y=o[1]+d[1]*t-p[1]-uy*s,z=o[2]+d[2]*t-p[2]-uz*s,m=x*x+y*y+z*z;if(m>r*r)continue;
        const e=max(0,t-sqrt(r*r-m));if(b&&e>=b.dist)continue;
        set(Z,[o[0]+d[0]*e-p[0]-ux*s,o[1]+d[1]*e-p[1]-uy*s,o[2]+d[2]*e-p[2]-uz*s]);unit(Z);b={dist:e,foe:w,nx:Z[0],ny:Z[1],nz:Z[2]};
      }
    }
    return b;
  }
  // Out of the rock any hit kills it.
  function strike(h){
    const w=h&&h.foe;if(!w||!isOut(w))return null;
    die(w);return 'kill';
  }
  // A bomb went off at {x,y,z}: it kills those near it, in the rock too: thrown out of it, dead. How many.
  function blast(at){
    let n=0;for(const w of list){
      if(w.st==='gone'||w.st==='dead'||!bombRules.kills(at,w.at))continue;n++;
      if(!isOut(w)){
        hole(w.at,w.m);say('leap',w);
        for(let i=0;i<9;i++){for(let j=0;j<3;j++)w.head[j]=w.at[j]+w.m[j]*(i*.16-.1);if(i&&f3(w.head)<.02)break;mark(w);}
        set(w.at,w.head);w.v=4;
      }
      die(w);
    }
    return n;
  }
  // One more at once; null: there are three.
  function call(){const w=list.find(w=>w.st==='gone');return w?come(w,null,lastEnv):null;}
  function reset(){
    for(const w of list){go(w,'gone');w.back=Infinity;w.k=w.open=w.v=w.stun=0;w.air=false;w.spot=-1;w.shockIn=-1;}
    for(const q of trail)q.on=false;for(const q of holes)q.on=false;laid=bored=0;clock=0;ended=-9;seen.fill(-60);lastEnv=SAFE;
    // It has been digging for a while already: there is a trail to see.
    const w=come(list[0],from[0]||null,null);w.depth=R.DEEP;w.home=w.at.slice();for(let i=0;i<720;i++)step(1/120,SAFE);w.calm=R.CALM;w.keen=0;events.length=0;
  }
  // (Once at load, so that the first hunt costs no more than any other.)
  for(let i=0;i<12;i++){const q=nodes[pick()],at=q.p.map((v,j)=>v+q.n[j]),e={...SAFE,at,eye:[at[0],at[1]+.7,at[2]],yaw:i,hang:i%2?q.n:null};looking(e);choose(list[0],e,i%3?Infinity:0);show(list[0],e);}
  reset();
  return {list,events,trail,holes,update,spine,rayHit,strike,blast,call,reset,shock,nodes,main,normal,snap,fits:(p,n,env,s=Infinity)=>{ahead=0;loose=false;looking(env);return fits(p,n,env,s);},
    get time(){return clock;},get laid(){return laid;},get bored(){return bored;}};
}
