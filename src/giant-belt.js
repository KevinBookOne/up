'use strict';
// LIFT: THE COLLAR OF OLD IRON round his thigh, over the knee (?level=giant, situation 13; where it lies: giant-leg.js, BELT): the same scales, rails and rivets as round the climbs of the journey (journey-iron.js: ironKit): no pick holds in them. Only he throws you past.
// beltPlan(level): where each piece lies (pure, Node-tested); giantBelt(scene, level, look): draws it (browser only; look: the practice leg's light, giant-art.js).
const beltPlan=(level,I)=>{
  const {hypot,atan2,sin,cos,PI,round,abs}=Math,B=level.BELT,deg=PI/180,hash=(i,j,k)=>{const x=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x);};
  // All the way round at one height: s: metres along it from his front, by bearing.
  const ring=y=>{const N=240,at=[];let long=0,was=null;for(let i=0;i<=N;i++){const w=level.wallAt(i/N*360,y);if(was)long+=hypot(w.x-was.x,w.z-was.z);at.push([long,i/N*360]);was=w;}return {long,f(s){s=((s%long)+long)%long;let a=0,b=N;while(b-a>1){const m=a+b>>1;if(at[m][0]<=s)a=m;else b=m;}const [p,q]=[at[a],at[b]];return p[1]+(q[1]-p[1])*(s-p[0])/((q[0]-p[0])||1);},s(f){f=((f%360)+360)%360;const i=f/360*N,a=Math.floor(i);return at[a][0]+(at[Math.min(N,a+1)][0]-at[a][0])*(i-a);}};};
  const axes=w=>{const [nx,ny,nz]=w.n,l=hypot(nx,nz)||1,x=[-nz/l,0,nx/l],y=[-nx/l*ny,l,-nz/l*ny];return [x,y,w.n];};// (aside, up, out: x runs round him the way the bearings do)
  // CLAWS: the bearings where a great claw has run up it.
  const CLAWS=[91,-4,176,-93],scales=[],bars=[],rivets=[],TOP=B.y1+B.rim,ROWS=Math.ceil((TOP-B.y0)/I.HIGH-.2),H=(TOP-B.y0)/ROWS;
  for(let j=0;j<ROWS;j++){const y=B.y0+(j+.5)*H,R=ring(y),n=round(R.long/I.ACROSS);for(let i=0;i<n;i++){const s=(i+(j&1?.5:0))*R.long/n,f=R.f(s),w=level.wallAt(f,y),a=axes(w);let near=99;for(const c of CLAWS){let d=s-R.s(c);d-=R.long*round(d/R.long);if(abs(d)<abs(near))near=d;}
    scales.push({at:[w.x,w.y,w.z],axes:a,id:hash(i,j,3),turn:(hash(i,j,4)-.5)*.09,wide:R.long/n/I.ACROSS,claw:[near,y-B.y0]});}}
  // The rails: along its foot, and round its upper edge.
  for(const [y,o] of [[B.y0+.12,0],[TOP-.16,.02]]){const R=ring(y),n=round(R.long/1.1);for(let i=0;i<n;i++){const s=(i+.5)*R.long/n,w=level.wallAt(R.f(s),y),[x,u,z]=axes(w),at=[0,1,2].map(k=>[w.x,w.y,w.z][k]+z[k]*o);bars.push({at,axes:[u,x,z],long:R.long/n+.03,id:hash(i,y|0,6)});rivets.push({at:at.map((v,k)=>v+z[k]*(I.RAIL+.03)),axes:[x,u,z],r:.085});}}
  // The rim from within: two rails, one over the other, all round the ledge.
  for(const h of [.22,.62]){const y=B.y1+h,at=[],N=132;for(let i=0;i<N;i++){const f=i/N*360,s=sin(f*deg),c=-cos(f*deg);let r=5;while(r<9&&level.rock(s*r,y,c*r)>0)r+=.02;at.push([s*r,c*r]);}
    for(let i=0;i<N;i++){const a=at[(i+N-1)%N],b=at[(i+1)%N],m=at[i],l=hypot(b[0]-a[0],b[1]-a[1])||1,x=[(b[0]-a[0])/l,0,(b[1]-a[1])/l],z=[-x[2],0,x[0]],k=z[0]*m[0]+z[2]*m[1]>0?-1:1;bars.push({at:[m[0],y,m[1]],axes:[[0,1,0],x,z.map(v=>v*k)],long:l/2+.05,id:hash(i,y|0,7)});}}
  return {scales,bars,rivets,CLAWS};
};
function giantBelt(scene,level,{U,common,world}){
  const K=ironKit.all,I=K.I,L=beltPlan(level,I),V=THREE.Vector3,m=new THREE.Matrix4(),X=new V(),Y=new V(),Z=new V();
  const material=(kind,claw)=>new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,defines:{KIND:kind,...(claw?{CLAW:1}:{})},
    vertexShader:`attribute float rim,own;varying vec3 vW,vN,vQ,vT;varying vec2 vK,vC;
      #ifdef CLAW
      attribute vec2 claw;
      #endif
      void main(){vQ=position;vK=vec2(rim,own);vC=vec2(0.);
      #ifdef CLAW
      vC=claw;
      #endif
      vec4 f=instanceMatrix*vec4(position,1.);vW=f.xyz;vN=mat3(instanceMatrix)*normal;vT=normalize(instanceMatrix[0].xyz);gl_Position=projectionMatrix*viewMatrix*f;}`,
    fragmentShader:common+world+`uniform sampler2D colorMap;uniform vec2 arm;varying vec3 vW,vN,vQ,vT;varying vec2 vK,vC;
      ${ironKit.LOOK}
      void main(){vec3 n=normalize(vN),e=normalize(cameraPosition-vW);if(dot(n,e)<0.)n=-n;
        ${ironKit.FACE}
        n=normalize(n+(b-.33)*.18+vec3(h-.5,g-.5,.0)*.22*fine);
        // (His arm swings between it and the sun, as over the rock.)
        float gone=(26.-vW.x)/sun.x,lit=cloudy(vW+O,1.-smoothstep(12.,40.,far))*(1.-.82*(1.-smoothstep(3.6,5.4,abs(vW.z+sun.z*gone-arm.x)))*smoothstep(-3.,1.,vW.y+sun.y*gone-arm.y)*step(vW.x,25.)),day=max(0.,dot(n,sun))*lit;
        vec3 l=mix(vec3(.80,.76,.62),vec3(1.0,1.10,1.20),n.y*.5+.5)*(.75+.25*lit)+vec3(1.7,1.42,1.02)*day,r=reflect(-e,n);
        float s=pow(max(0.,dot(r,sun)),22.)*lit;gl_FragColor=vec4(air(c*l*1.4+vec3(1.,.86,.62)*s*shine*.7+vec3(.50,.60,.68)*shine*.16*(.5+.5*r.y),far),1.);}`});
  const mesh=(shape,kind,list,each,claw)=>{const g=K.geometry(shape),o=new THREE.InstancedMesh(g,material(kind,claw),list.length),own=new Float32Array(list.length);list.forEach((q,i)=>{const [x,y,z,at]=each(q);X.set(...x);Y.set(...y);Z.set(...z);o.setMatrixAt(i,m.makeBasis(X,Y,Z).setPosition(...at));own[i]=q.id??.9;});g.setAttribute('own',new THREE.InstancedBufferAttribute(own,1));if(claw)g.setAttribute('claw',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(q=>q.claw)),2));o.frustumCulled=false;scene.add(o);return o;};
  const k=(v,s)=>v.map(q=>q*s),plus=(a,b,s)=>a.map((v,i)=>v+b[i]*s),pins=[];
  mesh(K.scale,0,L.scales,q=>{const [x,y,z]=q.axes;const x2=plus(x,y,q.turn),y2=plus(y,x,-q.turn);for(const e of [-.5,.5])pins.push({at:plus(plus(plus(q.at,x2,e*q.wide),y2,I.HIGH*.5-.2),z,.115),axes:q.axes,r:.052,id:q.id});return [k(x2,q.wide),y2,z,q.at];},true);
  mesh(K.bar,1,L.bars,q=>[q.axes[0],k(q.axes[1],q.long),q.axes[2],q.at]);
  mesh(K.dome,2,[...pins,...L.rivets],q=>[k(q.axes[0],q.r),k(q.axes[1],q.r),k(q.axes[2],q.r),q.at]);
  return L;
}
if(typeof module!=='undefined')module.exports={beltPlan};
