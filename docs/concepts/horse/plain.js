// The plain where the horses are shown: the giant's world made small enough to load at once (light, air and colours from ../stone-giant/scene.js, his shape from far-giant.js, his walk from ../stone-giant/giant.js).
// The land repeats every 256 m, so there is no end to it. draw() makes one picture of the moment the horse is in.
const horsePlain=(canvas,{sharp=2048}={})=>{
  const {sin,cos,atan2,PI,abs,max,min,exp,hypot,floor,round,sqrt}=Math,TAU=2*PI,V3=THREE.Vector3,TILE=256,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  let seed=5;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  // (No powerPreference: see scene.js.)
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.autoClear=false;renderer.info.autoReset=false;
  const cam=new THREE.PerspectiveCamera(36,16/9,.05,3000),far=new THREE.Scene(),near=new THREE.Scene(),lamp=new THREE.OrthographicCamera(-2.7,2.7,2.7,-2.7,1,60),SUN=new V3(.44,.50,.76).normalize();
  const shade=new THREE.WebGLRenderTarget(sharp,sharp);shade.depthTexture=new THREE.DepthTexture(sharp,sharp,THREE.UnsignedIntType);
  const ground=(x,z)=>{const k=TAU/TILE;return 1.55*sin(2*z*k+.6*sin(x*k)+2.6)+.50*sin(3*x*k+z*k+1.)+.16*sin(9*z*k+4*x*k)+.10*sin(11*x*k-6*z*k+2.);};
  const U={grainMap:{value:horseGrain(THREE)},time:{value:0},sun:{value:SUN},sunCol:{value:new V3(2.55,2.12,1.55)},skyCol:{value:new V3(.50,.64,.86)},shadeMap:{value:shade.depthTexture},shadeMat:{value:new THREE.Matrix4()},eye:{value:new V3()}};
  const glsl=`precision highp sampler3D;uniform sampler3D grainMap;uniform sampler2D shadeMap;uniform mat4 shadeMat;uniform vec3 sun,sunCol,skyCol;uniform float time;
  vec4 grain(vec3 p){return texture(grainMap,p/16.);}
  #ifdef CRISP
  #define grain(p) texture(grainMap,(p)/16.,-1.7)
  #endif
  vec3 heaven(vec3 d){float h=max(d.y,0.),s=max(dot(d,sun),0.);vec3 c=mix(vec3(.46,.70,.97),vec3(.080,.23,.60),pow(smoothstep(0.,.8,h),.56));c=mix(c,mix(vec3(.70,.88,1.),vec3(1.,.93,.80),s*s),exp(-h*11.)*(.40+.35*s*s));return c+vec3(1.,.72,.42)*(.16*pow(s,6.)+.35*pow(s,60.));}
  vec3 mist(vec3 d){float s=max(dot(d,sun),0.);return mix(vec3(.36,.55,.82),vec3(.80,.82,.82),.12+.5*s*s);}
  float haze(vec3 p){return 1.-exp(-length(p-cameraPosition)/3600.);}
  vec3 air(vec3 c,vec3 p){return mix(c,mist(normalize(p-cameraPosition)),haze(p));}
  vec3 show(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
  // The horse's own shadow, on it and on the grass; and the slow shadows of clouds.
  float shadowed(vec3 p,float wide){vec3 q=(shadeMat*vec4(p,1.)).xyz;if(q.x<.004||q.x>.996||q.y<.004||q.y>.996||q.z>1.)return 1.;float s=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<10;i++){float r=sqrt((float(i)+.5)/10.)*wide/${sharp}.,a=t+float(i)*2.39996;s+=step(q.z,texture2D(shadeMap,q.xy+vec2(cos(a),sin(a))*r).r);}return s/10.;}
  float clouds(vec2 p){float c=grain(vec3(p/16.+time*.02,7.5)).a*.6+grain(vec3(p/8.+time*.03,2.5)).a*.4;return mix(.62,1.,smoothstep(.36,.50,c));}
  float sunlight(vec3 p,vec3 n){return shadowed(p+n*.012+sun*.010,3.2);}
  `;
  const land=`float ground(vec2 p){float k=${(TAU/TILE).toFixed(9)};return 1.55*sin(2.*p.y*k+.6*sin(p.x*k)+2.6)+.50*sin(3.*p.x*k+p.y*k+1.)+.16*sin(9.*p.y*k+4.*p.x*k)+.10*sin(11.*p.x*k-6.*p.y*k+2.);}
    // The colour of the grass: the same for the ground and for each blade on it, so that no edge shows where the blades end.
    vec3 turf(vec2 p){vec4 a=grain(vec3(p/8.,3.5)),b=grain(vec3(p/2.,6.5)),c=grain(vec3(p/16.,9.5));vec3 g=mix(vec3(.062,.098,.024),vec3(.150,.172,.048),smoothstep(.25,.75,a.a*.45+b.a*.25+c.a*.3));return mix(g,vec3(.25,.215,.092),smoothstep(.52,.78,b.a*.35+a.a*.35+(1.-c.a)*.3)*.62);}
    float bare(vec2 p){return smoothstep(.60,.74,grain(vec3(p/4.,12.5)).a*.6+grain(vec3(p/1.,1.5)).a*.4);}\n`;
  const shader=o=>new THREE.ShaderMaterial({...o,uniforms:{...U,...o.uniforms},fragmentShader:glsl+land+o.fragmentShader}),quad=new THREE.PlaneGeometry(2,2);

  // ---------- sky, mountains and the far plain: one sheet behind all ----------
  const sky=new THREE.Mesh(quad,shader({defines:{CRISP:1},depthTest:false,depthWrite:false,uniforms:{unproj:{value:new THREE.Matrix4()}},vertexShader:'uniform mat4 unproj;varying vec3 vD;void main(){vec4 p=unproj*vec4(position.xy,1.,1.);vD=p.xyz/p.w-cameraPosition;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec3 vD;
    float ridge(float a,float s,float k){vec3 q=vec3(cos(a),sin(a),0.)*s;return abs(2.*grain(q+k).a-1.)*.5+abs(2.*grain(q*2.3+k+3.).a-1.)*.27+abs(2.*grain(q*5.1+k+5.).a-1.)*.14+abs(2.*grain(q*11.+k+9.).a-1.)*.07;}
    void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z),h=d.y,px=fwidth(h);vec3 c=heaven(d);
      if(h>.02){vec2 q=d.xz/(h+.12);vec3 u=vec3(q.x*1.1+q.y*.35,q.y*.45-q.x*.15,1.);u.xy+=grain(u*1.1).xy*.10+time*.002;float f=grain(u*vec3(1.6,2.6,1.)).a*.45+grain(u*vec3(3.,11.,1.)+4.).a*.30+grain(u*vec3(6.,29.,1.)+9.).a*.25;c=mix(c,vec3(1.02,.98,.94),smoothstep(.50,.82,f)*.22*smoothstep(.02,.2,h));}
      // Fair-weather clouds: flat below, round above, lit from the sun's side.
      for(int i=0;i<2;i++){float o=float(i),y=(h-.050-.075*o)/(.050+.05*o);if(y<-.3||y>1.5)continue;vec3 q=vec3(cos(a),sin(a),0.)*(13.-5.*o)+vec3(time*.004,0.,o*5.);q.z+=y*1.1;float big=grain(q*.5+o*3.).a,f=grain(q).a*.5+grain(q*2.3).a*.27+grain(q*5.3).a*.15+grain(q*11.).a*.08,k=smoothstep(.0,.16,big*.6+f*.55-.60-.34*max(0.,y)*max(0.,y)-.8*max(0.,-y));
        float g=grain(q*2.3+sun*.35).a*.6+grain(q*5.3+sun*.2).a*.4;vec3 w=mix(vec3(.60,.68,.80),vec3(1.10,1.05,.97),clamp(.25+.65*y+1.1*(f-g)+.35,0.,1.));c=mix(c,mix(w,mist(d),.30),k*.88*smoothstep(-.25,.05,y));}
      // Two rows of mountains, then low hills, then the plain up to the horizon.
      float s=max(dot(d,sun),0.);vec3 m=mist(d);
      float r=.010+.150*ridge(a,3.1,2.)*(.55+.9*grain(vec3(cos(a)*1.5,sin(a)*1.5,4.)).a),e=ridge(a+.004,3.1,2.)-ridge(a-.004,3.1,2.);vec4 t=grain(vec3(a*60.,h*330.,3.)),t2=grain(vec3(a*190.,h*900.,8.));float lit=clamp(.5-e*7.*sign(sin(a-.52))+.5*(t.x+t2.x*.6),0.,1.),snow=smoothstep(.052,.070,h+.022*(t.a-.5)+.012*(t2.a-.5));
      vec3 rock=mix(mix(vec3(.10,.12,.15),vec3(.33,.29,.25),lit),mix(vec3(.40,.50,.68),vec3(1.05,.98,.88),lit),snow);c=mix(c,mix(rock,m,.44+.40*smoothstep(.05,.0,h)),smoothstep(r+px,r-px,h));
      r=.004+.030*ridge(a,6.3,11.)+.006*grain(vec3(cos(a)*30.,sin(a)*30.,1.)).a;t=grain(vec3(a*110.,h*700.,5.));c=mix(c,mix(mix(vec3(.045,.080,.032),vec3(.14,.17,.06),t.a),m,.62),smoothstep(r+px,r-px,h));
      if(h<.0015){float D=min(1.7/max(-h+.0004,.0004),9000.);vec2 p=cameraPosition.xz+d.xz*D;c=mix(turf(p/6.)*(sunCol*.50+skyCol*.45)*clouds(p),m,1.-exp(-D/3600.));}
      gl_FragColor=vec4(show(c),1.);}`}));sky.frustumCulled=false;sky.renderOrder=-9;far.add(sky);

  // ---------- the giant, 10,000 m high, some 30 to 40 km off: he walks his round about you, for ever ----------
  const P=giantWalk.PARTS,him=(()=>{const raw=Uint8Array.from(atob(farGiant.data),c=>c.charCodeAt(0)).buffer,n=farGiant.points,g=new THREE.BufferGeometry(),i16=new THREE.InterleavedBuffer(new Int16Array(raw,0,n*6),6),i8=new THREE.InterleavedBuffer(new Int8Array(raw,0,n*12),12),u8=new THREE.InterleavedBuffer(new Uint8Array(raw,0,n*12),12);
    g.setAttribute('position',new THREE.InterleavedBufferAttribute(i16,3,0));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(i8,3,6,true));g.setAttribute('info',new THREE.InterleavedBufferAttribute(u8,3,9));g.setIndex(new THREE.BufferAttribute(new Uint16Array(raw,n*12,farGiant.triangles*3),1));
    const joints={value:P.map(()=>new THREE.Matrix4())},m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:{joints},vertexShader:`attribute vec3 info;uniform mat4 joints[${P.length}];varying vec3 vN,vP,vW,vO;varying vec2 vI;void main(){mat4 M=joints[int(info.x+.5)];vec4 p=M*vec4(position/64.,1.);vP=position/64.+info.x*37.;vO=p.xyz;vN=mat3(modelMatrix)*(mat3(M)*normal);vI=info.yz/255.;vec4 w=modelMatrix*p;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`varying vec3 vN,vP,vW,vO;varying vec2 vI;void main(){vec3 n=normalize(vN);if(dot(n,cameraPosition-vW)<0.)n=-n;vec4 a=grain(vP/90.),b=grain(vP/26.),c=grain(vP/9.);vec3 N=normalize(n-(b.xyz*.45+c.xyz*.35)),r=mix(vec3(.165,.140,.108),vec3(.27,.21,.14),a.a*.7+b.a*.4)*(.7+.5*c.a);float moss=smoothstep(.50,.72,N.y*.8+.5*(a.a-.5)+.5*(b.a-.5)+.1);r=mix(r,mix(vec3(.045,.072,.020),vec3(.10,.12,.04),c.a),moss*.9);
        vec3 l=r*(sunCol*max(0.,dot(N,sun))*mix(.15,1.,vI.x)+mix(vec3(.17,.17,.10),skyCol,N.y*.5+.5)*vI.y*mix(.25,1.,vI.x));vec3 e=vec3(0.,665.,0.)-vO;l+=r*vec3(4.4,.26,.10)*2.2*exp(-dot(e,e)/22000.);float k=.50+.16*smoothstep(150.,980.,vO.y)+.18*smoothstep(130.,0.,vO.y);gl_FragColor=vec4(show(mix(l,mist(normalize(vW-cameraPosition)),k)),1.);}`}));m.frustumCulled=false;far.add(m);
    // His red heart in the open waist and his amber eye.
    const glow=(col,size,ball)=>{const q=new THREE.Mesh(quad,shader({transparent:true,depthWrite:false,uniforms:{col:{value:col},size:{value:size}},vertexShader:'uniform float size;varying vec2 vU;void main(){vU=position.xy;vec4 q=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*size;gl_Position=projectionMatrix*q;}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
      fragmentShader:`uniform vec3 col;uniform float size;varying vec2 vU;void main(){float r=length(vU),b=${ball?'smoothstep(.36,.33,r)':'smoothstep(.22,.05,r)'};float bars=${ball?'smoothstep(.02,.05,abs(fract(vU.x*3.+vU.y*1.3)-.5))*smoothstep(.02,.06,abs(vU.y*.9-vU.x*.5))':'1.'};vec3 c=col*b*(.55+.45*bars)+col*.42*exp(-r*r*9.)*smoothstep(1.,.5,r);float a=b*.92+.20*exp(-r*r*9.)*smoothstep(1.,.5,r);gl_FragColor=vec4(c*.62,a*.62);}`}));q.frustumCulled=false;q.renderOrder=3;far.add(q);return q;};
    return {mesh:m,joints,heart:glow(new V3(1.,.10,.06),12.6,1),eye:glow(new V3(1.,.62,.26),5.5,0)};})();
  const walk=giantSized(10),mat=new THREE.Matrix4(),qt=new THREE.Quaternion(),one=new V3(1,1,1);
  // (Drawn at a hundredth of his size and distance: the same picture, and the numbers stay small.) toGiant: which way he is (radians) when the clock is 0, away: how far (m), swing: how far round he has walked.
  const giantAt=t=>world.toGiant+world.swing(t),pose=(t,x,z)=>{const p=walk.pose(t+6),a=giantAt(t),K=.1,d=world.away/100;P.forEach((n,i)=>{const q=p.at[n];him.joints.value[i].compose(new V3(q[0],q[1],q[2]),qt.set(q[3],q[4],q[5],q[6]),one);});
    him.mesh.scale.setScalar(K);him.mesh.position.set(x+sin(a)*d,cam.position.y-1.2,z+cos(a)*d);him.mesh.rotation.y=a+world.round*(PI/2+world.front);him.mesh.updateMatrixWorld(true);
    const put=(q,m,v)=>{q.position.set(...v).applyMatrix4(m).applyMatrix4(him.mesh.matrixWorld);q.updateMatrixWorld(true);};put(him.heart,mat.identity(),[0,665,0]);put(him.eye,him.joints.value[P.indexOf('head')],[4,52,68]);};

  // ---------- the ground near you, and its grass ----------
  const disc=(()=>{const n=150,m=90,p=[],id=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const r=900*(j/m)**2.6,a=i/n*TAU;p.push(cos(a)*r,0,sin(a)*r);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,a+1,b+1,b);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);
    const o=new THREE.Mesh(g,shader({defines:{CRISP:1},side:THREE.DoubleSide,vertexShader:land.replace(/vec3 turf[\s\S]*/,'')+'uniform vec3 eye;varying vec3 vW;void main(){vec3 w=position+vec3(eye.x,0.,eye.z);float r=length(position.xz);w.y=ground(w.xz)*smoothstep(900.,500.,r)-.9*smoothstep(500.,900.,r);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:`varying vec3 vW;void main(){vec2 p=vW.xz;float r=length(vW-cameraPosition),e=.25;vec3 n=normalize(vec3(ground(p-vec2(e,0.))-ground(p+vec2(e,0.)),2.*e,ground(p-vec2(0.,e))-ground(p+vec2(0.,e))));vec4 a=grain(vec3(p/.5,2.)),b=grain(vec3(p/.125,5.)),c=grain(vec3(p/.03125,8.));float fine=1.-smoothstep(8.,40.,r);n=normalize(n-(a.xyz*.25+b.xyz*.3*fine+c.xyz*.25*fine)*vec3(1.,.0,1.));
        vec3 g=turf(p),soil=mix(vec3(.10,.072,.045),vec3(.22,.165,.105),b.a*.6+c.a*.4);float s=shadowed(vW+vec3(0.,.01,0.),9.)*clouds(p);g*=mix(1.,.42+.45*a.a+.3*b.a,fine);g=mix(g,soil,bare(p)*.75*mix(.5,1.,fine));
        vec3 v=normalize(cameraPosition-vW);float up=mix(1.,1.20,smoothstep(20.,160.,r))*(.72+.30*a.a+.5*(grain(vec3(p/1.3,4.)).a-.2)*(1.-smoothstep(60.,260.,r)));gl_FragColor=vec4(show(air(g*up*(sunCol*max(0.,dot(n,sun))*s+skyCol*.62),vW)),1.);}`}));o.frustumCulled=false;near.add(o);return o;})();
  // Blades: they stand in a square that comes along with you; wide: how far it reaches. Short turf, so that you see the hoofs come down.
  const blades=(count,wide,hi,thick,from)=>{const g=new THREE.InstancedBufferGeometry();const bp=[],bi=[];for(let k=0;k<3;k++){for(const [x,y] of [[-1,0],[1,0],[-.75,.5],[.75,.5],[0,1]])bp.push(x,y,k);bi.push(...[0,1,2,1,3,2,2,3,4].map(i=>i+k*5));}g.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));g.setIndex(bi);const a=new Float32Array(count*4),b=new Float32Array(count*4);
    for(let i=0;i<count;i++){const f=rnd()<.010;a.set([rnd(0,wide),rnd(0,wide),rnd(.55,1.15)*hi*(rnd()<.06?1.7:1),rnd(0,TAU)],i*4);b.set([rnd(),f?rnd(1,4):0,rnd(.7,1.3)*thick,rnd()],i*4);}g.setAttribute('spot',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('kind',new THREE.InstancedBufferAttribute(b,4));
    const o=new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:glsl.replace(/float shadowed[\s\S]*?\n/,'').replace(/float sunlight[\s\S]*?\n/,'')+land+`attribute vec4 spot,kind;uniform vec3 eye;varying vec3 vC,vW;void main(){float leaf=position.z,ang=spot.w+leaf*2.2;vec2 q=mod(spot.xy+vec2(cos(ang),sin(ang))*step(.5,leaf)*${from>0?'.10':'.045'}-eye.xz+${wide/2}.,${wide}.)-${wide/2}.+eye.xz;float r=length(q-eye.xz),h=position.y,tall=spot.z*(1.-.2*leaf),on=smoothstep(${(wide/2).toFixed(1)},${(wide*(from>0?.36:.22)).toFixed(1)},r)*smoothstep(${from.toFixed(1)},${(from*2.2+.01).toFixed(2)},r)*(1.-.92*bare(q))*(.55+.75*grain(vec3(q/2.,4.)).a);
      float wave=grain(vec3(q/8.+vec2(-time*.32,time*.12),5.)).a,bend=.25+.4*kind.x+.75*(wave-.3)+.05*sin(time*4.+spot.x*9.);vec2 d=normalize(vec2(cos(ang),sin(ang))+vec2(1.1,-.5)*wave*1.5);float w=kind.z*(1.+r*${from>0?'.045':'.07'});
      vec3 p=vec3(q.x,ground(q),q.y)+vec3(-sin(ang),0.,cos(ang))*position.x*w+vec3(d.x*bend*h*h,h*(1.-.25*bend*h),d.y*bend*h*h)*tall*on;vec3 c=turf(q)*mix(.42,1.55,h)*(.75+.55*kind.x);if(kind.y>0.&&h>.8&&leaf<.5)c=kind.y<2.?vec3(.8,.75,.7):kind.y<3.?vec3(.75,.6,.1):vec3(.45,.4,.7);
      vW=p;vC=c*clouds(q);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:'varying vec3 vC,vW;void main(){float s=shadowed(vW,9.);gl_FragColor=vec4(show(air(vC*(sunCol*.80*s+skyCol*.62),vW)),1.);}'}));o.frustumCulled=false;near.add(o);return o;};
  blades(100000,26,.105,.0044,0);blades(110000,84,.125,.0085,5.2);
  // A few stones: they tell how fast you go.
  {const p=[],id=[],g=new THREE.IcosahedronGeometry(1,3),a=g.attributes.position,ig=new THREE.InstancedBufferGeometry();for(let i=0;i<a.count;i++){const v=new V3().fromBufferAttribute(a,i),k=1+.18*sin(v.x*4+1)*sin(v.y*3+2)+.12*sin(v.z*6+v.x*2);p.push(v.x*k,max(-.3,v.y*k*(1-.25*v.y)),v.z*k);id.push(i);}ig.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const s=[];for(let i=0;i<34;i++){const big=rnd()<.2;s.push(rnd(0,128),rnd(0,128),big?rnd(.35,.9):rnd(.06,.22),rnd(0,TAU));}ig.setAttribute('spot',new THREE.InstancedBufferAttribute(new Float32Array(s),4));
    const o=new THREE.Mesh(ig,shader({uniforms:{keep:{value:3.4}},vertexShader:land.replace(/\/\/ The colour[\s\S]*/,'')+`attribute vec4 spot;uniform vec3 eye;uniform float keep;varying vec3 vP,vW,vO;void main(){vec2 q=mod(spot.xy-eye.xz+64.,128.)-64.+eye.xz;float c=cos(spot.w),s=sin(spot.w),r=length(q-eye.xz);vec3 p=position*vec3(1.1,.6,.8)*spot.z*smoothstep(62.,46.,r);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);vO=position;vP=p+spot.xyz;vW=p+vec3(q.x,ground(q)-.05*spot.z,q.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader:`varying vec3 vP,vW,vO;void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));n=normalize(mix(n,normalize(vO),.6));vec4 a=grain(vP/.35),b=grain(vP/.08);vec3 N=normalize(n-(a.xyz+b.xyz)*.22),c=vec3(.27,.235,.185)*(.6+.5*a.a+.3*b.a);c=mix(c,vec3(.065,.085,.028),.85*smoothstep(.62,.85,n.y+.7*(a.a-.5)));gl_FragColor=vec4(show(air(c*(sunCol*max(0.,dot(N,sun))*clouds(vW.xz)+skyCol*(.5+.35*n.y)),vW)),1.);}`}));o.frustumCulled=false;near.add(o);}

  const over=new THREE.Scene(),dark=new THREE.Mesh(quad,new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,uniforms:{black:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float black;varying vec2 vU;void main(){vec2 q=vU-.5;float d=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(0.,0.,0.,mix(.30*dot(q,q)+d,1.,black));}'}));dark.frustumCulled=false;over.add(dark);
  const shadeScene=new THREE.Scene(),stats={};let horse1=null;
  const world={cam,ground,look:{uniforms:U,glsl},renderer,stats,TILE,SUN,toGiant:0,away:40000,round:1,front:.45,giantAt,swing:t=>world.round*t*walk.GO/30000,dark:dark.material.uniforms.black,
    size(w,h){renderer.setPixelRatio(1);renderer.setSize(w,h,false);cam.aspect=w/h;},
    wear(h){if(horse1){near.remove(horse1.group);shadeScene.clear();}horse1=h;near.add(h.group);shadeScene.add(...h.shades);},
    // t: the clock of the wind and the giant. The camera has been set before.
    draw(t){const s=horse1?horse1.state:{x:0,y:ground(0,0),z:0};U.time.value=t;cam.updateProjectionMatrix();cam.updateMatrixWorld();U.eye.value.set(cam.position.x,cam.position.y,cam.position.z);sky.material.uniforms.unproj.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);pose(t,cam.position.x,cam.position.z);
      lamp.position.set(s.x,s.y+.9,s.z).addScaledVector(SUN,25);lamp.lookAt(s.x,s.y+.9,s.z);lamp.updateMatrixWorld();U.shadeMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse);
      renderer.info.reset();renderer.setRenderTarget(shade);renderer.clear();renderer.render(shadeScene,lamp);renderer.setRenderTarget(null);renderer.clear();renderer.render(far,cam);renderer.clearDepth();renderer.render(near,cam);renderer.render(over,cam);stats.calls=renderer.info.render.calls;stats.triangles=renderer.info.render.triangles;}};
  return world;
};
