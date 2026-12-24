'use strict';
// How the walls that stab look (spikes.js): four looks, chosen by the owner from docs/concepts/spike-wall. Each patch is worked out twice,
// asleep and with its spikes out, corner by corner the same; the graphics card slides between the two. All patches of a level: one mesh.
// spikeShape(q): the corners of one patch (pure, Node-tested); spikeArt(scene, look, patches): the mesh; draw(): as they are now.
function spikeShape(patch){
  const V=THREE.Vector3,{sin,cos,PI,min,max,abs}=Math;let seed=1;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),R=(a,b)=>a+(b-a)*rnd();
  // tri: three corners, their colour, how: x: shine, y: how coarse its grain is, z: glow.
  let pos=[],tin=[],how=[];
  const tri=(a,b,c,col,h=[0,.3,0])=>{for(const q of [a,b,c]){pos.push(q.x,q.y,q.z);tin.push(...col);how.push(...h);}};
  const quad=(a,b,c,d,col,h)=>{tri(a,b,c,col,h);tri(a,c,d,col,h);};
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),tone=(c,k=.2)=>{const b=1-k/2+rnd()*k;return c.map(v=>v*b);};

  // ---------- on the rock ----------
  const {rock,normal,size}=patch,C=new V(...patch.c),N=new V(...patch.N),FX=patch.seed%2?1:-1,FY=patch.seed%4>1?1:-1,U=new V(...patch.U).multiplyScalar(FX*size),W=new V(...patch.W).multiplyScalar(FY*size);
  const nrm=q=>rock?new V(...normal(q.x,q.y,q.z)):N.clone(),snap=q=>{if(rock)for(let i=0;i<3;i++)q.addScaledVector(nrm(q),-rock(q.x,q.y,q.z));return q;};
  // The point u to the side, w up, on the rock's face, h off it; dir: the way out there.
  const on=(u,w,h=0)=>{const q=snap(C.clone().addScaledVector(U,u).addScaledVector(W,w));return h?q.addScaledVector(nrm(q),h):q;},dir=(u,w)=>nrm(on(u,w));
  const axes=d=>{const x=d.clone().cross(abs(d.y)<.9?new V(0,1,0):new V(1,0,0)).normalize();return [x,d.clone().cross(x).normalize()];};
  const ring=(o,d,r,n,turn=0,flat=1)=>{const [x,y]=axes(d);return Array.from({length:n},(_,i)=>{const a=turn+i/n*2*PI;return o.clone().addScaledVector(x,r*cos(a)).addScaledVector(y,r*flat*sin(a));});};
  const band=(A,B,col,h)=>{for(let i=0;i<A.length;i++){const j=(i+1)%A.length;quad(A[i],A[j],B[j],B[i],Array.isArray(col[0])?col[i%col.length]:col,h);}},cap=(A,o,col,h)=>{for(let i=0;i<A.length;i++)tri(A[i],A[(i+1)%A.length],o,col,h);};
  // A spike along l: [point, radius, colour] from its foot to its tip.
  function spike(l,h,n=5,turn=0){for(let i=0;i<l.length-1;i++){const [a,r,c]=l[i],[b,s,e]=l[i+1],d=b.clone().sub(a).normalize(),A=ring(a,d,r,n,turn);if(s<.002)cap(A,b,mix(c,e,.6),h);else band(A,ring(b,d,s,n,turn),mix(c,e,.4),h);}}
  // Bent: from a, along d, len long, leaning by k towards o at its tip.
  const curve=(a,d,len,o,k,r,cols,n=5)=>Array.from({length:n+1},(_,i)=>{const t=i/n;return [a.clone().addScaledVector(d,len*t).addScaledVector(o,len*k*t*t),r*(1-t)**.75,t<.5?mix(cols[0],cols[1],t*2):mix(cols[1],cols[2],t*2-1)];});
  const lump=(u,w,s,col,h)=>{const g=lump.g||(lump.g=new THREE.IcosahedronGeometry(1,0)),P=g.attributes.position,o=on(u,w,-s*.25),k=new Map(),[x,y]=axes(dir(u,w)),z=dir(u,w),f=i=>{const a=[P.getX(i),P.getY(i),P.getZ(i)],key=a.map(v=>v.toFixed(1)).join();if(!k.has(key))k.set(key,R(.75,1.15));const m=k.get(key)*s;return o.clone().addScaledVector(x,a[0]*m).addScaledVector(y,a[1]*m).addScaledVector(z,a[2]*m*.7);};for(let i=0;i<P.count;i+=3)tri(f(i),f(i+1),f(i+2),tone(col,.16),h);};
  const DARK=[.035,.03,.025],BLOOD=[.42,.05,.04];

  const LOOKS={
    // An old trap: carved plates with round holes, square bronze spikes behind them.
    trap(k){
      const S=.4,G=.022,ST=[.66,.6,.47];
      for(let i=-1;i<=1;i++)for(let j=-1;j<=2;j++){
        if(i===1&&j===2)continue;const u=i*S+R(-.01,.01),w=j*S-.2+R(-.01,.01),a=S/2-G,c=tone(ST,.28),lift=.075+R(-.012,.012),q=(x,y,h)=>on(u+x,w+y,h),b=a-.035;
        const E=[[-1,-1],[1,-1],[1,1],[-1,1]],lo=E.map(([x,y])=>q(x*a,y*a,-.03)),hi=E.map(([x,y])=>q(x*a,y*a,lift-.03)),top=E.map(([x,y])=>q(x*b,y*b,lift));
        band(lo,hi,c.map(v=>v*.55),[0,.5,0]);band(hi,top,c.map(v=>v*.82),[0,.5,0]);
        const o=q(0,0,lift),d=dir(u,w),r0=ring(o.clone(),d,.135,12),n4=top;
        // The plate's face, a hole in its middle.
        for(let m=0;m<12;m++){const x=r0[m],y=r0[(m+1)%12],near=p=>n4.reduce((z,t)=>t.distanceTo(p)<z.distanceTo(p)?t:z),A=near(x),B=near(y);tri(x,y,A,c,[0,.45,0]);if(A!==B)tri(y,B,A,c,[0,.45,0]);}
        const r1=ring(o.clone().addScaledVector(d,.022),d,.115,12),r2=ring(o.clone().addScaledVector(d,.018),d,.082,12),r3=ring(o.clone().addScaledVector(d,-.06),d,.074,12);
        band(r0,r1,c.map(v=>v*1.05),[0,.4,0]);band(r1,r2,c.map(v=>v*1.18),[0,.4,0]);band(r2,r3,[.12,.1,.08]);cap(r3,o.clone().addScaledVector(d,-.06),DARK);
        const len=-.035+.56*k,B0=[.55,.33,.13],B1=[.86,.56,.2],t=o.clone().addScaledVector(d,-.06),e=o.clone().addScaledVector(d,len+.02);
        spike([[t,.052,B0],[o.clone().addScaledVector(d,k?len-.24:-.045),.046,B1],[e,.001,k?mix(B1,BLOOD,.25):B1]],[.9,.22,0],4,.4);
      }
      for(let i=0;i<11;i++)lump(R(-.68,.68),rnd()<.5?R(-.78,-.62):R(.78,.92),R(.04,.09),[.4,.42,.24]);
    },
    // Creepers with buds; from each bud a long thorn.
    vines(k){
      const G=[.27,.34,.12],B=[.3,.22,.12];
      const run=(pts,r)=>{const n=26,c=new THREE.CatmullRomCurve3(pts.map(([u,w,h])=>on(u,w,h))),l=[];for(let i=0;i<=n;i++)l.push(c.getPointAt(i/n));for(let i=0;i<n;i++){const d=l[i+1].clone().sub(l[i]).normalize(),f=i/n,q=r*(1-.35*f),s=r*(1-.35*(i+1)/n),g=c=>tone(mix(B,G,.35+.65*abs(sin(i*.9))),.25);band(ring(l[i],d,q,6),ring(l[i+1],d,s,6),[g(),g(),g()],[.12,.35,0]);}return l;};
      const paths=[[[-.75,-.75,.02],[-.42,-.3,.1],[-.5,.15,.06],[-.1,.5,.12],[-.2,.95,.03]],[[.8,-.6,.02],[.42,-.42,.11],[.12,-.05,.07],[.35,.4,.12],[.2,.9,.03]],[[-.85,.35,.02],[-.4,.42,.1],[.05,.18,.13],[.45,.12,.08],[.85,.3,.02]],[[-.3,-.9,.02],[-.05,-.5,.1],[-.3,-.1,.09],[.05,.25,.05],[.6,.75,.03]],[[.35,-.95,.02],[.2,-.6,.08],[.6,-.1,.1],[.5,.55,.07],[.7,.9,.02]]];
      paths.forEach((p,i)=>{const l=run(p,.042-.004*i);
        for(let m=2;m<25;m+=2){const o=l[m],d=nrm(snap(o.clone())),t=l[m+1].clone().sub(l[m-1]).normalize(),sd=d.clone().cross(t),s=m%4?1:-1,v=d.clone().multiplyScalar(.95).addScaledVector(sd,s*R(.05,.45)).addScaledVector(t,R(-.3,.3)).normalize();
          {const len=(m%4===2?.05:.004)+(.3+.2*rnd())*k;spike(curve(o.clone().addScaledVector(v,.02),v,len,t,.28*k,.024+.006*k,[mix(G,B,.4),k?[.72,.62,.36]:[.6,.3,.16],k?[.5,.08,.05]:[.75,.3,.14]]),[.25,.2,0],5);}
          if(rnd()<.62){const e=o.clone().addScaledVector(sd,s*-.03),w=.05+.035*rnd(),q=sd.clone().multiplyScalar(-s).addScaledVector(t,R(-.6,.6)).addScaledVector(d,.35).normalize(),x=q.clone().cross(d).normalize(),tip=e.clone().addScaledVector(q,w*2.9),mid=e.clone().addScaledVector(q,w*1.4).addScaledVector(d,.02),c=tone([.3,.46,.13],.5);tri(e,mid.clone().addScaledVector(x,w*.62),mid,c);tri(e,mid,mid.clone().addScaledVector(x,-w*.62),c.map(z=>z*.8));tri(mid.clone().addScaledVector(x,w*.62),tip,mid,c);tri(mid,tip,mid.clone().addScaledVector(x,-w*.62),c.map(z=>z*.8));}}});
    },
    // Dark burrs that cling to the rock, their quills laid flat; then all of them stand up.
    burrs(k){
      const Q=[.12,.09,.1];
      for(const [u,w,r] of [[-.1,.1,.17],[.36,-.16,.14],[-.48,-.2,.13],[.3,.42,.12],[-.36,.55,.13],[-.02,-.52,.15],[.6,.2,.09],[-.66,.22,.08],[.48,-.62,.1],[-.5,-.68,.09],[.02,.82,.09]]){
        const d=dir(u,w),o=on(u,w,-.02),[x,y]=axes(d),H=6,dome=(a,b)=>o.clone().addScaledVector(d,r*.8*sin(b)).addScaledVector(x,r*cos(b)*cos(a)).addScaledVector(y,r*cos(b)*sin(a));
        for(let i=0;i<4;i++)for(let j=0;j<10;j++){const a=j/10*2*PI,b=(j+1)/10*2*PI,e=i/4*PI/2,f=(i+1)/4*PI/2;quad(dome(a,e),dome(b,e),dome(b,f),dome(a,f),tone(mix([.2,.1,.13],[.34,.15,.16],i/4),.2),[.5,.2,0]);}
        for(let m=0,M=Math.round(r*330);m<M;m++){
          const b=Math.asin(.08+.92*(m+.5)/M),a=m*2.39996,q=dome(a,b),v=q.clone().sub(o).normalize(),lie=x.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a)).addScaledVector(d,-.35),
            s=v.clone().multiplyScalar(k).addScaledVector(lie,1-k).addScaledVector(d,.3*k).normalize(),len=r*(.75+1.9*k)*R(.8,1.1);
          spike([[q.clone().addScaledVector(v,-.01),.0085+.003*k,Q],[q.clone().addScaledVector(s,len*.7),.006+.002*k,mix(Q,[.5,.2,.1],.35)],[q.clone().addScaledVector(s,len),.001,[1.,.5,.16]]],[.5,.1,k*.12],4,m);
        }
      }
    },
    // Cut canes in the rock; sharpened ones shoot out of them.
    canes(k){
      const Y=[.62,.6,.26],G=[.4,.5,.2];
      [[-.42,.5],[-.06,.62],[.3,.46],[-.6,.12],[-.22,.16],[.16,.08],[.52,.1],[-.4,-.28],[-.02,-.34],[.36,-.3],[-.18,-.72],[.24,-.7]].forEach(([u0,w0],i)=>{
        const u=u0+R(-.03,.03),w=w0+R(-.03,.03),r=R(.054,.07),d=dir(u,w).addScaledVector(U,R(-.12,.12)).addScaledVector(W,R(-.02,.16)).normalize(),o=on(u,w,-.05),h=R(.13,.2),c=()=>tone(mix(Y,G,(i*.37)%1),.24),A=ring(o,d,r,8),e=o.clone().addScaledVector(d,h);
        band(A,ring(o.clone().addScaledVector(d,h*.62),d,r,8),[c(),c(),c(),c()],[.35,.2,0]);
        const j=o.clone().addScaledVector(d,h*.62);band(ring(j,d,r*1.13,8),ring(j.clone().addScaledVector(d,.018),d,r*1.13,8),tone([.78,.72,.42],.1),[.3,.2,0]);
        band(ring(j,d,r,8),ring(e,d,r,8),[c(),c(),c()],[.35,.2,0]);band(ring(e,d,r,8),ring(e,d,r*.74,8),[.86,.78,.5],[.1,.2,0]);
        const x=e.clone().addScaledVector(d,-.07);band(ring(e,d,r*.74,8),ring(x,d,r*.7,8),[.13,.11,.06]);cap(ring(x,d,r*.7,8),x,DARK);
        // The stake: cut slantwise, its pale inside to be seen.
        const len=-.03+.54*k*R(.88,1.08);{const q=r*.6,f=e.clone().addScaledVector(d,len-.2),[a1,b1]=axes(d),up=b1.y>0?b1:b1.clone().negate(),F=ring(f,d,q,8),B=ring(x,d,q,8),T=ring(f,d,q,8).map(z=>{const s=z.clone().sub(f).dot(up)/q;return z.addScaledVector(d,.1*(1-s)).lerp(e.clone().addScaledVector(d,len).addScaledVector(up,-q),.12+.76*(.5-s/2));});
          band(B,F,[c(),c(),c(),c()],[.4,.2,0]);band(F,T,[c(),c(),c()],[.4,.2,0]);const m=T.reduce((s,z)=>s.add(z),new V()).multiplyScalar(1/8);cap(T,m,[.98,.9,.62],[.2,.15,0]);
        }
      });
    }};
  function made(k){seed=patch.seed*7919+5;pos=[];tin=[];how=[];LOOKS[patch.look](k);return {pos,tin,how};}
  const a=made(0),b=made(1);return {asleep:a.pos,out:b.pos,tintA:a.tin,tintB:b.tin,how:b.how};
}
function spikeArt(scene,look,list){
  const MOST=32,K=new Float32Array(MOST),S=list.map(spikeShape),n=S.reduce((m,s)=>m+s.asleep.length/3,0),g=new THREE.BufferGeometry();
  const join=(key,one)=>{const a=new one(n*3);let o=0;for(const s of S){const l=s[key];for(let i=0;i<l.length;i++)a[o+i]=one===Float32Array?l[i]:Math.max(0,Math.min(255,l[i]/1.3*255));o+=l.length;}return new THREE.BufferAttribute(a,3,one!==Float32Array);};
  const id=new Float32Array(n);{let o=0;S.forEach((s,i)=>{const m=s.asleep.length/3;id.fill(i,o,o+m);o+=m;});}
  for(const [name,key,one] of [['position','asleep',Float32Array],['far','out',Float32Array],['tintA','tintA',Uint8Array],['tintB','tintB',Uint8Array],['how','how',Uint8Array]])g.setAttribute(name,join(key,one));
  g.setAttribute('id',new THREE.BufferAttribute(id,1));
  // (Every face is flat: its normal comes from the picture itself.)
  const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...(look?look.U:{}),K:{value:K}},side:THREE.DoubleSide,
    vertexShader:`attribute vec3 far,tintA,tintB,how;attribute float id;uniform float K[${MOST}];varying vec3 p,c,h;
      void main(){float k=K[int(id+.5)];p=mix(position,far,k);c=mix(tintA,tintB,clamp(k,0.,1.))*1.3;h=how*1.3;h.z*=clamp(k,0.,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:(look?look.common+look.lightsGLSL:'')+`varying vec3 p,c,h;
      void main(){
        vec3 E=normalize(cameraPosition-p),N=normalize(cross(dFdx(p),dFdy(p))),a=c;if(dot(N,E)<0.)N=-N;vec3 R=reflect(-E,N);
        a*=1.-h.y*.5+h.y*fract(sin(dot(floor(p*44.),vec3(12.9,78.2,37.7)))*43758.5);
        vec3 l=mix(vec3(.3,.29,.28),vec3(.62,.6,.58),N.y*.5+.5)+lamps(p,N)*1.15,s=vec3(0.);
        for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*pow(max(dot(R,d/r),0.),12.);}
        s+=vec3(.5,.55,.6)*pow(max(dot(R,normalize(vec3(-.3,.9,.2))),0.),9.)*.7;
        gl_FragColor=vec4(haze(mix(a*l,c*1.25,h.z)+s*h.x*(.4+c),p),1.);
      }`}));
  mesh.frustumCulled=false;scene.add(mesh);
  return {mesh,corners:n,K,draw(){list.forEach((q,i)=>{K[i]=spikeRules.out(q);});}};
}
