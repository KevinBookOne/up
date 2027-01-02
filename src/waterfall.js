'use strict';
// HIS WATERFALL: the rain he has gathered runs out of a crack in him and down his rock, a band as wide as a gate. In it one is pressed down: a firm pick holds, but nobody climbs up in it, only slowly aside. As he puts his foot down it stops: then one can cross, and sees what is behind it.
// fallRules: its numbers, his moves in it (tap), its course over the rock (course), what it does to a body (pure, Node-tested). waterfall(level, list, o): hangs them into a level, before its play begins and after all else that sticks in him (as giantFoes, veteran-foes.js). fallPlay: in the game. How it looks and sounds: waterfall-look.js, waterfall-sound.js; its test room: waterfall-room.js.
//   list: plain numbers (fallRules.NUMBERS: least, most, first): {u, v: the middle of its crack, in the wall's own numbers (aside, up); wide, long (m); strong: how much water; stop: so long it stays away once his foot is down (s); tilt: how the crack leans (degrees); hollow: the floor of the hollow behind it, so far under the crack (m; 0: none); wall: its id, if it is not the first one}.
//   o.place(q, u, v) -> [x, y, z] in his part's metres on the face, o.out(q, u, v) -> its way out: for a wall that journey-rock.js does not know; o.taught: how often each hint is said (3).
// level.falls: {set(list): another list, at once (the level editor), fits(entry) -> '' or why it cannot be there, water}.
const fallRules=(()=>{
  const {min,max,hypot,abs,sin,cos,exp,sqrt,floor,ceil,round,PI,atan2}=Math;
  const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),unit=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,x)=>{const k=max(0,min(1,(x-a)/(b-a)));return k*k*(3-2*k);};
  const NUMBERS={wide:[1.6,6,3.4],long:[6,45,24],strong:[.5,1.5,1],stop:[1,6,2.2],tilt:[-25,25,9],hollow:[0,30,0],costs:[20,120,85]},own=e=>{const o={};for(const k in NUMBERS){const [a,b,f]=NUMBERS[k],v=+(e[k]??f);o[k]=max(a,min(b,v===v?v:f));}if(o.hollow&&(o.hollow<4.5||o.hollow>o.long-1||o.wide<2.4))o.hollow=0;return o;};
  // The water: G: its weight (m/s2), AIR, ROCK: how fast it gets in the air and down his rock (m/s); OUT: how it leaves the crack (out, down: m/s); THICK: so far its middle is from the rock (m); PULL: it clings: so it is drawn back to the rock, within NEAR m (m/s2). RUNS: how fast it runs over a ledge (m/s); FLAT: on ground so broad it runs out (m).
  const G=13,AIR=11.5,ROCK=6.2,OUT=[1.15,.35],THICK=.07,PULL=2.4,NEAR=1.15,MOST=10,RUNS=1.05,FLAT=2.0;
  // THE CLOCK OF THE WATER (tau): it goes as fast as the water goes down him. He goes down under it: the water hangs in the air, and its clock stands nearly still; he goes up into it: it runs. HEAVY: how much of his pull (m/s2) makes 1 of it in a second, CALM: how soon it runs evenly again (1/s).
  const HEAVY=7.2,CALM=2.2,SLOW=-.12,QUICK=2.1;
  // Shut: over so long the last of it leaves the crack; open: over so long the first (s of its clock). WRAP: its clock begins anew (what is drawn repeats after that).
  const SHUTS=.34,OPENS=.26,WRAP=1024;
  // TORN: what is out as he goes down leaves the rock everywhere at once and falls apart into rain: from .. to so long after he has begun (s).
  const TORN=[.20,.95];
  // When does the crack give water: cuts: [[shut, open] ..] by its clock. -> 0..1 for the water that came out at T.
  const gives=(cuts,T)=>{let k=1;for(const [a,b] of cuts)k*=1-ease(a,a+SHUTS,T)*(1-ease(b,b+OPENS,T));return k;};
  // step(dt, him): him: {pull: what acts on you, up is more than 0 (m/s2), down: the DOWN that is on, or null}. -> .dry: s until it opens again (0: it runs).
  function tap(stop=NUMBERS.stop[2]){
    const S={tau:100,r:1,cuts:[],shut:false,left:0,had:null,loose:0,since:9,torn:0,at:-1e6};
    S.step=(dt,him)=>{
      S.r=max(SLOW,min(QUICK,S.r+dt*(-(him.pull||0)/HEAVY+(1-S.r)*CALM)));S.tau+=dt*S.r;
      // (Thrown up in the cracks of him, it does not come out, and what is out leaves the rock.)
      if(him.down&&him.down!==S.had){S.had=him.down;if(!S.shut){S.shut=true;S.since=0;S.at=S.tau;S.cuts.push([S.tau,1e9]);while(S.cuts.length>2)S.cuts.shift();}}
      if(S.shut){if(him.down)S.left=stop;else if((S.left-=dt)<=0){S.shut=false;S.left=0;S.cuts[S.cuts.length-1][1]=S.tau;}}
      S.since+=dt;S.torn=ease(TORN[0],TORN[1],S.since);
      const l=max(0,min(1,(.75-S.r)/.6));S.loose+=(l-S.loose)*(1-exp(-dt*(l>S.loose?9:2.6)));
      if(S.tau>WRAP){S.tau-=WRAP;S.at-=WRAP;for(const c of S.cuts){c[0]-=WRAP;if(c[1]<1e8)c[1]-=WRAP;}}
    };
    S.gives=T=>gives(S.cuts,T)*(T<S.at+.1?1-S.torn:1);return S;
  }

  // ---------- its course ----------
  // Each strand of it is one drop that is followed: it flies, strikes the rock, slides on it as fast as rock lets water go, breaks on a ledge, runs over its edge, flies on.
  // o: {F(x,y,z): metres to the rock, FAR, own, made([x,y,z]): is his rock made there (else it waits: his parts are made as one comes near), at(x): [x,y,z] on the face, x m aside of the crack's middle, on its edge; out(x): the way out there}. next(): follows one more of them; .ready when all are done; .wait: his rock is not made there yet.
  // STRANDS: one each so many metres; ROW: the net has a row each so many metres of way; BACK: it comes from so deep in the crack.
  const STRAND=.15,ROW=.30,BACK=.75,TALL=.25;
  function course(o){
    const {F,own:q}=o,FAR=o.FAR??1e3,N=max(9,round(q.wide/STRAND)+1),C={N,own:q,lines:[],hits:[],ready:false,none:false,wait:false,rows:0,P:null,A:null,B:null,O:null};let top=0,g=[0,0,0];
    const grad=p=>{const e=.07;g=unit([F(p[0]+e,p[1],p[2])-F(p[0]-e,p[1],p[2]),F(p[0],p[1]+e,p[2])-F(p[0],p[1]-e,p[2]),F(p[0],p[1],p[2]+e)-F(p[0],p[1],p[2]-e)]);return g;};
    // (Its two edges carry less water: they are slower, and end sooner.)
    function follow(i){
      const x=-q.wide/2+q.wide*i/(N-1),n=o.out(x),a=o.at(x),mid=1-(2*x/q.wide)**2,b=o.at(x+.5),t=(b[2]-a[2])*n[0]-(b[0]-a[0])*n[2]<0?-1:1/* (some walls count to the left, some to the right) */,side=[-n[2]*t,0,n[0]*t],L={x,n,side,p:[],age:[],free:[],foam:[],v:[],on:[]};let p=add(a,n,.05),v=[n[0]*(OUT[0]*(.72+.28*mid)),-OUT[1],n[2]*(OUT[0]*(.72+.28*mid))];
      let d=F(...p);if(d>=FAR*.99||o.made&&!o.made([a[0],a[1]-q.long*.5,a[2]]))return null;for(let k=0;k<30&&d<THICK*.6;k++){p=add(p,n,.05);d=F(...p);}
      const p0=p,end=a[1]-q.long*(1-.10*(1-mid));let free=0,foam=0,been=.2,last=-9,flat=0;const dt=1/120;
      for(let t=0,s=0;t<MOST;t+=dt,s++){
        if(s%2===0){L.p.push(p);L.age.push(t);L.free.push(free);L.foam.push(foam);L.v.push(len(v));L.on.push(been);}
        d=F(...p);if(d>=FAR*.99&&o.made&&!o.made([a[0],p[1],a[2]]))return null;const w=len(v),on=d<THICK*1.6,K=G/(on?ROCK*ROCK:AIR*AIR);
        v[1]-=G*dt;for(let j=0;j<3;j++)v[j]-=v[j]*w*K*dt;
        if(d<NEAR){grad(p);
          if(!on)for(let j=0;j<3;j++)v[j]-=g[j]*PULL*dt;
          if(d<THICK){
            const c=dot(v,g);p=add(p,g,(THICK-d)*.6);
            if(c<0){
              v=add(v,g,-c);const hard=-c;
              // (It breaks: most of its way out goes into spray.)
              {const w=v[0]*n[0]+v[2]*n[2],k=w>RUNS?(w-RUNS)*.9:0;v[0]-=n[0]*k;v[2]-=n[2]*k;}
              if(hard>1.3&&t-last>.10){last=t;L.hit=p.slice();C.hits.push({p:p.slice(),n:g.slice(),out:n,side,power:hard,age:t,x,v:v.slice(),flat:g[1]});foam=min(1,foam+.10+hard*.075);}
              // (What strikes a ledge runs off it to all sides, most of it over its edge.)
              const h=hypot(g[0],g[2]),ox=n[0]+(h>.05?g[0]/h*.7:0)+side[0]*x/q.wide*.5,oz=n[2]+(h>.05?g[2]/h*.7:0)+side[2]*x/q.wide*.5,l=hypot(ox,oz)||1,k=min(RUNS,hard*.12)*ease(.25,.8,g[1]);v[0]+=ox/l*k;v[2]+=oz/l*k;}
            if(g[1]>.6){const h=hypot(v[0],v[2]),k=(h<RUNS?4.5:-9)*dt;v[0]+=n[0]*k;v[2]+=n[2]*k;foam=min(1,foam+dt*.9);}
          }}
        // (It keeps its place in the band: bumps lead it aside, but never across its neighbour.)
        {const c=v[0]*side[0]+v[2]*side[2],r=sub(p,p0),e=dot(r,side),k=c*(1-exp(-dt*3.2))+e*3.4*dt;v[0]-=side[0]*k;v[2]-=side[2]*k;}
        free=on?0:free+dt;been=on?min(1,been+dt*9):max(0,been-dt*7);foam=max(0,min(1,foam+dt*(on?-.05+.10*w/ROCK:.34)));
        p=add(p,v,dt);flat=on&&g[1]>.6?flat+hypot(v[0],v[2])*dt:max(0,flat-dt*4);/* (A ledge high up it runs over, and falls on; lower down it stays there.) */const most=p[1]>end+9?FLAT*2.2:FLAT;if(p[1]<end||flat>most){L.pool=flat>most;break;}
      }
      return L;
    }
    // The net: rows by the way that each strand has gone, evened out between neighbours, never in the rock.
    function weave(){
      const R=max(...C.lines.map(l=>{let s=0;l.s=[0];for(let i=1;i<l.p.length;i++)l.s.push(s+=len(sub(l.p[i],l.p[i-1])));return s;})),B=3,M=C.rows=B+ceil(R/ROW)+1,n=M*N,P=C.P=new Float32Array(n*3),A=C.A=new Float32Array(n*4),E=C.B=new Float32Array(n*4),O=C.O=new Float32Array(n*3);C.back=B;
      for(let i=0;i<N;i++){const l=C.lines[i],long=l.s[l.s.length-1];let k=0;for(let j=0;j<M;j++){
        const m=j*N+i,s=(j-B)*ROW;let p,age,free=0,foam=0,v,on=1;
        if(s<0){const w=(j-B)/B;/* in the crack */p=add(add(l.p[0],l.n,w*BACK),[0,1,0],-w*.10);age=w*BACK/OUT[0];v=OUT[0];}
        else{const e=min(s,long);while(k<l.s.length-2&&l.s[k+1]<e)k++;const f=max(0,min(1,(e-l.s[k])/(l.s[k+1]-l.s[k]||1)));p=l.p[k].map((q,c)=>mix(q,l.p[k+1][c],f));[age,free,foam,v,on]=['age','free','foam','v','on'].map(c=>mix(l[c][k],l[c][k+1],f));if(s>long){p[1]-=s-long;age+=(s-long)/max(2,v);}}
        P.set(p,m*3);A.set([l.x,age,free,foam],m*4);E.set([0,v,s>long-1.2?max(0,(long-s)/1.2):1,on],m*4);O.set(l.n,m*3);}}
      for(let r=0;r<3;r++){const Q=P.slice(),a=A.slice();for(let j=0;j<M;j++)for(let i=0;i<N;i++){const m=j*N+i,u=j*N+max(0,i-1),w=j*N+min(N-1,i+1);for(let c=0;c<3;c++)P[m*3+c]=Q[m*3+c]*.5+(Q[u*3+c]+Q[w*3+c])*.25;for(let c=0;c<4;c++)A[m*4+c]=a[m*4+c]*.5+(a[u*4+c]+a[w*4+c])*.25;}}
      for(let j=B;j<M;j++)for(let i=0;i<N;i++){const m=(j*N+i)*3;for(let r=0;r<3;r++){const p=[P[m],P[m+1],P[m+2]],d=F(...p);if(d>=THICK*.8)break;const n=grad(p);for(let c=0;c<3;c++)P[m+c]+=n[c]*(THICK*.85-d);}}
      // (How far a place of the band is from its nearer edge (m); where neighbours are torn apart, less of it.)
      for(let j=0;j<M;j++)for(let i=0;i<N;i++){const m=j*N+i;E[m*4]=q.wide/2-abs(A[m*4]);const w=i<N-1?m+1:m-1,d=hypot(P[m*3]-P[w*3],P[m*3+1]-P[w*3+1],P[m*3+2]-P[w*3+2]);E[m*4+2]*=1-ease(.45,1.1,d);}
      // By height, for whoever is in it: where each strand is there, and how old.
      top=max(...C.lines.map(l=>l.p[0][1]));const low=min(...C.lines.map(l=>l.p[l.p.length-1][1])),H=C.tall=ceil((top-low)/TALL)+1,T=C.T=new Float32Array(H*N*4);C.top=top;C.low=low;
      for(let i=0;i<N;i++){let j=0;for(let h=0;h<H;h++){const y=top-h*TALL;while(j<M-2&&P[((j+1)*N+i)*3+1]>y)j++;const a=(j*N+i)*3,b=a+N*3,f=max(0,min(1,(P[a+1]-y)/(P[a+1]-P[b+1]||1)));T.set([mix(P[a],P[b],f),mix(P[a+2],P[b+2],f),mix(A[a/3*4+1],A[b/3*4+1],f),i],(h*N+i)*4);}}
      C.woven=true;C.row=0;lay();
    }
    // THE WET ROCK under it and beside it: a net of its own, let down onto the rock from before it: a row each DOWN metres, a place each ASIDE; so far (EDGE) beyond the band. Where a ledge stands out, the rows lie on its edge. Q: [aside, height, is it wet there (0..1), 0].
    const DOWN=.26,ASIDE=.27,EDGE=1.25,COLS=C.cols=ceil((q.wide+EDGE*2)/ASIDE)+1,COME=2.8;let base=null;
    function lay(){const foot=C.lines.filter(l=>l.pool),end=foot.length>2?min(...foot.map(l=>l.hit[1]))+.05:C.low+.3,ROWS=max(2,ceil((top+.15-end)/DOWN)+1);C.skin={cols:COLS,rows:ROWS,end,P:new Float32Array(ROWS*COLS*3),N:new Float32Array(ROWS*COLS*3),Q:new Float32Array(ROWS*COLS*4),W:new Float32Array(ROWS*COLS)};base=Array.from({length:COLS},(_,c)=>{const x=-q.wide/2-EDGE+c*ASIDE;return {x,p:o.at(x),n:o.out(x)};});}
    const down=(b,w,y)=>[b.p[0]+b.n[0]*w,y,b.p[2]+b.n[2]*w];
    function wet(j){const k=C.skin,y=top+.15-j*DOWN;for(let c=0;c<COLS;c++){const b=base[c],m=j*COLS+c;let w=COME,d=1;for(let i=0;i<60&&w>-2.2;i++){d=F(...down(b,w,y));if(d<.004)break;w-=max(.006,min(.6,d*.85));}k.W[m]=w;k.Q.set([b.x,y,w>-1.1&&w<COME-.05?1:0,0],m*4);k.P.set(down(b,w,y),m*3);}
      // (A ledge between this row and the one over it: both to its edge.)
      if(j)for(let c=0;c<COLS;c++){const m=j*COLS+c,u=m-COLS,w0=k.W[u],w1=k.W[m];if(w1-w0<.22)continue;const b=base[c],e=mix(w0,w1,.5);let a=y+DOWN,z=y;for(let i=0;i<7;i++){const h=(a+z)/2;if(F(...down(b,e,h))>.004)a=h;else z=h;}k.P[u*3+1]=a+.012;k.P[m*3+1]=z+.012;}
      const r=j-1;if(r>=0)dress(r);if(j===k.rows-1)dress(j);}
    function dress(j){const k=C.skin;for(let c=0;c<COLS;c++){const m=(j*COLS+c)*3,p=[k.P[m],k.P[m+1],k.P[m+2]],n=grad(p);k.P.set(add(p,n,.022+max(0,-F(...p))),m);k.N.set(n,m);}}
    // (Where it ends it fades: never a hard edge.)
    function soften(){const k=C.skin,q=k.Q,R=k.rows;for(let r=0;r<5;r++){const a=q.slice();for(let j=0;j<R;j++)for(let i=0;i<COLS;i++){const m=(j*COLS+i)*4+2;let s=0,l=1;for(const [y,x] of [[-1,0],[1,0],[0,-1],[0,1]]){const v=j+y<0||j+y>=R||i+x<0||i+x>=COLS?a[m]:a[m+(y*COLS+x)*4];s+=v;l=min(l,v);}q[m]=r<1?min(a[m],l):min(a[m],a[m]*.3+s*.175);}}}
    // THE POOL at its foot, where the ground is so broad that it runs out: white water that goes out from where it strikes, let down onto the ground: rings of places [aside, ahead (m from its middle), how far, is there ground].
    const RINGS=9,ROUND=30,WIDE=2.7;function pool(){const l=C.lines.filter(l=>l.pool&&l.hit);C.pool=null;if(l.length<3)return;const c=[0,1,2].map(i=>l.reduce((s,q)=>s+q.hit[i],0)/l.length),age=l.reduce((s,q)=>s+q.age[q.age.length-1]-1.6,0)/l.length,n=C.lines[N>>1].n,side=C.lines[N>>1].side,P=new Float32Array((RINGS+1)*ROUND*3),Q=new Float32Array((RINGS+1)*ROUND*4),M_=new Float32Array((RINGS+1)*ROUND*3);
      for(let j=0,m=0;j<=RINGS;j++)for(let i=0;i<ROUND;i++,m++){const w=i/ROUND*2*PI,s=WIDE*j/RINGS,x=cos(w)*s*(q.wide/3.4*.75+.35),z=sin(w)*s;let p=[c[0]+side[0]*x+n[0]*z,c[1]+.9,c[2]+side[2]*x+n[2]*z],d=F(...p),ok=d>.02?1:0;for(let t=0;t<1.7&&d>.012;){const k=max(.01,d*.8);p[1]-=k;t+=k;d=F(...p);}if(d>.03||p[1]<c[1]-.55)ok=0;const g_=grad(p);if(g_[1]<.45)ok*=.3;P.set([p[0],p[1]+.035,p[2]],m*3);M_.set(g_,m*3);Q.set([x,z,s/WIDE,ok],m*4);}
      C.pool={P,Q,N:M_,rings:RINGS,round:ROUND,age,c};}
    C.next=()=>{if(C.ready||C.none)return true;const l=follow(C.lines.length);C.wait=!l;if(!l)return false;C.lines.push(l);if(C.lines.length===N)weave();return C.ready;};
    {const f=C.next;C.next=()=>{if(!C.woven||C.ready)return f();for(let i=0;i<2&&C.row<C.skin.rows;i++)wet(C.row++);if(C.row>=C.skin.rows){soften();pool();C.ready=true;}return C.ready;};}
    // Of a place at height y: how far aside the water is (m, seen from over it), how old it is there: {d, age}; null: over or under it.
    const Q={d:0,age:0};
    C.at=(x,y,z)=>{if(!C.ready||y>top+.1||y<C.low)return null;const h=max(0,min(C.tall-1,round((top-y)/TALL)))*N*4,T=C.T;let b=1e9;for(let i=0;i<N-1;i++){const a=h+i*4,ax=T[a],az=T[a+1],ux=T[a+4]-ax,uz=T[a+5]-az,l=ux*ux+uz*uz,k=max(0,min(1,((x-ax)*ux+(z-az)*uz)/(l||1))),e=(x-ax-ux*k)**2+(z-az-uz*k)**2;if(e<b){b=e;Q.age=T[a+2]+(T[a+6]-T[a+2])*k;}}Q.d=sqrt(b);return Q;};
    return C;
  }

  // ---------- what it does to you ----------
  // It reaches you: SKIN: so near to you it must be (m), from there to MISS less and less. HEAD, CHEST: these it must meet (m over your feet).
  const SKIN=.50,MISS=.78,HEAD=1.55,CHEST=1.0;
  // PRESS: hanging in it you sink until your arms are straight (m/s); ASIDE: so much of your usual speed aside is left.
  // What it costs to fight through it: `costs` of 100 strength for the whole band, WADE of that for the way aside (each piece of it once, no more than EVEN a second: steadily), STAND of it for each second, moving or not. What the hanging itself takes is part of that price (up to AHEAD of it at a time): so it is nearly the same at every height, slow or quick. The first TOUCH s are free. Without strength it washes you off. SLIP: every so many seconds one of the picks slides down SLIDE m.
  // In the air: WEIGHT: it throws you down (m/s2), no faster than FALLS (m/s), AWAY: and off the rock (m/s2), HOLDS: and takes your way aside from you (1/s): nobody leaps through it. On your feet: WALK, JUMP: so much is left of them.
  const PRESS=1.5,ASIDE=.30,WADE=.80,STAND=.040,EVEN=.20,AHEAD=.10,TOUCH=.6,SLIP=.8,SLIDE=.08,WEIGHT=48,FALLS=8.5,AWAY=5,HOLDS=9,WALK=.5,JUMP=.42;
  // How much of it falls on a body with its feet at p: 0..1. c: its course, t: its tap.
  function on(c,t,p){let k=0;for(const [h,w] of [[HEAD,.6],[CHEST,.4]]){const q=c.at(p[0],p[1]+h,p[2]);if(q&&q.d<MISS)k+=w*(1-ease(SKIN,MISS,q.d))*t.gives(t.tau-q.age);}return k*max(0,min(1.2,.35+.65*t.r))*min(1.2,.6+.4*c.own.strong);}
  // k: how much it is on you, S.owed: what of the way is not paid yet (of 1), way: so far aside in this step (m), spent: what the hanging itself took.
  const pays=(own,k,S,way,dt,spent=0)=>{S.owed=max(-AHEAD,S.owed+WADE*way/own.wide-spent/own.costs);const x=max(0,min(S.owed,EVEN*dt));S.owed-=x;return own.costs*(STAND*dt*k+x);};
  // A body in the air, one step. n: the way out [x, z].
  function throws(p,k,n,dt){if(k<.05)return;const to=-FALLS*k,a=-n[1]*p.vx+n[0]*p.vz,h=a*(1-exp(-HOLDS*k*dt));p.vx+=n[1]*h;p.vz-=n[0]*h;if(p.vy>to)p.vy=max(to,p.vy-WEIGHT*k*dt);p.vx+=n[0]*AWAY*k*dt;p.vz+=n[1]*AWAY*k*dt;}

  // ---------- what is cut into the rock ----------
  // CRACK: how high (m) in its middle, how deep; HOLLOW: half as wide (the band hides it), how high, how deep. cut(own, x, y, w) -> metres to what is cut away (less than 0: air), at a place x m aside of the crack's middle, y m over it, w m out of his smooth face.
  const CRACK={H:.80,D:1.25},HOLLOW={W:q=>min(1.65,q.wide*.43),H:2.55,D:2.7};
  const jag=x=>.10*sin(x*2.3+1.1)+.06*sin(x*5.1+.4),lip=(q,x)=>x*Math.tan(q.tilt*PI/180)+jag(x);
  function cut(q,x,y,w){
    let d=9;const W=q.wide/2+.28,k=1-(x/W)**2;
    if(y>-W&&y<W+1.2){const b=y-lip(q,x)+.10,h=CRACK.H*sqrt(max(0,k))*(1+.22*sin(x*3.3+2));d=max(abs(x)-W,-b-w*.10,(b-h)*.9,-w-CRACK.D);}
    if(q.hollow){const b=y+q.hollow,W=HOLLOW.W(q),a=x/W,r=HOLLOW.H*(1-.16*a*a)+.10*sin(x*2.7+w*1.9),D=HOLLOW.D*(1-.18*a*a);d=min(d,max(abs(x)-W-.14*sin(b*2.1+1),-b,(b-r)*.9,-w-D));}
    return d;
  }
  return {NUMBERS,own,G,AIR,ROCK,OUT,THICK,MOST,HEAVY,CALM,SLOW,QUICK,SHUTS,OPENS,WRAP,TORN,gives,tap,STRAND,ROW,BACK,course,SKIN,MISS,HEAD,CHEST,PRESS,ASIDE,WADE,STAND,EVEN,AHEAD,TOUCH,SLIP,SLIDE,pays,WEIGHT,FALLS,AWAY,HOLDS,WALK,JUMP,on,throws,CRACK,HOLLOW,lip,cut,add,sub,dot,cross,len,unit,mix,ease};
})();

function waterfall(level,list,o={}){
  const R=fallRules,S=level.falls=level.falls||{list:[],o,play:null,hung:false},wall=S.wall=e=>!level.walls?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0];S.list.push(...list);S.o=o;
  // Nothing grows where it runs (look.js, air.js, journey-vines.js: bare, beds).
  if(level.walls){const all=list.map(e=>[wall(e),e,R.own(e)]);for(const [q,e,w] of all)for(let y=0;y<w.long;y+=1.2)for(let x=-w.wide/2;x<=w.wide/2+.1;x+=w.wide/3)(q.beds=q.beds||[]).push([e.u+x,e.v-y,1.1]);
    const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,e,w] of all)if(q.part===part&&y<e.v+1&&y>e.v-w.long&&Math.abs(x*q.s[0]+z*q.s[1]-e.u)<w.wide/2+.6)return true;return bare?bare(part,x,y,z,...a):0;};}
  if(S.hung)return level;S.hung=true;
  const demo=level.demo;level.demo=(scene,p,fight)=>fallPlay(scene,p,fight,level,S.o,demo(scene,p,fight));
  // (climb.js: water.)
  S.water=side=>S.play?S.play.water(side):null;
  S.fits=e=>S.play?S.play.fits(e):'';S.set=l=>{S.list=l.slice();if(S.play)S.play.make();};return level;
}
// (The crack and the hollow, for a wall that is a sheet of numbers (journey-rock.js: bumps, veteran-rock.js: pits): put them in before anything has asked for that wall.)
waterfall.bumps=list=>list.flatMap(e=>{const w=fallRules.own(e),H=fallRules.HOLLOW,l=[];for(let x=-w.wide/2;x<=w.wide/2+.01;x+=.55)l.push([e.u+x,e.v+fallRules.lip(w,x)+.32,.42,.34,-1.1]);if(w.hollow)for(const x of [-.6,0,.6])l.push([e.u+x,e.v-w.hollow+1.2,.8,.95,-H.D*.62]);return l;});

// To try it out on the great giant (&fall=1 .. 3: so many of them): on the quick way between the first bolts; farther up on it; under the top. On another wall: here beside the way, there across it.
waterfall.TRY=q=>{if(q.camps)return [[11.9,24,2.6,22],[12,67,2.6,22],[8,96,3,22]].map(([x,y,wide,long])=>({u:q.camps[0].u+x,v:q.camps[0].v+y,wide,long,wall:q.id}));
  const mid=v=>{const w=q.way;let i=1;while(i<w.length-1&&v>w[i][1])i++;const [a,b]=[w[i-1],w[i]];return a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,(v-a[1])/(b[1]-a[1])));};return [[-3.6,30,3,28],[2.6,54,2.6,20],[-3,76,3,24]].map(([x,y,wide,long])=>({u:mid(q.ledges[0].v+y)+x,v:q.ledges[0].v+y,wide,long,wall:q.id}));};
// What the address asks for: null, or the list; its cracks are cut into those walls, before anything asks for their shape (journey.js: tripLevel).
waterfall.asked=walls=>{if(typeof location==='undefined')return null;const m=/[?&]fall=(\d)/.exec(location.search),c=/[?&]climb=(\w+)/.exec(location.search);if(!m)return null;const q=walls.find(w=>c&&w.id===c[1])||walls[0],l=waterfall.TRY(q).slice(0,+m[1]),to=q.camps?'pits':'bumps';q[to]=[...q[to]||[],...waterfall.bumps(l)];return l;};

// ---------- in the game (browser only, but for what it draws and plays: fall-tests.js) ----------
function fallPlay(scene,p,fight,level,o,room){
  const R=fallRules,{sin,cos,min,max,hypot,abs,exp,random,PI}=Math,S=level.falls,climb=room.climb,C=()=>climb.state,body=level.body||null,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),outward=o.out||(q=>[q.n[0],0,q.n[1]]);
  // ---------- one for each of the list ----------
  let falls=[];
  function make(){
    for(const f of falls)if(f.look)f.look.gone();
    falls=S.list.map(e=>{const q=S.wall(e),own=R.own(e),H=levelFrame(level,q?q.part:null),F=H.still?level.rock||H.F:H.F,out=x=>outward(q,e.u+x,e.v);
      const f={e,own,H,F,q,t:R.tap(own.stop),n:out(0),k:0,near:1e3,C:R.course({F,FAR:H.FAR,own,made:H.still?null:p=>H.made(p,.1),at:x=>{const a=place(q,e.u+x,e.v+R.lip(own,x)),n=out(x);
        // (Out of the crack that is cut there, on his smooth face.)
        return R.add(a,n,.02);},out}),look:null};
      const a=place(q,e.u,e.v);f.O=a;f.floor=own.hollow?R.add(place(q,e.u,e.v-own.hollow),f.n,-R.HOLLOW.D*.5):null;if(f.floor)f.floor[1]=e.v-own.hollow;return f;});
  }
  const spot=f=>frameAt(f.H.to,[p.x,p.y,p.z]);
  // ---------- what it costs ----------
  // Strength runs out of him from the first moment, steadily; with every bit of way aside still more; his picks slip a little; at nothing it washes him off. (On his feet he does not get his breath back in it. In the hollow behind it he does.)
  const debt={owed:0};let last=null,had=100,lo=null,hi=0,slipIn=R.SLIP,slides=null,hand=0,wet=0;
  function price(dt){// (once a step)
    const s=C(),f=api.at,k=api.k;
    if(!f||k<.12){
      // Out of it. Who came through owes the whole way, also where it ran narrower than its crack; what is not paid yet still burns in his arms, for half a second or so, also after a leap through it. Touched only for a moment, as it came again: nothing.
      if(lo!==null&&last&&!api.dry&&hi-lo>last.wide*.6)debt.owed+=R.WADE*(1-(hi-lo)/last.wide);
      if(p.ground||debt.owed<0||wet<R.TOUCH&&hi-lo<(last?last.wide:9)*.4)debt.owed=0;else if(last){const x=min(s.stam,R.pays(last,0,debt,0,dt));s.stam-=x;s.used+=x;}
      had=s.stam;lo=null;if(!debt.owed)wet=0;slipIn=R.SLIP*.6;slides=null;return;}
    last=f.own;wet+=dt;
    if(s.stam>had&&(p.ground||s.footed))s.stam=had;
    // u: where he is in the band; way: the new piece of it in this step.
    const q=spot(f),side=f.C.lines[f.C.N>>1].side,half=last.wide/2,u=max(-half,min(half,(q[0]-f.O[0])*side[0]+(q[2]-f.O[2])*side[2])),way=lo===null?0:max(0,u-hi,lo-u);if(k>.3){if(lo===null)lo=hi=u;lo=min(lo,u);hi=max(hi,u);}
    const x=min(s.stam,R.pays(last,R.ease(.2,.75,k),debt,k>.3?way:0,wet<R.TOUCH?0:dt,max(0,had-s.stam)));s.stam-=x;s.used+=x;had=s.stam;if(!climb.active)return;
    if(k>.35&&s.stam<=1e-6){const n=frameWay(f.H.fro,f.n);climb.fling({x:n[0]*1.8,y:-3.5,z:n[2]*1.8});api.washed++;slides=null;say('pickSlip');if(room.shake)room.shake.k=max(room.shake.k,1.6);return;}
    if(s.footed||s.mode!=='hang'||k<.5)return;
    if(slides){const h=s.hands[slides.i],v=min(slides.left,dt*R.SLIDE/.14);if(h.st!=='stuck'||v<=0){slides=null;return;}slides.left-=v;h.at.y-=v;const e=f.H.F(...frameAt(f.H.to,[h.at.x,h.at.y,h.at.z]));if(abs(e)<.2){h.at.x-=h.n.x*e;h.at.z-=h.n.z*e;}/* (its n is level: no y) */}
    else if((slipIn-=dt)<0){slipIn=R.SLIP*(.8+.4*random());hand=1-hand;const i=s.hands[hand].st==='stuck'?hand:1-hand;if(s.hands[i].st==='stuck'){slides={i,left:R.SLIDE};api.slips++;if(typeof fallSound!=='undefined')say('part',fallSound.next('slip'),{v:.8,pan:i?.3:-.3,rate:fallSound.RATE});if(room.shake)room.shake.k=max(room.shake.k,.8);}}
  }
  // ---------- each step ----------
  const him={pull:0,down:null},api={k:0,dry:false,behind:false,washed:0,slips:0};let load=null;
  function step(dt){
    if(body&&body.S.wait)return;const M0=body?body.jolts.M:room.course&&room.course.M,M=M0&&M0.his?M0.his()/* CALM: from his hip up, too, it stops as he puts his foot down */:M0;him.pull=M?M.S.drag[1]:0;him.down=M?M.S.moves.find(m=>m.m.heave>0&&m.t0<=M.S.t&&M.S.t-m.t0<m.m.lands)||null:null;
    let k=0;api.dry=api.behind=false;api.at=null;
    for(const f of falls){
      f.t.step(dt,him);if(!f.H.turn()){f.k=0;continue;}if(!f.C.ready){f.C.next();continue;}
      const a=spot(f);f.near=hypot(a[0]-f.O[0],max(0,a[1]-f.O[1],f.C.low-a[1]-1),a[2]-f.O[2]);f.k=f.near<9?min(1,R.on(f.C,f.t,a)):0;if(f.k>k){k=f.k;api.at=f;}
      if(f.near<7){const q=f.C.at(a[0],a[1]+1.2,a[2]),age=q?q.age:0;if(f.t.gives(f.t.tau-age)<.1&&f.t.since>.6)api.dry=true;}
      if(f.floor&&abs(a[1]-f.floor[1])<1.2&&hypot(a[0]-f.floor[0],a[2]-f.floor[2])<1.25)api.behind=true;
    }
    api.k+=(k-api.k)*(1-exp(-dt*(k>api.k?16:7)));
    // On your feet it is hard to walk in it.
    if(p.ground&&!climb.active&&api.k>.2){load=load||{walk:1,jump:1};load.walk=1-(1-R.WALK)*api.k;load.jump=1-(1-R.JUMP)*api.k;if(!p.load)p.load=load;}else if(p.load===load&&load)p.load=null;
    if(api.k>.15){const s=room.shake;if(s)s.k=max(s.k,.32*api.k);}
    price(dt);over(dt);
  }
  // It washes the snails' slime away (slime-snail.js), place after place down its course.
  let washes=0,at=0;function wash(dt){const s=level.snails;if(!s||!s.wash||(washes-=dt)>0)return;washes=.12;for(const f of falls)if(f.C.ready&&f.H.on()&&!f.t.shut){const C=f.C,j=at++%C.rows,m=(j*C.N+(C.N>>1))*3;s.wash([C.P[m],C.P[m+1],C.P[m+2]],f.own.wide/2);}}
  // (side: does he hold a key aside? Where a knob of the rock holds him then, he is let up over it a little: it presses him down again at once. Without that he hung there with A held until it washed him off.)
  const water={press:0,aside:1},knob={side:0,x:0,z:0,held:0,lift:0};
  function over(dt){const q=knob,on=hypot(p.x-q.x,p.z-q.z);q.x=p.x;q.z=p.z;q.lift=max(-1,q.lift-dt);const n=C().n;/* (a pick ahead of him: it is the rock that holds him, not his arm) */if(!q.side||!n||api.k<.2||on>dt*.12||!C().hands.some(h=>h.st==='stuck'&&((h.at.x-p.x)*n.z-(h.at.z-p.z)*n.x)*q.side>.35))q.held=0;else if((q.held+=dt)>.3&&q.lift<=-.6){q.lift=.4;q.held=0;}q.side=0;}
  api.water=(side=0)=>{if(api.k<.2)return null;knob.side=side;water.press=knob.lift>0?-.8:R.PRESS*api.k;water.aside=1-(1-R.ASIDE)*api.k;return water;};
  function air(dt){if(p.ground||climb.active||!api.at)return;const n=frameWay(api.at.H.fro,api.at.n);R.throws(p,api.k,[n[0],n[2]],dt);}
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,urgent=level.urgent,TAUGHT=o.taught??3,told=[0,0,0];let hint=-1,left=0,rest=0,washed=0;
  level.hints.splice(own,0,'The water presses you down and drains you: go aside, out of it','It has stopped: now you can cross','Washed off: wait until it stops, then cross');
  const tell=(i,s)=>{if(told[i]++<TAUGHT){hint=i;left=s;}};if(TAUGHT<99){level.part=q=>left>0?own+hint:part(q);level.urgent=()=>left>0||!!urgent&&urgent();}
  function hints(dt){left=max(0,left-dt);rest=max(0,rest-dt);if(api.washed>washed){washed=api.washed;tell(2,3.4);rest=6;}if(rest)return;if(api.k>.5&&climb.active){tell(0,2.6);rest=8;}else if(api.dry&&climb.active){tell(1,2.4);rest=8;}}
  // His arms tremble in it, the more the less strength is left (the hands' own picture moves by some millimetres).
  let shook=0,clock=0;function tremble(dt){const L=fight.layer;if(!L||!L.position)return;const k=climb.active?api.k:0;shook+=(k-shook)*(1-exp(-dt*8));if(shook<.02){if(shook>0){shook=0;L.position.set(0,0,0);}return;}clock+=dt;const a=shook*(.0016+.0056*(1-C().stam/100)**1.5);L.position.set(a*(sin(clock*71)+.6*sin(clock*113+1)),a*(sin(clock*83+2)+.6*sin(clock*127)),0);}
  let then=performance.now();make();const lens=typeof fallLens!=='undefined'?fallLens(fight.layer):null;
  Object.defineProperty(api,'falls',{get:()=>falls});Object.assign(api,{make,him,
    // Can one be there? '' yes; 'rock': no rock at its crack; 'far': his rock is not made there yet.
    fits(e){const q=S.wall(e),f=falls.find(f=>f.q===q)||{H:levelFrame(level,q?q.part:null)};f.H.turn();const a=place(q,e.u,e.v),d=f.H.F(...a);return d>=f.H.FAR*.9?'far':abs(d)>2.5?'rock':'';}});
  S.play=api;const sound=typeof fallSounds!=='undefined'?fallSounds(p,say):null;
  return Object.assign(Object.create(room),{falls:api,body(dt){step(dt);wash(dt);return room.body(dt);},drag(dt){if(room.drag)room.drag(dt);air(dt);},
    update(dt){room.update(dt);hints(dt);if(sound)sound.warm();},
    halt(){room.halt();if(sound)sound.halt();},
    view(camera){room.view(camera);const t=performance.now(),dt=min(.1,max(0,t-then)/1000);then=t;for(const f of falls){if(f.C.ready&&!f.look&&typeof fallLook!=='undefined')f.look=fallLook(scene,level,f);if(f.look)f.look.view(camera,dt,f.H.on(),him,body?body.jolts.M:room.course&&room.course.M);}if(lens)lens.view(camera,dt,api);tremble(dt);if(sound)sound.hum(falls,api,camera);}});
}
if(typeof module!=='undefined')module.exports={fallRules,waterfall};
