'use strict';
// HOW HIS ROCK LOOKS NEAR YOU (?level=full; browser only). giantCubes(world, scene, shared): the cubes of fine rock (near.js) in his own rock shader (giant.js), so that they are the same
// rock as the rest of him; world: giantScene (docs/concepts/stone-giant/scene.js). The nearer, the more it is what it really is: its own normals, stones, cracks, grass on what lies flat;
// with distance it sinks back into the far surface (vertex: gap), and at CUT it ends, where he himself begins: he is cut away inside that ball (hole).
// All the light is his world's (scene.js: U, sunlight, air); here only the shadow of the near rock on itself is added (nearMap).
const giantCubes=(world,scene,shared)=>{
  const {min,max}=Math,V3=THREE.Vector3,V4=THREE.Vector4,M4=THREE.Matrix4,giant=world.giant,own=giant.mesh.material,K=giantSkin;
  const D=2048,shade=new THREE.WebGLRenderTarget(D,D);shade.depthTexture=new THREE.DepthTexture(D,D,THREE.UnsignedIntType);
  // cuts: how far each part of him is cut away round you: as far as there are cubes of it (middle.js: farther than the near ones); lie: there this one's cubes lie on him. hole: your eyes in the world and how far the near cubes go; here: frame -> world; eyeAt3: your eyes in the frame; rim: from how far to how far this level is seen (m); spot: his joint and the cube's corner in his units.
  const U={...own.uniforms,here:{value:new M4()},hole:{value:new V4(0,0,0,0)},ring:{value:new V4(0,17,0,80)},spot:{value:new V3()},eyeAt:{value:new V3()},eyeW:{value:new V3()},nearMap:{value:shade.depthTexture},nearMat:{value:new M4()},cut:{value:80},lie:{value:80},headCut:{value:0},cuts:{value:new Float32Array(giant.uniforms.joints.value.length).fill(0)},...giantRock.uniforms(shared)};
  // ---------- he himself: cut away where the cubes are ----------
  const plain=own.fragmentShader,patch=(m,all)=>{if(!m||m.userData.cut)return;m.userData.cut=true;const each=typeof giantFast!=='undefined'&&giantFast.on;/* EACH PART: cut away as far as its own cubes go */for(const k of ['hole','cuts','headCut','colorMap','surfaceMap','rockNormal','dotAt'])m.uniforms[k]=U[k];
    m.fragmentShader=giantRock.dress(m.fragmentShader,false).replace('void main(){','uniform vec4 hole;uniform float headCut;'+(all?'uniform float cuts['+giant.uniforms.joints.value.length+'];':'')+'void main(){{vec3 o=vW-hole.xyz;float r='+(all?each?'cuts[int(vI.x+.5)]':'max(hole.w,cuts[int(vI.x+.5)])':each?'headCut':'hole.w')+';if(dot(o,o)<r*r)discard;}');m.needsUpdate=true;};
  patch(own,true);if(giant.head)patch(giant.head.mesh.material,false);

  // ---------- the same shader, changed where it has to know better ----------
  const bad=[],text=far=>{let t=giantRock.dress(plain,true);for(const [a,b] of far?giantCubes.FAR:giantCubes.CHANGES){if(!t.includes(a))bad.push(a);t=t.replace(a,()=>b);}return t;};
  // (Your eyes in his world: what is near is drawn in your frame.)
  const frag=giantCubes.eyes(text(false));
  if(bad.length)console.error('giant: his shader has changed, look.js does not find: '+bad.join(' | '));
  const vertex=`attribute vec3 base;attribute float gap;attribute vec4 info;uniform mat4 here;uniform vec3 spot,eyeAt;uniform float lie,bone;varying vec3 vW,vN,vL,vP,vG,vF,vC;varying vec4 vI;varying float vK,vS,vO;
    void main(){vec3 p=position,f=(modelMatrix*vec4(p,1.)).xyz;float r=distance(f,eyeAt),far=smoothstep(.45*lie,.96*lie,r);
      p-=base*gap*far;vC=p;vK=1.-smoothstep(.55*lie,.98*lie,r);vO=gap;vS=info.w;f=(modelMatrix*vec4(p,1.)).xyz;vF=f;vW=(here*vec4(f,1.)).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vL=base;vG=normal;vP=spot+p*.1;vI=vec4(bone,info.xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const mat=new THREE.ShaderMaterial({uniforms:{...U,bone:{value:0}},vertexShader:vertex,fragmentShader:frag});
  const depth=new THREE.ShaderMaterial({uniforms:{ring:U.ring,eyeAt:U.eyeAt},side:THREE.DoubleSide,vertexShader:'varying vec3 vF;void main(){vF=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec4 ring;uniform vec3 eyeAt;varying vec3 vF;void main(){float r=distance(vF,eyeAt);if(r<ring.x||r>ring.y+1.)discard;gl_FragColor=vec4(1.);}'});

  // MASK: the near rock once more in his world, before all else and only as depth, a dot narrower than it is: what lies behind it is not painted there at all (it is most of the picture when you hang on a wall).
  const mask=new THREE.ShaderMaterial({uniforms:{...U,ring:{value:new V4()}},colorWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec3 base;attribute float gap;attribute vec4 info;uniform vec3 eyeW;uniform float lie,dotAt;varying float vR,vM;
    void main(){vec3 p=position,f=(modelMatrix*vec4(p,1.)).xyz;float r=distance(f,eyeW);p-=base*gap*smoothstep(.45*lie,.96*lie,r)+normal*r*dotAt*1.6;vR=r;vM=info.w;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);if(gl_Position.w>0.)gl_Position.z=max(gl_Position.z,-gl_Position.w*.9999);}`,
    fragmentShader:'uniform vec4 ring;varying float vR,vM;void main(){if(vM>.99/* (metal is not drawn there: tech.js) */||vR>ring.y-1.7||vR<ring.x)discard;gl_FragColor=vec4(1.);}'});
  let top=giant.mesh;while(top.parent)top=top.parent;const masks=new THREE.Group();top.add(masks);
  const all=new Set(),group=new THREE.Group(),shades=new THREE.Scene();scene.add(group);
  const S={shown:[0,0,0],bad,tris:0,tufts:null,meadow:null},fast=typeof giantFast!=='undefined'&&giantFast.on?giantFast.cubes({world,U,S,wide:K.wide,vertex,frag,masks,group,shades}):null;/* FAST */   // tufts: giantTufts, what grows on the finest cubes
  function show(c){
    if(fast){const r=c.data,keep={pos:r.pos,nor:r.nor,info:r.info};if(fast.show(c,r)===false)return false;/* ROWS: no row free */c.mesh=c.fast;all.add(c);S.tris+=r.idx.length/3;if(c.level===0&&S.tufts)S.tufts.grow(c,keep,true);else if(S.meadow)S.meadow.sow(c,keep,c.part,true);return;}   // FAST
    const g=new THREE.BufferGeometry(),r=c.data,a=(n,v,k)=>g.setAttribute(n,new THREE.BufferAttribute(v,k));a('position',r.pos,3);a('normal',r.nor,3);a('base',r.base,3);a('gap',r.gap,1);a('info',r.info,4);g.setIndex(new THREE.BufferAttribute(r.idx,1));
    g.boundingSphere=new THREE.Sphere(new V3(1,1,1).multiplyScalar(K.wide(c.level)/2),K.wide(c.level)*.9+3);
    const m=new THREE.Mesh(g,mat),h=giant.uniforms.home.value[c.part],spot=new V3(h.x+c.x/10,h.y+c.y/10,h.z+c.z/10);m.matrixAutoUpdate=false;
    const rim=()=>{const s=S.shown,l=c.level;U.ring.value.set(l?s[l-1]:-1,s[l],l,0);};
    m.onBeforeRender=()=>{rim();U.spot.value.copy(spot);U.lie.value=Math.max(S.shown[2],U.cuts.value[c.part],1);mat.uniforms.bone.value=c.part;mat.uniformsNeedUpdate=true;};
    const q=new THREE.Mesh(g,depth);q.matrixAutoUpdate=false;q.onBeforeRender=()=>{rim();depth.uniformsNeedUpdate=true;};shades.add(q);c.shade=q;const k0=new THREE.Mesh(g,mask);k0.matrixAutoUpdate=false;k0.renderOrder=-9;k0.onBeforeRender=()=>{const s=S.shown,l=c.level;mask.uniforms.ring.value.set(l?s[l-1]:-1,s[l],l,0);U.lie.value=Math.max(s[2],U.cuts.value[c.part],1);mask.uniformsNeedUpdate=true;};masks.add(k0);c.mask=k0;c.mesh=m;group.add(m);all.add(c);c.green=c.level===0&&S.tufts?S.tufts.grow(c,r):[];for(const k of c.green)group.add(k);S.tris+=r.idx.length/3;if(S.meadow)S.meadow.sow(c,r);for(const k of ['pos','nor','base','gap','info','idx'])r[k]=null;
  }
  function hide(c){if(!all.has(c))return;if(S.meadow)S.meadow.mow(c);all.delete(c);if(fast){S.tris-=c.fast.count/3;if(S.tufts)S.tufts.gone(c);fast.hide(c);c.mesh=null;return;}/* FAST */S.tris-=c.mesh.geometry.index.count/3;c.mesh.geometry.dispose();group.remove(c.mesh);for(const k of c.green){group.remove(k);k.geometry.dispose();}shades.remove(c.shade);masks.remove(c.mask);c.mesh=c.shade=c.mask=null;}
  // Once a picture. near: giantNear; here: frame -> world (Matrix4); eye: your eyes in the frame. How far each level is seen grows softly as cubes come in, and never past what is there.
  const lamp=new THREE.OrthographicCamera(-1,1,1,-1,1,400),sun=new V3(),inv=new M4(),o=new V3();
  function view(near,here,eye,dt,camera){
    if(fast)return each(near,here,eye,dt,camera);   // FAST
    const F=near.S.far,L=[15,40,80];for(let l=0;l<3;l++){let to=min(L[l],max(0,F[l]-1.5));if(to<3)to=0;S.shown[l]=min(to,S.shown[l]+dt*(l?60:25));}
    // (A finer level only inside a coarser one.)
    S.shown[1]=max(S.shown[1],0);if(S.shown[2]<S.shown[1]||S.shown[2]<S.shown[0])S.shown[2]=min(min(L[2],max(0,F[2]-1.5)),max(S.shown[0],S.shown[1],S.shown[2]));
    U.cut.value=max(1,S.shown[2]);U.here.value.copy(here);U.eyeAt.value.copy(eye);o.copy(eye).applyMatrix4(here);U.eyeW.value.copy(o);U.hole.value.set(o.x,o.y,o.z,S.shown[2]);
    for(const c of all){const q=near.parts.get(c.part);if(!q||!q.e){c.mesh.visible=c.shade.visible=c.mask.visible=false;for(const k of c.green)k.visible=false;continue;}const s=S.shown;c.mesh.visible=c.shade.visible=c.mask.visible=c.level?s[c.level]>s[c.level-1]:s[0]>0;
      c.mesh.matrix.copy(q.back).multiply(M.makeTranslation(c.x,c.y,c.z));c.mesh.matrixWorldNeedsUpdate=true;c.mask.matrix.multiplyMatrices(here,c.mesh.matrix);c.shade.matrix.copy(c.mesh.matrix);c.shade.matrixWorldNeedsUpdate=true;for(const k of c.green){k.visible=c.mesh.visible;k.matrix.copy(c.mesh.matrix);k.matrixWorldNeedsUpdate=true;}}
  }
  const M=new M4();
  // FAST, EACH PART: the same, told for each part of him by itself: S.of(part) -> how far each level of it is seen. S.shown: of the one you are on: it goes on while the others go by. least: the smallest of all near you.
  const HEAD=giantWalk.PARTS.indexOf('head'),by=new Map(),NONE=[0,0,0],L=[15,40,80];S.of=n=>fast?by.get(n)||NONE:S.shown;S.least=()=>{let a=S.shown[2];for(const s of by.values())a=min(a,s[2]);return a;};
  const grown=(s,F,dt)=>{for(let l=0;l<3;l++){let to=min(L[l],max(0,F(l)-1.5));if(to<3)to=0;s[l]=min(to,s[l]+dt*(l?60:25));}if(s[2]<s[1]||s[2]<s[0])s[2]=min(min(L[2],max(0,F(2)-1.5)),max(s[0],s[1],s[2]));};
  function each(near,here,eye,dt,camera){dt=max(0,dt);
    const time=performance.now();for(const n of by.keys()){const q=near.parts.get(n);if(!q||!q.e)by.delete(n);}for(const [n,q] of near.parts){if(!q.e)continue;let s=by.get(n);if(!s){by.set(n,s=[0,0,0]);grown(s,l=>near.there(q,l,time),1e3);/* (near you all at once: all of it that is there) */}grown(s,l=>near.there(q,l,time),dt);}
    const own=by.get(near.S.on);if(own)for(let l=0;l<3;l++)S.shown[l]=own[l];else grown(S.shown,l=>near.S.far[l],dt);
    U.cut.value=max(1,S.shown[2]);U.here.value.copy(here);U.eyeAt.value.copy(eye);o.copy(eye).applyMatrix4(here);U.eyeW.value.copy(o);U.hole.value.set(o.x,o.y,o.z,S.shown[2]);U.headCut.value=S.of(HEAD)[2];fast.view(near,eye,camera);
  }
  // The near rock's shadow on itself, seen from the sun.
  function shadow(renderer,eye,wide=34){
    sun.copy(world.SUN).transformDirection(inv.copy(U.here.value).invert());lamp.left=lamp.bottom=-wide;lamp.right=lamp.top=wide;lamp.updateProjectionMatrix();
    // (In whole dots, so that its edges stand still.)
    const step=2*wide/D*8,x=Math.round(eye.x/step)*step,y=Math.round(eye.y/step)*step,z=Math.round(eye.z/step)*step;lamp.position.set(x,y,z).addScaledVector(sun,200);lamp.lookAt(x,y,z);lamp.updateMatrixWorld();
    U.nearMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse);
    const was=renderer.getRenderTarget();renderer.setRenderTarget(shade);renderer.clear();renderer.render(shades,lamp);renderer.setRenderTarget(was);
  }
  return {S,U,mat,group,show,hide,view,shadow,patch,all,shade,shades/* VET */,vertex,text,fast};
};
giantCubes.eyes=s=>'uniform vec3 eyeW;\n'+s.replace(/cameraPosition/g,'eyeW');
// What is changed in his fragment shader (after rock.js): [what is there, what comes in its place]. vK: 1 near .. 0 as far as he himself. CHANGES: the near cubes, drawn in your frame; FAR: the coarse ones behind them, drawn in his world.
{const SKIN=['n=normalize(vL);float open=vI.y','n=normalize(mix(vL,vG,vK*.92));float open=vI.y'],RIM=(t,w)=>['void main(){','void main(){if(vS>1.5)discard;{float r=distance(vF,eyeAt),t=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00583))))*'+t+';if(r>ring.y-t||r<ring.x-'+w+')discard;}'];
giantCubes.CHANGES=[
  ['uniform mat4 joints[',`uniform sampler2D nearMap;uniform mat4 nearMat;uniform vec4 ring;varying vec3 vF;uniform vec3 eyeAt;
    // His shadow, from a little outside (his far surface lies up to a few metres off this one), and that of the near rock.
    float nearSun(vec3 w,vec3 n){float s=shadowed(w+n*4.+sun*5.,3.);vec3 q=(nearMat*vec4(vF+vG*.10,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0004,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}
      vec2 e=smoothstep(vec2(.5),vec2(.42),abs(q.xy-.5));return s*mix(1.,a/8.,e.x*e.y);}
    uniform mat4 joints[`],RIM('(ring.z>1.5?0.:1.6)','1.8'),SKIN,['SUNLIGHT','nearSun(vW,normalize(vN))']];
giantCubes.FAR=[['uniform mat4 joints[','uniform vec4 ring;varying vec3 vF;uniform vec3 eyeAt;\n    uniform mat4 joints['],RIM('3.','ring.w'),SKIN,['SUNLIGHT','shadowed(vW+normalize(vN)*4.+sun*5.,3.)']];}

// ---------- the plain near you ----------
// The ground you stand on (fullBody: land), in his world's own colours (scene.js: SKIN, with the footprints), with grass; only while you are down there. body: fullBody.
const giantGround=(world,scene,cubes,shared,body)=>{
  const M4=THREE.Matrix4,V3=THREE.Vector3,TILE=32,N=17,{U,TILE:SIDE}=world,tiles=new Map(),group=new THREE.Group();scene.add(group);
  const near=o=>{const m=world.shader(o);m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;};
  // back: his place on the plain -> frame; along: how far he has come.
  const own={here:cubes.U.here,eyeW:cubes.U.eyeW,eyeAt:cubes.U.eyeAt,cut:cubes.U.cut,back:{value:new M4()},along:{value:0},from:{value:new V3()},colorMap:shared.colorMap};
  const mat=near({side:THREE.DoubleSide,uniforms:own,vertexShader:'uniform mat4 here;varying vec3 vF,vW,vN,vC;void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vC=position;vW=(here*f).xyz;vN=normalize(mat3(here)*mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'#define EARTH\n'+world.SKIN+`uniform sampler2D colorMap;uniform vec3 eyeAt;uniform float cut;varying vec3 vF,vW,vN,vC;void main(){float r=distance(vF,eyeAt);if(r>cut)discard;vec3 far=skin(vW);float k=1.-smoothstep(20.,70.,r);
      vec4 a=grain(vC*.5+3.),b=grain(vC*2.),c=grain(vC*8.+1.),d=grain(vC.zxy*32.+5.);vec3 n=normalize(vN-(a.xyz*.10+b.xyz*.16+c.xyz*.10*k));float l=dot(texture2D(colorMap,vC.xz*.25).rgb,vec3(.4));
      vec3 g=mix(vec3(.040,.066,.018),vec3(.118,.138,.044),a.a*.35+b.a*.3+c.a*.35)*(.55+.8*d.a);g=mix(g,vec3(.115,.082,.050)*(.35+1.5*l),max(smoothstep(.62,.74,a.a*.5+b.a*.5),smoothstep(.35,.7,dSoil)));
      vec3 near=g*(sunCol*max(0.,dot(n,sun))*shadowed(vW+vec3(0.,1.5,0.),4.)+skyCol*.65);gl_FragColor=vec4(show(air(mix(far,near,k*.85),vW)),1.);}`});
  const S0=body.S;const show=(i,j)=>{const k=i+'.'+j;let t=tiles.get(k);if(t)return t;const p=[],n=[],id=[],s=TILE/(N-1),x0=i*TILE,z0=j*TILE,go=S0.base-body.now().s,h=(a,b)=>body.land(x0+a*s,z0+b*s+go),y=h(8,8);
    for(let b=0;b<N;b++)for(let a=0;a<N;a++){p.push(a*s,h(a,b)-y,b*s);const v=new V3(h(a-.5,b)-h(a+.5,b),s,h(a,b-.5)-h(a,b+.5)).normalize();n.push(v.x,v.y,v.z);if(a&&b){const q=b*N+a;id.push(q-N-1,q-1,q,q-N-1,q,q-N);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(id);t=new THREE.Mesh(g,mat);t.matrixAutoUpdate=false;t.frustumCulled=false;t.at=[x0,y,z0];group.add(t);tiles.set(k,t);return t;};
  // Grass: always the same blades at the same place, 26 m round you.
  const WIDE=52,blades=(()=>{const g=new THREE.InstancedBufferGeometry(),n=30000,a=new Float32Array(n*4);let s=77;const rnd=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-.7,.5,0,.7,.5,0,0,1,0],3));g.setIndex([0,1,2,1,3,2,2,3,4]);
    for(let i=0;i<n;i++)a.set([rnd()*WIDE,rnd()*WIDE,rnd(),rnd()],i*4);g.setAttribute('spot',new THREE.InstancedBufferAttribute(a,4));
    const m=new THREE.Mesh(g,near({side:THREE.DoubleSide,uniforms:own,vertexShader:world.earth.glsl.head(world.RIVER)+`attribute vec4 spot;uniform mat4 back;uniform float along,time;uniform vec3 from,sunCol,skyCol;varying vec3 vC;
      void main(){vec2 q=mod(spot.xy-from.xz+${WIDE/2}.,${WIDE}.)-${WIDE/2}.+from.xz;float r=distance(q,from.xz);dent(q+vec2(0.,along));float y=dH+.16*sin(q.x*.21+.5)*sin(q.y*.17)+.05*sin(q.x*.9+q.y*.6),on=(1.-smoothstep(${WIDE/2-6}.,${WIDE/2}.,r))*(1.-smoothstep(.2,.5,dSoil)),h=position.y,t=spot.z*6.2832;vec2 d=vec2(cos(t),sin(t));float bend=.3+.35*spot.w+.13*sin(time*1.4+q.x*.35+q.y*.2);
        vec3 p=vec3(q.x,y-.03,q.y)+(vec3(-d.y,0.,d.x)*position.x*.012*(1.+r*.09)+vec3(d.x*bend*h*h,h,d.y*bend*h*h)*(.2+.28*fract(spot.w*7.)))*on;vC=mix(vec3(.040,.070,.016),vec3(.118,.142,.046),spot.w*.7+.3*h)*(.35+.75*h)*(sunCol*(.45+.45*h)+skyCol*.6);gl_Position=projectionMatrix*viewMatrix*back*vec4(p,1.);}`,
      fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(show(vC),1.);}'}));m.frustumCulled=false;group.add(m);return m;})();
  let was=NaN;
  // Once a picture. p: where you are, in the frame.
  function view(p){
    const S=body.S;group.visible=S.low&&!S.rides;if(!group.visible)return;/* (VET: the ride has a plain of its own) */if(was!==S.base+body.trodden){was=S.base+body.trodden;for(const t of tiles.values()){group.remove(t);t.geometry.dispose();}tiles.clear();}
    // (Told from where you got onto the plain, so that it lies still while he goes on.)
    const f=M.makeTranslation(0,0,body.now().s-S.base).multiply(body.frame()),b=own.back.value.copy(f).invert(),q=new V3(p.x,p.y,p.z).applyMatrix4(f),R=84;own.from.value.copy(q);own.along.value=S.along+S.base-body.now().s;blades.visible=q.y<30;
    for(const t of tiles.values())t.visible=false;
    for(let i=Math.floor((q.x-R)/TILE);i<=(q.x+R)/TILE;i++)for(let j=Math.floor((q.z-R)/TILE);j<=(q.z+R)/TILE;j++){if(Math.hypot(Math.max(0,i*TILE-q.x,q.x-(i+1)*TILE),Math.max(0,j*TILE-q.z,q.z-(j+1)*TILE))>R)continue;const t=show(i,j);t.visible=true;t.matrix.copy(b).multiply(M.makeTranslation(...t.at));t.matrixWorldNeedsUpdate=true;}
    if(tiles.size>90)for(const [k,t] of tiles)if(!t.visible){group.remove(t);t.geometry.dispose();tiles.delete(k);}
  }
  const M=new M4();
  return {view,group,tiles};
};

// ---------- his old roots (roots.js), as one sees them from afar ----------
const giantBark=(world,cubes,body)=>{
  let top=world.giant.mesh;while(top.parent)top=top.parent;const V3=THREE.Vector3,list=[];
  const mat=world.shader({uniforms:{ball:cubes.U.hole,dotAt:cubes.U.dotAt},vertexShader:'attribute vec2 way;varying vec3 vW,vN;varying vec2 vB;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;vB=way;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'#define EARTH\n'+world.SKIN+giantRock.BARK+`varying vec3 vW,vN;varying vec2 vB;uniform vec4 ball;uniform float dotAt;void main(){vec3 o=vW-ball.xyz;if(dot(o,o)<ball.w*ball.w)discard;vec4 m=grain(vW/90.);vec3 g;float e=bark(vec3(vB.x,vB.y,1.),distance(vW,cameraPosition)*dotAt,g);vec3 n=normalize(normalize(vN)-g*.8);
      vec3 c=mix(vec3(.034,.025,.018),vec3(.165,.125,.085),e);c=mix(c,vec3(.075,.105,.032)*(.5+.8*e),smoothstep(.1,.75,n.y+.5*(m.a-.5)));vec3 l=sunCol*max(0.,dot(n,sun))*shadowed(vW+n*3.,3.)+skyCol*(.6+.3*n.y);if(night>0.)l+=nightGlow(vW,n);gl_FragColor=vec4(show(air(c*l,vW)),1.);}`});
  for(const q of giantRoots.all){const p=[],nr=[],wy=[],id=[];
    for(const {line,sides} of q.tubes){let u=new V3(1,0,0),s=0;const o0=p.length/3,t=new V3(),v=new V3(),d=new V3();
      line.forEach((c,i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];t.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();if(!i&&Math.abs(t.x)>.9)u.set(0,0,1);u.addScaledVector(t,-u.dot(t)).normalize();v.crossVectors(t,u);if(i)s+=Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
        for(let k=0;k<=sides;k++){const f=k/sides*6.28319,r=c[3]*(1+(sides>9?.09*Math.sin(3*f+s*.05)+.05*Math.sin(5*f-s*.08):0));d.copy(u).multiplyScalar(Math.cos(f)).addScaledVector(v,Math.sin(f));p.push(c[0]+d.x*r,c[1]+d.y*r,c[2]+d.z*r);nr.push(d.x,d.y,d.z);wy.push(f*c[3],s);}
        if(i)for(let k=0;k<sides;k++){const e=o0+(i-1)*(sides+1)+k,g=e+sides+1;id.push(e,e+1,g,e+1,g+1,g);}});}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));g.setAttribute('way',new THREE.Float32BufferAttribute(wy,2));g.setIndex(id);
    const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;top.add(m);list.push([m,body.part(q.part)]);}
  const M=new THREE.Matrix4();
  return {list,view(){for(const [m,n] of list){m.matrix.copy(M.makeTranslation(0,0,body.S.along)).multiply(body.stand(n));m.matrixWorld.copy(m.matrix);}}};
};

// ---------- what grows on him, near you ----------
// He is drawn first, then the near rock over all of it: so what of his plants stands before that rock is drawn once more after it, with the same measure of depth; each piece only on its side of the ball (cubes: hole).
// (The wood of the ancient trees is only cut away: near you it is there as limbs, roots.js.)
// trees: more pairs, one for before the edge of the near rock, one for behind it (trees.js, meadow.js).
const giantGreen=(world,cubes,trees)=>{
  const {giant}=world,U={ball:cubes.U.hole,lens:{value:new THREE.Vector4()}},scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(),pairs=[],P=giant.plants;scene.matrixWorldAutoUpdate=false;
  const cut=(m,near)=>{m.uniforms={...m.uniforms,...U};m.fragmentShader=m.fragmentShader.replace('void main(){','uniform vec4 ball,lens;void main(){{float R=length(vec3((gl_FragCoord.xy/lens.xy*2.-1.)*lens.zw,1.))/gl_FragCoord.w;if(R'+(near?'>':'<')+'ball.w)discard;}');m.needsUpdate=true;};
  giant.group.traverse(m=>{if(!m.isMesh||m.userData.trees||m===giant.mesh||giant.head&&m===giant.head.mesh||!m.geometry.isInstancedBufferGeometry&&!(P&&m===P.wood)&&!(giant.tech&&m===giant.tech.mesh)||!m.material.fragmentShader)return;
    let near=null;if(!(P&&m===P.wood)){const o=m.material,k=new THREE.ShaderMaterial({uniforms:o.uniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader,side:o.side,transparent:o.transparent,depthWrite:o.depthWrite,alphaToCoverage:o.alphaToCoverage});
      // (Among them it is not black: light comes through the leaves.)
      k.fragmentShader=k.fragmentShader.replace('under=vI.w*smoothstep(-.9,.9,N.y+.35*n.y);','under=max(vI.w,.55)*(.45+.55*smoothstep(-.9,.9,N.y+.35*n.y));');cut(k,true);near=new THREE.Mesh(m.geometry,k);near.frustumCulled=false;near.matrixAutoUpdate=near.matrixWorldAutoUpdate=false;near.renderOrder=m.renderOrder;if(m.material.blending!==1){k.blending=o.blending;k.blendSrc=o.blendSrc;k.blendDst=o.blendDst;}if(o.defines)k.defines=o.defines;scene.add(near);pairs.push([m,near]);}
    if(!m.material.userData.cut)cut(m.material,false);});
  for(const q of trees||[]){scene.add(q[1]);pairs.push(q);}
  return {pairs,U,scene,cam,/* FAST */
    // Before he is drawn: how the picture is cut.
    size(w,h,camera){const t=Math.tan(camera.fov*Math.PI/360);U.lens.value.set(w,h,t*w/h,t);},
    draw(renderer,camera,eyes){
      if(cubes.S.shown[2]<4)return;cam.projectionMatrix.copy(camera.projectionMatrix);cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);cam.matrixAutoUpdate=cam.matrixWorldAutoUpdate=false;cam.matrixWorld.copy(eyes);cam.matrixWorldInverse.copy(eyes).invert();cam.position.setFromMatrixPosition(eyes);
      const c=P&&P.stats.close,all=[];for(const [m,near] of pairs){near.matrixWorld.copy(m.matrixWorld);near.geometry=m.geometry;near.visible=m.userData.close===undefined?m.visible:m.userData.close;const i=P?P.meshes.indexOf(m):-1;if(c&&i>=0&&i<2){all.push([m.geometry,m.geometry.instanceCount]);m.geometry.instanceCount=c[i];near.visible=c[i]>0;}}
      renderer.render(scene,cam);for(const [g,n] of all)g.instanceCount=n;
    }};
};

// ---------- tufts and vines near you: they show how he moves ----------
// The chains and springs of giant-grow.js (growRules), on the fine rock: chosen by place as each of the finest cubes comes in, always the same ones there. step: what tugs at them, and his speed, in your frame (carryMotion).
// bare(part, x, y, z, ny, die): JOURNEY: true: nothing grows here (iron, a door); a number: so many times more vines; or none.
const giantTufts=(world,cubes,bare)=>{
  const R=growRules,V3=THREE.Vector3,chains=R.chains(),tufts=R.tufts(),TAU=6.283185,joints=new THREE.DataTexture(chains.data,chains.width,chains.height,THREE.RGBAFormat,THREE.FloatType),all=new Map();joints.needsUpdate=true;
  const U={here:cubes.U.here,eyeW:cubes.U.eyeW,eyeAt:cubes.U.eyeAt,joints:{value:joints},tuft:{value:tufts.map(()=>new V3())}},shaped=(a,idx)=>[new THREE.Float32BufferAttribute(new Float32Array(a.length/4*3),3),new THREE.Float32BufferAttribute(a,4),new THREE.BufferAttribute(new Uint16Array(idx),1)];
  const material=(vertexShader)=>{const m=world.shader({side:THREE.DoubleSide,uniforms:U,vertexShader,fragmentShader:'uniform mat4 here;varying vec3 vC,vF;varying float vL;void main(){vec3 w=(here*vec4(vF,1.)).xyz;vec3 l=sunCol*vL*.55*shadowed(w+sun*4.,4.)+skyCol*.62;if(night>0.)l+=nightGlow(w,vec3(0.,1.,0.));gl_FragColor=vec4(show(vC*l),1.);}'});m.fragmentShader=giantCubes.eyes(m.fragmentShader);return m;};
  // A tuft: nine blades, a flower or two. (As giant-grow.js, tuftsAt.)
  const tuft=(()=>{const a=[],idx=[],B=9,S=4;for(let i=0;i<B;i++){const b=a.length/4;for(let k=0;k<=S;k++){a.push(i,k/S,-1,0,i,k/S,1,0);if(k){const q=b+k*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}}for(let i=0;i<B;i+=2){const b=a.length/4;for(const [x,y] of [[0,-.6],[.45,.1],[-.45,.1],[0,1]])a.push(i,1+y*.09,x,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return {g:shaped(a,idx),m:material(`uniform vec3 tuft[2],eyeAt;uniform float time;uniform mat4 here;uniform vec3 sun;attribute vec4 a,at,nor,tone;varying vec3 vC,vF;varying float vL;float die(float x){return fract(sin(x*12.9898+nor.w*78.233)*43758.5453);}
      void main(){vec3 o=(modelMatrix*vec4(at.xyz,1.)).xyz,n=mat3(modelMatrix)*nor.xyz,X=normalize(cross(abs(n.y)>.8?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),Y=cross(n,X);float h=die(a.x),k=die(a.x+9.),an=a.x*.7+h*2.,fern=tone.w,on=1.-fern*step(5.5,a.x),t=time;
        vec3 r=normalize(n*(.62+.5*k)+vec3(0.,.3,0.)+(X*cos(an)+Y*sin(an))*(.3+.5*h)),T=k>.5?tuft[1]:tuft[0];T+=.05*vec3(sin(t*3.1+an*3.),sin(t*2.3+h*20.),cos(t*2.7+k*20.));T/=1.+.12*length(T);
        float in_=dot(T,n);T-=n*min(0.,in_)*.95;r=normalize(r-n*dot(r,n)*clamp(-in_*.7,0.,.86));float far=length(eyeAt-o),wide=1.+max(0.,far-1.2)*.3,s=a.y,len=at.w*(.65+.6*k)*(1.-smoothstep(8.,12.,far))*on;
        vec3 d=normalize(r+T*min(s,1.)+vec3(0.,-.22*s*s,0.)),p=o+d*s*len,e=normalize(eyeAt-p),side=normalize(cross(d,e)+1e-5);
        if(a.w>.5){p+=side*a.z*.014*(1.-fern)*step(.72,die(3.));vC=mix(vec3(.55,.48,.24),vec3(.52,.48,.45),step(.75,die(4.)));}else{p+=side*a.z*wide*mix(.0046,.0105*(1.15-abs(s-.42)*1.6),fern)*(1.-.8*s*(1.-fern));vC=tone.rgb*(.45+.85*s)*(.8+.4*h);}
        vL=.3+.7*max(0.,dot(normalize(mat3(here)*n+vec3(0.,.5,0.)),sun));vF=p;gl_Position=len<.004?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`)};})();
  // A vine with its leaves, a beard of moss, a root: one chain. (As strandsAt.)
  const strand=(()=>{const a=[],idx=[],S=9;for(let i=0;i<=S;i++){a.push(i/S,-1,0,0,i/S,1,0,0);if(i){const q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}
    for(let j=1;j<=S;j++)for(const side of [-1,1]){const b=a.length/4,s=(j-.35*(side+1)/2)/S,w=.75+.25*Math.sin(j*2.4+side);a.push(s,side*.006,0,1, s,side*.032*w,.022*w,1, s,side*.032*w,-.024*w,1, s,side*.07*w,-.009*w,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return {g:shaped(a,idx),m:material(`uniform sampler2D joints;uniform vec3 eyeAt;uniform mat4 here;uniform vec3 sun;attribute vec4 a,at,nor,tone;varying vec3 vC,vF;varying float vL;
      vec3 J(float r,float j){return texture2D(joints,vec2((j+.5)/${chains.width}.,(r+.5)/${chains.height}.)).xyz;}
      vec3 bone(float s,float r,float b){float k=clamp(s,0.,1.)*${R.JOINTS}.,i=min(floor(k),${R.JOINTS-1}.),f=k-i,b0=floor(b),b1=mod(b0+1.,${R.BEARINGS}.);b0=mod(b0,${R.BEARINGS}.);return mix(mix(J(r+b0,i),J(r+b0,i+1.),f),mix(J(r+b1,i),J(r+b1,i+1.),f),fract(b));}
      void main(){vec3 o=(modelMatrix*vec4(at.xyz,1.)).xyz;float len=at.w,own=nor.w,v=tone.w,r=(len<.8?0.:len<1.7?1.:2.)*${R.BEARINGS}.+(own>.45?${R.ROWS}.:0.),far=length(eyeAt-o),b=nor.x;len*=1.-smoothstep(13.,16.5,far);
        float s=a.x,big=1.+max(0.,far-1.2)*.3;vec3 p=o+bone(s,r,b)*len,d=normalize(bone(s+.09,r,b)-bone(s-.09,r,b)+vec3(0.,-1e-4,0.)),e=normalize(eyeAt-p),side=normalize(cross(d,e)+1e-5);p+=side*sin(s*7.+own*40.)*.016*s*len;
        if(a.w>.5){float on=v<.5?step(fract(sin(s*91.7+a.y*300.+own*77.)*4375.5),.72):0.;p+=(side*a.y+d*a.z+e*.02*sin(s*50.+own*9.))*on*(.8+.5*own)*min(1.9,.8+.2*big);vC=tone.rgb*(.85+.5*fract(own*9.+s*3.));}
        else{p+=side*a.y*.0078*min(big,3.6)*(v>.5&&v<1.5?1.-.72*s*s:1.-.55*s);vC=v<.5?tone.rgb*.8+vec3(.03,.012,.006):tone.rgb*(v<1.5?.65+.75*s:1.);}
        vL=max(0.,dot(normalize(mat3(here)*(e+vec3(0.,.4,0.))),sun))*.6+.25;vF=p;gl_Position=len<.02?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}`)};})();
  // What grows in a cube: by the place of each point of its face.
  const fast=cubes.fast?giantFast.tufts(cubes.fast,[{shape:tuft.g,mat:tuft.m,far:12},{shape:strand.g,mat:strand.m,far:16.5}],cubes.S.shown):null;if(fast)for(const m of fast.meshes)cubes.group.add(m);   // FAST
  // (part: FAST: bit by bit: giantFast.later.)
  function grow(c,r,part){
    if(part===true){const j={i:0,T:[],S:[],until:0};giantFast.later(until=>{j.until=until;const l=grow(c,r,j);if(l)fast.grown(c,l);return !!l;},c,!!c.late);return;}
    const T=part?part.T:[],S=part?part.S:[],{pos,nor,info}=r,n=pos.length/3,die=(i,k)=>{const x=Math.sin(Math.round((pos[i*3]+c.x)*8)*12.9898+Math.round((pos[i*3+1]+c.y)*8)*78.233+Math.round((pos[i*3+2]+c.z)*8)*37.719+k*11.13+c.part)*43758.5453;return x-Math.floor(x);};
    for(let i=part?part.i:0;i<n;i++){if(part&&!(i&31)&&performance.now()>part.until){part.i=i;return null;}const ny=nor[i*3+1];if(info[i*4+3]>.5)continue;const q=die(i,0),flat=Math.max(0,Math.min(1,(ny-.35)/.4));if(q>=.035+.10*flat&&q<=1-(ny<-.15?.05:ny<.3?.012*(bare?12:1):0))continue;/* FAST: nothing grows from most points: told first (12: more than journey.js: VINES), and only then what costs more */const own=bare?bare(c.part,pos[i*3]+c.x,pos[i*3+1]+c.y,pos[i*3+2]+c.z,ny,die(i,9)):0;if(own===true)continue;const k=.75+.5*die(i,1);
      if(q<.035+.10*flat){const fern=die(i,2)<.22,dry=die(i,3)<.35;T.push(pos[i*3]-nor[i*3]*.02,pos[i*3+1]-ny*.02,pos[i*3+2]-nor[i*3+2]*.02,die(i,4)<.15?.2+.14*die(i,5):.1+.11*die(i,5), nor[i*3],ny,nor[i*3+2],die(i,6), ...(fern?[.045*k,.105*k,.026*k]:dry?[.20*k,.18*k,.065*k]:[.095*k,.15*k,.038*k]),fern?1:0);}
      else if(q>1-(ny<-.15?.05:ny<.3?.012*(own||1)/* JOURNEY: own: so many times more vines where one climbs */:0)){const v=die(i,2),b=((Math.atan2(nor[i*3],-nor[i*3+2])/TAU+1)%1)*R.BEARINGS,kind=v<.55?0:v<.8?1:2;S.push(pos[i*3]+nor[i*3]*.015,pos[i*3+1],pos[i*3+2]+nor[i*3+2]*.015,kind===1?.25+.4*die(i,5):kind?.4+.9*die(i,5):die(i,4)<.3?1.6+1.2*die(i,5):.6+die(i,5), b,0,0,die(i,6), ...(kind===1?[.12*k,.15*k,.05*k]:kind?[.13*k,.09*k,.05*k]:[.065*k,.12*k,.028*k]),kind);}}
    if(part)return [T,S];const l=[];for(const [d,q] of [[T,tuft],[S,strand]]){if(!d.length)continue;const g=new THREE.InstancedBufferGeometry(),b=new THREE.InstancedInterleavedBuffer(new Float32Array(d),12);g.setAttribute('position',q.g[0]);g.setAttribute('a',q.g[1]);g.setIndex(q.g[2]);['at','nor','tone'].forEach((k,i)=>g.setAttribute(k,new THREE.InterleavedBufferAttribute(b,4,i*4)));g.instanceCount=d.length/12;
      g.boundingSphere=new THREE.Sphere(new V3(8,8,8),16.5);const m=new THREE.Mesh(g,q.m);m.matrixAutoUpdate=false;l.push(m);}return l;
  }
  return {grow,gone:c=>fast.gone(c),
    // (Moved with his rock: cubes, view.)
    step(dt,tug,v){chains.step(dt,tug,v);for(const q of tufts)q.step(dt,tug,v);},view(){if(fast)fast.view();joints.needsUpdate=true;tufts.forEach((q,i)=>U.tuft.value[i].fromArray(q.at));}};
};

// ---------- only those pieces of him that can be seen ----------
// His body is one mesh of three and a half million triangles. Here it is drawn in pieces of at most MANY, each with its own ball round it, moved with its joint: three.js leaves out what is not in the picture, or not in a shadow's.
// giant.js has cut each of his triangles in four, for the relief: each piece also as the triangles it had before, for where it is farther away than COARSE (m). What lies wholly where the cubes are (cuts), is not drawn at all.
const giantPieces=(world,{cuts,hole},MANY=44000,COARSE=1500)=>{
  const {giant,twin}=world,g=giant.mesh.geometry,P=g.attributes.position.array,I=g.attributes.info.array,X=g.index.array,V3=THREE.Vector3,list=[],PAD=4,W=X.length/12,all=new Uint32Array(W*15),F=W*12;
  for(let t=0;t<W;t++){all.set(X.subarray(t*3,t*3+3),t*12);all.set(X.subarray(W*3+t*9,W*3+t*9+9),t*12+3);all[F+t*3]=X[W*3+t*9];all[F+t*3+1]=X[W*3+t*9+4];all[F+t*3+2]=X[W*3+t*9+8];}
  const index=new THREE.BufferAttribute(all,1);g.setIndex(index);g.setDrawRange(0,F);
  for(let a=0;a<W;){const part=I[all[a*12]*4];let b=a;while(b<W&&b-a<MANY/4&&I[all[b*12]*4]===part)b++;const lo=new V3(1e9,1e9,1e9),hi=new V3(-1e9,-1e9,-1e9),v=new V3();for(let i=a*12;i<b*12;i++){v.fromArray(P,all[i]*3);lo.min(v);hi.max(v);}
    const q=new THREE.BufferGeometry(),s=new THREE.BufferGeometry();for(const e of [q,s]){for(const k in g.attributes)e.setAttribute(k,g.attributes[k]);e.setIndex(index);e.boundingSphere=new THREE.Sphere();}const c={part,at:lo.clone().add(hi).multiplyScalar(.5),r:lo.distanceTo(hi)*.5+PAD,a,b,g:q,s,world:new V3()};
    const m=new THREE.Mesh(q,giant.mesh.material),d=new THREE.Mesh(s,twin.material);m.renderOrder=giant.mesh.renderOrder;m.matrixAutoUpdate=d.matrixAutoUpdate=false;giant.group.add(m);twin.parent.add(d);c.mesh=m;c.shade=d;list.push(c);a=b;}
  giant.mesh.visible=twin.visible=false;const pose=giant.pose,set=(c,q,far)=>far?q.setDrawRange(F+c.a*3,(c.b-c.a)*3):q.setDrawRange(c.a*12,(c.b-c.a)*12);for(const c of list){set(c,c.g,false);set(c,c.s,true);}
  giant.pose=(...a)=>{const r=pose(...a);for(const c of list){c.g.boundingSphere.center.copy(c.at).applyMatrix4(giant.uniforms.joints.value[c.part]);c.g.boundingSphere.radius=c.r;c.s.boundingSphere=c.g.boundingSphere;}return r;};
  // (The shadow's twins lie where he does: scene.js tells its own one.) eye: yours in his world.
  // His machines the same way, near (before the edge of the near rock) and far; and his head as a whole. green: giantGreen, which has cut both materials there.
  const works=[];function machines(green){const t=giant.tech&&giant.tech.mesh,pair=t&&green.pairs.find(p=>p[0]===t);if(!pair||!t.geometry.index)return;const G=t.geometry,p=G.attributes.position.array,f=G.attributes.info.array,x=G.index.array,n=x.length/3,by=new Map(),lo=new V3(),hi=new V3(),v=new V3();
    // (Sorted by the piece they turn with and by place: 24 units a box.)
    for(let i=0;i<n;i++){const a=x[i*3],k=f[a*4]*1e6+(Math.floor(p[a*3]/24)+50)*1e4+(Math.floor(p[a*3+1]/24)+50)*100+Math.floor(p[a*3+2]/24)+50;let l=by.get(k);if(!l)by.set(k,l=[]);l.push(i);}
    const to=new x.constructor(x.length),index=new THREE.BufferAttribute(to,1),keys=[...by.keys()].sort((a,b)=>a-b);let at=0;const runs=[];
    for(const k of keys){const l=by.get(k),part=Math.floor(k/1e6),b=at;for(const i of l){to[at++]=x[i*3];to[at++]=x[i*3+1];to[at++]=x[i*3+2];}const last=runs[runs.length-1];if(last&&last.part===part&&at-last.a<45000)last.b=at;else runs.push({part,a:b,b:at});}
    for(const c of runs){lo.set(1e9,1e9,1e9);hi.set(-1e9,-1e9,-1e9);let far=0;const h=G.attributes.tech.array;for(let i=c.a;i<c.b;i++){const q=to[i]*4;v.fromArray(p,to[i]*3);lo.min(v);hi.max(v);far=Math.max(far,Math.hypot(h[q+1],h[q+2],h[q+3]));}const g=new THREE.BufferGeometry();for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.setIndex(index);g.setDrawRange(c.a,c.b-c.a);g.boundingSphere=new THREE.Sphere();c.g=g;c.at=lo.clone().add(hi).multiplyScalar(.5);c.r=lo.distanceTo(hi)*.5+2+Math.min(60,far);/* (birds, and what hovers) */c.world=new V3();
      const m=new THREE.Mesh(g,t.material),d=new THREE.Mesh(g,giant.tech.shade.material),k=new THREE.Mesh(g,pair[1].material);m.renderOrder=t.renderOrder;k.renderOrder=pair[1].renderOrder;m.matrixAutoUpdate=d.matrixAutoUpdate=k.matrixAutoUpdate=k.matrixWorldAutoUpdate=false;giant.group.add(m);giant.tech.shade.parent.add(d);pair[1].parent.add(k);green.pairs.push([m,k]);c.mesh=m;c.shade=d;works.push(c);}
    t.visible=giant.tech.shade.visible=false;t.userData.close=false;}
  const head=giant.head,skull=new THREE.Sphere(),HEAD=giantWalk.PARTS.indexOf('head');if(head)head.mesh.frustumCulled=true;
  return {list,works,machines,shade(eye){
    if(head){skull.center.set(0,56,12).applyMatrix4(giant.uniforms.joints.value[HEAD]);skull.radius=210;head.mesh.geometry.boundingSphere=skull;}
    /* LIGHT: how far from the eye: the library's sums, written out: nothing to throw away */const e=giant.group.matrixWorld.elements,ex=eye?eye.x:0,ey=eye?eye.y:0,ez=eye?eye.z:0;const far=a=>{const X=a.x,Y=a.y,Z=a.z,w=1/(e[3]*X+e[7]*Y+e[11]*Z+e[15]),x=(e[0]*X+e[4]*Y+e[8]*Z+e[12])*w-ex,y=(e[1]*X+e[5]*Y+e[9]*Z+e[13])*w-ey,z=(e[2]*X+e[6]*Y+e[10]*Z+e[14])*w-ez;return Math.sqrt(x*x+y*y+z*z);};
    const J=works.length&&giant.tech.mesh.material.uniforms.joints.value;for(const c of works){c.g.boundingSphere.center.copy(c.at).applyMatrix4(J[c.part]);c.g.boundingSphere.radius=c.r;c.shade.matrix.copy(twin.matrix);c.shade.matrixWorldNeedsUpdate=true;c.mesh.userData.close=!!eye&&far(c.g.boundingSphere.center)-c.r*10<hole.value.w;}
    for(const c of list){c.shade.matrix.copy(twin.matrix);c.shade.matrixWorldNeedsUpdate=true;if(!eye)continue;const d=far(c.g.boundingSphere.center),r=c.r*10;c.mesh.visible=d+r>cuts.value[c.part];set(c,c.g,d-r>COARSE);set(c,c.s,d-r>900);}}};
};
