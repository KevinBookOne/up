// The world around the stone giant, for walk.html and film.js. All of it is as big as in life (trees 15 to 25 m, clouds at 1700 m, mountains up to 2500 m), only he is not: 10,000 m.
// Every picture is made from the time alone, so that a clip can be made picture by picture.
// face, core: which ones he starts with. renderer: the game's own (src/full-room.js: draw(t,'climb',w,o)); without it, one of its own.
const giantScene=(canvas,{face='D',core='B',tech='E'/* TECH */,armour='M'/* ARMOUR */,renderer:given}={})=>{
  const {sin,cos,atan2,atan,PI,abs,max,min,floor,exp,hypot,round,sqrt}=Math,V3=THREE.Vector3,D=PI/180,TAU=2*PI,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},mod=(s,l)=>((s%l)+l)%l;
  let seed=77;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const SIZE=10,W=giantSized(SIZE),TILE=65536;   // how big he is; the land repeats after so many metres, both ways: it has no end
  // (No powerPreference: with the start file's flags, on the NVIDIA card through Vulkan, Chrome refuses 3D when asked for 'high-performance'.)
  const renderer=given||new THREE.WebGLRenderer({canvas,antialias:false}),bare=()=>{renderer.autoClear=false;renderer.setClearColor(0,0);};bare();if(!given)renderer.info.autoReset=false;renderer.getContext().getExtension('OES_texture_float_linear');
  const scene=new THREE.Scene(),close=new THREE.Scene(),over=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,16/9,2,300000);

  // ---------- "From the hill": his way is one very wide loop round your hill (two straights, two gentle bends), so he never leaves and nothing has to jump ----------
  const HILL=[8300,0],TOP=900,TIGHT=15000,EVEN=19000,SOFT=7000,HALF=PI*TIGHT+EVEN+SOFT,LOOP=2*HALF,FIRST=-13300;   // the hill, how high; the bends' radius, a straight, how long he takes into a bend; where he starts
  const loop=(()=>{const n=4000,h=LOOP/n,p=[[0,0,0]];for(let i=0;i<n;i++){const u=((i+.5)*h)%HALF,k=ease(EVEN/2,EVEN/2+SOFT,min(u,HALF-u))/TIGHT,[x,z,a]=p[i],b=a+k*h/2;p.push([x+sin(b)*h,z+cos(b)*h,a+k*h]);}
    return s=>{const r=floor(s/LOOP),u=(s-r*LOOP)/h,i=min(n-1,floor(u)),k=u-i,a=p[i],b=p[i+1];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k+r*TAU];};})();
  const wrap=v=>v-TILE*round(v/TILE),CAMP=[5200,27000];   // CAMP: where you stand at his feet

  // ---------- light and air, the same for all ----------
  const SUN=new V3(.44,.50,.76).normalize(),DOTS=4096,[shade,shadeFine]=[0,1].map(()=>{const t=new THREE.WebGLRenderTarget(DOTS,DOTS);t.depthTexture=new THREE.DepthTexture(DOTS,DOTS,THREE.UnsignedIntType);return t;});   // his shadow: all of it, and a finer piece where you look from near
  // How far each spot of the land is from where he walks: mountains and woods keep clear of it. 128 m to a dot.
  const M=512,free=new Float32Array(M*M).fill(12000);for(let s=0;s<LOOP;s+=400){const [x,z]=loop(s),i=round(x/128),j=round(z/128);for(let b=-92;b<=92;b++)for(let a=-92;a<=92;a++){const o=((j+b)&511)*M+((i+a)&511);free[o]=min(free[o],hypot(a,b)*128);}}
  for(let j=0;j<M;j++)for(let i=0;i<M;i++)free[j*M+i]=min(free[j*M+i],abs(wrap((i+.5)*128)));
  const laneTex=new THREE.DataTexture(new Uint16Array(Array.from(free).flatMap(v=>[THREE.DataUtils.toHalfFloat(v),0,0,0])),M,M,THREE.RGBAFormat,THREE.HalfFloatType);laneTex.wrapS=laneTex.wrapT=THREE.RepeatWrapping;laneTex.magFilter=laneTex.minFilter=THREE.LinearFilter;laneTex.needsUpdate=true;
  const lamp=new THREE.OrthographicCamera(-1,1,1,-1,1000,34000),U={grainMap:{value:giantGrain(THREE)},laneTex:{value:laneTex},tallTex:{value:null},skinTex:{value:null},shadeMap:{value:shade.depthTexture},shadeMat:{value:new THREE.Matrix4()},fineMap:{value:shadeFine.depthTexture},fineMat:{value:new THREE.Matrix4()},shadeDot:{value:3},sun:{value:SUN},sunCol:{value:new V3(2.55,2.12,1.55)},skyCol:{value:new V3(.50,.64,.86)},
    ...giantNight.uniforms(THREE)/* NIGHT; day in it: what is left of daylight in all that has a fixed colour below */,time:{value:0},nearAir:{value:0}/* MIDDLE */,him:{value:new THREE.Vector4()},feet:{value:[new THREE.Vector4(),new THREE.Vector4()]}};
  const riverX=z=>{const a=z/TILE*TAU;return 3000+560*cos(4*a+.7)+330*sin(9*a+1)+150*sin(23*a);},earth=prints(THREE,{walk:W,river:(x,z)=>abs(wrap(x)-riverX(wrap(z)))/sqrt(1+((riverX(wrap(z)+20)-riverX(wrap(z)-20))/40)**2)});Object.assign(U,earth.uniforms);   // PRINTS
  const NIGHT=giantNight.glsl;   // NIGHT (night.js): its sky, air, eye and lights; all of it behind if(night>0.)
  const AIR=`precision highp sampler3D;uniform sampler3D grainMap;uniform sampler2D shadeMap,fineMap,tallTex,skinTex;uniform mat4 shadeMat,fineMat;uniform float shadeDot;uniform vec3 sun,sunCol,skyCol;uniform vec4 him;uniform float nearAir;   // MIDDLE: nearAir: for one who climbs on him: some haze from 100 m on, on him alone, so that near, middle and far part from each other (0: none)
  vec4 grain(vec3 p){return texture(grainMap,p/16.);}
  ${NIGHT}
  vec3 heaven(vec3 d){if(night>.3)return nightHeaven(d);   // NIGHT
    float h=max(d.y,0.),s=max(dot(d,sun),0.);vec3 c=mix(vec3(.46,.70,.97),vec3(.080,.23,.60),pow(smoothstep(0.,.8,h),.56));c=mix(c,mix(vec3(.70,.88,1.),vec3(1.,.93,.80),s*s),exp(-h*11.)*(.40+.35*s*s));c+=vec3(1.,.72,.42)*(.16*pow(s,6.)+.35*pow(s,60.));if(night>0.)c=mix(c*day,nightHeaven(d),dawn);/* NIGHT */return c;}
  // Air: tens of kilometres of it. Blue between you and what is far, thickest below; on him more with height and on what lies behind his nearer side (him: where he is, how much of this, how lost he is in the clouds above).
  float ragged(vec3 p){return p.y+2400.*(grain(p/1300.).a-.5)+1300.*(grain(p/420.+3.).a-.5)+600.*(grain(p/150.+7.).a-.5);}   // the edge of the cloud he is lost in
  float haze(vec3 p){float r=length(p-cameraPosition),f=min(r,30000.+.30*max(0.,r-30000.)),h=max(0.,.5*(p.y+cameraPosition.y)),k=f/27000.*(.25+.90*exp(-h/1500.));
  #ifdef HIM
  k+=him.z*(.32*smoothstep(0.,3800.,r-length(vec3(him.x,p.y,him.y)-cameraPosition))+.30*smoothstep(1200.,9800.,p.y))+(him.w>0.?him.w*4.5*smoothstep(3000.,5600.,ragged(p)):0.)/* MIDDLE: asked only where he is lost in clouds */+nearAir*(1.-exp(-max(0.,r-70.)/650.));   // MIDDLE
  #endif
  return 1.-exp(-k);}
  vec3 air(vec3 c,vec3 p){float s=max(dot(normalize(p-cameraPosition),sun),0.);vec3 a=mix(vec3(.36,.55,.82),vec3(.80,.82,.82),.12+.5*s*s);
  #ifdef HIM
  if(him.w>0.)a=mix(a,vec3(.70,.715,.735),him.w*smoothstep(2800.,4600.,ragged(p)));
  #endif
  if(night>0.)a=mix(a*day,nightAir(normalize(p-cameraPosition)),dawn);   // NIGHT
  return mix(c,a,haze(p));}
  vec3 show(vec3 c){if(night>0.)c=nightSeen(c);/* NIGHT */c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));if(night>0.)c+=grit();/* NIGHT */return c;}
  `;
  const glsl=AIR+`// 1: in the sun, 0: in his shadow; soft (wide: how soft, in dots).
  float shadow1(vec3 p,float wide){vec3 f=(fineMat*vec4(p,1.)).xyz,q=(shadeMat*vec4(p,1.)).xyz;bool fine=f.x>.01&&f.x<.99&&f.y>.01&&f.y<.99&&f.z<1.;if(fine)q=f;else if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float s=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
    for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*wide/${DOTS}.,a=t+float(i)*2.39996;vec2 u=q.xy+vec2(cos(a),sin(a))*r;s+=step(q.z,fine?texture2D(fineMap,u).r:texture2D(shadeMap,u).r);}return s/14.;}
  float shadowed(vec3 p,float wide){if(night>0.){float s=smoothstep(0.,1.,(p.y-duskLine.x)/duskLine.y);return s*sunCol.g>.0005?s*shadow1(p,wide):0.;}return shadow1(p,wide);}   // NIGHT: the plain loses the sun first
  float sunlight(vec3 p,vec3 n){return shadowed(p+(n*3.+sun*3.)*shadeDot,3.5);}
  `;
  const shader=o=>new THREE.ShaderMaterial({...o,uniforms:{...U,...o.uniforms},fragmentShader:glsl+o.fragmentShader});
  const FLAT='varying vec3 vW,vN,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=position;vW=w.xyz;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',ALL='varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}',quad=new THREE.PlaneGeometry(2,2);
  const paint=(target,m)=>{const s=new THREE.Scene(),q=new THREE.Mesh(quad,m);q.frustumCulled=false;s.add(q);renderer.setRenderTarget(target);renderer.render(s,cam);};

  // ---------- the land: how high it is, drawn once by the graphics card, 32 m to a dot ----------
  // A plain where he walks, low hills beside it, mountains up to 2500 m behind it; your hill with a few lower ones round it.
  const KNOLLS=[[0,0,TOP,.78,90],...[[2700,.50,520],[3300,-.42,400],[2300,1.35,480],[3600,2.2,560],[2600,3.1,430],[3900,-1.9,600],[3000,-1.15,380],[5200,.12,330]].map(([d,t,h])=>{const [x,z]=loop(FIRST+3400),a=atan2(x-HILL[0],z-HILL[1])+t;return [sin(a)*d,cos(a)*d,h,.42,260];})];
  const RIVER=`float riverAt(float z){float a=z/${TILE}.*6.2831853;return 3000.+560.*cos(4.*a+.7)+330.*sin(9.*a+1.)+150.*sin(23.*a);}
    float river(vec2 p){vec2 P=mod(p+${TILE/2}.,${TILE}.)-${TILE/2}.;return abs(P.x-riverAt(P.y))/sqrt(1.+pow((riverAt(P.y+20.)-riverAt(P.y-20.))/40.,2.));}
  `;   // PRINTS: on its own, for the prints too
  const LAND=RIVER+`uniform sampler2D laneTex;float knoll(vec2 d,float h,float s,float a){return h-s*(sqrt(dot(d,d)+a*a)-a);}
    float land(vec2 p){float L=texture2D(laneTex,p/${TILE}.).r;vec2 P=mod(p+${TILE/2}.,${TILE}.)-${TILE/2}.;
      vec2 q=p+grain(vec3(p/4096.,1.5)).xy*620.+grain(vec3(p/1024.,3.5)).xy*130.;float r=0.,a=.52,w=1.,c=4096.;
      for(int i=0;i<8;i++){float n=1.-abs(2.*grain(vec3(q/c,7.3+float(i)*1.7)).a-1.);n*=n;r+=a*n*w;w=clamp(n*1.7,0.,1.);a*=.5;c*=.5;}
      float open=smoothstep(-3500.,-900.,P.x)*(1.-smoothstep(23000.,27000.,P.x)),camp=smoothstep(2600.,6000.,length(P-vec2(${CAMP[0]-600}.,${CAMP[1]}.))),m=smoothstep(2300.,6800.,L)*mix(1.,.07,open)*mix(1.,camp,open),big=smoothstep(.30,.62,grain(vec3(p/4096.,12.5)).a*.7+grain(vec3(p/2048.,5.5)).a*.3);
      float h=m*(250.*r+2500.*pow(r,1.35)*mix(.42,1.,big));
      h+=smoothstep(5600.,9500.,L)*camp*(110.*max(0.,grain(vec3(p/2048.,2.5)).a-.38)+30.*grain(vec3(p/512.,9.5)).a);
      vec2 d=P-vec2(${HILL[0]}.,${HILL[1]}.);float k=-1e4,g=26.*(grain(vec3(p/256.,4.4)).a-.5)+11.*(grain(vec3(p/64.,6.4)).a-.5);
      ${KNOLLS.map(([x,z,h,s,a],i)=>`k=max(k,knoll(d-vec2(${x.toFixed(1)},${z.toFixed(1)}),${h.toFixed(1)},${s.toFixed(3)},${a.toFixed(1)})${i?'+g*2.':'+g*smoothstep(120.,420.,length(d))'});`).join('')}
      float e=clamp(.5+.5*(k-h)/70.,0.,1.);return mix(h,k,e)+70.*e*(1.-e)*step(-900.,k);}
  `;
  const tall=new THREE.WebGLRenderTarget(2048,2048,{type:THREE.FloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  paint(tall,shader({vertexShader:ALL,fragmentShader:LAND+`varying vec2 vU;void main(){gl_FragColor=vec4(land((vU*.5+.5)*${TILE}.),0.,0.,1.);}`}));U.tallTex.value=tall.texture;
  // Its skin: slope, whether a mountain stands before the sun, how much wood grows there.
  const skin=new THREE.WebGLRenderTarget(2048,2048,{type:THREE.HalfFloatType,depthBuffer:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,anisotropy:8});
  paint(skin,shader({vertexShader:ALL,fragmentShader:LAND+`varying vec2 vU;float H(vec2 p){return texture2D(tallTex,p/${TILE}.).r;}void main(){vec2 p=(vU*.5+.5)*${TILE}.;float h=H(p),e=32.;vec2 g=vec2(H(p+vec2(e,0.))-H(p-vec2(e,0.)),H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e);
      vec2 s=normalize(sun.xz);float up=sun.y/length(sun.xz),lit=1.;for(int i=1;i<=48;i++){float d=float(i)*90.;lit=min(lit,smoothstep(-.02,.05,(h+d*up-H(p+s*d))/d));}
      float n=grain(vec3(p/1024.,1.2)).a*.42+grain(vec3(p/512.,2.2)).a*.28+grain(vec3(p/128.,3.2)).a*.18+grain(vec3(p/64.,8.2)).a*.12,st=length(g);
      float f=smoothstep(.485,.625,n+.10*smoothstep(.08,.35,st)*(1.-smoothstep(1100.,1600.,h))-.30*smoothstep(1300.,1750.,h))*(1.-smoothstep(.75,1.1,st))*smoothstep(110.,220.,river(p));
      gl_FragColor=vec4(g,lit,f);}`}));U.skinTex.value=skin.texture;renderer.setRenderTarget(null);

  // ---------- the sky ----------
  const sky=new THREE.Mesh(quad,shader({depthTest:false,depthWrite:false,uniforms:{unproj:{value:new THREE.Matrix4()},roof:{value:0},side:{value:new THREE.Vector2(0,1)}},vertexShader:'uniform mat4 unproj;varying vec3 vD;void main(){vec4 p=unproj*vec4(position.xy,1.,1.);vD=p.xyz/p.w-cameraPosition;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform float roof,time;uniform vec2 side;varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=heaven(d),veil=vec3(1.02,.98,.94);if(night>0.){c=nightSky(c,d);veil=skyVeil*(1.+.8*dawn*(pow(max(0.,dot(d,sunAt)),3.)*(1.-dim)+pow(max(0.,dot(d,moonAt)),8.)*dim));}/* NIGHT */if(d.y>.02){vec2 q=d.xz/(d.y+.12);vec3 u=vec3(q.x*1.1+q.y*.35,q.y*.45-q.x*.15,1.);u.xy+=grain(u*1.1).xy*.10;float f=grain(u*vec3(1.6,2.6,1.)).a*.45+grain(u*vec3(3.,11.,1.)+4.).a*.30+grain(u*vec3(6.,29.,1.)+9.).a*.25;
      c=mix(c,veil,smoothstep(.52,.82,f)*(night>0.?mix(.17,.34,dawn):.17)*smoothstep(.02,.2,d.y));}
      // At his feet: high grey cloud over the upper sky, which his leg fades into.
      if(roof>0.&&d.y>.05){vec2 q=d.xz/(d.y+.05)*2.4+time*.004;vec4 w=grain(vec3(q*.8,3.));q+=w.xy*.25;float f=grain(vec3(q*1.6,5.)).a*.45+grain(vec3(q*3.7,7.)).a*.28+grain(vec3(q*8.1,9.)).a*.17+grain(vec3(q*17.,2.)).a*.10,a=roof*smoothstep(.36,.60,d.y+.55*(f-.5)+.34*smoothstep(.72,.97,dot(normalize(d.xz),side))*smoothstep(.30,.52,d.y));c=mix(c,mix(vec3(.50,.545,.61),vec3(.94,.93,.91),smoothstep(.30,.72,f))*day,a);}gl_FragColor=vec4(show(c),1.);}`}));sky.frustumCulled=false;sky.renderOrder=-9;scene.add(sky);

  // ---------- the skin of the land, near and far: grass, woods that are only a texture from here, rock, snow, a river 90 m wide ----------
  const SKIN=LAND+earth.glsl.head()+`uniform vec4 feet[2];uniform float time;   // PRINTS: head, lie, earth, sky, pond
    vec3 skin(vec3 w){vec2 p=w.xz;float r=length(w-cameraPosition),w0=time*.0006;vec4 k=texture2D(skinTex,p/${TILE}.);if(night>0.)k.z=nightMountains(p,k.z);/* NIGHT */${earth.glsl.lie}
      vec4 a=grain(vec3(p/2048.,.5)),b=grain(vec3(p/512.,3.5)),c=grain(vec3(p/128.,6.5)),d=grain(vec3(p/32.,9.5)),e=grain(vec3(p/8.,2.5));
      vec3 n=normalize(vec3(-k.x-(b.x*.05+c.x*.06+d.x*.06),1.,-k.y-(b.y*.05+c.y*.06+d.y*.06)));float steep=1.-normalize(vec3(-k.x,1.,-k.y)).y;
      vec3 g=mix(vec3(.085,.130,.030),vec3(.200,.225,.055),smoothstep(.25,.75,a.a*.35+b.a*.35+c.a*.3));g=mix(g,vec3(.29,.26,.10),smoothstep(.52,.80,b.a*.4+c.a*.4+(1.-a.a)*.3)*.55);g*=.72+.30*c.a+.24*d.a+.16*(e.a-.5);
      // Woods: their edge frays, their tops are rough.
      vec4 t=grain(vec3(p/13.,4.5)),u=grain(vec3(p/5.5,1.5));float wide=length(fwidth(p)),f=clamp(k.w*.86+(b.a-.5)*.30+(c.a-.5)*.62*step(.02,k.w)+.04,0.,1.),tops=t.a*.6+d.a*.4;f=mix(smoothstep(.05,.95,f),smoothstep(-.10,.10,f-.12-tops*.72),1.-smoothstep(2.,16.,wide));g=mix(g,vec3(.034,.060,.022)*(.45+1.1*t.a+.5*d.a),f*.93);n=normalize(n-vec3(t.x,0.,t.y)*.55*f-vec3(u.x,0.,u.y)*.25*f);
      // Rock where it is steep or high, snow on the tops.
      vec4 R=grain(vec3(p.x/90.,w.y/60.,p.y/90.)),S=grain(vec3(p.x/22.,w.y/9.,p.y/22.));float o=smoothstep(.20,.34,steep+.16*(R.a-.5)+.10*(S.a-.5)+.10*smoothstep(1000.,1700.,w.y))*smoothstep(120.,320.,w.y);g=mix(g,mix(vec3(.13,.115,.10),vec3(.27,.235,.195),R.a*.6+S.a*.5),o);n=normalize(n-(R.xyz*.30+S.xyz*.35)*o);
      float i=smoothstep(1420.,1660.,w.y+260.*(b.a-.5)+240.*(c.a-.5)+110.*(d.a-.5)-900.*max(0.,steep-.26));g=mix(g,vec3(.80,.84,.90),i);
      float edge=river(p)+(c.a-.5)*50.,water=(1.-smoothstep(42.,48.,edge))*(1.-smoothstep(20.,40.,w.y));g=mix(g,vec3(.33,.31,.21),(1.-smoothstep(46.,95.,edge))*.7*(1.-smoothstep(20.,40.,w.y)));
      ${earth.glsl.earth}float drift=grain(vec3(p/2048.+w0,12.5)).a*.55+grain(vec3(p/512.+w0,1.5)).a*.45,cloud=mix(.50,1.,smoothstep(.36,.52,drift)),s=cloud*shadowed(vec3(p.x,w.y+2.,p.y),6.)*k.z;   // the shadows of clouds, his, the mountains'
      float under=1.;for(int j=0;j<2;j++){vec2 q=p-feet[j].xy;float z=max(0.,feet[j].z);under*=1.-.62*exp(-dot(q,q)/(780000.+900.*z*z))*exp(-z/380.);}   // darker right under his feet
      ${earth.glsl.sky}      vec3 col=g*(sunCol*max(0.,dot(n,sun))*s*1.12+skyCol*(.40+.18*n.y)*under);vec3 v=normalize(cameraPosition-w);if(water>0.)/* NIGHT */col=mix(col,mix(heaven(normalize(vec3(-v.x,max(.05,v.y),-v.z))),vec3(.10,.16,.17)*day,.30+.3*v.y)*(.6+.4*s),water);if(night>0.&&water>0.)col+=nightGlint(normalize(vec3(-v.x,max(.05,v.y),-v.z)+n*vec3(.10,0.,.10)),w)*water*s;/* NIGHT */${earth.glsl.pond}return col;}
  `;
  const CHUNK=16384,sheets=[256,64].map((n,far)=>{const g=new THREE.InstancedBufferGeometry(),p=[],id=[],m=n+3,at=i=>[cl((i-1)/n),i===0||i===n+2?1:0];for(let j=0;j<m;j++)for(let i=0;i<m;i++){const [x,a]=at(i),[z,b]=at(j);p.push(x,max(a,b),z);}for(let j=0;j<m-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i,b=a+m;id.push(a,b,a+1,a+1,b,b+1);}   // the outermost ring hangs down like a skirt: no gap shows between sheets
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);const o=new THREE.InstancedBufferAttribute(new Float32Array(400),2);o.setUsage(THREE.DynamicDrawUsage);g.setAttribute('spot',o);
    const q=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:{dent:{value:0}},vertexShader:`uniform sampler2D tallTex;uniform float dent;attribute vec2 spot;varying vec3 vW;void main(){vec2 p=spot+position.xz*${CHUNK}.;float h=textureLod(tallTex,p/${TILE}.,0.).r-position.y*${far?500:260}.;h-=dent*(1.-smoothstep(300.,760.,length(p-vec2(${HILL[0]}.,${HILL[1]}.))));vW=vec3(p.x,h,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      fragmentShader:SKIN+'varying vec3 vW;void main(){if(hole(vW.xz))discard;gl_FragColor='+/* PRINTS */'vec4(show(air(skin(vW),vW)),1.);}'}));q.frustumCulled=false;q.renderOrder=5;scene.add(q);return q;});
  earth.show({shader,skin:SKIN,river:RIVER,group:scene});   // PRINTS
  const frustum=new THREE.Frustum(),box=new THREE.Box3(),layLand=()=>{frustum.setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const l=[[],[]],ci=floor(cam.position.x/CHUNK),cj=floor(cam.position.z/CHUNK);
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const x=(ci+i)*CHUNK,z=(cj+j)*CHUNK;box.min.set(x,-300,z);box.max.set(x+CHUNK,2900,z+CHUNK);if(!frustum.intersectsBox(box))continue;const d=hypot(max(0,abs(x+CHUNK/2-cam.position.x)-CHUNK/2),max(0,abs(z+CHUNK/2-cam.position.z)-CHUNK/2));if(d<98000)l[d<27000?0:1].push(x,z);}
    sheets.forEach((q,i)=>{const a=q.geometry.attributes.spot;a.array.set(l[i].slice(0,400));a.needsUpdate=true;q.geometry.instanceCount=min(200,l[i].length/2);q.visible=l[i].length>0;});};

  // ---------- trees, 14 to 24 m: from here to 4400 m; farther off they are only the texture of the woods ----------
  const RIM=1300,grove=(wide=9216)=>{const g=new THREE.InstancedBufferGeometry(),p=[];for(const [y0,y1,r] of [[.08,.62,.20],[.36,1,.13]])for(let i=0;i<5;i++){const a=i/5*TAU,b=(i+1)/5*TAU;p.push(cos(a)*r,y0,sin(a)*r,0,y1,0,cos(b)*r,y0,sin(b)*r);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const at=[];seed=4242;for(let i=0;i<130000;i++){const q=[rnd(0,wide),rnd(0,wide),rnd(13,24),rnd()];if(i<130000*(wide/9216)**2)at.push(...q);}g.setAttribute('spot',new THREE.InstancedBufferAttribute(new Float32Array(at),4));
    const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:{from:{value:new THREE.Vector2()},free:{value:0}},vertexShader:AIR+earth.glsl.head(RIVER)+`attribute vec4 spot;uniform float free;uniform vec2 from;varying vec3 vC,vW;
      void main(){vec2 q=mod(spot.xy-cameraPosition.xz+${wide/2}.,${wide}.)-${wide/2}.+cameraPosition.xz;float r=length(q-cameraPosition.xz);vec4 k=textureLod(skinTex,q/${TILE}.,0.);dent(q);float hurt=1.-smoothstep(.0,.30,dFar),fall=dFresh*(1.-smoothstep(.45,.85,dFar+.5*fract(spot.w*5.1)-.25))*(1.-dGreen),on=step(from.x,r)*step(r,from.y)*step(.15+.70*fract(spot.w*7.3),max(k.w*(1.-hurt*dFresh),dTree*step(dWet,dH-1.)))*(1.-free*step(fract(spot.w*3.1),.93)*step(abs(q.y-cameraPosition.z),1.9*(cameraPosition.x-q.x)));   // PRINTS; free: at his feet few trees before him, or they hide the rim
      vec3 w=vec3(q.x,textureLod(tallTex,q/${TILE}.,0.).r+dH-1.+3.*fall,q.y)+(position*vec3(1.+.4*spot.w,1.-.93*fall,1.+.4*spot.w)+vec3(dOut.x,0.,dOut.y)*position.y*fall*.95)*spot.z*on*(1.-smoothstep(3800.,4400.,r));vW=w;vec3 n=normalize(vec3(position.x,.20,position.z));vec4 h=shadeMat*vec4(w,1.);h.xyz/=h.w;
      float s=(all(greaterThan(h.xy,vec2(.01)))&&all(lessThan(h.xy,vec2(.99)))&&texture2D(shadeMap,h.xy).r<h.z)?0.:1.;s*=night>0.?nightMountains(q,k.z)*smoothstep(0.,1.,(w.y-duskLine.x)/duskLine.y):k.z;/* NIGHT */vC=mix(vec3(.026,.050,.020),vec3(.062,.088,.030),spot.w)*(.40+.85*position.y)*(sunCol*(.25+.75*max(0.,dot(n,sun)))*s+skyCol*.8);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:'varying vec3 vC,vW;void main(){gl_FragColor=vec4(show(air(vC,vW)),1.);}'}));m.frustumCulled=false;return m;},woodsFar=grove(),woodsNear=grove(2*RIM+100);scene.add(woodsFar);close.add(woodsNear);

  // ---------- the giant ----------
  const giant=stoneGiant({size:SIZE,look:{uniforms:U,glsl},face,core,tech,armour/* ARMOUR */}),shadeScene=new THREE.Scene(),twin=new THREE.Mesh(giant.mesh.geometry,giant.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;shadeScene.add(twin);if(giant.head)shadeScene.add(giant.head.shade);/* HEAD */if(giant.core)shadeScene.add(giant.core.shade);/* CORE */if(giant.tech)shadeScene.add(giant.tech.shade);/* TECH */if(giant.armour)shadeScene.add(giant.armour.shade);/* ARMOUR */if(giant.plants)shadeScene.add(...giant.plants.shades);/* PLANTS */scene.add(giant.group);
  const light0=typeof giantLight==='undefined'?null:giantLight(THREE,{giant,twin,renderer}),fields=light0?[light0.woods(woodsFar,9216),light0.woods(woodsNear,2*RIM+100,4)]:[];   // LIGHT (light.js): only what is seen, only as fine as it is seen

  // ---------- NIGHT (night.js): dark.set(0..1), dark.at(height) ----------
  const dark=giantNight(THREE,{uniforms:U,giant,renderer,scene,close,over,lamp,SIZE});dark.dress(glsl);dark.land({paint,shader,ALL,TILE});renderer.setRenderTarget(null);

  // ---------- what is right before you, drawn on its own so that neither the grass nor he flickers: the hilltop or a meadow, grass, stones, a walker with a pack, real trees ----------
  const near=new THREE.Group(),rise=(x,z)=>{const r=hypot(x,z);return TOP-.78*(sqrt(r*r+8100)-90)+(.35*sin(x*.06+1)*sin(z*.05)+.14*sin(x*.19+z*.13))*ease(3,30,r);};close.add(near);
  const NEARSKIN=SKIN+`varying vec3 vW,vN,vP;void main(){vec4 a=grain(vP/18.),b=grain(vP/3.),c=grain(vP/.6),d=grain(vP/.13);vec3 n=normalize(vN);if(n.y<0.)n=-n;n=normalize(n-(a.xyz*.2+b.xyz*.25+c.xyz*.25));float r=length(vW-cameraPosition);
      vec4 far=grain(vP/75.);vec3 g=mix(vec3(.054,.090,.024),vec3(.128,.150,.046),a.a*.35+b.a*.35+far.a*.3)*(.55+.5*c.a+.4*d.a)*(sunCol*max(0.,dot(n,sun))*shadowed(vW+vec3(0.,1.,0.),6.)+skyCol*.7);gl_FragColor=vec4(show(air(mix(g,skin(vW),smoothstep(60.,700.,r)),vW)),1.);}`;
  const disc=(R,y,e)=>{const n=120,m=80,p=[],id=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const r=R*(j/m)**e,a=i/n*TAU,x=cos(a)*r,z=sin(a)*r;p.push(x,y(x,z),z);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,a+1,b+1,b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();const o=new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:FLAT,fragmentShader:NEARSKIN}));o.frustumCulled=false;near.add(o);return o;};
  const hill=disc(600,rise,2.2),lawn=(x,z)=>{const r=hypot(x,z);return (3.2*sin(x*.012+1)*sin(z*.0095+.4)+1.4*sin(x*.031+z*.022))*ease(50,260,r)*ease(RIM,700,r)*(1-.85*ease(.9,.35,abs(atan2(z,-x)))*ease(90,330,r));},/* PRINTS: flat towards him, or it hides the rim */meadow=disc(RIM+30,lawn,2.2);
  const blades=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-.7,.5,0,.7,.5,0,0,1,0],3));g.setIndex([0,1,2,1,3,2,2,3,4]);const n=60000,a=new Float32Array(n*4),b=new Float32Array(n*4);
    for(let i=0;i<n;i++){const r=1.2+58*rnd()**1.5,t=rnd(0,TAU),x=cos(t)*r,z=sin(t)*r,f=rnd()<.012;a.set([x,rise(x,z),z,rnd(.20,.44)*(1+r*.006)],i*4);b.set([rnd(0,TAU),rnd(),f?rnd(1,4):0,.010*(1+r*.09)],i*4);}
    g.setAttribute('spot',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('kind',new THREE.InstancedBufferAttribute(b,4));
    const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:{level:{value:0}},vertexShader:`attribute vec4 spot,kind;uniform float time,level;${giantNight.K}uniform vec2 duskLine;uniform vec3 sunCol,skyCol;varying vec3 vC;void main(){float h=position.y,bend=.30+.35*kind.y+.12*sin(time*1.4+spot.x*.35+spot.z*.2)+.05*sin(time*3.7+spot.x*2.);vec2 d=vec2(cos(kind.x),sin(kind.x));vec3 p=vec3(spot.x,mix(spot.y,0.,level),spot.z);
      p+=vec3(-d.y,0.,d.x)*position.x*kind.w+vec3(d.x*bend*h*h,h,d.y*bend*h*h)*spot.w;vec3 c=mix(vec3(.048,.082,.018),vec3(.135,.165,.052),kind.y*.7+.3*h);if(kind.z>0.&&h>.8)c=kind.z<2.?vec3(.8,.75,.7):kind.z<3.?vec3(.75,.6,.1):vec3(.45,.4,.7);
      vC=c*(.35+.75*h)*(sunCol*(night>0.?smoothstep(0.,1.,((level>.5?0.:900.)-duskLine.x)/duskLine.y):1.)*(.55+.45*h)+skyCol*.6);/* NIGHT */gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(show(vC),1.);}'}));m.frustumCulled=false;near.add(m);return m;})();
  const TINT='attribute vec3 tint;varying vec3 vW,vN,vC,vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=position;vW=w.xyz;vN=normal;vC=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',tinted=(p,n,c,frag)=>{const g=new THREE.BufferGeometry();[['position',p],['normal',n],['tint',c]].forEach(([k,v])=>g.setAttribute(k,new THREE.Float32BufferAttribute(v,3)));const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:TINT,fragmentShader:'varying vec3 vW,vN,vC,vP;void main(){'+frag+'}'}));m.frustumCulled=false;near.add(m);return m;};
  // The stones and the walker stand where you look first.
  const [ax,az]=loop(FIRST+3000),look=atan2(ax-HILL[0],az-HILL[1]),props=(()=>{const p=[],n=[],c=[],put=(g,x,y,z,s,col)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,look+rnd(-.1,.1),0)),new V3(...s)));g.computeVertexNormals();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(...col);};
    const ball=()=>new THREE.IcosahedronGeometry(1,2),spot=(d,t)=>[sin(look+t)*d,cos(look+t)*d];
    {const [x,z]=spot(25,.31),y=rise(x,z),R=[cos(look),-sin(look)],F=[sin(look),cos(look)],b=(g,r,h,f,s,col)=>put(g,x+R[0]*r+F[0]*f,y+h,z+R[1]*r+F[1]*f,s,col);
      b(ball(),-.12,.42,-.06,[.10,.48,.12],[.10,.09,.08]);b(ball(),.12,.42,.08,[.10,.48,.12],[.10,.09,.08]);b(ball(),0,1.12,0,[.23,.40,.17],[.42,.07,.05]);b(ball(),-.27,1.08,0,[.08,.36,.10],[.42,.07,.05]);b(ball(),.27,1.08,.05,[.08,.36,.10],[.42,.07,.05]);b(ball(),0,1.62,0,[.12,.15,.13],[.10,.06,.04]);
      b(new THREE.BoxGeometry(1,1,1),0,1.18,-.27,[.38,.58,.26],[.20,.12,.06]);b(new THREE.CylinderGeometry(1,1,1,10).rotateZ(PI/2),0,1.54,-.25,[.52,.10,.10],[.28,.34,.40]);}
    for(const [d,t,s] of [[23,.66,.9],[13,.55,.3],[34,-.30,.7],[19,-.12,.3],[24,1.4,1.3],[17,2.6,.9],[28,3.6,1.6],[21,4.6,.8]]){const [x,z]=spot(d,t),g=new THREE.IcosahedronGeometry(1,3),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=new V3().fromBufferAttribute(a,i),k=1+.18*sin(v.x*4+x)*sin(v.y*3+z)+.12*sin(v.z*6+x*2);a.setXYZ(i,v.x*k,max(-.3,v.y*k*(1-.25*v.y)),v.z*k);}put(g,x,rise(x,z)-s*.05,z,[s*1.1,s*.55,s*.8],[.33,.30,.25]);}
    return tinted(p,n,c,'vec4 a=grain(vP/.5),b=grain(vP/.12);vec3 n=normalize(normalize(vN)-(a.xyz+b.xyz)*.22),c=vC*(.75+.5*a.a);if(vC.g>.25&&vC.b<.35)c=mix(c,vec3(.065,.085,.028),.8*smoothstep(.70,.95,n.y+.7*(a.a-.5)));gl_FragColor=vec4(show(c*(nightKey(vW.y)*max(0.,dot(n,sun))+skyCol*(.55+.35*n.y))),1.);');})();
  // Spruces round your camp, 12 to 25 m high: many at the sides, few before him.
  const spruces=(()=>{const p=[],n=[],c=[],tree=(x,z,h,y0)=>{const from=p.length;const tall=24,lean=rnd(-.02,.02),k=rnd(.8,1.2),R=h*rnd(.13,.18);for(let i=0;i<4;i++){const a=i/4*TAU,b=(i+1)/4*TAU,r=h*.014;p.push(x+cos(a)*r,0,z+sin(a)*r,x+lean*h,h*.9,z,x+cos(b)*r,0,z+sin(b)*r);for(let q=0;q<3;q++){n.push(cos(a),0,sin(a));c.push(.10,.07,.05);}}
      for(let i=0;i<tall;i++){const u=i/tall,y=h*(.10+.86*u),r=R*(1-u)**.85*rnd(.85,1.15)+h*.008,drop=r*rnd(.30,.62),m=11,t0=rnd(0,TAU);for(let j=0;j<m;j++){const a=t0+j/m*TAU,s=rnd(.6,1.25),w=TAU/m*.80;for(const e of [-1,1]){const b=a+w*e,cx=x+lean*y;p.push(cx,y+h*.045,z,cx+cos(b)*r*.55*s,y-drop*.30,z+sin(b)*r*.55*s,cx+cos(a)*r*s,y-drop,z+sin(a)*r*s);
          const l=(.55+.45*u)*k*rnd(.8,1.2);for(let q=0;q<3;q++){n.push(cos(a+e*.5),.55,sin(a+e*.5));const v=l*(q===0?.35:q===1?.8:1.25);c.push(.040*v,.072*v,.026*v);}}}}for(let i=from+1;i<p.length;i+=3)p[i]+=y0;};
    for(let i=0,k=0;k<300&&i<5000;i++){const t=rnd(-PI,PI),r=rnd(38,620)**1,side=abs(t),open=side<.34;if(open&&(r<260||rnd()<.6))continue;if(!open&&side<.60&&r<130)continue;if(side<1.1&&r<58)continue;const x=-cos(t)*r,z=sin(t)*r;tree(x,z,rnd(12,25)*(rnd()<.2?.6:1),lawn(x,z)-.2);k++;}
    return tinted(p,n,c,'vec4 q=grain(vP/vec3(.34,.5,.34)),u=grain(vP/.13+3.);if(vC.g>.012&&q.a*.6+u.a*.4<.40)discard;vec3 n=normalize(normalize(vN)-(q.xyz+u.xyz)*.35);float s=shadowed(vW,5.);gl_FragColor=vec4(show(air(vC*(sunCol*(.30+.70*max(0.,dot(n,sun)))*s*1.25+skyCol*(.55+.35*n.y)),vW)),1.);');})();

  // ---------- clouds and dust: eight soft shapes, drawn once at the start with the light from six sides, then used as sheets that face you ----------
  const CELL=640,atlas=[0,1].map(()=>new THREE.WebGLRenderTarget(CELL*4,CELL*2,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}));
  {const lumps=[];for(let c=0;c<8;c++)for(let i=0;i<9;i++){const w=c>3&&c<7,t=rnd(-1,1),r=c===7?rnd(.26,.44):w?rnd(.18,.34):rnd(.20,.40)*(1-.45*abs(t));lumps.push(new THREE.Vector4(t*(w?.62:c===7?.4:.60),c===7?rnd(-.25,.25):w?rnd(-.16,.16)+.12*sin(t*3+c):-.32+r*.7+rnd(0,.40)*(1-abs(t)),rnd(-.3,.3),r));}
    const m=shader({depthTest:false,depthWrite:false,uniforms:{lumps:{value:[]},cell:{value:0},side:{value:0}},vertexShader:ALL,fragmentShader:`uniform vec4 lumps[9];uniform float cell,side;varying vec2 vU;
      float body(vec3 p){float d=-1.;for(int i=0;i<9;i++){vec3 q=p-lumps[i].xyz;d=max(d,1.-length(q*vec3(1.,cell>3.5&&cell<6.5?1.9:1.,1.))/lumps[i].w);}if(cell<3.5)d=min(d,(p.y+.36)*2.4);return d;}
      vec4 soft(vec3 p){return textureLod(grainMap,p/16.,0.);}
      float thick(vec3 p,float fine){float d=body(p);if(d<-.55)return 0.;vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*(p*vec3(6.2,3.6,4.))+cell*5.3,q2=mat3(.8,.36,.48,0.,.8,-.6,-.6,.48,.64)*q*1.9+2.,q3=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*q2*2.1+4.,q4=mat3(.8,.36,.48,0.,.8,-.6,-.6,.48,.64)*q3*2.1+7.;   // turned from one size to the next, so that no weave shows
        vec4 g=soft(q);float f=g.a*.40+abs(2.*soft(q2+g.xyz*.3).a-1.)*.42;f+=fine>0.?abs(2.*soft(q3).a-1.)*.24+abs(2.*soft(q4).a-1.)*.14+abs(2.*soft(q4.zxy*2.2).a-1.)*.07-.02:.12;float w=cell>3.5?1.5:1.35;return clamp((d+(f-.50)*w)*(cell>3.5?2.2:4.6),0.,1.);}
      float reach(vec3 p,vec3 d){float s=0.;for(int i=1;i<=4;i++)s+=thick(p+d*.085*float(i)*(.7+.3*float(i)),0.)*(.085+.05*float(i));return exp(-s*(cell>3.5?3.2:5.2));}
      void main(){float t=1.;vec3 l=vec3(0.);const int n=96;float st=1.7/float(n),k=cell>6.5?4.5:cell>3.5?4.2:12.;for(int i=0;i<n;i++){vec3 p=vec3(vU,.85-(float(i)+.5)*st);float d=thick(p,1.);if(d<.004)continue;float a=1.-exp(-d*k*st);vec3 s=side<.5?vec3(reach(p,vec3(1,0,0)),reach(p,vec3(0,1,0)),reach(p,vec3(0,0,1))):vec3(reach(p,vec3(-1,0,0)),reach(p,vec3(0,-1,0)),reach(p,vec3(0,0,-1)));l+=t*a*s;t*=1.-a;if(t<.01)break;}
      float a=1.-t;vec2 e=smoothstep(vec2(1.),vec2(.86),abs(vU));gl_FragColor=vec4(l/max(a,1e-3),a*e.x*e.y);}`}),s=new THREE.Scene(),q=new THREE.Mesh(quad,m);q.frustumCulled=false;s.add(q);
    for(const side of [0,1]){const t=atlas[side];t.scissorTest=true;for(let c=0;c<8;c++){m.uniforms.lumps.value=lumps.slice(c*9,c*9+9);m.uniforms.cell.value=c;m.uniforms.side.value=side;t.viewport.set(c%4*CELL,(c>>2)*CELL,CELL,CELL);t.scissor.copy(t.viewport);renderer.setRenderTarget(t);renderer.render(s,cam);}}renderer.setRenderTarget(null);}
  const MANY=1100,puffs=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const k of ['spot','look','tint']){const a=new THREE.InstancedBufferAttribute(new Float32Array(MANY*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}
    // spot: where, which shape; look: half width (below 0: mirrored), half height, how thick, how softly it meets rock and ground (m); tint, its own number.
    const m=new THREE.Mesh(g,shader({transparent:true,depthTest:false,depthWrite:false,uniforms:{lightA:{value:atlas[0].texture},lightB:{value:atlas[1].texture},deep:{value:null},screen:{value:new THREE.Vector2()},lens:{value:new THREE.Vector2()},sunV:{value:new V3()}},vertexShader:AIR/* NIGHT */+`attribute vec4 spot,look,tint;varying vec2 vU;varying vec3 vW;varying vec4 vL,vT;varying float vZ,vC;varying vec4 vR;varying vec3 vAir;
      void main(){vR=vec4(0.);if(night>0.){vec3 o=coreW.xyz-spot.xyz;float m=length(o)/coreBeat.w;vR=vec4(mat3(viewMatrix)*(o/coreBeat.w/max(m,1.)),coreW.w/(1.+m*m/5200.)*smoothstep(900.,200.,m));}/* NIGHT: from where the core shines on it, how much */vec4 v=viewMatrix*vec4(spot.xyz,1.);vec2 k=position.xy*vec2(abs(look.x),look.y);v.xy+=k;vZ=-v.z;vW=spot.xyz+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*k.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*k.y;vAir=night>0.?air(vec3(0.),vW)/max(haze(vW),1e-3):vec3(0.);/* NIGHT: many clouds lie one before the other: the air's colour only at their corners */vU=vec2(look.x<0.?-position.x:position.x,position.y);vC=spot.w;vL=look;vT=tint;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform sampler2D lightA,lightB,deep;uniform vec2 screen,lens;uniform vec3 sunV;varying vec2 vU;varying vec3 vW;varying vec4 vL,vT,vR;varying vec3 vAir;varying float vZ,vC;
      void main(){float c=floor(vC+.5);vec3 f=vec3(vU*vec2(abs(vL.x),vL.y),vT.w*300.);vec4 g1=grain(f/vec3(150.,120.,150.)),g2=grain(f/vec3(48.,40.,48.)+3.);vec2 U=vU+(g1.xy*.030*min(1.,500./abs(vL.x))+g2.xy*.010*min(1.,500./abs(vL.x)));   // close by, their edges curl finer than the drawn shape
        vec2 q=(vec2(mod(c,4.),floor(c/4.))+clamp(U*.5+.5,.004,.996))/vec2(4.,2.);vec4 A=texture2D(lightA,q);if(A.a<.004)discard;vec4 B=texture2D(lightB,q);vec3 s=sunV;if(vL.x<0.)s.x=-s.x;vec3 w=s*s;
        float lit=(s.x>0.?A.x:B.x)*w.x+(s.y>0.?A.y:B.y)*w.y+(s.z>0.?A.z:B.z)*w.z,z=texture2D(deep,gl_FragCoord.xy/screen).r;z=lens.x*lens.y/(lens.y-z*(lens.y-lens.x));float al=clamp(A.a+(g1.a-.5)*.35*(1.-A.a)*4.*A.a+(g2.a-.5)*.25*(1.-A.a)*4.*A.a,0.,1.),a=al*vL.z*smoothstep(0.,1.,(z-vZ+vL.w*.5*A.a)/vL.w)*smoothstep(0.,1.,(vZ-120.)/(vL.w*1.2));
        if(a<.003)discard;lit*=.86+.28*g1.a;vec3 col=vT.rgb*(nightKey(vW.y)*(.05+.50*lit)+skyCol*(.27+.40*A.y)+vec3(.05,.06,.04)*day*B.y);if(night>0.){float o=smoothstep(.10,.45,night),up=smoothstep(-.45,.50,vU.y+(g1.a-.5)*.5),mid=smoothstep(.05,.85,al);a*=mix(1.,smoothstep(.0,.55,al),o*.85);col=mix(col,vT.rgb*(nightKey(vW.y)*(.03+.60*lit*up)*(.35+.65*mid)+skyCol*(.07+.13*up)),o);vec3 r=vR.xyz;if(vL.x<0.)r.x=-r.x;vec3 e=r*r;col+=nightDusk(vec3(0.,1.,0.))*.5+vT.rgb*vec3(1.,.07,.028)*vR.w*mid*(.10+.55*((r.x>0.?A.x:B.x)*e.x+(r.y>0.?A.y:B.y)*e.y+(r.z>0.?A.z:B.z)*e.z));}/* NIGHT: the core's light on them */gl_FragColor=vec4(show(night>0.?mix(col,vAir,haze(vW)):air(col,vW)),a);}`}));m.frustumCulled=false;return m;})();
  over.add(puffs);
  // Fair-weather clouds, their base at 1700 m, all over the land; a thin layer at 6000 to 7000 m. [x, z, height, half width, half height, shape, thickness, 1: the high layer].
  const field=[];for(let i=0;i<430;i++){const w=rnd(420,1250)*rnd(.75,1.15),h=w*rnd(.40,.58);field.push([rnd(0,TILE),rnd(0,TILE),1700+h*.38+rnd(-60,90),w,h,floor(rnd(0,4)),rnd(.85,1),0]);}
  for(let i=0;i<120;i++){const w=rnd(1500,3800);field.push([rnd(0,TILE),rnd(0,TILE),rnd(5900,7100),w,w*rnd(.20,.32),4+floor(rnd(0,3)),rnd(.45,.75),1]);}
  // Seen at once at the start: a veil before his chest, small clouds before his shins. Beside his way: [how far along, how far to his left, ...].
  const first=[[4900,2300,6550,2700,900,5,.9],[6400,-2600,6000,2300,800,4,.75],[3500,1900,2080,760,330,2,.9],[1300,1700,2020,620,300,1,.9],[5600,2600,1960,560,250,3,.85],[2300,-2500,2100,900,420,0,.9]];
  const DECK=30000,deck=[];for(let i=0;i<190;i++){const row=i%5,front=row<2,w=front?rnd(800,1500):row===2?rnd(700,1300):rnd(1500,3200),h=w*rnd(.42,.58);deck.push([i*DECK/190+rnd(-250,250),front?rnd(700,2300):row===2?rnd(-400,1500):-rnd(900,12000),front?rnd(2500,3700):row===2?rnd(2000,2600):rnd(2500,5200),w,h,row===2?4+floor(rnd(0,3)):floor(rnd(0,4)),row===2?.8:1]);}   // at his feet: a roof of clouds that his leg goes up into
  const banks=[];for(let i=0;i<150;i++){const a=i/150*TAU*3+rnd(-.05,.05),r=rnd(34000,88000),w=rnd(900,2600);banks.push([sin(a)*r,1700+w*.2+rnd(0,300),cos(a)*r,w,w*rnd(.36,.52),floor(rnd(0,4)),rnd(.8,.95)]);}

  // ---------- last: all on the screen; mist: hides the jump at his feet ----------
  const plainShader=(uniforms,fragmentShader,o)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader,...o}),sheet=(m,n)=>{const q=new THREE.Mesh(quad,m);q.frustumCulled=false;q.renderOrder=n;over.add(q);return q;};
  const last=sheet(plainShader({pic:{value:null}},'uniform sampler2D pic;varying vec2 vU;void main(){gl_FragColor=vec4(texture2D(pic,vU).rgb,1.);}'),-1);
  const front=sheet(plainShader({pic:{value:null}},'uniform sampler2D pic;varying vec2 vU;void main(){gl_FragColor=texture2D(pic,vU);}',{transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}),5);
  const mist=sheet(plainShader({thick:{value:0},day:U.day/* NIGHT */},'uniform float thick;uniform vec3 day;varying vec2 vU;void main(){gl_FragColor=vec4(vec3(.80,.84,.86)*pow(day,vec3(.5)),thick);}',{transparent:true}),9);
  sheet(plainShader({},'varying vec2 vU;void main(){vec2 q=vU-.5;float d=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(0.,0.,0.,.26*dot(q,q)+d);}',{transparent:true}),10);
  let frame=null,frameNear=null,tallPic=720;const size=(w,h)=>{tallPic=h;if(!given){renderer.setPixelRatio(1);renderer.setSize(w,h,false);}if(frame){frame.depthTexture.dispose();frame.dispose();if(!given)frameNear.dispose();}frame=new THREE.WebGLRenderTarget(w,h,{samples:4});frame.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);frameNear=given?frame:new THREE.WebGLRenderTarget(w,h,{samples:4});
    last.material.uniforms.pic.value=frame.texture;front.material.uniforms.pic.value=frameNear.texture;puffs.material.uniforms.deep.value=frame.depthTexture;dark.lens(frame,w,h);/* NIGHT */puffs.material.uniforms.screen.value.set(w,h);cam.aspect=w/h;};

  // ---------- one picture: the time t of his walk (s), the view (hill, side, feet, turn, face), w: the time for wind and water ----------
  const PASS=2*W.STRIDE,eye=new V3(),aim=new V3(),stats={},orbit={yaw:.75,pitch:.06,far:20000},near1={yaw:.24,pitch:-.20,far:4400,on:null},waist={part:'pelvis',at:[32,24,66],up:-46,fov:76,near:6,to:null}/* NIGHT: 'waist': where you hang on his hip (seen from its joint), how far below the core you look; part, to: from another part of him, at another place; part null: beside him, going along evenly (for stills and clips) */,flying={x:3600,y:5200,z:11500,yaw:.30,pitch:-.02,clear:1e4}/* FLY: 'fly': where you fly, seen from him (m; z: before him), which way you look (yaw 0: at him from before); clear: how far his nearest limb is */,K=SIZE;   // near1: "His face"; on: another part of him to look at instead (for stills)
  // "Turn him": never into the rock. How far is a spot from his nearest limb?
  const LIMBS=[['head',0,42,0,980],['head',0,70,25,1080],['chest',0,90,0,1150],['chest',0,-10,0,1050],['pelvis',0,0,0,1080],['armL',0,0,0,560],['armL',0,-90,0,500],['armR',0,0,0,560],['armR',0,-90,0,500],['foreL',0,0,0,500],['foreL',0,-90,0,540],['foreR',0,0,0,500],['foreR',0,-90,0,540],...['L','R'].flatMap((l,i)=>[['hand'+l,0,-30,0,560],['hand'+l,0,-75,6,520],['hand'+l,i?18:-18,-110,8,420]]),...['L','R'].flatMap(m=>[['thigh'+m,0,0,0,680],['thigh'+m,0,-120,0,650],['shin'+m,0,0,0,600],['shin'+m,0,-120,0,680],['foot'+m,0,0,0,780],['foot'+m,0,-20,70,760],['toes'+m,0,0,30,640]])];
  const room=(pose,x,y,z)=>{let d=1e9;for(const [n,a,b,c,r] of LIMBS){const q=pose.at[n],v=giantWalk.spin(q.slice(3),[a,b,c]);d=min(d,hypot((q[0]+v[0])*K-x,(q[1]+v[1])*K-y,(q[2]+v[2])*K-z)-r);}return d;};
  let flown=null;const gap=(x,y,z)=>flown?room(flown.pose,x,y,z+flown.on):1e9;   // FLY: how far his nearest limb is from a place seen from him
  // 'climb' (o): from the eyes of one who hangs on him. o: {eye(group, joints) -> where the eyes are (Matrix4), asked once he stands as he does at t; fov; near: nothing nearer is drawn (m); target: where to; still: he has not moved since the last picture}.
  function draw(t,view,w=t,o=null){
    if(given)bare();
    const climb=view==='climb',ring=view==='hill',feet=view==='feet',way=ring?s=>loop(s+FIRST):giantWalk.straight,pose=giant.pose(t,way),s=pose.s,[x0,z0,turn]=way(s),mid=W.GO*(floor(t/PASS)+.5)*PASS,X=ring?x0:0,Z=ring?z0:feet?CAMP[1]+s-mid:mod(s,TILE),fx=sin(turn),fz=cos(turn);
    if(feet)for(const n in giant.joints)if(/^(hand|index|middle|ring|little|thumb)/.test(n))giant.joints[n].makeTranslation(0,-900,0);   // at his feet only his legs come out of the clouds: no fingertips
    giant.head.mesh.visible=giant.head.glow.visible=giant.core.group.visible=!feet;
    U.time.value=w;giant.group.position.set(X,0,Z);giant.group.rotation.y=turn;giant.group.updateMatrixWorld(true);twin.matrix.copy(giant.group.matrixWorld);twin.matrixWorldNeedsUpdate=true;
    ['footL','footR'].forEach((n,i)=>{const e=pose.at[n],x=e[0]*K,z=(e[2]+22)*K;U.feet.value[i].set(X+x*fz+z*fx,Z-x*fx+z*fz,max(0,(e[1]-giantWalk.SIZE.ankle)*K),0);});
    for(const [l,m] of [['L',1],['R',-1]]){const d=earth.sink(m,t),j=giant.joints;j['shin'+l].elements[5]+=d/giantWalk.SIZE.shin;j['foot'+l].elements[13]-=d;j['toes'+l].elements[13]-=d;}   // PRINTS: the ground gives way under him, his shin follows
    if(giant.tech)giant.tech.again();   // TECH: and what turns in them
    if(climb&&o.moved)o.moved();   // MIDDLE: he stands as he will be drawn now: what goes with him (src/full-room.js)
    // Your eyes.
    let clear=1e9;
    if(climb){const m=o.eye(giant.group,giant.joints);cam.matrixAutoUpdate=cam.matrixWorldAutoUpdate=false;cam.matrixWorld.copy(m);cam.matrixWorldInverse.copy(m).invert();cam.position.setFromMatrixPosition(m);eye.copy(cam.position);cam.fov=o.fov;aim.set(0,0,-1).transformDirection(m).add(eye);}
    else if(ring){eye.set(HILL[0],rise(0,0)+1.7,HILL[1]);const dx=X-eye.x,dz=Z-eye.z,d=hypot(dx,dz),lo=min(-.19,atan((400-eye.y)/d)-.05),hi=atan((10000-eye.y)/(d-400))+.03,m=(lo+hi)/2,yaw=atan2(dx,dz)+.03;cam.fov=(hi-lo)/.955/D;aim.set(sin(yaw)*cos(m),sin(m),cos(yaw)*cos(m)).add(eye);}
    else if(view==='side'){const z=Z+W.GO*t-s;eye.set(X+19000,3300,z+900);cam.fov=36;aim.set(X,4620,z+700);}
    else if(view==='turn'){const z=Z+W.GO*t-s,{yaw,pitch}=orbit,at=f=>{const n=1-ease(3500,9000,f),y=4900*(1-n)+(600+9300*cl((pitch+.24)/1.69))*n,q=pitch*(1-n*.85);aim.set(X,y,z);eye.set(X+sin(yaw)*cos(q)*f,max(120,y+sin(q)*f),z+cos(yaw)*cos(q)*f);return clear=room(pose,eye.x-X,eye.y,eye.z-Z);};
      let f=orbit.far;for(let i=0;i<40&&at(f)<330;i++)f+=max(25,(330-clear)*.8);cam.fov=36;}
    else if(view==='face'){const z=Z+W.GO*t-s,{yaw,pitch}=near1,y=(giantWalk.pose(0).at.head[1]+52-22*ease(2300,4400,near1.far))*K,e=near1.on&&pose.at[near1.on],at=f=>{e?aim.set(X+e[0]*K,(e[1]+(near1.up||0))*K,Z+e[2]*K):aim.set(X,y,z+100);eye.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(f).add(aim);return clear=room(pose,eye.x-X,eye.y,eye.z-Z);};   // HEAD: before his face, moving with him
      let f=near1.far;for(let i=0;i<40&&at(f)<330;i++)f+=max(25,(330-clear)*.8);cam.fov=30;}
    else if(view==='fly'){const z=Z+W.GO*t-s,q=flying;eye.set(X+q.x,q.y,z+q.z);aim.set(-sin(q.yaw)*cos(q.pitch),sin(q.pitch),-cos(q.yaw)*cos(q.pitch)).multiplyScalar(4000).add(eye);flown={pose,on:W.GO*t-s};q.clear=clear=room(pose,eye.x-X,eye.y,eye.z-Z);cam.fov=60;}   // FLY
    else if(view==='waist'){const c=giant.core.group;const m=waist.part?giant.joints[waist.part]:new THREE.Matrix4().makeTranslation(0,0,(W.GO*t-s)/K),on=p=>new V3(...p).applyMatrix4(m).applyMatrix4(giant.group.matrixWorld);eye.copy(on(waist.at));if(waist.to)aim.copy(on(waist.to));else{aim.setFromMatrixPosition(c.matrixWorld);aim.y+=waist.up*K;}cam.fov=waist.fov;}   // NIGHT
    else{const dz=s-mid,a=atan2(dz*.72,CAMP[0]);eye.set(CAMP[0],1.7,CAMP[1]);cam.fov=52;aim.set(-cos(a),.30+.03*(1-abs(dz)/7000),sin(a)).add(eye);}
    const by1=view==='turn'||view==='face';cam.near=climb?o.near:by1?cl(clear*.25,30,400):view==='fly'?cl(clear*.2,10,400)/* FLY */:view==='waist'?waist.near/* NIGHT */:ring||feet?60:300;cam.far=260000;cam.updateProjectionMatrix();if(!climb){cam.position.copy(eye);cam.lookAt(aim);cam.updateMatrixWorld();}U.him.value.set(X,Z,climb||view==='fly'/* FLY */?.45*ease(2500,9000,hypot(eye.x-X,eye.z-Z)):ring?1:feet?.5:view==='side'?.6:.45*ease(2500,16000,eye.distanceTo(aim)),feet?1:0);
    sky.material.uniforms.unproj.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);sky.material.uniforms.roof.value=feet?1:0;sky.material.uniforms.side.value.set(X-eye.x,Z-eye.z).normalize();sheets[0].material.uniforms.dent.value=ring?90:0;layLand();
    earth.update(t,ring?way:q=>[X,Z+q-s,0],ring?{long:LOOP,from:0,loop:true}:feet?{long:2*W.GO*W.STRIDE,from:mid}:null,cam);   // PRINTS
    hill.visible=props.visible=ring;meadow.visible=spruces.visible=feet;near.position.set(eye.x,0,eye.z);blades.material.uniforms.level.value=ring?0:1;woodsNear.visible=feet;woodsNear.material.uniforms.free.value=woodsFar.material.uniforms.free.value=feet?1:0;/* PRINTS */woodsNear.material.uniforms.from.value.set(620,RIM);woodsFar.visible=eye.y<2600;woodsFar.material.uniforms.from.value.set(ring?600:feet?RIM:0,4500);
    if(giant.head)giant.head.live(t,cam);   // HEAD: his eyes
    if(giant.plants)giant.plants.live(t,cam,tallPic);   // PLANTS: which trees are seen, how far they sway
    // His shadow, and a finer piece of it where you look from near.
    const fly=view==='fly',far1=fly?max(1200,flying.clear*1.7+900)/* FLY */:(view==='face'?near1:orbit).far;    const fine=climb||feet||view==='waist'/* NIGHT */||(by1||fly)&&far1<12000,light=(mat,wide,y,at)=>{const [x,h,z]=at?[at.x,at.y,at.z]:[X,y,Z];lamp.left=lamp.bottom=-wide;lamp.right=lamp.top=wide;lamp.updateProjectionMatrix();lamp.position.set(x,h,z).addScaledVector(SUN,17000);lamp.lookAt(x,h,z);lamp.updateMatrixWorld();mat.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse);};
    const small=climb?1300:feet?3400:view==='waist'?2000/* NIGHT */:cl(far1*.5,1700,5000);U.shadeDot.value=2*(fine?small:6200)/DOTS;
    // Clouds, and the wall of dust from his last steps. None hides him: between you and him they thin out, but for those close before him.
    const l=[],hx=X-eye.x,hz=Z-eye.z,hd=hypot(hx,hz)||1,add=(x,y,z,hw,hh,shape,a,soft,r,g,b,own=0)=>{if(a>.003)l.push([hypot(x-eye.x,y-eye.y,z-eye.z),x,y,z,shape,hw,hh,a,soft,r,g,b,own]);};
    const by=(ahead,left)=>{const [x,z,a]=way(s+ahead);return [(ring?x:X)+cos(a)*left,(ring?z:Z+ahead)-sin(a)*left];};   // a spot beside his way
    field.forEach((c,i)=>{const dx=mod(c[0]+w*(c[7]?22:13)-eye.x+TILE/2,TILE)-TILE/2,dz=mod(c[1]+w*4-eye.z+TILE/2,TILE)-TILE/2,d=hypot(dx,dz);if(feet&&(d<14000||c[7]))return;let k=1-ease(29000,32500,max(abs(dx),abs(dz)));k*=ease(c[3]*1.1+300,c[3]*2.2+1500,hypot(d,c[2]-eye.y));
      const along=(dx*hx+dz*hz)/hd,across=abs(dx*hz-dz*hx)/hd;if(along>0&&along<hd-2600)k*=ease(.10,.26,(across-c[3]*.8)/max(along,1))*(1)+(view==='side'&&!c[7]?.0:0);if(c[7])k*=.8;add(eye.x+dx,c[2],eye.z+dz,c[3]*(i%2?1:-1),c[4],c[5],c[6]*k,c[7]?900:420,1,1,1,i%17);});
    if(ring)first.forEach((c,i)=>{const ds=c[0]+w*5-s;if(abs(ds)>16000)return;const [x,z]=by(ds,c[1]);add(x,c[2],z,c[3]*(i%2?1:-1),c[4],c[5],c[6]*(1-ease(12000,16000,abs(ds))),700,1,1,1,i+3);});
    if(view==='side')field.slice(0,60).forEach((c,i)=>{const ds=mod(c[1]*DECK*1.6/TILE+w*4-s+DECK*.8,DECK*1.6)-DECK*.8,[x,z]=by(ds,3000+c[0]/TILE*11500);add(x,1500+c[4]*.3+(c[2]-1700)*.4,z,c[3]*.62*(i%2?1:-1),c[4]*.6,c[5],c[6]*(1-ease(DECK*.65,DECK*.8,abs(ds))),300,1,1,1,i%17);});   // small ones between you and him
    if(feet)deck.forEach((c,i)=>{const ds=mod(c[0]+w*13-(s-mid)+DECK/2,DECK)-DECK/2,[x,z]=by(ds,c[1]);add(x,c[2],z,c[3]*(i%2?1:-1),c[4],c[5],c[6]*(1-ease(DECK*.42,DECK*.5,abs(ds))),700,.80,.82,.86,i%17);});
    banks.forEach((b,i)=>add(eye.x+b[0],b[1],eye.z+b[2],b[3]*(i%2?1:-1),b[4],b[5],b[6],2500,1,1,1,i%17));
    for(const m of [1,-1])for(let k=0;k<3;k++){const h=m>0?0:.5,n=floor(t/W.STRIDE+h)-k,born=(n-h)*W.STRIDE,ahead=(n-h)*2*W.LENGTH+W.LEAD-s;
      for(let i=0;i<46;i++){const q=sin(i*91.7+n*37.3+m*11)*4375.85,r1=q-floor(q),r2=(r1*37.7)%1,a=(i+r1*.8)/46*TAU,age=t-born-W.STRIDE*W.FLAT*(.57+.32*cos(a));if(age<0||age>26)continue;   // first round his heel, then round his toes
        const grow=1-exp(-age/9),d=(150+90*r2)*(.45+1.75*grow),out=(2300+900*(i%2?r1:r2))*grow,[x,z]=by(ahead+220+cos(a)*(1000+out),sin(a)*(600+out)+680*m);
        add(x,d*.40+30*grow,z,d*1.75*(i%2?1:-1),d*.66,i%3?7:4+i%3,.62*ease(0,2.4,age)*(1-ease(9,26,age))*(.6+.4*r1),260,.76,.63,.45,i%17);}}
    l.sort((a,b)=>b[0]-a[0]);const n=min(MANY,l.length),A=puffs.geometry.attributes;for(let i=0;i<n;i++){const e=l[i+l.length-n];A.spot.array.set([e[1],e[2],e[3],e[4]],i*4);A.look.array.set([e[5],e[6],e[7],e[8]],i*4);A.tint.array.set([e[9],e[10],e[11],e[12]],i*4);}A.spot.needsUpdate=A.look.needsUpdate=A.tint.needsUpdate=true;puffs.geometry.instanceCount=n;
    puffs.material.uniforms.lens.value.set(cam.near,cam.far);puffs.material.uniforms.sunV.value.copy(SUN).transformDirection(cam.matrixWorldInverse);
    const part=mod(t/PASS,1),thick=feet?max(1-ease(0,.055,part),ease(.945,1,part)):0;mist.material.uniforms.thick.value=thick;mist.visible=thick>0;front.visible=ring||feet;

    if(light0){light0.before();for(const f of fields)f(cam);}   // LIGHT
    dark.live(t,cam,frame.height);   // NIGHT: his lights where they are now, the core's shadow map
    // His shadow, then all that is far, then what is right before you (with its own measure of depth), then the clouds over the one and under the other.
    if(!given)renderer.info.reset();if(!(climb&&o.still)){light(U.shadeMat.value,6200,5000);renderer.setRenderTarget(shade);renderer.clear();renderer.render(shadeScene,lamp);}if(climb&&o.kept&&o.kept(U.fineMat.value)){/* MIDDLE: the finer one of the last picture, carried along with the limb you are on */}else if(fine){light(U.fineMat.value,small,feet?2000:aim.y,climb||fly?eye:null);renderer.setRenderTarget(shadeFine);renderer.clear();renderer.render(shadeScene,lamp);}else U.fineMat.value.set(0,0,0,-1,0,0,0,-1,0,0,0,-1,0,0,0,1);
    renderer.setRenderTarget(frame);renderer.clear();renderer.render(scene,cam);
    if(front.visible){cam.near=.3;cam.far=4000;cam.updateProjectionMatrix();renderer.setRenderTarget(frameNear);renderer.clear();renderer.render(close,cam);cam.near=60;cam.far=260000;cam.updateProjectionMatrix();}
    renderer.setRenderTarget(climb?o.target:null);renderer.render(over,cam);if(given){renderer.autoClear=true;renderer.setClearColor(0,1);}
    stats.calls=renderer.info.render.calls;stats.triangles=renderer.info.render.triangles;stats.puffs=n;
  }
  return {light:light0/* LIGHT */,night:dark,waist/* NIGHT */,draw,size,stats,orbit,flying/* FLY */,gap,face:near1,giant,earth,walk:W,renderer,cam,loop,LOOP,U,glsl,SKIN,RIVER,SUN,shader,TILE,twin};
};
