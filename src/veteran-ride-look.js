'use strict';
// THE RIDE, as seen (browser only; its numbers: veteran-ride-rules.js): the plain of wind-plain.js over this land; HIM, the real giant of the climbs after it, walking over it; river, ponds and the bridge, stones that hop when a wave of his steps goes by, dust and water, rocks that fall from him, the light at his foot.
// rideLook(level, giant, shared, renderer): builds level.scene. -> {view(camera, dt, S), him(renderer, camera, frame, dt, S), puff(..), ..}; S: rideWorld's state (veteran-ride-play.js).
function rideLook(level,giant,shared,renderer){
  const R=rideWay,{sin,cos,min,max,abs,hypot,exp,floor,PI,atan2}=Math,{cl,ease}=R,V2=THREE.Vector2,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,v=(n,f=()=>new V4())=>({value:Array.from({length:n},f)});
  const scene=level.scene,TRAIL=8,LIMBS=9,FALLS=4,fix=n=>n.toFixed(3);
  // prints, waves: rules. limbs: his bones over the plain: where their shadow falls: a.xz, b.xz, r: how thick, how dark. trail: where the horse was: x, z, how hard. mine: the horse's own shadow. falls: where rocks come down: x, z, how large, how dark. gone: s since the wave .. (stones hop by it).
  const U={prints:v(R.PRINTS),waves:v(R.WAVES),limbA:v(LIMBS),limbB:v(LIMBS),trail:v(TRAIL),mine:{value:new V4()},falls:v(FALLS),sun:{value:new V3(...R.SUN).normalize()}};
  level.PLAIN={U,glsl:`uniform vec4 limbA[${LIMBS}],limbB[${LIMBS}],trail[${TRAIL}],mine,falls[${FALLS}];
    float wet(vec2 q){return ${fix(R.WATER)}-ground(q);}
    float under(vec2 q){
      float u=1.;for(int i=0;i<${LIMBS};i++){vec4 a=limbA[i],b=limbB[i];if(b.w<=0.)continue;vec2 d=b.xy-a.xy,w=q-a.xy;float k=clamp(dot(w,d)/max(dot(d,d),.01),0.,1.),r=length(w-d*k),R=mix(a.z,b.z,k),s=mix(a.w,b.w,k);u=min(u,1.-.88*b.w*(1.-smoothstep(R-a.w,R+a.w,r)));}
      for(int i=0;i<${FALLS};i++){vec4 a=falls[i];if(a.w>0.)u=min(u,1.-a.w*(1.-smoothstep(a.z*.45,a.z*1.25,length(q-a.xy))));}
      {vec2 d=q-mine.xy;u=min(u,1.-.55*mine.w*(1.-smoothstep(.25,1.25,length(d))));}
      return u;}
    // No grass in the water, on the bed of the river, in his prints: trodden earth.
    float trod(vec2 q){float k=0.,n=textureLod(tiles,q*.09,0.).r-.45;for(int i=0;i<${R.PRINTS};i++){vec4 p=prints[i];if(p.z*p.z+p.w*p.w<.01||abs(q.x-p.x)>215.||abs(q.y-p.y)>215.)continue;k=max(k,1.-smoothstep(.90,1.10,sole(p,q)+n*.22));}
      float w=wet(q)+n*.5;return max(k,smoothstep(-.42,-.05,w));}
    vec2 tread(vec2 q){
      vec2 o=vec2(0.);float most=0.;
      if(trail[0].z>0.)for(int i=0;i<${TRAIL-1};i++){vec4 a=trail[i],b=trail[i+1];if(b.z<=0.)break;vec2 u=b.xy-a.xy;float l=dot(u,u),k=l>1e-4?clamp(dot(q-a.xy,u)/l,0.,1.):0.;vec2 d=q-a.xy-u*k;float r=length(d),e=(1.-smoothstep(.4,2.6,r))*mix(a.z,b.z,k);if(e>most){most=e;o=(d/max(r,.12)*.75-(l>1e-4?u/sqrt(l):vec2(0.))*.95)*e;}}
      // The wave lays it over as it comes, and drags it back.
      for(int i=0;i<${R.WAVES};i++){vec4 w=waves[i];if(w.w<=0.)continue;vec2 d=q-w.xy;float r=length(d),e=(r-w.z)/13.,h=w.w*min(1.,2.4/(1.+r/420.));if(abs(e)<3.)o+=d/max(r,.1)*h*(1.5*exp(-e*e)-.8*exp(-(e+1.6)*(e+1.6)));}
      return o;}
  `+'\n'};level.GROUND=R.GLSL;
  // Farther off: bare earth in his prints and at the water, the crest of a wave: pale, for the grass shows its underside (not right under one: all the picture would flash).
  level.HIGH={wide:3300,air:'.0011',land:`vec3 land(vec3 g,vec2 q){float w=wet(q),n=tex(q*.05).r;vec4 b=tex(q*.35);
    float k=trod(q);vec3 e=mix(vec3(.21,.165,.115),vec3(.33,.27,.19),b.r)*(.7+.6*n);e=mix(e,vec3(.115,.10,.08),smoothstep(-.9,.15,w));g=mix(g,e,k);
    for(int i=0;i<${R.WAVES};i++){vec4 a=waves[i];if(a.w<=0.)continue;float r=length(q-a.xy),d=(r-a.z)/9.;if(abs(d)<3.)g*=1.+a.w*min(1.,2.6/(1.+r/420.))*smoothstep(10.,70.,length(q-cameraPosition.xz))*(1.15*exp(-d*d)-.50*exp(-(d+1.5)*(d+1.5)));}
    return g;}`};
  // (Farther one sees here than in the wind's circle: the night's air too is that of level.HIGH. And his long shadows are told by under(): the plain's own maps of shade are for its middle only.)
  level.night=true;const night=plainNight(level),NEAR='.0019';for(const k of ['AIR','UNI'])night[k]=night[k].split(NEAR).join('.0011').replace(/return night>0\.\?mix\(textureLod\(castMap[^;]*;/,'return s;');
  level.outside={giant:{at:PI+.5}};buildPlain(scene,shared,level);
  const {shader,STONE,shape,grad,still,rnd,A}=level.plain.kit,PU=level.plain.U;

  // ==================== him ====================
  // The world of the climbs is drawn for itself, from where one's eyes are in it, without its sky and its land; that picture, with how far off each of its dots is, is laid into this one. So he is the same giant, stone for stone, and he stands behind and before what he should.
  const W=giant.world,world=W.world,body=()=>giant.body,pic=new THREE.WebGLRenderTarget(8,8,{depthBuffer:true,depthTexture:new THREE.DepthTexture(8,8,THREE.UnsignedIntType)}),eye=new THREE.PerspectiveCamera(70,1,.035,giant.sight||80),M=new M4(),T=new M4(),P=new V3(),Q=new V3();eye.rotation.order='YXZ';
  const deepOf=()=>{for(const m of world.over.children){const u=m.material&&m.material.uniforms;if(u&&u.deep&&u.lens)return u;}return null;},hers=()=>world.over.children.find(m=>m.renderOrder===-1);
  const paste=(()=>{
    const u={pic:{value:pic.texture},deep:{value:null},own:{value:pic.depthTexture},near:{value:new THREE.Vector2(eye.near,eye.far)},px:{value:new THREE.Vector2(8,8)},lens:{value:new V4(1,2,1,2)},fog:{value:1}},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader({uniforms:u,depthTest:true,depthFunc:THREE.AlwaysDepth,depthWrite:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      vertexShader:'varying vec2 u;varying vec3 d;void main(){u=uv;d=transpose(mat3(viewMatrix))*vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);gl_Position=vec4(position.xy,0.,1.);}',
      // lens: nearest and farthest there, here.
      // own: how far off his fine rock is, his vines, the camp: they are not in the picture of him from afar (deep): without it the grass and the water behind them lay over them in flecks.
      fragmentShader:`uniform sampler2D pic;uniform highp sampler2D deep,own;uniform vec2 near,px;uniform vec4 lens;uniform float fog;varying vec2 u;varying vec3 d;
        float there(vec2 q){return min(texture2D(deep,q).r,texture2D(own,q).r)<.99999?1.:0.;}
        void main(){vec4 c=texture2D(pic,u);if(c.a<.004&&c.r+c.g+c.b<.01)discard;
        // (The rim of a creeper or a leaf is a little see-through in his picture also where rock lies behind it: this sky came through it, a pale line round each. Only at his own rim is he so.)
        if(c.a<.996&&c.a>.004){vec2 q=2./px;if(there(u)*there(u+vec2(q.x,0.))*there(u-vec2(q.x,0.))*there(u+vec2(0.,q.y))*there(u-vec2(0.,q.y))>.5)c.a=1.;}
        float e=texture2D(deep,u).r,f=texture2D(own,u).r,z=lens.x*lens.y/(lens.y-e*(lens.y-lens.x));if(f<1.){z=min(e>.99999?1e9:z,near.x*near.y/(near.y-f*(near.y-near.x)));e=min(e,.9);}z*=${fix(R.SIZE)};
        gl_FragDepth=e>.99999?.99998:clamp(.5+.5*((lens.w+lens.z)/(lens.w-lens.z)-2.*lens.w*lens.z/((lens.w-lens.z)*z)),0.,.99998);
        if(e<.99999&&c.a>0.){vec3 p=cameraPosition+d*z,v=normalize(d);float far=length(d)*z,a=pow(max(0.,dot(v,haloTo)),4.);vec3 k=c.rgb/c.a,sky=FARN+HALO*a;
          // Air of this plain: none of him is lost in it but what stands low; mist lies round his feet.
          k=mix(k,sky,fog*(1.-exp(-max(0.,far-200.)*.00075))*(.18+.70*exp(-max(p.y,0.)/80.)));
          if(MIST.x>0.){float y=cameraPosition.y-p.y,e0=exp(-(cameraPosition.y-MIST.y)/MIST.z),e1=exp(-(p.y-MIST.y)/MIST.z),q=MIST.x*min(far,1500.)*(abs(y)>.001?(e1-e0)*MIST.z/y:e0);k=mix(k,FOG+HALO*a*1.3,(1.-exp(-min(q,4.)))*.72);}
          c.rgb=k*c.a;}
        gl_FragColor=c;}`}));m.frustumCulled=false;m.renderOrder=-8;m.visible=false;scene.add(m);return {m,u};})();
  // How far off he is at a dot of the picture (m, along the view): what lies in the air before him fades where it touches him.
  // (highp: a card may else read a texture with 10 bits only: his rock then lay in steps of 1.6 m, and the dust on it in stairs.)
  const HIS=`uniform highp sampler2D deep,own;uniform vec2 near,px;uniform vec4 lens;float himAt(vec2 u){float e=texture2D(deep,u).r,f=texture2D(own,u).r,z=e>.99999?1e9:lens.x*lens.y/(lens.y-e*(lens.y-lens.x));if(f<1.)z=min(z,near.x*near.y/(near.y-f*(near.y-near.x)));return z*${fix(R.SIZE)};}`;
  let wide=0,high=0,hid=null,mine=null,was=null,near=null;const glows=[];
  // No trees: nor those that grow on him, as long as one rides and leaps. He has three lists: those of the climb (W.trees: near you, drawn as trees), his own (giant.plants: woods, old trees, bushes, their shadow; his creepers stay, but for those that hang from the boughs of the old trees), and the small pointed ones of giant.js and of his head (head.js; known by their spot and up). All go on being reckoned, only nothing of them is drawn: so on false all is there at once, as the climb has it.
  // (His creepers without those of the trees: rest.y: how high the tree is they hang from, 0: from the rock.)
  function rocky(m){const g=m.geometry,A=g.attributes;if(wood.all===g&&wood.as===A.how.version)return wood.some;if(g===wood.some)return g;wood.all=g;wood.as=A.how.version;const k=new THREE.InstancedBufferGeometry(),keep=[];for(let i=0;i<A.rest.count;i++)if(!(A.rest.array[i*4+1]>0))keep.push(i);
    k.setAttribute('position',A.position);k.setIndex(g.index);for(const n of ['from','how','rest']){const a=new Float32Array(keep.length*4);keep.forEach((i,j)=>{for(let q=0;q<4;q++)a[j*4+q]=A[n].array[i*4+q];});k.setAttribute(n,new THREE.InstancedBufferAttribute(a,4));}k.instanceCount=keep.length;if(wood.some)wood.some.dispose();return wood.some=k;}
  const wood={on:false,away(on){const T=W.trees,P=world.giant.plants;if(on===wood.on)return;wood.on=on;
    if(!wood.old){wood.old=[];world.giant.group.traverse(m=>{const A=m.geometry&&m.geometry.attributes;if(A&&A.spot&&A.up)wood.old.push(m);});}
    if(on){const [leaves,stems,trunks,hang]=P?P.meshes:[],shades=P?P.shades:[];wood.view=T&&T.view;wood.live=P&&P.live;
      const none=()=>{for(const l of T.pairs)for(const m of l){m.visible=false;m.userData.close=false;}},
        bare=()=>{wood.n=[leaves.geometry.instanceCount,stems.geometry.instanceCount,P.stats.close];leaves.geometry.instanceCount=stems.geometry.instanceCount=0;P.stats.close=[0,0];for(const m of [leaves,stems,trunks,...shades,...wood.old])m.visible=false;hang.geometry=rocky(hang);};
      wood.back=()=>{[leaves.geometry.instanceCount,stems.geometry.instanceCount,P.stats.close]=wood.n;leaves.visible=wood.n[0]>0;stems.visible=wood.n[1]>0;trunks.visible=true;for(const m of [...shades,...wood.old])m.visible=true;hang.geometry=wood.all;};
      if(T){T.view=(...a)=>{wood.view.apply(T,a);none();};none();}if(P){P.live=(...a)=>{wood.back();wood.live.apply(P,a);bare();};bare();}}
    else{if(T)T.view=wood.view;if(P){P.live=wood.live;wood.back();}}}};
  // His world without sky, land, trees, clouds: only he, his lamps, his core, the beam of his eye. (And back: end().)
  function alone(on){
    wood.away(on);
    if(on&&!hid){hid=[];const off=o=>{if(o.visible){hid.push(o);o.visible=false;}};for(const o of world.scene.children)if(o!==world.giant.group)off(o);
      const L=deepOf();for(const o of world.over.children){const u=o.material&&o.material.uniforms||{};if(u===L||u.thick||!Object.keys(u).length)off(o);}
      // What only adds light says nothing of how much of him is there: else his beam would be a black bar before this sky. The glare of the sun: this plain has its own.
      for(const q of [world.over,world.scene,level.climbScene])q.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||glows.some(g=>g[0]===m)||!(m.blending===THREE.AdditiveBlending||m.blending===THREE.CustomBlending&&m.blendDst===THREE.OneMinusSrcColorFactor))return;const add=m.blending===THREE.AdditiveBlending;glows.push([m,m.blending,m.blendSrc,m.blendDst,m.blendSrcAlpha,m.blendDstAlpha]);Object.assign(m,{blending:THREE.CustomBlending,blendSrc:add?THREE.SrcAlphaFactor:m.blendSrc,blendDst:add?THREE.OneFactor:m.blendDst,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor});});
      const G=world.night&&world.night.things;if(G)for(const n of ['glare','stars','moon'])if(G[n]&&!hid.includes(G[n]))hid.push(G[n]);/* (AHEAD: by day, as he is first drawn here, his own stars and moon are not seen yet: they came with the night, over those of this plain) */near=world.U.nearAir.value;world.U.nearAir.value=0;
      const l=hers();was=l.material;mine=mine||new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:was.uniforms,vertexShader:was.vertexShader,fragmentShader:'uniform sampler2D pic;varying vec2 vU;void main(){gl_FragColor=texture2D(pic,vU);}'});l.material=mine;}
    else if(!on&&hid){for(const o of hid)o.visible=true;hid=null;hers().material=was;world.U.nearAir.value=near;for(const [m,blending,blendSrc,blendDst,blendSrcAlpha,blendDstAlpha] of glows)Object.assign(m,{blending,blendSrc,blendDst,blendSrcAlpha,blendDstAlpha});glows.length=0;}
  }
  // (What scene.js shows by itself in each picture is hidden again right before it is drawn: o.moved comes after that.)
  const again=()=>{if(hid)for(const o of hid)o.visible=false;};
  let pose=null,sun=null,live=null,late=1,high_=0,stars=null;const lit=new V3();
  // His rock, his steps: as they are now. S: {u: his time, s: how far on his way}. One picture of him.
  // up: how near one is to being up there (0..1): his light, his air become those of the climb.
  function him(camera,frame,S,k,up=0){
    const B=body(),w=frame.width,h=frame.height;if(w!==wide||h!==high){wide=w;high=h;pic.setSize(w,h);paste.u.px.value.set(w,h);world.size(w,h);/* (laid anew here and at the end: if the window had changed while it loaded, his clouds and this paste read an old depth: clouds before the mountains) */}
    B.S.walk.u=S.u;B.S.walk.rate=1;B.now();
    // From this plain into his: he stands at x 0, z 0 there, and looks along z.
    const [x,z,a]=R.way(S.s);T.makeRotationY(-a);T.elements[12]=0;P.set(camera.position.x-x,camera.position.y,camera.position.z-z).applyMatrix4(T).divideScalar(R.SIZE);
    M.makeRotationFromQuaternion(camera.quaternion);M.premultiply(T).setPosition(P);M.premultiply(T.copy(B.frame()).invert());M.decompose(eye.position,eye.quaternion,Q);eye.fov=camera.fov;eye.aspect=camera.aspect;eye.updateProjectionMatrix();
    if(world.giant.pose!==pose){const old=world.giant.pose;pose=t=>old(t,R.his);pose.old=old;world.giant.pose=pose;}
    const N=world.night;if(N&&!live){live=N.live;N.live=(t,cam,h)=>{if(abs(N.k-late)>1e-4)N.set(late);world.U.sun.value.copy(lit);world.U.him.value.z*=.35+.65*high_;live(t,cam,h);again();};}
    // The sun of this plain, told in his frame; his night goes with the plain's.
    const to=PU.sun.value,s=sin(a),c=cos(a);lit.set(to.x*c-to.z*s,max(.12,to.y),to.x*s+to.z*c).normalize();if(!sun)sun=giant.sun;high_=up;if(up>0){lit.lerp(Q.set(...sun).normalize(),up).normalize();if(N)k+=(N.at(max(0,B.high()))-k)*up;}giant.sun=lit.toArray();late=k;
    // The shine of the lanterns at the camps (veteran-camps.js), as large as it is from here: only the climb's own view tells them else.
    if(!stars){stars=[];level.climbScene.traverse(o=>{const u=o.userData;if(u.size&&u.much)stars.push(o);});}for(const o of stars){const d=Q.setFromMatrixPosition(o.matrixWorld).distanceTo(eye.position);o.userData.size.value=1.5+d*.075;o.userData.much.value=(.6+min(1,d*.02))*.45;}
    // His fine rock stands round the first camp from the time one is near, as one will find it: round the eye its rim ran over the wall in the middle of the leap, torn and bright on dark.
    B.S.rides=true;B.S.ball=S.near<900&&level.campEye||null;
    // (And behind it the coarse cubes, which lack a whole bulge over his toes: only so far that one sees him whole from here; else its creepers and shreds of it hung in the sky.)
    if(W.middle)W.middle.S.rim=B.S.ball?200:0;
    if(B.S.ball&&giant.vines&&giant.walls)giant.vines.view(giant.walls[0],B,null);/* (the vines on that wall, too: else they were all there at once as one struck) */
    if(up>0&&level.crystals)level.crystals(eye);/* (the crystals on his rock: else they stood there only once one had struck) */
    alone(true);world.U.nearAir.value=near*up;giant.paint(renderer,level.climbScene,eye,pic);again();
    const L=deepOf();paste.u.deep.value=L.deep.value;paste.u.lens.value.set(L.lens.value.x,L.lens.value.y,camera.near,camera.far);paste.m.visible=true;
  }
  // A place and a turn in the climb's own measure (as his body tells them), over this plain, as he stands now.
  const here=new M4(),turn=new THREE.Quaternion();
  function out(q,yaw,pitch,S){const B=body(),[x,z,a]=R.way(S.s);B.S.walk.u=S.u;B.now();here.makeRotationY(a).multiply(B.frame());const v=new V3(q[0],q[1],q[2]).applyMatrix4(here).multiplyScalar(R.SIZE);here.decompose(P,turn,Q);return {x:v.x+x,y:v.y,z:v.z+z,q:turn.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ')))};}
  function end(){alone(false);body().S.rides=false;body().S.ball=null;if(W.middle)W.middle.S.rim=0;if(wide)world.size(wide,high);if(pose&&world.giant.pose===pose)world.giant.pose=pose.old;if(sun)giant.sun=sun;if(live)world.night.live=live;sun=live=pose=null;}

  // ==================== water ====================
  // One sheet at the height of all water, seen where the land lies under it: the river, the ponds in his prints. It gives back the sky as it is now, and him in it.
  const water=(()=>{
    const g=new THREE.BufferGeometry(),p=[],id=[],n=72,m=44;for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const r=2600*(j/m)**2.6,a=(i+j%2*.5)/n*2*PI;p.push(cos(a)*r,0,sin(a)*r);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;j%2?id.push(a,b,d,a,d,c):id.push(a,b,c,b,d,c);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);
    const u={pic:{value:pic.texture},view:{value:new M4()}},q=new THREE.Mesh(g,shader({transparent:true,depthWrite:true,side:THREE.DoubleSide,uniforms:u,vertexShader:`varying vec3 p;void main(){vec2 q=position.xz+cameraPosition.xz;p=vec3(q.x,${fix(R.WATER)},q.y);for(int i=0;i<${R.WAVES};i++){vec4 w=waves[i];float d=(length(q-w.xy)-w.z)/9.;if(w.w>0.&&abs(d)<3.)p.y+=.35*w.w*exp(-d*d);}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:night.SKY+`uniform sampler2D pic;uniform mat4 view;varying vec3 p;void main(){
        float w=wet(p.xz);if(w<-.02)discard;vec3 v=p-cameraPosition;float far=length(v);v/=far;float near=1.-smoothstep(20.,240.,far),flow=t*.055;
        vec4 a=tex(p.xz*.043+vec2(flow*.8,flow*.2)),b=tex(p.xz*.13+vec2(flow*.5,-flow*.9)),c=tex(p.xz*.61+vec2(-flow,flow*2.));
        vec3 N=normalize(vec3((a.r-.5)*.10+(b.r-.5)*.10+(c.r-.5)*.12*near,1.,(a.a-.5)*.10+(b.a-.5)*.10+(c.a-.5)*.12*near));
        // The horse's wake, a wave of his steps: rings.
        {vec2 d=p.xz-trail[0].xy;float r=length(d);N.xz+=d/max(r,.1)*trail[0].z*.34*sin(r*3.1-t*13.)*exp(-r*.32);}
        for(int i=0;i<${R.WAVES};i++){vec4 q=waves[i];if(q.w<=0.)continue;vec2 d=p.xz-q.xy;float r=length(d),e=(q.z-r)/30.;if(e>0.&&e<5.)N.xz+=d/max(r,.1)*q.w*.20*sin((q.z-r)*.8)*exp(-e);}N=normalize(N);
        vec3 r=reflect(v,N);r.y=abs(r.y)+.004;float f=.03+.97*pow(1.-max(0.,dot(-v,N)),5.);vec3 k=nightSky(normalize(r));
        // Him: where one would see him that way.
        vec4 h=view*vec4(normalize(r),0.);if(h.w>0.){vec2 s=h.xy/h.w*.5+.5;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){vec4 o=texture2D(pic,s);k=k*(1.-o.a)+o.rgb;}}
        float l=under(p.xz),deep=smoothstep(0.,2.6,w);vec3 body=mix(vec3(.20,.17,.115),vec3(.045,.075,.070),deep)*(WARM*DIM*(.18+.5*max(0.,sun.y))*mix(.5,1.,l)+DIM*vec3(.42,.50,.56)*.55);
        vec3 o=mix(body,k,min(1.,f*1.25+.05));o+=SHINE*DIM*pow(max(0.,dot(r,sun)),220.)*1.6*l;
        // Its rim: foam and wet earth.
        float foam=(1.-smoothstep(.0,.16+.12*b.r,w))*smoothstep(.36,.62,c.r*.6+b.g*.5+.10*sin(t*1.7+p.x*.4+p.z*.3));o=mix(o,DIM*vec3(.62,.66,.66),foam*.5*near);
        float q=1.-exp(-max(0.,far-6.)*.0011);vec3 air=FARN+HALO*pow(max(0.,dot(v,haloTo)),4.);o=mix(o,air,q*.8);if(MIST.x>0.)o=mix(o,FOG+HALO*pow(max(0.,dot(v,haloTo)),4.),(1.-exp(-MIST.x*.35*far))*.55*smoothstep(.36,.62,textureLod(tiles,p.xz*.0075+t*vec2(.0011,.0006),0.).r));
        gl_FragColor=vec4(o,smoothstep(-.02,.10,w)*mix(.80,1.,max(deep,smoothstep(8.,60.,far))));}`}));
    q.frustumCulled=false;q.renderOrder=1;scene.add(q);return {m:q,u};})();

  // ==================== the bridge ====================
  // Of old stone: fitted blocks, two broken ends over the river; piers in the water.
  (()=>{
    const B=R.BRIDGE,zc=R.riverZ(B.x),noise=caveNoise(4711),{smin,smax}=caveMath,box={x0:-7,x1:7,y0:-8,y1:6.2,z0:-B.long-3,z1:B.long+3,cell:.42};
    const f=y=>(x,z)=>{const t=abs(z),top=R.deckY(min(t,B.long)),n=.16*noise(x*.7,y*.7,z*.7)+.06*noise(x*2.1,y*2.1,z*2.1),hole=B.gap+1.1*sin((x+B.x)*1.9+(z>0?2:0))+.7*sin((x+B.x)*4.3);
      let d=smax(max(y-top,abs(x)-B.wide-.25),max(top-1.5-y,t-B.long),.25);
      // Low walls at its sides, half of them fallen.
      const wall=max(abs(abs(x)-B.wide+.1)-.32,max(y-top-.85-.5*noise(z*.35,3,x>0?5:1),top-1-y));if(noise(z*.16+(x>0?9:0),1,2)>-.12&&t<B.long-1)d=min(d,wall);
      d=max(d,hole-t);
      // Arches: two piers on each side; under them it is open.
      for(const c of [18,41]){const p=max(abs(t-c)-1.9-.05*max(0,top-1.5-y),abs(x)-B.wide+.2);d=smin(d,max(p,y-top+.6),.9);}
      return (d+n)*.8;};
    const F=caveField(f,box),geo=shape(caveMesh(F,F.at),F.at,grad(F.at)),m=new THREE.Mesh(geo,shader({side:THREE.DoubleSide,vertexShader:'attribute vec2 sh;varying vec3 p,n,o;varying vec2 s;varying float id;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;o=position;n=normal;s=sh;id=.6;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:STONE+`float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}void main(){vec3 N=normalize(n);float up=N.y;
        float row=floor(o.y/.62),v=fract(o.y/.62),u=(abs(N.x)>abs(N.z)?o.z:o.x)/1.25+hash(vec2(row,3.)),e=min(min(v,1.-v)*.62,min(fract(u),1.-fract(u))*1.25),j=(1.-smoothstep(.012,.06,e))*(1.-smoothstep(.5,.8,abs(up)));float worn=smoothstep(.55,.80,up);vec2 q=vec2(o.x/1.45,o.z/1.05+.5*mod(floor(o.x/1.45),2.)),fq=fract(q);float seam=min(min(fq.x,1.-fq.x)*1.45,min(fq.y,1.-fq.y)*1.05),gap=1.-smoothstep(.02,.10,seam+.05*(tex(p.xz*.8).r-.4)),one=hash(floor(q)),m=tex(p.xz*.21).r;
        vec3 a=skin(N,up)*(.82+.34*hash(vec2(floor(u),row)))*(1.-.6*j),flag=mix(vec3(.40,.37,.33),vec3(.58,.54,.46),one)*(.55+.55*tex(p.xz*.9+one).r+.3*m);flag=mix(flag,mix(vec3(.13,.12,.09),vec3(.20,.24,.10),m),gap*.85);flag=mix(flag,vec3(.24,.27,.12),smoothstep(.62,.80,m+.18*smoothstep(3.,5.5,abs(o.x)))*.7);a=mix(a,flag,worn);
        a*=mix(.55,1.,smoothstep(${fix(R.WATER)},${fix(R.WATER+1.1)},p.y));gl_FragColor=vec4(haze(a*day(N,s.x,clouds(p.xz)*under(p.xz)),p),1.);}`}));
    m.position.set(B.x,0,zc);m.updateMatrix();still(m);
  })();

  // ==================== small stones that hop as a wave goes by ====================
  (()=>{
    const N=420,BOX=70,g=new THREE.InstancedBufferGeometry(),s=new THREE.IcosahedronGeometry(1,0),a=new Float32Array(N*4);for(let i=0;i<N;i++)a.set([rnd()*BOX,rnd()*BOX,rnd(),rnd()],i*4);g.setAttribute('position',s.attributes.position);g.setAttribute('normal',s.attributes.normal);g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
    still(new THREE.Mesh(g,shader({vertexShader:`attribute vec4 a;varying vec3 p,n;void main(){vec2 q=mod(a.xy-cameraPosition.xz+${BOX/2}.,${BOX}.)-${BOX/2}.+cameraPosition.xz;float size=(.035+.13*a.z*a.z*a.z)*step(abs(q.x-cameraPosition.x),${BOX/2-1}.),hop=0.,spin=a.w*6.;
      for(int i=0;i<${R.WAVES};i++){vec4 w=waves[i];if(w.w<=0.)continue;float r=length(q-w.xy),h=w.w*min(1.4,2.5/(1.+r/420.))*(.35+1.5*a.w),T=2.*sqrt(2.*h/9.8),e=(w.z-r+3.)/${fix(R.QUICK)};if(e>0.&&e<T*1.6){float k=e<T?e:(e-T)*2.;float H=e<T?h:h*.18;hop=max(hop,4.*H*(k/T)*(1.-min(1.,k/T)));spin+=e*(4.+9.*a.z);}}
      float c=cos(spin),z=sin(spin);vec3 m=position*vec3(1.,.72,1.2)*size,v=normal;m.xy=mat2(c,z,-z,c)*m.xy;m.yz=mat2(c,z,-z,c)*m.yz;v.xy=mat2(c,z,-z,c)*v.xy;v.yz=mat2(c,z,-z,c)*v.yz;p=vec3(q.x,ground(q)+size*.3+hop,q.y)+m;n=v;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:'varying vec3 p,n;void main(){vec3 N=normalize(n);gl_FragColor=vec4(haze(vec3(.42,.38,.32)*(.7+.6*tex(p.xz*.7+p.y).r)*plainLight(p,N,.8,under(p.xz)),p),1.);}'})));
  })();

  // ==================== dust, earth, water in the air ====================
  // puff({x, y, z, vx, vy, vz, size, grow, life, kind, k}): kind 0 dust, 1 water, 2 smoke-dark earth. The oldest goes for a new one.
  const puffs=(()=>{
    const N=340,g=new THREE.InstancedBufferGeometry(),l=Array.from({length:N},()=>({t:1,life:0})),a=new Float32Array(N*4),b=new Float32Array(N*4);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);const Aa=new THREE.InstancedBufferAttribute(a,4),Bb=new THREE.InstancedBufferAttribute(b,4);for(const q of [Aa,Bb])q.setUsage(THREE.DynamicDrawUsage);g.setAttribute('a',Aa);g.setAttribute('b',Bb);g.instanceCount=0;
    const m=new THREE.Mesh(g,shader({transparent:true,depthWrite:false,uniforms:paste.u,vertexShader:`attribute vec4 a,b;varying vec2 u;varying vec3 p;varying vec4 q;void main(){u=position.xy;q=b;vec3 v=normalize(a.xyz-cameraPosition),x=normalize(vec3(-v.z,0.,v.x));p=a.xyz+(x*u.x*1.15+cross(x,v)*u.y)*a.w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:HIS+`varying vec2 u;varying vec3 p;varying vec4 q;void main(){float r=dot(u,u);if(r>1.||q.x<.004)discard;float s=q.z,B=s*6.+t*.12*(s-.5);mat2 M=mat2(cos(B),sin(B),-sin(B),cos(B));vec2 w=M*u;float n=tex(w*.17+s*9.).r*.55+tex(w*.47+s*5.).r*.45,wetly=step(.5,q.y)*step(q.y,1.5),e=wetly>.5?smoothstep(.50,.72,tex(w*.62+s*3.).r*.6+n*.5+.12-.25*r)*(1.-r):smoothstep(.30,.62,n+.18-.34*r)*(1.-r);
        float g=ground(p.xz);e*=q.x*smoothstep(0.,.35,p.y-g+.1)*smoothstep(1.,4.,distance(cameraPosition,p))*smoothstep(0.,clamp(q.w*.6,.4,14.),himAt(gl_FragCoord.xy/px)-1./gl_FragCoord.w);if(e<.004)discard;vec3 c=q.y<.5?mix(vec3(.46,.39,.28),vec3(.86,.78,.62),clamp(.45+.5*u.y+.7*(n-.42),0.,1.)):q.y<1.5?vec3(.80,.86,.88):mix(vec3(.17,.14,.11),vec3(.42,.36,.28),clamp(.45+.5*u.y+.7*(n-.42),0.,1.));
        vec3 N=normalize(vec3(u.x*.5,.8+.4*u.y,0.));gl_FragColor=vec4(haze(c*(plainLight(p,N,1.,.45+.55*under(p.xz))*.72),p),e);}`}));
    m.frustumCulled=false;m.renderOrder=5;scene.add(m);let next=0;
    return {add(o){const q=l[next++%N];Object.assign(q,{t:0,seed:rnd(),vx:0,vy:0,vz:0,grow:1,drag:1.5,fall:0,kind:0,k:.8},o);},
      step(dt){let n=0;for(const q of l){if(q.t>=q.life)continue;q.t+=dt;const f=exp(-q.drag*dt);q.vx*=f;q.vz*=f;q.vy=q.vy*f-q.fall*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.size+=q.grow*dt*exp(-q.t*1.2);const e=q.t/q.life;if(e>=1)continue;a.set([q.x,q.y,q.z,q.size],n*4);b.set([q.k*min(1,q.t/(.07*q.life+.02))*(1-e)**1.3,q.kind,q.seed,q.size],n*4);n++;}g.instanceCount=n;Aa.needsUpdate=Bb.needsUpdate=true;m.visible=n>0;},
      clear(){for(const q of l)q.t=q.life;}};
  })();

  // ==================== rocks that fall from him ====================
  const rocks=(()=>{
    const N=10,k=level.KINDS[3],f=k.field.at,m=new THREE.InstancedMesh(shape(caveMesh(k.field,f),f,grad(f)),shader({vertexShader:'attribute vec2 sh;varying vec3 p,n,o;varying vec2 s;varying float id;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(instanceMatrix)*normal);o=position*length(instanceMatrix[1].xyz);s=sh;id=.2;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:STONE+'void main(){vec3 N=normalize(n);float up=N.y;vec3 a=skin(N,up);gl_FragColor=vec4(haze(a*day(N,s.x,clouds(p.xz)*under(p.xz)),p),1.);}'}),N),X=new M4(),q=new THREE.Quaternion(),e=new THREE.Euler();m.frustumCulled=false;m.count=0;scene.add(m);
    return {N,draw(l){let n=0;for(const r of l){if(n>=N)break;m.setMatrixAt(n++,X.compose(P.set(r.x,r.y,r.z),q.setFromEuler(e.set(r.a,r.b,r.a*.6)),Q.setScalar(r.size)));}m.count=n;m.instanceMatrix.needsUpdate=true;}};
  })();

  // ==================== the light at his foot ====================
  // The lantern of the first camp: small and warm, seen from far.
  const lamp=(()=>{
    const u={at:{value:new V4()},on:{value:1}},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader({transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,uniforms:u,vertexShader:'uniform vec4 at;varying vec2 u;varying float d;void main(){u=position.xy;vec4 c=viewMatrix*vec4(at.xyz,1.);d=-c.z;c.xyz*=1.-min(.5,7./max(d,1.));float s=max(.8,-c.z*.030);c.xy+=u*s;gl_Position=projectionMatrix*c;}',
      fragmentShader:'uniform vec4 at;uniform float on;varying vec2 u;varying float d;void main(){float r=length(u);if(r>1.)discard;float f=.86+.09*sin(t*7.3)+.05*sin(t*17.);gl_FragColor=vec4((vec3(1.,.56,.20)*pow(1.-r,3.)*.85+vec3(1.,.86,.58)*exp(-r*r*90.)*1.2)*f*on*at.w,1.);}'}));m.frustumCulled=false;m.renderOrder=7;scene.add(m);return u;})();

  // ==================== each picture ====================
  const trail=[];let mark=0;const D=[0,1,2,3,4,5,6,7,8].map(()=>[new V3(),new V3()]);
  // His bones, as they stand over this plain: [part, from, to (his units, from its joint), thick at both ends].
  const BONES=[['footL',[0,-40,-60],[0,-55,140],58,62],['footR',[0,-40,-60],[0,-55,140],58,62],['shinL',[0,0,0],[0,-230,0],50,56],['shinR',[0,0,0],[0,-230,0],50,56],['thighL',[0,0,0],[0,-240,0],62,50],['thighR',[0,0,0],[0,-240,0],62,50],['pelvis',[0,-40,0],[0,330,0],100,125],['armL',[0,0,0],[20,-330,0],44,40],['armR',[0,0,0],[-20,-330,0],44,40]];
  function shadows(S){
    const p=S.pose;if(!p)return;const to=PU.sun.value,l=max(.09,to.y),X=-to.x/l,Z=-to.z/l,[x,z,a]=R.way(S.s),s=sin(a),c=cos(a),soft=.05/l;
    BONES.forEach(([n,q0,q1,r0,r1],i)=>{const o=p.at[n],f=q=>{const w=giantWalk.spin(o.slice(3),q),u=(o[0]+w[0])*R.own,y=max(0,(o[1]+w[1])*R.own),e=(o[2]+w[2])*R.own;return [x+u*c+e*s+X*y,z-u*s+e*c+Z*y,y];},A0=f(q0),B0=f(q1),A1=U.limbA.value[i],B1=U.limbB.value[i];
      A1.set(A0[0],A0[1],r0*R.own,2.5+min(40,(A0[2]+B0[2])*.5*soft));B1.set(B0[0],B0[1],r1*R.own,S.shade===undefined?1:S.shade);});
  }
  // S: {prints, waves, horse, falls ..}: veteran-ride-play.js.
  function view(camera,dt,S){
    const at=camera.position;S.prints.map(q=>[hypot(q.x-at.x,q.z-at.z),q]).sort((a,b)=>a[0]-b[0]).slice(0,R.PRINTS).forEach(([,q],i)=>U.prints.value[i].set(q.x,q.z,sin(q.a)*q.deep,cos(q.a)*q.deep));for(let i=S.prints.length;i<R.PRINTS;i++)U.prints.value[i].set(0,0,0,0);
    for(let i=0;i<R.WAVES;i++){const q=S.waves[i];if(q)U.waves.value[i].set(q.x,q.z,q.r,q.k);else U.waves.value[i].w=0;}
    for(let i=0;i<FALLS;i++){const q=S.rocks.filter(r=>r.shade>0)[i];if(q)U.falls.value[i].set(q.tx,q.tz,q.size*1.3,q.shade);else U.falls.value[i].w=0;}
    const h=S.horse,on=h.state.st!=='none',b=h.state.born,g=h.h;mark-=dt*(1+g.v*.12);if(on&&!g.air&&mark<=0){mark=.22;trail.unshift({x:g.x,z:g.z,k:.35+.65*min(1,g.v/14)});if(trail.length>TRAIL-1)trail.pop();}
    for(let i=0;i<TRAIL;i++){const e=i?trail[i-1]:on?{x:g.x,z:g.z,k:(g.air?0:.35+.65*min(1,g.v/14))*b}:null,w=U.trail.value[i];if(e){if(i)e.k*=exp(-dt*1.1);w.set(e.x,e.z,e.k,0);}else w.set(0,0,0,0);}
    U.mine.value.set(on?g.x:at.x,on?g.z:at.z,0,on?b/(1+max(0,g.y-S.ground(g.x,g.z))*.7):.7);
    shadows(S);puffs.step(dt);rocks.draw(S.rocks);lamp.at.value.set(S.lamp.x,S.lamp.y,S.lamp.z,S.lampOn*R.ease(3,16,hypot(at.x-S.lamp.x,at.y-S.lamp.y,at.z-S.lamp.z)));
    camera.updateMatrixWorld();water.u.view.value.copy(camera.projectionMatrix).multiply(T.copy(camera.matrixWorld).invert());
    level.plain.view(camera,dt);
  }
  return {view,him,out,end,night,puff:puffs.add,puffs,U,pic,paste,water,shadows,alone,get eye(){return eye;}};
}
