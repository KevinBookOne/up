'use strict';
// WHAT GROWS ON THE ROCK OF THE ROOM OF BORDERS (edge-leg.js), and tells of the wind: grass in the cracks and on the ledges, low bushes, vines that hang from his armour. Where the storm blows they lie flat along the rock, the way it blows, and flutter: one sees it
// from inside. Only what is near you is drawn. Browser only. -> {view(camera, dt)}.
function edgeGrow(scene,level){
  const L=edgeLeg,K=level.look,{U,common,light}=K,{M,deg,ease,hash,PLATES}=L,C=level.borders,{min,max,abs,sin,cos,hypot,atan2,floor,round,sqrt,PI}=Math;
  let seed=9917;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rand();
  // The wind at a place of the rock: a way, as long as it is strong (0..1).
  function wind(f,y,n){const k=edgeRules.ease(-2.4,1.6,C.sense(f,y));if(k<=0)return [0,0,0];const q=C.storm(f,y);const l=hypot(n[0],n[2])||1,x=-n[2]/l,z=n[0]/l,s=x*cos(f*deg)+z*sin(f*deg)>0?1:-1;return [x*s*q.u*k,q.v*k,z*s*q.u*k];}
  function field(shape,what,all,near,vertex,fragment){
    const g=new THREE.InstancedBufferGeometry(),size=Object.values(what).reduce((a,b)=>a+b,0),n=all.length/size,buf={};for(const k in shape)if(k!=='index')g.setAttribute(k,shape[k]);g.setIndex(shape.index);
    for(const k in what){buf[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*what[k]),what[k]);buf[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,buf[k]);}
    const o=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:vertex,fragmentShader:fragment}));o.frustumCulled=false;scene.add(o);let was=null;
    return {mesh:o,n,pick(c){
      if(was&&hypot(c.x-was[0],c.y-was[1],c.z-was[2])<1.1)return;was=[c.x,c.y,c.z];let m=0;
      for(let i=0;i<n;i++){let q=i*size;if((all[q]-c.x)**2+(all[q+1]-c.y)**2+(all[q+2]-c.z)**2>near*near)continue;for(const k in what){const w=what[k],b=buf[k].array;for(let j=0;j<w;j++)b[m*w+j]=all[q+j];q+=w;}m++;}
      g.instanceCount=m;for(const k in what)buf[k].needsUpdate=true;}};
  }
  const bend=`vec3 gusty(vec3 w,vec3 at,float dice){float k=length(w);if(k<.002)return vec3(0.);float g=.78+.22*sin(t*3.1-dot(at,w/k)*.9)+.16*sin(t*7.7-dot(at,w/k)*2.1+dice*3.);return w*g;}`;

  // ---------- tufts and bushes: they stand out of the rock at you ----------
  const tufts=[],F=level.F,sunlit=(x,y,z,n)=>K.shade(x,y,z,n);
  function tuft(x,y,z,n,len,kind,f){const s=sunlit(x+n[0]*.06,y+n[1]*.06,z+n[2]*.06,n),k=A(.8,1.2),dry=rand(),g=edgeRules.ease(0,6,C.sense(f,y)),tone=kind===2?[.20*k,.29*k,.09*k]:kind===1?[.15*k,.27*k,.08*k]:dry<.45+.4*g?[.52*k,.46*k,.21*k]:[.29*k,.38*k,.12*k];tufts.push(x-n[0]*.015,y,z-n[2]*.015,len,...n,rand(),...tone,kind,...wind(f,y,n),s[2]*.98+.01+floor(s[0]*20));}
  const free=(f,y)=>{const a=level.armour(f,y);return a.d>.12;};
  // In the cracks between his boulders, a little everywhere; more where the storm blows: there one must see it.
  for(let i=0;i<15000;i++){
    const f=rand()*360,y=A(-2,56),a=C.beyond(f,y);if(!free(f,y))continue;const windy=C.calm(f,y)<1&&a<17;if(a>17&&rand()<.75)continue;
    const o=L.on(f,y),b=level.boulder(f,y,o.x,o.z),crack=1-min(1,b.edge/.45);if(rand()>(windy?.30:.10)+.75*crack)continue;const w=level.wallAt(f,y);if(abs(w.n[1])>.93||w.y>56)continue;
    // Where one climbs nothing is in the way of hands and eyes: only beside the way.
    if(C.beyond(f,y)<.35)continue;
    const kind=rand()<(windy?.13:.05)?2:rand()<.24?1:0;tuft(w.x,w.y,w.z,w.n,kind===2?A(.30,.55):kind===1?A(.14,.26):A(.10,.24),kind,f);
  }
  // On what one stands on.
  for(const [i,q] of level.RESTS.entries()){if(q.kind==='pin')continue;const wide=q.kind==='crown'?0:q.w||1.5,n=q.kind==='start'?120:40;
    for(let k=0;k<n;k++){const f=q.f+A(-wide,wide)*1.05/M,o=L.on(f,q.y,A(.1,(q.d||1.4)*1.1)),y=level.floorAt(o.x,o.z,q.y+.5);if(abs(y-q.y)>.4)continue;const m=level.normal(o.x,y,o.z,.1);if(m[1]<.7)continue;const rim=abs(level.F(o.x+o.nx*.35,y-.25,o.z+o.nz*.35))>.12;if(!rim)continue;tuft(o.x,y,o.z,m,A(.07,.16),rand()<.12?1:0,f);}}
  // On the walks behind the battlements: in the joints.
  for(const p of PLATES){if(!p.crown)continue;for(let k=0;k<90;k++){const f=A(...p.crown),e=rand()<.5?A(.1,.35):A(1.35,1.6),o=L.on(f,p.y1,e),y=level.floorAt(o.x,o.z,p.y1+.3);if(abs(y-p.y1)>.2)continue;tuft(o.x,y,o.z,[0,1,0],A(.08,.2),rand()<.2?1:0,f);}}
  const tuftsAt=(()=>{
    const a=[],idx=[],B=11,S=4;for(let i=0;i<B;i++){const b=a.length/4;for(let k=0;k<=S;k++){a.push(i,k/S,-1,0,i,k/S,1,0);if(k){const q=b+k*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}}
    // (A bush: leaves along its twigs.)
    for(let i=0;i<B;i++)for(let j=0;j<4;j++)for(const side of [-1,1]){const b=a.length/4,s=.34+j*.19;a.push(i,s,side*.0,1,i,s+.05,side*.5,2,i,s-.03,side*.55,3,i,s+.02,side*1,4);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field({position:new THREE.Float32BufferAttribute(new Float32Array(a.length/4*3),3),a:new THREE.Float32BufferAttribute(a,4),index:idx},{at:4,nor:4,tone:4,wind:4},tufts,17,
      common+bend+`attribute vec4 a,at,nor,tone,wind;varying vec3 c,p,g;varying vec2 lit;float die(float x){return fract(sin(x*12.9898+nor.w*78.233)*43758.5453);}
      void main(){
        vec3 n=nor.xyz,X=normalize(cross(abs(n.y)>.8?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),Y=cross(n,X);float h=die(a.x),k=die(a.x+9.),an=a.x*.571+h*2.,bush=step(1.5,tone.w),fern=step(.5,tone.w)*(1.-bush),leaf=step(.5,a.w),on=(1.-leaf*(1.-bush))*(1.-fern*step(6.5,a.x))*(1.-bush*step(7.5,a.x));
        vec3 r=normalize(n*(.62+.5*k)+vec3(0.,.34,0.)+(X*cos(an)+Y*sin(an))*(.32+.5*h)*(1.+.5*bush));
        vec3 T=gusty(wind.xyz,at.xyz,nor.w)*4.2;float blow=length(T);T+=.06*vec3(sin(t*2.1+an*3.),sin(t*1.7+h*20.),cos(t*1.9+k*20.));T+=normalize(cross(n,T)+1e-4)*sin(t*(17.+9.*h)+an*5.+a.y*3.)*.11*blow*a.y;
        // Never into the rock; flat along it.
        float in_=dot(T,n);T-=n*in_*.9;r=normalize(r-n*dot(r,n)*clamp(blow*.24,0.,.80));
        float far=length(cameraPosition-at.xyz),wide=1.+max(0.,far-1.2)*.26,s=a.y,len=at.w*(.62+.6*k)*(1.-smoothstep(12.5,16.5,far))*on*smoothstep(.25,1.1,far);vec3 d=normalize(r+T*min(1.,s*1.6)+vec3(0.,-.2*s*s,0.));p=at.xyz+d*s*len+n*.02;
        vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5);g=n;
        if(leaf>.5){float q=an*1.7+a.y*30.,ww=.17*len*(.75+.6*die(a.x*7.+s*11.));vec3 z=normalize(X*cos(q)+Y*sin(q)+n*.4+d*.6);p+=(z*a.z+d*(a.w<1.5?-.0:a.w<2.5?.30:a.w<3.5?-.25:.0))*ww;c=tone.rgb*(.75+.65*die(a.x*3.+s*17.))*(1.+.12*a.z);}
        else{p+=side*a.z*min(wide,3.)*mix(mix(.0046,.0115*(1.15-abs(s-.42)*1.6),fern),.0055,bush)*(1.-.82*s*(1.-fern));c=mix(tone.rgb*(.5+.9*s)*(.8+.4*h),vec3(.23,.17,.11),bush);}
        float sky=floor(wind.w)/20.;lit=vec2(sky,fract(wind.w));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      common+light+`varying vec3 c,p,g;varying vec2 lit;void main(){vec3 l=mix(vec3(.62,.55,.48),vec3(.74,.80,.88),.6)*(.30+.70*lit.x)+vec3(1.55,1.08,.66)*lit.y*(.35+.5*max(0.,dot(g,sun)))+glows(p,g,0.);gl_FragColor=vec4(air(soft(c*l*1.25),p),1.);}`);})();

  // ---------- vines ----------
  const vines=[],vine=(x,y,z,n,len,f,s)=>{const k=A(.75,1.2),dry=rand()<.2;vines.push(x+n[0]*.03,y,z+n[2]*.03,len,...n,rand(),...(dry?[.36*k,.27*k,.15*k]:[.19*k,.31*k,.09*k]),A(.007,.012),...wind(f,y-len*.5,n),s[2]*.98+.01+floor(s[0]*20));};
  // From the walks and the walls' upper edges, from under the ledges, and here and there out of a crack.
  for(const p of PLATES)if(p.kind==='wall'){for(let i=0;i<(p.id?64:80);i++){const f=p.crown[0]+rand()*(p.crown[1]-p.crown[0]),y=p.y1-A(.05,.5),t=level.thick(p,f,y)+.10,o=L.on(f,y,t);if(hash(floor(f*M/2.2),p.id)<.45)continue;vine(o.x,y,o.z,[o.nx,0,o.nz],A(.5,2.6),f,K.shade(o.x+o.nx*.1,y,o.z+o.nz*.1,[o.nx,0,o.nz]));}}
  for(const q of level.RESTS)if(q.kind!=='pin'&&q.kind!=='crown')for(let i=0;i<(q.kind==='start'?34:15);i++){const f=q.f+A(-q.w,q.w)*.95/M,w=level.wallAt(f,q.y-A(.08,.4)),len=q.kind==='start'?A(.5,2.2):A(.2,.55);if(q.kind!=='start'&&rand()<.5)continue;vine(w.x,w.y,w.z,[w.n[0],0,w.n[2]],len,f,K.shade(w.x+w.n[0]*.1,w.y,w.z+w.n[2]*.1,w.n));}
  for(let i=0;i<2600;i++){const f=rand()*360,y=A(1,56);if(!free(f,y)||!free(f,y-1))continue;const o=L.on(f,y),b=level.boulder(f,y,o.x,o.z);if(b.edge>.45||C.beyond(f,y)>15||C.beyond(f,y)<.5||C.beyond(f,y-1.2)<.5)continue;const w=level.wallAt(f,y);if(abs(w.n[1])>.8)continue;vine(w.x,w.y,w.z,w.n,A(.3,1.3),f,K.shade(w.x+w.n[0]*.1,w.y,w.z+w.n[2]*.1,w.n));}
  const hang=(vines,far,LEAF,S=10)=>{const a=[],idx=[];for(let i=0;i<=S;i++){a.push(i/S,-1,0,0,i/S,1,0,0);if(i){const q=i*2;idx.push(q-2,q-1,q,q-1,q+1,q);}}
    for(let j=1;j<=S*2;j++){const side=hash(j,S)<.5?1:-1,b=a.length/4,q=.65+.7*hash(j,3),u=.03*(hash(j,8)-.5),s=(j-.3+.9*(hash(j,5)-.5))/S/2;a.push(s,side*.004+u,0,1,s,side*.034*q+u,.026*q,1,s,side*.036*q+u,-.026*q,1,s,side*.075*q+u,-.020*q,1);idx.push(b,b+1,b+2,b+1,b+3,b+2);}
    return field({position:new THREE.Float32BufferAttribute(new Float32Array(a.length/4*3),3),a:new THREE.Float32BufferAttribute(a,4),index:idx},{at:4,nor:4,tone:4,wind:4},vines,far,
      common+bend+`attribute vec4 a,at,nor,tone,wind;varying vec3 c,p,g;varying vec2 lit;
      void main(){
        float far=length(cameraPosition-at.xyz),len=at.w*(1.-smoothstep(${(far*.74).toFixed(1)},${(far*.98).toFixed(1)},far)),s=a.x,k=length(wind.xyz),big=1.+max(0.,far-1.2)*.22;vec3 n=nor.xyz,w=gusty(wind.xyz,at.xyz,nor.w),W=normalize(vec3(-n.z,0.,n.x));
        // It hangs; the wind lifts it, the end more than the beginning; it beats.
        vec3 d=normalize(vec3(0.,-1.,0.)+w*3.4*(.35+.65*s)),q=normalize(vec3(0.,-1.,0.)+w*3.4*.35*(1.+.5*s));p=at.xyz+(q*.5+d*.5)*s*len;
        float beat=.012*sin(t*1.1+nor.w*30.+s*4.)*(1.-k)+k*.10*sin(t*15.+nor.w*30.-s*9.)*s;p+=(cross(d,n)*beat+n*(.015+.05*k*(.5+.5*sin(t*11.-s*7.+nor.w*9.))*s))*len;p+=W*sin(s*8.+nor.w*40.)*.012*s*len*(1.-k);
        // (Never a wall of leaves right before your eyes.)
        float eye=smoothstep(.45,1.5,length(cameraPosition-p));vec3 e=normalize(cameraPosition-p),side=normalize(cross(d,e)+1e-5)*(.35+.65*eye);if(a.w>.5){float on=eye*step(fract(sin(s*91.7+a.y*30.+nor.w*77.)*4375.5),.78);p+=(side*a.y+d*a.z+e*.02*sin(s*50.+nor.w*9.))*on*(.8+.6*nor.w)*min(2.,.8+.2*big)*${LEAF.toFixed(2)};c=tone.rgb*(.8+.6*fract(nor.w*9.+s*7.));}
        else{p+=side*a.y*tone.w*min(big,3.6)*(1.-.55*s);c=tone.rgb*.75+vec3(.05,.025,.01);}
        g=n;float sky=floor(wind.w)/20.;lit=vec2(sky,fract(wind.w));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      common+light+`varying vec3 c,p,g;varying vec2 lit;void main(){vec3 l=mix(vec3(.62,.55,.48),vec3(.74,.80,.88),.6)*(.30+.70*lit.x)+vec3(1.55,1.08,.66)*lit.y*(.35+.5*max(0.,dot(g,sun)))+glows(p,g,0.);gl_FragColor=vec4(air(soft(c*l*1.25),p),1.);}`);};
  const vinesAt=hang(vines,22,1);
  // Ivy, old and heavy, over the edges of his walls, out of their broken corners and holes: seen from everywhere.
  const small=vines.length;
  {const spots=[];for(const p of PLATES)if(p.kind==='wall'){
      for(let i=0;i<(p.id?16:26);i++){const f=p.crown[0]+(i+rand())/(p.id?16:26)*(p.crown[1]-p.crown[0]);if(hash(floor(f*M/1.7),p.id+5)<.42)continue;spots.push([p,f,p.y1-A(.0,.25),A(1.6,4.6)]);}
      for(const [f,y,r] of [...p.bites||[],...p.holes||[]])for(let i=0;i<9;i++){const g=f+A(-1,1)*r/M;for(let e=y+r*.2;e<y+r*2;e+=.2)if(L.outline(p,g,e)<-.05){spots.push([p,g,e,A(.7,2.2)]);break;}}}
    for(const [p,f,y,len] of spots){if(f>p.f1||f<p.f0||C.beyond(f,y-len)<.4||C.beyond(f,y-len*.5)<.4)continue;const o=L.on(f,y,level.thick(p,f,y)+.12);vine(o.x,y,o.z,[o.nx,0,o.nz],len,f,K.shade(o.x+o.nx*.1,y,o.z+o.nz*.1,[o.nx,0,o.nz]));}}
  const ivyAt=hang(vines.splice(small),90,1.5,18);
  return {view(camera){ivyAt.pick(camera.position);tuftsAt.pick(camera.position);vinesAt.pick(camera.position);},stats:{tufts:tufts.length/16,vines:vines.length/16}};
}
