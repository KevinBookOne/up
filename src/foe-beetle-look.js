'use strict';
// HOW THE SHIELD BEETLES OF ONE HERD LOOK (foe-beetle.js): each drawn by foe-beetle-body.js; here: the real scales of his armour round their seats, what lies under them, dust, fire, light.
// beetleScale: the triangles of a real scale, in its own metres (x aside, y to its upper end, z out of it), pure. beetleStuff: the light where it lives, the noise, the scales' stuff.
// beetleLook(scene, level, H): draws a herd: .view(camera, dt, on, clock) each picture, .on(e): what happens (W/beetle2/EVENTS.md).
const beetleScale=(()=>{
  const {sin,cos,abs,max,min,PI,hypot,sqrt,pow,floor,exp}=Math,R=beetleRules,{add,sub,dot,unit,cross,mix}=R,L=2.25,IRON=0,BRONZE=2,BIG=.72;/* BIG: so large they are here, beside it */
  const hash=(x,y,n=0)=>{let h=Math.imul(floor(x),374761393)^Math.imul(floor(y),668265263)^Math.imul(floor(n),1274126177);h=Math.imul(h^h>>>13,1103515245);h=Math.imul(h^h>>>15,1911520717);return ((h^h>>>16)>>>0)/4294967296;};
  const noise=(x,y,n=0)=>{const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return (hash(i,j,n)*(1-u)+hash(i+1,j,n)*u)*(1-v)+(hash(i,j+1,n)*(1-u)+hash(i+1,j+1,n)*u)*v;};
  // P: places, N: ways out, Q: [aside, up: its own metres, metres to an edge, what it is made of], T: [which one 0..1, how open to the sky, rust, inside: its light falls on it], B: bone.
  class Bag{constructor(){this.P=[];this.N=[];this.Q=[];this.T=[];this.B=[];this.I=[];this.bone=0;}
    v(p,n,q,t){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.Q.push(q[0],q[1],q[2],q[3]);this.T.push(t[0],t[1],t[2],t[3]);this.B.push(this.bone);return this.B.length-1;}
    f(a,b,c){this.I.push(a,b,c);}}
  // A plate `thick` metres thick: front, back and rim.
  function plate(b,at,nx,ny,thick,stuff,t){
    const G=[],m=nx+1;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)G.push(at(i/nx,j/ny));
    const p=(i,j)=>G[max(0,min(ny,j))*m+max(0,min(nx,i))][0],nor=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)nor.push(unit(cross(sub(p(i,j+1),p(i,j-1)),sub(p(i+1,j),p(i-1,j)))));
    const F=[],B=[];G.forEach((g,k)=>{const n=nor[k];F.push(b.v(g[0],n,[g[1],g[2],g[3],stuff],[t[0],t[1],t[2],0]));B.push(b.v(add(g[0],n,-thick),n.map(v=>-v),[g[1]+7,g[2],g[3]+.2,stuff],[t[0],t[1]*.7,min(1,t[2]+.2),1]));});
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*m+i,c=a+1,d=a+m,e=d+1;b.f(F[a],F[c],F[e]);b.f(F[a],F[e],F[d]);b.f(B[a],B[e],B[c]);b.f(B[a],B[d],B[e]);}
    const ring=[];for(let i=0;i<nx;i++)ring.push(i);for(let j=0;j<ny;j++)ring.push(j*m+nx);for(let i=nx;i>0;i--)ring.push(ny*m+i);for(let j=ny;j>0;j--)ring.push(j*m);
    for(let k=0;k<ring.length;k++){const a=ring[k],c=ring[(k+1)%ring.length],pa=G[a][0],pc=G[c][0],o=unit(cross(nor[a],sub(pc,pa))),w=[a,c].map(g=>[b.v(G[g][0],o,[G[g][1],G[g][2],.015,stuff],[t[0],t[1],t[2],0]),b.v(add(G[g][0],nor[g],-thick),o,[G[g][1],G[g][2],.05,stuff],[t[0],t[1]*.8,t[2],.5])]);b.f(w[0][0],w[0][1],w[1][0]);b.f(w[1][0],w[0][1],w[1][1]);}
  }
  function dome(b,c,z,r,h,stuff,t,n=10){const x=unit(cross(abs(z[1])>.9?[1,0,0]:[0,1,0],z)),y=cross(z,x),K=[[1,-.25],[1,.22],[.78,.68],[.40,.94]].map(([q,k])=>Array.from({length:n},(_,m)=>{const a=m/n*2*PI,e=add(x.map(v=>v*cos(a)),y,sin(a));return b.v(add(add(c,e,r*q),z,h*k),unit(add(e.map(v=>v*(q>.9?1:q)),z,k*1.1)),[q,k,q>.9?.05:.4,stuff],t);})),top=b.v(add(c,z,h),z,[0,1,.4,stuff],t);
    for(let j=1;j<4;j++)for(let m=0;m<n;m++){const e=(m+1)%n;b.f(K[j-1][m],K[j-1][e],K[j][m]);b.f(K[j][m],K[j-1][e],K[j][e]);}for(let m=0;m<n;m++)b.f(K[3][m],K[3][(m+1)%n],top);}
  // Its outline as a scale: half as wide as this, t of the way down.
  const wide=t=>.98*(t<.52?.94+.06*sin(t/.52*PI*.5):max(0,1-pow((t-.52)/.49,1.55))),bulge=(e,h,k,u,v)=>-.20*e*e*h+.13*sin(k*PI)-.06*k+(noise(u*1.6+4,v*1.6,3)-.5)*.05+(noise(u*4.1,v*4.1,8)-.5)*.016;
  // A real scale; i: no two are alike.
  function scale(b,i,M){
    const o=b.B.length;b.bone=0;plate(b,(q,k)=>{const x=q*2-1,e=abs(x),h=wide(k)*(1+.05*(noise(k*3+i*7,x,i)-.5)),u=x*h,v=(.5-k)*L;return [[u,v,bulge(e,h,k,u+i*3.7,v)+.03*(noise(u*.9+i,v*.9,i)-.5)],u,v,min((1-e)*h*1.7+.02,k>.6?(1-k)*L*1.5+.02:9)];},18,18,.06,IRON,[.35+.4*hash(i,3),1,.36+.22*hash(i,5)]);
    for(const s of [-1,1])dome(b,[s*.25,.93,.05],[0,0,1],.075,.06,BRONZE,[.6,1,.4*hash(i,s+2),0],10);
    for(let k=o;k<b.B.length;k++){const p=M(b.P.slice(k*3,k*3+3)),n=M(b.N.slice(k*3,k*3+3),true);for(let j=0;j<3;j++){b.P[k*3+j]=p[j];b.N[k*3+j]=n[j];}}
  }
  return {L,BIG,Bag,scale,noise,hash};
})();

// ---------- the light, the stuffs ----------
// NOISE: a small block of noise that repeats: xyz: which way it falls, a: how high. ENV: the light where it lives: on the great giant his world's own (scene.js, night.js), on the small leg that of giant-art.js.
const beetleStuff=(()=>{
  let map=null;const noise=()=>{if(map)return map;const N=32,{hash}=beetleScale,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;};
  const HIM=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vW;
    float sunny(vec3 n){float s=shadowed(vW+n*4.+sun*30.,3.);vec3 q=(nearMat*vec4(vF+n*.12,1.)).xyz;if(s<.01||q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.6/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0006,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}
    #define SUNC sunCol
    #define SKYC skyCol
    #define DARK night
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217);uniform float seen;const vec3 SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);const float DARK=0.;
    float sunny(vec3 n){return seen;}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.17,.145,.105),SKYC,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}`;
  const VERT=`attribute vec4 q,tell;attribute float bone;uniform mat4 here;varying vec3 vF,vW,vN,vP;varying vec4 vQ,vT;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vP=position;vQ=q;vT=tell;gl_Position=projectionMatrix*viewMatrix*f;}`;
  const FRAG=env=>`precision highp sampler3D;${env}
    uniform sampler3D noiseMap;varying vec3 vN,vP;varying vec4 vQ,vT;
    vec4 G(vec3 p,float s){vec4 v=texture(noiseMap,p/(s*8.));return vec4(v.xyz*2.-1.,v.a);}
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){int s=int(vQ.w+.5);float away=distance(vW,cameraPosition),fine=1.-smoothstep(5.,18.,away),id=vT.x,open=vT.y,e=vQ.z;vec3 n=normalize(vN),to=normalize(cameraPosition-vW),P=vP+3.7;
      vec4 g1=G(P,2.2),g2=G(P.zxy+id*17.,.70),g3=G(P+id*5.,.21),g4=G(P.yzx,.062);g3.a=mix(.5,g3.a,1.-smoothstep(20.,60.,away));g4=mix(vec4(0.,0.,0.,.5),g4,fine);float run=G(vec3(P.x*3.,P.y*.35,P.z*3.),1.5).a,up=n.y,fr=(g3.a-.5)*.5+(g4.a-.5)*.4;
      vec3 col,nl=n,tint=vec3(.6);float gloss=0.;
      if(s==0){   // iron, beaten: grey-blue, brown where water stands and runs, bright where it is rubbed or cut
        vec3 a=mix(vec3(.056,.067,.083),vec3(.200,.222,.246),clamp(id*.70+.95*(g2.a-.5)+.6*(g1.a-.5)+.12,0.,1.))*(.60+.55*g3.a+.35*g4.a);
        float rust=smoothstep(.47,.66,g1.a*.34+g2.a*.26+run*.40+(vT.z-.35)*.62+fr*.35);vec3 R=mix(vec3(.062,.027,.012),vec3(.225,.100,.040),clamp(g3.a*.7+g4.a*.7-.2,0.,1.));R=mix(R,vec3(.28,.150,.068),smoothstep(.58,.72,g2.a)*.5);col=mix(a,R,rust*.82);
        float worn=smoothstep(.085,.010,e+.22*(g2.a-.40)+.13*(g3.a-.5)),cut=0.;for(int i=0;i<3;i++){float fi=float(i),h=h1(vec2(id*91.+13.+fi,3.)),an=.5+h*1.6;vec2 d=vec2(cos(an),sin(an)),m=vQ.xy-vec2((h1(vec2(id*37.+7.,fi))-.5)*1.5,(h1(vec2(id*53.,fi+5.))-.5)*1.9);float x=abs(dot(m,vec2(-d.y,d.x)))+.02*(g3.a-.5),y=abs(dot(m,d)),L=.18+.40*h;cut=max(cut,(1.-smoothstep(.006+away*.0008,.020+away*.002,x))*(1.-smoothstep(L*.6,L,y)));}
        // (Hammer marks, seen from near.)
        col=mix(col,vec3(.33,.335,.325)*(.65+.6*g4.a+.2*g3.a),max(worn*(1.-.45*rust)*.80,cut*.55));gloss=.46*(1.-.86*rust)+.22*worn;tint=vec3(.62,.67,.74);nl=normalize(n-(g2.xyz*.14+g3.xyz*(.24+.14*rust)+g4.xyz*(.10+.26*rust)));
        if(vT.w>.9){col*=.8;gloss*=.7;}}
      else if(s==2){col=mix(vec3(.095,.058,.024),vec3(.380,.225,.085),clamp(g3.a*1.1-.05,0.,1.))*(.65+.7*g2.a);float gr=smoothstep(.40,.62,g1.a*.45+g2.a*.45+(vT.z-.1)*.4);col=mix(col,mix(vec3(.050,.115,.085),vec3(.165,.330,.250),g3.a),gr*.8);gloss=.9*(1.-.8*gr);tint=vec3(1.,.68,.36);nl=normalize(n-g3.xyz*.2-g4.xyz*.12);}
      if(s==0){float m=smoothstep(.57,.72,g1.a*.42+g2.a*.40+fr*.4+.24*max(0.,up)+.02);col=mix(col,mix(vec3(.022,.036,.011),vec3(.080,.094,.031),g3.a),m*.9*(1.-step(.9,vT.w)));gloss*=1.-m;}
      if(dot(nl,to)<0.)nl=normalize(nl-to*dot(nl,to)*1.02);
      float k=sunny(n);vec3 l=light(nl,mix(.10,1.,open)*(vT.w>.9?.55:1.),k),c=col*l,r=reflect(-to,nl);float fz=pow(1.-max(0.,dot(nl,to)),5.),ry=smoothstep(-.35,.6,r.y),sp=max(0.,dot(r,sun));
      c+=gloss*(mix(vec3(.10,.09,.07),SKYC*1.05,ry)*mix(tint*.20,vec3(.5),fz)*mix(.3,1.,open)*.6+tint*SUNC*k*(.045*pow(sp,5.)+.32*pow(sp,34.)));
      gl_FragColor=vec4(finish(c),1.);}`;
  // host: {world, cubes}: the great giant's; null: the small leg.
  function material(host,o={}){
    const u={seen:{value:1},noiseMap:{value:noise()}},common={side:THREE.DoubleSide,...o};let m;
    if(host){const U=host.cubes.U;m=host.world.shader({...common,uniforms:{...u,here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},vertexShader:VERT,fragmentShader:FRAG(HIM)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...u,here:{value:new THREE.Matrix4()}},vertexShader:VERT,fragmentShader:FRAG(LEG)});
    return m;
  }
  const geometry=b=>{const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',b.P,3],['normal',b.N,3],['q',b.Q,4],['tell',b.T,4],['bone',b.B,1]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(b.B.length>65535?new THREE.BufferAttribute(new Uint32Array(b.I),1):new THREE.BufferAttribute(new Uint16Array(b.I),1));return g;};
  return {noise,material,geometry,LEG,SUN:[.5013,.6016,-.6217]};
})();

// ---------- one herd ----------
function beetleLook(scene,level,H){
  const R=beetleRules,F=beetleScale,S=beetleStuff,{sin,cos,min,max,abs,hypot,exp,PI,sqrt}=Math,{add,sub,dot,cross,unit,mix,mix3,ease,len}=R,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,M4=THREE.Matrix4,V3=THREE.Vector3,Y=[0,1,0],SHOW=130;
  const X=new M4(),FRO=new M4(),v0=new V3(),rnd=Math.random,BIG=F.BIG,{to,way}=beetleMoves,B_=beetleForms,J=B_.bomb.J,depth=host?new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}):null;
  const mesh=(g,m,order=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.visible=false;scene.add(o);return o;};
  const cast=g=>{if(!host||!host.cubes.shades)return null;const s=new THREE.Mesh(g,depth);s.frustumCulled=false;s.matrixAutoUpdate=false;s.visible=false;host.cubes.shades.add(s);return s;},stamp=()=>{if(host)host.cubes.S.stamp=(host.cubes.S.stamp||0)+1;};
  const bodies=H.list.map((c,i)=>({c,look:null,lit:0,sun:1,steam:0,drips:0,i}));
  // ---------- the real scales round each, and what lies under them: the dark of their shadow; under a beetle bare rock, the scratches of its claws and pale dirt ----------
  // (In rows, as slates lie: each a little over the one under it; some are gone.)
  const ROWS=[[-1,0],[1,0],[-.5,1],[.5,1],[-.5,-1],[.5,-1],[0,2],[1.5,1],[-1.5,-1],[1,2],[-1,-2],[0,-2]],DX=1.86*BIG,DY=1.42*BIG;let patch=null,under=null,O=[0,0,0],done=0;
  const sit=(c,x,y)=>{const s=c.seat,a=cross(s.f,s.n),q=add(add(add(s.on,a,x*DX),s.f,y*DY),s.n,5),d=H.rock(q,s.n.map(v=>-v),9);if(d===Infinity)return null;const p=add(q,s.n,-d),m=H.slope(p,.9);if(dot(m,s.n)<.72)return null;const g=unit(add(m,s.n,.35)),f=unit(sub(s.f,g.map(v=>v*dot(s.f,g))));return {p,g,f};};
  function lay(){
    const l=H.list.filter(c=>c.seat);if(l.length===done||!l.length)return;done=l.length;for(const o of [patch,under])if(o){scene.remove(o);o.geometry.dispose();}if(patch&&patch.twin)host.cubes.shades.remove(patch.twin);O=l[0].seat.on.map(Math.round);
    const b=new F.Bag(),U={P:[],A:[],I:[]};let k=0;
    const bed=(p,g,f,id)=>{const a=cross(f,g),n0=U.P.length/3,NX=8,NY=10,w=id?1.9:1.35,h0=id?-3.3:-1.75,h1=id?1.7:1.6;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=mix(-w,w,i/NX),y=mix(h0,h1,j/NY),q=add(add(add(p,a,x*BIG*.9),f,y*BIG*.8),g,1.6),d=H.rock(q,g.map(v=>-v),3.2),ok=d<3.1;U.P.push(...sub(add(q,g,-(ok?d:1.6)+.035),O));U.A.push(x,y,id,ok?1:0);}for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const e=n0+j*(NX+1)+i;U.I.push(e,e+1,e+NX+1,e+1,e+NX+2,e+NX+1);}};
    for(const c of l){bed(c.seat.on,c.seat.n,c.seat.f,c.id+1);const n=c.spot.scales||0;for(let i=0;i<Math.min(n,ROWS.length);i++){const q=sit(c,...ROWS[i].map((v,j)=>v+(F.hash(i+c.id*7,j,4)-.5)*.10));if(!q||H.list.some(o=>o!==c&&o.seat&&len(sub(o.seat.on,q.p))<2))continue;k++;
        const t=(F.hash(i,c.id,9)-.5)*.16,lean=.13+(F.hash(i,c.id,11)-.5)*.05,a0=cross(q.f,q.g),f0=unit(add(q.f,a0,t)),u=unit(add(q.g,f0,lean)),f=unit(sub(f0,u.map(v=>v*dot(f0,u)))),x=cross(f,u),p=add(q.p,q.g,.235);F.scale(b,k+c.id*20,(w,way)=>{const r=add(add(x.map(v=>v*w[0]),f,w[1]),u,w[2]);return way?r:sub(add(p,r,BIG),O);});bed(q.p,q.g,q.f,0);}}
    const g=S.geometry(b);patch=mesh(g,S.material(host));patch.name='beetle scales';patch.visible=true;patch.twin=cast(g);if(!host)patch.material.uniforms.seen.value=sunAt(l[0].seat.p,l[0].seat.n);if(!k)patch.visible=false;
    const ug=new THREE.BufferGeometry();ug.setAttribute('position',new THREE.Float32BufferAttribute(U.P,3));ug.setAttribute('a',new THREE.Float32BufferAttribute(U.A,4));ug.setIndex(U.I);
    under=mesh(ug,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{day:{value:1},home:{value:H.list.map(()=>1).concat(Array(8).fill(1)).slice(0,8)}},
      vertexShader:'attribute vec4 a;varying vec4 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float day,home[8];varying vec4 v;float h(float n){return fract(sin(n*78.233+v.z*12.9898)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
        float line(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a;float k=clamp(dot(p-a,d)/dot(d,d),0.,1.),r=length(p-a-d*k),e=max(fwidth(r),.002),t=w*(1.-.75*abs(k*2.-1.));return (1.-smoothstep(t,t+e,r))*min(1.,w/e*1.6);}
        void main(){if(v.w<.99)discard;vec2 q=v.xy;int id=int(v.z+.5);float on=id==0?1.:home[id-1],rough=no(q*3.)*.5+no(q*9.)*.25,r=length(vec2(q.x*.92,(q.y+.12)*.80)),a=(1.-smoothstep(.72,1.42,r+(rough-.36)*.35))*.80*on;vec3 c=vec3(.020,.018,.017);
          if(id>0){float bare=(1.-smoothstep(.55,1.35,r+(rough-.36)*.6))*.62;c=mix(vec3(.050,.043,.036),c,on);a=max(a,bare);float s=0.;for(int i=0;i<10;i++){float n=float(i),w=n*.628+h(n)*1.1,d=.95+.42*h(n+20.),t=w+(h(n+40.)-.5)*1.7,l=.10+.15*h(n+60.);vec2 o=vec2(cos(w)*.95,sin(w)*1.15-.1)*d,e=vec2(cos(t),sin(t)),x=vec2(-e.y,e.x)*.045;for(int j=0;j<2;j++){float k=float(j)*2.-1.;s=max(s,line(q,o+x*k-e*l,o+x*k*1.2+e*l*.8,.011));}}
            c=mix(c,vec3(.62,.57,.48)*day,s*.85);a=max(a,s*.72);float p=0.;for(int i=0;i<7;i++){float n=float(i)+100.,x=(h(n)-.5)*1.15,l=.35+1.7*h(n+10.)*h(n+20.),y=-1.02-.12*h(n+50.)-q.y,k=clamp(y/l,0.,1.),w=(.014+.028*h(n+30.))*(1.-.55*k);if(y>0.&&y<l+.05)p=max(p,(1.-smoothstep(w*.35,w*1.35+fwidth(q.x),abs(q.x-x-.05*sin(q.y*4.+n))))*(1.-smoothstep(l*.7,l,y)));}
            p*=.4+.6*smoothstep(.15,.6,no(q*vec2(26.,11.)));c=mix(c,vec3(.64,.62,.53)*day,p*.8);a=max(a,p*.62);}
          if(a<.01)discard;gl_FragColor=vec4(c,a);}`}),-1);under.visible=true;under.name='beetle beds';stamp();
  }
  // Does the sun reach that place? (On the small leg: along its way out of the rock.)
  const SUN=S.SUN,sunAt=(p,n)=>H.open(add(p,n,.5),add(add(p,n,.5),SUN,18),.05)?1:0;
  // ---------- dust, crumbs, light: list of {p, v, r, grow, a, life, t, c, glow, g: weight, drag} in his metres ----------
  const N=320,bits=[],puff=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const [a,b,c]=[0,1,2].map(()=>new THREE.InstancedBufferAttribute(new Float32Array(N*4),4));g.setAttribute('a',a);g.setAttribute('b',b);g.setAttribute('c',c);g.instanceCount=0;
    // (One draw for both: what covers, dust, and what only adds, light. a: place, how large; b: how much, dice, time, 1: light; c: its colour, 1: a hard crumb.)
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{noiseMap:{value:S.noise()},day:{value:new V3(1,1,1)}},
      vertexShader:'attribute vec4 a,b,c;varying vec2 q;varying vec4 k,l;void main(){q=position.xy;k=b;l=c;vec4 e=modelViewMatrix*vec4(a.xyz,1.);float s=sin(b.y*6.+b.z*.4),d=cos(b.y*6.+b.z*.4);e.xy+=mat2(d,s,-s,d)*position.xy*a.w;if(b.w>.5){k.x*=mix(.10,1.,smoothstep(1.5,6.5,length(e.xyz)));e.z+=min(1.4,-e.z*.25);}else if(c.w<.5)k.x*=smoothstep(.5,2.6,length(e.xyz));/* (smoke is thin before the eye) */gl_Position=projectionMatrix*e;}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform vec3 day;varying vec2 q;varying vec4 k,l;void main(){float r=length(q);if(r>1.)discard;if(k.w>.5){float f=(exp(-r*r*5.5)*.75+exp(-r*r*26.)*.9)*(1.-smoothstep(.7,1.,r))*k.x;gl_FragColor=vec4(l.rgb*f,0.);return;}
        if(l.a>.5){float a=step(r,.72+.25*sin(atan(q.y,q.x)*3.+k.y*9.))*k.x;if(a<.02)discard;gl_FragColor=vec4(l.rgb*day*(.75+.35*q.y)*a,a);return;}
        float n=texture(noiseMap,vec3(q*.16+k.y*3.7,k.y+k.z*.05)).a*.6+texture(noiseMap,vec3(q*.42+k.y*1.7,k.y*2.+k.z*.08)).a*.4,a=(1.-smoothstep(.20,.95,r+(n-.5)*1.5))*k.x;if(a<.01)discard;gl_FragColor=vec4(l.rgb*day*(.80+.30*q.y+.3*(n-.5))*a,a);}`});
    const o=mesh(g,m,5);o.name='beetle dust';return {o,g,m,a,b,c};})();
  const bit=o=>{if(bits.length>=N-24)bits.shift();bits.push({v:[0,0,0],r:.2,grow:0,a:.5,life:1,t:0,c:[.60,.50,.38],glow:0,g:0,drag:2,hard:0,s:rnd()*9,...o});},some=k=>[(rnd()-.5)*2*k,(rnd()-.5)*2*k,(rnd()-.5)*2*k];
  // (Little dust, gone soon: one has to see it to shoot.)
  function burst(p,n,k,stone=true){for(let i=0;i<11*k;i++)bit({p:add(p,some(.2)),v:add(n.map(v=>v*(1+4*rnd())),some(3)),r:.10+.14*rnd(),grow:1.2+.8*rnd(),a:.34,life:.45+.5*rnd(),drag:3,g:.9});if(stone)for(let i=0;i<20*k;i++)bit({p:add(p,some(.2)),v:add(n.map(v=>v*(2+5*rnd())),some(3.4)),r:.022+.055*rnd()*rnd(),a:1,life:1.5,g:17,drag:.2,hard:1,c:rnd()<.5?[.46,.38,.28]:[.33,.27,.20]});}
  const sparks=(p,n,k,c=[1.7,.75,.18])=>{for(let i=0;i<k;i++)bit({p:p.slice(),v:add(n.map(v=>v*(1+3*rnd())),some(3)),r:.05+.05*rnd(),a:1,life:.25+.3*rnd(),glow:1,g:9,drag:1,c});};
  // It bursts: a white blow, fire that rolls up, black smoke that stays, embers that rain down. (Its shell flies by itself: foe-beetle-moves.js.)
  function fire(e){
    const p=e.at,n=e.c.live.wall.n;bit({p:p.slice(),r:1.1,grow:16,a:1,life:.13,glow:1,drag:0,c:[3.2,2.4,1.3]});bit({p:p.slice(),r:2.6,grow:9,a:.85,life:.42,glow:1,drag:0,c:[1.7,.62,.12]});
    for(let i=0;i<26;i++){const v=add(some(5.2),n,1.6);bit({p:add(p,some(.3)),v,r:.40+.45*rnd(),grow:2.6,a:.95,life:.26+.34*rnd(),glow:1,drag:3.4,g:-2,c:rnd()<.45?[2.1,.95,.22]:[1.5,.36,.05]});}
    for(let i=0;i<18;i++)bit({p:add(p,some(.5)),v:add(add(some(3.8),n,1.4),[0,1.3,0]),r:.35+.4*rnd(),grow:1.5,a:.55,life:.8+1.1*rnd(),drag:2,g:-1.2,c:rnd()<.55?[.055,.048,.045]:[.20,.165,.14]});
    for(let i=0;i<40;i++)bit({p:add(p,some(.3)),v:add(some(8.5),n,2),r:.028+.035*rnd(),a:1,life:.7+1.1*rnd(),glow:1,g:9,drag:.7,c:rnd()<.6?[2.2,.80,.14]:[1.8,.42,.06]});
    for(let i=0;i<26;i++)bit({p:add(p,some(.35)),v:add(some(6.5),n,1.5),r:.02+.05*rnd()*rnd(),a:1,life:1.6,g:13,drag:.3,hard:1,c:rnd()<.5?[.035,.028,.026]:[.16,.065,.028]});
  }
  function on(e){
    const c=e.c,q=bodies.find(q=>q.c===c),L=c.live;
    if(e.type==='sticks'){burst(e.at,e.n,1.5);if(q.look)q.look.strike(e.at,e.n);}else if(e.type==='frees'){burst(e.at,e.n,.9);bit({p:e.at.slice(),v:e.n.map(v=>v*1.5),r:.3,grow:1.4,a:.4,life:1.1});}
    else if(e.type==='bounces'){sparks(e.at,e.n,30);burst(e.at,e.n,.4,false);}
    // (What has lain on it all the years.)
    else if(e.type==='opens')for(let i=0;i<20;i++)bit({p:L.world([(rnd()-.5)*.95,(rnd()-.6)*1.3,.18]),v:add(c.seat.n.map(v=>v*(.5+1.1*rnd())),some(.7)),r:.05+.08*rnd(),grow:.55,a:.32,life:.7+.7*rnd(),g:1.6});
    else if(e.type==='flies'&&!e.again)for(let i=0;i<12;i++)bit({p:add(c.seat.on,some(.6)),v:add(some(1.8),c.seat.n,.4),r:.12,grow:.9,a:.30,life:.9,drag:2});
    else if(e.type==='swells')for(let i=0;i<14;i++)jet(c,2.4);
    else if(e.type==='bursts')fire(e);
    else if(e.type==='hit')bit({p:e.at.slice(),r:.25,grow:3,a:.25,life:.3});
    else if(e.type==='clang'){sparks(e.at,e.n,e.how==='gun'?22:12,[1.9,1.5,.95]);bit({p:e.at.slice(),r:.30,a:1,life:.08,glow:1,drag:0,c:[2.2,1.8,1.2]});if(e.how==='gun'){const w=add(e.n.map(v=>v*16),some(9));for(let i=0;i<5;i++)bit({p:add(e.at,w,i*.008),v:w,r:.05,a:1,life:.22,glow:1,drag:.4,c:[2.1,1.7,1.1]});}}
    if(e.type==='opens'||e.type==='shut')stamp();
  }
  // Steam from the seams of its hind body; and it drips fire.
  function jet(c,k=1){const L=c.live,f=L.frames();if(!f)return;const s=rnd()<.5?-1:1,m=f[B_.RING+(rnd()*4|0)],p=L.world(to(m,[s*.43,-.10,.10*rnd()]));bit({p,v:add(way(L.M,[s*1.7*k,-.5,.8*k]),add(some(.25),L.v,.35)),r:.03,grow:.55*k,a:.20,life:.5+.4*rnd(),drag:2.4,g:-.8,c:[.50,.47,.44]});}
  function leaks(q,dt){const c=q.c,L=c.live;if(L.st!=='flies'&&L.st!=='stuck'&&L.st!=='opens')return;const k=L.st==='stuck';q.steam+=dt*(k?34:18);while(q.steam>1){q.steam--;jet(c);}
    q.drips+=dt*(k?7:4);while(q.drips>1){q.drips--;bit({p:L.world(to(L.frames()[B_.END],[(rnd()-.5)*.25,-.10,-.22])),v:add(some(.15),L.v,.6),r:.028+.02*rnd(),a:.9,life:1.2,glow:1,g:9,drag:.1,c:[1.9,.55,.08]});}
    if(k&&L.S.amp>.35&&rnd()<dt*30)bit({p:add(L.wall.p,some(.8)),v:add(some(1.6),L.wall.n,1),r:.08,grow:.6,a:.09,life:.6});}
  // A foot that takes hold, or slips, on stone.
  const step=e=>{for(let i=0;i<3;i++)bit({p:add(e.at,some(.04)),v:add(some(.5),[0,-.3,0]),r:.035,grow:.35,a:.26,life:.6,g:1});for(let i=0;i<2;i++)bit({p:e.at.slice(),v:add(some(.9),[0,.2,0]),r:.011+.012*rnd(),a:1,life:1,g:12,hard:1,drag:.2,c:[.36,.29,.20]});};
  // ---------- each picture ----------
  const DRAWN=120;/* m: farther off one that sleeps is not to be told from a scale, and is not drawn. (Any number of them: each is made as one first comes so near; asleep each costs one drawing.) */
  function make(q){const l=q.look=beetleBody(scene,{host,noise:S.noise(),renderer:game.renderer,turn:q.i,rock:(p,d,far)=>H.rock(p,d,far)});q.c.live.on=e=>{if(e.type==='foot'&&q.near<14)step(e);};return l;}
  function view(camera,dt,on,clock){
    const wait=!!(level.body&&level.body.S.wait),E=camera.position;if(!on&&!wait){for(const o of [patch,under,puff.o])if(o)o.visible=false;for(const q of bodies)if(q.look)q.look.hide(true);if(patch&&patch.twin)patch.twin.visible=false;return;}
    lay();FRO.fromArray(H.fro);const night=host&&host.world.night?host.world.night.k:0;
    if(patch){patch.matrix.copy(FRO).multiply(X.makeTranslation(...O));patch.visible=under.visible=v0.setFromMatrixPosition(patch.matrix).distanceTo(E)<SHOW*1.5;if(patch.twin){patch.twin.matrix.copy(patch.matrix);patch.twin.visible=patch.visible;}under.matrix.copy(patch.matrix);under.material.uniforms.day.value=1-.72*night;for(const c of H.list)if(c.id<8)under.material.uniforms.home.value[c.id]=c.st==='shut'?1:c.st==='opens'?1-ease(.05,.4,c.t):c.st==='lands'?ease(.4,.9,c.t):0;}
    for(const q of bodies){
      const c=q.c,L=c.live;q.near=v0.set(...(c.st==='off'?L.wall.p:c.p)).applyMatrix4(FRO).distanceTo(E);if(!q.look&&!(wait?q.i===0:c.seat&&q.near<DRAWN))continue;const l=q.look||make(q);if(!c.seat){l.hide(true);if(!wait)continue;}
      const calm=c.st==='shut'&&c.t>.6||c.st==='off'&&L.still(),there=c.st!=='off'||c.dead&&c.past<=H.LAST;
      if(wait){/* (all of it is made ready behind the curtain, too small to be seen) */l.show(L,X.copy(FRO).multiply(new M4().makeScale(1e-4,1e-4,1e-4)),0,{near:1});for(const o of l.all)o.visible=true;continue;}
      if(there&&q.near<DRAWN){l.show(L,FRO,dt,{calm,near:q.near});if(!host){if((q.lit-=dt)<=0){q.lit=calm?1:.15;q.sun=sunAt(c.p,c.live.st==='sits'?c.seat.n:Y);}l.own.seen.value+=(q.sun-l.own.seen.value)*min(1,dt*8);}if(!calm&&dt)leaks(q,dt);}else l.hide();
      l.wreck(FRO,dt);
    }
    // Dust and light.
    let n=0;const put=(p,r,a,s,t,g,c,hard)=>{if(n>=N)return;puff.a.setXYZW(n,p[0]-O[0],p[1]-O[1],p[2]-O[2],r);puff.b.setXYZW(n,a,s,t,g);puff.c.setXYZW(n,c[0],c[1],c[2],hard);n++;};
    for(let i=0;i<bits.length;){const q=bits[i];q.t+=dt;if(q.t>q.life){bits.splice(i,1);continue;}const k=exp(-q.drag*dt);for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}q.v[1]-=q.g*dt;q.r+=q.grow*dt*(q.glow?1:exp(-q.t*1.5));const u=q.t/q.life;put(q.p,q.r,q.a*(q.hard?min(1,(1-u)*5):(1-u)*min(1,q.t*14)),q.s,q.t,q.glow,q.c,q.hard);i++;}
    if(wait)put(O,1e-4,.01,0,0,1,[1,1,1],0);puff.g.instanceCount=n;puff.o.visible=n>0;puff.a.needsUpdate=puff.b.needsUpdate=puff.c.needsUpdate=true;puff.o.matrix.copy(FRO).multiply(X.makeTranslation(...O));const d=1-.80*night;puff.m.uniforms.day.value.set(d,d*(1-.05*night),d*(1+.10*night));
  }
  return {view,on,bodies,bits,get patch(){return patch;}};
}
if(typeof module!=='undefined')module.exports={beetleScale,beetleLook};
