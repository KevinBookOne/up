'use strict';
// HOW HIS LAVA LOOKS (lava.js): a black crust in plates that float on what glows: they move with it, tear where it bends, sink and flash; at its rims it stands still, and between the two it is torn open. Its light lies on the rock round it. Browser only.
// lavaStuff: the picture its crust is made of, and the shader pieces; lavaFlow(scene, level, f): one course of it (river, wave); lavaAir(scene, level, n): embers, smoke, drops, for all of it; lavaLens(layer): its heat before your eyes.
const lavaStuff=(()=>{
  const {floor,min,max,hypot,round}=Math;let map=null;
  // R: how far to the next crack (0: in it), G: which plate (0..1), B: soft noise, A: fine noise. 5 x 5 plates, and it repeats.
  function crust(){
    if(map)return map;const N=512,K=5,d=new Uint8Array(N*N*4);let seed=20270101;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),g=Float32Array.from({length:65536},rnd),e=t=>t*t*t*(t*(t*6-15)+10);
    const noise=(x,y,n,o)=>{const a=floor(x),b=floor(y),u=e(x-a),v=e(y-b),q=(i,j)=>g[((j%n+n)%n*131+(i%n+n)%n+o)&65535];return (q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v;},fbm=(x,y,n,k,o)=>{let s=0,w=0,f=1;for(let i=0;i<k;i++){s+=noise(x*n,y*n,n,o+i*977)*f;w+=f;n*=2;f*=.55;}return s/w;};
    const P=Array.from({length:K*K},()=>[.5+(rnd()-.5)*.86,.5+(rnd()-.5)*.86,rnd()]),soft=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)soft[j*N+i]=fbm(i/N,j/N,4,4,11);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      // (Their rims are not straight.)
      const m=j*N+i,wx=(soft[m]-.5)*.55+(noise(i/N*22,j/N*22,22,501)-.5)*.13,wy=(soft[(j*N+i+N*211)%(N*N)]-.5)*.55+(noise(i/N*22,j/N*22,22,907)-.5)*.13,x=i/N*K+wx,y=j/N*K+wy,a=floor(x),b=floor(y);let f=9,n=0,px=0,py=0;const near=[];
      for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const q=P[((b+v)%K+K)%K*K+((a+u)%K+K)%K],qx=a+u+q[0]-x,qy=b+v+q[1]-y,l=qx*qx+qy*qy;near.push([qx,qy]);if(l<f){f=l;n=q[2];px=qx;py=qy;}}
      let E=9;for(const [qx,qy] of near){const dx=qx-px,dy=qy-py,l=hypot(dx,dy);if(l<1e-5)continue;E=min(E,((qx+px)*dx+(qy+py)*dy)/(2*l));}
      d[m*4]=min(255,max(0,E*2*255));d[m*4+1]=n*255;d[m*4+2]=max(0,min(255,(.5+(soft[m]-.5)*1.9)*255));d[m*4+3]=max(0,min(255,(.5+(fbm(i/N,j/N,24,4,3001)-.5)*1.9)*255));}
    map=new THREE.DataTexture(d,N,N);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.anisotropy=8;map.needsUpdate=true;return map;
  }
  // heat(k): how what is so hot glows: 0 black, .3 dark red, .7 orange, 1 and more: yellow. skin(..): the crust.
  const GLSL=`uniform sampler2D lm;uniform float now,lavaK;
    vec4 tx(vec2 p){return texture2D(lm,p);}
    vec3 heat(float k){k=max(k,0.);return vec3(2.7*pow(k,1.75),.80*pow(k,3.3),.13*pow(k,6.2));}
    float h1(float n){return fract(sin(n*127.1)*43758.5453);}
    // p: the place in the crust that moves (m), torn: how far its plates have come apart (0..1), rope: how much it lies in folds; -> glow: how hot what one sees is, up: how the surface leans there (aside, along), dark: how black it is (1: the plain crust).
    void crust(vec2 p,float torn,float rope,float fine,out float glow,out vec2 up,out float dark){
      vec4 w0=tx(p*vec2(.115,.060)+.6);torn=clamp(torn+(w0.b-.5)*.95,0.,1.);p+=(tx(p*.19).ba-.5)*.38;
      vec2 ka=vec2(.215,.125);vec2 pb=p*vec2(.78,.56)+.37;const float e=.022;
      vec4 a=tx(p*ka),b=tx(pb),c=tx(p*1.45+.21),st=tx(vec2(p.x*.95+(a.b-.5)*.3,p.y*.13));float ax=tx((p+vec2(e,0.))*ka).r,ay=tx((p+vec2(0.,e))*ka).r;vec2 b1=tx(pb+vec2(e*.78,0.)).ra,b2=tx(pb+vec2(0.,e*.56)).ra;
      // Each plate has its own age: as it grows old it sinks, and what comes up is bright.
      float turn=fract(a.g*7.3+now*.019*(.6+a.g)),young=smoothstep(.12,.0,turn)+smoothstep(.92,1.,turn),wild=w0.r*.3+c.b*.7,wa=mix(.022,.42,torn*torn)*(.35+1.3*wild)+young*.22,wb=mix(.015,.34,torn*torn)*(.2+1.3*b.b);
      float ca=1.-smoothstep(wa*.30,wa*1.15+.018,a.r),cb=(1.-smoothstep(wb*.25,wb*1.3+.016,b.r))*smoothstep(.34,.72,a.b*.55+b.g*.25+.40*torn);
      // In a crack it is hottest in the middle; a skin forms on it at once. Torn open it runs in bright and dull threads.
      float in_=mix(.42,.95,smoothstep(.25,.75,w0.b*.5+st.b*.5))*(.78+.40*c.a),sk=smoothstep(.36,.66,st.b*.55+tx(vec2(p.x*2.3+c.b*.2,p.y*.31+.4)).b*.45),run=mix(.40,.98,sk)+.16*(c.a-.5);
      glow=max(ca*mix(in_,run,torn),cb*mix(.50,.74,torn)*(.7+.6*c.b));
      glow=max(glow,exp(-a.r*mix(11.,4.,torn))*mix(.26,.50,torn)+exp(-b.r*12.)*.12*cb+.05+.14*torn*c.b+young*.34*(.5+.8*c.a));
      float f=p.y*19.+a.g*40.+p.x*p.x*3.2+(c.b-.5)*5.5,rp=rope*smoothstep(.46,.62,b.b*.45+a.b*.55)*(1.-ca);
      up=vec2(ax-a.r,ay-a.r)*(1.-smoothstep(.30,.50,a.r))*(.10/e)+(vec2(b1.x,b2.x)-b.r)*(1.-smoothstep(.2,.4,b.r))*(.034/e)+vec2(p.x*6.4,19.)*cos(f)*.011*rp+(vec2(b1.y,b2.y)-b.a)*(.026/e)*fine;
      dark=.50+.60*a.g+.6*(c.a-.5)+.22*sin(f)*rp;}
  `;
  return {crust,GLSL};
})();

// Its light on his rock near you (giant/rock.js: the fine cubes), as the camp fire's (camp-fire.js) and the crystals' (secret-look.js): in the rock's own sum, so it takes its colour and its cracks, and has no edge. From a line down the middle of a fall, lavaA to lavaB, in your frame; WIDE m from it there is none left. lavaN: how many: none, and it costs nothing.
const lavaGlow=(()=>{
  const N=2,WIDE=3,T4=()=>typeof THREE!=='undefined'?new THREE.Vector4(0,-1e6,0,0):null,A={value:Array.from({length:N},T4)},B={value:Array.from({length:N},T4)},n={value:0},K={value:30}/* (by day it stands against the sun) */,all=new Map();let round=0;
  const HEAD=`uniform vec4 lavaA[${N}],lavaB[${N}];uniform float lavaN,lavaPow;vec3 byLava(vec3 w,vec3 n,vec3 g){float s=0.;for(int i=0;i<${N};i++){if(float(i)>=lavaN)break;vec3 b=lavaB[i].xyz-lavaA[i].xyz,v=lavaA[i].xyz-w;v+=b*clamp(-dot(v,b)/dot(b,b),0.,1.);float d2=dot(v,v);if(d2>=${(WIDE*WIDE).toFixed(1)})continue;vec3 l=v/sqrt(d2+1e-4);float f=1.-d2/${(WIDE*WIDE).toFixed(1)};s+=lavaA[i].w*f*sqrt(f)*(max(0.,dot(n,l))*.85+.15)*smoothstep(-.3,.3,dot(g,l))/(1.+d2*.2);}return vec3(1.,.21,.030)*s*lavaPow*mix(1.,.20,smoothstep(0.,.6,night));}
    `;
  function dress(text){const a='uniform mat4 joints[',b='gl_FragColor=vec4(show(air(seen,vW)+shines';if(![a,b].every(t=>text.includes(t))){console.error('lava: the shader of his rock has changed');return text;}
    return text.replace(a,()=>HEAD+a).replace(b,()=>'if(lavaN>0.)seen+=(col+.004)*byLava(vF,nl,normalize(vG))*mix(.7,1.,open);'+b);}
  // owner: a level's lava (there may be more than one in the level editor), l: its falls: [{a, b, k: how strong}], eye: the nearest two of all are taken.
  function put(owner,l,eye){const was=all.get(owner);/* (a level that is no longer played tells nothing any more: whoever has been silent for two rounds is out) */if(was&&was.round===round)round++;if(l.length)all.set(owner,{l,round});else if(!was&&!all.size)return;else all.delete(owner);for(const [k,w] of all)if(w.round<round-2)all.delete(k);const q=[...all.values()].flatMap(w=>w.l);if(eye)for(const f of q){let d=1e9;for(const k of [0,.33,.67,1])d=Math.min(d,Math.hypot(...[0,1,2].map(i=>f.a[i]+(f.b[i]-f.a[i])*k-eye[i])));f.far=d;}q.sort((a,b)=>a.far-b.far);const m=Math.min(N,q.length);for(let i=0;i<m;i++){A.value[i].set(...q[i].a,q[i].k*(q[N]?Math.min(1,Math.max(0,(q[N].far-q[i].far)/1.5)):1));B.value[i].set(...q[i].b,0);}n.value=m;}
  return {N,A,B,n,K,WIDE,dress,put,uniforms:()=>({lavaA:A,lavaB:B,lavaN:n,lavaPow:K})};
})();

// One course. f: {C (lavaRules.course), e, O: a place near it, from which its own numbers are told, H: its frame (levelFrame), wave: lavaRules.wave(..) or null}.
function lavaFlow(scene,level,f,L){
  const R=lavaRules,{C,O}=f,A=C.lava,S=C.skin,M4=THREE.Matrix4,all=[],mats=[],FRO=new M4(),V4=THREE.Vector4,V3=THREE.Vector3;
  // wave: since its head left (s), its speed, how long it runs, how long it cools; every: from one to the next.
  const U={...L.U,lm:{value:lavaStuff.crust()},now:{value:0},lavaK:{value:1},slid:{value:0},wave:{value:new V4(1e6,1e6,1e9,1)},every:{value:0},mouth:{value:1},thick:{value:C.e.thick},low:{value:f.wave?R.WAVE.low:1},ends:{value:new THREE.Vector2(...C.cold)},tail:{value:new THREE.Vector2(...(C.tail||[1e6,1e7]))},born:{value:f.tongue?f.tongue.born:new Float32Array(R.TONGUE.K)},grow:{value:new V4(0,C.long,-1,0)}},KIND=f.wave?1:f.tongue?2:0,FLAT=!!C.flat;
  // KIND: 0: a river: hot all along, until it cools at its end; 1: a wave; 2: a tongue. grow: where it has got to (m), how long it can be, since it fell (s; less than 0: it stands), its clock.
  const HEAD='uniform vec4 wave,grow;uniform float every,slid,mouth,thick,low;uniform vec2 ends,tail;'+lavaStuff.GLSL+(KIND===2?`uniform float born[${R.TONGUE.K}];
    float ago(float s){float k=clamp(s/grow.y*${(R.TONGUE.K-1).toFixed(1)},0.,${(R.TONGUE.K-1.01).toFixed(2)});int i=int(k);return grow.w-mix(born[i],born[i+1],k-float(i));}
    float hotAt(float s){float a=ago(s);return s>grow.x||grow.z>=0.?0.:a<0.?0.:a<wave.z?1.:max(0.,1.-(a-wave.z)/wave.w);}
    float highAt(float s){return 1.;}float warmAt(float s){return hotAt(min(s,grow.x-.01));}`:KIND===1?`
    float ago(float s){float a=wave.x-s/wave.y;return a<0.&&every>0.?a+every:a;}
    float hotAt(float s){float a=ago(s);return a<0.?0.:a<wave.z?1.:max(0.,1.-(a-wave.z)/wave.w);}
    float highAt(float s){float a=ago(s);return a<0.?low:a<wave.z?sqrt(min(1.,.02+a*wave.y/.9))*(1.+.30*exp(-a*1.5)):mix(1.,low,smoothstep(0.,2.6,a-wave.z));}
    // (The rock feels it softer, a little before it comes and long after.)
    float warmAt(float s){float a=ago(s);return max(smoothstep(-.35,.1,wave.x-s/wave.y)*step(a,wave.z),a<0.?0.:a<wave.z?1.:max(0.,1.-(a-wave.z)/(wave.w*1.15)));}`:`
    float ago(float s){return 9.;}float hotAt(float s){return 1.-smoothstep(ends.x,ends.y,s);}float highAt(float s){return 1.;}float warmAt(float s){return hotAt(s);}`)+'\n';
  // (Its front is no straight line: the middle hurries on, its sides come after, here sooner, there later.)
  const LAG=KIND?'float lag(float x,float s){return .34*x*x+(textureLod(lm,vec2(x*.19+.37,s*.045),3.).b-.42)*1.5;}':'float lag(float x,float s){return 0.;}';
  const mesh=(g,m,order,name)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.name=name;scene.add(o);all.push(o);mats.push(m);return o;};
  const from=P=>{const Q=new Float32Array(P.length);for(let i=0;i<P.length;i++)Q[i]=P[i]-O[i%3];return Q;},grid=(rows,cols,ok)=>{const I=[];for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=j*cols+i,b=a+cols;if(!ok||ok(a,b))I.push(a,b,a+1,a+1,b,b+1);}return I;},geo=(o,I)=>{const g=new THREE.BufferGeometry();for(const [k,a,n] of o)g.setAttribute(k,new THREE.BufferAttribute(a,n));g.setIndex(I);return g;};
  // ---------- its light on the rock ----------
  const skin=mesh(geo([['position',from(S.P),3],['normal',S.N,3],['q',S.Q,4]],grid(C.n,S.cols,(a,b)=>S.Q[a*4+3]+S.Q[a*4+7]+S.Q[b*4+3]+S.Q[b*4+7]>.02)),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    vertexShader:HEAD+`attribute vec4 q;varying vec3 vW,vN;varying vec4 vQ;varying float vH;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vQ=q;vH=warmAt(q.y);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:L.glsl+HEAD+`varying vec3 vW,vN;varying vec4 vQ;varying float vH;
      void main(){
        float E=vQ.w*vH,z=vQ.z;vec2 m=vQ.xy;float far=length(cameraPosition-vW),fine=1.-smoothstep(6.,22.,far);vec4 a=tx(m*.31),b=tx(m*1.27+.3),w=tx(m*vec2(.13,.09)+.7);
        // New rock: where it ran before it lies black and shining on the old, in tongues.
        float on=smoothstep(.16,-.10,z-(.10+.95*w.b)*mix(.75,1.15,a.b)+(b.b-.5)*.16)*smoothstep(.02,.14,vQ.w);
        if(E<.003&&on<.01)discard;
        // (It flickers a little, as plates sink in it.)
        float fl=.90+.16*(tx(vec2(m.y*.05,now*.05)).b-.5)+.10*(tx(vec2(m.y*.09+.3,now*.13)).a-.5);
        vec3 N=normalize(vN),v=normalize(cameraPosition-vW),n=N;vec3 rock=vec3(.30,.27,.25)*(.25+.55*a.b+.55*b.a*fine+.2*(1.-fine));
        if(on>.01){vec3 T=normalize(vec3(0.,-1.,0.)+N*N.y),S=cross(N,T);vec2 e=vec2(.03,0.);float f=m.y*13.+a.g*30.+m.x*m.x*2.+b.b*4.;vec2 up=vec2(tx((m+e)*1.27+.3).a-b.a,tx((m+e.yx)*1.27+.3).a-b.a)*.9*fine+vec2(0.,cos(f)*.16)*smoothstep(.4,.6,w.b)+vec2(tx((m+e)*.31).r-a.r,tx((m+e.yx)*.31).r-a.r)*2.2;n=normalize(N-S*up.x-T*up.y);rock=mix(rock,vec3(.055,.050,.050)*(.6+.8*b.a),on);}
        vec3 c=rock*heat(.54+.20*min(1.,E))*E*fl*3.0;
        // Right at it the rock itself is hot; and deep in the new rock there are still cracks that glow.
        float rim=smoothstep(.34,.0,z+(b.b-.5)*.40);c+=heat(.30+.12*rim)*rim*vH*a.a*.5;
        float cr=on*(1.-smoothstep(.0,.07+.05*b.b,a.r))*smoothstep(.9,.1,z)*smoothstep(.45,.62,w.a*.5+b.b*.5)*vH;c+=heat(.52*cr)*cr;
        vec3 g=seen(c*lavaK,vW)-seen(vec3(0.),vW),d=on>.01?lit(vW,normalize(mix(N,n,.35+.65*fine)),v,vec3(.0205,.0178,.0165)*(.6+.8*b.a),.52+.2*(1.-fine),.8)*on:vec3(0.);
        gl_FragColor=vec4(1.-(1.-clamp(d,0.,1.))*(1.-clamp(g,0.,1.)),max(on,max(g.r,g.g)*.8));}`}),2,'lava light');
  // ---------- itself ----------
  const axis=new Float32Array(KIND===2?C.n*A.cols*3:0);if(KIND===2)for(let j=0;j<C.n;j++)for(let i=0;i<A.cols;i++)for(let c=0;c<3;c++)axis[(j*A.cols+i)*3+c]=C.c[j*3+c];
  const body=mesh(geo([['position',from(A.P),3],['normal',A.N,3],['way',A.T,3],['o',A.O,3],['a',A.A,4],['b',A.B,4],...KIND===2?[['axis',from(axis),3]]:[]],grid(C.n,A.cols)),new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
    vertexShader:HEAD+`attribute vec3 way,o;attribute vec4 a,b;varying vec3 vW,vN,vT;varying vec4 vA,vB;varying float vH;${KIND===2?'attribute vec3 axis;':''}${LAG}
      void main(){float s=a.y,s1=s+lag(a.x,s)*(1.-smoothstep(0.,.5,a.w)),h=highAt(s1),e=.10,k=(highAt(s1+e)-h)/e;
        // It heaves, slowly, as it goes.
        float q=(textureLod(lm,vec2(a.x*.10,(a.z-slid)*.085),2.).b-.5)*.9*(every>0.?min(1.,h):1.);
        vec3 p=position+o*(thick*b.w*(h+q*.55));${FLAT?`if(a.w>0.){float w=.5*sin(now*.9-s*.55)+.5*sin(now*.37-s*.9+2.),l=smoothstep(0.,1.5,a.w),e=textureLod(lm,vec2(a.x*.16+.3,(a.z-slid)*.05),2.).b-.45;vec3 A=normalize(cross(o,way));p+=A*a.x*(.075*w*l)+o*(e*.34*l);}`:''}
        ${KIND===2?`if(a.w>0.){float z=s>=grow.x?0.:sqrt(min(1.,(grow.x-s)/.55));p=mix(axis,p,mix(1.,z,smoothstep(0.,.3,a.w)));if(grow.z>=0.){float g=floor(a.w/1.5),f=max(0.,grow.z-.10-.16*fract(g*.618+.3));p+=vec3(sin(g*2.4)*.35*f,-10.25*f*f,cos(g*1.7)*.35*f);p=mix(p,axis+vec3(0.,-10.25*f*f,0.),.04*g*f);}}`:''}vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vec3 n=normalize(normal-way*clamp(k*thick*b.w,-2.5,2.5));vN=mat3(modelMatrix)*n;vT=mat3(modelMatrix)*way;vA=a;vB=b;vH=h;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:L.glsl+HEAD+`varying vec3 vW,vN,vT;varying vec4 vA,vB;varying float vH;${LAG}
      void main(){
        float x=vA.x,s=vA.y,free=max(0.,vA.w),lands=max(0.,-vA.w),round_=smoothstep(.05,.9,free),u=mix(abs(vB.x),0.,round_),s1=s+lag(x,s)*(1.-smoothstep(0.,.5,free)),hot=hotAt(s1),a0=ago(s1);${KIND===2?'if(free>0.&&(s>=grow.x||grow.z>2.4))discard;':''}vec3 N=normalize(vN),v=normalize(cameraPosition-vW),T=normalize(vT-N*dot(vT,N)),S=cross(N,T);float far=length(cameraPosition-vW),fine=1.-smoothstep(5.,18.,far);
        if(dot(N,v)<0.)N=normalize(N-v*dot(N,v)*1.4);
        // Its middle goes, its rims stand; where they part it is torn open.
        vec4 q0=tx(vec2(x*.21+.1,s*.15));float e=u+(q0.b-.5)*.34,rim=step(.72,e);vec2 p=mix(vec2(x,vA.z-slid),vec2(x+3.7,s*.9+7.1),rim);
        float first=exp(-s*.9)*mouth,head=${KIND===0?'0.':KIND===1?'exp(-max(0.,a0)*2.2)*step(0.,a0)':'exp(-max(0.,a0)*2.)*step(0.,a0)*.8'},torn=clamp((.80-.62*smoothstep(.12,.80,u))*mix(1.,.72,rim)+max(0.,vB.y)*.45+first*.5+head*.6+min(.25,free*.5)+lands*.7,0.,1.),glow,dark;vec2 up;
        crust(p,torn,1.-.6*torn,fine,glow,up,dark);
        float shear=(1.-smoothstep(.0,.05,abs(e-.72)))*smoothstep(.35,.6,tx(vec2(x*.3,s*.11+now*.01)).b)*(1.-min(1.,free*2.));glow=max(glow,shear*(.45+.4*q0.a));glow+=first*.35+head*.30+lands*lands*.40;glow*=mix(1.,.55,smoothstep(.72,1.,u));
        // (Round, as it falls: a skin forms on its sides, and it grows dull on its way.)
        ${FLAT?`if(free>0.){
          // It falls as strands, not as a cloth: fine threads in thick ones, bright and dull side by side; between them it tears open, at its sides first, and the farther it has fallen the more; where nothing is below its end frays out into single drops.
float z=vA.z-slid,wd=max(.2,vB.z),lat=abs(x)/wd,l=smoothstep(.0,1.2,free),X=x+(tx(vec2(.31,z*.07)).b-.5)*.55+(tx(vec2(x*.35+.2,z*.15)).b-.5)*.60+(tx(vec2(x*1.1+.7,z*.42)).b-.5)*.12;
          // (Ropes, threads in them, grain: each about ten times as long as wide.)
          float a1=tx(vec2(X*.55+.13,z*.060)).b,a2=tx(vec2(X*1.5+.41,z*.17)).b,a3=tx(vec2(X*.85+.77,z*.115)).a,a4=mix(.5,tx(vec2(X*1.9+.2,z*.27)).a,fine),str=a1*.40+a2*.34+a3*.18+a4*.08,end=smoothstep(tail.x,tail.y,s);
          ${C.miss&&(C.miss[0]>-99||C.miss[1]<99)?`{/* (beside its ledge it ends in the air) */float o=max(x-(${C.miss[1].toFixed(2)}),(${C.miss[0].toFixed(2)})-x)+(a3-.5)*.5;end=max(end,1.15*smoothstep(-.05,.25,o)*smoothstep(${(C.foot-1.7).toFixed(2)},${(C.foot-.10).toFixed(2)},s));}`:''}
          float gap=mix(.16,.385,smoothstep(.5,4.5,free))+.20*smoothstep(.62,1.,lat)*l+.44*end;if(str+.05*(tx(vec2(X*1.3,z*.5)).a-.5)<gap)discard;
          // (What of its crust came over the edge rides down on it in pieces, dark; only some threads are torn open and bright.)
          float rimS=smoothstep(.0,.075,str-gap),fil=smoothstep(.44,.68,a2*.52+a1*.22+a3*.26),clot=smoothstep(.46,.60,a1*.25+tx(vec2(X*.8+.6,z*.20)).b*.55+a3*.20);
          float g2=(.27+.60*fil*fil+.26*(a3-.5)+.14*(a4-.5))*mix(1.,.38+.30*fil,clot)*mix(.58,1.,rimS);g2=mix(g2,glow*.95,.30);glow=mix(glow,g2*(1.-.045*min(8.,free))*(1.-.35*end),l)+.40*smoothstep(1.5,0.,grow.y-s)*step(1e5,tail.x);
          up=mix(up,vec2((tx(vec2((X+.02)*1.5+.41,z*.17)).b-a2)*8.+(tx(vec2((X+.008)*1.9+.2,z*.27)).a-a4)*3.*fine,0.),l*.8);dark=mix(dark,.45+.9*clot*(.5+a4),l);}`:''}
        ${FLAT?'':'glow*=mix(1.,mix(.50,1.08,pow(max(0.,dot(N,v)),1.3))*(1.-.045*min(8.,free)),round_);'}
        // As it cools its cracks close, the fine ones first.
        float k=hot*(.55+.45*hot);glow*=k;glow*=lavaK;
        vec3 n=normalize(N-(S*up.x+T*up.y)*.9);
        vec3 col=vec3(.0205,.0175,.0160)*(.35+1.1*dark);float ao=.35+.65*smoothstep(.0,.35,dark);
        vec3 c=lit(vW,n,v,col,.46+.16*dark*fine+.14*(1.-fine),ao),g=seen(heat(glow)*1.15,vW)-seen(vec3(0.),vW);
        gl_FragColor=vec4(1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.)),1.);}`}),1,'lava');
  // ---------- the crack it comes out of: dark and torn, deep, bright at its bottom ----------
  if(C.mouth){const m=C.mouth;mesh(geo([['position',from(m.P),3],['normal',m.N,3],['q',m.Q,2]],grid(m.rows,m.cols)),new THREE.ShaderMaterial({uniforms:{...U,half_:{value:m.w},side:{value:new V3(C.a[0],C.a[1],C.a[2])},up:{value:new V3(-C.t[0],-C.t[1],-C.t[2])}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,
    vertexShader:HEAD+`uniform vec3 side,up;attribute vec2 q;varying vec2 vQ;varying vec3 vW,vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vQ=q;vec3 v=cameraPosition-vW;mat3 m=mat3(modelMatrix);vV=vec3(dot(v,m*side),dot(v,m*up),dot(v,m*normal));gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:L.glsl+HEAD+`uniform float half_;varying vec2 vQ;varying vec3 vW,vV;
      // How far to the crack's rim (m; less than 0: in it).
      float crack(vec2 q){float u=q.x/half_,n=tx(q*.33+.2).b-.5,m=tx(q*1.1+.5).a-.5,k=q.y-.20*q.x-.16*sin(q.x*3.4+1.)*(.4+n)-.12*m;return max(abs(k)-(.10+.13*half_)*pow(max(0.,1.-u*u),.8)*(.8+1.5*n),abs(q.x)-half_)+.10*m+.05*(tx(q*2.7).a-.5);}
      void main(){float e=crack(vQ);vec2 to=vV.xy/max(.25*length(vV),vV.z);vec4 a=tx(vQ*.8),b=tx(vQ*2.3+.3);
        float rim=smoothstep(.24,.0,e+(a.b-.5)*.40+(b.a-.5)*.14);if(rim<.01)discard;
        // Seen aslant one looks at its walls; they are the redder the deeper.
        float d=0.,hit=1.;for(int i=1;i<=6;i++){float z=float(i)*.11;if(crack(vQ-to*z)>0.){hit=0.;break;}d=z;}
        float in_=smoothstep(.02,-.03,e);vec4 w=tx(vec2(vQ.x-to.x*d,(vQ.y-to.y*d)*.4+d)*1.3);float k=hit>.5?.92+.35*(tx((vQ-to*.66)*.9+vec2(0.,-now*.05)).b-.5)+.10*sin(now*.7+vQ.x*3.):(.10+1.05*d*d+.35*d)*(.55+.9*w.a)+.10*(w.b-.5);k*=mix(.42,1.,mouth);
        vec3 c=seen(heat(max(0.,k))*mix(.35,1.15,mouth)*in_,vW)-seen(vec3(0.),vW),rock=seen(vec3(.012)*(.5+b.a)+heat(.30)*.35*mouth*smoothstep(.16,.0,e),vW);
        gl_FragColor=vec4(mix(rock*rim,c,in_),max(rim*.92,in_));}`}),0,'lava crack');}
  // ---------- what goes up from it, and what falls ----------
  let seed=(f.e.u*131+f.e.v*17|0)+4711;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),P=(a,b)=>a+(b-a)*rnd(),quad=new THREE.PlaneGeometry(2,2);
  const bag=(n,put)=>{const g=new THREE.InstancedBufferGeometry(),a=new Float32Array(n*4),b=new Float32Array(n*4),c=new Float32Array(n*4);g.index=quad.index;g.setAttribute('position',quad.attributes.position);for(let i=0;i<n;i++){const q=put(i);a.set(q[0],i*4);b.set(q[1],i*4);c.set(q[2],i*4);}for(const [k,v] of [['at',a],['o',b],['k',c]])g.setAttribute(k,new THREE.InstancedBufferAttribute(v,4));g.instanceCount=n;return g;},
    row=j=>{const u=P(-.8,.8)*C.W[j],q=C.at(j,u,(C.air[j]?0:C.rise(j,u))+C.e.thick*.8);return [q[0]-O[0],q[1]-O[1],q[2]-O[2],j*C.DS];},out=j=>[C.o[j*3],C.o[j*3+1],C.o[j*3+2],0],any=()=>Math.floor(rnd()*(C.n-1)),OVER={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor},
    HV=HEAD+'attribute vec4 at,o,k;varying vec2 u;varying vec4 q;',END='vec4 w=modelMatrix*vec4(p,1.),g=viewMatrix*w;';
  // Embers: they shoot up, go out and come again, and drift.
  mesh(bag(Math.round(C.long*5),()=>{const j=any();return [row(j),out(j),[rnd(),P(1.4,4.2),rnd(),P(.008,.020)]];}),new THREE.ShaderMaterial({uniforms:U,...OVER,
    vertexShader:HV+`void main(){float L=k.y,c=now/L+k.x,id=floor(c),s=fract(c)*L,r=h1(id*.37+k.z*17.),r2=h1(id*.61+k.z*31.),e=s/L;vec3 side=normalize(cross(vec3(0.,1.,0.),o.xyz)+1e-4);
        vec3 p=at.xyz+o.xyz*(.05+(.35+.9*r)*s*(1.-.25*e))+vec3(0.,(.5+1.5*r2)*s-.10*s*s,0.)+side*(sin(s*(1.6+r*2.)+k.z*40.)*.22*e+(r-.5)*.5*s);${END}float far=-g.z,z=max(k.w*(.7+.9*r2),far*.0026);
        q=vec4(hotAt(at.w)*smoothstep(0.,.05,e)*(1.-smoothstep(.55,1.,e))*(.55+.45*sin(now*(9.+20.*r)+k.z*50.))*step(r2,.86)*smoothstep(.2,.8,far),1.-e*.8,0.,0.);u=position.xy;g.xy+=u*z*2.2;gl_Position=q.x>.01?projectionMatrix*g:vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying vec2 u;varying vec4 q;'+lavaStuff.GLSL+'void main(){float r=length(u);if(r>1.)discard;float c=1.-smoothstep(.22,.48,r),h=pow(1.-r,2.5)*.35;vec3 e=heat(.66+.45*q.y)*(c*2.2+h*1.6)*q.x;gl_FragColor=vec4(pow(1.-exp(-e*1.5),vec3(.65)),c*q.x*.6);}'}),6,'lava embers');
  // Smoke: thin, red where it leaves the lava, then grey.
  mesh(bag(Math.round(C.long*1.1),()=>{const j=any();return [row(j),out(j),[rnd(),P(3.4,6.5),rnd(),P(.30,.62)]];}),new THREE.ShaderMaterial({uniforms:U,...OVER,
    vertexShader:HV+`varying vec3 vW;void main(){float L=k.y,c=now/L+k.x,id=floor(c),s=fract(c)*L,r=h1(id*.43+k.z*13.),e=s/L;vec3 side=normalize(cross(vec3(0.,1.,0.),o.xyz)+1e-4);vec3 p=at.xyz+o.xyz*(.25+.22*s+.25*r)+vec3(0.,.42*s+.05*s*s,0.)+side*((r-.5)*.35*s+.3*sin(s*.7+k.z*9.)*e);${END}float z=k.w*(.7+2.4*e);
        q=vec4(warmAt(at.w)*smoothstep(0.,.18,e)*pow(1.-e,1.2)*smoothstep(.7,2.6,-g.z),e,k.z,r);u=position.xy;g.xy+=u*z;g.z+=min(.5,z*.5);vW=(inverse(viewMatrix)*g).xyz;gl_Position=q.x>.01?projectionMatrix*g:vec4(2.,2.,2.,1.);}`,
    fragmentShader:L.glsl+lavaStuff.GLSL+`varying vec2 u;varying vec4 q;varying vec3 vW;void main(){float r=length(u);if(r>1.)discard;vec4 a=tx(u*.13+vec2(q.z*3.7,q.w*7.1-now*.02)),b=tx(u*.33+vec2(q.z*5.,q.w*3.-now*.05));float d=1.-r;d=d*d*(3.-2.*d)*smoothstep(.34,.78,a.b*.62+b.b*.38+.10)*q.x;
        // (Its light from below.)
        float low=clamp(.5-u.y*.45+(a.b-.5)*.6,0.,1.);vec3 c=seen(heat(.62)*.55*low*exp(-q.y*1.7)+vec3(.060,.055,.060),vW);float al=min(.8,d*.85);gl_FragColor=vec4(c*al,al);}`}),7,'lava smoke');
  // Drops: they fall from every edge it runs over, and go dark on their way into the night.
  {const edges=[];for(let j=3;j<C.n-1;j++)if(C.bend[j]>.55&&C.o[j*3+1]<.5||C.air[j]>0&&C.air[j]<.3||C.ends==='air'&&j>C.n-4)edges.push(j);
    if(edges.length)mesh(bag(Math.min(26,6+edges.length*2),()=>{const j=edges[Math.floor(rnd()*edges.length)];return [row(j),out(j),[rnd(),P(1.5,3.2),rnd(),P(.016,.040)]];}),new THREE.ShaderMaterial({uniforms:U,...OVER,
      vertexShader:HV+`void main(){float L=k.y,c=now/L+k.x,id=floor(c),s=fract(c)*L,r=h1(id*.37+k.z*17.),r2=h1(id*.61+k.z*31.),h=.45,f=max(0.,s-h),v=20.5*f;vec3 p=at.xyz+o.xyz*(.06+.25*f*r)+vec3((r-.5)*.3,-.05-.12*min(s,h)/h-10.25*f*f,(r2-.5)*.3);${END}float z=max(k.w*(.7+.7*r2),-g.z*.0016);
        q=vec4(hotAt(at.w)*smoothstep(0.,.2,s)*(1.-smoothstep(1.0,1.35,f))*step(r,.8),1.-f*.55,0.,0.);u=position.xy;g.x+=u.x*z;g.y+=u.y*(z*(1.+.5*min(s,h))+v*.011);gl_Position=q.x>.01?projectionMatrix*g:vec4(2.,2.,2.,1.);}`,
      fragmentShader:'varying vec2 u;varying vec4 q;'+lavaStuff.GLSL+'void main(){float r=length(u);if(r>1.)discard;vec3 e=heat(q.y*1.05)*(1.-smoothstep(.45,.95,r))*q.x;gl_FragColor=vec4(pow(1.-exp(-e*1.2),vec3(.75)),q.x*(1.-smoothstep(.6,1.,r)));}'}),5,'lava drops');}
  // A fall: single threads go down beside it and before it, each as fast as what falls, drawn out long, and glow less and less; where nothing is below they go on past its end, as drops.
  if(FLAT){let a=-1,b=-1;for(let j=0;j<C.n;j++)if(C.air[j]>0){if(a<0)a=j;b=j;}const long=(b-a)*C.DS,over=C.ends==='air'?3.5:0;
    if(a>=0&&long>.8)mesh(bag(Math.min(110,Math.round(18+long*7)),i=>{const j=Math.min(b,a+2),side=rnd()<.6?(rnd()<.5?-1:1)*P(.72,1.14):P(-.8,.8),q=C.at(j,side*C.W[Math.min(b,a+8)],P(.02,C.W[j]*C.flat+.16)*(rnd()<.75?1:-1));return [[q[0]-O[0],q[1]-O[1],q[2]-O[2],0],[C.o[b*3],C.o[b*3+1],C.o[b*3+2],long+over],[rnd(),P(3.2,6.5),rnd(),P(.006,.021)]];}),new THREE.ShaderMaterial({uniforms:U,...OVER,
      vertexShader:HV+`void main(){float D=o.w,v0=k.y*.35,T=(sqrt(v0*v0+2.*k.y*D)-v0)/k.y,c=now/(T*1.15)+k.x,id=floor(c),r=h1(id*.37+k.z*17.),r2=h1(id*.61+k.z*31.),t=fract(c)*T*1.15,d=v0*t+.5*k.y*t*t,v=v0+k.y*t,e=d/D;vec3 side=normalize(cross(vec3(0.,1.,0.),o.xyz)+1e-4);
        vec3 p=at.xyz+vec3(0.,-d,0.)+side*((r-.5)*(.10+.34*e))+o.xyz*((r2-.35)*.30*e);${END}float far=-g.z,wi=max(k.w*(.7+.9*r2)*(1.-.35*e),far*.0012),h=max(wi,(.035+v*.030)*(.5+1.3*r)*(1.-.55*e*step(${(over>0?.5:9).toFixed(1)},${over.toFixed(1)})));
        q=vec4(smoothstep(0.,.06,e)*(1.-smoothstep(${over?'.72':'.93'},1.,e))*step(r,.84)*smoothstep(.25,.9,far),1.-e*.62,0.,0.);u=position.xy;g.x+=u.x*wi;g.y+=u.y*h;gl_Position=q.x>.01?projectionMatrix*g:vec4(2.,2.,2.,1.);}`,
      fragmentShader:'varying vec2 u;varying vec4 q;'+lavaStuff.GLSL+'void main(){float a=(1.-u.x*u.x)*smoothstep(1.,.35,abs(u.y+.15))*q.x;if(a<.01)discard;vec3 e=heat(.36+.66*q.y)*a*1.7;gl_FragColor=vec4(pow(1.-exp(-e*1.3),vec3(.75)),min(1.,a*1.2)*.85);}'}),5,'lava threads');}
  const MOVE=new M4().makeTranslation(...O),SMALL=all.filter(o=>/embers|smoke|drops|threads/.test(o.name)),FAR={'lava embers':46,'lava smoke':40,'lava drops':46,'lava threads':60};
  // on: is it in sight; far: how far from your eyes (m). What is small is not drawn from far off, nor while it is cold.
  return {meshes:all,U,f,view(camera,dt,on,far=0){for(const o of all)o.visible=on;if(on){FRO.fromArray(f.H.fro).multiply(MOVE);for(const o of all)o.matrix.copy(FRO);const cold=f.wave?!f.wave.S.n||f.wave.S.t>C.long/R.WAVE.fast+C.e.run+R.WAVE.cool+3||f.wave.S.t<0&&!f.wave.S.n:f.tongue?f.tongue.S.full&&f.tongue.S.since>6||f.tongue.S.fell>=0:false;for(const o of SMALL)if(cold||far>FAR[o.name])o.visible=false;}U.now.value=(U.now.value+dt)%4096;
      const w=f.wave,T=f.tongue;
      // (Its crust goes as fast as its head, slower and slower, and stands.)
      if(w){const a=w.S.t;U.wave.value.set(a,R.WAVE.fast,C.e.run,R.WAVE.cool);U.every.value=w.S.n?C.e.every:1e5;U.mouth.value=w.glow;U.slid.value=(U.slid.value+dt*(a<0?0:a<C.e.run?R.WAVE.fast*(1-.72*R.ease(.15,1,a/C.e.run)):R.WAVE.fast*.28*Math.max(0,1-(a-C.e.run)/2)))%4096;}
      else if(T){const q=T.S,z=R.TONGUE;U.wave.value.set(0,1,z.HOT,z.COOL);U.grow.value.set(q.fell>=0?C.long+1:q.grown,C.long,q.fell,q.t);U.mouth.value=T.glow;if(q.runs>=0)U.slid.value+=dt*1.3;}
      else U.slid.value=(U.slid.value+dt*C.e.fast)%4096;},
    gone(){for(const o of all){scene.remove(o);o.geometry.dispose();}for(const m of mats)m.dispose();}};
}

// A pool of it: f: {C: lavaRules.pool(..), e, O, H}; over it hot air, if it is that kind: fast threads of light and sparks that fly up as high as it throws.
function lavaPool(scene,level,f,L){
  const {C,O}=f,M4=THREE.Matrix4,FRO=new M4(),all=[],mats=[],U={...L.U,lm:{value:lavaStuff.crust()},now:{value:0},lavaK:{value:1},puff:{value:0}},e=C.e,OVER={transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
  const mesh=(g,m,order,name)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.name=name;scene.add(o);all.push(o);mats.push(m);return o;};
  {const g=new THREE.BufferGeometry(),P=new Float32Array(C.P.length),I=[];for(let i=0;i<P.length;i++)P[i]=C.P[i]-O[i%3];for(let j=0;j<C.rings;j++)for(let i=0;i<C.round;i++){const a=j*C.round+i,b=j*C.round+(i+1)%C.round,c=a+C.round,d=b+C.round;I.push(a,c,b,b,c,d);}
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('q',new THREE.BufferAttribute(C.Q,3));g.setIndex(I);
    mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,
      vertexShader:lavaStuff.GLSL+`attribute vec3 q;varying vec3 vW,vQ;void main(){vec3 p=position;p.y+=(textureLod(lm,q.xy*.12+now*.012,2.).b-.5)*.16;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vQ=q;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:L.glsl+lavaStuff.GLSL+`uniform float puff;varying vec3 vW,vQ;
        void main(){vec3 v=normalize(cameraPosition-vW);float far=length(cameraPosition-vW),r=length(vQ.xy),deep=vQ.z,glow,dark;vec2 up;
          // It wells up in the middle, goes outwards, and sinks at the rim: two pictures of it, one as the other begins anew.
          vec2 o=vQ.xy/max(.05,r);float f1=fract(now*.045),f2=fract(now*.045+.5),w=abs(f1-.5)*2.;vec2 p1=vQ.xy-o*(f1-.5)*.9+3.1,p2=vQ.xy-o*(f2-.5)*.9+7.7;float torn=clamp(.78-.55*smoothstep(.45,1.,r/${C.r.toFixed(2)})+puff*.5,0.,1.),g2,d2;vec2 u2;
          crust(p1,torn,.6,1.,glow,up,dark);crust(p2,torn,.6,1.,g2,u2,d2);float k=smoothstep(.35,.65,w);glow=mix(glow,g2,k);up=mix(up,u2,k);dark=mix(dark,d2,k);
          vec4 sh=tx(vQ.xy*.55+.2);float shore=1.-smoothstep(.0,.34,deep+(sh.b-.5)*.30);glow=mix(glow+.10,max(glow*.25,(1.-smoothstep(.0,.07,abs(shore-.55)))*.5*step(.52,sh.a+sh.b*.3)),smoothstep(.15,.75,shore))+puff*.35*(1.-smoothstep(0.,1.3,r));
          ${e.hit?`{float a=dot(vQ.xy,vec2(${e.hit[0].toFixed(4)},${e.hit[1].toFixed(4)})),b=dot(vQ.xy,vec2(${(-e.hit[1]).toFixed(4)},${e.hit[0].toFixed(4)})),d=length(vec2(max(0.,abs(a)-${e.hit[2].toFixed(2)}),b)),n=tx(vQ.xy*.4-vec2(0.,now*.07)).b;glow+=.75*exp(-d*2.6)+.28*exp(-d*.9)*pow(.5+.5*sin(d*9.-now*5.+n*5.),3.);}`:''}
          // (A bubble now and then.)
          for(int i=0;i<3;i++){float c=now*.31+float(i)*.37,id=floor(c),q=fract(c);vec2 b=vec2(h1(id*1.3+float(i)),h1(id*2.1+float(i)*3.))*2.-1.;float d=length(vQ.xy-b*${(C.r*.6).toFixed(2)}),R=.05+.32*q;glow+=(1.-smoothstep(0.,.09,abs(d-R)))*(1.-q)*.45*step(q,.8);}
          vec3 n=normalize(vec3(-up.x*.9,1.,-up.y*.9)),c=lit(vW,n,v,vec3(.017)*(.35+1.1*dark),.36,.9),g=seen(heat(glow*lavaK)*1.15,vW)-seen(vec3(0.),vW);gl_FragColor=vec4(1.-(1.-clamp(c,0.,1.))*(1.-clamp(g,0.,1.)),1.);}`}),1,'lava pool');}
  const quad=new THREE.PlaneGeometry(2,2);let seed=8123;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),bag=(n,put)=>{const g=new THREE.InstancedBufferGeometry(),a=new Float32Array(n*4);g.index=quad.index;g.setAttribute('position',quad.attributes.position);for(let i=0;i<n;i++)a.set(put(i),i*4);g.setAttribute('k',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;return g;};
  const TOP=(e.jump||4)+1,RAD=C.r*.86;if(f.air){
  // Air that races up: long thin threads, bright below, gone at the top; sparks in it, that turn as they go.
  mesh(bag(84,i=>[Math.sqrt(rnd())*RAD,rnd()*6.283,rnd(),rnd()]),new THREE.ShaderMaterial({uniforms:U,...OVER,
    vertexShader:lavaStuff.GLSL+`uniform float puff;attribute vec4 k;varying vec2 u;varying vec2 q;void main(){float v=5.5+5.*k.w,T=${TOP.toFixed(1)}/v,c=now/T+k.z,e=fract(c),y=e*${TOP.toFixed(1)}*(1.-.12*e),a=k.y+e*1.1+now*.2;float r=k.x*(1.-.25*sin(e*3.14));vec3 p=vec3(sin(a)*r,y,cos(a)*r);float h=.35+.95*k.w,w=.010+.022*k.z;
      vec4 m=modelMatrix*vec4(p,1.),g=viewMatrix*m;w=max(w,-g.z*.0011);u=position.xy;g.x+=u.x*w;g.y+=u.y*h;q=vec2(smoothstep(0.,.06,e)*pow(1.-e,1.1)*smoothstep(.5,2.,-g.z)*(.55+.45*k.w)*(1.+2.*puff),e);gl_Position=projectionMatrix*g;}`,
    fragmentShader:'varying vec2 u;varying vec2 q;'+lavaStuff.GLSL+'void main(){float a=(1.-abs(u.x))*pow(max(0.,1.-abs(u.y)),1.4)*q.x;vec3 c=mix(heat(.72),vec3(.34,.25,.22),smoothstep(.05,.7,q.y))*a*.42;gl_FragColor=vec4(pow(1.-exp(-c),vec3(.8)),a*.10);}'}),6,'hot air');
  mesh(bag(70,i=>[Math.sqrt(rnd())*RAD,rnd()*6.283,rnd(),rnd()]),new THREE.ShaderMaterial({uniforms:U,...OVER,
    vertexShader:lavaStuff.GLSL+`uniform float puff;attribute vec4 k;varying vec2 u;varying vec2 q;void main(){float v=3.2+5.*k.w,T=${TOP.toFixed(1)}/v,c=now/T+k.z,e=fract(c),y=e*${TOP.toFixed(1)},a=k.y+e*5.*(k.z-.3);float r=k.x*(1.+.35*e)+.12*sin(now*3.+k.y*9.);vec3 p=vec3(sin(a)*r,y,cos(a)*r);vec4 m=modelMatrix*vec4(p,1.),g=viewMatrix*m;float w=max(.010+.016*k.w,-g.z*.0024);u=position.xy;g.x+=u.x*w;g.y+=u.y*(w+v*.010);
      q=vec2(smoothstep(0.,.03,e)*(1.-smoothstep(.45,1.,e))*(.6+.4*sin(now*(8.+14.*k.w)+k.y*30.))*smoothstep(.2,.9,-g.z),e);gl_Position=projectionMatrix*g;}`,
    fragmentShader:'varying vec2 u;varying vec2 q;'+lavaStuff.GLSL+'void main(){float r=length(u);if(r>1.)discard;vec3 e=heat(1.05-.5*q.y)*(1.-smoothstep(.3,.95,r))*q.x*2.;gl_FragColor=vec4(pow(1.-exp(-e*1.4),vec3(.7)),(1.-smoothstep(.4,1.,r))*q.x*.5);}'}),7,'hot sparks');
  }else if(e.hit)
  // What falls into it splashes: thick drops fly up where it strikes, and fall back.
  mesh(bag(64,i=>[rnd()*2-1,rnd(),rnd(),rnd()]),new THREE.ShaderMaterial({uniforms:U,...OVER,
    vertexShader:lavaStuff.GLSL+`attribute vec4 k;varying vec2 u;varying float q;void main(){float L=.75+.5*k.w,c=now/L+k.y,id=floor(c),s=fract(c)*L,r=h1(id*.37+k.z*17.),r2=h1(id*.61+k.w*31.),up=1.8+3.2*r;vec2 d=vec2(${e.hit[0].toFixed(4)},${e.hit[1].toFixed(4)}),n=vec2(-d.y,d.x)*(r2>.5?1.:-1.);vec3 p=vec3(d.x*k.x*${(e.hit[2]*1.1).toFixed(2)},.05+up*s-7.*s*s,d.y*k.x*${(e.hit[2]*1.1).toFixed(2)});p.xz+=n*(.15+(.5+1.2*r2)*s)+d*(r-.5)*s;vec4 g=viewMatrix*modelMatrix*vec4(p,1.);float w=max(.016+.030*k.z,-g.z*.0018),v=abs(up-14.*s);u=position.xy;g.x+=u.x*w;g.y+=u.y*(w+v*.011);q=smoothstep(0.,.05,s)*step(-.1,p.y)*smoothstep(.3,.9,-g.z)*(1.-.5*s/L);gl_Position=projectionMatrix*g;}`,
    fragmentShader:'varying vec2 u;varying float q;'+lavaStuff.GLSL+'void main(){float r=length(u);if(r>1.)discard;vec3 e=heat(.5+.55*q)*(1.-smoothstep(.4,.95,r))*q*1.8;gl_FragColor=vec4(pow(1.-exp(-e*1.3),vec3(.75)),q*(1.-smoothstep(.6,1.,r)));}'}),6,'lava splash');
  // Its glow in the air over it.
  mesh(bag(3,i=>[0,0,i/3,0]),new THREE.ShaderMaterial({uniforms:U,...OVER,vertexShader:lavaStuff.GLSL+`uniform float puff;attribute vec4 k;varying vec2 u;void main(){vec4 m=modelMatrix*vec4(0.,.3+k.z*3.6,0.,1.),g=viewMatrix*m;u=position.xy;g.xy+=u*vec2(${(C.r*1.5).toFixed(2)}*(1.-.25*k.z),1.9+k.z*1.6)*(1.+.25*puff);gl_Position=projectionMatrix*g;}`,
    fragmentShader:'varying vec2 u;uniform float puff;'+lavaStuff.GLSL+'void main(){float r=length(u),a=max(0.,1.-r);a*=a;vec3 c=heat(.60)*a*(.10+.12*puff)*(.9+.2*(tx(vec2(now*.07,.3)).b-.5));gl_FragColor=vec4(c,0.);}'}),5,'pool glow');
  const MOVE=new M4().makeTranslation(...O);
  return {meshes:all,U,f,view(camera,dt,on,far=0){for(const o of all)o.visible=on&&(far<46||!/splash|sparks|glow/.test(o.name));if(on){FRO.fromArray(f.H.fro).multiply(MOVE);for(const o of all)o.matrix.copy(FRO);}U.now.value=(U.now.value+dt)%4096;const S=f.air&&f.air.S;U.puff.value=S&&S.on?Math.min(1,U.puff.value+dt*9):U.puff.value*Math.exp(-dt*3);},
    gone(){for(const o of all){scene.remove(o);o.geometry.dispose();}for(const m of mats)m.dispose();}};
}

// A pick that has been in it glows: at its point, and a while after.
function lavaPicks(scene){
  const U={lm:{value:lavaStuff.crust()},now:{value:0},lavaK:{value:1},hot:{value:0}},two=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{...U,hot:{value:0}},transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 u;uniform float hot;void main(){u=position.xy;vec4 g=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);g.xy+=u*(.10+.22*hot);gl_Position=projectionMatrix*g;}',
    fragmentShader:'varying vec2 u;uniform float hot;'+lavaStuff.GLSL+'void main(){float r=length(u);if(r>1.)discard;float a=pow(1.-r,2.2);gl_FragColor=vec4(pow(1.-exp(-heat(.35+.75*hot)*a*hot*1.6),vec3(.8)),1.);}'}));m.frustumCulled=false;m.renderOrder=32;m.visible=false;m.name='hot pick';scene.add(m);return m;});
  return {view(camera,dt,api,hands){U.now.value+=dt;two.forEach((m,i)=>{const h=hands[i],k=api.hot[i];m.visible=k>.03&&h.st==='stuck';if(m.visible){m.position.set(h.at.x+h.n.x*.06,h.at.y,h.at.z+h.n.z*.06);m.material.uniforms.hot.value=k;}});}};
}

// Its heat before your eyes: at the picture's rim it grows red and wavers, before it burns; in it all of the rim glows.
function lavaLens(layer){
  const U={lm:{value:lavaStuff.crust()},now:{value:0},lavaK:{value:1},near_:{value:0},burn:{value:0},wide:{value:1.78}},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 u;uniform float near_,burn,wide;'+lavaStuff.GLSL+`void main(){vec2 p=(u-.5)*vec2(wide,1.);vec4 a=tx(vec2(p.x*.55,u.y*.42-now*.22)),b=tx(vec2(p.x*1.5+.4,u.y*.9-now*.55));float n=a.b*.65+b.b*.35,e=length(p*vec2(.80,1.02))-.10*(1.-u.y),r=smoothstep(.78-.20*near_-.16*burn,1.12,e+(n-.5)*.42);
      float k=near_*.55+burn*.75;vec3 c=heat(.42+.30*n+.28*burn)*r*k*.62;gl_FragColor=vec4(pow(1.-exp(-c),vec3(.8)),r*k*.30);}`}));
  m.frustumCulled=false;m.renderOrder=998;m.visible=false;m.name='lava heat';if(layer)layer.add(m);
  return {mesh:m,view(camera,dt,api){U.now.value=(U.now.value+dt)%1024;U.near_.value=api.near;U.burn.value=api.burn;U.wide.value=camera.aspect;m.visible=api.near>.02||api.burn>.02;}};
}
