'use strict';
// HOW A MACHINE OF THE KIT LOOKS ON THE WALKING GIANT (kit-on-him.js): its forms (as meshes: parts/kit-art.js) in his own light, with his night, his shadow and that of what is near. The paint is the lying wheel's (carousel-look.js), without its hinges. Browser only.
// kitLookOnHim(scene, level, X, part, R) -> {view(body, on, dt, camera)}: one mesh for each body, bodies of the same form share theirs. A machine that has more to show (lamps, breath, polished rods) brings room.shows(scene, M, level, at) -> {view(camera, dt)}: pistonShows.
const kitLookOnHim=(scene,level,X,part,R)=>{
  const g3=THREE,M4=g3.Matrix4,{world,cubes}=level.world,U=cubes.U;
  function form(b){const g=partArt.body(b),P=g.attributes.position,N=g.attributes.normal,H=g.attributes.how,F=X.alone(b);for(let i=0;i<P.count;i++)H.setZ(i,partArt.open(F,P.getX(i),P.getY(i),P.getZ(i),[N.getX(i),N.getY(i),N.getZ(i)]));return g;}
  // His sun on it: his own large shadow, and that of what is near you.
  const SUN=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vG;
    float nearSun(vec3 w,vec3 n){float s=shadowed(w+n*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(vF+vG*.06,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}\n`;
  const material=()=>{const t=world.shader({uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},
    vertexShader:`attribute vec4 how;uniform mat4 here;varying vec3 vW,vN,vQ,vL,vF,vG;varying vec4 vH;varying vec2 vU;
      void main(){vec4 f=modelMatrix*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vG=normalize(mat3(modelMatrix)*normal);vN=mat3(here)*vG;vQ=position;vL=normal;vH=how;vU=uv;gl_Position=projectionMatrix*viewMatrix*f;}`,
    fragmentShader:`varying vec3 vW,vN,vQ,vL;varying vec4 vH;varying vec2 vU;uniform mat4 here;\n`+SUN+`
      void main(){
        vec3 n=normalize(vG),e=normalize(cameraPosition-vW);mat3 H=mat3(here);float far=length(cameraPosition-vW),near=1.-smoothstep(16.,70.,far),fine=1.-smoothstep(4.,22.,far),open=vH.z,up=n.y,shine=0.;int kind=int(floor(vH.x+.01));float tone=fract(vH.x+.01)*2.;
        vec3 q=vQ+vH.w*vec3(17.3,9.1,13.7),c,slope=vec3(0.);vec4 a=grain(q*1.3),b=grain(q*5.1+3.),d=grain(q*19.+7.);float edge=vH.y*smoothstep(.22,.55,vH.z);
        if(kind==2){
          // Old boards: silver on top, brown in the cracks.
          vec4 g=grain(vec3(vU.x*.9,vU.y*16.,vH.w*9.)),f=grain(vec3(vU.x*.35,vU.y*5.,vH.w*31.));float t=g.a*.6+f.a*.4;c=mix(vec3(.095,.076,.056),vec3(.300,.262,.206),smoothstep(.22,.78,t));c*=.78+.4*fract(vH.w*7.13);c*=1.-.6*smoothstep(.62,.74,f.a)*near;c=mix(c,c*vec3(1.2,1.08,.9),edge*.5);slope=g.xyz*vec3(.1,.3,.1)*fine;shine=.03;
        }else if(kind==5){float f=sin(vU.x*46.+vU.y*18.85)*.5+.5;f=mix(.6,f,near);c=mix(vec3(.075,.056,.036),vec3(.255,.200,.130),smoothstep(0.,.9,f)*(.5+.7*b.a));
        }else if(kind==8){c=mix(vec3(.060,.050,.030),vec3(.170,.140,.090),b.a);
        }else if(kind==11){vec4 f=grain(vec3(q.x*1.6,q.y*.4,q.z*1.6));c=mix(vec3(.085,.020,.014),vec3(.330,.090,.052),smoothstep(.25,.7,f.a))*(.6+.7*d.a);c=mix(c,vec3(.36,.25,.18),.40*smoothstep(.5,.75,b.a));
        }else if(kind==4){
          // Bronze: brown, bright where it is worn, green where the rain runs down.
          c=mix(vec3(.105,.062,.026),vec3(.420,.255,.095),smoothstep(.25,.75,a.a*.5+b.a*.5));c=mix(c,vec3(.62,.44,.20),edge*.7);float rain=smoothstep(.50,.68,grain(vec3(q.x*2.2,q.y*.35,q.z*2.2)).a*.7+b.a*.3);c=mix(c,vec3(.070,.150,.110)*(.6+.8*d.a),rain*.6*(1.-.7*edge));slope=(b.xyz*.22*near+d.xyz*.14*fine);shine=.62*(1.-.7*rain);
        }else if(kind==3){c=mix(vec3(.16,.150,.135),vec3(.36,.345,.31),b.a);float r=smoothstep(.50,.70,a.a*.6+b.a*.4);c=mix(c,vec3(.150,.072,.032),r*.75);slope=d.xyz*.12*fine;shine=.6*(1.-.8*r);
        }else{
          // Iron: dark scale, brown where the rain stands, pale where it is rubbed.
          float r=smoothstep(.34,.64,a.a*.55+b.a*.5+.10*up)*(kind==1?.55:1.);c=mix(vec3(.046,.050,.048),vec3(.100,.102,.096),b.a*.6+d.a*.4);c=mix(c,mix(vec3(.080,.034,.016),vec3(.245,.108,.040),d.a*.6+b.a*.4),r*.92);c=mix(c,vec3(.33,.28,.22),edge*.5);slope=b.xyz*.30*near+d.xyz*.18*fine;shine=.30*(1.-r*.85);
        }
        // Moss on what looks up.
        if(kind!=5&&kind!=8&&kind!=11){float g=smoothstep(.66,.80,up*.42+a.a*.45+b.a*.30+(1.-open)*.18-edge*.3);c=mix(c,mix(vec3(.026,.040,.011),vec3(.098,.112,.036),d.a),g*(kind==2?.55:.85));shine*=1.-g;}
        c*=tone*(kind==2||kind==5?1.2:1.);/* (Wood and rope: a little lighter than in the room's sharp sun.) */slope=slope-dot(slope,n)*n;vec3 N=normalize(H*normalize(n-slope)),T=normalize(H*n);float seen=nearSun(vW,T);open*=mix(.55,1.,smoothstep(-.9,.3,up));
        vec3 l=giantLight(vW,N,open,seen),r=reflect(-e,N);l+=skyCol*.10*open;gl_FragColor=vec4(show(air(c*l*1.12+(nightKey(vW.y)*pow(max(0.,dot(r,sun)),18.)*seen*.5+skyCol*.12*(.5+.5*r.y))*shine*(kind==4?vec3(1.,.78,.46):vec3(1.)),vW)),1.);}`});
    t.fragmentShader=giantCubes.eyes(t.fragmentShader);t.name='machine on him';return t;};
  const lit=new g3.ShaderMaterial({side:g3.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}),shades=cubes.shades,mat=material(),same=new Map(),t0=performance.now();
  const put=(g,m,to)=>{const e=new g3.Mesh(g,m);e.frustumCulled=false;e.matrixAutoUpdate=false;e.visible=false;e.name='machine on him';to.add(e);return e;};
  const all=X.B.filter(b=>b.forms.some(f=>f.seen!==false)).map(b=>{const key=JSON.stringify((R.m.of(b.id).room.bodies.find(q=>b.id.endsWith('/'+q.id))||b).forms);let g=same.get(key);if(!g)same.set(key,g=form(b));return {b,e:put(g,mat,scene),s:shades?put(g,lit,shades):null};});
  // What it shows besides, each machine in its own metres.
  const more=R.m.machines.filter(q=>q.room.shows).map(q=>{const root=new g3.Group();root.matrixAutoUpdate=false;root.visible=false;scene.add(root);return {q,root,own:new M4().makeRotationY(Math.atan2(q.s,q.c)).setPosition(...q.at),look:q.room.shows(root,q.M,level,{back:null})};});
  const set=(o,b,back)=>{const n=b.m,T=b.T;o.matrix.set(n[0],n[1],n[2],T[0],n[3],n[4],n[5],T[1],n[6],n[7],n[8],T[2],0,0,0,1).premultiply(back);o.matrixWorldNeedsUpdate=true;};
  return {ms:performance.now()-t0,all,more,mat,triangles:all.reduce((s,q)=>s+q.e.geometry.index.count/3,0),
    view(body,on,dt,camera){const q=body.near.parts.get(part),yes=on&&!!q&&!!q.e;for(const w of all){w.e.visible=yes&&!w.b.gone;if(w.s)w.s.visible=w.e.visible;if(!w.e.visible)continue;set(w.e,w.b,q.back);if(w.s)set(w.s,w.b,q.back);}
      for(const w of more){w.root.visible=yes;if(!yes)continue;w.root.matrix.copy(w.own).premultiply(q.back);w.root.updateMatrixWorld(true);w.look.view(camera,dt,w.root);}}};
};

// The pistons' lamps, their breath, the polished rods and what they are heard to do (parts/pistons.js: pistonsLook), outside on him.
const pistonShows=(scene,M,level,machine)=>{
  const g3=THREE,N=64,D=new Uint8Array(N*N*4);let s=7;for(let i=0;i<D.length;i++)D[i]=((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)*255;const tiles=new g3.DataTexture(D,N,N);tiles.wrapS=tiles.wrapT=g3.RepeatWrapping;tiles.magFilter=tiles.minFilter=g3.LinearFilter;tiles.needsUpdate=true;
  const time={value:0},rod=level.world.world.shader({uniforms:{here:level.world.cubes.U.here,eyeW:level.world.cubes.U.eyeW},vertexShader:'uniform mat4 here;varying vec3 w,n,q;void main(){q=position;vec4 f=modelMatrix*vec4(position,1.);w=(here*f).xyz;n=mat3(here)*mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*f;}',
    fragmentShader:'varying vec3 w,n,q;void main(){vec3 N=normalize(n),e=normalize(cameraPosition-w),r=reflect(-e,N);float a=grain(vec3(atan(q.z,q.x)*1.7,q.y*.16,3.)).a,b=grain(vec3(atan(q.z,q.x)*4.,q.y*.5,9.)).a,s=shadowed(w+N*4.+sun*5.,3.);vec3 c=mix(vec3(.20,.215,.23),vec3(.36,.375,.385),a);c=mix(c,vec3(.13,.075,.04),smoothstep(.58,.74,b*.6+a*.4)*.6);float k=pow(max(0.,dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(sun.x,0.,sun.z)))),26.);gl_FragColor=vec4(show(air(c*giantLight(w,N,.8,s)*.55+nightKey(w.y)*k*s*.55+skyCol*(.10+.22*smoothstep(-.2,.7,r.y))*.8,w)),1.);}'});
  rod.fragmentShader=giantCubes.eyes(rod.fragmentShader);let root=null;const inv=new g3.Matrix4(),at=new g3.Vector3(),way=new g3.Vector3(),look=pistonsLook(scene,M,machine,{sky:()=>({U:{t:time,tiles:{value:tiles}},glsl:'',LAMPS:[],SUN:null}),three:false,rod,ear(camera){at.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(inv);camera.getWorldDirection(way).transformDirection(inv);return [at.x,at.y,at.z,Math.atan2(-way.x,-way.z)];}});
  return {view(camera,dt,g){root=g;inv.copy(g.matrixWorld).invert();time.value=(time.value+dt)%1000;look.view(camera,dt);}};
};
