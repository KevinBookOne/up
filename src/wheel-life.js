'use strict';
// WHAT LIVES AND MOVES ROUND HIS MACHINES (wheel-scene.js makes it): the glow of the lamps, his armour where the rock is whole, stones that hover before the broken bed, grass, ferns and vines, birds that fly up as the claw falls in, dust, rust, drops, motes in the low sun. Browser only.
// wheelLife(scene, level, o): o: {sky, metal(how), stone: the rock's material, F: metres to his rock, coarse}. -> {step(dt, play), view(camera, dt, play), puff(at, n, how), birds(at): those near it fly}.
function wheelLife(scene,level,o){
  const V=THREE.Vector3,M4=THREE.Matrix4,{sky}=o,{U,glsl,corner}=sky,R=wheelRules,S=wheelShape,X=level.machine,rockAt=level.stone,{min,max,abs,sin,cos,PI,hypot,exp,floor,sqrt,atan2,pow}=Math,TAU=2*PI,AX=R.AXLE;
  let seed=13579;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  const grad=(F,x,y,z,e=.12)=>{const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];};
  // The rock from a place on, that way: {x,y,z,n} or null.
  function hit(F,x,y,z,d,far=40){let t=0;while(t<far){const q=F(x+d[0]*t,y+d[1]*t,z+d[2]*t);if(q<.02){const a=[x+d[0]*t,y+d[1]*t,z+d[2]*t];return {x:a[0],y:a[1],z:a[2],n:grad(F,...a)};}t+=max(.04,q*.7);}return null;}

  // ---------- the lamps' glow ----------
  {const L=sky.LAMPS,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),n=L.length,a=new Float32Array(n*4),b=new Float32Array(n);g.index=q.index;g.setAttribute('position',q.attributes.position);L.forEach((l,i)=>{a.set([l[0],l[1],l[2],[5.5,2.6,1.7,1.5,1.5,10][i]],i*4);b[i]=[.62,.50,.42,.40,.40,1.35][i];});
    g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('how',new THREE.InstancedBufferAttribute(b,1));g.instanceCount=n;
    const e=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 at;attribute float how;varying vec2 u;varying float k;void main(){u=position.xy;vec3 d=cameraPosition-at.xyz;float l=length(d);k=how*smoothstep(.6,5.,l)*(at.w>9.?.22+.78*smoothstep(14.,52.,l):1.);vec4 v=viewMatrix*vec4(at.xyz+d/l*min(1.3,l*.3),1.);v.xy+=position.xy*at.w*(1.+l*.004);gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform float t;varying vec2 u;varying float k;void main(){float r=length(u),a=pow(max(0.,1.-r),2.6)*.75+.9*exp(-r*r*70.);gl_FragColor=vec4(vec3(1.,.50,.16)*a*k*(.94+.06*sin(t*6.1)),1.);}`}));
    e.frustumCulled=false;e.renderOrder=5;scene.add(e);}

  // ---------- his armour: rows of steel scales over the whole rock ----------
  {const k=wheelMesh(),F=o.coarse,OUT=[[-2.6,-1.3],[0,-3.4],[2.6,-1.3],[2.75,2.4],[2.2,3.2],[-2.2,3.2],[-2.75,2.4]];let n=0;
    for(const [y0,y1,z0,z1,thin] of [[-66,-14,-62,14,.12],[-60,96,-116,-52,.20],[84,134,-40,34,.22]])for(let y=y0,j=0;y<y1;y+=4.3,j++)for(let z=z0+(j%2)*2.75;z<z1;z+=5.5){
      const edge=min(y-y0,y1-y,z-z0,z1-z)/9;if(rand()<thin+.5*max(0,1-edge)+(sin(y*.13+z*.09)>.72?.7:0))continue;const h=hit(F,60,y,z,[-1,0,0],160);if(!h||h.n[0]<.45)continue;
      const nz=h.n[2],nx=h.n[0],l=hypot(nx,nz),m=k.move(h.x+.25*nx,y,h.z+.25*nz,0,atan2(-nz/l,nx/l),0).multiply(k.move(0,0,0,A(-.05,.05),A(-.05,.05),-.11+A(-.05,.04)-.35*max(-.4,min(.4,h.n[1])))),s=A(.95,1.08);m.scale(new V(1,s,s));k.plate(m,OUT,-.12,.16,8,{b:.09,dice:rand(),cut:3});k.bolt(m.clone().multiply(k.move(.16,2.1,0)),.30,.2,8,false,.5);n++;}
    const e=new THREE.Mesh(k.done(),o.metal({moss:1}));e.frustumCulled=false;scene.add(e);sky.cast(e);}

  // ---------- stones that hover before the bed: here the rock has burst ----------
  const floats=[];
  {const noise=level.crag.noise;for(const [f,r,x,s] of [[124,37,7.4,2.9],[131,33.4,10.4,.9],[118,33.2,9.6,.6],[137,36.8,11.5,.5],[176,40,7.6,3.4],[184,35.6,12.0,1.1],[170,35.2,10.4,.55],[188,38.2,13.5,.45],[272,38,8.4,2.5],[280,33.8,11.4,.8],[266,33.4,10.2,.5]]){
      const g=new THREE.IcosahedronGeometry(1,7),P=g.attributes.position,n=P.count,H=new Float32Array(n*3),v=new V(),d0=rand()*50,sx=A(.8,1.25),sy=A(.7,1.05),sz=A(.8,1.2);
      const cuts=Array.from({length:9},()=>new V(A(-1,1),A(-1,1),A(-1,1)).normalize().multiplyScalar(1).toArray().concat(A(.66,.95)));
      for(let i=0;i<n;i++){v.fromBufferAttribute(P,i);let q=1;for(const c of cuts){const k=v.x*c[0]+v.y*c[1]+v.z*c[2];if(k>c[3])q=min(q,c[3]/k);}q*=1+.07*noise(v.x*3+d0,v.y*3,v.z*3);P.setXYZ(i,v.x*q*sx*s,v.y*q*sy*s,v.z*q*sz*s);H.set([9,(d0*.37)%1,.95],i*3);}
      g.setAttribute('how',new THREE.BufferAttribute(H,3));g.computeVertexNormals();const a=f*PI/180,e=new THREE.Mesh(g,o.floating),at=new V(x,AX[1]+r*sin(a),AX[2]+r*cos(a));e.position.copy(at);e.frustumCulled=false;scene.add(e);sky.cast(e);floats.push({e,at,p:rand()*TAU,w:A(.25,.5),turn:A(-.04,.04)});}}

  // ---------- grass, ferns, vines ----------
  // On rock: a tuft: [x,y,z, how long, n.., dice, kind]; a vine: where it hangs from.
  const tufts=[],vines=[],TW=9,VW=8,clear=(x,y,z)=>{const h=R.CHAIN;return hypot(x-h.x,z-h.z)>1.25&&X.F(x,y,z)>.18;};
  const tuft=(x,y,z,n,len,kind)=>{if(clear(x,y,z))tufts.push(x,y,z,len,n[0],n[1],n[2],rand(),kind);},vine=(x,y,z,n,len)=>vines.push(x+n[0]*.04,y,z+n[2]*.04,len,n[0],0,n[2],rand());
  // On the ledges, thick at their backs and rims; on what looks up in the rock; in the seams.
  for(const q of level.crag.LEDGES)for(let i=0;i<(q.w>5?900:300);i++){const x=q.x+A(-1,1)*q.w*1.1,z=level.crag.left(x,q.y)-A(-.6,1)*q.d,y=level.floorAt(x,z,q.y+.7,.6);if(abs(y-q.y)>.6)continue;const n=grad(rockAt,x,y,z);if(n[1]<.6)continue;const way=min(1,hypot((x-q.x)/q.w,(level.crag.left(x,q.y)-q.d*.5-z)/q.d*1.6)*1.3);if(rand()>.25+.75*way)continue;tuft(x,y-.02,z,n,A(.10,.30)*(.6+.5*way),rand()<.16?1:0);}
  for(let i=0;i<9000;i++){const left=rand()<.45,x=left?A(8,46):A(11,14),y=A(-14,82),z=left?28:A(-44,31),h=hit(rockAt,x,y,left?22:z,left?[0,0,1]:[-1,0,0],24);if(!h)continue;const up=h.n[1];if(up<.18&&rand()<.86||h.y>61.5&&h.y<66&&h.z>-11&&h.x<4)continue;const e=level.crag.forms(h.x,h.y,h.z).edge;if(up<.4&&e>.34)continue;tuft(h.x,h.y,h.z,h.n,up>.4?A(.14,.42):A(.12,.30),rand()<(up>.35?.34:.2)?1:0);}
  for(const q of level.crag.LEDGES)for(let i=0;i<(q.w>5?90:46);i++){const x=q.x+A(-1,1)*q.w*.98,z=level.crag.left(x,q.y)-q.d-1.6,h=hit(rockAt,x,q.y-A(.12,.6),z,[0,0,1],6);if(h&&abs(x-R.CHAIN.x)>.9)vine(h.x,h.y,h.z,h.n,A(.5,3.0));}
  for(let i=0;i<4200;i++){const left=rand()<.35,x=left?A(8,46):14,y=A(-10,82),z=left?22:A(-44,31),h=hit(rockAt,x,y,z,left?[0,0,1]:[-1,0,0],26);if(!h||h.n[1]>-.12||h.y>58&&h.z>-12&&h.x<4.5)continue;vine(h.x,h.y,h.z,h.n,A(.5,2.8));}
  // From the planks, the beams, the sleeve.
  for(let i=0;i<46;i++){const z=A(-9,30);vine(z>15?3.55:2.83,S.ROOF-A(.15,.9),z,[1,0,0],A(.4,2.2));}
  for(let i=0;i<54;i++){const s=A(-12.6,-.6),side=rand()<.35?1:-1,q=S.along(s,side*1.86,S.DECK-A(.2,.5));if(side<0||abs(s+10.5)>1.6)vine(...q,[S.SIDE[0]*side,0,S.SIDE[1]*side],A(.4,1.9));}
  for(let i=0;i<26;i++){const z=A(-33,-28);vine(6.86,49.7-A(0,.2),z,[1,0,0],A(.5,2.4));}
  function field(shape,idx,all,w,near,vertex){
    const g=new THREE.InstancedBufferGeometry(),n=all.length/w,own=[new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),new THREE.InstancedBufferAttribute(new Float32Array(n*4),4),new THREE.InstancedBufferAttribute(new Float32Array(n),1)];g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(shape.length/4*3),3));g.setAttribute('a',new THREE.Float32BufferAttribute(shape,4));g.setIndex(idx);['at','nor','kind'].forEach((k,i)=>{own[i].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,own[i]);});
    const e=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:corner+vertex,fragmentShader:glsl+`varying vec3 c,p,g;varying float day;void main(){vec3 d=normalize(p-cameraPosition);float back=pow(max(dot(d,sunAt),0.),3.);gl_FragColor=vec4(develop(air(c*(ambient(g)*1.7+lamps(p,g)*.8+SUNLIGHT*day*(.22+.34*back)),p)),1.);}`}));e.frustumCulled=false;scene.add(e);let was=null;
    return {n,pick(c){if(was&&hypot(c.x-was[0],c.y-was[1],c.z-was[2])<1.5)return;was=[c.x,c.y,c.z];let m=0;for(let i=0;i<n;i++){const q=i*w;if((all[q]-c.x)**2+(all[q+1]-c.y)**2+(all[q+2]-c.z)**2>near*near)continue;for(let j=0;j<4;j++){own[0].array[m*4+j]=all[q+j];own[1].array[m*4+j]=all[q+4+j];}own[2].array[m]=w>8?all[q+8]:0;m++;}g.instanceCount=m;for(const b of own)b.needsUpdate=true;}};
  }
  const G=`attribute vec4 a,at,nor;attribute float kind;uniform vec3 flow;varying vec3 c,p,g;varying float day;float die(float x){return fract(sin(x*12.9898+nor.w*78.233)*43758.5453);}`;
  const grass=(()=>{const a=[],idx=[],B=13,Q=4;for(let i=0;i<B;i++){const b=a.length/4;for(let k=0;k<=Q;k++){a.push(i,k/Q,-1,0,i,k/Q,1,0);if(k){const q=b+k*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}}
    // (A fern: leaflets along its fronds.)
    for(let i=0;i<7;i++)for(let j=0;j<9;j++)for(const s of [-1,1]){const b=a.length/4,q=.14+j*.095;a.push(i,q,0,1,i,q+.05,s*.55,2,i,q-.02,s*.6,3,i,q+.03,s,4);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field(a,idx,tufts,TW,46,G+`void main(){vec3 n=nor.xyz,X=normalize(cross(abs(n.y)>.8?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),Y=cross(n,X);float h=die(a.x),k=die(a.x+9.),an=a.x*.571+h*2.,fern=step(.5,kind),leaf=step(.5,a.w),on=mix(1.-leaf,1.-(1.-leaf)*step(6.5,a.x),fern);
      vec3 r=normalize(n*(.55+.5*k)+vec3(0.,.42,0.)+(X*cos(an)+Y*sin(an))*(.34+.5*h)*(1.+.7*fern)),w=vec3(.10,0.,.16)+flow*.035;float l=length(w);w*=.7+.3*sin(t*2.6+at.x*.9+at.y*.7+nor.w*3.);
      float far=length(cameraPosition-at.xyz),s=a.y,len=at.w*(.62+.6*k)*(1.-smoothstep(34.,45.,far))*on*(1.+.35*fern);vec3 d=normalize(r+w*s*1.6+vec3(0.,-(.25+.65*fern)*s*s,0.));p=at.xyz+d*s*len+n*.01;
      vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);g=normalize(n+vec3(0.,.5,0.));float wide=min(3.4,1.+max(0.,far-1.6)*.16),tone=die(3.7);
      vec3 green=mix(vec3(.055,.085,.018),vec3(.165,.150,.045),step(.52,tone)*(1.-fern)+.35*h);if(leaf>.5){float ww=.20*len*(1.05-s)*(.8+.3*k);p+=(side*a.z+d*(a.w<1.5?0.:a.w<2.5?.22:a.w<3.5?-.12:.06))*ww;c=green*vec3(.75,1.,.7)*(.65+.7*s);}
      else{p+=side*a.z*wide*mix(.0052,.0036,fern)*(1.-.82*s);c=green*(.35+1.0*s);}
      vec4 q=sunMat*vec4(at.xyz+n*.12+sunAt*.1,1.);day=step(q.z-.0006,texture2D(sunMap,q.xy).r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`);})();
  const hanging=(()=>{const a=[],idx=[],Q=12;for(let i=0;i<=Q;i++){a.push(i/Q,-1,0,0,i/Q,1,0,0);if(i){const q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}let s0=77;const r=()=>((s0=Math.imul(1664525,s0)+1013904223>>>0)/4294967296);
    for(let j=1;j<=64;j++){const side=r()<.5?1:-1,b=a.length/4,q=.32+.62*r(),s=(j-.5+1.6*r())/67,o=(r()-.5)*.05,w=.7+.6*r();a.push(s,side*.004+o,.012*q,1,s,side*.036*q+o,.040*q*w,1,s,side*.030*q+o,-.036*q*w,1,s,side*.085*q+o,-.030*q,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field(a,idx,vines,VW,75,G+`void main(){vec3 n=nor.xyz,W=normalize(vec3(-n.z,0.,n.x)+1e-4);float far=length(cameraPosition-at.xyz),s=a.x,len=at.w*(1.-smoothstep(58.,74.,far)),big=1.+max(0.,far-1.6)*.075;vec3 w=vec3(.05,0.,.09)*(.6+.4*sin(t*1.7+at.z+nor.w*6.))+flow*.05;
      vec3 d=normalize(vec3(0.,-1.,0.)+w*(.4+s)*1.6);p=at.xyz+d*s*len+n*(.05+.05*s)*len*.4+W*sin(s*7.+nor.w*40.)*.022*len*s;vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);
      vec3 green=mix(vec3(.022,.042,.010),vec3(.070,.082,.020),fract(nor.w*7.3));if(a.w>.5){float on=step(fract(sin(s*91.7+nor.w*77.)*4375.5),.8);p+=(side*a.y+d*a.z)*on*(.9+.8*nor.w)*min(2.6,big);c=green*(.55+.9*fract(nor.w*9.+s*7.));}else{p+=side*a.y*.008*min(big,3.6)*(1.-.5*s);c=vec3(.045,.032,.014);}
      g=normalize(n+vec3(0.,.3,0.));vec4 q=sunMat*vec4(at.xyz+n*.15+sunAt*.1,1.);day=step(q.z-.0006,texture2D(sunMap,q.xy).r);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`);})();

  // ---------- dust, rust, drops ----------
  const N=900,P=new Float32Array(N*3),C=new Float32Array(N*4),Z=new Float32Array(N),bits=Array.from({length:N},()=>({on:false,p:[0,0,0],v:[0,0,0],t:0,life:1,s:.1,k:0}));let next=0;
  const KIND={dust:{G:.35,AIR:2.0,S:[.22,.62],L:[1.4,3.0],a:.20,c:[.75,.60,.45]},rust:{G:9,AIR:.25,S:[.02,.055],L:[1.2,2.6],a:1,c:[.20,.095,.04]},crumb:{G:12,AIR:.1,S:[.025,.07],L:[1.4,2.6],a:1,c:[.22,.18,.13]},drop:{G:13,AIR:.05,S:[.018,.03],L:[1,1.8],a:.8,c:[.7,.62,.6]},leaf:{G:1.6,AIR:1.6,S:[.04,.08],L:[2,4],a:1,c:[.10,.12,.03]}};
  function puff(at,n,{kind='dust',wide=.4,v=.6,out=[0,0,0]}={}){const K=KIND[kind];for(let i=0;i<n;i++){const b=bits[next=(next+1)%N];Object.assign(b,{on:true,k:K,t:0,life:A(...K.L),s:A(...K.S),p:[at[0]+A(-wide,wide),at[1]+A(-wide,wide)*.6,at[2]+A(-wide,wide)],v:[A(-v,v)+out[0],A(-.3,.6)*v+out[1],A(-v,v)+out[2]],b:A(.75,1.2)});}}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(P,3));pg.setAttribute('tint',new THREE.BufferAttribute(C,4));pg.setAttribute('size',new THREE.BufferAttribute(Z,1));for(const k of ['position','tint','size'])pg.attributes[k].setUsage(THREE.DynamicDrawUsage);
  const pixelScale={value:900}/* a metre, one metre off, in pixels */,points=new THREE.Points(pg,new THREE.ShaderMaterial({uniforms:{...U,pixelScale},transparent:true,depthWrite:false,vertexShader:corner+`uniform float pixelScale;attribute vec4 tint;attribute float size;varying vec4 c;varying float soft;void main(){vec4 v=viewMatrix*vec4(position,1.);vec4 q=sunMat*vec4(position,1.);float day=step(q.z-.0006,texture2D(sunMap,q.xy).r),s=max(dot(normalize(position-cameraPosition),sunAt),0.);soft=step(.1,size);c=vec4(develop(tint.rgb*(vec3(.34,.32,.42)+SUNLIGHT*day*(.20+.75*pow(s,4.)*soft))),tint.a*smoothstep(.25,.9,-v.z));gl_Position=tint.a>0.?projectionMatrix*v:vec4(2.,2.,2.,1.);gl_PointSize=clamp(pixelScale*size/max(.1,-v.z),1.5,420.);}`,
    fragmentShader:`varying vec4 c;varying float soft;void main(){float r=length(gl_PointCoord-.5)*2.,a=mix(1.-smoothstep(.8,1.,r),pow(max(0.,1.-r),1.6),soft);if(a*c.a<.004)discard;gl_FragColor=vec4(c.rgb,c.a*a);}`}));points.frustumCulled=false;points.renderOrder=4;scene.add(points);
  function fall(dt,u){for(const b of bits){if(!b.on)continue;const K=b.k;b.t+=dt;if(b.t>b.life){b.on=false;continue;}for(let j=0;j<3;j++){b.v[j]+=(-(j===1?K.G:0)+K.AIR*((j===1?0:-u[j]*.12)-b.v[j]))*dt;b.p[j]+=b.v[j]*dt;}}}
  function lay(){bits.forEach((b,i)=>{const k=b.on?b.t/b.life:1,K=b.k||KIND.dust,soft=K===KIND.dust;P[i*3]=b.p[0];P[i*3+1]=b.p[1];P[i*3+2]=b.p[2];Z[i]=b.s*(soft?1+2.2*k:1);C[i*4]=K.c[0]*(b.b||1);C[i*4+1]=K.c[1]*(b.b||1);C[i*4+2]=K.c[2]*(b.b||1);C[i*4+3]=b.on?K.a*(soft?min(1,k*8)*(1-k)**1.3:k>.85?(1-k)/.15:1):0;});for(const k of ['position','tint','size'])pg.attributes[k].needsUpdate=true;}
  // Motes in the low sun, close to you: they stand still while he moves.
  {const n=420,g=new THREE.BufferGeometry(),a=new Float32Array(n*3),b=new Float32Array(n);for(let i=0;i<n;i++){a.set([rand(),rand(),rand()],i*3);b[i]=rand();}g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('dice',new THREE.BufferAttribute(b,1));
    const e=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,pixelScale},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:corner+`uniform float pixelScale;uniform vec3 O;attribute float dice;varying float k;void main(){vec3 B=vec3(16.,11.,16.),q=mod(position*B-O*vec3(1.,1.,.02)+vec3(.35*t+.3*sin(t*.5+dice*40.),.2*sin(t*.4+dice*90.),.2*t)-cameraPosition+B*.5,B)-B*.5,p=q+cameraPosition;float l=length(q);vec4 c=sunMat*vec4(p,1.);k=step(c.z-.0006,texture2D(sunMap,c.xy).r)*smoothstep(.5,1.6,l)*(1.-smoothstep(5.,8.,l))*(.25+1.6*pow(max(dot(q/l,sunAt),0.),3.))*(.4+.6*dice);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=clamp(pixelScale*(.008+.012*dice)/max(.2,gl_Position.w),1.,9.);}`,
      fragmentShader:`varying float k;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.66,.34)*k*(1.-smoothstep(.3,1.,r))*.55,1.);}`}));e.frustumCulled=false;e.renderOrder=6;scene.add(e);}

  // ---------- birds ----------
  // They sit on the claw's block, on the gallows, on the planks' end; when the claw falls in, those near it fly up, make a round over the depth, and come back.
  const HOMES=[...Array.from({length:7},()=>[A(3.8,6.6),52.72,A(-32.8,-28.6)]),...Array.from({length:5},(_,i)=>{const q=S.along(-10.5,-1.4+i*.62,40.78);return q;}),[.2,S.ROOF+1.26,-10.1],[1.4,S.ROOF+1.26,-10.1],[-.9,S.ROOF+1.26,-10.1]],birds=HOMES.map((h,i)=>({h,p:[...h],v:[0,0,0],st:'sits',t:rand()*9,yaw:rand()*TAU,go:rand()*.4,r:A(7,16),w:A(.8,1.3)}));
  const flock=(()=>{const g=new THREE.InstancedBufferGeometry(),Q=[[0,.02,-.11],[.035,.01,0],[-.035,.01,0],[0,-.03,0],[0,.03,.12],[.03,.02,-.05],[.03,.02,.05],[.26,.02,.02],[-.03,.02,-.05],[-.03,.02,.05],[-.26,.02,.02],[0,.03,.1],[.04,.03,.2],[-.04,.03,.2]];g.setAttribute('position',new THREE.Float32BufferAttribute(Q.flat(),3));g.setIndex([0,1,3,0,3,2,0,2,1,1,4,3,3,4,2,2,4,1,5,6,7,8,10,9,11,12,13]);
    const at=new THREE.InstancedBufferAttribute(new Float32Array(birds.length*4),4),how=new THREE.InstancedBufferAttribute(new Float32Array(birds.length*2),2);g.setAttribute('at',at);g.setAttribute('how',how);g.instanceCount=birds.length;
    const e=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 at;attribute vec2 how;varying vec3 c,p;void main(){vec3 q=position;float w=abs(q.x)/.26,a=how.x;q.y+=w*w*a*.24;q.x*=mix(.28,1.,how.y)*(1.-.25*w*abs(a));q*=1.9;float s=sin(at.w),k=cos(at.w);q.xz=vec2(q.x*k+q.z*s,-q.x*s+q.z*k);c=mix(vec3(.030,.028,.036),vec3(.42,.38,.34),step(q.y,-.03)*.6+.25*w);p=at.xyz+q;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:glsl+`varying vec3 c,p;void main(){gl_FragColor=vec4(develop(air(c*vec3(1.1,.85,.75),p)),1.);}`}));e.frustumCulled=false;scene.add(e);
    return ()=>{birds.forEach((b,i)=>{const f=b.st==='sits'?0:1;at.setXYZW(i,b.p[0],b.p[1]+.06,b.p[2],b.yaw);how.setXY(i,f?sin(b.t*(b.st==='flies'&&b.t>2.2&&b.t<5?5:26)):0,f);});at.needsUpdate=how.needsUpdate=true;};})();
  function rouse(at,far){let n=0;for(const b of birds)if(b.st==='sits'&&hypot(b.p[0]-at[0],b.p[1]-at[1],b.p[2]-at[2])<far){b.st='waits';b.t=-b.go;n++;}return n;}
  function fly(dt){
    for(const b of birds){b.t+=dt;if(b.st==='waits'){if(b.t>=0){b.st='flies';b.t=0;b.from=[...b.p];}continue;}
      if(b.st==='flies'){
        // Up and out, a wide round over the depth, and home.
        const T=9.5*b.w,u=min(1,b.t/T),a=u*TAU*1.05,k=sin(PI*u)**.7,q=[b.h[0]+b.r*(1-cos(a))*.9+2*k,b.h[1]+5*k*(1+.25*sin(a*2))+1.2*sin(b.t*1.3)*k,b.h[2]+b.r*1.25*sin(a)];b.yaw=atan2(-(q[0]-b.p[0]),-(q[2]-b.p[2]));b.p=q;if(u>=1){b.st='sits';b.p=[...b.h];b.yaw=rand()*TAU;}}
      else if(b.t>3+b.go*9){b.t=rand()*2;if(rand()<.5)b.yaw+=A(-1.2,1.2);}
    }
  }

  // ---------- each step: what comes loose, and when ----------
  let last=-1,trick=0,eye=[30,2,30];const near=(r,f,x)=>S.spot(r,f,x);
  // -> what there is to hear: 'clack' (the claw has fallen in), 'birds'.
  function step(dt,G){
    const {n,s}=R.when(G.t),M=G.M,u=M.S.v,ev=[];fall(dt,u);fly(dt);
    const list=R.coming(G.t),w=list.find(q=>q.name==='wheel'),r=list.find(q=>q.name!=='wheel'),fast=w&&w.wait<=0;
    // It trembles before it goes, and as it goes: dust out of the roots of the teeth, rust off the rim, near you and where the claw drives.
    if(w){trick+=dt*(w.wait>0?26*w.near:90);while(trick>1){trick--;const f=atan2(eye[1]-AX[1],eye[2]-AX[2])+A(-.42,.42),q=near(A(17.6,21.6),f,A(3.4,7.1));if(rand()<.55)puff(q,1,{kind:'rust',wide:.1,v:.3});else puff(q,1,{wide:.25,v:.25});if(rand()<.35)puff(near(A(21,25),-PI*.62+A(-.12,.12),A(3.6,6.8)),1,{wide:.4,v:.5});}}
    if(s>=R.CLACK&&s-dt<R.CLACK){ev.push('clack');puff(near(23.4,PI*.955,5),26,{wide:1.1,v:1.6});puff(near(23.4,PI*.955,5.8),20,{kind:'rust',wide:.8,v:1.8});puff(near(21.7,atan2(eye[1]-AX[1],eye[2]-AX[2]),6),9,{wide:1.4,v:.6});if(rouse([5,51,-30],9))ev.push('birds');}
    if(r&&rand()<dt*(r.wait>0?16:40)){const q=S.along(.3,A(-1.4,1.4),A(33.2,35.4));puff(q,1,{kind:rand()<.4?'drop':'dust',wide:.2,v:.3});}
    if(s>=R.AT.lands&&s-dt<R.AT.lands){for(let i=0;i<16;i++){const h=hit(rockAt,14,eye[1]+A(-3,12),eye[2]+A(-9,9),[-1,0,0],30);if(h)puff([h.x+.1,h.y,h.z],2,{kind:rand()<.4?'crumb':'dust',wide:.3,v:.4,out:[.4,0,0]});}if(rouse(S.along(-10.5,0,40.8),4))ev.push('birds');}
    // Where it is wet: drops from under the planks and the arm.
    if(rand()<dt*5){const z=A(-8,28);puff([A(0,2.6),S.ROOF-.5,z],1,{kind:'drop',wide:.05,v:.05});}
    return ev;
  }
  function view(camera,dt,G,t){eye=[camera.position.x,camera.position.y,camera.position.z];grass.pick(camera.position);hanging.pick(camera.position);lay();flock();const size=renderer_.getDrawingBufferSize(size2);pixelScale.value=size.y/(2*Math.tan(camera.fov*PI/360));
    for(const f of floats){f.e.position.set(f.at.x+.12*sin(t*f.w*.7+f.p),f.at.y+.30*sin(t*f.w+f.p),f.at.z);f.e.rotation.set(.12*sin(t*f.w*.6+f.p),f.p+t*f.turn,.1*cos(t*f.w*.5));f.e.updateMatrix();}}
  const renderer_=o.renderer,size2=new THREE.Vector2();
  return {step,view,puff,rouse,stats:{tufts:tufts.length/TW,vines:vines.length/VW}};
}
