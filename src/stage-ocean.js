'use strict';
// STAGE 1's ocean of creatures, its looks (the rules: stage.js).
// stageOcean: a heaving sheet across the cave at the ocean's height, packed with small pale webbed creatures that crawl over
// each other and pile up against the rock, and a fringe of creatures climbing the walls just ahead of it.
// stageCover: the same creatures all over a safe room's shield, several deep, with nothing to be seen past them.
// stageDeath: creatures over your view.
// Every creature is drawn in the vertex shader from one small mesh: three bowed legs with webs between them.
const stageBugs = (() => {
  const {sin,cos,PI}=Math,SIZE=foeRules.SIZE;
  const rgb=h=>new THREE.Color(h).convertLinearToSRGB();
  // Legs: 5 rings of 3 corners; webs: 3 x 3 points between two legs. a: leg, how far along it, angle round it (or -1 and,
  // for a web, how far over to the next leg).
  let base=null;
  function mesh(){
    if(base)return base;
    const a=[],idx=[],J=4;
    for(let l=0;l<3;l++){
      const b=a.length/4;for(let j=0;j<=J;j++)for(let i=0;i<3;i++)a.push(l,j/J,i*2*PI/3+PI/2,-1);
      for(let j=0;j<J;j++)for(let i=0;i<3;i++){const p=b+j*3+i,q=b+j*3+(i+1)%3;idx.push(p,p+3,q,q,p+3,q+3);}
    }
    for(let l=0;l<3;l++){
      const b=a.length/4;for(let j=0;j<3;j++)for(let i=0;i<3;i++)a.push(l,j*.36*(i===1?.8:1),0,i/2);
      for(let j=0;j<2;j++)for(let i=0;i<2;i++){const p=b+j*3+i;idx.push(p,p+3,p+1,p+1,p+3,p+4);}
    }
    return base={a:new Float32Array(a),idx,n:a.length/4};
  }
  // n creatures; attrs: name -> numbers for each. {geo, name -> its array}.
  function many(n,attrs){
    const m=mesh(),geo=new THREE.InstancedBufferGeometry(),out={geo};
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(m.n*3),3));geo.setAttribute('a',new THREE.BufferAttribute(m.a,4));geo.setIndex(m.idx);
    for(const [k,s] of Object.entries(attrs)){const q=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);q.setUsage(THREE.DynamicDrawUsage);geo.setAttribute(k,q);out[k]=q;}
    geo.instanceCount=0;return out;
  }
  // The corner of the mesh for a creature with its body at hub, up, and feet f[3]; sets wp, wn, vt, vweb.
  const BODY=`
    attribute vec4 a;varying vec3 wp,wn;varying float vt,vweb,vid,vdark;
    vec3 curve(vec3 h,vec3 up,vec3 f,float s,float bow){vec3 m=(h+f)*.5+up*bow;return mix(mix(h,m,s),mix(m,f,s),s);}
    void bug(vec3 h,vec3 up,vec3 f0,vec3 f1,vec3 f2,float k){
      vec3 f=a.x<.5?f0:a.x<1.5?f1:f2,g=a.x<.5?f1:a.x<1.5?f2:f0;float bow=${(.34*SIZE).toFixed(3)}*k,s=a.y;
      vec3 c=curve(h,up,f,s,bow);vt=s;vweb=0.;
      if(a.w<-.5){
        vec3 T=normalize(curve(h,up,f,s+.05,bow)-curve(h,up,f,s-.05,bow)),S=normalize(cross(T,up)+vec3(1e-5)),B=cross(S,T);
        float r=${SIZE.toFixed(3)}*k*mix(.085,.022,s);wn=S*cos(a.z)+B*sin(a.z);wp=c+wn*r;
      }else{
        vec3 d=curve(h,up,g,s,bow);wp=mix(c,d,a.w)-up*.03*k*(1.-abs(a.w*2.-1.));wn=normalize(up+(wp-h)*.8);vweb=1.;vt=s*.5;
      }
    }`;
  // The skin, before light: pale, faint veins, legs dark at the claws, webs thinner and darker.
  const SKIN=`
    varying vec3 wp,wn;varying float vt,vweb,vid,vdark;uniform vec3 uSkin,uVein,uTip;
    vec3 skinAt(){
      vec3 c=uSkin*(.88+.24*fract(sin(vid*12.9898)*43758.5453));
      c=mix(c,uVein,smoothstep(.8,1.,abs(sin(wp.x*47.+sin(wp.y*39.+wp.z*23.)*2.3)))*(vweb>.5?.45:.25));
      c=mix(c,uTip,smoothstep(.55,.95,vt));return vweb>.5?c*.8:c;
    }`;
  // Packed bodies drawn flat, for what lies under the creatures: each cell of g one, three legs over the gaps.
  const PACKED=`
    vec2 h2(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5453);}
    vec3 packed(vec2 g,float t,float turn){
      vec2 c=floor(g),f=fract(g);float leg=0.,tip=0.,dome=0.,near=9.,id=0.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 o=vec2(float(i),float(j)),h=h2(c+o),pt=f-(o+.5+.28*vec2(sin(t*(1.3+2.*h.x)+6.28*h.y),cos(t*(1.1+2.*h.y)+6.28*h.x)));
        float hd=h.x*6.28+turn+sin(t*2.+h.y*9.)*.3,b=length(pt),web=.09+.3*pow(.5+.5*cos(3.*(atan(pt.y,pt.x)-hd)),1.6);
        if(b<web&&b<near){near=b;dome=1.-b/web;id=h.x;}
        for(int k=0;k<3;k++){
          float an=hd+2.0944*float(k)+.35*sin(t*9.+h.y*30.+float(k)*2.1);vec2 u=vec2(cos(an),sin(an));
          float al=dot(pt,u),ac=dot(pt,vec2(-u.y,u.x))-.06*sin(al*7.+t*5.+float(k)),L=.66+.1*h.y;
          if(al>.05&&al<L){float w=.1*(1.-al/L*.7),m=1.-smoothstep(w*.6,w,abs(ac));if(m>leg){leg=m;tip=al/L;}}
        }
      }
      vec3 col=mix(uSkin*.17,mix(uSkin*.62,uTip,smoothstep(.5,1.,tip)),leg);
      return mix(col,uSkin*(.34+.2*dome)*(.8+.4*id),step(.02,dome));
    }`;
  const colours=()=>({uSkin:{value:rgb(crystalRules.SKIN)},uVein:{value:rgb(crystalRules.VEIN)},uTip:{value:rgb(crystalRules.TIP)}});
  // The level's own lamps and haze, or a plain light.
  const light=look=>look?look.common+look.lightsGLSL:'vec3 lamps(vec3 p,vec3 N){return vec3(.35)*max(0.,N.y);}vec3 haze(vec3 c,vec3 p){return c;}';
  return {SIZE,many,BODY,SKIN,PACKED,colours,light};
})();

// Riders: creatures crawling over a face given in GLSL. place(vec2 q, float h): the point h m over it at q.
// Each: at (x, y on the face, which one, size), go (heading, speed, layer, dark).
// Its legs: each stands, then swings forward, a third of a stride apart.
const stageRiders = (n,o) => {
  const B=stageBugs,m=B.many(n,{at:4,go:4}),mesh=new THREE.Mesh(m.geo,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:o.uniforms,
    vertexShader:`uniform float uT;attribute vec4 at,go;${o.place}${B.BODY}
      ${o.move||'vec3 move(vec3 q,vec3 o){return q;}'}
      vec3 foot(float l,vec2 f,vec2 s,float k,float lie){
        float an=l*2.0944+.55,c=fract(uT*(1.3+go.y*1.2)+at.z*.37+l/3.),R=${(.6*B.SIZE).toFixed(3)}*k,st=.24*k*min(1.,go.y+.25);
        float up=c>.68?sin((c-.68)/.32*3.1416):0.,x=c<.68?1.-2.*c/.68:-1.+2.*(c-.68)/.32;
        return place(at.xy+f*(cos(an)*R+x*st)+s*sin(an)*R,.02+lie+up*.16*k);
      }
      void main(){
        float k=at.w;vid=at.z;vdark=go.w;
        if(k<.01){gl_Position=vec4(2.,2.,2.,1.);wp=wn=vec3(0.);vt=vweb=0.;return;}
        vec2 f=vec2(cos(go.x),sin(go.x)),s=vec2(-f.y,f.x);float lie=go.z*.15;
        vec3 o=place(at.xy,lie),up=normalize(cross(place(at.xy+vec2(0.,.2),lie)-o,place(at.xy+vec2(.2,0.),lie)-o));
        vec3 h=o+up*(${(.2*B.SIZE).toFixed(3)}*k*(1.+.35*sin(uT*5.3+at.z*3.1)));
        bug(h,up,foot(0.,f,s,k,lie),foot(1.,f,s,k,lie),foot(2.,f,s,k,lie),k);
        wp=move(wp,o);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:o.fragment}));
  mesh.frustumCulled=false;mesh.visible=false;return {mesh,...m};
};

// ---------- the ocean ----------
// o: stageSystem's, with state: {level, phase, t}. draw(dt, eye, bubble): once a frame.
function stageOcean(scene,o){
  const R=stageRules,B=stageBugs,{min,max,abs,sin,cos,hypot,PI,random,exp,floor,round,ceil}=Math,F=o.field,b=o.bounds,look=o.look,state=o.state;
  // The rock round the sheet: metres to it every CELL m at the ocean's height, FAR m either way, kept as a picture.
  const CELL=.25,FAR=2,NX=ceil((b.x1-b.x0)/CELL)+1,NZ=ceil((b.z1-b.z0)/CELL)+1,D=new Uint8Array(NX*NZ);
  const map=new THREE.DataTexture(D,NX,NZ,THREE.RedFormat,THREE.UnsignedByteType);map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;
  const U={...(look?look.U:{}),...B.colours(),uT:{value:0},uLevel:{value:-99},uBub:{value:new THREE.Vector4(0,-99,0,0)},uMap:{value:map}};
  const n4=x=>x<0?'('+x.toFixed(4)+')':x.toFixed(4),PLACE=`
    uniform float uLevel;uniform vec4 uBub;uniform sampler2D uMap;
    float rockAt(vec2 q){return texture2D(uMap,vec2((q.x-${n4(b.x0)})/${n4(CELL)}+.5,(q.y-${n4(b.z0)})/${n4(CELL)}+.5)/vec2(${NX}.,${NZ}.)).r*${n4(2*FAR)}-${n4(FAR)};}
    float high(vec2 q){
      float y=uLevel+${n4(R.HEAVE)}*(.45*sin(.9*q.x+1.3*uT)+.35*sin(1.1*q.y-1.7*uT+.6)+.2*sin(.7*(q.x+q.y)+2.3*uT+1.9));
      float k=1.-clamp(rockAt(q)/${n4(R.HEAP_AT)},0.,1.);y+=${n4(R.HEAP)}*k*k*(3.-2.*k);
      if(uBub.w>0.){float d=length(q-uBub.xz);if(d<uBub.w+1.){float m=min(d,uBub.w),e=max(0.,d-uBub.w);y=min(y,uBub.y-sqrt(max(0.,uBub.w*uBub.w-m*m))-${n4(R.GAP)}+e*e*3.);}}
      return y;
    }
    vec3 place(vec2 q,float h){return vec3(q.x,high(q)+h,q.y);}`;
  const LIT=`vec3 lit(vec3 c,vec3 p,vec3 N){return haze(c*(mix(vec3(.2,.22,.21),vec3(.5,.52,.48),N.y*.5+.5)+lamps(p,N)*.9),p);}`;

  // ---------- the sheet ----------
  const W=(NX-1)*CELL,H=(NZ-1)*CELL;
  const sheet=new THREE.Mesh(new THREE.PlaneGeometry(W,H,NX-1,NZ-1).rotateX(-PI/2).translate(b.x0+W/2,0,b.z0+H/2),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,
    vertexShader:`uniform float uT;${PLACE}varying vec3 wp,wn;varying float vd;
      void main(){vec2 q=position.xz;vd=rockAt(q);wp=place(q,0.);wn=normalize(cross(place(q+vec2(0.,.2),0.)-wp,place(q+vec2(.2,0.),0.)-wp));gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:look_()+`uniform float uT;uniform vec3 uSkin,uVein,uTip;varying vec3 wp,wn;varying float vd;${B.PACKED}${LIT}
      void main(){
        if(vd<-1.1)discard;
        if(!gl_FrontFacing){gl_FragColor=vec4(.02,.018,.018,1.);return;}
        gl_FragColor=vec4(lit(packed(wp.xz*1.9+.35*sin(vec2(uT*.31,uT*.23)+wp.zx*.5),uT,0.)*.9,wp,normalize(wn)),1.);
      }`}));
  function look_(){return B.light(look);}
  sheet.frustumCulled=false;sheet.visible=false;scene.add(sheet);

  // ---------- the creatures on it ----------
  // DENSE: how many on a square metre, in three layers, the lowest half sunk and darker.
  const DENSE=9.5,N=2000;
  const SKIN=look_()+B.SKIN+LIT+`
    void main(){vec3 N=normalize(wn),V=normalize(cameraPosition-wp);if(dot(N,V)<0.)N=-N;
      float edge=pow(1.-max(0.,dot(N,V)),3.);gl_FragColor=vec4(lit(skinAt()*vdark*1.12,wp,N)+vec3(.1,.11,.13)*edge*vdark,1.);}`;
  const rid=stageRiders(N,{uniforms:U,place:PLACE,fragment:SKIN});scene.add(rid.mesh);
  const list=[];for(let i=0;i<N;i++)list.push({x:0,z:0,yaw:random()*2*PI,v:.2+random()*.7,turn:(random()-.5)*2.4,size:0,want:.8+random()*.35,on:false,left:random()*8});
  const cellAt=(x,z)=>{const i=round((x-b.x0)/CELL),k=round((z-b.z0)/CELL);return i<0||k<0||i>=NX||k>=NZ?-1:k*NX+i;};
  const off=i=>i<0?-FAR:D[i]/255*2*FAR-FAR;
  // The map, a few rows a frame; open: cells the ocean fills, counted row by row.
  let row=0,open=0,seen=0,passes=0;const free=[];let next=[];// (free: those by the rock are in it more often)
  function survey(rows){
    const y=state.level+.1;
    for(let r=0;r<rows;r++){
      const z=b.z0+row*CELL;
      for(let i=0;i<NX;i++){const d=F(b.x0+i*CELL,y,z);D[row*NX+i]=max(0,min(255,(d+FAR)/(2*FAR)*255));if(d>-.1){seen++;next.push(row*NX+i);if(d<.6)next.push(row*NX+i);}}
      if(++row>=NZ){row=0;open=seen;seen=0;free.length=0;for(const c of next)free.push(c);next.length=0;passes++;}
    }
    map.needsUpdate=true;
  }
  function crawl(dt){
    const most=min(N,round(open*CELL*CELL*DENSE)),A=rid.at.array,G=rid.go.array;
    for(let i=0;i<N;i++){
      const r=list[i];
      if(r.on){
        r.yaw+=(r.turn+sin(state.t*.7+i))*dt;const x=r.x+cos(r.yaw)*r.v*dt,z=r.z+sin(r.yaw)*r.v*dt,d=off(cellAt(x,z));
        // At the rock it turns back; where the rock has closed in it is gone.
        if(d>-.05||d>off(cellAt(r.x,r.z))){r.x=x;r.z=z;}else r.yaw+=(i%2?3:-3)*dt;
        // Now and then one sinks and another comes up elsewhere, so they stay spread as the cave widens and turns.
        if((r.left-=dt)<0||off(cellAt(r.x,r.z))<-.3||i>=most)r.on=false;
        r.size=min(1,r.size+dt*2.5);
      }else{
        r.size=max(0,r.size-dt*4);
        if(!r.size&&i<most&&free.length){const c=free[floor(random()*free.length)];r.x=b.x0+(c%NX+random()-.5)*CELL;r.z=b.z0+(floor(c/NX)+random()-.5)*CELL;r.on=true;r.left=4+random()*6;}
      }
      const k=i*4,on=i%3;A[k]=r.x;A[k+1]=r.z;A[k+2]=i;A[k+3]=r.size*r.want;G[k]=r.yaw;G[k+1]=r.v;G[k+2]=on-.6-(1-r.size)*2.5;G[k+3]=[.5,.76,1][on];
    }
    rid.geo.instanceCount=min(N,most+300);rid.at.needsUpdate=rid.go.needsUpdate=true;
  }

  // ---------- the fringe: creatures on the walls, up to AHEAD m over the ocean ----------
  const FR=44,AHEAD=1.7,REACH=.62*B.SIZE,fr=B.many(FR,{hub:4,up:4,f0:3,f1:3,f2:3}),walls=[];
  const fringe=new THREE.Mesh(fr.geo,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,
    vertexShader:`attribute vec4 hub,up;attribute vec3 f0,f1,f2;${B.BODY}
      void main(){vid=up.w;vdark=1.;bug(hub.xyz,up.xyz,f0,f1,f2,hub.w);if(hub.w<.01)wp=vec3(0.,-999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,fragmentShader:SKIN}));
  fringe.frustumCulled=false;fringe.visible=false;scene.add(fringe);
  for(let i=0;i<FR;i++)walls.push({on:false,wait:random()*2,p:null,n:null,f:null,feet:null,size:0,v:1.1+random()*.8,turn:0,id:i,over:AHEAD*(.25+.75*random())});
  const E=.12;
  function normal(p){const [x,y,z]=p,a=F(x+E,y,z)-F(x-E,y,z),c=F(x,y+E,z)-F(x,y-E,z),d=F(x,y,z+E)-F(x,y,z-E),l=hypot(a,c,d)||1;return [a/l,c/l,d/l];}
  function snap(p){for(let i=0;i<3;i++){const d=F(p[0],p[1],p[2]);if(abs(d)<.01)break;const n=normal(p);p=[p[0]-n[0]*d,p[1]-n[1]*d,p[2]-n[2]*d];}return p;}
  const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],add=(u,v,k)=>[u[0]+v[0]*k,u[1]+v[1]*k,u[2]+v[2]*k],cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const flat=(f,n)=>{const g=add(f,n,-dot(f,n)),l=hypot(...g);return l>1e-3?[g[0]/l,g[1]/l,g[2]/l]:null;};
  const ideal=(c,i,lead)=>{const an=i*2.0944+.55,s=cross(c.n,c.f),q=add(add(c.p,c.f,cos(an)*REACH+lead),s,sin(an)*REACH);return snap(add(q,c.n,.05));};
  // Out of the ocean at its edge, on rock steep enough to be a wall.
  function rise(c,edge){
    for(let t=0;t<8;t++){
      const i=free.length?free[floor(random()*free.length)]:-1;if(i<0)return;
      const a=random()*2*PI;let x=b.x0+(i%NX)*CELL,z=b.z0+floor(i/NX)*CELL,d;for(let k=0;k<20&&(d=F(x,edge,z))>.05;k++){x+=cos(a)*max(.08,d*.8);z+=sin(a)*max(.08,d*.8);}
      if(d>.1)continue;
      const p=snap([x,edge,z]),n=normal(p);if(abs(n[1])>.8||abs(p[1]-edge)>.4)continue;
      Object.assign(c,{on:true,p,n,f:flat([0,1,0],n)||[1,0,0],size:0,step:-1,s:0,turn:0,t:0});c.feet=[0,1,2].map(k=>ideal(c,k,0));return;
    }
  }
  function climb(dt,most,bub){
    // Before 0:00 they come out of the floor.
    const sea=max(state.level,o.bottom+.05),a=[0,1,2].map(i=>fr['f'+i].array),A=fr.hub.array,P=fr.up.array;
    for(const c of walls){
      const j=c.id;
      if(!c.on){c.size=0;if(j<most&&(c.wait-=dt)<=0){c.wait=.15+random()*.5;rise(c,sea+.1);}}
      else{
        c.t+=dt;const over=c.p[1]-sea,out=over<-.35||j>=most||bub&&hypot(c.p[0]-bub.c[0],c.p[1]-bub.c[1],c.p[2]-bub.c[2])<bub.r+.3;
        c.size=max(0,min(1,c.size+(out?-4:3)*dt));if(out&&!c.size){c.on=false;c.wait=random()*.6;A[j*4+3]=0;continue;}
        // Up while it is low, then along the wall and down again; each on its own winding line. In fits and starts.
        const far=c.over*(state.sea?1:1.8),lift=over>far?-.8:over<far*.6?1.2:.15,way=flat([0,lift,0],c.n)||c.f,s=cross(c.n,c.f),w=sin(state.t*.9+j*2.4)*.9;
        const to=flat([c.f[0]+(way[0]*abs(lift)*2.2+s[0]*w)*dt*2,c.f[1]+(way[1]*abs(lift)*2.2+s[1]*w)*dt*2,c.f[2]+(way[2]*abs(lift)*2.2+s[2]*w)*dt*2],c.n)||c.f;
        const go=c.v*(.35+.65*max(0,sin(state.t*3.1+j*1.7)))*(over<0?1.5:1);
        c.p=snap(add(c.p,to,go*dt));const m=normal(c.p),e=1-exp(-dt*12);c.n=[0,1,2].map(i=>c.n[i]+(m[i]-c.n[i])*e);const l=hypot(...c.n)||1;c.n=c.n.map(v=>v/l);c.f=flat(to,c.n)||c.f;
        // One foot at a time: the one furthest from its place swings over to a little ahead of it.
        if(c.step>=0){
          c.s+=dt/.13;const k=min(1,c.s),q=[0,1,2].map(i=>c.from[i]+(c.to[i]-c.from[i])*k);c.feet[c.step]=add(q,c.n,.13*sin(PI*k));if(k>=1){c.feet[c.step]=c.to;c.last=c.step;c.step=-1;}
        }else{
          let w=-1,far=.16;for(let i=0;i<3;i++){const an=i*2.0944+.55,r=cross(c.n,c.f),q=add(add(c.p,c.f,cos(an)*REACH),r,sin(an)*REACH),u=hypot(q[0]-c.feet[i][0],q[1]-c.feet[i][1],q[2]-c.feet[i][2]);if(u>far){far=u;w=i;}}
          if(w>=0){c.step=w;c.s=0;c.from=c.feet[w];c.to=ideal(c,w,.2);}
        }
        const hb=add(c.p,c.n,.17*c.size+.02*sin(state.t*9+j));A.set(hb,j*4);P.set(c.n,j*4);P[j*4+3]=j+.5;for(let i=0;i<3;i++)a[i].set(c.feet[i],j*3);
      }
      A[j*4+3]=c.on?c.size:0;
    }
    for(const k of ['hub','up','f0','f1','f2'])fr[k].needsUpdate=true;fr.geo.instanceCount=FR;
  }
  // One of them on your body.
  const touches=p=>walls.some(c=>c.on&&c.size>.6&&hypot(c.p[0]-p.x,c.p[2]-p.z)<.42&&c.p[1]>p.y-.1&&c.p[1]<p.y+1.8);

  // ---------- dust shaken from the rock ----------
  const DN=140,dp=new Float32Array(DN*3).fill(-999),dv=new Float32Array(DN),dl=new Float32Array(DN),dg=new THREE.BufferGeometry();let di=0;
  dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('life',new THREE.BufferAttribute(dl,1));
  const motes=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:{fine:typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1}},transparent:true,depthWrite:false,
    vertexShader:'uniform float fine;attribute float life;varying float k;void main(){k=life;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=fine*clamp(14./max(.3,-v.z),1.,5.);}',
    fragmentShader:'varying float k;void main(){if(k<=0.)discard;gl_FragColor=vec4(.62,.58,.48,.6*min(1.,k));}'}));
  motes.frustumCulled=false;scene.add(motes);
  function dust(p,k=1){
    for(let n=round(55*k);n--;){
      const a=random()*2*PI,r=.6+random()*3.2,x=p.x+cos(a)*r,z=p.z+sin(a)*r;let y=p.y+1.2;if(F(x,y,z)<=.05)continue;
      while(y<p.y+6&&F(x,y,z)>.06)y+=max(.06,F(x,y,z)*.8);
      const i=di++%DN;dp.set([x,y-.08,z],i*3);dv[i]=-random()*.3;dl[i]=1.2+random()*1.4;
    }
  }

  function draw(dt,eye,bub){
    const s=state,sea=s.sea>0,warn=s.phase==='warn';U.uT.value=s.t;U.uLevel.value=s.level;
    U.uBub.value.set(bub?bub.c[0]:0,bub?bub.c[1]:-99,bub?bub.c[2]:0,bub?bub.r:0);
    sheet.visible=rid.mesh.visible=sea;fringe.visible=sea||warn;
    if(sea||warn){
      if(warn){const y=s.level;s.level=o.bottom+.2;survey(ceil(NZ/20));s.level=y;}else survey(passes?ceil(NZ/6):NZ);
      if(sea)crawl(dt);climb(dt,s.phase==='clear'?0:sea?FR:round(FR*.45*(1-s.left/R.WARN)+2),bub);
    }
    let any=false;for(let i=0;i<DN;i++)if(dl[i]>0){any=true;dl[i]-=dt;dv[i]-=2.4*dt;dp[i*3+1]+=dv[i]*dt;}
    motes.visible=any;if(any)dg.attributes.position.needsUpdate=dg.attributes.life.needsUpdate=true;
  }
  function reset(){for(const r of list){r.on=false;r.size=0;}for(const c of walls){c.on=false;c.size=0;c.wait=random()*2;}fr.hub.array.fill(0);dl.fill(0);row=seen=open=passes=0;free.length=next.length=0;D.fill(0);sheet.visible=rid.mesh.visible=fringe.visible=motes.visible=false;}
  return {draw,reset,dust,touches,meshes:[sheet,rid.mesh,fringe,motes],sheet,riders:rid.mesh,fringe,walls,list,get open(){return open*CELL*CELL;}};
}

// ---------- the bugs on a safe room's shield ----------
// o: {mouth: {centre: [x,y,z], w, h, normal: [x,y,z] out of the room} or shield: {c: [x,y,z], r, normal}, onCovered}.
// Put the mouth's middle on the shield: the bugs are on its far side. close(sec): they pile up over it from below until
// nothing is left open (full; then onCovered: where a next stage could be loaded); close(0): at once. burst(): they are thrown
// off and fall. k: 0 open .. 1 covered. update(dt) each step; render() once a frame. quiet: no sound.
// The room's lamps light them, not the cave: past them there is only black.
function stageCover(scene,o){
  const B=stageBugs,{min,max,sin,cos,PI,random,sqrt,hypot,round}=Math,V=THREE.Vector3,m=o.mouth,ball=o.shield,q=m||ball;
  const N=new V(...(q.normal||[0,0,1])).normalize(),X=new V(0,1,0).cross(N);if(X.lengthSq()<1e-4)X.set(1,0,0);X.normalize();const Y=new V().crossVectors(N,X);
  // RIM: how far they lie over the mouth's edge; half: the face's half size.
  const RIM=.6,C=new V(...(m?m.centre:ball.c)),RAD=ball&&!m?ball.r:0,half=RAD?[RAD*.95,RAD*.95]:[m.w/2+RIM,m.h/2+RIM];
  const n4=x=>x<0?'('+x.toFixed(4)+')':x.toFixed(4),U={...B.colours(),uT:{value:random()*50},uK:{value:0},uGo:{value:-1},uC:{value:C},uX:{value:X},uY:{value:Y},uN:{value:N}};
  const PLACE=`uniform vec3 uC,uX,uY,uN;
    vec3 place(vec2 q,float h){${RAD?`float r=length(q),a=r/${n4(RAD)};vec3 d=uN*cos(a)+(r>1e-4?(uX*q.x+uY*q.y)/r:uX)*sin(a);return uC+d*(${n4(RAD)}+h);`
      :`return uC+uX*q.x+uY*q.y+uN*(h+.07+.05*sin(q.x*2.1+uT*.9)*sin(q.y*1.9-uT*.7));`}}`;
  // The front they climb behind: from under the lower edge to over the upper, ragged.
  const FRONT=`uniform float uK;float front(float x){return mix(${n4(-half[1]-.7)},${n4(half[1]+.7)},uK)+.3*sin(x*2.3+1.)+.2*sin(x*5.1+uT*2.);}`;
  // Behind them all: a closed black wall of more bodies; past the mouth's edge it bends back into the rock.
  const back=new THREE.Mesh(RAD?new THREE.SphereGeometry(1,64,40):new THREE.PlaneGeometry(2*half[0],2*half[1],40,32),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:U,
    vertexShader:`uniform float uT;${PLACE}varying vec2 q;varying vec3 wp;
      void main(){${RAD?`wp=uC+position*${n4(RAD+.42)};vec3 d=position;float c=dot(d,uN);vec2 s=vec2(dot(d,uX),dot(d,uY));q=s/max(1e-4,length(s))*acos(clamp(c,-1.,1.))*${n4(RAD)};`
        :`q=position.xy;vec2 e=max(vec2(0.),abs(q)-vec2(${n4(half[0]-RIM)},${n4(half[1]-RIM)}))/${n4(RIM)};float k=max(e.x,e.y);wp=place(q,.42-.95*k*k);`}
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`uniform float uT,uGo;uniform vec3 uSkin,uVein,uTip;varying vec2 q;varying vec3 wp;${FRONT}${B.PACKED}
      void main(){
        if(uK<1.&&q.y>front(q.x))discard;
        // Thrown off: gone in an instant, in specks.
        if(uGo>=0.&&h2(floor(q*16.)).x<uGo*7.)discard;
        vec3 far=packed(q*2.9+7.+vec2(uT*.12,sin(uT*.2)*.4),uT*.8,1.),near=packed(q*2.1+vec2(sin(uT*.17)*.4,uT*.1),uT,0.);
        gl_FragColor=vec4(far*.22+near*.4,1.);
      }`}));
  back.frustumCulled=false;back.visible=false;scene.add(back);
  // Three layers: pressed against the shield, and two darker behind.
  const area=RAD?PI*half[0]*half[1]:4*half[0]*half[1],COUNT=min(1200,round(area*11));
  const rid=stageRiders(COUNT,{uniforms:U,place:PLACE,
    move:`uniform float uGo;vec3 move(vec3 q,vec3 o){
      if(uGo<0.)return q;
      float r=fract(sin(at.z*7.77)*4375.5),r2=fract(r*57.3),s=max(0.,uGo-r2*.12),a=s*(4.+7.*r);vec3 e=q-o,k=normalize(vec3(r-.5,r2-.5,.3));
      e=e*cos(a)+cross(k,e)*sin(a)+k*dot(k,e)*(1.-cos(a));
      return o+e*smoothstep(2.,1.5,s)+uN*(2.+5.*r)*s+uX*(r2-.5)*5.*s+vec3(0.,(1.+2.5*r2)*s-7.*s*s,0.);}`,
    fragment:B.SKIN+`uniform vec3 uN;uniform float uGo;
      void main(){vec3 N=normalize(wn),V=normalize(cameraPosition-wp);if(dot(N,V)<0.)N=-N;
        float l=.32+.62*max(0.,dot(N,-uN))+.2*max(0.,N.y),e=pow(1.-max(0.,dot(N,V)),3.);gl_FragColor=vec4((skinAt()*l+vec3(.07,.08,.1)*e)*vdark,1.);}`});
  scene.add(rid.mesh);
  const list=[];for(let i=0;i<COUNT;i++){const layer=i%3,x=(random()*2-1)*(half[0]-.2),y=(random()*2-1)*(half[1]-.2);
    list.push({x,y,yaw:random()*2*PI,v:.12+random()*.5,turn:(random()-.5)*2,layer,thr:.8*(y+half[1])/(2*half[1])+.17*random(),size:0,want:.72+random()*.4,off:-1});}
  // knock: how long until another climbs into the place of one shot off (s). (It swells and bursts: burst.js.)
  const BACK=1.3;
  const state={k:0,full:false,closing:0,gone:-1};
  function crawl(dt){
    const A=rid.at.array,G=rid.go.array,DARK=[.66,.36,.17];
    list.forEach((c,i)=>{
      c.yaw+=(c.turn+sin(U.uT.value*.8+i))*dt;c.x+=cos(c.yaw)*c.v*dt;c.y+=sin(c.yaw)*c.v*dt;
      if(Math.abs(c.x)>half[0]-.15){c.x=max(.15-half[0],min(half[0]-.15,c.x));c.yaw=PI-c.yaw;}if(Math.abs(c.y)>half[1]-.15){c.y=max(.15-half[1],min(half[1]-.15,c.y));c.yaw=-c.yaw;}
      if(state.gone<0)c.size=max(0,min(1,(state.k-c.thr)/.03*(state.k>=1?9:1)));
      if(c.off>=0){c.off+=dt;c.size*=c.off<burstRules.SWELL?burstRules.swell(c.off/burstRules.SWELL):max(0,(c.off-BACK)/.5);if(c.off>BACK+.5)c.off=-1;}
      const k=i*4,e=1-c.size;A[k]=c.x;A[k+1]=c.y-max(0,e)*.9;A[k+2]=i;A[k+3]=c.size*c.want;G[k]=c.yaw;G[k+1]=c.v;G[k+2]=c.layer*.85;G[k+3]=DARK[c.layer];
    });
    rid.geo.instanceCount=COUNT;rid.at.needsUpdate=rid.go.needsUpdate=true;
  }
  function done(){state.k=1;state.closing=0;state.full=true;if(o.onCovered)o.onCovered();}
  function close(sec=2.5){if(state.full)return;if(state.gone>=0){state.gone=-1;state.k=0;}if(sec>0)state.closing=sec;else done();}
  function burst(){if(!state.k||state.gone>=0)return;state.closing=0;state.full=false;state.gone=0;if(!o.quiet&&typeof audio!=='undefined'&&audio.stageBurst)audio.stageBurst();}
  function reset(){Object.assign(state,{k:0,full:false,closing:0,gone:-1});for(const c of list)c.off=-1;}
  // A shot or a blast at a mouth's cover. meets(o, d): metres along a ray to where it goes through them, or null.
  // knock(at, r): the creature nearest to a point within r m of it is shot off, or all of them; where they were.
  // (Another climbs into the gap.)
  function meets(o,d){
    if(!m||!state.k||state.gone>=0)return null;
    const e=C.clone().sub({x:o[0],y:o[1],z:o[2]}),n=d[0]*N.x+d[1]*N.y+d[2]*N.z,t=(e.dot(N)+.1)/n;if(!(t>0))return null;
    const x=(d[0]*t-e.x)*X.x+(d[1]*t-e.y)*X.y+(d[2]*t-e.z)*X.z,y=(d[0]*t-e.x)*Y.x+(d[1]*t-e.y)*Y.y+(d[2]*t-e.z)*Y.z;
    return Math.abs(x)<half[0]&&Math.abs(y)<half[1]&&(y+half[1])/(2*half[1])<state.k?t:null;
  }
  function knock(at,r=.45,all=false){
    if(!m||!state.k||state.gone>=0)return [];
    const e=new V(at[0],at[1],at[2]).sub(C),x=e.dot(X),y=e.dot(Y),z=e.dot(N),far=c=>hypot(c.x-x,c.y-y,all?z:0)+(all?0:c.layer*.1);
    let hit=list.filter(c=>c.off<0&&c.size>.5&&far(c)<r);if(!all&&hit.length>1)hit=[hit.reduce((a,b)=>far(b)<far(a)?b:a)];
    return hit.map(c=>{c.off=0;return C.clone().addScaledVector(X,c.x).addScaledVector(Y,c.y).addScaledVector(N,.1);});
  }
  let vdt=0;
  function update(dt){
    vdt+=dt;
    if(state.closing){state.k+=dt/state.closing;if(state.k>=1)done();}
    if(state.gone>=0&&(state.gone+=dt)>2.2)reset();
  }
  function render(){
    const dt=min(.1,vdt),on=state.k>0;vdt=0;U.uT.value+=dt;U.uK.value=state.k;U.uGo.value=state.gone;
    back.visible=on&&state.gone<.15;rid.mesh.visible=on;if(on)crawl(dt);
    if(!o.quiet&&typeof audio!=='undefined'&&audio.stageCrawl)audio.stageCrawl(state.gone<0?state.k:0,.85);
  }
  return {close,burst,reset,update,render,meets,knock,list,back,riders:rid.mesh,get k(){return state.gone<0?state.k:0;},get full(){return state.full;},get gone(){return state.gone>=0;}};
}

// ---------- death: creatures over your view ----------
// The bugs of a shield closing right before your eyes, and latch.js's clingers over them, every place filled at once.
function stageDeath(){
  const {random}=Math,cover=typeof latchCover==='function'?latchCover({big:false}):null;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,16/9,.05,20),bugs=stageCover(scene,{mouth:{centre:[0,0,-1.05],w:2.9,h:1.6,normal:[0,0,-1]},quiet:true});
  const clear=()=>{if(cover)cover.clear();bugs.reset();};
  return {start(){clear();bugs.close(.75);},clear,
    // over: YOU DIED shows: no more eating is heard.
    update(dt,over=false){bugs.update(dt);if(cover){if(cover.list.length<latchRules.MAX_ON&&random()<dt*24)cover.jumpOn('small');cover.update(dt,dt,over);}},
    look(dx){if(cover)cover.look(dx*.1);},
    ready(renderer){renderer.compile(scene,cam);},
    render(renderer,camera){
      if(camera&&cam.aspect!==camera.aspect){cam.aspect=camera.aspect;cam.updateProjectionMatrix();}
      bugs.render();const was=renderer.autoClear;renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=was;
      if(cover){if(cover.view)cover.view(camera);cover.render(renderer,camera);}
    },cover,bugs};
}
