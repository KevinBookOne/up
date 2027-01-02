'use strict';
// How the man-eating flower looks (flower.js): the jug, the lash trap and the bloom, chosen by the owner from docs/concepts/flower.
// Each head is worked out once in four poses, corner by corner the same (shut, half open, open, at you), in its own frame; the graphics card
// goes between them and puts the head where it is; the stem bends along points it is given; the foot stands still. Every face is flat.
// flowerShape(look): head and stem; flowerMouth(look): the mouth from within, open and shut; flowerFoot(q, ground): the foot (all pure,
// Node-tested); flowerFrame(q): where the head is and the way of the stem; flowerArt(scene, level, list): the meshes.
const flowerParts=(()=>{
  const V=THREE.Vector3,{sin,cos,PI,min,max,abs,floor,sqrt,hypot,atan2,atan}=Math,Y=new V(0,1,0),D=PI/180;
  const v3=(x,y,z)=>new V(x,y,z),to=(a,b,k)=>a.clone().lerp(b,k),lerp=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),dim=(c,k)=>c.map(v=>v*k);
  const DARK=[.05,.015,.025],BLACK=[.012,.004,.006],TOOTH=[.95,.9,.72],WET=[.8,.15,0],SLIME=[.62,.68,.26];
  // A frame: o its root, f where it faces, u up, s to the right as you look at it.
  const frame=(o,f,up=Y)=>{f=f.clone().normalize();const s=up.clone().cross(f).normalize();return {o:o.clone(),f,s,u:f.clone().cross(s)};};
  const pt=(H,x,y,z)=>H.o.clone().addScaledVector(H.s,x).addScaledVector(H.u,y).addScaledVector(H.f,z);
  const axes=d=>{const x=d.clone().cross(abs(d.y)<.9?Y:v3(1,0,0)).normalize();return [x,d.clone().cross(x).normalize()];};

  // ---------- the pieces: a pen that writes triangles down ----------
  // how: x: shine, y: how coarse its grain is, z: glow. Each corner also has: part (0 head, 1 the bloom's sleeping scales, 2 stem, 3 foot) and how
  // it sways: how far (m) and when: pen.sway(point) -> [far, when].
  function pen(seed){
    const pos=[],tin=[],how=[],more=[],rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd(),M0=[0,.3,0];
    const P={pos,tin,how,more,rnd,R,part:0,sway:null,tone:(c,k=.2)=>{const b=1-k/2+rnd()*k;return c.map(v=>v*b);}};
    const tri=P.tri=(a,b,c,col,h=M0)=>{for(const q of [a,b,c]){pos.push(q.x,q.y,q.z);tin.push(col[0],col[1],col[2]);how.push(h[0],h[1],h[2]);const w=P.sway?P.sway(q):[0,0];more.push(P.part,w[0],w[1]);}};
    const quad=P.quad=(a,b,c,d,col,h)=>{tri(a,b,c,col,h);tri(a,c,d,col,h);};
    // The way out at the angle a round H: 0 up, 90 degrees to the right.
    P.out=(H,a)=>H.u.clone().multiplyScalar(cos(a)).addScaledVector(H.s,sin(a));
    P.sheet=(f,NU,NV,col,h)=>{const Q=[];for(let i=0;i<=NU;i++){Q.push([]);for(let j=0;j<=NV;j++)Q[i].push(f(i/NU,j/NV));}
      for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)quad(Q[i][j],Q[i][j+1],Q[i+1][j+1],Q[i+1][j],typeof col==='function'?col((i+.5)/NU,(j+.5)/NV,i,j):col,h);return Q;};
    const ring=P.ring=(o,x,y,r,n)=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI;return o.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,r*sin(a));});
    const band=P.band=(A,B,col,h)=>{for(let i=0;i<A.length;i++){const j=(i+1)%A.length;quad(A[i],A[j],B[j],B[i],typeof col==='function'?col(i):col,h);}},cap=(A,o,col,h)=>{for(let i=0;i<A.length;i++)tri(A[i],A[(i+1)%A.length],o,col,h);};
    // A tooth or thorn: from a to b, r thick, its middle pushed by o. grown: how much of it is out (0..1).
    P.tooth=(a,b,r,col=TOOTH,o=null,n=5,h=[.6,.12,.1],grown=1)=>{b=to(a,b,grown);r*=grown;const d=b.clone().sub(a).normalize(),[x,y]=axes(d),m=to(a,b,.5);if(o)m.addScaledVector(o,grown);const A=ring(a,x,y,r,n),B=ring(m,x,y,r*.68,n);band(A,B,dim(col,.86),h);cap(B,b,col,h);};
    // A tube through the points; rad(t), col(t, i, j).
    P.tube=(pts,rad,col,h,sides=8,n=26)=>{const c=new THREE.CatmullRomCurve3(pts,false,'centripetal');let x=null,A=null;
      for(let i=0;i<=n;i++){const t=i/n,p=c.getPointAt(t),d=c.getTangentAt(t);if(!x)x=axes(d)[0];x.addScaledVector(d,-x.dot(d)).normalize();const B=ring(p,x,d.clone().cross(x),rad(t),sides);if(A)band(A,B,j=>col(t,i,j),h);A=B;}};
    P.lump=(c,s,col,h)=>{const g=pen.ball||(pen.ball=new THREE.IcosahedronGeometry(1,0)),B=g.attributes.position,k=new Map(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,R(0,6),0)),f=i=>{const a=[B.getX(i),B.getY(i),B.getZ(i)],key=a.map(v=>v.toFixed(1)).join();if(!k.has(key))k.set(key,R(.8,1.15));const w=k.get(key);return v3(a[0]*w*s[0],a[1]*w*s[1],a[2]*w*s[2]).applyQuaternion(q).add(c);};for(let i=0;i<B.count;i+=3)tri(f(i),f(i+1),f(i+2),P.tone(col,.22),h);};
    // One petal: from the ring r round H at the angle a, L long; its line turns from t0 to t1 (0: straight ahead, 90 degrees: outwards); w(t): half
    // its width; cap: the widest angle it may take; cup: its edges bend in; rib: its middle stands out; th: how thick.
    P.petal=(H,q)=>{
      const n=q.NU||7,rho=[q.r],zz=[q.z||0],th=[];for(let i=0;i<=n;i++)th.push(q.t0+(q.t1-q.t0)*i/n);
      for(let i=1;i<=n;i++){const m=(th[i]+th[i-1])/2;rho.push(rho[i-1]+sin(m)*q.L/n);zz.push(zz[i-1]+cos(m)*q.L/n);}
      const at=(t,v,off=0)=>{const x=min(n-1e-6,max(0,t*n)),i=floor(x),k=x-i,r=lerp(rho[i],rho[i+1],k),z=lerp(zz[i],zz[i+1],k),T=lerp(th[i],th[i+1],k),W=q.w(t),d=P.out(H,q.a+v*min(W/max(abs(r),.03),q.cap||9)),o=(q.cup||0)*v*v*W-(q.rib||0)*(1-abs(v))*W+off;return H.o.clone().addScaledVector(d,r-cos(T)*o).addScaledVector(H.f,z+sin(T)*o);};
      const N=4,A=P.sheet((u,v)=>at(u,v*2-1,0),n,N,q.inn,q.hi||WET),B=P.sheet((u,v)=>at(u,v*2-1,-(q.th||.02)),n,N,q.out,[.25,.25,0]);
      for(const j of [0,N])for(let i=0;i<n;i++)quad(A[i][j],A[i+1][j],B[i+1][j],B[i][j],typeof q.out==='function'?q.out((i+.5)/n,j/N,i,j):q.out,[.25,.25,0]);
    };
    // A throat going back from z before H: folds of wet flesh, each narrower and darker, down to black. r: how wide, d: how deep, s(a): its outline
    // (1: round). Back: where a tooth stands in it, at (depth 0 to 1, angle). fence: a ring of teeth in it.
    P.throat=(H,r,z,d,col,s,n=7,m=20)=>{
      const Q=(t,a,k=1)=>pt(H,0,0,z-d*t).addScaledVector(P.out(H,a),r*(1-.72*t)*s(a)*k),dark=t=>mix(col,BLACK,min(1,t*1.12)**.6);
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=j/m*2*PI,b=(j+1)/m*2*PI,t=i/n,u=(i+.45)/n,w=(i+1)/n;quad(Q(t,a),Q(t,b),Q(u,b,.84),Q(u,a,.84),dim(dark(t),j%2?1:.9),[.45*(1-t),.15,0]);quad(Q(u,a,.84),Q(u,b,.84),Q(w,b),Q(w,a),dim(dark(w),.45),[0,.15,0]);}
      for(let j=0;j<m;j++)tri(Q(1,j/m*2*PI),Q(1,(j+1)/m*2*PI),pt(H,0,0,z-d),BLACK,[0,0,0]);
      return (t,a)=>Q(t,a,.93);
    };
    P.fence=(H,at,t,n,l,r,turn,grown)=>{for(let i=0;i<n;i++){const a=(i+turn)/n*2*PI,b=at(t,a);P.tooth(b,b.clone().addScaledVector(P.out(H,a),-l).addScaledVector(H.f,l*.45),r,dim(TOOTH,1-.8*t),H.f.clone().multiplyScalar(l*.15),4,[.4*(1-t),.1,0],grown);}};
    // Drool: a thread down from p with a drop on it (it swings); a thread from a to b, sagging.
    P.drip=(p,l,r,k,grown)=>{l*=grown;const e=p.clone().addScaledVector(Y,-l);P.sway=q=>[.12*l*min(1,max(0,p.y-q.y)/(l||1)),k*2.1];P.tooth(p,e.clone().addScaledVector(Y,-r*2),r,SLIME,null,4,[.8,0,.05]);P.lump(e,[r*1.7,r*2.8,r*1.7],SLIME,[.8,0,.05]);P.sway=null;};
    P.thread=(a,b,sag,r,col,k)=>{const n=9,l=Array.from({length:n+1},(_,i)=>to(a,b,i/n).addScaledVector(Y,-sag*4*(i/n)*(1-i/n))),d2=a.distanceTo(b);P.sway=q=>[.03*max(0,1-abs(q.distanceTo(a)-q.distanceTo(b))/(d2||1)),k];let A=null;for(let i=0;i<=n;i++){const d=l[min(n,i+1)].clone().sub(l[max(0,i-1)]).normalize(),[x,y]=axes(d),C=ring(l[i],x,y,r*(1.7-1.4*sin(PI*i/n)),4);if(A)band(A,C,col,[.8,0,.08]);A=C;}P.lump(l[5],[r*1.8,r*2.6,r*1.8],col,[.8,0,.08]);P.sway=null;};
    return P;
  }
  // The last angle that brings a petal's line back to the middle: it is shut.
  function shut(r,L,t0){let a=-PI,b=0;for(let k=0;k<30;k++){const m=(a+b)/2;let x=r;for(let i=0;i<20;i++)x+=sin(t0+(m-t0)*(i+.5)/20)*L/20;if(x>.01)b=m;else a=m;}return (a+b)/2;}

  // ---------- where the head is ----------
  // w: the world as one of them sees it: B its foot, T to you, P to the right as you look at it, E your eye. at(x, h, z): from its foot: to the
  // right, up, to you. Each: f(w): its frame's roots, ways and ups asleep, awake and at you; way(w, H, g): its stem, as six points, the same three.
  const upright=(f,T)=>{const h=hypot(f.x,f.z),y=f.y;return h<1e-4?T.clone().multiplyScalar(-Math.sign(y)):v3(-f.x/h*y,h,-f.z/h*y).normalize();};
  function world(B,turn,E,over=1){
    const T=v3(sin(turn),0,cos(turn)),P=Y.clone().cross(T),w={B,T,P,E};
    w.at=(x,h,z)=>B.clone().addScaledVector(P,x).addScaledVector(T,z).addScaledVector(Y,h);
    // From o to the eye, turned x to its right and y up; a point a metres before your eyes, x to the right, y up of them (over: as much nearer).
    w.aside=(o,x,y)=>{const d=E.clone().sub(o).normalize();return d.addScaledVector(P,x).addScaledVector(Y,y).normalize();};
    const n=E.clone().sub(w.at(0,1.75,.5)).normalize(),u=upright(n,T);
    w.near=(a,x,y)=>E.clone().addScaledVector(n,-a*over).addScaledVector(P,x*over).addScaledVector(u,y*over);
    w.up=(f,x=0)=>upright(f,T).addScaledVector(P,x);
    return w;
  }
  const arch=(w,s)=>[w.at(0,-.1,-.2),w.at(-.5*s,.85,-.3),w.at(-.85*s,1.6,.05),w.at(-.6*s,1.95,.6)];
  const Lf=.95,Lb=1.5,RIM=.5,TILT=atan((Lb-Lf)/2/RIM);
  const LOOKS={
    // A jug with a hinged lid: teeth all the way down, and it drools.
    jug:{r:[.11,.07],cols:[[.34,.42,.12],[.6,.3,.12]],leaf:[.36,.5,.15],leaves:8,
      f(w){
        const lean=N=>N.clone().multiplyScalar(cos(TILT)).addScaledVector(upright(N,w.T),sin(TILT)),c=w.near(1.45,.16,-.24),J=lean(w.aside(c,-.12,.12)),J1=lean(w.aside(w.at(0,1.65,.5),-.14,.3));
        return {o:[w.at(.1,1.75,.25),w.at(0,.62,.1),c.addScaledVector(J,-(Lf+Lb)/2)],f:[v3(0,-.86,0).addScaledVector(w.T,.42).addScaledVector(w.P,.16),J1,J],up:[w.T.clone().negate(),w.up(J1),w.up(J)],side:.9};
      },
      way(w,H,s){const e=z=>pt(H,0,0,z);return [[w.at(0,-.1,-.35),w.at(-.22,.9,-.6),w.at(-.15,1.75,-.45),w.at(.02,2.12,-.02),e(-.09),e(.03)],[w.at(0,-.1,-.45),w.at(-.27,.14,-.52),w.at(-.42,.45,-.5),w.at(-.4,.82,-.42),w.at(-.16,.6,-.2),e(.03)],[...arch(w,s),e(-.27),e(.03)]];},
      head(p,H,at,g){
        const G=[.56,.62,.17],S=[.5,.1,.08],RED=[.72,.1,.07],CR=[.95,.72,.35],{sheet,quad,tooth,out,tone,rnd}=p;
        const prof=[[0,.05],[.06,.24],[.16,.42],[.3,.54],[.46,.55],[.62,.46],[.76,.38],[.9,.4],[1,RIM]],rr=t=>{for(let i=1;i<prof.length;i++)if(t<=prof[i][0]){const [a,b]=prof[i-1],[c,d]=prof[i];return lerp(b,d,(t-a)/(c-a));}return RIM;};
        const wall=(t,a,m=0)=>H.o.clone().addScaledVector(out(H,a),max(.01,rr(t)-m)).addScaledVector(H.f,t*lerp(Lf,Lb,.5+.5*cos(a))),spots=new Set(Array.from({length:46},()=>floor(rnd()*16)+'/'+floor(rnd()*13)));
        sheet((u,v)=>wall(u,v*2*PI),13,16,(u,v,i,j)=>spots.has(j+'/'+i)?tone(S,.3):tone(mix(G,u<.4?[.42,.52,.13]:[.72,.6,.2],abs(u-.4)),.16),[.5,.2,0]);
        sheet((u,v)=>wall(u,v*2*PI,.03+.05*(floor(u*14+.5)%2)),14,16,(u,v,i)=>dim(mix(BLACK,[.62,.08,.07],max(0,u*1.9-.95)**1.3),i%2?1:.5),[.4,.15,0]);
        for(const a of [PI-.42,PI+.42])sheet((u,v)=>wall(.12+.86*u,a+(v-.5)*.05,-.012-.1*sin(PI*min(1,u*1.05+.05))*(1-abs(v*2-1))),9,2,[.66,.2,.1],[.3,.2,0]);
        // The rim: a fat ribbed lip, hooks on its inside, more of them farther down.
        const n=30,c=to(wall(1,0),wall(1,PI),.5),fr=wall(1,PI).sub(wall(1,0)).normalize(),nr=H.s.clone().cross(fr).normalize();if(nr.dot(H.f)<0)nr.negate();
        const from=a=>{const d=wall(1,a).sub(c),l=d.length();return [d.divideScalar(l),l];},LP=(i,j)=>{const b=j/6*2*PI,[d,l]=from(i/n*2*PI);return c.clone().addScaledVector(d,l+.02+.1*cos(b)).addScaledVector(nr,.085*sin(b)+.02);};
        for(let i=0;i<n;i++)for(let j=0;j<6;j++)quad(LP(i,j),LP(i+1,j),LP(i+1,j+1),LP(i,j+1),i%3?RED:CR,[.9,.12,0]);
        for(let i=0;i<12;i++){const [d,l]=from((i+.5)/12*2*PI),b=c.clone().addScaledVector(d,l-.05).addScaledVector(nr,.05);tooth(b,b.clone().addScaledVector(d,at(-.13,-.13,-.24)).addScaledVector(nr,.13),at(.036,.036,.045),TOOTH,nr.clone().multiplyScalar(.045),5,[.6,.12,.1],g);}
        for(const [t,m,l,q] of [[.9,11,.15,.55],[.78,9,.15,.2]])for(let i=0;i<m;i++){const a=(i+q)/m*2*PI,b=wall(t,a,.05);tooth(b,b.clone().addScaledVector(out(H,a),-l).addScaledVector(H.f,-l*.5),.034,dim(TOOTH,(t-.62)*2.3),null,4,[.2,.1,0],g);}
        // The lid.
        const w=at(-.06,1.72,1.42),h=wall(1,0).addScaledVector(nr,.1),ld=fr.clone().multiplyScalar(cos(w)).addScaledVector(nr,sin(w)),ln=nr.clone().multiplyScalar(cos(w)).addScaledVector(fr,-sin(w)),LL=wall(1,0).distanceTo(wall(1,PI))+.2;
        const lid=(u,v,e=0)=>{const x=v*2-1,q=.63*max(0,1-abs(2*u-1)**2.4)**.5+.05;return h.clone().addScaledVector(ld,u*LL-.05).addScaledVector(H.s,x*q).addScaledVector(ln,.2*(1-x*x*.8)*sin(PI*min(1,u+.04))+e);};
        sheet((u,v)=>lid(u,v,.035),8,8,(u,v,i,j)=>(i*5+j*3)%7===0?tone(S,.2):tone(mix(G,[.75,.3,.12],u*.7),.14),[.45,.2,0]);sheet((u,v)=>lid(u,v),8,8,(u,v,i,j)=>spots.has(i+'/'+j)&&u<.85?[.95,.6,.2]:tone(mix([.4,.03,.05],[.8,.13,.09],u),.1),WET);
        for(const v of [0,1])sheet((u,e)=>lid(u,v,e*.035),8,1,CR,[.3,.1,0]);
        for(let i=0;i<11;i++){const u=.2+.8*sin(i/10*PI)**.8*.93,v=i/10,b=lid(u,.06+.88*v);tooth(b,b.clone().addScaledVector(ln,-.2).addScaledVector(ld,-.05),.04,TOOTH,null,5,[.6,.12,.1],g);}
        for(const [v,l,q] of [[.22,.34,0],[.5,.2,1],[.8,.26,2]])p.drip(lid(.86-.5*abs(v-.5),v).addScaledVector(ln,-.02),l,.016,q,g);
        for(const [i,l,q] of [[13,.2,3],[16.4,.34,4]])p.drip(LP(i,.6),l,.02,q,g);
      }},
    // Two lobes on a hinge, long lashes on both, sticky threads between them.
    lashes:{r:[.12,.085],cols:[[.24,.4,.12],[.42,.55,.18]],leaf:[.3,.52,.16],leaves:9,
      f(w){const c1=w.at(0,1.78,.55),c2=w.near(1.62,0,0),f1=w.aside(c1,.3,.1),f2=w.aside(c2,-.1,0);
        return {o:[w.at(.1,1.2,.55),c1,c2],f:[w.T.clone().multiplyScalar(.8).addScaledVector(Y,-.62).addScaledVector(w.P,.12),f1,f2],up:[Y,w.up(f1,.42),w.up(f2,.3)]};},
      way(w,H,s){const b=pt(H,0,-.05,-.4),e=pt(H,0,0,-.08);return [[w.at(0,-.1,-.2),w.at(-.12,.9,-.42),w.at(-.05,1.75,-.25),w.at(.05,1.86,.12),b.clone().addScaledVector(Y,.1),e],[w.at(0,-.1,-.2),w.at(.22,.6,-.3),w.at(.1,1.2,-.35),w.at(-.02,1.65,-.12),b,e],[...arch(w,s),b,e]];},
      head(p,H,at,g){
        const {sheet,tooth,tone,rnd}=p,W0=.95,WD=at(.95,1.04,1.04),gap=at(1,0,0),pa=at(66,80,72),pb=at(-66,34,14),n=8;
        // (y: along its edge, v: from the hinge out: each lobe a fan, wider than the hinge is long.)
        const half=(sd,y,v,off=0)=>{const q=1-.24*abs(y)**3,f0=y*78*D,w=WD*q*cos(f0);let x=.05*(1-v*gap),z=.2*y*y,ps=pa*D;for(let i=0;i<8;i++){const f=min(1,max(0,v*8-i));if(f<=0)break;ps=(pa+(pb-pa)*(i+f/2)/8)*D;x+=sin(ps)*w/8*f;z+=cos(ps)*w/8*f;}return pt(H,sd*(x-cos(ps)*off),W0*lerp(.4*y,q*sin(f0),v**.8),z+sin(ps)*off);};
        const dots=new Set(Array.from({length:44},()=>floor(rnd()*12)+'/'+floor(rnd()*6+1)));
        for(const sd of [-1,1]){
          sheet((u,v)=>half(sd,u*2-1,v),12,n,(u,v,i,j)=>j===n-1?[.8,.82,.3]:tone(mix([.3,.02,.05],dots.has(i+'/'+j)?[.62,.06,.1]:[.95,.33,.26],min(1,v*1.4)),.12),[.55,.15,0]);
          sheet((u,v)=>half(sd,u*2-1,v,-.05),12,n,(u,v,i)=>tone(mix([.24,.42,.12],[.5,.62,.2],v*.8+(i%2)*.15),.12),[.35,.2,0]);
          sheet((u,e)=>half(sd,u*2-1,1,-.05*e),12,1,[.86,.86,.36],[.4,.1,0]);
          // Lashes: out along the edge, then curling in.
          for(let i=0;i<11;i++){const y=(i+(sd>0?.5:.32))/10.9*1.84-.92,a=half(sd,y,1,-.02),d=a.clone().sub(half(sd,y,.86,-.02)).normalize(),t1=a.clone().addScaledVector(d,.52*(1-.35*y*y)*at(.75,1,1)).addScaledVector(H.f,at(.05,.16,.16)).addScaledVector(H.u,y*.22),t=at(t1,t1,a.clone().addScaledVector(H.s,-sd*.46*(1-.4*y*y)).addScaledVector(H.f,.16).addScaledVector(H.u,-y*.16));
            p.sway=q=>[.03*min(1,q.distanceTo(a)/.5),i+sd];tooth(a.clone().addScaledVector(d,-.02),t,.034,[.9,.88,.45],d.clone().multiplyScalar(.04).addScaledVector(H.f,at(.06,-.05,-.05)),4,[.5,.1,.12]);p.sway=null;}
          for(const [y,v] of [[.46,.5],[-.46,.5],[0,.66]])tooth(half(sd,y,v),half(sd,y,v,.24),.022,[.42,.02,.05],null,4,[.6,.12,.1],g);
        }
        sheet((u,v)=>{const y=u*2-1,a=(v-.5)*PI*1.1;return pt(H,.1*sin(a),y*W0*.42,.2*y*y-.1*cos(a)+.01);},8,4,(u,v,i)=>tone(i%2?[.34,.44,.14]:[.46,.54,.2],.1),[.3,.2,0]);
        for(const [y0,y1,v0,v1,m] of [[.62,.4,.8,.7,.1],[.2,.42,.74,.86,.16],[-.2,-.05,.88,.7,.2],[-.5,-.62,.72,.84,.14]])p.thread(half(-1,y0,v0,.01),half(1,y1,v1,.01),m*at(.2,1,.8),.013,[.95,.72,.42],y0*6);
      }},
    // Rings of petals round rings of teeth; feelers come out of its throat.
    bloom:{r:[.11,.08],cols:[[.24,.38,.12],[.42,.52,.18]],leaf:[.3,.5,.14],leaves:8,thorns:true,
      f(w){const c1=w.at(0,1.8,.55),c2=w.near(1.6,.12,-.05),f1=w.aside(c1,-.14,.06),f2=w.aside(c2,.08,0);
        return {o:[w.at(.12,1.35,.62),c1,c2],f:[w.T.clone().multiplyScalar(.62).addScaledVector(Y,-.72).addScaledVector(w.P,.14),f1,f2],up:[Y,w.up(f1),w.up(f2)]};},
      way(w,H,s,g){const d=.22+.3*g,b=pt(H,0,-.05,-.23-d),e=pt(H,0,0,.05-d);return [[w.at(0,-.1,-.2),w.at(-.1,1,-.4),w.at(-.05,1.95,-.2),w.at(.06,2.12,.2),b.clone().addScaledVector(Y,.05),e],[w.at(0,-.1,-.2),w.at(-.2,.6,-.3),w.at(-.1,1.2,-.4),w.at(.02,1.7,-.12),b,e],[...arch(w,s),b,e]];},
      head(p,H,at,g){
        const {sheet,tooth,out,tone,R}=p,es=at(.6,1,1),dp=at(.22,.52,.62),rows=[[13,.36,.98,.2,[62,118],[.62,.05,.2],[.98,.36,.42],-.1],[10,.36,.74,.2,[48,100],[.55,.03,.14],[.95,.25,.26],-.02],[8,.36,.46,.17,[22,78],[.4,.02,.08],[.9,.5,.2],.06]];
        // Asleep it is a bud of scales that overlap; they are gone as soon as it opens.
        {p.part=1;const r=z=>.4*sin(PI*min(.985,max(.12,.14+z/1.2*.85)))**.85;
          for(let q=0;q<6;q++)for(let i=0;i<7;i++){const a=(i+q*.5)/7*2*PI,z0=-.02+q*.165,len=.44-.015*q,c=tone([.88,.17,.27],.25);
            sheet((u,v)=>{const z=z0+u*len,x=v*2-1,w=.25*(u+.25)**.4*max(0,1-u)**.55*1.5,R0=max(.03,r(z)),b=a+x*min(.62,w/R0*(R0<.2?.7:1));return H.o.clone().addScaledVector(H.f,z).addScaledVector(out(H,b),R0+.015+.1*u**2.2+.035*(1-abs(x)));},5,4,(u,v,s,j)=>dim(u>.8?[.99,.72,.5]:mix([.34,.42,.14],c,min(1,u*1.9+q*.12)),j===0||j===3?.72:1),[.3,.2,0]);}
          sheet((u,v)=>H.o.clone().addScaledVector(H.f,u*1.2).addScaledVector(out(H,v*2*PI),r(u*1.2)*(1-u**8)),9,10,[.4,.06,.1],[.3,.2,0]);p.part=0;}
        rows.forEach(([n,r0,len,wd,[a0,a1],c0,c1,z],q)=>{const L0=1.24-.1*q,u0=30*D,u1=shut(r0-.04*q,L0,u0);for(let i=0;i<n;i++){const j=R(-6,6),a=(i+q*.5)/n*2*PI+R(-.03,.03);
          p.sway=w=>[.05*min(1,w.distanceTo(H.o)),i*1.9+q];
          p.petal(H,{a,r:r0-.04*q*(1-g),z:z*g,L:at(L0,len,len),w:t=>wd*1.55*(t+.12)**.55*max(0,1-t)**.5,cap:PI/n*at(1.35,1.6,1.6),t0:at(u0,(a0+j*.4)*D,(a0-14+j*.4)*D),t1:at(u1,(a1+j*1.5)*D,(a1-66+j*1.5)*D),cup:.28*g,rib:.12*g,th:.022,
            inn:u=>tone(mix(c0,c1,u**1.3),.1),out:(u,v,a,b)=>tone(mix(u>.8?[.98,.62,.5]:dim(mix([.36,.42,.14],[.86,.16,.27],min(1,u*1.7)),(b===0||b===3?.62:1)*(i%2?1:.86)),mix([.45,.08,.18],[.75,.25,.32],u),g),.12)});}});p.sway=null;
        for(let i=0;i<7;i++)p.petal(H,{a:(i+.25)/7*2*PI,r:at(.2,.36,.36),z:-.16,L:.52,w:t=>.2*(t+.2)**.4*max(0,1-t)**.6,t0:88*D,t1:at(20,120,120)*D,th:.02,inn:[.3,.45,.14],out:()=>tone([.32,.48,.15],.2),hi:[.2,.2,0]});
        const deep=p.throat(H,.46*at(.72,1,1),.1,dp,[.62,.05,.1],a=>1+.13*cos(a*5));
        for(let i=0;i<17;i++){const a=(i+.5)/17*2*PI,d=out(H,a),b=pt(H,0,0,.12).addScaledVector(d,.49*es);tooth(b,pt(H,0,0,.12+at(.2,.26,.26)).addScaledVector(d,at(.2,.33,.24)+(i%2?.03:0)),.045,TOOTH,d.clone().multiplyScalar(.045),5,[.6,.12,.1],g);}
        p.fence(H,deep,.2,10,.13,.034,.5,g);p.fence(H,deep,.46,8,.1,.028,0,g);
        // The feelers: a bead of sticky sap on each.
        for(let i=0;i<5;i++){const a=(i+.5)/5*2*PI+.3,d=out(H,a),q=at(.3,1,1.25),e=pt(H,0,0,.1+.42*q).addScaledVector(d,at(.08,.3,.26)).addScaledVector(Y,-.06);p.sway=w=>[.07*max(0,min(1,(w.clone().sub(H.o).dot(H.f)+.1)/(.2+.42*q)))**2,i*2.1];
          p.tube([pt(H,0,0,.1-dp*.6).addScaledVector(d,.08),pt(H,0,0,.02).addScaledVector(d,.09),pt(H,0,0,.1+.24*q).addScaledVector(d,.13),e],t=>.022-.01*t,t=>mix([.4,.05,.1],[.98,.66,.2],t),[.4,.1,.05],5,8);p.lump(e,[.042,.042,.042],[.92,.55,.1],[.4,.1,.15]);p.sway=null;}
        p.lump(pt(H,0,0,.1-dp-.22*(1-.3*g)),[.24,.22,.24].map(v=>v*(1-.3*g)),[.3,.45,.14],[.3,.2,0]);
      }}};
  return {V,Y,D,PI,v3,to,lerp,mix,dim,DARK,BLACK,TOOTH,WET,frame,pt,pen,world,upright,shut,LOOKS};
})();

// ---------- worked out once ----------
// RINGS, SIDES: the stem's. shape: {asleep, half, open, strike: corners in the head's own frame, tintA, tintB: their colours shut and open, how, more}.
// The stem's corners come after the head's: [ring, angle, radius] in place of a point.
const flowerShape=(()=>{
  const RINGS=26,SIDES=8;
  function made(look){
    const {v3,world,frame,pt,pen,mix,dim,to,lerp,LOOKS}=flowerParts,{PI}=Math,L=LOOKS[look],w=d=>world(v3(0,0,0),0,v3(0,1.68,d)),A=L.f(w(4.15)),B=L.f(w(3)),H1=frame(A.o[1],A.f[1],A.up[1]),H2=frame(B.o[2],B.f[2],B.up[2]);
    const half=(a,b)=>typeof a==='number'?(a+b)/2:to(a,b,.5),poses=[(a,b)=>a,half,(a,b)=>b,(a,b,c)=>c].map((at,i)=>{const p=pen(11),H=i<3?H1:H2;L.head(p,H,at,[0,.5,1,1][i]);
      const l=new Float32Array(p.pos.length),q=v3(0,0,0);for(let k=0;k<l.length;k+=3){q.set(p.pos[k],p.pos[k+1],p.pos[k+2]).sub(H.o);l[k]=q.dot(H.s);l[k+1]=q.dot(H.u);l[k+2]=q.dot(H.f);}
      return {l,p};});
    // The stem: ringed, two greens; thorns.
    const s=pen(5);s.part=2;const at=(i,j,r)=>v3(i,j/SIDES*2*PI,r),R=t=>lerp(L.r[0],L.r[1],t);
    for(let i=0;i<RINGS;i++)for(let j=0;j<SIDES;j++)s.quad(at(i,j,R(i/RINGS)),at(i,j+1,R(i/RINGS)),at(i+1,j+1,R((i+1)/RINGS)),at(i+1,j,R((i+1)/RINGS)),s.tone(mix(...L.cols,(i%3===0?.75:.1)+.2*(j%2)),.1),[.3,.25,0]);
    if(L.thorns)for(let i=3;i<22;i+=2){const a=i*1.7,r=R(i/RINGS);for(let j=0;j<4;j++){const g=k=>v3(i+.18*Math.cos(k*PI/2),a+.22*Math.sin(k*PI/2),r*.9);s.tri(g(j),g(j+1),v3(i+.4,a,r+.1),[.6,.2,.12],[.6,.12,.1]);}}
    const [a,h,o,k]=poses.map(q=>q.l),n=a.length,all=(x,y)=>{const z=new Float32Array(n+s.pos.length);z.set(x);z.set(y,n);return z;},E=s.pos;
    return {look,head:n/3,asleep:all(a,E),half:all(h,E),open:all(o,E),strike:all(k,E),tintA:all(poses[0].p.tin,s.tin),tintB:all(poses[2].p.tin,s.tin),how:all(poses[2].p.how,s.how),more:all(poses[2].p.more,s.more)};
  }
  return Object.assign(look=>made.kept[look]||(made.kept[look]=made(look)),{RINGS,SIDES,kept:made.kept={}});
})();
// The foot of q: moss, roots and leaves on the floor there; ground(x, z): its height.
function flowerFoot(q,ground){
  const {v3,pen,mix,dim,Y,LOOKS}=flowerParts,{sin,cos,PI,min,sqrt,abs}=Math,L=LOOKS[q.look],p=pen(q.seed*31+5),{R,tone}=p,r=.5;p.part=3;
  const on=(x,z)=>{const y=ground(x,z);return y>q.y-.8&&y<q.y+.8?y:q.y;};
  for(let i=0;i<13;i++){const a=i*2.4,d=r*sqrt((i+.4)/13)*1.15,x=q.x+cos(a)*d,z=q.z+sin(a)*d;p.lump(v3(x,on(x,z)+.02,z),[R(.17,.27),R(.1,.2)*(1.35-d/r*.6),R(.17,.27)],i%3?[.24,.33,.1]:[.23,.17,.1],[0,.4,0]);}
  for(let i=0;i<7;i++){const a=i/7*2*PI+R(-.25,.25),l=R(.8,1.35)*(r+.25)*1.25,b=R(-.5,.5),X=(k,h)=>{const e=a+b*k,x=q.x+cos(e)*l*k,z=q.z+sin(e)*l*k;return v3(x,on(x,z)+h,z);};p.tube([X(.05,.42),X(.3,.17),X(.55,.05),X(.8,.05),X(1,-.05)],t=>.085*(1-t*.8),()=>tone([.36,.25,.14],.3),[.08,.4,0],6,12);}
  for(let i=0;i<L.leaves;i++){const a=(i+.5)/L.leaves*2*PI+R(-.2,.2),x=q.x+cos(a)*r*.45,z=q.z+sin(a)*r*.45,o=v3(x,on(x,z)+.05,z),d=v3(cos(a),0,sin(a)),s=Y.clone().cross(d),len=R(.85,1.25),w=R(.17,.24),rise=R(.4,.7),drop=R(.25,.5),col=tone(L.leaf,.3);
    p.sway=c=>[.03*min(1,c.distanceTo(o)),i];p.sheet((u,v)=>{const x=v*2-1,b=w*sin(PI*min(1,.06+.94*u**.75));return o.clone().addScaledVector(d,len*u).addScaledVector(Y,rise*sin(u*PI*.62)-drop*u*u+abs(x)*b*.38).addScaledVector(s,x*b);},6,2,(u,v,i,j)=>dim(mix(dim(col,.7),col,u),(j?1:.76)*(i%2?1:.9)),[.22,.25,0]);p.sway=null;}
  return p;
}
// Its mouth from within, before your eyes ([right, up, ahead], m): {open, half, shut: corners, tin, how}. Through what is still open you see out.
function flowerMouth(look){
  const {v3,to,lerp,mix,dim,pen,frame,TOOTH,Y}=flowerParts,{sin,cos,PI,min,max,abs}=Math,GLOW=u=>[.5,.2,.35+.45*u],FLESH=[[.05,.006,.014],[.42,.03,.06],[1,.42,.2]];
  const flesh=u=>mix(mix(FLESH[0],FLESH[1],u**1.6),FLESH[2],max(0,u-.68)*2.2),BITE=[.4,.1,.35],mid=z=>v3(0,0,z);
  // (Every sheet is a little wider than the widest picture.)
  const make={
    // Petals round you, their points to the middle.
    bloom(p,g){for(let q=0;q<2;q++)for(let i=0;i<9;i++){
      const a=(i+q*.5)/9*2*PI+p.R(-.05,.05),r1=.46*g*(q?1.1:.8)*p.R(.75,1.25),z1=q?.86:.78,ha=PI/9*1.25,f=(u,v)=>{const x=v*2-1,r=lerp(1.9,r1,u**.8),b=a+x*ha*min(1,(1-u**4)*1.02);return v3(sin(b)*r,cos(b)*r,.12+(z1-.12)*sin(u*PI/2)+.07*x*x*u-.03*(1-abs(x))*u);};
      p.sheet(f,9,4,u=>p.tone(dim(flesh(u),q?1:.85),.14),GLOW(.6));
      if(!q)continue;for(const s of [0,1])for(const u of [.62,.74,.85]){const b=f(u,s?.96:.04),t=mid(z1-.12).sub(b).normalize();p.tooth(b,b.clone().addScaledVector(t,.12).addScaledVector(v3(0,0,1),-.02),.022,TOOTH,null,4,BITE);}
      const b=f(.97,.5);p.tooth(b,b.clone().addScaledVector(mid(z1).sub(b).normalize(),.09),.026,TOOTH,null,5,BITE);}},
    // Out of the jug: its wall, the ribbed rim, and the lid that comes down.
    jug(p,g){
      const RX=.84,RY=.5,ell=(a,k,z)=>v3(sin(a)*RX*k,cos(a)*RY*k,z),n=30;
      p.sheet((u,v)=>ell(v*2*PI,lerp(2.6,1.05,u**.7),lerp(.05,.8,u))  ,7,n,(u,v,i,j)=>p.tone(dim(flesh(u*.8),i%2?1:.72),.14),GLOW(.3));
      for(let i=0;i<n;i++)for(let j=0;j<6;j++){const P=(i,j)=>{const b=j/6*2*PI;return ell(i/n*2*PI,1.04+.13*cos(b),.84+.08*sin(b));};p.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),i%3?[.72,.1,.07]:[.95,.72,.35],[.7,.12,.3]);}
      for(let i=0;i<14;i++){const a=(i+.5)/14*2*PI,b=ell(a,.97,.82);p.tooth(b,ell(a,.7,.8),.034,TOOTH,null,5,BITE);}
      const w=1.75*g,h=v3(0,RY*1.02,.93),d=v3(0,-cos(w),sin(w)),nn=v3(0,sin(w),cos(w)),lid=(u,v,e=0)=>{const x=v*2-1,q=1.02*max(0,1-abs(2*u-1)**2.6)**.5;return h.clone().addScaledVector(d,u*1.12).add(v3(x*q,0,0)).addScaledVector(nn,.12*sin(PI*u)*(1-x*x)+e);};
      p.sheet((u,v)=>lid(u,v),8,10,(u,v,i,j)=>(i*7+j*3)%11<2?[.95,.6,.2]:p.tone(mix([.4,.03,.05],[.8,.13,.09],u),.12),[.6,.15,.25]);p.sheet((u,v)=>lid(u,v,.05),8,10,[.5,.5,.16],[.2,.2,0]);
      for(let i=0;i<13;i++){const v=(i+.5)/13,b=lid(.16+.8*sin(v*PI)**.7,.05+.9*v);p.tooth(b,b.clone().addScaledVector(nn,-.17),.036,TOOTH,null,5,BITE);}
    },
    // The two lobes from left and right; their lashes cross.
    lashes(p,g){for(const s of [-1,1]){
      const edge=y=>.6*g*(1-.25*(y/.8)**2),f=(u,v)=>{const y=(v*2-1)*1.25,k=sin(u*PI/2);return v3(s*lerp(2.1,edge(y)+.01,u**.85),y*lerp(1.25,1,u),lerp(.02,.82,k)+.05*sin(v*PI));};
      p.sheet(f,9,12,(u,v,i,j)=>i===8?[.8,.82,.3]:p.tone(mix(FLESH[0],(i*5+j*3)%7<2?[.6,.05,.09]:[.95,.3,.22],u**1.5),.16),GLOW(.25));
      for(let i=0;i<9;i++){const y=(i+(s>0?.5:0))/8.5*1.9-.95,b=v3(s*(edge(y)+.03),y,.84);p.tooth(b,v3(s*(edge(y)-.42),y+.03*s,.9),.03,[.9,.88,.45],v3(0,0,.05),4,BITE);}
    }}};
  const poses=[1,.5,0].map(g=>{const p=pen(5);make[look](p,g);return p;}),[a,b,c]=poses;
  return {open:a.pos,half:b.pos,shut:c.pos,tin:a.tin,how:a.how};
}

// ---------- where it is now ----------
// (q.aim: the eyes it looks at.) {H: the head's frame, line: the stem's 27 points, across: the way its first side looks there}.
const flowerFrame=(()=>{
  const {RINGS}=flowerShape,N=v=>v.clone().normalize();let line=null,across=null;
  return function(q){
    const {V,v3,world,frame,LOOKS}=flowerParts,{sin,PI,max,min}=Math,L=LOOKS[q.look],m=flowerRules.sway(q),B=v3(q.x,q.y,q.z);
    // What it shoots at: those eyes, but no farther than it reaches.
    const c=flowerRules.place(q),E=q.aim?v3(...q.aim):v3(q.x+sin(q.turn)*4,q.y+1.7,q.z+Math.cos(q.turn)*4),far=E.distanceTo(v3(...c)),most=flowerRules.REACH+.5;if(far>most)E.sub(v3(...c)).multiplyScalar(most/far).add(v3(...c));
    const w=world(B,q.turn,E,q.over),K=L.f(w),b=l=>{const o=l[0].clone().lerp(l[1],q.a);return q.b?o.lerp(l[2],q.b):o;};
    const o=b(K.o).addScaledVector(w.P,m.shift[0]).addScaledVector(flowerParts.Y,m.shift[1]).addScaledVector(w.T,m.shift[2]),f=b(K.f.map(N)).addScaledVector(w.P,(K.side||0)*sin(PI*max(0,min(1,q.a)))).addScaledVector(flowerParts.Y,m.nod),H=frame(o,f,b(K.up.map(N)).addScaledVector(w.P,m.roll));
    if(q.wall)flowerWall.head(q,H,w.E);// FLOWERWALL: out of a wall (flower-wall.js)
    const way=L.way(w,H,q.side,max(0,min(1,q.o))),pts=way[0].map((_,i)=>b(way.map(l=>l[i]))),curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
    if(q.wall)flowerWall.stem(q,pts);// FLOWERWALL
    line=Array.from({length:RINGS+1},(_,i)=>curve.getPoint(i/RINGS));across=[];
    let x=null;for(let i=0;i<=RINGS;i++){const d=line[min(RINGS,i+1)].clone().sub(line[max(0,i-1)]).normalize();if(!x)x=d.clone().cross(Math.abs(d.y)<.9?flowerParts.Y:v3(1,0,0)).normalize();x=x.clone().addScaledVector(d,-x.dot(d)).normalize();across.push(x);}
    if(q.wall)flowerWall.put(q,H,line,across);// FLOWERWALL
    return {H,line,across,bud:m.bud,lump:m.lump};
  };
})();

// ---------- the browser side ----------
// draw(q, gone): one of them as it is now (gone: you are in its mouth: only its foot); mouth(look or null, camera, open 0..1, clock); balls(q):
// what of it can be hit: [x,y,z,r], the head first.
function flowerArt(scene,level,list){
  const V=THREE.Vector3,look=level.look,{RINGS}=flowerShape,{min,max}=Math,group=new THREE.Group();scene.add(group);
  const bytes=l=>{const a=new Uint8Array(l.length);for(let i=0;i<a.length;i++)a[i]=max(0,min(255,l[i]/1.3*255));return a;};
  const geometry=o=>{const g=new THREE.BufferGeometry();for(const [k,l,b] of [['position',o.open],['p0',o.asleep],['pm',o.half],['p2',o.strike],['tintA',o.tintA,1],['tintB',o.tintB,1],['how',o.how,1],['more',o.more]])g.setAttribute(k,b?new THREE.BufferAttribute(bytes(l),3,true):new THREE.BufferAttribute(l instanceof Float32Array?l:new Float32Array(l),3));return g;};
  // O: how open, B: how far at you, S: shut again, U: how much of its bud is left, F: how thick its head is of what it ate, L: what goes down its stem (where, how thick); front: before all else (the mouth round you), lit: its light.
  const vertexShader=`attribute vec3 p0,pm,p2,tintA,tintB,how,more;uniform mat4 H;uniform float O,B,S,U,F,front,clock;uniform vec2 L;uniform vec3 C[${RINGS+1}],X[${RINGS+1}];varying vec3 p,c,h,r;
      void main(){
        float k=clamp(O,0.,1.);c=mix(tintA,tintB,k)*1.3;h=how*1.3;r=position;p=position;
        if(more.x<1.5){
          vec3 q=p0*(1.-O)*(1.-2.*O)+pm*4.*O*(1.-O)+position*O*(2.*O-1.);q=mix(mix(q,p2,B),p0,S);
          q*=more.x>.5?(U>0.?.8+.2*U:0.):1.-.22*U;q*=1.+.17*F;q+=vec3(sin(clock*4.5+more.z),.5*sin(clock*6.+more.z),.4*cos(clock*5.+more.z))*more.y*k;p=(H*vec4(q,1.)).xyz;
        }else if(more.x<2.5){
          int i=int(position.x),j=min(i+1,${RINGS});float f=position.x-float(i);vec3 a=C[i],b=C[j],d=normalize(C[min(j,${RINGS})]-C[max(i-1,0)]),x=normalize(mix(X[i],X[j],f));
          p=mix(a,b,f)+(x*cos(position.y)+cross(d,x)*sin(position.y))*position.z*(1.+1.5*L.y*exp(-pow((position.x-L.x)/2.1,2.)));r=vec3(cos(position.y)*.1,position.x*.12,sin(position.y)*.1);
        }else p+=vec3(sin(clock*1.3+more.z),0.,cos(clock*1.1+more.z))*more.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(front>.5)gl_Position.z=(gl_Position.z/gl_Position.w*.01-.985)*gl_Position.w;
      }`,fragmentShader=(look?look.common+look.lightsGLSL:'')+`uniform float lit;varying vec3 p,c,h,r;
      void main(){
        vec3 E=normalize(cameraPosition-p),N=normalize(cross(dFdx(p),dFdy(p))),a=c;if(dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);
        a*=1.-h.y*.5+h.y*fract(sin(dot(floor(r*38.),vec3(12.9,78.2,37.7)))*43758.5);
        vec3 l=mix(vec3(.3,.29,.28),vec3(.62,.6,.58),N.y*.5+.5)+lamps(p,N)*1.15,s=vec3(0.);
        for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*pow(max(dot(R,d/r),0.),12.);}
        s+=vec3(.5,.55,.6)*pow(max(dot(R,normalize(vec3(-.3,.9,.2))),0.),9.)*.7;
        l=1.3*(1.-exp(-l/1.15));gl_FragColor=vec4(haze(mix(a*l,c*1.05,h.z)+s*h.x*(.4+c),p)*lit,1.);
      }`;
  const zero=()=>Array.from({length:RINGS+1},()=>new V());
  const add=(g,front=0)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...(look?look.U:{}),H:{value:new THREE.Matrix4()},O:{value:0},B:{value:0},S:{value:0},U:{value:0},F:{value:0},L:{value:new THREE.Vector2()},C:{value:zero()},X:{value:zero()},clock:{value:0},front:{value:front},lit:{value:1}},side:THREE.DoubleSide,vertexShader,fragmentShader}));m.frustumCulled=false;group.add(m);return m;};
  // One mesh each, the same corners for each look; one for all the feet; one mouth for each look.
  const kept={},of=l=>kept[l]||(kept[l]=geometry(flowerShape(l))),body=new Map(list.map(q=>[q,add(of(q.look))])),at=new Map();
  {const P=list.map(q=>flowerFoot(q,(x,z)=>level.floorAt(x,z,q.y+1))),all=k=>P.flatMap(p=>p[k]),pos=all('pos');add(geometry({open:pos,asleep:pos,half:pos,strike:pos,tintA:all('tin'),tintB:all('tin'),how:all('how'),more:all('more')}));}
  const mouths={};for(const l of new Set(list.map(q=>q.look))){const m=flowerMouth(l),n=m.open.length;mouths[l]=add(geometry({open:m.open,asleep:m.shut,half:m.half,strike:m.shut,tintA:m.tin,tintB:m.tin,how:m.how,more:new Array(n).fill(0)}),1);}
  let first=2;
  function draw(q,gone=false){
    const m=body.get(q),u=m.material.uniforms,F=flowerFrame(q),{s,u:up,f,o}=F.H;at.set(q,F);
    u.H.value.makeBasis(s,up,f).setPosition(o);u.O.value=q.o;u.B.value=q.b;u.S.value=q.snap;u.U.value=F.bud;u.F.value=q.fat;u.L.value.set(F.lump[0]*RINGS,F.lump[1]);u.C.value=F.line;u.X.value=F.across;u.clock.value=q.clock;m.visible=!gone;
  }
  const right=new V(),upward=new V(),ahead=new V();
  // (The first frames draw every mouth once, as small as nothing: later none makes the picture wait.)
  function mouth(l,camera,open,clock){
    if(first)first--;
    for(const k in mouths){
      const m=mouths[k],u=m.material.uniforms;m.visible=k===l||first>0;if(k!==l){u.H.value.makeScale(0,0,0);continue;}
      camera.updateMatrixWorld();camera.matrixWorld.extractBasis(right,upward,ahead);u.H.value.makeBasis(right,upward,ahead.negate()).setPosition(camera.position);u.O.value=open;u.clock.value=clock;u.lit.value=min(1,.1+open*1.9);
    }
  }
  // Head, stem, foot. (Before the first frame: about there.)
  function balls(q){
    const F=at.get(q),c=q.wall?flowerWall.back(q,flowerRules.place(q))/* FLOWERWALL */:flowerRules.place(q);if(!F)return [[...c,.6]];
    const o=F.H.o.clone().addScaledVector(F.H.f,q.look==='jug'?.75:.35*(1-min(1,q.o))+.05);return [[o.x,o.y,o.z,q.o>.5?.72:.52],...[4,9,14,19,23].map(i=>[F.line[i].x,F.line[i].y,F.line[i].z,.17]),[q.x,q.y+.2,q.z,.35]];
  }
  return {draw,mouth,balls,group,mouths,body,corners:list.reduce((n,q)=>n+flowerShape(q.look).open.length/3,0)};
}
