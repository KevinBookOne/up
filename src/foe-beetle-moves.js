'use strict';
// THE SHIELD BEETLE: ITS JOINTS AND MOVEMENT (pure). beetleMoves.live(form, {rock(q, way, far): metres to the rock, up, seed}): one that lives.
// Nothing in it is played back: springs carry shell, neck, hind body and feelers, each foot is a thing of its own that has weight, stands where it has found hold and is found by two joints from the hip.
// The rules lead it (foe-beetle.js, flesh()), all in one frame of theirs, metres:
//   .sit({p: on the rock, n: out of it, f: to its head}), .open(), .fly(), .lead({p, v, a, look, ram: 0..1 or null, settle: 0..1 or null}) before each .step(dt) in the air, .strikes(at, n): its point is in the rock there: it hangs by it, .tear(s, hard): one fit of tearing, .free(): it tears itself out (.42 s),
//   .struck(n): thrown back, .touch(seat): sets its feet and folds up, .rest(b): asleep, one breath b 0..1 (no .step needed), .swells(), .bursts(shards)
// Where it is: M (its frame), .world(q), .frames(): its bones; .pose(): all that is drawn.
const beetleMoves=(()=>{
  const K=beetleKit,F=beetleForms,{TAU,add,sub,mul,dot,cross,len,unit,mix,mix3,clamp,ease,hash}=K,{sin,cos,abs,max,min,PI,sqrt,pow,exp,acos,floor,atan2}=Math,{BONES,GHOSTS,TRUNK,PRO,HEAD,JAW,ANT,CASE,RING,END,LEG}=F;
  // A place with its directions: [x, y, z, at].
  const ONE=[[1,0,0],[0,1,0],[0,0,1],[0,0,0]],way=(M,v)=>[M[0][0]*v[0]+M[1][0]*v[1]+M[2][0]*v[2],M[0][1]*v[0]+M[1][1]*v[1]+M[2][1]*v[2],M[0][2]*v[0]+M[1][2]*v[1]+M[2][2]*v[2]],to=(M,p)=>add(way(M,p),M[3]),back=(M,v)=>[dot(M[0],v),dot(M[1],v),dot(M[2],v)],into=(M,p)=>back(M,sub(p,M[3])),of=(A,B)=>[way(A,B[0]),way(A,B[1]),way(A,B[2]),to(A,B[3])],at=(M,p)=>[M[0],M[1],M[2],to(M,p)];
  const rx=a=>[[1,0,0],[0,cos(a),sin(a)],[0,-sin(a),cos(a)],[0,0,0]],ry=a=>[[cos(a),0,-sin(a)],[0,1,0],[sin(a),0,cos(a)],[0,0,0]],rz=a=>[[cos(a),sin(a),0],[-sin(a),cos(a),0],[0,0,1],[0,0,0]],turn=(M,...l)=>{for(const r of l)M=of(M,r);return M;};
  const around=(v,a,w)=>{const c=cos(w),s=sin(w),d=dot(a,v)*(1-c),x=cross(a,v);return [v[0]*c+x[0]*s+a[0]*d,v[1]*c+x[1]*s+a[1]*d,v[2]*c+x[2]*s+a[2]*d];},look=(y,z)=>{y=unit(y);z=unit(add(z,y,-dot(z,y)));return [cross(y,z),y,z];};
  const put=(o,i,M,k=1)=>{i*=16;for(let j=0;j<3;j++){o[i+j]=M[0][j]*k;o[i+4+j]=M[1][j]*k;o[i+8+j]=M[2][j]*k;o[i+12+j]=M[3][j];}o[i+3]=o[i+7]=o[i+11]=0;o[i+15]=1;};
  const smooth=(t,n)=>{const i=floor(t),k=t-i,q=k*k*(3-2*k);return (hash(i,n,71)*(1-q)+hash(i+1,n,71)*q)*2-1;};// (-1..1, wanders)
  // A spring: s {x, v}: to its goal, so many swings a second, so much damped.
  const spring=(s,goal,hz,z,dt,push=0)=>{const w=TAU*hz;s.v+=((goal-s.x)*w*w-2*z*w*s.v+push)*dt;s.x+=s.v*dt;return s.x;},S0=(x=0)=>({x,v:0});

  // ---------- the bones from what it does ----------
  // S: cases [[lift, out, roll] l, r], thin: how far unfolded, amp, ph (rad), wag (rad a picture), pro, head [pitch, yaw, roll], pushed (m: its head driven into it), jaw, ant [[up, out] l, r], hind {pitch, yaw, long, lift}, feet [{p, toe, pole}..] in its own frame.
  function pose(f,S,B,W){
    const J=f.J,M=[];M[TRUNK]=ONE;
    M[PRO]=turn(at(ONE,add(J.pro,[0,-S.pushed*.4,0])),rz(S.pro[1]),rx(S.pro[0]),ry(S.pro[2]));M[HEAD]=turn(at(M[PRO],add(sub(J.head,J.pro),[0,-S.pushed*.6,0])),rz(S.head[1]),rx(S.head[0]),ry(S.head[2]));
    for(let i=0;i<2;i++){const s=i?1:-1,side=q=>[q[0]*s,q[1],q[2]];
      M[JAW+i]=turn(at(M[HEAD],sub(side(J.jaw),J.head)),rz(-s*S.jaw));
      {const [y,z]=J.antAt||[[.75,.62,.25],[-.2,0,1]],[u,o]=S.ant[i],A=look(side(y),side(z)),N=[...A,sub(side(J.ant),J.head)];M[ANT+i*2]=turn(of(M[HEAD],N),rx(u),rz(-s*o));M[ANT+1+i*2]=turn(at(M[ANT+i*2],[0,J.stem,0]),rz(s*(J.elbow??-.9)+s*o*.6),rx(-u*.6-.15));}
      {const [l,o,r]=S.cases[i];M[CASE+i]=turn(at(ONE,side(J.peg)),rz(s*o),rx(-l),ry(s*r));}}
    {const n=J.ring.length,h=S.hind;let P=ONE,q=[0,0,0];for(let i=0;i<n;i++){const k=i===0?.10:i<n-1?.9/(n-1)*.9:.28,o=add(sub(J.ring[i],q),[0,-(h.long||0)*(i?1/(n-1):0),i===0?h.lift||0:0]);P=turn(at(P,o),rx(-h.pitch*k),rz(h.yaw*k),ry((h.roll||0)*k));M[RING+i]=P;q=J.ring[i];}}
    // The legs: from the foot back to the hip: two joints between.
    for(let i=0;i<6;i++){const s=i%2?1:-1,L=J.legs[i>>1],g=S.feet[i],root=L.on===PRO?M[PRO]:ONE,H=to(root,sub([L.hip[0]*s,L.hip[1],L.hip[2]],L.on===PRO?J.pro:[0,0,0])),n=LEG+i*5;
      const toe=unit(g.toe),l=L.t+L.u;let A=add(g.p,toe,-l*.96),d=sub(A,H),D=len(d);const R=clamp(D,abs(L.a-L.c)*1.04+.03,(L.a+L.c)*.997);d=mul(d,1/(D||1));A=add(H,d,R);const c=(L.a*L.a+R*R-L.c*L.c)/(2*L.a*R),h=sqrt(max(0,1-c*c));let pole=add(g.pole,d,-dot(g.pole,d));if(len(pole)<1e-3)pole=cross(d,[0,1,0]);pole=unit(pole);
      const k=add(add(H,d,L.a*c),pole,L.a*h),y1=unit(sub(k,H)),y2=unit(sub(A,k)),z1=unit(add(pole,y1,-dot(pole,y1))),x=cross(y1,z1),z2=cross(x,y2);
      M[n]=[...look(add(mul(y1,.62),[s*.55,(1-(i>>1))*.12,-.55]),z1),H];M[n+1]=[x,y1,z1,H];M[n+2]=[x,y2,z2,k];const t1=unit(sub(g.p,A)),b=g.curl??.25,zt=unit(add(add(z2,y2,.2),t1,-dot(add(z2,y2,.2),t1))),xt=cross(t1,zt),ya=around(t1,xt,-b*.35),za=around(zt,xt,-b*.35);M[n+3]=[xt,ya,za,A];const e=add(A,ya,L.t),yb=around(t1,xt,b*.45),zb=around(zt,xt,b*.45);M[n+4]=[xt,yb,zb,e];}
    for(let i=0;i<BONES;i++)put(B,i,M[i],i>=RING&&i<=END?1+(S.swell||0)*(.05+.03*(i-RING)):1);
    if(W)for(let i=0;i<2;i++){const s=i?1:-1,w=J.wing,u=S.thin,fold=ease(.0,.62,u),f2=1-ease(.30,.92,u)+.06*(S.trail||0),f3=1-ease(.45,1,u)+.10*(S.trail||0);
      for(let g=0;g<GHOSTS;g++){const a=S.ph-g*S.wag/GHOSTS+(i?.12:0),A=S.amp,q=cos(a),up=mix(.10-.30*(S.trail||0),w.mean??.24,A)+A*(w.wide??1.02)*(q+.12*cos(a*2)),fea=-A*.62*sin(a)*(1-.25*sin(a))+A*.12,sw=mix(-1.44,.10+.10*A*sin(a),fold)-(S.trail||0)*(1-A)*(.95+(i?.12:0));
        let P=turn(at(ONE,[w.at[0]*s,w.at[1],w.at[2]]),rx(-.32*A),ry(-s*up*max(fold,.2)),rz(s*sw),rx(fea));const lag=A*.34*cos(a-1.15);put(W,(i*GHOSTS+g)*3,P);
        P=turn(at(P,[s*w.L[0],0,0]),rz(s*f2*.10),ry(s*(f2*2.98+lag*.6)));put(W,(i*GHOSTS+g)*3+1,P);P=turn(at(P,[s*w.L[1],0,f2*.012]),ry(-s*(f3*2.95-lag)));put(W,(i*GHOSTS+g)*3+2,P);}}
    return M;
  }

  // ---------- one that lives ----------
  function live(form,{rock=null,up=[0,1,0],seed=1}={}){
    const J=form.J,m=J.moves,g=9.8,M=[...ONE],o={form,M,p:[0,0,0],v:[0,0,0],a:[0,0,0],w:[0,0,0],st:'sits',t:0,clock:seed*7.3,hot:.12,swell:0,beat:m.beat,on:null},C=[S0(),S0()],CO=[S0(),S0()],pro=[S0(),S0(),S0()],head=[S0(),S0(),S0()],hind=[S0(),S0(),S0()],push=S0(),jaw=S0(.05),ant=[S0(),S0(),S0(),S0()],bend=[S0(),S0()],lift=S0();
    // slip: how far it still is from where the rules have it (as they take it over from its own feet or horn), it goes in a moment; part: how far through this picture.
    let thin=0,trail=0,amp=0,ph=seed,drive=null,was=null,slip=[0,0,0],fix=[0,0,0],part=1,seat=null,ampGoal=0,burst=null,side=1,reel=0,stale=true;const say=(type,q={})=>{if(o.on)o.on({type,t:o.clock,...q});};
    // Its feet: p, v where they are (the world's frame), h: held there; s: s of a step.
    const feet=Array.from({length:6},(_,i)=>({i,p:[0,0,0],v:[0,0,0],hold:null,toe:[0,1,0],pole:[0,0,1],curl:.2,c:i*.37})),mir=(i,q)=>[(i%2?1:-1)*q[0],q[1],q[2]];
    // How far it is from there to the rock that way.
    const wall={p:[0,0,0],n:[0,0,1]},ray=(q,d,far=3)=>{if(rock)return rock(q,d,far);const k=dot(d,wall.n);if(k>-1e-6)return Infinity;const h=-dot(sub(q,wall.p),wall.n)/k;return h<far?h:Infinity;};
    const S={bend:[0,0],cases:[[0,0,0],[0,0,0]],thin:0,amp:0,ph:0,wag:0,pro:[0,0,0],head:[0,0,0],pushed:0,jaw:0,ant:[[0,0],[0,0]],hind:{pitch:0,yaw:0,long:0,lift:0,roll:0},feet:feet.map(()=>({p:[0,0,0],toe:[0,1,0],pole:[0,0,1],curl:.2}))};
    function stand(set,h=0){for(const f of feet){const q=mir(f.i,m[set][f.i>>1]),a=add(to(M,[q[0],q[1],0]),M[2],.05),d=ray(a,mul(M[2],-1),2);f.p=d<2?add(a,M[2],-d+.012):to(M,q);f.hold=f.p.slice();f.v=[0,0,0];}}
    o.sit=s=>{seat=s;o.st='sits';o.t=0;stale=true;pieces=null;o.swelling=false;o.swell=0;drive=null;slip=[0,0,0];o.w=[0,0,0];o.v=[0,0,0];o.off=null;o.bad=-1;const A=look(s.f,s.n);M[0]=A[0];M[1]=A[1];M[2]=A[2];M[3]=o.p=add(s.p,s.n,-J.floor);wall.p=s.p;wall.n=s.n;for(const q of [...C,...CO,...pro,...head,...hind,...ant,...bend,push,lift])q.x=q.v=0;hind[0].x=m.sitHind;hind[2].x=-m.drawn;head[0].x=m.sitHead;for(const i of [0,1,2,3])ant[i].x=-.5;stand('sit');thin=amp=ampGoal=trail=0;o.hot=.10;still();legs(1e-3,'sit','sits');};
    // ASLEEP: b 0..1: one breath: the shells rise by a hair, there is a thin light under them. Nothing else moves: it costs nothing.
    o.rest=b=>{if(o.lay===b)return;o.lay=b;stale=true;for(let i=0;i<2;i++){C[i].x=.055*b;S.cases[i]=[C[i].x,0,m.roll*C[i].x];}o.hot=.10+.24*b;};
    o.open=()=>{o.st='opens';o.t=0;o.lay=null;say('opens');};
    // Out of the air it comes, all open (a new one).
    o.aloft=(p,f,n)=>{const A=look(f,n);M[0]=A[0];M[1]=A[1];M[2]=A[2];M[3]=o.p=p.slice();for(const q of C)q.x=m.lift;for(const q of CO)q.x=m.out;thin=amp=ampGoal=1;for(const f of feet){f.p=to(M,mir(f.i,m.spread[f.i>>1]));f.v=[0,0,0];}o.fly();};
    // LED: before each step, where the rules have it. Between two of their places it goes evenly.
    o.lead=d=>{if(!drive){slip=sub(M[3],d.p);was=d;}else was=drive;drive=d;};
    o.fly=()=>{if(o.st==='flies')return;o.st='flies';o.t=0;drive=null;fix=[0,0,0];trail=0;for(const f of feet)f.hold=null;say('flies');};
    // STRIKES: its point is in the rock there (n: the rock's way out): from here on it hangs by it, until .free().
    o.strikes=(q,n)=>{hit(q,n);drive=null;slip=[0,0,0];};
    o.tear=(s,hard=1)=>{burst={t:0,on:s,hard,s:hash(floor(o.clock*9),7)<.5?-1:1};say('tears',{on:s});};
    o.free=()=>{if(o.st==='stuck'&&!o.S_.free)o.S_.free=1e-6;};
    // STRUCK: it has run against something that did not give: its shells and hind body go on, its nose is thrown up, it turns over sideways, the wings miss some beats.
    o.struck=()=>{const V=len(o.v),s=hash(floor(o.clock*10),4)<.5?-1:1;reel=1;for(let i=0;i<2;i++){C[i].v+=V*(i?.9:.6);CO[i].v-=V*.2;}hind[0].v+=V*.5;head[0].v+=V*.25;push.v+=V*.30;amp*=.3;o.w=add(add(add(o.w,M[0],V*.42),M[1],s*V*.32),M[2],s*V*.20);for(const f of feet)f.v=add(f.v,mul(o.v,.5));};
    // TOUCH: over its seat, a hand's breadth off: its feet take hold, it sinks, folds up.
    o.touch=s=>{seat=s;wall.p=s.p;wall.n=s.n;o.st='lands';o.t=0;drive=null;o.off=null;lift.x=dot(sub(M[3],s.p),s.n)+J.floor;lift.v=dot(o.v,s.n);slip=sub(M[3],add(s.p,s.n,-J.floor+lift.x));for(const f of feet){f.hold=place(f);f.from=f.p.slice();}say('lands');};
    // Which way it holds itself: along h, its lift that way, its nose so far up.
    const hold=(h,tilt,l)=>{l=unit(l);let f=unit(add(h,l,-dot(h,l)));return look(add(mul(f,cos(tilt)),l,sin(tilt)),add(mul(l,cos(tilt)),f,-sin(tilt)));};
    const place=(f,ahead=[0,0,0])=>{const q=mir(f.i,m.stand[f.i>>1]),a=add(add(to(M,[q[0],q[1],0]),M[2],.12),ahead),d=ray(a,mul(M[2],-1),1.4);return d<1.4?add(a,M[2],-d+.012):to(M,q);};

    // ---------- each step ----------
    function step(dt){
      stale=true;o.t+=dt;o.clock+=dt;const t=o.t,c=o.clock,st=o.st;let goal=null,wHz=m.turn,wZ=m.loose;const v0=o.v.slice(),fade=(k=7)=>slip=mul(slip,exp(-dt*k));
      let caseG=[0,0],outG=[0,0],proG=[0,0,0],headG=[0,0,0],hindG=[0,0,0],hz=2.1,jawG=.05,set='sit',liftG=0;
      if(st==='sits'){ampGoal=0;thin=max(0,thin-dt*2.5);o.hot+=(.10-o.hot)*min(1,dt*6);goal=look(seat.f,seat.n);fade();M[3]=o.p=add(add(seat.p,seat.n,-J.floor+lift.x),slip);o.v=[0,0,0];hindG=[m.sitHind,0,-m.drawn];headG=[m.sitHead,0,0];}
      else if(st==='opens'){// It presses itself down, the shells spring, it heaves itself up on its legs, the thin wings slide out and unfold, begin to beat; then all six push.
        const k=o.opened=t/m.open;liftG=k<.24?-.03:mix(.0,m.rise,ease(.24,.95,k))+(k>.9?.10:0);for(const i of [0,1])if(t>.035+.068*i){caseG[i]=m.lift;outG[i]=m.out;}thin=min(1,max(thin,ease(.22,.98,k)));ampGoal=k>.72?.55+.45*ease(.72,1,k):k>.60?.18:0;o.hot+=(.85-o.hot)*min(1,dt*5);proG=[.10+.25*ease(.2,.9,k),0,0];headG=[mix(m.sitHead,.15,ease(.2,1,k)),0,0];hindG=[mix(m.sitHind,-.10,ease(.2,.7,k)),0,-m.drawn*(1-ease(.15,.7,k))];jawG=.05+.4*ease(.4,.9,k);
        const n=seat.n;goal=look(add(seat.f,n,.34*ease(.30,1,k)),add(n,seat.f,-.34*ease(.30,1,k)));wHz=3.2;wZ=.7;M[3]=o.p=add(seat.p,n,-J.floor+lift.x);o.v=mul(n,lift.v);}
      else if(st==='flies'){
        caseG=[m.lift,m.lift];outG=[m.out,m.out];thin=1;const d=drive||{p:M[3],v:o.v,a:[0,0,0],look:M[1]},b=drive?was:d,k=d.ram,rams=k!=null;reel=max(0,reel-dt*2.4);ampGoal=reel>.72?.25:d.beat??1;o.hot+=((rams?1:.80)-o.hot)*min(1,dt*3);
        fade(rams?16:7);o.p=drive?add(mix3(b.p,d.p,part),slip):M[3].slice();o.v=mix3(b.v,d.v,part);o.a=d.a.slice();let h=mix3(b.look,d.look,part),til=mix(m.tilt,m.tilt*.6,d.near||0);wHz=m.turn*(1.15+.75*(d.near||0));wZ=mix(m.loose,.55,d.near||0);
        if(rams){/* (k: how far it is into its ram: all behind its head) */til=mix(m.tilt*.6,m.ramTilt,ease(0,.55,k));wHz=m.turn*2.5;wZ=.7;set='tuck';proG=[m.ramNeck*ease(0,.5,k),0,0];headG=[m.ramNeck*1.2*ease(0,.5,k),0,0];hindG=[.12,0,0];jawG=m.ramJaw;}
        // It wanders, it is heavy: gusts, a wing that catches less than the other; none of it in the last straight way.
        const q=(rams?1-ease(0,.45,k):1)*(1-(d.settle||0)),n3=[0,1,2].map(j=>smooth(c*1.15,j)*.7+smooth(c*2.7,j+5)*.3);o.off=mul(n3,q*m.sway*ease(0,.5,t));{const u=unit(h),al=dot(o.a,u);o.lean=add(o.a,u,-al*.80);}let L=add(add(mul(up,g),o.lean),cross(up,h).map(x=>x*smooth(c*1.5,9)*2.6*q));{const s=cross(up,unit(h)),x=dot(o.a,s);L=add(L,s,x*.35);}
        goal=hold(unit(h),til+.10*smooth(c*1.3,12)*q+.5*reel,L);{const e=rams?mix(.6,1,ease(0,.3,k)):.6*(d.near||0);if(e>0){/* (it hangs level in the air, nose up; the nearer its ram, the more it lies along its way, head first) */const f=unit(h),A=look(add(f,L,(rams?m.ramTilt:.12)/len(L)),L);goal=look(mix3(goal[1],A[1],e),mix3(goal[2],A[2],e));}}if(set!=='tuck'){set='spread';const k=ease(.25,.9,t),aside=clamp(dot(cross(M[1],unit(h)),M[2]),-1,1);proG=[.16*k+.06*smooth(c*1.8,3),.10*smooth(c*1.1,4)+.35*aside,0];headG=[-.10+.10*smooth(c*2.2,6),.5*aside,0];hindG=[.16+.10*smooth(c*.9,7),.12*smooth(c*1.2,8),0];jawG=.25+.2*smooth(c*1.7,10);}
        if(reel>0){wHz*=1-.45*reel;wZ=mix(wZ,.30,reel);}
        // (Over its seat it lies down along the wall, its feet reach for it.)
        if(d.settle>0){const k=d.settle;goal=look(mix3(goal[1],d.seat.f,ease(.1,.9,k)),mix3(goal[2],d.seat.n,ease(.1,.9,k)));wHz=mix(wHz,2.2,k);wZ=mix(wZ,.8,k);if(k>.55){set='reach';jawG=.1;}}
      }else if(st==='lands'){// Its feet take hold, it sinks, the thin wings fold, the shells go shut.
        const k=t/.9;o.opened=max(0,1-k*1.1);liftG=mix(m.rise,0,ease(.1,.8,k));ampGoal=0;const u=1-ease(.15,.62,k);thin=u;trail=0;const c0=k<.60?1:0;caseG=[m.lift*c0,m.lift*c0];outG=[m.out*c0,m.out*c0];hindG=[mix(.1,m.sitHind,ease(.2,.8,k)),0,-m.drawn*ease(.2,.7,k)];headG=[m.sitHead*ease(.5,1,k),0,0];goal=look(seat.f,seat.n);wHz=3;wZ=.8;fade();M[3]=o.p=add(add(seat.p,seat.n,-J.floor+lift.x),slip);o.v=mul(seat.n,lift.v);o.hot+=(.12-o.hot)*min(1,dt*2);if(k>=1.1){o.st='sits';o.t=0;for(const f of feet)f.hold=f.p.slice();say('sits');}
      }else if(st==='stuck'){sticks(dt);const q=o.S_;caseG=q.caseG;outG=q.outG;proG=q.proG;headG=q.headG;hindG=q.hindG;jawG=q.jawG;set='scrape';goal=q.goal;wHz=q.hz;wZ=q.z;hz=2.6;}
      // Turned like a thing with weight: a spring pulls it to where it wants, it goes past and comes back.
      if(goal){let e=[0,0,0];for(let j=0;j<3;j++)e=add(e,cross(M[j],goal[j]),.5);if(dot(M[1],goal[1])<-.2)e=mul(unit(e),max(.9,len(e)));const W=TAU*wHz;for(let j=0;j<3;j++)o.w[j]+=(e[j]*W*W-2*wZ*W*o.w[j]+(o.kick?o.kick[j]:0))*dt;const a=len(o.w)*dt;if(a>1e-9){const d=unit(o.w),A=look(around(M[1],d,a),around(M[2],d,a));M[0]=A[0];M[1]=A[1];M[2]=A[2];}}
      if(o.st==='stuck'){const s=o.S_;M[3]=o.p=sub(s.at,way(M,J.tip));}else if(o.st==='flies'){// (whichever way it holds itself: its point goes where the rules have it)
        if(!drive)o.off=null;const d=drive,e=d&&d.ram!=null?ease(.1,.75,d.ram):0;fix=d&&d.ram!=null?mul(sub(mul(unit(d.look),J.tip[1]),way(M,J.tip)),e):mul(fix,exp(-dt*6));M[3]=add(add(o.p,fix),o.off||[0,0,0],1-e);}
      // What it feels of it: how it is pushed, in its own frame.
      const A=o.st==='stuck'?[0,0,0]:back(M,mul(sub(o.v,v0),1/dt)),w=back(M,o.w);
      // The shells, with weight on their hinges; they tremble with the beat.
      ph+=dt*TAU*o.beat;amp+=(ampGoal-amp)*min(1,dt*(ampGoal>amp?14:11));const shake=amp*.020*sin(ph*.5+1);
      for(let i=0;i<2;i++){const s=i?1:-1;spring(C[i],caseG[i]+(o.bad===i?-.10:0),m.caseHz,m.caseZ,dt,-w[0]*3-A[1]*.5+(i?1:-1)*w[1]*6);C[i].x=clamp(C[i].x,0,2.2);if(C[i].x===0&&C[i].v<0)C[i].v*=-.25;spring(CO[i],outG[i]+(o.bad===i?.12:0),m.caseHz*.8,m.caseZ*1.2,dt,s*w[2]*4);CO[i].x=clamp(CO[i].x,-.02,1.6);S.cases[i]=[C[i].x+shake*s,CO[i].x*min(1,C[i].x*2.2),m.roll*min(1,C[i].x)+shake*.8];spring(bend[i],o.bad===i?m.bend:0,5,.35,dt);}
      spring(lift,liftG,4.5,.55,dt);spring(push,0,6.5,.30,dt);
      for(let j=0;j<3;j++){spring(pro[j],proG[j],3.4,.50,dt,j===0?-w[0]*4:j===1?-w[2]*4:0);spring(head[j],headG[j],4.2,.50,dt,j===0?-w[0]*3:j===1?-w[2]*3:0);}
      spring(hind[0],hindG[0],hz,.32,dt,w[0]*-9+A[2]*.8);spring(hind[1],hindG[1],hz,.30,dt,w[2]*9+A[0]*.8);spring(hind[2],(hindG[2]||0)+.014*sin(c*8.5)*(st==='sits'?.3:1),3.2,.35,dt,A[1]*-.05);spring(jaw,jawG,5,.4,dt);
      for(let i=0;i<2;i++){spring(ant[i*2],-.10+.30*smooth(c*2.3,20+i)+(st==='sits'?-.5:0)-(st==='flies'?clamp(len(o.v)*.05,0,.7)*-1:0)*-.6,3.3,.28,dt,A[1]*-.7+w[0]*-5);spring(ant[i*2+1],.12*smooth(c*2.0,30+i)+(st==='sits'?-.5:0)-(st==='flies'?clamp(len(o.v)*.06,0,.6):0),3,.3,dt,(i?1:-1)*w[2]*5);}
      legs(dt,set,st);still();
    }
    function still(){
      S.thin=thin;S.trail=trail;S.amp=amp;S.ph=ph;S.wag=TAU*o.beat/60*.92;for(let j=0;j<3;j++){S.pro[j]=pro[j].x;S.head[j]=head[j].x;}S.pushed=push.x;S.jaw=jaw.x;S.ant=[[ant[0].x,ant[1].x],[ant[2].x,ant[3].x]];Object.assign(S.hind,{pitch:hind[0].x,yaw:hind[1].x,long:hind[2].x-push.x*1.1,lift:0,roll:0});S.bend=[bend[0].x,bend[1].x];
    }
    // ---------- the blow ----------
    function hit(q,n){const V=max(4,len(o.v)),d=unit(o.v),in_=clamp(dot(sub(to(M,J.tip),q),d),0,J.sink);o.st='stuck';o.t=0;o.S_={at0:q,d,V,at:q.slice(),n,in_,out:0,caseG:[m.stuckLift,m.stuckLift],outG:[m.stuckOut,m.stuckOut],proG:[0,0,0],headG:[0,0,0],hindG:[0,0,0],jawG:0,goal:null,hz:2,z:.3,deep:in_,fit:0,w1:hash(floor(o.clock*10),8)*6,w2:0};side=hash(floor(o.clock*10),3)<.5?0:1;o.bad=side;push.v=V*.42;reel=0;
      // (All of it goes on: the shells fly forward on their hinges, one is bent, the hind body is driven into itself, the body swings under its horn.)
      for(let i=0;i<2;i++){C[i].v+=V*(i===side?1.35:.95);CO[i].v+=V*(i===side?.5:-.1);}bend[side].v=V*.5;hind[2].v-=V*.05;hind[0].v+=V*.35;head[0].v-=1;ampGoal=0;o.w=add(o.w,M[0],V*.34);o.w=add(o.w,M[1],(side?1:-1)*V*.10);
      for(const f of feet){f.A=null;f.B=null;f.lie=0;}for(const f of feet)f.v=add(o.v,mul([smooth(f.i,1),smooth(f.i,2),smooth(f.i,3)],1.5));wall.p=q;wall.n=n;o.v=[0,0,0];o.a=[0,0,0];o.off=null;burst=null;say('hits',{at:q,n,v:V});}
    // Stuck: it hangs by its point; it rests, stunned; then it tears, with wings and legs, in fits.
    function sticks(dt){const s=o.S_,t=o.t,c=o.clock,T0=2*(J.sink-s.in_)/s.V+1e-4,k=clamp(t/T0);s.deep=mix(s.in_,J.sink,1-(1-k)*(1-k));
      const wild=ease(.45,.9,t);
      let pull=0;if(burst){burst.t+=dt;const b=burst.t/burst.on;pull=b<1?ease(0,.18,b)*(1-ease(.8,1,b))*mix(.55,1,burst.hard):0;if(b>=1.25)burst=null;}ampGoal=pull>.2?.95:0;const r=burst?burst.s:1;
      if(!s.free)s.out+=((pull*.055+.012*sin(c*41)*pull)-s.out)*min(1,dt*18);if(s.free){s.free+=dt;const k=ease(0,.42,s.free);ampGoal=1;trail=0;pull=1;s.out+=(k*(J.sink+.10)-s.out)*min(1,dt*20);if(s.free>.42){o.fly();o.t=.25;}}
      s.at=add(add(s.at0,s.d,s.deep),s.d,-s.out);
      // (In its fits it throws itself about; between them it hangs there, spent, heavy, and only heaves: then a calm hand can aim.)
      // (Never steeper than STEEP: from above one would see but its shield; where the rock leans over, it hangs flatter.)
      const sag=min(m.sag-.17*pull+.03*smooth(c*1.3,41)*wild,m.steep+Math.asin(clamp(dot(s.n,up),-1,1))),yaw=(.05*smooth(c*1.1,42)+pull*.16*sin(c*17+r))*wild,f=unit(add(add(mul(s.n,-cos(sag)),up,sin(sag)),cross(s.n,up),yaw));s.goal=look(f,add(up,cross(s.n,up),.16*(side?-1:1)+.30*pull*sin(c*13)));s.hz=mix(1.7,2.6,pull);s.z=mix(.52,.30,pull);if(t<.35)s.z=.26;
      o.kick=mul(M[0],pull*22*sin(c*47));
      s.caseG=[m.stuckLift*(1-.10*pull),m.stuckLift*(1-.10*pull)];trail+=((pull>.1?0:1)-trail)*min(1,dt*(pull>.1?18:4.5));s.proG=[.10*pull*sin(c*19),.12*pull*sin(c*15),0];s.headG=[0,0,0];
      // The hind body: beats to and fro, longer than at rest, its end lifted.
      s.fit+=((pull>.1?1:0)-s.fit)*min(1,dt*(pull>.1?12:3.2));const f1=s.fit;s.w1+=dt*(3.2+4.4*f1);s.w2+=dt*(2.7+4.6*f1);const sw=sin(s.w1)*(.10+.42*f1);s.hindG=[-.30*wild+(.05+.10*f1)*sin(s.w2)*wild-.14*pull,sw*wild,.055*wild+.030*wild*sin(c*9.5)];s.jawG=.15+.25*wild*sin(c*11);
      // (Hit there: all of it stiffens, the swelling presses the shells apart.)
      if(o.swelling){s.hindG=[-.30-.25*o.swell,0,.05];s.caseG=[m.stuckLift+.35*o.swell,m.stuckLift+.35*o.swell];s.outG=[m.stuckOut+.3*o.swell,m.stuckOut+.3*o.swell];o.kick=mul(M[0],30*sin(c*150));}o.hot+=(1-o.hot)*min(1,dt*2);}
    // ---------- the feet ----------
    const k_=i=>i>>1;function legs(dt,set,st){
      for(const f of feet){const i=f.i,k=i>>1,L=J.legs[k],s=i%2?1:-1,out=S.feet[i];
        if(st==='sits'||st==='opens'){if(!f.hold){f.hold=f.p.slice();}f.p=f.hold.slice();if(st==='opens'){/* (as it heaves itself up each leg shoots out from under the shell and finds a hold) */if(!f.from||o.opened<.05)f.from=f.hold.slice();const e=ease(.08+.05*((i*2)%3),.42+.05*((i*2)%3),o.opened);if(e>0&&e<1)f.hold=add(mix3(f.from,place(f),e),M[2],.10*sin(e*PI));else if(e>=1&&!f.set){f.set=true;f.hold=place(f);say('foot',{i,at:f.hold});}f.p=f.hold.slice();}else f.set=false;const q=into(M,f.p),flat=st==='sits'?1:1-ease(.05,.4,o.opened);out.p=q;out.toe=unit(add(mix3(mir(i,m.toeSit[k]),mir(i,m.toe[k]),1-flat),[0,0,-.25*(1-flat)]));out.pole=mix3(mir(i,m.poleSit[k]),mir(i,m.pole[k]),1-flat);out.curl=.15;continue;}
        if(st==='lands'){const k=ease(0,.14,o.t),flat=ease(.35,.8,o.t);f.p=mix3(f.from,f.hold,k);if(o.t>.3){const q=add(to(M,mir(i,[m.sit[k_(i)][0],m.sit[k_(i)][1],0])),M[2],.05),d=ray(q,mul(M[2],-1),1.5),e=add(q,M[2],-(d<1.5?d:-J.floor)+.012+.05*sin(PI*clamp((o.t-.3-i*.03)/.3)));f.p=mix3(f.hold,e,ease(0,.3,o.t-.3-i*.03));}{const h=dot(sub(f.p,wall.p),wall.n);if(h<.01)f.p=add(f.p,wall.n,.01-h);}out.p=into(M,f.p);out.toe=unit(mix3(mir(i,m.toe[k_(i)]),mir(i,m.toeSit[k_(i)]),flat));out.pole=mix3(mir(i,m.pole[k_(i)]),mir(i,m.poleSit[k_(i)]),flat);out.curl=.15;continue;}
        let goal=null,hz=m.legHz,z=.30,curl=.55,toe=mir(i,m.toeAir[k]),pole=mir(i,m.pole[k]);const c=o.clock;
        if(set==='spread'){const q=mir(i,m.spread[k]),a=ease(0,.35,o.t);goal=to(M,add(q,[s*.05*smooth(c*1.6,50+i),.08*smooth(c*1.9,60+i),.07*smooth(c*1.4,70+i)]));hz=mix(1.6,m.legHz,a);}
        else if(set==='reach'){goal=place(f);hz=5;z=.7;curl=.2;toe=mir(i,m.toe[k]);}
        else if(set==='tuck'){goal=to(M,mir(i,m.tuck[k]));hz=m.legHz*1.8;z=.6;curl=.9;toe=mir(i,m.toeTuck[k]);pole=mir(i,m.poleTuck[k]);}
        else{// Stuck: each foot for itself: it reaches for the rock, takes hold, drags, slips, again; one that finds none kicks into the air.
          const w=ease(.30,.8,o.t+k*.05);f.c+=dt*(1.55+.7*hash(i,3)+.5*smooth(c*.8,80+i))*w;const u=f.c%1,n=o.S_.n,H=to(M,mir(i,L.hip)),far=(L.a+L.c+L.t+L.u)*.93,sx=cross(up,n),lat=unit(add(mul(sx,dot(M[0],sx)*s>0?1:-1),up,[.55,-.15,-.75][k])),d=dot(sub(H,wall.p),n);
          f.near=k<2&&d<far*(f.near?1.0:.93);if(f.near&&d<far*.999){const r=sqrt(max(.01,far*far-d*d)),h=min(r*.92,[.42,.62,.70][k]*L.a*2.1),base=add(add(H,n,-d),lat,h);const n0=floor(f.c);if(f.n0!==n0||!f.A){/* (each hold is sought on the real rock) */f.n0=n0;const on=p=>{const h=ray(add(p,n,.6),mul(n,-1),1.6);return h<1.6?add(p,n,.6-h):p;};f.A=on(add(base,up,.16));f.B0=f.B||f.A;f.B=on(add(base,up,-.20-.06*hash(i,n0)));f.lie=dot(sub(f.A,wall.p),n);}const A=f.A,B=f.B;if(u<.30){goal=add(mix3(f.B0,A,ease(0,1,u/.30)),n,.02+.20*sin(u/.30*PI));hz=7;z=.6;f.hold=null;}else{const q=ease(0,1,(u-.30)/.70),jerk=q*.6+.4*floor(q*4)/4+.0;goal=add(mix3(A,B,jerk),n,.012);hz=11;z=.7;if(!f.hold){f.hold=[1];say('foot',{i,at:goal});}}toe=back(M,unit(add(add(mul(n,-.55),up,.55),lat,.45)));curl=.15;pole=back(M,unit(add(n,lat,.8)));}
          else{const a=u*TAU,q=mir(i,m.spread[k]),kick=pow(max(0,sin(a)),3);goal=to(M,add(q,[s*(.06*cos(a)),[.16,.26,.12][k]*sin(a)+.08,.14*cos(a)-.06+.14*kick]));hz=4.0;z=.45;curl=.3+.5*cos(a);}
          if(w<.05){goal=to(M,add(mir(i,m.spread[k]),[0,.45,.05]));hz=2.2;z=.22;}}
        const W=TAU*hz,V=o.st==='flies'?o.v:[0,0,0];for(let j=0;j<3;j++){f.v[j]+=((goal[j]-f.p[j])*W*W-2*z*W*(f.v[j]-V[j])+(o.st==='flies'?o.a[j]*.72:0))*dt;}{const u=sub(f.v,V),l=len(u),q=st==='stuck'?11:15;if(l>q)f.v=add(V,u,q/l);f.p=add(f.p,f.v,dt);}
        // (Never into the rock, never longer than the leg.)
        if(st==='stuck'||set==='reach'){const h=dot(sub(f.p,wall.p),wall.n)-(st==='stuck'?f.lie||0:0);if(h<.01){f.p=add(f.p,wall.n,.01-h);const q=dot(f.v,wall.n);if(q<0)f.v=add(f.v,wall.n,-q*1.2);}}
        // (Its back is in the way: a middle or hind foot comes up only well out to the side.)
        if(k&&st!=='lands'){const q=into(M,f.p),x=q[0]*s,over=q[2]-(L.hip[2]+.10+max(0,x-L.hip[0]-.15));if(over>0){const e=min(1,dt*30),n=unit(add(mul(M[0],s*.7),M[2],-.7)),v=dot(sub(f.v,V),n);f.p=add(f.p,n,over*.72*e);if(v<0)f.v=add(f.v,n,-v*e);}}
        const H=to(M,mir(i,L.hip)),d=sub(f.p,H),l=len(d),most=(L.a+L.c+L.t+L.u)*.985;if(l>most){f.p=add(H,d,most/l);const u=mul(d,1/l),q=dot(sub(f.v,V),u);if(q>0)f.v=add(f.v,u,-q);}
        out.p=into(M,f.p);const e=min(1,dt*(st==='stuck'?7:11));for(const [k,g] of [['toe',toe],['pole',pole]]){let q=mix3(out[k],unit(g),e);if(dot(out[k],unit(g))<-.3)q=add(q,cross(out[k],[0,0,1]),(k==='toe'?s:-s)*e*.8);out[k]=unit(q);}out.curl+=(curl-out.curl)*e;}
    }
    // SWELLS (.25 s: light through all its seams), BURSTS: every piece of it flies for itself. shards: [{v, to, n, s}]: the large ones fly straight to where the rules have found rock, and stay in it (s: after so many seconds); the others turn, fall, bounce off the rock.
    let pieces=null;const BIG=[CASE,PRO,CASE+1,HEAD,RING,LEG+1,RING+1,JAW,LEG+7,RING+2,LEG+11,JAW+1,LEG+16,LEG+22];o.swells=()=>{o.swelling=true;o.lay=null;say('swells');};
    o.bursts=(list=[],eye=null)=>{
      // (Nothing flies right before your eye, or one sees nothing of it: such a piece goes by beside you.)
      const past=(from,v)=>{if(!eye)return v;const l=len(v)||1,d=mul(v,1/l),w=sub(eye,from),k=dot(w,d);if(k<=0)return v;const p=add(w,d,-k),m=len(p);return m<1.3?add(v,m>.05?mul(p,-1/m):up,l*(1.3-m)/max(k,.6)*1.2):v;},shards=[...list].sort((a,b)=>a.s-b.s),/* (those that find rock first: the largest pieces are theirs) */q=o.frames(),c=to(M,mul(J.end,.7));pieces=q.map((m,i)=>{const A=of(M,m),out=unit(add(sub(A[3],c),[hash(i,91)-.5,hash(i,92)-.3,hash(i,93)-.5],.5)),v=(i<3?2.5:i>=RING&&i<END?9:i>=LEG?5+4*hash(i,94):7)*(.7+.6*hash(i,95)),e=shards[BIG.indexOf(i)],w=mul(unit([hash(i,96)-.5,hash(i,97)-.5,hash(i,98)-.5]),(i<3?7:13)*(.5+hash(i,99)));
        const free=past(A[3],e?e.v:add(mul(out,v),wall.n,1.5));
        if(!e||!e.to||past(A[3],e.v)!==e.v)return {M:A,v:free,w,gone:i===END};
        // (It goes in with its end, and stands out of the rock aslant.)
        const n=e.n||wall.n,y=unit(add(mul(n,(i===CASE||i===CASE+1?1:-1)),unit(cross(n,[.3,1,.2])),.35+.7*hash(i,90)));return {M:A,w,to:add(e.to,n,i===CASE||i===CASE+1?.42:i===PRO?.02:.06),from:A[3].slice(),s:e.s,end:look(y,add(cross(y,n),n,.3))};});
      o.st='bursts';o.t=0;o.swell=0;o.swelling=false;o.hot=.9;S.thin=0;S.amp=0;say('bursts',{at:c});};
    // Still: nothing of it moves any more. .drop(): what sticks in the rock loses its hold and falls.
    o.still=()=>!!pieces&&pieces.every(q=>q.still||q.gone);o.drop=()=>{if(pieces)for(const q of pieces)if(q.still){q.still=0;q.to=null;q.v=mul(wall.n,.8);q.w=mul(q.w,.25);}};
    function burstStep(dt){o.t+=dt;o.clock+=dt;stale=true;o.hot=max(0,o.hot-dt*.45);for(const q of pieces){if(q.still||q.gone)continue;const a=len(q.w)*dt,d=unit(q.w);let A=look(around(q.M[1],d,a),around(q.M[2],d,a));
        if(q.to){const k=min(1,o.t/q.s),e=ease(.6,1,k)*min(1,dt*60);A=k<1?look(mix3(A[1],q.end[1],e),mix3(A[2],q.end[2],e)):q.end;q.M=[A[0],A[1],A[2],mix3(q.from,q.to,k)];if(k>=1)q.still=1;continue;}
        q.v[1]-=g*dt;q.v=mul(q.v,exp(-.25*dt));const p=add(q.M[3],q.v,dt),h=dot(sub(p,wall.p),wall.n);if(h<.02&&dot(q.v,wall.n)<0)q.v=add(q.v,wall.n,-1.4*dot(q.v,wall.n));q.M=[A[0],A[1],A[2],p];if(dot(sub(p,M[3]),up)<-45)q.gone=true;}}
    const shards=()=>{const I=q=>[back(M,q[0]),back(M,q[1]),back(M,q[2]),into(M,q[3])];pieces.forEach((q,i)=>put(B,i,I(q.M),q.gone?1e-4:1));return {B,W,M,bend:[S.bend[0],S.bend[1],0,0],amp:0,thin:0,hot:o.hot,swell:0};};
    // Its bones as they are now, each told in its frame: worked out once a step.
    let bones=null;o.frames=()=>{if(stale){S.swell=o.swell;bones=pose(form,S,B,W);stale=false;}return bones;};
    o.step=dt=>{const n=max(1,Math.round(dt*240));for(let i=0;i<n;i++){part=(i+1)/n;if(pieces)burstStep(dt/n);else{step(dt/n);o.swell+=((o.swelling?1.1:0)-o.swell)*min(1,dt/n*9);}}};o.S=S;const B=new Float32Array(BONES*16),W=new Float32Array(GHOSTS*6*16);
    o.pose=()=>{if(pieces)return shards();o.frames();return {B,W,M,bend:[S.bend[0],S.bend[1],S.bend[0]*-.5,S.bend[1]*.5],amp:S.amp,thin:S.thin,hot:o.hot,swell:o.swell};};o.world=q=>to(M,q);o.wall=wall;return o;
  }
  return {pose,live,look,to,way,into,back,of,turn,rx,ry,rz,ease,spring};
})();
// ---------- how it moves ----------
// open s, rise (m on its legs), lift, out, roll: its shells; tilt: nose up in the air; ramTilt, ramNeck: how it lowers its horn; turn: swings a second as it turns, loose: how little that is damped; beat: wing beats a second; feet: sit, spread, tuck: right side: front, middle, hind; toes and poles (where the knee points).
beetleForms.bomb.J.moves={open:.45,rise:.16,lift:.92,out:.98,roll:.30,caseHz:3.0,caseZ:.24,tilt:.72,ramTilt:.04,ramNeck:-.10,ramJaw:-.02,steep:.44,stuckLift:1.40,stuckOut:1.15,sitHind:-.12,sitHead:-.25,drawn:.30,turn:.90,loose:.36,sway:.16,beat:44,legHz:3.0,bend:.55,sag:.46,
  sit:[[0.31,0.34,-0.40],[0.40,-0.13,-0.40],[0.37,-0.38,-0.40]],toeSit:[[.1,-1,0],[.1,-1,0],[.1,-1,0]],poleSit:[[.30,-1,.05],[.30,-1,.10],[.30,-1,.10]],toe:[[.6,.8,-.2],[1,0,-.2],[.6,-.8,-.2]],pole:[[.55,.25,1],[.65,0,1],[.55,-.45,1]],
  spread:[[.76,1.14,-.52],[1.22,.24,-.72],[1.06,-.62,-.84]],toeAir:[[.35,.55,-.75],[.6,.1,-.8],[.4,-.4,-.8]],tuck:[[.34,.66,-.62],[.46,-.10,-.66],[.52,-.62,-.72]],toeTuck:[[0,-.9,.2],[0,-1,.1],[0,-1,.1]],poleTuck:[[.5,1,-.3],[.9,.8,.2],[1,.3,.3]]};
{const mix_=beetleKit.mix;for(const k of ['bomb']){const m=beetleForms[k].J.moves,z=beetleForms.SIZE,big=q=>Array.isArray(q)?q.map(big):q*z;m.stand=m.sit.map(([x,y,h],i)=>[mix_(x,m.spread[i][0],.62),mix_(y,m.spread[i][1],.45),h-m.rise*.7]);for(const l of ['rise','drawn','sit','spread','tuck','stand'])m[l]=big(m[l]);}}
// black: how black its hard skin is.
beetleForms.bomb.J.black=.35;
if(typeof module!=='undefined')module.exports={beetleMoves};
