'use strict';
// HOW THE POLISHED IRON LOOKS (bounce.js; browser only but for ironForm). Forms and rough iron: old-kit.js.
// ironForm(b): one shield in part metres round the middle of its face: rim, rivets, the cross of straps behind it, its pin, arm, strut and foot in the rock; a rough one has a beaten, rusty face instead of the bright one.
// ironLook(scene, level, b): all of one: put(matrix or null, b, clock); its bright face is a mirror (ironMirrors), rubbed round and round: so the light stands on it as two bright wedges, as on every turned thing of bare metal; etched thin along the rim.
// ironMirrors(level, {shields, light, hidden}): what is seen in them: the same world once more, from behind the shield, through its disc as through a window: that is just what a mirror shows, and just where a bullet from your eye goes.
// ironLight(scene): the light that shows the way (star, beam, spot), the streak of the bullet, its sparks: one drawing for all.
const ironForm=(()=>{
  const BONE={arm:0,disc:1,count:2};
  return Object.assign(function(b){
    const K=oldKit,{S,TAU,add,mul,sub,unit,cross,hash,bag,rod,beam,dome,box,turned,iron}=K,{sin,cos,PI,min,max,hypot}=Math,g=bag(),R=b.R,Z=[0,0,1],seed=1+(b.i|0)*7+Math.round(R*10),on=(bone,f)=>{g.bone=bone;f();g.bone=0;};
    const rust=b.bright?.50:.80;
    on(BONE.disc,()=>{
      // The rim: a heavy ring, riveted; the bright face lies in it as in a frame.
      const e=b.bright?.86:.88;
      turned(g,[0,0,0],Z,[[e*R,.018,1],[e*R+.006,.052],[e*R+.022,.066],[.955*R,.070],[R-.012,.052],[R,.030,1],[R,-.055,1],[R-.02,-.085],[.90*R,-.092,1],[.88*R,-.055],[.42*R,-.105],[.30,-.120,1],[.27,-.185],[.13,-.200,1],[.11,-.255],[0,-.26,1]],64,S.IRON,iron(.42,rust),{wob:b.bright?.012:.035,seed});
      const n=Math.max(12,Math.round(R*20));for(let k=0;k<n;k++){const a=(k+.5)/n*TAU,c=[cos(a)*.93*R,sin(a)*.93*R,.066];if(!b.bright&&hash(k,seed,2)<.16)continue;dome(g,c,Z,.026,.022,S.DARK,iron(.5,.40),8);}
      // Behind: a cross of straps.
      for(const a of [PI/4,-PI/4]){const d=[cos(a),sin(a),0];for(const s of [-1,1]){beam(g,add(mul(d,.92*R*s),Z,-.10),add(mul(d,.12*s),Z,-.19),.085,.022,Z,S.IRON,iron(.35,.65),{seed:seed+3});dome(g,add(mul(d,.90*R*s),Z,-.115),[0,0,-1],.026,.02,S.DARK,iron(.4,.6),7);}}
      if(!b.bright){// Its face: beaten out from behind, eaten by rust, cracked and patched.
        const rows=9,cols=44,id=[];const h=(x,y)=>.050*(1-(x*x+y*y)/(R*R))-.030*Math.exp(-((x-.30*R)**2+(y-.22*R)**2)/(.05*R))-.026*Math.exp(-((x+.42*R)**2+(y+.30*R)**2)/(.035*R))+.030*(K.noise(x*5+3,y*5,seed)-.5)+.014*(K.noise(x*13+3,y*13,seed+1)-.5);
        for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){const r=j/rows*.885*R,a=k/cols*TAU,x=cos(a)*r,y=sin(a)*r,q=.02,nx=-(h(x+q,y)-h(x-q,y))/(2*q),ny=-(h(x,y+q)-h(x,y-q))/(2*q);id.push(K.v(g,[x,y,.016+h(x,y)],unit([nx,ny,1]),[x,y,.25+.3*K.noise(x*5,y*5,seed+3),S.IRON],[.42,.80+.2*K.noise(x*4,y*4,seed),.70+.28*K.noise(x*2.6+4,y*2.6,seed),.30]));}
        for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){const o=j*(cols+1)+k,q=o+cols+1;K.f(g,id[o],id[q],id[o+1]);K.f(g,id[o+1],id[q],id[q+1]);}
        // (a patch, nailed on; a boss in the middle)
        turned(g,[0,0,.050],Z,[[.19,0,1],[.185,.02],[.10,.055],[0,.070]],20,S.IRON,iron(.35,.75),{wob:.05,seed});
        const c=[-.40*R,.30*R,.045];beam(g,add(c,[-.17,-.07,0]),add(c,[.17,.08,.004]),.22,.018,Z,S.IRON,iron(.55,.75),{seed:5});for(const [x,y] of [[-.14,-.13],[.12,-.02],[-.10,.05],[.15,.14]])dome(g,add(c,[x,y,.012]),Z,.018,.014,S.DARK,iron(.4,.5),6);}
    });
    on(BONE.arm,()=>{
      const E=sub(b.end,b.C),N=b.N,F=sub(b.foot,b.C),D=b.rest.Z,up=[0,1,0],side=unit(cross(up,N));
      // The arm out of the rock, square, its end beaten round to an eye; the neck to the disc, with a pin through it.
      beam(g,add(F,N,-.5),add(E,N,.10),.095,.135,up,S.IRON,iron(.38,.62),{seed});
      rod(g,[E,add(E,D,.16)],.052,10,S.DARK,iron(.4,.5));turned(g,add(E,up,-.105),up,[[.052,0,1],[.092,.012],[.092,.198],[.052,.21,1]],14,S.IRON,iron(.42,.55),{wob:.03,seed:seed+1});dome(g,add(E,up,.105),up,.045,.04,S.DARK,iron(.5,.4),9);dome(g,add(E,up,-.105),[0,-1,0],.045,.035,S.DARK,iron(.5,.4),9);
      if(b.strut){const [a,c]=b.strut.map(q=>sub(q,b.C)),d=unit(sub(c,a));beam(g,a,add(c,d,.35),.07,.085,unit(cross(side,d)),S.IRON,iron(.36,.66),{seed:seed+2});dome(g,add(a,up,.075),up,.035,.03,S.DARK,iron(.4,.5),7);}
      // Its foot: an iron plate with four bolts, the rock burst a little round it.
      const x=side,plate=.30;box(g,add(F,N,.02),x,up,N,plate,plate*1.35,.07,S.IRON,iron(.40,.72),{chip:.06,seed:seed+4});for(const s of [-1,1])for(const t of [-1,1])dome(g,add(add(add(F,x,s*plate*.34),up,t*plate*.50),N,.055),N,.032,.028,S.DARK,iron(.45,.5),6);
      for(let k=0;k<7;k++){const a=k/7*TAU+.4,q=.27+.10*hash(k,seed,5),p=add(add(add(F,x,cos(a)*q),up,sin(a)*q*1.2),N,-.07-.06*hash(k,3,seed)),m=unit(add(add(mul(x,cos(a)*.6),up,sin(a)*.6),N,.8)),x2=unit(cross([.3,1,.1],m));box(g,p,x2,unit(cross(m,x2)),m,.13+.12*hash(k,1,seed),.10+.12*hash(k,2,seed),.14+.10*hash(k,4,seed),S.ROCK,[hash(k,6,seed),.55,.2,0],{chip:.34,bev:.04,seed:k+seed*3});}
    });
    return g;
  },{BONE});
})();

const ironLook=(()=>{
  const FACE=.862,SCARS=6;let kit=null;const skin=()=>kit||(kit=oldKit.skin({bones:2,ropes:1,name:'polished iron'}));
  const VERT=big=>`uniform mat4 bone;varying vec2 vP;varying vec3 vF,vN,vX,vY;${big?'uniform mat4 here;':''}
    // (On him all light is told in his world: here.)
    void main(){vP=position.xy;vec4 f=modelMatrix*bone*vec4(position,1.);vF=${big?'(here*f).xyz':'f.xyz'};mat3 m=${big?'mat3(here)*':''}mat3(modelMatrix)*mat3(bone);vN=m*vec3(0.,0.,1.);vX=m*vec3(1.,0.,0.);vY=m*vec3(0.,1.,0.);gl_Position=projectionMatrix*viewMatrix*f;}`;
  // sky_(r): what the far world shows that way (where the picture has nothing); sun_: its light there; how it is told: display colours.
  const FRAG=(own)=>`uniform sampler2D map;uniform float has,R,wide,rnd;uniform vec4 scar[${SCARS}];varying vec2 vP;varying vec3 vF,vN,vX,vY;
    float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+rnd)*43758.5453);}
    float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
    vec2 dent(vec2 u,vec2 c,float r,float k){vec2 d=u-c;return d*k*exp(-dot(d,d)/(r*r));}
    ${own}
    float line(float d,float w,float px){return 1.-smoothstep(w,w+px,abs(d));}
    void main(){
      vec2 u=vP/R;float r=length(u),px=fwidth(r)*1.2+.0008,a=atan(u.y,u.x);vec3 e=normalize(cameraPosition-vF),n=normalize(vN);
      // Beaten by hand long ago, and kept bright: hardly a wave in its middle, some towards the rim.
      vec2 s=(vec2(no(u*3.1),no(u*3.1+7.))-.5)*.030*smoothstep(.25,.85,r)+dent(u,vec2(.52,.33),.13,.30)+dent(u,vec2(-.38,-.56),.10,-.34)+dent(u,vec2(-.62,.22),.09,.30);
      vec2 q=vec2(.5-.5*(u.x+s.x),.5+.5*(u.y+s.y));vec3 L=vec3(0.);float A=0.;float b=.0022+.0070*r*r;
      for(int i=0;i<7;i++){float t=float(i)*2.4,o=sqrt(float(i)/7.);vec4 c=texture2D(map,clamp(q+vec2(cos(t),sin(t))*o*b,.002,.998));L+=c.rgb;A+=c.a;}L/=7.;A/=7.;
      vec3 away=reflect(-e,normalize(n+(vX*s.x+vY*s.y)*1.6)),far=sky_(away);vec3 col=mix(far,L+far*(1.-A)*step(A,.999),has);
      // Bare iron: a little grey, a little lifted; rubbed round and round.
      float ring=no(vec2(a*2.,r*150.))*.6+no(vec2(a*5.+3.,r*62.))*.4;float lum=dot(col,vec3(.36,.46,.18));col=mix(col,lum*vec3(.96,1.,1.06),.34)*(.98+.12*ring)*1.10+.045;
      vec3 T=normalize(vY*u.x-vX*u.y+1e-5),h=normalize(e+sun_dir()),up=normalize(e+vec3(.15,.95,.1));float w1=pow(max(0.,1.-pow(dot(T,h),2.)),70.),w2=pow(max(0.,1.-pow(dot(T,up),2.)),46.),mid=smoothstep(.0,.10,r);
      col+=(vec3(1.,.93,.80)*w1*.34*sun_on()+vec3(.62,.74,.92)*w2*.13)*mid*(.70+.6*ring);
      // Etched along the rim: two lines, the teeth of mountains between. Its middle is clean: there one aims.
      float et=0.;et=max(et,line(r-.905,.004,px));et=max(et,line(r-.795,.004,px));
      float te=abs(fract(a*5.0930)-.5)*2.;et=max(et,line((r-.815-.07*te)*.8,.004,px));col*=1.-.46*et;col+=.10*line(r-.785,.003,px);
      // Old: brown has crept in from the rim, and stands in some spots.
      float old=smoothstep(.90,1.02,r+.16*(no(u*9.)-.5)+.07*(no(u*31.)-.5)),pt=smoothstep(.79,.85,no(u*13.+4.))*smoothstep(.35,.8,r);vec3 rust=mix(vec3(.20,.11,.06),vec3(.42,.25,.14),no(u*40.));col=mix(col,rust*(.4+.8*dot(far,vec3(.4))+.35*sun_on()*max(0.,dot(n,sun_dir()))),old*.86+pt*.30*(1.-old));
      // Where bullets have struck: a bright dent with a dark heart, scratches the way they flew.
      for(int i=0;i<${SCARS};i++){vec4 k=scar[i];if(k.w<-50.)continue;vec2 d=(u-k.xy)*R;float c=cos(k.w),z=sin(k.w);vec2 f=vec2(c*d.x+z*d.y,c*d.y-z*d.x);float l=length(d),sm=exp(-(f.x-.05)*(f.x-.05)*190.-f.y*f.y*2600.)*no(vec2(f.y*420.,f.x*9.));col*=1.-.75*smoothstep(.019,.010,l);col+=.55*smoothstep(.006,.0,abs(l-.021))*(.4+.6*max(0.,d.y/max(l,.001)));col=mix(col,col*.55+.24,sm*.75);
        float hot=exp(-k.z*7.);col+=vec3(1.4,.62,.18)*hot*exp(-l*l*900.);}
      gl_FragColor=vec4(col,1.);}`;
  function face(level,b,U){
    if(level.world){const {world,cubes}=level.world,V=cubes.U,m=world.shader({uniforms:{...U,here:V.here,eyeW:V.eyeW},vertexShader:VERT(true),
      fragmentShader:FRAG(`vec3 sun_dir(){return sun;}float sun_on(){return shadowed(vF+vN*4.+sun*30.,3.)*dot(day,vec3(.333));}
        vec3 sky_(vec3 d){float up=smoothstep(-.25,.45,d.y);vec3 c=mix(vec3(.16,.15,.12)*(day*.9+.1),skyCol*1.35,up)+sunCol*(.10*pow(max(0.,dot(d,sun)),6.)+.9*pow(max(0.,dot(d,sun)),260.));return show(c);}`)});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;}
    const sky=level.outside.sky;return new THREE.ShaderMaterial({uniforms:{...sky.U,...U},vertexShader:VERT(false),fragmentShader:sky.glsl+FRAG(`vec3 sun_dir(){return sunAt;}float sun_on(){return sunlit(vF,normalize(vN));}vec3 sky_(vec3 d){return develop(dome(d,.25)*open_(d));}`)});
  }
  let blank=null;
  return function(scene,level,b){
    const k=skin(),own=k.uniforms(),g=k.geometry(ironForm(b)),h=k.hang(scene,level,g,own),M=new THREE.Matrix4(),C=new THREE.Matrix4().makeTranslation(...b.C),basis=new THREE.Matrix4(),S={on:false,mesh:h.mesh,M,face:null,U:null};
    if(b.bright){blank=blank||new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);if(!blank.version)blank.needsUpdate=true;
      const U=S.U={bone:{value:basis},map:{value:blank},has:{value:0},R:{value:b.R*FACE},wide:{value:b.R},rnd:{value:b.i*3.7},scar:{value:Array.from({length:SCARS},()=>new THREE.Vector4(0,0,99,-99))}},c=new THREE.CircleGeometry(b.R*FACE,72);c.translate(0,0,.024);
      const m=S.face=new THREE.Mesh(c,face(level,b,U));m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;m.name='polished iron, its face';scene.add(m);}
    return Object.assign(S,{R:b.R*FACE,
      put(A,b,clock){S.on=!!A;if(!A){h.put(null);if(S.face)S.face.visible=false;return;}M.copy(A).multiply(C);basis.set(b.f.X[0],b.f.Y[0],b.f.Z[0],0,b.f.X[1],b.f.Y[1],b.f.Z[1],0,b.f.X[2],b.f.Y[2],b.f.Z[2],0,0,0,0,1);own.bones.value[1].copy(basis);h.put(M);
        if(S.face){const m=S.face;m.visible=true;m.matrix.copy(M);m.matrixWorldNeedsUpdate=true;S.U.scar.value.forEach((v,i)=>{const s=b.scars[i];if(s)v.set(s[0]/FACE,s[1]/FACE,clock-s[2],s[3]);else v.w=-99;});}},
      gone(){S.on=false;scene.remove(h.mesh);h.put(null);if(S.face)scene.remove(S.face);},
      free(){g.dispose();h.mesh.material.dispose();if(S.face){S.face.geometry.dispose();S.face.material.dispose();}if(S.rt)S.rt.dispose();}});
  };
})();

function ironMirrors(level,o){
  const {min,max,hypot}=Math,V=THREE.Vector3,M4=THREE.Matrix4,SIZE=640,LESS=384,PROUD=.075,cam=new THREE.PerspectiveCamera(),W=new M4(),I=new M4(),e=new V(),c=new V(),v=new V(),clear=new THREE.Color(),turn=new M4().set(-1,0,0,0, 0,1,0,0, 0,0,-1,0, 0,0,0,1),stats={draws:0},big=level.world||null,wE=new V(),kept=new V();let round=0,nest=null;
  cam.matrixAutoUpdate=false;cam.matrixWorldAutoUpdate=false;
  const target=n=>new THREE.WebGLRenderTarget(n,n,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,type:THREE.UnsignedByteType});
  const at=b=>W.multiplyMatrices(b.look.M,b.look.U.bone.value);
  // The eye behind the shield: E (yours) as its mirror has it. -> its place there, or null: one does not see its face.
  function behind(b,E,out){I.copy(at(b)).invert();e.copy(E).applyMatrix4(I);if(e.z<.10)return null;e.z=-e.z;out.copy(e).applyMatrix4(W);return out;}
  function look(renderer,scene,b,E,rt){
    const R=b.look.R;I.copy(at(b)).invert();e.copy(E).applyMatrix4(I);const z=max(.10,e.z),n=z+PROUD,k=n/z;
    // (It looks straight out of the shield, through its disc; x runs the other way there: a mirror.)
    cam.matrixWorld.copy(W).multiply(I.makeTranslation(e.x,e.y,-z)).multiply(turn);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();cam.projectionMatrix.makePerspective((e.x-R)*k,(e.x+R)*k,(R-e.y)*k,(-R-e.y)*k,n,9000);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const f=b.look.face,m=b.look.mesh;f.visible=m.visible=false;if(o.light)o.light.seenBy(cam);
    // (On him his near rock is gathered for each eye anew: giant/fast.js, look.js.)
    if(big){const {cubes}=big;wE.setFromMatrixPosition(cam.matrixWorld);cubes.U.eyeW.value.copy(wE).applyMatrix4(cubes.U.here.value);if(cubes.fast&&cubes.fast.view)cubes.fast.view(level.body.near,cubes.U.eyeAt.value,cam);}
    renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);f.visible=m.visible=true;stats.draws++;}
  // Is c seen in b (from the eye behind b)?
  function seenIn(b,c_,E2){if(!behind(c_,E2,v))return false;I.copy(at(b)).invert();const p=c.setFromMatrixPosition(c_.look.M).applyMatrix4(I),q=e.copy(E2).applyMatrix4(I);if(p.z<.2)return false;const t=-q.z/(p.z-q.z);return hypot(q.x+(p.x-q.x)*t,q.y+(p.y-q.y)*t)<b.look.R*1.15;}
  const E1=new V(),E2=new V(),E3=new V(),sph=new THREE.Sphere(),fr=new THREE.Frustum(),PV=new M4();
  function draw(renderer,scene,camera){
    stats.draws=0;const all=o.shields();if(!all.length)return;camera.updateMatrixWorld();E1.setFromMatrixPosition(camera.matrixWorld);PV.copy(camera.matrixWorld).invert();fr.setFromProjectionMatrix(PV.premultiply(camera.projectionMatrix));
    const l=[];for(const b of all){sph.center.setFromMatrixPosition(b.look.M);sph.radius=b.R;const d=sph.center.distanceTo(E1);if(d>75||!fr.intersectsSphere(sph)||!behind(b,E1,v))continue;l.push({b,k:b.R/d*(b===o.first?9:1)});}
    if(!l.length)return;l.sort((a,b)=>b.k-a.k);
    const was=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear,hid=(o.hidden||(()=>[]))().filter(m=>m.visible);renderer.getClearColor(clear);renderer.autoClear=true;for(const m of hid)m.visible=false;if(big)kept.copy(big.cubes.U.eyeW.value);
    // The largest in each picture, one of the others by turns.
    const now=[l[0]];if(l.length>1)now.push(l[1+round++%(l.length-1)]);
    for(const {b} of now){if(!behind(b,E1,E2))continue;const L=b.look;L.rt=L.rt||target(SIZE);
      // One shield seen in another: what that one shows from there.
      let other=null;for(const q of all)if(q!==b&&seenIn(b,q,E2)&&(!other||q===o.next)){other=q;}
      if(other){nest=nest||target(LESS);const U=other.look.U,m=U.map.value,h=U.has.value;look(renderer,scene,other,E2,nest);U.map.value=nest.texture;U.has.value=1;look(renderer,scene,b,E1,L.rt);U.map.value=m;U.has.value=h;}
      else look(renderer,scene,b,E1,L.rt);
      L.U.map.value=L.rt.texture;L.U.has.value=1;}
    for(const m of hid)m.visible=true;if(big){big.cubes.U.eyeW.value.copy(kept);if(big.cubes.fast&&big.cubes.fast.view)big.cubes.fast.view(level.body.near,big.cubes.U.eyeAt.value,camera);}if(o.light)o.light.seenBy(camera);renderer.setRenderTarget(was);renderer.setClearColor(clear,alpha);renderer.autoClear=auto;
  }
  return Object.assign(o,{draw,stats});
}

function ironLight(scene){
  const N=72,{min,max,random}=Math,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),mk=()=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(THREE.DynamicDrawUsage);return a;},a=mk(),b=mk(),c=mk(),d=mk(),U={t:{value:0},eye:{value:new THREE.Vector3()}};g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('a',a);g.setAttribute('b',b);g.setAttribute('c',c);g.setAttribute('d',d);g.instanceCount=0;
  // a: place, size; b: other end, or the way it faces; kind; c: colour, strength; d: for each kind its own.
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,side:THREE.DoubleSide,
    vertexShader:`attribute vec4 a,b,c,d;uniform vec3 eye;varying vec2 u;varying vec4 vC,vD;varying float kind,L;
      void main(){u=position.xy;vC=c;vD=d;kind=b.w;L=0.;vec3 P;
        if(kind<.5){vec4 v=viewMatrix*vec4(a.xyz,1.);v.xy+=position.xy*a.w;gl_Position=projectionMatrix*v;return;}
        if(kind<1.5){vec3 e=b.xyz-a.xyz;L=length(e);e/=max(L,1e-4);vec3 m=mix(a.xyz,b.xyz,position.y*.5+.5),x=normalize(cross(e,eye-m)+1e-5);float far=distance(m,eye);P=m+x*position.x*max(a.w,far*d.z);vC.a*=smoothstep(.15,1.2,far);}
        else{vec3 n=b.xyz,x=normalize(cross(abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),y=cross(n,x);P=a.xyz+(x*position.x+y*position.y)*a.w;}
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    fragmentShader:`uniform float t;varying vec2 u;varying vec4 vC,vD;varying float kind,L;
      float h(float n){return fract(sin(n*91.7)*43758.5453);}float no(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
      void main(){float k=0.;vec3 col=vC.rgb;
        if(kind<.5){float s=sin(vD.x),w=cos(vD.x);vec2 p=mat2(w,-s,s,w)*u;float r=length(p);if(r>1.)discard;vec2 q=abs(p);float ray=pow(max(0.,1.-q.y),3.)*.010/(q.x+.010)+pow(max(0.,1.-q.x),3.)*.010/(q.y+.010);k=(ray*.75+exp(-r*r*70.)*1.3+pow(1.-r,4.)*.20)*(1.-smoothstep(.8,1.,r));col=mix(col,vec3(1.),min(1.,k*.6));}
        else if(kind<1.5){float x=u.x,y=u.y*.5+.5,z=y*L;
          if(vD.x<.5){// the light on its way: dust drifts through it
            float m=.45+.55*no(z*5.-t*.5)*no(z*17.+t*.8+3.)*1.7;k=(exp(-x*x*5.)*.50+exp(-x*x*34.)*.62)*m*mix(1.,.62,y)*smoothstep(0.,.03,y);}
          else{// the bullet: head at vD.y (0..1), behind it a tail that goes out
            float e=vD.y-y;k=e<0.?0.:exp(-e*L*vD.w)*(exp(-x*x*5.)*.6+exp(-x*x*40.));}}
        else{float r=length(u);if(r>1.)discard;// light thrown by a round shield: a faint round patch with a brighter rim, not quite even; in its middle the point where it strikes (what makes the rock bright there is the lamp: bounce.js)
          float f=.7+.3*sin(u.x*7.+t*.9)*sin(u.y*6.-t*.7);k=smoothstep(.95,.45,r)*.13*f+exp(-pow((r-.68)*9.,2.))*.17*f+exp(-r*r*260.)*.85+exp(-r*r*40.)*.10;}
        k*=vC.a;if(k<.003)discard;gl_FragColor=vec4(col*k,0.);}`}));
  mesh.frustumCulled=false;mesh.renderOrder=33;mesh.name='polished iron, its light';scene.add(mesh);
  let n=0;const put=(A,s,B,kind,C,k,D)=>{if(n>=N)return;a.setXYZW(n,A[0],A[1],A[2],s);b.setXYZW(n,B[0],B[1],B[2],kind);c.setXYZW(n,C[0],C[1],C[2],k);d.setXYZW(n,...D);n++;};
  const bits=[],flash=[],PALE=[.94,.96,1.],GOLD=[1.,.74,.34],Z0=[0,0,0];
  return {mesh,begin(){n=0;},star(p,s,turn,col,k=1){put(p,s,Z0,0,col,k,[turn,0,0,0]);},
    beam(A,B,k,hot,l){put(A,.075,B,1,hot?GOLD:PALE,k*(hot?.95:.62),[0,0,.0052,0]);},
    spot(p,w,s,k,hot,t){put(p,s*2.1,w,2,hot?GOLD:[1.,.97,.88],k*(hot?1.25:1.05)*(1+(hot?.22*Math.sin(t*8):.05*Math.sin(t*5))),[0,0,0,0]);if(hot)put([p[0]+w[0]*.06,p[1]+w[1]*.06,p[2]+w[2]*.06],s*(2.6+.35*Math.sin(t*8)),Z0,0,GOLD,k*.9,[t*.4,0,0,0]);},
    // A bullet's way P, t s after the shot: it runs 420 m/s, its tail stays a moment.
    streak(P,t){let s=t*420,far=0;for(let i=1;i<P.length;i++){const A=P[i-1],B=P[i],l=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2])||.01,h=(s-far)/l;far+=l;if(h<=0)break;const late=max(0,t-far/420),k=Math.exp(-late*9);if(k<.02)continue;put(A,.032,B,1,[1.,.86,.60],1.15*k,[1,min(1,h),.0021,late>0?.02:.16]);}},
    // Where it bounces: a flash, and sparks that fly on with it.
    burst(q,w,m){flash.push({q,t:0});for(let i=0;i<16;i++){const v=7+random()*15,s=.55;bits.push({q:q.slice(),v:[w[0]*v+(random()-.5)*v*s+m[0]*1.5,w[1]*v+(random()-.5)*v*s+m[1]*1.5+1,w[2]*v+(random()-.5)*v*s+m[2]*1.5],t:0,l:.18+random()*.34});}if(bits.length>40)bits.splice(0,bits.length-40);},
    end(camera,t,dt){
      for(const f of flash){f.t+=dt;const k=Math.exp(-f.t*16);put(f.q,.55+1.1*k,Z0,0,[1.,.90,.70],1.5*k,[.4,0,0,0]);}while(flash.length&&flash[0].t>.3)flash.shift();
      for(let i=bits.length-1;i>=0;i--){const s=bits[i];s.t+=dt;if(s.t>s.l){bits.splice(i,1);continue;}s.v[1]-=9.8*dt;for(let j=0;j<3;j++)s.q[j]+=s.v[j]*dt;const k=1-s.t/s.l;put(s.q.map((x,j)=>x-s.v[j]*.022),.009,s.q,1,[1.,.62+.3*k,.22+.5*k*k],1.6*k,[1,1,.0010,1.5]);}
      g.instanceCount=n;mesh.visible=n>0;for(const x of [a,b,c,d])x.needsUpdate=true;U.t.value=t%1000;this.seenBy(camera);},
    seenBy(camera){U.eye.value.setFromMatrixPosition(camera.matrixWorld);}};
}
if(typeof module!=='undefined')module.exports={ironForm};
