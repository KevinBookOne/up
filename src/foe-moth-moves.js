'use strict';
// HOW THE MOTH MOVES (foe-moth.js), pure (Node-tested). mothMoves(H): one that lives: .step(dt, c): c is what the rules say of it (place, speed, which way it lies, what it does); .pose(): its bones and wings, in its own metres, and where it stands.
// Nothing is played back: hind body, head, feelers and hanging legs are springs that lag behind what pulls at them; on rock each foot is a thing of its own that stands where it has found hold; its wings beat in a bent eight, their tips behind; thrown, they are only cloth in the wind.
const mothMoves=(()=>{
  const F=mothForm,{TAU,add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,hash,HEAD,HIND,FEEL,LEG,BONES,NECK,WAIST,RING,HIPS,L,ROOT}=F,{sin,cos,abs,max,min,PI,sqrt,exp,floor,atan2,asin}=Math;
  // A place with its ways: [x, y, z, at].
  const ONE=[[1,0,0],[0,1,0],[0,0,1],[0,0,0]],way=(M,v)=>[M[0][0]*v[0]+M[1][0]*v[1]+M[2][0]*v[2],M[0][1]*v[0]+M[1][1]*v[1]+M[2][1]*v[2],M[0][2]*v[0]+M[1][2]*v[1]+M[2][2]*v[2]],to=(M,p)=>add(way(M,p),M[3]),back=(M,v)=>[dot(M[0],v),dot(M[1],v),dot(M[2],v)],into=(M,p)=>back(M,sub(p,M[3])),of=(A,B)=>[way(A,B[0]),way(A,B[1]),way(A,B[2]),to(A,B[3])],at=(M,p)=>[M[0],M[1],M[2],to(M,p)];
  const rx=a=>[[1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)],[0,0,0]],ry=a=>[[cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)],[0,0,0]],rz=a=>[[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1],[0,0,0]],turn=(M,...l)=>{for(const r of l)M=of(M,r);return M;},look=(y,z)=>{y=unit(y);z=add(z,y,-dot(z,y));z=len(z)<1e-4?unit(cross(y,abs(y[0])<.8?[1,0,0]:[0,0,1])):unit(z);return [cross(y,z),y,z];};
  const put=(o,i,M)=>{i*=16;for(let j=0;j<4;j++){o[i+j*4]=M[j][0];o[i+j*4+1]=M[j][1];o[i+j*4+2]=M[j][2];o[i+j*4+3]=j===3?1:0;}};
  const drift=(t,n)=>{const i=floor(t),k=t-i,q=k*k*(3-2*k);return (hash(i,n,71)*(1-q)+hash(i+1,n,71)*q)*2-1;};// (-1..1, wanders)
  const S0=(x=0)=>({x,v:0}),spring=(s,goal,hz,z,dt,push=0)=>{const w=TAU*hz,n=max(1,Math.ceil(dt*hz*14)),h=dt/n;for(let i=0;i<n;i++){s.v+=((goal-s.x)*w*w-2*z*w*s.v+push)*h;s.x+=s.v*h;}return s.x;};
  // ---------- bones ----------
  // S: head [nod, turn, tilt], hind [down, aside], lift: its hind body raised with a breath, feel [[up, out, curl] left, right], feet [{p, n, out}] (its own metres), wings [4: {t: beat, s: sweep, p: pitch, b: how its tip hangs behind, w: how its hind edge does, fan}].
  function bones(S,B,W,V){
    const M=[];M[0]=ONE;M[HEAD]=turn(at(ONE,NECK),rz(S.head[1]),rx(S.head[0]),ry(S.head[2]));M[HEAD]=at(M[HEAD],mul(NECK,-1));
    {let P=ONE,q=[0,0,0];for(let i=0;i<5;i++){const o=sub([WAIST[0],WAIST[1]-RING*i,WAIST[2]],q),k=i?.22:.16;P=turn(at(P,o),rx(S.hind[0]*k),rz(S.hind[1]*k));q=[WAIST[0],WAIST[1]-RING*i,WAIST[2]];M[HIND+i]=at(P,mul(q,-1));}}
    // Feelers: out of the rim at its temples.
    for(let i=0;i<2;i++){const s=i?1:-1,[u,o,c]=S.feel[i],A=look([s*(.62+o*.5),.62-o*.2,.30+u*.6],[-s*.35,-.30,1]);let P=[...A,add(NECK,[s*.108,.075,.006])];P=of(M[HEAD],P);M[FEEL+i*2]=P;P=turn(at(P,[0,.17,0]),rx(-.26-c*.5),rz(-s*(.16+c*.25)));M[FEEL+1+i*2]=P;}
    // Legs: from the foot back to the hip.
    for(let i=0;i<6;i++){const s=i%2?1:-1,h=HIPS[i>>1],R=[h[0]*s,h[1],h[2]],g=S.feet[i],n=LEG+i*3,d0=unit(add(g.out,g.n,-.62));let A=add(g.p,d0,-L[2]*.93),d=sub(A,R),D=len(d);const m=clamp(D,abs(L[0]-L[1])+.05,(L[0]+L[1])*.985);d=mul(d,1/(D||1));A=add(R,d,m);const c=(L[0]*L[0]+m*m-L[1]*L[1])/(2*L[0]*m),e=sqrt(max(0,1-c*c));let pole=add(add(g.n,g.out,.35),d,-dot(add(g.n,g.out,.35),d));if(len(pole)<1e-3)pole=cross(d,[0,1,0]);pole=unit(pole);
      const K=add(add(R,d,L[0]*c),pole,L[0]*e);M[n]=[...look(sub(K,R),pole),R];M[n+1]=[...look(sub(A,K),pole),K];M[n+2]=[...look(sub(g.p,A),g.n),A];}
    for(let i=0;i<BONES;i++)put(B,i,M[i]);
    // Wings: the left ones are the right ones in a mirror.
    for(let g=0;g<4;g++){const w=S.wings[g],q=turn(at(ONE,ROOT[g>>1]),rz(w.s),ry(-w.t),rx(w.p));if(g&1)for(const v of q)v[0]*=-1;put(W,g,q);V[g*4]=w.b;V[g*4+1]=w.w;V[g*4+2]=w.fan;V[g*4+3]=w.r||0;}
    return M;
  }
  // Where a place of a wing lies, bent as the graphics card bends it (foe-moth-look.js, BEND: the same words): x out, y to the front.
  function bent(x,y,b,w,fan,r=0,hind=false){const Y=hind?mix(-.02,y,fan):y,l=x*(hind?-.05:.36)+.05-Y;return [x,Y,b*x*x+w*x*max(0,l)*1.6+.055*sin(clamp(l*4,0,1)*PI)*(1-.6*x)+r*(sin(x*9+y*13)*.045+sin(x*17-y*21+1)*.022)*x*3];}
  // HOMES: where its feet stand under it (right side); HANG: where they hang in the air; GRAB: held out before it as it comes.
  const HOMES=[[.30,.36],[.42,.02],[.31,-.34]],HANG=[[.11,.30,-.26],[.17,-.04,-.34],[.12,-.40,-.27]],GRAB=[[.21,.46,-.24],[.27,.20,-.43],[.17,-.26,-.38]];

  const live=function(H={}){
    const o={M:[[1,0,0],[0,1,0],[0,0,1],[0,0,0]],on:null,clock:hash(H.seed||1,3)*50,beat:0},rock=H.F||null,seed=H.seed||1,V=[];
    const head=[S0(),S0(),S0()],hind=[S0(),S0()],feel=[0,1].map(()=>[S0(),S0(),S0()]),flap=[0,1,2,3].map(()=>({t:S0(-.1),s:S0(),p:S0(),b:S0(),w:S0(),fan:1})),A=S0(0),mean=S0(0),fold=S0(1),sweep=S0(0),limp=S0(0),legs=[0,1,2,3,4,5].map(i=>({i,p:null,n:[0,0,1],k:1,T:.1,h:[S0(),S0(),S0()]}));
    let ph=seed*1.7,hz=5,was=null,shake=0,wv=[0,0,0],lf=null,lu=null,twitch=[2+3*hash(seed,1),1+3*hash(seed,2)],lift=0;
    const S={head:[0,0,0],hind:[0,0],feel:[[0,0,0],[0,0,0]],feet:[0,1,2,3,4,5].map(()=>({p:[0,0,0],n:[0,0,1],out:[1,0,0]})),wings:[0,1,2,3].map(()=>({t:0,s:0,p:0,b:0,w:0,fan:1,r:0}))},B=new Float32Array(16*BONES),W=new Float32Array(64),BE=new Float32Array(16),say=(type,q)=>{if(o.on)o.on({type,...q});};
    // From q along d (unit) to the rock: metres, or Infinity.
    const ray=(q,d,far)=>{if(!rock)return Infinity;for(let t=0,i=0;t<far&&i<40;i++){const f=rock(...add(q,d,t));if(f<.012)return t;t+=max(.012,f*.9);}return Infinity;};
    // A foot's place on the rock under its home; on: whatever comes first that way.
    function hold(i,c,ahead=[0,0,0],wide=1){const s=i%2?1:-1,h=HOMES[i>>1],M=o.M,q=add(add(add(add(M[3],M[0],h[0]*s*wide),M[1],h[1]),M[2],.22),ahead),d=ray(q,mul(M[2],-1),.75);if(d===Infinity){const e=add(q,M[0],-h[0]*s*.55),g=ray(e,mul(M[2],-1),.85);return g===Infinity?null:add(e,M[2],-g);}return add(q,M[2],-d);}
    const slope=p=>{const e=.03;return unit([rock(p[0]+e,p[1],p[2])-rock(p[0]-e,p[1],p[2]),rock(p[0],p[1]+e,p[2])-rock(p[0],p[1]-e,p[2]),rock(p[0],p[1],p[2]+e)-rock(p[0],p[1],p[2]-e)]);};
    // c.st as in foe-moth.js. on rock: its feet stand.
    const ONROCK={rests:1,wakes:1,slaps:1,clings:1,crawls:1,rears:1,lunges:1,backs:1,lands:1,slides:1};
    o.reset=()=>{was=null;lf=null;for(const l of legs)l.p=null;};
    o.step=(dt,c)=>{
      o.clock+=dt;const T=o.clock,st=c.st,x=cross(c.f,c.u),M=o.M,air=!ONROCK[st],bob=air&&st!=='thrown'&&st!=='falls'&&st!=='dies'?1:0;
      // How it turns, in its own ways.
      if(lf&&dt>0){const w=mul(add(cross(lf,c.f),cross(lu,c.u)),.5/dt);wv=mix3(wv,w,1-exp(-dt*20));}lf=c.f.slice();lu=c.u.slice();
      M[0]=x;M[1]=c.f.slice();M[2]=c.u.slice();M[3]=c.p.slice();
      const loc=v=>back(M,v),a=loc(add(c.a||[0,0,0],[0,9.8,0])),v=loc(c.v),spin=loc(wv);
      // ---------- wings ----------
      // aim: [how far it beats, about where, how often a second, folded, swept to the front, limp]
      const t=c.t,G={rests:[0,0,5,1,0,0],wakes:t<.42?[0,.02,5,1,0,0]:t<.68?[0,.10,5,.06,.10,0]:[.17,.16,17,0,.12,0],lifts:[1.18,.30,6.6,0,.05,0],flies:[.98,.24,5.1,0,0,0],waits:[.90,.24,5.0,0,.05,0],signs:t<.16?[.7,.4,6,0,.2,0]:[.14,.50,15,0,.30,0],dives:c.eta<.13?[.10,.95,6,0,.34,0]:[.08,.34,9,.36,-.35,0],beats:[1.22,.20,8.2,0,.12,0],leaves:[1.15,.26,6.4,0,0,0],
        thrown:[0,0,4,0,0,1],catches:[1.28,.22,8.0-2.4*ease(.1,.6,t),0,.05,0],falls:[.9,.25,9.5,0,0,.35],slaps:t<.10?[.1,-.1,8,0,.2,0]:[.05,.06,7,.02,.12,0],lands:[mix(.8,0,ease(0,.35,t)),.15,5.5,ease(.35,.85,t),0,0],slides:[0,.1,6,.5,-.2,.6],clings:[.05,.12,11,.62,-.1,.25],crawls:[.045,.10,8,.80,-.05,.15],rears:[.20,.62,16,.18,.25,0],lunges:[.1,.9,10,.3,0,0],backs:[.05,.2,9,.7,0,.1],dies:[0,0,4,.1,-.2,1]}[st]||[1,.24,5,0,0,0];
      const weak=c.wound?1:0,go=st==='wakes'||st==='signs'||st==='rears'?14:9;A.x+=(G[0]*(1-.12*weak)*(st==='flies'||st==='waits'?1+.22*drift(T*1.3,seed):1)-A.x)*(1-exp(-dt*go*1.6));mean.x+=(G[1]+(st==='flies'||st==='waits'?.09*drift(T*.9,seed+4):0)-mean.x)*(1-exp(-dt*go));sweep.x+=(G[4]-sweep.x)*(1-exp(-dt*go));limp.x+=(G[5]-limp.x)*(1-exp(-dt*(G[5]>limp.x?26:8)));spring(fold,G[3],st==='wakes'?3.2:2.6,.62,dt);
      // (Climbing it beats faster, sinking slower.)
      hz+=(G[2]*(st==='flies'||st==='waits'||st==='leaves'?clamp(1+.055*v[1]*0+.05*c.v[1],.72,1.35)*(1+.10*drift(T*.8,seed+9)):1)-hz)*(1-exp(-dt*12));
      const p0=ph;ph+=TAU*hz*dt;if(A.x>.45&&floor(ph/TAU)!==floor(p0/TAU)){o.beat++;say('beat',{k:A.x,hz});}if(A.x<.3&&A.x>.03&&hz>9&&(shake+=dt)>.12){shake=0;say('shiver',{k:A.x});}
      const f=clamp(fold.x,-.12,1.12),li=limp.x;
      for(let g=0;g<4;g++){
        const q=flap[g],w=S.wings[g],k=g>>1,s=g&1?-1:1,lost=c.lost===(g&1?-1:1),ragged=c.torn?c.torn[g&1]:0,phi=ph-(k?.42:0)-(g&1?.10:0)*0,P=phi+.28*sin(phi),am=A.x*(k?.88:1)*(ragged&&st!=='crawls'?1.12:1),th=mean.x*(k?.9:1)+am*cos(P),dn=sin(P)*(1+.28*cos(phi));// (dn: 1 on its way down, -1 up)
        // (Cloth in the wind: each hangs behind the way it is thrown, and flutters.)
        const wind=clamp(-(v[2]-s*0+spin[1]*-s*.5)*.21,-1.25,1.35),fl=.22*sin(T*31+g*2.1)+.18*sin(T*19+g);
        const tF=mix(th,wind+fl*clamp(len(v)*.2),li),sF=sweep.x+(-.17*cos(P)*min(1,am)+.02)*(1-li)+li*clamp(-v[1]*.09,-.9,.5)-(ragged?.10:0),pF=(-.50*max(0,dn)+.42*max(0,-dn))*min(1,am*1.15)*(1-li)+li*.2*sin(T*13+g*3);
        const tR=(k?-.06:.175)+(st==='rests'?.012*sin(T*1.05):0)+(g===o.ear?lift:0),sR=k?-1.30:-1.585,pR=k?-.10:-.40,kk=k?ease(0,.86,f):f;
        const tg=mix(tF,tR,kk),sg=mix(sF,sR,kk),pg=mix(pF,pR,kk),fast=li>.3?5:st==='wakes'||f>.03?26:40;
        spring(q.t,tg,fast,li>.3?.45:.9,dt);spring(q.s,sg,min(fast,20),.8,dt);spring(q.p,pg,fast,.8,dt);w.t=q.t.x;w.s=q.s.x;w.p=q.p.x;
        spring(q.b,clamp(-q.t.v*.020,-.42,.46)*(1-.6*kk)+(1-kk)*-.05-kk*(k?.06:.18)+li*.14*sin(T*23+g*1.7),14,.55,dt);spring(q.w,clamp(-q.t.v*.034,-.6,.62)*(1-kk)-.10*kk,13,.5,dt);w.b=q.b.x;w.w=q.w.x;w.fan=k?mix(1,.34,ease(.05,.9,f)):1;w.r=min(1,ragged*.35+li*.7+(lost?.8:0)+(c.lost&&!lost&&st!=='falls'?.10:0));}
      // Asleep, now and then a wing is lifted a little and laid down again.
      if(st==='rests'){if((twitch[0]-=dt)<0){twitch[0]=5+6*hash(floor(T),seed);o.ear=hash(floor(T),seed+1)<.5?0:1;}lift=.10*ease(.5,.25,abs(twitch[0]-.5))*(1+.4*sin(T*40));}else lift=0;
      // ---------- the body in the beat of its wings ----------
      {const k=bob*min(1.1,A.x),q=cos(ph-.55);M[3]=add(M[3],[0,1,0],-.060*k*q);if(k>.02){const e=.105*k*sin(ph-.4),r=turn([M[0],M[1],M[2],[0,0,0]],rx(e));M[0]=r[0];M[1]=r[1];M[2]=r[2];}
        const b=st==='wakes'&&t>.68||st==='signs'||st==='rears'?.0035:0;if(b)M[3]=add(M[3],M[0],b*sin(T*113));if(st==='rests')M[3]=add(M[3],M[2],.007*sin(T*1.05));}
      // ---------- hind body, head, feelers ----------
      const lie=!air,droop=air?clamp(atan2(-a[2],max(3,a[1]))*.55,-.7,.9):0;
      spring(hind[0],{signs:.55,dives:-.10,beats:.65,rears:-.42,crawls:.06+.05*sin(T*9),slaps:.10,rests:.10+.03*sin(T*1.05)}[st]??(lie?.05:.18+droop),2.6,.34,dt,-spin[0]*7+(air?a[2]*1.6:0)*0);spring(hind[1],st==='crawls'?.16*sin(T*7.3):0,2.4,.36,dt,-spin[2]*8-(air?a[0]*2.2:0));
      S.hind[0]=clamp(hind[0].x,-1.1,1.5);S.hind[1]=clamp(hind[1].x,-1,1);
      {let n=0,y=0;if(c.look&&st!=='rests'&&st!=='thrown'&&st!=='dies'){const d=unit(loc(sub(c.look,to(M,NECK))));y=clamp(atan2(-d[0],max(.15,d[1])),-.75,.75);n=clamp(asin(clamp(d[2],-1,1)),-1.30,.60);}else if(st==='rests')n=-.10+.015*sin(T*1.05);else{n=.25*sin(T*7);y=.3*sin(T*9);}
        if(st==='wakes')n=mix(-.1,mix(.30,n,ease(.5,1.1,t)),ease(0,.22,t));spring(head[0],n,3.4,.6,dt,-spin[0]*3);spring(head[1],y+(st==='crawls'?.14*sin(T*5.1):0),3.4,.6,dt,-spin[2]*3);spring(head[2],st==='crawls'||st==='clings'?.16*drift(T*1.7,5):.10*drift(T*.9,6),2.6,.6,dt);for(let i=0;i<3;i++)S.head[i]=clamp(head[i].x,-1.35,1.1);}
      for(let i=0;i<2;i++){const s=i?1:-1,q=feel[i],w=air?clamp(-v[1]*.05,-.5,.35):0,up={rests:-.62,wakes:mix(-.6,.5,ease(0,.3,t)),signs:.75,rears:.85,dives:-.35,crawls:.05+.45*sin(T*6.1+i*2.4)}[st]??.18,ou={rests:.25,signs:.55,rears:.5,dives:-.1}[st]??.05;
        if(st==='rests'&&(twitch[1]-=dt*.5)<0){twitch[1]=1.6+3*hash(floor(T*3),seed+5);q[i].v+=3;}
        spring(q[0],up+w+.10*drift(T*2.1,i+20),3.1,.32,dt,-spin[0]*4-(air?c.v[1]*0:0));spring(q[1],ou+.08*drift(T*1.7,i+30),2.9,.35,dt,-s*spin[2]*4);spring(q[2],w*-.8+(st==='rests'?.35:.05)+(bob?.10*cos(ph):0),3.6,.35,dt);S.feel[i][0]=q[0].x;S.feel[i][1]=q[1].x;S.feel[i][2]=q[2].x;}
      // ---------- legs ----------
      const sp=len(c.v);if(was!==st&&(air||st==='slides'))for(const l of legs){if(l.p){const q=into(M,l.p);l.h.forEach((h,j)=>{h.x=q[j];h.v=0;});}l.p=null;}was=st;
      const stand=!air&&st!=='slides'&&rock,moving=legs.filter(l=>l.k<1).length;
      for(const l of legs){const i=l.i,s=i%2?1:-1,g=S.feet[i],k=i>>1,h=HOMES[k];
        const raise=st==='rears'&&k===0||st==='lunges'&&k<2;
        if(stand&&!raise){const wide=st==='rests'?.80:1;
          if(!l.p){const q=hold(i,c,undefined,wide);if(q){l.from=to(M,l.h.map(h=>h.x));l.goal=q;l.gn=slope(q);l.k=was&&l.h[0].x?0:1;l.T=.07+.05*hash(i,seed);l.p=l.k<1?l.from:q;l.n=l.gn;}}
          else if(l.k<1){l.k=min(1,l.k+dt/l.T);const e=ease(0,1,l.k);l.p=add(mix3(l.from,l.goal,e),l.gn,sin(l.k*PI)*.075);if(l.k>=1){l.p=l.goal.slice();say('foot',{i,at:l.p,n:l.gn,v:sp});}}
          else{const e=into(M,l.p),d=Math.hypot(e[0]-h[0]*s*wide,e[1]-h[1]),mate=legs[i^1],next=legs[(i+2)%6],prev=legs[(i+4)%6],fast=sp>.4,lim=st==='crawls'||st==='backs'?.135:.17;
            if(d>lim&&(mate.k>=1&&next.k>=1&&prev.k>=1||d>.33)||d>.42){const T1=st==='crawls'?.085:.12,q=hold(i,c,mul(c.v,T1+.075),wide);if(q){l.from=l.p.slice();l.goal=q;l.gn=slope(q);l.k=0;l.T=T1;}}}
          if(l.p){g.p=into(M,l.p);g.n=unit(loc(l.n=mix3(l.n,l.gn||l.n,1-exp(-dt*18))));const e=[g.p[0]-HIPS[k][0]*s,g.p[1]-HIPS[k][1],0];g.out=unit([e[0],e[1]*.9,0]);l.h.forEach((q,j)=>{q.x=g.p[j];q.v=0;});continue;}}
        // In the air they hang, and swing; as it comes it holds them out before it.
        const grab=st==='dives'||st==='beats'||st==='rears'||st==='lunges'?1:st==='signs'?.35:st==='lands'?.6:0,limpL=st==='thrown'||st==='dies'||st==='falls'||st==='slides',H0=HANG[k],G0=GRAB[k],kick=limpL?.10*sin(T*17+i*2.2):st==='beats'?.06*sin(T*40+i*2):.018*sin(T*3.1+i*1.9)+.015*cos(ph+i),q=[mix(H0[0],G0[0],grab)*s*(limpL?1.6:1)+kick*s,mix(H0[1],G0[1],grab)+(raise?.10:0),mix(H0[2],G0[2],grab)+kick*.6+(raise?.22:0)];
        spring(l.h[0],q[0],limpL?2.6:3.6,.38,dt,-a[0]*.9);spring(l.h[1],q[1],limpL?2.6:3.6,.38,dt,-(a[1]-9.8*M[1][1])*.7);spring(l.h[2],q[2],limpL?2.6:3.6,.38,dt,-(a[2]-9.8*M[2][1])*.7);g.p=l.h.map(h=>clamp(h.x,-.75,.75));g.n=unit([s*.35,-.1+.3*grab,1]);g.out=unit([s*.45,k===0?.9:k===1?.1:-.9,-.35]);
      }
      return o;
    };
    o.pose=()=>{bones(S,B,W,BE);return {B,W,bend:BE,S};};
    o.world=q=>to(o.M,q);o.beats=()=>ph;
    return o;
  };
  return Object.assign(live,{bent,drift,look,to,into,way,back});
})();
if(typeof module!=='undefined')module.exports={mothMoves};
