'use strict';
// THE THIEF BIRD, its body as numbers (thief.js: what it does and how it flies; thief-look.js: how it is drawn). Pure, Node-tested: tests/thief-tests.js.
// As a raven is built, but half as long as a man: a heavy arched beak, a shaggy throat, broad wings with open fingers, a tail like a wedge. Black, blue where it shines, its nape ash grey, its eye pale. On its left foot an old bronze ring: somebody's bird, once.
// All in metres, its own axes: x to its left, y up, z ahead; 0: the middle of its trunk. 2.1 m from tip to tip, .95 m long.
// make(): {n, data (COLS numbers for each point), index}: each point hangs on two bones. pose(q, out): where all bones are at one moment: 16 numbers each: a turn and a place (3 rows of 4), how far a feather bends up, how far it twists, how much its tip trembles, how far the small feathers of the wing turn in it as it folds (rad).
const thiefShape=(()=>{
  const {sin,cos,PI,min,max,abs,hypot,sqrt,exp,floor,round,acos}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
  // ---------- turns and places: 3 rows of 4 ----------
  const mul=(a,b)=>{const o=new Array(12);for(let r=0;r<12;r+=4){for(let c=0;c<4;c++)o[r+c]=a[r]*b[c]+a[r+1]*b[4+c]+a[r+2]*b[8+c];o[r+3]+=a[r+3];}return o;},put=(...m)=>m.reduce(mul);
  // at: a place; up: x turns to y; fore: x turns to z; lead: z turns to y; back: the other way round; flip: the same on its right side; frame: three axes and a place.
  const at=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],up=a=>{const c=cos(a),s=sin(a);return [c,-s,0,0,s,c,0,0,0,0,1,0];},fore=a=>{const c=cos(a),s=sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0];},lead=a=>{const c=cos(a),s=sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0];};
  const back=m=>{const [a,b,c,x,d,e,f,y,g,h,i,z]=m;return [a,d,g,-(a*x+d*y+g*z),b,e,h,-(b*x+e*y+h*z),c,f,i,-(c*x+f*y+i*z)];},flip=m=>m.map((v,i)=>(i<4)!==(i%4===0)?-v:v),frame=(X,Y,Z,p)=>[X[0],Y[0],Z[0],p[0],X[1],Y[1],Z[1],p[1],X[2],Y[2],Z[2],p[2]];
  const spot=(m,p)=>[0,4,8].map(r=>m[r]*p[0]+m[r+1]*p[1]+m[r+2]*p[2]+m[r+3]),way=(m,p)=>[0,4,8].map(r=>m[r]*p[0]+m[r+1]*p[1]+m[r+2]*p[2]);
  // Along x, with y as near to n as it goes.
  const along3=(x,n,p=[0,0,0])=>{const X=unit(x),Z=unit(cross(X,n)),Y=cross(Z,X);return frame(X,Y,Z,p);};
  // From one turn to the other, the short way round (their places are left out).
  const quat=m=>{const [a,b,c,,d,e,f,,g,h,i]=m,t=a+e+i;let q;if(t>0){const s=sqrt(t+1)*2;q=[(h-f)/s,(c-g)/s,(d-b)/s,s/4];}else if(a>e&&a>i){const s=sqrt(1+a-e-i)*2;q=[s/4,(b+d)/s,(c+g)/s,(h-f)/s];}else if(e>i){const s=sqrt(1+e-a-i)*2;q=[(b+d)/s,s/4,(f+h)/s,(c-g)/s];}else{const s=sqrt(1+i-a-e)*2;q=[(c+g)/s,(f+h)/s,s/4,(d-b)/s];}return q;};
  const turn=([x,y,z,w],p=[0,0,0])=>[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),p[0],2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),p[1],2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),p[2]];
  const slerp=(p,q,k)=>{let d=p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3],s=1;if(d<0){d=-d;s=-1;}let a=1-k,b=k*s;if(d<.9995){const t=acos(d),n=sin(t);a=sin((1-k)*t)/n;b=sin(k*t)/n*s;}const o=p.map((v,i)=>v*a+q[i]*b),l=hypot(...o);return o.map(v=>v/l);};
  const between=(a,b,k,p)=>{if(k<=0){const o=a.slice();o[3]=p[0];o[7]=p[1];o[11]=p[2];return o;}return turn(slerp(quat(a),quat(b),k),p);};
  // ---------- its bones ----------
  // P, S, T: the long feathers of the hand, of the arm, of the shoulder. R: those of the tail.
  const P=10,S=10,T=4,R=12,NECK=4,LINK=.040,names=['body',...Array.from({length:NECK},(_,i)=>'neck'+i),'head','jaw','tail',...Array.from({length:R},(_,i)=>'r'+i)];
  for(const m of 'LR')names.push('shank'+m,'tars'+m,'foot'+m,'tf'+m,'tg'+m,'bf'+m,'bg'+m);
  for(const m of 'LR'){names.push('arm'+m,'fore'+m,'hand'+m);for(let i=0;i<P;i++)names.push('p'+m+i);for(let i=0;i<S;i++)names.push('s'+m+i);for(let i=0;i<T;i++)names.push('t'+m+i);}
  const B={};names.forEach((n,i)=>B[n]=i);const N=names.length;
  // The wing: where the shoulder is, how long the upper arm, the forearm and the hand are.
  const SHO=[.082,.048,.115],ARM=.165,FORE=.235,HAND=.140,LONG={p:i=>[.300,.318,.340,.368,.402,.436,.462,.468,.440,.362][i],s:i=>mix(.300,.285,i/(S-1))+.008*sin(i*1.9),t:i=>mix(.262,.190,i/(T-1)),r:i=>.345-.095*(abs(i-(R-1)/2)/((R-1)/2))**1.25};
  const NBASE=[0,.044,.235],NECKUP=[.42,.12,-.12,-.22],HEADUP=-.16,TAIL=[0,.026,-.255],HIP=[.044,-.058,.016],SHANK=.128,TARS=.122;
  // Its foot in the air (its own metres, left side): drawn up; stretched out before it to land, or to grab; with something in it.
  const FEET={up:{p:[.030,-.118,-.125],n:[0,.55,-.8],f:[.05,-.55,-.8]},out:{p:[.050,-.205,.165],n:[0,.42,-.9],f:[.10,.72,.42]},hold:{p:[.030,-.262,-.060],n:[.1,.95,-.15],f:[.10,-.15,1]}};
  // q: {phase: 0 the wings are up, PI down; A: how much it beats (0 it glides .. 1), tuck: drawn in as it dives (0..1), fold: shut, as it sits (0..1), lift: held up (rad), flare: it brakes (0..1), warp: turning (-1..1, to its left: more than 0), tail: how wide (0..1), tailUp, tailTurn (rad),
  //   look: [to its left, up, tilted] (rad): its head against its trunk, jaw (0..1), puff: its throat stands out (0..1), feet: [left, right]: each {p, n: up from what it stands on, f: which way its toes point} in its own metres, or none: legs: stretched out (0..1), hold (0..1): with something in them; grip: how shut its toes are (0..1), load: 0..1, limp: of a dead one: the wing of that side (1 left, -1 right) hangs open so far, torn: that wing has lost feathers (.3: one, 1: many, and some of the tail)}.
  const REST={phase:PI/2,A:0,tuck:0,fold:0,lift:0,flare:0,warp:0,tail:.35,tailUp:0,tailTurn:0,look:[0,0,0],jaw:0,puff:0,feet:null,legs:0,hold:0,grip:.5,load:0,limp:0,torn:0};
  // The feathers that are gone after the first hit, and after the one before the last.
  const GONE=m=>['p'+m+6],MORE=m=>['p'+m+2,'p'+m+4,'p'+m+5,'p'+m+8,'s'+m+1,'s'+m+4,'s'+m+5,'r3','r4','r8'];
  // Its stroke: down slowly, up faster. -> [the angle of it, its cos, how it presses down (0..1), how it is drawn up (0..1)]
  const DOWN=.56,stroke=p=>{const u=((p/(2*PI))%1+1)%1,a=u<DOWN?PI*u/DOWN:PI+PI*(u-DOWN)/(1-DOWN),s=sin(a);return [a,cos(a),max(0,s),max(0,-s)];};
  // Shut: how arm, forearm and hand lie on its flank, and the feathers over them (left side).
  const SHUT={arm:quat(along3([.17,-.17,-1],[.70,.72,0])),fore:quat(along3([.055,-.20,1],[.80,.60,.02])),hand:quat(along3([-.13,-.06,-1],[.90,.42,-.1])),
    p:k=>quat(along3([mix(-.145,-.165,k),mix(.050,-.012,k),-1],[mix(.88,.96,k),mix(.46,.26,k),-.1])),s:k=>quat(along3([mix(-.10,-.13,k),mix(-.045,.040,k),-1],[mix(.95,.70,k),mix(.32,.72,k),-.08])),t:k=>quat(along3([mix(-.12,-.13,k),mix(.02,-.01,k),-1],[mix(.60,.35,k),mix(.80,.93,k),0]))};
  function wing(q,side,set){
    const [a,c,d,u]=stroke(q.phase),A=q.A,g=1-min(1,A),w=q.warp*side/* (the outer one of a turn is a little higher and carries more) */,f=cl(max(q.tuck,min(1,A)*.72*u*u)),fl=q.flare,o=cl(q.fold-max(0,q.limp*side)*.55);
    // The stroke: more of it the farther out, and later: the hand goes after the arm.
    const e1=.10+.10*g+A*(.16+.62*c)+.12*fl-.10*w+.05*q.load+q.lift,e2=-.04-.07*g+A*.30*cos(a-.55)-.10*q.tuck,e3=-.05-.08*g+A*(.40*cos(a-1.05)-.34*u)-.03*w+.10*q.lift,t1=.06+A*(-.20*d+.16*u)+.24*fl+.10*w,t2=A*(-.14*d+.14*u)+.08*w,t3=A*(-.20*d+.20*u)+.08*w;
    const h1=-.34-.50*f+.24*fl,h2=.40+1.00*f-.12*fl,h3=-.20-1.25*f+.06*fl,no=m=>{const o=m.slice();o[3]=o[7]=o[11]=0;return o;};
    const W1=mul(up(e1),lead(t1)),H0=mul(W1,fore(h1)),W2=put(no(H0),fore(-h1),up(e2),lead(t2)),U0=mul(W2,fore(h2)),W3=put(W2,up(e3),lead(t3)),C0=mul(W3,fore(h3));
    // (The hand folds first, then the forearm, the arm last.)
    const k1=ease(.04,1,o),k2=ease(.02,.96,o),k3=ease(0,.88,o),kf=ease(.0,.92,o),fold=(M,to,k,p)=>k<=0?frame([M[0],M[4],M[8]],[M[1],M[5],M[9]],[M[2],M[6],M[10]],p):turn(slerp(quat(M),to,k),p);
    const H=fold(H0,SHUT.arm,k1,SHO),E=spot(H,[ARM,0,0]),U=fold(U0,SHUT.fore,k2,E),X=spot(U,[FORE,0,0]),C=fold(C0,SHUT.hand,k3,X);
    const m=side>0?'L':'R',s=(n,M,...r)=>set(n+m,side>0?M:flip(M),...r),f1=(n,i,M,...r)=>set(n+m+i,side>0?M:flip(M),...r);
    // (How far the small feathers turn on it, so that they lie backwards on the shut wing, too.)
    s('arm',H,0,0,0,side*1.05*k1);s('fore',U,0,0,0,-side*1.22*k2);s('hand',C,0,0,0,side*.75*k3);
    const press=A*(.36*d-.22*u)+.10+.06*q.load,open=1-.86*max(f,o),alive=1-o,Y=M=>[M[1],M[5],M[9]];
    // One long feather: b: how it lies in the wing in flight, r: its root, to: how it lies shut, off: how far over the others then.
    const long=(n,i,b,r,to,off,...h)=>{const M=o>0?turn(slerp(quat(b),to,kf),add(r,Y(turn(to)),off*o)):frame([b[0],b[4],b[8]],[b[1],b[5],b[9]],[b[2],b[6],b[10]],r);f1(n,i,M,...h);};
    for(let i=0;i<P;i++){const k=i/(P-1),b=mix(mix(-1.10,-.62,k),mix(-1.40,-.12,k**.86)+.10*fl*k,open);long('p',i,put(C0,fore(b),lead(.10-.05*k)),add(spot(C,[mix(.004,HAND,k),-.002-.004*o,-.008+.008*k]),[0,.012,-.055],kf),SHUT.p(k),-.012-.0010*i,((.35+.65*k)*press*.80+.02)*alive,A*(-.30*d+.34*u)*k*alive,(.4+.6*k)*alive);}
    for(let i=0;i<S;i++){const k=i/(S-1);long('s',i,put(W2,fore(h2*.16+mix(-1.42,-1.62,k)-.12*f),lead(.10)),spot(U,[mix(FORE-.006,.014,k),-.003,-.008]),SHUT.s(k),.003+.0011*i,(-.05+press*.42)*alive,A*(-.08*d+.10*u)*alive,.25*alive);}
    for(let i=0;i<T;i++){const k=i/(T-1);long('t',i,put(W1,fore(mix(-1.62,-1.72,k)),lead(.09)),spot(H,[mix(ARM-.008,.03,k),-.001,-.006]),SHUT.t(k),.016+.002*i,(-.05+press*.18)*alive,0,.15*alive);}
  }
  // A leg from its hip to a foot at p: how it bends: its heel always goes backwards.
  function leg(h,p,out){const v=add(p,h,-1),l=min(hypot(...v),(SHANK+TARS)*.985),e=unit(v),a=(SHANK*SHANK-TARS*TARS+l*l)/(2*l),r=sqrt(max(0,SHANK*SHANK-a*a)),b=unit(add([out*.18,-.12,-1],e,-dot([out*.18,-.12,-1],e)));return {heel:add(add(h,e,a),b,r),foot:add(h,e,l)};}
  // Its foot in the air: s: 1 the left one, -1 the right one.
  function airFoot(s,legs,hold){const b=hold*(1-legs),mid=k=>{const v=mix3(mix3(FEET.up[k],FEET.hold[k],b),FEET.out[k],legs);v[0]*=s;return v;};return {p:mid('p'),n:mid('n'),f:mid('f')};}
  function pose(q,out=new Float32Array(N*16)){
    q={...REST,...q};const M=new Array(N),set=(n,m,bend=0,twist=0,tip=0,swing=0)=>{const i=B[n];M[i]=m;const k=i*16,o=REST.of?mul(m,REST.of[i]):m;for(let j=0;j<12;j++)out[k+j]=o[j];out[k+12]=bend;out[k+13]=twist;out[k+14]=tip;out[k+15]=swing;};
    const [,,d,u]=stroke(q.phase);set('body',at(0,0,0));
    // The neck: each link takes its part of the look; what is left is the head's. (puff: how far the feathers of its throat stand off.)
    {let m=put(at(...NBASE),lead(NECKUP[0]));const [y,p,r=0]=q.look,PART=[.16,.22,.22,.16];let s=0;for(let i=0;i<NECK;i++){if(i)m=put(m,at(0,0,LINK),lead(NECKUP[i]));m=put(m,fore(-y*PART[i]),lead(p*PART[i]+.02*q.A*(d-u)),up(r*PART[i]*.6));s+=PART[i];set('neck'+i,m,0,0,0,q.puff);}
      m=put(m,at(0,0,LINK),fore(-y*(1-s)),lead(HEADUP+p*(1-s)),up(r*.6));set('head',m,0,0,0,q.puff);set('jaw',put(m,at(0,-.010,.074),lead(-.50*q.jaw)));}
    {const m=put(at(...TAIL),lead(.03+q.tailUp),up(q.tailTurn));set('tail',m);for(let i=0;i<R;i++){const v=(i-(R-1)/2)/((R-1)/2);set('r'+i,put(m,at(v*mix(.016,.024,q.tail),.004*(1-abs(v))-.0012*(i%2),0),fore(-PI/2+v*mix(.035,.80,q.tail)),lead((v<0?1:-1)*mix(.02,.06,q.tail))),.015-.03*abs(v),0,.5);}}
    for(const s of [1,-1]){
      const n=s>0?'L':'R',h=[HIP[0]*s,HIP[1],HIP[2]],t=q.feet?q.feet[s>0?0:1]:airFoot(s,q.legs,q.hold);
      const L=leg(h,t.p,s),n1=unit(t.n),f1=unit(add(t.f,n1,-dot(t.f,n1))),Z=v=>{const z=unit(v),x=unit(cross([0,1,.02],z));return [x,cross(z,x),z];},bone=(a,b)=>{const [x,y,z]=Z(add(a,b,-1));return frame(x,y,z,a);};/* (they run along -z) */
      set('shank'+n,bone(h,L.heel));set('tars'+n,bone(L.heel,L.foot));const g=q.grip,J=frame(cross(n1,f1),n1,f1,L.foot);set('foot'+n,J);
      set('tf'+n,put(J,lead(-.30*g+.10)));set('tg'+n,put(J,lead(-.30*g+.10),at(0,0,.034),lead(-1.15*g+.12)));set('bf'+n,put(J,lead(.35*g-.10)));set('bg'+n,put(J,lead(.35*g-.10),at(0,0,-.028),lead(1.05*g-.10)));}
    wing(q,1,set);wing(q,-1,set);
    // (A feather that is gone is drawn as a point.)
    if(q.torn){const m=q.torn>0?'L':'R';for(const n of abs(q.torn)>.9?[...GONE(m),...MORE(m)]:GONE(m)){const k=B[n]*16;for(const j of [0,1,2,4,5,6,8,9,10])out[k+j]=0;}}out.M=M;return out;
  }
  // What hangs on the bones of its trunk is told as it lies when it glides: from there each bone takes it along.
  const skin=n=>/^(body|neck|tail$|arm|fore|hand)/.test(n);{const m=pose({}).M;REST.of=m.map((q,i)=>skin(names[i])?back(q):at(0,0,0));REST.at=m;}

  // ==================== its points ====================
  // One point: [x, y, z][normal][bone, the other bone, how much of that, how long its feather is][u along, v across, what, a number of its own][colour from above, how blue it shines][colour from below, how open it lies][its root, 1: it turns with the shut wing | 2: it stands off as its throat puffs up].
  const COLS=26,DOWNY=0,QUILL=1,HORN=2,EYE=3,BRONZE=5,SCALE=6,CLOTH=7,SKIN=8;
  // Its colours, in daylight. Nothing on it is quite black.
  const COAL=[.021,.021,.027],INK=[.014,.014,.019],ASH=[.150,.146,.150],WORN=[.070,.056,.046],SOOT=[.040,.038,.042],BEAK=[.034,.032,.034],LEG=[.036,.033,.034],SILVER=[.60,.60,.50],GOLD=[.46,.31,.14],RED=[.36,.055,.035];
  const tint=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
  function make(){
    const D=[],id=[];let seed=5150;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
    const point=(p,n,bone,how,top,low,blue=0,open=1,root=[0,0,0,0])=>{D.push(...p,...n,...bone,...how,...top,blue,...low,open,...root);return D.length/COLS-1;},tri=(m,a,b,c)=>m>0?id.push(a,b,c):id.push(a,c,b);
    // A long feather, from its quill along x; +z its front edge. k: {len, wide, ahead: how much of it lies before the shaft, slot: from there on it is narrow (0..1, 1: nowhere), slim: how narrow, tip: how round it ends, from, y, n: steps}.
    function quill(m,bone,k,top,low,blue,open=1){
      const n=k.n||9,s=rnd(),b0=D.length/COLS,L=k.own||k.len,t=k.tip||.13;
      for(let i=0;i<=n;i++){const u=i/n,g=u>1-t?sqrt(max(0,1-((u-1+t)/t)**2)):1,o=mix(1,k.slim||1,ease((k.slot??1)-.10,(k.slot??1)+.12,u)),r=min(1,.30+u*5),w=k.wide*r*g*o,x=(k.from||0)+u*k.len;
        for(const v of [1,0,-1]){const z=v>0?w*k.ahead:v<0?-w*(1-k.ahead):0,h=(k.y||0)-.12*abs(z)*abs(v)+.0010*(1-abs(v));point([x*m,h,z],unit([0,1,v*.34]),[B[bone],B[bone],0,L],[u,v,QUILL,s],top,low,blue,open);}
        if(i)for(let j=0;j<2;j++){const a=b0+(i-1)*3+j,b=a+3;tri(m,a,b,a+1);tri(m,a+1,b,b+1);}}
    }
    // A small feather that lies on its skin: at p, its tip towards d, n: the way out, lift: how far its tip stands off.
    function flake(p,d,n,len,w,bone,top,low,{lift=.10,slim=.55,open=1,blue=.5,wingy=0}={}){
      n=unit(n);d=unit(add(d,n,-dot(d,n)));const x=cross(n,d),s=rnd(),b0=D.length/COLS,root=[...p,wingy];
      for(const [u,k] of [[0,.45],[.5,1],[.84,slim+.12],[1,0]]){const h=.0012+len*lift*u*u,c=add(add(p,d,u*len),n,h);if(k===0){point(c,n,bone,[u,0,DOWNY,s],top,low,blue,open,root);continue;}for(const v of [-1,1])point(add(add(c,x,v*w*k),n,-.12*w*k),unit(add(n,x,v*.42)),bone,[u,v,DOWNY,s],top,low,blue,open,root);}
      for(const t of [[0,1,2],[1,3,2],[2,3,4],[3,5,4],[4,5,6]])tri(1,...t.map(i=>b0+i));
    }
    // Rings of points one after the other, joined: rows of [place, normal, bone], closed.
    function loft(rows,how,m=1,shut=true){const n=rows[0].length,b0=D.length/COLS;rows.forEach((r,j)=>r.forEach((q,i)=>{const h=how(j,i,q);point(q[0],q[1],q[2],h.how||[j/(rows.length-1),i/n*2-1,h.what||0,.5],h.top,h.low||h.top,h.blue||0,h.open??1);}));
      for(let j=1;j<rows.length;j++)for(let i=0;i<(shut?n:n-1);i++){const a=b0+(j-1)*n+i,b=b0+(j-1)*n+(i+1)%n;tri(m,a,a+n,b);tri(m,b,a+n,b+n);}}
    const along=(l,x)=>{let i=0;const d=l[0][0]>l[1][0]?-1:1;while(i<l.length-2&&d*l[i+1][0]<d*x)i++;const a=l[max(0,i-1)],b=l[i],c=l[i+1],e=l[min(l.length-1,i+2)],k=cl((x-b[0])/(c[0]-b[0]));return b.map((v,j)=>{const t0=(c[j]-a[j])/2,t1=(e[j]-v)/2;return j?v+k*(t0+k*(3*(c[j]-v)-2*t0-t1+k*(2*(v-c[j])+t0+t1))):x;});};
    const still=n=>[B[n],B[n],0,1],pair=(a,b,k)=>[B[a],B[b],k,1],shade=(c,a=.80,b=1.22)=>{const k=A(a,b);return c.map(v=>v*k);};

    // ---------- the trunk ----------
    // [z, half as wide, up, down from its middle, how high that is]
    const TRUNK=[[.290,.050,.052,.056,.046],[.240,.080,.074,.090,.030],[.175,.105,.088,.120,.014],[.085,.118,.093,.130,.006],[-.02,.112,.087,.116,.004],[-.11,.091,.074,.092,.008],[-.19,.064,.054,.066,.014],[-.255,.040,.034,.044,.020],[-.310,.020,.015,.024,.024]];
    const on=(z,t,o=0)=>{const [,w,u,d,y]=along(TRUNK,z);return [sin(t)*(w+o),y+cos(t)*((cos(t)>0?u:d)+o),z];},out=(z,t)=>{const a=on(z,t-.02),b=on(z,t+.02),c=on(z-.006,t),d=on(z+.006,t);return unit(cross(add(d,c,-1),add(b,a,-1)));};
    // Black; ash grey runs down from its nape over the shoulders; its belly is dull, brown where it has worn.
    const coat=(z,t)=>{const a=abs(t),n=ease(.10,.26,z)*ease(1.9,.7,a),low=ease(1.7,2.6,a);return tint(tint(COAL,ASH,.80*n),WORN,.34*low);};
    {const rows=[];for(let j=0;j<=22;j++){const z=mix(.290,-.310,j/22),r=[];for(let i=0;i<18;i++){const t=i/18*2*PI;r.push([on(z,t,-.004),out(z,t),still('body'),z,t]);}rows.push(r);}loft(rows,()=>({top:INK,what:SKIN,open:.6}),-1);}
    for(let z=.282,j=0;z>-.300;z-=.0150,j++){const [,w,u,d]=along(TRUNK,z),n=round(2*PI*(w+(u+d)/2)/2/.0185);for(let i=0;i<n;i++){let t=(i+(j%2)/2)/n*2*PI+A(-.05,.05);if(t>PI)t-=2*PI;const far=abs(t)>1.9,c=shade(coat(z,t)),l=(far?.062:.048)*A(.88,1.18),o=out(z,t);
      flake(on(z+.006,t),[sin(t)*.10+A(-.06,.06),-.05,-1],o,l,.0142*A(.88,1.12),still('body'),c,c,{lift:(far?.12:.07)*A(.6,1.5),slim:.72,blue:far?.25:.7,open:mix(1,.62,ease(1.2,2.3,abs(t)))});}}
    // The feathers of its shoulders, over the root of the wing: on the shut wing one sees them most.
    for(const m of [1,-1])for(let j=0;j<6;j++)for(let i=0;i<9;i++){const z=mix(.200,-.110,i/8)+A(-.006,.006),t=(.46+.155*j)*m,p=on(z,t,.004+.0045*j),c=shade(tint(COAL,ASH,.42*ease(.05,.2,z)*ease(4,1,j)));flake(p,[m*(.20-.12*i/8),-.03-.02*j,-1],add(out(z,t),[0,.4,0]),.088+.006*i,.0235,pair('body',m>0?'armL':'armR',j*.07),c,c,{lift:.045,slim:.80,blue:.95});}
    // Under the tail and over it.
    for(const s of [1,-1])for(let j=0;j<4;j++)for(let i=0;i<7;i++){const v=i/6*2-1,c=shade(s>0?COAL:tint(COAL,WORN,.4));flake([v*(.020+.006*j),.024+s*(.014+.004*(1-v*v)),-.225-.024*j],[v*.35,-.02*s,-1],[v*.2,s,0],.115-.010*j,.0175,still('tail'),c,c,{lift:.03,blue:s>0?.8:.2,open:s>0?1:.75});}

    // ---------- the neck ----------
    const NR=[.073,.066,.060,.056,.054],Nm=REST.at,nat=u=>{const i=min(NECK-1,floor(u)),k=u-i,m=Nm[B['neck'+i]],n=i<NECK-1?Nm[B['neck'+(i+1)]]:null,p=spot(m,[0,0,LINK*k]);return {p,m,r:mix(NR[i],NR[i+1],k),bone:n&&k>.5?pair('neck'+i,'neck'+(i+1),(k-.5)):i&&k<.5?pair('neck'+i,'neck'+(i-1),.5-k):still('neck'+i)};};
    const nskin=(u,t)=>{const q=nat(u),e=way(q.m,[sin(t),cos(t),0]);return [add(q.p,e,q.r),e,q.bone,q.m];},nape=(u,t)=>tint(COAL,ASH,.88*ease(2.0,.95,abs(t))*(1-.35*ease(3.0,4,u)));
    {const rows=[];for(let j=0;j<=16;j++){const r=[];for(let i=0;i<14;i++){const t=i/14*2*PI,q=nskin(min(3.999,j/16*4),t);r.push([add(q[0],q[1],-.005),q[1],q[2]]);}rows.push(r);}loft(rows,()=>({top:INK,what:SKIN}),1);}
    // Behind short and thick; before, on its throat, long, narrow, shaggy.
    for(let u=3.98,j=0;u>-.35;u-=.34,j++){const n=round(mix(20,24,1-u/4));for(let i=0;i<n;i++){let t=(i+(j%2)/2)/n*2*PI+A(-.06,.06);if(t>PI)t-=2*PI;const [p,e,b,m]=nskin(max(.001,u),t),low=ease(1.7,2.5,abs(t)),c=shade(nape(u,t)),d=way(m,[A(-.10,.10),0,-1]);flake(add(p,d,u<0?-u*LINK:0),d,e,mix(.040,.066,low)*A(.88,1.15),mix(.0130,.0078,low),b,c,c,{lift:mix(.12,.24,low)*A(.7,1.3),slim:mix(.6,.26,low),blue:low>.5?1:.35,wingy:low>.3?2:0});}}

    // ---------- the head ----------
    const SKULL=[[-.056,.038,.038,.042,0],[-.024,.0490,.0480,.0490,.003],[.018,.0505,.0505,.0475,.007],[.052,.0440,.0420,.0415,.006],[.082,.0320,.0310,.0335,.000],[.104,.0220,.0235,.0265,-.004]],H=still('head');
    const hon=(z,t,l=SKULL,o=0)=>{const [,w,u,d,y]=along(l,z);return [sin(t)*(w+o),y+cos(t)*((cos(t)>0?u:d)+o),z];},hn=(z,t,l)=>{const a=hon(z,t-.02,l),b=hon(z,t+.02,l),c=hon(z-.002,t,l),d=hon(z+.002,t,l);return unit(cross(add(d,c,-1),add(b,a,-1)));};
    const shell=(l,n,bone,how,k=16)=>{const rows=[],a=l[0][0],b=l[l.length-1][0];for(let j=0;j<=n;j++){const z=mix(a,b,j/n),r=[];for(let i=0;i<k;i++){const t=i/k*2*PI;r.push([hon(z,t,l),hn(z,t,l),bone,z,t>PI?t-2*PI:t]);}rows.push(r);}loft(rows,how,1);};
    const EY=[.0415,.0150,.050],AX=unit([.90,.10,.40]),ring=(z,t)=>{const p=hon(z,t);return hypot(abs(p[0])-EY[0],p[1]-EY[1],p[2]-EY[2]);};
    shell(SKULL,14,H,(j,i,q)=>{const f=ease(.021,.015,ring(q[3],q[4]));return {top:tint(INK,SOOT,f),what:f>.5?SCALE:SKIN};},22);
    for(let z=.086,j=0;z>-.062;z-=.0098,j++){const n=24;for(let i=0;i<n;i++){let t=(i+(j%2)/2)/n*2*PI+A(-.05,.05);if(t>PI)t-=2*PI;if(ring(z,t)<.0185)continue;const c=shade(tint(COAL,ASH,.62*ease(.030,-.03,z)*ease(1.7,1.0,abs(t)))),low=ease(1.8,2.5,abs(t))*ease(.08,.0,z);flake(hon(z,t),[0,0,-1],hn(z,t),mix(.0255,.040,low)*A(.88,1.15),mix(.0082,.0062,low),H,c,c,{lift:mix(.10,.22,low)*A(.7,1.4),slim:.45,blue:.9,wingy:low>.3?2:0});}}
    // The hard edge over each eye: it always looks as if it were counting.
    for(const m of [1,-1])for(let i=0;i<9;i++){const u=i/8;flake([m*(.0455-.013*u*u),.0315-.004*u-.006*(1-u)**2,mix(.024,.078,u)],[m*(-.05),-.02,-1],[m*.75,.66,.1],.030,.0072,H,INK,INK,{lift:.06,slim:.7,blue:.8});}
    // The eyes. (u: how far from the middle of the iris, v: how high.)
    for(const m of [1,-1]){const c=[m*(EY[0]-.0062),EY[1],EY[2]-.002],ax=[m*AX[0],AX[1],AX[2]],x=unit(cross([0,1,0],ax)),y=cross(ax,x),b0=D.length/COLS,r=.0150;for(let j=0;j<=9;j++)for(let i=0;i<16;i++){const a=j/9*1.75,t=i/16*2*PI,n=add(add(ax.map(v=>v*cos(a)),x,sin(a)*cos(t)),y,sin(a)*sin(t));point(add(c,n,r),n,H,[a,sin(a)*sin(t),EYE,m>0?.2:.7],SILVER,SILVER,0,1);}
      for(let j=1;j<=9;j++)for(let i=0;i<16;i++){const a=b0+(j-1)*16+i,b=b0+(j-1)*16+(i+1)%16;id.push(a,a+16,b,b,a+16,b+16);}}
    // The beak: heavy, its back arched, its tip a small hook; at its root stiff bristles that lie forward.
    const UPPER=[[.076,.0225,.0255,.007,.002],[.100,.0212,.0272,.006,.001],[.126,.0182,.0262,.005,.000],[.150,.0142,.0222,.004,-.002],[.170,.0102,.0165,.004,-.004],[.186,.0062,.0100,.006,-.008],[.195,.0026,.0042,.007,-.0135],[.198,.0008,.0010,.004,-.020]],LOWER=[[.002,.0200,.001,.0195,0],[.028,.0184,.001,.0192,.000],[.060,.0140,.001,.0152,.000],[.086,.0092,.001,.0100,.001],[.106,.0044,.001,.0046,.002],[.113,.0010,.001,.0012,.003]];
    shell(UPPER,26,H,(j,i,q)=>({top:tint(BEAK,SOOT,.5*ease(.172,.2,q[3])),what:HORN,how:[(q[3]-.078)*9,q[4]/PI,HORN,.3]}),18);
    shell(LOWER,14,still('jaw'),(j,i,q)=>({top:BEAK,what:HORN,how:[q[3]*9,q[4]/PI,HORN,.6]}));
    for(const m of [1,-1])for(let i=0;i<13;i++){const t=m*A(.15,1.75),z=A(.074,.094);flake(hon(z,t,UPPER,.0015),[m*.05,-.10,1],hn(z,t,UPPER),A(.026,.046),.0026,H,INK,INK,{lift:.05,slim:.5,blue:.2});}

    // ---------- the wings ----------
    // The arm's own shape: from its front edge back: x along the wing, as it lies when it glides.
    const L=REST.at,E0=spot(L[B.armL],[ARM,0,0]),X0=spot(L[B.foreL],[FORE,0,0]),H0=spot(L[B.handL],[HAND,0,0]),bone=x=>{const l=[SHO,E0,X0,H0];let i=0;while(i<2&&l[i+1][0]<x)i++;const k=(x-l[i][0])/(l[i+1][0]-l[i][0]);return add(l[i],add(l[i+1],l[i],-1),k);};
    const FRONT=[[.04,.165],[.10,.186],[.17,.190],[.26,.186],[X0[0]-.09,X0[2]+.034],[X0[0],X0[2]+.030],[mix(X0[0],H0[0],.5),mix(X0[2],H0[2],.5)+.024],[H0[0]+.015,H0[2]+.006]],REAR=[[.04,.075],[.14,.082],[.28,.074],[X0[0]-.08,.064],[X0[0],.054],[H0[0]+.015,.020]],THICK=[[.04,.042],[.14,.036],[.28,.026],[X0[0],.019],[mix(X0[0],H0[0],.5),.013],[H0[0]+.015,.004]];
    const foil=(x,c,s)=>{const b=bone(x),z0=along(FRONT,x)[1],z1=b[2]-along(REAR,x)[1],t=along(THICK,x)[1],y=s>0?t*1.55*sqrt(c)*(1-c)**.8*1.25:-t*.62*sqrt(c)*(1-c)**.8+.10*t*c;return [x,b[1]+y+t*.10,mix(z0,z1,c)];},fn=(x,c,s)=>{const a=foil(x-.004,c,s),b=foil(x+.004,c,s),p=foil(x,max(0,c-.02),s),q=foil(x,min(1,c+.02),s),n=unit(cross(add(p,q,-1),add(b,a,-1)));return s>0===n[1]>0?n:n.map(v=>-v);};
    const wb=(x,m)=>{const s=m>0?'L':'R',e=E0[0],w=X0[0];return x<.13?pair('body','arm'+s,ease(.045,.12,x)):x<(e+w)/2?pair('arm'+s,'fore'+s,ease(e-.022,e+.022,x)):pair('fore'+s,'hand'+s,ease(w-.018,w+.016,x));},M=(p,m)=>[p[0]*m,p[1],p[2]];
    for(const m of [1,-1]){const s=m>0?'L':'R';
      {const rows=[],C=[0,.05,.14,.28,.46,.70,1],l=[...C.slice(1).reverse().map(c=>[c,1]),...C.map(c=>[c,-1])];for(let j=0;j<=24;j++){const x=mix(.05,H0[0]+.012,j/24);rows.push(l.map(([c,f])=>[M(add(foil(x,c,f),fn(x,c,f),-.0022),m),M(fn(x,max(.02,c),f),m),wb(x,m),f,c]));}
        loft(rows,(j,i,q)=>({top:INK,what:SKIN,open:q[3]>0?1:.6}),m,false);}
      // The small feathers, in rows; above they shine, below they are dull.
      for(const f of [1,-1])[.02,.12,.24,.38,.53,.69,.86].forEach((c,r)=>{const l=mix(.040,.080,r/6),w=mix(.0125,.0215,r/6),n=round((H0[0]-.06)/(w*1.30));for(let i=0;i<n;i++){const x=.062+(i+(r%2)/2)/n*(H0[0]-.055),o=ease(X0[0]-.10,H0[0],x);if(x>H0[0]+.008)continue;
        const k=shade(f>0?tint(COAL,WORN,.22*rnd()*rnd()):tint(COAL,SOOT,.7),.78,1.28);flake(M(foil(x,c,f),m),[(.08+.70*o)*m,-.02*f,-1],M(fn(x,max(.05,c),f),m),l*A(.9,1.12)*(1-.25*o),w,wb(x,m),k,k,{lift:f>0?.045:.05,slim:.74,blue:f>0?.9:.15,open:f>0?1:.7,wingy:1});}});
      // The long ones, and those that lie over their quills, above and below. (One is short: it is growing anew; one is broken; one has worn brown.)
      for(let i=0;i<P;i++){const k=i/(P-1),len=LONG.p(i)*(m>0&&i===5?.80:1),t=shade(tint(INK,WORN,m<0&&i===3?.55:.06),.9,1.15),b='p'+s+i;quill(m,b,{len,own:LONG.p(i),wide:mix(.072,.058,k),ahead:mix(.36,.26,k),slot:i>3?mix(.60,.40,(i-4)/5):1,slim:.52,tip:i>3?.16:.12,n:12},t,tint(SOOT,INK,.3),.55);
        quill(m,b,{len:len*.40,own:LONG.p(i),from:-.004,wide:.056,ahead:.42,y:.0036,n:6},shade(COAL),SOOT,.95);quill(m,b,{len:len*.34,own:LONG.p(i),from:-.004,wide:.056,ahead:.42,y:-.0040,n:6},SOOT,shade(SOOT),.1,.9);}
      for(let i=0;i<S;i++){const len=LONG.s(i),t=shade(tint(INK,WORN,.10*rnd()),.9,1.2),b='s'+s+i;quill(m,b,{len:len*(i===6&&m<0?.74:1),own:len,wide:.066,ahead:.40,tip:.11,n:9},t,tint(SOOT,INK,.4),.75);
        quill(m,b,{len:len*.52,own:len,from:-.004,wide:.061,ahead:.45,y:.0040,n:7},shade(COAL),SOOT,1);quill(m,b,{len:len*.44,own:len,from:-.004,wide:.060,ahead:.45,y:-.0036,n:5},SOOT,shade(SOOT),.1,.8);}
      for(let i=0;i<T;i++){const len=LONG.t(i),b='t'+s+i;quill(m,b,{len,wide:.072,ahead:.46,tip:.16,n:8},shade(COAL),SOOT,.95);quill(m,b,{len:len*.62,own:len,wide:.066,ahead:.46,y:.0040,tip:.2,n:6},shade(COAL),SOOT,1);}
      // The thumb.
      for(let i=0;i<3;i++)flake(M([X0[0]+.014+.016*i,X0[1]+.012-.002*i,X0[2]+.024-.004*i],m),[m,.02,-.28-.05*i],[0,1,.25],.098-.016*i,.0110,still('hand'+s),INK,INK,{lift:.02,blue:.6});}

    // ---------- the tail, the legs ----------
    for(let i=0;i<R;i++){const v=(i-(R-1)/2)/((R-1)/2);quill(1,'r'+i,{len:LONG.r(i)*(i===8?.86:1),own:LONG.r(i),wide:.056,ahead:v<0?.62:.38,n:9,tip:.10,y:.0012*(1-abs(v))*(i%2?1:-1)},shade(tint(INK,WORN,.12*rnd()),.9,1.2),SOOT,.75);}
    for(const s of [1,-1]){const n=s>0?'L':'R',tube=(b,l,what,col,k=8)=>{const rows=l.map(([z,r,ry])=>Array.from({length:k},(_,i)=>{const t=i/k*2*PI,e=[sin(t),cos(t),0];return [[e[0]*r,e[1]*(ry||r),-z],e,still(b)];}));loft(rows,()=>({top:col,what}),-1);};
      // Its trousers; scales, claws.
      const SH=[[-.03,.030,.038],[.015,.036,.044],[.055,.030,.034],[.090,.019,.021],[.116,.0105],[.128,.0085],[.133,.006]];tube('shank'+n,SH,SKIN,INK);
      for(let z=-.018,j=0;z<.108;z+=.0140,j++){const r=along(SH.map(q=>q.slice(0,2)),z)[1],k=max(7,round(2*PI*r/.0165));for(let i=0;i<k;i++){const t=(i+j%2/2)/k*2*PI,e=[sin(t),cos(t),0],c=shade(tint(COAL,WORN,.25));flake([e[0]*r,e[1]*r*1.12,-z],[e[0]*.1,e[1]*.1-.06,-1],e,.042,.0100,still('shank'+n),c,c,{lift:.13,slim:.6,open:.75,blue:.2});}}
      tube('tars'+n,[[-.006,.0070],[0,.0098,.0105],[.010,.0082],[.050,.0070,.0076],[.100,.0074,.0082],[.120,.0100,.0098],[.126,.006]],SCALE,LEG,9);
      // Toes: three before, one behind: each in two pieces, the claw on the second.
      for(const [a,l,front] of [[0,.074,1],[.42,.058,1],[-.42,.060,1],[PI,.052,0]]){const J=front?.034:.028,rows=[],d=[sin(a),0,cos(a)],w=front?'tf':'bf',g=front?'tg':'bg';for(const [u,r] of [[-.06,.0074],[.10,.0078],[.28,.0066],[.42,.0080],[.50,.0066],[.66,.0056],[.78,.0068],[.86,.0052],[.93,.0040],[1.0,.0028],[1.12,.0014],[1.22,.0003]]){
          const claw=ease(.88,1.22,u),q=[d[0]*u*l,.0072-.0220*claw*claw-.0030*ease(.8,1,u),d[2]*u*l],x=[d[2],0,-d[0]],two=abs(q[2])>J;if(two)q[2]-=front?J:-J;rows.push(Array.from({length:7},(_,i)=>{const t=i/7*2*PI,e=add(x.map(v=>v*cos(t)),[0,1,0],sin(t));return [add(q,e,r),e,still((two?g:w)+n),u];}));}
        // (The two pieces meet at the joint; what lies on it belongs to the first.)
        loft(rows,(j,i,q)=>({top:q[3]>.88?INK:LEG,what:q[3]>.88?HORN:SCALE}),1);}
      // The ring on its left foot, worn thin, and what is left of a red thread.
      if(s>0){const l=[];for(const [z,r] of [[.058,.0085],[.060,.0112],[.074,.0114],[.076,.0085]])l.push(Array.from({length:12},(_,i)=>{const t=i/12*2*PI,e=[sin(t),cos(t),0];return [[e[0]*r,e[1]*r,-z],e,still('tars'+n)];}));loft(l,()=>({top:GOLD,what:BRONZE}),-1);
        const rows=[];for(let j=0;j<=6;j++){const u=j/6;rows.push([-1,1].map(v=>[[.010+.002*v+.010*u,-.004*u+.0035*v,-.067-.046*u],[1,0,0],still('tars'+n)]));}loft(rows,(j)=>({top:RED,what:CLOTH,how:[j/6,0,CLOTH,.4]}),1,false);}}
    return {n:D.length/COLS,data:new Float32Array(D),index:new Uint32Array(id)};
  }
  // Where a thing lies that it carries: between its feet, or in its beak (its own metres).
  const inFeet=()=>[0,-.318,-.050],inBeak=out=>{const m=out.M[B.head];return spot(m,[0,-.012,.176]);};
  return {COLS,BONES:N,B,names,SPAN:2.1,DOWN,stroke,make,pose,leg,airFoot,inFeet,inBeak,spot,way,mul,frame,along3,unit,cross,add,dot,mix3,REST,FEET,HIP,SHANK,TARS,KINDS:{DOWNY,QUILL,HORN,EYE,BRONZE,SCALE,CLOTH,SKIN}};
})();
if(typeof module!=='undefined')module.exports={thiefShape};
