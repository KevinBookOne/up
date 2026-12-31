'use strict';
// HOW THE MOTH LOOKS (foe-moth.js; its form: foe-moth-form.js, how it moves: foe-moth-moves.js, what the graphics card is told: foe-moth-light.js). Browser only.
// mothLook(scene, level, H, o): draws a herd: each one body, coat (the same skin again and again, each a little farther out), wings, its shadow on itself and on the rock; a wing that has come off and sinks like a leaf; the dust of its scales, on the rock, in the air, and in your eyes.
// Lit by his world where he is the great giant (giantLight), else by the small leg's own sun. o.hear(e, who): what is heard of it as it is drawn: 'beat', 'shiver', 'foot'.
// .view(camera, dt, on, clock), .on(e): foe-moth.js's events, .veil: the dust in your eyes (0..1).
const mothStuff=(()=>{
  const F=mothForm,G=mothGlsl;let map=null,shape=null,paint=null;
  // Soft lumps in a cube that goes on for ever: which way they rise, and how high.
  const noise=()=>{if(map)return map;const N=32,{hash}=F,H=new Float32Array(N*N*N),d=new Uint8Array(N*N*N*4),at=(x,y,z)=>H[((z+N)%N*N+(y+N)%N)*N+(x+N)%N],cell=(c,s)=>{const g=N/c,V=(i,j,k)=>hash((i+c)%c+s*31,(j+c)%c,(k+c)%c);return (x,y,z)=>{const i=x/g|0,j=y/g|0,k=z/g|0,e=t=>t*t*(3-2*t),u=e(x/g-i),v=e(y/g-j),w=e(z/g-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(V(i,j,k),V(i+1,j,k),u),m(V(i,j+1,k),V(i+1,j+1,k),u),v),m(m(V(i,j,k+1),V(i+1,j,k+1),u),m(V(i,j+1,k+1),V(i+1,j+1,k+1),u),v),w);};},a=cell(8,1),b=cell(16,2);
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++)H[i]=a(x,y,z)*.66+b(x,y,z)*.34;
    for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,i++){const q=[at(x+1,y,z)-at(x-1,y,z),at(x,y+1,z)-at(x,y-1,z),at(x,y,z+1)-at(x,y,z-1)];for(let j=0;j<3;j++)d[i*4+j]=Math.max(0,Math.min(255,127.5+q[j]*230));d[i*4+3]=H[i]*255;}
    map=new THREE.Data3DTexture(d,N,N,N);map.wrapS=map.wrapT=map.wrapR=THREE.RepeatWrapping;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.unpackAlignment=1;map.needsUpdate=true;return map;};
  // (Made once for all of them.)
  const forms=()=>{if(shape)return shape;const b=F.body(),w=F.wings(),C=[],put=(g,l)=>{for(const [k,a,n] of l)g.setAttribute(k,a instanceof THREE.BufferAttribute?a:new THREE.BufferAttribute(new Float32Array(a),n));return g;};for(let i=0;i<b.I.length;i+=3){const t=[b.I[i],b.I[i+1],b.I[i+2]];if(t.every(k=>b.Q[k*4+3]<.5)&&t.some(k=>b.H[k*4+3]>.004))C.push(...t);}
    const body=put(new THREE.BufferGeometry(),[['position',b.P,3],['normal',b.N,3],['bone',b.B,3],['q',b.Q,4],['hair',b.H,4]]);body.setIndex(new THREE.BufferAttribute(new Uint16Array(b.I),1));
    const coat=()=>{const g=put(new THREE.InstancedBufferGeometry(),Object.entries(body.attributes));g.setIndex(hairy);g.instanceCount=G.SHELLS;return g;},hairy=new THREE.BufferAttribute(new Uint16Array(C),1),wings=put(new THREE.BufferGeometry(),[['position',w.P,3],['normal',w.N,3],['w',w.W,4]]);wings.setIndex(new THREE.BufferAttribute(new Uint16Array(w.I),1));
    return shape={body,coat,wings};};
  const painted=()=>{if(paint)return paint;const load=s=>{const t=new THREE.Texture(),i=new Image();t.anisotropy=4;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;i.onload=()=>{t.image=i;t.needsUpdate=true;};i.src=s;return t;};return paint={A:load(mothPaint.A),B:load(mothPaint.B)};};
  return {noise,forms,painted};
})();

function mothLook(scene,level,H,o={}){
  const R=mothRules,F=mothForm,G=mothGlsl,{sin,cos,min,max,abs,exp,PI}=Math,{add,sub,mul,dot,cross,unit,mix,ease,len}=R,host=level.world&&level.world.cubes?{world:level.world.world,cubes:level.world.cubes}:null,M4=THREE.Matrix4,V3=THREE.Vector3,Y=[0,1,0],SUN=[.5013,.6016,-.6217],SHOW=150,ONE=new M4(),rnd=Math.random;
  const FRO=new M4(),X=new M4(),L=new M4(),inv=new M4(),v0=new V3(),sun=new V3(),mid=new V3(),noise=mothStuff.noise(),shape=mothStuff.forms(),paint=mothStuff.painted(),some=k=>[(rnd()-.5)*2*k,(rnd()-.5)*2*k,(rnd()-.5)*2*k];
  const ENV=host?G.HIM:G.LEG,U=host?host.cubes.U:{here:{value:ONE}},night=()=>host&&host.world.night?host.world.night.k:0;
  const stuff=(v,f,own,more={})=>{const q={side:THREE.DoubleSide,...more,uniforms:{here:U.here,...own},vertexShader:v,fragmentShader:f};if(!host)return new THREE.ShaderMaterial(q);Object.assign(q.uniforms,{eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat});const m=host.world.shader(q);m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;};
  const mesh=(g,m,name,order=0)=>{const q=new THREE.Mesh(g,m);q.frustumCulled=false;q.matrixAutoUpdate=false;q.renderOrder=order;q.visible=false;q.name=name;scene.add(q);return q;};
  const sunNow=()=>host?sun.copy(host.world.U.sun.value).transformDirection(inv.copy(U.here.value).invert()):sun.set(...SUN),sunAt=p=>{for(let t=.4,i=0;t<20&&i<40;i++){const f=H.F(...add(p,SUN,t));if(f<.04)return 0;t+=max(.15,min(f,2)*.8);}return 1;};

  // ---------- one of them ----------
  const MAP=768,WIDE=1.5,BIAS=new M4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  function make(c,i){
    const z=c.size,f=z===1?H.F:(x,y,w)=>H.F(x*z,y*z,w*z)/z,live=mothMoves({F:f,seed:i+3}),own={noiseMap:{value:noise},selfMap:{value:null},selfMat:{value:new M4()},time:{value:0},dusty:{value:.8},hurt:{value:0},thick:{value:G.SHELLS},layer:{value:0},blow:{value:new V3()},seen:{value:1},B:{value:null},W:{value:null},V:{value:null},paintA:{value:paint.A},paintB:{value:paint.B},holes:{value:Array.from({length:4},()=>new THREE.Vector4())},rag:{value:new THREE.Vector2()},only:{value:0}};
    const shade=new THREE.WebGLRenderTarget(MAP,MAP);shade.depthTexture=new THREE.DepthTexture(MAP,MAP,THREE.UnsignedIntType);own.selfMap.value=shade.depthTexture;
    const coat=shape.coat(),q={c,i,live,own,shade,coat,body:mesh(shape.body,stuff(G.VERT,G.FRAG(ENV),own),'moth'),fur:mesh(coat,stuff(G.VERT,G.FRAG(ENV),own,{defines:{COAT:1},side:THREE.FrontSide}),'moth coat',1),wings:mesh(shape.wings,stuff(G.WVERT,G.WFRAG(ENV),own),'moth wings')};
    // Its own shadow map, seen from the sun.
    const dark=q.dark=new THREE.Scene(),twin=(g,v,f)=>{const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:own,vertexShader:v,fragmentShader:f}));m.frustumCulled=false;m.matrixAutoUpdate=false;dark.add(m);return m;};q.twins=[twin(shape.body,G.SHADE,'void main(){gl_FragColor=vec4(1.);}'),twin(shape.wings,G.WSHADE,G.WDARK)];q.lamp=new THREE.OrthographicCamera(-WIDE*z,WIDE*z,WIDE*z,-WIDE*z,.1,12);
    q.fall=fall(own);q.steps=i*3;q.still=0;q.lit=0;q.sun=1;q.trail=0;
    // The wing that has come off: the same paint, its own place.
    const its={...own,W:{value:new Float32Array(64)},V:{value:new Float32Array(16)},only:{value:0}};q.leaf={t:-1,own:its,o:mesh(shape.wings,stuff(G.WVERT,G.WFRAG(ENV),its),'moth wing')};
    live.on=e=>{const at=e.at?mul(e.at,z):c.p;if(e.type==='beat')shed(q,e.k);if(e.type==='foot'&&q.near<16&&c.st!=='rests')step(at,e.n);if(o.hear)o.hear(e,c,at);};return q;
  }
  function shadow(q){
    sunNow();mid.setFromMatrixPosition(q.body.matrix);const l=q.lamp,r=game.renderer;l.position.copy(mid).addScaledVector(sun,5);l.up.set(0,1,0);if(abs(sun.y)>.95)l.up.set(1,0,0);l.lookAt(mid);l.updateMatrixWorld();l.matrixWorldInverse.copy(l.matrixWorld).invert();q.own.selfMat.value.copy(BIAS).multiply(l.projectionMatrix).multiply(l.matrixWorldInverse);for(const t of q.twins)t.matrix.copy(q.body.matrix);const was=r.getRenderTarget();r.setRenderTarget(q.shade);r.clear();r.render(q.dark,l);r.setRenderTarget(was);}
  // On the rock: a net laid on it where its shadow falls; each dot asks its shadow map. The farther off the softer.
  const N=25;
  function fall(own){
    const g=new THREE.BufferGeometry(),P=new THREE.BufferAttribute(new Float32Array(N*N*3),3),Q=new THREE.BufferAttribute(new Float32Array(N*N*3),3),W=new THREE.BufferAttribute(new Float32Array(N*N*3),3),I=[];for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const e=j*N+i;I.push(e,e+1,e+N+1,e,e+N+1,e+N);}g.setAttribute('position',P);g.setAttribute('normal',Q);g.setAttribute('w',W);g.setIndex(I);
    const m=stuff('attribute vec3 w;uniform mat4 here;varying vec3 vF,vW,vN,vU;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vU=w;gl_Position=projectionMatrix*viewMatrix*f;}',ENV+`varying vec3 vN,vU;uniform sampler2D selfMap;uniform mat4 selfMat;
      void main(){vec3 s=(selfMat*vec4(vF,1.)).xyz;float far=s.z*11.9-5.,a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,w=.0045+.0060*max(0.,far);for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*w,b=t+float(i)*2.39996;a+=step(texture2D(selfMap,s.xy+vec2(cos(b),sin(b))*r).r,s.z-.006);}a/=14.;float e=(1.-smoothstep(.80,.98,max(abs(vU.x),abs(vU.y))))*vU.z;vec3 n=normalize(vN);a*=e*(1.-DARK)*(a>.001?sunny(n):0.)*smoothstep(-.05,.25,dot(n,sun));if(a<.004)discard;gl_FragColor=vec4(mix(vec3(1.),vec3(.40,.45,.54),a),1.);}`,own,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:THREE.CustomBlending,blendSrc:THREE.ZeroFactor,blendDst:THREE.SrcColorFactor,blendEquation:THREE.AddEquation});
    return {P,Q,W,m,D:new Float32Array(N*N),o:mesh(g,m,'moth shadow',1),on:false};}
  function lay(q,s){
    const n=q.fall,c=q.c.p,z=q.c.size,ray=mul(s,-1),d0=H.rock(add(c,s,.2),ray,14);n.on=d0<14;if(!n.on)return;const a=unit(cross(s,abs(s[1])>.95?[1,0,0]:Y)),b=cross(a,s),o=add(c,s,1.5),D=n.D,w=1.5*z,at0=(i,j)=>add(add(o,a,(i/(N-1)*2-1)*w),b,(j/(N-1)*2-1)*w);
    for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2)D[j*N+i]=min(1e6,H.rock(at0(i,j),ray,18));for(let j=0;j<N;j+=2)for(let i=1;i<N;i+=2)D[j*N+i]=(D[j*N+i-1]+D[j*N+i+1])/2;for(let j=1;j<N;j+=2)for(let i=0;i<N;i++)D[j*N+i]=(D[(j-1)*N+i]+D[(j+1)*N+i])/2;
    const A=n.P.array;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,d=D[k],ok=d<18;n.P.setXYZ(k,...add(at0(i,j),ray,(ok?d:9)-.03));n.W.setXYZ(k,i/(N-1)*2-1,j/(N-1)*2-1,ok?1:0);}
    const at=(i,j)=>{const k=(max(0,min(N-1,j))*N+max(0,min(N-1,i)))*3;return [A[k],A[k+1],A[k+2]];};for(let j=0;j<N;j++)for(let i=0;i<N;i++){let g=unit(cross(sub(at(i+1,j),at(i-1,j)),sub(at(i,j+1),at(i,j-1))));if(dot(g,ray)>0)g=mul(g,-1);n.Q.setXYZ(j*N+i,...g);}n.P.needsUpdate=n.Q.needsUpdate=n.W.needsUpdate=true;}

  // ---------- its dust ----------
  // {p, v, r, grow, a, life, g: weight, drag, c, kind: 0 a cloud, 1 a crumb, 2 a scale that turns and catches the light}
  const MOST=460,bits=[],puff=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const [a,b,c]=[0,1,2].map(()=>new THREE.InstancedBufferAttribute(new Float32Array(MOST*4),4));g.setAttribute('a',a);g.setAttribute('b',b);g.setAttribute('c',c);g.instanceCount=0;
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{noiseMap:{value:noise},day:{value:new V3(1,1,1)}},
      vertexShader:'attribute vec4 a,b,c;varying vec2 q;varying vec4 k,l;void main(){q=position.xy;k=b;l=c;vec4 e=modelViewMatrix*vec4(a.xyz,1.);float w=b.y*6.+b.z*(c.w>1.5?3.+mod(b.y*7.,5.):.4),s=sin(w),d=cos(w);vec2 p=position.xy;if(c.w>1.5){p.y*=.25+.75*abs(sin(b.z*(5.+mod(b.y*3.,6.))+b.y*9.));k.x*=smoothstep(.45,1.5,length(e.xyz));}else if(c.w<.5)k.x*=smoothstep(.35,2.2,length(e.xyz));/* (thin before the eye) */e.xy+=mat2(d,s,-s,d)*p*a.w;gl_Position=projectionMatrix*e;}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform vec3 day;varying vec2 q;varying vec4 k,l;void main(){float r=length(q);if(r>1.)discard;
        if(l.a>1.5){float t=abs(sin(k.z*(5.+mod(k.y*3.,6.))+k.y*9.));gl_FragColor=vec4(l.rgb*day*(.50+.85*pow(t,8.)),k.x*(1.-smoothstep(.75,1.,r)));return;}
        if(l.a>.5){if(r>.72+.25*sin(atan(q.y,q.x)*3.+k.y*9.))discard;gl_FragColor=vec4(l.rgb*day*(.75+.35*q.y),k.x);return;}
        float n=texture(noiseMap,vec3(q*.16+k.y*3.7,k.y+k.z*.05)).a*.6+texture(noiseMap,vec3(q*.42+k.y*1.7,k.y*2.+k.z*.08)).a*.4,a=(1.-smoothstep(.15,.95,r+(n-.5)*1.7))*k.x;if(a<.008)discard;gl_FragColor=vec4(l.rgb*day*(.82+.26*q.y+.3*(n-.5)),a);}`});
    return {o:mesh(g,m,'moth dust',5),g,m,a,b,c};})();
  const bit=q=>{if(bits.length>=MOST-4)bits.shift();bits.push({v:[0,0,0],r:.2,grow:0,a:.5,life:1,t:0,c:[.60,.52,.41],g:0,drag:2,kind:0,s:rnd()*9,...q});};
  const scale=(p,v,life=1.6)=>bit({p,v,r:.007+.011*rnd()*rnd(),a:.95,life:life*(.6+.8*rnd()),g:.9,drag:2.6,kind:2,c:rnd()<.6?[.62,.54,.42]:[.78,.70,.56]}),cloud=(p,v,r,a,life,more)=>bit({p,v,r,grow:r*5,a,life,drag:2.8,g:.25,...more});
  // Out of the whole of it: k: how much; d: the way it goes.
  function dust(c,k,d=[0,0,0],fast=1,thick=.17){const x=cross(c.f,c.u),z=c.size,on=()=>add(add(c.p,x,(rnd()-.5)*1.3*z),c.f,(rnd()-.55)*.8*z);for(let i=0;i<9*k;i++)cloud(on(),add(mul(d,fast*(.2+.6*rnd())),some(.7)),.10+.12*rnd(),thick,.8+.9*rnd());for(let i=0;i<46*k;i++)scale(on(),add(mul(d,fast*rnd()),some(1.5)));}
  // Each beat of its wings throws a little off.
  function shed(q,k){if(q.near>45)return;const c=q.c,x=cross(c.f,c.u),n=c.st==='beats'?9:c.st==='catches'?6:2;for(let i=0;i<n;i++)scale(add(add(c.p,x,(rnd()-.5)*1.5),c.u,-.1),add(add(mul(c.u,-.9-rnd()),c.v,.35),some(.5)),1.8);if(n>2||rnd()<.35)cloud(add(c.p,x,(rnd()-.5)*1.2),add(mul(c.u,-1.1),c.v,.3),.09,.10,1.1);}
  const step=(p,n)=>{for(let i=0;i<2;i++)bit({p:p.slice(),v:add(mul(n,.5+.6*rnd()),some(.6)),r:.008+.010*rnd(),a:1,life:.9,g:11,drag:.3,kind:1,c:[.40,.33,.25]});if(rnd()<.6)cloud(p.slice(),add(mul(n,.3),[0,-.2,0]),.035,.18,.6);};
  function strew(p,n,k){for(let i=0;i<9*k;i++)cloud(add(p,some(.25)),add(mul(n,.6+1.4*rnd()),some(1.4)),.13+.13*rnd(),.24,.9+.8*rnd());for(let i=0;i<14*k;i++)bit({p:add(p,some(.25)),v:add(mul(n,1+2.4*rnd()),some(1.8)),r:.012+.030*rnd()*rnd(),a:1,life:1.4,g:15,drag:.2,kind:1,c:rnd()<.5?[.44,.37,.28]:[.32,.27,.21]});}
  function on(e){
    const c=e.c,q=all.find(q=>q.c===c);
    if(e.type==='wakes')for(let i=0;i<10;i++)cloud(add(c.p,some(.35)),add(mul(c.u,.3+.5*rnd()),[0,-.2,0]),.07,.20,1.1,{wait:.4+.5*rnd()});
    else if(e.type==='lifts')dust(c,.8,c.u,1.6);
    else if(e.type==='signs')dust(c,.35);
    else if(e.type==='struck'){/* a blow of dust and scales out of it, both ways: along the shot, and back to you */const d=e.d;for(let i=0;i<12;i++)cloud(add(e.at,some(.10)),add(mul(d,(rnd()<.35?-1.6:3.4)*rnd()),some(1.6)),.07+.08*rnd(),.24,.5+.6*rnd());for(let i=0;i<70;i++)scale(add(e.at,some(.12)),add(mul(d,(rnd()<.3?-2:5.5)*rnd()),some(2.2)),1.9);for(let i=0;i<9;i++)bit({p:e.at.slice(),v:add(mul(d,2.5*rnd()),some(1.6)),r:.011+.010*rnd(),a:.9,life:1.1,g:4,drag:2,kind:1,c:[.23,.18,.13]});}
    else if(e.type==='thrown')dust(c,.9,e.way,2.2,.09);/* (it stays behind: one has to see it tumble) */
    else if(e.type==='torn'){dust(c,1,e.way,3);if(q)tear(q,e.side,e.way);}
    else if(e.type==='dies')dust(c,1.2,e.way||Y,3);
    else if(e.type==='thuds')strew(e.at,e.n,e.k);
    else if(e.type==='grips')strew(e.at,c.u,.4);
    else if(e.type==='slaps')strew(e.on,e.n,.5);
    else if(e.type==='lands')cloud(c.p.slice(),mul(c.u,.4),.2,.2,1);
    else if(e.type==='hit'){veil.k=1;veil.t=0;dust(c,1,e.D,1.5);}
    else if(e.type==='clang'){for(let i=0;i<8;i++)scale(e.at.slice(),add(mul(e.n,1+2*rnd()),some(1.2)));for(let i=0;i<3;i++)cloud(e.at.slice(),mul(e.n,.8),.06,.25,.6);}
  }

  // ---------- a wing that has come off ----------
  // It sinks like a leaf: it slides on its flat side, turns up, slides back, and goes round itself.
  function tear(q,side,way){const l=q.leaf,c=q.c,p=q.live.pose();l.own.W.value.set(p.W);l.own.V.value.set(p.bend);l.own.only.value=side;const x=cross(c.f,c.u);Object.assign(l,{t:0,side,x,f:c.f.slice(),u:c.u.slice(),mid:[.52*side,-.10,.10],p:add(add(c.p,x,.52*side*c.size),c.u,.10),v:add(add(mul(way,3.2),x,side*1.6),Y,1.2),w:add(add(mul(way,4),Y,side*6),some(2)),lies:false});}
  function sink(q,dt){
    const l=q.leaf;if(l.t<0)return;l.t+=dt;if(l.t>14){l.t=-1;return;}
    for(let k=0;k<2&&!l.lies;k++){const h=dt/2,n=l.u,s=dot(l.v,n),flat=add(l.v,n,-s);l.v=add(l.v,[0,-9.8*h,0]);l.v=sub(l.v,mul(n,s*min(1,h*(1.5+2.2*abs(s)))));l.v=sub(l.v,mul(flat,min(1,h*.9)));
      // (The air under its leading side lifts that side.)
      l.w=add(mul(l.w,exp(-h*1.7)),cross(n,flat),-s*1.5*h);l.w=add(l.w,l.f,sin(l.t*2.7)*3.0*h);const a=len(l.w);if(a>1e-3)for(const g of ['x','f','u'])l[g]=R.around(l[g],mul(l.w,1/a),min(a,9)*h);l.p=add(l.p,l.v,h);
      const f=H.F(...l.p);if(f<.10){const g=H.slope(l.p,.2);l.p=add(l.p,g,.10-f);const i=dot(l.v,g);if(i<0)l.v=add(mul(sub(l.v,mul(g,i)),.6),g,-i*.15);l.w=mul(l.w,.8);if(g[1]>.75&&len(l.v)<1.2)l.lies=true;}}
    const z=q.c.size*min(1,(14-l.t)*2),a=sub(sub(sub(l.p,mul(l.x,l.mid[0]*z)),mul(l.f,l.mid[1]*z)),mul(l.u,l.mid[2]*z));l.o.matrix.set(l.x[0]*z,l.f[0]*z,l.u[0]*z,a[0],l.x[1]*z,l.f[1]*z,l.u[1]*z,a[1],l.x[2]*z,l.f[2]*z,l.u[2]*z,a[2],0,0,0,1).premultiply(FRO);
    for(let g=0;g<4;g++)l.own.V.value[g*4]=(.25+.10*sin(l.t*7+g))*(dot(l.v,l.u)>0?-1:1)*min(1,len(l.v)*.4);}

  // ---------- the dust in your eyes ----------
  const veil={k:0,t:9,o:null,m:null};
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);
    veil.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:{noiseMap:{value:noise},k:{value:0},t:{value:0},wide:{value:1.7},day:{value:1}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`precision highp sampler3D;uniform sampler3D noiseMap;uniform float k,t,wide,day;varying vec2 q;float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        void main(){vec2 p=vec2(q.x*wide,q.y);float a=texture(noiseMap,vec3(p*.13+vec2(t*.05,-t*.03),.3+t*.03)).a*.6+texture(noiseMap,vec3(p*.37-vec2(t*.06,t*.05),.7)).a*.4,r=length(p),c=smoothstep(1.02-k*1.05,1.32-k*.75,a+.16*r)*min(1.,k*1.25)*.90;
          // Scales that stick to the eye, out of its reach: soft, large; and fine grit.
          float g=0.;for(int i=0;i<2;i++){float s=i==0?7.:17.;vec2 u=p*s+float(i)*9.,b=floor(u),f=fract(u)-.5-.30*(vec2(h2(b),h2(b+3.))-.5)*2.;float w=h2(b+7.)*6.28,e=length(vec2(cos(w)*f.x+sin(w)*f.y,(cos(w)*f.y-sin(w)*f.x)*1.9));g=max(g,step(1.-k*(i==0?.30:.42),h2(b+11.))*smoothstep(.24,.10,e)*(i==0?.55:.7));}
          float al=max(c,g*smoothstep(0.,.25,k));if(al<.004)discard;gl_FragColor=vec4(mix(vec3(.50,.43,.33),vec3(.66,.58,.46),a)*mix(1.,.74,g)*day,al);}`});
    veil.o=mesh(g,veil.m,'moth dust in your eyes',900);}

  const all=H.list.map(make);
  // ---------- each picture ----------
  function show(q,dt,far){
    const c=q.c,z=c.size,own=q.own,live=q.live;own.time.value+=dt;
    // (Its own metres are the rock's, by its size.)
    const k=1/z,s=z===1?c:Object.assign(Object.create(c),{p:mul(c.p,k),v:mul(c.v,k),look:c.look&&mul(c.look,k)});for(let l=min(.1,dt);l>1e-5;l-=1/60)live.step(min(l,1/60),s);const p=live.pose(),m=live.M;L.set(m[0][0]*z,m[1][0]*z,m[2][0]*z,m[3][0]*z,m[0][1]*z,m[1][1]*z,m[2][1]*z,m[3][1]*z,m[0][2]*z,m[1][2]*z,m[2][2]*z,m[3][2]*z,0,0,0,1);q.body.matrix.multiplyMatrices(FRO,L);q.wings.matrix.copy(q.body.matrix);q.fur.matrix.copy(q.body.matrix);
    own.B.value=p.B;own.W.value=p.W;own.V.value=p.bend;own.rag.value.set(...c.torn);own.only.value=2*c.lost;own.hurt.value+=((R.BODY-c.body)/R.BODY-own.hurt.value)*min(1,dt*6);own.dusty.value=.85-.12*(R.BODY-c.body)-.10*c.wing;c.holes.forEach((h,i)=>own.holes.value[i].set(...h));for(let i=c.holes.length;i<4;i++)own.holes.value[i].w=0;
    // (The air lays its hair back.)
    {const w=mul(c.v,-.085),l=len(w),b=l>1.1?mul(w,1.1/l):w,x=cross(c.f,c.u),t=own.time.value,u=own.blow.value,j=.05+.10*min(1,l);v0.set(dot(b,x)+j*sin(t*5.1),dot(b,c.f)-.10+j*sin(t*6.7+1),dot(b,c.u)+j*sin(t*7.9+2));u.lerp(v0,min(1,dt*9));}
    const layers=far>42?0:far>24?4:far>13?7:far>6?11:G.SHELLS;q.body.visible=q.wings.visible=true;q.fur.visible=layers>0;q.coat.instanceCount=max(1,layers);own.thick.value=max(1,layers);
    const calm=c.st==='rests'&&c.t>.8;q.still=calm?q.still+1:0;const every=calm?(q.still<3?1:far<30?90:900):far<45?1:4;if(q.steps%every===0)shadow(q);
    if(calm?q.still===2||q.steps%every===0&&far<30:far<45&&q.steps%3===0){sunNow();lay(q,v0.copy(sun).transformDirection(inv.copy(FRO).invert()).toArray());}q.fall.o.visible=q.fall.on&&far<70;q.fall.o.matrix.copy(FRO);
    if(!host){if((q.lit-=dt)<=0){q.lit=calm?1:.12;q.sun=sunAt(add(c.p,c.u,.25));}own.seen.value+=(q.sun-own.seen.value)*min(1,dt*7);}q.steps++;
  }
  function view(camera,dt,on,clock){
    const wait=!!(level.body&&level.body.S.wait),E=camera.position,dark=night();FRO.fromArray(H.fro);
    for(const q of all){
      const c=q.c,there=on&&c.st!=='off';q.near=there?v0.set(...c.p).applyMatrix4(FRO).distanceTo(E):999;
      if(wait){/* (all of it is made ready behind the curtain, too small to be seen) */const p=q.live.step(.016,{st:'flies',t:0,p:[0,0,0],v:[0,0,0],a:[0,0,0],f:[0,1,0],u:[0,0,1],eta:9,torn:[0,0]}).pose();Object.assign(q.own.B,{value:p.B});q.own.W.value=p.W;q.own.V.value=p.bend;X.makeScale(1e-4,1e-4,1e-4);for(const o of [q.body,q.fur,q.wings,q.fall.o,q.leaf.o]){o.visible=true;o.matrix.copy(X);}if(q.steps++<2)shadow(q);q.live.reset();continue;}
      if(there&&q.near<SHOW)show(q,dt,q.near);else{q.body.visible=q.fur.visible=q.wings.visible=q.fall.o.visible=false;q.still=0;}
      sink(q,dt);q.leaf.o.visible=on&&q.leaf.t>=0;
    }
    // Its dust. (A flat cloud that touches its body would cut it with a hard line: it is thin there.)
    let n=0;const O=H.list[0].spot.at.map(Math.round);for(let i=0;i<bits.length;){const q=bits[i];if(q.wait>0){q.wait-=dt;i++;continue;}q.t+=dt;if(q.t>q.life){bits.splice(i,1);continue;}const k=exp(-q.drag*dt);for(let j=0;j<3;j++){q.v[j]*=k;q.p[j]+=q.v[j]*dt;}q.v[1]-=q.g*dt;if(q.kind===2)q.p[0]+=.25*dt*sin(q.t*5+q.s*7);q.r+=q.grow*dt*exp(-q.t*1.5);const u=q.t/q.life;
      if(on&&n<MOST){puff.a.setXYZW(n,q.p[0]-O[0],q.p[1]-O[1],q.p[2]-O[2],q.r);puff.b.setXYZW(n,q.a*(q.kind?min(1,(1-u)*4):(1-u)*min(1,q.t*14)),q.s,q.t,0);puff.c.setXYZW(n,q.c[0],q.c[1],q.c[2],q.kind);n++;}i++;}
    if(wait&&!n){puff.a.setXYZW(0,0,0,0,1e-4);puff.b.setXYZW(0,.01,0,0,0);n=1;}puff.g.instanceCount=n;puff.o.visible=n>0;puff.a.needsUpdate=puff.b.needsUpdate=puff.c.needsUpdate=true;puff.o.matrix.copy(FRO).multiply(X.makeTranslation(...O));const d=1-.80*dark;puff.m.uniforms.day.value.set(d,d*(1-.05*dark),d*(1+.10*dark));
    // The veil: thick at first, wiped off by your lids within two seconds.
    veil.t+=dt;veil.k=wait?.001:veil.t<2.4?exp(-veil.t*1.35)*ease(2.4,1.5,veil.t)*ease(-.05,.05,veil.t):0;veil.o.visible=veil.k>.004||wait;const u=veil.m.uniforms;u.k.value=veil.k;u.t.value=clock%60;u.wide.value=camera.aspect||1.7;u.day.value=1-.72*dark;
  }
  return {view,on,all,bits,veil};
}
if(typeof module!=='undefined')module.exports={mothStuff,mothLook};
