'use strict';
// WHAT HIS MACHINES LOOK LIKE (their shape: wheel-rules.js; the light: wheel-sky.js). wheelMesh: a small kit: boxes, turned rings, teeth, pipes, bolts, each with broken edges on which the metal is bare; pure but for THREE's matrices.
// buildWheelScene(scene, shared, renderer, level): the rock, the machines, lamps, what grows there; level.outside: {step(dt, play), view(camera, play), puff(at, n, how)}. Browser only.
// Colours say what holds: brown, rough: a pick holds; smooth, dark green: it does not. KIND: 0 rust, 1 smooth dark plate, 2 wood, 3 bright worn steel, 4 gold (their signs), 5 rope, 6 a light, 7 moss that hangs, 8 the steel of his armour, 9 cut black stone.
const wheelMesh=()=>{
  const {min,max,abs,sin,cos,hypot,ceil,PI,sqrt,round}=Math,M4=THREE.Matrix4,V=THREE.Vector3,I=new M4();
  let seed=90125;const rnd=(a=0,b=1)=>{seed=Math.imul(1664525,seed)+1013904223>>>0;return a+(b-a)*seed/4294967296;};
  // how: [kind, bare edge, how open (ao), dice], uv: metres along, across.
  const P=[],N=[],H=[],T=[],F=[],v=new V(),n=new V();
  const at=(m,p,q,h,u)=>{v.set(p[0],p[1],p[2]).applyMatrix4(m);const e=m.elements,x=q[0],y=q[1],z=q[2];n.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);H.push(...h);T.push(u[0],u[1]);return P.length/3-1;};
  const unit=a=>{const l=hypot(...a)||1;return a.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],minus=(a,b)=>a.map((x,i)=>x-b[i]);
  // A triangle that faces the way its corners' normals say.
  function tri(a,b,c){const f=i=>[P[i*3],P[i*3+1],P[i*3+2]],A=f(a),n=cross(minus(f(b),A),minus(f(c),A)),q=[N[a*3]+N[b*3]+N[c*3],N[a*3+1]+N[b*3+1]+N[c*3+1],N[a*3+2]+N[b*3+2]+N[c*3+2]];if(n[0]*q[0]+n[1]*q[1]+n[2]*q[2]<0)F.push(a,c,b);else F.push(a,b,c);}
  const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d);};
  // A block, half [x,y,z], its edges broken by b; long: which axis its grain runs along; cut: metres to a new corner on its faces.
  function box(m,half,k,{b=.05,wear=1,long,cut=1.3,dice=rnd()}={}){
    b=min(b,min(...half)*.6);const L=long??(half[0]>=half[1]&&half[0]>=half[2]?0:half[1]>=half[2]?1:2),id={};
    for(let a=0;a<3;a++)for(const s of [1,-1]){const u=(a+1)%3,w=(a+2)%3,U=half[u]-b,W=half[w]-b,nu=max(1,ceil(U*2/cut)),nw=max(1,ceil(W*2/cut)),q=[0,0,0];q[a]=s;const g=[];
      for(let i=0;i<=nu;i++)for(let j=0;j<=nw;j++){const p=[0,0,0];p[a]=s*half[a];p[u]=-U+2*U*i/nu;p[w]=-W+2*W*j/nw;const al=p[L],ac=L===a?p[u]:L===u?p[w]:p[u];g.push(at(m,p,q,[k,0,1,dice],L===a?[p[u],p[w]]:[al,ac+a*3.7+s]));}
      for(let i=0;i<nu;i++)for(let j=0;j<nw;j++){const o=i*(nw+1)+j;quad(g[o],g[o+1],g[o+nw+2],g[o+nw+1]);}id[a+','+s]=[u,w,U,W];}
    // The broken edges, the corners.
    for(let a=0;a<3;a++){const u=(a+1)%3,w=(a+2)%3;for(const i of [1,-1])for(const j of [1,-1]){const A=half[a]-b,l=[];const c=max(1,ceil(A*2/cut));for(let e=0;e<=c;e++)for(const f of [0,1]){const p=[0,0,0],q=[0,0,0];p[a]=-A+2*A*e/c;p[u]=i*(half[u]-(f?b:0));p[w]=j*(half[w]-(f?0:b));q[u]=i;q[w]=j;l.push(at(m,p,q,[k,wear,1,dice],[p[a],f*b]));}for(let e=0;e<c;e++)quad(l[e*2],l[e*2+1],l[e*2+3],l[e*2+2]);}}
    for(const x of [1,-1])for(const y of [1,-1])for(const z of [1,-1]){const s=[x,y,z],l=[0,1,2].map(a=>at(m,s.map((g,i)=>g*(half[i]-(i===a?0:b))),s,[k,wear,1,dice],[0,0]));tri(...l);}
  }
  // Turned round the x axis: prof: [[r, x, bare (0..1), kind?], ..] from the inside round to the back; from, to (rad): only a piece. sharp: corners are broken by the profile itself: each stretch has its own normal, softened where bare.
  function lathe(m,prof,k,{n=48,from=0,to=2*PI,dice=rnd(),ao=1}={}){
    {const l=[prof[0]];for(let j=1;j<prof.length;j++){const [r0,x0,e0,k0]=prof[j-1],[r1,x1,e1]=prof[j],d=hypot(r1-r0,x1-x0);if(d>.34){const g=(s,e)=>[r0+(r1-r0)*s/d,x0+(x1-x0)*s/d,e,k0];if(e0>.25)l.push(g(.10,e0*.25));if(e1>.25)l.push(g(d-.10,e1*.25));}l.push(prof[j]);}prof=l;}const L=prof.length;for(let j=0;j<L-1;j++){const [r0,x0,e0,k0]=prof[j],[r1,x1,e1]=prof[j+1],dr=r1-r0,dx=x1-x0,l=hypot(dr,dx);if(l<1e-6)continue;const nr=-dx/l,nx=dr/l,s=n;let row=null;
      for(let i=0;i<=s;i++){const a=from+(to-from)*i/s,c=cos(a),z=sin(a),mid=(r0+r1)/2,A=at(m,[x0,r0*z,r0*c],[nx,nr*z,nr*c],[k0??k,e0,ao,dice],[a*mid,0]),B=at(m,[x1,r1*z,r1*c],[nx,nr*z,nr*c],[k0??k,e1,ao,dice],[a*mid,l]);if(row)quad(row[0],row[1],B,A);row=[A,B];}
    }
  }
  // A flat outline pts [[a,b],..] (turning left), from x0 to x1 along the first axis: corners broken by b. The outline lies in (z, y): a along z, b along y. bare(i, a, b): how worn its edge i is (a, b: its middle); over 1: that whole side is.
  function plate(m,pts,x0,x1,k,{b=.10,dice=rnd(),bare=()=>1,face=k,cut=1.2}={}){
    {let a=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1];});if(a<0)pts=pts.slice().reverse();}const was=bare;bare=i=>{const q=pts[(i+1)%pts.length];return was(i,(pts[i][0]+q[0])/2,(pts[i][1]+q[1])/2);};
    const L=pts.length,dir=pts.map((p,i)=>{const q=pts[(i+1)%L];return unit([q[0]-p[0],q[1]-p[1]]);}),out=dir.map(d=>[d[1],-d[0]]);
    const inner=pts.map((p,i)=>{const a=out[(i+L-1)%L],c=out[i],s=1+a[0]*c[0]+a[1]*c[1];return [p[0]-(a[0]+c[0])*b/s,p[1]-(a[1]+c[1])*b/s];});
    for(const s of [1,-1]){const X=s>0?x1:x0,q=[s,0,0],mid=[0,1].map(i=>inner.reduce((t,p)=>t+p[i],0)/L),c=at(m,[X,mid[1],mid[0]],q,[face,0,1,dice],mid);const l=inner.map(p=>at(m,[X,p[1],p[0]],q,[face,0,1,dice],p));for(let i=0;i<L;i++)tri(c,l[i],l[(i+1)%L]);
      for(let i=0;i<L;i++){const j=(i+1)%L,o=out[i],nn=[s*.7,o[1]*.7,o[0]*.7],y=X-s*b,A=at(m,[X,inner[i][1],inner[i][0]],nn,[k,bare(i),1,dice],[0,0]),B=at(m,[X,inner[j][1],inner[j][0]],nn,[k,bare(i),1,dice],[1,0]),C=at(m,[y,pts[j][1],pts[j][0]],nn,[k,bare(i),1,dice],[1,.1]),D=at(m,[y,pts[i][1],pts[i][0]],nn,[k,bare(i),1,dice],[0,.1]);quad(A,B,C,D);}}
    for(let i=0;i<L;i++){const j=(i+1)%L,o=out[i],l=hypot(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]),q=[0,o[1],o[0]],nx=max(1,ceil((x1-x0)/cut)),nl=max(1,ceil(l/cut)),g=[];
      for(let a=0;a<=nl;a++)for(let c=0;c<=nx;c++){const x=x0+b+(x1-x0-2*b)*c/nx,w=a/nl,e=(a===0||a===nl)?.55:0;g.push(at(m,[x,pts[i][1]+(pts[j][1]-pts[i][1])*w,pts[i][0]+(pts[j][0]-pts[i][0])*w],q,[k,max(e,bare(i)>1?bare(i)-1:0),1,dice],[x,w*l]));}
      for(let a=0;a<nl;a++)for(let c=0;c<nx;c++){const o=a*(nx+1)+c;quad(g[o],g[o+1],g[o+nx+2],g[o+nx+1]);}}
  }
  // A pipe along points [x,y,z]; r: how thick, or r(i); shut: a ring.
  function pipe(m,path,r,k,{n=10,shut=false,dice=rnd(),wear=()=>0,ends=true}={}){
    const L=path.length,R=typeof r==='function'?r:()=>r;let x=null,far=0;const rows=[];
    for(let i=0;i<(shut?L+1:L);i++){const p=path[i%L],a=path[shut?(i+L-1)%L:max(0,i-1)],b=path[shut?(i+1)%L:min(L-1,i+1)],t=unit(minus(b,a));x=x||(abs(t[1])>.9?[1,0,0]:[0,1,0]);const d=x[0]*t[0]+x[1]*t[1]+x[2]*t[2];x=unit(x.map((q,j)=>q-t[j]*d));const y=cross(t,x),row=[];if(i)far+=hypot(...minus(p,path[(i-1)%L]));
      for(let j=0;j<=n;j++){const f=j/n*2*PI,c=cos(f),s=sin(f),q=[0,1,2].map(e=>x[e]*c+y[e]*s);row.push(at(m,p.map((w,e)=>w+q[e]*R(i%L)),q,[k,wear(i%L,f),1,dice],[far,f/2/PI]));}rows.push(row);
      if(!shut&&ends&&(i===0||i===L-1)){const q=t.map(w=>w*(i?1:-1)),c=at(m,p,q,[k,.5,1,dice],[0,0]),l=row.map((_,j)=>{const f=j/n*2*PI;return at(m,p.map((w,e)=>w+(x[e]*cos(f)+y[e]*sin(f))*R(i%L)),q,[k,.7,1,dice],[0,0]);});for(let j=0;j<n;j++)tri(c,l[j],l[j+1]);}}
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++)quad(rows[i-1][j],rows[i-1][j+1],rows[i][j+1],rows[i][j]);
  }
  // The head of a bolt or a rivet, out along the matrix's x axis: six-sided (hex) or round.
  function bolt(m,r,h,k=0,hex=false,wear=.75){const n=hex?6:9,dice=rnd();const ring=(q,x,nr,nx,e)=>{const l=[];for(let i=0;i<=n;i++){const a=i/n*2*PI;l.push(at(m,[x,q*sin(a),q*cos(a)],[nx,nr*sin(a),nr*cos(a)],[k,e,1,dice],[0,0]));}return l;};
    const rows=hex?[[r,0,1,0,.1],[r,h*.78,1,.2,wear],[r*.80,h,.3,1,wear]]:[[r,0,1,.1,0],[r*.90,h*.5,.8,.6,wear*.6],[r*.55,h*.9,.4,1,wear]];const L=rows.map(q=>ring(...q));for(let i=1;i<L.length;i++)for(let j=0;j<n;j++)quad(L[i-1][j],L[i-1][j+1],L[i][j+1],L[i][j]);const c=at(m,[h,0,0],[1,0,0],[k,wear*.8,1,dice],[0,0]),t=L[L.length-1];for(let j=0;j<n;j++)tri(c,t[j],t[j+1]);}
  // to: x along it; up as near to y as can be.
  const axes=(p,x,up=[0,1,0])=>{x=unit(x);let z=cross(x,up);if(hypot(...z)<.05)z=cross(x,[0,0,1]);z=unit(z);const y=cross(z,x);return new M4().set(x[0],y[0],z[0],p[0],x[1],y[1],z[1],p[1],x[2],y[2],z[2],p[2],0,0,0,1);};
  const move=(x,y,z,a=0,b=0,c=0)=>new M4().makeRotationFromEuler(new THREE.Euler(a,b,c)).setPosition(x,y,z);
  function done(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('how',new THREE.Float32BufferAttribute(H,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));g.setIndex(F);return g;}
  return {I,P,N,H,F,rnd,at,tri,quad,box,lathe,plate,pipe,bolt,axes,move,unit,cross,minus,done};
};
