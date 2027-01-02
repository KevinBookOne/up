'use strict';
// THE BLUE CRYSTALS ON THE WALKING GIANT: those of the tutorial and the Climbing Room (crystal.js: their look, three quick clicks, the bubble by Q), grown out of his rock. New here is that the ground walks, and that they count: one begins with none, a bubble costs one. What one has mined stays mined, and one's own, after a fall and at the next camp; `-` (all from the start) puts all back.
// giantCrystals(level, list, o): hangs them into a level on him before its play begins, as giantFoes does, and after it. list: {u, v} in the wall's own metres (aside, up); wall: its id, if it is not the first one; size: 1. Where there is no such wall (inside him, in a cave): {part, at: [x, y, z] in the open before the rock, out: [x, y, z] the way from the rock to there}, in the part's metres.
//   o.place(q, u, v) -> [x, y, z] in his part's metres, near the face: for a wall that journey-rock.js does not know.
// What others may ask: level.safe(): is there a bubble round you: then nothing may reach you. level.bubble(to): the same, told in another frame (to: 16 numbers, your frame -> there): {c, r} or null: foePack's env.bubble. The event 'crystal-shock' (detail.c: its middle, in your frame): it bursts (crystalRules.shockReach: when that reaches what).
// giantCrystalRules: pure (Node-tested: tests/crystals-giant-tests.js); crystalLook: how they are drawn; crystalsPlay: the browser's part.
const giantCrystalRules=(()=>{
  const {hypot,min,max,abs,sin,cos,sqrt}=Math;
  // FAR: farther off none is drawn (m), over FADE m it goes; FULL: nearer than that it has its pale edges, too.
  const FAR=60,FADE=8,FULL=24;
  // HOLD: no pick holds so near to its middle (m; climb-foes.js); BARE: nothing grows so near (m). BED: the rock round it, laid over it as a sheet, so wide to each side (m), so many places across.
  const HOLD=.42,BARE=1.15,BED=1.3,PLACES=15;
  // SAID: so long it is told what Q does, after the first one (s); NONE: and that one has none.
  // SINK: made in the air it lies so much lower (m): so nobody jumps higher in it than where he made it, and none in a row lift him.
  const SAID=7,NONE=2.6,SINK=.5;
  const unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const normal=(F,[x,y,z],e=.3)=>unit([F(x+e,y,z)-F(x-e,y,z),F(x,y+e,z)-F(x,y-e,z),F(x,y,z+e)-F(x,y,z-e)]);
  // From the open straight in to the rock: {p, n: the way out there}, or null: none. at, out: as told; open: at is in the open already. none: what F gives where his rock is not made, or in a cube of it with no rock in it: that is gone through.
  function seat(F,at,out,{open=false,none=8}={}){
    for(const w0 of open?[0]:[5,3.5,2.4,1.5,.8]){
      let w=w0;const here=()=>at.map((v,i)=>v+out[i]*w);if(F(...here())<.25)continue;
      for(let i=0;i<160&&w>-8;i++){const d=F(...here());if(d>=none-.01){w-=.2;continue;}if(d<.01){const p=here();return {p,n:normal(F,p)};}w-=max(.01,d*.7);}
    }
    return null;
  }
  // The frame of one that grows out along n: x: aside, y: up (on level rock: any way), z: n.
  function axes(n){const u=abs(n[1])>.93?[n[1]>0?-n[0]-.3:n[0]+.3,0,1]:[0,1,0],k=dot(u,n),y=unit(u.map((v,i)=>v-n[i]*k));return {x:cross(y,n),y,z:n};}
  // Its glint at time t, 0..1: a short flash every 2.4 to 4 s, each in its own time.
  function glint(t,i){const T=2.4+((i*.618)%1)*1.6,x=((t/T+i*.37)%1)*T,k=max(0,1-abs(x-.4)/.4);return k*k*(3-2*k);}
  const seen=d=>max(0,min(1,(FAR-d)/FADE));
  // Nearly the same as the crystal's bubble finds on a wall that stands still (climb-foes.js: clearOf): its middle is moved off the rock.
  function clear(F,q){for(let i=0;i<4;i++){const d=F(...q);if(d>=.36)break;const n=normal(F,q,.12);for(let j=0;j<3;j++)q[j]+=n[j]*(.37-d);}return q;}
  return {FAR,FADE,FULL,HOLD,BARE,BED,PLACES,SAID,NONE,SINK,unit,dot,cross,normal,seat,axes,glint,seen,clear};
})();

function giantCrystals(level,list,o={}){
  const R=giantCrystalRules,wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,STILL=[0,0,0];
  Object.assign(level,{kit:['crystal'],noCrystals:false,crystalsCount:true});
  // Nothing grows where one stands: vines (journey-vines.js: beds), grass (look.js, air.js: bare).
  const beds=[];for(const e of list)if(!e.at){const q=wall(e);(q.beds=q.beds||[]).push([e.u,e.v,R.BARE]);beds.push([q,e.u,e.v]);}
  const bare=level.bare;level.bare=(part,x,y,z,...a)=>{for(const [q,u,v] of beds)if(q.part===part&&Math.abs(y-v)<R.BARE&&Math.hypot(x*q.s[0]+z*q.s[1]-u,y-v)<R.BARE)return true;for(const e of list)if(e.at&&e.part===part&&Math.hypot(x-e.at[0],y-e.at[1],z-e.at[2])<R.BARE*1.6)return true;return bare?bare(part,x,y,z,...a):0;};
  level.safe=()=>{const c=crystal();return !!c&&!!c.state.bubble&&c.hold.active;};
  level.bubble=to=>{const c=crystal(),b=c&&c.bubble;return b?{c:fullRules.spot(to,b.c),r:b.r}:null;};
  // In it his moves do nothing to you: no pull, no wind, no weight (full-room.js, before the climbing asks for them). A jump costs what it costs elsewhere.
  level.shelter=m=>{const {drag,blow,heave,share}=m;m.drag=()=>level.safe()?STILL:drag();m.blow=()=>level.safe()?STILL:blow();m.heave=()=>level.safe()?0:heave();m.share=d=>level.safe()?1:share(d);};
  // What a pick meets: the climbing asks for this before the play of the crystals is there (crystalsPlay: crystalAt).
  const surface=level.surface;level.surface=(q,n)=>level.crystalAt&&level.crystalAt(q)?{kind:'gone',tile:-1,lean:n.y<-.3}:surface(q,n);
  const demo=level.demo;level.demo=(scene,p,fight)=>crystalsPlay(scene,p,fight,level,list,o,demo(scene,p,fight));return level;
}

// ---------- how they look (browser only) ----------
// The five crystals of crystal.js (clusterArt), all in one: z out of the rock, y up. All of them that are near enough are one draw; the glints and halos of all another; the beds a third; only the pale edges are one each, near you.
// n: how many. -> {draw(list of {m: how it stands in your frame, eye: its middle there, d: metres to your eye, size, glow, crack, k: 0..1 how much of it is there, glint: 0..1, on}, fro: his part -> your frame, {day, time, ready}), lay(i, P, Q): the places of its bed are found, live: 1 or 0 each: is it still there}.
function crystalLook(scene,n){
  const R=giantCrystalRules,V=THREE.Vector3,up=new V(0,1,0),P=[],N=[],L=[],E=[],FAN=[[0,.9,1.15],[.95,.75,.85],[-.95,.65,.8],[.55,-.25,.65],[-.55,-.2,.6]],v=new V(),q=new THREE.Quaternion(),M=new THREE.Matrix4();let mat=null;
  for(const [a,b,s] of FAN){
    const art=crystalArt(.32*s),g=art.group.children[0].geometry,at=new V(-a,b,.6).normalize(),e=new THREE.EdgesGeometry(g,1).attributes.position,lay=(l,i,k)=>v.fromBufferAttribute(l,i).applyQuaternion(q).addScaledVector(at,k*.12*s);q.setFromUnitVectors(up,at);mat=mat||art.mat;
    for(let i=0;i<g.attributes.position.count;i++){L.push(g.attributes.position.getX(i),g.attributes.position.getY(i),g.attributes.position.getZ(i));P.push(...lay(g.attributes.position,i,1).toArray());P[P.length-1]-=.12;N.push(...lay(g.attributes.normal,i,0).toArray());}
    for(let i=0;i<e.count;i++){E.push(...lay(e,i,1).toArray());E[E.length-1]-=.12;}
  }
  const add=m=>{m.frustumCulled=false;m.visible=false;scene.add(m);return m;},geo=new THREE.BufferGeometry(),F3=(l,k=3)=>new THREE.Float32BufferAttribute(l,k);geo.setAttribute('position',F3(P));geo.setAttribute('normal',F3(N));geo.setAttribute('own',F3(L));
  const how=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(THREE.DynamicDrawUsage);geo.setAttribute('how',how);
  const body=new THREE.InstancedMesh(geo,new THREE.ShaderMaterial({
    vertexShader:'attribute vec3 own;attribute vec2 how;varying vec3 n,v,lp;varying float y;varying vec2 hw;void main(){mat4 M=modelViewMatrix*instanceMatrix;vec4 e=M*vec4(position,1.);v=-e.xyz;n=mat3(M)*normal;y=own.y;lp=own;hw=how;gl_Position=projectionMatrix*e;}',
    fragmentShader:mat.fragmentShader.replace('uniform float glow,flick,crack;','varying vec2 hw;').replace('void main(){','void main(){float glow=hw.x,crack=hw.y;const float flick=1.;')}),n);
  body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);body.name='crystals';add(body);
  const line=pixelLines(F3(E),0xbfefff),lines=Array.from({length:n},()=>{const m=new THREE.Mesh(line.geometry,line.material);m.matrixAutoUpdate=false;return add(m);});
  // The halo (as crystalArt's), and from afar the glint: a small star of cold light, a flash now and then. It covers a little of what is behind it: on bright rock light alone would not be blue.
  const sg=new THREE.InstancedBufferGeometry(),plane=new THREE.PlaneGeometry(2,2),at=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage),be=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);sg.setIndex(plane.index);sg.setAttribute('position',plane.attributes.position);sg.setAttribute('at',at);sg.setAttribute('be',be);
  const shine=add(new THREE.Mesh(sg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{day:{value:1}},
    // at: its middle, how wide its halo is; be: how much of it is there, its flash 0..1, metres to it.
    vertexShader:'attribute vec4 at,be;varying vec2 u;varying vec4 h;varying float s;void main(){u=position.xy;h=be;vec4 e=viewMatrix*vec4(at.xyz,1.);s=max(at.w,be.z*.021);e.xy+=position.xy*s;e.xyz*=1.-.45/max(1.,length(e.xyz));gl_Position=projectionMatrix*e;h.w=at.w;}',
    fragmentShader:`uniform float day;varying vec2 u;varying vec4 h;varying float s;void main(){
      float r=length(u)*s/h.w,a=r<.35?mix(.55,.2,r/.35):max(0.,mix(.2,0.,(r-.35)/.65)),far=smoothstep(12.,26.,h.z);
      vec2 q=abs(u)*s/h.z;float w=.0011+.0004*h.y,l=.0045+.0125*h.y,ray=exp(-q.y*q.y/(w*w))*exp(-q.x/l*2.2)+exp(-q.x*q.x/(w*w))*exp(-q.y/l*1.6),core=exp(-dot(q,q)/(.0031*.0031));
      float g=min(1.,(ray*(.25+.75*h.y)+core*(.72+.28*h.y))*far)*(1.-smoothstep(.8,1.,length(u)));vec3 c=mix(vec3(.24,.60,1.),vec3(.88,.97,1.),min(1.,core*(.35+.55*h.y)+g*g*.5*h.y));
      vec3 halo=vec3(.45,.75,1.)*a*(1.-.6*far)*mix(1.,.55,day);gl_FragColor=vec4((halo+c*g)*h.x,g*.85*h.x);if(max(gl_FragColor.r,gl_FragColor.b)<.004)discard;}`})));shine.renderOrder=3;shine.name='crystal glints';
  // The bed: the rock it has come through: dark cracks that run out from under it, blue light in them and on the rock round it. A sheet of PLACES x PLACES places on his rock.
  const K=R.PLACES,G=K*K,bg=new THREE.BufferGeometry(),bp=F3(new Float32Array(n*G*3)),bq=F3(new Float32Array(n*G*3)),I=[];for(let b=0;b<n;b++)for(let j=0;j<K-1;j++)for(let i=0;i<K-1;i++){const k=b*G+j*K+i;I.push(k,k+1,k+K,k+1,k+K+1,k+K);}
  bg.setAttribute('position',bp);bg.setAttribute('q',bq);bg.setIndex(I);const live=Array.from({length:n},()=>1);
  const bedMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{day:{value:1},time:{value:0},live:{value:live}},
    vertexShader:`attribute vec3 q;uniform float live[${n}];varying vec3 w;varying float far,on;void main(){w=q;on=live[int(q.z+.01)];vec4 e=modelViewMatrix*vec4(position,1.);far=length(e.xyz);gl_Position=projectionMatrix*e;}`,
    fragmentShader:`uniform float day,time;varying vec3 w;varying float far,on;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
      // Metres to the nearest edge between two fields of rock.
      vec2 rnd(vec2 p){return vec2(h2(p),h2(p+19.7));}float split(vec2 p){vec2 b=floor(p),f=fract(p),o,m;float d=9.,e=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),q=g+rnd(b+g)-f;float l=dot(q,q);if(l<d){d=l;m=q;o=g;}}for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=o+vec2(float(i),float(j)),q=g+rnd(b+g)-f,h=q-m;if(dot(h,h)>1e-5)e=min(e,dot(.5*(m+q),normalize(h)));}return e;}
      void main(){vec2 p=w.xy;float r=length(p);if(r>${R.BED.toFixed(2)})discard;
        // Cracks, as rock breaks: straight pieces between corners, wide under it, gone a metre on; a hollow round its foot.
        float e=split(p*2.7+vec2(w.z*3.7,w.z*1.9))/2.7,wear=no(p*4.+w.z*5.),near=1.-smoothstep(.22,.95,r+.45*(wear-.3)),t=.011*near*(.15+1.5*no(p*13.+w.z*3.)*no(p*31.+w.z)),f=max(fwidth(e),.002),c=near*(1.-smoothstep(t,t+f*1.3,e))*min(1.,t/f+.25);
        float lit=(1.-smoothstep(0.,.05,e))*(1.-smoothstep(.10,.62,r)),dark=c*.66+.5*(1.-smoothstep(.10,.40,r+.16*wear)),fall=exp(-r*r*3.4)*(.8+.4*wear),k=(1.-smoothstep(30.,44.,far))*(1.-smoothstep(${(R.BED*.8).toFixed(2)},${R.BED.toFixed(2)},r));
        // (Its light on the rock: strong by night, by day only near under it.)
        vec3 o=vec3(.22,.55,1.)*(fall*mix(.30,.13,day)+lit*mix(.60,.40,day))*on*(.92+.08*sin(time*2.+w.z));float a=clamp(dark,0.,.9);gl_FragColor=vec4((o+vec3(.012,.016,.022)*a)*k,a*k*(1.-.5*lit*on));if(gl_FragColor.a+gl_FragColor.b<.006)discard;}`});
  const bed=add(new THREE.Mesh(bg,bedMat));bed.matrixAutoUpdate=false;bed.renderOrder=-1;bed.name='crystal beds';let laid=0;
  return {body,lines,shine,bed,live,get calls(){return [body,shine,bed,...lines].filter(m=>m.visible).length;},
    lay(i,P,Q){bp.array.set(P,i*G*3);bq.array.set(Q,i*G*3);laid++;bp.needsUpdate=bq.needsUpdate=true;},
    // ready: behind the dark one of no size is drawn with each: so their shaders are there.
    draw(l,fro,{day=1,time=0,ready=false}={}){
      let k=0;for(const c of l){if(!c.on)continue;c.k>.995?body.setMatrixAt(k,c.m):body.setMatrixAt(k,M.copy(c.m).scale(v.setScalar(Math.max(.02,c.k))));how.setXY(k,c.glow,c.crack);at.setXYZW(k,...c.eye,.51*c.size);be.setXYZW(k,c.k,c.glint,c.d,0);k++;}
      if(ready&&!k){body.setMatrixAt(0,M.makeScale(0,0,0));be.setXYZW(0,0,0,9,0);at.setXYZW(0,0,0,0,.5);k=1;}
      body.count=k;sg.instanceCount=k;body.visible=shine.visible=k>0;if(k){body.instanceMatrix.needsUpdate=how.needsUpdate=at.needsUpdate=be.needsUpdate=true;}
      shine.material.uniforms.day.value=bedMat.uniforms.day.value=day;bedMat.uniforms.time.value=time%1000;
      bed.visible=ready||!!fro&&laid>0&&l.some(c=>c.d<44&&c.placed);if(fro){bed.matrix.fromArray(fro);bed.matrixWorldNeedsUpdate=true;}
      lines.forEach((m,i)=>{const c=l[i];m.visible=!!c&&c.on&&c.d<R.FULL||ready&&!i;if(m.visible){if(c&&c.on)m.matrix.copy(c.m);else m.matrix.makeScale(0,0,0);m.matrixWorldNeedsUpdate=true;}});
    }};
}

// ---------- in play (browser only) ----------
// room: the level's own play. -> the same, with .crystals: {groups, stats}.
function crystalsPlay(scene,p,fight,level,list,o,room){
  const R=giantCrystalRules,C=crystalRules,V=THREE.Vector3,{spot,way,view:turned}=fullRules,{sin,cos,max,min,hypot}=Math,body=level.body,near=body.near,B=body.S,J=body.jolts,climb=room.climb,K=giantSkin,wide=K.wide(0),I=new THREE.Matrix4(),crystal=()=>typeof game!=='undefined'&&game?game.crystal:null,eyeY=()=>p.y+(p.eye||1.68);
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},place=o.place||((q,u,v)=>journeyRock.at(q).place(u,v,0)),stats={mined:0,bubbles:0,lost:0};
  // ---------- those of one part of him ----------
  const parts=new Map();list.forEach((e,i)=>{const q=e.at?null:e.wall?level.walls.find(w=>w.id===e.wall):level.walls[0],n=e.at?e.part:q.part;if(!parts.has(n))parts.set(n,[]);parts.get(n).push({at:e.at||place(q,e.u,e.v),out:e.out||[q.n[0],0,q.n[1]],open:!!e.at,size:e.size||1.15,roll:Math.sin(i*2.7)*.22,no:i,x:1e9,y:1e9,z:1e9,n:[0,0,1],gone:false,placed:false,lost:false,tries:0,flash:0,crack:0,eye:[0,0,0],d:1e9});});
  const groups=[...parts].map(([name,spots])=>{
    const n=body.part(name),G={name,n,own:null,to:I.elements,fro:I.elements,on:false},F=(x,y,z)=>G.own?near.own(G.own,x,y,z):K.FAR,cube=(x,y,z)=>[x,y,z].map(v=>Math.floor(v/wide)),l=spots.map((c,i)=>Object.assign(c,{i,m:new THREE.Matrix4(),own:new THREE.Matrix4()}));
    const made=([x,y,z])=>{const l=[];for(const a of [-2.2,2.2])for(const b of [-2.2,2.2])for(const c of [-2.2,2.2])l.push(cube(x+a,y+b,z+c));return near.made({part:n,cubes:l});};
    G.F=F;G.list=l;G.look=crystalLook(scene,l.length);
    // Its place on his real rock, once that is made; then its bed. (lost: not found so far, 40 times; it goes on looking.)
    G.seat=()=>{let all=true;for(const c of l){if(c.placed)continue;if(!made(c.at)){all=false;continue;}const s=R.seat(F,c.at,c.out,{open:c.open,none:K.FAR});if(!s){all=false;if(++c.tries===40){c.lost=true;stats.lost++;}continue;}if(c.lost){c.lost=false;stats.lost--;}c.placed=true;[c.x,c.y,c.z]=s.p;c.n=s.n;Object.assign(G.mine.list[c.i],{x:c.x,y:c.y,z:c.z,n:c.n});
      const a=R.axes(s.n),cr=cos(c.roll),sr=sin(c.roll),X=a.x.map((v,i)=>v*cr+a.y[i]*sr),Y=a.y.map((v,i)=>v*cr-a.x[i]*sr);c.own.makeBasis(new V(...X),new V(...Y),new V(...a.z)).setPosition(...s.p).scale(new V(c.size,c.size,c.size));
      const N=R.PLACES,P=new Float32Array(N*N*3),Q=new Float32Array(N*N*3);for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k+=3){const u=(i/(N-1)*2-1)*R.BED,v=(j/(N-1)*2-1)*R.BED;let q=s.p.map((w,t)=>w+X[t]*u+Y[t]*v+s.n[t]*.5);for(let t=0;t<14;t++){const d=F(...q);if(d<.012)break;const g=max(.006,min(.3,d*.8));q=q.map((w,h)=>w-s.n[h]*g);if(R.dot(q.map((w,h)=>w-s.p[h]),s.n)<-.9)break;}const m=R.normal(F,q,.12);P.set(q.map((w,t)=>w+m[t]*.03),k);Q.set([u,v,c.i],k);}
      G.look.lay(c.i,P,Q);}return all;};
    // Three clicks: as crystal.js has it: cracks, chips, its sound, a flash.
    G.mine=crystalMine(l.map(c=>({x:1e9,y:1e9,z:1e9,n:[0,0,1]})),(i,r)=>{const c=l[i],s=crystal(),at=new V(...spot(G.fro,[c.x+c.n[0]*.15,c.y+c.n[1]*.15,c.z+c.n[2]*.15]));c.crack=r.hits/C.HITS;c.flash=1;if(fight.spark)fight.spark(at,'ice',r.broke?30:10);say('crystalCrack',c.crack);
      if(r.broke){c.gone=true;G.look.live[i]=0;stats.mined++;if(s){s.state.stock+=r.got;s.state.mined++;s.state.gotFlash=1;}if(!told){told=true;said=R.SAID;}say('crystalDeploy');}});
    return G;
  });
  level.noCrystals=false;// (rope-stick-room.js looks for clusters of the level's own: the belt shows how many are yours)
  let told=false,said=0,none=0,first=0,rock=true,look=0,puts=near.S.puts||0,clock=0,then=performance.now();
  // Where his part is now, seen from you. False: far away.
  function turn(G){const q=near.parts.get(G.n);G.own=q||null;G.on=!!(q&&q.e);if(G.on){G.to=q.at.elements;G.fro=q.back.elements;}return G.on;}
  // All back, and none is yours.
  function anew(){for(const G of groups){G.mine.reset();for(const c of G.list){c.gone=false;c.crack=c.flash=0;G.look.live[c.i]=1;}}const c=crystal();if(c){c.state.stock=0;c.state.bubble=null;}told=false;said=none=0;}
  // The game's own beginning resets the crystal, and gives one (crystal.js: STOCK): here it leaves you what you have mined.
  let hooked=false;function hook(){const c=crystal();if(hooked||!c)return;hooked=true;const r=c.reset;c.reset=()=>{const n=c.state.stock;r();c.state.stock=n;};c.state.stock=0;}
  // ---------- the pickaxe ----------
  const aim=(a,d)=>{let b=null;for(const G of groups)if(G.on){const e=spot(G.to,a),v=way(G.to,d),m=G.mine.target({x:e[0],y:e[1],z:e[2]},{x:v[0],y:v[1],z:v[2]});if(m&&(!b||m.dist<b.m.dist))b={G,m};}return b;};
  const struck=level.struck;level.struck=(ray,limit)=>{const a=ray.origin,d=ray.direction,b=aim([a.x,a.y,a.z],[d.x,d.y,d.z]);if(!b||b.m.dist>climbRules.SWIPE||b.m.dist>limit||b.m.dist>level.rayDistance(ray)+.05)return struck?struck(ray,limit):false;return !!b.G.mine.strike(b.m,'pick');};
  // No pick holds in one: a grip on it finds nothing. Nor on the rock behind it, looking over its foot along the wall: where a click strikes it, no grip holds. (Asked for a pick that is in already, not along the view, only the first counts.)
  level.crystalAt=q=>{const o=[p.x,eyeY(),p.z],d=[q.x-o[0],q.y-o[1],q.z-o[2]],l=hypot(...d),w=ways();if(l>.05&&R.dot(d,w)>.9995*l){const b=aim(o,w);if(b&&b.m.dist<l+.02)return true;}
    for(const G of groups)if(G.on){const e=spot(G.to,[q.x,q.y,q.z]);for(const c of G.list)if(!c.gone&&hypot(e[0]-c.x,e[1]-c.y,e[2]-c.z)<R.HOLD)return true;}return false;};
  // ---------- the hints (the arms' five stay the last) ----------
  const own=level.hints.length-5,part=level.part,ways=()=>[-sin(p.yaw)*cos(p.pitch),sin(p.pitch),-cos(p.yaw)*cos(p.pitch)];const YOURS='A crystal is yours: <kbd>Q</kbd> makes a bubble of it. Rest in it';level.hints.splice(own,0,'Blue crystal: quick click it three times',YOURS+', whatever he does','No crystal: look for the blue ones in his rock','Over his armour only one bubble: first a hold on his rock');
  level.part=q=>{if(first>0)return own+3;if(none>0)return own+2;if(!(room.cover&&room.cover.onYou())){const b=aim([p.x,eyeY(),p.z],ways());if(b&&b.m.dist<climbRules.SWIPE)return own;}if(said>0){const l=B.quiet/* CALM: from his hip up nothing of his reaches one anyway */?YOURS:YOURS+', whatever he does';if(level.hints[own+1]!==l)level.hints[own+1]=l;return own+1;}return part(q);};
  const nav=document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('beforeend','<span>Blue crystal: quick click three times to mine it</span><span><kbd>Q</kbd> Bubble, costs a crystal</span>');
  // ---------- the bubble ----------
  // As in the Climbing Room (climb-foes.js): on the wall beside you, on a floor before you, its middle off the rock. It lies still in the frame of the part you are on, so it goes with him, exactly.
  // Over his iron, or before it: there journey.js slides one off, but not in a bubble. So one after the other would carry one across: there is one only, till one has held on to his rock again, or stood on it (rock).
  const iron=()=>level.walls.some(q=>{if(q.flat||body.part(q.part)!==B.here)return false;const K=journeyRock.at(q),[a,h,w]=K.uv(p.x+B.at.x,p.y+B.at.y,p.z+B.at.z);return K.shut(a,h)>.15&&(!K.metal||K.metal(a,h-.1,w));}),stands=()=>p.ground&&!p.onBubble,touch=()=>{if(!rock&&!B.wait&&(climb.state.hands.some(h=>h.st==='stuck')||stands()&&!level.safe()&&!iron()))rock=true;};
  function bubble(){
    const c=crystal();if(!c||B.wait||room.journey&&room.journey.to!==null)return;if(c.state.stock<=0&&!c.state.bubble){none=R.NONE;said=0;}
    touch();if(!rock&&!c.state.bubble&&c.state.stock>0&&iron()){first=R.NONE;return;}
    const was=c.state.deployed;c.click(true);const b=c.state.bubble;if(!b||c.state.deployed===was)return;stats.bubbles++;said=0;rock=false;
    if(climb.active&&!climb.state.footed){const n=climb.state.n||{x:0,z:1},s=cos(p.yaw)*n.z+sin(p.yaw)*n.x>=0?1:-1;b.c=C.onWall(p,n,s);}else if(!climb.active&&!stands())b.c[1]-=R.SINK;
    R.clear(level.F,b.c);if(room.chute&&room.chute.open)room.chute.reset();calm();
    // Creatures on you are thrown out through its skin.
    let n=0;for(const H of room.herds||[])if(H.on)n+=H.pack.cast(spot(H.to,[p.x,eyeY(),p.z]),turned(H.to,p.yaw,p.pitch,0).yaw,C.RADIUS);if(n&&room.cover)room.cover.throwOff();
  }
  // In it: as if you had just arrived there (carry.js: placed): when it bursts in the middle of a move of his, that one does not throw you off a floor any more.
  function calm(){carryRules.placed(J,J.M.S);J.torn=0;if(p.load===J.load)p.load=null;p.borne=p.leapt=false;}
  addEventListener('crystal-shock',e=>{for(const H of room.herds||[])if(H.on)H.pack.shock(spot(H.to,e.detail.c));});
  // (Two parts of him may be there at once, each with its crystals; there is one bubble: only the first of them takes it along.)
  const along=m=>{const c=crystal();if(c&&body.moves.find(f=>f.bubble)===along)c.turn(q=>spot(m,q));};along.bubble=true;body.moves.push(along);
  // Its shaders, made with all the others (full-room.js: warm), so that nothing stops at the first Q.
  if(level.warm&&scene.userData.bubble){const w=new THREE.Scene();for(const q of scene.userData.bubble){const e=q.clone();e.visible=true;w.add(e);}level.warm.push([w,fight.camera]);}
  // ---------- each step, each picture ----------
  function update(dt){
    hook();clock+=dt;if(level.safe())calm();room.update(dt);
    // Put down somewhere else: the bubble stays behind, and is gone.
    if((near.S.puts||0)!==puts){puts=near.S.puts;rock=true;const c=crystal();if(c){c.state.bubble=null;c.state.shock=-1;}}
    for(const G of groups)turn(G);if((look-=dt)<=0){look=.3;for(const G of groups)if(G.on)G.seat();}
    if(!B.wait){said=max(0,said-dt);none=max(0,none-dt);first=max(0,first-dt);}touch();
  }
  const E=new V(),E1=new V(),m0=new THREE.Matrix4();
  function draw(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;E.copy(camera.position);const night=level.world&&level.world.world.night,day=1-(night?night.k:0),t=now/1000,waits=B.wait;
    // No grit, no stones, no leaves of his wind in the bubble (giant/air.js).
    if(level.air&&level.air.U.hull){const c=crystal(),b=level.safe()?c.bubble:null,h=level.air.U.hull.value;b?h.set(b.c[0]-E.x,b.c[1]-E.y,b.c[2]-E.z,b.r):h.set(0,0,0,0);}
    for(const G of groups){const on=turn(G);if(on&&waits)G.seat();
      for(const c of G.list){c.on=false;c.d=1e9;if(!on||!c.placed)continue;const q=spot(G.fro,[c.x,c.y,c.z]),n=way(G.fro,c.n);c.d=hypot(q[0]-E.x,q[1]-E.y,q[2]-E.z);c.flash=max(0,c.flash-dt*4);c.k=c.gone?0:R.seen(c.d);if(c.k<=0)continue;c.on=true;
        for(let j=0;j<3;j++)c.eye[j]=q[j]+n[j]*.12*c.size;c.m.multiplyMatrices(m0.fromArray(G.fro),c.own);if(c.flash>0)c.m.scale(E1.setScalar(1+.08*c.flash*sin(t*60)));c.glow=1+.4*sin(t*2+c.no)+2*c.flash;c.glint=R.glint(t,c.no);}
      G.look.draw(G.list,on?G.fro:null,{day,time:t,ready:waits});}
  }
  function key(code){if(code==='KeyQ'){bubble();return 'eat';}if(code==='Minus'&&!level.frame/* (there `-` asks first: veteran-frame-play.js: anew) */)anew();return room.key(code);}
  return Object.assign(Object.create(room),{update,key,crystals:{groups,stats,bubble,anew,draw/* (the leap of the ride shows them, too) */},drag(dt){if(level.safe())return calm();if(room.drag)room.drag(dt);},view(camera){room.view(camera);draw(camera);}});
}
if(typeof module!=='undefined')module.exports={giantCrystalRules,giantCrystals};
