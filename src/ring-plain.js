'use strict';
// WHAT YOU SEE OF THE WIND RING'S ROOM (ring-room.js; browser only): the plain and its stones (buildPlain, wind-plain.js), on it the broken tower (ring-tower.js): its rock, the cut stones of the giant's people, what hangs from it, its long
// shadow; the grass that lies down round a ring and under you as you fly low; far off the giant on his walk (farGiant, horse-plain.js). level.outside: {view(camera, dt, S: ringPlay's state)}.
function buildRingPlain(scene,shared,level){
  const V4=THREE.Vector4,V3=THREE.Vector3,{sin,cos,min,max,hypot,abs,PI,atan2,floor}=Math,T=level.tower,TF=T.F,R=ringRules;
  const SUN=new V3(.60,.60,.53).normalize();
  // ---------- the tower's shadow on the plain: how much sun comes to each place, soft the farther the rock is ----------
  const BOX={x:-330,z:-300,w:400,h:380,step:2},W=BOX.w/BOX.step,H=BOX.h/BOX.step,dark=new Uint8Array(W*H*4);
  // How much sun there is at a place, up to `far` m of its way there.
  function lit(x,y,z,t=1,far=260,soft=26){let k=1;while(t<far){const h=y+SUN.y*t;if(h>T.TOP+8)break;const d=TF(x+SUN.x*t,h,z+SUN.z*t);if(d<.02)return 0;k=min(k,soft*d/t);t+=max(.25,d*.95);}return k;}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=BOX.x+(i+.5)*BOX.step,z=BOX.z+(j+.5)*BOX.step,q=(j*W+i)*4;
    // (Only where its shadow can lie: along the way to the sun it comes near the middle.)
    const s=x*SUN.z-z*SUN.x;dark[q]=255*(s>75||s<-75||x*SUN.x+z*SUN.z>70?1:lit(x,level.ground(x,z)+.2,z));dark[q+3]=255;}
  const shade=new THREE.DataTexture(dark,W,H);shade.magFilter=shade.minFilter=THREE.LinearFilter;shade.needsUpdate=true;
  // whirls: the rings on the grass: x, z, how strong; low: under you as you fly: x, z, how strong, how far it has spread.
  const ON=level.RINGS.map(q=>q.at()).filter(q=>q[1]<20),U={towerShade:{value:shade},whirls:{value:Array.from({length:2},(_,i)=>new V4(...(ON[i]?[ON[i][0],ON[i][2],1,0]:[1e6,1e6,0,0])))},low:{value:Array.from({length:6},()=>new V4(0,0,0,1))}};
  level.PLAIN={U,glsl:`uniform sampler2D towerShade;uniform vec4 whirls[2],low[6];
    float ${level.second?'under1':'under'}(vec2 q){vec2 u=(q-vec2(${BOX.x}.,${BOX.z}.))/vec2(${BOX.w}.,${BOX.h}.);if(min(min(u.x,u.y),min(1.-u.x,1.-u.y))<=0.)return 1.;return .06+.94*textureLod(towerShade,u,0.).r;}
    ${level.second?level.second.UNDER:''/* BIRD: the second rock's shadow */}
    float trod(vec2 q){float k=0.;for(int i=0;i<2;i++){float r=length(q-whirls[i].xy);k=max(k,(1.-smoothstep(2.2,3.1,r))*step(.01,whirls[i].z));}return k;}
    vec2 tread(vec2 q){vec2 o=vec2(0.);
      for(int i=0;i<2;i++){vec2 d=q-whirls[i].xy;float r=length(d);if(r<16.){d/=max(r,.1);o+=(vec2(d.y,-d.x)*1.1+d*.3)*whirls[i].z*exp(-max(0.,r-2.)*.26)*(.85+.25*sin(r*1.6-t*3.1));}}
      for(int i=0;i<6;i++)if(low[i].z>.01){vec2 d=q-low[i].xy;float r=length(d),e=(r-low[i].w)/(2.5+.3*low[i].w);o+=d/max(r,.2)*low[i].z*exp(-e*e)*1.6;}
      return o;}
  `};
  // Seen from high up the plain goes on for kilometres: woods, meadows, a river, into the haze of the hills. (Where you can walk it is as ever.)
  level.HIGH={wide:6500,air:'.00030',land:`
    float river(vec2 q){return abs(q.y+640.-110.*sin(q.x*.0031+.4)-46.*sin(q.x*.0083+2.)-.10*q.x)/1.15;}
    vec3 land(vec3 g,vec2 q){float r=length(q),k=smoothstep(300.,430.,r);if(k<=0.)return g;
      vec4 a=tex(q*.00052+.3),b=tex(q*.0021+.7),c=tex(q*.0093),e=tex(q*.041);
      vec3 m=mix(vec3(.33,.40,.15),vec3(.55,.56,.27),smoothstep(.36,.62,a.r*.5+b.g*.5));m=mix(m,vec3(.62,.58,.36),.5*smoothstep(.55,.70,b.a*.6+a.g*.4));
      float w=a.g*.55+b.r*.50+.12*(c.r-.45),wood=smoothstep(.515,.55,w);m=mix(m,vec3(.10,.17,.07)*(.62+.9*e.r)*(1.-.35*smoothstep(.56,.53,w)),wood*.93);
      float d=river(q);m=mix(m,vec3(.60,.56,.40),(1.-smoothstep(15.,24.,d))*.7);m=mix(m,vec3(.52,.68,.84),1.-smoothstep(11.,15.,d+4.*(c.r-.45)));return mix(g,m*(.86+.28*c.g),k);}`};
  buildPlain(scene,shared,level);
  const {shader,STONE,shape,grad,still,rnd,A}=level.plain.kit,vert='attribute vec3 sh;varying vec3 p,n,o;varying vec2 s;varying float id,paved;void main(){p=o=position;n=normal;s=sh.xy;paved=sh.z;id=.3;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';

  // ---------- the tower's rock ----------
  // (Its pale lichen in broad patches: on something this large small dots would show their pattern.)
  const ROCK=STONE.replace('.5*smoothstep(.60,.72,trit(o*.9+3.,w).r)','.34*smoothstep(.56,.74,trit(o*.21+3.,w).r)')+`varying float paved;
    float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    // Black cut stone, as the giant's armour: b: this one's own dice, e: metres to its edge.
    vec3 slate(vec3 W,vec2 q,float b,float e,float px){vec4 k=tex(q*.31+b*3.),f=tex(q*1.3+b),g=tex(q*4.7);vec3 c=mix(vec3(.17,.175,.185),vec3(.35,.345,.335),b*.55+.45*k.r)*(.60+.42*k.a+.34*f.g);c=mix(c,vec3(.50,.47,.42),.5*smoothstep(.55,.72,f.r*.6+k.r*.4));
      return mix(c,vec3(.55,.52,.46),.5*(1.-smoothstep(0.,.10+px,e))*smoothstep(.3,.6,g.g));}
    void main(){
      vec3 N=normalize(n),O=normalize(cross(dFdx(p),dFdy(p)));if(dot(O,N)<0.)O=-O;N=normalize(mix(N,O,paved>.02?0.:.42));vec3 G=N;float up=N.y,far=length(cameraPosition-p),near=1.-smoothstep(14.,46.,far);vec3 w=pow(abs(G),vec3(4.));w/=w.x+w.y+w.z;
      // (Broad to fine: so that it neither repeats from afar nor blurs from near.)
      vec4 A=trit(o*.0085+.2,w),B=trit(o*.031+.6,w),C=trit(o*.10+.1,w);
      vec3 M=N,a=skin(N,-1.);a*=.70+.62*trit(o*.052,w).r;
      // Its beds, each of its own colour; stains that run down.
      float s0=o.y/8.5+1.6*(B.r-.45)+.4*(C.r-.45),f=fract(s0),j=floor(s0);vec3 tone=mix(vec3(1.10,.98,.82),vec3(.80,.84,.88),fract(sin(j*12.9)*43.7));a*=mix(vec3(1.),tone,.8)*(.84+.30*A.r);a*=1.-.34*smoothstep(.90,.99,f)-.18*(1.-smoothstep(0.,.10,f));
      float run=tex(vec2(atan(o.x,o.z)*2.6+.3*(C.g-.4),o.y*.010)).r*.6+tex(vec2(atan(o.x,o.z)*9.,o.y*.021)).a*.4;a=mix(a,a*vec3(.44,.45,.44),.75*smoothstep(.50,.66,run)*smoothstep(.9,.3,abs(up)));a=mix(a,vec3(.70,.66,.56),.32*smoothstep(.60,.74,B.a)*(1.-smoothstep(.3,.7,up)));
      // Moss: thick where it lies flat, in the hollows, on the side away from the sun.
      vec4 h=trit(o*.6+.4,w),i=trit(o*2.4,w);float green=smoothstep(.40,.66,up*.62+.30*C.a+.24*B.g+.16*(h.r-.4)+.16*(1.-s.x)+.05*smoothstep(.2,-.6,dot(G,sun)));
      a=mix(a,mix(vec3(.20,.29,.075),vec3(.44,.50,.16),clamp(.25+.7*h.r+.5*(C.r-.45),0.,1.))*(.52+.66*h.a+.34*(i.r-.45)*near),green*.94);N=normalize(mix(N,normalize(G+(vec3(h.r,h.g,h.a)-.42)*.9),green*.8));
      a*=mix(.64,1.,smoothstep(.08,.55,s.x));a*=1.-.66*smoothstep(.12,.75,-paved+.30*(C.r-.45)+.25*(h.r-.45));
      float open=s.x,lie=0.;
      if(paved>.02&&up>.6){
        // The floor: rings of slabs, broken at the rim; grass in the joints; a ring of signs' metal is all but gone.
        float r=length(o.xz),n0=floor(r/1.55),q=fract(r/1.55)*1.55,k=max(6.,floor(6.2832*(n0+.5)*1.55/1.9)),t0=atan(o.x,o.z)/6.2832*k+n0*.37,c=floor(t0),e=min(min(q,1.55-q),min(t0-c,1.-t0+c)*6.2832/k*r),b=hash(vec2(c,n0+7.));
        lie=smoothstep(.35,.62,paved+.35*(C.a-.45)+.30*(b-.5));vec3 z=slate(w,o.xz,b,e,far*.001);float joint=1.-smoothstep(.02,.07+far*.0014,e+(i.r-.45)*.05);z=mix(z,mix(vec3(.10,.10,.08),vec3(.27,.35,.10),smoothstep(.35,.55,C.r*.5+h.r*.5)),joint*.92);
        float g2=smoothstep(.56,.72,B.r*.4+C.a*.35+h.r*.25);z=mix(z,vec3(.30,.38,.12)*(.6+.8*i.r),g2*.8);a=mix(a,z,lie);N=normalize(mix(N,normalize(vec3((i.r-.45)*.3+(b-.5)*.10,1.,(i.a-.45)*.3+(hash(vec2(n0,c))-.5)*.10)),lie));
      }
      vec3 k=day(N,open,s.y*mix(1.,clouds(p.xz),.6));
      // Light that comes back up from the grass.
      k+=vec3(.16,.19,.07)*max(0.,-G.y*.6+.25)*(1.-smoothstep(0.,70.,o.y));
      gl_FragColor=vec4(haze(a*(k+flash(p,N)),p),1.);}`;
  const parts=[[0,y=>y<T.TOP-4.2],[1,()=>true],[2,y=>y>T.TOP-5.4]];let count=0;
  for(const [i,keep] of parts){
    const {field}=T.fields[i],m=caveMesh(field,field.at),id=[],whole=m.idx;for(let k=0;k<m.idx.length;k+=3){let ok=true;for(let j=0;j<3;j++){const q=m.idx[k+j]*3;if(!keep(m.pos[q+1])||m.pos[q+1]<level.ground(m.pos[q],m.pos[q+2])-2)ok=false;}if(ok)id.push(m.idx[k],m.idx[k+1],m.idx[k+2]);}m.idx=id;
    const n=m.pos.length/3,nor=new Float32Array(n*3),sh=new Float32Array(n*3),own=i===1?new Float32Array(n*3):null,fine=i===2,at=grad(field.at);
    for(let k=0;k<n;k++){const x=m.pos[k*3],y=m.pos[k*3+1],z=m.pos[k*3+2],q=at(x,y,z,fine?.2:.55);nor.set(q,k*3);let o=0;for(const d of fine?[.4,1.2,3]:[1.2,3.5,9])o+=min(1,max(0,TF(x+q[0]*d,y+q[1]*d,z+q[2]*d))/d/.8);
      if(own){let c=0;for(const d of [1.2,3.5,9])c+=min(1,max(0,field.at(x+q[0]*d,y+q[1]*d,z+q[2]*d))/d/.6);own[k*3]=c/3;own[k*3+1]=1;}
      const e=fine?.3:.9;sh[k*3]=o/3;sh[k*3+1]=q[0]*SUN.x+q[1]*SUN.y+q[2]*SUN.z<-.05?0:min(1,lit(x+q[0]*e,y+q[1]*e,z+q[2]*e,fine?.3:.8,200,14));sh[k*3+2]=fine&&abs(y-T.TOP)<.12?1-R.ease(12.0,13.6,hypot(x,z)):i===1||y>T.TOP-7?0:-T.split(x,y,z);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(m.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('sh',new THREE.BufferAttribute(sh,3));g.setIndex(m.idx);count+=m.idx.length/3;
    const mesh=still(new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:vert,fragmentShader:ROCK})));
    if(level.second&&i!==1){const f=new THREE.InstancedMesh(g,shader({side:THREE.DoubleSide,vertexShader:vert.replace('p=o=position;n=normal;','vec4 e=instanceMatrix*vec4(position,1.);o=position;p=e.xyz;n=normalize(mat3(instanceMatrix)*normal);'),fragmentShader:ROCK}),1);f.setMatrixAt(0,new THREE.Matrix4().set(...level.second.M));still(f);}// BIRD
    // The far ones: the same arch, turned, larger or smaller. (Its shadows on itself are another's: left out.)
    if(i===1){const l=T.FAR,e=new THREE.BufferGeometry();e.setAttribute('position',g.attributes.position);e.setAttribute('normal',g.attributes.normal);e.setAttribute('sh',new THREE.BufferAttribute(own,3));e.setIndex(whole);const f=new THREE.InstancedMesh(e,shader({side:THREE.DoubleSide,vertexShader:vert.replace('p=o=position;n=normal;','vec4 e=instanceMatrix*vec4(position,1.);o=position;p=e.xyz;n=normalize(mat3(instanceMatrix)*normal);'),fragmentShader:ROCK}),l.length),M=new THREE.Matrix4();
      l.forEach((q,j)=>f.setMatrixAt(j,M.set(q.c*q.k,0,q.s*q.k,q.x-q.c*q.k*T.ARCH.x, 0,q.k,0,level.ground(q.x,q.z)-3, -q.s*q.k,0,q.c*q.k,q.z+q.s*q.k*T.ARCH.x, 0,0,0,1)));still(f);}
  }

  // ---------- the cut stones ----------
  {
    const g=new THREE.InstancedBufferGeometry(),b=new THREE.BoxGeometry(2,2,2),l=T.BLOCKS,n=l.length,P=new Float32Array(n*4),Q=new Float32Array(n*4),S=new Float32Array(n*4);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.normal=b.attributes.normal;
    l.forEach((q,i)=>{P.set([q.x,q.y,q.z,q.a],i*4);Q.set([...q.h,q.tip],i*4);const f=[q.s,q.c],x=q.x+f[0]*(q.h[2]+.4),z=q.z+f[1]*(q.h[2]+.4);S.set([q.sign,q.id,q.y>T.TOP?lit(q.x,q.y+q.h[1]+.15,q.z,.3,60,10):lit(x,q.y,z,.6,200,14),0],i*4);});
    for(const [k,v] of [['at',P],['big',Q],['of',S]])g.setAttribute(k,new THREE.InstancedBufferAttribute(v,4));g.instanceCount=n;
    still(new THREE.Mesh(g,shader({vertexShader:`attribute vec4 at,big,of;varying vec3 p,n,o,q,size,face;varying vec2 s;varying float id;flat varying vec2 dice;void main(){
        q=position*big.xyz;size=big.xyz;float c=cos(at.w),z=sin(at.w);vec3 e=q;e.yz=vec2(q.y+q.z*big.w,q.z-q.y*big.w);p=at.xyz+vec3(e.x*c+e.z*z,e.y,-e.x*z+e.z*c);n=vec3(normal.x*c+normal.z*z,normal.y,-normal.x*z+normal.z*c);face=normal;o=p;s=vec2(1.,of.z);id=.3;dice=of.xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:ROCK.slice(0,ROCK.indexOf('void main(){\n      vec3 N')).replace('varying float paved;','varying vec3 q,size,face;flat varying vec2 dice;')+`
        float carved(vec2 p,float k){vec3 h=fract(k*vec3(.3719,.6173,.8431)+vec3(.1,.5,.2));float d=length(p-vec2(.30,(h.y-.5)*.6))-.03;
          if(h.x>.35)d=min(d,abs(length(p-vec2(0.,h.y>.5?.12:-.12))-.20));if(h.y>.3)d=min(d,max(abs(p.x-(h.z-.5)*.3),abs(p.y)-.40));if(h.z>.4)d=min(d,max(abs(p.y+(h.x-.5)*.6),abs(p.x)-.28));if(h.x<.5)d=min(d,max(abs(p.x+p.y*.8)*.78,abs(p.y)-.36));return d;}
        void main(){vec3 N=normalize(n),F=abs(face);float far=length(cameraPosition-p),px=far*.0011;vec3 d=size-abs(q);vec2 uv=F.z>.5?q.xy:F.x>.5?q.zy:q.xz;
          // Its edges are worn round and chipped.
          float e=F.z>.5?min(d.x,d.y):F.x>.5?min(d.z,d.y):min(d.x,d.z);vec4 g=tex(uv*.9+dice.y*7.);vec3 side=sign(q)*(1.-F)*step(d,vec3(e+.001));float c=cos(0.);e+=(g.r-.45)*.08;
          vec3 a=slate(F,uv+dice.y*9.,dice.y,e,px);float bend=1.-smoothstep(.0,.09,e);a*=1.-.35*(1.-smoothstep(-.02,.02,e));
          // The front: signs in old metal, in a row round the tower; bars over and under them.
          float l=9.;if(F.z>.5&&q.z>0.){if(dice.x>.5)l=min(carved(vec2(uv.y,-uv.x)/1.15,dice.x*7.)*1.15,abs(abs(uv.y)-size.y+.09)-.02);else if(dice.x<-.5)l=max(abs(uv.y)-.20,abs(fract(uv.x/.46)-.5)*.46-.13);}
          vec4 k=tex(uv*.33+dice.y*3.);l+=(g.a-.45)*.05;float cut=1.-smoothstep(.02,.06+px,l),gold=cut*smoothstep(.36,.52,k.r*.55+g.g*.45);a=mix(a,vec3(.05,.045,.04),cut*.8);a=mix(a,mix(vec3(.46,.31,.12),vec3(.93,.70,.34),g.b),gold);
          float green=smoothstep(.50,.72,N.y*.42+.36*tex(p.xz*.09+p.y*.05).r+.22*g.a+.25*k.a);a=mix(a,mix(vec3(.20,.29,.075),vec3(.42,.48,.16),g.r)*(.6+.6*g.a),green*.92);
          N=normalize(N+(g.xyz-.44)*.35*(1.-F)+n*0.);vec3 V=normalize(cameraPosition-p),L=day(N,.92,s.y*mix(1.,clouds(p.xz),.6));float shine=pow(max(0.,dot(reflect(-V,N),sun)),14.)*s.y;
          vec3 z=a*L+(gold*vec3(1.,.74,.36)*1.5+(1.-green)*vec3(.5,.55,.6)*.18)*shine;gl_FragColor=vec4(haze(z,p),1.);}`})));
  }

  // ---------- what hangs from it: strings of leaves from the edges of its beds, and grass on them ----------
  {
    const l=[],g0=grad((x,y,z)=>TF(x,y,z));
    for(let i=0;i<5200&&l.length<620;i++){
      const b=i%4===3,y=b?A(24,86):A(16,T.TOP-3),a=b?A(0,6.3):A(0,2*PI);let x,z,r=b?0:40;const cx=b?T.ARCH.x+A(-26,26):0,cz=0;
      // From outside in, to its skin.
      if(b){x=cx;z=(rnd()<.5?-1:1)*16;}else{x=r*sin(a);z=r*cos(a);}const dx=b?0:-sin(a),dz=b?-Math.sign(z):-cos(a);let t=0,d=9;for(let k=0;k<60&&t<38;k++){d=TF(x+dx*t,y,z+dz*t);if(d<.06)break;t+=max(.05,d*.9);}if(d>=.06)continue;x+=dx*t;z+=dz*t;
      // Only where there is air under it: an edge.
      const n=g0(x,y,z,.5);if(TF(x+n[0]*.5,y-2.2,z+n[2]*.5)<.75||n[1]<-.55)continue;let long=0;while(long<9&&TF(x+n[0]*.35,y-long-.5,z+n[2]*.35)>.16)long+=.5;if(long<1.4)continue;
      l.push([x+n[0]*.12,y+.12,z+n[2]*.12,min(long,A(1.6,7.5)),A(.16,.46),rnd(),lit(x+n[0]*.8,y-.8,z+n[2]*.8,.8,160,12),atan2(n[0],n[2])]);}
    const N=l.length,g=new THREE.InstancedBufferGeometry(),p=[],id=[],rows=7;for(let j=0;j<=rows;j++)p.push(-1,j/rows,0,1,j/rows,0);for(let j=0;j<rows;j++)id.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(id);g.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(q=>q.slice(0,4))),4));g.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(q=>q.slice(4))),4));g.instanceCount=N;
    still(new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:`attribute vec4 a,b;varying vec2 u;varying vec3 p;varying float s,l,w;void main(){float y=position.y*a.w,k=b.w;vec3 r=vec3(cos(k),0.,-sin(k)),f=vec3(sin(k),0.,cos(k));float sway=(sin(t*1.3+b.y*30.)+.6*sin(t*2.9+b.y*70.))*.035*y;w=b.x*(1.-.55*position.y);u=vec2(position.x*w,y);s=b.y;l=b.z;
        p=a.xyz+r*(position.x*w+sway)+f*(.10*sin(y*1.4+s*9.)+sway*.5)-vec3(0.,y,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec2 u;varying vec3 p;varying float s,l,w;void main(){float far=length(cameraPosition-p);vec2 q=vec2(u.x*5.2+s*17.,u.y*3.4+s*9.),i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),c=cos(h*6.),z=sin(h*6.);f=mat2(c,z,-z,c)*(f+vec2(h-.5,fract(h*7.)-.5)*.3);
        // Leaves, thinner to its sides; from afar one green string.
        float leaf=length(f*vec2(1.,1.7))-.36*(.6+.6*fract(h*13.)),edge=1.-abs(u.x)/max(w,.01),k=min(-leaf*3.,edge+.35);k=mix(k,edge-.15+.3*(h-.5),smoothstep(35.,90.,far));if(k<.02)discard;
        vec3 a=mix(vec3(.13,.21,.05),vec3(.36,.45,.13),fract(h*5.))*(.7+.5*edge);gl_FragColor=vec4(haze(a*(WARM*.80*l*clouds(p.xz)+BLUE*.72),p),1.);}`})));
    level.sceneStats.vines=N;
  }
  // ---------- bushes and trees: on its ledges, on the arches, round its foot, some on the plain ----------
  // Leaves: small sheets on the skin of a few round clumps; each tree: where, how large, how it is turned; its trunk.
  {
    const p=[],nn=[],uv=[],id=[],clumps=[[0,.62,0,.40],[.30,.50,.10,.28],[-.28,.52,-.12,.30],[.05,.84,-.06,.26],[-.04,.44,.30,.27],[.10,.46,-.30,.26]],E=new V3(),X=new V3(),Y=new V3();
    for(const [a,b,c,q] of clumps){const n=Math.round(150*q);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,f=i*2.39996,s=Math.sqrt(1-y*y);if(y<-.72)continue;E.set(s*cos(f),y,s*sin(f));X.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(E).normalize();Y.crossVectors(E,X);X.addScaledVector(E,A(-.5,.5)).normalize();const k=q*A(.34,.52),o=p.length/3,r=q*A(.82,1.04);
      for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){p.push(a+E.x*r+(X.x*u+Y.x*v)*k,b+E.y*r+(X.y*u+Y.y*v)*k,c+E.z*r+(X.z*u+Y.z*v)*k);nn.push(E.x,E.y,E.z);uv.push(u,v,rnd());}id.push(o,o+1,o+2,o+1,o+3,o+2);}}
    const leaves=p.length/3;
    // (The trunk: uv.z < 0.)
    for(const [x0,y0,z0,x1,y1,z1,r0,r1] of [[0,-.25,0,.02,.34,0,.055,.036],[.02,.30,0,.26,.56,.08,.026,.012],[.02,.26,0,-.24,.55,-.10,.026,.012],[.02,.34,0,.02,.72,-.04,.030,.012]])for(let j=0;j<=1;j++){for(let i=0;i<=5;i++){const a=i/5*2*PI,r=j?r1:r0;p.push((j?x1:x0)+r*sin(a),j?y1:y0,(j?z1:z0)+r*cos(a));nn.push(sin(a),0,cos(a));uv.push(0,0,-1);if(j&&i<5){const o=p.length/3-1;id.push(o-6,o-5,o,o-5,o+1,o);}}}
    const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('leaf',new THREE.Float32BufferAttribute(uv,3));g.setIndex(id);
    const l=[],ways=level.RINGS.flatMap(q=>q.way()),free=(x,y,z,r)=>level.CLEAR(x,y,z)>r,nrm=grad(TF);
    const root=(x,y,z,s,flat)=>{if(!free(x,y+s*.6,z,s+7))return;l.push([x,y-.06*s,z,s,A(0,6.3),flat,rnd(),y>30||hypot(x,z)<70?lit(x,y+s*.8,z,1.5,220,9):1]);};
    // Down from the air onto a ledge: there they grow, if there is room.
    const on=(x,z,top,least,s,f)=>{let y=top;for(let i=0;i<90&&y>least;i++){const d=TF(x,y,z);if(d<.05){const n=nrm(x,y,z,.5);if(n[1]>.72&&TF(x,y+s*.9,z)>s*.30)root(x,y,z,s,f);return;}y-=max(.06,d*.9);}};
    for(let i=0;i<900&&l.length<170;i++){const a=A(0,2*PI),r=A(14,33);on(r*sin(a),r*cos(a),A(18,T.TOP-6),8,rnd()<.35?A(2.2,3.8):A(.9,1.9),rnd()<.35?1:.72);}
    for(let i=0;i<60;i++)on(T.ARCH.x+A(-24,26),A(-3,3),A(60,96),30,A(.9,2.4),.75);
    for(let i=0;i<46;i++){const a=A(0,2*PI),r=A(13.6,19);on(r*sin(a),r*cos(a),T.TOP+9,T.TOP-6,A(.7,1.7),.7);}
    for(let i=0;i<170;i++){const near=i<60,a=A(0,2*PI),r=near?A(30,72):A(80,300),x=r*sin(a),z=r*cos(a),y=level.ground(x,z),s=near?A(1.6,5):A(3.5,7.5);if(TF(x,y+1.5,z)<1.6||level.F(x,y+1.4,z)<1||hypot(x-12,z-182)<24)continue;root(x,y,z,s,1);}
    const M=l.length;g.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(q=>q.slice(0,4))),4));g.setAttribute('b',new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(q=>q.slice(4))),4));g.instanceCount=M;
    still(new THREE.Mesh(g,shader({side:THREE.DoubleSide,vertexShader:`attribute vec3 leaf;attribute vec4 a,b;varying vec3 p,n,l;varying vec2 k;varying float hang;void main(){vec3 q=position;q.y*=b.y;float c=cos(b.x),s=sin(b.x);q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c)*a.w;n=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);
        float w=smoothstep(.1,1.,position.y)*a.w*.03;q.x+=w*(sin(t*1.6+b.z*30.+position.y*3.)+.5*sin(t*4.1+position.x*9.+b.z*70.));p=a.xyz+q;l=leaf;k=vec2(b.w,b.z);hang=position.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec3 p,n,l;varying vec2 k;varying float hang;void main(){vec3 N=normalize(n);float far=length(cameraPosition-p),sun2=k.x*clouds(p.xz);if(l.z<0.){gl_FragColor=vec4(haze(vec3(.24,.19,.14)*(WARM*max(0.,dot(N,sun))*sun2+BLUE*.8),p),1.);return;}
        // A sheet of small leaves, its rim torn.
        vec2 q=l.xy*3.1+l.z*37.,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.9,78.2)))*43758.5),c=cos(h*6.),s=sin(h*6.),r=length(l.xy);f=mat2(c,s,-s,c)*(f+vec2(h-.5,fract(h*7.)-.5)*.35);float e=.40-length(f*vec2(1.,1.6));if(mix(e,.72-r+.4*(h-.5),max(smoothstep(20.,70.,far),0.))<0.||r>1.02)discard;
        float t2=fract(k.y*7.);vec3 a=mix(vec3(.12,.20,.05),vec3(.34,.42,.12),.30*h+.45*t2+.25*l.z);a=mix(a,vec3(.42,.36,.13),.55*step(.86,k.y));
        float up=.5+.5*N.y,low=smoothstep(.15,.85,hang);gl_FragColor=vec4(haze(a*(WARM*(.18+.95*max(0.,dot(N,sun)))*sun2*(.55+.45*low)+BLUE*(.42+.62*up)*(.6+.4*low)),p),1.);}`})));
    level.sceneStats.trees=M;
  }
  level.sceneStats.tower=count;

  // ---------- far off: the giant; each picture ----------
  const giant=farGiant(scene,shader,-.36,.0035),grass=scene.children.filter(m=>m.geometry&&m.geometry.attributes&&m.geometry.attributes.tuft);let next=0,mark=0;
  function view(camera,dt,S){
    giant.view(camera,dt);const c=camera.position,h=c.y-level.ground(c.x,c.z);for(const m of grass)m.visible=h<70;
    // Low over the grass: it lies down behind you, wider and wider.
    for(const v of U.low.value){v.w+=dt*13;v.z*=Math.exp(-dt*1.5);}
    mark-=dt;if(S.st==='fly'&&h<30&&mark<=0){mark=.12;U.low.value[next++%6].set(c.x,c.z,R.ease(30,9,h)*min(1,S.v/40),1.5);}
  }
  level.outside={view,giant};
}
