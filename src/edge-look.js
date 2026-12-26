'use strict';
// WHAT ONE SEES IN THE ROOM OF BORDERS (edge-leg.js), late in the day: his leg, high over the clouds; the sun stands low behind his right side, so the front, where one begins, lies in the shade, and the hole glows in it.
// buildEdgeScene: light (one shadow map, drawn once: nothing here moves), the rock, the sky, the clouds, the land. His armour: edge-iron.js, what grows: edge-grow.js, the storm: edge-art.js. Browser only.
function buildEdgeScene(scene,shared,renderer,level){
  const V=THREE.Vector3,L=edgeLeg,{rock,noise,armour}=level,{min,max,abs,sin,cos,hypot,atan2,sqrt,PI,floor,exp}=Math,{deg,M,ease,PLATES,T,HOLE}=L;
  let seed=88172;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  // SUN: where it stands; LAND: how deep below the ground lies; DECK: the clouds' tops.
  const EL=21*deg,AZ=128*deg,SUN=new V(sin(AZ)*cos(EL),sin(EL),-cos(AZ)*cos(EL)),LAND=-1500,DECK=-52;
  const inn=L.on(HOLE.f,HOLE.y,-4.6),front=L.on(HOLE.f,HOLE.y,.55),FIRE=[new V(inn.x,HOLE.y+1.5,inn.z),new V(front.x,HOLE.y+1.5,front.z)];
  // (The level's own light for what others put in: the parachute, chips.)
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:[],lights:[[FIRE[1].x,FIRE[1].y,FIRE[1].z,1.1,.62,.24,7]],fog:new V(.66,.62,.62),fogDensity:.0012,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),
    bounce:[.62,.55,.48],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:level.rand});
  // (Its own blocks: none here.)
  for(const m of [...scene.children])if(m.geometry&&m.geometry.attributes.props)scene.remove(m);
  // ---------- the sun's shadow map: once ----------
  const SIZE=4096,HALF=[25,48],sunM=new THREE.Matrix4(),cam=new THREE.OrthographicCamera(-HALF[0],HALF[0],HALF[1],-HALF[1],1,140),mid=new V(0,27,0);
  cam.position.copy(mid).addScaledVector(SUN,70);cam.lookAt(mid);cam.updateMatrixWorld();sunM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
  const depth=new THREE.DepthTexture(SIZE,SIZE,THREE.UnsignedIntType);depth.minFilter=depth.magFilter=THREE.NearestFilter;const target=new THREE.WebGLRenderTarget(SIZE,SIZE,{depthTexture:depth,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  Object.assign(U,{sun:{value:SUN},sunM:{value:sunM},shade:{value:depth},fire:{value:FIRE},flame:{value:1},murk:{value:0}});
  const light=`uniform vec3 sun,fire[2];uniform mat4 sunM;uniform highp sampler2D shade;uniform float flame,murk;
    float sunny(vec3 p,vec3 N){
      vec3 q=(sunM*vec4(p+N*.07+sun*.05,1.)).xyz*.5+.5;if(q.x<.001||q.y<.001||q.x>.999||q.y>.999)return 1.;
      vec2 s=q.xy*${SIZE}.-.5,f=fract(s);ivec2 i=ivec2(floor(s));float z=q.z-.0004,r=0.;
      for(int y=-1;y<3;y++)for(int x=-1;x<3;x++){float w=(x<0?1.-f.x:x>1?f.x:1.)*(y<0?1.-f.y:y>1?f.y:1.);r+=w*step(z,texelFetch(shade,i+ivec2(x,y),0).r);}
      return r/9.;
    }
    // The sky the way d, without its clouds.
    vec3 heaven(vec3 d){float h=max(0.,d.y),s=max(0.,dot(d,sun));vec3 c=mix(vec3(.88,.74,.60),vec3(.42,.56,.74),1.-exp(-h*5.));c=mix(c,vec3(.16,.31,.57),smoothstep(.12,.95,h));
      return c+vec3(.34,.19,.06)*pow(s,6.)*(1.-.6*h)+vec3(.9,.7,.4)*pow(s,60.)*.32;}
    // Far things fade into the air; what lies deep, into the clouds.
    // murk: how much dust hangs round you: in the storm the world goes grey.
    const vec3 GREY=vec3(.56,.53,.49);
    vec3 air(vec3 c,vec3 p){vec3 d=p-cameraPosition;float l=length(d);c=mix(c,vec3(.70,.66,.64),1.-exp(-l*.0011));c=mix(c,vec3(.66,.63,.64),smoothstep(-8.,-30.,p.y));return mix(c,GREY,murk*(1.-exp(-l*.075)));}
    // The fire in the hole: deep inside, and what of it comes out.
    vec3 glows(vec3 p,vec3 N,float in_){vec3 d=fire[0]-p,e=fire[1]-p;float a=length(d),b=length(e);
      return vec3(1.9,.92,.30)*flame*(in_*pow(max(0.,1.-a/7.),1.6)*(.25+.75*max(0.,dot(N,d/a)))*1.5+pow(max(0.,1.-b/7.5),2.)*(.12+.88*max(0.,dot(N,e/b)))*.95);}
    vec3 lights(vec3 p,vec3 N,float open,float in_){
      vec3 l=mix(vec3(.66,.58,.54),vec3(.70,.76,.88),N.y*.5+.5)*(.20+.80*open)*(1.-.93*in_);
      return l+vec3(1.24,.96,.70)*max(0.,dot(N,sun))*sunny(p,N)*(1.-in_)+glows(p,N,in_);}
    // What is too bright is held back.
    vec3 soft(vec3 c){float m=max(c.r,max(c.g,c.b))-.55;return m>0.?c*(.55+m/(1.+1.3*m))/(.55+m):c;}
  `;
  // How much sky a place sees: 0..1.
  const F=level.F;function open(x,y,z,d,far){let q=.14;while(q<far){const e=F(x+d[0]*q,y+d[1]*q,z+d[2]*q);if(e<.015)return q/far;q+=max(.14,e*.9);}return 1;}
  const SIDES=[[.95,.3,0],[-.95,.3,0],[0,1,0],[0,-1,0],[0,.3,.95],[0,.3,-.95]];
  function skies(x,y,z,n,far=2.8){let a=0,w=0;for(const d of SIDES){const k=max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2])+.06;a+=k*open(x+n[0]*.07,y+n[1]*.07,z+n[2]*.07,d,far);w+=k;}return min(1,a/w*1.05);}
  const S0=SUN.toArray(),shade=(x,y,z,n)=>[skies(x,y,z,n),.4,open(x+n[0]*.12,y+n[1]*.12,z+n[2]*.12,S0,24)>=1?1:0];
  level.look={U,common,lightsGLSL,shade,daylight:`uniform vec3 sun;vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.40,.35,.31),vec3(.46,.53,.63),N.y*.5+.5)*mix(.4,1.,s.x)+lamps(p,N)+vec3(1.5,1.,.56)*s.z*max(0.,dot(N,sun));}`,
    light,skies,SUN,rand,A,FIRE,casts:[]};
  const K=level.look;

  // ---------- his rock ----------
  // sh: how much sky, how far from the crack round its boulder (0..1), how deep in the hole; more: how worn (the way), how much the storm blows there, which way (along: -1..1).
  const stone=new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 sh,more;varying vec3 p,nrm,s,m;void main(){p=position;nrm=normal;s=sh;m=more;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+light+`uniform sampler2D colorMap,rockNormal;varying vec3 p,nrm,s,m;
      vec3 bumps(vec3 v,vec3 w){vec2 a=texture2D(rockNormal,v.zy).xy-.5,b=texture2D(rockNormal,v.xz).xy-.5,c=texture2D(rockNormal,v.xy).xy-.5;return vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z;}
      vec3 tri(vec3 v,vec3 w){return texture2D(colorMap,v.zy).rgb*w.x+texture2D(colorMap,v.xz).rgb*w.y+texture2D(colorMap,v.xy).rgb*w.z;}
      vec4 trit(vec3 v,vec3 w){return tex(v.zy)*w.x+tex(v.xz)*w.y+tex(v.xy)*w.z;}
      void main(){
        vec3 N=normalize(nrm),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float far=length(cameraPosition-p),near=1.-smoothstep(14.,46.,far),close=1.-smoothstep(3.,11.,far);
        vec4 big=trit(p*.031,w),mid=trit(p*.13,w),fine=trit(p*.55+.3,w);float worn=m.x,gale=m.y;
        vec3 up=vec3(0.,1.,0.),X=normalize(cross(up,N)+vec3(1e-4,0.,0.)),B=cross(N,X);
        // Warm stone, paler and darker beds, the grain of a real rock. From afar the same rock again, four times as large: so it is one stone, near and far.
        float wide=smoothstep(7.,34.,far);
        float bed=p.y*.72+big.r*5.+.9*noiseless(p),layer=fract(bed),id=fract(sin(floor(bed)*12.98)*43758.5);
        vec3 a=mix(vec3(.47,.40,.315),vec3(.66,.565,.44),smoothstep(.25,.75,big.g*.55+mid.r*.4));a=mix(a,vec3(.52,.47,.41),.55*smoothstep(.45,.7,big.b*.5+mid.g*.4));a*=.88+.20*id;
        a*=.40+1.22*dot(tri(p*.31,w),vec3(.55));a*=mix(1.,.62+1.30*dot(tri(p*.083+.37,w),vec3(.55)),wide);a*=.80+.40*dot(tri(p*1.1+.3,w),vec3(.333));
        a*=1.-.20*(1.-smoothstep(0.,.08,min(layer,1.-layer)))*near*smoothstep(.36,.6,mid.r+fine.g*.4)*(1.-worn*.6);
        N=normalize(N+((X*(mid.r-.47)+B*(mid.a-.4))*1.25+(X*(fine.g-.32)+B*(fine.r-.47))*.75*near)*(1.-.45*worn));
        if(close>0.){vec4 g=trit(p*1.05+.6,w);a*=1.+close*.42*(dot(tri(p*2.1+.1,w),vec3(3.))-1.);N=normalize(N+(X*(g.g-.32)+B*(g.r-.47))*.5*close+bumps(p*1.3+.4,w)*1.1*close*(1.-.5*worn));}
        N=normalize(N+(bumps(p*.36,w)*mix(1.3,2.1,near)+bumps(p*.083+.37,w)*2.0*wide)*(1.-.55*worn*(1.-wide)));
        float crack=1.-smoothstep(0.,.07,trit(p*.16+.2,w).b),thin=1.-smoothstep(0.,.05,trit(p*.47+.7,w).b);a*=1.-(.46*crack+.26*thin*near)*(1.-.5*worn);
        // The crack round each boulder, damp and dark.
        float e=s.y+(mid.g-.32)*.5+(fine.r-.47)*.12,some=smoothstep(.30,.52,mid.r*.6+big.g*.4),joint=1.-smoothstep(.0,.09,e);a*=1.-.55*joint*some;
        // Lichen and moss, where it is damp and faces up; not where many hands have been, not in the storm.
        float moss=(.30+.70*smoothstep(.34,.58,fine.g*.6+mid.a*.5))*smoothstep(.56,.80,mid.g*.35+fine.a*.38+max(0.,nrm.y)*.55+big.a*.16)*(1.-worn)*(1.-gale);a=mix(a*1.98,vec3(.26,.31,.11)*(.55+.9*fine.r),moss*.70);
        float spot=smoothstep(.60,.68,trit(p*.33+.15,w).r+(fine.r-.47)*.3);a=mix(a,mix(vec3(.50,.47,.33),vec3(.55,.36,.16),step(.6,big.a+.2*mid.r)),spot*.34*near*(1.-worn*.7)*(1.-gale));
        // The way: rubbed pale and smooth.
        a=mix(a,a*1.10+vec3(.085,.08,.065),worn*(.55+.45*smoothstep(.35,.6,mid.r)));
        // Where the storm blows the stone is scoured grey, fluted the way of the wind; and dust races along it, sheet after sheet, low over the rock: one sees that from everywhere.
        // (Metres round him; it closes at his left side, where it never blows.)
        float dusty=0.;
        if(gale>.01){
          float q=(p.z<0.?atan(p.x,-p.z):atan(-p.x,p.z)+3.14159265)*13.,y=p.y+1.1*sin(q*.17+big.r*7.)+big.g*7.+mid.r*.8,flute=tex(vec2(q*.03,y*.30)).r*mix(.6,.85,wide)+tex(vec2(q*.09+.4,y*1.3)).g*mix(.4,.12,wide),k=smoothstep(.36,.62,flute);
          a=mix(a,vec3(dot(a,vec3(.36,.36,.28)))*vec3(.95,.97,1.)*(.84+.42*k),gale*.72);N=normalize(N+B*(flute-.45)*1.1*gale*mix(.45,1.,near));
          float g[2];for(int i=0;i<2;i++){float d=i==0?1.:-1.,r=q*d;float bow=.35*sin(r*.33-t*3.1)+.18*sin(r*.9-t*6.3)+big.g*4.;
            g[i]=tex(vec2(r*.026-t*.30,(p.y+bow)*.21+.5*float(i))).r*.50+tex(vec2(r*.061-t*.78,(p.y+bow*1.4)*.62)).g*.34+tex(vec2(r*.17-t*2.3,p.y*1.7)).r*.22+(close>0.?(tex(vec2(r*.42-t*5.4,(p.y+bow*.3)*4.6)).g-.36)*.55*close:0.)
              +.42*(tex(vec2(r*.0135-t*.12,p.y*.043+.3*float(i))).a-.42);}
          dusty=smoothstep(.41,.60,mix(g[1],g[0],smoothstep(-.35,.35,m.z)))*gale;
        }
        vec3 l=lights(p,N,max(0.,s.x),s.z);
        // (The dust takes some of the sun.)
        l*=1.-.22*gale;
        // (Light from no side shows no form: a little more of it comes from over your left shoulder.)
        vec3 key=normalize(normalize(nrm)*.7-X*.55+B*.7);l*=1.+(dot(N,key)-dot(normalize(nrm),key))*1.15*near;
        vec3 c=a*l;if(dusty>0.){vec3 o=lights(p,normalize(nrm),max(.35,s.x),s.z)*vec3(.80,.73,.62);c=mix(c,o,dusty*.80);}
        gl_FragColor=vec4(air(soft(c),p),1.);
      }`.replace('.9*noiseless(p)','tex(p.xz*.021+p.y*.004).g*3.')});
  function geometry(o,idx){const g=new THREE.BufferGeometry();for(const [k,a,n] of o)g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));if(idx)g.setIndex(idx);return g;}
  const put=(g,m,casts=true)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;scene.add(o);if(casts)K.casts.push([g,o]);return o;};K.put=put;K.geometry=geometry;
  // How worn a place is: by its distance to the middle of the way.
  const line=edgeRules.climb({way:L.WAY.map(q=>[q[0],q[1],.55]),metres:M}),C=level.borders;
  function tells(f,y,x,z){const d=line.beyond(f,y)+.9*noise(x*.6,y*.6,z*.6),s=C.sense(f,y);return [1-ease(0,1.7,d),ease(-1.2,3.2,s+1.1*noise(x*.35,y*.4,z*.35)),C.storm(f,y).u];}
  {
    const own=level.skin.at,m=caveMesh(level.skin,own),N=[],S=[],W=[],P=m.pos;
    for(let i=0;i<P.length;i+=3){
      const x=P[i],y=P[i+1],z=P[i+2],e=.12;let n=[own(x+e,y,z)-own(x-e,y,z),own(x,y+e,z)-own(x,y-e,z),own(x,y,z+e)-own(x,y,z-e)];const l=hypot(...n)||1;n=n.map(v=>v/l);
      const f=atan2(x,-z)/deg,a=armour(f,y),col=L.column(x,y,z),b=level.boulder(f,y,x,z).edge,under=a.d<-.12&&col<T.scales+.1,h=abs(((f-HOLE.f+540)%360)-180)*deg*hypot(x,z)<3&&abs(y-HOLE.y-1)<3?ease(.15,1.6,-col):0;
      N.push(...n);S.push(under?.03:skies(x,y,z,n)*(a.d<1.1&&col<1.6?.05+.95*ease(-.25,.85,a.d):1),n[1]>.75||a.d<.6?1:max(0,min(1,b/1.2)),h);W.push(...(under?[0,0,0]:tells(f,y,x,z)));
    }
    put(geometry([['position',P,3],['normal',N,3],['sh',S,3],['more',W,3]],m.idx),stone);level.sceneStats={corners:P.length/3,triangles:m.idx.length/3};
  }
  // The rest of the leg, only to look at: down into the clouds, up to the knee.
  for(const [y0,y1,step] of [[-90,-11.6,1.4],[61.4,150,1.1]]){
    const N=132,rows=Math.ceil((y1-y0)/step),pos=[],S=[],W=[],idx=[],down=y1<0;
    for(let j=0;j<=rows;j++)for(let i=0;i<=N;i++){const y=y0+(y1-y0)*j/rows,f=i/N*360,k=down?ease(-12,-80,y)*3:ease(63,96,y)*4.6-ease(104,150,y)*3+ease(58,64,y)*.2,o=L.on(f,min(61,max(-12,y)),0),r=down?.24:level.relief(o.x,y,o.z)*ease(61,66,y)*1.7+.3;pos.push(o.x+o.nx*(k+r),y,o.z+o.nz*(k+r));S.push(.85,1,0);W.push(0,0,0);}
    for(let j=0;j<rows;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1);}
    const g=geometry([['position',pos,3],['sh',S,3],['more',W,3]],idx);g.computeVertexNormals();
    // (No seam where it closes.)
    const n=g.attributes.normal;for(let j=0;j<=rows;j++){const a=j*(N+1),b=a+N,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=hypot(x,y,z);n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);}
    put(g,stone);
  }
  if(typeof edgeIron!=='undefined')edgeIron(scene,level);
  if(typeof edgeGrow!=='undefined')level.grows=edgeGrow(scene,level);

  // ---------- the sky, the clouds under you, the land ----------
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 d;void main(){d=position;vec4 q=projectionMatrix*viewMatrix*vec4(position*900.+cameraPosition,1.);gl_Position=q.xyww;}`,
    fragmentShader:common+light+`varying vec3 d;const float TOP=${DECK.toFixed(1)}+6.,DEEP=${DECK.toFixed(1)}-52.;
      float hills(vec2 q){float a=tex(q*.00047+t*.0001).r,b=tex(q*.0019+vec2(.3,.1)+t*.00015).r,c=tex(q*.0066+.6).r,d=tex(q*.021+.1).r,e=tex(q*.06).r;float k=a*.46+b*.32+c*.15+d*.06+e*.025;k=clamp((k-.415)*4.6,0.,1.);return mix(DEEP,TOP,k*(2.-k)*.86+.14*k*c*1.8);}
      void main(){
        vec3 D=normalize(d),c;
        if(D.y>-.0025){
          c=heaven(D);
          // Thin high clouds, lit from below; towers of cloud along the horizon.
          vec2 q=D.xz/(D.y+.12);float h=tex(q*.028+t*.0003).r*.5+tex(q*.075+.2).g*.3+tex(q*.2).a*.2,s=max(0.,dot(D,sun));
          c=mix(c,vec3(.86,.72,.62)+vec3(.25,.12,.02)*s,smoothstep(.47,.68,h)*smoothstep(.03,.22,D.y)*.6);
          float a=atan(D.z,D.x),k=tex(vec2(a*.55,.31)).r*.62+tex(vec2(a*1.9,.7)).r*.25+tex(vec2(a*5.,D.y*3.)).r*.13,e=smoothstep(.0,.028,(k-.36)*.42-D.y);
          float lit=.5+.5*dot(normalize(vec3(D.x,0.,D.z)),normalize(vec3(sun.x,0.,sun.z)));c=mix(c,mix(vec3(.60,.60,.68),vec3(1.,.86,.68),.25+.55*(1.-lit)+smoothstep(.0,.12,D.y)*.3+.5*(k-.45)),e*.72);
        }else{
          float H=cameraPosition.y,l=(H-(${LAND.toFixed(1)}))/-D.y;vec2 q=cameraPosition.xz+D.xz*l;
          // The land: fields, woods, a river that shines.
          vec4 a=tex(q*.00021),b=tex(q*.0011+.4);c=mix(vec3(.40,.42,.22),vec3(.58,.50,.28),smoothstep(.3,.7,a.g+.3*(b.r-.5)));c=mix(c,vec3(.17,.26,.15),smoothstep(.5,.58,a.r*.7+b.g*.3));c*=.8+.4*b.a;
          float r=abs(q.x*.7+q.y*.3+900.*sin(q.y*.0011)+260.*sin(q.y*.0037+1.)-1400.);c=mix(c,vec3(.95,.80,.60),(1.-smoothstep(38.,60.,r))*.8);
          c=mix(c*vec3(1.05,.92,.80),vec3(.60,.62,.70),1.-exp(-l*.00016));
          // The clouds: a sea of them, high and low, with holes. Followed along the way of the eye to where it meets them; a bright side to the sun, a blue one away from it.
          float o=0.,m=max(0.,(H-(TOP))/-D.y),n=0.,far=m;vec3 w=vec3(0.);
          for(int i=0;i<34;i++){
            vec2 e=cameraPosition.xz+D.xz*m;float y=H+D.y*m;n=hills(e);float gap=y-n;if(y<DEEP)break;
            if(gap<.4+m*.0006){o=1.;break;}m+=max(1.5+m*.004,gap*(.50+.9*-D.y));
          }
          if(o>0.){
            vec2 e=cameraPosition.xz+D.xz*m,to=normalize(sun.xz),ac=vec2(-to.y,to.x);float r=5.+m*.012,a0=hills(e+to*r),a1=hills(e-to*r),b0=hills(e+ac*r),b1=hills(e-ac*r);vec3 G=normalize(vec3(a1-a0,2.*r,b1-b0));
            float day=clamp(.36+G.x*-1.0*0.+dot(G,vec3(1.,0.,0.))*-.95+G.y*.30,0.,1.),high=clamp((n-(DEEP))/((TOP)-(DEEP)),0.,1.);
            day=clamp(.30+(a1-a0)/(2.*r)*-.9+.45*high,0.,1.);
            vec3 u=mix(vec3(.50,.53,.65),vec3(1.06,.90,.73),smoothstep(.05,.95,day));u*=.80+.28*high;u+=vec3(.20,.13,.06)*pow(max(0.,dot(D,sun)),4.);
            w=mix(u,vec3(.84,.74,.68),1.-exp(-m*.00050));o=smoothstep(DEEP,DEEP+9.,n);w*=o;
          }
          c=mix(c,vec3(.83,.71,.60),smoothstep(.10,0.,-D.y)*.9*(1.-o));c=w+c*(1.-o);c=mix(c,vec3(.86,.735,.605),exp(D.y*46.));
        }
        gl_FragColor=vec4(mix(c,GREY*(.92+.25*max(0.,dot(D,sun))),murk*.80),1.);
      }`}));
  sky.frustumCulled=false;sky.renderOrder=1;scene.add(sky);
  // Clouds that lie round his leg, far below your feet, and drift by.
  {const list=[];for(let i=0;i<26;i++){const a=i/26*2*PI+A(-.1,.1),r=A(15,46),y=A(-34,-15.5),w=A(6,13);for(let j=0;j<8;j++){const b=rand()*6.283,q=sqrt(rand());list.push([sin(a)*r+cos(b)*q*w,y+A(-.12,.2)*w*(1-q),-cos(a)*r+sin(b)*q*w,w*A(.42,.8)*(1-.35*q),rand(),A(.3,1)]);}}
    const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),n=list.length;g.index=q.index;g.setAttribute('position',q.attributes.position);const a=new Float32Array(n*4),b=new Float32Array(n*2);list.forEach((l,i)=>{a.set(l.slice(0,4),i*4);b.set(l.slice(4),i*2);});g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.setAttribute('dice',new THREE.InstancedBufferAttribute(b,2));g.instanceCount=n;
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`uniform float t;attribute vec4 at;attribute vec2 dice;varying vec2 u;varying float k,s,h;void main(){vec3 c=at.xyz;float a=t*.006*dice.y;c.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*c.xz;vec4 v=viewMatrix*vec4(c,1.);u=position.xy;s=dice.x;k=smoothstep(6.,20.,-v.z);v.xy+=u*at.w*1.4;h=c.y;gl_Position=projectionMatrix*v;}`,
      fragmentShader:common+light+`varying vec2 u;varying float k,s,h;void main(){float r=length(u),n=tex(u*.15+s*7.+t*.002).r*.62+tex(u*.41+s*3.).g*.38,a=(1.-smoothstep(.2,1.,r+(.5-n)*1.3))*k*.5;if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.55,.55,.64),vec3(.98,.86,.73),clamp(.5+u.y*.4+(n-.5)*.7+smoothstep(-36.,-14.,h)*.15,0.,1.)),a*(1.-.85*murk));}`}));
    o.frustumCulled=false;o.renderOrder=3;scene.add(o);}
  // The glow before the hole, that one sees from below; it is never quite still.
  {const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),o=L.on(HOLE.f,HOLE.y,.9),far=L.on(HOLE.f,HOLE.y,2.7),list=[[o.x,HOLE.y+1.4,o.z,2.7,.50],[o.x,HOLE.y+2.7,o.z,4.6,.26],[far.x,HOLE.y+1.5,far.z,4.2,.62]];g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('at',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l=>l.slice(0,4))),4));g.setAttribute('k',new THREE.InstancedBufferAttribute(new Float32Array(list.map(l=>l[4])),1));g.instanceCount=list.length;
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec4 at;attribute float k;varying vec2 u;varying float a;void main(){vec4 v=viewMatrix*vec4(at.xyz,1.);u=position.xy;a=k*smoothstep(2.,7.,-v.z);v.xy+=u*at.w;v.z+=1.2;gl_Position=projectionMatrix*v;}`,
      fragmentShader:`uniform float flame;varying vec2 u;varying float a;void main(){float r=max(0.,1.-length(u));gl_FragColor=vec4(vec3(1.,.52,.17)*r*r*a*flame,1.);}`}));m.frustumCulled=false;m.renderOrder=4;scene.add(m);}

  // ---------- once: what lies in whose shadow ----------
  {const s=new THREE.Scene(),flat=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
    for(const [g,o,m] of K.casts){const q=new THREE.Mesh(g,m||flat);q.frustumCulled=false;s.add(q);}
    renderer.setRenderTarget(target);renderer.clear();renderer.render(s,cam);renderer.setRenderTarget(null);}
}
