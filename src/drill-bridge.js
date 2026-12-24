'use strict';
// THE BRIDGE over the shaft at the start of the drill's tunnel (docs/concepts/ideas-2026-12-24/bridge-shaft.png; where: drill-place.js):
// planks on two ropes, uprights with two hand ropes, tied to a knot on each of two posts at the tunnel's end. It gives under who
// walks on it. Cut one knot and it sinks on that side; cut both and it swings down to the entry and hangs there, planks breaking off.
// bridgeRules: its shape, its floor, the knots, the fall, no drawing (Node-tested); drillBridge: how it looks and sounds, over that.
const bridgeRules=(()=>{
  const {min,max,abs,hypot,sin,cos,sqrt,ceil,floor,exp,PI}=Math,P=drillPlace;
  // A, B: the middle of its ends, where you step on it (m); W: how wide the planks are, SAG: lower in the middle than a straight line.
  const {A,B,W:WIDE,SAG}=P.BRIDGE,Z=A[2],LONG=B[0]-A[0],base=P.bridgeAt;
  // N planks; HALF: from the middle to each rope; every EVERY-th plank has uprights, TALL; RAIL: how far the hand ropes let you out.
  // HOLDS: rounds a knot takes, PICK: a pick hit is so many; NEAR: a bomb this near breaks it.
  const N=42,PITCH=LONG/N,HALF=.72,EVERY=4,TALL=.95,RAIL=.6,HOLDS=5,PICK=2.5,NEAR=3,GRAVITY=15;
  // A side whose knot is cut: so far down and back at the tunnel's end (m). SINK: how much of that at u (0 entry .. 1 tunnel). FRAY: a
  // part of it for each fibre. TAIL: from point to point of a rope's end beyond the last plank (m).
  const DROP=.64,BACK=.75,SINK=u=>u*u,FRAY=.035,TAIL=.33;
  // The posts [x, foot, z, top], two at the entry, two at the tunnel; the knots on these, one each side (0: -z, 1: +z); KNOT: as
  // thick as a round or a pick meets it.
  const POST=.12,KNOT=.2,POSTS=[...[-1,1].map(m=>[A[0]-.3,A[1]-.4,Z+m*1.02,A[1]+1.15]),...[-1,1].map(m=>[B[0]+.32,B[1]-.4,Z+m*1.02,B[1]+1.25])],KNOTS=[-1,1].map(m=>[B[0]+.32,B[1]+.8,Z+m*1.02]);
  const upright=i=>(i-1)%EVERY===0,LAST=N-1-(N-2)%EVERY;

  // o: {F: metres to the rock, rand, on(type,d)}: 'snap' {side,at,left}: a fibre; 'held' {side,at}: hit, but it holds as long as you need
  // it; 'cut' {side,at}; 'fall'; 'off' {at}: a plank breaks off; 'slap' {at,v}: it strikes the rock; 'land' {at,v}: you on it, hard.
  function bridge(o={}){
    const F=o.F||((x,y,z)=>P.open(x,y,z,P.PRE)),rand=o.rand||Math.random,emit=(type,d={})=>{if(o.on)o.on(type,d);};
    // Nodes, on each side M: 0 on the entry, 1..N under the planks' middles, three more to the knot. X: where, V: their speed.
    const M=N+4,X=new Float64Array(2*M*3),V=new Float64Array(2*M*3),W=new Float64Array(2*M*3),AT=[0,0,0];
    // How it gives: four waves up and down, two that tilt it, one to the side: how far (q), how fast (w), the push on each (f), kicks
    // still on their way into it (g).
    const H=7,q=new Float64Array(H),w=new Float64Array(H),f=new Float64Array(H),g=new Float64Array(H),OWN=[7.5,14,20.5,27,10,18,4.3],DAMP=[.2,.2,.24,.3,.17,.2,.12],wave=(k,u)=>sin((k<4?k+1:k<6?k-3:1)*PI*u);
    // The ends of the hand ropes: four points each, the first at the last upright.
    const E=new Float64Array(24),EV=new Float64Array(24);
    const knots=[0,1].map(()=>({left:HOLDS,cut:false,since:99,give:0,rate:0}));
    // st: 0 on the ropes, 1 falling, 2 gone. c: its middle; t: along the bridge, n: up from it, a: across; v, w: when it falls.
    const planks=Array.from({length:N},()=>({st:0,when:99,c:[0,0,0],t:[1,0,0],n:[0,1,0],a:[0,0,1],v:[0,0,0],w:[0,0,0],age:0}));
    // fell: it is down; free: it can be cut now; calm: nothing moves; on: you are on it; loose: planks in the air.
    const S={M,nodes:X,planks,knots,ends:E,fell:false,free:false,calm:false,on:false,loose:0,time:0,get whole(){return !S.fell;}};
    let beat=0,air=false,vy=0,down=0,still=0,slap=0,owed=0;

    // ---------- while it hangs ----------
    // Its edge on side i at u, in e.
    const e={x:0,y:0,z:0};
    function edge(u,i){
      const s=sin(PI*u),c=2*cos(PI*u),s2=c*s,s3=c*s2-s,s4=c*s3-s2,m=i?1:-1,g=SINK(u),own=knots[i].give*g,d=own-knots[1-i].give*g,x=A[0]+LONG*u;
      e.x=x-BACK*own;e.y=base(x)+q[0]*s+q[1]*s2+q[2]*s3+q[3]*s4+m*(q[4]*s+q[5]*s2)-DROP*own;
      const t=d>0?min(.9,d*DROP/(2*HALF)):0;e.z=Z+q[6]*s+m*(HALF-2*HALF*(1-sqrt(1-t*t)));
    }
    // The height you stand at, or null: beside it, or it is down. (A side that sinks turns in under you: its floor stays as wide. At
    // both ends the floor goes under the rock's, so that there is no step; and a sunk one lets you back up onto the tunnel's floor.)
    const lip=B[0]-.9,ends=d=>d<.5?.07*(1-d*2)*(1-d*2):0;
    const reach=(u,i)=>min(1,u+BACK*knots[i].give*SINK(u)/LONG);
    function floorOf(x,z){
      const u=(x-A[0])/LONG;if(S.fell||!(u>=-1e-9&&u<=1+1e-9)||abs(z-Z)>WIDE/2)return null;
      edge(reach(u,0),0);const y0=e.y,z0=e.z;edge(reach(u,1),1);
      return max(y0+(e.y-y0)*(z-z0)/(e.z-z0),B[1]-.28-.9*max(0,lip-x))-ends(x-A[0])-ends(B[0]-x);
    }
    function set(n,x,y,z,dt){if(dt>0){V[n]=(x-X[n])/dt;V[n+1]=(y-X[n+1])/dt;V[n+2]=(z-X[n+2])/dt;}X[n]=x;X[n+1]=y;X[n+2]=z;}
    function shape(dt){
      for(let i=0;i<2;i++){const b=i*M*3;for(let j=0;j<=N;j++){edge(j?(j-.5)/N:0,i);set(b+j*3,e.x,e.y-.03,e.z,dt);}}
      for(let i=0;i<2;i++){
        const k=knots[i],Q=KNOTS[i],n=(i*M+N)*3,l=i*12;tip(i,AT);
        if(k.cut){for(let c=0;c<3;c++)E[l+c]=AT[c];trail(X,V,n,TAIL,dt);trail(E,EV,l,.2,dt);continue;}
        // (Along the ground to the post, and up it.)
        for(let j=1;j<4;j++){const h=j/3;set(n+j*3,X[n]+(Q[0]-X[n])*h,X[n+1]+(Q[1]-X[n+1])*h*h,X[n+2]+(Q[2]-X[n+2])*sqrt(h),dt);}
        for(let j=0;j<4;j++)for(let c=0;c<3;c++){E[l+j*3+c]=AT[c]+(Q[c]-AT[c])*j/3;EV[l+j*3+c]=0;}
      }
    }
    // The top of the last upright on side i.
    function tip(i,out){const k=place(LAST),m=i?1:-1;for(let c=0;c<3;c++)out[c]=k.c[c]+k.a[c]*m*(HALF+.05)+k.n[c]*TALL;return out;}
    // A loose end: three points on a string from the one at n.
    function trail(Y,Q,n,l,dt){
      const h=min(dt,1/60),d=exp(-1.6*h);if(!(h>0))return;
      for(let j=3;j<12;j+=3){
        const a=n+j;Q[a+1]-=GRAVITY*h;let x=Y[a]+Q[a]*h,y=Y[a+1]+Q[a+1]*h,z=Y[a+2]+Q[a+2]*h;const dx=x-Y[a-3],dy=y-Y[a-2],dz=z-Y[a-1],r=l/(hypot(dx,dy,dz)||1);
        if(r<1){x=Y[a-3]+dx*r;y=Y[a-2]+dy*r;z=Y[a-1]+dz*r;}
        Q[a]=(x-Y[a])/h*d;Q[a+1]=(y-Y[a+1])/h*d;Q[a+2]=(z-Y[a+2])/h*d;Y[a]=x;Y[a+1]=y;Y[a+2]=z;
      }
    }
    const unit=v=>{const l=hypot(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l;};
    // Plank i where its nodes are now: c, t, n, a.
    function place(i){
      const k=planks[i];if(k.st)return k;
      const l=(i+1)*3,r=l+M*3,b=i<N-1?3:0,c=k.c,a=k.a,t=k.t,n=k.n;
      for(let d=0;d<3;d++){c[d]=(X[l+d]+X[r+d])/2;a[d]=X[r+d]-X[l+d];t[d]=X[l+b+d]+X[r+b+d]-X[l-3+d]-X[r-3+d];}
      unit(a);const h=t[0]*a[0]+t[1]*a[1]+t[2]*a[2];for(let d=0;d<3;d++)t[d]-=a[d]*h;unit(t);
      n[0]=a[1]*t[2]-a[2]*t[1];n[1]=a[2]*t[0]-a[0]*t[2];n[2]=a[0]*t[1]-a[1]*t[0];return k;
    }

    const at=x=>max(0,min(1,(x-A[0])/LONG)),side=z=>max(-1,min(1,(z-Z)/HALF));
    // A weight at (x,z), 1: you. A kick there (m/s, down), and to the side.
    function load(x,z,k){const u=at(x),s=side(z);if(u<=0||u>=1)return 0;for(let i=0;i<4;i++)f[i]-=4.4*k*wave(i,u);f[4]-=2.6*k*s*wave(4,u);f[5]-=2.6*k*s*wave(5,u);return k;}
    function kick(x,z,k,aside=0){const u=at(x),s=side(z);for(let i=0;i<4;i++)g[i]-=k*wave(i,u)/(1+.5*i);g[4]-=k*s*wave(4,u);g[5]-=k*s*.6*wave(5,u);g[6]+=aside*wave(6,u);}
    // v: {p: you, across: you have been over it, walkers: [[x, z, weight]..]}.
    function step(dt,v={}){
      const p=v.p,l=v.walkers;S.time+=dt;if(!(dt>0))return;
      // It cannot break under you, nor leave you at the entry.
      S.free=!!v.across&&!(p&&p.x<B[0]-.1);knots[0].since+=dt;knots[1].since+=dt;
      if(S.fell){S.on=false;return fall(dt);}
      f.fill(0);let all=0,go=0;const y=p?floorOf(p.x,p.z):null;S.on=y!==null&&p.y<y+1.9&&p.y>y-.5;
      if(S.on&&p.ground){
        all+=load(p.x,p.z,1);if(air){kick(p.x,p.z,.055*min(8,-vy));if(vy<-3)emit('land',{at:[p.x,y,p.z],v:-vy});}
        // Each foot as it comes down, left and right in turn.
        const n=floor((p.step||0)/PI),m=n&1?1:-1;if(n!==beat){beat=n;const h=min(1.5,hypot(p.vx,p.vz)/4.65);kick(p.x,p.z+m*.35,.06*h,m*.045*h);}
      }else if(S.on)vy=p.vy;
      air=S.on&&!p.ground;
      if(l)for(let i=0;i<l.length;i++)all+=load(l[i][0],l[i][1],l[i][2]);
      // (Many weigh less than so many times one: the ropes draw tight.) And a draught, too weak to feel.
      const tight=1/(1+all/7),soon=1-exp(-dt*20);f[6]+=.05*sin(S.time*.9)+.03*sin(S.time*2.3);f[0]+=.03*sin(S.time*1.3);
      for(let i=0;i<H;i++){const n=g[i]*soon;g[i]-=n;w[i]+=n+(f[i]*tight-OWN[i]*OWN[i]*q[i]-2*DAMP[i]*OWN[i]*w[i])*dt;q[i]+=w[i]*dt;go=max(go,abs(w[i]));}
      for(let i=0;i<2;i++){const k=knots[i],to=k.cut?1:FRAY*(HOLDS-k.left);k.rate+=((to-k.give)*64-k.rate*5.4)*dt;k.give+=k.rate*dt;go=max(go,abs(k.rate),k.cut&&k.since<8?1:0);}
      S.calm=go<.012;shape(dt);
    }

    // ---------- the fall ----------
    const D=M*3,WEB=hypot(2*HALF,PITCH),FAT=.07,G=[0,0,0];
    // Two points no farther apart than l (way 1), no nearer (-1), or just so (0); k: how much of it at once.
    function tie(a,b,l,k,way){
      const x=X[b]-X[a],y=X[b+1]-X[a+1],z=X[b+2]-X[a+2],d=sqrt(x*x+y*y+z*z)||1e-6;if(way>0?d<=l:way<0&&d>=l)return;
      const g=(d-l)/d*k,m=a%D===0?0:b%D===0?1:.5,i=g*m,j=g-i;X[a]+=x*i;X[a+1]+=y*i;X[a+2]+=z*i;X[b]-=x*j;X[b+1]-=y*j;X[b+2]-=z*j;
    }
    // The way out of the rock at a point d from it, in G.
    function out(x,y,z,d){const h=.05,a=F(x+h,y,z)-d,b=F(x,y+h,z)-d,c=F(x,y,z+h)-d,l=hypot(a,b,c)||1;G[0]=a/l;G[1]=b/l;G[2]=c/l;}
    // One step of it (h s); how fast the fastest point is.
    function swing(h){
      const drag=exp(-h*(down<4?.22:1.5)),web=.4*min(1,down/.7);W.set(X);let go=0,hard=0,where=0;
      for(let i=3;i<2*D;i+=3){if(i===D)continue;V[i]*=drag;V[i+1]=V[i+1]*drag-GRAVITY*h;V[i+2]*=drag;X[i]+=V[i]*h;X[i+1]+=V[i+1]*h;X[i+2]+=V[i+2]*h;}
      for(let m=0;m<8;m++){
        for(let s=0;s<2*D;s+=D)for(let r=0;r<M-1;r++){const j=m&1?M-2-r:r,a=s+j*3,l=j===0?PITCH/2:j<N?PITCH:TAIL;tie(a,a+3,l,1,1);if(j<N)tie(a,a+3,l*.8,.6,-1);if(j>1&&j<N)tie(a-3,a+3,PITCH*1.45,.25,-1);}
        for(let i=0;i<N;i++){const a=(i+1)*3;if(planks[i].st)continue;tie(a,D+a,2*HALF,1,0);if(i<N-1&&!planks[i+1].st){tie(a,D+a+3,WEB,web,0);tie(D+a,a+3,WEB,web,0);}}
      }
      // It never hangs longer than its ropes are.
      for(let s=0;s<2*D;s+=D)for(let j=1;j<=N;j++){const a=s+j*3,x=X[a]-X[s],y=X[a+1]-X[s+1],z=X[a+2]-X[s+2],k=(j-.5)*PITCH*1.02/(hypot(x,y,z)||1);if(k<1){X[a]=X[s]+x*k;X[a+1]=X[s+1]+y*k;X[a+2]=X[s+2]+z*k;}}
      for(let i=3;i<2*D;i+=3){
        if(i===D)continue;const d=F(X[i],X[i+1],X[i+2]);let rub=1;
        if(d<FAT){
          out(X[i],X[i+1],X[i+2],d);const into=-(V[i]*G[0]+V[i+1]*G[1]+V[i+2]*G[2]),k=min(.3,FAT-d);if(into>hard){hard=into;where=i;}
          X[i]+=G[0]*k;X[i+1]+=G[1]*k;X[i+2]+=G[2]*k;rub=.93;
        }
        for(let c=i;c<i+3;c++){V[c]=max(-16,min(16,(X[c]-W[c])/h))*rub;go=max(go,abs(V[c]));}
      }
      if(hard>3&&slap<=0){
        // Some planks do not live through it.
        slap=.22;emit('slap',{at:[X[where],X[where+1],X[where+2]],v:hard});
        for(let i=0;i<N;i++)if(!upright(i)&&abs(i-where%D/3)<7&&rand()<.16)loosen(i,1);
      }
      return go;
    }
    function loosen(i,k){
      const g=place(i),l=(i+1)*3,r=l+D;if(g.st)return;
      for(let c=0;c<3;c++){g.v[c]=(V[l+c]+V[r+c])*.4+(rand()-.5)*2*k;g.w[c]=(rand()-.5)*9;}
      g.st=1;g.age=0;emit('off',{at:[...g.c]});
    }
    function turn(v,x,y,z,c,s){const g=(x*v[0]+y*v[1]+z*v[2])*(1-c),i=v[0],j=v[1],k=v[2];v[0]=i*c+(y*k-z*j)*s+x*g;v[1]=j*c+(z*i-x*k)*s+y*g;v[2]=k*c+(x*j-y*i)*s+z*g;}
    function tumble(g,h){
      const {c,v,w}=g;g.age+=h;v[1]-=GRAVITY*h;for(let i=0;i<3;i++)c[i]+=v[i]*h;
      if(c[1]<P.SHAFT.y0+1||g.age>6){g.st=2;return;}
      const d=F(c[0],c[1],c[2]);
      if(d<.2){out(c[0],c[1],c[2],d);const n=v[0]*G[0]+v[1]*G[1]+v[2]*G[2],k=min(.3,.2-d);for(let i=0;i<3;i++){c[i]+=G[i]*k;if(n<0)v[i]=(v[i]-G[i]*n*1.4)*.8;if(n<-1)w[i]+=(rand()-.5)*8;}}
      const l=hypot(w[0],w[1],w[2]);if(l>.01){const x=w[0]/l,y=w[1]/l,z=w[2]/l,a=cos(l*h),b=sin(l*h);turn(g.t,x,y,z,a,b);turn(g.n,x,y,z,a,b);turn(g.a,x,y,z,a,b);}
    }
    function fall(dt){
      if(!S.calm){
        // (Every second step of the game is enough.)
        if((owed+=dt)<.0125)return drift(dt);
        const n=ceil(owed*50),h=owed/n;let go=0;for(let i=0;i<n;i++){down+=h;slap-=h;go=swing(h);}
        for(let i=0;i<N;i++)if(!planks[i].st&&down>planks[i].when)loosen(i,.6);
        for(let i=0;i<2;i++){tip(i,AT);for(let c=0;c<3;c++)E[i*12+c]=AT[c];trail(E,EV,i*12,.2,owed);}
        still=go<.09?still+owed:0;owed=0;if(still>.5||down>11)S.calm=true;
      }
      drift(dt);
    }
    function drift(dt){S.loose=0;for(let i=0;i<N;i++)if(planks[i].st===1){S.loose++;tumble(planks[i],min(dt,.05));}}
    // Down with it. c: the bomb that did it, or nothing.
    function collapse(c){
      if(S.fell)return;S.fell=true;S.on=S.calm=false;down=still=slap=owed=0;
      // The ropes were tight: they fly back.
      for(let i=0;i<2;i++)for(let j=1;j<M;j++){const n=(i*M+j)*3,u=min(1,j/N);for(let k=0;k<3;k++)V[n+k]=max(-6,min(6,V[n+k]));V[n]-=3.2*u*u*u;V[n+1]+=.8*u*u;}
      // Those with uprights stay; of the others a good half goes, at the tunnel's end first.
      for(let i=0;i<N;i++){const u=(i+.5)/N;planks[i].when=upright(i)||rand()>.36+.3*u?99:u>.8?rand()*.45:.25+rand()*1.5;}
      if(c)push(c);emit('fall');
    }
    function push(c){
      for(let i=3;i<2*D;i+=3){if(i===D)continue;const x=X[i]-c.x,y=X[i+1]-c.y,z=X[i+2]-c.z,d=hypot(x,y,z)||1,k=max(0,1-d/6)*9;V[i]+=x/d*k;V[i+1]+=y/d*k;V[i+2]+=z/d*k;}
      for(let i=0;i<N;i++){const g=place(i);if(!g.st&&!upright(i)&&hypot(g.c[0]-c.x,g.c[1]-c.y,g.c[2]-c.z)<NEAR&&rand()<.8)loosen(i,3);}
    }

    // ---------- what breaks it ----------
    function part(i){
      const k=knots[i];if(k.cut)return;k.left=0;k.cut=true;k.since=0;k.rate+=1.2;
      for(let c=0;c<12;c++)EV[i*12+c]=(rand()-.5)*3;for(let j=1;j<4;j++){const n=(i*M+N+j)*3;V[n]=-2-rand()*3;V[n+1]=rand()*2;V[n+2]=(rand()-.5)*3;}
      emit('cut',{side:i,at:KNOTS[i]});
    }
    // A round or a pick at the knot of side i: 'snap', 'cut', 'held' (it does not go while you need it), or null.
    function hit(i,how='round'){
      const k=knots[i];if(!k||k.cut)return null;
      const was=k.left,to=was-(how==='pick'?PICK:1);kick(B[0]-1.4,Z+(i?HALF:-HALF),.12,i?.03:-.03);
      if(to<=0&&S.free){part(i);if(knots[1-i].cut)collapse();return 'cut';}
      k.left=max(1,to);if(k.left===was){emit('held',{side:i,at:KNOTS[i]});return 'held';}
      k.since=0;k.rate+=.25;emit('snap',{side:i,at:KNOTS[i],left:k.left});return 'snap';
    }
    // A bomb at c {x,y,z}: true if it brought it down.
    function blast(c){
      let d=9;for(let i=0;i<=N*3;i+=3){const r=D+i,x=X[r]-X[i],y=X[r+1]-X[i+1],z=X[r+2]-X[i+2],k=max(0,min(1,((c.x-X[i])*x+(c.y-X[i+1])*y+(c.z-X[i+2])*z)/(x*x+y*y+z*z||1)));d=min(d,hypot(X[i]+x*k-c.x,X[i+1]+y*k-c.y,X[i+2]+z*k-c.z));}
      for(const [x,y,z,top] of POSTS)d=min(d,hypot(x-c.x,max(0,y-c.y,c.y-top),z-c.z));
      if(d>NEAR)return false;
      if(S.fell){S.calm=false;down=min(down,3);still=0;push(c);return false;}
      if(!S.free){kick(c.x,c.z,.7);return false;}
      part(0);part(1);collapse(c);return true;
    }
    // A ray (o, unit d) at it: {dist, kind: 'knot', 'post' or 'plank', side, i, at, foe: {bridge}, shut: a pick does not cut flesh, plain: only wood,
    // no hit mark} (as level.foes, climb-room.js), or null.
    function rayHit(o,d){
      let t=Infinity,kind='',n=0;
      for(let i=0;i<2;i++){const Q=KNOTS[i];if(knots[i].cut)continue;const x=Q[0]-o[0],y=Q[1]-o[1],z=Q[2]-o[2],b=x*d[0]+y*d[1]+z*d[2],r=KNOT*KNOT-(x*x+y*y+z*z-b*b);if(b>0&&r>0&&b-sqrt(r)<t){t=max(0,b-sqrt(r));kind='knot';n=i;}}
      const a=d[0]*d[0]+d[2]*d[2];
      for(let i=0;i<4&&a>1e-9;i++){const Q=POSTS[i],x=o[0]-Q[0],z=o[2]-Q[2],b=x*d[0]+z*d[2],r=b*b-a*(x*x+z*z-POST*POST);if(r<0)continue;const s=(-b-sqrt(r))/a,y=o[1]+d[1]*s;if(s>0&&s<t&&y>Q[1]&&y<Q[3]){t=s;kind='post';n=i;}}
      for(let i=0;i<N;i++){
        const g=place(i);if(g.st)continue;const x=g.c[0]-o[0],y=g.c[1]-o[1],z=g.c[2]-o[2],v=d[0]*g.n[0]+d[1]*g.n[1]+d[2]*g.n[2];if(abs(v)<1e-6)continue;
        // (Whole, a little nearer than the slab that carries you, tutorial-rooms.js: so wood is met, not rock.)
        const s=(x*g.n[0]+y*g.n[1]+z*g.n[2]+(S.fell?0:v<0?.05:-.17))/v;if(s<=0||s>=t)continue;const a=d[0]*s-x,b=d[1]*s-y,c=d[2]*s-z;
        if(abs(a*g.t[0]+b*g.t[1]+c*g.t[2])<PITCH/2&&abs(a*g.a[0]+b*g.a[1]+c*g.a[2])<WIDE/2){t=s;kind='plank';n=i;}
      }
      return kind?{dist:t,kind,side:kind==='knot'?n:-1,i:n,at:[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t],foe:{bridge:true},shut:true,plain:kind!=='knot'}:null;
    }
    function struck(h,how){if(h.kind==='knot')return hit(h.side,how);if(h.kind==='plank'&&!S.fell)kick(h.at[0],h.at[2],.03);return null;}
    // Its hand ropes: p walks to `to` {x,z}. No farther out than RAIL while your feet are on it; at both ends there is room to get in
    // between them. Nor through its posts. True if one held you.
    function hold(p,to){
      const at=stand(p,to);return rail(p,to)||at;
    }
    function stand(p,to){
      const far=POST+.3;for(let i=0;i<4;i++){const Q=POSTS[i],x=to.x-Q[0],z=to.z-Q[2],d=hypot(x,z);if(d>=far||p.y>Q[3]||p.y<Q[1]-1)continue;to.x=Q[0]+x/(d||1)*far;to.z=Q[2]+z/(d||1)*far;return true;}
      return false;
    }
    function rail(p,to){
      const u=(to.x-A[0])/LONG,v=to.z-Z,m=v<0?-1:1,far=RAIL+.3*max(0,1-u*LONG/.7,1-(1-u)*LONG/.7);
      if(!(u>0&&u<1)||abs(v)<=far||abs(p.z-Z)>far+.12||knots[m<0?0:1].cut&&u>.55)return false;
      const y=floorOf(to.x,Z);if(y===null||p.y<y-.45||p.y>y+.75)return false;
      to.z=Z+m*far;if(p.vz*m>0){g[6]+=.02*p.vz;p.vz=0;}return true;
    }
    function reset(){
      for(const a of [q,w,g,V,EV])a.fill(0);for(const k of knots)Object.assign(k,{left:HOLDS,cut:false,since:99,give:0,rate:0});for(const g of planks){g.st=0;g.when=99;}
      Object.assign(S,{fell:false,free:false,calm:false,on:false,loose:0});air=false;beat=0;shape(0);
    }
    reset();
    return Object.assign(S,{step,floor:floorOf,hit,shoot:h=>struck(h,'round'),strike:h=>struck(h,'pick'),blast,rayHit,hold,place,reset,kick});
  }
  return {A,B,Z,LONG,WIDE,SAG,N,PITCH,HALF,EVERY,TALL,RAIL,HOLDS,PICK,NEAR,POST,POSTS,KNOT,KNOTS,LAST,base,upright,bridge};
})();

// ---------- how it looks and sounds (browser only) ----------
// scene; p: the player; look: the place's {U, common, lightsGLSL}. o: {F: the rock (bridgeRules.bridge), rand, on(type,d): its events, for
// dust: bridge()}. In world coordinates; all its meshes and memory are made here. Every step of the game: step(dt,{across,walkers}); every
// picture: view(camera).
function drillBridge(scene,p,look,o={}){
  const R=bridgeRules,{N,PITCH,HALF,EVERY,TALL,POST,POSTS,KNOTS,A,B,Z,HOLDS}=R,V=THREE.Vector3,{min,max,hypot,sin,cos,sqrt,exp,tan,random,PI}=Math;
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},near=at=>1/(1+hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z)*.09);
  const group=new THREE.Group(),stats={step:0,view:0,most:0};scene.add(group);
  // As the shaft's rock is lit (shaftShow, tutorial-drill.js): less light in it from everywhere, none far up and down (drillPlace.light).
  const dim=`vec3 deep(vec3 c,vec3 p){return mix(vec3(.006,.009,.012),c,smoothstep(6.,19.,p.y)*(1.-smoothstep(32.,41.,p.y)));}
    vec3 lit(vec3 p,vec3 N){return mix(vec3(.23,.25,.225),vec3(.5,.53,.46),N.y*.5+.5)*(1.-.5*smoothstep(16.,18.5,p.x)*(1.-smoothstep(27.,32.4,p.x)))+lamps(p,N);}`;
  // (far: 0 near .. 1 so far off that its strands would only flicker.)
  const rope='float far(vec3 p){return smoothstep(5.,13.,length(cameraPosition-p));}vec3 rope(float s,float e,float f){return mix(vec3(.66,.5,.28),vec3(.4,.28,.15),mix(step(.5,fract(s+e*.55)),.5,f));}';

  // ---------- wood: planks, uprights, posts, splinters: one shape, eight-sided, along z ----------
  const STAND=[];for(let i=0;i<N;i++)if(R.upright(i))STAND.push(i);
  const BITS=44,UP=N,POLE=UP+STAND.length*2,BIT=POLE+4,ALL=BIT+BITS;
  function beam(){
    const g=new THREE.BufferGeometry(),pos=[],nrm=[],S=6,e=[[.5,-.2],[.5,.2],[.28,.5],[-.28,.5],[-.5,.2],[-.5,-.2],[-.28,-.5],[.28,-.5]],put=(q,n)=>{pos.push(...q);nrm.push(...n);};
    for(let k=0;k<8;k++){const a=e[k],b=e[(k+1)%8],l=hypot(b[1]-a[1],b[0]-a[0]),n=[(b[1]-a[1])/l,(a[0]-b[0])/l,0];
      for(let s=0;s<S;s++){const z=s/S-.5,y=(s+1)/S-.5;for(const [q,h] of [[a,z],[b,z],[b,y],[a,z],[b,y],[a,y]])put([q[0],q[1],h],n);}}
    for(const m of [-1,1])for(let k=1;k<7;k++)for(const q of m>0?[e[0],e[k],e[k+1]]:[e[0],e[k+1],e[k]])put([q[0],q[1],m*.5],[0,0,m]);
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));return g;
  }
  // how: [0 splinter, 1 plank, 2 upright, 3 post, 4 a bit of rope; a number of its own 0..1].
  const geo=beam(),how=new THREE.InstancedBufferAttribute(new Float32Array(ALL*2),2);geo.setAttribute('how',how);
  const wood=new THREE.InstancedMesh(geo,new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:`attribute vec2 how;varying vec3 p,n,q;varying vec2 h;
      void main(){vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)),l=position;float r=how.y*6.283;h=how;
        if(how.x>.5&&how.x<1.5){l.x*=.94+.09*sin(l.z*13.+r*3.);l.y+=.24*sin(l.z*3.3+r);l.z+=.012*sin(l.x*15.+r*5.);}
        else if(how.x>1.5&&how.x<3.5){l.xy*=1.+.09*sin(l.z*9.+r);l.x+=.14*sin(l.z*4.+r*2.);}
        q=l*s;vec4 w=instanceMatrix*vec4(l,1.);p=w.xyz;n=mat3(instanceMatrix)*(normal/max(s*s,vec3(1e-6)));gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:look.common+look.lightsGLSL+dim+rope+`varying vec3 p,n,q;varying vec2 h;
      void main(){vec3 N=normalize(n);float f=far(p),r=h.y,c=q.x+q.y,g=tex(vec2(q.z*.23+r*3.1,c*1.7+r*7.)).r,k=tex(vec2(q.z*.6+r,c*.5)).g;
        // Old wood, grey where it is worn, dark in the grain and at its ends.
        vec3 a=mix(vec3(.27,.19,.12),vec3(.56,.44,.3),g)*(.72+.5*fract(r*7.3));a=mix(a,vec3(.42,.4,.35)*(.6+.6*g),.45*k);
        a*=1.-.4*mix(step(.7,fract(c*19.+sin(q.z*2.2+r*9.)*.7)),.3,f);if(h.x>.5&&h.x<1.5)a*=1.-.35*smoothstep(.74,.86,abs(q.z));
        a=mix(a,vec3(.25,.31,.14)*(.6+.7*g),smoothstep(.52,.72,tex(p.xz*.13).g)*.5*max(0.,N.y));
        // The rope that ties a plank down, an upright on, and the iron on a post.
        float z=h.x<.5?9.:h.x<1.5?abs(abs(q.z)-${HALF.toFixed(3)})-.045:h.x<2.5?min(abs(q.z-.4)-.045,abs(q.z+.36)-.07):9.;
        if(z<0.||h.x>3.5)a=rope(q.x*11.+q.z*9.,q.y*9.,f)*(h.x>3.5?1.15:.95);else if(z<.03)a*=.55;
        if(h.x>2.5&&h.x<3.5&&abs(q.z-.7)<.05)a=vec3(.17,.16,.16)*(.6+.9*k);
        gl_FragColor=vec4(deep(haze(a*lit(p,N),p),p),1.);}`}),ALL);
  const WM=wood.instanceMatrix.array;wood.instanceMatrix.setUsage(THREE.DynamicDrawUsage);wood.frustumCulled=false;group.add(wood);
  const seed=o.rand||random,SIZE=Array.from({length:N},()=>[PITCH*(.78+.13*seed()),.045+.015*seed(),R.WIDE*(.96+.08*seed()),0]);
  // (Two of them have lost an end.)
  for(const [i,m] of [[14,1],[31,-1]]){SIZE[i][2]-=.24;SIZE[i][3]=-m*.12;}
  for(let i=0;i<ALL;i++)how.setXY(i,i<UP?1:i<POLE?2:i<BIT?3:0,seed());
  // Instance i: its middle, its axes, how big.
  function put(i,x,y,z,t,n,a,sx,sy,sz){const k=i*16;for(let c=0;c<3;c++){WM[k+c]=t[c]*sx;WM[k+4+c]=n[c]*sy;WM[k+8+c]=a[c]*sz;}WM[k+12]=x;WM[k+13]=y;WM[k+14]=z;WM[k+15]=1;}
  const ONE=[[1,0,0],[0,1,0],[0,0,1]],hide=i=>put(i,0,-500,0,...ONE,0,0,0),EAST=[1,0,0],HIGH=[0,1,0],NORTH=[0,0,-1];
  POSTS.forEach(([x,y,z,top],i)=>{const l=top-y+.3;put(POLE+i,x,top-l/2,z,EAST,NORTH,HIGH,POST*2.1,POST*2.1,l);});

  // ---------- ropes: strips that face the camera (as rope-stick.js), and the frayed ends at the knots ----------
  // Lines of points: two under the planks, two for the hands, HAIRS at each knot; k: [side, metres along, how thick, how light].
  const HAIR=8,HP=4,LOW=N+5,SPAN=4,HAND=1+STAND.length*SPAN+3,POINTS=2*LOW+2*HAND+2*HAIR*HP,px={value:.0065};
  const rg=new THREE.BufferGeometry(),buf=(n,s,dyn=true)=>{const a=new THREE.BufferAttribute(new Float32Array(POINTS*2*s),s);if(dyn)a.setUsage(THREE.DynamicDrawUsage);rg.setAttribute(n,a);return a;},RP=buf('position',3),RW=buf('way',3),RK=buf('k',4,false),index=[],Q=new Float64Array(POINTS*3);
  const lines=[];
  function line(n,thick,step,tone){const from=lines.length?lines[lines.length-1].to:0;for(let i=0;i<n;i++)for(const s of [0,1])RK.array.set([s?-1:1,i*step,thick,tone],(from+i)*8+s*4);for(let i=0;i<n-1;i++){const a=(from+i)*2;index.push(a,a+1,a+2,a+2,a+1,a+3);}lines.push({from,to:from+n});return from;}
  const low=[0,1].map(()=>line(LOW,.075,PITCH,1)),hand=[0,1].map(()=>line(HAND,.06,PITCH*EVERY/SPAN,1.08)),hairs=[0,1].map(()=>Array.from({length:HAIR},()=>line(HP,.022,.08,1.35)));
  rg.setIndex(index);
  const ropes=new THREE.Mesh(rg,new THREE.ShaderMaterial({uniforms:{...look.U,px},side:THREE.DoubleSide,
    vertexShader:`uniform float px;attribute vec3 way;attribute vec4 k;varying float e,u,o;varying vec3 p;
      void main(){vec3 c=cameraPosition-position,s=cross(way,c);float l=length(s);s=l>1e-6?s/l:vec3(1.,0.,0.);if(s.y<0.)s=-s;e=k.x;u=k.y;o=k.w;p=position+s*k.x*.5*max(k.z,px*length(c)*min(1.,k.z*30.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:look.common+look.lightsGLSL+dim+rope+`varying float e,u,o;varying vec3 p;
      void main(){float z=length(cameraPosition-p);vec3 N=vec3(0.,.8,.6),c=rope(u*mix(13.,5.,smoothstep(1.5,5.,z)),e,far(p)*.8)*o;c*=e>.45?1.2:e<-.45?.55:1.;gl_FragColor=vec4(deep(haze(c*lit(p,N),p),p),1.);}`}));
  ropes.frustumCulled=false;group.add(ropes);
  const point=(i,x,y,z)=>{i*=3;Q[i]=x;Q[i+1]=y;Q[i+2]=z;};
  function strips(){
    const P=RP.array,W=RW.array;
    for(let l=0;l<lines.length;l++){const from=lines[l].from,to=lines[l].to;for(let i=from;i<to;i++){
      const a=max(from,i-1)*3,b=min(to-1,i+1)*3,c=i*3,k=i*6;
      for(let d=0;d<3;d++){P[k+d]=P[k+3+d]=Q[c+d];W[k+d]=W[k+3+d]=Q[b+d]-Q[a+d];}}}
    RP.needsUpdate=RW.needsUpdate=true;
  }

  // ---------- rope wound round the posts: a ring for every round a knot still holds, and its thick end ----------
  const TURNS=HOLDS+2,RING=4,rings=new THREE.InstancedMesh(new THREE.TorusGeometry(1,.26,6,12).rotateX(PI/2),new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:'varying vec3 p,n;varying vec2 u;void main(){u=uv;vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:look.common+look.lightsGLSL+dim+rope+`varying vec3 p,n;varying vec2 u;void main(){vec3 N=normalize(n),c=rope(u.x*9.,u.y*2.,far(p)*.8)*(1.05-.3*step(.5,fract(u.y+.1)));gl_FragColor=vec4(deep(haze(c*lit(p,N),p),p),1.);}`}),2*TURNS+2*RING);
  rings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);rings.frustumCulled=false;group.add(rings);
  const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),eu=new THREE.Euler(),v3=new V(),s3=new V(),noRing=i=>{m4.makeScale(0,0,0);rings.setMatrixAt(i,m4);};
  const ring=(i,x,y,z,a,b,c,s)=>{rings.setMatrixAt(i,m4.compose(v3.set(x,y,z),q4.setFromEuler(eu.set(a,b,c)),s3.set(s,s*1.15,s)));};
  for(const i of [0,1]){const [x,,z,top]=POSTS[i];for(let k=0;k<RING;k++)ring(2*TURNS+i*RING+k,x,top-.32+k*.06,z,.09*sin(k*2),k,.08*cos(k*3),.15);}
  const tied=[-1,-1];
  function tie(i){
    const k=bridge.knots[i],[x,y,z]=KNOTS[i],m=i?1:-1,on=Math.ceil(k.left);
    for(let j=0;j<HOLDS;j++){
      const n=i*TURNS+j;
      if(j<on)ring(n,x,y-.13+j*.065,z,.13*sin(j*2.4+i),j,.12*cos(j*1.9),.158+.012*sin(j*5));
      // What is left when it is cut: one round, slipped down to its foot.
      else if(k.cut&&j===0)ring(n,x+.03,B[1]+.05,z,.12,0,.1,.19);else noRing(n);
    }
    for(let j=0;j<2;j++)if(k.cut)noRing(i*TURNS+HOLDS+j);else ring(i*TURNS+HOLDS+j,x+.13,y-.02+.05*j,z-m*(.06-.1*j),1.2+.5*j,.5*j*m,1.1-.4*j,.075);
    rings.instanceMatrix.needsUpdate=true;
  }

  // ---------- splinters and bits of rope ----------
  const bits=Array.from({length:BITS},()=>({t:9,life:1,p:[0,0,0],v:[0,0,0],a:[0,0,0],w:0,s:.03,l:.1}));let nb=0,flying=false;
  function burst(at,n,kind,speed){
    for(let i=0;i<n;i++){
      const j=nb++%BITS,b=bits[j];b.t=0;b.life=.7+random()*.9;for(let c=0;c<3;c++){b.p[c]=at[c]+(random()-.5)*.12;b.v[c]=(random()-.5)*2*speed;}b.v[1]+=speed*.6;
      b.a[0]=random()*6;b.a[1]=random()*6;b.w=(random()-.5)*24;b.s=kind?.012+.008*random():.012+.03*random()**2;b.l=.05+.13*random();how.setX(BIT+j,kind);
    }
    how.needsUpdate=true;flying=true;
  }
  const tA=[0,0,0],nA=[0,0,0],aA=[0,0,0];
  function fly(dt){
    if(!flying)return;flying=false;
    for(let j=0;j<BITS;j++){
      const b=bits[j];if(b.t>=b.life){hide(BIT+j);continue;}
      flying=true;b.t+=dt;b.v[1]-=13*dt;for(let c=0;c<3;c++)b.p[c]+=b.v[c]*dt;
      if(b.p[0]>B[0]-.4&&b.p[1]<B[1]+.03&&b.v[1]<0){b.p[1]=B[1]+.03;b.v[1]*=-.3;b.v[0]*=.5;b.v[2]*=.5;b.w*=.4;}
      const x=b.a[0]+=b.w*dt,y=b.a[1],cx=cos(x),sx=sin(x),cy=cos(y),sy=sin(y),k=min(1,(b.life-b.t)/.25);
      tA[0]=cy;tA[1]=0;tA[2]=-sy;nA[0]=sy*sx;nA[1]=cx;nA[2]=cy*sx;aA[0]=sy*cx;aA[1]=-sx;aA[2]=cy*cx;put(BIT+j,b.p[0],b.p[1],b.p[2],tA,nA,aA,b.s*k,b.s*k,b.l*k);
    }
  }

  // ---------- what happens ----------
  let last=0,creak=1,knock=0,ready=false;
  function on(type,d){
    if(!ready)return;
    const v=d.at?near(d.at):near(KNOTS[0]);
    if(type==='snap'){burst(d.at,7,4,1.6);say('climbTick');say('stickHit',.7*v);say('ropeCreak',2*v-.9);}
    else if(type==='held'){burst(d.at,3,4,1);say('stickKnock',v);}
    else if(type==='cut'){burst(d.at,14,4,2.6);say('stickHit',1.2*v);say('ropeCatch');say('pickCreak');}
    else if(type==='fall'){for(let i=0;i<3;i++)burst([B[0]-.6-i,B[1]-.1,Z+(random()-.5)*1.2],7,0,2.2);say('pegSnap');say('pegCreak');say('bombSmash',.9*v);}
    else if(type==='off'){burst(d.at,2,0,1.5);if(bridge.time-knock>.09){knock=bridge.time;say('stickKnock',1.4*v);}}
    else if(type==='slap'){say('bombFall',min(.8,d.v*.08)*v);say('bombSmash',min(1,d.v*.09)*v);}
    else if(type==='land')say('ropeCreak',min(1,d.v*.1));
    if(o.on)o.on(type,d);
  }
  const bridge=R.bridge({F:o.F,rand:o.rand,on}),env={p,across:false,walkers:null},S=bridge;

  // A shot or a pick at what rayHit found, true if it did something to a knot: chips where it struck.
  function struck(h,how){
    const r=how==='pick'?bridge.strike(h):bridge.shoot(h);if(h.kind!=='knot'){burst(h.at,how==='pick'?7:4,0,1.7);say('stickHit',(how==='pick'?1:.6)*near(h.at));}
    return r==='snap'||r==='cut';
  }
  function step(dt,v){
    const t0=performance.now();env.across=!!(v&&v.across);env.walkers=v&&v.walkers||null;bridge.step(dt,env);
    // It creaks softly under who goes over it, when you are near enough to hear.
    if((creak-=dt)<0){creak=.55+random()*.9;const l=env.walkers,n=l?l.length:0,fast=hypot(p.vx,p.vz);
      if(!bridge.fell){if(S.on&&fast>1)say('ropeCreak',-.75+.45*random()+fast*.03);else if(n){const d=hypot(l[0][0]-p.x,l[0][1]-p.z);if(d<14)say('ropeCreak',-1.05+.35*random()+(14-d)*.015);}}}
    stats.step+=(performance.now()-t0-stats.step)*.05;
  }

  // ---------- drawn ----------
  let asleep=false;
  function draw(dt){
    const X=bridge.nodes,E=bridge.ends,M=bridge.M,t=bridge.time;
    for(let i=0;i<N;i++){const g=bridge.place(i),q=SIZE[i];if(g.st===2)hide(i);else put(i,g.c[0]+g.a[0]*q[3],g.c[1]+g.a[1]*q[3],g.c[2]+g.a[2]*q[3],g.t,g.n,g.a,q[0],q[1],q[2]);}
    for(let s=0;s<2;s++){
      const m=s?1:-1,P=POSTS[s],f=low[s],b=s*M*3,h=hand[s];
      point(f,P[0],A[1]+.1,P[2]);for(let j=0;j<M;j++)point(f+1+j,X[b+j*3],X[b+j*3+1]-(j&&j<=N?.03:0),X[b+j*3+2]);
      // From the top of one upright to the next, a little slack; more when they come together.
      let x=P[0],y=P[3]-.2,z=P[2];point(h,x,y,z);
      for(let k=0;k<STAND.length;k++){
        const g=bridge.planks[STAND[k]],T=TALL,c=m*(HALF+.05),u=UP+k*2+s,X1=g.c[0]+g.a[0]*c+g.n[0]*T,Y1=g.c[1]+g.a[1]*c+g.n[1]*T,Z1=g.c[2]+g.a[2]*c+g.n[2]*T;
        put(u,g.c[0]+g.a[0]*c+g.n[0]*(T/2-.02),g.c[1]+g.a[1]*c+g.n[1]*(T/2-.02),g.c[2]+g.a[2]*c+g.n[2]*(T/2-.02),g.a,g.t,g.n,.06,.06,T+.14);
        const l=PITCH*(k?EVERY:2.6),d=hypot(X1-x,Y1-y,Z1-z),sag=.045+.42*sqrt(max(0,l*l-d*d));
        for(let j=1;j<=SPAN;j++){const v=j/SPAN;point(h+k*SPAN+j,x+(X1-x)*v,y+(Y1-y)*v-sag*4*v*(1-v),z+(Z1-z)*v);}x=X1;y=Y1;z=Z1;
      }
      for(let j=1;j<4;j++)point(h+STAND.length*SPAN+j,E[s*12+j*3],E[s*12+j*3+1],E[s*12+j*3+2]);
      // Loose fibres at the knot: two from the start, one more for every round that went, and they whip as it goes.
      const k=bridge.knots[s],K=KNOTS[s],n=2+HOLDS-Math.ceil(k.left)+(k.cut?1:0),whip=exp(-k.since*2.6);
      for(let j=0;j<HAIR;j++){
        const a=-.9+j*2.399,r=k.cut?.125:.17,e=hairs[s][j],l=.13+.19*((j*.618+.3)%1);if(j>=n){for(let c=0;c<HP;c++)point(e+c,K[0],-500,K[2]);continue;}
        const sw=.16*sin(t*1.3+j*2+s)+(j>=n-2?1.1:.35)*whip*sin(k.since*26+j),dx=cos(a+sw),dz=sin(a+sw),y0=K[1]-.13+(j*.37%1)*.28;
        for(let c=0;c<HP;c++){const v=c/(HP-1);point(e+c,K[0]+dx*(r-.02+l*v*(1-.35*v)),y0-l*v*v*(1.1-.8*whip)+.05*v,K[2]+dz*(r-.02+l*v*(1-.35*v)));}
      }
    }
    strips();for(let i=0;i<2;i++)if(tied[i]!==bridge.knots[i].left){tied[i]=bridge.knots[i].left;tie(i);}
  }
  function view(camera){
    if(!group.visible)return;const t0=performance.now(),dt=max(0,min(.1,bridge.time-last));last=bridge.time;
    px.value=1.25*2*tan(camera.fov*PI/360)/270;
    // (At rest only the fibres stir: drawn anew when you are near enough to see that.)
    const still=S.calm&&!flying&&!S.loose,close=hypot(camera.position.x-KNOTS[0][0],camera.position.z-Z)<9;
    if(!still||close||!asleep){fly(dt);draw(dt);wood.instanceMatrix.needsUpdate=true;}asleep=still;
    const ms=performance.now()-t0;stats.view+=(ms-stats.view)*.05;stats.most=max(stats.most,ms);
  }
  function reset(){bridge.reset();for(const b of bits)b.t=9;flying=true;fly(0);asleep=false;draw(0);wood.instanceMatrix.needsUpdate=true;stats.most=0;}
  // (Once down and up again before the play, unseen: the browser has it all worked out by then.)
  for(const i of [0,1])bridge.kick(24,Z,1);bridge.step(1/120,{across:true});bridge.blast({x:27,y:24,z:Z});for(let i=0;i<150;i++){bridge.step(1/60,env);if(i%5===0)draw(1/60);}
  reset();ready=true;
  return {floorAt:bridge.floor,rayHit:bridge.rayHit,shoot:h=>struck(h,'round'),strike:h=>struck(h,'pick'),blast:bridge.blast,hold:bridge.hold,step,view,reset,group,bridge,stats,
    get whole(){return bridge.whole;},get fell(){return bridge.fell;},get on(){return bridge.on;}};
}
