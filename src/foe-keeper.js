'use strict';
// THE LEDGE KEEPER (?level=ledge; &ledge=1 on ?level=veteran): an old sentry of worn stone and iron. The war is long over; he still guards his ledge. Whoever comes near him is shoved off it.
// He is bulletproof, a pick only rings on him. But each bullet pushes him ONE step, the way the shot goes: where you stand decides where he goes. At the edge he staggers: one more shot, and he falls. A while without a shot, and he has his footing again and comes on.
// ledgeKeeper(level, list, o): hangs any number of him into a level, beside whatever stands there (as ironTick, foe-tick.js): call it once, after giantFoes, giantBolts, tornArmour. How he looks: foe-keeper-form.js, foe-keeper-moves.js, foe-keeper-look.js; sounds: foe-keeper-sound.js; his room: foe-keeper-room.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js): v: as high as the floor of his ledge, wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place at the foot of the rock behind his ledge, and the way out of it (a level that stands still). Any level ledge, 3 to 6 m deep. His own numbers: keeperRules.OWN.
// The long way up never needs a shot (the owner): so he belongs on the quick way or before a prize, never on the only way.
// keeperRules: how he walks, wakes, strikes, is pushed, falls (pure, Node-tested: foe-keeper-tests.js). His own metres: x along the rock to the right, z out of it, y up from his floor.
const keeperRules=(()=>{
  const {sin,cos,abs,min,max,hypot,atan2,PI,sqrt,sign}=Math,mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},wrap=a=>a-2*PI*Math.round(a/(2*PI)),clamp=(v,a,b)=>max(a,min(b,v));
  // [least, most, first]: turn: degrees, 0: he looks out from the rock, 180: at it; out: so far from the rock he stands (0: in the middle of the ledge); wide, deep: how much of the ledge he guards (m along it, m out of the rock); near: so near you may come before he wakes (m).
  const OWN={turn:[-180,180,0],out:[0,8,0],wide:[2.4,16,8],deep:[2.4,9,4.8],near:[2,14,6]};
  const own=q=>{const o={};for(const k in OWN){const [a,b,c]=OWN[k],v=+q[k];o[k]=q[k]===undefined||!Number.isFinite(v)?c:clamp(v,a,b);}return o;};
  // TALL, BODY: how high, how thick he is; HEEL: his heels stand so far behind his middle: no floor there, and he staggers; HALF: half as wide as his feet stand; LEN, ASIDE, SWING, PAUSE: a step ahead, a step sideways (m), how long one takes, how long he stands between two (s); TURN: rad/s.
  const TALL=2.05,BODY=.46,HEEL=.27,HALF=.21,LEN=.52,ASIDE=.36,SWING=.44,PAUSE=.06,TURN=1.9;
  // PUSHES: so many shots from the middle to the edge, one more there; SLIDE: s a push takes; FOOTING: s without a shot until he comes again; EDGE: so long he staggers; CATCH: s until he stands again.
  const PUSHES=3,SLIDE=.40,FOOTING=1.2,EDGE=1.5,CATCH=.8,WAKE=1.5;
  // REACH: he strikes from there (m); SIGN: so long one sees it coming; BLOW: s his arms are out; LONG: how far they reach; AFTER: s he needs then; STAMP: how far his foot reaches to picks at the edge; HOME: s without you until he goes back; LONGEST: s he falls where there is no ground.
  const REACH=1.75,SIGN=.80,BLOW=.20,LONG=2.05,WIDE=.85,AFTER=1.1,STAMP=1.35,HOME=7,CALM=1.6,LONGEST=5;
  // HE WANTS YOU BETWEEN HIM AND THE DROP. OVER: so far before the edge he can still throw you over it (m); RING: so near he goes round you; SHORT: how far he only pushes you when no drop lies behind you; STUCK: s he tries to get round you, then he pushes you all the same, to win ground. WARY: shot at from below, by one who hangs at his edge, he keeps back from it so long: time to climb over it.
  const OVER=2.6,RING=[1.25,1.75],SHORT=1.2,STUCK=3.5,WARY=3.6,WAYS=24;
  // How you fly (flight): over the edge by OUT, as you come DOWN below it: near enough to the rock for a pick.
  const OUT=.8,DOWN=1.3,G=20.5;
  const flight=(how,e)=>{if(how!=='shove')return how==='stamp'?[2.6,.6]:[3.3,2.0];const up=3+1.5*max(0,e-1);return [(e+OUT)/((up+sqrt(up*up+2*G*DOWN))/G),up];};
  // floor(x, z): how high the floor is there, null: none (the drop), Infinity: rock in the way, undefined: not known yet.
  function make(q,floor){
    const o=own(q),z=o.out||o.deep/2,a=o.turn*PI/180,S={q,o,floor,home:[0,z,a],x:0,z,y:0,a,va:0,vx:0,vz:0,st:'stands',t:0,since:99,feet:[],swing:null,wait:0,away:0,rest:0,pushes:0,hits:0,edges:0,shoves:0,lip:false,out:[0,1],d:[0,1],leans:0,how:'shove',events:[],clock:0,gone:false,walks:0,look:[0,0],plan:null,risks:new Map(),think:0,near:0,way:[0,0]};
    S.y=has(floor(0,z))?floor(0,z):0;plant(S);
    // (One push: a third of the way from his middle to the edge.)
    let far=0;for(let r=.05;r<6;r+=.05){const f=floor(0,z+r+HEEL);if(f===undefined)break;if(!has(f)){far=r;break;}}S.far=far;S.push=far?clamp(far/PUSHES+.012,.50,1.05):.72;return S;
  }
  const has=f=>typeof f==='number'&&f<1e3,say=(S,type,e={})=>S.events.push({type,...e}),go=(S,st)=>{S.st=st;S.t=0;};
  const side=(a,i)=>{const s=i?1:-1;return [cos(a)*HALF*s,-sin(a)*HALF*s];},fwd=a=>[sin(a),cos(a)];
  function plant(S){S.feet=[0,1].map(i=>{const [x,z]=side(S.a,i),[fx,fz]=fwd(S.a),k=i?.06:-.05;return {x:S.x+x+fx*k,z:S.z+z+fz*k,a:S.a+(i?.16:-.16),up:0,y:S.y};});S.swing=null;S.wait=.2;}
  // May he walk there? Not onto the brink, nor into the rock, nor away from what he guards.
  function good(S,x,z){const o=S.o;if(abs(x)>o.wide/2||z>o.deep||z<0)return false;if(!has(S.floor(x,z)))return false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const f=S.floor(x+a*.50,z+b*.50);if(!has(f)||abs(f-S.y)>.45)return false;}return true;}
  // The nearest place to (x, z) he may stand on.
  function nearest(S,x,z){if(good(S,x,z))return [x,z];let b=null,m=1e9;const o=S.o;for(let i=-o.wide/2;i<=o.wide/2+1e-6;i+=.3)for(let j=.3;j<=o.deep+1e-6;j+=.3){const d=hypot(i-x,j-z);if(d<m&&good(S,i,j)){m=d;b=[i,j];}}return b||[S.x,S.z];}
  // Which way the drop is from there: none, if there is none near.
  function drop(S,x,z,r=.55){let a=0,b=0,n=0;for(let i=0;i<20;i++){const t=i*PI/10,f=S.floor(x+sin(t)*r,z+cos(t)*r);if(f===null){a+=sin(t);b+=cos(t);n++;}}const l=hypot(a,b);return n&&l>.2?[a/l,b/l]:null;}
  // How far it is to the edge from (x, z) along d: Infinity: farther than most, -1: rock comes first.
  function brink(S,x,z,d,most=OVER){for(let r=.12;r<=most+.01;r+=.12){const f=S.floor(x+d[0]*r,z+d[1]*r);if(f===null)return r;if(!has(f)||f>S.y+.6)return -1;}return Infinity;}
  const turned=(d,a)=>[d[0]*cos(a)+d[1]*sin(a),d[1]*cos(a)-d[0]*sin(a)];
  // How near the next edge is from there, with room for him on the other side of you (m). Worked out once for each hand's breadth of his ledge.
  function risk(S,x,z){const i=Math.round(x/.3),j=Math.round(z/.3),k=i*4096+j,M=S.risks;let m=M.get(k);if(m===undefined){x=i*.3;z=j*.3;m=7;for(let n=0;n<16;n++){const u=[sin(n*PI/8),cos(n*PI/8)],b=brink(S,x,z,u,6);if(b>0&&b<m&&good(S,x-u[0]*RING[0],z-u[1]*RING[0]))m=b;}M.set(k,m);}return m;}
  // A short push along d, or a little aside of it (his bar sweeps you away from the rock): the way that brings you nearest to an edge. -> [x, z, how near then], null: nowhere.
  function aside(S,x,z,d){let best=null;for(const a of [0,.3,-.3,.6,-.6]){const q=turned(d,a),e=brink(S,x,z,q,SHORT+.2);if(e<0||e!==Infinity&&a)continue;const m=risk(S,x+q[0]*SHORT,z+q[1]*SHORT)+abs(a)*.4;if(!best||m<best[2])best=[...q,m];}return best;}
  // Where he wants to go when you stand at (x, z): on a ring round you, as far round as he can walk on either side: there where the line from him through you leads over the edge; is there no such place: where a short push brings you nearer to one.
  // -> {a: the way from you to that place (0: out of the rock), r, s: which way round, left: how far round still, over, cost}
  function plan(S,x,z){
    const now=atan2(S.x-x,S.z-z),one=2*PI/WAYS,old=S.plan;let best=null;
    const all=over=>{for(const r of RING){const ok=i=>!i||good(S,x+sin(now+i*one)*r,z+cos(now+i*one)*r);for(const s of [1,-1])for(let n=s>0?0:1;n<WAYS*.75&&ok(n*s);n++){
      const a=now+n*s*one,d=[-sin(a),-cos(a)],e=brink(S,x,z,d);let c=n*one*r;if(over){if(!(e>0&&e<=OVER))continue;c+=.5*e;}
      else{if(e>0&&e<=OVER)continue;const q=aside(S,x,z,d);if(!q)continue;c+=q[2]*2;}
      // (He does not change his mind for nothing.)
      if(old&&old.over===over){if(old.s!==s&&old.left>.3&&n)c+=.9;if(abs(wrap(a-old.a))<.3)c-=.5;}
      if(!best||c<best.cost)best={a,r,s,left:n*one,over,cost:c};}}};
    all(true);if(!best)all(false);return best;
  }
  // ---------- your flight ----------
  // Thrown off you fall along the rock, so near that a pick reaches it: over the drop your way out is braked. And what sticks out below you pass clear, or come down on it: nobody falls down through the edge of a ledge.
  // p: the body (x, y, z its feet, vx ..), D: [x, z] the way he threw you, over: no floor of his under you any more, rocks(x, y, z): metres to the rock.
  // LOOK: so far ahead (s); CLEAR: your middle passes the rock at so many metres (you are .3 thick); ASIDE_: no faster aside than this (m/s).
  const LOOK=[.03,.07,.12,.18,.25,.33,.42],CLEAR=.40,ASIDE_=4;
  function glide(p,D,over,rocks,dt){
    const v=p.vx*D[0]+p.vz*D[1];if(v>.25&&over){const k=(v-.25)*(1-Math.exp(-dt*7));p.vx-=D[0]*k;p.vz-=D[1]*k;}
    for(const s of LOOK){const x=p.x+p.vx*s,z=p.z+p.vz*s,y=p.y+p.vy*s-10.25*s*s;let least=CLEAR,h=0;for(const a of [.3,.9,1.5]){const d=rocks(x,y+a,z);if(d<least){least=d;h=a;}}
      if(!h)continue;if(least<=0)return;/* (over it: you come down on it) */
      const e=.06,a=rocks(x+e,y+h,z)-rocks(x-e,y+h,z),b=rocks(x,y+h,z+e)-rocks(x,y+h,z-e),c=rocks(x,y+h+e,z)-rocks(x,y+h-e,z),l=hypot(a,b);if(l<1e-4||l<abs(c)*.5)continue;
      const u=a/l,w=b/l,want=min(ASIDE_,(CLEAR-least)/s),have=p.vx*u+p.vz*w,more=min(want-have,90*dt);if(more>0){p.vx+=u*more;p.vz+=w*more;}return;}
  }
  // ---------- a bullet ----------
  // d: [x, z]: the way the shot goes, flat. -> what it did: 'push', 'edge' (now he stands at it), 'leans' (rock behind him), 'falls', '' (he is gone).
  function hit(S,d){
    if(S.st==='falls'||S.gone)return '';const l=hypot(d[0],d[1])||1;d=[d[0]/l,d[1]/l];S.hits++;
    if(S.lip&&(S.st==='edge'||S.st==='slides')&&d[0]*S.out[0]+d[1]*S.out[1]>.25){S.d=d;fall(S);return 'falls';}
    const from=S.st==='slides'?S.to:[S.x,S.z];S.swing=null;let x=from[0],z=from[1],lip=false,wall=false,m=0;S.lip=false;
    for(;m<S.push-1e-6;m+=.04){const nx=x+d[0]*.04,nz=z+d[1]*.04,f=S.floor(nx+d[0]*HEEL,nz+d[1]*HEEL),w=S.floor(nx+d[0]*(BODY-.06),nz+d[1]*(BODY-.06));if(w===Infinity||f===Infinity||f===undefined||has(f)&&f>S.y+.5){wall=true;break;}if(f===null||f<S.y-.7){lip=true;break;}x=nx;z=nz;}
    // (He may stop just before it: the last hand's breadth counts as the edge.)
    if(!lip&&!wall){const f=S.floor(x+d[0]*(HEEL+.10),z+d[1]*(HEEL+.10));if(f===null){lip=true;}}
    S.d=d;S.from=[S.x,S.z];S.feet0=S.feet.map(f=>[f.x,f.z]);S.to=[x,z];S.slid=0;S.since=0;S.pushes++;S.leans=wall?1:0;if(lip){S.lip=true;const o=drop(S,x+d[0]*.1,z+d[1]*.1)||d;S.out=o[0]*d[0]+o[1]*d[1]>0?o:d;}
    const slept=S.st==='stands'||S.st==='wakes';go(S,'slides');say(S,'push',{d,wall,lip,slept,m});if(slept)say(S,'wakes',{hit:true});return wall&&m<.1?'leans':lip?'edge':'push';
  }
  function fall(S){go(S,'falls');S.F={tip:.16,w:.75,vx:0,vz:0,vy:0,x:S.x,z:S.z,y:S.y,free:false,spin:0};const o=S.out,k=.35;S.F.d=(()=>{const a=o[0]+S.d[0]*k,b=o[1]+S.d[1]*k,l=hypot(a,b)||1;return [a/l,b/l];})();say(S,'tips',{});}
  function falls(S,dt,e){
    const F=S.F;if(!F.free){// (Over his heels, slowly at first: a heavy thing.)
      F.w+=(5.6*sin(F.tip)+.15)*dt;F.tip+=F.w*dt;F.tip=min(F.tip,2);if(F.tip>1.22){F.free=true;const v=F.w*1.0;F.vx=F.d[0]*max(1.6,v*.55);F.vz=F.d[1]*max(1.6,v*.55);F.vy=-v*.75;say(S,'falls',{});}}
    else{F.vy-=14*dt;F.y+=F.vy*dt;F.x+=F.vx*dt;F.z+=F.vz*dt;F.w=mix(F.w,1.5,min(1,dt*.8));F.tip+=F.w*dt;F.spin+=dt*.5;// (His own ledge is not what he breaks on: only what lies well below it. Is there nothing, one hears him break after a while.)
      const b=e.bottom&&F.y<S.y-3?e.bottom(F.x+F.d[0]*.6,F.y,F.z+F.d[1]*.6):null,hit=b!==null&&F.y<b+.2;if(hit||S.t>LONGEST){if(hit)F.y=b;S.gone=true;say(S,'breaks',{seen:hit,x:F.x,y:F.y,z:F.z});}}
  }
  // ---------- his feet ----------
  // One foot is in the air, the other stands; his weight goes over the one that stands. to: where to; face: which way he turns.
  function walk(S,dt,to,face,pace=1){
    const dx=to?to[0]-S.x:0,dz=to?to[1]-S.z:0,d=hypot(dx,dz),far=wrap(face-S.a),t=clamp(far*3.2,-TURN,TURN)*(S.swing?1:.35);S.va+=(t-S.va)*min(1,dt*7);S.a=wrap(S.a+S.va*dt);
    if(!S.swing){S.wait-=dt;S.still=(S.still||0)+dt;if(S.wait<=0){
      const m=[(S.feet[0].x+S.feet[1].x)/2,(S.feet[0].z+S.feet[1].z)/2],turned=S.feet.some((f,i)=>abs(wrap(S.a+(i?.16:-.16)-f.a))>.34),go_=d>.14;
      if(go_||turned){// (Sideways the foot on that side goes first and far, the other one only follows: his legs never cross.)
        const ux=d>1e-3?dx/d:0,uz=d>1e-3?dz/d:0,A=S.a+S.va*.2,[fx,fz]=fwd(A),on_=abs(ux*fx+uz*fz),right=ux*fz-uz*fx;let i=S.last?0:1;if(go_&&S.still>.3&&abs(right)>.5)i=right>0?1:0;
        const [sx,sz]=side(A,i),b=S.feet[1-i],c=go_?(i?1:-1)*right:0,l=go_?min(mix(ASIDE,LEN,on_),d*1.2)*(1+c):0;let x=go_?b.x+2*sx+ux*l:m[0]+sx,z=go_?b.z+2*sz+uz*l:m[1]+sz;
        if(!has(S.floor(x,z))){x=m[0]+sx;z=m[1]+sz;}S.last=i;S.way=go_?[ux,uz]:[0,0];S.swing={i,t:0,x0:S.feet[i].x,z0:S.feet[i].z,a0:S.feet[i].a,x,z,a:S.a+S.va*.2+(i?.16:-.16),go:go_};S.wait=PAUSE;}
    }}
    else{const w=S.swing,f=S.feet[w.i];w.t+=dt*pace/SWING;const k=ease(.06,.92,w.t);f.x=mix(w.x0,w.x,k);f.z=mix(w.z0,w.z,k);f.a=w.a0+wrap(w.a-w.a0)*k;f.up=.17*sin(PI*min(1,max(0,(w.t-.04)/.93)))**1.0*(w.t<1?1:0);
      if(w.t>=1){f.up=0;S.swing=null;S.still=0;S.walks++;const y=S.floor(f.x,f.z);if(has(y))f.y=y;say(S,'foot',{i:w.i,x:f.x,z:f.z});}}
    carry(S,dt);
  }
  function carry(S,dt,k=8.5){const a=S.feet[0],b=S.feet[1],w=S.swing;let x=(a.x+b.x)/2,z=(a.z+b.z)/2;if(w){const s=S.feet[1-w.i];x=mix(x,s.x,.22);z=mix(z,s.z,.22);}
    // (After them like a weight on a spring: a little late, a little too far.)
    S.vx+=((x-S.x)*k*k-S.vx*k*1.7)*dt;S.vz+=((z-S.z)*k*k-S.vz*k*1.7)*dt;S.x+=S.vx*dt;S.z+=S.vz*dt;const y=S.floor(S.x,S.z);if(has(y)&&abs(y-S.y)<.8)S.y+=(y-S.y)*min(1,dt*9);for(const f of S.feet)if(!w||S.feet[w.i]!==f){const y=S.floor(f.x,f.z);if(has(y)&&abs(y-S.y)<.4)f.y+=(y-f.y)*min(1,dt*20);}}
  // ---------- one step in time ----------
  // e: {you: {x, y, z: your feet in his metres, on: 'stands', 'hangs' or '' (in the air)}, sees: he can see you, noise: he hears something, rest: s of peace after a fall, bottom(x, y, z): the ground below}.
  function step(S,dt,e){const n=max(1,Math.ceil(dt*90-1e-6));for(let i=0;i<n&&!S.gone;i++)one(S,dt/n,e);}
  function one(S,dt,e){
    S.t+=dt;S.clock+=dt;S.since+=dt;if(S.st==='falls'){falls(S,dt,e);return;}
    const y=e.you,on=y&&(y.pick&&y.on==='stands'&&y.y-S.y<-1.1?'hangs':y.on)/* (his feet on a bump, his pick in the edge over him: he hangs there) */,dx=on?y.x-S.x:0,dz=on?y.z-S.z:0,d=on?hypot(dx,dz):1e9,o=S.o,face=on?atan2(dx,dz):S.home[2];
    // On his ledge, or with his picks at its edge?
    const here=on==='stands'&&abs(y.y-S.y)<1.1&&abs(y.x)<o.wide/2+1.6&&y.z<o.deep+1.6&&y.z>-1.5,edge=on==='hangs'&&y.y-S.y>-2.6&&y.y-S.y<.35&&abs(y.x)<o.wide/2+1.4&&y.z<o.deep+1.6,close=on&&d<o.near+(S.st==='stands'?0:2.5)&&y.y-S.y>-3.2&&y.y-S.y<4.5&&(e.sees||d<2);
    if(on&&(here||edge||close)){S.away=0;S.look=[dx,dz,y.y-S.y];}else S.away+=dt;
    // (A pick he only hears: for a while he goes and looks over the edge there.)
    if(e.noise&&on==='hangs'&&d<o.near*1.5){S.ear=[y.x,y.z];S.listen=3.5;}S.listen=max(0,(S.listen||0)-dt);if(S.listen>0)S.away=min(S.away,HOME-2);
    if(S.hits!==S.felt){S.felt=S.hits;if(on==='hangs')S.wary=WARY;}S.wary=max(0,(S.wary||0)-dt);
    if(S.st==='stands'){if(on&&close&&e.rest<=0||e.noise&&d<o.near*2.5){go(S,'wakes');say(S,'wakes',{hit:false});}else{carry(S,dt);return;}}
    if(S.st==='wakes'){carry(S,dt);if(S.t>.75)walk(S,dt,null,face);if(S.t>=WAKE)go(S,'comes');return;}
    if(S.st==='slides'){// (Fast at first, then his heels hold.)
      const k=min(1,S.t/SLIDE),p=1-(1-k)**2.6,x=mix(S.from[0],S.to[0],p),z=mix(S.from[1],S.to[1],p),ax=x-S.x,az=z-S.z;S.vx=S.vz=0;S.x=x;S.z=z;for(const f of S.feet){f.x+=ax;f.z+=az;f.up=max(0,f.up-dt*2.5);}S.slid=p;const g=S.floor(x,z);if(has(g))S.y+=(g-S.y)*min(1,dt*12);
      if(k>=1){// (His feet are under him again.)
        if(S.lip){go(S,'edge');S.edges++;say(S,'edge',{out:S.out});}else go(S,S.leans?'leans':'braced');}
      return;}
    if(S.st==='braced'||S.st==='leans'){settle(S,dt);if(S.since>=FOOTING)go(S,'comes');return;}
    if(S.st==='edge'){if(S.t>=EDGE){go(S,'catches');S.lip=false;S.from=[S.x,S.z];say(S,'catches',{});}return;}
    if(S.st==='catches'){// (One long step in.)
      const k=min(1,S.t/CATCH),p=ease(.05,.9,k),x=S.from[0]-S.out[0]*.46*p,z=S.from[1]-S.out[1]*.46*p;if(has(S.floor(x,z))){const ax=x-S.x,az=z-S.z;S.x=x;S.z=z;S.feet.forEach((f,i)=>{f.x+=ax;f.z+=az;f.up=.10*max(0,sin(PI*min(1,max(0,k*2-i))));});}if(k>=1){plant(S);say(S,'foot',{i:0,x:S.x,z:S.z});go(S,'comes');}return;}
    if(S.st==='sign'){if(S.t<SIGN*.55)walk(S,dt,null,S.how==='stamp'&&S.mark?atan2(S.mark[0]-S.x,S.mark[1]-S.z):face,1.4);else carry(S,dt);if(S.t>=SIGN){S.swing=null;for(const f of S.feet)f.up=0;S.struck=false;S.shoves++;go(S,'strikes');say(S,S.how,{x:S.x+sin(S.a)*.7,z:S.z+cos(S.a)*.7});}return;}
    if(S.st==='strikes'){carry(S,dt);const [fx,fz]=fwd(S.a),l=dx*fx+dz*fz,w=abs(dx*fz-dz*fx);
      if(!S.struck&&on&&(S.how==='stamp'?edge&&hypot(dx-fx*.55,dz-fz*.55)<STAMP+.25:here&&l>-.25&&l<LONG&&w<WIDE)&&!(e.rest>0)){S.struck=true;let q=[fx,fz],how=S.how,e_=0;if(how==='stamp')q=drop(S,y.x,y.z,.9)||q;else{// (Did you step aside, so that there is no drop behind you any more: only a short push.)
          e_=brink(S,y.x,y.z,q);how=e_>0&&e_<=(how==='shove'?OVER+.3:SHORT+.2)?'shove':'short';if(how==='short')q=(aside(S,y.x,y.z,q)||q).slice(0,2);}
        say(S,'hit',{d:q,how,e:e_});S.rest=CALM;S.plan=null;S.near=0;}
      if(S.t>=BLOW)go(S,'after');return;}
    // (He missed: he has leaned too far out, and stands open.)
    if(S.st==='after'){carry(S,dt);if(S.t>=(S.struck?AFTER*.7:AFTER))go(S,'comes');return;}
    // 'comes': toward you; you are not there: he waits, then goes home.
    if(S.away>HOME){const [hx,hz,ha]=S.home,f=hypot(hx-S.x,hz-S.z);walk(S,dt,f>.12?[hx,hz]:null,f>.5?atan2(hx-S.x,hz-S.z):ha,.85);if(f<.2&&abs(wrap(ha-S.a))<.08&&!S.swing){go(S,'stands');say(S,'rests',{});}return;}
    S.rest=max(0,S.rest-dt);if(S.wary>0){if(on!=='hangs')S.wary=min(S.wary,1);/* (up over the edge: one second more, to find your feet) */walk(S,dt,null,face);return;}
    if(here){
      S.think-=dt;if(S.think<=0||!S.at||hypot(y.x-S.at[0],y.z-S.at[1])>.3){S.think=.2;S.at=[y.x,y.z];S.plan=plan(S,y.x,y.z);S.over=d<REACH+.3?brink(S,y.x,y.z,[dx/d,dz/d]):0;}
      const P=S.plan,may=S.rest<=0&&!(e.rest>0)&&abs(wrap(face-S.a))<.4&&d<REACH;S.near=d<REACH+.4?S.near+dt:max(0,S.near-dt);
      if(may){const over=S.over>0&&S.over<=OVER,there=!P||!P.over&&P.left<.3;if(over||there||S.near>STUCK){S.how=over?'shove':'short';S.near=0;go(S,'sign');say(S,'sign',{how:S.how});return;}}
      // (Round you, never through you.)
      let g;if(P){const now=atan2(S.x-y.x,S.z-y.z),t=min(max(0,wrap((P.a-now)*P.s)*1),.6)*P.s,a=abs(wrap(P.a-now))<.6?P.a:now+(t||.6*P.s);g=[y.x+sin(a)*P.r,y.z+cos(a)*P.r];if(!good(S,...g))g=nearest(S,...g);}else g=nearest(S,y.x-dx/d*1.2,y.z-dz/d*1.2);
      walk(S,dt,hypot(g[0]-S.x,g[1]-S.z)>.16?g:null,face);return;}
    if(edge){const g=nearest(S,y.x,y.z),f=hypot(g[0]-S.x,g[1]-S.z);if((f<.35||d<1.15)&&d<STAMP+.55&&S.rest<=0&&!(e.rest>0)&&abs(wrap(face-S.a))<.7){S.how='stamp';S.mark=[y.x,y.z];go(S,'sign');say(S,'sign',{how:'stamp'});return;}walk(S,dt,g,face);return;}
    if(S.listen>0&&S.ear&&!close){const g=nearest(S,...S.ear);walk(S,dt,hypot(g[0]-S.x,g[1]-S.z)>.25?g:null,atan2(S.ear[0]-S.x,S.ear[1]-S.z));return;}
    walk(S,dt,null,on&&d<14?face:S.a);
  }
  const settle=(S,dt)=>{for(const f of S.feet){f.up=max(0,f.up-dt*2);}carry(S,dt,5);};
  // ---------- how thick he is: for whoever stands beside him, a pick, a bullet ----------
  const PARTS=[[0,.10,.86,.30],[0,1.0,1.52,.42],[0,1.72,1.92,.17]];
  // metres to him (his own metres).
  function skin(S,x,y,z){const X=x-S.x,Y=y-S.y,Z=z-S.z,r=hypot(X,Z);let b=1e9;for(const [,a,c,w] of PARTS){const q=Y<a?a-Y:Y>c?Y-c:0;b=min(b,q>0?hypot(q,max(0,r-w*.6))-w*.4:r-w);}return b;}
  // A shot from o the way d meets him: how far (m), or null. (A little generous: a hand's breadth.)
  function meets(S,o,d,wide=.05){if(S.gone||S.st==='falls')return null;let t=0;const far=hypot(o[0]-S.x,o[2]-S.z);for(let i=0;i<70&&t<far+4;i++){const e=skin(S,o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)-wide-min(.07,far*.004);if(e<.01)return t;t+=max(.02,e*.95);}return null;}
  function again(S){const n=make(S.q,S.floor);for(const k of Object.keys(S))delete S[k];Object.assign(S,n);}
  return {glide,OWN,own,TALL,BODY,HEEL,HALF,LEN,SWING,PAUSE,PUSHES,SLIDE,FOOTING,EDGE,CATCH,WAKE,REACH,SIGN,BLOW,LONG,WIDE,AFTER,STAMP,HOME,CALM,OVER,RING,SHORT,STUCK,flight,brink,plan,make,good,nearest,drop,hit,step,skin,meets,again,plant,ease,mix,wrap,clamp,has};
})();
// ---------- in the game ----------
function ledgeKeeper(level,list,o={}){
  const R=keeperRules,{hypot,min,max,abs,sin,cos,random}=Math,CELL=.12,NONE=7.5,kit=!level.walls&&!level.trip&&!!level.crag,bare=kit?level.crag.at:level.stone;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);};
  // Where each one's ledge is, in his part's metres (or the room's): at: at the foot of the rock behind it; X, Z: along the rock, out of it.
  function one(q,i){
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),X=[n[2],0,-n[0]],b={i,q,X,Z:n,part:w?w.part:null,memo:new Map(),S:null};
    // (The rock behind him: a little over the floor, as his great shape has it; the fine cubes correct the floor itself.)
    if(J){const g=min(J.high(q.u,q.v+1.2),J.high(q.u,q.v+2.0));b.at=[w.n[0]*g+w.s[0]*q.u,q.v,w.n[1]*g+w.s[1]*q.u];}else b.at=[q.x,q.y,q.z];
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,n)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+n[0]*z,b.at[1]+y,b.at[2]+X[2]*x+n[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,n)];b.away=v=>[X[0]*v[0]+n[0]*v[2],v[1],X[2]*v[0]+n[2]*v[2]];
    // How high the floor is there: from a man's height down.
    const probe=(x,z)=>{let y=1.25,d=rocks(...b.world([x,y,z]));if(d>=NONE)return undefined;if(d<.12)return Infinity;for(let k=0;k<40;k++){y-=max(.02,d*.85);if(y<-.95)return null;d=rocks(...b.world([x,y,z]));if(d<.02)return y>.75?Infinity:y;}return y;};
    b.floor=(x,z)=>{if(!rocks)return undefined;const i=Math.round(x/CELL),j=Math.round(z/CELL),k=i*8192+j;let y=b.memo.get(k);if(y===undefined&&!b.memo.has(k)){y=probe(i*CELL,j*CELL);if(y!==undefined)b.memo.set(k,y);}return y;};
    return b;
  }
  let all=[];const S={fx:null,shake:0,rest:0,fell:false,rung:0,pushed:0,thrown:0,downs:0,list:list.slice()};
  let body=null,p=null,room=null,mine=-2,near=null,mute=false,rocks=null,scene_=null,sparks=null,noMark=()=>{},heardAt=0;
  const on=()=>!body||body.S.here===mine&&!body.S.wait,at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  function heard(v,P){if(!P||!p)return {v,pan:0};const q=here(P),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/15),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const say=(k,v=1,P=null,e)=>{if(typeof audio!=='undefined'&&audio.part&&typeof keeperSound!=='undefined')audio.part(keeperSound.next(k),{...heard(v,P),rate:keeperSound.RATE,...e});};
  // ---------- what is solid ----------
  const stands=b=>b.S&&!b.S.gone&&b.S.st!=='falls';
  function F(x,y,z,most=1e9){let d=most;for(const b of all)if(stands(b)){const q=b.own([x,y,z]),l=hypot(q[0]-b.S.x,q[1]-b.S.y-1,q[2]-b.S.z)-1.35;if(l<d)d=min(d,l>.6?l:R.skin(b.S,...q));}return d;}
  function whose(q,most=.16){if(!on())return null;const P=at(q);for(const b of all)if(stands(b)){const e=R.skin(b.S,...b.own(P));if(e<most&&!(rocks&&rocks(...P)<e-.02))return b;}return null;}
  if(kit)level.crag.at=(x,y,z)=>{const d=bare(x,y,z);return mute?d:F(x,y,z,d);};
  const surface=level.surface,may=level.mayEdge;level.surface=(q,n)=>whose(q)?{kind:'bronze',tile:-1,lean:n.y<-.3}:surface(q,n);level.mayEdge=(x,y,z)=>!(may&&!may(x,y,z))&&!whose({x,y:y-.05,z},.3);
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine);if(!q)return 99;const d=near.own(q,x,y,z);let e=d;mute=true;for(let m=near.S.more;m;m=m.next)if(m.part===mine)e=min(e,m.F(x,y,z,e));mute=false;return e;}:bare);
  const march=(a,d,most)=>{for(let t=0;t<most;){const e=rocks(a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t);if(e<.02)return t;t+=max(.05,min(4,e*.85));}return Infinity;},sees=(b,from,to)=>{const A=b.world(from),B=b.world(to),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=hypot(...d)||1;return march(A,d.map(v=>v/l),l-.45)===Infinity;};
  // Never two dangers at once (level.perils), and no blow while the giant takes a step or is just about to.
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='keeper'&&q.on())||!!(room.herds&&room.herds.some(h=>h.busy&&h.busy()>0));perils.push({who:'keeper',on:()=>all.some(b=>b.S&&(b.S.st==='sign'||b.S.st==='strikes'))});
  const moves=()=>{const M=body&&body.jolts&&body.jolts.M;if(!M)return false;const t=M.S.t;return M.S.moves.some(q=>q.t0<=t)||!!M.tell();};
  // ---------- each step ----------
  function you(dt){
    const s=room.climb.state,m=s.mode,hangs=m==='hang'||room.climb.active&&!s.footed,stands=p.ground&&(m==='free'||s.footed);
    if(!hangs&&!stands){if(p.vy<-6)S.fell=true;}if(S.fell&&(hangs||stands)){S.fell=false;S.rest=R.CALM;}S.rest=max(0,S.rest-dt);
    // (Over the edge your flight is braked: you fall along the rock, so near that a pick reaches it.)
    if(S.fly&&(hangs||stands&&S.rest<R.CALM-.1))S.fly=null;if(S.fly){const {b,D}=S.fly,P=b.own(at(p)),o=at({x:0,y:0,z:0});R.glide(p,[D[0],D[2]],b.floor(P[0],P[2])===null,(x,y,z)=>rocks(x+o[0],y+o[1],z+o[2]),dt);}
    return {P:at({x:p.x,y:p.y,z:p.z}),on:stands?'stands':hangs?'hangs':'',pick:hangs||s.hands.some(h=>h.st==='stuck')};
  }
  function step(dt){
    S.shake*=Math.exp(-dt*5);if(!on())return;solid();const wait=others()||moves(),y=you(dt),c=room.climb.state,taps=c.bites!==S.bites,bang=c.gun.shots!==S.shots&&S.shots!==undefined;S.bites=c.bites;S.shots=c.gun.shots;// (He cannot look over his edge: but he hears a pick that bites, and a shot from farther.)
    for(const b of all){
      const P=b.own(y.P),far=hypot(P[0],P[2])+abs(P[1])*.6;if(!b.S){if(far>40||b.floor(0,1.2)===undefined)continue;b.memo.clear();b.S=R.make(b.q,b.floor);if(b.look)b.look.begin();b.todo=null;}
      // (His ledge is felt out a little in each step, while he still sleeps: else it would be all at once as he wakes.)
      if(!b.todo){const o=b.S.o,l=b.todo=[];for(let x=-o.wide/2-1.2;x<o.wide/2+1.2;x+=CELL)for(let z=0;z<o.deep+1;z+=CELL)l.push([x,z]);}if(b.todo.length)for(const [x,z] of b.todo.splice(-12))b.floor(x,z);
      const T=b.S;if(T.gone||T.st==='stands'&&far>18){T.events.length=0;continue;}
      const eye=[T.x,T.y+1.75,T.z],e=b.e=b.e||{bottom:(x,y,z)=>rocks(...b.world([x,y,z]))<.30?y:null};b.look_=(b.look_||0)-dt;if(b.look_<=0){b.look_=.2;e.sees=far<16&&sees(b,eye,[P[0],P[1]+1.5,P[2]]);}
      e.you={x:P[0],y:P[1],z:P[2],on:y.on,pick:y.pick};e.rest=wait?max(S.rest,.1):S.rest;e.noise=heardAt>0||bang||taps&&hypot(P[0]-T.x,P[1]-T.y,P[2]-T.z)<T.o.near;R.step(T,dt,e);for(const v of T.events.splice(0))tells(b,v);
      // (As long as he is pushed his heels draw sparks out of the rock, now the one, now the other.)
      if(T.st==='slides'&&T.slid<.85){b.spark=(b.spark||0)+dt;if(b.spark>.028){b.spark=0;const i=b.heel=1-(b.heel||0),f=T.feet[i],H=b.world([f.x-sin(f.a)*.17,f.y+.03,f.z-cos(f.a)*.17]);if(S.sparks)S.sparks(here(H),1);bits(H,b.away([T.d[0]*.6,.5,T.d[1]*.6]),2,0,{size:.022,life:.6,speed:2.2});}}
    }
    heardAt=max(0,heardAt-dt);
    // Nobody stands on him: he shrugs, and one slides off.
    const w=p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.2):null;if(w){const q=w.own(at(p)),d=[q[0]-w.S.x,0,q[2]-w.S.z],l=hypot(...d)||1,a=w.away([d[0]/l||1,0,d[2]/l]);Object.assign(p,{vx:a[0]*3,vy:2,vz:a[2]*3,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});}
  }
  const chipsOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  function bits(P,D,n,k,e){const f=S.fx;if(!f)return;const q=here(P),m={x:D[0],y:D[1],z:D[2]};if(n)f.chips(q,m,n,e);if(k)f.dust(q,m,k,{size:.18,life:1.4});}
  const dist=P=>{const q=here(P);return hypot(q.x-p.x,q.y-p.y-1,q.z-p.z);},UP=[0,1,0];
  function tells(b,v){
    const T=b.S,P=b.world(v.x!==undefined?[v.x,v.y??T.y+.05,v.z]:[T.x,T.y+1,T.z]),d=dist(P);
    if(v.type==='foot'){say('step',.9,P,{pitch:.94+.12*random()});if(d<24)bits(P,UP,3,2,{size:.03,life:.9,speed:1});S.shake=max(S.shake,.42/(1+d*.30));}
    else if(v.type==='wakes')say('wake',1,P);
    else if(v.type==='sign')say(v.how==='short'?'lift':'sign',1,P);
    else if(v.type==='shove'||v.type==='short'){say('shove',v.type==='short'?.6:1,P);S.shake=max(S.shake,.5/(1+d*.2));}
    else if(v.type==='stamp'){say('stamp',1,P);bits(P,UP,16,7,{size:.05,life:1.1,speed:2.6});S.shake=max(S.shake,1.5/(1+d*.25));}
    else if(v.type==='push'){S.pushed++;say('scrape',1,P,{pitch:.95+.1*random()});if(v.wall)say('thud',.8,P);const D=b.away([v.d[0],.3,v.d[1]]);for(const f of T.feet)bits(b.world([f.x,f.y+.03,f.z]),D,7,3,{size:.03,life:.8,speed:2.4});}
    else if(v.type==='edge'){say('edge',1,P);bits(b.world([T.x+T.out[0]*.35,T.y,T.z+T.out[1]*.35]),b.away([T.out[0],-.2,T.out[1]]),14,3,{size:.05,life:1.6,speed:1.4});}
    else if(v.type==='catches')say('catch',1,P);
    else if(v.type==='tips'){say('tip',1,P);S.downs++;}
    else if(v.type==='falls')say('fall',1,P);
    else if(v.type==='breaks'){say('breaks',1,null,{v:v.seen?min(1,14/(8+d)):.35});if(v.seen){bits(P,UP,40,16,{size:.14,life:2.2,speed:5});S.shake=max(S.shake,2/(1+d*.12));}}
    else if(v.type==='hit'){S.thrown++;knock(b,v);say('hit',1);S.shake=1.6;}
    if(b.look)b.look.tell(v);
  }
  // Shoved off: the way he strikes, a little up; one can catch the wall again.
  function knock(b,v){
    const D=b.away([v.d[0],0,v.d[1]]),[k,up]=R.flight(v.how,v.e),q={x:D[0]*k,y:up,z:D[2]*k};
    if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');
    if(room.climb.active)room.climb.fling(q);else Object.assign(p,{vx:q.x,vy:q.y,vz:q.z,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});
    for(const h of room.climb.state.hands)h.cool=0;S.rest=R.CALM;S.how=v.how;if(v.how!=='short'){S.fell=true;S.fly={b,D};}
  }
  // ---------- bullets push him, a pick rings on him ----------
  function rayHits(a,d){
    if(!on())return null;let best=null;const A=at({x:a[0],y:a[1],z:a[2]});
    for(const b of all)if(stands(b)){const oA=b.own(A),oD=b.into(d),t=R.meets(b.S,oA,oD);if(t!==null&&t<(best?best.dist:1e9))best={dist:max(0,t-.05),foe:b,shut:true,keeper:true,a:oA,d:oD,at:[0,1,2].map(i=>A[i]+d[i]*max(0,t-.05))};}
    return best;
  }
  function strikes(h,how){
    const b=h.foe,T=b.S,q=here(h.at);if(sparks)sparks(q,how==='pick'?1:3);
    if(how==='pick'){S.rung++;say('ring',.7,h.at);noMark();return false;}
    // (Straight down or up a shot has no way along the ledge: then from you to him.)
    let d=[h.d[0],h.d[2]];if(hypot(...d)<.2)d=[T.x-h.a[0],T.z-h.a[2]];if(hypot(...d)<.05)d=[...T.out];say('ping',1,h.at,{pitch:.94+.12*random()});R.hit(T,d);if(b.look)b.look.tell({type:'rings',at:b.own(h.at)});for(const v of T.events.splice(0))tells(b,v);noMark();return false;
  }
  // ---------- the play ----------
  const demo=level.demo,joined=new Set();
  function raise(){
    for(const b of all)if(b.look)b.look.gone();all=S.list.map(one);for(const b of all)if(scene_&&typeof keeperLook!=='undefined'&&(level.world||level.outside))b.look=keeperLook(scene_,level,b);
    if(body&&all[0]){mine=body.part(all[0].part);const n=mine;if(!joined.has(n)){joined.add(n);const e={part:n,F:(x,y,z,most=1e9)=>mine===n&&!mute?F(x,y,z,most):most};let m=near.S.more;if(!m)near.S.more=e;else{while(m.next)m=m.next;m.next=e;}}}
  }
  function anew(){for(const b of all){b.S=null;if(b.look)b.look.begin();}S.rest=R.CALM;}
  level.demo=(scene,q,fight)=>{
    room=demo(scene,q,fight);p=q;scene_=scene;body=level.body||null;near=body&&body.near;const base=room;if(typeof keeperSound!=='undefined'&&typeof audio!=='undefined')keeperSound.ready();raise();
    const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark?(q,n=1)=>{for(let i=0;i<n;i++)fight.spark(v3.set(q.x,q.y,q.z),'rock',14);}:null;noMark=()=>{if(fight&&fight.state)fight.state.hit=0;};S.fx=chipsOf(base);S.sparks=sparks;
    const other=level.foes;level.foes={rayHit(a,d){const x=other?other.rayHit(a,d):null,y=rayHits(a,d);return y&&(!x||y.dist<x.dist)?y:x;},shoot:(h,how)=>h.keeper?strikes(h,how):other.shoot(h,how)};
    let last=typeof performance!=='undefined'?performance.now():0,clock=0;
    return Object.assign(Object.create(base),{keepers:level.keepers,update(dt){base.update(dt);step(dt);},key(code){if(code==='Minus')anew();return base.key(code);},
      view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-last)/1000);last=now;clock+=dt;if(S.shake>.01){const k=S.shake,t=clock*41;camera.position.x+=sin(t)*k*.016;camera.position.y+=sin(t*1.31+1)*k*.026;camera.rotation.z+=sin(t*.9)*k*.008;}
        const part=body?near.parts.get(mine):null,shown=body?on()||body.S.here>=0:true;for(const b of all)if(b.look)b.look.view(camera,dt,part,shown,here);}});
  };
  // For the level editor: may he stand there? '' yes; 'far': the rock is not made there yet; 'ledge': no floor; 'narrow': too small, or not level. (The editor's words: src/edit/newer.js, SAYS.)
  function fits(q){solid();const b=one(q,0),f=b.floor(0,1.2);if(f===undefined)return 'far';const T=R.make(q,b.floor);return !R.has(b.floor(T.x,T.z))?'ledge':R.good(T,T.x,T.z)&&(R.good(T,T.x+.6,T.z)||R.good(T,T.x-.6,T.z))?'':'narrow';}
  return level.keepers={get all(){return all;},S,F,whose,step,rayHits,strikes,fits,anew,noise(){heardAt=.4;},set(l){S.list=l.slice();if(room)raise();}};
}
// To try him out (?level=veteran&part=foot&ledge=1): on the quick way up, before its second half (the long way passes 20 m beside him). Under its edge, 3 to 5 m lower, is the way's own last ledge: there one lands. Farther right (u 316 on) the fall is deep and the rock recedes: he keeps away from there. From his first camp.
ledgeKeeper.try=(level,n,id,at=[[-4.5,46,5,4.8]])=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],c=q.camps[0];return ledgeKeeper(level,at.slice(0,n).map(([du,dv,wide,deep])=>({u:c.u+du,v:c.v+dv,wall:q.id,turn:0,wide,deep,near:6})));};
if(typeof module!=='undefined')module.exports={keeperRules,ledgeKeeper};
