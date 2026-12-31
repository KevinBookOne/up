'use strict';
// THE PENDULUM ON HIM: its forms (src/parts/pendulum.js, as meshes: parts/kit-art.js) in his own light, with his night, his shadow and that of what is near (as the giant bolts: veteran-bolts-look.js). For each: the weight, the arm it hangs on, the links of its chains, the loose ends of its hawser. Browser only.
// pendulumLook(scene, level, m, X, part) -> {view(body, on), gone()}
const pendulumLook=(scene,level,m,X,part)=>{
  const g3=THREE,M4=g3.Matrix4,{world,cubes}=level.world,U=cubes.U;
  // His sun on it: his own large shadow, and that of what is near you.
  const SUN=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vG;
    float nearSun(vec3 w,vec3 n){float s=shadowed(w+n*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(vF+vG*.06,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}\n`;
  const material=many=>{const t=world.shader({defines:many?{MANY:1}:{},uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat},
    vertexShader:`attribute vec4 how;uniform mat4 here;varying vec3 vW,vN,vQ,vL,vF,vG;varying vec4 vH;varying vec2 vU;
      void main(){mat4 M=modelMatrix;vH=how;
      #ifdef MANY
        M=M*instanceMatrix;vH.w=fract(how.w+float(gl_InstanceID)*.377);
      #endif
        vec4 f=M*vec4(position,1.);vF=f.xyz;vW=(here*f).xyz;vG=normalize(mat3(M)*normal);vN=mat3(here)*vG;vQ=position;vL=normal;vU=uv;gl_Position=projectionMatrix*viewMatrix*f;}`,
    fragmentShader:`varying vec3 vW,vN,vQ,vL;varying vec4 vH;varying vec2 vU;uniform mat4 here;\n`+SUN+`
      void main(){
        vec3 n=normalize(vG),e=normalize(cameraPosition-vW);mat3 H=mat3(here);float far=length(cameraPosition-vW),near=1.-smoothstep(16.,70.,far),fine=1.-smoothstep(4.,22.,far),open=vH.z,up=n.y,shine=0.;int kind=int(floor(vH.x+.01));float tone=fract(vH.x+.01)*2.;
        vec3 q=vQ+vH.w*vec3(17.3,9.1,13.7),c,slope=vec3(0.);vec4 a=grain(q*1.3),b=grain(q*5.1+3.),d=grain(q*19.+7.);float edge=vH.y*smoothstep(.22,.55,vH.z);
        if(kind==2){
          // Old boards: silver on top, brown in the cracks.
          vec4 g=grain(vec3(vU.x*.9,vU.y*16.,vH.w*9.)),f=grain(vec3(vU.x*.35,vU.y*5.,vH.w*31.));float t=g.a*.6+f.a*.4;c=mix(vec3(.095,.076,.056),vec3(.300,.262,.206),smoothstep(.22,.78,t));c*=.78+.4*fract(vH.w*7.13);c*=1.-.6*smoothstep(.62,.74,f.a)*near;c=mix(c,c*vec3(1.2,1.08,.9),edge*.5);slope=g.xyz*vec3(.1,.3,.1)*fine;shine=.03;
        }else if(kind==12){
          // PENDULUM: a thick old hawser: strands, the yarns in them, laid the other way; tar and dirt between.
          float ph=vU.x*46.+vU.y*18.85,f=sin(ph)*.5+.5,yn=vU.y*36.-vU.x*19.,yl=abs(fract(yn)-.5)*2.,yd=fract(sin(floor(yn)*12.98)*43758.5);
          c=mix(vec3(.080,.060,.038),vec3(.270,.212,.138),clamp(.1+.9*b.a+.25*(yd-.5)*near,0.,1.));c*=mix(1.,(.80+.34*yd)*(1.-.42*smoothstep(.55,1.,yl)),near);c*=.28+.72*smoothstep(.02,.50,f);c=mix(c,vec3(.045,.038,.028),smoothstep(.50,.72,a.a)*.6);slope=d.xyz*.10*fine;
        }else if(kind==5){float f=sin(vU.x*46.+vU.y*18.85)*.5+.5;f=mix(.6,f,near);c=mix(vec3(.075,.056,.036),vec3(.255,.200,.130),smoothstep(0.,.9,f)*(.5+.7*b.a));
        }else if(kind==8){c=mix(vec3(.060,.050,.030),vec3(.170,.140,.090),b.a);
        }else if(kind==4){
          // Bronze: brown, bright where it is worn, green where the rain runs down.
          c=mix(vec3(.105,.062,.026),vec3(.420,.255,.095),smoothstep(.25,.75,a.a*.5+b.a*.5));c=mix(c,vec3(.62,.44,.20),edge*.7);float rain=smoothstep(.50,.68,grain(vec3(q.x*2.2,q.y*.35,q.z*2.2)).a*.7+b.a*.3);c=mix(c,vec3(.070,.150,.110)*(.6+.8*d.a),rain*.6*(1.-.7*edge));slope=(b.xyz*.22*near+d.xyz*.14*fine);shine=.62*(1.-.7*rain);
        }else if(kind==3){c=mix(vec3(.16,.150,.135),vec3(.36,.345,.31),b.a);float r=smoothstep(.50,.70,a.a*.6+b.a*.4);c=mix(c,vec3(.150,.072,.032),r*.75);slope=d.xyz*.12*fine;shine=.6*(1.-.8*r);
        }else{
          // Iron: dark scale, brown where the rain stands, pale where it is rubbed.
          float r=smoothstep(.34,.64,a.a*.55+b.a*.5+.10*up)*(kind==1?.55:1.);c=mix(vec3(.046,.050,.048),vec3(.100,.102,.096),b.a*.6+d.a*.4);c=mix(c,mix(vec3(.080,.034,.016),vec3(.245,.108,.040),d.a*.6+b.a*.4),r*.92);c=mix(c,vec3(.33,.28,.22),edge*.5);slope=b.xyz*.30*near+d.xyz*.18*fine;shine=.30*(1.-r*.85);
        }
        // Moss on what looks up.
        if(kind!=5&&kind!=12&&kind!=8){float g=smoothstep(.66,.80,up*.42+a.a*.45+b.a*.30+(1.-open)*.18-edge*.3);c=mix(c,mix(vec3(.026,.040,.011),vec3(.098,.112,.036),d.a),g*(kind==2?.55:.85));shine*=1.-g;}
        c*=tone*(kind==2||kind==5||kind==12?1.2:1.);/* (Wood and rope: a little lighter than in the room's sharp sun.) */slope=slope-dot(slope,n)*n;vec3 N=normalize(H*normalize(n-slope)),T=normalize(H*n);float seen=nearSun(vW,T);open*=mix(.55,1.,smoothstep(-.9,.3,up));
        vec3 l=giantLight(vW,N,open,seen),r=reflect(-e,N);l+=skyCol*.10*open;gl_FragColor=vec4(show(air(c*l*1.12+(nightKey(vW.y)*pow(max(0.,dot(r,sun)),18.)*seen*.5+skyCol*.12*(.5+.5*r.y))*shine*(kind==4?vec3(1.,.78,.46):vec3(1.)),vW)),1.);}`});
    t.fragmentShader=giantCubes.eyes(t.fragmentShader);t.name='pendulum';return t;};
  const lit=new g3.ShaderMaterial({side:g3.DoubleSide,vertexShader:`void main(){vec4 q=vec4(position,1.);
      #ifdef USE_INSTANCING
        q=instanceMatrix*q;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*q;}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}),shades=cubes.shades,all=[],put=(o,to)=>{o.frustumCulled=false;o.matrixAutoUpdate=false;o.visible=false;to.add(o);all.push(o);return o;};
  const t0=performance.now(),mat=material(false),mats=material(true),bodies=[],laid=[],made=new Map();
  for(const e of m.all)for(const id of [e.weight,e.arm,e.id+'decks'])if(X.by[id]){
    // (Two of the same size are made once.)
    const b=X.by[id],key=id===e.weight?'w'+e.size:id===e.arm?'a'+e.deep.toFixed(2):id;let g=made.get(key);if(!g){g=partArt.body(b);const P=g.attributes.position,N=g.attributes.normal,H=g.attributes.how,F=X.alone(b);for(let i=0;i<P.count;i++)H.setZ(i,partArt.open(F,P.getX(i),P.getY(i),P.getZ(i),[N.getX(i),N.getY(i),N.getZ(i)]));made.set(key,g);}
    bodies.push([b,put(new g3.Mesh(g,mat),scene),shades?put(new g3.Mesh(g,lit),shades):null]);}
  for(const r of X.ROPES)if(r.f.links){const c=partArt.chain(r,mats);put(c,scene);laid.push([c,null]);if(shades){const s=new g3.InstancedMesh(c.geometry,lit,1);s.instanceMatrix=c.instanceMatrix;put(s,shades);laid[laid.length-1][1]=s;}}
  const loose=X.ROPES.filter(r=>!r.f.links),tails=loose.length?partArt.ropes(loose):null,A=new M4();
  if(tails)put(new g3.Mesh(tails.g,mat),scene);const tail=all[all.length-1];
  return {ms:performance.now()-t0,triangles:bodies.reduce((s,q)=>s+q[1].geometry.index.count/3,0),
    gone(){for(const o of all){o.parent.remove(o);o.geometry.dispose();if(o.dispose)o.dispose();}mat.dispose();mats.dispose();lit.dispose();},
    view(body,on){const q=body.near.parts.get(part)||body.near.S.names&&body.near.S.names.get(part)/* HAND */,yes=on&&!!q&&!!q.e;for(const o of all)o.visible=yes;if(!yes)return;
      for(const [b,a,s] of bodies){const n=b.m,T=b.T;for(const o of [a,s])if(o){o.matrix.set(n[0],n[1],n[2],T[0],n[3],n[4],n[5],T[1],n[6],n[7],n[8],T[2],0,0,0,1).premultiply(q.back);o.matrixWorldNeedsUpdate=true;}}
      for(const [c,s] of laid){c.lay();if(s)s.count=c.count;for(const o of [c,s])if(o){o.matrix.copy(q.back);o.matrixWorldNeedsUpdate=true;}}
      if(tails){tails.lay();tail.matrix.copy(q.back);tail.matrixWorldNeedsUpdate=true;}}};
};
