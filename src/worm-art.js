'use strict';
// How the worm (worm.js) looks: its three bodies, its trail of broken rock, the bump over its head, the rock that swells and
// bursts, the holes it leaves. The bodies are those of docs/concepts/worm/draw.js (family, legs, mouth): the owner chose them.
// wormLooks: the models, a body bent along its spine, how the trail and the swelling move (pure, Node-tested);
// wormArt: the meshes. Everything is made at load.
const wormLooks=(()=>{
  const {sin,cos,min,max,abs,floor,round,exp,hypot,PI}=Math,V=THREE.Vector3;
  // RINGS: of a body, 0 at its neck; the jaws are ahead of it. SEG: from ring to ring as the models are drawn (m); in the game the
  // spine says. NECK: the neck is this far behind the spine's first point, so that this lies in the mouth.
  const RINGS=19,LAST=RINGS-1,SEG=.12,NECK=.12;
  // THICK: how thick the models are drawn (the pack's r).
  const THICK={pale:.2,legs:.17,mouth:.22};
  // How far the parts of a mouth lean out (rad), shut and wide open: jaws, pincers.
  const LEAN={jaw:[-.46,.78],claw:[-.1,.62]};
  const clamp=x=>min(1,max(0,x)),ease=x=>x*x*(3-2*x);
  const EARTH=[[.4,.34,.25],[.31,.27,.2],[.47,.41,.31],[.24,.2,.15]],PALE=[.93,.82,.76],BLOOD=[.55,.1,.1],TOOTH=[.95,.92,.8],DARK=[.05,.03,.03];
  const mixc=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const dice=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // A broken stone: 20 corners' triangles, each corner a little in or out.
  function stone(rnd){
    const g=new THREE.IcosahedronGeometry(1,0),P=g.attributes.position,k=new Map(),out=[];
    for(let i=0;i<P.count;i++){const a=[P.getX(i),P.getY(i),P.getZ(i)],key=a.map(v=>v.toFixed(1)).join();if(!k.has(key))k.set(key,.72+.43*rnd());out.push(new V(...a).multiplyScalar(k.get(key)));}
    return out;
  }

  // ---------- the bodies ----------
  // Triangles: pos: from the middle of its ring: to its side, up, forward; bone: which ring; tint; how: [wet shine, veins, glow
  // (2 and more: only as far as the mouth is open), how far it swings to and fro (legs)]; hinge: what the mouth does to it:
  // [side, up: which way it leans out, from which height, 1 jaw 2 claw], or [how narrow when shut, how far ahead, 0, 3 round mouth].
  function model(kind){
    const rnd=dice(7),pos=[],bone=[],tint=[],how=[],hinge=[],NONE=[0,0,0,0];let ring=-1,H=NONE;
    const wave=k=>u=>sin(u*LAST/26*k),thin=u=>[.3,.62,.84,.95][round(u*LAST)]||1;
    const F=Array.from({length:RINGS},(_,i)=>({u:i/LAST,p:new V(0,0,(i-LAST)*SEG),t:new V(0,0,1),up:new V(0,1,0),side:new V(-1,0,0)})),head=F[LAST];
    const tri=(a,b,c,col,h,w)=>[a,b,c].forEach((q,k)=>{const i=ring<0?max(0,min(LAST,round(-q.z/SEG))):ring;pos.push(-q.x,q.y,q.z+i*SEG);bone.push(i);tint.push(...col);how.push(h[0],h[1],h[2],w?w[k]:0);hinge.push(...typeof H==='function'?H(q):H);});
    const quad=(a,b,c,d,col,h)=>{tri(a,b,c,col,h);tri(a,c,d,col,h);};
    // A spike from a to b; w: how far its foot and its tip swing.
    function spike(a,b,r,col,h,n=5,w=null){
      const d=b.clone().sub(a).normalize(),x=new V(0,1,0).cross(d);if(x.lengthSq()<.01)x.set(1,0,0);x.normalize();
      const y=d.clone().cross(x).normalize(),at=i=>a.clone().addScaledVector(x,r*cos(i/n*2*PI)).addScaledVector(y,r*sin(i/n*2*PI));
      for(let i=0;i<n;i++)tri(at(i),at(i+1),b,col,h,w&&[w[0],w[0],w[1]]);
    }
    function lump(c,s,col,h){const l=stone(rnd).map(q=>new V(q.x*s[0],q.y*s[1],q.z*s[2]).add(c));for(let i=0;i<l.length;i+=3)tri(l[i],l[i+1],l[i+2],col,h);}
    const rim=(f,r,a)=>f.p.clone().addScaledVector(f.up,r*cos(a)).addScaledVector(f.side,r*sin(a));
    function tube(r,col,h,sides=11){for(let i=0;i<LAST;i++)for(let j=0;j<sides;j++){const a=j/sides*2*PI,b=(j+1)/sides*2*PI,f=F[i],g=F[i+1];if(!i)tri(rim(f,r(0),b),rim(f,r(0),a),new V(0,0,-LAST*SEG-.05),col(0,(a+b)/2,0),h);quad(rim(f,r(f.u),a),rim(f,r(f.u),b),rim(g,r(g.u),b),rim(g,r(g.u),a),col((f.u+g.u)/2,(a+b)/2,i),h);}}
    // Three jaws, straight ahead here; the hinge leans them. Teeth on their edges, a fang at the end, the throat between them.
    function jaws(r,n,len,skin,inside,h,teeth,turn){
      const f=head;for(let j=0;j<12;j++){const a=rim(f,r*.96,j/12*2*PI),b=rim(f,r*.96,(j+1)/12*2*PI),q=.45,c=new V(0,0,-.05-r*1.1),m=x=>x.clone().lerp(c,q);quad(a,b,m(b),m(a),[.34,.05,.06],[.3,0,2.55]);tri(m(a),m(b),c,[.2,.03,.04],[.3,0,2.95]);}
      for(let k=0;k<n;k++){
        const a0=turn+(k-.5)/n*2*PI,a1=turn+(k+.5)/n*2*PI,am=(a0+a1)/2,out=new V().addScaledVector(f.up,cos(am)).addScaledVector(f.side,sin(am)),N=5;H=[sin(am),cos(am),0,1];
        const edge=(s,i)=>{const u=i/N,w=(1-u*u)*(s?1:-1);return rim(f,r,am+w*(a1-a0)/2).lerp(out.clone().multiplyScalar(r),u*.75).addScaledVector(f.t,len*u*(1-.12*abs(w)));};
        const ridge=i=>out.clone().multiplyScalar(r*1.02+.05*sin(i/N*PI)).addScaledVector(f.t,len*i/N),low=q=>q.clone().addScaledVector(out,-.022);
        for(let i=0;i<N;i++){quad(edge(0,i),ridge(i),ridge(i+1),edge(0,i+1),skin,h);quad(ridge(i),edge(1,i),edge(1,i+1),ridge(i+1),skin,h);quad(low(edge(0,i)),low(edge(0,i+1)),low(edge(1,i+1)),low(edge(1,i)),mixc(inside,DARK,.25-.05*i),[.4,0,2+.42*(1-i/N)]);}
        for(let i=0;i<teeth;i++)for(const s of [0,1]){const b=low(edge(s,i+.6)).lerp(low(ridge(i+.6)),.12);spike(b,b.clone().addScaledVector(out,-.085+.01*i).addScaledVector(f.t,.03),.017,TOOTH,[.5,0,0],4);}
        const b=low(ridge(N-.7));spike(b,b.clone().addScaledVector(f.t,.13).addScaledVector(out,-.05),.026,TOOTH,[.5,0,0],5);
      }
      H=NONE;
    }
    if(kind==='pale'){// A: the skin of the creatures, three jaws as they have three arms.
      const w=wave(95),r=u=>(.2+.018*w(u))*thin(u)*(1-.12*u);
      tube(r,(u,a,i)=>mixc(PALE,i%3?[.8,.68,.64]:[.52,.5,.55],i%3===0?.75:.15+.25*max(0,-cos(a))),[.35,1,0]);ring=0;jaws(r(1),3,.34,PALE,BLOOD,[.35,1,0],3,PI/3);
    }else if(kind==='legs'){// D: a hard brown shell, a hundred legs, pincers.
      for(let i=0;i<LAST;i++){
        const f=F[i],g=F[i+1],c=i%2?[.34,.13,.07]:[.46,.19,.08],A=(q,z,a)=>q.p.clone().addScaledVector(q.up,z*.72*cos(a)).addScaledVector(q.side,z*1.35*sin(a)),end=thin(f.u),to=thin(g.u);
        for(let j=0;j<10;j++){const a=j/10*2*PI,b=(j+1)/10*2*PI;if(!i)tri(A(f,.15*end,b),A(f,.15*end,a),new V(0,0,-LAST*SEG-.06),c,[.75,0,0]);quad(A(f,.15*end,a),A(f,.15*end,b),A(g,.122*to,b),A(g,.122*to,a),j>2&&j<7?[.5,.33,.2]:c,[.75,0,0]);}
        if(i)for(const s of [-1,1]){
          ring=LAST-i;const a=f.p.clone().addScaledVector(f.side,s*.18*end),b=a.clone().addScaledVector(f.side,s*.16).addScaledVector(f.up,.07),c=b.clone().addScaledVector(f.side,s*.11).addScaledVector(f.up,-.2);
          spike(a,b.clone().lerp(a,-.2),.022,[.95,.5,.14],[.4,0,0],4,[0,s*.1]);spike(b,c,.017,[.95,.56,.2],[.4,0,0],4,[s*.09,s*.17]);ring=-1;
        }
      }
      const f=head,by=(q,t,s,u)=>q.clone().addScaledVector(f.t,t).addScaledVector(f.side,s).addScaledVector(f.up,u);ring=0;
      lump(f.p,[.2,.12,.17],[.55,.2,.07],[.8,0,0]);
      for(let j=0;j<8;j++){// A small round maw between them.
        const e=(k,x,z)=>new V(-sin(k/8*2*PI)*x,cos(k/8*2*PI)*x*.72-.012,z);quad(e(j,.12,.1),e(j+1,.12,.1),e(j+1,.088,.225),e(j,.088,.225),[.3,.1,.05],[.6,0,0]);tri(e(j,.086,.222),e(j+1,.086,.222),new V(0,-.012,.2),[.3,.06,.04],[.3,0,2.95]);
        spike(e(j+.5,.082,.215),e(j+.5,.035,.262),.014,TOOTH,[.5,0,0],4);}
      for(const s of [-1,1]){
        const a=by(f.p,.12,s*.12,0),b=by(a,.15,s*.12,0),c=by(b,.14,-s*.17,0);H=[s,0,.12,2];spike(a,b.clone().lerp(a,-.3),.045,[.2,.07,.04],[.9,0,0],5);spike(b,c,.036,[.14,.05,.03],[.9,0,0],5);H=NONE;
        spike(by(a,0,0,.06),by(a,.38,s*.42,.25),.013,[.8,.4,.12],[0,0,0],4,[0,s*.05]);
        for(const k of [0,1])lump(by(f.p,.13-.04*k,s*(.07+.05*k),.095),[.022,.022,.022],[1,.85,.3],[0,0,1]);
      }
    }else{// E: an earthworm grown big: rings, and a round mouth full of teeth. Shut it is a blunt snout.
      const w=wave(62),r=u=>(.2+.022*abs(w(u)))*thin(u)*(u>.93?1+(u-.93)*2.2:1),z=r(1);
      H=q=>[[.5,.7,.88][round(-q.z/SEG)]||1,0,0,3];tube(r,(u,a,i)=>u>.28&&u<.4?[.86,.5,.4]:mixc([.62,.33,.29],[.44,.21,.2],i%2),[.85,0,0],13);ring=0;
      const at=d=>({p:new V(0,0,d),up:head.up,side:head.side}),lip=(k,d)=>[k>.9?.5:.36,k>.6?.06:.02,0,3];
      for(const [a,b,d,e,c,g] of [[1,.98,0,.05,[.8,.42,.36],0],[.98,.72,.05,.01,[.7,.2,.2],2.04],[.72,.4,.01,-.16,[.42,.06,.07],2.22],[.4,.05,-.16,-.3,[.1,.01,.02],2.95]]){
        H=q=>lip(hypot(q.x,q.y)/z);for(let j=0;j<16;j++){const s=j/16*2*PI,t=(j+1)/16*2*PI,A=at(d),B=at(e);quad(rim(A,z*a,s),rim(A,z*a,t),rim(B,z*b,t),rim(B,z*b,s),c,[.45,0,g]);}}
      H=[.4,.04,0,3];
      for(const [k,q,d,len,w] of [[16,.86,.03,.13,.02],[12,.62,-.03,.11,.018],[8,.42,-.12,.09,.015]])for(let j=0;j<k;j++){const a=(j+.5*(k===12))/k*2*PI,b=rim(at(d),z*q,a);spike(b,b.clone().addScaledVector(head.t,len*.55).sub(rim({...head,p:new V()},len*.75,a)),w,TOOTH,[.5,0,0],4);}
    }
    return {n:pos.length/3,pos,bone,tint,how,hinge};
  }
  // How the mouth moves a corner q (x: side, y: up, z: forward) with hinge h, o: how far it is open. (The shader does the same.)
  function gape(q,h,o){
    if(h[3]===3){const k=h[0]+(1-h[0])*o;return [q[0]*k,q[1]*k,q[2]+(1-o)*h[1]];}
    if(!h[3])return q.slice();
    const l=h[3]===1?LEAN.jaw:LEAN.claw,a=l[0]+(l[1]-l[0])*o,z=q[2]-h[2];return [q[0]+h[0]*z*sin(a),q[1]+h[1]*z*sin(a),h[2]+z*cos(a)];
  }

  // ---------- bent along its spine ----------
  // l: RINGS points [x,y,z] from the head to the tail; up: the head's back. Sets for each ring its middle P, its way T and its back Y.
  // The back is carried along from ring to ring, so nothing twists.
  function frames(l,up,P,T,Y){
    for(let i=0;i<RINGS;i++){
      let a=max(0,i-1),b=min(LAST,i+1),x=l[a][0]-l[b][0],y=l[a][1]-l[b][1],z=l[a][2]-l[b][2],d=hypot(x,y,z);
      while(d<1e-4&&b<LAST&&!i){b++;x=l[a][0]-l[b][0];y=l[a][1]-l[b][1];z=l[a][2]-l[b][2];d=hypot(x,y,z);}
      if(d>1e-4)T[i].set(x/d,y/d,z/d);else if(i)T[i].copy(T[i-1]);
    }
    for(let i=0;i<RINGS;i++){
      const p=l[i],q=l[min(LAST,i+1)],d=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
      if(i<LAST&&d>1e-4){const k=min(1,NECK/d);P[i].set(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k);}else P[i].set(p[0]-T[i].x*NECK,p[1]-T[i].y*NECK,p[2]-T[i].z*NECK);
      const u=i?Y[i-1]:up,t=T[i],k=u.dot(t);Y[i].copy(u).addScaledVector(t,-k);
      if(Y[i].lengthSq()<1e-6)Y[i].set(abs(t.y)<.9?0:1,abs(t.y)<.9?1:0,0).addScaledVector(t,-(abs(t.y)<.9?t.y:t.x));Y[i].normalize();
    }
  }
  // The head's back, from step to step: carried along with its way t; it turns to the sky as long as it does not fly straight up or
  // down. first: it just came out, along f: a head that points up has its back to where it came from.
  function back(up,t,f,dt,first=false){
    if(first){up.set(0,1,0).addScaledVector(t,-t.y);if(up.lengthSq()<.04)up.set(-f[0]*t.y,.001-f[1]*t.y,-f[2]*t.y);}
    up.addScaledVector(t,-up.dot(t));if(up.lengthSq()<1e-6)up.set(1,0,0).addScaledVector(t,-t.x);up.normalize();
    const w=max(0,1-abs(t.y)*1.15),k=min(1,dt*7*w);if(k>0){up.x-=t.x*t.y*k;up.y+=(1-t.y*t.y)*k;up.z-=t.z*t.y*k;up.normalize();}
    return up;
  }

  // ---------- the rock ----------
  // A piece of the trail of this age (s) of life: [its size, how far it stands out (m)]: up within RISE s, higher at first, then it
  // settles; in its last SINK s it goes back into the rock.
  const RISE=.2,SINK=7;
  function trail(age,life,out){
    const up=ease(clamp(age/RISE)),gone=ease(clamp((age-life+SINK)/SINK));
    out[0]=age<0||age>=life?0:up*(1+.32*exp(-max(0,age-RISE)*2.2))*(1-.7*gone);out[1]=-.1*(1-up)-.09*gone;return out;
  }
  // The bump over the head: how high the rock stands s metres ahead of it.
  const bump=s=>exp(-s*s/.034);
  // The swelling at k (0..1): it rises in three jolts: 0..1.
  const swell=k=>{k=clamp(k);const n=min(2,floor(k*3)),j=ease(clamp((k*3-n)*2.2)),l=[0,.5,.76,.96];return l[n]+(l[n+1]-l[n])*j+.04*k;};
  // The dome's slabs, once, on the plane (z: out of the rock): d: which way, s: size, c: colour.
  const DOME=.6,slabs=(()=>{const rnd=dice(5),l=[];for(const [k,e] of [[1,1.5],[6,.95],[11,.55],[15,.2]])for(let j=0;j<k;j++){const a=j/k*2*PI+e*3;l.push({d:new V(cos(a)*cos(e),sin(a)*cos(e),sin(e)),s:DOME*(k===1?.42:.28+.08*rnd()),c:EARTH[floor(rnd()*4)].map(v=>v*1.1),w:rnd()});}return l;})();
  // Stones per piece of the trail: {p: its middle, r: its size}; z: out of the rock.
  const PIECE=(()=>{const rnd=dice(11),R=(a,b)=>a+(b-a)*rnd();return Array.from({length:9},()=>({p:new V(R(-1,1)*.13,R(-1,1)*.13,-.01+R(0,.05)),r:R(.045,.095),e:new THREE.Euler(R(0,6),R(0,6),R(0,6)),c:floor(rnd()*4)}));})();
  return {RINGS,LAST,SEG,NECK,THICK,LEAN,EARTH,DOME,RISE,SINK,KINDS:['pale','legs','mouth'],clamp,ease,dice,stone,model,gape,frames,back,trail,bump,swell,slabs,PIECE};
})();

// ---------- in the world ----------
// pack: wormPack's. view(camera, dt): each frame; reset(): with the pack's. All of it is in group; the first frame draws every
// mesh once, with nothing to be seen, so that no shader is made during play. If the pack or the level has a field F (metres to
// the rock), stones bounce on it and cracks follow it.
function wormArt(scene,look,pack){
  const L=wormLooks,V=THREE.Vector3,Q=THREE.Quaternion,{sin,cos,min,max,abs,exp,sqrt,random,PI}=Math,{RINGS,clamp,ease,EARTH}=L;
  const R=(a,b)=>a+(b-a)*random(),group=new THREE.Group(),f=v=>v.toFixed(4),pick=()=>EARTH[random()*4|0];
  const F=pack.F||(typeof world!=='undefined'&&world?world.F:null);
  // Worms drawn at once, their marks and stones: BUMP: stones over a head, HOLES: as many as the pack keeps, RIM: slabs round one.
  const W=3,BUMP=12,HOLES=8,RIM=18,BITS=180,DUST=110,S=L.slabs.length,PIECES=pack.trail.length;
  const light='vec3 lit(vec3 p,vec3 N){return mix(vec3(.3,.29,.28),vec3(.62,.6,.58),N.y*.5+.5)+lamps(p,N)*1.15;}',grain='float grain(vec3 q){return .86+.28*fract(sin(dot(floor(q*46.),vec3(12.9,78.2,37.7)))*43758.5);}';
  const flat='vec3 N=normalize(cross(dFdx(p),dFdy(p))),E=normalize(cameraPosition-p);if(dot(N,E)<0.)N=-N;';

  // The first n of a buffer go to the graphics card.
  const fresh=(b,n)=>{b.clearUpdateRanges();b.addUpdateRange(0,n*b.itemSize);b.needsUpdate=true;};

  // ----- the bodies: one mesh for each worm that is out; bent in the shader -----
  const geos={};for(const kind of L.KINDS){const m=L.model(kind),g=geos[kind]=new THREE.BufferGeometry();for(const [k,n,a] of [['position',3,m.pos],['bone',1,m.bone],['tint',3,m.tint],['how',4,m.how],['hinge',4,m.hinge]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));}
  const {jaw,claw}=L.LEAN,lean=(h,a)=>`${h}(${f(a[0])},${f(a[1])},open)`;
  const vertexShader=`uniform vec3 P[${RINGS}],T[${RINGS}],Y[${RINGS}];uniform float open,clock,thick,crumble;attribute float bone;attribute vec3 tint;attribute vec4 how,hinge;varying vec3 p,q,c,h;
      void main(){
        int i=int(bone+.5);vec3 l=position;c=tint;h=how.xyz;q=vec3(l.xy,l.z-bone*${f(L.SEG)});
        if(hinge.w>2.5){l.xy*=mix(hinge.x,1.,open);l.z+=(1.-open)*hinge.y;}
        else if(hinge.w>.5){float a=hinge.w<1.5?${lean('mix',jaw)}:${lean('mix',claw)},z=l.z-hinge.z;l.xy+=hinge.xy*z*sin(a);l.z=hinge.z+z*cos(a);}
        l.z+=how.w*sin(bone*1.1-clock*19.);
        l*=thick;l.xy*=(1.+.05*sin(bone*.8+clock*9.)*(1.-crumble))*(1.-.4*crumble);
        p=P[i]+cross(T[i],Y[i])*l.x+Y[i]*l.y+T[i]*l.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const fragmentShader=look.common+look.lightsGLSL+light+grain+`uniform float open,grey,crumble;varying vec3 p,q,c,h;
      void main(){
        // (Its way first: after a discard the steps from pixel to pixel are not to be had.)
        ${flat}if(fract(sin(dot(floor(q*24.),vec3(39.3,11.7,71.1)))*4375.5)<crumble)discard;vec3 R=reflect(-E,N),a=c;
        float v=abs(sin(q.x*9.+sin(q.y*13.)*1.7+sin(q.z*11.)*1.4)),w=abs(sin(q.z*8.+sin(q.x*12.+2.)*1.6+sin(q.y*9.)*1.5));a=mix(a,vec3(.27,.33,.58),h.y*.75*(1.-smoothstep(.0,.13,min(v,w))));
        a*=grain(q);a=mix(a,vec3(.36,.345,.33)*(.55+.9*dot(a,vec3(.333))),grey);
        vec3 s=vec3(0.);for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float r=length(d);if(r<lampCol[i].w*1.2)s+=lampCol[i].rgb*(1.-r/(lampCol[i].w*1.2))*pow(max(dot(R,d/r),0.),14.);}
        s+=vec3(.5,.55,.6)*pow(max(dot(R,normalize(vec3(-.3,.9,.2))),0.),10.)*.6;
        // Its throat is lit up as far as it is open.
        float g=h.z<1.5?h.z*(1.-grey):(h.z-2.)*open*(1.-grey);vec3 k=h.z<1.5?c*1.25:vec3(1.3,.4,.13)*(.8+.2*sin(t*31.))*grain(q);
        gl_FragColor=vec4(haze(mix(a*1.3*(1.-exp(-lit(p,N))),k,g)+s*h.x*(1.-grey),p),1.);}`;
  const vecs=()=>Array.from({length:RINGS},()=>new V(0,-500,0));
  const slots=Array.from({length:W},(_,i)=>{
    const own={P:{value:vecs()},T:{value:vecs()},Y:{value:vecs()},open:{value:0},clock:{value:0},thick:{value:1},grey:{value:0},crumble:{value:0}};
    const mesh=new THREE.Mesh(geos[L.KINDS[i%3]],new THREE.ShaderMaterial({uniforms:{...look.U,...own},side:THREE.DoubleSide,vertexShader,fragmentShader}));mesh.frustumCulled=false;group.add(mesh);
    return {id:null,here:false,st:'',out:false,mesh,own,l:Array.from({length:RINGS},()=>[0,0,0]),up:new V(0,1,0),open:0,clock:0,owe:0,puff:0,
      // The bump: how big now, its stones. The dome: how high, where.
      big:0,first:true,stones:Array.from({length:BUMP},()=>({p:new V(),n:new V(),q:new Q(),s:0,c:pick(),w:random()})),dome:0,p:new V(),n:new V(0,0,1),dq:new Q(),k:0};
  });

  // ----- the trail: a mesh of one piece's stones for each piece -----
  const tg=new THREE.InstancedBufferGeometry(),tPlace=new Float32Array(PIECES*4),tOut=new Float32Array(PIECES*3),tGrow=new Float32Array(PIECES*2),born=new Float64Array(PIECES).fill(-1),off=new Float32Array(PIECES),spin=new Float32Array(PIECES);
  {const pos=[],mid=[],pal=[],rnd=L.dice(3);for(const s of L.PIECE)for(const q of L.stone(rnd)){q.set(q.x*1.25,q.y,q.z*.8).multiplyScalar(s.r).applyEuler(s.e);pos.push(q.x,q.y,q.z);mid.push(s.p.x,s.p.y,s.p.z);pal.push(s.c);}
    tg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));tg.setAttribute('mid',new THREE.Float32BufferAttribute(mid,3));tg.setAttribute('pal',new THREE.Float32BufferAttribute(pal,1));}
  const tA=[['place',tPlace,4],['out_',tOut,3],['grow',tGrow,2]].map(([k,a,n])=>{const b=new THREE.InstancedBufferAttribute(a,n).setUsage(THREE.DynamicDrawUsage);tg.setAttribute(k,b);return b;});tg.instanceCount=1;
  const earth=EARTH.map(c=>`vec3(${c.map(f).join()})`);
  const trail=new THREE.Mesh(tg,new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:`attribute vec3 mid,out_;attribute vec4 place;attribute vec2 grow;attribute float pal;varying vec3 p,q,c;
      void main(){
        // Each piece turned its own way, each of its stones a little larger or smaller, of one of four colours.
        float s=place.w*6.2832,r=fract(sin(place.w*91.7+mid.x*417.+mid.y*233.)*4375.5),j=mod(floor(pal+place.w*17.),4.);
        c=(j<.5?${earth[0]}:j<1.5?${earth[1]}:j<2.5?${earth[2]}:${earth[3]});
        vec3 n=out_,u=normalize(cross(abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),v=cross(n,u),l=(mid+position*(.65+.75*r))*grow.x;q=position+mid*3.+place.w*9.;
        l.xy=mat2(cos(s),sin(s),-sin(s),cos(s))*l.xy;p=place.xyz+u*l.x+v*l.y+n*(l.z+grow.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:look.common+look.lightsGLSL+light+grain+`varying vec3 p,q,c;void main(){${flat}gl_FragColor=vec4(haze(c*grain(q)*lit(p,N),p),1.);}`}));
  trail.frustumCulled=false;group.add(trail);
  // Those there now, one after the other. (A piece's place never changes: what it was laid with is still in the pack's.)
  const g2=[0,0];let laid=0;
  function trails(dt){
    const l=pack.trail,now=pack.time,life=wormRules.TRAIL;let n=0;
    for(let i=0;i<PIECES;i++){
      const q=l[i];if(q.on&&q.born!==born[i]){born[i]=q.born;off[i]=0;spin[i]=random();}
      if(born[i]<0)continue;if(!q.on&&(off[i]+=dt*3)>=1){born[i]=-1;continue;}
      L.trail(now-born[i],life,g2);const k=g2[0]*q.s*(1-off[i]);if(k<=0)continue;
      const {p,n:m}=q;tPlace[n*4]=p[0];tPlace[n*4+1]=p[1];tPlace[n*4+2]=p[2];tPlace[n*4+3]=spin[i];tOut[n*3]=m[0];tOut[n*3+1]=m[1];tOut[n*3+2]=m[2];tGrow[n*2]=k;tGrow[n*2+1]=g2[1]-.1*off[i];n++;
    }
    laid=tg.instanceCount=n;trail.visible=n>0;if(n)for(const b of tA)fresh(b,n);
  }

  // ----- every other stone: over the heads, of the domes, round the holes, flying -----
  const CAP=W*(BUMP+S)+HOLES*RIM+BITS,sg=new THREE.BufferGeometry(),sTint=new THREE.InstancedBufferAttribute(new Float32Array(CAP*3),3).setUsage(THREE.DynamicDrawUsage);
  sg.setAttribute('position',new THREE.Float32BufferAttribute(L.stone(L.dice(9)).flatMap(q=>q.toArray()),3));sg.setAttribute('tint',sTint);
  const stones=new THREE.InstancedMesh(sg,new THREE.ShaderMaterial({uniforms:look.U,
    vertexShader:'attribute vec3 tint;varying vec3 p,q,c;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;c=tint;q=mat3(instanceMatrix)*position+tint*7.;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:trail.material.fragmentShader}),CAP);
  stones.instanceMatrix.setUsage(THREE.DynamicDrawUsage);stones.frustumCulled=false;group.add(stones);
  const sm=stones.instanceMatrix.array,st=sTint.array,M=new THREE.Matrix4(),sc=new V(),at=new V(),q1=new Q(),q2=new Q(),ax=new V(),OUT=new V(0,0,1),SKY=new V(0,1,0),ASH=[.34,.325,.31];let ns=0;
  function put(p,q,x,y,z,c,k=1){if(ns>=CAP)return;M.compose(p,q,sc.set(x,y,z)).toArray(sm,ns*16);st[ns*3]=c[0]*k;st[ns*3+1]=c[1]*k;st[ns*3+2]=c[2]*k;ns++;}
  // Flying ones: they bounce on the rock (or on the plane they came out of), lie and shrink away.
  const bits=Array.from({length:BITS},()=>({t:9,life:0,p:new V(),v:new V(),q:new Q(),w:new V(),x:0,y:0,z:0,c:EARTH[0],n:new V(),o:0,rest:false}));let nb=0;
  function bit(p,v,n,s,life,c=pick()){
    const b=bits[nb++%BITS];b.p.copy(p);b.v.copy(v);b.n.copy(n);b.o=p.dot(n)-.12;b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(20);b.q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize();
    b.x=s*R(.8,1.3);b.y=s*R(.7,1);b.z=s*R(.5,.8);b.t=0;b.life=life;b.c=c;b.rest=false;return b;
  }
  // Where you see from; none: from straight before the rock.
  const eye=new V(),sight=new V(),away=new V(),wide=new V();let sees=false;
  // How the stone at `at` leaves the hole at p, n (in vel): away from the line from your eye to the hole, to the sides and down, never
  // at you, and out of the way (CLEAR m) by the time the mouth opens. s: its own speed on top.
  const CLEAR=.62;
  function aside(p,n,s){
    if(sees)sight.copy(eye).sub(p).normalize();else sight.copy(n);
    away.copy(at).sub(p);away.addScaledVector(sight,-away.dot(sight));const far=away.length();if(far<.04)away.set(random()-.5,random()-.5,random()-.5).cross(sight);away.normalize();
    // Not up: it would come down before the mouth.
    if(away.y>0){wide.set(-sight.z,0,sight.x);if(wide.lengthSq()>1e-3){wide.normalize();away.addScaledVector(wide,(away.dot(wide)<0?-1:1)*away.y);}away.y*=.2;}
    const k=away.dot(n);if(k<0)away.addScaledVector(n,-k);if(away.lengthSq()<1e-4)away.copy(wide);
    return vel.copy(away.normalize()).multiplyScalar(s+max(0,CLEAR-far)/.11).addScaledVector(sight,-R(0,.5));
  }
  // Smaller pieces the nearer to you they break out.
  const near=p=>sees?min(1,max(.45,eye.distanceTo(p)/2.8)):1;
  function fly(dt){
    for(const b of bits){
      if(b.t>=b.life)continue;b.t+=dt;
      if(!b.rest){
        b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length(),r=b.y*.6;if(l>.01)b.q.premultiply(q1.setFromAxisAngle(ax.copy(b.w).divideScalar(l),l*dt));
        const {x,y,z}=b.p,d=F?F(x,y,z):b.p.dot(b.n)-b.o;
        if(d<r){
          const e=.08;if(F){ax.set(F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e));if(ax.lengthSq()<1e-9)ax.copy(b.n);ax.normalize();}else ax.copy(b.n);
          b.p.addScaledVector(ax,min(.3,r-d));const k=b.v.dot(ax);if(k<0){b.v.addScaledVector(ax,-1.3*k).multiplyScalar(.6);b.w.multiplyScalar(.5);}if(ax.y>.6&&b.v.lengthSq()<.4)b.rest=true;
        }
      }
      // (One that comes near your eye all the same is gone before it fills your sight.)
      const k=min(1,(b.life-b.t)/.35,sees?(b.p.distanceTo(eye)-.5)/.8:1);if(k>0)put(b.p,b.q,b.x*k,b.y*k,b.z*k,b.c);
    }
  }

  // ----- cracks and holes on the rock: a net laid on it for each -----
  // looks: [cracks 0..1, hole 0..1 (below 0: a dome), how much of it is still there, its own number].
  const NETS=HOLES+W,CIRCLES=[0,.1,.2,.3,.4,.52,.7,.92,1.2],N=16,NV=CIRCLES.length*N,HOLE=.34,mg=new THREE.BufferGeometry(),mp=new Float32Array(NETS*NV*3),marksAt=[],mi=[],looks=Array.from({length:NETS},()=>new THREE.Vector4());
  for(let s=0;s<NETS;s++)CIRCLES.forEach((r,j)=>{for(let i=0;i<N;i++){const a=i/N*2*PI,c=s*NV+j*N+i,d=s*NV+j*N+(i+1)%N;marksAt.push(cos(a)*r,sin(a)*r,s);if(j<CIRCLES.length-1)mi.push(c,d,c+N,d,d+N,c+N);}});
  const mPos=new THREE.BufferAttribute(mp,3).setUsage(THREE.DynamicDrawUsage);mg.setAttribute('position',mPos);mg.setAttribute('at',new THREE.Float32BufferAttribute(marksAt,3));mg.setIndex(mi);
  const marks=new THREE.Mesh(mg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...look.U,looks:{value:looks}},
    vertexShader:`attribute vec3 at;uniform vec4 looks[${NETS}];varying vec3 p;varying vec2 q;varying vec4 k;
      void main(){k=looks[int(at.z+.5)];q=at.xy;p=position;vec4 e=viewMatrix*vec4(position,1.);e.xyz*=1.-.045/max(.1,length(e.xyz));gl_Position=k.z>0.?projectionMatrix*e:vec4(0.,0.,9.,1.);}`,
    fragmentShader:look.common+look.lightsGLSL+light+`varying vec3 p;varying vec2 q;varying vec4 k;
      float h(float n){return fract(sin(n*91.3+k.w*7.7)*4375.5);}
      void main(){
        float r=length(q),a=atan(q.y,q.x),c=0.,wide=.01+.45*fwidth(r),o=${f(HOLE)}*(1.+.11*sin(a*3.+k.w*3.)+.08*sin(a*5.-k.w)+.05*sin(a*11.+k.w*5.))*(.3+.7*max(0.,k.y));
        for(int i=0;i<9;i++){float n=float(i),m=r*7.+h(n+4.)*3.,j=floor(m),w=(n+.6*h(n))*.698+(mix(h(j+n*7.),h(j+1.+n*7.),m-j)-.5)*.62,l=(.62+.5*h(n+9.))*k.x,d=a-w;
          if(cos(d)>0.&&r<l)c=max(c,1.-smoothstep(.6,1.,r*abs(sin(d))/(wide+.024*(1.-r/l))));}
        // (Under a dome it is dark: that is seen between its slabs.)
        float in_=k.y>0.?1.-smoothstep(o-.03,o,r):-k.y*(1.-smoothstep(.34,.46,r));
        // Inside: a little of the broken edge, then the dark.
        vec3 e=vec3(.4,.34,.25)*lit(p,vec3(0.,1.,0.))*.42*smoothstep(o-.1,o-.01,r)*step(0.,k.y);
        float g=max(in_,c*.88)*k.z;if(g<.03)discard;gl_FragColor=vec4(haze(mix(vec3(.02,.017,.015),vec3(.015,.012,.012)+e,in_),p),g);
      }`}));
  marks.frustumCulled=false;marks.renderOrder=1;group.add(marks);
  // How far out of the plane the rock is there.
  function lie(x,y,z,n){if(!F)return 0;let s=.2;for(let i=0;i<8;i++){const d=F(x+n.x*s,y+n.y*s,z+n.z*s);if(abs(d)<.004)break;s-=d*1.15;}return max(-.3,min(.3,s));}
  const U1=new V(),U2=new V(),P0=new V();
  function axes(n){U1.set(abs(n.y)<.9?0:1,abs(n.y)<.9?1:0,0).cross(n).normalize();U2.crossVectors(n,U1);}
  function net(s,p,n){
    axes(n);for(let i=s*NV,e=i+NV;i<e;i++){const a=marksAt[i*3],b=marksAt[i*3+1],x=p.x+U1.x*a+U2.x*b,y=p.y+U1.y*a+U2.y*b,z=p.z+U1.z*a+U2.z*b,k=lie(x,y,z,n)+.012;mp[i*3]=x+n.x*k;mp[i*3+1]=y+n.y*k;mp[i*3+2]=z+n.z*k;}
    // (Its number comes from its place: a dome and the hole it leaves have the same cracks.)
    mPos.needsUpdate=true;looks[s].w=abs(p.x*3.1+p.y*5.3+p.z*7.7)%9;
  }
  const holes=Array.from({length:HOLES},()=>({born:-1,age:0,fade:0,rim:Array.from({length:RIM},()=>({p:new V(),q:new Q(),s:0,c:EARTH[0]}))}));
  function hole(i,q){
    const o=holes[i],p=P0.fromArray(q.p),n=ax2.fromArray(q.n);o.born=q.born;o.age=0;o.fade=1;net(i,p,n);
    o.rim.forEach((b,j)=>{const a=j/RIM*2*PI+R(-.12,.12),d=HOLE*R(.95,1.3),x=at.copy(p).addScaledVector(U1,cos(a)*d).addScaledVector(U2,sin(a)*d);b.p.copy(x).addScaledVector(n,lie(x.x,x.y,x.z,n)+R(.01,.07));
      dir.copy(U1).multiplyScalar(cos(a)).addScaledVector(U2,sin(a));b.q.setFromUnitVectors(OUT,dir.multiplyScalar(-R(.4,1.2)).add(n).normalize());b.s=R(.07,.15);b.c=pick();});
    burst(p,n);
  }
  const ax2=new V(),dir=new V(),vel=new V();
  function burst(p,n){
    const g=near(p);axes(n);for(let i=0;i<30;i++){const a=random()*2*PI,r=HOLE*sqrt(random());dir.copy(U1).multiplyScalar(cos(a)).addScaledVector(U2,sin(a));at.copy(p).addScaledVector(dir,r).addScaledVector(n,R(.05,.12));bit(at,aside(p,n,R(.4,2.6)),n,(.02+random()**2*.05)*g,R(1.4,3.2));}
    for(let i=0;i<12;i++){const a=random()*2*PI;dir.copy(U1).multiplyScalar(cos(a)).addScaledVector(U2,sin(a));at.copy(p).addScaledVector(dir,R(.25,.5)).addScaledVector(n,.08);aside(p,n,R(.6,1.8));puff(at,vel,R(.25,.5)*g,R(.7,1.3),.32);}
  }

  // ----- dust: lit by the lamps -----
  const dp=new Float32Array(DUST*3).fill(-900),dk=new Float32Array(DUST*2),puffs=Array.from({length:DUST},()=>({t:9,life:1,v:new V(),s:0,a:0})),dg=new THREE.BufferGeometry();let np=0;
  dg.setAttribute('position',new THREE.BufferAttribute(dp,3).setUsage(THREE.DynamicDrawUsage));dg.setAttribute('kind',new THREE.BufferAttribute(dk,2).setUsage(THREE.DynamicDrawUsage));
  const dust=new THREE.Points(dg,new THREE.ShaderMaterial({uniforms:look.U,transparent:true,depthWrite:false,
    vertexShader:look.common+look.lightsGLSL+light+'uniform float fine;attribute vec2 kind;varying vec4 c;void main(){vec4 e=viewMatrix*vec4(position,1.),n=projectionMatrix*vec4(e.xy,min(-.05,e.z+kind.x*.5),1.);c=vec4(vec3(.44,.38,.29)*lit(position,vec3(0.,1.,0.)),kind.y*smoothstep(.3,1.6,-e.z));gl_Position=projectionMatrix*e;gl_Position.z=n.z/n.w*gl_Position.w;gl_PointSize=fine*min(110.,193.*kind.x/max(.4,-e.z));}',
    fragmentShader:'varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.||c.a<.01)discard;gl_FragColor=vec4(c.rgb*(1.08-.15*q.y),c.a*(1.-r)*(1.-r*.4));}'}));
  dust.frustumCulled=false;dust.renderOrder=3;group.add(dust);
  function puff(p,v,s,life,a){const i=np++%DUST,q=puffs[i];dp[i*3]=p.x;dp[i*3+1]=p.y;dp[i*3+2]=p.z;q.v.copy(v);q.t=0;q.life=life;q.s=s;q.a=a;}
  function drift(dt){
    let any=false;for(let i=0;i<DUST;i++){const q=puffs[i];if(q.t>=q.life){dk[i*2]=dk[i*2+1]=0;continue;}
      any=true;q.t+=dt;const u=min(1,q.t/q.life);q.v.multiplyScalar(exp(-dt*2.4));dp[i*3]+=q.v.x*dt;dp[i*3+1]+=(q.v.y-.12)*dt;dp[i*3+2]+=q.v.z*dt;dk[i*2]=q.s*(.5+1.2*sqrt(u));dk[i*2+1]=q.a*min(1,u*9)*(1-u);}
    dust.visible=any;if(any)dg.attributes.position.needsUpdate=dg.attributes.kind.needsUpdate=true;
  }
  scene.add(group);

  // ---------- each worm ----------
  const H=new V(),NN=new V(),FF=new V(),BB=new V();
  // The rock over its head: stones ahead of it are lifted, those behind it sink into the trail; they stay where they are.
  function over(s,w,dt){
    const on=w&&(w.st==='dig'||w.st==='hunt'||w.st==='dive'&&!w.air&&!(w.stun>0)),fast=on&&w.st!=='dig';s.big+=((on?fast?1.35:1:0)-s.big)*(1-exp(-dt*(on?7:12)));if(s.big<.02){s.first=true;return;}
    if(on){H.fromArray(w.at);NN.fromArray(w.n);FF.fromArray(w.f);BB.crossVectors(NN,FF).normalize();}
    for(const b of s.stones){
      let d=dir.copy(b.p).sub(H).dot(FF);
      if(on&&(s.first||d<-.32||dir.lengthSq()>.5)){d=s.first?R(-.32,.34):R(.27,.36);b.p.copy(H).addScaledVector(FF,d).addScaledVector(BB,R(-1,1)*.15*(1+.3*(s.big-1)));b.n.copy(NN);b.s=R(.07,.13);b.q.set(random()-.5,random()-.5,random()-.5,random()-.5).normalize();}
      const h=L.bump(d)*s.big,j=h*.012*min(1,(w?w.v:0));at.copy(b.p).addScaledVector(b.n,-.1+.15*h);at.x+=j*sin(s.clock*47+b.w*40);at.y+=j*sin(s.clock*53+b.w*70);
      if(h>.04)put(at,q1.setFromAxisAngle(BB,(b.w-.3)*h*.7).multiply(b.q),b.s*1.25*(.35+.65*h),b.s*(.35+.65*h),b.s*.85*(.35+.65*h),b.c);
    }
    s.first=false;
    // Crumbs jump off it, a little dust.
    if(!on||!(w.v>0))return;
    s.owe+=dt*w.v*(fast?9:6.5);while(s.owe>=1){s.owe--;at.copy(H).addScaledVector(NN,.09).addScaledVector(FF,R(-.12,.16)).addScaledVector(BB,R(-.13,.13));vel.copy(NN).multiplyScalar(R(.7,2.1)).addScaledVector(BB,R(-.8,.8)).addScaledVector(FF,R(-.4,.7));bit(at,vel,NN,R(.014,.036),R(.5,1.1));}
    s.puff+=dt*w.v*(fast?3.4:1.8);while(s.puff>=1){s.puff--;at.copy(H).addScaledVector(NN,.1).addScaledVector(FF,R(-.3,0));puff(at,vel.copy(NN).multiplyScalar(R(.15,.5)),R(.22,.42),R(.6,1.1),.3);}
  }
  // The dome. fling: its slabs fly.
  function dome(s,fling){
    const h=s.dome,r=L.DOME,j=.013*h*h,g=near(s.p);L.slabs.forEach((b,i)=>{
      const out=.72+.28*h;at.copy(b.d);at.x*=out;at.y*=out;at.z=at.z*(.25+.85*h)-(1-h)*.45;at.multiplyScalar(r*.86);at.z-=r*.1;at.applyQuaternion(s.dq).add(s.p);
      at.x+=j*sin(s.clock*61+i*2.1);at.y+=j*sin(s.clock*73+i*1.3);at.z+=j*sin(s.clock*67+i*3.7);
      dir.copy(b.d).applyQuaternion(s.dq);
      // (Each breaks into a larger and a smaller piece.)
      if(fling){for(const u of [.52,.3]){const k=u*g,q=bit(at,aside(s.p,s.n,R(1.2,3)),s.n,b.s*k,R(1.3,2.8),b.c);q.x=b.s*k*1.15;q.y=b.s*k;q.z=b.s*k*.5;}return;}
      q1.setFromUnitVectors(OUT,dir);q2.setFromAxisAngle(ax.set(dir.y,dir.z,dir.x).normalize(),(b.w-.5)*.5*h);put(at,q2.multiply(q1),b.s*1.15,b.s,b.s*.42,b.c);
    });
  }
  function body(s,w,dt){
    const o=s.own,dead=w.st==='dead',first=!s.out;pack.spine(w,RINGS,s.l);
    const k=dead?clamp(w.k):0;
    // (Limp it folds sharper than so thick a body can.)
    if(dead||w.stun>0)for(let g=0;g<4;g++)for(let j=0;j<3;j++){let was=s.l[0][j];for(let i=1;i<L.LAST;i++){const q=s.l[i],v=q[j];q[j]=v*.5+(was+s.l[i+1][j])*.25;was=v;}}
    const h=s.l[0],i=s.l[1];FF.set(h[0]-i[0],h[1]-i[1],h[2]-i[2]);if(FF.lengthSq()<1e-9)FF.fromArray(w.n);FF.normalize();L.back(s.up,FF,w.f,dead?0:dt,first);
    L.frames(s.l,s.up,o.P.value,o.T.value,o.Y.value);
    s.open=first?w.open:s.open+(w.open-s.open)*(1-exp(-dt*45));o.open.value=clamp(s.open);o.thick.value=w.r/L.THICK[w.kind];
    o.clock.value+=dt*(dead?1-ease(clamp(k/.5)):1);o.grey.value=ease(clamp((k-.34)/.28));o.crumble.value=ease(clamp((k-.6)/.38))*1.02;
    if(k>.58&&k<1){s.owe+=dt*70;while(s.owe>=1){s.owe--;const i=random()*RINGS|0;at.copy(o.P.value[i]);at.x+=R(-.1,.1);at.y+=R(0,.14);at.z+=R(-.1,.1);bit(at,vel.set(R(-.6,.6),R(.1,1),R(-.6,.6)),SKY,R(.02,.055),R(.5,1.2),ASH);if(random()<.22)puff(at,vel.set(R(-.2,.2),R(.1,.4),R(-.2,.2)),R(.25,.5),R(.7,1.2),.34);}}
    s.mesh.geometry=geos[w.kind];
  }
  const find=w=>{let e=null;for(const s of slots){if(s.id===w.id)return s;if(s.id===null&&!e)e=s;}return e;};
  function clear(s){s.id=null;s.st='';s.out=false;s.mesh.visible=false;s.owe=s.puff=0;}
  function worms(dt){
    for(const s of slots)s.here=false;
    for(const w of pack.list){
      if(w.st==='gone')continue;const s=find(w);if(!s)continue;s.id=w.id;s.here=true;s.clock+=dt;
      const was=s.st,out=w.st==='leap'||w.st==='dive'||w.st==='dead',i=HOLES+slots.indexOf(s);
      if(w.st==='swell'){
        if(was!=='swell'){s.p.fromArray(w.at);s.n.fromArray(w.n).normalize();s.dq.setFromUnitVectors(OUT,s.n);net(i,s.p,s.n);s.owe=0;}
        const h=L.swell(w.k);if(h-s.dome>0){s.owe+=(h-s.dome)*26;while(s.owe>=1){s.owe--;const b=L.slabs[random()*S|0];dir.copy(b.d).applyQuaternion(s.dq);at.copy(s.p).addScaledVector(dir,L.DOME*.8);bit(at,vel.copy(dir).multiplyScalar(R(.5,1.8)),s.n,R(.015,.045),R(.6,1.3));if(random()<.4)puff(at,vel.multiplyScalar(.4),R(.25,.5),R(.6,1.1),.32);}}
        s.dome=h;s.k=clamp(w.k*1.05);
      }else if(was==='swell'&&out){dome(s,true);s.dome=0;s.k=0;}
      if(out)body(s,w,dt);s.mesh.visible=s.out=out;s.st=w.st;over(s,w,dt);
    }
    slots.forEach((s,i)=>{
      if(!s.here){clear(s);over(s,null,dt);}
      // (It thought better of it: the dome sinks back.)
      if(s.st!=='swell'&&s.dome>0){s.dome=max(0,s.dome-dt*2.5);s.k=min(s.k,s.dome);}
      if(s.dome>0)dome(s,false);const m=looks[HOLES+i];m.x=s.k;m.y=-.9*s.dome;m.z=s.k>0?1:0;
    });
  }
  function pits(dt){
    const l=pack.holes;for(let i=0;i<HOLES;i++){
      const o=holes[i],q=l[i];if(q&&q.on&&q.born!==o.born)hole(i,q);
      if(o.fade>0){o.age+=dt;if(!q||!q.on||q.born!==o.born)o.fade=max(0,o.fade-dt/.8);}
      const m=looks[i],k=min(1,o.age/.07),e=ease(o.fade);m.x=o.fade;m.y=k*e;m.z=o.fade>0?1:0;if(o.fade<=0)continue;
      for(const b of o.rim)put(b.p,b.q,b.s*1.2*k*e,b.s*.8*k*e,b.s*.55*k*e,b.c);
    }
  }
  const stats={calls:0,triangles:0,stones:0,pieces:0,ms:0,most:0};let made=0;
  function view(camera,dt=1/60){
    const t0=performance.now();ns=0;sees=!!camera;if(camera)eye.setFromMatrixPosition(camera.matrixWorld);trails(dt);worms(dt);pits(dt);fly(dt);drift(dt);
    stones.count=ns;stones.visible=ns>0;if(ns){fresh(stones.instanceMatrix,ns);fresh(sTint,ns);}
    marks.visible=looks.some(m=>m.z>0);
    // The first frame: all of it, once.
    if(made<2){made++;for(const m of group.children)m.visible=true;stones.count=max(1,ns);if(!ns)M.makeScale(0,0,0).toArray(sm,0);tg.instanceCount=max(1,laid);}
    stats.calls=group.children.reduce((n,m)=>n+m.visible,0);stats.stones=ns;stats.pieces=laid;stats.triangles=laid*L.PIECE.length*20+ns*20+slots.reduce((n,s)=>n+(s.mesh.visible?s.mesh.geometry.attributes.position.count/3:0),0)+(marks.visible?mi.length/3:0);
    stats.ms=performance.now()-t0;stats.most=max(stats.most,stats.ms);
  }
  function reset(){
    born.fill(-1);laid=tg.instanceCount=0;for(const b of bits)b.t=9,b.life=0;for(const q of puffs)q.t=9;
    for(const s of slots){clear(s);s.dome=s.k=s.big=0;s.first=true;}for(const o of holes){o.fade=0;o.born=-1;}stats.most=0;
  }
  reset();
  return {view,reset,stats,group,bodies:slots.map(s=>s.mesh)};
}
