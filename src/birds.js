'use strict';
// BIRDS THAT LIVE ON HIM (?level=journey; for any other level: birds(level, {...}), at the end of this file). They pass by while one climbs: jackdaws, white gulls from the lake, swifts by day and in the evening, a pale owl and one very large slow one by night, a flock far off;
// some sit on his ledges, his iron and in his trees, and fly up as his foot comes down or as one comes near. They are only there: nothing they do touches or hurts anybody. (Should there ever be enemies that fly: nothing of this is for them.)
// birdRules: who comes when, and how they fly: pure (Node-tested: tests/birds-tests.js). birdTones: their sounds as samples, plain arithmetic, no files (pure). birdShapes: their bodies as numbers (pure). birds(): all of it in play and as seen: one draw call, everything that moves of a bird is moved in the shader.
const birdRules=(()=>{
  const {min,max,abs,hypot,sin,cos,exp,sqrt,PI,floor,atan2,asin}=Math,TAU=2*PI,ease=(a,b,v)=>{const k=min(1,max(0,(v-a)/(b-a)));return k*k*(3-2*k);};
  // As in life. span: from tip to tip (m); v: how fast (m/s); beat: strokes of the wings a second; turn: how tightly (rad/s); far: so far off it comes, and so far off it is gone (m: a dot there); room: so far it keeps from rock, and more from you (m);
  // flap, glide: how long it does the one and the other (s); near: how far from you it passes (m, from .. to; most of them at BEST); pale: it stands out against woods and water, the dark ones only against the sky; shy: nearer than that you scare one that sits (m).
  const KINDS={
    swift:{id:0,span:.56,v:[13,16.5],beat:7.6,turn:2.2,far:[170,260],room:4,flap:[.8,2.2],glide:[.9,2.6],near:[9,24],shy:9,sits:1.1},
    daw:{id:1,span:.76,v:[9.5,12.5],beat:4.4,turn:1.7,far:[190,330],room:4,flap:[1.4,3.4],glide:[.8,2.6],near:[9,24],shy:10,sits:.62},
    great:{id:2,span:2.6,v:[12,13.5],beat:1.45,turn:.55,far:[330,800],room:11,flap:[1.4,2.3],glide:[7,14],near:[22,52],shy:30,sits:.8},
    owl:{id:3,span:.95,v:[7,9],beat:2.7,turn:1.2,far:[120,190],room:5,flap:[1.2,2.6],glide:[1.4,3.2],near:[9,22],shy:12,sits:1.05},
    gull:{id:4,span:1.04,v:[9.5,12],beat:2.9,turn:1.35,far:[240,420],room:4.5,flap:[1.4,3],glide:[1.6,4.2],near:[9.5,24],shy:14,sits:.22,pale:true}};
  // Who comes at which hour (k: 0 day .. 1 deep night, night.js): [kind, from, to so many, weight, how]. how: 'visit': they come, pass you some times (GATES), and go on; 'soar': round and round in the wind, far out, then once past you.
  // 'chase': two swifts after one another, close along the wall past you. PAUSE: s from one visit to the next; CHASE: s between two chases (by night none); FLOCK: s between two flocks far off, and how many are in one; LINE: the same of the long lines across the evening light.
  const HOURS=[
    {to:.12,cast:[['gull',1,3,.42,'visit'],['daw',2,5,.32,'visit'],['swift',3,5,.26,'visit']],PAUSE:[2,7],FLOCK:[34,70,9,17],CHASE:[22,40]},
    {to:.70,cast:[['swift',4,7,.40,'visit'],['daw',3,6,.36,'visit'],['gull',1,2,.14,'visit'],['great',1,1,.10,'soar']],PAUSE:[2,7],FLOCK:[34,70,9,17],CHASE:[22,40],LINE:[70,130,12,20]},
    {to:.93,cast:[['owl',1,1,.62,'visit'],['daw',1,2,.38,'visit']],PAUSE:[12,24],FLOCK:[150,260,4,7]},
    {to:9,cast:[['great',1,1,.46,'soar'],['daw',1,2,.30,'visit'],['owl',1,1,.24,'visit']],PAUSE:[12,24],FLOCK:[150,260,4,7]}],hour=k=>HOURS.find(h=>k<h.to);
  // HANGS: so many of the visits of few (1: all) begin with this: they hang in the wind of his walk beside you, hardly moving, as gulls do beside a ship.
  // CLOSE: so near the rock the two go that chase each other along the wall (m).
  // MOST: never more of them. YOU: nearer than so far to your eyes no way of theirs leads (m). WASH: how much of his own moves the air does not make with him: so they seem to drop as he lifts his foot. ALARM: when his foot comes down so many of those that sit fly up (0..1).
  const BEST=12.5,MOST=60,GATES=[2,3],SEEN=2.2,LONG=60,CLOSE=1.9,HANGS=1,YOU=6.5,WASH=.32,ALARM=.42,N=256,W=8;

  // o: {seed, clear(x, y, z): metres to the nearest rock there (a true distance or less; at any moment: birds do not reckon with his arms), fine(x, y, z): the same, exact, near you, or none, put(perch, i, out): where the i-th place of a perch is now, or none,
  //   mix: false: nobody comes by himself (only those told to)}. All in one frame, metres.
  // step(dt, E): E: {eye, vel: how fast you go, look: [x, y, z axes of the camera: right, up, back], tan: [half the picture's width, its height, at 1 m], up, out: away from the rock, k: the hour, wash: how fast he moves you, wind: which way he goes (unit): whoever hangs in the wind looks there; light: from where the light falls on the wall before you (unit), or null, landed: his foot has just come down}.
  // S.birds: [{x, y, z, F: which way it looks, bank, phase, A: how much it flaps, fold: its wings (1: shut), tail, head, turn: its head, size: 0..1, K}]; S.said: what is to be heard, [{e, b}]: take them out.
  function make(o){
    let seed=o.seed||77;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),I=(a,b)=>a+floor((b-a+1)*rnd()*.999999),V=()=>[0,0,0],clear=o.clear,fine=o.fine||null;
    const S={birds:[],groups:[],perches:[],said:[],t:0,next:R(2,4),nextFlock:R(8,16),nextChase:R(12,20),visits:0,passes:0,brushes:0,chases:0,lines:0,meet:true,nextLine:R(6,14),pushed:0,asks:0};let E=null;
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{const l=hypot(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l;return v;},far=p=>hypot(p[0]-E.eye[0],p[1]-E.eye[1],p[2]-E.eye[2]),ask=(x,y,z)=>{S.asks++;return clear(x,y,z);},rock=(x,y,z)=>fine?min(ask(x,y,z)+8,fine(x,y,z)):ask(x,y,z);/* (as exactly as it is known) */
    // Away from the rock there (unit), by what `f` says.
    const away=(f,x,y,z,h,n)=>{n[0]=f(x+h,y,z)-f(x-h,y,z);n[1]=f(x,y+h,z)-f(x,y-h,z);n[2]=f(x,y,z+h)-f(x,y,z-h);if(hypot(n[0],n[1],n[2])<1e-6)n[1]=1;S.asks+=6;return unit(n);};
    // Aside from you, square to up and out.
    const aside=V(),sides=()=>{const u=E.up,n=E.out;aside[0]=u[1]*n[2]-u[2]*n[1];aside[1]=u[2]*n[0]-u[0]*n[2];aside[2]=u[0]*n[1]-u[1]*n[0];return unit(aside);};
    const at=(a,n,s,u,out=V())=>{for(let i=0;i<3;i++)out[i]=a[i]+E.out[i]*n+aside[i]*s+E.up[i]*u;return out;};
    // Where in your picture a place is: 0 its middle, 1 its edge, more: outside, up to 9: behind you.
    const q0=V();function seen(p){for(let i=0;i<3;i++)q0[i]=p[i]-E.eye[i];const z=-dot(q0,E.look[2]);if(z<.1)return 9;return max(abs(dot(q0,E.look[0]))/z/E.tan[0],abs(dot(q0,E.look[1]))/z/E.tan[1]);}
    // Is there no rock between you and it?
    function sees(p){const e=E.eye,l=far(p);if(l<1)return true;const x=(p[0]-e[0])/l,y=(p[1]-e[1])/l,z=(p[2]-e[2])/l;let t=1.3;for(let i=0;i<16&&t<l-.5;i++){const X=e[0]+x*t,Y=e[1]+y*t,Z=e[2]+z*t,d=ask(X,Y,Z),f=fine?fine(X,Y,Z):d+1.2;if(f<.05||d<-6)return false;t+=max(1.2,min(f,d+2)*.9);}return true;}

    // ---------- a group: one that leads, the others behind it on the same way, each a little aside ----------
    function group(kind,n,st){
      const K=KINDS[kind],g={K,kind,st,n,p:V(),d:[0,0,1],w:[0,0],v:R(...K.v),cruise:R(...K.v),to:V(),n0:V(),push:0,look:0,turn:st==='far'?.45:K.turn,room:K.room+(n>1?1.5:0),bank:0,shift:V(),t:0,age:0,gates:I(...GATES),gate:null,best:0,try:null,via:0,open:1,call:R(.5,3),home:null,birds:[],
        ring:new Float64Array(N*W),head:0,told:-1,C:V(),u:V(),hangs:n<4&&K.span<1.2&&kind!=='swift'&&rnd()<HANGS?1:0,seen:0,glance:0,side:rnd()<.5?-1:1,round:0,rad:0,wide:1,rare:.012};
      return g;
    }
    function bird(g,i,wide=1,long=1){
      const K=g.K,s=sqrt(K.span/.76),b={K,g,i,x:0,y:0,z:0,F:[0,0,1],v:V(),was:V(),bank:0,phase:R(0,TAU),A:1,fold:0,tail:.4,head:0,turn:0,size:0,own:rnd(),beat:K.beat*R(.93,1.07),on:true,left:R(.3,2),lag:i?(.10+.17*i**.8*R(.7,1.3))*long:0,a:i?(i%2?1:-1)*R(.8,1.5+.45*sqrt(i))*wide*s:0,u:i?R(-.9,.9)*wide*s:0,
        am:i?R(.25,.6)*wide:.12,f:[R(.9,1.7),R(.7,1.5),R(.5,1.1)],o:[R(0,6),R(0,6),R(0,6)],off:null,wind:0,e:V(),m:V(),ev:V(),last:0,seat:null,land:null,idle:0,nod:R(0,3),fresh:true,look:floor(R(0,5))};
      b.x=g.p[0];b.y=g.p[1];b.z=g.p[2];g.birds.push(b);S.birds.push(b);return b;
    }
    const start=(g,p,d,v=0)=>{for(let i=0;i<3;i++){g.p[i]=p[i];g.d[i]=d[i];}unit(g.d);g.head=0;g.told=-1;g.shift.fill(0);if(v)for(const t of [12,1.5]){const o=g.ring,k=(g.head++)*W;o[k]=S.t-t;for(let i=0;i<3;i++){o[k+1+i]=g.p[i]-g.d[i]*v*t;o[k+4+i]=g.d[i];}o[k+7]=0;}tell(g,true);};/* (v: so fast it has come: those behind it are on the same way) */
    // Its way so far: [when, where, which way, how banked], the newest at head - 1.
    function tell(g,first){if(!first&&S.t-g.told<g.rare)return;g.told=S.t;const a=g.ring,k=(g.head++%N)*W;a[k]=S.t;for(let i=0;i<3;i++){a[k+1+i]=g.p[i]-g.shift[i];a[k+4+i]=g.d[i];}a[k+7]=g.bank;}
    const P=V(),D=V();let bank0=0;
    function back(g,b,t){
      const a=g.ring,last=g.head-1,lo=max(0,g.head-N+2);let i=min(last,max(lo,b.last));while(i<last&&a[(i+1)%N*W]<=t)i++;while(i>lo&&a[i%N*W]>t)i--;b.last=i;const k=i%N*W;
      if(i>=last){for(let j=0;j<3;j++){P[j]=g.p[j];D[j]=g.d[j];}bank0=g.bank;return;}
      const m=(i+1)%N*W,f=min(1,max(0,(t-a[k])/(a[m]-a[k]||1)));for(let j=0;j<3;j++){P[j]=a[k+1+j]*(1-f)+a[m+1+j]*f+g.shift[j];D[j]=a[k+4+j]*(1-f)+a[m+4+j]*f;}bank0=a[k+7]*(1-f)+a[m+7]*f;
    }

    // ---------- the one that leads ----------
    const q=V(),n1=V(),x1=V();
    function lead(g,dt){
      const K=g.K,p=g.p,d=g.d,u=E.up,room=g.room*ease(-.3,2.6,g.age);
      for(let i=0;i<3;i++)q[i]=g.to[i]-p[i];unit(q);
      // Never steeply up, unless it has just left its seat.
      const flat=()=>{const s=dot(q,u),hi=g.age<1.6&&g.rose?.85:.5,to=max(-.72,min(hi,s));if(to!==s){const l=sqrt(max(1e-6,1-s*s)),k=sqrt(1-to*to)/l;for(let i=0;i<3;i++)q[i]=(q[i]-u[i]*s)*k+u[i]*to;unit(q);}};flat();
      // The rock: the nearer, the less it goes towards it; nearer than its room: away from it.
      const wide=6+g.v/g.turn*.9;/* (so far off it begins to turn) */g.look-=g.v*dt;if(g.look<=0){const l=g.v*(.45+.7/g.turn),a=ask(p[0],p[1],p[2]),b=ask(p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l),f=min(a,b)-room;if(f<wide){g.free=f;away(clear,p[0],p[1],p[2],2.5,g.n0);if(b<a-l*.6){away(clear,p[0]+d[0]*l*.7,p[1]+d[1]*l*.7,p[2]+d[2]*l*.7,2.5,n1);for(let i=0;i<3;i++)g.n0[i]+=n1[i]*.7;unit(g.n0);}g.look=f<6?0:g.v*.05;}else{g.free=99;g.look=(f-wide+1)*.6;}}
      if(g.free<wide){const want=min(.95,.75-g.free/wide*1.75),s=dot(q,g.n0);if(s<want){/* (as far round as it must, no farther) */const k=sqrt(max(0,1-want*want)/max(1e-4,1-s*s));for(let i=0;i<3;i++)q[i]=(q[i]-g.n0[i]*s)*k+g.n0[i]*want;unit(q);flat();}}
      // You: never through where you are, or will be.
      {const e=E.eye,w=E.vel,a=K.room+YOU-3.5;let rr=0,rv=0,vv=1e-6;for(let i=0;i<3;i++){const r=p[i]-e[i],s=d[i]*g.v-w[i];rr+=r*r;rv+=r*s;vv+=s*s;}if(rr<3600){const t=min(1.6,max(0,-rv/vv));for(let i=0;i<3;i++)x1[i]=p[i]-e[i]+(d[i]*g.v-w[i])*t;const l=hypot(x1[0],x1[1],x1[2]);if(l<a){if(l<.5)for(let i=0;i<3;i++)x1[i]=u[i]+E.out[i];unit(x1);const k=3*(1-l/a);for(let i=0;i<3;i++)q[i]+=x1[i]*k;unit(q);flat();}}}
      // It turns, softly: round (w[0]) and up or down (w[1]), each by itself: never over its back. (Has it to turn right round, it goes on the way it has begun.)
      {const s=max(-.999,min(.999,dot(d,u))),t=max(-.999,min(.999,dot(q,u)));let x=0,y=0;n1[0]=u[1]*d[2]-u[2]*d[1];n1[1]=u[2]*d[0]-u[0]*d[2];n1[2]=u[0]*d[1]-u[1]*d[0];/* (its left, level) */for(let i=0;i<3;i++){x+=n1[i]*q[i];y+=(d[i]-u[i]*s)*q[i];}
        let e=atan2(x,y);if(abs(e)>(g.free<6?.7:2.3)&&abs(g.w[0])>.15&&e*g.w[0]<0)e+=e<0?TAU:-TAU;const tight=g.turn*(g.free<5?1.8:1),k=1-exp(-dt/.22),h=asin(s),lim=(v,m)=>max(-m,min(m,v));
        g.w[0]+=(lim(e*2.4,tight)-g.w[0])*k;g.w[1]+=(lim((asin(t)-h)*2.4,tight*.75)-g.w[1])*k;
        const l=sqrt(1-s*s)||1e-6,yaw=g.w[0]*dt,to=max(-.86,min(g.age<2&&g.rose?1.15:.62,h+g.w[1]*dt)),c=cos(to)/l,cy=cos(yaw)*c,sy=sin(yaw)*c,m=sin(to);for(let i=0;i<3;i++)d[i]=(d[i]-u[i]*s)*cy+n1[i]*sy+u[i]*m;unit(d);}
      const up=dot(d,u),v=g.cruise*(1-.28*up)*(g.st==='land'?.7:1);g.v+=max(-5*dt,min((g.age<2?7:3)*dt,v-g.v));
      // (He goes, the air does not all go with him.)
      let s=WASH;for(let i=0;i<3;i++)n1[i]=-E.wash[i]*s;if(g.free<12){const m=dot(n1,g.n0);if(m<0)for(let i=0;i<3;i++)n1[i]-=g.n0[i]*m;}
      // (Too near all the same: the air itself carries it off the rock.)
      const off=g.age<2.6&&g.rose?0:max(0,min(10,-1.3*g.free));g.off=(g.off||0)+(off-(g.off||0))*(1-exp(-dt/.12));
      for(let i=0;i<3;i++){g.shift[i]+=n1[i]*dt;p[i]+=(d[i]*g.v+n1[i]+(g.n0[i]*.6+E.out[i]*.4)*g.off)*dt;}
      g.bank+=(max(-1.15,min(1.15,-atan2(g.w[0]*g.v,9.8)))-g.bank)*(1-exp(-dt/.22));tell(g);
    }

    // The one of the two that is chased: along the wall from one side to the other, over you or under you, CLOSE m from the rock whatever that does (it feels for it ahead), up and down as it dodges; then out and away.
    function skim(g,dt){
      const p=g.p,u=E.up,n=E.out,m=-g.side,v=g.v;let a=0,h=0;for(let i=0;i<3;i++){const x=p[i]-E.eye[i];a+=x*aside[i];h+=x*u[i];}a*=g.side;
      let c=99;for(const [t,o] of [[0,0],[.16,.1],[.34,.4],[.6,1]]){const l=m*v*t;c=min(c,rock(p[0]+aside[0]*l,p[1]+aside[1]*l,p[2]+aside[2]*l)+o);}
      const to=CLOSE+max(0,a-15)*.22+max(0,-12-a)*.75,lim=(x,m)=>max(-m,min(m,x)),k=x=>lim(x,55*dt);g.w[0]+=k(max(-5.5,min(10,(to-c)*4.5))-g.w[0]);g.w[1]+=k(lim((g.up0+.9*sin(g.age*4.4)-h)*2.6,6)-g.w[1]);
      let l=0;for(let i=0;i<3;i++){g.to[i]=aside[i]*m*v+n[i]*g.w[0]+u[i]*g.w[1];l+=g.to[i]**2;p[i]+=g.to[i]*dt;}l=sqrt(l);for(let i=0;i<3;i++)g.d[i]=g.to[i]/l;
      g.bank+=(lim((g.w[0]*m*.10+.75*sin(g.age*4.4+.9)),1.15)-g.bank)*(1-exp(-dt/.1));tell(g);g.age+=dt;g.open=1;if(a<13&&!g.cried){g.cried=true;g.call=0;}
      if(a<-28){g.w[0]=g.w[1]=0;g.look=0;g.free=99;leave(g);}
    }

    // In the wind of his walk: they look where he goes and stay where you are, a little up, a little down.
    function hang(g,dt){
      const p=g.p,t=S.t,w=E.wind||aside;g.age+=dt;g.t+=dt;g.open=min(1,g.open+dt/2.5);let l=0;
      for(let i=0;i<3;i++){const x=E.eye[i]+g.gate[i]+E.up[i]*(1.1*sin(t*.83+g.rad)+.5*sin(t*1.9))+w[i]*1.6*sin(t*.47+g.rad)+E.out[i]*(.5+.6*sin(t*.61))-p[i];x1[i]=x*.8;l+=x*x;}l=sqrt(l);const k=min(1,9/(l*.8+1e-6));let yaw=0;
      for(let i=0;i<3;i++){const a=(x1[i]*k-g.u[i])*1.7,b=max(-7,min(7,a));g.u[i]+=b*dt;p[i]+=(g.u[i]-E.wash[i]*WASH*.5)*dt;g.shift[i]-=E.wash[i]*WASH*.5*dt;}
      {const u=E.up,d=g.d,s=dot(d,u);n1[0]=u[1]*d[2]-u[2]*d[1];n1[1]=u[2]*d[0]-u[0]*d[2];n1[2]=u[0]*d[1]-u[1]*d[0];let x=0,y=0;for(let i=0;i<3;i++){x+=n1[i]*w[i];y+=(d[i]-u[i]*s)*w[i];}/* (round into the wind, level, no faster than it could) */const e=max(-1.3,min(1.3,atan2(x,y)*1.6));g.w[0]+=(e-g.w[0])*(1-exp(-dt/.25));const a=g.w[0]*dt,c=cos(a),z=sin(a),m=s*exp(-dt*1.5);for(let i=0;i<3;i++)d[i]=(d[i]-u[i]*s)*c+n1[i]*z+u[i]*m;unit(d);}n1[0]=E.up[1]*g.d[2]-E.up[2]*g.d[1];n1[1]=E.up[2]*g.d[0]-E.up[0]*g.d[2];n1[2]=E.up[0]*g.d[1]-E.up[1]*g.d[0];yaw=dot(n1,x1)*k-dot(n1,g.u);
      g.bank+=(max(-.5,min(.5,-yaw*.11))-g.bank)*(1-exp(-dt/.35));g.v=max(2.5,g.v-dt*4);tell(g);if((g.glance-=dt)<0){g.glance=.25;if(seen(p)<.95&&sees(p))g.seen+=.25;if(far(p)>34||rock(p[0],p[1],p[2])<1.7)g.t=99;}
      if(g.t>g.rounds||g.seen>5.5){if(g.soon){if(g.seen<1.2&&g.t<99){g.hangs=1;g.tries=0;g.turned=-(g.turned||(dot(g.gate,aside)<0?-1:1));}else g.soon=false;}/* (the first ones, not seen yet: round behind you to your other side) */g.st='visit';g.room=g.K.room+(g.n>1?1.5:0);g.gate=null;g.t=0;g.via=1.2;g.look=0;g.free=99;g.w[0]=g.w[1]=0;g.gates=1;g.v=max(3,dot(g.u,g.d));for(let i=0;i<3;i++)g.to[i]=p[i]+g.d[i]*30+E.out[i]*16;}
    }

    // ---------- the others, and each of them ----------
    const s1=V(),u1=V(),v1=V(),f1=V(),z=V();
    function fly(g,b,dt){
      const t=S.t-b.lag,u=E.up;back(g,b,t);
      // Its own place beside that way, never quite still.
      s1[0]=u[1]*D[2]-u[2]*D[1];s1[1]=u[2]*D[0]-u[0]*D[2];s1[2]=u[0]*D[1]-u[1]*D[0];unit(s1);u1[0]=D[1]*s1[2]-D[2]*s1[1];u1[1]=D[2]*s1[0]-D[0]*s1[2];u1[2]=D[0]*s1[1]-D[1]*s1[0];
      const k=g.open,A=b.a*k+b.am*k*sin(S.t*b.f[0]+b.o[0]),B=b.u*k+b.am*.7*k*sin(S.t*b.f[1]+b.o[1]),C=b.am*1.2*k*sin(S.t*b.f[2]+b.o[2]);for(let i=0;i<3;i++)z[i]=P[i]+s1[i]*A+u1[i]*B+D[i]*C;
      let since=9;if(b.off){since=S.t-g.from-b.lag;const w=1-ease(0,2.3,since);if(w<=0)b.off=null;else for(let i=0;i<3;i++)z[i]+=b.off[i]*w;}
      if(b.land){const l=b.land,w=min(1,(l.t+=dt)/l.T),a=w*w,c=a*w,h0=2*c-3*a+1,h1=c-2*a+w,h2=3*a-2*c,h3=c-a;if(o.put)o.put(g.home,b.seat,l.to);for(let i=0;i<3;i++)z[i]=h0*l.at[i]+h1*l.T*l.v[i]+h2*l.to[i]+h3*l.T*l.end[i];}
      // Too near to the rock or to you in spite of all: softly aside. (Not where it sits down, or gets up.)
      const near=!b.land&&since>1.2;if(near&&(b.look=(b.look+1)%4)===0){const d=far(z);b.m[0]*=.86;b.m[1]*=.86;b.m[2]*=.86;
        if(fine&&d<42){const x=z[0]+b.e[0],y=z[1]+b.e[1],w=z[2]+b.e[2],r=fine(x,y,w),need=b.K.span*.8+1;if(r<need){away(fine,x,y,w,.6,n1);S.pushed++;for(let i=0;i<3;i++)b.m[i]+=n1[i]*(need-r+.4);}}
        
        if(d<14){let l=0;for(let i=0;i<3;i++){n1[i]=z[i]+b.e[i]+b.v[i]*.35-E.eye[i]-E.vel[i]*.35;l+=n1[i]*n1[i];}l=sqrt(l);const need=b.K.span*.5+3.4;if(l<need){unit(n1);for(let i=0;i<3;i++)b.m[i]+=n1[i]*(need-l+.5);}}}
      {const l=hypot(b.m[0],b.m[1],b.m[2]);if(l>4)for(let i=0;i<3;i++)b.m[i]*=4/l;const w=b.land?3:7;for(let i=0;i<3;i++){const e=b.land?0:b.m[i];b.ev[i]+=max(-80,min(80,w*w*(e-b.e[i])-2*w*b.ev[i]))*dt;b.e[i]+=b.ev[i]*dt;z[i]+=b.e[i];}}
      if(b.fresh){b.fresh=false;for(let i=0;i<3;i++){b.was[i]=z[i];b.v[i]=D[i]*g.v;b.F[i]=D[i];}}
      const h=1-exp(-dt/.09);for(let i=0;i<3;i++){v1[i]=(z[i]-b.was[i])/dt;b.v[i]+=(v1[i]-b.v[i])*h;b.was[i]=z[i];}b.x=z[0];b.y=z[1];b.z=z[2];
      const hangs=g.st==='hang';b.wind+=((hangs?1:0)-b.wind)*(1-exp(-dt/.6));const fast=hypot(b.v[0],b.v[1],b.v[2]),climb=dot(b.v,u),slow=(1-ease(2.5,7,fast))*(1-b.wind);
      // It looks where it goes; slow, it stands upright on its wings.
      if(fast>.3){for(let i=0;i<3;i++)f1[i]=b.v[i]/fast;const s=dot(f1,u);if(slow>0){for(let i=0;i<3;i++)f1[i]=(f1[i]-u[i]*s*slow)+u[i]*slow*.75;}else if(!b.on)for(let i=0;i<3;i++)f1[i]+=u[i]*.05;if(b.wind>.01)for(let i=0;i<3;i++)f1[i]=f1[i]*(1-b.wind)+(g.d[i]+u[i]*.09)*b.wind;unit(f1);const r=1-exp(-dt/(b.land||since<1?.10:.13));for(let i=0;i<3;i++)b.F[i]+=(f1[i]-b.F[i])*r;unit(b.F);}
      const roll=bank0*(1-slow)+.16*sin(S.t*b.f[0]*1.1+b.o[1])*(b.on?.6:1.3);b.bank+=(roll-b.bank)*(1-exp(-dt/.15));
      // Its wings: some strokes, then it glides; up, or slow, it has to work.
      const hard=since<2.4||b.land;if(b.i===0||g.n<8||(b.left-=0)>-1){if((b.left-=dt)<0){b.on=!b.on;b.left=R(...(b.on?b.K.flap:b.K.glide));}}
      const on=hard||climb>1.1||b.on&&!(climb<-2.2)&&(!hangs||b.left<.7);b.A+=((on?hard?1.18:climb>.6?1:.82:0)-b.A)*(1-exp(-dt/(on?.10:.20)));const was=b.phase;b.phase+=TAU*b.beat*(hard?1.38:.94+.03*max(0,climb))*dt*(b.A>.03?1:0);if(b.A>.35&&floor(was/TAU)!==floor(b.phase/TAU))b.stroke=true;if(b.phase>TAU*64)b.phase-=TAU*64;
      const shut=b.land?ease(.93,1,b.land.t/b.land.T):since<9?1-ease(0,.2,since):0;b.fold+=(shut-b.fold)*(1-exp(-dt/.05));b.tail+=((b.land||since<1?1:.30+.5*min(1,abs(bank0))+.25*slow)-b.tail)*(1-exp(-dt/.2));b.head*=exp(-dt*5);b.turn*=exp(-dt*5);
      b.size=min(1,b.size+dt/(b.grow||1.2));
    }

    // ---------- those that sit ----------
    function sit(g,b,dt){
      if(o.put)o.put(g.home,b.seat,z);b.x=b.was[0]=z[0];b.y=b.was[1]=z[1];b.z=b.was[2]=z[2];b.v.fill(0);b.fold=1;b.A=0;b.size=1;b.tail+=((b.flick>0?.7:.15)-b.tail)*(1-exp(-dt*9));b.flick=(b.flick||0)-dt;b.bank*=exp(-dt*6);
      const u=E.up;for(let i=0;i<3;i++)f1[i]=(E.out[i]*cos(b.face)+aside[i]*sin(b.face))*cos(b.K.sits)+u[i]*sin(b.K.sits);unit(f1);const r=1-exp(-dt*7);for(let i=0;i<3;i++)b.F[i]+=(f1[i]-b.F[i])*r;unit(b.F);
      // It looks round, now and then it pecks, or turns.
      if((b.idle-=dt)<0){b.idle=R(.5,2.6);b.toTurn=R(-1.1,1.1);b.toHead=rnd()<.24?.9:R(-.15,.2);if(rnd()<.12)b.face+=R(-1.2,1.2);if(rnd()<.2)b.flick=.16;}
      const h=1-exp(-dt*13);b.turn+=((b.toTurn||0)-b.turn)*h;b.head+=((b.toHead||0)-b.head)*h;
    }
    const mid=V(),spot=(h,i,p)=>{if(o.put)o.put(h,i,p);return p;};
    // Up they go. from: nobody, or what scared them.
    function rise(g){
      const h=g.home;for(const b of g.birds)spot(h,b.seat,b.was);const lead0=g.birds[0];start(g,lead0.was,at([0,0,0],.62,.45*g.side,.62));g.st='visit';g.rose=true;g.age=0;g.v=2.2;g.cruise=R(...g.K.v);g.w.fill(0);g.from=S.t;g.open=0;g.gates=I(1,2);g.gate=null;g.via=1.6;g.bank=0;g.look=0;g.free=99;
      for(let i=0;i<3;i++)g.to[i]=g.p[i]+g.d[i]*40;let n=0;for(const b of g.birds){b.last=0;b.off=[0,1,2].map(i=>b.was[i]-g.p[i]);b.lag=n?.10+min(.11*n,1.5*n/g.n)*R(.6,1.4):0;n++;b.fresh=false;b.land=null;b.on=true;b.left=R(2.5,4);b.v.fill(0);b.e.fill(0);b.m.fill(0);b.ev.fill(0);}
      h.taken=null;g.was=h;g.home=null;S.said.push({e:'up',b:lead0,n:g.n});g.call=R(.25,.7);
    }
    // A perch: {places: how many, [..own]}. n of a kind sit down there, at once.
    function seat(h,kind,n){
      n=min(n,h.places);if(h.taken||!(n>0)||S.birds.length+n>MOST)return null;const g=group(kind,n,'sit');h.taken=g;g.home=h;const l=[...Array(h.places).keys()];for(let i=0;i<n;i++){const b=bird(g,i,n>7?1.7:1);b.seat=l.splice(floor(rnd()*l.length),1)[0];b.face=R(-1.3,1.3);b.idle=R(0,2);b.fold=1;b.F=[...E?E.out:[0,0,1]];b.A=0;}
      g.sat=S.t;S.groups.push(g);return g;
    }
    // Down to a free perch, one that is seen from where you are if there is one, never right beside you.
    function nest(g){let best=null,b=0;for(const h of S.perches){if(h.taken||h===g.was&&rnd()<.7)continue;spot(h,0,mid);const d=far(mid),l=hypot(mid[0]-g.p[0],mid[1]-g.p[1],mid[2]-g.p[2]);if(d<g.K.shy+6||d>85||l>120)continue;const k=(seen(mid)<1?1:.35)*(1-d/120)*(sees(mid)?1:.2)*(.7+.3*rnd());if(k>b){b=k;best=h;}}return best;}
    function settle(g){const h=g.home,T=hypot(mid[0]-g.p[0],mid[1]-g.p[1],mid[2]-g.p[2])/5.2;g.st='land';let i=0;const l=[...Array(h.places).keys()];
      for(const b of g.birds){b.seat=l.splice(floor(rnd()*l.length),1)[0];const e=[0,1,2].map(j=>-E.out[j]*1.1-E.up[j]*.55+aside[j]*R(-.3,.3));b.land={t:0,T:max(1.3,T*R(.95,1.1)+.22*i+b.lag*.6),at:[b.x,b.y,b.z],v:[...b.v],to:V(),end:e};spot(h,b.seat,b.land.to);b.off=null;b.e.fill(0);b.ev.fill(0);b.m.fill(0);b.face=R(-1.3,1.3);i++;}}

    // ---------- where to next ----------
    // A place to pass you by (gate): looked for one at a time, in your picture or beside it, with nothing between; the best of some counts, and it is looked for again should you look elsewhere meanwhile.
    // (With one's nose at the wall one sees only rock: so long they wheel about near by, behind and above; as soon as one looks along the wall, or out, they come through there. They stay until they have been seen for SEEN s, near you, or for LONG s.)
    const g0=V();function good(g,p){const d=far(p),K=g.K,m=seen(p),[a,b]=K.near;let k=m<.8?1:m<8?1/(1+(m-.8)*2.6):.10;k*=1-.75*min(1,abs(d-(b>40?a+(b-a)*.35:BEST))/(b-a));{let e=0;for(let i=0;i<3;i++)e+=(p[i]-E.eye[i])*E.up[i];e/=d||1;k*=(K.pale?.62:.4)+(K.pale?.38:.6)*ease(-.12,.10,e);}/* (rather over the horizon: below are your hands) */
      let c=0,l=0,e=0;for(let i=0;i<3;i++){const x=p[i]-g.p[i];c+=x*g.d[i];l+=x*x;e+=x*(p[i]-E.eye[i]);}l=sqrt(l)||1;/* (not where it would have to turn right round, and rather across your picture than at you) */return k*(.45+.55*max(0,c/l))*(.55+.45*sqrt(max(0,1-(e/l/(d||1))**2)))*(l<9?.3:1);}
    function scout(g){
      const [a,b]=g.K.near,r=b<40&&rnd()<.75?R(a,BEST+2.5):a+(b-a)*rnd()**1.5,L=E.look;let x,y,w=1;if(rnd()<.68){x=R(-.95,.95)*E.tan[0];y=R(-.55,.85)*E.tan[1];}else{const c=R(-2.1,2.1);x=sin(c);w=cos(c);y=R(-.2,.75);}
      for(let i=0;i<3;i++)g0[i]=L[0][i]*x+L[1][i]*y-L[2][i]*w;unit(g0);for(let i=0;i<3;i++)g0[i]=E.eye[i]+g0[i]*r;g.best*=.985;let k=good(g,g0);if(k<=g.best)return;if(ask(g0[0],g0[1],g0[2])<g.room+1.5)return;if(!sees(g0))k*=.16;if(k>g.best){g.best=k;g.try=[0,1,2].map(i=>g0[i]-E.eye[i]);}
    }
    // One looks at the wall: then one of their passes by day leads close behind one, between one and the light: so one hears the beat of their wings.
    function brush(g){
      const L=E.light;if(!L||g.brushed||g.K.span>1.2||dot(E.look[2],E.out)<.62)return false;const r=R(8,10.5),a=R(-1.2,1.2),b=R(.2,1.6);for(let i=0;i<3;i++)g0[i]=E.eye[i]+L[i]*r+aside[i]*a+E.up[i]*b;
      if(ask(g0[0],g0[1],g0[2])<g.room*.6)return false;g.brushed=true;S.brushes++;g.gate=[0,1,2].map(i=>g0[i]-E.eye[i]);g.mark=1;g.best=0;g.try=null;g.wait=0;g.t=0;g.over=true;return true;
    }
    function think(g,dt){
      const K=g.K,d=far(g.p);g.age+=dt;g.t+=dt;g.open=min(1,g.open+dt/2.5);if((g.glance-=dt)<0){g.glance=.25;if(d<K.near[1]*1.5&&seen(g.p)<.95&&sees(g.p))g.seen+=d<17||K.span>1.5?.25:.02;}
      if(g.st==='visit'){
        if(g.via>0){g.via-=dt;if(!g.gate&&g.gates>0&&d<110)scout(g);return;}
        if(!g.gate){
          if(d>105||g.age<1){at(E.eye,24,14*g.side,8,g.to);return;}
          if(g.seen>SEEN||g.age>LONG)return leave(g);
          // (A place beside you, BEST m off, as close to the wall as it is free: one sees it as soon as one looks along it.)
          if(g.hangs>0){const l=-dot(E.look[2],aside);const f=R(3.4,5)+(g.tries||0)*.16,w=BEST+R(-2.5,1);at(E.eye,f,(g.turned||(rnd()<.2?(rnd()<.5?-1:1):l<0?-1:1))*sqrt(max(9,w*w-f*f)),R(1,5.5),g0);if(rock(g0[0],g0[1],g0[2])>2.6&&sees(g0)){g.hangs=0;g.gate=[0,1,2].map(i=>g0[i]-E.eye[i]);g.mark=1;g.over=g.hold=true;g.room=2.2;g.t=0;return;}if((g.tries=(g.tries||0)+1)>40)g.hangs=0;return;}
          if(brush(g))return;scout(g);g.wait=(g.wait||0)+dt;if(g.try&&(g.best>.62||g.wait>.7)){g.gate=g.try;g.mark=g.best;g.try=null;g.best=0;g.wait=0;g.t=0;}else if(g.wait>6&&!g.soon)return leave(g);
          if(!g.gate){at(E.eye,20,g.side*18,10,g.to);return;}
        }
        // (On the way to a place nobody sees, it goes on looking: as soon as one looks out, it comes there.)
        if(g.mark<.45){scout(g);if(g.try&&g.best>g.mark*1.9+.04){g.gate=g.try;g.mark=g.best;g.try=null;g.best=0;g.t=0;}}
        // (It goes along with you until it is near: then the way is kept.)
        let l=0;for(let i=0;i<3;i++)l+=(g.gate[i]+E.eye[i]-g.p[i])**2;l=sqrt(l);if(l>g.v*1.8){for(let i=0;i<3;i++)g.to[i]=E.eye[i]+g.gate[i];if((g.again=(g.again||0)-dt)<0){g.again=.5;if(l>g.v*2.6&&!g.over&&good(g,g.to)<g.mark*.45||(g.hold?rock(g.to[0],g.to[1],g.to[2])<2:ask(g.to[0],g.to[1],g.to[2])<g.room*(g.over?.5:1))){g.gate=null;return;}}}
        if(g.hold&&l<17){g.st='hang';g.hold=g.over=false;g.t=0;g.rounds=R(10,16);g.rad=R(0,6);for(let i=0;i<3;i++)g.u[i]=g.d[i]*g.v;return;}
        let c=0,m=0;for(let i=0;i<3;i++){const x=g.to[i]-g.p[i];c+=x*g.d[i];m+=x*x;}m=sqrt(m);if(m<5||c<0&&m<16||g.t>16){if(m<16){g.gates--;S.passes++;}g.gate=null;g.try=null;g.best=0;if(g.hold)g.room=K.room+(g.n>1?1.5:0);g.over=g.hold=false;g.via=R(.7,1.5);g.side=-g.side;for(let i=0;i<3;i++)g.to[i]=g.p[i]+g.d[i]*50;}
      }else if(g.st==='soar'){
        const c=1-exp(-dt/7);at(E.eye,g.wide,g.side*g.wide*.62,g.up0,x1);for(let i=0;i<3;i++)g.C[i]+=(x1[i]-g.C[i])*c;
        // Round C: along the round, and back to it.
        const u=E.up;for(let i=0;i<3;i++)n1[i]=g.p[i]-g.C[i];const h=dot(n1,u);for(let i=0;i<3;i++)n1[i]-=u[i]*h;const r=hypot(n1[0],n1[1],n1[2])||1;for(let i=0;i<3;i++)n1[i]/=r;const a=g.side,x=(u[1]*n1[2]-u[2]*n1[1])*a,y=(u[2]*n1[0]-u[0]*n1[2])*a,w=(u[0]*n1[1]-u[1]*n1[0])*a,k=max(-1.4,min(1.4,(g.rad-r)/g.rad*2.2)),f=max(-.25,min(.25,-h/40+.02));
        g.to[0]=g.p[0]+(x+n1[0]*k+u[0]*f)*40;g.to[1]=g.p[1]+(y+n1[1]*k+u[1]*f)*40;g.to[2]=g.p[2]+(w+n1[2]*k+u[2]*f)*40;if(r<g.rad*1.4)g.round+=g.v*dt/(TAU*g.rad);if(g.round>g.rounds){g.st='visit';g.gates=1;g.gate=null;g.t=0;}
      }else if(g.st==='home'){
        spot(g.home,0,mid);at(mid,9,g.side*2,3.2,g.to);const l=hypot(g.to[0]-g.p[0],g.to[1]-g.p[1],g.to[2]-g.p[2]);if(far(mid)<g.K.shy+2||g.t>22){g.home.taken=null;g.home=null;return leave(g);}if(l<5||l<11&&dot(g.d,E.out)<-.1&&g.t>1)settle(g);
      }else if(g.st==='far'){if(g.gate)for(let i=0;i<3;i++)g.to[i]=E.eye[i]+g.gate[i];else at(E.eye,g.wide,g.side*420,g.up0,g.to);}
    }
    function leave(g){
      const h=g.kind==='daw'&&S.groups.reduce((n,q)=>n+(q.st==='sit'||q.st==='home'||q.st==='land'?1:0),0)<3&&(g.rose||rnd()<.45)&&g.left!==1?nest(g):null;g.left=1;if(h&&h.places>=g.n){h.taken=g;g.home=h;g.st='home';g.t=0;return;}
      g.st='leave';const s=dot(g.d,aside)>0?1:-1;g.away=[0,1,2].map(i=>E.out[i]*.55+aside[i]*s*.75+E.up[i]*.14+g.d[i]*.4);unit(g.away);
    }
    const behind=g=>{for(const b of g.birds){const l=b.lag*g.v;b.x=g.p[0]-g.d[0]*l;b.y=g.p[1]-g.d[1]*l;b.z=g.p[2]-g.d[2]*l;}S.groups.push(g);return g;};
    // Somebody comes: from far out, where one does not look if that can be, over free air. One place a step is tried.
    function come(kind,n,how,soon){
      const K=KINDS[kind],r=soon?R(70,95):K.far[0]*R(.85,1.1),a=R(-1.25,1.25),h=R(-.12,.34),c=cos(a),p=at(E.eye,r*c,r*sin(a),r*h);if(ask(p[0],p[1],p[2])<K.room+14)return null;if(seen(p)<1.15&&(soon||rnd()<.8))return null;
      const g=group(kind,n,how);if(soon){g.hangs=1;g.soon=true;}if(how==='soar'){g.wide=R(46,66);g.up0=R(6,24);g.rad=R(24,32);g.rounds=R(1.1,1.9);at(E.eye,g.wide,g.side*g.wide*.62,g.up0,g.C);}
      start(g,p,at([0,0,0],-c,-sin(a),-h*.6),g.v=g.cruise);g.free=99;for(let i=0;i<n;i++)bird(g,i);g.age=3;at(E.eye,24,14*g.side,8,g.to);S.visits++;return behind(g);
    }
    // Two swifts, close along the wall.
    function chase(){
      const s=rnd()<.5?-1:1,h=(rnd()<.72?1:-1)*R(4.8,6.6),p=at(E.eye,34,s*82,h*1.5);if(ask(p[0],p[1],p[2])<8)return null;const g=group('swift',2,'chase');g.side=s;g.up0=h;g.v=g.cruise=R(13.5,15.5);g.w[0]=-4.5;start(g,p,at([0,0,0],-4.5,-s*g.v,0),hypot(4.5,g.v));g.free=99;g.age=3;for(let i=0;i<2;i++){const b=bird(g,i);b.am*=i?1.6:1;if(i){b.lag=R(.24,.34);b.a=0;b.u=R(.25,.5)*(rnd()<.5?-1:1);}b.grow=.7;}S.chases++;return behind(g);
    }
    // A loose flock, far out, on its way.
    function flock(n){
      const w=R(75,150),s=rnd()<.5?-1:1,h=R(-14,40),p=at(E.eye,w+R(0,30),-s*270,h+R(-10,10));if(ask(p[0],p[1],p[2])<22)return null;const g=group('daw',n,'far');g.side=s;g.wide=w;g.up0=h+R(-8,16);g.room=16;start(g,p,at([0,0,0],0,s,0),g.v=g.cruise);g.free=99;g.age=3;for(let i=0;i<n;i++){const b=bird(g,i,3.4,1.9);b.grow=2.5;}return behind(g);
    }

    // A long line of large ones, small in the distance, right across the evening light: behind one another and each a little aside, as cranes go.
    function line(n){
      const L=E.light,u=E.up;if(!L)return null;const h=V(),a=V(),k=dot(L,u);for(let i=0;i<3;i++)h[i]=L[i]-u[i]*k;unit(h);a[0]=u[1]*h[2]-u[2]*h[1];a[1]=u[2]*h[0]-u[0]*h[2];a[2]=u[0]*h[1]-u[1]*h[0];
      const w=R(235,300),s=rnd()<.5?-1:1,y=w*R(.05,.12),p=V(),to=V();for(let i=0;i<3;i++){const c=h[i]*w+u[i]*y;p[i]=E.eye[i]+c-a[i]*s*w*1.2;to[i]=c+a[i]*s*w*2.4;}if(ask(p[0],p[1],p[2])<30)return null;
      const g=group('great',n,'far');g.side=s;g.gate=to;g.room=16;g.rare=.05;/* (its way is long: noted more rarely) */start(g,p,at([0,0,0],0,0,0).map((v,i)=>a[i]*s),g.v=g.cruise);g.free=99;g.age=3;const slant=R(.7,1.3)*(rnd()<.5?-1:1);
      for(let i=0;i<n;i++){const b=bird(g,i);b.lag=i*.42+(i?R(-.13,.13):0);b.a=i*slant+(i?R(-1.1,1.1):0);b.u=i?R(-1.2,1.2):0;b.am=.5;b.grow=2.5;}S.lines++;return behind(g);
    }

    const gone=(g)=>{for(const b of g.birds){const i=S.birds.indexOf(b);if(i>=0)S.birds.splice(i,1);}if(g.home&&g.home.taken===g)g.home.taken=null;S.groups.splice(S.groups.indexOf(g),1);};
    let cast=null,last=null;
    function step(dt,e){
      E=e;if(!(dt>0))return S;dt=min(.1,dt);S.t+=dt;sides();
      for(let j=S.groups.length-1;j>=0;j--){
        const g=S.groups[j];
        if(g.st==='sit'){for(const b of g.birds)sit(g,b,dt);const d=far(g.birds[0].was),fast=hypot(...E.vel);if(d<(g.shy||g.K.shy)+max(0,fast-3)*(g.rush||.35)&&S.t-g.sat>.6||E.landed&&d<110&&S.t-g.sat>5&&rnd()<ALARM)rise(g);continue;}
        if(g.st!=='land'&&g.st!=='chase'&&g.st!=='hang')think(g,dt);
        if(g.st==='leave')for(let i=0;i<3;i++)g.to[i]=g.p[i]+g.away[i]*60;
        // (All sit again.)
        if(g.st==='land'){let left=0;for(const b of g.birds)if(b.land&&b.land.t<b.land.T)left++;if(!left){g.st='sit';g.sat=S.t;for(const b of g.birds)b.land=null;continue;}}
        else if(g.st==='chase')skim(g,dt);else if(g.st==='hang')hang(g,dt);else lead(g,dt);
        for(const b of g.birds)if(b.land&&b.land.t>=b.land.T)sit(g,b,dt);else fly(g,b,dt);
        // Far enough: it is a dot, and then nothing.
        const d=far(g.p);if((g.st==='leave'||g.st==='far')&&g.age>9||d>g.K.far[1]*1.5){const m=g.K.far[1]*(g.st==='far'?.95:1);if(d>m*.86)for(const b of g.birds)b.size=max(0,b.size-dt*1.9-dt/(b.grow||1.2));if(d>m){let left=0;for(const b of g.birds)left=max(left,b.size);if(left<=0)gone(g);}}
        if((g.call-=dt)<0){g.call=g.kind==='swift'?R(1.6,4.5):g.kind==='great'?R(9,26):R(2.2,7);if(g.kind!=='owl'&&d<70)S.said.push({e:'call',b:g.birds[floor(rnd()*g.n)]});}
      }
      if(o.mix!==false)plan(dt);
      return S;
    }
    const k0=k=>k>=HOURS[0].to;
    function plan(dt){
      if(last&&last.st==='leave'){if(!(last.seen>1))S.next*=.4;last=null;}/* (nobody saw them: the next ones come sooner) */const H=hour(E.k),here=S.groups.filter(g=>g.st==='visit'||g.st==='soar'||g.st==='hang'),busy=here.length>1||here.length&&(!H.CHASE||here[0].birds.length>3);
      // (The first ones of a climb by day come from near by and wait beside you until you have seen them: one meets them at once.)
      if(S.meet){if(k0(E.k)||come('daw',2,'visit',true)){S.meet=false;last=S.groups[S.groups.length-1]||null;}return;}
      if(!busy&&(S.next-=dt)<0){
        if(!cast){let r=rnd();for(const c of H.cast)if((r-=c[3])<0||c===H.cast[H.cast.length-1]){cast=c;break;}cast=[cast[0],I(cast[1],cast[2]),cast[4]];}
        if(S.birds.length+cast[1]>MOST)S.next=3;else if(come(...cast)){cast=null;S.next=R(...H.PAUSE);last=S.groups[S.groups.length-1];}
      }
      if(H.CHASE&&(S.nextChase-=dt)<0){if(S.birds.length+2>MOST||!chase())S.nextChase=1;else S.nextChase=R(...H.CHASE);}
      if(H.LINE&&(S.nextLine-=dt)<0){const n=I(H.LINE[2],H.LINE[3]);if(S.birds.length+n>MOST||S.groups.some(g=>g.st==='far'))S.nextLine=5;else S.nextLine=line(n)?R(H.LINE[0],H.LINE[1]):2;}
      if((S.nextFlock-=dt)<0){const n=I(H.FLOCK[2],H.FLOCK[3]);if(S.birds.length+n>MOST||S.groups.some(g=>g.st==='far'))S.nextFlock=8;else if(flock(n))S.nextFlock=R(H.FLOCK[0],H.FLOCK[1]);else S.nextFlock=.5;}
    }
    // Told in another frame (full-room.js: moves; m: old -> new, 16 numbers by columns).
    function turn(m){
      const way=v=>{const x=v[0],y=v[1],z=v[2];for(let i=0;i<3;i++)v[i]=m[i]*x+m[4+i]*y+m[8+i]*z;},spot=v=>{way(v);for(let i=0;i<3;i++)v[i]+=m[12+i];},t=V();
      for(const g of S.groups){for(const v of [g.p,g.to,g.C])spot(v);for(const v of [g.d,g.n0,g.shift,g.u])way(v);if(g.gate)way(g.gate);if(g.try)way(g.try);if(g.away)way(g.away);const a=g.ring;for(let i=max(0,g.head-N);i<g.head;i++){const k=i%N*W;for(const f of [1,4]){for(let j=0;j<3;j++)t[j]=a[k+f+j];/* (the way is kept without its shift: only that is moved as a place) */f===1?spot(t):way(t);for(let j=0;j<3;j++)a[k+f+j]=t[j];}}
        for(const b of g.birds){t[0]=b.x;t[1]=b.y;t[2]=b.z;spot(t);b.x=t[0];b.y=t[1];b.z=t[2];spot(b.was);for(const v of [b.F,b.v,b.e,b.m,b.ev])way(v);if(b.off)way(b.off);if(b.land){spot(b.land.at);spot(b.land.to);way(b.land.v);way(b.land.end);}}}
    }
    // Nobody is there any more (you are somewhere else).
    function reset(){S.birds.length=S.groups.length=S.said.length=0;for(const h of S.perches)h.taken=null;S.next=R(1.5,3.5);S.nextFlock=R(6,14);S.nextChase=R(10,18);S.nextLine=R(6,14);S.meet=true;cast=null;}
    return Object.assign(S,{step,turn,reset,seat,rise,come,flock,chase,line,seen:(p,e)=>{E=e||E;return seen(p);},sees:(p,e)=>{E=e||E;return sees(p);}});
  }

  // ---------- where they sit on a climb ----------
  // q: a wall of journey-walls.js, K: its shape (journeyRock.at): on the brinks of its ledges (not the first: there you stand), and on the iron of its belts. own: [[x, y, z] ..] in his part's metres, on the rock itself.
  // seats: bit by bit (some places a yield: feeling for the rock takes some ms); perches: all at once.
  const perches=(q,K)=>{const g=seats(q,K);for(;;){const r=g.next();if(r.done)return r.value;}};
  function* seats(q,K){
    const l=[],none=()=>9,rock=(u,v,w)=>K.at(q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u,none);
    for(const [i,g] of q.ledges.entries()){if(!i)continue;const iron=(q.belts||[]).some(b=>abs(b.v1-g.v)<.2),v=g.v,own=[],wide=iron?5.2:g.w*.92,n=iron?9:6;
      // (More at its ends than in its middle, where one climbs up. IN: so far from the brink.)
      for(let k=0;k<n;k++){if(k%2)yield;const e=(k+.5)/n*2-1,u=g.u+(e<0?-1:1)*(.45+.55*abs(e))*wide,W=K.plain(u,v);if(K.side(u,v)>-.35)continue;let w=W+3.4;while(w>W-2&&rock(u,v-.18,w)>0)w-=.06;if(w<=W-2)continue;w-=IN;let y=v+.5;while(y>v-.5&&rock(u,y,w)>0)y-=.02;if(y<=v-.45||rock(u,y+.5,w)<.2)continue;y+=.02;own.push([q.n[0]*w+q.s[0]*u,y,q.n[1]*w+q.s[1]*u]);}
      if(own.length)l.push({id:q.id+' '+i,v,own,places:own.length,iron,taken:null});}
    return l;
  }
  const IN=.20;

  // ---------- the free air before a climb ----------
  // Metres to him (or less), in the metres of the part the climb is on: the wall itself as it is, his rock round it by his coarse shape (journey-clear.js), and his other parts as near as they ever come in all his steps: birds do not reckon with an arm that swings by.
  // o: {J: journeyClear, S: his coarse shape, walk: giantSized, q: the wall (or a flat place), K: its shape, or none}. A generator (bit by bit: the poses take some ms). LOOP: his time until all is as it was; BITS: poses of it; ROUGH, WILD: so much less is told of his own coarse shape, of his other parts (m); CELL: these are asked for once for each corner of a grid.
  const LOOP=18,BITS=108,ROUGH=8,WILD=14,CELL=24,SIGHT=320;
  function* air({J,S,walk,q,K}){
    const c=S.names.indexOf(q.part),G=journeyRockSoft,rel=[],mid=q.flat?q.flat.slice(0,3):K.place(K.at0((K.LOW+K.TOP)/2),(K.LOW+K.TOP)/2,30);let o=null;
    for(let i=0;i<BITS;i++){
      o=J.stand(S,walk,60+LOOP*i/BITS,undefined,o||undefined);const a=c*12;
      for(let j=0;j<S.names.length;j++){if(j===c||!S.parts[j])continue;const b=j*12,e=new Float64Array(12);
        // (o: beside him -> the part, its turn by rows; the other way round for ours.)
        for(let r=0;r<3;r++){for(let k=0;k<3;k++)e[r*4+k]=o[b+r*3]*o[a+k*3]+o[b+r*3+1]*o[a+k*3+1]+o[b+r*3+2]*o[a+k*3+2];e[r*4+3]=o[b+9+r]-(e[r*4]*o[a+9]+e[r*4+1]*o[a+10]+e[r*4+2]*o[a+11]);}
        if(J.far(S,j,e[0]*mid[0]+e[1]*mid[1]+e[2]*mid[2]+e[3],e[4]*mid[0]+e[5]*mid[1]+e[6]*mid[2]+e[7],e[8]*mid[0]+e[9]*mid[1]+e[10]*mid[2]+e[11])<SIGHT)rel.push({j,e});}
      yield;}
    const grid=new Map(),corner=(i,j,k)=>{const n=((i+512)*1024+j+512)*1024+k+512;let d=grid.get(n);if(d===undefined){if(grid.size>4e4)grid.clear();const x=i*CELL,y=j*CELL,z=k*CELL;d=J.MOST;for(const {j,e} of rel){const f=J.far(S,j,e[0]*x+e[1]*y+e[2]*z+e[3],e[4]*x+e[5]*y+e[6]*z+e[7],e[8]*x+e[9]*y+e[10]*z+e[11]);if(f<d)d=f;}grid.set(n,d);}return d;};
    function others(x,y,z){x/=CELL;y/=CELL;z/=CELL;const i=floor(x),j=floor(y),k=floor(z),u=x-i,v=y-j,w=z-k,L=(a,b)=>corner(i,a,b)*(1-u)+corner(i+1,a,b)*u;return (L(j,k)*(1-w)+L(j,k+1)*w)*(1-v)+(L(j+1,k)*(1-w)+L(j+1,k+1)*w)*v;}
    function own(x,y,z){
      let k=0,d=0;if(K){const u=x*q.s[0]+z*q.s[1],b=K.shut(u,y);k=1-ease(K.WIDE-.5,K.WIDE+G,b);if(k>0)d=(x*q.n[0]+z*q.n[1]-K.plain(u,y))*.94-.6;if(k>=1&&d<60)return d;}
      const a=J.far(S,c,x,y,z)-ROUGH;return k>0?d*k+a*(1-k):a;}
    return {own,others,rel,far:(x,y,z)=>{const a=own(x,y,z);return a<-20?a:min(a,others(x,y,z)-WILD);}};
  }
  const journeyRockSoft=9;// (journeyRock.SOFT: over so many metres past its border the wall becomes his own rock.)
  return {KINDS,HOURS,hour,BEST,MOST,GATES,YOU,WASH,ALARM,LOOP,WILD,make,perches,seats,air,ease};
})();

// ==================== their bodies ====================
// One mesh for all kinds, the same points in the same order; where each point lies is told for each kind twice: wings spread, and shut (it sits). All in spans: 1 from tip to tip; x: aside, y: up, z: ahead.
// data: ROW numbers for each point of each kind: [x, y, z spread, s: how far out on the wing (0..1)] [its normal, c: how far back on the wing (0: its front edge)] [x, y, z shut, part] [its normal, how many feathers its tip has] [colour from above, how deep the tip is cut] [from below, a number for the pattern].
const birdShapes=(()=>{
  const {min,max,abs,hypot,sin,cos,PI,sqrt,round}=Math,mix=(a,b,k)=>a+(b-a)*k,BODY=0,WING=1,TAIL=2,LEG=3,HEAD=4,ROW=24;
  // body: from the tip of the beak back: [z, half as wide, half as high, its middle's height]; the first four are beak and head. at, lead, trail: the wing: how far out, its front and its rear edge there. wrist: where the hand begins. lift: how the wing rises from the shoulder. tail: [where it begins, how long in its middle, at its sides, half as wide at its end].
  // tip: [so many feathers, how deep it is cut between them]; sits: how steeply it sits (rad), legs: how long; ends: from there on (0..1 of the wing) its tip is dark; fan: its tail, if that is not as its back. Colours: as they are in daylight (as the rock's and the leaves').
  const K=[
    {id:'swift',body:[[.205,.003,.003,-.004],[.192,.017,.011,-.003],[.165,.034,.030,.002],[.135,.041,.038,.003],[.09,.048,.045,0],[.03,.052,.048,-.003],[-.03,.045,.040,-.003],[-.09,.030,.026,0],[-.135,.014,.012,.003],[-.15,.004,.004,.004]],
      at:[.030,.075,.120,.150,.20,.26,.32,.38,.43,.47,.50],lead:[.075,.094,.106,.105,.092,.066,.030,-.012,-.054,-.094,-.128],trail:[-.040,-.030,-.018,-.010,-.012,-.026,-.048,-.074,-.100,-.122,-.137],wrist:.135,lift:.10,tail:[-.115,.095,.165,.060],tip:[5,.10],sits:1.1,legs:.02,
      top:[.105,.078,.052],low:[.105,.080,.056],belly:[.62,.58,.50],band:[.11,.082,.056],head:[.115,.086,.060],throat:[.60,.57,.50],beak:[.03,.025,.02],tipTop:.62,tipLow:.80},
    {id:'daw',body:[[.250,.004,.004,.010],[.218,.016,.015,.014],[.185,.040,.040,.018],[.150,.048,.047,.016],[.105,.055,.055,.004],[.045,.070,.066,-.006],[-.025,.066,.060,-.008],[-.090,.044,.038,-.002],[-.135,.022,.018,.006],[-.155,.006,.006,.008]],
      at:[.045,.10,.155,.205,.255,.305,.355,.405,.445,.478,.50],lead:[.085,.108,.125,.128,.114,.094,.072,.047,.022,-.004,-.028],trail:[-.112,-.116,-.114,-.108,-.106,-.106,-.104,-.098,-.092,-.086,-.080],wrist:.205,lift:.07,tail:[-.115,.150,.128,.092],tip:[6,.30],sits:.62,legs:.095,
      top:[.034,.037,.047],low:[.046,.048,.054],belly:[.058,.060,.066],band:[.040,.042,.050],head:[.026,.028,.036],throat:[.045,.047,.055],nape:[.20,.205,.215],beak:[.022,.022,.024],tipTop:.70,tipLow:1.30},
    {id:'great',body:[[.170,.003,.005,-.002],[.150,.012,.014,.002],[.125,.024,.024,.006],[.098,.030,.029,.004],[.060,.040,.038,-.002],[.015,.047,.044,-.006],[-.035,.043,.039,-.006],[-.085,.030,.026,-.002],[-.115,.017,.014,.002],[-.130,.006,.005,.003]],
      at:[.032,.085,.145,.205,.265,.325,.380,.430,.465,.488,.50],lead:[.060,.076,.092,.098,.088,.073,.056,.038,.022,.008,-.004],trail:[-.092,-.104,-.106,-.100,-.096,-.094,-.090,-.084,-.078,-.074,-.070],wrist:.215,lift:.10,tail:[-.095,.190,.120,.062],tip:[7,.52],sits:.8,legs:.05,
      top:[.075,.070,.070],low:[.115,.105,.098],belly:[.50,.37,.21],band:[.50,.36,.20],head:[.56,.47,.33],throat:[.54,.42,.26],beak:[.10,.09,.08],tipTop:.66,tipLow:.70},
    {id:'owl',body:[[.196,.004,.006,-.004],[.186,.040,.044,.004],[.160,.066,.066,.008],[.118,.062,.060,.006],[.075,.056,.054,0],[.025,.060,.056,-.006],[-.035,.052,.047,-.006],[-.085,.034,.030,0],[-.115,.018,.015,.004],[-.130,.006,.005,.004]],
      at:[.040,.095,.155,.215,.270,.325,.375,.420,.458,.485,.50],lead:[.070,.090,.106,.108,.096,.076,.052,.024,-.008,-.040,-.066],trail:[-.116,-.126,-.128,-.124,-.122,-.120,-.116,-.110,-.102,-.094,-.088],wrist:.215,lift:.08,tail:[-.105,.098,.090,.076],tip:[5,.12],sits:1.05,legs:.10,
      top:[.42,.32,.18],low:[.78,.75,.68],belly:[.80,.77,.70],band:[.80,.77,.70],head:[.46,.36,.22],throat:[.84,.81,.75],face:[.84,.80,.73],beak:[.5,.42,.34],tipTop:.90,tipLow:.92},
    {id:'gull',body:[[.205,.003,.004,.002],[.176,.010,.011,.004],[.150,.030,.031,.008],[.120,.036,.036,.006],[.080,.046,.045,-.002],[.025,.056,.054,-.006],[-.040,.050,.046,-.006],[-.095,.032,.028,0],[-.130,.017,.014,.004],[-.148,.005,.005,.005]],
      at:[.036,.085,.135,.185,.235,.290,.345,.400,.445,.478,.50],lead:[.062,.084,.108,.118,.106,.082,.052,.018,-.014,-.042,-.066],trail:[-.078,-.076,-.064,-.052,-.046,-.048,-.056,-.066,-.076,-.084,-.090],wrist:.185,lift:.16,tail:[-.115,.105,.095,.070],tip:[5,.10],sits:.22,legs:.075,
      top:[.47,.50,.54],low:[.74,.75,.76],belly:[.86,.86,.84],band:[.86,.86,.84],head:[.86,.86,.84],throat:[.86,.86,.84],fan:[.86,.86,.84],beak:[.55,.11,.04],tipTop:.10,tipLow:.30,ends:.78}];
  const RINGS=10,ROUND=8,OUT=11,BACK=4;
  // The points of one kind, and how they hang together (the same for all).
  function points(k){
    const o=[],id=[],put=(...a)=>{o.push(a.flat());return o.length-1;},up=-k.sits,cs=cos(up),sn=sin(up);
    // Body and head: rings. (Its colour from above and from below meet at its sides.)
    for(let r=0;r<RINGS;r++){const [z,w,h,y]=k.body[r],a=k.body[max(0,r-1)],b=k.body[min(RINGS-1,r+1)],slope=-(b[1]+b[2]-a[1]-a[2])/2/(b[0]-a[0]||-1);
      for(let i=0;i<ROUND;i++){const t=i/ROUND*2*PI,x=sin(t),v=cos(t),n=[x/w,v/h,slope*(1/w+1/h)*.5],l=hypot(...n)||1,head=r<4,low=head?r===0?k.beak:k.throat:r<5?k.band:k.belly,high=r===0?k.beak:head?(r===3&&k.nape||r===1&&k.face||k.head):r===4&&k.nape?k.nape.map((q,j)=>mix(q,k.top[j],.5)):k.top,m=v>.35?1:v<-.2?0:(v+.2)/.55,c=[0,1,2].map(j=>mix(low[j],high[j],m));
        put([x*w,y+v*h,z],0,n.map(q=>q/l),0,[x*w*.96,y+v*h*1.04,z],head?HEAD:BODY,n.map(q=>q/l),0,c,0,c,z);}
      if(r)for(let i=0;i<ROUND;i++){const a=(r-1)*ROUND+i,b=(r-1)*ROUND+(i+1)%ROUND;id.push(a,a+ROUND,b,b,a+ROUND,b+ROUND);}}
    // The wings: from the shoulder out, from the front edge back. Shut they lie along its side, their tips over the tail.
    for(const m of [1,-1]){const b0=o.length;
      for(let i=0;i<OUT;i++){const s=i/(OUT-1),x=k.at[i],L=k.lead[i],T=k.trail[i],arm=x<k.wrist?x/k.wrist:1,rise=k.lift*k.wrist*.6*sin(arm*PI/2)*.8;
        for(let j=0;j<BACK;j++){const c=j/(BACK-1),z=mix(L,T,c),hollow=.055*(L-T)*(1-(2*c-.75)**2)*1.2,y=.018+rise+hollow,n=[0,1,(c-.4)*.35];const l=hypot(...n);
          // Shut:
          const e=min(1,s*1.02),R=k.body[5],a=mix(mix(1.75,.95,e),mix(.42,.25,e),c),thin=1-.62*e*e,zz=mix(.100,-.115-k.tail[1]*.72,e**.9)-c*.030*(1-e),w=R[1]*1.13*thin,h=R[2]*1.13*thin,sx=sin(a)*w*m,sy=R[3]+cos(a)*h+e*.016,nn=[sin(a)*m,cos(a),.05];
          const g=k.ends||.45,dark=s>g?mix(1,k.tipTop,min(1,(s-g)/(k.ends?.1:.3))):1,pale=s>g?mix(1,k.tipLow,min(1,(s-g)/(k.ends?.1:.3))):1,edge=c<.1?1.14:1;
          put([x*m,y,z],s,[n[0],n[1]/l,n[2]/l],c,[sx,sy,zz],WING,nn,k.tip[0],k.top.map(q=>q*dark*edge),k.tip[1],k.low.map(q=>q*pale*(c<.4?1.12:.94)),c);}
        if(i)for(let j=0;j<BACK-1;j++){const a=b0+(i-1)*BACK+j,b=a+BACK;m>0?id.push(a,b,a+1,a+1,b,b+1):id.push(a,a+1,b,a+1,b+1,b);}}}
    // The tail: a fan; shut it is narrow.
    {const b0=o.length,[z0,mid,side,wide]=k.tail,N=7;for(let i=0;i<N;i++){const u=i/(N-1)*2-1;for(let j=0;j<3;j++){const v=j/2,l=mix(mid,side,abs(u)**1.4),x=u*mix(.020,wide,v),z=z0-l*v*(1-.10*u*u),y=.004-.012*v+.010*(1-u*u)*v;put([x,y,z],v,[0,1,0],u*.5+.5,[u*mix(.016,.030,v),y+.004*(1-abs(u)),z0-mid*v],TAIL,[0,1,0],N-1,(k.fan||k.top).map(q=>q*(k.fan?1:.82)),.06,k.low.map(q=>q*.95),u);}
        if(i)for(let j=0;j<2;j++){const a=b0+(i-1)*3+j,b=a+3;id.push(a,b,a+1,a+1,b,b+1);}}}
    // Two legs, only as long as it sits or is about to. (Upright however steeply it sits.)
    for(const m of [1,-1]){const b0=o.length;for(const [v,w] of [[0,.007],[1,.005]])for(const e of [-1,1]){const y=-k.body[6][2]*.8-v*k.legs,x=m*.024+e*w,z=.0;put([m*.02,-.02,-.03],v,[0,0,1],0,[x,y*cs-z*sn,y*sn+z*cs],LEG,[0,.3,1],0,[.05,.04,.035],0,[.05,.04,.035],0);}id.push(b0,b0+1,b0+2,b0+1,b0+3,b0+2);}
    return {o,id};
  }
  function make(){
    const all=K.map(points),n=all[0].o.length,data=new Float32Array(all.length*n*ROW);all.forEach((q,k)=>q.o.forEach((a,i)=>data.set(a,(k*n+i)*ROW)));
    // (So high its middle is over what it sits on.)
    return {n,kinds:all.length,data,index:new Uint16Array(all[0].id),joint:K.map(k=>[k.at[0],.018,k.wrist,k.lead[3]*.4]),high:K.map(k=>k.legs+k.body[6][2]*.8)};
  }
  return {K,ROW,BODY,WING,TAIL,LEG,HEAD,make};
})();

// ==================== as they are seen (browser only) ====================
// birdMesh(paint): one draw call for all of them. paint: {uniforms, head: glsl before the fragment's, top: before the vertex's, world: where a place is told from your eyes (vec3 rel) in the world, light: glsl: the colour vec3 c at vec3 w with the normal N, seen from V, thin: how much light comes through it, -> as it goes on the screen,
//   turn: glsl mat3: the frame's axes -> the world's, view: glsl mat3: the frame's (or the world's) axes -> the camera's, keep: glsl bool of float R (metres from your eyes): is it drawn here}. draw(S.birds, eye, up): once a picture.
function birdMesh(paint,most=birdRules.MOST){
  const B=birdMesh.body||(birdMesh.body=birdShapes.make()),W=B.n*birdShapes.ROW/4,tex=(()=>{const t=new THREE.DataTexture(B.data,W,B.kinds,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;return t;})(),V=THREE.Vector4,list=a=>a.map(q=>new V(...q));
  const g=new THREE.InstancedBufferGeometry(),n=new Float32Array(B.n*3),NUM=16,data=new Float32Array(most*NUM),b=new THREE.InstancedInterleavedBuffer(data,NUM);for(let i=0;i<B.n;i++)n[i*3]=i;b.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position',new THREE.BufferAttribute(n,3));g.setIndex(new THREE.BufferAttribute(B.index,1));['a0','a1','a2','a3'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=1;// (never none: so its shader is made and tried with all the others; one of size 0 is nothing)
  const vertexShader=`uniform highp sampler2D birdShape;uniform vec4 birdJoint[${B.kinds}];uniform float birdDot;attribute vec4 a0,a1,a2,a3;varying vec3 bW,bN,bTop,bLow;varying vec4 bI;varying vec3 bK;
    vec4 bird(int i,int k){return texelFetch(birdShape,ivec2(int(position.x+.5)*${birdShapes.ROW/4}+i,k),0);}vec3 birdTurn(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}vec2 birdBend(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
    void main(){
      float R=length(a0.xyz);if(a0.w<.001||!(${paint.keep||'true'})){gl_Position=vec4(0.,0.,2.,1.);return;}
      int k=int(a2.w+.5);vec4 P=bird(0,k),N=bird(1,k),Q=bird(2,k),M=bird(3,k),C=bird(4,k),D=bird(5,k),J=birdJoint[k];vec3 p=P.xyz,n=N.xyz;float part=Q.w,A=a2.y,shut=a2.z,c=cos(a2.x),s=sin(a2.x),px=a0.w/(R*birdDot);
      if(part>.5&&part<1.5){   // a wing
        float m=p.x<0.?-1.:1.,x=abs(p.x),h=smoothstep(J.z-.035,J.z+.045,x);
        // Up it goes half shut, the hand drawn back; down it is wide and its front edge leads.
        float back=(.62*A*max(0.,-s)+(k==0?.16:.05)*(1.-A))*h;vec2 q=vec2(x-J.z,p.z-J.w);q=vec2(q.x*cos(back)+q.y*sin(back),q.y*cos(back)-q.x*sin(back));if(x>J.z-.035){x=mix(x,J.z+q.x,h);p.z=mix(p.z,J.w+q.y,h);}
        p.y-=(p.z-J.w)*(.42*A*s-.05)*P.w;
        // The arm from the shoulder, the hand from the wrist: that lags behind.
        float a=mix(.10,.60*c+.10,A),e=mix(k==0?-.10:.07,.50*s-.04,A)*h;vec2 o=vec2(J.z,J.y+.02),v=o+birdBend(vec2(x,p.y)-o,e);v=J.xy+birdBend(v-J.xy,a);p.x=v.x*m;p.y=v.y;vec2 l=birdBend(n.xy,a+e);n=vec3(l.x*m,l.y,n.z+.42*A*s*P.w);
      }else if(part>1.5&&part<2.5){p.x*=mix(.62,1.30,a3.x);p.y-=P.w*.10*smoothstep(.8,1.,a3.x)*(1.-shut);}
      p.y-=.028*A*s;p=mix(p,Q.xyz,shut);n=normalize(mix(n,M.xyz,shut));
      if(part>3.5){vec3 o=vec3(0.,.0,.112);p-=o;float t=cos(a3.y),u=sin(a3.y);p.yz=vec2(p.y*t-p.z*u,p.z*t+p.y*u);n.yz=vec2(n.y*t-n.z*u,n.z*t+n.y*u);t=cos(a3.z);u=sin(a3.z);p.xz=vec2(p.x*t+p.z*u,p.z*t-p.x*u);n.xz=vec2(n.x*t+n.z*u,n.z*t-n.x*u);p+=o;}
      // (A dot far off is a little thicker than it is: else it flickers.)
      float thick=1.+.45*smoothstep(16.,4.,px);p.yz*=thick;
      mat3 T=${paint.turn};vec3 r=a0.xyz+birdTurn(a1,p)*a0.w;bN=T*birdTurn(a1,n);vec3 rel=T*r;bW=${paint.world};bTop=C.rgb*(.90+.20*a3.w);bLow=D.rgb*(.92+.16*a3.w);bI=vec4(part,P.w,part>.5&&part<2.5?N.w:D.w,px);bK=vec3(M.w,C.w,a3.w);
      gl_Position=projectionMatrix*vec4(${paint.view}*r,1.);}`;
  const fragmentShader=`varying vec3 bW,bN,bTop,bLow;varying vec4 bI;varying vec3 bK;
    void main(){vec3 N=normalize(bN),V=normalize(cameraPosition-bW),c=bTop,w=bW;float a=1.,thin=0.,s=bI.y,f=bI.z,under=dot(N,V)<0.?1.:0.;
      if(bI.x>.5&&bI.x<2.5){if(under>.5){N=-N;c=bLow;}thin=.30;float fine=1.-smoothstep(.25,.8,fwidth(f*bK.x));
        if(bI.x<1.5){
          // The hand: single feathers, apart at the tip, each a little shorter than the one before it.
          float i=f*bK.x,o=abs(fract(i)-.5),j=floor(i),d=bK.y,gap=smoothstep(1.-d,1.,s)*.62*.5,ends=1.-.10*d*abs(j-1.6)-.03*fract(sin(j*12.9+bK.z*7.)*43.7);
          if(s>1.-d)a=min(mix(1.-gap*1.2,clamp((.5-gap-o)/max(fwidth(i),.004)+.5,0.,1.),fine),clamp((ends-s)/max(fwidth(s),.002)+.5,0.,1.));
          c*=1.-.34*fine*smoothstep(.30,.50,o)*smoothstep(.45,.7,s);
          // The arm: a row of long ones behind, short ones lying over them.
          float q=s*19.,e=1.-smoothstep(.25,.8,fwidth(q));c*=1.-e*(1.-smoothstep(.5,.62,s))*(.26*smoothstep(.34,.50,abs(fract(q)-.5))*step(.46,f)+.16*smoothstep(.0,.10,f-.40)*(1.-smoothstep(.10,.20,f-.40)));c*=.94+.12*step(f,.42);
        }else{float i=f*bK.x,o=abs(fract(i)-.5);c*=1.-.30*fine*smoothstep(.32,.5,o)*s;c*=1.-.25*smoothstep(.8,.95,s);}
        if(a<.12)discard;
      }else if(bI.x<.5){float q=sin(bI.z*190.+bN.x*9.)*sin(bN.x*14.+bI.z*60.);c*=1.+.10*q*smoothstep(26.,60.,bI.w);}   // (small feathers)
      else if(bI.x>3.5){if(bI.z>.150&&abs(bN.x)>.55&&bI.w>40.)c*=.75;}
      ${paint.light}
      gl_FragColor=vec4(c,a);}`;
  const own={birdShape:{value:tex},birdJoint:{value:list(B.joint)},birdDot:{value:.0018}},m=new THREE.ShaderMaterial({uniforms:{...paint.uniforms,...own},side:THREE.DoubleSide,alphaToCoverage:true,vertexShader:(paint.top||'')+vertexShader,fragmentShader:paint.head+fragmentShader}),meshes=[];
  const mesh=(mat=m)=>{const q=new THREE.Mesh(g,mat);q.frustumCulled=false;q.matrixAutoUpdate=false;q.name='birds';meshes.push(q);return q;};
  // Which way it looks, and its up, as a turn.
  const {sqrt,hypot,cos,sin}=Math,K=birdRules.KINDS;
  function draw(birds,ex,ey,ez,up){
    let n=0;const [ux,uy,uz]=up;for(let i=0;i<birds.length&&n<most;i++){const q=birds[i];if(q.size<.002)continue;const F=q.F,k=n*NUM;
      let zx=F[0],zy=F[1],zz=F[2],xx=uy*zz-uz*zy,xy=uz*zx-ux*zz,xz=ux*zy-uy*zx,l=hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;let yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;const c=cos(q.bank),s=sin(q.bank),a=xx*c+yx*s,b=xy*c+yy*s,d=xz*c+yz*s;yx=yx*c-xx*s;yy=yy*c-xy*s;yz=yz*c-xz*s;xx=a;xy=b;xz=d;
      const t=xx+yy+zz;let x,y,z,w;if(t>0){const r=.5/sqrt(t+1);w=.25/r;x=(yz-zy)*r;y=(zx-xz)*r;z=(xy-yx)*r;}else if(xx>yy&&xx>zz){const r=.5/sqrt(1+xx-yy-zz);w=(yz-zy)*r;x=.25/r;y=(yx+xy)*r;z=(zx+xz)*r;}else if(yy>zz){const r=.5/sqrt(1+yy-xx-zz);w=(zx-xz)*r;x=(yx+xy)*r;y=.25/r;z=(zy+yz)*r;}else{const r=.5/sqrt(1+zz-xx-yy);w=(xy-yx)*r;x=(zx+xz)*r;y=(zy+yz)*r;z=.25/r;}
      const e=q.size*q.size*(3-2*q.size),h=B.high[q.K.id]*q.K.span*q.fold;/* (what sits stands on its feet) */
      data[k]=q.x+ux*h-ex;data[k+1]=q.y+uy*h-ey;data[k+2]=q.z+uz*h-ez;data[k+3]=q.K.span*e;data[k+4]=x;data[k+5]=y;data[k+6]=z;data[k+7]=w;data[k+8]=q.phase;data[k+9]=q.A;data[k+10]=q.fold;data[k+11]=q.K.id;data[k+12]=q.tail;data[k+13]=q.head+q.K.sits*.85*q.fold;data[k+14]=q.turn;data[k+15]=q.own;n++;}
    if(!n){data[3]=0;n=1;}b.clearUpdateRanges();b.addUpdateRange(0,n*NUM);b.needsUpdate=true;g.instanceCount=n;return n;
  }
  return {geometry:g,material:m,uniforms:own,meshes,mesh,draw,data};
}

// ==================== their sounds ====================
// A soft stroke of the wings of whoever passes near, the clatter as some fly up, now and then a call: jackdaws, swifts, the thin whistle of the large one. The owl is silent. Low: under all the game's other sounds (as night-sound.js: levels are the rms of the loudest 50 ms).
const birdTones=(()=>{
  const {sin,cos,exp,sqrt,PI,max,min,round,abs,pow}=Math,KINDS={beat:[12000,4,.0130],big:[8000,2,.016],up:[16000,3,.012],kyak:[24000,5,.0095],srii:[32000,3,.0042],yelp:[24000,2,.0060]};
  let seed=20261228;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),buf=(s,r)=>new Float32Array(round(s*r)),bell=(t,a,b)=>t<0||t>b?0:t<a?sin(PI/2*t/a)**2:cos(PI/2*(t-a)/(b-a))**2;
  // Noise round f(t) Hz (q: how narrow), as loud as v(t), into o.
  function rush(o,r,at,s,f,q,v){let a=0,b=0;const j=round(at*r),n=round(s*r);for(let i=0;i<n&&j+i<o.length;i++){const t=i/r,g=2*sin(PI*min(.16*r,f(t))/r),x=rnd()*2-1;b+=g*a;const h=x-b-a/q;a+=g*h;o[j+i]+=a*v(t);}}
  // A voice: f(u) Hz, v(u): u 0..1; over: how strong its overtones are; rough: how torn (0..1).
  function voice(o,r,at,s,f,v,over=[],rough=0,trill=null){let a=R(0,6),z=0,y=0;const j=round(at*r),n=round(s*r);for(let i=0;i<n&&j+i<o.length;i++){const u=i/n;z+=(rnd()*2-1-z)*.18;y+=(rnd()*2-1-y)*.02;a+=2*PI*f(u)*(1+.012*y*6+(trill?trill[1]*sin(2*PI*trill[0]*u*s):0))/r;let w=sin(a);for(let k=0;k<over.length;k++)w+=over[k]*sin((k+2)*a+k*1.3);o[j+i]+=w*v(u)*(1+rough*z*2.4)*(trill?.55+.45*sin(2*PI*trill[0]*u*s+1):1);}}
  // What comes back from the rock, late and scattered; dull: above top Hz less.
  function open(x,r,s,wet,top){const o=x.slice(),n=14,c=1-exp(-2*PI*top/r);for(let i=0;i<n;i++){const d=round((.006+s*pow((i+rnd())/n,1.3))*r),g=(rnd()<.5?-1:1)*wet*exp(-2.4*i/n)/sqrt(n)*2;for(let q=d;q<o.length;q++)o[q]+=g*x[q-d];}let a=0;for(let q=0;q<o.length;q++){a+=c*(o[q]-a);o[q]=a;}return o;}
  const MAKE={
    // One stroke: air pressed away, no click.
    beat(r){const o=buf(.17,r),p=R(.9,1.12);rush(o,r,0,.16,t=>(520-1500*t)*p,1.1,t=>bell(t,.035,.13));rush(o,r,.01,.12,()=>1900*p,.8,t=>.16*bell(t,.02,.08));return o;},
    big(r){const o=buf(.5,r),p=R(.92,1.08);rush(o,r,0,.46,t=>(230-260*t)*p,1.0,t=>bell(t,.14,.44));rush(o,r,.05,.3,()=>720*p,.8,t=>.20*bell(t,.08,.26));return o;},
    // Some fly up at once: quick strokes that touch, over each other.
    up(r){const o=buf(1.5,r);for(let b=0;b<3;b++){let t=.02+b*R(.04,.13),k=0;const e=R(.095,.118),p=R(.88,1.15);while(t<1.25){const v=(.55+.45*exp(-t*2))*exp(-t*1.1)*R(.7,1);rush(o,r,t,.09,q=>(900-3800*q)*p,1.0,q=>v*bell(q,.012,.075));rush(o,r,t,.03,()=>3100*p,1.2,q=>.30*v*bell(q,.003,.022));t+=e*(1+.02*k++)*R(.94,1.06);}}return open(o,r,.12,.5,5200);},
    // The jackdaw: short, bright, a little torn: up and at once down.
    kyak(r,i){const s=[.105,.12,.095,.135,.11][i],p=[1,.94,1.07,.90,1.02][i],o=buf(s+.32,r);voice(o,r,.004,s,u=>p*(760+720*bell(u,.24,1.05)-160*u),u=>min(1,u*22)*pow(1-u,.8),[.85,.62,.40,.22],.42);return open(o,r,.22,.85,4200);},
    // Swifts: a high thin trill that swells and is gone.
    srii(r,i){const s=[.85,1.1,.7][i],o=buf(s+.3,r);voice(o,r,.01,s,u=>4550+650*sin(PI*min(1,u*1.25))-500*u*u,u=>sin(PI*pow(u,.8))**1.3,[.12],.10,[84+9*i,.035]);voice(o,r,.06,s*.86,u=>4880+520*sin(PI*min(1,u*1.2))-600*u*u,u=>.55*sin(PI*pow(u,.8))**1.3,[.1],.10,[97,.03]);return open(o,r,.20,.7,6500);},
    // The large one: three thin falling whistles, far away even when it is near.
    yelp(r,i){const o=buf(1.9,r);let t=.01;for(let k=0;k<3+i;k++){const s=.20-.02*k,p=R(.97,1.03)*(1-.03*k);voice(o,r,t,s,u=>p*(2350+280*sin(PI*u)-620*u),u=>sin(PI*pow(u,.6))*(1-.16*k),[.16,.05],.12);t+=s+R(.07,.12);}return open(o,r,.6,.9,3300);}};
  const loud=(x,r)=>{const m=min(x.length,round(.05*r));let s=0,t=0;for(let i=0;i<x.length;i++){s+=x[i]*x[i];if(i>=m)s-=x[i-m]*x[i-m];t=max(t,s);}return sqrt(t/m);};
  function make(what,i){const [r,,v]=KINDS[what],x=MAKE[what](r,i),c=exp(-2*PI*70/r);let p=0,y=0;for(let q=0;q<x.length;q++){y=c*(y+x[q]-p);p=x[q];x[q]=y;}const k=v/loud(x,r),n=x.length;for(let q=0;q<n;q++)x[q]*=k*min(1,(n-1-q)/(r*.02),q/(r*.001));x.rate=r;return x;}
  const made={},get=(what,i)=>made[what+i]||(made[what+i]=make(what,i)),count=what=>KINDS[what][1];
  return {KINDS,count,get,ready(){for(const w in KINDS)for(let i=0;i<count(w);i++)get(w,i);},loud};
})();
// Plays them: step(dt, S: birdRules.make's, E: where you are and which way you look). HEARD: a call is heard so far (m), a stroke of the wings so far (times its span, from 12 m on).
function birdSound(o={}){
  const T=birdTones,{min,max,hypot,random,floor,pow}=Math,tap=o.tap||(()=>typeof audio!=='undefined'&&audio.tap?audio.tap():null),kept=new Map(),CALL=85,WING=20,NOW=6;let ctx=null,busy=0;T.ready();
  const state={played:0};
  function play(what,b,v,E,pitch=1){
    const q=tap();if(!q||busy>NOW)return;if(ctx!==q.ctx){kept.clear();ctx=q.ctx;}const i=floor(random()*T.count(what)*.999),x=T.get(what,i);let a=kept.get(x);if(!a){a=ctx.createBuffer(1,x.length,x.rate);a.getChannelData(0).set(x);kept.set(x,a);}
    const X=b.x-E.eye[0],Y=b.y-E.eye[1],Z=b.z-E.eye[2],d=hypot(X,Y,Z)||1,L=E.look[0],s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=a;s.playbackRate.value=pitch*(.96+.08*random());g.gain.value=3*v;p.pan.value=max(-.85,min(.85,(X*L[0]+Y*L[1]+Z*L[2])/d*min(1,d/5)*.85));s.connect(g).connect(p).connect(q.bus);s.start(ctx.currentTime+min(.25,d/343));busy++;state.played++;
  }
  const far=(b,E)=>hypot(b.x-E.eye[0],b.y-E.eye[1],b.z-E.eye[2]);
  return {state,step(dt,S,E){
    busy=max(0,busy-dt*16);
    for(const q of S.said){const d=far(q.b,E);if(q.e==='up'){if(d<60)play('up',q.b,(q.n>2?1:.7)/(1+pow(d/13,1.6)),E,q.b.K.id===3?.6:1);}else if(d<CALL&&q.b.size>.5)play({swift:'srii',daw:'kyak',great:'yelp'}[q.b.g.kind]||'kyak',q.b,1/(1+pow(d/16,1.5)),E);}
    S.said.length=0;
    for(const b of S.birds){if(!b.stroke)continue;b.stroke=false;if(b.K.id===3)continue;const d=far(b,E),r=WING*max(1,b.K.span/1.1);if(d<r&&b.fold<.5)play(b.K.span>1.5?'big':'beat',b,(1-d/r)*(b.K.id===0?.5:1)/(1+pow(d/10,1.5)),E,b.K.id===0?1.5:1);}
  }};
}

// ==================== in a level ====================
// birds(level, {...}): switched on with one line. scene: where they are drawn; paint: birdMesh's, or none: then that of a level with a look of its own (level.look: haze, lamps; plain-night.js: plainLight);
//   clear(x, y, z), fine(x, y, z), put(perch, i, out), perches, mix: birdRules.make's; eye(): {x, y, z}; way(): what step() has to know: {up, out, k, wash, landed, light}; heard: false: silent.
// -> {S: the rules, step(dt, camera), view(camera), reset(), turn(m), mesh}. step: with the seconds that have gone by in the game; view: after the camera has its place.
function birds(level,o){
  const R=birdRules,S=R.make({seed:o.seed||20261228,clear:o.clear,fine:o.fine,put:o.put,mix:o.mix}),look=level.look,paint=o.paint||{uniforms:look.U,head:look.common+(level.night?'':look.lightsGLSL||''),world:'cameraPosition+rel',turn:'mat3(1.)',view:'mat3(viewMatrix)',
    light:level.night?'float seen=mix(1.,spot(w.xz).r,1.-smoothstep(.5,2.,w.y-ground(w.xz)));vec3 l=plainLight(w,N,.95,seen);l+=WARM*thin*max(0.,-dot(N,sun))*seen;c=haze(c*l*1.15,w);':'vec3 l=vec3(.50,.58,.66)*(1.1+.3*N.y)+lamps(w,N);c=haze(c*l,w);'};
  if(o.perches)S.perches=o.perches;
  const M=birdMesh(paint),meshes=(o.scenes||[o.scene]).map((q,i)=>{const m=M.mesh(o.mats?o.mats(M.material,i):M.material);q.add(m);return m;}),V=()=>[0,0,0],E={eye:V(),vel:V(),look:[V(),V(),V()],tan:[1.2,.7],up:[0,1,0],out:[0,1,0],k:0,wash:V(),light:null,wind:null,landed:false},was=V();let known=false;
  const sound=o.heard===false||typeof birdSound==='undefined'?null:birdSound();
  function step(dt,camera){
    if(!(dt>0))return;const e=camera.matrixWorld.elements,q=o.way?o.way(E):null;E.eye[0]=e[12];E.eye[1]=e[13];E.eye[2]=e[14];const at=o.fixed?o.fixed(E.eye):E.eye;/* (where you are in what does not move on) */
    for(let i=0;i<3;i++){const v=known?(at[i]-was[i])/dt:0;E.vel[i]+=((Math.abs(v)<90?v:0)-E.vel[i])*Math.min(1,dt*8);was[i]=at[i];for(let j=0;j<3;j++)E.look[i][j]=e[i*4+j];}known=true;
    const p=camera.projectionMatrix.elements;E.tan[0]=1/p[0];E.tan[1]=1/p[5];if(q)Object.assign(E,q);S.step(dt,E);if(sound)sound.step(dt,S,E);else S.said.length=0;
  }
  return {S,E,meshes,mesh:M,sound,step,view(camera){const e=camera.matrixWorld.elements;M.uniforms.birdDot.value=2/camera.projectionMatrix.elements[5]/(o.high?o.high():typeof innerHeight==='undefined'?1080:innerHeight);return M.draw(S.birds,e[12],e[13],e[14],E.up);},
    reset(){S.reset();known=false;M.draw([],0,0,0,E.up);},turn(m){S.turn(m);known=false;}};
}

// ---------- on the giant (journey.js) ----------
// p: you; w: {clear: clearPlay's (his coarse shape), wall(): the climb one is on, calm(): nobody is anywhere now (dark, or the wind has you)}. -> {step(dt), view(camera), reset(), S}.
function birdsOnHim(scene,p,level,w){
  const {min,max,hypot,floor,sqrt}=Math,W=level.world,world=W.world,body=level.body,B=body.S,U=W.cubes.U,R=birdRules,V3=THREE.Vector3,M4=THREE.Matrix4,part=n=>body.part(n);
  // ---------- how they are seen: far ones with his world, near ones before the rock near you (as his trees: look.js, giantGreen) ----------
  const night='float seen=shadowed(w+sun*2.,3.);vec3 l=giantLight(w,N,.95,seen);l+=nightKey(w.y)*thin*max(0.,-dot(N,sun))*seen;if(night>0.){float r=1.-abs(dot(N,V));l+=(nightGlow(w,N)*.45+skyCol*.75+sunCol*(.45+1.1*r*r)*seen)*night*smoothstep(.62,.80,night);l*=mix(1.,1.3/(1.+1.6*dot(l,vec3(.333))),smoothstep(.62,.80,night));}c=show(air(c*l,w));',
    paint={uniforms:{...world.U,ball:U.hole,here:U.here,eyeW:U.eyeW},head:world.glsl,top:'uniform vec4 ball;uniform mat4 here;',world:'cameraPosition+rel',turn:'mat3(here)',view:'mat3(viewMatrix)*mat3(here)',keep:'R>=ball.w',light:night};
  // (The near ones are drawn in your frame: there the camera is not where it is in his world.)
  let near=null;const mats=(m,i)=>{if(!i)return m;near=new THREE.ShaderMaterial({uniforms:m.uniforms,side:m.side,alphaToCoverage:true,vertexShader:giantCubes.eyes(m.vertexShader).replace('R>=ball.w','R<ball.w').replace('mat3(viewMatrix)*mat3(here)*r','mat3(viewMatrix)*r'),fragmentShader:giantCubes.eyes(m.fragmentShader)});return near;};

  // ---------- where they are, and where not ----------
  // Each climb: its free air (birdRules.air: some poses a picture), its perches: ledges, iron, the trees that one sees from it.
  const all=new Map(),rel=new Float64Array(16),r4=new M4();let now=null,made=null,seated=false,landed=0,key='';
  function* prepare(q){
    const S=w.clear.shape,K=q.flat?null:journeyRock.at(q),gen=R.air({J:journeyClear,S,walk:W.walk,q,K});let air;for(;;){const r=gen.next();if(r.done){air=r.value;break;}yield;}
    const l=K?yield* R.seats(q,K):[];yield;if(K&&W.trees)l.push(...trees(q,K,air));
    let n=q.n;if(!n){const [x,y,z]=q.flat,h=20,a=air.own(x+h,y+30,z)-air.own(x-h,y+30,z),b=air.own(x,y+30,z+h)-air.own(x,y+30,z-h),c=hypot(a,b)||1;n=[a/c,b/c];}
    return {q,K,air,perches:l,n};
  }
  // The trees beside a climb: up to so many whose top one sees from it. (T: trees.js: table: rows of 12.)
  function trees(q,K,air){
    const T=W.trees.table,n=part(q.part),l=[];for(let i=0;i<T.length;i+=12){if(T[i+4]!==n)continue;const k=T[i+5],h=T[i+3]*10;if(k>5.5||h>60)continue;const x=T[i]*10+T[i+8]*h*.9,y=T[i+1]*10+h*(k>2.5?.955:.93),z=T[i+2]*10+T[i+9]*h*.9,[u,v,o]=K.uv(x,y,z);if(v<K.LOW-10||v>K.TOP+45)continue;const c=max(K.LOW,min(K.TOP,v)),a=Math.abs(u-K.at0(c)),d=o-K.base(K.at0(c),c);if(a>70||a<9||d<-14)continue;
      l.push({s:a+Math.abs(d)*.6,h:{id:'tree '+i/12,tree:i,v,own:k>2.5?[[0,0,0],[.30,-.5,.1],[-.25,-.8,.2]]:[[0,0,0],[.9,-.25,.3],[-.8,-.3,-.4],[.2,-.2,-1.1]],places:k>2.5?3:4,taken:null}});}
    return l.sort((a,b)=>a.s-b.s).slice(0,8).map(q=>q.h);
  }
  // How a tree's top goes with the wind of his walk (air.js: gustAt, bow; trees.js: sway), as the shader has it: in his world's axes.
  const G=giantAir.U,t1=new V3(),t2=new V3(),t3=new V3(),inv=new M4();
  function crown(i,out){
    const T=W.trees.table,h=T[i+3],own=T[i+10],here=U.here.value;t1.fromArray(out).applyMatrix4(here).sub(U.eyeW.value);const d=max(0,min(6.99,1.2+t1.dot(G.gustTo.value)*.028+own*1.5)),a=floor(d),f=d-a,g=G.gust.value,L=.6;
    for(const k of ['x','y','z'])t2[k]=(g[a][k]*(1-f)+g[a+1][k]*f)*(1-L)+(g[a+8][k]*(1-f)+g[a+9][k]*f)*L;t2.multiplyScalar(.85/(1+.33*h));const u=t3.set(rel[1],rel[5],rel[9]).applyMatrix3(inv3.setFromMatrix4(here)),n=t2.dot(u);t2.addScaledVector(u,-n);const s=t2.lengthSq();t2.multiplyScalar(h).addScaledVector(u,-h*s*.45+n*.20*h).multiplyScalar(10);
    inv.copy(here).invert();const e=inv.elements,x=t2.x,y=t2.y,z=t2.z;out[0]+=e[0]*x+e[4]*y+e[8]*z;out[1]+=e[1]*x+e[5]*y+e[9]*z;out[2]+=e[2]*x+e[6]*y+e[10]*z;
  }
  const inv3=new THREE.Matrix3();
  // Your frame -> the part of the climb (rel), and back: the same axes but for where you hang on another part for a moment.
  const to=(x,y,z,o)=>{o[0]=rel[0]*x+rel[4]*y+rel[8]*z+rel[12];o[1]=rel[1]*x+rel[5]*y+rel[9]*z+rel[13];o[2]=rel[2]*x+rel[6]*y+rel[10]*z+rel[14];return o;},back=(x,y,z,o)=>{x-=rel[12];y-=rel[13];z-=rel[14];o[0]=rel[0]*x+rel[1]*y+rel[2]*z;o[1]=rel[4]*x+rel[5]*y+rel[6]*z;o[2]=rel[8]*x+rel[9]*y+rel[10]*z;return o;};
  function place(){const n=part(now.q.part);if(B.here===n){rel.fill(0);rel[0]=rel[5]=rel[10]=rel[15]=1;rel[12]=B.at.x;rel[13]=B.at.y;rel[14]=B.at.z;}else rel.set(r4.copy(body.stand(n)).invert().multiply(body.frame()).elements);}
  const c3=[0,0,0],up=[0,1,0],out=[0,0,1],wash=[0,0,0],light=[0,1,0],wind=[0,0,1],Q={up,out,wash,wind,k:0,landed:false,light:null};
  // Where the light on the wall comes from: the sun; where it does not come to the wall, as on his foot, the open sky: from out and above; by night none.
  function lit(f){const s=world.U.sun.value;Q.light=null;if(Q.k>.66)return;let a=f[0]*s.x+f[1]*s.y+f[2]*s.z,b=f[4]*s.x+f[5]*s.y+f[6]*s.z,c=f[8]*s.x+f[9]*s.y+f[10]*s.z;if(a*out[0]+b*out[1]+c*out[2]<.28){a=out[0]*.80+up[0]*.60;b=out[1]*.80+up[1]*.60;c=out[2]*.80+up[2]*.60;}const l=hypot(a,b,c);light[0]=a/l;light[1]=b/l;light[2]=c/l;Q.light=light;}
  const F=birds(level,{scenes:[world.scene,scene],mats,paint,high:()=>game.renderer.domElement.height,fixed:e=>to(e[0],e[1],e[2],c3),
    clear:(x,y,z)=>{const q=to(x,y,z,c3);return now.air.far(q[0],q[1],q[2]);},fine:(x,y,z)=>body.F(x,y,z),
    put(h,i,o){if(h.tree!==undefined){const T=W.trees.table,t=h.tree,H=T[t+3]*10,q=h.own[i],k=T[t+5];back(T[t]*10+T[t+8]*H*.9+q[0],T[t+1]*10+H*(k>2.5?.955:.93)+q[1],T[t+2]*10+T[t+9]*H*.9+q[2],o);crown(t,o);}else{const q=h.own[i];back(q[0],q[1],q[2],o);}},
    way(){const f=body.frame().elements,M=body.jolts.M.S;up[0]=f[1];up[1]=f[5];up[2]=f[9];wind[0]=f[2];wind[1]=f[6];wind[2]=f[10];const n=now.n,x=n[0],z=n[1];out[0]=rel[0]*x+rel[2]*z;out[1]=rel[4]*x+rel[6]*z;out[2]=rel[8]*x+rel[10]*z;const s=out[0]*up[0]+out[1]*up[1]+out[2]*up[2],l=sqrt(1-s*s)||1;for(let i=0;i<3;i++){out[i]=(out[i]-up[i]*s)/l;wash[i]=M.v[i];}
      Q.k=world.night?world.night.k:0;Q.landed=M.landed!==landed;landed=M.landed;lit(f);return Q;}});
  body.moves.push(m=>F.turn(m));
  // Who sits there as one comes: on the first ledge over you, and on some others, the higher the likelier empty.
  function people(){
    const l=now.perches,k=world.night?world.night.k:0,v=now.K?now.q.ledges[0].v:0,S=F.S;S.perches=l;for(const h of l)h.taken=null;const most=k>.7?2:4;let n=0;
    for(const h of [...l].sort((a,b)=>(a.v-v)-(b.v-v)+((a.tree===undefined?0:6)-(b.tree===undefined?0:6)))){if(n>=most)break;if(h.v<v+4)continue;if(n&&(h.id.length*7+floor(h.v))%3===0)continue;if(S.seat(h,k>.7&&n===1&&h.tree===undefined?'owl':'daw',k>.7?n===1?1:2:2+((floor(h.v)+n)%3+3)%3))n++;}// (+3: under his middle v is less than 0)
  }
  let dt=0;const none=()=>{if(F.S.birds.length)F.reset();seated=false;};
  return {F,S:F.S,E:F.E,all,get now(){return now;},step(d){dt+=d;},reset:none,
    // Once a picture, after the camera has its place.
    view(camera){
      const d=min(.1,dt),q=w.wall();dt=0;
      if(q!==(now&&now.q)){now=q&&all.get(q)||null;none();}
      if(!now){if(!q||!w.clear.shape)return;made=made&&made.q===q?made:{q,g:prepare(q)};for(let i=B.wait?6:1;i>0;i--){const r=made.g.next();if(r.done){all.set(q,now=r.value);made=null;break;}}return;}
      if(w.calm()||B.wait){none();return;}
      place();camera.updateMatrixWorld();if(!seated){seated=true;F.way0=true;people();}
      if(d>0)F.step(d,camera);F.view(camera);}};
}
// ---------- on the plain he walks over (start.js: the ride to his foot) ----------
// Flocks in the grass on the way there: jackdaws, as day begins, then gulls: as one gallops up they rise before one, all in one wave, and turn away. Another flock goes by far off.
// SITES: {at: so far from the edge of his sole (m: so it is morning there: plain-night.js), from: they are there once one is so near, aside: so far beside one's way, n: how many}. RUSH: s before one is there they are up. (Where his foot stands changes: so they sit down where one is riding to; far off in the grass nobody sees them come.)
function birdsOfPlain(level){
  const SITES=[{at:232,from:350,aside:7,n:16,kind:'daw'},{at:128,from:236,aside:-3,n:11,kind:'gull'}],RUSH=1.7,{min,max,hypot,sin,cos}=Math,walk=level.walk,F2=footRules;let seed=4711;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const out=[0,0,-1],up=[0,1,0],wash=[0,0,0],Q={up,out,wash,k:0,landed:false};let steps=0,far=false,next=0;
  const goal=()=>walk.up&&walk.to?walk.to:walk.at;
  const F=birds(level,{scene:level.scene,mix:false,clear(x,y,z){let d=min(level.F(x,y,z),level.toFoot(x,y,z));if(walk.up&&walk.to)d=min(d,hypot(x-walk.to.x,z-walk.to.z)-20);return d;},put(h,i,o){const q=h.own[i];o[0]=q[0];o[1]=q[1];o[2]=q[2];},
    way(E){const z=E.look[2],l=hypot(z[0],z[2])||1;out[0]=-z[0]/l;out[2]=-z[2]/l;Q.k=level.night&&level.night.k||0;Q.landed=walk.steps!==steps;steps=walk.steps;return Q;}});
  // A place in the grass, `d` m from you, free of stones: on the way to his foot, or midway between that and where you look (a, b): his next step may stand far beside your way.
  function site(e,d,q,a,b){
    const g=goal();let X=g.x-e[0],Z=g.z-e[2],L=hypot(X,Z)||1;const l=hypot(a,b)||1;if(X*a+Z*b>0){X=X/L+a/l;Z=Z/L+b/l;L=hypot(X,Z);}const x0=e[0]+X/L*d-Z/L*q.aside,z0=e[2]+Z/L*d+X/L*q.aside;let x=x0,z=z0;for(let k=0;k<40;k++){const a=k*2.4,r=1.6*Math.sqrt(k),u=x0+sin(a)*r,v=z0+cos(a)*r;if(level.F(u,level.ground(u,v)+1.5,v)>1.2){x=u;z=v;break;}}
    const own=[];for(let t=0;own.length<q.n+4&&t<300;t++){const a=rnd()*6.283,r=6.5*Math.sqrt(rnd()),u=x+sin(a)*r*1.35,v=z+cos(a)*r,y=level.ground(u,v);if(level.F(u,y+.4,v)<.34||own.some(o=>hypot(o[0]-u,o[2]-v)<.8))continue;own.push([u,y+.14/* (over the roots of the grass) */,v]);}
    const h={id:'grass '+next,own,places:own.length,v:0,taken:null},g1=F.S.seat(h,q.kind,q.n);if(g1){g1.rush=RUSH;g1.shy=17;}
  }
  return {F,S:F.S,reset(){F.reset();far=false;next=0;},step(dt,camera){
    camera.updateMatrixWorld();const e=camera.matrixWorld.elements,p=[e[12],e[13],e[14]],q=SITES[next];
    if(q&&dt>0){const g=goal(),d=F2.beside(g,p[0],p[2]);if(d<q.from){const l=max(75,d-q.at);/* (his next step may bring him much nearer at once) */if(d-l>14)site(p,l,q,-e[8],-e[10]);next++;}}
    F.step(dt,camera);if(!far&&next>0&&F.S.birds.length&&Q.k<.6)far=!!F.S.flock(14);},view:camera=>F.view(camera)};
}
if(typeof module!=='undefined')module.exports={birdRules,birdShapes,birdTones};
