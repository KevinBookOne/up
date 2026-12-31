'use strict';
// THE LYING WHEEL ON HIM: its forms (src/parts/carousel.js, as meshes: parts/kit-art.js) in his own light, with his night, his shadow and that of what is near (as the giant bolts: veteran-bolts-look.js). For each wheel two meshes: what turns, its blades with it (their hinges bend in the shader), and what stands still. Browser only.
// carouselLook(scene, level, m, X, part) -> {view(body, on)}
const carouselLook=(scene,level,m,X,part)=>{
  const g3=THREE,M4=g3.Matrix4,R=carouselRules,{world,cubes}=level.world,U=cubes.U,D=Math.PI/180;
  // Several bodies as one: each corner with the hinge it hangs on: [way out x, z, which blade (-1: none)].
  function join(list){
    const o={position:[],normal:[],how:[],uv:[],hinge:[]},I=[];let n=0;
    for(const [b,j] of list){
      const g=partArt.body(b),P=g.attributes.position,N=g.attributes.normal,F=X.alone(b),H=g.attributes.how,f=j<0?0:R.BLADES[j]*D,c=Math.cos(f),s=Math.sin(f);
      for(let i=0;i<P.count;i++){
        const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=N.getX(i),u=N.getY(i),v=N.getZ(i);o.how.push(H.getX(i),H.getY(i),partArt.open(F,x,y,z,[a,u,v]),H.getW(i));o.uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));
        if(j<0){o.position.push(x,y,z);o.normal.push(a,u,v);o.hinge.push(1,0,-1);}else{o.position.push(x*c+z*s+R.RIM*c,y+.02,-x*s+z*c-R.RIM*s);o.normal.push(a*c+v*s,u,-a*s+v*c);o.hinge.push(c,-s,j);}
      }
      for(const i of g.index.array)I.push(i+n);n+=P.count;g.dispose();
    }
    const g=new g3.BufferGeometry();for(const [k,w] of [['position',3],['normal',3],['how',4],['uv',2],['hinge',3]])g.setAttribute(k,new g3.BufferAttribute(new Float32Array(o[k]),w));g.setIndex(new g3.BufferAttribute(n>65535?new Uint32Array(I):new Uint16Array(I),1));return g;
  }
  const BEND=`attribute vec3 hinge;uniform float swing[8];
    vec3 bent(vec3 v){if(hinge.z<-.5)return v;float a=-swing[int(hinge.z+.5)],c=cos(a),s=sin(a);vec3 k=vec3(hinge.x,0.,hinge.y);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}\n`;
  // His sun on it: his own large shadow, and that of what is near you.
  const SUN=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vG;
    float nearSun(vec3 w,vec3 n){float s=shadowed(w+n*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(vF+vG*.06,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}\n`;
  const material=()=>{const t=world.shader({uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat,swing:{value:new Float32Array(8)}},
    vertexShader:BEND+`attribute vec4 how;uniform mat4 here;varying vec3 vW,vN,vQ,vL,vF,vG;varying vec4 vH;varying vec2 vU;
      void main(){vec3 at=vec3(hinge.x,0.,hinge.y)*${R.RIM.toFixed(2)}+vec3(0.,.02,0.);vec4 f=modelMatrix*vec4(at+bent(position-at),1.);vF=f.xyz;vW=(here*f).xyz;vG=normalize(mat3(modelMatrix)*bent(normal));vN=mat3(here)*vG;vQ=position;vL=normal;vH=how;vU=uv;gl_Position=projectionMatrix*viewMatrix*f;}`,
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
    t.fragmentShader=giantCubes.eyes(t.fragmentShader);t.name='lying wheel';return t;};
  const lit=new g3.ShaderMaterial({side:g3.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'}),shades=cubes.shades;
  const put=(g,mat,to,list)=>{const e=new g3.Mesh(g,mat);e.frustumCulled=false;e.matrixAutoUpdate=false;e.visible=false;to.add(e);list.push(e);return e;};
  const t0=performance.now(),mat=material(),turns=join([[X.by[m.all[0].wheel],-1],[X.by[m.all[0].rim],-1],...m.all[0].blades.map((id,j)=>[X.by[id],j])]),all=m.all.map((e,i)=>{const l=[],a=i?mat.clone():mat;if(i){a.uniforms={...mat.uniforms,swing:{value:new Float32Array(8)}};}const rest=i&&e.deep===m.all[0].deep?null:join([[X.by[e.id+'still'],-1]]);return {e,l,a,wheel:put(turns,a,scene,l),still:put(rest,mat,scene,l),s1:shades?put(turns,lit,shades,l):null,s2:shades?put(rest,lit,shades,l):null};}),A=new M4();
  function set(o,b,back){if(!o)return;const n=b.m,T=b.T;o.matrix.set(n[0],n[1],n[2],T[0],n[3],n[4],n[5],T[1],n[6],n[7],n[8],T[2],0,0,0,1).premultiply(back);o.matrixWorldNeedsUpdate=true;}
  return {ms:performance.now()-t0,triangles:all.reduce((s,q)=>s+(q.wheel.geometry.index.count+q.still.geometry.index.count)/3,0),all,
    view(body,on){const q=body.near.parts.get(part),yes=on&&!!q&&!!q.e;for(const [i,w] of all.entries()){for(const o of w.l)o.visible=yes;if(!yes)continue;const s=X.M.any.wheels[i].swing;w.a.uniforms.swing.value.set(s);for(const o of [w.wheel,w.s1])set(o,X.by[w.e.wheel],q.back);for(const o of [w.still,w.s2])set(o,X.by[w.e.id+'still'],q.back);}}};
};
