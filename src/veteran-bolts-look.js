'use strict';
// HOW THE GIANT BOLTS LOOK (veteran-bolts.js; browser only but for boltForm): old grey timber, hewn with eight sides, split by the weather, moss on its back, iron bands that bleed rust; round it slabs of his rock, driven up, and dark cracks that run out into the wall.
// boltForm(b): one bolt as triangles, in its own metres (pure): they lie exactly where boltRules says the wood is. boltLook(scene, level, all): draws all of them: one mesh for all that are fast, one for each loose one, one for the slabs, one for the cracks, one for the cuts of your picks. Made as the page loads.
const boltForm=(()=>{
  const R0=boltRules,{sin,cos,min,max,abs,hypot,PI,atan2,floor}=Math,TAU=2*PI;
  // KIND of a point: 0 weathered wood, 1 iron, 2 torn wood, 3 moss that hangs. Each has a place in the wood (q) and lies so far across its threads (metres; of moss: down it).
  return b=>{
    const r=R0.dice(b.i*131+floor(b.long*17)),P=[],N=[],Q=[],K=[],I=[],rust=z=>{let k=0;for(const q of b.bands)k=max(k,Math.exp(-max(0,abs(z-q.z)-q.w/2)/.30));return k;};
    const point=(p,n,kind,ao,q=p,x=0)=>{P.push(...p);N.push(...n);Q.push(...q);K.push(kind,ao,kind===0?rust(p[2]):0,x);return P.length/3-1;};
    const flat=(l,kind,ao=1,x=p=>p[0]+p[1])=>{const [a,c,d]=l,n=R0.unit(R0.cross(R0.plus(c,a,-1),R0.plus(d,a,-1))),o=l.map((p,i)=>point(p,n,kind,Array.isArray(ao)?ao[i]:ao,p,x(p)));for(let i=2;i<o.length;i++)I.push(o[0],o[i-1],o[i]);};
    // A sheet of rows by columns: f(i, j) -> {p, ao}; its ways out from its neighbours; shut: the last column is the first.
    function sheet(rows,cols,f,kind,shut=false){const G=[],o=P.length/3;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)G.push(f(i,j));const at=(i,j)=>G[max(0,min(rows-1,i))*cols+(shut?(j+cols-1)%(cols-1):max(0,min(cols-1,j)))].p;
      for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const g=G[i*cols+j],n=R0.unit(R0.cross(R0.plus(at(i,j+1),at(i,j-1),-1),R0.plus(at(i+1,j),at(i-1,j),-1)));point(g.p,n,g.kind??kind,g.ao??1,g.p,g.x??0);}
      for(let i=1;i<rows;i++)for(let j=1;j<cols;j++){const a=o+(i-1)*cols+j-1,c=a+1,d=a+cols,e=d+1;I.push(a,c,e,a,e,d);}}
    // How far out the wood is at the angle a (its eight soft sides).
    const sides=new Map(),side=a=>{const c=cos(a),s=sin(a);let lo=.9,hi=1.2;for(let i=0;i<16;i++){const m=(lo+hi)/2;if(R0.oct(c*m,s*m,1)<0)lo=m;else hi=m;}return (lo+hi)/2;},edge=(a,z)=>{let k=sides.get(a);if(k===undefined)sides.set(a,k=side(a));return k*R0.girth(b,z);};
    // ---------- the shaft ----------
    // Cracks along it: at an angle, from z to z, so deep. (With the grain, which winds a little.)
    const splits=[];for(let k=0;k<6;k++){const a=r(0,TAU),l=r(.22,.6)*b.long,z=r(-.4,max(.1,b.long-l*.7));splits.push({a,z0:z,z1:z+l,d:r(.05,.11),w:r(.026,.044)/b.R});}
    const cols=[];for(let k=0;k<32;k++)cols.push({a:k/32*TAU});for(const s of splits)for(const e of [-1,0,1])cols.push({a:((s.a+e*s.w)%TAU+TAU)%TAU,s:e?null:s});
    const NW=Math.atan(.17),whole=!!b.fins;if(whole)for(const m of [PI/2,PI*1.5])for(const e of [-1,1])for(const k of [-.004,.004])cols.push({a:m+e*NW,k});cols.sort((p,q)=>p.a-q.a);cols.push({...cols[0],a:cols[0].a+TAU});
    const rows=[];for(let z=-3.2;z<b.long-.9;z+=min(.34,max(.14,.12+.05*abs(z))))rows.push(z);const n0=rows.length;for(let k=0;k<5;k++)rows.push(null);
    const wind=z=>.016*z,rim=(a,z)=>{const w=whole&&abs(cos(a))<.168&&z>b.long-.36?b.long-.34:0,e=edge(a,min(z,b.long));return {e,w};};
    sheet(rows.length,cols.length,(i,j)=>{const c=cols[j],z0=rows[i];let z=z0,a=c.a+(whole?z===null&&c.k||0:wind(max(0,z0??b.long)));/* (the sides of the notch part only at its end) */const last=rows[n0-1];if(z===null){const k=(i-n0+1)/5,e=edge(a,b.long),end=whole?(abs(cos(a))<.1685?b.long-.34:b.long):R0.torn(b,cos(a)*e,sin(a)*e)+.10*sin(a*17+b.s*5);z=last+(end-last)*k;}
      let e=edge(a,z),ao=1;for(const s of splits){if(c.s!==s)continue;const k=R0.ease(s.z0,s.z0+.7,z)*(1-R0.ease(s.z1-.7,s.z1,z));e-=s.d*k;ao=1-.85*k;}return {p:[cos(a)*e,sin(a)*e,z],ao,x:c.a*b.R};},0,true);
    // Its end: a smooth cut with a notch; or torn fibres.
    if(whole){const E=R0.girth(b,b.long),X=[-1,-.72,-.41,-.171,-.1705,0,.1705,.171,.41,.72,1].map(x=>x*E),top=x=>{let lo=0,hi=E*1.1;for(let i=0;i<14;i++){const m=(lo+hi)/2;if(R0.oct(x*.998,m,E)<0)lo=m;else hi=m;}return lo;},deep=x=>abs(x)<.1708*E?b.long-.34:b.long;for(let i=1;i<X.length;i++){const a=X[i-1],c=X[i],A=top(a),C=top(c),za=deep(a),zc=deep(c),k=za<b.long&&zc<b.long?.35:.9;flat([[a,-A,za],[c,-C,zc],[c,C,zc],[a,A,za]],2,k);}}
    else{const o=[1,.86,.5,0],A=cols.length;sheet(o.length,A,(i,j)=>{const a=cols[j].a+wind(b.long),e=edge(a,b.long)*o[i],x=cos(a)*e,y=sin(a)*e;return {p:[x,y,R0.torn(b,x,y)-(i?.30+.08*(1-o[i]):-.10*sin(a*17+b.s*5))],ao:i?.22:1,x:cols[j].a*b.R};},2,true);}
    // ---------- splinters ----------
    // A thin wedge from a to b, w wide and t thick at its foot, ragged.
    const wedge=(a,c,w,t,turn,kind=2,n=5,foot=1)=>{const d=R0.unit(R0.plus(c,a,-1)),x0=R0.unit(R0.cross(abs(d[1])<.9?[0,1,0]:[1,0,0],d)),y0=R0.cross(d,x0),x=x0.map((v,i)=>v*cos(turn)+y0[i]*sin(turn)),y=R0.cross(d,x),ring=[],own=r(0,9);for(let i=0;i<=n;i++){const u=i/n,k=1-u*.97,m=a.map((v,q)=>v+(c[q]-v)*u+x[q]*(i&&i<n?r(-.03,.03):0));ring.push([[-1,-.8],[.2,-1],[1,-.2],[.8,1],[-.7,.7]].map(([p,q])=>m.map((v,h)=>v+x[h]*p*w*k*r(.85,1.1)+y[h]*q*t*k*r(.85,1.1))));}
      for(let i=1;i<=n;i++)for(let j=0;j<5;j++){const e=(j+1)%5;{const f=u=>foot+(1-foot)*min(1,u*2.2);flat([ring[i-1][j],ring[i-1][e],ring[i][e],ring[i][j]],kind,[f((i-1)/n),f((i-1)/n),f(i/n),f(i/n)],p=>own+(p[0]*x[0]+p[1]*x[1]+p[2]*x[2])+(p[0]*y[0]+p[1]*y[1]+p[2]*y[2]));}}};
    // (The threads of the whole end, each broken at another place.)
    if(!whole)for(let k=0,n=b.kind==='sunk'?95:80;k<n;k++){const e=b.R*Math.sqrt((k+.5)/n)*.95,a=k*2.39996+r(-.2,.2),x=cos(a)*e,y=sin(a)*e,z=R0.torn(b,x,y),l=r(.05,.24)+(r()<.22?r(.1,.45):0),o=r(-.05,.12);wedge([x,y,z-.40],[x*(1+o)+r(-.03,.03),y*(1+o)+r(-.03,.03),z+l-.10],b.R*r(.09,.17),b.R*r(.05,.10),r(0,6.3),2,3,.25);}
    for(const s of b.shards)wedge(s.a,s.b,s.r0*1.05,s.r0*.62,s.turn);
    if(b.up){const u=b.up,l=[u.a,u.m,u.b],W=[u.r*1.5,u.r*1.15,.05],T=[u.r*.9,u.r*.8,.03],n=9,ring=[];for(let i=0;i<=n;i++){const t=i/n*2,k=min(1,floor(t)),f=t-k,m=l[k].map((v,q)=>v+(l[k+1][q]-v)*f),w=W[k]+(W[k+1]-W[k])*f,h=T[k]+(T[k+1]-T[k])*f,d=R0.unit(R0.plus(l[2],l[0],-1)),y=R0.unit(R0.cross(d,[1,0,0]));ring.push([[-1,-1],[1,-1],[1,.6],[.3,1],[-1,.7]].map(([p,q])=>[m[0]+p*w*r(.88,1.08),m[1]+y[1]*q*h*r(.88,1.1),m[2]+y[2]*q*h]));}
      for(let i=1;i<=n;i++)for(let j=0;j<5;j++){const e=(j+1)%5;flat([ring[i-1][j],ring[i-1][e],ring[i][e],ring[i][j]],j===0?2:0,1);}}
    // Where it went in the outer wood was stripped back in long flakes.
    for(let k=0;k<9;k++){const a=(k+r(.1,.9))/9*TAU,e=edge(a,.2),z=r(-1.2,-.4),l=r(.7,1.6),o=r(.14,.42);if(r()<.2)continue;wedge([cos(a)*(e-.05),sin(a)*(e-.05),z],[cos(a)*(e+o),sin(a)*(e+o)-.05,z+l],r(.09,.17),.035,0);}
    // Old moss hangs from it in threads, here thick, there none. (K: 3; how far down the thread: it swings by that.)
    for(let g=0,n=floor(b.long*1.1);g<n;g++){const z0=r(.9,b.long-.9),a0=r(PI*1.12,PI*1.88),m=4+floor(r(0,8)),big=r(.35,1);for(let k=0;k<m;k++){const z=z0+r(-.28,.28),a=a0+r(-.12,.12),e=edge(a,z),x=cos(a)*e,y=sin(a)*e,l=big*r(.35,1.05),w=r(.004,.010),t=r(0,PI),c=cos(t)*w,s=sin(t)*w,id=r(),o=P.length/3,S=4;for(let i=0;i<=S;i++){const u=i/S,q=1-u*u*.85,h=y+.03-l*u;for(const e of [-1,1]){point([x+e*c*q,h,z+e*s*q],[s/w,.35,-c/w],3,.55+.45*u);K[K.length-1]=u*l;K[K.length-2]=id;}if(i){const d=o+i*2;I.push(d-2,d-1,d+1,d-2,d+1,d);}}}}
    // ---------- boards ----------
    if(b.fins)for(const f of b.fins){const T=R0.BOARD,r0=R0.girth(b,f.z1)*.9,all=f.w+R0.girth(b,f.z1)-r0,n=f.w>.8?3:f.w>.45?2:1,to=(r1,t,z)=>[r1*f.c+t*f.s,r1*f.s-t*f.c,z];
      for(let k=0;k<n;k++){const a=r0+all*k/n+(k?.012:0),c=r0+all*(k+1)/n-.008,t=r(-.014,.014),h=T-r(.004,.02),z0=f.z0+max(0,a-R0.girth(b,f.z1)-f.w*.12)*1.1,z1=f.z1-r(0,.22)*(k?1:0),m=f.rip?24:9,L=[];for(let i=0;i<=m;i++){const z=z0+(z1-z0)*i/m,end=min(c,max(a+.02,R0.board(b,f,z)))-(k===n-1&&i%3===1&&!f.rip?r(.02,f.off?.22:.10):0);L.push([a,max(a+.015,end),z+(i===m?r(-.1,.05):0),t+.012*sin(i*1.3+k*2)]);}
        for(let i=1;i<=m;i++){const [a0,c0,y0,t0]=L[i-1],[a1,c1,y1,t1]=L[i],g=[[a0,c0,y0,t0],[a1,c1,y1,t1]],q=(s,e,w)=>to(g[s][e?1:0],g[s][3]+w*h,g[s][2]);for(const w of [1,-1]){const l=[q(0,0,w),q(0,1,w),q(1,1,w),q(1,0,w)];flat(w>0?l.reverse():l,0,.95,p=>p[0]*f.c+p[1]*f.s+k*3.3);}flat([q(0,1,-1),q(0,1,1),q(1,1,1),q(1,1,-1)],0,1);flat([q(0,0,1),q(0,0,-1),q(1,0,-1),q(1,0,1)],0,.5);}
        for(const [i,w] of [[0,1],[m,-1]]){const [a0,c0,z,t0]=L[i],l=[to(a0,t0+h,z),to(c0,t0+h,z),to(c0,t0-h,z),to(a0,t0-h,z)];flat(w>0?l.reverse():l,2,.9);}}
      // Two straps of iron across them on both sides, nailed.
      for(const z of f.off?[f.z0+(f.z1-f.z0)*.55]:[f.z0+(f.z1-f.z0)*.42,f.z1-.38]){const e=min(R0.board(b,f,z),R0.board(b,f,z+.1))-.05,w=.055;for(const s of [1,-1]){const t=s*(T+.022),l=[to(r0,t,z-w),to(e,t,z-w),to(e,t,z+w),to(r0,t,z+w)],i=[to(r0,0,z-w),to(e,0,z-w),to(e,0,z+w),to(r0,0,z+w)];flat(s>0?[...l].reverse():l,1);for(let k=0;k<4;k++){const q=(k+1)%4,o=[l[k],l[q],i[q],i[k]];flat(s>0?o:o.reverse(),1,.7);}for(let k=0;k<3;k++)knob(to(r0+(e-r0)*(k+.6)/3,t,z),[f.s*s,-f.c*s,0],.030);}}}
    // ---------- iron ----------
    function knob(at,n,s){const x=R0.unit(R0.cross(abs(n[2])<.9?[0,0,1]:[1,0,0],n)),y=R0.cross(n,x),o=P.length/3,A=7;point(R0.plus(at,n,s*.8),n,1,1);for(const [k,h] of [[.75,.55],[1,0]])for(let i=0;i<A;i++){const a=i/A*TAU,d=x.map((v,q)=>v*cos(a)+y[q]*sin(a));point(R0.plus(R0.plus(at,d,s*k),n,s*h),R0.unit(R0.plus(d,n,h>0?1.2:.35)),1,1);}for(let i=0;i<A;i++){const j=(i+1)%A;I.push(o,o+1+i,o+1+j,o+1+i,o+1+A+i,o+1+A+j,o+1+i,o+1+A+j,o+1+j);}}
    for(const q of b.bands){const A=40,line=[[-.5,-.03],[-.5,.045],[-.5+.02/q.w,.062],[.5-.02/q.w,.062],[.5,.045],[.5,-.03]],dent=r(0,TAU);
      for(let i=1;i<line.length;i++)sheet(2,A+1,(k,j)=>{const a=j/A*TAU,[z,o]=line[i-1+k],e=edge(a,q.z)+o-(o>.05?.02*max(0,cos(a-dent)-.7)/.3:0);return {p:[cos(a)*e,sin(a)*e,q.z+z*q.w],ao:o<0?.4:1};},1,true);
      // Its lock, on one side, and nails all round.
      const n=q.w>.3?8:5;for(let k=0;k<n;k++){const a=(k+.5)/n*TAU,e=edge(a,q.z)+.060;for(const z of q.w>.38?[-.30,.30]:[0])knob([cos(a)*e,sin(a)*e,q.z+z*q.w],[cos(a),sin(a),0],.042);}
      if(q.w>.3){const a=r()<.5?0:PI,e=edge(a,q.z)+.06,c=cos(a),h=.17,w=q.w*.62,o=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[e,u*h,q.z+v*w/2]),t=o.map(([,y,z])=>[e+.055,y*.86,q.z+(z-q.z)*.9]),m=l=>{const k=l.map(p=>[p[0]*c,p[1],p[2]]);return c>0?k:k.reverse();};flat(m(t),1);for(let k=0;k<4;k++){const j=(k+1)%4;flat(m([o[k],o[j],t[j],t[k]]),1,.8);}knob([(e+.055)*c,0,q.z],[c,0,0],.05);}}
    return {P,N,Q,K,I};
  };
})();

// ==================== the picture ====================
const boltLook=(scene,level,all)=>{
  const g3=THREE,V3=g3.Vector3,M4=g3.Matrix4,R=boltRules,{world,cubes,giant,parts}=level.world,U=cubes.U,O=all[0].at.map(Math.round),part=parts.indexOf(all[0].part),{sin,cos,min,max,hypot,PI}=Math;
  // O: a place near all of them: what is fast is told from there, in his part's metres.
  // His sun on it: his own large shadow, and that of what is near you (look.js: nearSun).
  const SUN=`uniform sampler2D nearMap;uniform mat4 nearMat;varying vec3 vF,vG;
    float nearSun(vec3 w,vec3 n){float s=shadowed(w+n*4.+sun*5.,3.);if(s<.01)return s;vec3 q=(nearMat*vec4(vF+vG*.06,1.)).xyz;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return s;float a=0.,t=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.2/2048.,b=t+float(i)*2.39996;a+=step(q.z-.0005,texture2D(nearMap,q.xy+vec2(cos(b),sin(b))*r).r);}return s*a/8.;}\n`;
  const wood=world.shader({side:g3.DoubleSide,uniforms:{here:U.here,eyeW:U.eyeW,nearMap:U.nearMap,nearMat:U.nearMat,time:world.U.time},
    vertexShader:`attribute vec3 place;attribute vec4 sort,turn;attribute float own;uniform mat4 here;uniform float time;varying vec3 vW,vN,vQ,vF,vG;varying vec4 vS;flat varying float vO;flat varying vec4 vT;
      void main(){vec3 p=position;if(sort.x>2.5){float s=sort.w*sort.w;p.x+=s*.09*sin(time*1.1+place.z*2.+sort.z*4.);p.z+=s*.09*cos(time*.9+place.z*1.6+sort.z*5.);}vec4 f=modelMatrix*vec4(p,1.);vF=f.xyz;vW=(here*f).xyz;vG=normalize(mat3(modelMatrix)*normal);vN=mat3(here)*vG;vQ=place;vS=sort;vO=own;vT=turn;gl_Position=projectionMatrix*viewMatrix*f;}`,
    fragmentShader:`varying vec3 vW,vN,vQ;varying vec4 vS;flat varying float vO;flat varying vec4 vT;uniform mat4 here,lies;\n`+SUN+`
      // A slope told in the bolt's own ways, in yours.
      vec3 turned(vec3 v){return mat3(lies)*(v+2.*cross(vT.xyz,cross(vT.xyz,v)+vT.w*v));}
      float H1(float x){return fract(sin(x*78.233)*43758.5453);}
      // The threads of the wood, n to a metre: x: how light this one is, y: 0 in the gap beside it. (As fine as the screen shows them, no finer.)
      vec2 threads(float x,float z,float n){float u=x*n,w=fwidth(u),i=floor(u),f=u-i,k=H1(i*1.7+n),s=H1(i*3.1+floor(z*(.5+k)+k*9.)*.37),g=smoothstep(0.,.14+w,f)*smoothstep(0.,.14+w,1.-f),q=smoothstep(.30,1.1,w);return vec2(mix(s,.5,q),mix(mix(1.,g,step(.45,k)),.82,q));}
      void main(){float far=length(cameraPosition-vW);if(vQ.z<-.3&&far>55.)discard;/* (in the rock: far away that is only painted) */
        vec3 n=normalize(vG),e=normalize(cameraPosition-vW);mat3 H=mat3(here);if(dot(H*n,e)<0.)n=-n;float up=n.y,z=vQ.z,fine=1.-smoothstep(4.,26.,far),near=1.-smoothstep(16.,70.,far),open=vS.y,shine=0.;vec3 q=vQ+vO*vec3(7.3,3.1,11.7),c,slope=vec3(0.);
        vec4 w=grain(q*vec3(1.7,1.7,.42)),w2=grain(q*vec3(4.1,4.1,1.1)+3.);
        if(vS.x>2.5){c=mix(vec3(.050,.060,.022),vec3(.150,.155,.080),vS.z)*(.55+.9*grain(q*vec3(60.,14.,60.)).a);open=vS.y;}
        else if(vS.x<.5||vS.x>1.5){
          // Timber: threads along it that go round the knots, thin splits, bleached where it lies open, brown under it, dark where it goes into the rock.
          float x=vS.w,torn=step(1.5,vS.x);vec2 kc=vec2(x/.62,z/1.9+H1(floor(x/.62)+vO*7.)),ki=floor(kc),kp=(kc-ki-.2-.6*vec2(H1(ki.x*3.+ki.y*7.1+vO),H1(ki.x*5.3+ki.y*2.7+vO)))*vec2(.62,1.9);float there=step(H1(ki.x*1.3+ki.y*9.7+vO*3.),.42)*(1.-torn),kd=length(kp/vec2(.055,.095)),knot=there*(1.-smoothstep(.75,1.1,kd));
          x+=there*.045*sign(kp.x)*exp(-kd*kd*.22)+.016*sin(z*1.9+x*7.+vO*6.)+.05*(w.a-.5);vec2 a=threads(x,z,46.),b=threads(x+3.,z*1.7,150.);vec4 f1=grain(vec3(q.xy*15.,q.z*.8)),f3=grain(vec3(q.xy*6.5,q.z*.23)+9.);
          float t=.40*a.x+.26*b.x+.34*f1.a,line=1.-smoothstep(.0,.030,abs(f3.a-.5)),split=line*smoothstep(.42,.60,w.a)*near;
          c=mix(vec3(.102,.084,.063),vec3(.300,.266,.212),smoothstep(.12,.88,t+.28*(w2.a-.5)));c*=mix(.42,1.,a.y)*mix(.66,1.,b.y);c=mix(c,c*vec3(1.18,.90,.62),clamp(.20-.55*up,0.,.6)+.30*smoothstep(.45,.7,w2.a));
          c=mix(c,mix(vec3(.13,.090,.052),vec3(.37,.285,.180),t)*mix(.5,1.,a.y),torn*.75);c*=1.-.80*split;c*=mix(.80,1.,smoothstep(.30,.55,w.a*.6+w2.a*.4));c=mix(c,vec3(.040,.029,.020)*(.7+.9*smoothstep(.3,.9,abs(fract(kd*4.)-.5)*2.)),knot*.9);
          slope=vec3(f1.xy*.30,0.)*fine+w2.xyz*vec3(.16,.16,.05)*near;
          // Rust that ran down from the iron.
          if(vS.z>.004){float r=vS.z*smoothstep(.34,.62,grain(vec3(q.xy*8.,q.z*.9)+2.).a+.35*vS.z-.12)*(1.-torn);c=mix(c,vec3(.150,.058,.022)*(.6+.9*t),r*.78);}
          // Moss on its back, most near the rock; pale lichen.
          float moss=0.;if(up>-.2){/* (underneath there is none: there it need not be asked for) */float tuft=grain(q*vec3(5.2,5.2,4.4)+17.).a,m=up*.30+(grain(q*vec3(1.1,1.1,.75)+5.).a-.5)*1.7+(tuft-.5)*1.15+(w2.a-.5)*.5+.26*(1.-smoothstep(0.,4.5,z))+(t-.5)*.16-torn*.25+.12*split+.10*(1.-a.y)+.10*vS.z;moss=smoothstep(.40,.47,m)*smoothstep(.05,.50,up+.35*(tuft-.5));vec4 g=grain(q*vec3(19.,19.,17.));
          vec3 green=mix(vec3(.026,.040,.011),vec3(.098,.112,.036),smoothstep(.25,.75,g.a*.55+w2.a*.45))*(.45+1.0*grain(q*55.).a);green=mix(green,vec3(.105,.088,.038)*(.5+.9*g.a),smoothstep(.50,.64,grain(q*vec3(2.6,2.6,1.4)+31.).a)*.75);c=mix(c,green,moss);slope=mix(slope,g.xyz*.55*near,moss);
          float l=smoothstep(.66,.74,grain(q*vec3(14.,14.,13.)+21.).a*.50+grain(q*vec3(2.1,2.1,1.6)+13.).a*.52+.16*(grain(q*61.).a-.5))*(1.-moss)*smoothstep(-.1,.6,up)*(1.-torn)*near;c=mix(c,vec3(.185,.182,.122)*(.55+.9*grain(q*43.).a),l*.45);}
          c*=mix(.20,1.,smoothstep(-1.5,1.0,z+.7*(w2.a-.5)));shine=.03*(1.-moss);
        }else{
          // Old iron: dark, hammered, brown where the rain stands, rubbed on its edges.
          float a=grain(q*9.).a,b=grain(q*vec3(31.,31.,27.)+4.).a,r=smoothstep(.36,.66,a*.6+w2.a*.5+.10*up);c=mix(vec3(.050,.050,.052),vec3(.105,.103,.100),a*.5+b*.5);c=mix(c,mix(vec3(.080,.034,.016),vec3(.235,.102,.038),b*.6+a*.4),r*.9);slope=(grain(q*9.).xyz*.30*near+grain(q*31.).xyz*.16*fine);shine=.32*(1.-r*.85);
          float m=smoothstep(.58,.70,up*.45+w.a*.5+a*.2);c=mix(c,vec3(.055,.078,.024)*(.6+.8*b),m*.8);}
        slope=turned(slope);slope-=dot(slope,n)*n;vec3 N=normalize(H*normalize(n-slope));vec3 T=normalize(H*n);float seen=nearSun(vW,T);open*=mix(.55,1.,smoothstep(-.9,.3,up))*mix(.35,1.,smoothstep(-1.4,1.0,z));
        vec3 l=giantLight(vW,N,open,seen),r=reflect(-e,N);l+=skyCol*.10*open;gl_FragColor=vec4(show(air(c*l*1.12+(nightKey(vW.y)*pow(max(0.,dot(r,sun)),18.)*seen*.5+skyCol*.12*(.5+.5*r.y))*shine,vW)),1.);}`});
  wood.fragmentShader=giantCubes.eyes(wood.fragmentShader);wood.name='bolts';wood.uniforms.lies={value:new M4()};function lies(){wood.uniforms.lies.value.copy(this.matrixWorld);wood.uniformsNeedUpdate=true;}
  const lit=new g3.ShaderMaterial({side:g3.DoubleSide,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(1.);}'});
  const buffer=(o,l)=>{const g=new g3.BufferGeometry();for(const [k,w] of l)g.setAttribute(k,new g3.BufferAttribute(new Float32Array(o[k]),w));if(o.I)g.setIndex(o.P>65535?new g3.Uint32BufferAttribute(o.I,1):new g3.Uint16BufferAttribute(o.I,1));return g;},mesh=(g,m,name)=>{const o=new g3.Mesh(g,m);o.frustumCulled=false;o.matrixAutoUpdate=false;o.visible=false;o.name=name;scene.add(o);return o;};
  const shades=cubes.shades,cast=o=>{if(!shades)return null;const s=new g3.Mesh(o.geometry,lit);s.frustumCulled=false;s.matrixAutoUpdate=false;s.visible=false;shades.add(s);return s;};
  // ---------- the timber ----------
  const t0=performance.now(),fast={position:[],normal:[],place:[],sort:[],own:[],turn:[],I:[],P:0},loose=[],Q4=new g3.Quaternion(),MB=new M4(),kinds=[['position',3],['normal',3],['place',3],['sort',4],['own',1],['turn',4]];
  for(const b of all){const f=boltForm(b),n=f.P.length/3,own=(b.s*.159)%1;
    if(b.loose){const o={position:f.P,normal:f.N,place:f.Q,sort:f.K,own:new Array(n).fill(own),turn:Array.from({length:n*4},(_,i)=>i%4===3?1:0),I:f.I,P:n},m=mesh(buffer(o,kinds),wood,'loose bolt');m.onBeforeRender=lies;loose.push({b,m,s:cast(m)});continue;}
    const at=b.at.map((v,i)=>v-O[i]),to=(p,i,k)=>b.x[k]*p[i]+b.y[k]*p[i+1]+b.z[k]*p[i+2];for(let i=0;i<n*3;i+=3)for(let k=0;k<3;k++){fast.position.push(at[k]+to(f.P,i,k));fast.normal.push(to(f.N,i,k));}for(const v of f.Q)fast.place.push(v);for(const v of f.K)fast.sort.push(v);Q4.setFromRotationMatrix(MB.makeBasis(new V3(...b.x),new V3(...b.y),new V3(...b.z)));for(let i=0;i<n;i++){fast.own.push(own);fast.turn.push(Q4.x,Q4.y,Q4.z,Q4.w);}for(const v of f.I)fast.I.push(v+fast.P);fast.P+=n;}
  const body=fast.P?mesh(buffer(fast,kinds),wood,'bolts'):null,bodyShade=body&&cast(body);if(body)body.onBeforeRender=lies;
  // ---------- the slabs: his own rock (look.js), each a rough block ----------
  // (Each is what some planes leave of a ball: flat faces, hard edges, no two alike. Its foot, in the wall, is dark.)
  const ball=(()=>{const g=new g3.IcosahedronGeometry(1,2),p=g.attributes.position.array,o=[];for(let i=0;i<p.length;i+=3)o.push([p[i],p[i+1],p[i+2]]);return o;})(),st={position:[],normal:[],gap:[],info:[],I:[],P:0};
  for(const b of all)for(const s of b.stones){const r=R.dice(Math.floor(s.id*1e6)),cuts=[];for(const [i,h] of [[0,s.w/2],[1,s.l/2],[2,s.t/2]])for(const e of [-1,1]){const g=i===2?.10:.26,n=[r(-g,g),r(-g,g),r(-g,g)];n[i]=e;cuts.push([R.unit(n),h*r(.90,1.08)]);}for(let k=0;k<4;k++){const n=R.unit([r(-1,1),r(-1,1),r(-1,1)]);cuts.push([n,(Math.abs(n[0])*s.w+Math.abs(n[1])*s.l+Math.abs(n[2])*s.t)*.5*r(.74,.94)]);}
    const far=d=>{let k=9;for(const [n,h] of cuts){const e=R.dot(d,n);if(e>.02)k=min(k,h/e);}return k;},pts=ball.map(d=>{const k=far(d);return [d[0]*k,d[1]*k,d[2]*k];});
    for(let i=0;i<pts.length;i+=3){const l=[pts[i],pts[i+1],pts[i+2]],n0=R.cross(R.plus(l[1],l[0],-1),R.plus(l[2],l[0],-1));if(hypot(...n0)<1e-7)continue;const n1=R.unit(n0),n=[0,1,2].map(i=>s.x[i]*n1[0]+s.y[i]*n1[1]+s.z[i]*n1[2]);
      for(const q of l){const W=[0,1,2].map(i=>s.P[i]+s.x[i]*q[0]+s.y[i]*q[1]+s.z[i]*q[2]);st.position.push(...W.map((v,i)=>v-O[i]));st.normal.push(...n);st.gap.push(0);const y=R.ease(-.45,.40,q[1]/s.l),out=b.over?(.6+.4*y)*R.ease(-.05,.30,b.over(...W)):y;st.info.push(.15+.75*out,.3+.4*s.id,.12+.6*out,0);st.I.push(st.P++);}}}
  const twin=level.world.twin,real=twin&&twin[0]===part?twin[1]:part,O1=real===part?O:handRock.toHand(...O)/* HAND */,h=giant.uniforms.home.value[real],stone=new g3.ShaderMaterial({uniforms:{...U,ring:{value:new g3.Vector4(-1,110,0,0)},lie:{value:220},spot:{value:new V3(h.x+O1[0]/10,h.y+O1[1]/10,h.z+O1[2]/10)},bone:{value:real}},vertexShader:cubes.vertex,fragmentShader:giantCubes.eyes(cubes.text(false).replace('rock=rock*1.30*',()=>'rock=rock*1.30*mix(.30,.94,smoothstep(.18,.80,vI.y))*'))});if(!stone.fragmentShader.includes('mix(.30,.94,'))console.error('bolts: his rock shader has changed (rock.js)');st.base=st.normal;stone.name='bolt slabs';
  const slabs=mesh(buffer(st,[['position',3],['normal',3],['base',3],['gap',1],['info',4]]),stone,'bolt slabs'),slabShade=cast(slabs);
  // ---------- the cracks in the wall ----------
  // A picture of them, drawn once: four holes, each with its own: red: how dark, green: rust that ran down.
  const SIZE=1024,WIDE=3.9,canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE*2;const x2=canvas.getContext('2d');x2.fillStyle='#000';x2.fillRect(0,0,SIZE*2,SIZE*2);x2.globalCompositeOperation='lighter';
  for(let k=0;k<4;k++){const r=R.dice(k*991+5),cx=(k%2+.5)*SIZE,cy=((k>>1)+.5)*SIZE,px=SIZE/2/WIDE;x2.save();x2.beginPath();x2.rect(cx-SIZE/2+2,cy-SIZE/2+2,SIZE-4,SIZE-4);x2.clip();x2.lineCap='round';x2.lineJoin='round';
    // (Crushed rock round the hole: dark, uneven, in rays.)
    for(let i=0;i<210;i++){const a=r(0,2*PI),e=r(.35,2.7)*px,s=r(.18,.66)*px*(1.25-e/px*.28),x=cx+cos(a)*e,y=cy+sin(a)*e,v=r(.09,.30)*max(0,1.25-e/px*.42);x2.save();x2.translate(x,y);x2.rotate(a);x2.scale(1.9,.62);const g=x2.createRadialGradient(0,0,0,0,0,s);g.addColorStop(0,`rgba(255,0,0,${v.toFixed(3)})`);g.addColorStop(1,'rgba(255,0,0,0)');x2.fillStyle=g;x2.fillRect(-s,-s,2*s,2*s);x2.restore();}
    for(let i=0;i<17;i++){const a=r(-.9,.9),l=r(.9,2.6)*px,w=r(5,22),g=x2.createLinearGradient(0,cy+.5*px,0,cy+.6*px+l);g.addColorStop(0,'rgba(0,200,0,.34)');g.addColorStop(1,'rgba(0,200,0,0)');x2.strokeStyle=g;x2.lineWidth=w;x2.beginPath();x2.moveTo(cx+a*px*.8,cy+.5*px);x2.quadraticCurveTo(cx+a*px*.9+r(-9,9),cy+.6*px+l*.5,cx+a*px*.8+r(-12,12),cy+.6*px+l);x2.stroke();}
    // A crack is a gap with ragged edges, wide where it begins: it goes by straight bits, turns by jerks, gets thinner, splits. Its lower edge is fresh stone that catches the light (blue).
    const crack=(x,y,a,long,w)=>{const L=[],M=[];let l=0,way=a;while(l<long){const u=1-l/long,k=w*(.12+.88*u**.8)*r(.65,1.35);L.push([x-sin(way)*k*r(.3,.7),y+cos(way)*k*r(.3,.7)]);M.push([x+sin(way)*k*r(.3,.7),y-cos(way)*k*r(.3,.7)]);const s=r(7,26);x+=cos(way)*s;y+=sin(way)*s;l+=s;way+=(a-way)*.45+r(-.55,.55);if(r()<.20&&long-l>45)crack(x,y,way+(r()<.5?-1:1)*r(.45,1.1),(long-l)*r(.35,.8),w*u*.7);}
      L.push([x,y]);const path=(dx,dy)=>{x2.beginPath();[...L,...M.reverse()].forEach(([p,q],i)=>i?x2.lineTo(p+dx,q+dy):x2.moveTo(p+dx,q+dy));M.reverse();x2.closePath();};
      x2.shadowColor='rgba(255,0,0,.9)';x2.shadowBlur=w*1.5+3;x2.fillStyle='rgba(255,0,0,.95)';path(0,0);x2.fill();x2.shadowBlur=0;x2.strokeStyle='rgba(0,0,255,.55)';x2.lineWidth=1.2+w*.10;x2.beginPath();L.forEach(([p,q],i)=>i?x2.lineTo(p,q+w*.10+1.5):x2.moveTo(p,q+w*.10+1.5));x2.stroke();};
    const n=12;for(let i=0;i<n;i++){const a=(i+r(.05,.95))/n*2*PI,big=i%3===0,l=(big?r(2.1,3.1):r(.8,1.9))*px;crack(cx+cos(a)*.6*px,cy+sin(a)*.6*px,a,l,big?r(17,30):r(8,17));}
    // (And across them, round the hole: plates that broke loose.)
    for(let i=0;i<10;i++){const e=r(1.1,2.2)*px,a=r(0,2*PI);crack(cx+cos(a)*e,cy+sin(a)*e,a+PI/2+r(-.3,.3),r(.4,1.2)*px,r(5,11));}
    x2.restore();}
  const map=new g3.CanvasTexture(canvas);map.anisotropy=8;map.generateMipmaps=true;map.minFilter=g3.LinearMipmapLinearFilter;
  const RI=20,RA=64,NV=(RI+1)*(RA+1),de={shut:new Float32Array(all.length*NV),position:new Float32Array(all.length*NV*3),normal:new Float32Array(all.length*NV*3),uv:new Float32Array(all.length*NV*2),k:new Float32Array(all.length*NV)},dI=[];all.forEach((b,m)=>{for(let i=1;i<=RI;i++)for(let j=1;j<=RA;j++){const a=m*NV+(i-1)*(RA+1)+j-1,c=a+1,d=a+RA+1,e=d+1;dI.push(a,d,e,a,e,c);}});
  const dg=new g3.BufferGeometry();dg.setAttribute('position',new g3.BufferAttribute(de.position,3));dg.setAttribute('normal',new g3.BufferAttribute(de.normal,3));dg.setAttribute('uv',new g3.BufferAttribute(de.uv,2));dg.setAttribute('k',new g3.BufferAttribute(de.k,1));dg.setAttribute('shut',new g3.BufferAttribute(de.shut,1));dg.setIndex(all.length*NV>65535?new g3.Uint32BufferAttribute(dI,1):new g3.Uint16BufferAttribute(dI,1));
  const dark=world.shader({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6,uniforms:{here:U.here,eyeW:U.eyeW,map:{value:map}},vertexShader:'attribute float k,shut;uniform mat4 here;varying vec3 vW,vN;varying vec2 vU;varying float vK,vS;void main(){vS=shut;vec4 f=modelMatrix*vec4(position,1.);vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normal;vU=uv;vK=k;gl_Position=projectionMatrix*viewMatrix*f;}',
    fragmentShader:'uniform sampler2D map;varying vec3 vW,vN;varying vec2 vU;varying float vK,vS;void main(){vec4 t=texture2D(map,vU);float far=smoothstep(1.6,7.,distance(vW,cameraPosition)),a=min(.96,t.r+(1.-t.r)*vS)*vK*mix(1.,.36,far),r=t.g*vK*(1.-a),w=t.b*vK*(1.-a)*(1.-r)*.5,o=a+r+w;if(o<.01)discard;vec3 l=giantLight(vW,normalize(vN),.6,.6),c=(vec3(.005,.0045,.004)*a+vec3(.085,.032,.012)*l*r+vec3(.50,.44,.35)*l*w)/o;gl_FragColor=vec4(show(air(c,vW)),min(1.,o));}'});
  // (far: from 16 m on they get fainter, to a third at 70 m: at full strength they ran together into black rings.)
  dark.fragmentShader=giantCubes.eyes(dark.fragmentShader);const cracks=mesh(dg,dark,'bolt cracks');cracks.renderOrder=1;cracks.visible=false;let draped=0;
  // They lie on his rock as it is there: so they are laid once it is made (while the page is still dark), one hole a picture.
  function drape(b,m,near,q){
    const F=(x,y,z)=>near.own(q,x,y,z),r=R.dice(b.i*77+3),turn=0,k=b.i%4,P=[0,0,0],size=b.R/.75,ku=1/max(.5,cos((b.q.turn||0)*R.D2)),kv=1/max(.5,cos((b.q.tilt||0)*R.D2));let missing=0;
    for(let i=0;i<=RI;i++)for(let j=0;j<=RA;j++){const a=j/RA*2*PI,e=(b.R*.86+(WIDE*.96*size-b.R*.86)*(i/RI)**1.35),u=cos(a)*e,v=sin(a)*e,o=m*NV+i*(RA+1)+j;for(let c=0;c<3;c++)P[c]=b.at[c]+b.A[c]*u*ku+(c===1?v*kv:0)+b.N[c]*1.6;
      let d=0,s=0,ok=false;for(let t=0;t<40&&s<4.2;t++){d=F(P[0],P[1],P[2]);if(d>7.9){missing++;break;}if(d<.012){ok=true;break;}const g=max(.01,d*.7);s+=g;for(let c=0;c<3;c++)P[c]-=b.N[c]*g;}
      const h=.06,n=ok?R.unit([0,1,2].map(c=>{const A=[...P],B=[...P];A[c]+=h;B[c]-=h;return F(...A)-F(...B);})):b.N;for(let c=0;c<3;c++){de.position[o*3+c]=P[c]-O[c]+n[c]*.022;de.normal[o*3+c]=n[c];}
      {let c=9;for(const s of b.stones){const p=P.map((v,i)=>v-s.P[i]);if(R.dot(p,p)<(s.r+.5)**2)c=min(c,R.box(R.dot(p,s.x),R.dot(p,s.y),R.dot(p,s.z),s.w/2,s.l/2,s.t/2,.05));}de.shut[o]=.62*(1-R.ease(0,.38,c));}// (shut in beside a slab: little light)
      const U0=u/size/WIDE*.5+.5,V0=v/size/WIDE*.5+.5;de.uv[o*2]=(k%2+U0)*.5;de.uv[o*2+1]=1-((k>>1)+1-V0)*.5;de.k[o]=ok?(1-R.ease(.80,1,i/RI))*max(0,min(1,R.dot(n,b.N)*3)):0;}
    return missing<NV*.2;
  }
  // ---------- the cuts of your picks ----------
  const CUTS=72,cg=new g3.InstancedBufferGeometry();cg.setAttribute('position',new g3.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));cg.setIndex([0,1,2,0,2,3]);const ib=new g3.InstancedInterleavedBuffer(new Float32Array(CUTS*16),16);for(let i=0;i<4;i++)cg.setAttribute('m'+i,new g3.InterleavedBufferAttribute(ib,4,i*4));cg.instanceCount=0;
  const cutM=world.shader({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-8,uniforms:{here:U.here,eyeW:U.eyeW},vertexShader:'attribute vec4 m0,m1,m2,m3;uniform mat4 here;varying vec3 vW,vN;varying vec2 vU;varying float vK;void main(){mat4 m=mat4(vec4(m0.xyz,0.),vec4(m1.xyz,0.),vec4(m2.xyz,0.),vec4(m3.xyz,1.));vec4 f=modelMatrix*m*vec4(position,1.);vU=position.xy;vK=m0.w;vW=(here*f).xyz;vN=mat3(here)*mat3(modelMatrix)*normalize(m2.xyz);gl_Position=projectionMatrix*viewMatrix*f;}',
    fragmentShader:'varying vec3 vW,vN;varying vec2 vU;varying float vK;void main(){vec2 q=vU+.16*(grain(vec3(vU*5.,vK*40.)).ag-.5);float s=length(q*vec2(3.4,1.05)),a=1.-smoothstep(.55,.80,s),p=(1.-smoothstep(.75,1.,length(q*vec2(1.5,1.))))*(1.-a);vec3 l=giantLight(vW,normalize(vN),.9,.7),c=mix(vec3(.42,.33,.21)*(.6+.8*grain(vec3(vU.x*30.,vU.y*3.,vK*9.)).a)*l,vec3(.012,.009,.006),a);float o=max(a*.95,p*.75);if(o<.03)discard;gl_FragColor=vec4(show(air(c,vW)),o);}'});cutM.fragmentShader=giantCubes.eyes(cutM.fragmentShader);
  const cuts=mesh(cg,cutM,'pick cuts');cuts.renderOrder=1;let cn=0;
  // at, n: in his part's metres; along: which way the wood grows there: the slot stands across it a little.
  function cut(at,n,b,e){const z=R.unit(n),y0=Math.abs(z[1])<.95?[0,1,0]:b.z,x=R.unit(R.cross(y0,z)),y=R.cross(z,x),s=e==='bite'?.085:.06,i=cn++%CUTS,o=i*16,a=ib.array;for(let k=0;k<3;k++){a[o+k]=x[k]*s;a[o+4+k]=y[k]*s;a[o+8+k]=z[k];a[o+12+k]=at[k]-O[k]+z[k]*.012;}a[o+3]=(cn*.618)%1;ib.needsUpdate=true;cg.instanceCount=min(cn,CUTS);}
  const ms=performance.now()-t0;

  // ---------- once a picture ----------
  const A=new M4(),T=new M4(),B=new M4(),put=(o,s,m)=>{o.visible=true;o.matrix.copy(m);o.matrixWorldNeedsUpdate=true;if(s){s.visible=true;s.matrix.copy(m);s.matrixWorldNeedsUpdate=true;}},X=new V3(),Y=new V3(),Z=new V3(),meshes=[body,bodyShade,slabs,slabShade,cracks,cuts,...loose.flatMap(l=>[l.m,l.s])].filter(Boolean);
  // (JERKS: by its own name: on the ride they are laid before one is there: veteran-frame-play.js.) -> all of them?
  function lay(near,q){if(draped<all.length){for(const [i,b] of all.entries()){if(b.draped)continue;if(drape(b,i,near,q)){b.draped=true;draped++;for(const k in de)dg.attributes[k].needsUpdate=true;break;}}}return draped===all.length;}
  function view(who,n){
    const q=who.near.parts.get(n)||who.near.S.names&&who.near.S.names.get(n)/* HAND */,bare=who.S.here!==n||level.trip&&level.trip.bare;if(!q||!q.e||bare){for(const m of meshes)m.visible=false;return;}
    A.copy(q.back).multiply(T.makeTranslation(O[0],O[1],O[2]));if(body)put(body,bodyShade,A);put(slabs,slabShade,A);put(cuts,null,A);lay(who.near,q);if(draped)put(cracks,null,A);
    for(const {b,m,s} of loose){B.makeBasis(X.set(...b.x),Y.set(...b.y),Z.set(...b.z)).setPosition(...b.at);put(m,s,B.premultiply(q.back));}
  }
  return level.bolts.look={view,lay,cut,meshes,ms,wood,stone,dark,triangles:(fast.I.length+st.I.length+dI.length)/3+loose.reduce((s,l)=>s+l.m.geometry.index.count/3,0),get draped(){return draped;}};
};
if(typeof module!=='undefined')module.exports={boltForm};
