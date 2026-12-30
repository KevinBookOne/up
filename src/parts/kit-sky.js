'use strict';
// THE EVENING ROUND HIS PARTS (kit.js), as at his hip (wheel-sky.js, from which it is taken): the sky, the sea of clouds and the land under it, clouds that pass; the light, and the sun's shadow. Browser only.
// partSky(scene, shared, renderer, level, {sun: where it stands, lamps: [[x,y,z, how far, r,g,b]..], mid, half: what the shadow's picture covers (m), size: its pixels}): {U: uniforms, glsl: the light for others' shaders, cast(mesh): it throws a shadow, shadow(): draws it, view(camera, dt, M)}.
// develop(c): from light to the colours of the screen: every shader here ends with it.
function partSky(scene,shared,renderer,level,o){
  const V=THREE.Vector3,{min,max,sin,cos,PI,hypot}=Math,SUN=new V(...o.sun).normalize(),SIZE=o.size||2048;
  let seed=4711;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  // The lamps: [x,y,z, how far, r,g,b].
  const LAMPS=o.lamps;
  // ---------- the sun's shadow: one picture of all of it, seen from the sun ----------
  const MID=new V(...o.mid),HALF=o.half,sunCam=new THREE.OrthographicCamera(-HALF,HALF,HALF,-HALF,1,HALF*4);sunCam.position.copy(MID).addScaledVector(SUN,HALF*2);sunCam.lookAt(MID);sunCam.updateMatrixWorld();sunCam.updateProjectionMatrix();
  const depth=new THREE.DepthTexture(SIZE,SIZE,THREE.UnsignedIntType),target=new THREE.WebGLRenderTarget(SIZE,SIZE,{depthTexture:depth,magFilter:THREE.NearestFilter,minFilter:THREE.NearestFilter,generateMipmaps:false}),casters=new THREE.Scene();casters.matrixWorldAutoUpdate=true;
  const U={...shared,sunAt:{value:SUN},sunMat:{value:new THREE.Matrix4()},sunMap:{value:depth},lampAt:{value:LAMPS.map(l=>new THREE.Vector4(...l.slice(0,4)))},lampCol:{value:LAMPS.map(l=>new V(...l.slice(4)))},O:{value:new V()},flow:{value:new V()},sway:{value:new THREE.Vector2()},dust:{value:new THREE.Vector4(0,0,0,0)}};
  U.sunMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(sunCam.projectionMatrix).multiply(sunCam.matrixWorldInverse);
  const sunlit=`float hash1(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
    // The sun there: 0: in shadow. The farther off what stands before it, the softer.
    float sunlit(vec3 p,vec3 N){
      float g=dot(N,sunAt);if(g<=0.)return 0.;vec4 c=sunMat*vec4(p+N*(.05+.10*(1.-g))+sunAt*.04,1.);vec3 q=c.xyz;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1.;
      float a=hash1(gl_FragCoord.xy)*6.2832,far=0.,n=0.;vec2 r=vec2(cos(a),sin(a));const float K=1./${(HALF*2).toFixed(1)};
      for(int i=0;i<5;i++){vec2 o=r*(.16+.30*float(i))*K;r=vec2(-.737*r.x-.676*r.y,.676*r.x-.737*r.y);float z=texture2D(sunMap,q.xy+o).r;if(z<q.z-.0002){far+=q.z-z;n++;}}
      if(n<.5)return 1.;float w=clamp(far/n*${(HALF*4-1).toFixed(1)}*.018,.045,.55),l=0.;
      for(int i=0;i<10;i++){vec2 o=r*sqrt((float(i)+.5)/10.)*w*K;r=vec2(-.737*r.x-.676*r.y,.676*r.x-.737*r.y);l+=step(q.z-.0002-w*.0006,texture2D(sunMap,q.xy+o).r);}
      return l/10.;
    }
`,both=`uniform float t;uniform sampler2D tiles,sunMap;uniform vec3 sunAt;uniform mat4 sunMat;uniform vec4 lampAt[${LAMPS.length}];uniform vec3 lampCol[${LAMPS.length}];
    vec4 tex(vec2 q){return texture2D(tiles,q);}
    const vec3 SUNLIGHT=vec3(4.9,2.55,1.08);
    // The evening sky as light: d: where one looks; soft: 0: sharp .. 1: all round.
    vec3 dome(vec3 d,float soft){
      float a=max(0.,dot(normalize(d.xz+1e-4),normalize(sunAt.xz))*.5+.5),h=d.y,s=max(dot(d,sunAt),0.),w=mix(1.,.55,soft);
      vec3 low=mix(vec3(.185,.145,.235),vec3(.98,.31,.085),pow(a,3.4)),mid=mix(vec3(.115,.135,.265),vec3(.46,.215,.190),pow(a,2.2)),top=vec3(.048,.078,.185);
      vec3 c=mix(low,mid,smoothstep(-.02,.22+.2*soft,h));c=mix(c,top,smoothstep(.12,.85,h));
      vec3 under=mix(vec3(.10,.085,.14),vec3(.50,.20,.10),pow(a,2.5));c=mix(under,c,smoothstep(-.10-.3*soft,.03+.2*soft,h));
      return c+w*vec3(1.2,.42,.10)*(pow(s,9.)*.22+pow(s,60.)*.55*(1.-soft));
    }
    // What the rock round it leaves of the sky, that way.
    float open_(vec3 d){return mix(.16,1.,smoothstep(-.45,.35,d.z));}
    vec3 ambient(vec3 N){vec3 a=normalize(vec3(sunAt.x,.15,sunAt.z));float s=dot(N,a)*.5+.5;
      return mix(vec3(.085,.080,.125),vec3(.235,.275,.430),N.y*.5+.5)+vec3(.36,.185,.110)*s*s*s+vec3(.05,.045,.055);}
    //SUNLIT
    vec3 lamps(vec3 p,vec3 N){vec3 c=vec3(0.);for(int i=0;i<${LAMPS.length};i++){vec3 d=lampAt[i].xyz-p;float l=length(d),r=lampAt[i].w;if(l<r){float k=1.-l/r,f=.92+.05*sin(t*6.1+float(i)*2.3)+.03*sin(t*15.7+float(i)*5.);c+=lampCol[i]*k*k*f/(1.+l*l*.06)*(max(dot(N,d/l),0.)*.86+.14);}}return c;}
    // Light on a thing: a: its colour, N, v: to the eye, rough, metal: how much of it is bare metal, ao: how open it lies.
    vec3 shine(vec3 p,vec3 N,vec3 v,vec3 a,float rough,float metal,float ao,float day){
      float nv=max(dot(N,v),.04),nl=max(dot(N,sunAt),0.);vec3 h=normalize(v+sunAt),f0=mix(vec3(.04),a,metal),d=a*(1.-metal);
      float al=rough*rough,nh=max(dot(N,h),0.),k=nh*nh*(al*al-1.)+1.,D=al*al/(3.1416*k*k+1e-5),vis=.25/(mix(nl,1.,al*.5)*mix(nv,1.,al*.5)+.02);vec3 F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.);
      vec3 c=(d/3.1416*2.6+D*vis*F)*SUNLIGHT*nl*day;// (Close by, in the shade, one's eyes get used to the dark.)
      float near_=smoothstep(11.,2.,length(cameraPosition-p))*(1.-day*nl),oa=mix(ao,max(ao,.34+.60*ao),near_);
      vec3 am=(ambient(N)+vec3(.20,.105,.052)*(.35+.65*max(dot(N,normalize(vec3(.3,-.25,.75))),0.)))*oa*(1.+.55*near_);
      vec3 r=reflect(-v,N),e=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);
      c+=d*am*1.9+e*dome(r,rough)*open_(r)*ao*mix(1.,.55,rough);vec3 L=lamps(p,N);return c+(d+f0*.35)*L*mix(ao,1.,.4);
    }
    // The air between: dust in the light towards the sun.
    vec3 air(vec3 c,vec3 p){vec3 d=p-cameraPosition;float l=length(d);d/=l;float s=max(dot(d,sunAt),0.);vec3 h=dome(vec3(d.x,max(d.y,.02)*.4,d.z),1.);return mix(c,h,1.-exp(-l*.00055))+vec3(.55,.20,.055)*(pow(s,6.)*.42+.03)*(1.-exp(-l*.0042));}
    vec3 develop(vec3 c){c*=1.18;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(.4545));}`;
  // (glsl: for the colour of each point; corner: the same for the corners of a shape, without the soft shadow.)
  // (inside: in a closed room only so much of the sky's light gets in: a number or what GLSL works out of p.)
  const dim=s=>o.inside?s.replace('*oa*(1.+.55*near_)',`*${o.inside}*oa*(1.+.55*near_)`).replace('*open_(r)*ao',`*open_(r)*${o.inside}*ao`):s;// PISTONS
  const glsl=dim(both.replace('//SUNLIT',sunlit)),corner=dim(both.replace('//SUNLIT','')),common=glsl;
  function cast(mesh,vertex){
    const mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:vertex||'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}',side:THREE.DoubleSide,colorWrite:false}),m=new THREE.Mesh(mesh.geometry,mat);
    m.frustumCulled=false;m.matrixAutoUpdate=false;m.from=mesh;casters.add(m);return m;
  }
  // (The same for many of one: a chain's links share its matrices.)
  function many(mesh){const m=cast(mesh,'void main(){gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}'),q=new THREE.InstancedMesh(mesh.geometry,m.material,mesh.count);casters.remove(m);q.instanceMatrix=mesh.instanceMatrix;q.frustumCulled=false;q.matrixAutoUpdate=false;q.from=mesh;casters.add(q);}
  function shadow(){for(const m of casters.children){m.matrix.copy(m.from.matrix);m.visible=m.from.visible;if(m.isInstancedMesh)m.count=m.from.count;}const was=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.clear();renderer.render(casters,sunCam);renderer.setRenderTarget(was);}

  // ---------- the sky, the clouds under him, the land ----------
  // SEA: how far the tops of the clouds are below (m), LAND: the ground. O: how far he has come.
  const SEA=2300,LAND=5300;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,64,40),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 d;void main(){d=position;vec4 q=projectionMatrix*viewMatrix*vec4(position*4000.+cameraPosition,1.);gl_Position=q.xyww;}',
    fragmentShader:common+`varying vec3 d;uniform vec3 O;
      float heap(vec2 q){vec4 a=tex(q*.000021+.13),b=tex(q*.000085+.4),c=tex(q*.00037);return a.r*.56+b.r*.30+c.r*.14;}
      void main(){
        vec3 D=normalize(d),c;float s=max(dot(D,sunAt),0.),a=max(0.,dot(normalize(D.xz),normalize(sunAt.xz))*.5+.5);/* HARPOON: right opposite the sun it could be a hair under 0, and its powers no number: a thin black line there */
        if(D.y<0.004){
          float y=max(-D.y,.0008),H=cameraPosition.y+O.y;vec3 far=dome(vec3(D.x,.012,D.z),0.);
          // The land, far below.
          float l=(H+${LAND}.)/y;vec2 q=(cameraPosition.xz+O.xz)+D.xz*l;vec4 e=tex(q*.00006),f=tex(q*.00031+.2),g=tex(q*.0017);
          c=mix(vec3(.022,.034,.020),vec3(.075,.062,.030),smoothstep(.3,.7,e.g))*(.55+.9*f.r);c=mix(c,vec3(.012,.022,.013),smoothstep(.50,.60,f.r*.6+e.r*.4));float h1=tex(q*.00012+.5).r,h2=tex(q*.00012+.5+normalize(sunAt.xz)*.0035).r;c*=1.+clamp((h1-h2)*9.,-.75,1.6);
          float rv=abs(q.x*.001-1.4*sin(q.y*.00021+1.)-.5*sin(q.y*.00083));c=mix(c,mix(vec3(.10,.10,.15),vec3(1.15,.42,.14),pow(a,3.)),1.-smoothstep(.10,.17,rv));
          c*=1.25;c=mix(c,mix(vec3(.12,.105,.17),vec3(.44,.20,.13),pow(a,2.)),1.-exp(-l*.000035));
          // The sea of clouds, in four sheets: the lower in the shade of the upper; its heaps are lit from the side.
          for(int i=0;i<4;i++){float k=float(i)/3.,L=(H+${SEA}.+(1.-k)*620.)/y;vec2 w=(cameraPosition.xz+O.xz)+D.xz*L;if(L>260000.)continue;float n=heap(w),m=heap(w+normalize(sunAt.xz)*900.),on=smoothstep(.455+k*.085,.50+k*.085,n+.05*tex(w*.0011+t*.0004).r);
            float lit=clamp(.40+(n-m)*7.+k*.35,0.,1.);vec3 v=mix(vec3(.105,.10,.17),mix(vec3(.55,.30,.27),vec3(1.02,.40,.19),pow(a,2.2)),lit*lit)*(.55+.45*k);v=mix(v,far,1.-exp(-L*.0000155));c=mix(c,v,on*(.80+.2*k));}
          c=mix(c,far,smoothstep(-.035,.004,D.y));
        }else{
          c=dome(D,0.);
          // Thin high clouds, lit from below.
          vec2 q=D.xz/(D.y+.10);vec4 u=tex(q*vec2(.020,.052)+O.xz*.0000006+t*.0002),v=tex(q*vec2(.07,.16)+.3);float h=u.r*.62+v.g*.24+tex(q*.33).a*.14,on=smoothstep(.44,.66,h)*smoothstep(.02,.14,D.y)*(1.-.55*smoothstep(.45,.95,D.y));
          c=mix(c,mix(vec3(.20,.15,.23),vec3(1.25,.38,.16),pow(a,2.4)),on*.72);
          float edge=smoothstep(.99962,.99976,s);c+=vec3(9.,3.6,.95)*edge*(.75+.25*smoothstep(.99962,.99995,s))+vec3(1.6,.50,.11)*pow(s,1400.)+vec3(.7,.22,.05)*pow(s,160.)*.6;
        }
        // Mountains at the end of it.
        float az=atan(D.x,-D.z),m1=tex(vec2(az*.42,.31)).r*.055+tex(vec2(az*1.9,.77)).r*.018-.027;if(D.y<m1&&D.y>-.03){vec3 f=dome(vec3(D.x,.01,D.z),0.)*.62+vec3(.02,.02,.05);c=mix(f,c,smoothstep(m1-.0014,m1,D.y));}
        gl_FragColor=vec4(develop(c),1.);
      }`}));
  sky.frustumCulled=false;sky.renderOrder=1;scene.add(sky);

  // ---------- clouds close by ----------
  {const B=[620,240,520],list=[];for(let i=0;i<30;i++){const c=[rand()*B[0],rand()*B[1],rand()*B[2]],w=A(16,42),k=9+Math.floor(rand()*8);for(let j=0;j<k;j++){const a=rand()*6.283,r=Math.sqrt(rand());list.push([...c,cos(a)*r*w,A(-.10,.2)*w*(1-r*.7),sin(a)*r*w*.6,w*A(.34,.6)*(1-.45*r),rand()]);}}
    const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),N=list.length,a=new Float32Array(N*3),b=new Float32Array(N*4),s=new Float32Array(N);g.index=q.index;g.setAttribute('position',q.attributes.position);list.forEach((l,i)=>{a.set(l.slice(0,3),i*3);b.set(l.slice(3,7),i*4);s[i]=l[7];});
    g.setAttribute('mid',new THREE.InstancedBufferAttribute(a,3));g.setAttribute('puff',new THREE.InstancedBufferAttribute(b,4));g.setAttribute('dice',new THREE.InstancedBufferAttribute(s,1));g.instanceCount=N;const box=`vec3(${B.map(v=>v.toFixed(1))})`;
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
      vertexShader:`uniform vec3 O;uniform float t;attribute vec3 mid;attribute vec4 puff;attribute float dice;varying vec2 u;varying float k,s,top;varying vec3 p;
        void main(){vec3 B=${box},c=mod(mid-O*vec3(.35,1.,1.)+vec3(t*.6,0.,0.)+B*.5,B)-B*.5+vec3(0.,-70.,300.);vec4 v=viewMatrix*vec4(c+puff.xyz,1.);float edge=max(abs(c.z-300.)/B.z,abs(c.x)/B.x)*2.;
          k=(1.-smoothstep(.78,.98,edge))*smoothstep(46.,85.,c.z)*smoothstep(30.,70.,-v.z)*(1.-smoothstep(10.,48.,c.y));p=c+puff.xyz;u=position.xy;s=dice;top=puff.y/max(1.,puff.w)*.6+.5;v.xy+=position.xy*puff.w*1.35;gl_Position=k>0.?projectionMatrix*v:vec4(2.,2.,2.,1.);}`,
      fragmentShader:common+`varying vec2 u;varying float k,s,top;varying vec3 p;void main(){float r=length(u),n=tex(u*.16+s*7.).r*.6+tex(u*.42+s*3.).g*.4,a=(1.-smoothstep(.2,1.,r+(.5-n)*1.25))*k*.5;if(a<.01)discard;float l=clamp(top+u.y*.42+(n-.5)*.5,0.,1.);vec3 d=normalize(p-cameraPosition);float z=max(dot(d,sunAt),0.);
        gl_FragColor=vec4(develop(air(mix(vec3(.13,.115,.18),vec3(.95,.43,.22),l)+vec3(1.3,.55,.18)*pow(z,6.)*(1.-a),p)),a);}`}));
    o.frustumCulled=false;o.renderOrder=3;scene.add(o);}

  return {U,glsl,corner,common,cast,many,shadow,SUN,LAMPS,sunCam,target,
    // O: how far he has come: he walks to the left (walks), or stands and only the clouds go by.
    far:0,view(camera,dt,M){this.far+=dt*(M?150:9);const a=M?M.S.at:[0,0,0],v=M?M.S.v:[0,0,0];U.O.value.set(a[0]-this.far,a[1],a[2]);U.flow.value.set(-v[0],-v[1],-v[2]);}};
}
