'use strict';
// THE PLAIN of the WIND WALL room (wind-room.js), as seen (browser only): sky, hills, grass, stones, the broken foot with the machine's red heart. Colours: docs/concepts/stone-giant/walk.jpg.
// level.look: its light, for all that others put into it (climb.js, chute.js, rope-stick.js); level.plain: {view(camera, dt), life: how alive the machine is, 0..1}.
// Its grass bends in the wind of the wall: windBend (wind-wall.js).
// Another level may stand on it (horse-room.js): without FOOT and HEART; SIDE, DOTS: how wide its map of the shade is (m), how many dots; sight: how far its camera reaches; PLAIN: {glsl: float under(vec2 q): how much sun
// something over it lets through there, vec2 tread(vec2 q): how the grass is pressed, float trod(vec2 q): where none is left; U: their uniforms}; HIGH: for one that is seen from high up (ring-plain.js): {wide: how far the ground goes (m), air: how thick the air is (for each m), land: glsl: vec3 land(vec3 g, vec2 q): what grows farther off}. level.plain.kit: what makes stones look like these.
function buildPlain(scene,shared,level){
  const V=THREE.Vector3,L=level,{min,max,abs,sin,cos,hypot,PI,sqrt,floor,round}=Math,F=L.rock,SUN=new V(.60,.60,.53).normalize();
  let seed=907;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd(),still=m=>{m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);return m;};

  // ---------- where the sun comes to on the ground, and where no grass grows: a map of 256 m, 25 cm to a dot (or as the level says) ----------
  const N=L.DOTS||1024,SIDE=L.SIDE||256,map=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)map[i*4]=255;
  const lit=(x,y,z)=>{let t=.12;while(t<16){const d=F(x+SUN.x*t,y+SUN.y*t,z+SUN.z*t);if(d<.015)return 0;t+=max(.1,d*.9);if(y+SUN.y*t>12)break;}return 1;};
  function shadeRound(x,z,r,high){
    const far=high/SUN.y,at=v=>floor((v/SIDE+.5)*N),x0=min(x-r,x-SUN.x*far-r*.7),z0=min(z-r,z-SUN.z*far-r*.7);
    for(let j=max(0,at(z0));j<=min(N-1,at(z+r));j++)for(let i=max(0,at(x0));i<=min(N-1,at(x+r));i++){
      const k=(j*N+i)*4,X=((i+.5)/N-.5)*SIDE,Z=((j+.5)/N-.5)*SIDE,y=L.ground(X,Z);if(map[k+2])continue;map[k+2]=1;
      map[k]=255*lit(X,y+.1,Z);map[k+1]=255*min(1,max(0,1.35-F(X,y+.6,Z)/.28));map[k+3]=255*min(1,.25+max(0,F(X,y+.5,Z))/.62);}
  }
  for(let i=0;i<N*N;i++)map[i*4+3]=255;
  if(L.FOOT)shadeRound(0,1.5,10.5,10.5);for(const q of L.STONES)shadeRound(q.x,q.z,q.reach+.6,q.s*L.KINDS[q.k].box.y1*1.7);
  // (Its edges a little soft.)
  {const o=map.slice();for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=(j*N+i)*4;if(!o[k+2])continue;for(const c of [0,3])map[k+c]=(o[k+c]*4+(o[k+c-4]+o[k+c+4]+o[k+c-N*4]+o[k+c+N*4])*2+o[k+c-N*4-4]+o[k+c-N*4+4]+o[k+c+N*4-4]+o[k+c+N*4+4])/16;}}
  const shade=new THREE.DataTexture(map,N,N);shade.magFilter=shade.minFilter=THREE.LinearFilter;shade.needsUpdate=true;
  const U={...shared,...windBend.U,shade:{value:shade},sun:{value:SUN},life:{value:1},pulse:{value:0},boom:{value:new THREE.Vector4(0,0,0,0)},...(L.PLAIN?L.PLAIN.U:{})};
  const NIGHT=L.night&&typeof plainNight!=='undefined'?plainNight(L):null;if(NIGHT)NIGHT.lend(U,shared);// NIGHT (plain-night.js; only where the level asks for it: else every shader here is as it was)
  shared.partBounce.value.set(.30,.36,.18);shared.partHaze.value.set(.66,.77,.86);

  // ---------- light and air ----------
  const common=`uniform float t,life,pulse;uniform sampler2D tiles,shade;uniform vec3 sun;uniform vec4 boom;
    ${NIGHT?NIGHT.UNI:'const vec3 WARM=vec3(1.42,1.27,.98);'/* NIGHT */}const vec3 BLUE=vec3(.50,.58,.66),FAR=vec3(.66,.77,.86);
    vec4 tex(vec2 u){return texture2D(tiles,u);}
    ${L.GROUND}
    ${L.PLAIN?L.PLAIN.glsl:'float under(vec2 q){return 1.;}float trod(vec2 q){return 0.;}vec2 tread(vec2 q){return vec2(0.);}'}
    vec4 spot(vec2 q){vec4 s=textureLod(shade,clamp(q/${SIDE}.+.5,.001,.999),0.);${NIGHT?'s.r=shone(q,s.r);':''/* NIGHT */}s.r*=under(q);s.g=max(s.g,trod(q));return s;}
    // The shadows of clouds, going slowly over the plain.
    float clouds(vec2 q){return mix(.62,1.,smoothstep(.30,.46,textureLod(tiles,q*.0032+t*vec2(.0007,.0003),0.).r));}
    ${NIGHT?NIGHT.AIR:''/* NIGHT */}
    vec3 ${NIGHT?'dayHaze':'haze'/* NIGHT */}(vec3 c,vec3 p){float d=length(cameraPosition-p),k=1.-exp(-max(0.,d-6.)*${L.HIGH?L.HIGH.air:'.0019'});vec3 v=(p-cameraPosition)/max(d,.01);return mix(c,FAR+vec3(.20,.10,-.06)*pow(max(0.,dot(v,sun)),4.),k);}
    ${NIGHT?'vec3 haze(vec3 c,vec3 p){return night>0.?nightHaze(c,p):dayHaze(c,p);}':''/* NIGHT */}
    vec3 flash(vec3 p,vec3 N){return ${NIGHT?'nightFire()*':''/* NIGHT */}vec3(3.,1.7,.7)*boom.w*max(0.,1.-length(boom.xyz-p)/16.)*(.35+.65*max(0.,dot(N,normalize(boom.xyz-p))));}
  `,DEEP=`// What is farther off than the camera reaches is still drawn.
    vec4 deep(vec4 c){if(${L.sight?'false':'c.w>70.'}){float a=-projectionMatrix[2][2]+projectionMatrix[3][2]/70.;c.z=c.w*mix(a,.99999,1.-70./c.w);}return c;}
  `;
  // (lamps: the light on what others put here: the sun's share.)
  const lightsGLSL='vec3 lamps(vec3 p,vec3 N){vec2 s=vec2(spot(p.xz).r,clouds(p.xz));return WARM*(.25+.75*max(0.,dot(N,sun)))*mix(1.,s.x,1.-smoothstep(.3,1.4,p.y-ground(p.xz)))*s.y*.62+flash(p,N);}';
  level.look={U,common,lightsGLSL};
  const shader=o=>new THREE.ShaderMaterial({...o,uniforms:{...U,...o.uniforms},vertexShader:common+DEEP+o.vertexShader,fragmentShader:common+o.fragmentShader});

  // ---------- the sky: air, clouds, far mountains ----------
  still(new THREE.Mesh(new THREE.PlaneGeometry(2,2),shader({depthWrite:false,vertexShader:`varying vec3 d;void main(){d=transpose(mat3(viewMatrix))*vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);gl_Position=vec4(position.xy,.99999,1.);}`,
    fragmentShader:`varying vec3 d;
      ${NIGHT?NIGHT.SKY:''/* NIGHT */}
      float ridge(float a,float k,float s){return tex(vec2(a*k,s)).r*.62+tex(vec2(a*k*3.,s+.31)).r*.26+tex(vec2(a*k*9.,s+.57)).g*.12;}
      void main(){
        vec3 v=normalize(d);${NIGHT?'if(night>0.){gl_FragColor=vec4(nightSky(v),1.);return;}':''/* NIGHT */}float h=v.y,s=max(0.,dot(v,sun));
        vec3 c=mix(vec3(.60,.77,.93),vec3(.24,.49,.83),pow(smoothstep(0.,.8,h),.7));c=mix(FAR,c,smoothstep(-.02,.16,h));c+=vec3(1.,.72,.40)*(.12*pow(s,7.)+.25*pow(s,90.)+1.6*smoothstep(.9992,.9996,s));
        if(h>.015){
          // Small heaps with flat feet, in rows towards the horizon; high up a thin veil.
          vec2 q=v.xz/(h+.10);vec2 u=q*.052+t*vec2(.0005,.0002);float w=tex(u*.55+.2).r;vec2 e=sun.xz*.012;
          float f=tex(u).r*.52+tex(u*2.7+.4).r*.26+tex(u*7.1+.7).r*.14+w*.35,g=tex(u+e).r*.52+tex((u+e)*2.7+.4).r*.26+w*.35;
          float a=smoothstep(.66,.80,f)*smoothstep(.015,.07,h);
          c=mix(c,mix(vec3(.70,.77,.85),vec3(.99,.96,.90),clamp(.62+(f-g-.06)*4.2,0.,1.)),a*.93);
          c=mix(c,vec3(.93,.95,.96),smoothstep(.5,.9,tex(q*vec2(.05,.16)+.3).r*.7+tex(q*vec2(.11,.5)).r*.4)*.16*smoothstep(.1,.4,h));
        }
        // Two rows of mountains; snow on the far ones.
        float a=atan(v.x,v.z)/6.2831853+.5,k=h/length(v.xz);
        for(int i=0;i<2;i++){float n=i==0?1.:0.,r=ridge(a,i==0?3.:4.,i==0?.13:.71),top=i==0?.050+.155*pow(r,1.8):.030+.060*r;
          if(k<top){float g=tex(vec2(a*(i==0?17.:23.)+k*2.6,k*4.2-a*5.)).r*.6+tex(vec2(a*47.-k*7.,k*11.)).r*.4,u=1.-k/top,b=smoothstep(.40,.60,g+.10*u);
            vec3 m=i==0?mix(vec3(.36,.46,.60),vec3(.66,.66,.64),b):mix(vec3(.30,.43,.40),vec3(.50,.58,.42),b);if(i==0)m=mix(m,vec3(.95,.96,.98),smoothstep(.088,.112,k+.10*(g-.5))*(.5+.5*b));
            c=mix(m,FAR,(i==0?.52:.46)+.32*u*u);}}
        gl_FragColor=vec4(c,1.);
      }`}))).renderOrder=-9;

  // ---------- the ground: a disc that goes with you, fine near you, 1000 m wide ----------
  const GREEN=`vec3 green(vec2 q){vec4 a=tex(q*.0085+.1),b=tex(q*.043+.4);float k=a.r*.6+b.r*.4;vec3 c=mix(vec3(.225,.325,.095),vec3(.435,.500,.150),smoothstep(.30,.68,k));return mix(c,vec3(.56,.51,.25),.65*smoothstep(.52,.74,b.g*.45+a.g*.55));}
    // The veins out of the foot: the way r m out, thin and crooked, and what runs along them.
    vec2 vein(vec2 q){float r=length(q);if(r>27.||r<5.${L.FOOT?'':'||true'})return vec2(0.);float a=atan(q.x,q.y)+.10*sin(r*.55+1.)+.09*(tex(q*.05).r-.5)*6.,n=a*11./6.2831853,i=floor(n+.5),w=abs(n-i)*6.2831853/11.*r,e=9.+17.*fract(sin(i*12.9)*43.7);
      float k=(1.-smoothstep(.03,.12+.05*tex(q*.4).r,w))*(1.-smoothstep(e*.6,e,r));return vec2(k,(1.-smoothstep(0.,.9,w))*(1.-smoothstep(e*.6,e,r)))*(.35+.65*pow(.5+.5*sin(r*.55-t*2.6+i),3.));}
  `;
  {
    const g=new THREE.BufferGeometry(),p=[],id=[],[n,m,wide,bow]=L.HIGH?[180,150,L.HIGH.wide,3.2]:[112,84,1000,2.7];for(let j=0;j<=m;j++)for(let i=0;i<n;i++){const r=wide*(j/m)**bow,a=(i+j%2*.5)/n*2*PI;p.push(cos(a)*r,0,sin(a)*r);}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;j%2?id.push(a,b,d,a,d,c):id.push(a,b,c,b,d,c);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);
    still(new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:`varying vec3 p;void main(){vec2 q=position.xz+cameraPosition.xz;p=vec3(q.x,ground(q),q.y);gl_Position=deep(projectionMatrix*viewMatrix*vec4(p,1.));}`,
      fragmentShader:GREEN+(L.HIGH?L.HIGH.land:'')+`varying vec3 p;void main(){
        float r=length(p-cameraPosition);vec4 s=abs(p.x)<${SIDE/2-1}.&&abs(p.z)<${SIDE/2-1}.?texture2D(shade,p.xz/${SIDE}.+.5):vec4(1.,0.,0.,1.);${NIGHT?'s.r=shone(p.xz,s.r);':''/* NIGHT */}float un=under(p.xz);s.r*=un;s.g=max(s.g,trod(p.xz));
        vec4 a=mix(tex(p.xz*.31),vec4(.46),smoothstep(25.,110.,r)),b=mix(tex(p.xz*1.27+.3),vec4(.46),smoothstep(8.,40.,r)),c=tex(p.xz*.09);float w=ground(p.xz);vec3 N=normalize(vec3(w-ground(p.xz+vec2(.5,0.)),.5,w-ground(p.xz+vec2(0.,.5)))*2.+vec3(a.r-.5,0.,a.a-.5)*.55+vec3(b.r-.5,0.,b.a-.5)*.45);
        vec3 g=green(p.xz)*(.62+.5*b.r+.34*(a.g-.5));
        // Bare earth between the blades near you and round the stones.
        float bare=max(s.g,smoothstep(.62,.78,c.r*.6+a.r*.4)*.8);g=mix(g,vec3(.40,.33,.22)*(.6+.8*b.r),max(bare*.85,(1.-smoothstep(3.,14.,r))*.30));
        ${L.HIGH?'g=land(g,p.xz);':''}
        float l=s.r*clouds(p.xz);vec3 k=WARM*(.12+.92*max(0.,dot(N,sun)))*l+BLUE*(.62+.38*s.a)*mix(.6,1.,s.a)*mix(.62,1.,un);
        vec3 o=g*(k+flash(p,N));vec2 v=vein(p.xz);o=mix(o,vec3(.10,.03,.02),v.x*.6);o+=life*(vec3(1.35,.16,.05)*v.x+vec3(.34,.035,.012)*v.y*v.y);${NIGHT?'if(night>0.)o+=g*nightGlow(N)*.8+nightSheen(p.xz,.5)*l*smoothstep(14.,50.,r);':''/* NIGHT */}
        gl_FragColor=vec4(haze(o,p),1.);}`})));
  }

  // ---------- stones ----------
  // sh: how hollow it lies (0..1), whether the sun gets there.
  function shape(m,rock,normal,light){
    const g=new THREE.BufferGeometry(),n=m.pos.length/3,a=new Float32Array(n*3),s=new Float32Array(n*2);
    for(let i=0;i<n;i++){const [x,y,z]=[0,1,2].map(j=>m.pos[i*3+j]),q=normal(x,y,z);a.set(q,i*3);let o=0;for(const d of [.15,.4,.9])o+=min(1,max(0,rock(x+q[0]*d,y+q[1]*d,z+q[2]*d))/d/.8);s[i*2]=o/3;s[i*2+1]=light?light(x+q[0]*.08,y+q[1]*.08,z+q[2]*.08):1;}
    g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(a,3));g.setAttribute('sh',new THREE.BufferAttribute(s,2));g.setIndex(m.idx);return g;}
  const grad=f=>(x,y,z,e=.05)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];};
  const STONE=`#ifndef MOSS
    #define MOSS .85
    #endif
    uniform sampler2D colorMap;varying vec3 p,n,o;varying vec2 s;varying float id;
    vec3 tri(vec3 q,vec3 w){return texture2D(colorMap,q.zy).rgb*w.x+texture2D(colorMap,q.xz).rgb*w.y+texture2D(colorMap,q.xy).rgb*w.z;}
    vec4 trit(vec3 q,vec3 w){return tex(q.zy)*w.x+tex(q.xz)*w.y+tex(q.xy)*w.z;}
    // Its skin at o: colour in a, the normal bent.
    vec3 skin(inout vec3 N,float up){vec3 w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;vec4 b=trit(o*.16+id,w),m=trit(o*.62+id,w),f=trit(o*2.1,w);
      vec3 a=mix(vec3(.50,.455,.385),vec3(.68,.61,.49),smoothstep(.3,.7,b.r))*(.40+1.35*dot(tri(o*.45,w),vec3(.333)))*(.74+.5*m.r);
      float bed=abs(fract(o.y*1.15+b.r*2.4)-.5)*2.;a*=1.-.22*smoothstep(.86,1.,bed);a*=1.-.55*(1.-smoothstep(0.,.09,m.b))*step(.38,b.g);
      vec3 T=normalize(cross(vec3(0.,1.,.001),N)),B=cross(N,T);N=normalize(N+(T*(m.r-.5)+B*(m.a-.5))*.8+(T*(f.r-.5)+B*(f.a-.5))*.4);
      a=mix(a,vec3(.60,.62,.50),.5*smoothstep(.60,.72,trit(o*.9+3.,w).r));
      return mix(a,vec3(.27,.36,.11)*(.6+.8*f.r),MOSS*smoothstep(.62,.80,up*.60+b.a*.42+m.r*.24+f.r*.10-.06));}
    vec3 day(vec3 N,float open,float l){return WARM*1.12*max(0.,dot(N,sun))*l+(BLUE*(1.16+.30*N.y)+vec3(.34,.35,.18)*max(0.,.7-N.y*.6))*(.42+.58*open)${NIGHT?'+(night>0.?nightGlow(N):vec3(0.))':''/* NIGHT */};}
  `;
  L.KINDS.forEach((k,i)=>{
    const all=L.STONES.filter(q=>q.k===i),old=i>=4,f=k.field.at,m=new THREE.InstancedMesh(shape(caveMesh(k.field,f),f,grad(f)),shader({defines:old?{OLD:1}:{},vertexShader:`attribute vec2 sh;varying vec3 p,n,o,r;varying vec2 s;varying float id;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(instanceMatrix)*normal);o=position*length(instanceMatrix[1].xyz);r=normal;s=sh;id=fract(instanceMatrix[3].x*.37);gl_Position=deep(projectionMatrix*viewMatrix*w);}`,
      fragmentShader:STONE+`varying vec3 r;void main(){vec3 N=normalize(n);float up=N.y,h=p.y-ground(p.xz),l=clouds(p.xz)*mix(${NIGHT?'shone(p.xz+sun.xz*.9,'/* NIGHT */:''}textureLod(shade,(p.xz+sun.xz*.9)/${SIDE}.+.5,0.).r${NIGHT?')':''},1.,smoothstep(.4,1.1,h))*under(p.xz);
        #ifdef OLD
        // Cut into its broad side long ago: a coil and three bars, worn; something of the red is still in them.
        vec2 c=o.xy-vec2(0.,.55);if(abs(o.x)>.9)c=vec2(o.y,o.x-.9);float R=length(c),e=abs(fract(R*7.5-atan(c.y,c.x)/6.2831853)-.5)/7.5,g=(1.-smoothstep(.012,.03,e))*step(R,.30)*step(.03,R);g=max(g,(1.-smoothstep(.012,.028,abs(fract((c.y+.62)*6.)-.5)/6.))*step(abs(c.x),.2)*step(abs(c.y+.62),.25));
        g*=smoothstep(.6,.85,abs(r.z))*smoothstep(.35,.5,tex(o.xy*.7+id).r+.15);
        #endif
        vec3 a=skin(N,up),k=day(N,s.x*mix(.55,1.,smoothstep(0.,.5,h)),l);
        #ifdef OLD
        a*=1.-.7*g;
        #endif
        vec3 q=a*(k+flash(p,N));
        #ifdef OLD
        q+=vec3(.42,.05,.02)*g*life*(.2+.8*pulse);
        #endif
        gl_FragColor=vec4(haze(q,p),1.);}`}),all.length);
    const M=new THREE.Matrix4();all.forEach((q,j)=>{const c=q.c*q.s,n=q.n*q.s;M.set(c,q.lean*c,n,q.x,0,q.s,0,q.y,-n,-q.lean*n,c,q.z,0,0,0,1);m.setMatrixAt(j,M);});still(m);
  });
  // The foot: fitted blocks with dark joints, red veins from the heart down and out.
  const h=L.HEART,foot=(x,y,z)=>L.footField.at(x,y,z);
  if(L.FOOT){
    const box=L.FOOT,m=caveMesh(L.footField,foot);
    // (Without the ground it stands in.)
    const id=[];for(let i=0;i<m.idx.length;i+=3){let k=false;for(let j=0;j<3;j++){const q=m.idx[i+j]*3;if(m.pos[q+1]>L.ground(m.pos[q],m.pos[q+2])+.05)k=true;}if(k)id.push(m.idx[i],m.idx[i+1],m.idx[i+2]);}m.idx=id;
    still(new THREE.Mesh(shape(m,F,grad(foot),lit),shader({defines:{MOSS:'.8*smoothstep(.42,.58,trit(o*.07+.6,w).r)'},side:THREE.DoubleSide,uniforms:{heart:{value:new V(h.x,h.y,h.z)}},vertexShader:'attribute vec2 sh;varying vec3 p,n,o;varying vec2 s;varying float id;void main(){p=o=position;n=normal;s=sh;id=.3;gl_Position=deep(projectionMatrix*viewMatrix*vec4(p,1.));}',
      fragmentShader:STONE+`uniform vec3 heart;float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        void main(){vec3 N=normalize(n),G=N;float up=N.y;vec3 d=p-heart;float far=length(d);
          // Joints: courses of blocks, uneven.
          vec3 W=trit(p*.11,abs(N)/(abs(N.x)+abs(N.y)+abs(N.z))).rgb-.5;float row=floor(p.y/1.05+W.r*1.3),v=fract(p.y/1.05+W.r*1.3),u=(abs(N.x)>abs(N.z)?p.z:p.x)/1.5+hash(vec2(row,3.))+W.g*1.1,col=floor(u),x=fract(u);
          float e=min(min(v,1.-v)*1.05,min(x,1.-x)*1.5),b=hash(vec2(col,row)),j=(1.-smoothstep(.015,.075,e))*(1.-smoothstep(.55,.85,abs(up)));
          vec3 a=skin(N,up)*(.80+.36*b);a*=1.-.72*j;N=normalize(N+(vec3(b,hash(vec2(row,col)),hash(vec2(col+3.,row)))-.5)*.34*(1.-abs(up)));
          float l=s.y*clouds(p.xz);vec3 k=day(N,s.x,l);
          // The heart's light in its hollow, and the veins.
          float glow=life*(.72+.28*pulse);k+=vec3(2.5,.30,.10)*glow*pow(max(0.,1.-far/4.6),1.6)*(.35+.65*max(0.,dot(G,normalize(-d))));
          vec4 c=trit(p*.085+.2,abs(G)/(abs(G.x)+abs(G.y)+abs(G.z)));float w=min(c.b,.6*trit(p*.21,abs(G)/(abs(G.x)+abs(G.y)+abs(G.z))).b+.06),q=(1.-smoothstep(.02,.07,w))*(1.-smoothstep(3.,8.5,far+1.6*W.b)),run=.30+.70*pow(.5+.5*sin(far*1.1-t*2.6),2.);
          vec3 z=a*(k+flash(p,N));z=mix(z,vec3(.09,.02,.015),q*.65);z+=glow*run*q*vec3(1.5,.19,.05)+glow*run*vec3(.30,.03,.01)*(1.-smoothstep(.02,.20,w))*(1.-smoothstep(3.,8.5,far+1.6*W.b));
          gl_FragColor=vec4(haze(z,p),1.);}`})));
  }
  // The heart: a red coal that beats, two broken iron rings that turn round it, splinters that float.
  let rings=[],bits=[];
  if(h){
  const heart=new THREE.Group();heart.position.set(h.x,h.y,h.z);scene.add(heart);
  const coal=new THREE.Mesh(new THREE.IcosahedronGeometry(.62,3),shader({vertexShader:'varying vec3 q,m,v;void main(){q=position;vec4 e=modelViewMatrix*vec4(position*(1.+.05*sin(position.x*9.+t*2.)*life+.05*pulse),1.);v=-e.xyz;m=normalMatrix*normalize(position);gl_Position=deep(projectionMatrix*e);}',
    fragmentShader:'varying vec3 q,m,v;void main(){float c=abs(dot(normalize(m),normalize(v)));vec4 a=tex(q.xy*.55+q.z*.3+t*.02),b=tex(q.zy*1.3-t*.03);float k=a.r*.6+b.r*.5,w=smoothstep(.52,.80,b.g*.6+a.g*.4);vec3 z=mix(vec3(.62,.03,.015),vec3(1.5,.42,.12),smoothstep(.35,.75,k)*(.5+.5*pulse));z+=vec3(1.4,.7,.3)*w*.7;gl_FragColor=vec4(mix(vec3(.055,.045,.042)*(.5+c+k),z*(.6+.6*c),life),1.);}'}));
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shader({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 e=modelViewMatrix*vec4(0.,0.,0.,1.);e.xy+=position.xy*4.4;e.z+=.7;gl_Position=deep(projectionMatrix*e);}',fragmentShader:'varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(vec3(1.,.13,.04)*pow(max(0.,1.-r),2.4)*life*(.55+.3*pulse),1.);}'}));
  const iron=shader({vertexShader:'varying vec3 m,q,v;void main(){q=position;vec4 e=modelViewMatrix*vec4(position,1.);v=(modelMatrix*vec4(position,1.)).xyz;m=normalize(mat3(modelMatrix)*normal);gl_Position=deep(projectionMatrix*e);}',
    fragmentShader:`varying vec3 m,q,v;void main(){vec3 N=normalize(m);float g=tex(q.xy*.9+q.z).r;vec3 d=vec3(${h.x.toFixed(2)},${h.y.toFixed(2)},${h.z.toFixed(2)})-v;gl_FragColor=vec4(haze(vec3(.23,.20,.18)*(.5+g)*(WARM*max(0.,dot(N,sun))+BLUE*.7+vec3(3.4,.42,.14)*life*(.7+.3*pulse)*max(0.,dot(N,normalize(d)))),v),1.);}`});
  rings=[[1.02,.085,4.9],[1.34,.07,5.5]].map(([r,w,a])=>{const g=new THREE.TorusGeometry(r,w,5,34,a);g.scale(1,1,1.9);const m=new THREE.Mesh(g,iron);heart.add(m);return m;});heart.add(coal,halo);
  bits=Array.from({length:7},(_,i)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(A(.07,.17),0),iron);m.userData={a:i*.9+A(0,.5),r:A(.95,1.5),y:A(-.7,.8),w:A(.2,.45)};heart.add(m);return m;});
  }

  // ---------- grass: tufts that are always round you ----------
  // wide: the field's side (m), n: tufts, blades in each, tall, thick (m).
  function grass(wide,n,blades,tall,thick,from){
    const g=new THREE.InstancedBufferGeometry(),p=[],b=[],id=[];for(let i=0;i<blades;i++){const k=p.length/3,a=i/blades*2*PI+A(-.5,.5),r=A(.03,.17)*(tall/.4),y=A(.62,1),l=A(.12,.5);for(const [s,h] of [[-1,0],[1,0],[-.72,.5],[.72,.5],[0,1]]){p.push(s,h,0);b.push(a,r,y,l);}id.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('blade',new THREE.Float32BufferAttribute(b,4));g.setIndex(id);const q=new Float32Array(n*4);for(let i=0;i<n;i++)q.set([rnd()*wide,rnd()*wide,rnd(),rnd()],i*4);g.setAttribute('tuft',new THREE.InstancedBufferAttribute(q,4));g.instanceCount=n;
    return still(new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:windBend.glsl+GREEN+`attribute vec4 blade,tuft;varying vec3 c,p;void main(){
      vec2 q=mod(tuft.xy-cameraPosition.xz+${wide/2}.,${wide}.)-${wide/2}.,m=q+cameraPosition.xz;float r=length(q),h=position.y;vec4 s=spot(m);
      float big=(.72+.5*tuft.z)*blade.z*(1.-smoothstep(${(wide*.36).toFixed(1)},${(wide*.5).toFixed(1)},r))*(1.-s.g)*smoothstep(${from.toFixed(1)},${(from*1.5+.01).toFixed(1)},r)*(.55+.9*tex2(m));
      float a=blade.x+tuft.w*6.28;vec2 o=vec2(sin(a),cos(a)),e=vec2(o.y,-o.x);
      // Its own lean, a breeze that goes over the plain in waves, and the wall's wind.
      float w=textureLod(tiles,m*.021-t*vec2(.035,.02),0.).r;vec2 k=o*blade.w+vec2(.75,.45)*(w-.38)*1.1,f=windLean(m,tuft.w*6.28)+tread(m);float hard=min(1.,length(f));k=k*(1.-.6*hard)+f+hard*.16*vec2(sin(t*19.+tuft.z*40.+m.x),cos(t*17.+tuft.w*50.+m.y));
      float l=length(k),low=1./sqrt(1.+l*l*.9);float tall=${tall.toFixed(2)}*big;
      vec2 v=o*blade.y+k*h*h*tall*low;float wide=${thick.toFixed(4)}*(1.+r*${(.055).toFixed(3)});
      p=vec3(m.x+v.x+e.x*position.x*wide,ground(m)+h*tall*low-.02,m.y+v.y+e.y*position.x*wide);
      vec3 g=green(m)*mix(vec3(.80,.84,.72),vec3(1.22,1.16,1.02),tuft.z)*1.12;float day=s.r*clouds(m),top=.34+.74*h;
      // (The far ones are the ground's own colour, or they flicker.)
      top=mix(top,.86,smoothstep(8.,${(wide*.5).toFixed(1)},r)*.7);
      c=g*(WARM*(.50+.42*h+.12*dot(o,sun.xz))*day+BLUE*(.55+.45*s.a))*top+g*flash(p,vec3(0.,1.,0.));
      // Pale undersides where the wind lays it flat; here and there a flower.
      c+=life*vec3(.55,.055,.015)*vein(m).y*(.4+.6*h);c=mix(c,vec3(.74,.76,.50)*(WARM*.62*day+BLUE*.6),hard*h*.42*step(.35,fract(tuft.w*7.)));
      if(tuft.w>.982&&h>.9&&blade.z>.86)c=(tuft.z<.45?vec3(1.,.96,.88):tuft.z<.75?vec3(1.,.80,.22):vec3(.72,.55,.92))*(WARM*.8*day+BLUE*.6);
      ${NIGHT?'if(night>0.)c+=g*EMBER*(.35+.65*h)+nightSheen(m,h)*day*(.55+.45*tuft.z);':''/* NIGHT */}
      c=haze(c,p);gl_Position=deep(projectionMatrix*viewMatrix*vec4(p,1.));}`.replace('tex2(m)','textureLod(tiles,m*.11,0.).r'),fragmentShader:'varying vec3 c,p;void main(){gl_FragColor=vec4(c,1.);}'})));
  }
  grass(20,17000,6,.40,.0085,0);grass(64,20000,5,.46,.021,6);

  if(NIGHT)NIGHT.build(scene,shader,N);// NIGHT
  // ---------- each picture ----------
  let clock=0,turn=0;
  level.plain={life:h?1:0,U,kit:{shader,STONE,shape,grad,still,lit,rnd,A},view(camera,dt){
    if(NIGHT)NIGHT.view(camera,dt);// NIGHT
    const life=level.plain.life;clock+=dt*(.25+.75*life);turn+=dt*life;U.life.value=life;const b=(clock/2.4)%1;U.pulse.value=life*(Math.exp(-b*5)+.6*Math.exp(-(((b-.22)%1+1)%1)*7))*min(1,b*14);
    if(!h)return;rings[0].rotation.set(1.2+.1*sin(turn*.7),turn*.55,.3);rings[1].rotation.set(.5,-turn*.36,1.1+.12*sin(turn*.5));
    for(const m of bits){const q=m.userData,a=q.a+turn*q.w;m.position.set(q.r*sin(a),q.y*(.55+.45*life)+.09*sin(turn+q.a*3),q.r*cos(a));m.rotation.set(turn*q.w,q.a+turn*.3,0);}
  }};
  level.sceneStats={stones:L.STONES.length,foot:L.footField?L.footField.V.length:0};
}
