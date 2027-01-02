// Night on the stone giant. The higher you climb him, the later it gets: day on his legs, the sun sinks at his hips, night from the waist up, where his core hangs.
// const n=giantNight(THREE,{uniforms,giant,renderer,scene,close,over,lamp,SIZE}) (scene.js does it: giantScene().night). One number drives all of it:
//   n.set(k): 0 day .. 1 deep night; n.at(height): k for so many metres above the plain; n.follow(height,dt): goes to at(height), never faster than FALL (once a picture, for a player who climbs or falls).
//   n.now: what the light is like now, in numbers, for lights of one's own (sun or moon, sky, exposure, core, the nearest lamps, the eye's beam).
// By day (k = 0) nothing of this is worked out: every piece of shader below stands behind if(night>0.), and every shader is there twice: as it was before there was a night (DAYLIGHT: night is a plain 0, all of this falls away), and by night. Both are made at the start, so nothing stops when the one takes over from the other.
// giantNight.glsl: comes in after grain() in scene.js, so every shader made with scene.js's shader() has it; giantLight(p,n,open,seen) in it: all the light that falls on a place (world, m) with this normal: see LIGHT.

const giantNight=(THREE,{uniforms:U,giant,renderer,scene,close,over,lamp,SIZE=10}={})=>{
  const {sin,cos,abs,max,min,floor,hypot,sqrt,PI,atan2,exp}=Math,D=PI/180,TAU=2*PI,V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};

  // ==================== 1. all the numbers ====================
  // [metres above the plain, k]: day up to 5000, the sun goes down between 5000 and 6300, night from 6500 (the core hangs at 6650), deep night from 8200 on.
  const HEIGHTS=[[0,0],[5000,0],[5400,.22],[5800,.45],[6300,.66],[6550,.76],[7200,.90],[8200,1],[10000,1]];
  const FALL=.16;             // k changes by no more than this in a second
  // The sky's day: at each k: how high the sun stands, how high the moon (degrees); the light of the one or the other; the sky's light from above, what comes back from the ground (1: as by day), exposure; how strong his lamps and his core shine on what is round them.
  const SUN_WAY=30.07,MOON_WAY=214,HAND=.585;                         // where round the sky (0: the way he walks, 90: his left); at HAND the light is nobody's: there the shadows change from the sun's to the moon's
  const T={
    k:    [0,               .15,            .30,            .42,             .50,             .585,            .68,             .80,             1],
    sun:  [29.63,           16,             6.5,            1.6,             -1.2,            -4.2,            -8,              -13,             -18],
    moon: [-30,             -22,            -12,            -5,              -1.5,            1.5,             4.6,             8.5,             12],
    key: [[2.55,2.12,1.55],[2.52,1.86,1.16],[2.35,1.22,.50],[2.05,.74,.20], [1.55,.40,.10],  [0,0,0],         [.055,.075,.120],[.180,.245,.390],[.29,.40,.64]],
    sky: [[.50,.64,.86],   [.46,.55,.76],  [.40,.42,.58],  [.31,.29,.44],   [.235,.215,.36], [.170,.172,.30], [.145,.165,.285],[.140,.172,.290],[.140,.178,.300]],
    day: [[1,1,1],         [.95,.88,.80],  [.72,.58,.52],  [.46,.36,.36],   [.32,.26,.30],   [.21,.19,.26],   [.16,.175,.25],  [.14,.17,.25],   [.13,.165,.25]],
    dusk: [[0,0,0],         [0,0,0],        [.10,.05,.02],  [.32,.13,.05],   [.34,.12,.055],  [.19,.070,.045], [.060,.035,.035],[.030,.036,.050],[.040,.050,.072]],
    // the sky's colours: above, low down away from the sun, low down where the sun went, the band over that, the rose belt opposite; where that belt stands (height, how strong)
    top: [[.080,.23,.60],  [.085,.21,.54], [.075,.150,.41],[.050,.095,.29], [.031,.056,.190],[.0165,.030,.110],[.0085,.0160,.062],[.0046,.0088,.036],[.0032,.0066,.026]],
    low: [[.70,.88,1.],    [.62,.74,.90],  [.46,.47,.62],  [.25,.265,.42],  [.130,.150,.28], [.066,.086,.175],[.033,.049,.104],[.0185,.030,.064],[.0145,.025,.053]],
    glow: [[1.,.93,.80],    [1.10,.80,.48], [1.35,.62,.20], [1.35,.45,.095], [1.08,.30,.060], [.62,.155,.048], [.23,.062,.040], [.052,.024,.030],[.010,.010,.018]],
    mid: [[.70,.80,.95],   [.78,.68,.62],  [.78,.48,.38],  [.58,.30,.26],   [.34,.160,.195], [.150,.078,.130],[.055,.036,.072],[.013,.015,.033],[.004,.006,.014]],
    belt: [[0,0,0],         [0,0,0],        [.13,.055,.06], [.22,.075,.10],  [.150,.050,.080],[.055,.020,.038],[.010,.005,.010],[0,0,0],         [0,0,0]],
    rise: [.02,             .02,            .05,            .09,             .15,             .24,             .34,             .4,              .4],
    veil: [[1.02,.98,.94],  [1.06,.92,.80], [1.25,.66,.42], [1.05,.36,.24],  [.62,.19,.19],   [.24,.090,.125], [.082,.052,.082],[.044,.050,.074],[.040,.050,.076]],   // the thin high clouds
    eye: [1,               1,              1.02,           1.08,            1.18,            1.34,            1.50,            1.62,            1.70],
    lamps:[.45,             .47,            .52,            .60,             .68,             .76,             .84,             .92,             .96],
    core: [0,               .10,            .34,            .58,             .74,             .86,             .95,             1,               1],
    stars:[0,               0,              0,              0,               .06,             .24,             .56,             .86,             1]};
  const CORE=4.1,REACH=330,FAR=360,SOFT=.030;                        // the core's light on rock, how far it reaches (his units), what its shadow map measures, how soft its shadows are
  const MOON=2.35,BEAM={long:42000,wide:115,open:2.1*D,k:1},NEAREST=8;

  // One number for each k, one after the other without a corner (monotone, so nothing overshoots).
  const curve=(xs,ys)=>{const n=xs.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));m.push(d[0]);for(let i=1;i<n-1;i++)m.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));m.push(d[n-2]);
    return x=>{x=cl(x,xs[0],xs[n-1]);let i=0;while(i<n-2&&x>xs[i+1])i++;const h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;return ys[i]*(2*t3-3*t2+1)+h*m[i]*(t3-2*t2+t)+ys[i+1]*(3*t2-2*t3)+h*m[i+1]*(t3-t2);};};
  const C={};for(const n in T)if(n!=='k')C[n]=Array.isArray(T[n][0])?[0,1,2].map(q=>curve(T.k,T[n].map(v=>v[q]))):[curve(T.k,T[n])];
  const at=curve(HEIGHTS.map(h=>h[0]),HEIGHTS.map(h=>h[1])),way=(a,h)=>[sin(a*D)*cos(h*D),sin(h*D),cos(a*D)*cos(h*D)];

  // ==================== 2. what the shaders are told ====================
  const own=U.nightAll;
  const day={sun:U.sun.value.clone(),sunCol:U.sunCol.value.clone(),skyCol:U.skyCol.value.clone()},FARLAMP=lamp?lamp.far:0,low={lamps:.45};

  // By day and by night each material has a shader of its own (three.js keeps both). more: materials of one's own that are in none of the three scenes: adopt(m).
  const more=new Set(),texts=new Map(),mine=()=>{const l=new Set(more);for(const q of [scene,close,over])if(q)q.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.isShaderMaterial&&/\bnight\b/.test(m.vertexShader+m.fragmentShader))l.add(m);});return l;};
  const one=(m,on)=>{const d=m.defines||(m.defines={});if(on)delete d.DAYLIGHT;else d.DAYLIGHT=1;m.needsUpdate=true;};let held=false;
  let k=0,dark=null;function wear2(on){on=on||held;/* START */if(dark===on)return;dark=on;for(const m of mine())one(m,on);}
  function set(v){k=cl(v);wear2(k>0);own.night.value=k;const put=(u,n,a=1)=>u.set(C[n][0](k)*a,C[n][1](k)*a,C[n][2](k)*a);
    if(k===0){U.sun.value.copy(day.sun);U.sunCol.value.copy(day.sunCol);U.skyCol.value.copy(day.skyCol);U.day.value.set(1,1,1);own.eyeWide.value=1;own.duskLine.value.set(-1e5,1);own.coreW.value.w=0;own.beamAt.value.w=0;own.dawn.value=0;if(lamp)lamp.far=FARLAMP;if(giant.tech)giant.tech.uniforms.lamps.value=low.lamps;return;}
    const e=C.sun[0](k),m=C.moon[0](k);own.sunAt.value.set(...way(SUN_WAY,e));own.moonAt.value.set(...way(MOON_WAY,m));
    // The light that throws shadows: the sun as long as it reaches him, then the moon. (At the start it stands exactly where it stands by day.)
    if(k<HAND)U.sun.value.copy(own.sunAt.value).lerp(day.sun,1-ease(0,.08,k)).normalize();else U.sun.value.copy(own.moonAt.value).setY(max(own.moonAt.value.y,.045)).normalize();
    put(U.sunCol.value,'key');put(U.skyCol.value,'sky');put(U.day.value,'day');put(own.duskCol.value,'dusk');put(own.skyTop.value,'top');put(own.skyLow.value,'low');put(own.skyGlow.value,'glow');put(own.skyMid.value,'mid');put(own.skyVeil.value,'veil');
    own.skyBelt.value.set(C.belt[0](k),C.belt[1](k),C.belt[2](k),C.rise[0](k));own.eyeWide.value=C.eye[0](k);own.dim.value=ease(.45,1,k);own.dawn.value=ease(0,.26,k);
    // How high the last light still reaches: the plain loses the sun first, his head last.
    const lose=k<HAND&&e<.4?((.4-e)/.0321)**2:0;own.duskLine.value.set(k<HAND&&e<.4?lose-900:-1e5,900+.16*lose+1600*ease(.4,-1,e));
    const up=ease(-1.5,9,m);own.moonCol.value.set(.62+.38*up,.42+.55*up,.26+.76*up).multiplyScalar(.55*ease(.5,.95,k));   // red as it rises, then silver
    if(lamp)lamp.far=k<.02?FARLAMP:17000+17000*(1+2.6*ease(.02,.35,k));
    if(giant.tech)giant.tech.uniforms.lamps.value=C.lamps[0](k);}
  function follow(height,dt){const to=at(height);set(k+cl(to-k,-FALL*dt,FALL*dt));return k;}

  // ==================== 3. the core's own shadow map: a true picture of what stands round it (the rims, the long stones, the stones that float), front half and back half side by side; so no light goes through rock ====================
  const WIDE=1024,map=new THREE.WebGLRenderTarget(WIDE*2,WIDE);map.depthTexture=new THREE.DepthTexture(WIDE*2,WIDE,THREE.UnsignedIntType);own.coreMap.value=map.depthTexture;
  const eyes=new THREE.Scene(),none=new THREE.Camera(),PARTS=giantWalk.PARTS;let walls=null,stones=null,shown=null;
  // Of his rock only the sides that look at the core, each half on its own.
  const parts=()=>{const g=giant.mesh.geometry,A=g.attributes,pos=A.position.array,nor=A.normal.array,inf=A.info.array,I=g.index.array,home=giant.uniforms.home.value,P=PARTS.indexOf('pelvis'),B=PARTS.indexOf('chest'),out=[[],[]];
    for(let i=0;i<I.length;i+=3){const a=I[i],j=inf[a*4];if(j!==P&&j!==B)continue;const x=pos[a*3],y=pos[a*3+1]+home[j].y-672,z=pos[a*3+2]+home[j].z,r=x*x+y*y+z*z;if(r>150*150||nor[a*3]*x+nor[a*3+1]*y+nor[a*3+2]*z>.12*sqrt(r))continue;const s=z/sqrt(r);if(s>-.13)out[0].push(a,I[i+1],I[i+2]);if(s<.13)out[1].push(a,I[i+1],I[i+2]);}
    const geo=new THREE.BufferGeometry();for(const n of ['position','normal','info'])geo.setAttribute(n,A[n]);geo.setIndex(new THREE.BufferAttribute(new Uint32Array([...out[0],...out[1]].length?Uint32Array.from(out[0].concat(out[1])):[0,0,0]),1));geo.addGroup(0,out[0].length,0);geo.addGroup(out[0].length,out[1].length,1);return geo;};
  const LENS=`uniform mat4 coreIn;varying float vZ;void lens(vec3 w,float back){vec3 q=(coreIn*vec4(w,1.)).xyz;float m=length(q);q/=m;float z=back>.5?-q.z:q.z;vZ=z;vec2 u=q.xy/(1.+max(z,-.5))*.93;gl_Position=vec4(u.x*.5+(back>.5?.5:-.5),u.y,m/${FAR}.*2.-1.,1.);if(z<-.4)gl_Position=vec4(0.,0.,3.,1.);}`,NOTHING='varying float vZ;void main(){if(vZ<-.12)discard;gl_FragColor=vec4(1.);}';
  function build(){
    if(!giant.core)return;const mats=[0,1].map(b=>new THREE.ShaderMaterial({uniforms:giant.uniforms,side:THREE.DoubleSide,vertexShader:LENS+`attribute vec4 info;uniform mat4 joints[${giant.uniforms.joints.value.length}],turned;void main(){lens((turned*joints[int(info.x+.5)]*vec4(position,1.)).xyz,${b}.);}`,fragmentShader:NOTHING}));
    for(const m of mats)m.uniforms={...giant.uniforms,coreIn:own.coreIn};walls=new THREE.Mesh(parts(),mats);walls.frustumCulled=false;walls.matrixAutoUpdate=false;eyes.add(walls);
    const c=giant.core.shade.material;stones=[0,1].map(b=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.ShaderMaterial({uniforms:{...c.uniforms,coreIn:own.coreIn},side:THREE.DoubleSide,vertexShader:LENS+`attribute vec2 info;uniform mat4 bits[${giant.core.bits.length}],whole;void main(){lens((whole*bits[int(info.x+.5)]*vec4(position,1.)).xyz,${b}.);}`,fragmentShader:NOTHING}));m.frustumCulled=false;eyes.add(m);return m;});}
  // Of the core only the stones that float: his machine itself lets the light out through its blades (slots in LIGHT).
  const stoneOnly={};function wear(){const g=giant.core.mesh.geometry;if(shown===g)return;shown=g;let o=stoneOnly[g.uuid];if(!o){o=new THREE.BufferGeometry();o.setAttribute('position',g.attributes.position);o.setAttribute('info',g.attributes.info);const f=g.attributes.info.array,I=g.index.array,l=[];for(let i=0;i<I.length;i+=3)if(f[I[i]*2+1]===0)l.push(I[i],I[i+1],I[i+2]);o.setIndex(new THREE.BufferAttribute(new Uint32Array(l.length?l:[0,0,0]),1));stoneOnly[g.uuid]=o;}for(const m of stones)m.geometry=o;}
  function shadow(always){if(!walls)build();if(!walls||api.skip||!always&&own.coreW.value.w<=0)return;wear();const was=renderer.getRenderTarget();renderer.setRenderTarget(map);renderer.clear();renderer.render(eyes,none);renderer.setRenderTarget(was);}

  // ==================== 4. the sky's own things: stars, the moon ====================
  const G={};if(scene){let s=907;const rnd=(a=0,b=1)=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
    // Every star is a point of its own at its own place in the sky, never smaller than the dots of the picture: it can neither flicker nor swim. Few bright ones, many faint; more of them along the galaxy's band.
    const N=15000,p=[],l=[],pole=new V3(...giantNight.POLE),v=new V3();for(let i=0;i<N;){v.set(rnd(-1,1),rnd(-.16,1),rnd(-1,1));const r=v.length();if(r>1||r<.05)continue;v.divideScalar(r);if(v.y<-.12)continue;const band=exp(-((v.dot(pole)/.20)**2));if(rnd()>.34+.66*band)continue;
      const b=.026*rnd()**-.80*(i<10?2:1),t=rnd();p.push(v.x,v.y,v.z);l.push(min(b,3.2),t<.60?rnd(0,.35):t<.85?rnd(.35,.6):rnd(.6,1));i++;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('look',new THREE.Float32BufferAttribute(l,2));
    G.stars=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,dots:{value:1},shine:{value:0}},depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,/* (not 'transparent': then they would come after his rock) */
      vertexShader:`attribute vec2 look;uniform float dots,shine;uniform vec3 moonAt;varying vec3 vC;void main(){vec3 d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*d*1000.,1.);
        float low=smoothstep(-.03,.30,d.y),b=look.x*shine*mix(.10,1.,low)*(1.-.55*smoothstep(.955,.9985,dot(d,moonAt)));b=max(0.,b-.05*(1.-shine));vec3 c=look.y<.5?mix(vec3(.72,.84,1.),vec3(1.,.98,.95),look.y*2.):mix(vec3(1.,.98,.95),vec3(1.,.74,.50),look.y*2.-1.);
        float r=(1.28+.95*min(1.5,sqrt(look.x)))*dots;gl_PointSize=r*4.;vC=c*b;if(b<=.002)gl_Position=vec4(0.,0.,3.,1.);}`,
      fragmentShader:'varying vec3 vC;void main(){vec2 u=(gl_PointCoord-.5)*2.;float r=dot(u,u);if(r>1.)discard;float a=exp(-r*7.)*(1.-r);vec3 c=vC*a*1.35;gl_FragColor=vec4(pow(1.-exp(-c*1.5),vec3(1./1.7)),1.);}'}));G.stars.frustumCulled=false;G.stars.renderOrder=-8;G.stars.visible=false;scene.add(G.stars);
    // The moon. The war has reached even it: one huge old blow with rings round it, like an eye that looks back at him; rays from a young crater; seas.
    const holes=[];for(let i=0;i<16;i++){const a=rnd(0,TAU),r=sqrt(rnd(.02,.86)),x=cos(a)*r,y=sin(a)*r;holes.push(`vec4(${[x,y,sqrt(max(.02,1-x*x-y*y)),rnd(.030,.105)*(i<3?1.4:1)].map(q=>q.toFixed(3))})`);}
    G.moon=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:`uniform vec3 moonAt;varying vec2 vU;void main(){vU=position.xy*1.06;vec3 r=normalize(cross(vec3(0.,1.,0.),moonAt)),u=cross(moonAt,r);gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(moonAt+(r*-vU.x+u*vU.y)*${Math.tan(MOON*D).toFixed(5)})*1e4,1.);}`,
      fragmentShader:'__GLSL__'+`varying vec2 vU;const vec4 HOLE[16]=vec4[16](${holes.join()});
      void main(){float r=length(vU),w=fwidth(r)*1.2;if(r>1.+w)discard;vec3 n=vec3(vU,sqrt(max(0.,1.-r*r))),e=n;
        // seas: dark, smooth; high land: pale, rough
        vec4 a=grain(n*3.1+vec3(7.,2.,4.)),b=grain(n*7.3+3.),c=grain(n*17.+9.),d=grain(n*41.);float sea=smoothstep(.47,.60,a.a*.62+b.a*.26+c.a*.12+.10*n.y-.05*n.x),tone=mix(1.,.30,sea)*(.80+.28*c.a+.20*d.a)*(.92+.2*b.a);vec3 dent=(b.xyz*.05+c.xyz*.10+d.xyz*.12)*(1.-.75*sea);
        // the great blow: three rings, the floor dark and smooth
        vec3 E=normalize(vec3(-.30,.24,.92));float q=length(n-E)*(1.+.10*(a.a-.5)+.06*(b.a-.5)),R=.17;vec3 out1=normalize(n-E*dot(n,E)+1e-5);for(int i=0;i<3;i++){float x=(q-R)/(.030+.014*float(i));dent-=out1*x*exp(-x*x)*(.62-.14*float(i));tone*=1.+.12*exp(-x*x);R+=.125+.02*float(i);}tone*=mix(.60,1.,smoothstep(.10,.17,q))*mix(.86,1.,smoothstep(.30,.42,q));
        for(int i=0;i<16;i++){vec4 h=HOLE[i];vec3 v=n-h.xyz;float l=length(v)/h.w;if(l>2.)continue;float x=(l-1.)/.26;dent-=v/max(length(v),1e-4)*(x*exp(-x*x)*.8-(l<1.?l*.30:0.));tone*=1.+.18*exp(-x*x)-.12*step(l,.8);}
        vec3 Y=normalize(vec3(.34,-.56,.76)),v=n-Y;float l=length(v),t=atan(dot(v,normalize(cross(Y,vec3(0.,1.,0.)))),v.y);tone+=.42*exp(-l*2.6)*smoothstep(.52,.80,grain(vec3(cos(t)*2.2,sin(t)*2.2,3.)).a*.8+grain(vec3(cos(t)*7.,sin(t)*7.,l)).a*.35)*smoothstep(.03,.07,l)+.45*smoothstep(.05,.035,l);
        vec3 N=normalize(n+dent),L=normalize(vec3(.60,.17,.78));float lit=pow(max(0.,dot(N,L)),.72)*smoothstep(-.02,.20,dot(e,L));
        vec3 back=nightHeaven(moonAt),col=back+moonCol*(1.02*tone*lit*vec3(1.,.985,.95)+.010);gl_FragColor=vec4(show(col),(1.-smoothstep(1.-w,1.+w*.3,r))*smoothstep(.40,.58,night));}`}));G.moon.frustumCulled=false;G.moon.renderOrder=-7;G.moon.visible=false;scene.add(G.moon);}

  // ==================== 5. light in the air: the red air round his core, with the shadows of rims and stones in it; the beam of his eye, with dust. Both are drawn last of all and know how far the rock behind is ====================
  if(over){const add={transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor},u={...U,deep:{value:null},screen:{value:new V2(1,1)},lens2:{value:new V2(1,2)},ahead:{value:new V3()}},
      HEAD='#define HIM\n__GLSL__'+`uniform sampler2D deep;uniform vec2 screen,lens2;uniform vec3 ahead;varying vec3 vW;float wall(vec3 d){float z=texture2D(deep,gl_FragCoord.xy/screen).r;z=lens2.x*lens2.y/(lens2.y-z*(lens2.y-lens2.x));return z/max(.05,dot(d,ahead));}`;
    G.air=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...add,uniforms:u,vertexShader:`uniform vec4 coreW,coreBeat;varying vec3 vW;void main(){vec4 v=viewMatrix*vec4(coreW.xyz,1.);float r=${(REACH*.92).toFixed(0)}.*coreBeat.w,l=length(v.xyz);
        if(l<r*1.6){gl_Position=vec4(position.xy,0.,1.);vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vW=cameraPosition+transpose(mat3(viewMatrix))*(q.xyz/q.w);}else{vec3 z=v.xyz/l,x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);v.xyz+=(x*position.x+y*position.y)*r*1.12;vW=cameraPosition+transpose(mat3(viewMatrix))*v.xyz;gl_Position=projectionMatrix*v;}}`,
      fragmentShader:HEAD+`void main(){vec3 d=normalize(vW-cameraPosition),o=coreW.xyz-cameraPosition;float K=coreBeat.w,t=dot(o,d),h=sqrt(max(0.,dot(o,o)-t*t))/K,R=${(REACH*.92).toFixed(0)}.;if(h>R)discard;float s=sqrt(R*R-h*h),end=wall(d)/K,t0=max(0.,t/K-s)-t/K,t1=min(end,t/K+s)-t/K;if(t1<=t0)discard;
        float H=sqrt(h*h+90.),a=atan(t0/H),b=atan(t1/H),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583)))),sum=0.;int N=int(clamp(ceil((b-a)*16.),2.,12.));/* (LIGHT: steps of one length: before near rock two are as fine as twelve are over the whole way; not longer: an eighth is seen as grain where the core shines through its gaps) */vec3 q0=(coreIn*vec4(cameraPosition+d*t,1.)).xyz,q1=mat3(coreIn)*d*K;
        for(int i=0;i<N;i++){float x=H*tan(mix(a,b,(float(i)+j)/float(N)));vec3 q=q0+q1*x;float m=length(q);sum+=coreOpen(q/m,m,m-1.5)*corePulse(m)*1.25*smoothstep(R,R*.35,m)*exp(-m/120.)*mix(.6,1.,coreSlots(q/m))*smoothstep(8.,26.,m);}
        vec3 dust=(cameraPosition+d*(t+clamp(0.,t0,t1)*K))/K;float g=grain(dust/34.+vec3(0.,-night*2.,0.)).a*.6+grain(dust/11.).a*.4;
        float v=sum/float(N)*(b-a)/H*coreW.w*(.35+1.3*g)*.95;vec3 c=v*mix(vec3(.92,.020,.007),vec3(1.,.12,.03),clamp(v*.45,0.,1.))*pow(1.-haze(coreW.xyz),.35);c=1.-exp(-c*1.5);gl_FragColor=vec4(pow(c,vec3(1./1.8))+grit(),1.);}`}));G.air.frustumCulled=false;G.air.renderOrder=2;G.air.visible=false;over.add(G.air);
    // (All over the picture, left at once where the beam is far: so it can also sweep right over your eyes.)
    G.beam=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({...add,uniforms:u,vertexShader:'varying vec3 vW;void main(){gl_Position=vec4(position.xy,0.,1.);vec4 q=inverse(projectionMatrix)*vec4(position.xy,1.,1.);vW=cameraPosition+transpose(mat3(viewMatrix))*(q.xyz/q.w);}',
      fragmentShader:HEAD+`void main(){vec3 d=normalize(vW-cameraPosition),w=cameraPosition-beamAt.xyz;const float M=${Math.tan(BEAM.open).toFixed(5)},L=${BEAM.long}.,k2=3.24;
        // From where to where the ray of your eye runs in the cone (1.8 times as wide as the beam: farther out it is dark).
        float b=dot(d,beamTo),e=dot(w,beamTo),R1=${BEAM.wide}.+M*e;vec3 P=w-beamTo*e,Q=d-beamTo*b;float f0=dot(Q,Q),a=f0-k2*M*M*b*b,h=dot(P,Q)-k2*R1*M*b,c=dot(P,P)-k2*R1*R1,D=h*h-a*c;if(D<0.)discard;D=sqrt(D);if(abs(a)<1e-7)a=1e-7;
        float x0=(-h-D)/a,x1=(-h+D)/a,lo=min(x0,x1),hi=max(x0,x1),t0=lo,t1=hi;if(a<0.){if(c<0.){t0=0.;t1=lo>0.?lo:1e6;}else{t0=hi;t1=1e6;}}
        if(abs(b)>1e-5){float s0=-e/b,s1=(L-e)/b;t0=max(t0,min(s0,s1));t1=min(t1,max(s0,s1));}t0=max(t0,0.);t1=min(t1,wall(d));if(t1<=t0)discard;
        float st=(t1-t0)/14.,sum=0.,near=0.,j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));for(int i=0;i<14;i++){float t=t0+(float(i)+j)*st,s=e+t*b,R=${BEAM.wide}.+s*M,r=length(P+Q*t)/R,v=exp(-r*r*2.6)*${(BEAM.wide*BEAM.wide).toFixed(1)}/(R*R)*exp(-s/8500.)*smoothstep(0.,260.,s)*smoothstep(L,L*.3,s);sum+=v;}near=clamp(-h/max(f0,1e-3),t0,t1);
        vec3 q=cameraPosition+d*near;float g=grain(q/1500.+vec3(night,0.,0.)).a*.45+grain(q/420.).a*.35+grain(q/120.).a*.2,v=sum*st*beamAt.w*(.35+1.3*g)*(.40+1.5*pow(max(0.,-b),5.)+.25*max(0.,b))*.0052;v*=1.-.7*haze(q);v/=1.+1.2*v;
        gl_FragColor=vec4(pow(1.-exp(-v*vec3(1.,.63,.27)*1.3),vec3(1./1.8))+grit(),1.);}`}));G.beam.frustumCulled=false;G.beam.renderOrder=3;G.beam.visible=false;over.add(G.beam);G.u=u;}
  if(over){G.glare=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,uniforms:{...U,deep:G.u.deep,toward:{value:new V3(0,0,1)},shine:{value:new V3()},wide:{value:new V2(30,1)}},
      vertexShader:`uniform sampler2D deep;uniform vec3 toward;uniform vec2 wide;varying vec2 vU;varying float vS;void main(){vec3 d=mat3(viewMatrix)*toward;vec4 c=projectionMatrix*vec4(d*1e4,1.);vS=0.;gl_Position=vec4(0.,0.,3.,1.);if(d.z>-.12)return;vec2 u=c.xy/c.w,k=vec2(projectionMatrix[0][0],projectionMatrix[1][1])*wide.y/-d.z;
        for(int i=0;i<16;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/16.);vec2 q=(u+vec2(cos(a),sin(a))*r*k)*.5+.5;vS+=max(abs(q.x-.5),abs(q.y-.5))>.5?1.:step(.99999,textureLod(deep,q,0.).r);}vS/=16.;if(vS<=0.)return;vU=position.xy;gl_Position=vec4(u+position.xy*vec2(projectionMatrix[0][0],projectionMatrix[1][1])*tan(wide.x*.0174533)/-d.z,0.,1.);}`,
      fragmentShader:'__GLSL__'+`uniform vec3 shine;uniform vec2 wide;varying vec2 vU;varying float vS;void main(){float r=length(vU);if(r>1.)discard;float g=r*wide.x,e=1.-r;vec3 c=shine*vS*(wide.x<30.?mix(.12,1.,smoothstep(${(MOON*.93).toFixed(2)},${(MOON*1.12).toFixed(2)},g)):1.)*(.55*exp(-g*.55)+.26*exp(-g*.17)+.08*exp(-g*.06))*e*e;gl_FragColor=vec4(pow(1.-exp(-c),vec3(1./1.8))+grit(),1.);}`}));G.glare.frustumCulled=false;G.glare.renderOrder=4;G.glare.visible=false;over.add(G.glare);}
  // (The pieces above need the shaders' light and air, which scene.js puts together after this: dress() gives it to them.)
  function dress(glsl){for(const n of ['moon','air','beam','glare'])if(G[n]){const m=G[n].material;m.fragmentShader=m.fragmentShader.replace('__GLSL__',()=>glsl);m.needsUpdate=true;}}

  // ==================== 6. once a picture, after he has moved and before anything is drawn ====================
  const m1=new M4(),v1=new V3(),v2=new V3(),fresh={left:2,target:null},now={k:0,sun:U.sun.value,sunCol:U.sunCol.value,skyCol:U.skyCol.value,ground:U.day.value,eye:1,core:own.coreW.value,lamps:[],beam:own.beamAt.value,beamTo:own.beamTo.value};
  const kind=(on,cam)=>{wear2(on);const was=renderer.getRenderTarget();renderer.setRenderTarget(fresh.target);for(const q of [scene,close])if(q)renderer.compile(q,cam);renderer.setRenderTarget(was);if(over)renderer.compile(over,cam);};
  // START (src/giant/fast.js): hold(true), after the first picture: all go on wearing the kind of the night, also by day (it looks the same), and the second picture makes none of the other kind: that is done bit by bit meanwhile. -> what all this is drawn into. hold(false): the other kind is there. one(m, on): one of them alone, for a moment.
  function hold(v){held=v;if(v){texts.clear();for(const m of mine())texts.set(m,m.fragmentShader);fresh.left=0;}wear2(k>0);return fresh.target;}
  function live(t,cam,h=1080){
    const on=k>0;if(!fresh.left&&[...texts].some(([m,t])=>m.fragmentShader!==t))fresh.left=2;   // (somebody has changed a shader: src/giant/look.js cuts him away near you)
    // The first two pictures make both kinds of shaders ready, also of what is hidden now: so nothing stops when night falls. (By day the first one is drawn with those of the night at k = 0: it looks the same.)
    const warm=fresh.left>0&&!api.ahead/* LIGHT: light.js has made them ahead, both kinds */,ready=on=>kind(on,cam);
    if(warm){if(fresh.left>1){if(on)ready(false);ready(true);}else{ready(on);texts.clear();for(const m of mine())texts.set(m,m.fragmentShader);}fresh.left--;}
    for(const n of ['stars','moon','air','beam','glare'])if(G[n])G[n].visible=warm||on;now.k=k;now.eye=own.eyeWide.value;if(!on&&!warm)return;
    const T0=t*giant.walk.slow,W=giantWalk,S=giant.group.matrixWorld,K=SIZE;
    if(giant.core){const c=giant.core.group;own.coreIn.value.copy(c.matrixWorld).invert();v1.setFromMatrixPosition(c.matrixWorld);own.coreW.value.set(v1.x,v1.y,v1.z,on&&c.visible?C.core[0](k)*CORE*giant.core.uniforms.coreAt.value.w:0);
      const u=(((T0-.10)/W.STEP)%1+1)%1;own.coreBeat.value.set(u,/[EF]/.test(giant.core.id)?1:0,TAU*T0/W.STRIDE/8,K);}   // (the step's phase; has it blades?; how far they have turned; metres in one of his units)
    // The nearest lamps to your eyes; the one that is just not among them any more has faded to nothing before that.
    const l=giant.tech?giant.tech.lights:[],near=[];for(const [p,q,c,s,r] of l){const j=giant.joints[p];if(!j)continue;v1.set(...q).applyMatrix4(j).applyMatrix4(S);near.push([max(0,v1.distanceTo(cam.position)-r*K*.6),v1.x,v1.y,v1.z,r*K,c,s]);}
    near.sort((a,b)=>a[0]-b[0]);const cut=near.length>NEAREST?near[NEAREST][0]:1e9,power=giant.tech?giant.tech.uniforms.lamps.value*7*(on?1:0):0;now.lamps.length=0;
    for(let i=0;i<NEAREST;i++){const e=near[i];if(!e){own.lampAt.value[i].set(0,-1e6,0,1);own.lampCol.value[i].set(0,0,0);continue;}const f=power*e[6]*(1-ease(cut*.72,cut*.98,e[0]));own.lampAt.value[i].set(e[1],e[2],e[3],e[4]);own.lampCol.value[i].set(e[5][0]*f,e[5][1]*f,e[5][2]*f);now.lamps.push({at:own.lampAt.value[i],colour:own.lampCol.value[i]});}
    // His great eye: where it is, where it looks.
    if(giant.head){const u=giant.head.mesh.material.uniforms,a=u.eyeAt.value[0],to=u.eyeTo.value[0];m1.multiplyMatrices(S,u.lay.value);v1.set(a.x,a.y,a.z);v2.copy(u.gaze.value).sub(v1).normalize();v1.applyMatrix4(m1);v2.transformDirection(m1);
      own.beamTo.value.copy(v2);own.beamAt.value.set(v1.x,v1.y,v1.z,on&&giant.head.mesh.visible?BEAM.k*to.w*ease(.50,.85,k):0);}
    if(G.stars){const s=G.stars.material.uniforms;/* (in a small picture smaller and fainter ones, or it snows) */s.dots.value=max(.6,h/1080);s.shine.value=C.stars[0](k)*min(1,.3+.7*h/1080);}
    if(G.u){G.u.lens2.value.set(cam.near,cam.far);G.u.ahead.value.set(0,0,-1).transformDirection(cam.matrixWorld);}
    if(G.glare){const u=G.glare.material.uniforms,s=ease(.02,.22,k)*(1-ease(.46,.56,k)),m=ease(.62,.95,k),low=ease(12,-1,C.sun[0](k));u.toward.value.copy(s>0?own.sunAt.value:own.moonAt.value);if(s>0){u.shine.value.set(1.25,.80-.38*low,.46-.36*low).multiplyScalar(s*1.5);u.wide.value.set(38,.021);}else{u.shine.value.copy(own.moonCol.value).multiplyScalar(m*.62);u.wide.value.set(20,.034);}G.glare.visible=warm||s+m>0;}
    if(G.air)G.air.visible=warm||own.coreW.value.w>0;if(G.beam)G.beam.visible=warm||own.beamAt.value.w>.004;
    // An eye gets used to what it looks at: the core, near and in full view, makes everything else darker.
    if(on&&giant.core){v1.set(own.coreW.value.x,own.coreW.value.y,own.coreW.value.z).sub(cam.position);const d=v1.length(),f=max(0,v1.normalize().dot(v2.set(0,0,-1).transformDirection(cam.matrixWorld))),glare=ease(.62,.98,f)*ease(2600,500,d)*own.coreW.value.w/CORE;own.eyeWide.value=C.eye[0](k)*(1-.30*glare);now.eye=own.eyeWide.value;}
    shadow(warm);
  }
  // Where the mountains hide the moon: drawn once at the start. paint, shader, TILE: scene.js's own.
  function land({paint,shader,ALL,TILE}){const t=new THREE.WebGLRenderTarget(1024,1024,{depthBuffer:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});const [x,y,z]=way(MOON_WAY,10.5),l=hypot(x,z);
    paint(t,shader({vertexShader:ALL,fragmentShader:`varying vec2 vU;float H(vec2 p){return texture2D(tallTex,p/${TILE}.).r;}void main(){vec2 p=(vU*.5+.5)*${TILE}.,s=vec2(${(x/l).toFixed(5)},${(z/l).toFixed(5)});float h=H(p),lit=1.;for(int i=1;i<=64;i++){float d=float(i)*(60.+float(i)*2.2);lit=min(lit,smoothstep(-.02,.05,(h+d*${(y/l).toFixed(5)}-H(p+s*d))/d));}gl_FragColor=vec4(lit,0.,0.,1.);}`}));own.moonMap.value=t.texture;}
  function lens(frame,w,h){fresh.target=frame;if(G.u){G.u.deep.value=frame.depthTexture;G.u.screen.value.set(w,h);}}
  const api={hold,one,mine,ahead:false,eyes(){if(!walls)build();if(walls)wear();return eyes;}/* LIGHT */,skip:false,mapTriangles:()=>walls?(walls.geometry.index.count+stones[0].geometry.index.count*2)/3:0,set,at,follow,day/* VET */,get k(){return k;},adopt:m=>{more.add(m);const on=dark;dark=null;wear2(on);},live,land,lens,dress,now,uniforms:own,things:G,HEIGHTS,moon:way(MOON_WAY,12)};
  set(0);return api;
};
giantNight.POLE=(()=>{const f=(a,h)=>{a*=Math.PI/180;h*=Math.PI/180;return [Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h)];},[a,b,c]=f(258,0),[d,e,g]=f(196,58),p=[b*g-c*e,c*d-a*g,a*e-b*d],l=Math.hypot(...p);return p.map(v=>v/l);})();   // square to the galaxy's band: it rises beside the moon and leans over him

// What the shaders are told. scene.js takes it in before the first material is made; nightAll: the same once more, by itself.
giantNight.uniforms=THREE=>{const {Vector2:V2,Vector3:V3,Vector4:V4,Matrix4:M4}=THREE,list=f=>Array.from({length:8},f),own={night:{value:0},eyeWide:{value:1},dim:{value:0},dawn:{value:0},day:{value:new V3(1,1,1)},sunAt:{value:new V3(0,1,0)},moonAt:{value:new V3(0,1,0)},moonCol:{value:new V3()},duskLine:{value:new V2(-1e5,1)},duskCol:{value:new V3()},
    skyTop:{value:new V3()},skyLow:{value:new V3()},skyGlow:{value:new V3()},skyMid:{value:new V3()},skyBelt:{value:new V4()},skyVeil:{value:new V3(1.02,.98,.94)},moonMap:{value:null},
    coreW:{value:new V4(0,0,0,0)},coreIn:{value:new M4()},coreBeat:{value:new V4(0,0,0,10)},coreMap:{value:null},lampAt:{value:list(()=>new V4(0,-1e6,0,1))},lampCol:{value:list(()=>new V3())},beamAt:{value:new V4(0,0,0,0)},beamTo:{value:new V3(0,0,1)}};
  return {...own,nightAll:own};};

// ==================== the light, as one piece of shader ====================
// LIGHT needs nothing but its own uniforms (giantNight().uniforms) and sun, sunCol, skyCol (vec3 uniforms of the world: sun or moon). By day all of it is 0 or 1.
//   nightCore(p,n,wrap)  what comes from his core: with the true shadows of the rims and of the stones that float, a pulse with each step that runs outward; wrap: 0 rock .. 1 leaves (how far light creeps round an edge)
//   nightLamps(p,n)      from the eight lamps nearest to your eyes, each as far as it reaches
//   nightBeam(p,n)       from his eye, when its beam passes over the place
//   nightDusk(n)         the glow over the edge of the land after the sun has gone
//   nightNear(p,n)       what an eye used to the dark still sees, most of all within some 100 m
//   nightRim(p,n,b)      a line of moonlight on one side of his outline, only from far away
//   nightKey(y)          the sun's or the moon's colour at this height (the plain loses the sun first)
//   nightGlow(p,n)       core, lamps and dusk together, soft: for leaves, vines, wood
//   giantLight(p,n,open,seen)  all of it: open: how much sky the place sees (0..1), seen: 1 where sun or moon reach it, 0 in shadow. The thing's own colour times this is what one sees; then show().
giantNight.K='\n#ifdef DAYLIGHT\nconst float night=0.;const vec3 day=vec3(1.);\n#else\nuniform float night;uniform vec3 day;\n#endif\n';
giantNight.LIGHT=giantNight.K+`uniform float dim,dawn,eyeWide;uniform vec3 sunAt,moonAt,moonCol,duskCol;uniform vec2 duskLine;
  uniform vec4 coreW,coreBeat,lampAt[8],beamAt;uniform mat4 coreIn;uniform highp sampler2D coreMap;uniform vec3 lampCol[8],beamTo;
  #ifdef attribute   // (in a vertex shader: no dots there; and leaves need fewer looks into the core's shadow map)
  #define DOT vec2(3.,7.)
  #define LOOKS 3
  #else
  #define DOT gl_FragCoord.xy
  #define LOOKS 10
  #endif
  vec3 nightKey(float y){if(night<=0.)return sunCol;return sunCol*smoothstep(0.,1.,(y-duskLine.x)/duskLine.y);}
  vec3 nightDusk(vec3 n){vec3 a=night<.68?sunAt:moonAt;return duskCol*(.35+.65*max(0.,dot(n,normalize(vec3(a.x,.12,a.z)))));}
  // One beat a step; m: how far away (his units): the light runs outward.
  float corePulse(float m){float u=fract(coreBeat.x-m*.00105);return .17+(u<.13?smoothstep(0.,.13,u):pow(max(0.,1.-(u-.13)/.87),2.2));}
  // Between the blades of his machine more light comes out than through them; e: which way from its middle.
  float coreSlots(vec3 e){float p=acos(min(1.,abs(e.y))),k=corePulse(0.)-.17,a=atan(e.x,e.z)-coreBeat.z*sign(e.y)-.75*(1.4137-p),u=abs(fract(a/.785398)-.5)*.785398*sin(p),w=.02+.11*k,q=(p-1.36)/.09;return mix(.95,.50+(.80*(1.-smoothstep(w,w+.13,u))*smoothstep(.25,.45,p)+.45*exp(-q*q))*(.35+.65*k),coreBeat.y);}
  // Does the core's light get so far that way? 1: yes.
  float coreOpen(vec3 e,float m,float far){float b=step(e.z,0.);vec2 u=e.xy/(1.+abs(e.z))*.93;float d=texture2D(coreMap,vec2((u.x*.5+.5+b)*.5,u.y*.5+.5)).r*360.;return smoothstep(-3.,1.5,d-far);}
  float coreSeen(vec3 q,vec3 n){float s=0.,m=length(q),t=fract(52.9829*fract(dot(DOT,vec2(.06711,.00583))))*6.2832,r=mix(.012,.036,smoothstep(40.,140.,m));vec3 e=q/m,x=normalize(cross(e,abs(e.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),y=cross(e,x);
    for(int i=0;i<LOOKS;i++){float R=sqrt((float(i)+.5)/float(LOOKS))*r,a=t+float(i)*2.39996;vec3 v=normalize(e+(x*cos(a)+y*sin(a))*R);s+=coreOpen(v,m,m-2.5-m*R*.8);}return s/float(LOOKS);}
  vec3 nightCore(vec3 p,vec3 n,float wrap){if(coreW.w<=0.)return vec3(0.);vec3 v=coreW.xyz-p;float K=coreBeat.w,m=length(v)/K;if(m>330.)return vec3(0.);float f=(dot(n,v)/(m*K)+wrap)/(1.+wrap);if(f<=0.)return vec3(0.);
    vec3 q=(coreIn*vec4(p+n*K*1.6,1.)).xyz;float s=coreSeen(q,n);if(s<=0.)return vec3(0.);float i=f*s*corePulse(m)*coreSlots(q/length(q))/(1.+m*m/1000.)*smoothstep(330.,180.,m)*coreW.w;return i*mix(vec3(1.,.040,.014),vec3(1.,.13,.035),smoothstep(1.2,5.,i));}
  vec3 nightLamps(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<8;i++){vec3 v=lampAt[i].xyz-p;float r=lampAt[i].w,d=length(v);if(d>=r)continue;float f=1.-d/r;s+=lampCol[i]*f*f/(1.+4.*d*d/(r*r))*(.22+.78*max(0.,dot(n,v)/d));}return s;}
  vec3 nightBeam(vec3 p,vec3 n){if(beamAt.w<=0.)return vec3(0.);vec3 v=p-beamAt.xyz;float s=dot(v,beamTo);if(s<40.||s>30000.)return vec3(0.);float R=115.+s*.03667,r=length(v-beamTo*s)/R;return vec3(1.,.62,.27)*beamAt.w*exp(-r*r*2.6)*max(0.,dot(n,-normalize(v)))*2.2*exp(-s/6000.);}
  // From far away: a thin line of moonlight along the side of him that is turned towards the moon, so that he can be read against the sky. n: his smooth surface, b: with its lumps.
  vec3 nightRim(vec3 p,vec3 n,vec3 b){vec3 v=cameraPosition-p;float r=length(v);v/=r;vec3 m=normalize(moonAt-v*dot(moonAt,v)+1e-4);float e=1.-max(0.,dot(n,v));return moonCol*(e*e*.8+.2*e)*smoothstep(-.05,.75,dot(mix(n,b,.55),m))*smoothstep(900.,5000.,r)*smoothstep(.25,-.45,dot(moonAt,v))*2.3;}
  // What an eye that has got used to the dark still sees close by: light thrown back by haze, clouds and rock, from everywhere, a little more from above. It lets a climber see the next hold and the next rest.
  vec3 nightNear(vec3 p,vec3 n){return (vec3(.060,.074,.105)+vec3(.190,.240,.335)*exp(-length(cameraPosition-p)/130.))*(.72+.28*n.y)*smoothstep(.40,.74,night);}
  vec3 nightGlow(vec3 p,vec3 n){return nightCore(p,n,.55)+nightLamps(p,n)+nightDusk(n)*.6+nightNear(p,n);}
  vec3 giantLight(vec3 p,vec3 n,float open,float seen){vec3 l=nightKey(p.y)*max(0.,dot(n,sun))*seen+mix(vec3(.17,.17,.10)*day,skyCol,n.y*.5+.5)*open;if(night>0.)l+=nightDusk(n)*open+nightCore(p,n,0.)+nightLamps(p,n)+nightBeam(p,n)+nightNear(p,n)*max(.6,open);return l;}
`;
// The sky, the air, the eye: for scene.js, after its grain().
giantNight.glsl=giantNight.LIGHT+`uniform vec3 skyTop,skyLow,skyGlow,skyMid,skyVeil;uniform vec4 skyBelt;uniform sampler2D moonMap;
  vec3 nightHeaven(vec3 d){float u=max(d.y,0.),m=max(dot(d,moonAt),0.),a=dot(d.xz/max(1e-4,length(d.xz)),normalize(sunAt.xz))*.5+.5,w=a*a,o=(1.-a)*(1.-a),x=(u-skyBelt.w)/(.035+.55*skyBelt.w);
    vec3 c=mix(skyLow,skyTop,pow(smoothstep(-.02,.72,u),.52));c=mix(c,skyMid,(.25+.75*w)*exp(-u*4.6)*.85*smoothstep(0.,.5,a+.25));c=mix(c,skyGlow,w*w*exp(-u*(9.+7.*(1.-w)))*.95);c+=skyBelt.rgb*o*exp(-x*x);
    if(sunAt.y>-.12){float s=max(dot(d,sunAt),0.);c+=skyGlow*(.22*pow(s,24.)+.35*pow(s,260.))*smoothstep(-.12,.05,sunAt.y);}
    return c+moonCol*(.018*pow(m,6.)+.050*pow(m,50.)+.20*pow(m,900.));}
  // The sun as it goes down, large and red; thin bright lines on the high clouds; the band of the galaxy.
  vec3 nightSky(vec3 c,vec3 d){if(night<.6){float r=acos(min(1.,dot(d,sunAt)))*57.2958,k=smoothstep(.02,.20,night)*(1.-smoothstep(.55,.6,night)),low=smoothstep(.22,-.02,d.y);
      c+=k*mix(vec3(1.,.82,.52),vec3(1.,.42,.10),low)*(14.*exp(-r*r*1.1)+1.5*exp(-r*1.05)+.34*exp(-r*.22)+.10*exp(-r*.075));}
    float g=dim*smoothstep(.0,.28,d.y);if(g>.02){vec3 P=vec3(${giantNight.POLE.map(v=>v.toFixed(5))});float y=dot(d,P);if(abs(y)<.5){vec4 q=grain(d*7.+2.),r=grain(d*17.+5.),t=grain(d*43.);float w=y+.10*(q.a-.5)+.05*(r.a-.5),f=q.a*.5+r.a*.32+t.a*.18,band=exp(-w*w/.030),core=exp(-w*w/.0075),rift=smoothstep(.40,.62,r.a*.5+q.a*.3+t.a*.2+.42*exp(-pow((w-.018)/.040,2.))-.20);
      c+=g*(vec3(.0120,.0135,.0200)*band*(.45+1.1*f)+vec3(.0230,.0195,.0190)*core*f*1.5)*(1.-.72*rift)*(1.-.6*smoothstep(.80,.99,dot(d,moonAt)));}}
    return c;}
  // Air by night: what lies far off sinks into the colour the sky has there.
  vec3 nightAir(vec3 d){vec3 a=nightHeaven(normalize(vec3(d.x,max(d.y,0.)*.6+.035,d.z)));return mix(a,skyLow*.8+a*.12,smoothstep(.02,-.42,d.y)*smoothstep(.1,.45,night)*.85);}   // (below you it lies in the shadow of the earth)
  float nightMountains(vec2 p,float lit){return night<.585?lit:texture2D(moonMap,p/65536.).r;}
  // The eye: it opens; in the dark it sees little colour but red; and half a step of grey here and there, or the sky would show rings.
  vec3 nightSeen(vec3 c){c*=eyeWide;float m=max(c.r,max(c.g,c.b)),l=dot(c,vec3(.17,.58,.25)),r=clamp((c.r-max(c.g,c.b))/max(m,1e-4)*1.7,0.,1.);return mix(c,l*vec3(.76,.97,1.36),dim*.80*(1.-smoothstep(.02,.34,m))*(1.-r));}
  vec3 grit(){vec3 h=fract(vec3(52.9829,47.317,61.113)*fract(dot(DOT,vec2(.06711056,.00583715))+vec3(0.,.31,.67)));return (h-.5)/255.;}
  // Moon and core on water: a path of cold sparks.
  vec3 nightGlint(vec3 r,vec3 p){float m=max(dot(r,moonAt),0.),g=grain(vec3(p.xz/37.,2.)).a*.6+grain(vec3(p.xz/11.,5.)).a*.4;return moonCol*(.07+(.10*pow(m,5.)+.9*pow(m,22.))*smoothstep(.30,.75,g)+2.2*pow(m,420.));}
`;
if(typeof module!=='undefined')module.exports={giantNight};
