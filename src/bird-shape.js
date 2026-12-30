'use strict';
// THE BIG OLD BIRD, its body as numbers (bird.js: how it flies and carries you; bird-look.js: how it is drawn). Pure, Node-tested: tests/bird-tests.js.
// A messenger of the war: the long wings of a stork, slotted like a vulture's, a pale collar, five worn quills on its head, a long beak that broke once and was mended with bronze; an old harness, under it the ring one throws at.
// All in metres, its own axes: x to its left, y up, z ahead; 0: the middle of its trunk. 12 m from tip to tip.
// make(): {n, data (COLS numbers for each point), index}: each point hangs on two bones; for a feather it is told from its own quill. pose(q, out): where all bones are at one moment: 16 numbers each: a turn and a place (3 rows of 4), how far it bends up, how far it twists, how much its tip trembles, 0.
const bigBirdShape=(()=>{
  const {sin,cos,PI,min,max,abs,hypot,sqrt,exp,floor,round,acos}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  // ---------- turns and places: 3 rows of 4 ----------
  const mul=(a,b)=>{const o=new Array(12);for(let r=0;r<12;r+=4){for(let c=0;c<4;c++)o[r+c]=a[r]*b[c]+a[r+1]*b[4+c]+a[r+2]*b[8+c];o[r+3]+=a[r+3];}return o;},put=(...m)=>m.reduce(mul);
  // at: a place; up: x turns to y; fore: x turns to z; lead: z turns to y; back: the other way round; flip: the same on its right side.
  const at=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],up=a=>{const c=cos(a),s=sin(a);return [c,-s,0,0,s,c,0,0,0,0,1,0];},fore=a=>{const c=cos(a),s=sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0];},lead=a=>{const c=cos(a),s=sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0];};
  const back=m=>{const [a,b,c,x,d,e,f,y,g,h,i,z]=m;return [a,d,g,-(a*x+d*y+g*z),b,e,h,-(b*x+e*y+h*z),c,f,i,-(c*x+f*y+i*z)];},flip=m=>m.map((v,i)=>(i<4)!==(i%4===0)?-v:v);
  const spot=(m,p)=>[0,4,8].map(r=>m[r]*p[0]+m[r+1]*p[1]+m[r+2]*p[2]+m[r+3]),way=(m,p)=>[0,4,8].map(r=>m[r]*p[0]+m[r+1]*p[1]+m[r+2]*p[2]);
  // ---------- its bones ----------
  // P, S, T: the long feathers of the hand, of the arm, of the shoulder. R: those of the tail.
  const P=10,S=14,T=5,R=12,NECK=6,LINK=.285,names=['body',...Array.from({length:NECK},(_,i)=>'neck'+i),'head','jaw','tail',...Array.from({length:R},(_,i)=>'r'+i)];
  for(const m of 'LR')names.push('shank'+m,'tars'+m,'toes'+m);names.push('chainF','chainB','ring');
  for(const m of 'LR'){names.push('arm'+m,'fore'+m,'hand'+m);for(let i=0;i<P;i++)names.push('p'+m+i);for(let i=0;i<S;i++)names.push('s'+m+i);for(let i=0;i<T;i++)names.push('t'+m+i);}
  const B={};names.forEach((n,i)=>B[n]=i);const N=names.length;
  // The wing: where the shoulder is, how long the upper arm, the forearm and the hand are.
  const SHO=[.40,.24,.50],ARM=1.20,FORE=1.76,HAND=.96,LONG={p:i=>[1.42,1.56,1.72,1.90,2.08,2.24,2.36,2.40,2.32,2.06][i],s:i=>mix(1.42,1.34,i/(S-1))+.05*sin(i*1.9),t:i=>mix(1.30,.92,i/(T-1)),r:i=>1.92-.42*(abs(i-(R-1)/2)/((R-1)/2))**1.5};
  const NECKUP=[.40,.16,-.10,-.26,-.24,-.10],HEADUP=-.02,NBASE=[0,.15,1.12],TAIL=[0,.10,-1.50],RING=1.02,KEEL=[[0,-.62,.55],[0,-.50,-.30]];
  // q: {phase: 0 the wings are up, PI down; A: how much it beats (0 it glides .. 1), fold (0..1), flare: it brakes (0..1), warp: turning (-1..1, to its left: more than 0), tail: how wide (0..1), tailUp, tailTurn (rad), look: [to its left, up] (rad) where its beak points, jaw (0..1), legs: down (0 behind it .. 1), ring: [aside, ahead] how it swings (rad), load: 0..1}.
  const REST={phase:PI/2,A:0,fold:0,flare:0,warp:0,tail:.4,tailUp:0,tailTurn:0,look:[0,0],jaw:0,legs:0,ring:[0,0],load:0};
  // Its stroke: down slowly, up faster. -> [the angle of it, its cos, how it presses down (0..1), how it is drawn up (0..1)]
  const DOWN=.57,stroke=p=>{const u=((p/(2*PI))%1+1)%1,a=u<DOWN?PI*u/DOWN:PI+PI*(u-DOWN)/(1-DOWN),s=sin(a);return [a,cos(a),max(0,s),max(0,-s)];};
  function wing(q,side,set){
    const [a,c,d,u]=stroke(q.phase),A=q.A,g=1-A,w=q.warp*side/* (the outer one of a turn is a little higher and carries more) */,f=cl(max(q.fold,A*.62*u*u)),fl=q.flare;
    const e1=.10+.11*g+A*(.10+.50*c)+.10*fl-.05*w+.04*q.load,e2=-.05-.07*g+A*.24*cos(a-.55),e3=-.07-.09*g+A*(.32*cos(a-1.05)-.26*u)-.02*w,t1=.05+A*(-.08*d+.10*u)+.20*fl,t2=A*(-.09*d+.08*u)-.05*w,t3=A*(-.15*d+.12*u)-.07*w;
    const h1=-.42-.34*f+.20*fl,h2=.42+.62*f-.06*fl,h3=-.17-1.02*f+.02*fl;
    const W1=put(at(...SHO),up(e1),lead(t1)),H=mul(W1,fore(h1)),E=spot(H,[ARM,0,0]),no=m=>{const o=m.slice();o[3]=o[7]=o[11]=0;return o;},W2=put(at(...E),no(W1),up(e2),lead(t2)),U=mul(W2,fore(h2)),X=spot(U,[FORE,0,0]),W3=put(at(...X),no(W2),up(e3),lead(t3)),C=mul(W3,fore(h3));
    const m=side>0?'L':'R',s=(n,M,...r)=>set(n+m,side>0?M:flip(M),...r),f1=(n,i,M,...r)=>set(n+m+i,side>0?M:flip(M),...r);s('arm',H);s('fore',U);s('hand',C);
    // The feathers: each turned in the wing's plane, a little about itself (its front edge lies over the next one).
    const press=A*(.30*d-.16*u)+.10+.05*q.load,open=1-.8*f;
    for(let i=0;i<P;i++){const k=i/(P-1),o=mix(-1.36,-.15,k**.88),z=mix(-1.10,-.62,k),b=mix(z,o,open);f1('p',i,put(C,at(mix(.03,HAND,k),-.012,-.05+.05*k),fore(b),lead(.10-.05*k)),(.35+.65*k)*press*1.15+.02,A*(-.22*d+.25*u)*k,.4+.6*k);}
    for(let i=0;i<S;i++){const k=i/(S-1);f1('s',i,put(W2,fore(h2*.16),at(...spot(fore(h2*.84),[mix(FORE-.04,.10,k),0,0])),at(0,-.02,-.05),fore(mix(-1.42,-1.60,k)),lead(.10)),-.07+press*.30,A*(-.05*d+.06*u),.25);}
    for(let i=0;i<T;i++){const k=i/(T-1);f1('t',i,put(W1,at(...spot(fore(h1),[mix(ARM-.05,.12,k),0,0])),at(0,-.01,-.04),fore(mix(-1.62,-1.70,k)),lead(.09)),-.06+press*.15,0,.15);}
  }
  function pose(q,out=new Float32Array(N*16)){
    q={...REST,...q};const M=new Array(N),set=(n,m,bend=0,twist=0,tip=0)=>{const i=B[n];M[i]=m;const k=i*16,o=REST.of?mul(m,REST.of[i]):m;for(let j=0;j<12;j++)out[k+j]=o[j];out[k+12]=bend;out[k+13]=twist;out[k+14]=tip;out[k+15]=0;};
    const [,,d,u]=stroke(q.phase);set('body',at(0,0,0));
    // The neck: each link takes its part of the look; what is left is the head's.
    {let m=put(at(...NBASE),lead(NECKUP[0]));const [y,p]=q.look,PART=[.10,.15,.17,.17,.15,.10];let s=0;for(let i=0;i<NECK;i++){if(i)m=put(m,at(0,0,LINK),lead(NECKUP[i]));m=put(m,fore(-y*PART[i]),lead(p*PART[i]+.03*q.A*(d-u)*(i<3?-1:1)));s+=PART[i];set('neck'+i,m);}
      m=put(m,at(0,0,LINK),fore(-y*(1-s)),lead(HEADUP-.0+p*(1-s)));set('head',m);set('jaw',put(m,at(0,-.045,.30),lead(.030-.42*q.jaw)));}
    {const m=put(at(...TAIL),lead(.02+q.tailUp),up(q.tailTurn));set('tail',m);for(let i=0;i<R;i++){const v=(i-(R-1)/2)/((R-1)/2);set('r'+i,put(m,at(v*.09,.012*(1-abs(v))-.004*i%2,0),fore(-PI/2+v*mix(.13,.74,q.tail)),lead((v<0?1:-1)*.05)),.02-.03*abs(v),0,.5);}}
    // Its legs: behind it under the tail as it flies far, down before it as it brakes.
    for(const s of [1,-1]){const n=s>0?'L':'R',k=q.legs,a=put(at(.23*s,-.30,-.52),fore(-.05*s),lead(mix(.16,1.05,k))),b=put(a,at(0,0,-.98),lead(mix(-.13,.30,k)));set('shank'+n,a);set('tars'+n,b);set('toes'+n,put(b,at(0,0,-1.12),lead(mix(.10,-1.15,k))));}
    // The ring: two chains to it from its keel.
    {const [sx,sz]=q.ring,m=put(at(0,-.60,.12),up(sx),lead(-sz)),r=spot(m,[0,-.52,0]);const to=(a,n)=>{const v=r.map((x,i)=>x-a[i]),l=hypot(...v),z=v.map(x=>x/l),x=[z[1],-z[0],0],k=hypot(...x)||1;x[0]/=k;x[1]/=k;const y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];set(n,[x[0],y[0],z[0]*l,a[0],x[1],y[1],z[1]*l,a[1],x[2],y[2],z[2]*l,a[2]]);};to(KEEL[0],'chainF');to(KEEL[1],'chainB');
      set('ring',put(at(...r),up(sx*1.25),lead(-sz*1.25)));}
    wing(q,1,set);wing(q,-1,set);out.M=M;return out;
  }
  // What hangs on the bones of its trunk is told as it lies when it glides: from there each bone takes it along.
  const skin=n=>/^(body|neck|tail$|arm|fore|hand)/.test(n);{const m=pose({}).M;REST.of=m.map((q,i)=>skin(names[i])?back(q):at(0,0,0));REST.at=m;}

  // ==================== its points ====================
  // One point: [x, y, z][normal][bone, the other bone, how much of that, how long its feather is][u along, v across, what, a number of its own][colour from above, dark bars on it][colour from below, how open it lies].
  const COLS=22,DOWNY=0,QUILL=1,HORN=2,EYE=3,HIDE=4,BRONZE=5,SCALE=6,CLOTH=7,SKIN=8;
  // Its colours, in daylight.
  const DARK=[.085,.080,.082],SLATE=[.225,.205,.19],DUST=[.40,.36,.31],CREAM=[.80,.74,.62],CHALK=[.86,.83,.76],RUST=[.64,.45,.25],PALE=[.36,.345,.33],HORNY=[.17,.145,.12],BONE=[.66,.55,.38],LEATHER=[.20,.115,.06],GOLD=[.62,.42,.18],RED=[.55,.10,.05],BARE=[.30,.34,.38],LEG=[.42,.30,.23];
  const tint=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
  function make(){
    const D=[],id=[];let seed=8128;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd(),unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
    const k0=()=>A(.88,1.10),point=(p,n,bone,how,top,low,bars=0,open=1)=>{D.push(...p,...n,...bone,...how,...top,bars,...low,open);return D.length/COLS-1;},tri=(m,a,b,c)=>m>0?id.push(a,b,c):id.push(a,c,b);
    // A long feather, from its quill along x; +z its front edge. k: {len, wide, ahead: how much of it lies before the shaft, slot: from there on it is narrow (0..1, 1: nowhere), slim: how narrow, from: where it begins, y, n: steps}.
    function quill(m,bone,k,top,low,bars,open=1){
      const n=k.n||9,s=rnd(),b0=D.length/COLS,L=k.own||k.len;
      for(let i=0;i<=n;i++){const u=i/n,g=u>.86?sqrt(max(0,1-((u-.86)/.14)**2)):1,o=mix(1,k.slim||1,ease((k.slot??1)-.10,(k.slot??1)+.12,u)),r=min(1,.35+u*4),w=k.wide*r*g*o,x=(k.from||0)+u*k.len;
        for(const v of [1,0,-1]){const z=v>0?w*k.ahead:v<0?-w*(1-k.ahead):0,h=(k.y||0)-.10*abs(z)*abs(v)-.004*(1-v*v)*0;point([x*m,h,z],unit([0,1,v*.30]),[B[bone],B[bone],0,L],[u,v,QUILL,s],top,low,bars,open);}
        if(i)for(let j=0;j<2;j++){const a=b0+(i-1)*3+j,b=a+3;tri(m,a,b,a+1);tri(m,a+1,b,b+1);}}
    }
    // A small feather that lies on its skin: at p, its tip towards d, n: the way out, lift: how far its tip stands off.
    function flake(p,d,n,len,w,bone,top,low,{lift=.10,slim=.55,what=DOWNY,open=1,bars=0,m=1}={}){
      n=unit(n);d=unit(add(d,n,-(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])));const x=cross(n,d),s=rnd(),b0=D.length/COLS;
      for(const [u,k] of [[0,.45],[.5,1],[.84,slim+.12],[1,0]]){const h=.004+len*lift*u*u,c=add(add(p,d,u*len),n,h);if(k===0){point(c,n,bone,[u,0,what,s],top,low,bars,open);continue;}for(const v of [-1,1])point(add(add(c,x,v*w*k),n,-.12*w*k),unit(add(n,x,v*.42)),bone,[u,v,what,s],top,low,bars,open);}
      const o=b0;for(const t of [[0,1,2],[1,3,2],[2,3,4],[3,5,4],[4,5,6]])tri(m,...t.map(i=>o+i));
    }
    // Rings of points one after the other, joined: rows of [place, normal, bone], closed.
    function loft(rows,how,m=1,shut=true){const n=rows[0].length,b0=D.length/COLS;rows.forEach((r,j)=>r.forEach((q,i)=>{const h=how(j,i,q);point(q[0],q[1],q[2],h.how||[j/(rows.length-1),i/n*2-1,h.what||0,.5],h.top,h.low||h.top,h.bars||0,h.open??1);}));
      for(let j=1;j<rows.length;j++)for(let i=0;i<(shut?n:n-1);i++){const a=b0+(j-1)*n+i,b=b0+(j-1)*n+(i+1)%n;tri(m,a,a+n,b);tri(m,b,a+n,b+n);}}
    const along=(l,x)=>{let i=0;const d=l[0][0]>l[1][0]?-1:1;while(i<l.length-2&&d*l[i+1][0]<d*x)i++;const a=l[max(0,i-1)],b=l[i],c=l[i+1],e=l[min(l.length-1,i+2)],k=cl((x-b[0])/(c[0]-b[0]));return b.map((v,j)=>{const t0=(c[j]-a[j])/2,t1=(e[j]-v)/2;return j?v+k*(t0+k*(3*(c[j]-v)-2*t0-t1+k*(2*(v-c[j])+t0+t1))):x;});};
    const still=n=>[B[n],B[n],0,1],pair=(a,b,k)=>[B[a],B[b],k,1];

    // ---------- the trunk ----------
    // [z, half as wide, up, down from its middle, how high that is]
    const TRUNK=[[1.30,.235,.23,.25,.17],[1.05,.40,.34,.44,.10],[.72,.53,.41,.61,.05],[.30,.57,.42,.65,.02],[-.15,.53,.39,.57,.02],[-.60,.43,.33,.44,.04],[-1.00,.31,.25,.31,.07],[-1.38,.20,.16,.20,.10],[-1.72,.10,.06,.09,.11]];
    const on=(z,t,o=0)=>{const [,w,u,d,y]=along(TRUNK,z);return [sin(t)*(w+o),y+cos(t)*((cos(t)>0?u:d)+o),z];},out=(z,t)=>{const a=on(z,t-.02),b=on(z,t+.02),c=on(z-.03,t),d=on(z+.03,t);return unit(cross(add(d,c,-1),add(b,a,-1)));};
    // Its back slate, its sides paler, its belly cream, stained with rust on the breast.
    const coat=(z,t)=>{const k=ease(1.25,2.0,abs(t)),r=ease(.2,1.0,z)*ease(1.7,2.6,abs(t));return tint(tint(tint(SLATE,DUST,.5*ease(.6,1.2,abs(t))),CREAM,k),RUST,.62*r*(.6+.4*sin(z*9+t*3)**2));};
    {const rows=[];for(let j=0;j<=26;j++){const z=mix(1.30,-1.72,j/26),r=[];for(let i=0;i<20;i++){const t=i/20*2*PI;r.push([on(z,t,-.015),out(z,t),still('body'),z,t]);}rows.push(r);}loft(rows,(j,i,q)=>({top:tint(coat(q[3],q[4]>PI?q[4]-2*PI:q[4]),[0,0,0],.45),what:SKIN,open:.6}),-1);}
    for(let z=1.24,j=0;z>-1.68;z-=.066,j++){const [,w,u,d]=along(TRUNK,z),n=round(2*PI*(w+(u+d)/2)/2/.086);for(let i=0;i<n;i++){let t=(i+(j%2)/2)/n*2*PI+A(-.03,.03);if(t>PI)t-=2*PI;const c=coat(z,t),k=A(.88,1.10),far=abs(t)>1.9,l=(far?.25:.20)*A(.9,1.15),o=out(z,t);
      flake(on(z+.03,t),[sin(t)*.10,-.05,-1],o,l,.066*A(.9,1.1),still('body'),c.map(v=>v*k),c.map(v=>v*k*.8),{lift:far?.13:.08,slim:.75,bars:far&&z>-.5?-.62*A(.5,1):abs(t)<1.2?.25:0,open:mix(1,.66,ease(1.2,2.2,abs(t)))});}}
    // The feathers of its shoulders, over the root of the wing.
    for(const m of [1,-1])for(let j=0;j<4;j++)for(let i=0;i<9;i++){const z=mix(.78,-.55,i/8)+A(-.03,.03),t=(.62+.17*j)*m,p=on(z,t,.02+.02*j),k=A(.85,1.1);flake(p,[m*(.30-.1*i/8),-.03,-1],add(out(z,t),[0,.5,0]),.52+.035*i,.135,pair('body',m>0?'armL':'armR',j*.16),tint(SLATE,DUST,.25*rnd()).map(v=>v*k),DUST,{lift:.05,bars:.35,m:1});}
    // Under the tail and over it.
    for(const s of [1,-1])for(let j=0;j<4;j++)for(let i=0;i<7;i++){const v=i/6*2-1,k=A(.88,1.08);flake([v*(.10+.03*j),.10+s*(.07+.012*(1-v*v)),-1.38-.12*j],[v*.35,-.02*s,-1],[v*.2,s,0],.58-.05*j,.085,still('tail'),(s>0?SLATE:CHALK).map(q=>q*k),(s>0?DUST:CHALK).map(q=>q*k),{lift:.03,open:s>0?1:.75});}

    // ---------- the neck ----------
    const NR=[.225,.190,.160,.142,.130,.124,.128],Nm=REST.at,nat=u=>{const i=min(NECK-1,floor(u)),k=u-i,m=Nm[B['neck'+i]],n=i<NECK-1?Nm[B['neck'+(i+1)]]:null,p=spot(m,[0,0,LINK*k]),r=mix(NR[i],NR[i+1],k),w=n?cl((k-.5)*1):0;return {p,m,r,bone:n&&k>.5?pair('neck'+i,'neck'+(i+1),(k-.5)):i&&k<.5?pair('neck'+i,'neck'+(i-1),.5-k):still('neck'+i)};};
    const nskin=(u,t)=>{const q=nat(u),e=way(q.m,[sin(t),cos(t),0]);return [add(q.p,e,q.r),e,q.bone,q.m];};
    // Grey above, pale below, dusky towards the head.
    const throat=(u,t)=>tint(tint(DUST,CHALK,ease(.7,1.9,abs(t))*.9+.1),SLATE,.55*ease(3.6,5.8,u)*(1-.5*ease(1.2,2.4,abs(t))));
    {const rows=[];for(let j=0;j<=24;j++){const r=[];for(let i=0;i<14;i++){const t=i/14*2*PI,q=nskin(min(5.999,j/24*6),t);r.push([add(q[0],q[1],-.012),q[1],q[2],j/4,t>PI?t-2*PI:t]);}rows.push(r);}loft(rows,(j,i,q)=>({top:tint(throat(q[3],q[4]),[0,0,0],.4),what:SKIN}),1);}
    for(let u=5.9,j=0;u>.2;u-=.21,j++){const n=round(mix(13,17,1-u/6));for(let i=0;i<n;i++){let t=(i+(j%2)/2)/n*2*PI;if(t>PI)t-=2*PI;const [p,e,b,m]=nskin(u,t),c=throat(u,t).map((v,i,l)=>v*(l.k=l.k||k0())),d=way(m,[0,0,-1]);flake(p,d,e,mix(.13,.19,1-u/6),.043,b,c,c,{lift:.14,slim:.4});}}
    // The collar: long narrow feathers, chalk white, thick on its breast.
    for(let j=0;j<5;j++){const n=30;for(let i=0;i<n;i++){let t=(i+j*.37)/n*2*PI;if(t>PI)t-=2*PI;const [p,e,b,m]=nskin(.16+.30*j,t),low=ease(.8,2.6,abs(t)),l=mix(.36,.70,low)*mix(1,.72,j/4)*A(.85,1.15),c=tint(CHALK,DUST,.25*rnd()+.25*(1-low)).map((v,i,l)=>v*(l.k=l.k||k0())),d=add(way(m,[A(-.12,.12),0,-1]),e,.16);flake(add(p,e,.03+.012*(4-j)),d,e,l,.036,b,c,c.map(v=>v*.92),{lift:.22,slim:.45,open:mix(1,.85,low)});}}

    // ---------- the head ----------
    const SKULL=[[-.10,.118,.12,.12,0],[.02,.146,.150,.142,.012],[.14,.150,.158,.140,.022],[.26,.132,.136,.120,.016],[.37,.100,.100,.100,.002],[.47,.072,.070,.082,-.010]],H=still('head');
    const hon=(z,t,l=SKULL,o=0)=>{const [,w,u,d,y]=along(l,z);return [sin(t)*(w+o),y+cos(t)*((cos(t)>0?u:d)+o),z];},hn=(z,t,l)=>{const a=hon(z,t-.02,l),b=hon(z,t+.02,l),c=hon(z-.01,t,l),d=hon(z+.01,t,l);return unit(cross(add(d,c,-1),add(b,a,-1)));};
    const shell=(l,n,m,bone,how,k=16)=>{const rows=[],a=l[0][0],b=l[l.length-1][0];for(let j=0;j<=n;j++){const z=mix(a,b,j/n),r=[];for(let i=0;i<k;i++){const t=i/k*2*PI;r.push([hon(z,t,l),hn(z,t,l),bone,z,t>PI?t-2*PI:t]);}rows.push(r);}loft(rows,how,1);};
    // Bare round its eye and at its beak; feathers on its crown and behind.
    const face=(z,t)=>{const e=hypot(z-.215,(abs(t)-1.30)*.16);return ease(.14,.075,e)+ease(.30,.38,z);};
    shell(SKULL,16,1,H,(j,i,q)=>{const f=cl(face(q[3],q[4]));return {top:tint(tint(DUST,CHALK,ease(1.5,2.3,abs(q[4]))),BARE,f),what:f>.5?SCALE:SKIN};},20);
    for(let z=.27,j=0;z>-.10;z-=.040,j++){const n=20;for(let i=0;i<n;i++){let t=(i+(j%2)/2)/n*2*PI;if(t>PI)t-=2*PI;if(face(z,t)>.45)continue;const crown=ease(1.0,.4,abs(t)),c=tint(tint(DUST,CHALK,ease(1.4,2.2,abs(t))),SLATE,crown*.9).map((v,i,l)=>v*(l.k=l.k||k0()));flake(hon(z,t),[0,0,-1],hn(z,t),.10,.026,H,c,c,{lift:.13});}}
    // The brows: a hard edge over each eye: it looks stern and tired.
    for(const m of [1,-1]){const rows=[];for(let j=0;j<=8;j++){const u=j/8,z=mix(.10,.355,u),c=[m*(.146-.036*u*u),.106+.012*u-.034*(1-u)**2-.030*u*u,z],r=.026*sin(PI*mix(.12,.9,u)),l=[];for(let i=0;i<7;i++){const t=i/7*2*PI,n=[cos(t)*m,sin(t),0];l.push([add(c,n,r),n,H]);}rows.push(l);}loft(rows,()=>({top:[.16,.155,.16],what:SCALE}),-m);}
    // The eyes. (u: how far from the middle of the iris, v: how high.)
    for(const m of [1,-1]){const c=[m*.112,.052,.218],ax=unit([m*.93,.05,.36]),x=unit(cross([0,1,0],ax)),y=cross(ax,x),b0=D.length/COLS,r=.060;for(let j=0;j<=9;j++)for(let i=0;i<14;i++){const a=j/9*1.75,t=i/14*2*PI,n=add(add(ax.map(v=>v*cos(a)),x,sin(a)*cos(t)),y,sin(a)*sin(t));point(add(c,n,r),n,H,[a,sin(a)*sin(t),EYE,m>0?.2:.7],[.85,.48,.10],[.85,.48,.10],0,1);}
      for(let j=1;j<=9;j++)for(let i=0;i<14;i++){const a=b0+(j-1)*14+i,b=b0+(j-1)*14+(i+1)%14;id.push(a,a+14,b,b,a+14,b+14);}}
    // The beak: long, heavy at its root, its tip a small hook; the bronze that holds it together.
    const UPPER=[[.40,.078,.078,.030,.004],[.52,.066,.068,.022,0],[.72,.051,.054,.014,-.004],[.95,.039,.044,.011,-.008],[1.18,.029,.037,.011,-.012],[1.34,.021,.032,.018,-.018],[1.43,.012,.020,.030,-.028],[1.465,.003,.004,.012,-.052]],LOWER=[[.10,.070,.004,.070,.012],[.24,.060,.006,.060,.010],[.50,.044,.006,.044,.004],[.80,.030,.006,.032,-.002],[1.02,.016,.006,.018,-.004],[1.06,.004,.003,.004,-.003]];
    shell(UPPER,26,1,H,(j,i,q)=>({top:tint(HORNY,BONE,.75*ease(.95,1.35,q[3])+.18*(1-ease(.4,.6,q[3]))),what:HORN,how:[(q[3]-.4)*2,q[4]/PI,HORN,.3]}));
    shell(LOWER,16,1,still('jaw'),(j,i,q)=>({top:tint(HORNY,BONE,.35+.4*ease(.6,1,q[3])),what:HORN,how:[q[3]*2,q[4]/PI,HORN,.6]}));
    {const l=[];for(const [z,o] of [[.735,-.004],[.740,.010],[.765,.013],[.80,.012],[.825,.009],[.83,-.004]]){const r=[];for(let i=0;i<16;i++){const t=i/16*2*PI;r.push([hon(z,t,UPPER,o),hn(z,t,UPPER),H]);}l.push(r);}loft(l,()=>({top:GOLD,what:BRONZE}),1);}
    // Five worn quills, laid back from its crown.
    for(let i=0;i<5;i++){const v=i/2-1,l=[.62,.86,1.0,.80,.55][i];flake([v*.062,.150-.02*abs(v),.02-.02*abs(v)],[v*.22+.03,.30-.10*abs(v),-1],[v*.3,1,.2],l,.030,H,tint(DARK,SLATE,.4),tint(DARK,SLATE,.6),{lift:.16,slim:.95,what:DOWNY});}

    // ---------- the wings ----------
    // The arm's own shape: from its front edge back: x along the wing, as it lies when it glides.
    const L=REST.at,E0=spot(L[B.armL],[ARM,0,0]),X0=spot(L[B.foreL],[FORE,0,0]),H0=spot(L[B.handL],[HAND,0,0]),bone=x=>{const l=[SHO,E0,X0,H0];let i=0;while(i<2&&l[i+1][0]<x)i++;const k=(x-l[i][0])/(l[i+1][0]-l[i][0]);return add(l[i],add(l[i+1],l[i],-1),k);};
    const FRONT=[[.20,.80],[.5,.93],[1.0,.98],[1.7,.985],[2.4,.975],[X0[0],X0[2]+.17],[mix(X0[0],H0[0],.5),mix(X0[2],H0[2],.5)+.13],[H0[0]+.12,H0[2]+.03]],REAR=[[.20,.36],[.8,.40],[1.5,.36],[2.3,.33],[X0[0],.27],[H0[0]+.12,.10]],THICK=[[.2,.20],[.8,.175],[1.6,.125],[2.4,.095],[X0[0],.085],[3.6,.058],[H0[0]+.12,.012]];
    const foil=(x,c,s)=>{const b=bone(x),z0=along(FRONT,x)[1],z1=b[2]-along(REAR,x)[1],t=along(THICK,x)[1],y=s>0?t*1.55*sqrt(c)*(1-c)**.8*1.25:-t*.62*sqrt(c)*(1-c)**.8+.10*t*c;return [x,b[1]+y+t*.10,mix(z0,z1,c)];},fn=(x,c,s)=>{const a=foil(x-.02,c,s),b=foil(x+.02,c,s),p=foil(x,max(0,c-.02),s),q=foil(x,min(1,c+.02),s),n=unit(cross(add(p,q,-1),add(b,a,-1)));return s>0===n[1]>0?n:n.map(v=>-v);};
    const wb=(x,m)=>{const s=m>0?'L':'R',e=E0[0],w=X0[0];return x<.75?pair('body','arm'+s,ease(.22,.75,x)):x<(e+w)/2?pair('arm'+s,'fore'+s,ease(e-.30,e+.30,x)):pair('fore'+s,'hand'+s,ease(w-.22,w+.18,x));};
    const M=(p,m)=>[p[0]*m,p[1],p[2]];
    for(const m of [1,-1]){const s=m>0?'L':'R';
      {const rows=[],C=[0,.04,.12,.26,.45,.68,1],l=[...C.slice(1).reverse().map(c=>[c,1]),...C.map(c=>[c,-1])];for(let j=0;j<=26;j++){const x=mix(.20,H0[0]+.12,j/26);rows.push(l.map(([c,f])=>[M(add(foil(x,c,f),fn(x,c,f),-.012),m),M(fn(x,max(.02,c),f),m),wb(x,m),f,c]));}
        loft(rows,(j,i,q)=>({top:q[3]>0?tint(SLATE,[0,0,0],.35):tint(CREAM,[0,0,0],.45),what:SKIN,open:q[3]>0?1:.6}),m,false);}
      // The small feathers, in rows: above slate with pale rims, below cream.
      for(const f of [1,-1])[.03,.14,.27,.41,.56,.72,.88].forEach((c,r)=>{const l=mix(.24,.46,r/6),w=mix(.075,.115,r/6),n=round(3.75/(w*1.32));for(let i=0;i<n;i++){const x=.34+(i+(r%2)/2)/n*3.78,k=A(.84,1.12),o=ease(2.6,4.1,x);if(x>H0[0]+.05)continue;
        const c1=f>0?tint(tint(SLATE,DUST,r<1?.5:.22*rnd()),DARK,.35*o):tint(tint(CREAM,CHALK,rnd()*.6),PALE,.50*ease(3,6,r)*rnd()+.25*o);flake(M(foil(x,c,f),m),[(.12+.75*o)*m,-.02*f,-1],M(fn(x,max(.05,c),f),m),l*A(.9,1.1)*(1-.25*o),w,wb(x,m),c1.map(v=>v*k),c1.map(v=>v*k*.85),{lift:f>0?.05:.06,bars:f>0?.30:.12,open:f>0?1:mix(.62,.9,ease(.6,3.2,x)),m:1});}});
      // The long ones, and those that lie over their quills, above and below.
      const MISS={L:[4],R:[]}[s];
      for(let i=0;i<P;i++){const k=i/(P-1),len=LONG.p(i)*(MISS.includes(i)?.72:1),t=tint(DARK,SLATE,.12+.1*rnd()),b='p'+s+i;quill(m,b,{len,own:LONG.p(i),wide:mix(.33,.27,k),ahead:mix(.36,.27,k),slot:i>3?mix(.62,.40,(i-4)/5):1,slim:.56,n:12},t,tint(PALE,DARK,.25+.35*k),.12);
        quill(m,b,{len:len*.40,own:LONG.p(i),from:-.02,wide:.27,ahead:.42,y:.030,n:6},tint(SLATE,DARK,.35),SLATE,-.35);quill(m,b,{len:len*.36,own:LONG.p(i),from:-.02,wide:.27,ahead:.42,y:-.060,n:8},tint(SLATE,DARK,.4),tint(PALE,CREAM,.45),.15,.9);}
      for(let i=0;i<S;i++){const len=LONG.s(i),t=tint(DARK,SLATE,.25+.12*rnd()),b='s'+s+i;quill(m,b,{len:len*(i===9&&m<0?.70:1),own:len,wide:.265,ahead:.40,n:8},t,tint(PALE,DARK,.12+.12*rnd()),.55);
        quill(m,b,{len:len*.50,own:len,from:-.02,wide:.25,ahead:.45,y:.034,n:7},tint(SLATE,DUST,.12+.12*rnd()),DUST,-.75);quill(m,b,{len:len*.46,own:len,from:-.02,wide:.25,ahead:.45,y:-.040,n:5},tint(SLATE,DARK,.3),tint(CREAM,PALE,.3+.2*rnd()),.2,.8);}
      for(let i=0;i<T;i++){const len=LONG.t(i),b='t'+s+i;quill(m,b,{len,wide:.30,ahead:.45,n:7},tint(DARK,SLATE,.45),PALE,.5);quill(m,b,{len:len*.6,own:len,wide:.28,ahead:.45,y:.036,n:5},tint(SLATE,DUST,.25),DUST,.35);quill(m,b,{len:len*.6,own:len,wide:.28,ahead:.45,y:-.04,n:5},tint(SLATE,DARK,.3),tint(CREAM,PALE,.2),.1,.62);}
      // The thumb.
      for(let i=0;i<3;i++)flake(M([X0[0]+.10+.10*i,X0[1]+.055-.008*i,X0[2]+.13-.02*i],m),[m,.02,-.28-.05*i],[0,1,.25],.62-.09*i,.055,still('hand'+s),tint(DARK,SLATE,.3),SLATE,{lift:.02});}

    // ---------- the tail, the legs ----------
    for(let i=0;i<R;i++){const v=(i-(R-1)/2)/((R-1)/2);quill(1,'r'+i,{len:LONG.r(i)*(i===3?.80:1),own:LONG.r(i),wide:.215,ahead:v<0?.62:.38,n:8,y:.006*(1-abs(v))*(i%2?1:-1)},tint(DARK,SLATE,.35),tint(CHALK,PALE,.45+.2*abs(v)),.75);}
    for(const s of [1,-1]){const n=s>0?'L':'R',tube=(b,l,what,col,k=9)=>{const rows=l.map(([z,r,ry])=>Array.from({length:k},(_,i)=>{const t=i/k*2*PI,e=[sin(t),cos(t),0];return [[e[0]*r,e[1]*(ry||r),-z],e,still(b)];}));loft(rows,(j)=>({top:col,what,how:undefined}),-1);};
      // Its trousers, the shin; scales, claws.
      tube('shank'+n,[[-.12,.12,.16],[.10,.17,.21],[.36,.14,.17],[.62,.085,.10],[.84,.052],[.98,.050],[1.02,.040]],SKIN,tint(CREAM,[0,0,0],.4));
      for(let z=-.06,j=0;z<.80;z+=.075,j++){const r=along([[-.12,.13],[.10,.18],[.36,.15],[.62,.09],[.84,.054],[.9,.05]],z)[1],k=max(7,round(2*PI*r/.075));for(let i=0;i<k;i++){const t=(i+j%2/2)/k*2*PI,e=[sin(t),cos(t),0],c=tint(CREAM,CHALK,rnd()).map((v,i,l)=>v*(l.k=l.k||k0())*.95);flake([e[0]*r,e[1]*r*1.15,-z],[e[0]*.1,e[1]*.1-.06,-1],e,.21,.05,still('shank'+n),c,c,{lift:.15,open:.75});}}
      tube('tars'+n,[[-.05,.040],[0,.054,.058],[.06,.044],[.5,.036,.040],[1.0,.038,.042],[1.12,.052,.05],[1.17,.03]],SCALE,LEG);
      for(const [a,l,r] of [[0,.40,.026],[.45,.36,.024],[-.45,.36,.024],[PI,.20,.022]]){const rows=[],d=[sin(a),0,-cos(a)];for(const [u,w] of [[-.03,.9],[.2,1],[.33,1.25],[.5,.9],[.66,1.15],[.80,.8],[.86,.72],[1.0,.10]]){const c=[d[0]*u*l,-.02-.20*l*max(0,u-.5)**1.5*2,d[2]*u*l],x=[-d[2],0,d[0]];rows.push(Array.from({length:7},(_,i)=>{const t=i/7*2*PI,e=add(x.map(v=>v*cos(t)),[0,1,0],sin(t));return [add(c,e,r*w),e,still('toes'+n),u];}));}loft(rows,(j,i,q)=>({top:q[3]>.82?DARK:LEG,what:q[3]>.82?HORN:SCALE}),1);}
      {const c=[0,0,-.35],l=[];for(const [z,r] of [[.30,.050],[.315,.066],[.345,.068],[.36,.050]])l.push(Array.from({length:10},(_,i)=>{const t=i/10*2*PI,e=[sin(t),cos(t),0];return [[e[0]*r,e[1]*r,-z],e,still('tars'+n)];}));if(s>0)loft(l,()=>({top:GOLD,what:BRONZE}),-1);}}

    // ---------- the harness ----------
    // A band round its trunk: from one place on it to the next: [z, t] ..; w: half as wide (m).
    function band(P,w,o=.034,shut=false){const rows=[],n=P.length;for(let j=0;j<n;j++){const a=P[shut?(j+n-1)%n:max(0,j-1)],b=P[shut?(j+1)%n:min(n-1,j+1)],[z,t]=P[j],p=on(z,t,o),e=out(z,t),d=unit(add(on(...b,o),on(...a,o),-1)),x=cross(e,d);rows.push([[-1,-.030],[-1,.008],[-.55,.014],[.55,.014],[1,.008],[1,-.030]].map(([u,h])=>[add(add(p,x,u*w),e,h),unit(add(e,x,abs(u)>.9?u:0)),still('body'),j/n,u]));}if(shut)rows.push(rows[0]);loft(rows,(j,i,q)=>({top:LEATHER,what:HIDE,how:[j*.16,q[4],HIDE,.4]}),1,false);}
    const round0=(f,n=30)=>Array.from({length:n},(_,i)=>{let t=i/n*2*PI;if(t>PI)t-=2*PI;return [f(t),t];});
    band(round0(t=>.98-.42*ease(.6,3.1,abs(t))),.060,.036,true);band(round0(t=>-.34+.05*cos(t)),.058,.036,true);
    // (Along its keel, along its back, and over the shoulders.)
    band(Array.from({length:9},(_,i)=>[mix(.60,-.40,i/8),PI-.001]),.075,.042);band(Array.from({length:9},(_,i)=>[mix(1.0,-.30,i/8),.001]),.055,.040);
    const boss=(p,n,r,h=.03)=>{n=unit(n);const x=unit(cross(n,[.3,.1,1])),y=cross(n,x),rows=[];for(const [k,q] of [[1,0],[1,.6],[.8,1],[.45,1],[.35,1.6],[.02,1.8]])rows.push(Array.from({length:14},(_,i)=>{const t=i/14*2*PI,e=add(x.map(v=>v*cos(t)),y,sin(t));return [add(add(p,e,r*k),n,h*q),unit(add(n,e,k>.8?.9:.2)),still('body')];}));loft(rows,()=>({top:GOLD,what:BRONZE}),1);};
    for(const z of [.55,-.30])boss(on(z,PI,.05),[0,-1,0],.115);for(const m of [1,-1]){boss(on(.80,m*1.95,.046),out(.80,m*1.95),.085);boss(on(-.32,m*1.75,.046),out(-.32,m*1.75),.075);}
    // On its back: the messages: three cases, one of them gone (its loops are empty).
    for(const [x,y,l] of [[-.14,.50,1],[.0,.545,1],[.14,.50,0]]){for(const z of [.28,-.02]){const r=[];for(let j=0;j<=1;j++)r.push(Array.from({length:12},(_,i)=>{const t=i/12*2*PI,e=[sin(t),cos(t),0];return [[x+e[0]*.074,y+e[1]*.074,z+j*.05],e,still('body')];}));loft(r,()=>({top:LEATHER,what:HIDE}),1);}
      if(l)for(const [a,b,what,col,q] of [[-.22,.44,HIDE,[.30,.21,.12],1],[.44,.52,BRONZE,GOLD,1.12],[-.30,-.22,BRONZE,GOLD,1.12]]){const rows=[];for(const [z,k] of [[a,.0],[a,1],[b,1],[b,0]])rows.push(Array.from({length:12},(_,i)=>{const t=i/12*2*PI,e=[sin(t),cos(t),0];return [[x+e[0]*.064*k*q,y+e[1]*.064*k*q,z],k?e:[0,0,z===a?-1:1],still('body')];}));loft(rows,()=>({top:col,what}),1);}}
    // The chains to the ring: links, told along z from 0 to 1 (the bone stretches them).
    for(const c of ['chainF','chainB'])for(let k=0;k<7;k++){const u=(k+.5)/7,rows=[];for(let j=0;j<=9;j++){const a=j/9*2*PI,p=[cos(a)*.030,sin(a)*.055];rows.push(Array.from({length:5},(_,i)=>{const t=i/5*2*PI,o=.0115,r=1+o*cos(t)/.04,q=[p[0]*r,o*sin(t)],e=[cos(a)*cos(t),sin(t),sin(a)*cos(t)];return k%2?[[q[0],q[1],u+p[1]*r*1.7],e,still(c)]:[[q[1],q[0],u+p[1]*r*1.7],[e[1],e[0],e[2]],still(c)];}));}loft(rows,()=>({top:tint(GOLD,DARK,.35),what:BRONZE}),k%2?1:-1);}
    // The ring itself: it hangs across its way: from the side one sees all of it. Bound with leather where hands held it.
    {const r=.50,rows=[];for(let j=0;j<=44;j++){const a=j/44*2*PI,bound=abs(a-PI)<.62,o=bound?.050:.043;rows.push(Array.from({length:9},(_,i)=>{const t=i/9*2*PI,q=r+o*cos(t);return [[o*sin(t),-r+q*cos(a),q*sin(a)],[sin(t),cos(a)*cos(t),sin(a)*cos(t)],still('ring'),bound];}));}loft(rows,(j,i,q)=>({top:q[3]?LEATHER:GOLD.map(v=>v*1.25),what:q[3]?HIDE:BRONZE,how:[j*.12,i/4.5-1,q[3]?HIDE:BRONZE,.8],bars:1}),1);}
    // A torn red band tied to it, once a flag: one sees it from far.
    for(const [z,l,w,s] of [[-.05,1.75,.105,.2],[.04,1.25,.080,.7]]){const rows=[];for(let j=0;j<=14;j++){const u=j/14;rows.push([-1,0,1].map(v=>[[v*w*.12,.0-v*w,z-u*l],[1,0,0],still('ring'),u,v]));}loft(rows,(j,i,q)=>({top:tint(RED,DUST,.12+.25*q[3]),what:CLOTH,how:[q[3],q[4],CLOTH,s],bars:1}),1,false);}
    return {n:D.length/COLS,data:new Float32Array(D),index:new Uint32Array(id)};
  }
  // Where the rope is tied: the bottom of its ring, in its own metres.
  const hook=(ring=[0,0],o=[0,0,0])=>{const m=put(at(0,-.60,.12),up(ring[0]),lead(-ring[1])),r=spot(m,[0,-.52,0]),v=spot(put(at(...r),up(ring[0]*1.25),lead(-ring[1]*1.25)),[0,-1.0,0]);for(let i=0;i<3;i++)o[i]=v[i];return o;};
  return {COLS,BONES:N,B,names,SPAN:12.2,DOWN,stroke,make,pose,hook,REST,KINDS:{DOWNY,QUILL,HORN,EYE,HIDE,BRONZE,SCALE,CLOTH,SKIN}};
})();
if(typeof module!=='undefined')module.exports={bigBirdShape};
