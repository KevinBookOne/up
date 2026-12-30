'use strict';
// WHAT GROWS ON THE WALKING GIANT, and tells how he moves (giant-art.js): vines, beards of moss, roots, tufts of grass and fern, his old trees; and grit in the air
// along the rock. All of it follows from his one movement (carryMotion): what tugs at it (tug) and the air he moves through (against S.v), so it always fits.
// growRules: the chains and springs, pure (Node-tested); giantGrow: how they are drawn, browser only.
const growRules=(()=>{
  const {min,max,sin,cos,exp,hypot,sqrt,PI,ceil,tanh}=Math,G=20.5;
  // Chains hang from the rock. All that hang alike move alike: worked out once for each of LONG (m) and each of BEARINGS ways the wall can face; JOINTS each.
  // AIR: how the wind takes them (1/s), by length; OFF: they lie so far off the rock (m).
  const LONG=[.5,1.15,2.3],BEARINGS=12,JOINTS=6,AIR=[5,4.4,4],OFF=.02,DAMP=.32,ROWS=LONG.length*BEARINGS;
  // Tufts stand out of the rock on their stalks: two kinds, stiff and loose: HZ, how soon still (DAMP), how far a tug of 1 g and a wind of 1 m/s bend them (in lengths).
  const TUFT=[{HZ:4.6,DAMP:.34,TUG:1.25,WIND:.17},{HZ:2.8,DAMP:.26,TUG:1.5,WIND:.23}];
  // Trees: the crown, slow and heavy, and the twigs: as above, but in metres at the top; never more than MOST.
  const TREE=[{HZ:.95,DAMP:.17,TUG:.6,WIND:.16},{HZ:2.2,DAMP:.2,TUG:.85,WIND:.23}],MOST=2;
  // A little wind of its own, so nothing is ever quite still.
  const breeze=(t,o)=>{o[0]=.5*sin(t*.9)+.3*sin(t*2.3+1);o[1]=.12*sin(t*1.7);o[2]=.45*cos(t*1.1)+.25*sin(t*2.9);return o;};
  function chains(){
    const N=JOINTS,p=new Float64Array(ROWS*(N+1)*3),d=new Float64Array(ROWS*N*3),v=new Float64Array(ROWS*N*3),out=new Float32Array(ROWS*2*(N+1)*4),W=[0,0,0],F=[0,0,0];let t=0;
    const wall=Array.from({length:BEARINGS},(_,b)=>[sin(b/BEARINGS*2*PI),0,-cos(b/BEARINGS*2*PI)]);for(let i=1;i<d.length;i+=3)d[i]=-1;
    // Each piece turns to where it is pulled (by its weight, the tug, the wind), the lower the later, and the one over it takes it along.
    function sub(h,a){
      for(let r=0;r<ROWS;r++){
        const l=r/BEARINGS|0,n=wall[r%BEARINGS],L=LONG[l];for(let i=0;i<3;i++)F[i]=a[i]-(i===1?G:0)+AIR[l]*W[i];
        const f=hypot(...F)||1;let x=n[0]*OFF,z=n[2]*OFF;
        for(let j=0;j<N;j++){
          const o=(r*N+j)*3,w=sqrt(max(6,f)/(L*(.3+.7*j/N)));let s=0;
          // (From hanging to standing up it goes round by the outside.)
          for(let i=0;i<3;i++){const to=F[i]/f+n[i]*.12+(j?.45*(d[o-3+i]-d[o+i]):0);v[o+i]+=(w*w*(to-d[o+i])-2*DAMP*w*v[o+i])*h;d[o+i]+=v[o+i]*h;}
          s=1/(hypot(d[o],d[o+1],d[o+2])||1);for(let i=0;i<3;i++)d[o+i]*=s;
          // Not into the rock: it slaps against it.
          const seg=L/N,off=(x+d[o]*seg)*n[0]+(z+d[o+2]*seg)*n[2]-OFF;
          if(off<0){const k=-off/seg;d[o]+=n[0]*k;d[o+2]+=n[2]*k;const u=v[o]*n[0]+v[o+2]*n[2];if(u<0){v[o]-=n[0]*u*1.2;v[o+2]-=n[2]*u*1.2;}}
          x+=d[o]*seg;z+=d[o+2]*seg;
        }
      }
    }
    // a: the tug, u: his speed.
    function step(dt,a,u){
      if(!(dt>0))return;const n=ceil(dt*120-1e-6);for(let i=0;i<n;i++){t+=dt/n;breeze(t,W);for(let j=0;j<3;j++)W[j]-=u[j];sub(dt/n,a);}
      // Drawn from this: each joint, in lengths of its chain; and once more, late: some of them follow a moment after.
      const late=1-exp(-dt*11),H=ROWS*(N+1)*4;
      for(let r=0;r<ROWS;r++){const q=wall[r%BEARINGS],k=OFF/LONG[r/BEARINGS|0];let x=q[0]*k,y=0,z=q[2]*k;for(let j=0;j<=N;j++){const o=(r*(N+1)+j)*4;out[o]=x;out[o+1]=y;out[o+2]=z;for(let i=0;i<3;i++)out[H+o+i]+=(out[o+i]-out[H+o+i])*late;if(j<N){const e=(r*N+j)*3;x+=d[e]/N;y+=d[e+1]/N;z+=d[e+2]/N;}}}
    }
    step(1/120,[0,0,0],[0,0,0]);out.copyWithin(ROWS*(N+1)*4,0,ROWS*(N+1)*4);
    // Where the end of one is, in lengths.
    const tip=(l,b)=>{const o=((l*BEARINGS+b)*(N+1)+N)*4;return [out[o],out[o+1],out[o+2]];};
    return {step,tip,data:out,width:N+1,height:ROWS*2};
  }
  // A spring that is bent by the tug and the wind: at: how far [x,y,z].
  function spring(K,most=0){
    const at=[0,0,0],v=[0,0,0],W=[0,0,0],w=2*PI*K.HZ;let t=0;
    return {at,step(dt,a,u){
      const n=ceil(dt*120-1e-6);for(let k=0;k<n;k++){const h=dt/n;t+=h;breeze(t,W);for(let i=0;i<3;i++){let to=K.TUG*a[i]/G+K.WIND*(W[i]-u[i]);if(most)to=most*tanh(to/most);v[i]+=(w*w*(to-at[i])-2*K.DAMP*w*v[i])*h;at[i]+=v[i]*h;}}}};
  }
  return {G,LONG,BEARINGS,JOINTS,ROWS,TUFT,TREE,MOST,chains,spring,tufts:()=>TUFT.map(k=>spring(k)),trees:()=>TREE.map(k=>spring(k,MOST))};
})();

// o: {U, common, world: the scene's light and air (giant-art.js)}. -> {step(dt, tug, v: his speed), view(camera), leaves(at, n): places in the crown nearest to `at`, perches: where birds sit}.
function giantGrow(scene,level,{U,common,world}){
  const R=growRules,V=THREE.Vector3,L=giantLeg,{rock,normal,noise}=level,{min,max,abs,sin,cos,hypot,PI,floor,ceil,sqrt,atan2}=Math,TAU=2*PI;
  let seed=70717;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  const chains=R.chains(),tufts=R.tufts(),trees=R.trees(),bend=()=>[new V(),new V()],joints=new THREE.DataTexture(chains.data,chains.width,chains.height,THREE.RGBAFormat,THREE.FloatType);joints.needsUpdate=true;
  Object.assign(U,{joints:{value:joints},tuft:{value:bend()},crown:{value:bend()},fast:{value:new V()},wallAt:{value:new V()},wallR:{value:new V(1,0,0)},wallU:{value:new V(0,1,0)},wallN:{value:new V(0,0,1)}});
  const light=`vec3 glow(vec3 c,float day,vec3 p){return air(c*(vec3(.74,.78,.74)+vec3(1.25,1.08,.7)*day*cloudy(p+O,1.)),length(cameraPosition-p));}`;
  // Only what is near is drawn: what: {name: numbers each}, all: every plant's numbers one after the other; near: so far (m).
  function field(shape,what,all,near,vertex,fragment){
    const size=Object.values(what).reduce((a,b)=>a+b,0);if(level.bareAt){const l=[];for(let i=0;i<all.length;i+=size)if(!level.bareAt(all[i],all[i+1],all[i+2]))for(let j=0;j<size;j++)l.push(all[i+j]);all=l;}/* CRAB: nothing grows on its way */const g=new THREE.InstancedBufferGeometry();if(level.barren){const no=Array.from({length:all.length/size},(_,i)=>level.barren(all[i*size],all[i*size+1],all[i*size+2]));all=all.filter((v,i)=>!no[i/size|0]);}/* SNAIL: where nothing grows */const n=all.length/size,buf={};for(const k in shape)g.setAttribute(k,shape[k]);if(shape.index){g.setIndex(shape.index);g.deleteAttribute('index');}
    for(const k in what){buf[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*what[k]),what[k]);buf[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,buf[k]);}
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:vertex,fragmentShader:fragment}));o.frustumCulled=false;scene.add(o);let was=null;
    return {mesh:o,n,pick(c){
      if(was&&hypot(c.x-was[0],c.y-was[1],c.z-was[2])<.9)return;was=[c.x,c.y,c.z];let m=0;
      for(let i=0;i<n;i++){let q=i*size;if((all[q]-c.x)**2+(all[q+1]-c.y)**2+(all[q+2]-c.z)**2>near*near)continue;for(const k in what){const w=what[k],b=buf[k].array;for(let j=0;j<w;j++)b[m*w+j]=all[q+j];q+=w;}m++;}
      g.instanceCount=m;for(const k in what){buf[k].needsUpdate=true;}
    }};
  }

  // ---------- vines, roots, beards of moss ----------
  // Where they grow: everywhere a little, more along the joints between his slabs and under his ledges.
  const spots=(n,y0,y1,dense)=>{const l=[];for(let k=0;l.length<n&&k<n*9;k++){const f=rand()*360,y=A(y0,y1),w=level.wallAt(f,y);if(rand()>dense(f*L.deg,y,w))continue;l.push(w);}return l;},joint=(a,y)=>1-min(1,max(0,L.slab(a>PI?a-TAU:a,y,noise).edge)/.7);
  const strands=[],strand=(w,len,kind,width,tone)=>{const b=((atan2(w.n[0],-w.n[2])/TAU+1)%1)*R.BEARINGS;strands.push(w.x+w.n[0]*.015,w.y,w.z+w.n[2]*.015,len, b,kind,rand(),width, ...tone);};
  const GREEN=()=>{const k=A(.7,1.25);return [.20*k,.33*k,.09*k];},MOSS=()=>{const k=A(.75,1.2);return [.34*k,.40*k,.17*k];},ROOT=()=>{const k=A(.7,1.2);return [.34*k,.25*k,.15*k];};
  for(const w of spots(620,.6,37.8,(a,y,w)=>.35+.65*joint(a,y)))if(abs(w.n[1])<.9)strand(w,rand()<.25?A(1.6,2.8):A(.6,1.6),0,.0075,GREEN());
  for(const q of level.LIPS)for(let i=0;i<8;i++){const w=level.wallAt(q.f+(rand()-.5)*2*q.w/7.6/L.deg*.9,q.y-A(.12,.4));strand(w,A(.7,2.8),0,.008,GREEN());}
  for(let i=0;i<60;i++)strand(level.wallAt(rand()*360,-.35),A(1.5,3),0,.009,GREEN());
  for(const w of spots(420,.4,37.8,(a,y)=>.3+.7*joint(a,y))){const tone=MOSS(),len=A(.22,.62),n=8+floor(rand()*6),f=atan2(w.x,-w.z)/L.deg;for(let i=0;i<n;i++){const q=level.wallAt(f+(i-n/2+rand()*.8)*.026/8/L.deg,w.y+A(-.03,.03));strand(q,len*A(.6,1.1),1,A(.003,.0062),tone);}}
  for(const w of spots(330,.4,37.8,(a,y)=>.15+.85*joint(a,y)))for(let i=0;i<2;i++)strand({...w,y:w.y+A(-.05,.05)},A(.3,1.1),2,A(.004,.008),ROOT());
  const bone=`uniform sampler2D joints;
    vec3 J(float r,float j){return texture2D(joints,vec2((j+.5)/${chains.width}.,(r+.5)/${chains.height}.)).xyz;}
    // How a chain lies at s (0..1): between two bearings.
    vec3 bone(float s,float r,float b){float k=clamp(s,0.,1.)*${R.JOINTS}.,i=min(floor(k),${R.JOINTS-1}.),f=k-i,b0=floor(b),b1=mod(b0+1.,${R.BEARINGS}.);b0=mod(b0,${R.BEARINGS}.);return mix(mix(J(r+b0,i),J(r+b0,i+1.),f),mix(J(r+b1,i),J(r+b1,i+1.),f),fract(b));}`;
  const strandsAt=(()=>{const a=[],idx=[],S=9;for(let i=0;i<=S;i++){a.push(i/S,-1,0,0,i/S,1,0,0);if(i){const q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}
    for(let j=1;j<=S;j++)for(const side of [-1,1]){const b=a.length/4,s=(j-.35*(side+1)/2)/S,w=.75+.25*sin(j*2.4+side);a.push(s,side*.006,0,1, s,side*.032*w,.022*w,1, s,side*.032*w,-.024*w,1, s,side*.07*w,-.009*w,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field({position:new THREE.Float32BufferAttribute(new Float32Array(a.length/4*3),3),a:new THREE.Float32BufferAttribute(a,4),index:idx},{at:4,how:4,tone:3},strands,17,
      common+world+bone+`attribute vec4 a,at,how;attribute vec3 tone;varying vec3 c,p;varying float lit;
      void main(){
        float len=at.w,r=(len<.8?0.:len<1.7?1.:2.)*${R.BEARINGS}.+(how.z>.45?${R.ROWS}.:0.),far=length(cameraPosition-at.xyz);len*=1.-smoothstep(12.,16.5,far);
        float s=a.x,v=how.y,big=1.+max(0.,far-1.2)*.3;p=at.xyz+bone(s,r,how.x)*len;vec3 d=normalize(bone(s+.09,r,how.x)-bone(s-.09,r,how.x)+vec3(0.,-1e-4,0.)),e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);
        // (Each a little its own way.)
        p+=side*sin(s*7.+how.z*40.)*.016*s*len;
        if(a.w>.5){float on=v<.5?step(fract(sin(s*91.7+a.y*300.+how.z*77.)*4375.5),.72):0.;p+=(side*a.y+d*a.z+e*.02*sin(s*50.+how.z*9.))*on*(.8+.5*how.z)*min(1.9,.8+.2*big);c=tone*(.85+.5*fract(how.z*9.+s*3.));}
        else{p+=side*a.y*how.w*min(big,3.6)*(v>.5&&v<1.5?1.-.72*s*s:1.-.55*s);c=v<.5?tone*.8+vec3(.05,.02,.01):tone*(v<1.5?.65+.75*s:1.);}
        lit=max(0.,dot(normalize(e+vec3(0.,.4,0.)),sun))*.6+.25;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      common+world+light+`varying vec3 c,p;varying float lit;void main(){gl_FragColor=vec4(glow(c,lit,p),1.);}`);})();

  // ---------- tufts: they stand out of the rock at you, so that they show every way ----------
  const grass=[];
  const tuft=(w,len,fern)=>{const k=A(.75,1.25),dry=rand();grass.push(w.x-w.n[0]*.01,w.y,w.z-w.n[2]*.01,len, ...w.n,rand(), ...(fern?[.13*k,.27*k,.07*k]:dry<.4?[.46*k,.42*k,.17*k]:[.27*k,.39*k,.11*k]),fern?1:0);};
  // (One in every little field of the rock, so that there is always some before your eyes; more along the joints.)
  for(let y=.3;y<37.9;y+=.46)for(let f=0;f<360;f+=4){const w=level.wallAt(f+rand()*4,min(37.9,y+rand()*.46));if(abs(w.n[1])<.95)tuft(w,rand()<.12?A(.2,.3):A(.09,.18),rand()<.2);}
  for(const w of spots(1500,.3,37.9,joint))tuft(w,A(.1,.22),rand()<.3);
  // On his ledges: grass.
  for(const [i,q] of level.LEDGES.entries()){if(level.KINDS[i]==='tree')continue;const wide=i<4?0:1.5;for(let k=0;k<(wide?46:0);k++){const x=q.x+A(-wide,wide),z=q.z+A(-wide,wide),y=level.floorAt(x,z,q.y+.4);if(abs(y-q.y)>.35)continue;tuft({x,y,z,n:normal(x,y,z,.1)},A(.09,.2),rand()<.1);}}
  for(let i=0;i<420;i++){const a=rand()*TAU,r=A(8.4,11.6),x=sin(a)*r,z=-cos(a)*r,y=level.floorAt(x,z,.6);if(y>-.6&&y<.6)tuft({x,y,z,n:normal(x,y,z,.1)},A(.09,.22),rand()<.1);}
  const tuftsAt=(()=>{const a=[],idx=[],B=9,S=4;for(let i=0;i<B;i++){const b=a.length/4;for(let k=0;k<=S;k++){a.push(i,k/S,-1,0,i,k/S,1,0);if(k){const q=b+k*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}}
    for(let i=0;i<B;i+=2){const b=a.length/4;for(const [x,y] of [[0,-.6],[.45,.1],[-.45,.1],[0,1]])a.push(i,1+y*.09,x,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field({position:new THREE.Float32BufferAttribute(new Float32Array(a.length/4*3),3),a:new THREE.Float32BufferAttribute(a,4),index:idx},{at:4,nor:4,tone:4},grass,9.5,
      common+world+`uniform vec3 tuft[2];attribute vec4 a,at,nor,tone;varying vec3 c,p;varying float lit;float die(float x){return fract(sin(x*12.9898+nor.w*78.233)*43758.5453);}
      void main(){
        vec3 n=nor.xyz,X=normalize(cross(abs(n.y)>.8?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),Y=cross(n,X);float h=die(a.x),k=die(a.x+9.),an=a.x*.7+h*2.,fern=tone.w,on=1.-fern*step(5.5,a.x);
        vec3 r=normalize(n*(.62+.5*k)+vec3(0.,.3,0.)+(X*cos(an)+Y*sin(an))*(.3+.5*h));
        vec3 T=k>.5?tuft[1]:tuft[0];T+=.05*vec3(sin(t*3.1+an*3.),sin(t*2.3+h*20.),cos(t*2.7+k*20.));T/=1.+.12*length(T);
        // Never into the rock: pressed at it, they lie flat, spread like a star.
        float in_=dot(T,n);T-=n*min(0.,in_)*.95;r=normalize(r-n*dot(r,n)*clamp(-in_*.7,0.,.86));
        float far=length(cameraPosition-at.xyz),wide=1.+max(0.,far-1.2)*.3,s=a.y,len=at.w*(.65+.6*k)*(1.-smoothstep(6.5,9.2,length(cameraPosition-at.xyz)))*on;vec3 d=normalize(r+T*min(s,1.)+vec3(0.,-.22*s*s,0.));p=at.xyz+d*s*len;
        vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);
        if(a.w>.5){p+=side*a.z*.014*(1.-fern)*step(.45,die(3.));c=mix(vec3(.80,.72,.46),vec3(.78,.74,.70),step(.75,die(4.)));}
        else{p+=side*a.z*wide*mix(.0046,.0105*(1.15-abs(s-.42)*1.6),fern)*(1.-.8*s*(1.-fern));c=tone.rgb*(.55+.85*s)*(.8+.4*h);}
        lit=.3+.7*max(0.,dot(normalize(n+vec3(0.,.5,0.)),sun));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      common+world+light+`varying vec3 c,p;varying float lit;void main(){gl_FragColor=vec4(glow(c,lit,p),1.);}`);})();

  // ---------- his old trees: trunk and roots, branches, leaves ----------
  // from: how far a corner goes with the crown (0: where you stand, 1: the top), a leaf or not, how much with the twigs.
  const crowns=[],perches=[];
  {const pos=[],nrm=[],tint=[],from=[],idx=[],v=new V(),A2=new V(),BARK=[.34,.26,.18],OLD=[.42,.36,.28],stem=(q,y)=>max(0,min(1,(y-q.y-.75)/3.3))**1.7;
    const limb=(pts,q,c,seg,flex)=>{const path=new THREE.CatmullRomCurve3(pts.map(a=>new V(a[0],a[1],a[2]))),n=max(5,ceil(path.getLength()/.16)),F=path.computeFrenetFrames(n),b0=pos.length/3,rad=u=>{const k=u*(pts.length-1),i=min(pts.length-2,floor(k));return pts[i][3]+(pts[i+1][3]-pts[i][3])*(k-i);};
      for(let i=0;i<=n;i++){const u=i/n;path.getPoint(u,v);const r=rad(u),[f,w]=flex(u,v.y);for(let j=0;j<=seg;j++){const a=j/seg*TAU,k=r*(1+.13*noise(cos(a)*1.4+q.f,i*.5,sin(a)*1.4)+.07*cos(a*5+i*.35));A2.copy(F.normals[i]).multiplyScalar(cos(a)).addScaledVector(F.binormals[i],sin(a));pos.push(v.x+A2.x*k,v.y+A2.y*k,v.z+A2.z*k);nrm.push(A2.x,A2.y,A2.z);const d=.75+.5*abs(noise(cos(a)*3+q.f,i*.9,sin(a)*3)),m=max(0,A2.y)*max(0,noise(v.x*1.3,v.y*1.3,v.z*1.3)+.35);tint.push(c[0]*d*(1-m*.5),c[1]*d*(1+m*.35),c[2]*d*(1-m*.4));from.push(f,0,w);}
        if(i)for(let j=0;j<seg;j++){const a=b0+(i-1)*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,a+1,b,b+1);}}};
    const leaf=(x,y,z,s,f)=>{const b=pos.length/3,a=new V(A(-1,1),A(-.5,.6),A(-1,1)).normalize(),c=new V(A(-1,1),A(-.3,1),A(-1,1)).cross(a).normalize(),n=a.clone().cross(c),g=A(.6,1.35),y0=rand(),w=A(.75,1.25);
      for(const [i,j] of [[-1,0],[0,-.55],[1,0],[0,.55]]){pos.push(x+a.x*s*i+c.x*s*j,y+a.y*s*i+c.y*s*j,z+a.z*s*i+c.z*s*j);nrm.push(n.x,n.y+.5,n.z);tint.push((.22+.12*y0)*g,(.33+.05*y0)*g,.09*g);from.push(f*w,1,1);}idx.push(b,b+1,b+2,b,b+2,b+3);};
    for(const q of level.TREES){
      const l=q.line,[nx,nz]=q.n;limb(l,q,BARK,9,(u,y)=>[u<.45?0:stem(q,y),0]);
      // Roots that hold on to the rock.
      for(const [s,u] of [[1,.5],[-1,.35],[.7,-.8],[-.8,-.7],[.1,-1]]){const p=[];for(let k=0;k<7;k++){let x=l[1][0]+nz*s*k*.24+A(-.05,.05),y=l[1][1]+u*k*.22+A(-.06,.06),z=l[1][2]-nx*s*k*.24+A(-.05,.05);for(let m=0;m<4;m++){const d=rock(x,y,z)-.03,g=normal(x,y,z,.12);x-=g[0]*d;y-=g[1]*d;z-=g[2]*d;}p.push([x,y,z,k?.15*(1-k/7.5):.3]);}limb(p,q,OLD,5,()=>[0,0]);}
      // Branches, long and springy, and their leaves.
      const tips=[],crown=[];for(const [i,dx,dy,dn,len] of [[5,.9,.42,.3,1.45],[6,-1,.3,.5,1.7],[6,.3,.35,-.5,1.1],[7,.95,.4,.5,1.4],[7,-.8,.55,-.1,1.25],[8,.1,1,.2,.9],[4,.3,.2,1,1.15],[5,-.7,.25,.8,1.3]]){
        const a=l[i],p=[],f0=stem(q,a[1]),flex=u=>f0+(1-f0*.5)*.85*u**1.5;for(let k=0;k<5;k++){const u=k/4*len;p.push([a[0]+(nz*dx+nx*dn)*u+A(-.07,.07)*k,a[1]+dy*u-.12*u*u*(dy<.6?1:0)+A(-.05,.05)*k,a[2]+(-nx*dx+nz*dn)*u+A(-.07,.07)*k,a[3]*.5*(1-k*.2)+.012]);}
        limb(p,q,BARK,5,u=>[flex(u),u]);for(const k of [2,3,4,4])tips.push([p[k],flex(k/4)]);crown.push(p[4]);if(dy<.5&&perches.length<level.TREES.length*4)perches.push({x:p[3][0],y:p[3][1]+p[3][3],z:p[3][2],tree:crowns.length});}
      for(const [t,f] of tips)for(let k=0;k<25;k++){const r=.68*Math.cbrt(rand()),a=rand()*TAU,h=A(-1,1),w=sqrt(1-h*h);leaf(t[0]+cos(a)*w*r,t[1]+h*r*.62+.1,t[2]+sin(a)*w*r,A(.09,.2),min(1.25,f+.12));}
      crowns.push(crown);
    }
    const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['normal',nrm,3],['tint',tint,3],['from',from,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(idx);
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`uniform vec3 crown[2];uniform float t;attribute vec3 tint,from;varying vec3 p,n,c;varying float l;
        void main(){vec3 b=mix(crown[0],crown[1],from.z*.6)*from.x;l=from.y;p=position+b;p.y-=dot(b.xz,b.xz)*.22;p+=l*.03*vec3(sin(t*2.3+position.x*5.+position.y*3.),sin(t*2.9+position.z*7.),cos(t*2.1+position.y*6.))*(1.+4.*length(crown[1]));
          n=normal;c=tint;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:common+world+`varying vec3 p,n,c;varying float l;void main(){vec3 N=normalize(n);if(l>.5&&!gl_FrontFacing)N=-N;float day=(l>.5?.35+.65*abs(dot(N,sun)):max(0.,dot(N,sun)))*cloudy(p+O,1.);vec3 a=c*(.7+.6*tex(p.xy*1.7+p.z).r);gl_FragColor=vec4(air(a*(mix(vec3(.55,.55,.46),vec3(.85,.96,1.05),N.y*.5+.5)+vec3(1.9,1.6,1.05)*day),length(cameraPosition-p)),1.);}`}));
    o.frustumCulled=false;scene.add(o);}

  // ---------- grit and streaks of air along the rock before you: they stand still in the world, he moves past them ----------
  {const N=230,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1),a=new Float32Array(N*4);g.index=q.index;g.setAttribute('position',q.attributes.position);for(let i=0;i<N*4;i++)a[i]=rand();g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`uniform vec3 O,fast,wallAt,wallR,wallU,wallN;attribute vec4 at;varying float k;varying vec3 c;varying vec2 u;
        void main(){const float B=3.,H=.75;vec3 w=O+wallAt;vec2 m=mod(at.xy*B-vec2(dot(w,wallR),dot(w,wallU))+B*.5,B)-B*.5;float h=mod(at.z*H-dot(O,wallN),H),v=length(fast);
          vec3 p=wallAt+wallR*m.x+wallU*m.y+wallN*(h*h/H+.025),d=v>.1?fast/v:vec3(0.,1.,0.),e=cameraPosition-p;float l=length(e);vec3 s=normalize(cross(d,e)+1e-4);u=position.xy*2.;
          float big=step(.86,at.w);p+=d*position.y*max(.012,v*mix(.026,.044,at.w))+s*position.x*mix(.007,.013,big);
          k=smoothstep(1.2,5.,v)*(1.-smoothstep(1.1,1.5,max(abs(m.x),abs(m.y))))*smoothstep(.12,.3,l)*mix(.95,.5,big);c=fract(at.w*7.)>.4?vec3(.96,.90,.74):vec3(.24,.18,.12);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying float k;varying vec3 c;varying vec2 u;void main(){/* A bright head, a tail that fades: one sees which way. */float f=u.y*.5+.5,w=abs(u.x)/max(.08,f),a=k*pow(f,2.2)*(1.-w*w)*(1.-smoothstep(.93,1.,f));if(a<.01||w>1.)discard;gl_FragColor=vec4(c,a);}`}));
    o.frustumCulled=false;o.renderOrder=4;scene.add(o);}

  // ---------- each step, each frame ----------
  const n=[0,0,1];
  function step(dt,tug,v){chains.step(dt,tug,v);for(const q of tufts)q.step(dt,tug,v);for(const q of trees)q.step(dt,tug,v);}
  function view(camera,M){
    joints.needsUpdate=true;tufts.forEach((q,i)=>U.tuft.value[i].fromArray(q.at));trees.forEach((q,i)=>U.crown.value[i].fromArray(q.at));U.fast.value.set(-M.S.v[0],-M.S.v[1],-M.S.v[2]);
    const c=camera.position,w=level.wallAt(atan2(c.x,-c.z)/L.deg,min(45,c.y)),l=hypot(w.n[0],w.n[2])||1;for(let i=0;i<3;i++)n[i]+=((i===1?0:w.n[i]/l)-n[i])*.12;
    U.wallAt.value.set(w.x,c.y,w.z);U.wallN.value.set(n[0],0,n[2]).normalize();U.wallR.value.set(U.wallN.value.z,0,-U.wallN.value.x);strandsAt.pick(c);tuftsAt.pick(c);
  }
  return {step,view,perches,crowns,stats:{strands:strands.length/11,tufts:grass.length/12},get bend(){return trees[1].at;},get tip(){return tufts[0].at;}};
}
