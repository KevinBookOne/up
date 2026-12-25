// The world around the stone giant, for walk.html and film.js: endless grass, far mountains, clouds, his dust. Every picture is made from the time alone, so that a clip can be made picture by picture.
const giantScene=canvas=>{
  const {sin,cos,atan2,atan,PI,abs,max,min,floor,exp,hypot,round,sqrt}=Math,W=giantWalk,V3=THREE.Vector3,D=PI/180,TAU=2*PI,cl=(x,a=0,b=1)=>max(a,min(b,x)),ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);};
  let seed=77;const rnd=(a=0,b=1)=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*(((t^t>>>14)>>>0)/4294967296);};
  const TILE=8192;   // the plain repeats after so many metres, both ways: it has no end
  // (No powerPreference: with the start file's flags, on the NVIDIA card through Vulkan, Chrome refuses 3D when asked for 'high-performance'.)
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false});renderer.autoClear=false;renderer.info.autoReset=false;
  const scene=new THREE.Scene(),over=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,16/9,2,70000);

  // ---------- "From the hill": his way is one very wide loop round your hill (two straights, two gentle bends), so he never leaves and nothing has to jump ----------
  const HILL=[830,0],TIGHT=1500,EVEN=1900,SOFT=700,HALF=PI*TIGHT+EVEN+SOFT,LOOP=2*HALF,FIRST=-1330;   // the hill; the bends' radius, a straight, how long he takes into a bend; where he starts
  const loop=(()=>{const n=4000,h=LOOP/n,p=[[0,0,0]];for(let i=0;i<n;i++){const u=((i+.5)*h)%HALF,k=ease(EVEN/2,EVEN/2+SOFT,min(u,HALF-u))/TIGHT,[x,z,a]=p[i],b=a+k*h/2;p.push([x+sin(b)*h,z+cos(b)*h,a+k*h]);}
    return s=>{const r=floor(s/LOOP),u=(s-r*LOOP)/h,i=min(n-1,floor(u)),k=u-i,a=p[i],b=p[i+1];return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k+r*TAU];};})();

  // ---------- the map of the plain, 8 m to a dot: woods, how far to the river, how far to the path ----------
  const river=z=>{const a=z/TILE*TAU;return 540-230*cos(4*a)+70*sin(9*a);},trail=z=>{const a=z/TILE*TAU;return 245-60*cos(4*a+.5)+35*sin(11*a);},LANE=1772;   // LANE: where he walks straight on, in the other views
  const M=1024,wrap=v=>v-TILE*round(v/TILE),off=(f,x,z)=>abs(wrap(x-f(z)))/hypot(1,(f(z+8)-f(z-8))/16);
  const free=new Float32Array(M*M).fill(999);for(let s=0;s<LOOP;s+=40){const [x,z]=loop(s),i=round(x/8),j=round(z/8);for(let b=-28;b<=28;b++)for(let a=-28;a<=28;a++){const o=((j+b)&1023)*M+((i+a)&1023);free[o]=min(free[o],hypot(a,b)*8);}}
  const lane=(x,z)=>min(abs(wrap(x-LANE)),free[(floor(z/8)&1023)*M+(floor(x/8)&1023)]);   // where he walks: no trees there
  const woods=Array.from({length:120},()=>({x:rnd(0,TILE),z:rnd(0,TILE),r:rnd(40,230)*rnd(.5,1),t:rnd(0,3),k:rnd(1,2.6)}));
  const wood=(x,z)=>{let d=0;for(const w of woods){const X=wrap(x-w.x),Z=wrap(z-w.z);if(abs(X)>w.r*2.8||abs(Z)>w.r*2.8)continue;const c=cos(w.t),s=sin(w.t),u=(X*c+Z*s)/w.k,v=X*s-Z*c,a=atan2(v,u);d=max(d,1.35-hypot(u,v)/w.r*(1+.35*sin(a*3+w.t*7)+.2*sin(a*7+w.t)));}return cl(d*1.6)*ease(130,210,lane(x,z))*ease(24,60,off(river,x,z));};
  const mapTex=(()=>{const d=new Uint16Array(M*M*4),half=THREE.DataUtils.toHalfFloat;for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=(i+.5)*8,z=(j+.5)*8,o=(j*M+i)*4;d[o]=half(wood(x,z));d[o+1]=half(min(300,off(river,x,z)));d[o+2]=half(min(300,off(trail,x,z)));d[o+3]=half(1);}
    const t=new THREE.DataTexture(d,M,M,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;})();

  // ---------- light and air, the same for all ----------
  const SUN=new V3(.44,.50,.76).normalize(),DOTS=4096,shade=new THREE.WebGLRenderTarget(DOTS,DOTS);shade.depthTexture=new THREE.DepthTexture(DOTS,DOTS,THREE.UnsignedIntType);
  const lamp=new THREE.OrthographicCamera(-600,600,640,-560,100,3400),U={grainMap:{value:giantGrain(THREE)},mapTex:{value:mapTex},shadeMap:{value:shade.depthTexture},shadeMat:{value:new THREE.Matrix4()},sun:{value:SUN},sunCol:{value:new V3(2.55,2.12,1.55)},skyCol:{value:new V3(.50,.64,.86)},
    time:{value:0},bare:{value:0},him:{value:new THREE.Vector4()},feet:{value:[new THREE.Vector4(),new THREE.Vector4()]}};
  const AIR=`precision highp sampler3D;uniform sampler3D grainMap;uniform sampler2D mapTex,shadeMap;uniform mat4 shadeMat;uniform vec3 sun,sunCol,skyCol;uniform vec4 him;
  vec4 grain(vec3 p){return texture(grainMap,p/16.);}
  vec3 heaven(vec3 d){float h=max(d.y,0.),s=max(dot(d,sun),0.);vec3 c=mix(vec3(.60,.80,.98),vec3(.13,.33,.68),pow(smoothstep(0.,.8,h),.62));c=mix(c,mix(vec3(.80,.92,1.),vec3(1.,.93,.80),s*s),exp(-h*9.)*(.25+.45*s*s));return c+vec3(1.,.72,.42)*(.16*pow(s,6.)+.35*pow(s,60.));}
  // Air: blue between you and what is far, thicker near the ground. What lies behind his nearer side gets more, and so does what is high on him, so that his size shows (him: where he is, how far from you).
  float haze(vec3 p){float r=length(p-cameraPosition),f=min(r,6000.+.25*max(0.,r-6000.)),h=max(0.,.5*(p.y+cameraPosition.y)),k=f/18000.*(.55+.75*exp(-h/420.));
  #ifdef HIM
  k+=.40*him.z*smoothstep(20.,400.,r-length(vec3(him.x,p.y,him.y)-cameraPosition))+.10*smoothstep(500.,1000.,p.y);
  #endif
  return 1.-exp(-k);}
  vec3 air(vec3 c,vec3 p){float s=max(dot(normalize(p-cameraPosition),sun),0.);return mix(c,mix(vec3(.38,.55,.78),vec3(.80,.80,.76),.12+.5*s*s),haze(p));}
  vec3 show(vec3 c){c*=.92;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
  `;
  const glsl=AIR+`// 1: in the sun, 0: in his shadow; soft (wide: how soft, in dots).
  float shadowed(vec3 p,float wide){vec4 h=shadeMat*vec4(p,1.);vec3 q=h.xyz/h.w;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;float s=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
    for(int i=0;i<14;i++){float r=sqrt((float(i)+.5)/14.)*wide/${DOTS}.,a=t+float(i)*2.39996;s+=step(q.z,texture2D(shadeMap,q.xy+vec2(cos(a),sin(a))*r).r);}return s/14.;}
  float sunlight(vec3 p,vec3 n){return shadowed(p+n*3.+sun*2.,4.);}
  `;
  const shader=o=>new THREE.ShaderMaterial({...o,uniforms:{...U,...o.uniforms},fragmentShader:glsl+o.fragmentShader});
  const FLAT='varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}';

  // ---------- the sky ----------
  const quad=new THREE.PlaneGeometry(2,2),sky=new THREE.Mesh(quad,shader({depthTest:false,depthWrite:false,uniforms:{unproj:{value:new THREE.Matrix4()}},vertexShader:'uniform mat4 unproj;varying vec3 vD;void main(){vec4 p=unproj*vec4(position.xy,1.,1.);vD=p.xyz/p.w-cameraPosition;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=heaven(d);if(d.y>.02){vec2 q=d.xz/(d.y+.12);vec3 u=vec3(q.x*1.1+q.y*.35,q.y*.45-q.x*.15,1.);u.xy+=grain(u*1.1).xy*.10;float f=grain(u*vec3(1.6,2.6,1.)).a*.45+grain(u*vec3(3.,11.,1.)+4.).a*.30+grain(u*vec3(6.,29.,1.)+9.).a*.25;
      c=mix(c,vec3(1.02,.98,.94),smoothstep(.52,.82,f)*.34*smoothstep(.02,.2,d.y));}gl_FragColor=vec4(show(c),1.);}`}));sky.frustumCulled=false;sky.renderOrder=-9;scene.add(sky);

  // ---------- the plain: one flat sheet under you, all its life is colour ----------
  const plain=new THREE.Mesh(new THREE.PlaneGeometry(130000,130000,64,64).rotateX(-PI/2),shader({vertexShader:FLAT,
    fragmentShader:`uniform vec4 feet[2];uniform float time;varying vec3 vW;
    void main(){vec2 p=vW.xz;float r=length(vW-cameraPosition),w0=time*.0009;
      vec4 a=grain(vec3(p/512.,.5)),b=grain(vec3(p/128.,3.5)),c=grain(vec3(p/32.,6.5)),d=grain(vec3(p/8.,9.5)),e=grain(vec3(p/2.,2.5)),m=texture2D(mapTex,p/${TILE}.);
      // Grass in light and dark fields, straw on the dry rises, gentle folds in the light.
      vec3 g=mix(vec3(.115,.165,.035),vec3(.28,.30,.070),smoothstep(.25,.75,a.a*.6+b.a*.4));g=mix(g,vec3(.40,.34,.12),smoothstep(.52,.80,b.a*.5+c.a*.3+(1.-a.a)*.3)*.6);g*=.70+.35*c.a+.25*d.a*exp(-r/2500.)+.3*(e.a-.5)*exp(-r/300.);
      vec3 n=normalize(vec3(-(a.x+b.x+c.x)*.10,1.,-(a.y+b.y+c.y)*.10));
      float w=smoothstep(.10,.55,m.r+(c.a-.5)*.4);g=mix(g,vec3(.055,.095,.035)*(.7+.6*d.a),w*.92);
      float t=1.-smoothstep(3.,8.,m.b+(d.a-.5)*4.);g=mix(g,vec3(.50,.41,.26),t*.75*(1.-w));
      float edge=m.g+(c.a-.5)*14.,water=1.-smoothstep(17.,21.,edge);g=mix(g,vec3(.30,.28,.17),(1.-smoothstep(20.,34.,edge))*.7);
      float drift=grain(vec3(p/1024.+w0,12.5)).a*.65+grain(vec3(p/256.+w0,1.5)).a*.35,cloud=mix(.55,1.,smoothstep(.36,.54,drift));   // the shadows of clouds
      float s=cloud*shadowed(vec3(p.x,.5,p.y),8.);
      // Darker right under his feet.
      float under=1.;for(int i=0;i<2;i++){vec2 q=p-feet[i].xy;float k=max(0.,feet[i].z);under*=1.-.62*exp(-dot(q,q)/(7800.+90.*k*k))*exp(-k/38.);}
      vec3 col=g*(sunCol*max(0.,dot(n,sun))*s*1.12+skyCol*.55*under);
      vec3 v=normalize(cameraPosition-vW);col=mix(col,mix(heaven(normalize(vec3(-v.x,max(.05,v.y),-v.z))),vec3(.10,.16,.17),.35+.3*v.y)*(.6+.4*s),water);
      gl_FragColor=vec4(show(air(col,vW)),1.);}`}));plain.frustumCulled=false;plain.renderOrder=5;scene.add(plain);

  // ---------- far mountains, low: they come up to his ankles ----------
  const peaks=(()=>{const n=900,m=14,p=[],id=[],ridge=(a,f,s)=>{const h=i=>{const q=sin(i*127.1+s*31.7)*43758.5453;return q-floor(q);},x=((a%TAU+TAU)%TAU)/TAU*f,i=floor(x),u=x-i,k=u*u*(3-2*u);return h(i%f)*(1-k)+h((i+1)%f)*k;};
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*TAU,t=j/m,big=.5*ridge(a,17,1)+.3*ridge(a,41,2),peak=1-abs(2*ridge(a,97,3)-1),h=(160+1750*big*(.35+.65*peak))*(.86+.14*ridge(a,331,4)),r=21000-5200*(1-t)+900*(ridge(a+t*.02,131,5+j%3)-.5)*sin(t*PI),y=-30+h*t**1.5*(1+.22*(ridge(a+j*.003,211,9+j)-.5)*sin(t*PI));p.push(sin(a)*r,y,cos(a)*r);}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,a+1,b+1,b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();
    const o=new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:FLAT,fragmentShader:`varying vec3 vW,vN;void main(){vec4 a=grain(vW/600.),b=grain(vW/150.),c=grain(vW/40.);vec3 n=normalize(vN);if(dot(n,cameraPosition-vW)<0.)n=-n;n=normalize(n-(a.xyz*.5+b.xyz*.45+c.xyz*.3));float h=vW.y+160.*(a.a-.5)+90.*(b.a-.5);
        vec3 g=mix(vec3(.15,.20,.08),vec3(.27,.24,.20),smoothstep(180.,480.,h));g=mix(g,vec3(.85,.88,.92),smoothstep(690.,860.,h+110.*n.y));gl_FragColor=vec4(show(air(g*(sunCol*max(0.,dot(n,sun))+skyCol*(.6+.4*n.y)),vW)),1.);}`}));o.frustumCulled=false;o.renderOrder=6;scene.add(o);return o;})();

  // ---------- woods: specks beside him; the sheet of trees goes with you and repeats like the plain ----------
  {const g=new THREE.InstancedBufferGeometry(),p=[];for(const [y0,y1,r] of [[.08,.62,.24],[.36,1,.16]])for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU;p.push(cos(a)*r,y0,sin(a)*r,0,y1,0,cos(b)*r,y0,sin(b)*r);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const at=[];for(let i=0;i<400000&&at.length<4*15000;i++){const x=rnd(0,TILE),z=rnd(0,TILE),k=rnd();if(wood(x,z)<rnd(.25,1.1)&&!(k<.004&&lane(x,z)>200&&off(river,x,z)>30))continue;at.push(x,z,rnd(14,31),rnd());}
    g.setAttribute('spot',new THREE.InstancedBufferAttribute(new Float32Array(at),4));
    const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:AIR+`attribute vec4 spot;uniform float bare;varying vec3 vC,vW;
      void main(){vec2 q=mod(spot.xy-cameraPosition.xz+${TILE/2}.,${TILE}.)-${TILE/2}.+cameraPosition.xz;vec3 w=vec3(q.x,0.,q.y)+position*vec3(1.+.5*spot.w,1.,1.+.5*spot.w)*spot.z*step(bare,length(q-cameraPosition.xz));vW=w;vec3 n=normalize(vec3(position.x,.24,position.z));vec4 h=shadeMat*vec4(q.x,spot.z*.5,q.y,1.);h.xyz/=h.w;
      float s=(all(greaterThan(h.xy,vec2(.01)))&&all(lessThan(h.xy,vec2(.99)))&&texture2D(shadeMap,h.xy).r<h.z)?0.:1.;vC=mix(vec3(.055,.10,.035),vec3(.13,.17,.05),spot.w)*(.45+.75*position.y)*(sunCol*(.25+.75*max(0.,dot(n,sun)))*s+skyCol*.9);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:'varying vec3 vC,vW;void main(){gl_FragColor=vec4(show(air(vC,vW)),1.);}'}));m.frustumCulled=false;scene.add(m);}

  // ---------- the giant ----------
  const giant=stoneGiant({look:{uniforms:U,glsl}}),shadeScene=new THREE.Scene(),twin=new THREE.Mesh(giant.mesh.geometry,giant.depth);twin.frustumCulled=false;twin.matrixAutoUpdate=false;shadeScene.add(twin);scene.add(giant.group);

  // ---------- your hill, its grass, stones and a walker with a pack: only near you ----------
  const TOP=152,WIDE=274,rise=(x,z)=>{const r=hypot(x,z);return TOP*max(0,1-(r/WIDE)**2)**2-(r<WIDE?0:4)+(1.6*sin(x*.06+1)*sin(z*.05)+.5*sin(x*.19+z*.13))*ease(3,30,r)*ease(WIDE,150,r);};
  const near=new THREE.Group(),hill=(()=>{const n=90,m=60,p=[],id=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const r=(WIDE+2)*(j/m)**1.7,a=i/n*TAU,x=cos(a)*r,z=sin(a)*r;p.push(x,rise(x,z),z);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;id.push(a,a+1,b,a+1,b+1,b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.computeVertexNormals();
    return new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:FLAT,fragmentShader:`varying vec3 vW,vN;void main(){vec4 a=grain(vW/18.),b=grain(vW/3.),c=grain(vW/.6),d=grain(vW/.13);vec3 n=normalize(vN);if(n.y<0.)n=-n;n=normalize(n-(a.xyz*.2+b.xyz*.25+c.xyz*.25));
      vec3 g=mix(vec3(.07,.115,.022),vec3(.18,.21,.05),a.a*.5+b.a*.5)*(.55+.5*c.a+.4*d.a);gl_FragColor=vec4(show(air(g*(sunCol*max(0.,dot(n,sun))+skyCol*.7),vW)),1.);}`}));})();
  near.add(hill);
  const blades=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,0,0,1,0,0,-.7,.5,0,.7,.5,0,0,1,0],3));g.setIndex([0,1,2,1,3,2,2,3,4]);const n=52000,a=new Float32Array(n*4),b=new Float32Array(n*4);
    for(let i=0;i<n;i++){const r=1.2+52*rnd()**1.5,t=rnd(0,TAU),x=cos(t)*r,z=sin(t)*r,f=rnd()<.012;a.set([x,rise(x,z),z,rnd(.28,.62)*(1+r*.012)],i*4);b.set([rnd(0,TAU),rnd(),f?rnd(1,4):0,.011*(1+r*.10)],i*4);}
    g.setAttribute('spot',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('kind',new THREE.InstancedBufferAttribute(b,4));
    const m=new THREE.Mesh(g,shader({side:THREE.DoubleSide,uniforms:{level:{value:0}},vertexShader:`attribute vec4 spot,kind;uniform float time,level;uniform vec3 sunCol,skyCol;varying vec3 vC;void main(){float h=position.y,bend=.30+.35*kind.y+.12*sin(time*1.4+spot.x*.35+spot.z*.2)+.05*sin(time*3.7+spot.x*2.);vec2 d=vec2(cos(kind.x),sin(kind.x));vec3 p=vec3(spot.x,mix(spot.y,0.,level),spot.z);
      p+=vec3(-d.y,0.,d.x)*position.x*kind.w+vec3(d.x*bend*h*h,h,d.y*bend*h*h)*spot.w;vec3 c=mix(vec3(.055,.095,.018),vec3(.20,.23,.055),kind.y*.7+.3*h);if(kind.z>0.&&h>.8)c=kind.z<2.?vec3(.8,.75,.7):kind.z<3.?vec3(.75,.6,.1):vec3(.45,.4,.7);
      vC=c*(.35+.75*h)*(sunCol*(.55+.45*h)+skyCol*.6);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(show(vC),1.);}'}));m.frustumCulled=false;near.add(m);return m;})();
  // A few stones, and somebody who looks on; they stand where you look first.
  const props=(()=>{const p=[],n=[],c=[],put=(g,x,y,z,s,col,t=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(t,look+rnd(-.1,.1),0)),new V3(...s)));g.computeVertexNormals();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(...col);};
    const [ax,az]=loop(FIRST),look=atan2(ax-HILL[0],az-HILL[1]),ball=()=>new THREE.IcosahedronGeometry(1,2),spot=(d,t)=>[sin(look+t)*d,cos(look+t)*d];
    {const [x,z]=spot(24,.47),y=rise(x,z),R=[cos(look),-sin(look)],F=[sin(look),cos(look)],b=(g,r,h,f,s,col,t)=>put(g,x+R[0]*r+F[0]*f,y+h,z+R[1]*r+F[1]*f,s,col,t);
      b(ball(),-.12,.42,-.06,[.10,.48,.12],[.10,.09,.08]);b(ball(),.12,.42,.08,[.10,.48,.12],[.10,.09,.08]);b(ball(),0,1.12,0,[.23,.40,.17],[.42,.07,.05]);b(ball(),-.27,1.08,0,[.08,.36,.10],[.42,.07,.05]);b(ball(),.27,1.08,.05,[.08,.36,.10],[.42,.07,.05]);b(ball(),0,1.62,0,[.12,.15,.13],[.10,.06,.04]);
      b(new THREE.BoxGeometry(1,1,1),0,1.18,-.27,[.38,.58,.26],[.20,.12,.06]);b(new THREE.CylinderGeometry(1,1,1,10).rotateZ(PI/2),0,1.54,-.25,[.52,.10,.10],[.28,.34,.40]);}
    for(const [d,t,s] of [[23,.72,1.0],[13,.60,.35],[30,-.22,.8],[15,.05,.32],[24,1.4,1.3],[17,2.6,.9],[28,3.6,1.6],[21,4.6,.8]]){const [x,z]=spot(d,t),g=new THREE.IcosahedronGeometry(1,3),a=g.attributes.position;for(let i=0;i<a.count;i++){const v=new V3().fromBufferAttribute(a,i),k=1+.18*sin(v.x*4+x)*sin(v.y*3+z)+.12*sin(v.z*6+x*2);a.setXYZ(i,v.x*k,max(-.3,v.y*k),v.z*k);}put(g,x,rise(x,z)-s*.05,z,[s*1.4,s*.75,s],[.33,.30,.25]);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('tint',new THREE.Float32BufferAttribute(c,3));
    return new THREE.Mesh(g,shader({vertexShader:'attribute vec3 tint;varying vec3 vW,vN,vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;vC=tint;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:'varying vec3 vW,vN,vC;void main(){vec4 a=grain(vW/.5),b=grain(vW/.12);vec3 n=normalize(normalize(vN)-(a.xyz+b.xyz)*.22),c=vC*(.75+.5*a.a);if(vC.g>.25&&vC.b<.35)c=mix(c,vec3(.10,.13,.03),smoothstep(.45,.75,n.y+.5*(a.a-.5)));gl_FragColor=vec4(show(c*(sunCol*max(0.,dot(n,sun))+skyCol*(.55+.35*n.y))),1.);}'}));})();
  near.add(props);scene.add(near);

  // ---------- clouds and dust: eight soft shapes, drawn once at the start with the light from six sides, then used as sheets that face you ----------
  const CELL=384,atlas=[0,1].map(()=>new THREE.WebGLRenderTarget(CELL*4,CELL*2,{type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}));
  {const lumps=[];for(let c=0;c<8;c++)for(let i=0;i<9;i++){const w=c>3&&c<7,t=rnd(-1,1),r=c===7?rnd(.26,.44):w?rnd(.18,.34):rnd(.24,.42)*(1-.45*abs(t));lumps.push(new THREE.Vector4(t*(w?.62:c===7?.4:.55),c===7?rnd(-.25,.25):w?rnd(-.16,.16)+.12*sin(t*3+c):-.30+r*.7+rnd(0,.34)*(1-abs(t)),rnd(-.3,.3),r));}
    const m=shader({depthTest:false,depthWrite:false,uniforms:{lumps:{value:[]},cell:{value:0},side:{value:0}},vertexShader:'varying vec2 vU;void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform vec4 lumps[9];uniform float cell,side;varying vec2 vU;
      float body(vec3 p){float d=-1.;for(int i=0;i<9;i++){vec3 q=p-lumps[i].xyz;d=max(d,1.-length(q*vec3(1.,cell>3.5&&cell<6.5?1.9:1.,1.))/lumps[i].w);}if(cell<3.5)d=min(d,(p.y+.36)*1.7);return d;}
      vec4 soft(vec3 p){return textureLod(grainMap,p/16.,0.);}
      float thick(vec3 p,float fine){float d=body(p);if(d<-.55)return 0.;vec3 q=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*(p*vec3(6.2,3.6,4.))+cell*5.3,q2=mat3(.8,.36,.48,0.,.8,-.6,-.6,.48,.64)*q*1.9+2.,q3=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*q2*2.1+4.,q4=mat3(.8,.36,.48,0.,.8,-.6,-.6,.48,.64)*q3*2.1+7.;   // turned from one size to the next, so that no weave shows
        vec4 g=soft(q);float f=g.a*.40+abs(2.*soft(q2+g.xyz*.3).a-1.)*.42;f+=fine>0.?abs(2.*soft(q3).a-1.)*.24+abs(2.*soft(q4).a-1.)*.14:.12;float w=cell>3.5?1.5:1.35;return clamp((d+(f-.50)*w)*(cell>3.5?2.2:3.4),0.,1.);}
      float reach(vec3 p,vec3 d){float s=0.;for(int i=1;i<=4;i++)s+=thick(p+d*.085*float(i)*(.7+.3*float(i)),0.)*(.085+.05*float(i));return exp(-s*(cell>3.5?3.2:5.2));}
      void main(){float t=1.;vec3 l=vec3(0.);const int n=96;float st=1.7/float(n),k=cell>6.5?4.5:cell>3.5?4.2:9.;for(int i=0;i<n;i++){vec3 p=vec3(vU,.85-(float(i)+.5)*st);float d=thick(p,1.);if(d<.004)continue;float a=1.-exp(-d*k*st);vec3 s=side<.5?vec3(reach(p,vec3(1,0,0)),reach(p,vec3(0,1,0)),reach(p,vec3(0,0,1))):vec3(reach(p,vec3(-1,0,0)),reach(p,vec3(0,-1,0)),reach(p,vec3(0,0,-1)));l+=t*a*s;t*=1.-a;if(t<.01)break;}
      float a=1.-t;vec2 e=smoothstep(vec2(1.),vec2(.86),abs(vU));gl_FragColor=vec4(l/max(a,1e-3),a*e.x*e.y);}`}),s=new THREE.Scene(),q=new THREE.Mesh(quad,m);q.frustumCulled=false;s.add(q);
    for(const side of [0,1]){const t=atlas[side];t.scissorTest=true;for(let c=0;c<8;c++){m.uniforms.lumps.value=lumps.slice(c*9,c*9+9);m.uniforms.cell.value=c;m.uniforms.side.value=side;t.viewport.set(c%4*CELL,(c>>2)*CELL,CELL,CELL);t.scissor.copy(t.viewport);renderer.setRenderTarget(t);renderer.render(s,cam);}}renderer.setRenderTarget(null);}
  const MANY=420,puffs=(()=>{const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);for(const k of ['spot','look','tint']){const a=new THREE.InstancedBufferAttribute(new Float32Array(MANY*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);}
    // spot: where, which shape; look: half width (below 0: mirrored), half height, how thick, how softly it meets rock and ground (m); tint.
    const m=new THREE.Mesh(g,shader({transparent:true,depthTest:false,depthWrite:false,uniforms:{lightA:{value:atlas[0].texture},lightB:{value:atlas[1].texture},deep:{value:null},screen:{value:new THREE.Vector2()},lens:{value:new THREE.Vector2()},sunV:{value:new V3()}},vertexShader:`attribute vec4 spot,look,tint;varying vec2 vU;varying vec3 vW;varying vec4 vL,vT;varying float vZ,vC;
      void main(){vec4 v=viewMatrix*vec4(spot.xyz,1.);vec2 k=position.xy*vec2(abs(look.x),look.y);v.xy+=k;vZ=-v.z;vW=spot.xyz+vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])*k.x+vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])*k.y;vU=vec2(look.x<0.?-position.x:position.x,position.y);vC=spot.w;vL=look;vT=tint;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform sampler2D lightA,lightB,deep;uniform vec2 screen,lens;uniform vec3 sunV;varying vec2 vU;varying vec3 vW;varying vec4 vL,vT;varying float vZ,vC;
      void main(){float c=floor(vC+.5);vec2 q=(vec2(mod(c,4.),floor(c/4.))+clamp(vU*.5+.5,.004,.996))/vec2(4.,2.);vec4 A=texture2D(lightA,q);if(A.a<.004)discard;vec4 B=texture2D(lightB,q);vec3 s=sunV;if(vL.x<0.)s.x=-s.x;vec3 w=s*s;
        float lit=(s.x>0.?A.x:B.x)*w.x+(s.y>0.?A.y:B.y)*w.y+(s.z>0.?A.z:B.z)*w.z,z=texture2D(deep,gl_FragCoord.xy/screen).r;z=lens.x*lens.y/(lens.y-z*(lens.y-lens.x));float a=A.a*vL.z*smoothstep(0.,1.,(z-vZ+vL.w*.5*A.a)/vL.w)*smoothstep(0.,1.,(vZ-lens.x*3.)/(vL.w*.6));
        if(a<.003)discard;vec3 col=vT.rgb*(sunCol*(.05+.50*lit)+skyCol*(.27+.40*A.y)+vec3(.05,.06,.04)*B.y);gl_FragColor=vec4(show(air(col,vW)),a);}`}));m.frustumCulled=false;return m;})();
  over.add(puffs);
  // Where the clouds are: beside his way, counted along it: [how far along, how far to his left, how high, half width, half height, shape, thickness].
  const clouds=[],DECK=2800;
  for(let i=0;i<30;i++){const low=i%2,left=rnd()<.62,w=low?rnd(150,290):rnd(170,310);clouds.push([i/30*LOOP+rnd(-160,160),(left?1:-1)*rnd(110,330),low?rnd(215,330):rnd(600,780),w,w*rnd(.42,.6),4+floor(rnd(0,3)),rnd(.5,.85)]);}
  clouds.push([545,215,668,235,120,5,.95],[540,-150,590,230,120,4,.85],[215,150,268,190,100,6,.8],[60,-200,236,210,100,5,.7]);   // as in thin.jpg, for the first look: before his shoulder, his far elbow, his knees
  for(let i=0;i<26;i++){const w=rnd(260,620);clouds.push([rnd(0,LOOP),rnd()<.35?rnd(500,900):-rnd(420,2600),rnd(380,1250),w,w*rnd(.5,.62),floor(rnd(0,4)),rnd(.75,.95)]);}
  const deck=[];for(let i=0;i<64;i++){const w=rnd(210,390),low=i%5===4,front=i%2;deck.push([i*DECK/64+rnd(-30,30),front?rnd(70,240):-rnd(40,520),low?rnd(350,400):front?rnd(440,520):rnd(450,680),w,w*rnd(.44,.56),low?4+floor(rnd(0,3)):floor(rnd(0,4)),low?.7:1]);}   // at his feet: a roof of clouds that his legs go up into
  const banks=[];for(let i=0;i<46;i++){const a=i/46*TAU+rnd(-.05,.05),r=rnd(9500,17000),w=rnd(1100,2700);banks.push([sin(a)*r,r*rnd(.05,.17),cos(a)*r,w,w*rnd(.48,.62),floor(rnd(0,4)),rnd(.8,.95)]);}

  // ---------- last: all on the screen; mist: hides the jump at his feet ----------
  const last=new THREE.Mesh(quad,new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{pic:{value:null}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D pic;varying vec2 vU;void main(){vec3 c=texture2D(pic,vU).rgb;vec2 q=vU-.5;c*=1.-.30*dot(q,q);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}'}));last.frustumCulled=false;last.renderOrder=-1;over.add(last);
  const mist=new THREE.Mesh(quad,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{thick:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float thick;void main(){gl_FragColor=vec4(.80,.84,.86,thick);}'}));mist.frustumCulled=false;mist.renderOrder=9;over.add(mist);
  let frame=null;const size=(w,h)=>{renderer.setPixelRatio(1);renderer.setSize(w,h,false);if(frame){frame.depthTexture.dispose();frame.dispose();}frame=new THREE.WebGLRenderTarget(w,h,{samples:4});frame.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);last.material.uniforms.pic.value=frame.texture;puffs.material.uniforms.deep.value=frame.depthTexture;puffs.material.uniforms.screen.value.set(w,h);cam.aspect=w/h;};

  // ---------- one picture: the time t of his walk (s), the view (hill, side, feet, turn), w: the time for wind and water ----------
  const PASS=2*W.STRIDE,eye=new V3(),aim=new V3(),stats={},orbit={yaw:.75,pitch:.06,far:2000},mod=(s,l)=>((s%l)+l)%l;
  function draw(t,view,w=t){
    const ring=view==='hill',way=ring?s=>loop(s+FIRST):W.straight,pose=giant.pose(t,way),s=pose.s,[x0,z0,turn]=way(s),X=ring?x0:LANE,Z=ring?z0:mod(s,TILE),fx=sin(turn),fz=cos(turn);
    U.time.value=w;giant.group.position.set(X,0,Z);giant.group.rotation.y=turn;giant.group.updateMatrixWorld(true);twin.matrix.copy(giant.group.matrixWorld);twin.matrixWorldNeedsUpdate=true;
    ['footL','footR'].forEach((n,i)=>{const e=pose.at[n],x=e[0],z=e[2]+22;U.feet.value[i].set(X+x*fz+z*fx,Z-x*fx+z*fz,max(0,e[1]-W.SIZE.ankle),0);});
    // Your eyes.
    if(ring){eye.set(HILL[0],rise(0,0)+1.75,HILL[1]);const dx=X-eye.x,dz=Z-eye.z,d=hypot(dx,dz),lo=atan((40-eye.y)/d)-.05,hi=atan((1000-eye.y)/(d-40))+.02,mid=(lo+hi)/2,yaw=atan2(dx,dz)+.03;cam.fov=(hi-lo)/.93/D;aim.set(sin(yaw)*cos(mid),sin(mid),cos(yaw)*cos(mid)).add(eye);}
    else if(view==='side'){const z=Z+W.GO*t-s;eye.set(X+1900,330,z+90);cam.fov=36;aim.set(X,462,z+70);}
    else if(view==='turn'){const {yaw,pitch,far}=orbit,z=Z+W.GO*t-s;aim.set(X,490,z);eye.set(X+sin(yaw)*cos(pitch)*far,max(8,490+sin(pitch)*far),z+cos(yaw)*cos(pitch)*far);cam.fov=36;}
    else{const dz=s-W.GO*(floor(t/PASS)+.5)*PASS,a=atan2(dz*.72,520);eye.set(X+520,3.2,Z-dz);cam.fov=62;aim.set(-cos(a),.47+.08*(1-abs(dz)/700),sin(a)).add(eye);}
    cam.near=ring||view==='feet'?.6:view==='turn'?8:20;cam.updateProjectionMatrix();cam.position.copy(eye);cam.lookAt(aim);cam.updateMatrixWorld();U.him.value.set(X,Z,ring?1:view==='feet'?.6:.4,0);
    sky.material.uniforms.unproj.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);plain.position.set(round(eye.x/64)*64,0,round(eye.z/64)*64);peaks.position.set(eye.x,0,eye.z);
    U.bare.value=ring||view==='feet'?360:0;near.visible=ring||view==='feet';   // no tree right before your eyes
    hill.visible=props.visible=ring;near.position.set(eye.x,0,eye.z);blades.material.uniforms.level.value=ring?0:1;
    // His shadow.
    lamp.position.set(X,500,Z).addScaledVector(SUN,1700);lamp.lookAt(X,500,Z);lamp.updateMatrixWorld();U.shadeMat.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse);
    // Clouds beside his way, far banks, and the dust of his last steps.
    const l=[],add=(x,y,z,hw,hh,shape,a,soft,r,g,b)=>{if(a>.003)l.push([hypot(x-eye.x,y-eye.y,z-eye.z),x,y,z,shape,hw,hh,a,soft,r,g,b]);};
    const by=(ahead,left)=>{const [x,z,a]=way(s+ahead);return [(ring?x:LANE)+cos(a)*left,(ring?z:Z+ahead)-sin(a)*left];};   // a spot beside his way
    clouds.forEach((c,i)=>{const ds=mod(c[0]+w*5-s+LOOP/2,LOOP)-LOOP/2;if(abs(c[1])<340&&(view==='turn'||view==='feet'))return;const clear=view==='turn'?ease(1.25,1.6,hypot(ds,c[1])/orbit.far):1;if(!ring&&abs(ds)>4200)return;const [x,z]=by(ds,c[1]),k=ring?1:cl((4200-abs(ds))/900);
      if(ring&&hypot(x-eye.x,z-eye.z)<c[3]*1.6+300)return;add(x,c[2],z,c[3]*(i%2?1:-1),c[4],c[5],c[6]*k*clear,c[5]>3?110:170,1,1,1);});
    if(view==='feet')deck.forEach((c,i)=>{const ds=mod(c[0]+w*5-s+DECK/2,DECK)-DECK/2,[x,z]=by(ds,c[1]);add(x,c[2],z,c[3]*(i%2?1:-1),c[4],c[5],c[6]*cl((DECK/2-abs(ds))/350),120,.84,.85,.88);});
    banks.forEach((b,i)=>add(eye.x+b[0],b[1]+b[4]*.35,eye.z+b[2],b[3]*(i%2?1:-1),b[4],b[5],b[6],600,1,1,1));
    for(const m of [1,-1])for(let k=0;k<3;k++){const h=m>0?0:.5,n=floor(t/W.STRIDE+h)-k,born=(n-h)*W.STRIDE,ahead=(n-h)*2*W.LENGTH+W.LEAD-s;
      for(let i=0;i<22;i++){const q=sin(i*91.7+n*37.3+m*11)*4375.85,r1=q-floor(q),r2=(r1*37.7)%1,a=(i+r1*.8)/22*TAU,age=t-born-W.STRIDE*W.FLAT*(.57+.32*cos(a));if(age<0||age>9)continue;   // first round his heel, then round his toes
        const grow=1-exp(-age/2.6),d=(30+22*r2)*(.55+1.15*grow),[x,z]=by(ahead+22+cos(a)*(100+(70+50*r1)*grow),sin(a)*(60+(70+50*r2)*grow)+W.SIZE.hip[0]*m);
        add(x,d*.42+5*grow,z,d*1.35*(i%2?1:-1),d*.62,i%3?7:4+i%3,.62*ease(0,.9,age)*(1-ease(2.2,9,age))*(.6+.4*r1),105,.76,.61,.42);}}
    l.sort((a,b)=>b[0]-a[0]);const n=min(MANY,l.length),A=puffs.geometry.attributes;for(let i=0;i<n;i++){const e=l[i];A.spot.array.set([e[1],e[2],e[3],e[4]],i*4);A.look.array.set([e[5],e[6],e[7],e[8]],i*4);A.tint.array.set([e[9],e[10],e[11],1],i*4);}A.spot.needsUpdate=A.look.needsUpdate=A.tint.needsUpdate=true;puffs.geometry.instanceCount=n;
    puffs.material.uniforms.lens.value.set(cam.near,cam.far);puffs.material.uniforms.sunV.value.copy(SUN).transformDirection(cam.matrixWorldInverse);
    const part=mod(t/PASS,1),thick=view==='feet'?max(1-ease(0,.055,part),ease(.945,1,part)):0;mist.material.uniforms.thick.value=thick;mist.visible=thick>0;

    renderer.info.reset();renderer.setRenderTarget(shade);renderer.clear();renderer.render(shadeScene,lamp);renderer.setRenderTarget(frame);renderer.clear();renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(over,cam);
    stats.calls=renderer.info.render.calls;stats.triangles=renderer.info.render.triangles;stats.puffs=n;
  }
  return {draw,size,stats,orbit,giant,renderer,cam,loop,LOOP};
};
