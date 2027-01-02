'use strict';
// HOW HIS WATERFALL LOOKS (waterfall.js): not a cloth with stripes that slide, but water: what one sees of it is told by when it left the crack, so it goes down him as fast as real water goes, draws out as it falls, breaks where it strikes, hangs in the air as he sinks away under it, and comes back with a head of foam.
// fallLook(scene, level, f): one of them: the wet rock, the band in two sheets one before the other, what flies off it, the haze round it with a piece of rainbow in it, and the rain into which it falls apart. fallLens(layer): what of it runs over your eyes. Browser only.
const fallStuff=(()=>{
  const {floor,min,max,sin,cos,PI,abs}=Math;let map=null;
  // Four noises that repeat, each finer than the one before: a: big and soft .. d: single drops.
  function noise(){
    if(map)return map;const N=256,d=new Uint8Array(N*N*4);let seed=20261229;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),g=Float32Array.from({length:65536},rnd),e=t=>t*t*t*(t*(t*6-15)+10),at=(x,y,n)=>{const a=floor(x),b=floor(y),u=e(x-a),v=e(y-b),q=(i,j)=>g[((j&n-1)*256+(i&n-1)+n*37)&65535];return (q(a,b)*(1-u)+q(a+1,b)*u)*(1-v)+(q(a,b+1)*(1-u)+q(a+1,b+1)*u)*v;},of=(x,y,l)=>{let s=0,w=0;for(const [n,k] of l){s+=k*at(x*n,y*n,n);w+=k;}return s/w;},
      B=[[[4,1],[8,.55],[16,.25]],[[8,1],[16,.55],[32,.25]],[[16,1],[32,.6],[64,.3]],[[64,1],[128,.6]]],S=[1.55,1.55,1.5,1.35];
    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++)for(let c=0;c<4;c++)d[k++]=max(0,min(255,(.5+(of(i/N,j/N,B[c])-.5)*S[c])*255));
    map=new THREE.DataTexture(d,N,N);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.anisotropy=4;map.needsUpdate=true;return map;
  }
  // THE LIGHT (as slime-snail-look.js): on the great giant his world's own (scene.js, night.js); on the small leg that of giant-art.js, with its clouds; anywhere else what level-frame.js says.
  // sunny(n): how much sun comes there, k: what the place itself sees of it; light(n, open, k); finish(c): the colour on the screen; SUNC, SKYC, sun (your frame .. vW is where sun is told).
  const HIM=`uniform mat4 here;varying vec3 vF,vW;
    float sunny(vec3 n){return shadowed(vW+n*4.+sun*30.,3.);}
    // (By day only half of his sun: white water in all of it is one white spot.)
    #define SUNC (sunCol*mix(.54,1.,night))
    #define SKYC (skyCol*mix(.62,1.,night))
    #define DARK night
    vec3 light(vec3 n,float open,float k){return giantLight(vW,n,open,k);}vec3 finish(vec3 c){return show(air(c,vW));}vec3 toW(vec3 v){return mat3(here)*v;}vec3 glow(vec3 n){return night>0.?nightGlow(vW,n):vec3(0.);}`;
  const LEG=`varying vec3 vF,vW;const vec3 sun=vec3(.5013,.6016,-.6217),SUNC=vec3(1.22,1.02,.72),SKYC=vec3(.24,.30,.37);const float DARK=0.;uniform sampler2D tiles;uniform float t;uniform vec3 O;
    float ct(vec2 p,int c){return texture2D(tiles,p)[c];}
    float sunny(vec3 n){vec3 w=vF+O;vec2 q=w.xz-sun.xz/sun.y*w.y;return smoothstep(.345,.43,ct(q*.0135+.17,0)*.62+ct(q*.041,1)*.38);}
    vec3 light(vec3 n,float open,float k){return SUNC*max(0.,dot(n,sun))*k+mix(vec3(.20,.18,.14),SKYC*1.25,n.y*.5+.5)*open;}
    vec3 finish(vec3 c){c*=.95;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,vec3(.50,.60,.68),1.-exp(-distance(vW,cameraPosition)*.0021));}vec3 toW(vec3 v){return v;}vec3 glow(vec3 n){return vec3(0.);}`;
  // WATER: for both halves of a shader; HEAD: the fragment's.
  const WATER=`uniform sampler2D wn;uniform float tau,now,loose,torn,cutAt,strong,inside,big,pull;uniform vec4 cuts;uniform vec3 drift[33];
    vec4 tx(vec2 p){return texture2D(wn,p);}
    float h1(float n){return fract(sin(n*127.1)*43758.5453);}
    // Did the crack give water at T? And is it still water, or has he gone from under it?
    float flow(float T){float k=(1.-smoothstep(cuts.x,cuts.x+.34,T)*(1.-smoothstep(cuts.y,cuts.y+.26,T)))*(1.-smoothstep(cuts.z,cuts.z+.34,T)*(1.-smoothstep(cuts.w,cuts.w+.26,T)));return k;}
    // The first of it, after he has stood: foam.
    float headOf(float T){return max(smoothstep(cuts.y-.05,cuts.y+.1,T)*(1.-smoothstep(cuts.y+.1,cuts.y+.75,T)),smoothstep(cuts.w-.05,cuts.w+.1,T)*(1.-smoothstep(cuts.w+.1,cuts.w+.75,T)));}
    // Where water is by now that has left his rock so long ago (he has gone on without it).
    vec3 gone(float a){float k=clamp(a*8.,0.,31.99);int i=int(k);return mix(drift[i],drift[i+1],k-float(i));}
    `,HEAD=env=>env+WATER+`
    // The bow: red at 42 degrees from where your shadow falls, violet at 40; under it a little light.
    vec3 bow(vec3 to){float a=degrees(acos(clamp(dot(to,sun),-1.,1.))),x=(a-39.2)/3.9;vec3 c=clamp(vec3(1.)-abs(vec3(x)-vec3(.80,.50,.20))*vec3(2.7,2.9,3.0),0.,1.);c.r+=.35*clamp(1.-abs(x-.02)*5.,0.,1.);return c*c*(3.-2.*c)*vec3(.62,.54,.66)+vec3(.12,.12,.13)*exp(-pow((x-.5)/.55,2.))+vec3(.05)*(1.-smoothstep(36.,39.5,a));}
    `;
  return {noise,HIM,LEG,WATER,HEAD};
})();

function fallLook(scene,level,f){
  const R=fallRules,{min,max,abs,hypot,sin,cos,exp,floor,random,PI}=Math,St=fallStuff,C=f.C,own=f.own,N=C.N,M=C.rows,Z=C.big,BIG=max(Z.w,Z.l),MANY=min(4,Math.sqrt(own.wide*own.long/270)||1)/* BIGFALL: how big it is, 0: no bigger than it could always be (nothing is different then); so many times as much flies off it */,V3=THREE.Vector3,M4=THREE.Matrix4;
  let seed=(f.e.u*131+f.e.v*17|0)+977;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  const host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,leg=!host&&level.look&&level.look.U?level.look.U:null,env=host?St.HIM:St.LEG;
  // (Its places are told from O: his part's metres are large numbers.)
  const O=f.O.map(Math.round),FRO=new M4(),v0=new V3();
  const U={wn:{value:St.noise()},tau:{value:0},now:{value:0},loose:{value:0},torn:{value:1},cutAt:{value:-1e6},strong:{value:R.body(own)},big:{value:BIG},pull:{value:Z.on?.10+.45*(Z.aside-.27)+.35*(Z.down-.26):0},inside:{value:0},cuts:{value:new THREE.Vector4(-1e6,-1e6,-1e6,-1e6)},drift:{value:Array.from({length:33},()=>new V3())}};
  if(leg)Object.assign(U,{tiles:leg.tiles,t:leg.t,O:leg.O});
  const all=[],mats=[];
  function material(vert,frag,o={},more={}){
    const uniforms={...U,...more},common={transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,...o};let m;
    if(host){const G=host.cubes.U;m=host.world.shader({...common,uniforms:{...uniforms,here:G.here,eyeW:G.eyeW},vertexShader:vert,fragmentShader:frag});m.fragmentShader=giantCubes.eyes(m.fragmentShader);}
    else m=new THREE.ShaderMaterial({...common,uniforms:{...uniforms,here:{value:new M4()}},vertexShader:vert,fragmentShader:frag});
    mats.push(m);return m;
  }
  const mesh=(g,m,order,name)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.renderOrder=order;o.name=name;scene.add(o);all.push(o);return o;};
  const PLACE=`vec4 f=modelMatrix*vec4(p,1.);vF=f.xyz;vW=(here*f).xyz;gl_Position=projectionMatrix*viewMatrix*f;if(pull>0.){vec4 g=projectionMatrix*viewMatrix*vec4(f.xyz+normalize(cameraPosition-f.xyz)*min(pull+.022*max(0.,distance(cameraPosition,f.xyz)-25.),.3*distance(cameraPosition,f.xyz)),1.);gl_Position.z=g.z/g.w*gl_Position.w;}`/* (BIGFALL: its net has wider meshes than his rock: it counts as so much nearer) */,H=St.HEAD(env),HV='uniform mat4 here;varying vec3 vF,vW;'+St.WATER;

  // ---------- how much sun comes to a place (his own rock takes it): looked at again and again, a few places a picture ----------
  const SUNL=[.5013,.6016,-.6217];let sunF=SUNL.slice();
  const sees=(p,n)=>{const a=R.add(p,n,.35);for(let t=.2;t<26;){const d=f.F(...R.add(a,sunF,t));if(d<.02)return 0;t+=max(.22,min(3,d*.85));}return 1;};
  const seen=new Float32Array(M*N).fill(1);let sunAt=0,sunRound=0;
  function sunlit(k){const a=sheetG.attributes.lit;if(!Z.on)for(let i=0;i<k;i++){const m=sunAt;sunAt+=2;if(sunAt>=M*N){sunAt=sunAt%2?0:1;if(!sunAt)sunRound++;}const p=[C.P[m*3],C.P[m*3+1],C.P[m*3+2]],s=sees(p,[C.O[m*3],C.O[m*3+1],C.O[m*3+2]]);seen[m]=sunRound?seen[m]+(s-seen[m])*.5:s;if(!sunRound&&m%N<N-1)seen[m+1]=s;}
    if(Z.on)return few(k);
    for(let j=0;j<M;j++)for(let i=0;i<N;i++){const m=j*N+i;a.array[m]=(seen[m]*2+seen[j*N+max(0,i-1)]+seen[j*N+min(N-1,i+1)]+seen[max(0,j-1)*N+i]+seen[min(M-1,j+1)*N+i])/6;}a.needsUpdate=true;}

  // BIGFALL: on a big one: a place each STEP of the net, the others between them; told to the card only every now and then.
  const STEP=4,SI=Math.ceil((N-1)/STEP)+1,SJ=Math.ceil((M-1)/STEP)+1,few1=new Float32Array(SI*SJ).fill(1),LEAP=[7,11,13,17,19,23].find(k=>SI*SJ%k)||1/* (so each of them has its turn) */;let told=0,hurry=0,sunWas=null;
  // His sun, in his part's own frame; once it has moved by 5 degrees all places are asked anew, soon.
  function sunNow(){if(!host)return;const s=v0.copy(host.world.U.sun.value);s.transformDirection(new M4().copy(host.cubes.U.here.value).invert());const q=frameWay(f.H.to,[s.x,s.y,s.z]);if(!q.every(Number.isFinite)||!(hypot(...q)>.5))return;sunF=q;if(!sunWas||R.dot(sunWas,q)<.9962){hurry=sunWas?SI*SJ:0;sunWas=q.slice();}}
  function few(k){
    for(let n=0;n<k;n++){const s=sunAt;sunAt=(sunAt+LEAP)%(SI*SJ);if(++told%(SI*SJ)===0)sunRound++;const m=min(M-1,(s/SI|0)*STEP)*N+min(N-1,s%SI*STEP),v=sees([C.P[m*3],C.P[m*3+1],C.P[m*3+2]],[C.O[m*3],C.O[m*3+1],C.O[m*3+2]]);few1[s]=sunRound&&hurry<=0?few1[s]+(v-few1[s])*.5:v;}hurry-=k;
    if(sunRound&&told%60>=k)return;const a=sheetG.attributes.lit;
    for(let j=0;j<M;j++){const y=j/STEP,b=min(SJ-2,y|0),t=y-b;for(let i=0;i<N;i++){const x=i/STEP,c=min(SI-2,x|0),s=x-c,o=b*SI+c,m=j*N+i;seen[m]=a.array[m]=(few1[o]*(1-s)+few1[o+1]*s)*(1-t)+(few1[o+SI]*(1-s)+few1[o+SI+1]*s)*t;}}a.needsUpdate=true;}

  // ---------- the wet rock ----------
  const W=C.cols,K=C.skin,skinG=new THREE.BufferGeometry();{const P=new Float32Array(K.P.length),I=[];for(let i=0;i<P.length;i+=3)for(let c=0;c<3;c++)P[i+c]=K.P[i+c]-O[c];for(let j=0;j<K.rows-1;j++)for(let i=0;i<W-1;i++){const a=j*W+i,b=a+W;if(K.Q[a*4+2]+K.Q[a*4+6]+K.Q[b*4+2]+K.Q[b*4+6]<.02)continue;I.push(a,a+1,b,a+1,b+1,b);}
    skinG.setAttribute('position',new THREE.BufferAttribute(P,3));skinG.setAttribute('normal',new THREE.BufferAttribute(K.N,3));skinG.setAttribute('q',new THREE.BufferAttribute(K.Q,4));skinG.setIndex(I);}
  mesh(skinG,material(`uniform mat4 here;uniform float pull;varying vec3 vF,vW;attribute vec4 q;varying vec3 vN;varying vec4 vQ;void main(){vec3 p=position;vN=normal;vQ=q;${PLACE}}`,
    H+`varying vec3 vN;varying vec4 vQ;uniform float half_;
      void main(){if(vQ.z<.02)discard;float x=vQ.x,y=vQ.y;vec3 n=normalize(toW(vN)),to=normalize(cameraPosition-vW);float away=distance(vW,cameraPosition),fine=1.-smoothstep(10.,32.,away);
        vec4 a=tx(vec2(x*.23,y*.11)),b=tx(vec2(x*.9+.3,y*.33));float edge=(abs(x)-half_)/(1.+2.2*big)+(a.r-.5)*1.1+(b.g-.5)*.5,wet=(1.-smoothstep(-.1,.62,edge))*vQ.z;
        // (Beyond it single drops have fallen: dark spots.)
        wet=max(wet,smoothstep(.62,.70,tx(vec2(x*1.1,y*1.1)).b)*(1.-smoothstep(.3,1.05,edge+(b.r-.5)*.8))*vQ.z*.65);if(wet<.01)discard;
        // It runs down in thin threads that find their own way, also while none comes from above: narrow, bright where they move.
        float B3=min(1.,big*3.),w=x+(tx(vec2(x*.21,y*.07)).r-.5)*.45+(b.r-.5)*.08,run=now*(.40+.62*B3);vec4 r=tx(vec2(w*1.45,y*.034+now*.013)),s=tx(vec2(w*1.6+.4,y*.17+run)),s2=tx(vec2(w*1.6+.415,y*.17+run+.012));
        float line=smoothstep(.58,.78,r.b)*smoothstep(.42,.68,s.g)*(1.-B3),bed=B3*smoothstep(.63,.78,r.b);
        vec3 S=normalize(cross(vec3(0.,1.,0.),n)+1e-4);vec3 nl=normalize(n+S*((s.b-s2.b)*1.1+(r.b-.5)*.07*(1.-B3))*fine+vec3(0.,1.,0.)*(s.g-s2.g)*1.2*fine+(b.rgb-.5)*.38);if(dot(nl,to)<.05)nl=normalize(nl+to*.3);
        float k=sunny(n);vec3 R=reflect(-to,nl);float fr=.04+.42*pow(1.-max(0.,dot(nl,to)),4.),sp=max(0.,dot(R,sun));
        vec3 add=wet*(fr*mix(vec3(.13,.12,.10),SKYC*2.0,smoothstep(-.2,.6,R.y))*(.8+.3*line)+SUNC*k*max(0.,sign(dot(n,sun)))*(1.5*pow(sp,120.)+.05*pow(sp,16.))*(.40+.45*line)+line*vec3(.05,.058,.06)*light(n,1.,k)*.9);
        vec3 zero=finish(vec3(0.)),lit=max(vec3(0.),finish(add)-zero);float al=wet*(.44+.10*line+.10*B3+.15*bed);gl_FragColor=vec4(lit+zero*al*.6,al);}`,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},{half_:{value:own.wide/2}}),1,'waterfall wet rock');

  // ---------- the band ----------
  const sheetG=new THREE.BufferGeometry();{const n=M*N,P=new Float32Array(n*3),I=[];for(let i=0;i<n*3;i++)P[i]=C.P[i]-O[i%3];for(let j=0;j<M-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+N;if(C.B[a*4+2]+C.B[a*4+6]+C.B[b*4+2]+C.B[b*4+6]<.02)continue;I.push(a,a+1,b,a+1,b+1,b);}
    sheetG.setAttribute('position',new THREE.BufferAttribute(P,3));sheetG.setAttribute('a',new THREE.BufferAttribute(C.A,4));sheetG.setAttribute('b',new THREE.BufferAttribute(C.B,4));sheetG.setAttribute('o',new THREE.BufferAttribute(C.O,3));sheetG.setAttribute('lit',new THREE.BufferAttribute(new Float32Array(n).fill(1),1));sheetG.setIndex(I);sheetG.computeVertexNormals();
    const q=sheetG.attributes.normal.array;for(let m=0;m<n;m++)if(q[m*3]*C.O[m*3]+q[m*3+1]*.6+q[m*3+2]*C.O[m*3+2]<0)for(let c=0;c<3;c++)q[m*3+c]*=-1;}
  const SHEETV=HV+`uniform float ply;attribute vec4 a,b;attribute vec3 o;attribute float lit;varying vec4 vA,vB;varying vec3 vN;varying float vL;
      void main(){float T=tau-a.y,free=a.z,wave=textureLod(wn,vec2(a.x*.42+.035*a.y+ply*.37,T*.5),0.).r,mid=textureLod(wn,vec2(a.x*.9+ply*.2,T*1.25),0.).g,lump=wave*.62+mid*.38;if(big>0.)lump=mix(lump,textureLod(wn,vec2(a.x*.07+ply*.2,T*.11),0.).r*.7+textureLod(wn,vec2(a.x*.19,T*.3),0.).r*.3,.75);
        // It stands out in lumps, more the more air is in it; torn off he leaves it behind him, out from the rock.
        float air=a.w*(.30+.70*smoothstep(0.,.5,free));vec3 p=position+o*((lump-.36)*(.10+.42*air)*(1.+2.5*big)+ply*(.06+.20*air)*(1.+1.5*big)+loose*(.08+.42*wave)*step(0.,a.y))+gone(free)*(.75+.5*wave);p.y+=loose*(wave-.4)*.35;
        vA=a;vB=b;vN=normal;vL=lit;${PLACE}}`;
  const SHEETF=H+`uniform float ply;uniform vec2 along;varying vec4 vA,vB;varying vec3 vN;varying float vL;
      void main(){
        float x=vA.x,age=vA.y,free=vA.z,foam=vA.w,edge=vB.x,sp=max(1.,vB.y),T=tau-age;vec4 W0=vec4(.5),W1=W0;if(big>0.){/* BIGFALL: what is large in it: masses as wide as a house that come one after the other, and between them it is thin */W0=tx(vec2(x*.041+.006*age,T*.085+.3));W1=tx(vec2(x*.13-.011*age+.4,T*.21));}
        float lane=0.,dark=0.,B3=min(1.,big*3.);if(big>0.){/* main, 2 January: no bars of cloth */
          float far=smoothstep(20.,36.,distance(vW,cameraPosition)),y=tx(vec2(x*3.1+.02*age,T*.17)).b*.65+tx(vec2(x*1.3+.4,T*.33)).g*.35,out1=1.-smoothstep(.05,.35,edge);
          /* (near by by true metres along the wall: across a lane the net is one wide mesh, x is drawn out fivefold there, and a thread was a grey slab) */float w=dot(vF.xz,along);y=mix(tx(vec2(w*.62+.01*age,T*.17)).b*.65+tx(vec2(w*.31+.4,T*.33)).g*.35,y,far);
          edge-=B3*.55*smoothstep(.46,.70,W1.b*.6+W0.b*.4)*smoothstep(.05,.4,edge)*(1.-smoothstep(.9,2.,edge));
          float y0=mix(.60,.45,far),hang=out1*smoothstep(y0,y0+.13,y);edge+=.42*B3*hang;lane=B3*out1*(1.-far);
          dark=B3*smoothstep(.56,.73,tx(vec2(x*.30+.012*age,T*.19+.2)).r*.6+tx(vec2(x*.55+.4,T*.31)).g*.4);}
        vec2 u1=vec2(x*.42+.035*age+ply*.37,T*.5),u2=vec2(x*1.3-.08*age+ply*.61,T*1.5);if(big>0.){u1.x+=(W1.g-.5)*.9+(W0.g-.5)*1.7;u2.x+=(W1.b-.5)*.8;}
        // Masses that come one after the other (a, b), and in them threads (c, d), drawn out as they fall, and grains of foam (e).
        vec4 a=tx(u1);float bend=(a.g-.5)*.30*(.3+.7*foam);u2.x+=bend;vec4 b=tx(u2);
        vec2 u3=vec2(x*2.7+.05*age+bend*1.7+ply*.23,T*.40625),u4=vec2(x*1.1-.09*age-bend+ply*.47,T*.90625);
        const float ex=.03,et=.018;vec4 ax=tx(u1+vec2(.42*ex,0.)),at=tx(u1+vec2(0.,.5*et)),bx=tx(u2+vec2(1.3*ex,0.)),bt=tx(u2+vec2(0.,1.5*et));
        float c=tx(u3).b,d=tx(u4).b,cx=tx(u3+vec2(.022,0.)).b,dx=tx(u4+vec2(.016,0.)).b,e=tx(vec2(x*1.9+bend*2.,T*2.5)).a;
        const vec4 ka=vec4(.36,.24,0.,0.),kb=vec4(.22,.18,.07,0.);
        float h=a.r*.36+a.g*.24+b.r*.22+b.g*.18+step(.0001,big)*((W0.r-.5)*.34+(W1.r-.5)*.22)-dark*.09,threads=(c-.5)*.55+(d-.5)*.60,hx=(dot(ax-a,ka)+dot(bx-b,kb))/ex,ht=(dot(at-a,ka)+dot(bt-b,kb))/et/sp;
        float q=flow(T+(a.b-.5)*.22+(a.r-.5)*.25),old=step(T,cutAt+.1),first=headOf(T+(a.r-.5)*.3);
        q*=1.-old*smoothstep(0.,1.,torn*1.5-.5*b.r-.25*a.g);
        foam=clamp(foam+first*.6+old*loose*.7,0.,1.);
        float side=smoothstep(-.10,.36,edge+.22*min(1.,big*3.)*smoothstep(.0,.10,edge)+(a.g-.5)*.62+(b.r-.5)*.34+threads*.16);
        // How much is there: a full body near the crack; the farther it has fallen, the more it is threads and rags with air between.
        float thin=-.05+.03*foam+.09*smoothstep(.12,1.1,free)+.27*loose*old+ply*(.12-.05*first)+.10*(1.-strong);
        float m=h+threads*(.10+.42*foam)-.30-thin+(side*vB.z*(.35+.65*q)-1.)*.42+first*.05,cover=smoothstep(0.,mix(.10,.36,foam),m)*smoothstep(.01,.2,q)*smoothstep(.0,.12,side)*smoothstep(.0,.16,edge+(d-.5)*.12);
        if(cover<.012)discard;
        float white=clamp(foam*(.55+.9*smoothstep(-.05,.30,m))+smoothstep(.54,.70,h)*.6+smoothstep(.25,.0,edge)*.25,0.,1.)*(1.-.45*dark);
        vec3 n0=normalize(toW(vN)),to=normalize(cameraPosition-vW);if(dot(n0,to)<0.)n0=normalize(n0-to*dot(n0,to)*1.7);
        vec3 S=normalize(cross(vec3(0.,1.,0.),n0)+vec3(1e-4)),D=cross(S,n0);float away=distance(vW,cameraPosition),deep=mix(.10,.34,foam),fall=((cx-c)*.9+(dx-d)*1.3)*foam;
        vec3 n=normalize(n0+S*(hx*deep+fall*3.2)+D*ht*deep*1.5);
        vec3 fine=normalize(n+S*(b.b-.5)*1.1+D*(bt.b-.5)*1.1+to*.15);
        float k=vL*sunny(n0),low=clamp(smoothstep(.28,.66,h)+threads*.75*foam+(e-.5)*.35*foam,0.,1.25)*(1.-.40*dark);
        // White water is a cloud: the sun goes into it and comes out all round, soft on the crests, dim in the folds; before the sun it glows.
        float wrap=max(0.,dot(n,sun)*.62+.38),through=pow(max(0.,-dot(to,sun)),2.);
        vec3 sky=mix(vec3(.26,.24,.20)*(1.-DARK),SKYC*1.5,n.y*.5+.5),L=SUNC*k*(wrap*.80+through*.40*(1.-.4*low))+sky*1.05+glow(n0);
        // (No brighter than this: what is brighter still the picture's own glow makes into one white spot: shaders.js.)
        vec3 snow=vec3(.56,.585,.595)*L*mix(.36,1.10,low);
        // Clear water: dark, it shows the sky on every fold.
        vec3 Rf=reflect(-to,n);float fr=.05+.70*pow(1.-max(0.,dot(n,to)),4.),s=max(0.,dot(Rf,sun)),s2=max(0.,dot(reflect(-to,fine),sun));
        vec3 clear=vec3(.055,.085,.082)*L*1.6+fr*mix(vec3(.12,.11,.09),SKYC*2.3,smoothstep(-.35,.6,Rf.y))+SUNC*k*(2.2*pow(s,110.)+.16*pow(s,14.));
        vec3 col=mix(clear,snow,white)+SUNC*k*pow(s2,46.)*(.25+.5*white)*smoothstep(.55,.8,b.b+.25*b.a);
        if(lane>0.){/* close by a thread is many fine ones, not a pane of glass; and on a ledge none lies */float w=dot(vF.xz,along),z=tx(vec2(w*2.6+.02*age,T*.21)).b*.6+tx(vec2(w*4.7+.3,T*.34)).b*.4;cover*=1.-lane*(1.-smoothstep(.44,.66,z)*(1.-smoothstep(.45,.75,abs(n0.y))));}
        float al=cover*(1.-.45*lane)*mix(.52,.97,white)*(1.-.30*ply*(1.-white))*smoothstep(.22,.75,away)*(1.-inside*.66*(1.-smoothstep(.9,2.8,away)));/* (in it one sees through what is nearest: the rock and both picks) */
        gl_FragColor=vec4(finish(col)*al,al);}`;
  const sheets=[0,1].map(i=>mesh(sheetG,material(SHEETV,SHEETF,{},{ply:{value:i},along:{value:new THREE.Vector2(-f.n[2],f.n[0])}}),2+i,'waterfall '+i));

  // ---------- the pool at its foot ----------
  for(const Q of C.pools||[]){const g=new THREE.BufferGeometry(),P=new Float32Array(Q.P.length),I=[];for(let i=0;i<P.length;i++)P[i]=Q.P[i]-O[i%3];for(let j=0;j<Q.rings;j++)for(let i=0;i<Q.round;i++){const a=j*Q.round+i,b=j*Q.round+(i+1)%Q.round,c=a+Q.round,d=b+Q.round;if(Q.Q[a*4+3]+Q.Q[b*4+3]+Q.Q[c*4+3]+Q.Q[d*4+3]<.5)continue;I.push(a,c,b,b,c,d);}
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q.N,3));g.setAttribute('q',new THREE.BufferAttribute(Q.Q,4));g.setIndex(I);
    mesh(g,material(`uniform mat4 here;uniform float pull;varying vec3 vF,vW;attribute vec4 q;varying vec3 vN;varying vec4 vQ;void main(){vec3 p=position;vN=normal;vQ=q;${PLACE}}`,
      H+`varying vec3 vN;varying vec4 vQ;uniform float age;
      void main(){float r=vQ.z;vec2 p=vQ.xy,o=p/max(.05,length(p));vec3 to=normalize(cameraPosition-vW),n0=normalize(toW(vN));
        // It goes out from the middle: two pictures of it, one as the other begins anew.
        float f1=fract(now*.80),f2=fract(now*.80+.5),w2=abs(f1-.5)*2.;vec4 a=mix(tx(p*.33-o*f1*.24),tx(p*.33+.37-o*f2*.24),w2),b=mix(tx(p*.95-o*f1*.62),tx(p*.95+.61-o*f2*.62),w2);
        float q=.6*flow(tau-age-.2)+.4*flow(tau-age-.9),h=a.r*.4+a.g*.3+b.r*.3,reach=r+(a.r-.5)*.75+(b.g-.5)*.25,foam=smoothstep(.86,.10,reach+(1.-q)*1.1)*smoothstep(.30,.62,h+.42*(1.-r)+(b.b-.5)*.4),there=smoothstep(.35,.95,vQ.w),film=smoothstep(.95,.60,reach)*there;foam*=there;
        vec3 n=normalize(n0+vec3((b.g-.5)*1.1,0.,(b.b-.5)*1.1)*(.35+.65*q)+vec3(a.r-.5,0.,a.g-.5)*.5);float k=sunny(n0);vec3 R=reflect(-to,n);float fr=.05+.72*pow(1.-max(0.,dot(n,to)),4.),s=max(0.,dot(R,sun));
        vec3 L=SUNC*k*max(0.,dot(n,sun)*.6+.4)+mix(vec3(.26,.24,.20)*(1.-DARK),SKYC*1.5,n.y*.5+.5)+glow(n0);vec3 add=film*(fr*mix(vec3(.12,.11,.09),SKYC*2.2,smoothstep(-.2,.6,R.y))+SUNC*k*(2.6*pow(s,90.)+.2*pow(s,14.)));vec3 zero=finish(vec3(0.));
        float al=film*.42;vec3 c=max(vec3(0.),finish(add)-zero)+zero*al*.6;float fo=foam*.9;gl_FragColor=vec4(c*(1.-fo)+finish(vec3(.50,.525,.54)*L*(.45+.6*smoothstep(.3,.65,h)+(b.a-.5)*.4))*fo,1.-(1.-al)*(1.-fo));}`,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3},{age:{value:Q.age}}),2,'waterfall pool');}

  // ---------- what flies off it ----------
  // Where it strikes: hard places send up more. hits: [place, way out, along, how hard, how old it is there].
  const hits=C.hits.filter(q=>q.power>1.5),total=hits.reduce((s,q)=>s+q.power**1.3,0)||1,one=()=>{let r=rnd()*total;for(const q of hits)if((r-=q.power**1.3)<=0)return q;return hits[hits.length-1];};
  const quad=new THREE.PlaneGeometry(2,2),bag=(n,what,put)=>{const g=new THREE.InstancedBufferGeometry(),size=Object.values(what).reduce((a,b)=>a+b,0),l={};g.index=quad.index;g.setAttribute('position',quad.attributes.position);for(const k in what)l[k]=new Float32Array(n*what[k]);for(let i=0;i<n;i++){const q=put(i);for(const k in what)l[k].set(q[k],i*what[k]);}for(const k in what)g.setAttribute(k,new THREE.InstancedBufferAttribute(l[k],what[k]));g.instanceCount=n;return g;};
  const from=p=>[p[0]-O[0],p[1]-O[1],p[2]-O[2]],row=m=>({p:[C.P[m*3],C.P[m*3+1],C.P[m*3+2]],o:[C.O[m*3],0,C.O[m*3+2]],age:C.A[m*4+1],free:C.A[m*4+2],foam:C.A[m*4+3],v:C.B[m*4+1],there:C.B[m*4+2],edge:C.B[m*4],lit:seen[m]});
  // A place in the band, rather one where it flies.
  const loose=(want)=>{for(let i=0;i<60;i++){const q=row(floor(A(C.back+2,M-2))*N+floor(rnd()*N));if(q.there>.5&&(q.free>want||i>50))return q;}return row(C.back*N);};
  const DROPS=Math.round(760*MANY),FAT=1+2*BIG/* BIGFALL */,dropG=bag(DROPS,{at:3,v:3,k:4},i=>{const hit=hits.length&&i<DROPS*.62,q=hit?one():loose(.15),side=[-(q.o||q.out)[2],0,(q.o||q.out)[0]],o=q.o||q.out;
      if(hit){const s=min(1.5,q.power/6),up=A(.6,3.4)*s,w=A(.5,2.9)*s,z=A(-1.9,1.9)*s;return {at:from(R.add(R.add(q.p,o,.05),side,A(-.3,.3))),v:[o[0]*w+side[0]*z,up,o[2]*w+side[2]*z],k:[q.age,A(.42,.95),rnd(),A(.007,.017)*FAT]};}
      const w=A(.1,1.5),z=A(-.7,.7)+(q.edge<.4?(rnd()<.5?-1:1)*A(.2,1.1):0);return {at:from(R.add(q.p,o,.12)),v:[o[0]*w+side[0]*z,-q.v*A(.55,.95),o[2]*w+side[2]*z],k:[q.age,A(.35,.8),rnd(),A(.008,.020)*FAT]};});
  const DROPF=H+`varying vec2 u;varying float vk,vd;void main(){float r=length(u*vec2(1.,1.));if(r>1.||vk<.01)discard;float k=sunny(vec3(0.,1.,0.)),g=1.-r*r;vec3 to=normalize(cameraPosition-vW);float thr=pow(max(0.,-dot(to,sun)),3.),tw=smoothstep(.72,1.,h1(floor(now*17.+vd*40.)+vd*91.));
        vec3 c=SKYC*2.1+glow(vec3(0.,1.,0.))+SUNC*k*(.42+.9*thr+2.4*tw)+bow(to)*SUNC*k*.6;float al=vk*g*.92;gl_FragColor=vec4(finish(c)*al,al);}`;
  // (A drop is drawn as long as it flies in the fiftieth of a second in which an eye sees it.)
  const STREAK=`vec3 way=v1;vec4 f=modelMatrix*vec4(p,1.),g=viewMatrix*f;vec3 d=(viewMatrix*modelMatrix*vec4(way,0.)).xyz;float far=-g.z,l=length(d);vec2 y=l>.01?normalize(d.xy+1e-4):vec2(0.,1.),x2=vec2(y.y,-y.x);float w=max(size,far*.00105),h=w+length(d.xy)*.013;
        u=position.xy;vk*=smoothstep(.25,.9,far)*min(1.,size/w*1.4+.25);g.xy+=x2*position.x*w+y*position.y*h;vF=f.xyz;vW=(here*f).xyz;gl_Position=vk>.01?projectionMatrix*g:vec4(2.,2.,2.,1.);`;
  mesh(dropG,material(HV+`attribute vec3 at,v;attribute vec4 k;varying vec2 u;varying float vk,vd;
      void main(){float L=k.y,c=tau/L+k.z,id=floor(c),s=fract(c)*L,r=h1(id*.37+k.z*17.),r2=h1(id*.61+k.z*31.);vd=fract(k.z*7.+r);vec3 v0=v*(.62+.7*r)+vec3(r2-.5,0.,r-.5)*.8,v1=v0;v1.y-=13.*s;
        vec3 p=at+v0*s+vec3(0.,-6.5*s*s,0.)+gone(s)*.8+vec3(r-.5,0.,r2-.5)*.25;float T=tau-s-k.x,old=step(T,cutAt+.1);vk=flow(T)*(1.-old*torn*.6)*smoothstep(0.,.06,s)*(1.-smoothstep(L*.7,L,s))*(.7+.3*strong);float size=k.w*(.7+.6*r2);v1=mix(vec3(0.,-.8,0.),v1,clamp(1.-loose,0.,1.));${STREAK}}`,DROPF),5,'waterfall drops');

  // ---------- he goes from under it: it falls apart into rain ----------
  const RAIN=Math.round(2100*MANY);const rain=mesh(bag(RAIN,{at:3,v:3,k:4},()=>{const q=row(floor(A(C.back+1,M-2))*N+floor(rnd()*N)),side=[-q.o[2],0,q.o[0]],w=A(.15,1.7),z=A(-.9,.9);return {at:from(R.add(R.add(q.p,q.o,A(.05,.45)),side,A(-.2,.2))),v:[q.o[0]*w+side[0]*z,-q.v*A(.10,.75),q.o[2]*w+side[2]*z],k:[q.age,A(.75,1.55),rnd(),A(.009,.030)*FAT*(rnd()<.15?1.9:1)]};}),
    material(HV+`attribute vec3 at,v;attribute vec4 k;varying vec2 u;varying float vk,vd;uniform float since;
      void main(){float s=max(0.,tau-cutAt),L=k.y;vd=k.z;vec3 v1=v;v1.y-=13.*s;float b=min(since,.5);vec3 p=at+v*s+vec3(0.,-6.5*s*s,0.)+vec3(v.x,.35+.5*k.z,v.z)*b*.8;vk=step(-1e5,cutAt)*smoothstep(.06+.26*k.z,.24+.26*k.z,since)*(1.-smoothstep(L*.6,L,s));float size=k.w;v1=mix(v1,vec3(0.,-.6,0.),loose);${STREAK}}`,DROPF,{},{since:{value:9}}),5,'waterfall rain');

  // ---------- the haze round it ----------
  // (BIGFALL: and at the foot of a big one, and where it strikes the hardest, a cloud: MIST large soft cards that hardly move.)
  const low=C.hits.filter(q=>q.power>3&&q.p[1]<C.low+(C.top-C.low)*.22),MIST=Z.on?Math.round(14+20*BIG):0,HAZE=MIST+Math.round(96*min(2.2,MANY)),hazeG=bag(HAZE,{at:3,v:3,k:4},i=>{if(i<MIST){const foot=i<MIST*.65&&low.length,q=foot?low[floor(rnd()*low.length)]:hits.length?one():loose(.3),o=q.out||q.o,side=[-o[2],0,o[0]];return {at:from(R.add(R.add(q.p,o,A(.6,2.2)*(1+BIG)),side,A(-1.5,1.5))),v:[o[0]*A(.1,.5)+side[0]*A(-.35,.35),foot?A(.05,.55):A(-.4,.2),o[2]*A(.1,.5)+side[2]*A(-.35,.35)],k:[q.age,A(4.5,8.5),rnd(),A(1.1,2.1)*(.8+1.3*BIG)*(foot?1:.7)]};}const hit=hits.length&&i<HAZE*.6,q=hit?one():loose(.3),o=q.o||q.out,side=[-o[2],0,o[0]],s=hit?min(1.3,q.power/6):.55;return {at:from(R.add(R.add(q.p,o,hit?.35:.45),side,A(-.5,.5))),v:[o[0]*A(.25,.95)*s+side[0]*A(-.5,.5),hit?A(-.05,.75)*s:-A(.8,2.4),o[2]*A(.25,.95)*s+side[2]*A(-.5,.5)],k:[q.age,A(1.3,2.9),rnd(),A(.45,.90)*(hit?.70+.75*s:.8)*(1+2.6*BIG)]};});
  mesh(hazeG,material(HV+`attribute vec3 at,v;attribute vec4 k;varying vec2 u;varying float vk,vd;
      void main(){float L=k.y,c=now/L+k.z,id=floor(c),s=fract(c)*L,r=h1(id*.43+k.z*13.),e=s/L;vd=fract(r+k.z*3.);u=position.xy;vec3 p=at+v*(s-.12*s*s)*(.7+.6*r)+gone(min(s,1.5))*.7*e+vec3(r-.5,.0,h1(r)-.5)*.5;
        float q=.5*flow(tau-k.x-.25)+.5*flow(tau-k.x-.8);vk=q*smoothstep(0.,.22,e)*pow(1.-e,1.3)*(.6+.4*strong);float size=k.w*(.55+1.5*e);vec4 f=modelMatrix*vec4(p,1.),g=viewMatrix*f;vk*=smoothstep(.5,2.4,-g.z)*(k.w>1.?smoothstep(size*.6,size*2.2,-g.z)*.8:1.);g.xy+=position.xy*size;g.z+=min(.35,size*.4);
        f=vec4((inverse(viewMatrix)*g).xyz,1.);vF=f.xyz;vW=(here*f).xyz;gl_Position=vk>.01?projectionMatrix*g:vec4(2.,2.,2.,1.);}`,
    H+`varying vec2 u;varying float vk,vd;void main(){float r=length(u);if(r>1.)discard;vec4 a=tx(u*.21+vec2(vd*3.7,vd*7.1+now*.045)),b=tx(u*.55+vec2(vd*5.,now*.09));float d=max(0.,1.-r*(1.15-.35*a.g));d=d*d*(3.-2.*d)*smoothstep(.22,.75,a.r*.6+b.g*.4+.12);
        vec3 to=normalize(cameraPosition-vW);float k=sunny(vec3(0.,1.,0.)),thr=pow(max(0.,-dot(to,sun)),4.);vec3 c=SKYC*1.45+vec3(.04)*(1.-DARK)+glow(vec3(0.,1.,0.))*.8+SUNC*k*(.17+.8*thr);float al=d*vk*.22;
        vec3 B=bow(to)*SUNC*k*d*vk;gl_FragColor=vec4(finish(c)*al+B*.42,al);}`),6,'waterfall haze');

  // ---------- each picture ----------
  // past: how he has moved in the last four seconds: time, place, speed (his part's metres are his frame: so what flies stays behind).
  const past=[];let clock=0;
  function drifts(M){
    if(!M)return;const S=M.S;past.push([clock,S.at[0],S.at[2],S.v[0],S.v[2]]);while(past.length>2&&past[0][0]<clock-4.2)past.shift();let j=past.length-1;
    for(let i=0;i<33;i++){const a=i*.125,T=clock-a;while(j>0&&past[j][0]>T)j--;const q=past[j],n=past[min(past.length-1,j+1)],k=n===q?0:max(0,min(1,(T-q[0])/(n[0]-q[0]||1))),x=q[1]+(n[1]-q[1])*k,z=q[2]+(n[2]-q[2])*k,vx=q[3]+(n[3]-q[3])*k,vz=q[4]+(n[4]-q[4])*k;
      // (Air: it does not fly on for ever.)
      const s=(1-exp(-a*.9))/.9;let dx=vx*s-(S.at[0]-x),dz=vz*s-(S.at[2]-z);const l=hypot(dx,dz),m=l>1e-3?3.4*(1-exp(-l/3.4))/l:0;dx*=m;dz*=m;
      // Never into the rock: only aside of it, and out.
      const o=dx*f.n[0]+dz*f.n[2];if(o<0){dx-=f.n[0]*o*.92;dz-=f.n[2]*o*.92;}U.drift.value[i].set(dx,0,dz);}
  }
  function view(camera,dt,on,him,M){
    for(const o of all)o.visible=on;if(!on)return;clock+=dt;const t=f.t,c=t.cuts,n=c.length;FRO.fromArray(f.H.fro).multiply(new M4().makeTranslation(...O));for(const o of all)o.matrix.copy(FRO);
    U.tau.value=t.tau;U.now.value=(U.now.value+dt)%1024;U.loose.value=t.loose;U.inside.value+=(f.k-U.inside.value)*(1-exp(-dt*8));U.torn.value=t.torn;U.cutAt.value=t.at;const a=c[n-1]||[-1e6,-1e6],b=c[n-2]||[-1e6,-1e6];U.cuts.value.set(a[0],a[1],b[0],b[1]);
    rain.material.uniforms.since.value=t.since;rain.visible=t.since<4;drifts(M);
    sunNow();
    sunlit(Z.on?sunRound?hurry>0?12:3:30:sunRound?6:60);
  }
  view.first=()=>{sunNow();if(Z.on)return few(SI*SJ);while(!sunRound)sunlit(400);};view.first();
  return {view,meshes:all,U,gone(){for(const o of all){scene.remove(o);o.geometry.dispose();}for(const m of mats)m.dispose();}};
}

// ---------- in it: what runs over your eyes ----------
// A sheet of water at the picture's rim, that tears past; out of it, what is left of it runs off slowly, from the middle outwards. (In the hands' picture: big pixels, as they have.)
function fallLens(layer){
  const U={wn:{value:fallStuff.noise()},now:{value:0},k:{value:0},wet:{value:0},wide:{value:1.78},run:{value:0}},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D wn;uniform float now,k,wet,wide,run;varying vec2 u;vec4 tx(vec2 p){return texture2D(wn,p);}
      
      void main(){vec2 p=(u-.5)*vec2(wide,1.);
        // Rushing: a body of water that wavers, at the rim alone: the rock before you and both picks stay clear; too fast and too near for lines.
        vec4 g=tx(vec2(p.x*.20+.4,u.y*.13+run*.31));float x=p.x+(g.r-.5)*.30+(g.g-.5)*.08;vec4 a=tx(vec2(x*.50,u.y*.20+run*.62)),b=tx(vec2(x*1.25+.3,u.y*.45+run*1.55));float e=length(p*vec2(.86,1.06)),h=a.r*.46+a.g*.24+b.r*.18+b.g*.12,rim=smoothstep(.40,1.08,e+(h-.5)*.62-(1.-k)*(1.05-.75*wet)*.45),film=max(k,wet*.62)*rim*smoothstep(.16,.74,h+rim*.22),veil=k*.10*smoothstep(.46,.80,h);
        float A=min(.80,film*.86+veil);vec3 c=mix(vec3(.36,.44,.48),vec3(.76,.81,.83),smoothstep(.30,.72,h))*A;
        gl_FragColor=vec4(c,A);}`}));
  m.frustumCulled=false;m.renderOrder=999;m.visible=false;m.name='waterfall lens';layer.add(m);let wet=0;
  return {mesh:m,view(camera,dt,api){const k=api.k;wet=k>.25?Math.min(1,wet+dt*4):Math.max(0,wet-dt*.75);U.k.value+=(k-U.k.value)*(1-Math.exp(-dt*10));U.wet.value=wet;U.now.value+=dt;U.run.value=(U.run.value+dt*(.22+1.75*Math.min(1,k*1.5)))%1024;U.wide.value=camera.aspect;m.visible=wet>.01||U.k.value>.01;}};
}
