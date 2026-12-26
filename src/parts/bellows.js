'use strict';
// HIS LUNG (?level=part-bellows): the great bellows in the old giant's chest. He still breathes, slowly, alone, and one climbs on his breath.
// bellowsRules: his breath as a clock, the ribs and folds that follow from it, the three mouths and the lines their air goes along (pure); partRooms.bellows: the room; look: the air one sees (only in the browser).
// x right, y up, z out of the rock (its face at 0). His lung hangs from a beam; its lowest board comes DOWN to you as he breathes in and lifts you as he breathes out.
const bellowsRules=(()=>{
  const {min,max,abs,sin,cos,exp,hypot,atan2,sqrt,floor,PI}=Math,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ---------- his breath ----------
  // IN: he breathes in, TIGHT: he holds it: the leather goes tight, a low sigh, dust begins to move; OUT: he breathes out; REST: empty and still (s).
  // DEEP: how deep one breath after the other goes: every fourth is a sigh, deeper and longer.
  const IN=5,TIGHT=1,OUT=3,REST=1.2,DEEP=[1,.97,1.02,1.07],long=a=>a>1.05?1.16:1;
  // How far a thing has gone at u (0..1) that swells for the part w of its time, keeps its speed, and dies away for the part e.
  function gone(u,w,e){
    if(u<=0)return 0;if(u>=1)return 1;const all=1-w/2-e/2,h=(x,q)=>q*(x*x*x-x*x*x*x/2);
    return (u<w?h(u/w,w):u<1-e?w/2+u-w:all-h((1-u)/e,e))/all;
  }
  // One breath: when each part of it begins (s), a: how deep.
  const breath=n=>{const a=DEEP[((n%4)+4)%4],l=long(a),t=IN*l;return {a,before:DEEP[(((n-1)%4)+4)%4],in:IN*l,tight:t,out:t+TIGHT,rest:t+TIGHT+OUT*l,all:t+TIGHT+OUT*l+REST};};
  const partOf=(b,s)=>s<b.tight?'in':s<b.out?'tight':s<b.rest?'out':'rest';
  // How far open fold i of N is, s into breath b (0 shut, 1 open): opening goes from the top down, shutting from the bottom up: his lowest board presses.
  const N=5,LATE=.2;
  function open(b,s,i){
    const k=i/(N-1);
    if(s<b.tight)return b.a*gone((s/b.in-k*LATE)/(1-LATE),.35,.45);
    if(s<b.out)return b.a+.02*ease(0,.5,s-b.tight);
    if(s<b.rest)return (b.a+.02)*(1-gone(((s-b.out)/(b.rest-b.out)-(1-k)*LATE)/(1-LATE),.25,.5));
    return 0;
  }
  // The air: how hard it goes out of the mouths (1) or into them (-1), s into breath b; dust: how much of it is seen, before it begins too.
  function air(b,s){
    if(s<b.tight)return -ease(.1,.8,s)*(1-ease(b.in-.9,b.in,s));
    if(s<b.out)return 0;const u=s-b.out,T=b.rest-b.out;
    return u<T?ease(0,.35,u)*(1-ease(T-.6,T,u))*(b.a>1.05?1.08:1):0;
  }
  const dust=(b,s)=>{const k=air(b,s);return k||(s>b.tight&&s<b.out?.35*ease(0,1,s-b.tight):0);};

  // ---------- the ribs ----------
  // Each is a hoop out of the rock, as a rib is. TOP: the beam's own rib, middle (m). SHUT, OPEN: from rib to rib. FAR: how far it stands out of the rock, ROUND: its radius; TALL: how high, THICK.
  // (A pick reaches some 2.1 m over the other: folds 3 and 4 are farther than that when they are open.)
  const TOP=13.4,SHUT=.72,OPEN=[1.6,1.8,2.6,2.75,1.76],ROUND=[2.9,3.4,3.9,4,3.7,3],FAR=[2.4,2.65,2.9,3,2.85,2.5],TALL=.4,THICK=.42;
  // -> the height of each rib (its middle), s into breath b; sag: how far each gives way under you.
  function ribs(b,s,sag,to=[]){let y=TOP;to[0]=y;for(let i=0;i<N;i++){y-=SHUT+(OPEN[i]-SHUT)*open(b,s,i);to[i+1]=y-(sag?sag[i+1]:0);}return to;}
  // The leather: two stiff halves for each fold, hinged at the ribs (HINGE m behind their face), that meet inside. LONG: how long each half is: at the deepest breath it is all but straight.
  const HINGE=.3,LONG=OPEN.map((q,i)=>hypot((SHUT+(q-SHUT)*1.092-TALL+.1)/2,(FAR[i+1]-FAR[i])/2,.2)*1.003);
  // A fold from hinge (ya, ia) down to (yb, ib): y up, i: inwards. -> [angle of the upper half, of the lower half]: 0: straight inwards, up is more.
  function fold(ya,ia,yb,ib,L){
    const dy=yb-ya,di=ib-ia,d=hypot(dy,di)||1e-6,h=sqrt(max(0,L*L-d*d/4)),y=(ya+yb)/2+h*di/d,i=(ia+ib)/2-h*dy/d;
    return [atan2(y-ya,i-ia),atan2(y-yb,i-ib)];
  }

  // ---------- the mouths and the lines of their air ----------
  // A line: points one goes through, smooth between them; at: every 12 cm or so, with the metres so far.
  function line(pts,r){
    const P=[],n=14,g=i=>pts[max(0,min(pts.length-1,i))];
    for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++){const t=k/n,[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];P.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}
    P.push([...pts[pts.length-1]]);const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1],P[i][2]-P[i-1][2]));
    return {P,S,L:S[S.length-1],r};
  }
  // Where one is on line l: {s: metres along it, d: metres beside it, t: which way it goes there, o: from him to its middle}.
  const N1={s:0,d:0,t:[0,0,0],o:[0,0,0]};
  function near(l,x,y,z,to=N1){
    let best=1e9;for(let i=0;i<l.P.length-1;i++){
      const a=l.P[i],b=l.P[i+1],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],q=ux*ux+uy*uy+uz*uz||1e-9,k=min(1,max(0,((x-a[0])*ux+(y-a[1])*uy+(z-a[2])*uz)/q)),ox=a[0]+ux*k-x,oy=a[1]+uy*k-y,oz=a[2]+uz*k-z,d=ox*ox+oy*oy+oz*oz;
      if(d<best){best=d;const m=sqrt(q);to.s=l.S[i]+m*k;to.t[0]=ux/m;to.t[1]=uy/m;to.t[2]=uz/m;to.o[0]=ox;to.o[1]=oy;to.o[2]=oz;}
    }
    to.d=sqrt(best);return to;
  }
  const at=(l,s)=>{let i=1;s=max(0,min(l.L,s));while(i<l.S.length-1&&l.S[i]<s)i++;const k=(s-l.S[i-1])/(l.S[i]-l.S[i-1]||1),a=l.P[i-1],b=l.P[i];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];};
  // Each mouth: its middle in the rock, how wide; out: the way his breath carries you, in: the way it draws you in (none: the same line, back). The lines are for the middle of the body.
  const MOUTHS=[
    {id:'left',x:-4,y:15.42,r:1,out:line([[-4,15,.2],[-4,15.5,1.6],[-4.4,17.2,3],[-5.3,19.6,3.5],[-6.7,21.7,3.3],[-7.9,22.7,2.1],[-8.4,22.4,1.3]],1.45)},
    {id:'high',x:3.2,y:24.2,r:1,out:line([[3.2,24,.2],[3.3,24.6,1.6],[3.9,26.6,2.9],[5.2,29,3.4],[6.7,31.4,3.3],[7.8,32.6,2.1],[8.2,32.3,1.3]],1.45),
      in:line([[-5.4,22.6,1.7],[-2.6,23.7,2.2],[.6,24.2,1.9],[3.1,24.1,.9]],1.6)},
    {id:'right',x:7.4,y:11.7,r:1,out:line([[7.4,11.6,.2],[7.2,11.8,1.8],[7.15,13,2.7],[7.2,15,2.7],[7.4,16.7,2.9],[7.65,18.2,3.2],[7.9,20.4,3],[8.1,21.3,2],[8.2,21,1.2]],2.1)}];
  // What his breath does to a body whose middle is at q {x,y,z,vx,vy,vz, ground}: m/s2, or null. k: air(). FAST: out (m/s), slower towards the end of the line; DRAWS: in. AXIS: back to its middle (1/s).
  // WIDER: so much wider a line is at its end. PULL: how fast you take its speed (1/s), MOST: m/s2. BEARS: how much of your weight it carries, out and in. HEAVY: gravity (climb.js).
  const FAST=9.5,DRAWS=5,AXIS=3,PULL=5,MOST=46,BEARS=[1,.97],HEAVY=20.5,GROUND=5,LIFTS=.3,TUGS=.8,WIDER=.2;
  const A=[0,0,0];
  function blow(k,q){
    if(abs(k)<.02)return null;let l=null,back=1,best=1;const m={s:0,d:0,t:[0,0,0],o:[0,0,0]};
    for(const M of MOUTHS){const c=k<0&&M.in||M.out,n=near(c,q.x,q.y,q.z),r=c.r*(1+WIDER*n.s/c.L);if(n.d/r<best){best=n.d/r;l=c;back=k<0&&!M.in?-1:1;m.s=n.s;m.d=n.d;for(let i=0;i<3;i++){m.t[i]=n.t[i];m.o[i]=n.o[i];}}}
    if(!l)return null;const e=abs(k)*(1-ease(.72,1,best)),far=back>0?m.s/l.L:1-m.s/l.L;
    // On his feet: breathing in only tugs at him, and only near the mouth; breathing out lifts him, before the mouth.
    if(q.ground&&(k<0||far>LIFTS)){if(k>0||far<TUGS)return null;A[0]=m.t[0]*back*GROUND*e;A[1]=0;A[2]=m.t[2]*back*GROUND*e;return A;}
    const v=(k>0?FAST*(1-.55*ease(.5,.95,far)):DRAWS*(1-.5*ease(.7,1,far))),end=1-ease(.94,1,far);
    const want=(i,u)=>(m.t[i]*back*v*end+m.o[i]*AXIS-u)*PULL;let x=want(0,q.vx),y=want(1,q.vy)*(.35+.65*end),z=want(2,q.vz);const h=hypot(x,y,z),c=h>MOST?MOST/h:1;
    A[0]=x*c*e;A[1]=(y*c+HEAVY*BEARS[k>0?0:1]*(.25+.75*end))*e;A[2]=z*c*e;return A;
  }
  return {ease,gone,IN,TIGHT,OUT,REST,DEEP,breath,partOf,N,LATE,open,air,dust,TOP,SHUT,OPEN,ROUND,FAR,TALL,THICK,ribs,HINGE,LONG,fold,line,near,at,MOUTHS,FAST,DRAWS,HEAVY,blow};
})();

// ---------- the room ----------
partRooms.bellows=(()=>{
  const R=bellowsRules,{N,TOP,ROUND,FAR,TALL,THICK,HINGE,LONG,MOUTHS}=R,{min,max,abs,sin,cos,exp,hypot,acos,sqrt,PI}=Math;
  // ---------- what he is made of ----------
  // A rib: a hoop of old wood, bent round the upright, with iron cuffs and rope tied round it. mid(i): where the middle of its circle is (z), wide(i): how far round it goes to each side (rad). Its own middle: on the rock.
  const mid=i=>FAR[i]-ROUND[i],wide=i=>acos((-.12-mid(i))/ROUND[i]),OLD={kind:'wood',tone:.5};
  function rib(i,low){
    const r=ROUND[i]-THICK/2,c=mid(i),a=wide(i),on=g=>({at:[r*sin(g),0,c+r*cos(g)],turn:[0,g,0]}),forms=[{plate:[2*a*r,TALL,THICK],bend:2*a,at:[0,0,FAR[i]-THICK/2],...OLD,rivets:false}];
    for(const g of [-.72*a,-.31*a,.34*a,.70*a])forms.push({plate:[.30,TALL+.07,THICK+.07],bend:.30/r,...on(g),kind:'rust'});
    for(const g of [-.08,.13])forms.push({ring:[.23,.325,.17],...on(g+i*.03),kind:'rope'});
    // (The lowest: his midriff, a skin stretched over it, and a beam across.)
    if(low){forms.push({ring:[.02,ROUND[i]-.12,.10],at:[0,-.05,c],turn:[0,0,PI/2],kind:'leather',hold:false,edge:false});forms.push({box:[ROUND[i]*1.5,.2,.3],at:[0,-.16,1.15],...OLD});}
    return forms;
  }
  // The leather, as the picks and the body feel it (what one sees is one soft skin: bellowsSkin): flat halves that turn about their hinge: for each fold five times round, an upper and a lower one. d [x,z]: which way is inwards.
  const SIDES=[-.95,-.48,0,.48,.95].map((g,k)=>({id:'abcde'[k],g:g*1.25,d:[-sin(g*1.25),-cos(g*1.25)]})),skins=[];
  // Where the hinge of rib i is on that side: its middle [x,z], and how long it is.
  const hinge=(i,q)=>{const r=ROUND[i]-HINGE;return {x:r*sin(q.g),z:mid(i)+r*cos(q.g),w:r*.60};};
  for(let i=0;i<N;i++)for(const q of SIDES)for(const low of [0,1])skins.push({id:'skin-'+q.id+i+low,i,q,low,h:hinge(i+low,q)});
  // (A pick goes in and glides down at once: it is no hold.)
  const skin=k=>{const L=LONG[k.i],d=k.q.d;return [{box:[k.h.w,.07,L],at:[d[0]*L/2,0,d[1]*L/2],turn:[0,k.q.g,0],kind:'leather',slip:.6,seen:false,edge:false}];};
  // The beam he hangs from: his collarbone; one stands on it. TOPS: its top.
  const TOPS=14.1,BEAM={x0:-6.2,x1:5.4};
  const beam=[{box:[BEAM.x1-BEAM.x0,.7,2.4],at:[(BEAM.x0+BEAM.x1)/2,TOPS-.35,1.2],...OLD},...[-5.6,-3.1,3.1,4.9].map(x=>({box:[.3,.78,2.5],at:[x,TOPS-.36,1.2],kind:'rust'})),...rib(0).map(q=>({...q,at:[q.at[0],q.at[1]+TOP,q.at[2]]}))];
  // A mouth: a small horn of old bronze, three bars in it, and a leather lid that his breath lifts: one sees by it what comes. (Its shell is thin: for the body it is a thick ring.)
  const mouth=m=>[{turned:[[-.3,m.r*.92],[.08,m.r*.95],[.30,m.r*1.04],[.44,m.r*1.24]],thick:.09,at:[m.x,m.y,0],turn:[0,-PI/2,0],kind:'gold',tone:.5,ghost:true},{ring:[m.r*.88,m.r*1.26,.5],at:[m.x,m.y,.2],turn:[0,PI/2,0],kind:'gold',seen:false,edge:false},...[-.5,0,.5].map(x=>({rod:[.07,2*sqrt(m.r*m.r*.84-x*x)+.1],at:[m.x+x,m.y,-.02],turn:[0,0,PI/2],kind:'rust'}))];
  const LEDGES={start:{x:0,y:0,z:2.6,w:15,d:5.2,h:1.6},left:{x:-8.4,y:21.2,z:1.3,w:5.2,d:2.6,h:1},high:{x:3.9,y:23,z:.85,w:4.4,d:1.7,h:.8},right:{x:8.2,y:19.9,z:1.1,w:3.2,d:2.2,h:.9},end:{x:8.2,y:31.1,z:1.3,w:5,d:2.6,h:1}};
  // Two ropes hang from the ledges, beside the air: whoever rises too late can still catch one. [x, y of its upper end, z, how long]
  const TAILS={left:[-6.9,20.9,2.8,4.4],right:[8.9,19.6,2.45,3.8]};

  // ---------- how he moves ----------
  // SAG: a rib gives way under you (m for your weight), SOFT: how fast (1/s). CATCH: as you take hold of him his breath catches, once in a breath: for so long (s), down by SLOWS of its pace.
  // GIVES: so long leather bears a pick (s), SHUTS: so long while the fold shuts.
  const SAG=.07,SOFT=7,CATCH=.6,SLOWS=.8,GIVES=.55,SHUTS=.12,PINCH=.5;
  const y=[],isRib=b=>b.startsWith('rib'),isSkin=b=>b.startsWith('skin');
  function start(M){
    M.b.beam={x:0,y:0,z:0,turn:[0,1,0],a:0};for(const m of MOUTHS)M.b['mouth-'+m.id]={x:0,y:0,z:0,turn:[0,1,0],a:0};
    // (He has begun to breathe in: his lung is on its way down to you.)
    M.any={n:0,s:1.1,b:R.breath(0),part:'in',sag:[0,0,0,0,0,0],caught:0,calm:9,last:-1,k:0,dust:0,run:0,lid:0,skins:new Map()};place(M);
  }
  // He has been put back to rest i: his breath is then where he need not wait long: before the lung comes down, before it blows, before it draws.
  function back(M,i){const q=M.any,b=q.b;q.s=[1.1,b.in-1,b.rest-.2,b.in-1,b.in-1][i]??q.s;q.part=R.partOf(b,q.s);q.caught=0;q.k=R.air(b,q.s);place(M);}
  function place(M){
    const q=M.any,b=q.b;R.ribs(b,q.s,q.sag,y);
    const tight=q.part==='tight'?R.ease(0,.6,q.s-b.tight):0,shiver=tight*.008*sin((q.s-b.tight)*52);
    for(let i=1;i<=N;i++)M.b['rib'+i]={x:0,y:y[i],z:0,turn:[0,0,1],a:(i%2?-1:1)*.012*R.open(b,q.s,i-1)+shiver*.3};
    for(let i=0;i<N;i++)for(const u of SIDES){
      const A=hinge(i,u),B=hinge(i+1,u),ya=y[i]-TALL/2+.05,yb=y[i+1]+TALL/2-.05,a=R.fold(ya,A.x*u.d[0]+A.z*u.d[1],yb,B.x*u.d[0]+B.z*u.d[1],LONG[i]);
      for(const k of [0,1]){const h=k?B:A;M.b['skin-'+u.id+i+k]={x:h.x,y:k?yb:ya,z:h.z,turn:[-u.d[1],0,u.d[0]],a:a[k]+shiver};}
    }
    // The lids: up as he breathes out, drawn in as he breathes in; before he blows they tremble.
    for(const m of MOUTHS){const o=q.lid>0?1.25*q.lid:.16*q.lid;M.b['lid-'+m.id]={x:m.x,y:m.y+m.r*.97,z:.34,turn:[1,0,0],a:-(.18+o+tight*.12*(1+sin(q.s*31+m.x)))};}
    // The ropes sway in the air, and a little by themselves.
    for(const [id,[x,top,z,l]] of Object.entries(TAILS)){
      const p=M.rope['tail-'+id]||(M.rope['tail-'+id]=Array.from({length:9},()=>[0,0,0])),lean=.30*max(0,q.lid)-.10*max(0,-q.lid)+.02*sin(q.run*.9+x);
      for(let j=0;j<9;j++){const h=j/8;p[j][0]=x+(id==='left'?-1:1)*lean*.4*l*h*h;p[j][1]=top-l*h*(1-lean*lean*h*.5);p[j][2]=z+lean*l*h*h+.03*sin(q.run*1.7+j)*h;}
    }
  }
  function step(M,dt,you){
    const q=M.any,on=you&&you.on||[],held=on.some(h=>isRib(h.body)||isSkin(h.body));
    // His breath catches.
    if(held&&q.calm>1.5&&!q.caught&&(q.part==='in'||q.part==='rest')&&q.n!==q.last){q.caught=1e-9;q.last=q.n;M.say('groan',.25,'rib3');}
    q.calm=held?0:q.calm+dt;let go=dt;
    if(q.caught){const w=h=>h-SLOWS*(h/2-CATCH/(4*PI)*sin(2*PI*h/CATCH)),a=min(CATCH,q.caught),e=min(CATCH,q.caught+dt);go=w(e)-w(a)+max(0,q.caught+dt-CATCH);q.caught=e>=CATCH?0:e;}
    q.s+=go;if(q.s>=q.b.all){q.s-=q.b.all;q.n++;q.b=R.breath(q.n);}
    const was=q.part;q.part=R.partOf(q.b,q.s);
    if(was!==q.part){if(q.part==='tight')M.say('groan',q.b.a>1.05?1:.7,'rib2');else if(q.part==='rest')M.say('clack',.5,'rib4');}
    q.k=R.air(q.b,q.s);q.dust=R.dust(q.b,q.s);q.run+=(q.k>0?R.FAST*q.k:q.k<0?R.DRAWS*q.k:q.part==='tight'?.8:.25)*dt;q.lid+=(q.k-q.lid)*(1-exp(-dt*9));
    // (Loudest at the mouth that is next to you.)
    if(you){let m=MOUTHS[0],d=1e9;for(const o of MOUTHS){const e=hypot(o.x-you.x,o.y-you.y);if(e<d){d=e;m=o;}}M.say('rush',q.k>0?q.k:-.4*q.k,[m.x,m.y,.5]);}
    // Under your weight a rib gives way a little.
    for(let i=1;i<=N;i++){const id='rib'+i;q.sag[i]+=((you&&(you.load&&you.load[id]||(you.stands===id?1:0))||0)*SAG-q.sag[i])*(1-exp(-dt*SOFT));}
    place(M);
    // Leather bears no pick for long, and a fold that shuts pushes it out.
    for(const id of new Set(on.filter(h=>isSkin(h.body)).map(h=>h.body))){const t=(q.skins.get(id)||0)+dt;q.skins.set(id,t);if(t>(q.part==='out'?SHUTS:GIVES)){q.skins.delete(id);M.loose(id);M.say('tick',.4,id);}}
    // (So does a pick in the upper or lower side of a rib, once there is no room for it: PINCH m.)
    for(const h of on)if(isRib(h.body)){const i=+h.body[3],e=h.y-y[i]-h.x*M.b[h.body].a;if(hypot(h.x,h.z-mid(i))>ROUND[i]-.1)continue;const up=y[i-1]-y[i]-TALL,low=i<N?y[i]-y[i+1]-TALL:9;if(e>TALL/2-.05&&up<PINCH||e<-TALL/2+.05&&low<PINCH){M.loose(p=>p.body===h.body&&abs(p.y-h.y)<1e-6);M.say('tick',.4,h.body);}}
    for(const id of q.skins.keys())if(!on.some(h=>h.body===id))q.skins.delete(id);
    // His breath on you. (Not while he climbs on him: the pick holds.)
    const v=you&&!you.hangs?R.blow(q.k,{x:you.x,y:you.y+.9,z:you.z,vx:you.vx,vy:you.vy,vz:you.vz,ground:!!you.ground}):null;M.push=v&&[v[0],v[1],v[2]];
  }
  return {
    ready:true,title:'HIS LUNG',goal:'Up on his breath, to his throat',hint:'He breathes in: his lung comes down to you. Hold on to a rib',walks:false,deep:10,tires:.25,
    ledges:Object.values(LEDGES),LEDGES,
    // The rock is wet and smooth but on one way: from the right ledge up to the high one.
    wall:{x0:-13,x1:13,y1:36,holes:MOUTHS.map(m=>({x0:m.x-m.r*.72,x1:m.x+m.r*.72,y0:m.y-m.r*.72,y1:m.y+m.r*.72,d:1.6})),rough:[{x0:5.4,x1:7.6,y0:19.6,y1:24.2}]},
    rests:[{x:0,y:0,z:4.3,yaw:0,pitch:.25},{x:.6,y:TOPS,z:1.3,yaw:.9,pitch:.1},{x:-9.3,y:21.2,z:1.3,yaw:-1.35,pitch:.05},{x:8.9,y:19.9,z:1.2,yaw:.6,pitch:.3},{x:5.5,y:23,z:.95,yaw:.9,pitch:.1}],
    end:{x:8.2,y:31.1,z:1.3,r:2},
    bodies:[{id:'beam',forms:beam},...[1,2,3,4,5].map(i=>({id:'rib'+i,forms:rib(i,i===5)})),...skins.map(k=>({id:k.id,forms:skin(k)})),
      ...MOUTHS.map(m=>({id:'mouth-'+m.id,forms:mouth(m)})),...MOUTHS.map(m=>({id:'lid-'+m.id,forms:[{ring:[.02,m.r*.90,.05],at:[0,-m.r*.92,0],turn:[0,PI/2,0],kind:'leather',ghost:true}]})),
      ...Object.keys(TAILS).map(id=>({id:'tails-'+id,forms:[{rope:'tail-'+id,r:.05,kind:'rope'}]}))],
    start(M){for(const id of Object.keys(TAILS))M.b['tails-'+id]={x:0,y:0,z:0,turn:[0,1,0],a:0};start(M);},back,step,
    look(scene,M,level){const air=bellowsAir(scene,M,level),skin=bellowsSkin(scene,M,level,{mid,wide});return {air,skin,view(camera,dt){skin.view(camera,dt);air.view(camera,dt);}};},
    TOPS,BEAM,TAILS,skins,isRib,isSkin,
  };
})();

// ---------- his leather as one sees it (only in the browser) ----------
// One soft skin between the ribs, sewn of old pieces: it hangs in folds, creased, when it is shut; as he holds his breath it pulls tight and swells a little. With the kit's own leather, but its grain goes with it.
function bellowsSkin(scene,M,level,{mid,wide}){
  const R=bellowsRules,{N,ROUND,TALL,LONG}=R,{sin,cos,min,max,sqrt,pow}=Math,ALONG=8,PIECES=7,ROWS=12,W=PIECES*(ALONG+1),n=N*W*ROWS,P=new Float32Array(n*3),Q=new Float32Array(n*3),H=new Float32Array(n*4),S=new Float32Array(n*3),I=[];
  // S: where a point lies in the leather itself (m). Each piece has its own dice, so one sees where it is sewn. K: what never changes of it: [sin, cos of its bearing, how far down, half a wave, how deep in the fold, its crease, its swelling, the rib's round, mid].
  const K=new Float32Array(n*9);for(let i=0;i<N;i++)for(let u=0;u<W;u++){const piece=Math.floor(u/(ALONG+1)),t=(piece+(u%(ALONG+1))/ALONG)/PIECES*2-1;for(let v=0;v<ROWS;v++){
    const k=(i*W+u)*ROWS+v,w=v/(ROWS-1),a=t*(wide(i)*(1-w)+wide(i+1)*w),s=max(0,sin(Math.PI*w));S.set([t*4.5+i*3.1,w*LONG[i]*2,i*1.7],k*3);H.set([8,0,1,((i*5+piece*3)*.217)%1],k*4);
    K.set([sin(a),cos(a),w,s,pow(s,1.15),s*(.050*sin(a*21+i*2.1)+.030*sin(a*47+w*4+i)+.022*sin(a*13+w*9+i*5)),s*(.75+.25*sin(a*9.7+i)),ROUND[i]*(1-w)+ROUND[i+1]*w-.24,mid(i)*(1-w)+mid(i+1)*w],k*9);
    if(v&&u%(ALONG+1)){const a=k-ROWS;I.push(a-1,a,k,a-1,k,k-1);}}}
  const g=new THREE.BufferGeometry();for(const [name,q,m] of [['position',P,3],['normal',Q,3],['how',H,4],['rest',S,3]])g.setAttribute(name,new THREE.BufferAttribute(q,m).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));g.setIndex(I);
  let m=null;
  function view(){
    if(!m){const o=level.outside;if(!o)return;const k=o.looks.metal({moss:.10});k.vertexShader='attribute vec3 rest;'+k.vertexShader.replace('q=position;','q=rest;').replace('nL=normal;','nL=vec3(0.,0.,1.);');k.side=THREE.DoubleSide;m=new THREE.Mesh(g,k);m.frustumCulled=false;scene.add(m);o.sky.cast(m);}
    const q=M.any,y=j=>j?M.b['rib'+j].y:R.TOP,tight=q.part==='tight'?R.ease(0,.7,q.s-q.b.tight):q.part==='out'?1-R.ease(0,.5,q.s-q.b.out):0,push=max(0,q.k),NEXT=ROWS*3;
    for(let i=0;i<N;i++){
      const ya=y(i)-TALL/2+.04,yb=y(i+1)+TALL/2-.04,half=(ya-yb)/2,h=sqrt(max(0,LONG[i]*LONG[i]-half*half)),deep=h*(1-.95*tight),slack=(1-.85*tight)*(.45+.55*min(1,h))*(1+deep),full=min(1,max(0,1-deep/max(.3,half))),swell=(.10+.15*tight)*full+.05*push,sag=.05*slack*(1-min(1,deep)),dark=.72*min(1,deep/max(.25,half)*.8),k0=i*W*ROWS,k1=k0+W*ROWS;
      for(let k=k0,j=k0*9,o=k0*3;k<k1;k++,j+=9,o+=3){const s=K[j+3],r=K[j+7]-deep*K[j+4]-slack*K[j+5]+swell*K[j+6];P[o]=r*K[j];P[o+1]=ya+(yb-ya)*K[j+2]-sag*s;P[o+2]=K[j+8]+r*K[j+1];H[k*4+2]=1-dark*s;}
      // (Which way it faces: from its neighbours in the same piece.)
      for(let u=0,k=k0;u<W;u++){const e=u%(ALONG+1),A=e?-NEXT:0,B=e<ALONG?NEXT:0;for(let v=0;v<ROWS;v++,k++){
        const o=k*3,C=v?-3:0,D=v<ROWS-1?3:0,ax=P[o+B]-P[o+A],ay=P[o+B+1]-P[o+A+1],az=P[o+B+2]-P[o+A+2],bx=P[o+D]-P[o+C],by=P[o+D+1]-P[o+C+1],bz=P[o+D+2]-P[o+C+2],x=by*az-bz*ay,Y=bz*ax-bx*az,z=bx*ay-by*ax,l=sqrt(x*x+Y*Y+z*z)||1;Q[o]=x/l;Q[o+1]=Y/l;Q[o+2]=z/l;}}
    }
    for(const k of ['position','normal','how'])g.attributes[k].needsUpdate=true;
  }
  return {view,geometry:g};
}

// ---------- the air one sees (only in the browser) ----------
// As on the great giant (src/giant/air.js): streaks of grit with a bright head and a tail that fades, torn leaves, a little soft dust; here they go along each mouth's line, as fast as his breath does.
// Before he blows the grit only creeps the way it will go. One draw call. SMALL, LEAVES, DUST: how many on each line.
function bellowsAir(scene,M,level){
  const R=bellowsRules,{sin,cos,abs,min,max,hypot,floor,tan}=Math,SMALL=120,LEAVES=26,DUST=12,EACH=SMALL+LEAVES+DUST,n=R.MOUTHS.length*EACH,chance=i=>{const v=sin(i*12.9898+4.1)*43758.5453;return v-floor(v);};
  const g=new THREE.InstancedBufferGeometry(),C=new Float32Array(n*4),D=new Float32Array(n*4),own=new Float32Array(n*4);for(let i=0;i<n;i++)own.set([chance(i),chance(i+500),chance(i+900),chance(i+1700)],i*4);
  g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  // c: its middle, how much of it is seen; d: which way it goes, how fast (m/s); own: its dice.
  for(const [name,q] of [['c',C],['d',D]])g.setAttribute(name,new THREE.InstancedBufferAttribute(q,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('own',new THREE.InstancedBufferAttribute(own,4));
  g.setAttribute('kind',new THREE.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>{const j=i%EACH;return j<SMALL?0:j<SMALL+LEAVES?1:2;}),1));g.instanceCount=n;
  let m=null,soft=0,clock=0;const dot1={value:.002},time={value:0};
  function make(){
    const o=level.outside;m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...o.U,dot1,time},transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:(o.sky.corner||'')+`uniform float dot1,time;attribute vec4 c,d,own;attribute float kind;varying vec4 vC;varying vec2 vU;varying vec3 vS;
        // What lights a grain: the sun, if nothing stands before it, the sky, the lamps.
        vec3 lightAt(vec3 p){vec4 q=sunMat*vec4(p+sunAt*.05,1.);float s=q.x<.002||q.x>.998||q.y<.002||q.y>.998?1.:step(q.z-.0004,texture2D(sunMap,q.xy).r);vec3 e=normalize(cameraPosition-p);return SUNLIGHT*s*.30+ambient(e)*1.5+lamps(p,e);}
        void main(){
          vU=position.xy;vec3 p=c.xyz,e=p-cameraPosition;float l=length(e),k=c.w*smoothstep(.30,.75,l),v=d.w;if(k<.006){gl_Position=vec4(0.,0.,2.,1.);return;}vec3 L=lightAt(p);
          if(kind>1.5){   // soft dust
            vec3 x=normalize(vec3(-e.z,0.,e.x)),y=normalize(cross(x,e));float s=.24+.42*own.y;vC=vec4(develop(vec3(.42,.34,.26)*L),k*.16);vS=vec3(0.,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p+(x*position.x+y*position.y)*s,1.);return;}
          if(kind>.5){   // a leaf
            vec3 a=vec3(own.x*6.28+time*(3.+4.*own.y),own.z*6.28+time*(2.+5.*own.w),0.),X=vec3(cos(a.y),sin(a.x)*sin(a.y),cos(a.x)*sin(a.y)),Y=vec3(0.,cos(a.x),-sin(a.x));float s=max(.04+.05*own.y,dot1*l*2.6)*smoothstep(0.,.25,k)*smoothstep(.5,1.6,l);
            vec3 q=own.w<.45?vec3(.10,.15,.035):own.w<.75?vec3(.30,.20,.05):vec3(.27,.10,.035);vC=vec4(develop(q*L*(.8+.6*abs(Y.y))),1.);vS=vec3(0.,0.,2.);gl_Position=projectionMatrix*viewMatrix*vec4(p+(X*position.x+Y*position.y*.6)*s,1.);return;}
          float big=step(.80,own.w),go=smoothstep(.25,2.,v),wide=1.4*max(dot1*l*mix(1.9,3.1,big),.0055*(1.+big)),len=max(wide,min(1.65*sqrt(v)*go*mix(.050,.15,smoothstep(1.5,20.,l))*(.65+.8*own.y*own.y),.34*l));vec3 s=normalize(cross(d.xyz,e/l)+1e-4),w=go<.01?normalize(cross(s,e/l)):d.xyz;
          k*=mix(.55,mix(.75,1.,big),go);
          // Light, never dim, with a dark rim: it has to be seen before dark rock and before the bright sky; some are dark.
          float dark=step(.80,fract(own.w*7.3+own.y*3.));vec3 hue=L/max(max(L.r,max(L.g,L.b)),1e-3),q=dark>.5?vec3(.09,.075,.06):max(develop(vec3(.70,.62,.48)*L),vec3(.95,.90,.78)*mix(vec3(1.),hue,.4)*mix(.55,.90,go));
          vC=vec4(q,k);vS=vec3(go,dark>.5?0.:.55*go,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p+w*position.y*len+s*position.x*wide,1.);
        }`,
      fragmentShader:`varying vec4 vC;varying vec2 vU;varying vec3 vS;void main(){
        if(vS.z>1.5){if(abs(vU.x)+abs(vU.y)>1.)discard;gl_FragColor=vec4(vC.rgb*(.85+.3*step(0.,vU.y)),1.);return;}   // (a leaf: two halves along its rib)
        if(vS.z>.5){float r=dot(vU,vU);if(r>1.)discard;gl_FragColor=vec4(vC.rgb,vC.a*(1.-r)*(1.-r));return;}   // (dust)
        // A bright head, a tail that fades: one sees which way. At rest a round speck. vS.y: its rim.
        float f=vU.y*.5+.5,w=abs(vU.x)/max(.05,mix(1.,sqrt(f)*min(1.,sqrt((1.-f)*16.)),vS.x)),e=mix(1.,.62,step(.01,vS.y)),core=1.-smoothstep(e*.72,e,w),
        a=mix(1.-smoothstep(.2,1.,length(vU)),pow(f,1.25)*(1.-smoothstep(.93,1.,f)),vS.x)*vC.a*mix(vS.y*(1.-smoothstep(.85,1.,w)),1.,core);if(a<.01||w>1.)discard;gl_FragColor=vec4(mix(vec3(.05,.045,.04),vC.rgb,core),a);}`}));
    m.frustumCulled=false;m.renderOrder=6;scene.add(m);
  }
  function view(camera,dt){
    if(!m){if(!level.outside)return;make();}
    const q=M.any;clock+=dt;time.value=clock;dot1.value=tan((camera.fov||75)*Math.PI/360)/(innerHeight||900);soft+=(q.dust-soft)*(1-Math.exp(-dt*8));
    // (Never put away, only empty: so its shader is made at the start, not at his first breath.)
    const k=abs(soft);g.instanceCount=k>.01?n:0;if(k<=.01)return;let i=0;const v=q.k>0?R.FAST*q.k:q.k<0?-R.DRAWS*q.k:q.part==='tight'?.6:.2;
    for(const o of R.MOUTHS){
      const mine=soft<0&&o.in,l=mine?o.in:o.out,back=soft<0&&!mine?-1:1,fast=v*(back>0&&!mine?1:.8);
      for(let j=0;j<EACH;j++,i++){
        const pace=.75+.5*own[i*4+2],s=((own[i*4]*l.L+(mine?-1:1)*q.run*pace)%l.L+l.L)%l.L,a=R.at(l,s),b=R.at(l,min(l.L,s+.3)),e=R.at(l,max(0,s-.1)),t=[b[0]-e[0],b[1]-e[1],b[2]-e[2]],L=hypot(...t)||1,far=s/l.L,x=t[0]/L,y=t[1]/L,z=t[2]/L;
        // (Round the line's middle, in a slow turn; wider farther off, as his breath is.)
        const w=own[i*4+1]*6.283+(s*.35+clock*.5)*(j%2?1:.4),rad=l.r*(.12+.72*own[i*4+3])*(.45+.55*far),h=hypot(x,z)||1,ux=z/h,uz=-x/h,vx=y*uz,vy=z*ux-x*uz,vz=-y*ux,f=min(1,far*7,(1-far)*4);
        C[i*4]=a[0]+(ux*cos(w)+vx*sin(w))*rad;C[i*4+1]=a[1]+vy*sin(w)*rad;C[i*4+2]=max(.08,a[2]+(uz*cos(w)+vz*sin(w))*rad);C[i*4+3]=min(1,k*1.5)*f*(j<SMALL||k>.4?1:.5);D[i*4]=x*back;D[i*4+1]=y*back;D[i*4+2]=z*back;D[i*4+3]=fast*pace;
      }
    }
    g.attributes.c.needsUpdate=g.attributes.d.needsUpdate=true;
  }
  return {view,geometry:g};
}
