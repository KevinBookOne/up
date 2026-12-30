'use strict';
// WHAT YOU SEE OF THE WALKING GIANT (giant-leg.js, giant-room.js): the leg you climb, his other leg, the clouds, the plain 150 m below, and all
// that shows how he moves: what grows on him (giant-grow.js), falls of water, drops, dust, leaves, loose stones, birds, the shadow of his arm, cloud shadows that run over the rock. All of it is told in his leg's frame: the world
// goes the other way (O: how far he has come). buildGiantScene: once; level.outside: {step(dt, his motion), view(camera, motion), crumble(at, n, how), lands(k)}: from then on. Browser only.
function buildGiantScene(scene,shared,level){
  const V=THREE.Vector3,L=giantLeg,{rock,normal,noise}=level,{min,max,abs,sin,cos,hypot,PI,floor,exp,sqrt,atan2,tanh,pow}=Math,GROUND=-150,OTHER=-47;
  let seed=9241;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rand();
  const SUN=new V(.5,.6,-.62).normalize(),HAZE=new V(.50,.60,.68);
  // (The level's own light for what others put in: bombs, sticks, jars.)
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:HAZE,fogDensity:.0016,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),
    bounce:[.62,.62,.54],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:level.rand});
  // O: how far he has come; V: how fast; arm: z of the arm between you and the sun, how low it hangs; foot, foot2: where his feet are on the plain; dust: s since one landed, how hard.
  Object.assign(U,{O:{value:new V()},sun:{value:SUN},boom:{value:new THREE.Vector4()},arm:{value:new THREE.Vector2(-60,40)},foot:{value:new V()},foot2:{value:new V(OTHER,0,0)},dust:{value:new THREE.Vector4(0,0,99,0)}});
  const world=`uniform vec3 O,sun;
    // The clouds' shadows at a place of the world: large ones on the plain, ragged edges close by.
    float cloudy(vec3 w,float near){vec2 q=w.xz-sun.xz/sun.y*w.y;float a=tex(q*.0021+t*.0006).r*.7+tex(q*.0075+.3).g*.3,b=tex(q*.0135+.17).r*.62+tex(q*.041).g*.38;return mix(smoothstep(.36,.45,a),smoothstep(.345,.43,b),near);}
    vec3 air(vec3 c,float d){return mix(c,vec3(${HAZE.toArray()}),1.-exp(-d*.0021));}`;
  const daylight=`uniform vec4 boom;uniform vec3 sun;
    vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.27,.26,.23),vec3(.44,.52,.60),N.y*.5+.5)*mix(.4,1.,s.x)+lamps(p,N)+vec3(1.2,1.04,.78)*s.z*max(0.,dot(N,sun))+vec3(3.,1.7,.7)*boom.w*max(0.,1.-length(boom.xyz-p)/16.);}`;

  // ---------- light at a place of the leg ----------
  function open(x,y,z,d,far){let q=.12;while(q<far){const e=rock(x+d[0]*q,y+d[1]*q,z+d[2]*q);if(e<.01)return q/far;q+=max(.12,e*.9);if(y+d[1]*q>56/* LIFT (46) */||hypot(x+d[0]*q,z+d[2]*q)>12.6)return 1;}return 1;}
  const SIDES=[[1,.2,0],[-1,.2,0],[0,1,.1],[0,-1,.1],[.1,.1,1],[.1,.1,-1]],S0=SUN.toArray();
  function shade(x,y,z,n){let a=0,w=0;for(const d of SIDES){const k=max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2])+.1;a+=k*open(x+n[0]*.06,y+n[1]*.06,z+n[2]*.06,d,2.6);w+=k;}return [min(1,a/w*1.08),.4,open(x+n[0]*.12,y+n[1]*.12,z+n[2]*.12,S0,26)>=1?1:0];}
  level.look={U,common,lightsGLSL,daylight,shade,world/* STONE: its light and air, for a stone of the same rock (false-stone-look.js) */};

  // ---------- his stone ----------
  // slab: how far it is from the slab's edge (m), which one. size: how coarse its grain is (his far parts).
  const stone=(size=1)=>new THREE.ShaderMaterial({uniforms:{...U,shift:{value:new V()},lean:{value:0}},
    vertexShader:`uniform vec3 shift;uniform float lean;attribute vec3 sh;attribute vec2 slab;varying vec3 p,q,nrm,s;varying vec2 b;void main(){q=position;p=position+shift;p.x+=lean*smoothstep(-8.,-128.,p.y);nrm=normal;s=sh;b=slab;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+world+`
      uniform sampler2D colorMap;uniform vec2 arm;varying vec3 p,q,nrm,s;varying vec2 b;const float K=${(1/size).toFixed(4)};
      vec3 tri(vec3 v,vec3 w){return texture2D(colorMap,v.zy).rgb*w.x+texture2D(colorMap,v.xz).rgb*w.y+texture2D(colorMap,v.xy).rgb*w.z;}
      vec4 trit(vec3 v,vec3 w){return tex(v.zy)*w.x+tex(v.xz)*w.y+tex(v.xy)*w.z;}
      void main(){
        vec3 N=normalize(nrm),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;float far=length(cameraPosition-p),near=1.-smoothstep(12.*${size.toFixed(1)},40.*${size.toFixed(1)},far);
        vec3 v=q*K;vec4 big=trit(v*.043,w),mid=trit(v*.17,w),fine=trit(v*.62+.3,w);
        // Beds in the stone, tilted a little in each slab; warm and grey slabs; the scanned rock's grain.
        float bed=v.y*(.8+1.1*fract(b.y*7.3))+big.r*4.4+(b.y-.5)*5.+dot(v.xz,vec2(b.y-.5,fract(b.y*3.7)-.5))*1.1,layer=fract(bed);
        vec3 a=mix(vec3(.45,.415,.36),vec3(.61,.52,.40),smoothstep(.2,.8,big.g*.5+b.y*.6));a*=.84+.22*fract(sin(floor(bed)*12.98+b.y*7.)*43758.5);
        a*=.36+1.25*dot(tri(v*.36,w),vec3(.55));a*=.78+.44*dot(tri(v*1.2+.3,w),vec3(.333));
        a*=1.-.22*(1.-smoothstep(0.,.07,min(layer,1.-layer)))*near*smoothstep(.36,.6,mid.r+fine.g*.4);
        vec3 T=normalize(cross(vec3(0.,1.,.001),N)),B=cross(N,T);
        N=normalize(N+(T*(mid.r-.47)+B*(mid.a-.4))*1.3+(T*(fine.g-.32)+B*(fine.r-.47))*.8*near);
        // At arm's length: a little grain and relief, spots of lichen. (Smooth stone, as in the other rooms.)
        float close=1.-smoothstep(3.,11.,far);
        if(close>0.){vec4 g=trit(v*1.1+.6,w),h=trit(v*.8+.15,w);a*=1.+close*.16*(dot(tri(v*2.6+.1,w),vec3(3.))-1.);
          N=normalize(N+(T*(g.g-.32)+B*(g.r-.47))*.55*close);
          float spot=smoothstep(.63,.69,h.r+(g.r-.47)*.25);a=mix(a,mix(vec3(.25,.26,.18),vec3(.31,.26,.14),step(.62,b.y)),spot*.4*close);}
        float crack=1.-smoothstep(0.,.075,trit(v*.21+.2,w).b);a*=1.-.5*crack*near;
        // The joint round each slab.
        float e=b.x+(mid.g-.32)*.3,joint=1.-smoothstep(-.02,.13,e);a*=(1.-.62*joint)*(1.-.34*(1.-smoothstep(0.,.5,e)));
        // Moss on what faces up, along the joints, in the damp.
        float up=max(nrm.y,0.),moss=smoothstep(.5,.68,trit(v*.09,w).r*.52+fine.a*.36+up*.42+(1.-smoothstep(.0,.7,e))*.13-.03);
        a=mix(a*2.35,vec3(.25,.34,.11)*(.6+.8*trit(v*1.5,w).r),moss*.9);
        // (His arm swings against his leg, between it and the sun.)
        float gone=(26.-p.x)/sun.x,c=cloudy(p+O,near)*(1.-.82*(1.-smoothstep(3.6,5.4,abs(p.z+sun.z*gone-arm.x)))*smoothstep(-3.,1.,p.y+sun.y*gone-arm.y)*step(p.x,25.)),day=max(0.,dot(N,sun))*s.z*c;
        vec3 l=mix(vec3(1.0,.9,.68),vec3(.98,1.04,1.08),N.y*.5+.5)*mix(.5,1.,s.x)*(.7+.3*c)*(1.+close*(.75*dot(N,normalize(nrm*.7+vec3(-.25,.8,.3)))-.3))+vec3(1.6,1.32,.92)*day*(1.-.52*close);
        // (What the sun makes too bright is held back, or the near rock goes white.)
        vec3 q=a*l;float top=max(q.r,max(q.g,q.b))-.42;if(top>0.)q*=(.42+top/(1.+1.5*top))/(.42+top);
        gl_FragColor=vec4(air(q,far),1.);
      }`});
  const geometry=(pos,nrm,sh,slab,idx)=>{const g=new THREE.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['normal',nrm,3],['sh',sh,3],['slab',slab,2]])if(a)g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(idx);if(!nrm)g.computeVertexNormals();return g;};
  // The leg you climb.
  // (A bulge is a stone of its own: a joint where it comes out of the leg, paler than what it sits in.)
  const boulderAt=(x,y,z)=>{const r=hypot(x,z),o=L.column(x,z);if(o<.72)return null;for(const [i,q] of level.LIPS.entries()){if(q.cut||y>q.y+.4||y<q.y-3)continue;let a=atan2(x,-z)-q.a;a-=2*PI*Math.round(a/(2*PI));if(abs(r*sin(a))<q.w*1.25&&abs(a)<1)return [max(0,o-.7)*1.5+.06,.9+.12*(i%3)];}return null;};
  {const m=caveMesh(level.field,rock),N=[],S=[],B=[];
    for(let i=0;i<m.pos.length;i+=3){const x=m.pos[i],y=m.pos[i+1],z=m.pos[i+2],n=normal(x,y,z,.12),q=L.slab(atan2(x,-z),y,noise,y>level.WAY_UP+.4?5:0),b=boulderAt(x,y,z);N.push(...n);S.push(...shade(x,y,z,n));B.push(b?b[0]:n[1]>.6?1.2:q.edge,b?b[1]:q.id);}
    const o=new THREE.Mesh(geometry(m.pos,N,S,B,m.idx),stone());o.frustumCulled=false;scene.add(o);level.sceneStats={corners:m.pos.length/3,triangles:m.idx.length/3};}
  // The rest of him, only to look at: a leg from y0 to y1, w(y) times as thick; boulders for his feet and hips.
  function tube(y0,y1,w,seed,dx=0,less=()=>0/* LIFT */){
    const M=120,rows=Math.ceil((y1-y0)/1.1),pos=[],S=[],B=[],idx=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=M;i++){const y=y0+(y1-y0)*j/rows,f=i/M*2*PI-PI,k=w(y),r=L.radius(f,k)+L.out(f,y*.6,noise,seed)*k*2.6+.5*noise(sin(f)*2+seed,y*.12,cos(f)*2)-less(y),q=L.slab(f,y*.6,noise,seed);pos.push(dx+sin(f)*r,y,-cos(f)*r);S.push(.8,.4,1);B.push(q.edge*k*1.3,q.id);}
    for(let j=0;j<rows;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i,b=a+M+1;idx.push(a,a+1,b,a+1,b+1,b);}
    return geometry(pos,null,S,B,idx);
  }
  function boulder(c,h,seed,corner=3){
    const g=new THREE.IcosahedronGeometry(1,24),P=g.attributes.position,pos=[],S=[],B=[],idx=[],v=new V();
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const r=pow(pow(abs(v.x),corner)+pow(abs(v.y),corner)+pow(abs(v.z),corner),-1/corner),x=v.x*r*h[0],y=v.y*r*h[1],z=v.z*r*h[2],n=noise(x*.11+seed,y*.11,z*.11),m=1+.09*n+.03*noise(x*.4,y*.4+seed,z*.4);
      pos.push(c[0]+x*m,max(GROUND+.2,c[1]+y*m),c[2]+z*m);S.push(.8,.4,1);B.push(abs(n)*5,.5+.5*noise(x*.05,seed,z*.05));idx.push(i);}
    return geometry(pos,null,S,B,idx);
  }
  // Knee, calf, ankle: how thick below the part you climb; the thigh over it.
  const below=y=>1.06+.62*L.ease(max(0,min(1,(-3-y)/42)))-.34*L.ease(max(0,min(1,(-60-y)/55)))+.35*L.ease(max(0,min(1,(-118-y)/30))),above=y=>.66+.95*L.ease(max(0,min(1,(y-46)/46)));
  const foot=x=>[boulder([x,GROUND+9,-9],[13.5,13,22],3,2.8),...[-1,-.5,0,.5,1].map((k,i)=>boulder([x+k*21.5,GROUND+4.6,-33-2.6*(2-abs(i-2))+1.6*i*(x<-1?1:1)],[5,6.4-.5*abs(i-1),8.5],11+i,2.9))];
  const mine=stone(1.7),his=stone(1.7),parts=(list,mat)=>list.map(g=>{const o=new THREE.Mesh(g,mat);o.frustumCulled=false;scene.add(o);return o;});
  parts([tube(GROUND+6,-3.2,below,0),tube(55.6,124,above,5,0,level.setBack)/* LIFT: over the collar (45.6), set back as the rock below it */,...foot(0)],mine);
  const other=parts([tube(GROUND+6,46,y=>y<0?below(y):1.06-.36*L.ease(max(0,min(1,(y-34)/8))),21,OTHER),tube(44,124,above,27,OTHER),...foot(OTHER)],his),hips=parts([boulder([OTHER/2,142,2],[47,27,24],40,3.2)],stone(3));

  // ---------- the sky, the plain ----------
  const RIVER='(62.+44.*sin(z*.0107)+17.*sin(z*.031+1.))';
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,
    vertexShader:`varying vec3 d;void main(){d=position;vec4 q=projectionMatrix*viewMatrix*vec4(position*900.+cameraPosition,1.);gl_Position=q.xyww;}`,
    fragmentShader:common+world+`varying vec3 d;uniform vec3 foot,foot2;uniform vec4 dust;
      float river(float z){return ${RIVER};}
      // A leg's shadow on the plain: a long strip away from the sun, softer the farther; and his foot's.
      float under(vec2 q,vec3 f){vec2 s=-normalize(sun.xz),r=q-f.xz-s*f.y*length(sun.xz)/sun.y;float a=dot(r,s),b=abs(dot(r,vec2(-s.y,s.x))),soft=2.+a*.02+f.y*.12;
        float leg=(1.-smoothstep(14.-soft,14.+soft,b))*smoothstep(-6.,2.,a)*(1.-smoothstep(190.,330.,a));vec2 o=(r+vec2(0.,12.))/vec2(27.,33.);return max(leg,1.-smoothstep(.8,1.05+f.y*.012,length(o)));}
      void main(){
        vec3 D=normalize(d),c;vec3 low=vec3(${HAZE.toArray()});
        if(D.y<-.0005){
          float l=(cameraPosition.y+O.y+${-GROUND}.)/-D.y;vec3 w=cameraPosition+O+D*l;vec2 q=w.xz;float fade=1./(1.+l*.0016);
          vec4 a=tex(q*.00125),b=tex(q*.0062+.4),e=tex(q*.031);
          float woods=smoothstep(.52,.57,a.r*.72+b.g*.28);
          c=mix(vec3(.30,.40,.13),vec3(.44,.47,.19),smoothstep(.3,.7,a.g));c=mix(c,vec3(.22,.34,.12),smoothstep(.5,.62,b.r)*.8);c*=.82+.36*e.r;
          c=mix(c,vec3(.075,.15,.06)*(.7+.9*tex(q*.06).r),woods*.9);
          // Slopes of low hills, lit from the side.
          float h1=tex(q*.0016+.1).r,h2=tex(q*.0016+.1+sun.xz*.012).r;c*=1.+clamp((h1-h2)*3.4,-.4,.45);
          float x=abs(q.x-river(q.y)),W=8.+3.*sin(q.y*.02);c=mix(c,vec3(.50,.46,.31),(1.-smoothstep(W+1.,W+6.,x))*.8);
          vec3 water=mix(vec3(.17,.33,.40),vec3(.52,.66,.74),pow(1.+D.y,3.)*.8+.2*tex(q*.05+t*.01).g);c=mix(c,water,1.-smoothstep(W-1.,W+.6,x));
          float light=cloudy(w,0.)*(1.-.92*max(under(q,foot),under(q,foot2)));
          c*=vec3(.40,.46,.58)+vec3(.86,.76,.54)*light;
          // Dust runs out from a foot that has landed.
          float r=length(q-dust.xy),z=dust.z;if(dust.w>0.&&z<5.)c=mix(c,vec3(.62,.58,.46),dust.w*(1.-smoothstep(0.,5.,z))*smoothstep(.35,.6,tex(q*.017-z*.02).r+.25)*(1.-smoothstep(4.,18.,abs(r-24.-46.*(1.-exp(-z*1.1))))));
          c=mix(low,c,exp(-l*.00145));
        }else{
          c=mix(low,vec3(.24,.40,.60),1.-exp(-D.y*3.4));
          vec2 q=D.xz/(D.y+.09);float h=tex(q*.03+O.xz*.00001+t*.0004).r*.55+tex(q*.085).g*.3+tex(q*.21).a*.15;
          c=mix(c,vec3(.72,.76,.80),smoothstep(.47,.66,h)*smoothstep(.02,.2,D.y)*.75);
          float s=max(0.,dot(D,sun));c+=vec3(.5,.36,.17)*(pow(s,14.)*.35+pow(s,700.)*.9);
        }
        gl_FragColor=vec4(c,1.);
      }`}));
  sky.frustumCulled=false;sky.renderOrder=1;scene.add(sky);
  // Mountains round the plain: they stand still far off; only his height shows on them.
  {const pos=[],h=[],idx=[],M=360;
    for(const [r,top,s] of [[1500,340,3],[1050,170,17]]){const b=pos.length/3,J=12;
      for(let j=0;j<=J;j++)for(let i=0;i<M;i++){const f=i/M*2*PI,x=sin(f),z=cos(f),k=j/J,e=.09*noise(x*11,z*11,k*2.6+s),a=x+e*z,c=z-e*x,p=max(.04,.42+.5*noise(a*3+s,c*3,0)+.5*(1-abs(noise(a*7+s,c*7,1))*1.5)*(.35+.65*max(0,noise(x*2,z*2,s)+.35))+.13*noise(a*24,c*24,s)*(1-k*.4)),y=pow(k,1.35)*top*p*(1+.16*noise(x*30,z*30,k*5+s)),q=r-(1-k)*230+46*noise(x*17,z*17,k*3.5+s);pos.push(x*q,GROUND-2+y,z*q);h.push(y/330);}
      for(let j=0;j<J;j++)for(let i=0;i<M;i++){const n=(i+1)%M,a=b+j*M+i,c=b+j*M+n;idx.push(a,a+M,c,c,a+M,c+M);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('h',new THREE.Float32BufferAttribute(h,1));g.setIndex(idx);g.computeVertexNormals();
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`uniform vec3 O;attribute float h;varying vec3 p,n;varying float k;void main(){k=h;n=normal;p=position-vec3(O.x*.6,O.y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p+vec3(cameraPosition.x,0.,cameraPosition.z),1.);}`,
      fragmentShader:common+world+`varying vec3 p,n;varying float k;void main(){vec3 N=normalize(n);if(N.y<0.)N=-N;float g=tex(p.xz*.004+p.y*.003).r,d=length(p.xz);vec3 a=mix(vec3(.20,.29,.13),vec3(.37,.35,.33),smoothstep(.12,.3,k+g*.2-.08));a=mix(a,vec3(.86,.90,.95),smoothstep(.42,.5,k+(g-.5)*.35+N.y*.12));
        gl_FragColor=vec4(mix(a*(vec3(.36,.42,.52)+vec3(.95,.84,.62)*max(0.,dot(N,sun))),vec3(${HAZE.toArray()}),1.-exp(-d*.00085)),1.);}`}));
    o.frustumCulled=false;scene.add(o);}
  // Woods: small firs where the plain is dark; the same field of them again and again.
  {const N=6500,B=620,cone=new THREE.ConeGeometry(1,1,5,1,true).translate(0,.5,0),g=new THREE.InstancedBufferGeometry();g.index=cone.index;g.setAttribute('position',cone.attributes.position);g.setAttribute('normal',cone.attributes.normal);
    const a=new Float32Array(N*4);for(let i=0;i<N;i++)a.set([rand()*B,rand()*B,R(9,19),rand()],i*4);g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,vertexShader:common+world+`attribute vec4 at;varying vec3 c;varying float l;
        void main(){vec2 q=mod(at.xy-O.xz+${B/2}.,${B}.)-${B/2}.,w=q+O.xz;float a=tex(w*.00125).r*.72+tex(w*.0062+.4).g*.28,on=smoothstep(.5,.56,a-.03+at.w*.05),r=${RIVER.replace(/z/g,'w.y')};if(abs(w.x-r)<17.||length(q)>${B/2-6}.)on=0.;
          vec3 p=vec3(q.x,${GROUND}.-O.y,q.y)+position*vec3(at.z*.3,at.z,at.z*.3)*on;l=length(cameraPosition-p);float day=cloudy(vec3(w.x,0.,w.y),0.);
          c=vec3(.10,.20,.075)*(.7+.6*at.w)*(vec3(.36,.42,.5)*(.5+.5*position.y)+vec3(1.3,1.15,.8)*max(0.,dot(normalize(normal+vec3(0.,.3,0.)),sun))*day);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec3 c;varying float l;void main(){gl_FragColor=vec4(mix(vec3(${HAZE.toArray()}),c,exp(-l*.00145)),1.);}`}));
    o.frustumCulled=false;scene.add(o);}

  // ---------- clouds that pass close by ----------
  {const B=[300,150,300],list=[];for(let i=0;i<34;i++){const c=[rand()*B[0],rand()*B[1],rand()*B[2]],w=R(9,22),k=9+floor(rand()*8);for(let j=0;j<k;j++){const a=rand()*6.283,r=sqrt(rand());list.push([...c,cos(a)*r*w,R(-.12,.22)*w*(1-r*.7),sin(a)*r*w*.6,w*R(.34,.62)*(1-.45*r),rand()]);}}
    const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(2,2),n=list.length;g.index=q.index;g.setAttribute('position',q.attributes.position);
    const a=new Float32Array(n*3),b=new Float32Array(n*4),s=new Float32Array(n);list.forEach((l,i)=>{a.set(l.slice(0,3),i*3);b.set(l.slice(3,7),i*4);s[i]=l[7];});
    g.setAttribute('mid',new THREE.InstancedBufferAttribute(a,3));g.setAttribute('puff',new THREE.InstancedBufferAttribute(b,4));g.setAttribute('dice',new THREE.InstancedBufferAttribute(s,1));g.instanceCount=n;
    const box=`vec3(${B.map(v=>v.toFixed(1))})`,o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
      vertexShader:`uniform vec3 O;uniform float t;attribute vec3 mid;attribute vec4 puff;attribute float dice;varying vec2 u;varying float k,s,top;
        void main(){vec3 B=${box},c=mod(mid-O+vec3(t*1.1,0.,t*.4)+B*.5,B)-B*.5;c.y-=34.;float edge=max(abs(c.x)/B.x,abs(c.z)/B.z)*2.;
          vec4 v=viewMatrix*vec4(c+puff.xyz,1.);float r=length(c.xz);k=(1.-smoothstep(.8,.97,edge))*smoothstep(17.,30.,r)*smoothstep(5.,17.,-v.z);
          k*=1.-smoothstep(28.,41.,c.y+34.)*step(0.,c.y+34.);k*=smoothstep(-109.,-96.,c.y);
          u=position.xy;s=dice;top=puff.y/max(1.,puff.w)*.6+.5;v.xy+=position.xy*puff.w*1.35;gl_Position=k>0.?projectionMatrix*v:vec4(2.,2.,2.,1.);}`,
      fragmentShader:common+`varying vec2 u;varying float k,s,top;void main(){float r=length(u),n=tex(u*.16+s*7.).r*.6+tex(u*.42+s*3.).g*.4,a=(1.-smoothstep(.25,1.,r+(.5-n)*1.25))*k*.62;if(a<.01)discard;float l=clamp(top+u.y*.42+(n-.5)*.5,0.,1.);gl_FragColor=vec4(mix(vec3(.50,.56,.64),vec3(.86,.85,.82),l),a);}`}));
    o.frustumCulled=false;o.renderOrder=3;scene.add(o);}

  // ---------- motes: what floats in the air beside you stands still in the world: it streaks past as he moves ----------
  {const N=260,g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1),a=new Float32Array(N*4);g.index=q.index;g.setAttribute('position',q.attributes.position);for(let i=0;i<N;i++)a.set([rand(),rand(),rand(),rand()],i*4);
    g.setAttribute('at',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=N;U.flow={value:new V()};
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:`uniform vec3 O,flow;uniform float t;attribute vec4 at;varying float k;varying vec3 c;
        void main(){vec3 B=vec3(12.,9.,12.),q=mod(at.xyz*B-O+vec3(.7*t+.3*sin(t+at.w*40.),.25*sin(t*.7+at.w*90.)-.12*t,.3*t)-cameraPosition+B*.5,B)-B*.5;vec3 p=q+cameraPosition;float l=length(q),v=length(flow),w=.012+.014*step(.8,at.w);
          vec3 d=v>.4?flow/v:vec3(0.,1.,0.),e=normalize(q),s=normalize(cross(d,e)+1e-4);p+=d*position.y*max(w,v*.034)+s*position.x*w;
          k=smoothstep(.5,1.3,l)*(1.-smoothstep(3.6,5.8,l))*(.4+.55*smoothstep(1.,8.,v));c=at.w>.8?vec3(.34,.42,.13):vec3(.86,.83,.72);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying float k;varying vec3 c;void main(){gl_FragColor=vec4(c,k);}`}));
    o.frustumCulled=false;o.renderOrder=4;scene.add(o);}

  // ---------- all that grows on him (giant-grow.js) ----------
  const grow=giantGrow(scene,level,{U,common,world});
  giantBelt(scene,level,{U,common,world});// LIFT: the collar over his knee (giant-belt.js)

  // ---------- thin falls of water: each drop flies on as it left the rock, and he moves away from it ----------
  const FALLS=(level.falls?[]/* FALL: in its room only his waterfall runs */:[[46,33.5,1.75],[-140,35,1.8],[-38,19,1.6]]).map(([f,y,T])=>{const w=level.wallAt(f,y),n=w.n,N=34,g=new THREE.BufferGeometry(),pos=new Float32Array((N+1)*6),k=new Float32Array((N+1)*4),idx=[];
    for(let i=0;i<=N;i++){k.set([-1,i/N,1,i/N],i*4);if(i)idx.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2);}g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('k',new THREE.BufferAttribute(k,2));g.setIndex(idx);
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec2 k;varying vec2 u;void main(){u=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader:common+`varying vec2 u;void main(){float n=tex(vec2(u.x*.09+.2,sqrt(u.y)*1.5-t*.9)).r*.6+tex(vec2(u.x*.2,sqrt(u.y)*3.1-t*1.8)).g*.4,a=(1.-smoothstep(.4,1.,abs(u.x)))*smoothstep(.3+.22*u.y,.62,n+.14)*(1.-smoothstep(.75,1.,u.y))*.8;if(a<.02)discard;gl_FragColor=vec4(.80,.87,.92,a*.8);}`}));
    o.frustumCulled=false;o.renderOrder=2;scene.add(o);return {g,pos,N,T,at:[w.x+n[0]*.1,y,w.z+n[2]*.1],v:[n[0]*1.6,-.4,n[2]*1.6]};});
  // How he has moved in the last two seconds: time, place, speed.
  const past=[];let clock=0;
  const before=ago=>{const T=clock-ago;let i=past.length-1;while(i>0&&past[i][0]>T)i--;const a=past[i],b=past[i+1]||a,k=b===a?0:max(0,min(1,(T-a[0])/(b[0]-a[0]||1)));return [0,1,2,3,4,5].map(j=>a[1+j]+(b[1+j]-a[1+j])*k);};

  // ---------- what is loose: stones, dust, leaves, drops ----------
  // KIND: G: its weight, AIR: how the wind takes it (1/s), TUG: it feels him strain before he moves, STAY: s it lasts; how it is lit, its colours.
  const KIND={stone:{G:1,AIR:.04,STAY:5,tint:()=>{const k=R(.8,1.15);return [.50*k,.45*k,.37*k];}},dust:{G:.1,AIR:4.6,TUG:1,STAY:1.5,tint:()=>{const k=R(.85,1.2);return [.80*k,.72*k,.55*k];}},
    leaf:{G:.3,AIR:2.8,TUG:.6,STAY:4,tint:()=>{const k=R(.8,1.3),y=rand();return [(.24+.3*y)*k,.36*k,.09*k];}},drop:{G:1,AIR:.12,TUG:.5,STAY:2.2,tint:()=>[.72,.84,.92]},vine:{G:.55,AIR:1.5,STAY:4,tint:()=>{const k=R(.8,1.25);return [.17*k,.32*k,.08*k];}}};
  const PEB=430,LOOSE=5,homes=level.RESTS.flatMap((q,k)=>q.kind==='tree'?[]:Array.from({length:LOOSE},()=>{const f=q.f+R(-1,1)*q.w*.75/8/L.deg,w=level.wallAt(f,q.y+1.2),o=R(.35,1.15),x=w.x+w.n[0]*o,z=w.z+w.n[2]*o,y=level.floorAt(x,z,q.y+.5);return abs(y-q.y)<.3?[x,y,z,R(.028,.062)]:null;}).filter(Boolean)),
    // LIFT: and on the ledge under the collar, before you and at his other sides: these he throws up along the iron, as he does you: so you see it.
    LIFTED=homes.push(...[82,86,90,94,98,103,88,95,-6,2,9,172,180,187,-98,-91,-84].map((f,i)=>{const w=level.wallAt(f,level.BELT.y0-1),o=.5+.75*((i*.37)%1),x=w.x+w.n[0]*o,z=w.z+w.n[2]*o,y=level.floorAt(x,z,level.WAY_UP+.5);return y>level.WAY_UP-.5?[x,y,z,R(.035,.075),1]:null;}).filter(Boolean)),ALL=PEB+homes.length;
  const tints=new THREE.InstancedBufferAttribute(new Float32Array(ALL*3),3),ball=new THREE.IcosahedronGeometry(1,0);ball.setAttribute('tint',tints);
  const pebbles=new THREE.InstancedMesh(ball,new THREE.ShaderMaterial({uniforms:U,vertexShader:`attribute vec3 tint;varying vec3 p,n,c;void main(){n=mat3(instanceMatrix)*normal;c=tint;vec3 q=position;q.xz*=.55+.45*q.y;p=(instanceMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:common+world+`varying vec3 p,n,c;void main(){vec3 N=normalize(n);gl_FragColor=vec4(c*(.62+.25*N.y+.8*max(0.,dot(N,sun))),1.);}`}),ALL);
  pebbles.frustumCulled=false;scene.add(pebbles);const bits=Array.from({length:PEB},()=>({on:false,p:[0,0,0],v:[0,0,0],s:.05,a:0,w:0,t:0,k:KIND.stone}));let turn=0;const X=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),A=new V(),Z=new V(),UP=new V(0,1,0),E2=new V(0,1,0);
  const paint=(i,c)=>{tints.setXYZ(i,...c);tints.needsUpdate=true;};
  // Loose stones that lie on his ledges: they roll off as he moves, and are there again some time later.
  const stones=homes.map((h,i)=>{paint(PEB+i,KIND.stone.tint());return {home:h,on:false,rest:true,p:h.slice(0,3),v:[0,0,0],s:h[3],a:rand()*6,w:0,t:0,k:KIND.stone,roll:true,lift:!!h[4],up:0/* LIFT */};});
  // n of them come loose at a place [x,y,z] on the rock, up to `wide` m round it; v: how fast; size: k times; kind: of KIND.
  function crumble(at,n,{wide=.4,v=.8,size=1,out=[0,0],kind='stone'}={}){for(let i=0;i<n;i++){const at_=turn=(turn+1)%PEB,b=bits[at_],k=KIND[kind],small={dust:.22,leaf:1.1,drop:.3}[kind]||1;Object.assign(b,{on:true,k,p:[at[0]+R(-wide,wide),at[1]+R(-wide,wide)*.5,at[2]+R(-wide,wide)],v:[R(-v,v)+out[0],R(-.2,.6)*v,R(-v,v)+out[1]],s:R(.012,.05)*size*small*(rand()<.15?2:1),a:rand()*6,w:R(-14,14),t:0});paint(at_,k.tint());
    const d=rock(...b.p);if(d<b.s){const m=normal(...b.p,.12);for(let j=0;j<3;j++)b.p[j]+=m[j]*(b.s+.03-d);}}}
  function fall(dt,drag,tug,u){
    const move=b=>{const k=b.k;b.t+=dt;b.a+=b.w*dt;for(let j=0;j<3;j++){b.v[j]+=(drag[j]+(k.TUG?(tug[j]-drag[j])*k.TUG:0)-(j===1?20.5*k.G:0)+k.AIR*(-u[j]-b.v[j]))*dt;b.p[j]+=b.v[j]*dt;}
      if(b.p[1]<-16||b.t>k.STAY){b.on=false;return;}
      const d=rock(...b.p);if(d<b.s&&hypot(b.p[0],b.p[2])<12.8){if(k===KIND.drop){b.on=false;return;}const m=normal(...b.p,.12),v=b.v[0]*m[0]+b.v[1]*m[1]+b.v[2]*m[2],f=b.roll?.985:k.AIR>1?.99:.82;for(let j=0;j<3;j++){b.p[j]+=m[j]*(b.s-d);if(v<0)b.v[j]=(b.v[j]-m[j]*v*1.35)*f;}
        if(b.roll)b.w=hypot(b.v[0],b.v[2])/b.s;if(hypot(...b.v)<.35&&m[1]>.6&&!b.roll)b.on=false;}};
    for(const b of bits)if(b.on)move(b);
    for(const b of stones){
      // LIFT: up they go as he comes down, by the same rule as you (carryRules.feet), close along the iron, each a little less high; most fall back to the ledge, some stay up there a while.
      if(b.lift){const H=heave;if(b.rest&&H>.3&&b.t>=1){b.on=true;b.rest=false;b.t=0;b.up=R(.86,1);b.w=R(-9,9);const l=hypot(b.p[0],b.p[2])||1,o=R(.1,.5);b.v=[b.p[0]/l*o,carryRules.LOFT*b.up,b.p[2]/l*o];}else if(b.on&&b.up&&H>0)b.v[1]+=carryRules.FLOATS*H*b.up*dt;if(b.on&&b.up&&b.t>.35&&hypot(b.p[0],b.p[2])<11){const l=hypot(b.p[0],b.p[2])||1;b.v[0]-=b.p[0]/l*1.5*dt;b.v[2]-=b.p[2]/l*1.5*dt;}}
      if(b.on){move(b);if(!b.on){b.rest=false;b.t=0;}continue;}
      if(!b.rest){b.t+=dt;if(b.t>7&&hypot(...u)<.1){b.rest=true;b.p=b.home.slice(0,3);b.v=[0,0,0];b.t=0;}continue;}
      // They tremble as he strains, and go once it is more than they can bear.
      if(b.t<1)b.t+=dt;if(hypot(b.p[0]-eye[0],b.p[1]-eye[1],b.p[2]-eye[2])>18)continue;const h=hypot(drag[0],drag[2]);if(h>9||drag[1]>24){b.on=true;b.t=0;}else{const e=hypot(tug[0],tug[1],tug[2])>1?.004:0;b.p[0]=b.home[0]+R(-e,e);b.p[2]=b.home[2]+R(-e,e);}}
  }
  // Where he is wet: drops come off the cracks and the undersides of his ledges.
  const wet=[...level.LIPS.map(q=>[q.f+R(-6,6),q.y-R(.5,1.4)]),...Array.from({length:70},()=>[rand()*360,R(1,37)])].map(([f,y])=>{const w=level.wallAt(f,y);return {at:[w.x+w.n[0]*.05,w.y,w.z+w.n[2]*.05],n:w.n,every:R(.09,.3),t:rand()};});
  // Close to you, on the rock you look at: dust and torn bits of green go the way all goes.
  let eye=[0,0,-12],sift=0,torn=0;
  function near(dt,M,drag,u){
    const q=M.tell(),v=hypot(...u),pull=hypot(...drag),f=atan2(eye[0],-eye[2])/L.deg;
    const spot=(w,h)=>{const g=level.wallAt(f+R(-w,w)/8/L.deg,min(45,eye[1]+R(-h,h)));return [g.x+g.n[0]*.03,g.y,g.z+g.n[2]*.03];};
    sift+=dt*(q&&!q.on?40+110*q.near:v>.6?min(170,28*v):0);while(sift>1){sift--;crumble(spot(1.1,.8),1,{wide:.05,v:.15,size:1,kind:'dust'});}
    torn+=dt*(pull>14?70:v>4?14:0);while(torn>1){torn--;const c=grow.crowns.map(l=>l[floor(rand()*l.length)]).filter(p=>hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2])<13);if(c.length&&rand()<.6)crumble(c[0],1,{wide:.5,v:.3,size:1.6,kind:'leaf'});else crumble(spot(1.4,1),1,{wide:.05,v:.2,size:.8,kind:'leaf'});}
    for(const w of wet){if(hypot(w.at[0]-eye[0],w.at[1]-eye[1],w.at[2]-eye[2])>7)continue;w.t-=dt;if(w.t<0){w.t=w.every*R(.6,1.4);crumble(w.at,1,{wide:.03,v:.12,size:1,kind:'drop'});}}
  }

  // ---------- birds: they sit in his trees, and leave them as he is about to lift his leg ----------
  const birds=grow.perches.map((h,i)=>({h,p:[h.x,h.y,h.z],v:[0,0,0],st:'sits',t:rand()*9,go:R(0,.35),yaw:rand()*6}));
  const flock=(()=>{const g=new THREE.InstancedBufferGeometry(),P=[[0,.02,-.11],[.035,.01,0],[-.035,.01,0],[0,-.03,0],[0,.03,.12], [.03,.02,-.05],[.03,.02,.05],[.26,.02,.02], [-.03,.02,-.05],[-.03,.02,.05],[-.26,.02,.02], [0,.03,.1],[.04,.03,.2],[-.04,.03,.2]];
    g.setAttribute('position',new THREE.Float32BufferAttribute(P.flat(),3));g.setIndex([0,1,3,0,3,2,0,2,1,1,4,3,3,4,2,2,4,1,5,6,7,8,10,9,11,12,13]);const at=new THREE.InstancedBufferAttribute(new Float32Array(birds.length*4),4),how=new THREE.InstancedBufferAttribute(new Float32Array(birds.length*2),2);g.setAttribute('at',at);g.setAttribute('how',how);g.instanceCount=birds.length;
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:`attribute vec4 at;attribute vec2 how;varying vec3 c;void main(){vec3 q=position;float w=abs(q.x)/.26,a=how.x;q.y+=w*w*a*.24;q.x*=mix(.28,1.,how.y)*(1.-.25*w*abs(a));q*=1.5;float s=sin(at.w),k=cos(at.w);q.xz=vec2(q.x*k+q.z*s,-q.x*s+q.z*k);c=mix(vec3(.10,.09,.10),vec3(.80,.78,.72),step(q.y,-.02)+.25*w);gl_Position=projectionMatrix*viewMatrix*vec4(at.xyz+q,1.);}`,
      fragmentShader:`varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}`}));o.frustumCulled=false;scene.add(o);
    return ()=>{birds.forEach((b,i)=>{const f=b.st==='sits'?0:1;at.setXYZW(i,b.st==='gone'?0:b.p[0],b.st==='gone'?-900:b.p[1]+.05,b.p[2],b.yaw);how.setXY(i,f?sin(b.t*31):0,f);});at.needsUpdate=how.needsUpdate=true;};})();
  // -> true: some have just gone up near you.
  function fly(dt,M,u){
    const q=M.tell();let up=false;
    for(const b of birds){b.t+=dt;
      if(b.st==='sits'){const k=grow.bend;b.p=[b.h.x+k[0]*.6,b.h.y+k[1]*.6,b.h.z+k[2]*.6];
        if(q&&q.name==='up'&&!q.on&&q.near>b.go){const l=hypot(b.h.x,b.h.z);b.st='flies';b.t=0;b.v=[b.h.x/l*R(3,5)+R(-2,2)-u[0],R(3.5,6),b.h.z/l*R(3,5)+R(-2,2)-u[2]];if(hypot(b.p[0]-eye[0],b.p[1]-eye[1],b.p[2]-eye[2])<14)up=true;}}
      else if(b.st==='flies'){// (They fly in the world: he moves away under them.)
        for(let j=0;j<3;j++)b.p[j]+=(b.v[j]-u[j])*dt;b.v[1]+=(1.2*sin(b.t*2)-b.v[1]*.35)*dt;b.yaw=atan2(-b.v[0],-b.v[2]);if(b.t>7){b.st='gone';b.t=0;}}
      else if(b.t>4&&!q&&hypot(...u)<.05){b.st='comes';b.t=0;b.from=[b.h.x*2.4+R(-4,4),b.h.y+R(4,8),b.h.z*2.4+R(-4,4)];}
      else if(b.st==='comes'){const k=L.ease(min(1,b.t/2.2));for(let j=0;j<3;j++)b.p[j]=b.from[j]+([b.h.x,b.h.y,b.h.z][j]-b.from[j])*k;b.yaw=atan2(b.from[0]-b.h.x,b.from[2]-b.h.z);if(b.t>2.2){b.st='sits';b.yaw=rand()*6;}}
    }
    return up;
  }

  // ---------- each step, each frame ----------
  let step2=null,foot2=[OTHER,0,0],still=0,stood=0;
  // His other leg comes after: when this one has landed and stands, it goes up, ahead, down as well. (Softly: you only feel its thud.) -> true: it lands.
  function walk(dt,M){
    const {at,v}=M.S;still=hypot(v[0],v[2])<.05&&at[1]<3.1&&abs(v[1])<.05?still+dt:0;
    // (He leans over: his foot stays where it is.)
    if(at[1]>.4)stood+=(at[0]-stood)*(1-exp(-dt*3));
    if(step2){step2.t+=dt;const u=min(1,step2.t/2.7),k=L.ease(max(0,min(1,(u-.24)/.5)));foot2[2]=step2.from+(step2.to-step2.from)*k;foot2[1]=8*L.ease(min(1,u/.32))*(1-L.ease(max(0,min(1,(u-.68)/.32))));if(u>=1){step2=null;foot2[1]=0;return true;}}
    else if(still>.9){const to=carryCourse.turn(at[2],foot2[2]);if(to!==null)step2={t:0,from:foot2[2],to};}
    return false;
  }
  // -> {thud: his other foot has landed, birds: some have flown up near you}.
  const came={thud:false,birds:false};
  let heave=0;/* LIFT */
  function step(dt,M){
    heave=M.S.heave;clock+=dt;const S=M.S,tug=M.tug(),l=past[past.length-1];if(!l||clock-l[0]>.012){past.push([clock,...S.at,...S.v]);if(past.length>190)past.shift();}
    grow.step(dt,tug,S.v);near(dt,M,S.drag,S.v);fall(dt,S.drag,tug,S.v);U.dust.value.z+=dt;came.birds=fly(dt,M,S.v);came.thud=walk(dt,M);return came;
  }
  function view(camera,M){
    const S=M.S;U.O.value.fromArray(S.at);U.flow.value.set(-S.v[0],-S.v[1],-S.v[2]);
    eye=[camera.position.x,camera.position.y,camera.position.z];grow.view(camera,M);flock();
    U.foot.value.set(stood,max(0,S.at[1]),S.at[2]);mine.uniforms.lean.value=stood-S.at[0];const far=S.at[2]-foot2[2];U.arm.value.set(-24-1.15*far,42-S.at[1]*.5+foot2[1]*.5);U.foot2.value.set(foot2[0],foot2[1],foot2[2]);
    his.uniforms.shift.value.set(foot2[0]-OTHER-S.at[0],foot2[1]-S.at[1],foot2[2]-S.at[2]);hips[0].material.uniforms.shift.value.copy(his.uniforms.shift.value).multiplyScalar(.5);
    // The water: node i left the rock so long ago.
    if(past.length)for(const f of FALLS){for(let i=0;i<=f.N;i++){const q=f.T*pow(i/f.N,.8),b=before(q),w=.02+.05*q,o=i*6;
      const x=f.at[0]+(f.v[0]+b[3])*q-(S.at[0]-b[0]),y=f.at[1]+(f.v[1]+b[4])*q-10.25*q*q-(S.at[1]-b[1]),z=f.at[2]+(f.v[2]+b[5])*q-(S.at[2]-b[2]),dx=z-camera.position.z,dz=-(x-camera.position.x),l=hypot(dx,dz)||1;
      f.pos[o]=x-dx/l*w;f.pos[o+1]=y;f.pos[o+2]=z-dz/l*w;f.pos[o+3]=x+dx/l*w;f.pos[o+4]=y;f.pos[o+5]=z+dz/l*w;}f.g.attributes.position.needsUpdate=true;}
    const lay=(b,i)=>{const k=b.k,on=b.on||b.rest,s=on?b.s*(b.rest?min(1,b.t):1):0;
      if((k===KIND.drop||k===KIND.dust||k===KIND.vine)&&on){const v=hypot(...b.v),d=k===KIND.dust;if(k===KIND.vine)Z.set(.009,.09+s*4.5,.009);else Z.set(s*(d?.62:.45),s*(1+v*(d?2.6:.55)),s*(d?.62:.45));Q.setFromUnitVectors(UP,E2.set(b.v[0],b.v[1],b.v[2]).divideScalar(v||1));}else{Q.setFromEuler(E.set(b.a,b.a*.7,0));if(k===KIND.leaf)Z.set(s*1.5,s*.12,s*.8);else Z.setScalar(s);}
      X.compose(A.fromArray(b.p),Q,Z);pebbles.setMatrixAt(i,X);};
    bits.forEach(lay);stones.forEach((b,i)=>lay(b,PEB+i));pebbles.instanceMatrix.needsUpdate=true;
  }
  level.outside={step,view,crumble,grow,U,GROUND,OTHER,lands(k=1){U.dust.value.set(U.O.value.x,U.O.value.z-8,0,k);},get foot2(){return foot2;},get stood(){return stood;}};
}
