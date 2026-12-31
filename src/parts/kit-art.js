'use strict';
// WHAT HIS PARTS LOOK LIKE: each body of the mechanism (kit-shape.js) as one mesh, made of the parts of wheelMesh (wheel-art.js), with worn bright edges and rivets; ropes, chains, nets; the rock with its ledges and holes, and how it goes on; lamps. Browser only.
// buildPartScene(scene, shared, renderer, level); level.outside: {view(camera, dt, play), U, glsl, sky}.
const partArt=(()=>{
  const {min,max,abs,sin,cos,hypot,PI,round,ceil,floor,atan2}=Math,M4=THREE.Matrix4;
  // One form into the mesh K; m: where it is in its body.
  function add(K,q,m){
    const f=q.src,k=q.look+q.tone*.5,iron=q.look<2,W=.9;
    if(q.what==='box'||q.what==='plate'&&!q.R){
      const h=q.size.map(v=>v/2),b=min(.05,.22*min(...h));K.box(m,h,k,{b,cut:1});
      // Rivets along the two long edges of its broad faces.
      const s=[0,1,2].sort((i,j)=>q.size[j]-q.size[i]);if(iron&&f.rivets!==false&&q.size[s[1]]>=.34&&q.size[s[0]]>=.7){
        const L=q.size[s[0]],n=max(2,min(14,round(L/.55))),r=min(.05,.09*q.size[s[1]]),d=[0,0,0],row=q.size[s[1]]/2-max(.09,r*2.2);
        for(const e of q.size[s[2]]<.2?[1,-1]:[1,-1])for(const g of [1,-1])for(let i=0;i<n;i++){const p=[0,0,0];p[s[2]]=e*h[s[2]];p[s[1]]=g*row;p[s[0]]=-L/2+.16+(L-.32)*i/(n-1);const x=[...d];x[s[2]]=e;K.bolt(new M4().multiplyMatrices(m,K.axes(p,x)),r,r*.55,q.look===1?0:k);}}
      return;
    }
    if(q.what==='rod'){const [r,l]=f.rod,h=l/2,b=min(.03,r*.3);K.lathe(m,[[0,h,0],[r-b,h,W],[r,h-b,W],[r,-h+b,W],[r-b,-h,W],[0,-h,0]],k,{n:max(10,min(40,round(12+r*14)))});return;}
    if(q.what==='ring'){const [i,o,t]=f.ring,h=t/2,b=min(.04,.2*min(h,o-i));K.lathe(m,[[i+b,h,W],[o-b,h,W],[o,h-b,W],[o,-h+b,W],[o-b,-h,W],[i+b,-h,W],[i,-h+b,.6],[i,h-b,.6],[i+b,h,W]],k,{n:max(18,min(96,round(o*22)))});return;}
    if(q.what==='cog'){
      const [root,tip,t,n,inner=0]=f.cog,h=t/2,[a,c]=q.wide,b=min(.05,.2*h);K.lathe(m,inner?[[inner+b,h,W],[root,h,.2],[root,-h,.2],[inner+b,-h,W],[inner,-h+b,.6],[inner,h-b,.6],[inner+b,h,W]]:[[0,h,0],[root,h,.2],[root,-h,.2],[0,-h,0]],k,{n:max(24,min(120,n*4))});
      for(let i=0;i<n;i++){const g=i*2*PI/n,C=cos(g),S=sin(g),P=[[root*.93,-a],[root,-a],[tip,-c],[tip,c],[root,a],[root*.93,a]].map(([u,v])=>[u*S+v*C,u*C-v*S]);K.plate(m,P,-h,h,k,{b:min(.05,.3*c),bare:e=>[.1,.5,1.35,.5,.1,0][e]??.3});}return;
    }
    if(q.what==='plate'){
      const [w,h,d]=f.plate,B=f.bend,s=B<0?-1:1,R=q.R,E=.06,cuts=(l,n)=>[-l/2,-l/2+min(E,l*.2),...Array.from({length:n-1},(_,i)=>-l/2+l*(i+1)/n),l/2-min(E,l*.2),l/2],U=cuts(w,max(6,ceil(abs(B)*9))),V=cuts(h,max(1,ceil(h/.8))),dice=K.rnd(),pt=(u,v,e)=>{const g=u/R,r=R+e;return [r*sin(g),v,s*(r*cos(g)-R)];};
      const face=(A,D,P,N,L)=>{const g=A.map((a,i)=>D.map((e,j)=>K.at(m,P(a,e),N(a,e),[k,L(i,j),1,dice],[a,e])));for(let i=1;i<A.length;i++)for(let j=1;j<D.length;j++)K.quad(g[i-1][j-1],g[i][j-1],g[i][j],g[i-1][j]);},rim=(i,j)=>i===0||j===0||i===U.length-1||j===V.length-1?W:0;
      for(const e of [1,-1])face(U,V,(u,v)=>pt(u,v,e*d/2),u=>[e*sin(u/R),0,e*s*cos(u/R)],rim);for(const e of [1,-1]){face(U,[-d/2,d/2],(u,c)=>pt(u,e*h/2,c),()=>[0,e,0],()=>.6);face(V,[-d/2,d/2],(v,c)=>pt(e*w/2,v,c),()=>[e*cos(w/2/R),0,-e*s*sin(w/2/R)],()=>.6);}
      if(f.rivets!==false&&h>.5)for(const v of [1,-1])for(let i=0,n=max(2,round(w/.5));i<n;i++){const u=-w/2+.15+(w-.3)*i/(n-1),g=u/R;K.bolt(new M4().multiplyMatrices(m,K.axes(pt(u,v*(h/2-.13),d/2),[sin(g),0,s*cos(g)])),.045,.025,0);}return;
    }
    if(q.what==='turned'){
      // Its outline with a round end at both ends, turned.
      const l=f.turned,t=(f.thick||.1)/2,n=l.length,D=[];for(let i=1;i<n;i++){const a=l[i][0]-l[i-1][0],b=l[i][1]-l[i-1][1],e=hypot(a,b)||1;D.push([a/e,b/e]);}
      const side=s=>l.map((p,i)=>{const a=D[max(0,i-1)],b=D[min(n-2,i)],x=a[0]+b[0],y=a[1]+b[1],e=hypot(x,y)||1,c=max(.5,(x*b[0]+y*b[1])/e);return [p[0]+s*y/e*t/c,p[1]-s*x/e*t/c];}),cap=(p,d,s)=>Array.from({length:7},(_,i)=>{const g=PI/2*(1-(i+1)/4),x=d[0]*cos(g),y=d[1]*cos(g);return [p[0]+(x+s*d[1]*sin(g))*t,p[1]+(y-s*d[0]*sin(g))*t];});
      let o=[...side(1),...cap(l[n-1],D[n-2],1),...side(-1).reverse(),...cap(l[0],[-D[0][0],-D[0][1]],1)];o.push(o[0]);let a=0;for(let i=1;i<o.length;i++)a+=o[i-1][0]*o[i][1]-o[i][0]*o[i-1][1];if(a<0)o.reverse();
      // (What would lie beyond the axle is cut off.)
      if(o.some(p=>p[1]<-1e-6)){o.pop();const n=o.length,j=o.findIndex((p,i)=>p[1]<-1e-6&&o[(i+1)%n][1]>=-1e-6),l=[],cut=(p,q)=>[p[0]+(q[0]-p[0])*p[1]/(p[1]-q[1]||1),0];for(let i=1;i<=n;i++){const p=o[(j+i)%n],b=o[(j+i-1)%n];if(p[1]>=-1e-6){if(b[1]<-1e-6)l.push(cut(b,p));l.push(p);}else if(b[1]>=-1e-6)l.push(cut(b,p));}o=l;}
      const top=max(...o.map(p=>p[1]));K.lathe(m,o.map(([x,r])=>[max(0,r),x,r>top-.02?W:.12]),k,{n:max(20,min(72,round(top*30)))});return;
    }
    if(q.what==='net'){const [w,d]=f.net,g=f.mesh||.5,nx=max(2,round(w/g)),nz=max(2,round(d/g)),r=f.r||.035,line=(a,b,s)=>Array.from({length:s+1},(_,i)=>{const t=i/s;return [a[0]+(b[0]-a[0])*t,.012*sin(i*2.4+a[0]*7+a[2]*5),a[2]+(b[2]-a[2])*t];});
      for(let i=0;i<=nx;i++){const x=-w/2+w*i/nx;K.pipe(m,line([x,0,-d/2],[x,0,d/2],nz*2),i%nx?r:r*1.6,5,{n:6});}for(let i=0;i<=nz;i++){const z=-d/2+d*i/nz;K.pipe(m,line([-w/2,0,z],[w/2,0,z],nx*2),i%nz?r:r*1.6,5,{n:6});}
      for(let i=1;i<nx;i++)for(let j=1;j<nz;j++)K.box(new M4().multiplyMatrices(m,K.move(-w/2+w*i/nx,0,-d/2+d*j/nz,0,.6,0)),[r*1.7,r*1.5,r*1.7],5,{b:r*.7});return;}
    if(q.what==='lamp'){const r=f.lamp,o=[];for(let i=0;i<=10;i++){const a=PI*i/10;o.push([r*sin(a),r*cos(a),0]);}K.lathe(m,o,6,{n:16,dice:.42});for(const y of [-.55,.55])K.lathe(m,[[r*1.02,r*y+.018,1],[r*1.14,r*y,1],[r*1.02,r*y-.018,1]],0,{n:18});for(let i=0;i<4;i++){const a=i*PI/2+.4,p=[];for(let j=0;j<=8;j++){const e=PI*j/8;p.push([r*1.12*cos(e),r*1.12*sin(e)*sin(a),r*1.12*sin(e)*cos(a)]);}K.pipe(m,p,.016,0,{n:6});}return;}
    if(q.what==='own'){
      const g=f.own.skin(),P=g.pos,I=g.idx,n=P.length/3,N=new Float32Array(P.length);for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2],X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;for(const j of [a,b,c]){N[j]+=X;N[j+1]+=Y;N[j+2]+=Z;}}
      const dice=K.rnd(),o=[];for(let i=0;i<n;i++){const j=i*3;o.push(K.at(m,[P[j],P[j+1],P[j+2]],[N[j],N[j+1],N[j+2]],[k,(g.edge&&g.edge[i])||0,1,dice],g.uv?[g.uv[i*2],g.uv[i*2+1]]/* PENDULUM */:[P[j]+P[j+1],P[j+2]]));}for(const i of I)K.F.push(o[i]);
    }
  }
  function body(b){
    const K=wheelMesh(),m=new M4();for(const q of b.forms)if(q.seen&&!q.rope)for(let i=0;i<q.n;i++){const n=q.m;m.set(n[0],n[1],n[2],q.at[0]+i*q.D[0],n[3],n[4],n[5],q.at[1]+i*q.D[1],n[6],n[7],n[8],q.at[2]+i*q.D[2],0,0,0,1);add(K,q,m);}
    return K.P.length?done(K):null;
  }
  // (A number without its tone: as it is.)
  const done=K=>{const g=K.done(),h=g.attributes.how;for(let i=0;i<h.count;i++)if(Number.isInteger(h.getX(i)))h.setX(i,h.getX(i)+.5);return g;};
  // How open a place lies (0..1).
  const open=(F,x,y,z,n,k=1)=>{let o=0;for(const [h,w] of [[.16,.30],[.45,.34],[1.1,.30],[2.4,.22]]){const d=F(x+n[0]*h*k,y+n[1]*h*k,z+n[2]*h*k);o+=w*max(0,1-max(0,d)/(h*k));}return max(.12,1-o);};
  // ---------- all the ropes, one mesh, laid anew in each picture ----------
  function ropes(list){
    const N=7;let cap=0,P,Q,H,T,g=new THREE.BufferGeometry(),clock=0;
    function make(n){cap=n;P=new Float32Array(n*N*3);Q=new Float32Array(n*N*3);H=new Float32Array(n*N*4);T=new Float32Array(n*N*2);for(const [k,a,s] of [['position',P,3],['normal',Q,3],['how',H,4],['uv',T,2]])g.setAttribute(k,new THREE.BufferAttribute(a,s).setUsage(THREE.DynamicDrawUsage));g.setIndex(new THREE.BufferAttribute(new Uint32Array(n*N*6),1).setUsage(THREE.DynamicDrawUsage));}
    let laid=-1;
    function lay(){
      const need=list.reduce((n,r)=>n+r.P.length,0);if(need>cap){g.dispose();make(need+24);laid=-1;}const I=g.index.array;let v=0,e=0,key=0;
      for(const r of list){if(r.P.length<2||r.b.gone)continue;const L=r.P.length;let far=-r.run,x=0,y=0,z=0;key=key*31+L;
        for(let i=0;i<L;i++){
          const p=r.P[i],a=r.P[max(0,i-1)],b=r.P[min(L-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],l=hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;if(!i){if(abs(ty)>.9){x=1;y=z=0;}else{y=1;x=z=0;}}
          let d=x*tx+y*ty+z*tz;x-=tx*d;y-=ty*d;z-=tz*d;l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;const u=ty*z-tz*y,w=tz*x-tx*z,q=tx*y-ty*x;if(i){const c=r.P[i-1];far+=hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]);}
          for(let j=0;j<N;j++){const f=j/(N-1)*2*PI,c=cos(f),s=sin(f),nx=x*c+u*s,ny=y*c+w*s,nz=z*c+q*s,o=v*3,h=v*4;P[o]=p[0]+nx*r.r;P[o+1]=p[1]+ny*r.r;P[o+2]=p[2]+nz*r.r;Q[o]=nx;Q[o+1]=ny;Q[o+2]=nz;H[h]=r.f.look+r.f.tone*.5;H[h+1]=0;H[h+2]=.9;H[h+3]=r.dice;T[v*2]=far;T[v*2+1]=j/(N-1);v++;
            if(i&&j&&laid<0){const A=v-1,B=v-2,C=v-1-N,D=v-2-N;I[e++]=D;I[e++]=C;I[e++]=A;I[e++]=D;I[e++]=A;I[e++]=B;}else if(i&&j)e+=6;}
        }}
      if(laid!==key){if(laid>=0){laid=-1;return lay();}laid=key;g.index.needsUpdate=true;}for(const k of ['position','normal','how','uv'])g.attributes[k].needsUpdate=true;g.setDrawRange(0,e);
    }
    make(max(8,list.reduce((n,r)=>n+max(r.P.length,2),0)+24));list.forEach((r,i)=>r.dice=(i*.377+.21)%1);return {g,lay};
  }
  // A chain: links along it, one flat, one on edge.
  function chain(r,mat){
    const l=r.f.links,w=r.r,K=wheelMesh(),t=w*.34,o=[];for(let i=0;i<20;i++){const a=i/20*2*PI,c=cos(a),s=sin(a);o.push([c*(w-t)+(c>0?1:-1)*(l*.5+t-w)*(abs(c)>.02?1:0),s*(w-t),0]);}K.pipe(K.I,o,i=>t*(1-.18*abs(cos(i/20*2*PI))),r.f.look+r.f.tone*.5,{n:8,shut:true,wear:i=>abs(cos(i/20*2*PI))>.85?1:.12});
    const n=600,m=new THREE.InstancedMesh(done(K),mat,n),x=new THREE.Vector3(),y=new THREE.Vector3(),z=new THREE.Vector3(),M=new M4();m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.lay=()=>{let k=0;const P=r.P;if(P.length>1&&!r.b.gone){let s=((r.run%(2*l))+2*l)%(2*l)-l*1.5,far=0,odd=0;for(let i=1;i<P.length&&k<n;i++){const a=P[i-1],b=P[i],e=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1e-9;while(s<far+e&&k<n){if(s>=0){const h=(s-far)/e;x.set((b[0]-a[0])/e,(b[1]-a[1])/e,(b[2]-a[2])/e);y.set(0,0,1);if(abs(x.z)>.9)y.set(0,1,0);z.crossVectors(x,y).normalize();y.crossVectors(z,x);if(odd%2)M.makeBasis(x,z,y.multiplyScalar(-1));else M.makeBasis(x,y,z);M.setPosition(a[0]+(b[0]-a[0])*h,a[1]+(b[1]-a[1])*h,a[2]+(b[2]-a[2])*h);m.setMatrixAt(k++,M);}s+=l;odd++;}far+=e;}}m.count=k;m.instanceMatrix.needsUpdate=true;};return m;
  }
  return {add,body,done,open,ropes,chain};
})();

function buildPartScene(scene,shared,renderer,level){
  const V=THREE.Vector3,M4=THREE.Matrix4,{min,max,abs,hypot}=Math,X=level.X,R=level.crag,part=level.room,B=R.box,A=partArt;
  // ---------- light: the evening, lamps where one rests and where it ends ----------
  const lamps=(part.lamps||[]).map(l=>[l.x,l.y,l.z,l.far||8,1.9,.76,.20]),own=lamps.length,stand=[];
  if(part.lamps!==false)for(const q of [...(part.rests||[]),...(part.end?[{...part.end,last:true}]:[])]){if(q.on||lamps.length>11)continue;let x=q.x+(q.last?0:-1),z=.42,y=q.y+2.35;if(R.at(x,y,z-.7)>0)for(z=q.z-.6;z>B.z0&&R.at(x,y,z-.35)>0;z-=.1);if(lamps.some(l=>hypot(l[0]-x,l[1]-y,l[2]-z)<2.2))continue;lamps.push([x,y,z,q.last?11:8,q.last?2.9:1.9,q.last?1.2:.76,q.last?.30:.20]);stand.push([x,y,z]);}
  if(!lamps.length)lamps.push([0,-900,0,1,0,0,0]);
  const mid=[(R.W.x0+R.W.x1)/2,(B.y0+R.W.y1)/2+3,1],half=Math.max(10,hypot(R.W.x1-R.W.x0+4,R.W.y1-B.y0)/2),sky=partSky(scene,shared,renderer,level,{sun:part.sun||[-.74,.34,.60],lamps,mid,half,size:2048,inside:part.inside/* PISTONS */}),{U,glsl}=sky,looks=partLooks(U,glsl),metal=looks.metal({moss:part.moss??.35}),chained=looks.metal({many:true});
  const old=stoneScene(scene,shared,{boxes:[],lights:[[0,-900,0,0,0,0,.01]],fog:new V(.42,.30,.27),fogDensity:.0006,sun:new V(0,0,0),shaftDir:new V(0,1,0),hole:{x0:900,z0:900,x1:901,z1:901},roof:900,egg:new V(0,-1000,0),bounce:[.62,.46,.36],floorStep:1000,cull:{xz:999,y0:-999,y1:999},rand:()=>.5});
  level.look={U:Object.assign(old.U,{sunAt:U.sunAt,sunMat:U.sunMat,sunMap:U.sunMap}),common:old.common,lightsGLSL:old.lightsGLSL,daylight:`vec3 lit(vec3 p,vec3 N,vec3 s){return mix(vec3(.24,.20,.22),vec3(.40,.38,.46),N.y*.5+.5)+vec3(1.25,.74,.40)*max(0.,dot(N,vec3(${sky.SUN.toArray().map(v=>v.toFixed(4))})))*s.z;}`,shade:()=>[.9,.4,.8]};
  const put=(g,m)=>{const e=new THREE.Mesh(g,m);e.frustumCulled=false;scene.add(e);sky.cast(e);return e;};

  // ---------- the mechanism ----------
  const bodies=[],laid=[];for(const b of X.B){
    const g=A.body(b);if(!g)continue;const F=X.alone(b),p=g.attributes.position,n=g.attributes.normal,h=g.attributes.how;if(b.solid.length&&p.count*b.solid.length<4e6)for(let i=0;i<p.count;i++)h.setZ(i,A.open(F,p.getX(i),p.getY(i),p.getZ(i),[n.getX(i),n.getY(i),n.getZ(i)]));
    const e=put(g,metal);e.matrixAutoUpdate=false;bodies.push([b,e]);}
  {const l=X.ROPES.filter(r=>r.f.seen&&!r.f.links);if(l.length){const r=A.ropes(l);r.lay();put(r.g,metal);laid.push(r);}for(const r of X.ROPES)if(r.f.seen&&r.f.links){const m=A.chain(r,chained);scene.add(m);laid.push(m);sky.many(m);}}
  if(stand.length){const K=wheelMesh();for(const [x,y,z] of stand){A.add(K,partForms.form({lamp:.13}),K.move(x,y,z));K.pipe(K.I,[[x,y+.75,z-.75],[x,y+.62,z-.25],[x,y+.42,z],[x,y+.15,z]],.035,0,{n:7});K.box(K.move(x,y+.72,z-.6),[.10,.2,.06],0);}put(A.done(K),metal);}
  function place(){for(const [b,e] of bodies){const m=b.m,T=b.T;e.visible=!b.gone;e.matrix.set(m[0],m[1],m[2],T[0],m[3],m[4],m[5],T[1],m[6],m[7],m[8],T[2],0,0,0,1);e.matrixWorldNeedsUpdate=true;}for(const r of laid)r.lay();}

  // ---------- his rock ----------
  function rock(mesh,F,k){const n=mesh.pos.length/3,N=new Float32Array(n*3),H=new Float32Array(n*4),e=.12;for(let i=0;i<n;i++){const x=mesh.pos[i*3],y=mesh.pos[i*3+1],z=mesh.pos[i*3+2];let a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;N.set([a,b,c],i*3);const f=R.forms(x,y,z);H.set([f.edge,f.id,k?A.open(F,x,y,z,[a,b,c],1.5):.9,k&&R.slick(x,y,z,.6)?max(0,min(1,.5+R.sunk(x,y))):0],i*4);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(mesh.pos,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('how',new THREE.BufferAttribute(H,4));g.setIndex(mesh.idx);return g;}
  put(rock(caveMesh(R.field,R.at),R.at,true),looks.stone);
  // It goes on to all sides, bends away: he is large.
  {const row=(a,b,lo,hi,s)=>{const l=[];for(let v=lo;v<a;v+=s)l.push(v);l.push(a);const n=Math.round((b-a)/2);for(let i=1;i<n;i++)l.push(a+(b-a)*i/n);l.push(b);for(let v=b+s;v<=hi;v+=s)l.push(v);return l;},e=.3,x0=B.x0+e,x1=B.x1-e,y0=B.y0+e,y1=B.y1-e,xs=row(x0,x1,x0-90,x1+90,2),ys=row(y0,y1,y0-120,y1+110,2),pos=[],idx=[],away=(v,a,b)=>max(0,a-v,v-b),z=(x,y)=>R.face(x,y)*1.6-.05-.012*away(x,x0-4,x1+4)**2-.0035*away(y,y0-20,y1+20)**2;
    for(const y of ys)for(const x of xs)pos.push(x,y,z(x,y));const W=xs.length;for(let j=1;j<ys.length;j++)for(let i=1;i<W;i++){if(xs[i]>x0+.01&&xs[i-1]<x1-.01&&ys[j]>y0+.01&&ys[j-1]<y1-.01)continue;const a=(j-1)*W+i-1;idx.push(a,a+1,a+W+1,a,a+W+1,a+W);}put(rock({pos,idx},(x,y,q)=>q-z(x,y),false),looks.stone);}

  const grow=part.grows===false?null:partGrow(scene,level,sky),mine=part.look?part.look(scene,X.M,level,sky):null/* PENDULUM: its light, for what the room itself lays there */;
  level.outside={U,glsl,sky,looks,view(camera,dt,play){place();sky.view(camera,dt,play&&play.M);if(grow)grow.view(camera);const v=typeof mine==='function'?mine:mine&&mine.view;if(v)v.call(mine,camera,dt);}};
  level.paint=(renderer,scene,camera,frame)=>{sky.shadow();renderer.setRenderTarget(frame);renderer.render(scene,camera);};
  place();
}
