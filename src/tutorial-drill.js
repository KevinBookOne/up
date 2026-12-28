'use strict';
// THE DRILL TUNNEL, the tutorial's last part (docs/concepts/ideas-2026-12-24/bridge-shaft.png; where it is and its shape: drill-place.js).
// You go over the bridge in the shaft, start the drill at its dynamo (dynamo.js) and follow it; the hall falls in behind you. It stands still now and then until you
// start it again; from the first time on they come over the bridge, slow and many (drill-swarm.js), with big ones among them
// (drill-legs.js), later a worm in the rock (drill-worm.js); you hold them off with the rifle. The bridge breaks (drill-bridge.js); then
// they make one of themselves. Three on you, or a fall into the shaft: dead, and this part starts over. At the end it breaks through, and you walk out into the night.
// drillRules: the course; shaftRock: the shaft's rock, drillRock: the rock that opens behind the drill (all pure, Node-tested).
// shaftShow, drillShow: how it looks: the rock's face, light, falling stones, the sky; drillPlay: the play. (Joined on in tutorial-rooms.js.)
const drillRules=(()=>{
  const P=drillPlace,{min}=Math;
  // AHEAD: the way back falls in once you are across the bridge and the drill is this far on (m). TAKES: creatures on you that
  // kill. OVER: from death to the new start (s). LIGHT: past the last rock the way ends (x).
  const AHEAD=3,TAKES=3,OVER=2.4,LIGHT=P.END+2;
  // C.phase: 'still' (E at the dynamo starts it), 'runs', 'through' (the last rock is out, it rolls on), 'out' (you are too).
  // next: which of STOPS comes, front: the tip, calm: s since it last stopped, dead: s since you died (0: alive), fell: into the shaft;
  // across: you have been over the bridge.
  function course(){
    const first=()=>({phase:'still',front:P.PRE,next:1,calm:0,begun:false,across:false,shut:false,dead:0,fell:false}),C=first();
    return Object.assign(C,{
      // The dynamo is going.
      start(){if(C.phase!=='still'||C.dead)return false;C.phase='runs';C.begun=true;return true;},
      // p: the player; on: how many creatures are on you. What happened: 'stop', 'shut', 'through', 'out', 'dead', 'over' (now start over).
      step(dt,p,on=0){
        const e=[];
        if(C.dead){const was=C.dead;C.dead+=dt;if(was<OVER&&C.dead>=OVER)e.push('over');return e;}
        if((C.fell=P.fallen(p))||on>=TAKES&&C.phase!=='out'){C.dead=1e-6;e.push('dead');return e;}
        if(C.phase==='still')C.calm+=dt;
        else if(C.phase==='runs'){
          const to=P.STOPS[C.next]??P.END;C.front=min(to,C.front+P.SPEED*dt);
          if(C.front===to){C.next++;C.calm=0;C.phase=to===P.END?'through':'still';e.push(to===P.END?'through':'stop');}
        }else C.front=min(P.OUT,C.front+P.ROLL*dt);
        if(p.x>P.ACROSS)C.across=true;
        if(!C.shut&&C.front>P.PRE+AHEAD&&p.x>P.ACROSS){C.shut=true;e.push('shut');}
        if(C.phase==='through'&&p.x>LIGHT){C.phase='out';e.push('out');}
        return e;
      },
      // At the dynamo, looking at it.
      at(p){const d=P.dynamo(C.front),x=d.x-p.x,z=d.z-p.z,l=Math.hypot(x,z);return l<P.REACH&&Math.abs(p.y-P.Y)<1&&(-Math.sin(p.yaw)*x-Math.cos(p.yaw)*z)/(l||1)>.35;},
      away(p){const d=P.dynamo(C.front);return Math.hypot(d.x-p.x,d.z-p.z);},
      reset(){Object.assign(C,first());}});
  }
  // Says that a bubble helps: one is on you or your health is under half, you have a crystal, no bubble is up, and you made none here yet.
  const hint=({on,hp,stock,up,made})=>(on>0||hp<50)&&stock>0&&!up&&!made;
  return {AHEAD,TAKES,OVER,LIGHT,course,hint};
})();

// The shaft's rock on its grid (caveGrid), the first metres of the tunnel with it: nothing here changes as the drill digs; only the
// hall's mouth falls in, once: close(), which gives the nodes that are others now (as caveCarver's blast). back: closed behind here
// (x), when the part is played alone.
function shaftRock(back=-Infinity){
  const P=drillPlace,B=P.SHAFT.box,C=B.cell,{min,max,round,floor}=Math,NX=round((B.x1-B.x0)/C)+1,NY=round((B.y1-B.y0)/C)+1,NZ=round((B.z1-B.z0)/C)+1,ROWS=NY*NZ;
  const V=new Float32Array(NX*ROWS).fill(-1),field=caveGrid(V,NX,NY,NZ,B),OPEN=3,DEEP=-2.5,exact=(x,y,z,shut=false)=>P.open(x,y,z,P.END,shut,false,back);
  // What falling in changes lies in this block of nodes; how it is then and was is kept (worked out with the rest).
  const node=(v,o)=>round((v-o)/C),L1=node(20.5,B.x0),J0=node(P.ENTRY.y-2,B.y0),J1=node(P.ENTRY.y+8,B.y0),K0=node(P.Z-6,B.z0),K1=node(P.Z+6,B.z0),keep=[];
  let row=0,shut=false;const box=[L1,0,J1,J0,K1,K0];
  // Works it out for about ms; true when all of it is there.
  function fill(ms=Infinity){
    const t0=ms===Infinity?0:performance.now();
    while(row<ROWS){
      const k=row%NZ,j=(row-k)/NZ,y=B.y0+j*C,z=B.z0+k*C,m=row*NX;
      for(let l=0;l<NX;l++){
        const v=exact(B.x0+l*C,y,z),w=max(DEEP,min(OPEN,v));V[m+l]=w;
        // (Far from any face it is all the same, and so are the next few.)
        for(let n=floor((v>0?v-OPEN:DEEP-v)*.7/C);n>0&&l<NX-1;n--)V[m+ ++l]=w;
      }
      if(j>=J0&&j<=J1&&k>=K0&&k<=K1)for(let l=0;l<=L1;l++){
        const was=V[m+l],v=max(DEEP,min(OPEN,exact(B.x0+l*C,y,z,true)));if(v>=was-1e-6)continue;keep.push([m+l,Math.fround(v),was]);
        if(was>-.3&&v<.3){box[0]=min(box[0],l);box[1]=max(box[1],l);box[2]=min(box[2],j);box[3]=max(box[3],j);box[4]=min(box[4],k);box[5]=max(box[5],k);}
      }
      row++;if(ms!==Infinity&&performance.now()-t0>ms)return false;
    }
    return true;
  }
  const set=on=>{if(on!==shut){shut=on;for(const [i,v,was] of keep)V[i]=on?v:was;}};
  // (Over the grid it is rock: no daylight.) was(x,y,z): there before the fall-in: 0 .. 1.
  const at=(x,y,z)=>y>B.y1?-1:field.at(x,y,z),was=(x,y,z)=>shut&&x<20?max(0,min(1,(exact(x,y,z)+.02)/.25)):0;
  return {field,V,at,exact,was,fill,close(){set(true);return box.slice();},reset(){set(false);},get shut(){return shut;},get done(){return row>=ROWS;}};
}

// The tunnel's rock on its grid, as drillPlace.open has it for what the grid has reached: front, out. What does not
// change is worked out once (fill), so that the rest is quick.
function drillRock(){
  const P=drillPlace,B=P.BOX,C=B.cell,{min,max,abs,ceil,fround}=Math;
  const NX=Math.round((B.x1-B.x0)/C)+1,NY=Math.round((B.y1-B.y0)/C)+1,NZ=Math.round((B.z1-B.z0)/C)+1,ROWS=NY*NZ;
  const V=new Float32Array(NX*ROWS).fill(-1),first=new Float32Array(NX*ROWS),field=caveGrid(V,NX,NY,NZ,B);
  const DEEP=-3,E=Math.round((P.HOLE-B.x0)/C)+1,L=Math.round((P.FROM-B.x0)/C)+1;// (from these on: the hole at the end, its floor)
  const W=new Float32Array(NX*ROWS),G=new Float32Array(NX*ROWS),F=new Float32Array(NX*ROWS),[CUT,AXIS]=[0,1].map(()=>new Float32Array(ROWS)),O=new Float32Array((NX-E)*ROWS),Q=new Float32Array((NX-L)*ROWS);
  const S={front:P.PRE,out:false};let row=0,job=null;
  // A row of nodes along x, from l0 to l1. True in touched (by eights): the face there is another one now.
  function line(i,l0,l1,touched){
    const x0=B.x0,c=CUT[i],r=AXIS[i],{front,out}=S;
    for(let l=l0,m=i*NX+l0;l<=l1;l++,m++){
      const x=x0+l*C;let v=P.join(x,front,W[m],c,r,G[m],out&&l>=L?Q[i*(NX-L)+l-L]:F[m],out&&l>=E?O[i*(NX-E)+l-E]:-9);
      if(v<DEEP)v=DEEP;// (far in the rock it is all the same)
      const was=V[m];v=fround(v);if(v===was)continue;V[m]=v;if(touched&&(v<.6||was<.6)&&(v>-.6||was>-.6))touched[l>>3]|=l&7?(l&7)>5?5:1:3;
    }
  }
  // Works the grid out, for about ms; true when all of it is there.
  function fill(ms=Infinity){
    const t0=ms===Infinity?0:performance.now();
    while(row<ROWS){
      const k=row%NZ,j=(row-k)/NZ,y=B.y0+j*C,z=B.z0+k*C,i=row;
      CUT[i]=P.cut(y,z);AXIS[i]=P.axis(y,z);
      for(let l=0,m=i*NX;l<NX;l++,m++){const x=B.x0+l*C;W[m]=P.wide(x,y,z);G[m]=P.grain(x,y,z);F[m]=P.ground(x,y,z);if(l>=E)O[i*(NX-E)+l-E]=max(-8.9,P.hole(x,y,z));if(l>=L)Q[i*(NX-L)+l-L]=P.brink(x,y,z);}
      line(i,0,NX-1);row++;if(ms!==Infinity&&performance.now()-t0>ms)return false;
    }
    first.set(V);return true;
  }
  // Toward what the course says now, for about ms: null while it is under way or nothing is left to do, else which eights of
  // columns have another face (1), at their first node (2) or their last (4): then the one beside it has too.
  function follow(to,ms=Infinity){
    if(row<ROWS)return null;
    if(!job){
      if(to.front===S.front&&to.out===S.out)return null;
      const at=x=>max(0,min(NX-1,Math.round((x-B.x0)/C))),r=[at(S.front-8.5),at(to.front+3.5)];
      if(to.out!==S.out)r[1]=NX-1;
      Object.assign(S,{front:to.front,out:to.out});job={i:0,l0:r[0],l1:r[1],touched:new Uint8Array(ceil(NX/8))};
    }
    const t0=ms===Infinity?0:performance.now();
    while(job.i<ROWS){line(job.i++,job.l0,job.l1,job.touched);if(ms!==Infinity&&!(job.i&63)&&performance.now()-t0>ms)return null;}
    const t=job.touched;job=null;return t;
  }
  // As it was at the start, at once.
  function reset(){V.set(first);job=null;Object.assign(S,{front:P.PRE,out:false});}
  return {field,at:field.at,V,first,fill,follow,reset,state:S,ROWS,exact:(x,y,z)=>P.open(x,y,z,P.PRE),get done(){return row>=ROWS;},get busy(){return !!job;}};
}

// What a turret (turret.js) may shoot in the tunnel: [{foe, at (where it is now, null: gone), shoot(dir)}]: the small ones that are out
// (swarm: swarmPack; not those in the living bridge, not those on your view), the big ones on their feet (legs: legsPack):
// a leg a round, then their middle. hit(c, part): shoots it. Nothing of the worm.
function drillPrey(swarm,legs,hit=legs.shoot){
  const leg=P=>P.legs.findIndex(q=>q),big=c=>({foe:c,get at(){if(c.st!=='go')return null;const P=c.parts,q=P.legs[leg(P)];return q?q[1].map((v,k)=>(v+q[0][k])/2):P.core;},shoot(){const i=leg(c.parts);c.spare=0;return hit(c,i<0?'core':i);}});
  return [...foePrey(swarm.foes,swarm.lives,swarmRules.HURT.turret),...legs.list.filter(c=>c.st==='go').map(big)];
}

// ---------- how it looks (browser only) ----------
// The shaft (q: its room, made as the other caves): the light goes out of it upward and downward (drillPlace.light), and between
// its two mouths there is little of it: lanterns, and a cold faint light on the entry's wall (journeyRules.FILL).
// (The shader of broken rock takes its facets from derivatives; where those are nothing it gave black dots.)
const safeFacets=m=>{m.fragmentShader=m.fragmentShader.replace('vec3 G=normalize(cross(dFdx(p),dFdy(p)));','vec3 G=cross(dFdx(p),dFdy(p));G/=max(length(G),1e-9);');m.needsUpdate=true;};
function shaftShow(q){
  const P=drillPlace,{box:B,w}=P.SHAFT,DARK=[.006,.009,.012],dark=DARK.join(),soft=(a,b)=>`smoothstep(${a.toFixed(1)},${b.toFixed(1)},p.x)`;
  const dim=m=>{const f=m.fragmentShader,at=/gl_FragColor=vec4\(haze\((.*)\*lit\(p,N,s\),p\),1\.\);/;
    m.fragmentShader=f.replace(at,(_,a)=>`
      float far_=.62*${soft(16,18.5)}*(1.-${soft(27,32.4)}),light_=smoothstep(6.,19.,p.y)*(1.-smoothstep(32.,41.,p.y));
      vec3 lit_=lit(p,N,s)-far_*mix(vec3(.23,.25,.225),vec3(.5,.53,.46),N.y*.5+.5)*(.8+.35*smoothstep(4.,30.,p.y))*mix(.3,1.,s.x);
      gl_FragColor=vec4(mix(vec3(${dark}),haze(${a}*lit_,p),light_),1.);`);
    if(m.fragmentShader===f)throw Error('the shaft: another shader');m.needsUpdate=true;};
  const face=q.mesh.chunks.find(c=>c.mesh).mesh.material,wood=q.group.children.find(o=>o.geometry&&o.geometry.attributes.tint).material;dim(face);dim(wood);safeFacets(face);
  // (What has fallen in is grey and dull: two lanterns hang right before it.)
  face.fragmentShader=face.fragmentShader.replace('vec3(1.3,1.08,.76),vec3(1.05,.95,.8)','vec3(.6,.53,.42),vec3(.5,.47,.41)');
  // Where the grid ends: the same dark, or the sky at the tunnel's end would be seen through it.
  for(const [y,s] of [[B.y0+.3,-1],[B.y1-.3,1]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(B.x1-B.x0,2*w+3),new THREE.MeshBasicMaterial({color:new THREE.Color(...DARK)}));m.rotation.x=s*Math.PI/2;m.position.set((B.x0+B.x1)/2,y,P.Z);q.group.add(m);}
}

// q: the room (tutorial-rooms.js), its group and look made as the other caves'; dig: drillRock; pit(): the shaft's room. The rock's face is made anew
// from dig a few milliseconds a frame, in slices of 2 m along the tunnel, all those that belong together shown at once: then
// no gap opens between two. (Instead of rockChunks, whose blasts come once in a while: this never stops.)
function drillShow(q,dig,pit){
  const P=drillPlace,V=THREE.Vector3,{min,max,hypot,random,exp,sin,cos,PI}=Math,{field}=dig,{NX,NY,NZ}=field,at=dig.at,U=q.look.U;
  const soft=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
  const mat=q.mesh.chunks.find(c=>c.mesh).mesh.material;safeFacets(mat);for(const c of q.mesh.chunks)if(c.mesh)c.mesh.visible=false;
  // Outside it is night (0 until the last rock is out .. 1): past the hole the light from all sides is weak and blue (dusk), and what the sky and the sun
  // would give in a cave comes from the stars and the moon.
  const night=U.night={value:0},MOON=new V(1,.165,-.13).normalize(),dusk='uniform float night;vec3 dusk(vec3 l,vec3 p){return l*mix(vec3(1.),vec3(.2,.28,.44),night*smoothstep(71.,82.,p.x));}\n';
  const swap=(m,...l)=>{for(const [a,b] of l){if(!m.fragmentShader.includes(a))throw Error('the night: another shader');m.fragmentShader=m.fragmentShader.replace(a,b);}m.needsUpdate=true;};
  for(const m of [mat,q.group.children.find(o=>o.geometry&&o.geometry.attributes.tint).material])swap(m,['const vec3 SUNDIR',dusk+'const vec3 SUNDIR'],['return amb+','amb=dusk(amb,p);return amb+'],
    ['vec3(.62,.7,.66)*s.y','vec3(.06,.105,.21)*s.y'],['vec3(1.25,1.12,.84)*s.z*max(0.,dot(N,SUNDIR))','vec3(.17,.29,.60)*s.z*max(0.,dot(N,vec3(.62,.66,-.42)))']);
  // The drill (drill-art.js) and its crumbs too.
  const dress=g=>['mix(vec3(.24,.26,.29),vec3(.46,.48,.5),N.y*.5+.5)','mix(vec3(.25),vec3(.5),N.y*.5+.5)'].forEach((a,i)=>swap(g.children[i].material,['void main(){',dusk+'void main(){'],[a,`dusk(${a},p)`]));
  // ---------- the rock ----------
  const N=Math.ceil((NX-1)/8),slices=Array.from({length:N},()=>null),first=slices.slice(),stats={most:0,last:0,cycles:0};let made=false,dirty=[...slices.keys()],fresh=[];
  // (Drilled rock is pale and rough, as a blast leaves it; the wide end is as old as the shaft. raw: always past -.1: the shader's
  // derivatives give black dots along the line where that begins.)
  function slice(i){
    const m=caveChunk(field,[i*8,i*8+7,0,NY,0,NZ]);if(!m)return null;
    const n=m.pos.length/3,pos=new Float32Array(m.pos),nrm=new Float32Array(n*3),sh=new Float32Array(n*3),raw=new Float32Array(n),mid=new Float32Array(n*2),e=.09,{out}=dig.state;
    for(let k=0,j=0;k<n;k++,j+=3){
      const x=pos[j],y=pos[j+1],z=pos[j+2];let a=at(x+e,y,z)-at(x-e,y,z),b=at(x,y+e,z)-at(x,y-e,z),c=at(x,y,z+e)-at(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;
      nrm[j]=a;nrm[j+1]=b;nrm[j+2]=c;sh[j]=min(1,.3+.75*max(0,at(x+a*.8,y+b*.8,z+c*.8)));
      if(out&&x>68){sh[j+1]=1.5*soft(70,84,x)*max(.12,a*.8+b*.45+.25);sh[j+2]=soft(80.4,83,x);}
      raw[k]=-.101-.085*soft(33,40,x+.8*sin(z*2+y));mid[k*2]=0;mid[k*2+1]=-135.5;
    }
    const g=new THREE.BufferGeometry();for(const [name,arr,size] of [['position',pos,3],['normal',nrm,3],['sh',sh,3],['raw',raw,1],['mid',mid,2]])g.setAttribute(name,new THREE.BufferAttribute(arr,size));
    g.setIndex(m.idx);return g;
  }
  function put(i,g){
    let m=slices[i];if(!m){if(!g)return;m=slices[i]=new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;q.group.add(m);}
    else if(m.geometry!==g&&m.geometry!==first[i])m.geometry.dispose();
    m.visible=!!g;if(g)m.geometry=g;
  }
  const want={front:P.PRE,out:false},same=()=>want.front===dig.state.front&&want.out===dig.state.out;
  function work(ms){
    ms=min(ms,made?3:ms);const t0=performance.now(),left=()=>ms-(performance.now()-t0);
    const end=()=>{stats.last=performance.now()-t0;stats.most=max(stats.most,stats.last);return stats.last;};
    if(!dirty.length){
      const t=dig.follow(want,ms);
      if(t){for(let i=0;i<N;i++)if(t[i]&1||i&&t[i-1]&4||i<N-1&&t[i+1]&2)dirty.push(i);stats.cycles++;}
      if(made)return end();// (the slices from the next picture on)
    }
    // (Each takes 1 to 2 ms: one a frame at least.)
    let n=0;while(dirty.length&&(!n++||left()>2)){const i=dirty.pop();fresh.push([i,slice(i)]);}
    if(!dirty.length&&fresh.length){for(const [i,g] of fresh){put(i,g);if(!made)first[i]=g;}fresh=[];made=true;}
    return end();
  }
  // All as it was at the start, at once.
  function whole(){
    if(!made)return;
    dig.reset();Object.assign(want,{front:P.PRE,out:false});for(const [,g] of fresh)if(g)g.dispose();dirty=[];fresh=[];
    for(let i=0;i<N;i++)put(i,first[i]);
  }

  // ---------- stones that fall: the way back, the last rock ----------
  const lump=new THREE.IcosahedronGeometry(1,1),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),A=new V(),B=new V(),NB=84;
  {const p=lump.attributes.position,k=new Map();for(let i=0;i<p.count;i++){const s=[0,1,2].map(j=>p.array[i*3+j].toFixed(2)).join();if(!k.has(s))k.set(s,.66+random()*.5);const f=k.get(s);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.85,p.getZ(i)*f);}lump.computeVertexNormals();}
  const rocks=new THREE.InstancedMesh(lump,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:'varying vec3 p,n,l;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;l=position*2.3+instanceMatrix[3].xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:q.look.common+q.look.lightsGLSL+dusk+`varying vec3 p,n,l;void main(){vec3 N=normalize(n);float g=tex(l.xz*.21+l.y*.13).r*.6+tex(l.xy*.6).a*.4;
      gl_FragColor=vec4(haze(vec3(.62,.55,.44)*(.45+.95*g)*(dusk(mix(vec3(.23,.25,.225),vec3(.5,.53,.46),N.y*.5+.5),p)+lamps(p,N)),p),1.);}`}),NB);
  rocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);rocks.frustumCulled=false;q.group.add(rocks);
  const bits=Array.from({length:NB},()=>({on:false,rest:false,wait:0,p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),s:1}));let nb=0,busy=0,shake=0;
  function drop(n,place,speed,size){
    for(let i=0;i<n;i++){const b=bits[nb++%NB];Object.assign(b,{on:true,rest:false,wait:random()*.45,s:size*(.4+random()**2)});place(b.p);speed(b.v);b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(9);b.q.setFromAxisAngle(A.set(random()-.5,random()-.5,random()-.5).normalize(),random()*6);}
    busy=7;
  }
  const R=(a,b)=>a+(b-a)*random(),rock=(x,y,z)=>x<P.JOIN?pit().at(x,y,z):at(x,y,z);
  // The hall's mouth falls in ('shut'), the last rock out.
  function cave(kind){
    if(kind==='shut'){shake=1;drop(46,o=>o.set(R(15.4,17.1),P.ENTRY.y+R(2.6,3.9),P.Z+R(-2.3,2.3)),v=>v.set(R(-.4,1.3),R(-2,0),R(-.6,.6)),.4);}
    else{shake=.8;drop(38,o=>o.set(R(80.2,82.6),P.Y+R(.6,4),P.Z+R(-2.2,2.2)),v=>v.set(R(1.5,6),R(-1,2.5),R(-2.6,2.6)),.34);}
  }
  function fly(dt){
    if(busy<=0)return;busy-=dt;
    for(const b of bits){
      if(!b.on||b.rest||(b.wait-=dt)>0)continue;
      b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(Q.setFromAxisAngle(A.copy(b.w).divideScalar(l),l*dt));
      const {x,y,z}=b.p,d=rock(x,y,z)-b.s*.6;if(x>90.5||y<(x<P.JOIN?7:22)){b.on=false;continue;}
      if(d>=0)continue;
      const e=.1;A.set(rock(x+e,y,z)-rock(x-e,y,z),rock(x,y+e,z)-rock(x,y-e,z),rock(x,y,z+e)-rock(x,y,z-e)).normalize();b.p.addScaledVector(A,min(.3,-d));
      const h=b.v.dot(A);if(h<0){b.v.addScaledVector(A,-1.25*h).multiplyScalar(.66);b.w.multiplyScalar(.55);}
      if(b.v.lengthSq()<.4&&A.y>.45||busy<.5)b.rest=true;
    }
    bits.forEach((b,i)=>{if(b.on)M.compose(b.p,b.q,B.setScalar(b.s));else M.makeScale(0,0,0);rocks.setMatrixAt(i,M);});rocks.instanceMatrix.needsUpdate=true;
  }

  // ---------- light ----------
  // Its places in the lamps of both rooms (journeyRules.FILL): the drill's lamp, the one at its dynamo, a faint one by you, the moon outside.
  const light=(i,x,y,z,r,g,b,far)=>{for(const o of [q,pit()]){const L=o.look.U;L.lampPos.value[o.live+i].set(x,y,z);L.lampCol.value[o.live+i].set(r,g,b,far);}};
  // The night, in the colours of the giant's (docs/concepts/stone-giant/night.js, as they come out on the screen): the moon low over dark ridges with mist
  // between them, seen through every hole (black until the last rock is out).
  const GALAXY=new V(-.34,.42,-.84).normalize(),RIDGE=(a,s,k)=>sin(a*s+k)*.5+sin(a*s*2.3+k*1.7)*.27+sin(a*s*5.1+k*.6)*.13+sin(a*s*11+k)*.05,g3=v=>`vec3(${v.toArray().map(x=>x.toFixed(4)).join()})`;
  let seed=907;const own=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);// (the same night each time)
  const side=new V(0,1,0).cross(MOON).normalize().negate(),sky=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{night},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;}',
    fragmentShader:`varying vec3 d;uniform float night;const vec3 GALAXY=${g3(GALAXY)};
      float ridge(float a,float s,float k){return sin(a*s+k)*.5+sin(a*s*2.3+k*1.7)*.27+sin(a*s*5.1+k*.6)*.13+sin(a*s*11.+k)*.05;}
      float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
      float soft(vec2 q){vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
      void main(){vec3 v=normalize(d),M=${g3(MOON)};float a=atan(v.z,v.x),h=v.y,m=max(dot(v,M),0.);
        vec3 glow=vec3(.94,.99,1.05)*(.055*pow(m,10.)+.09*pow(m,70.)+.24*pow(m,700.)),c=mix(vec3(.180,.222,.306),vec3(.088,.108,.160),pow(smoothstep(-.02,.72,h),.52))+glow;
        // The band of the galaxy, faint.
        float w1=dot(v,GALAXY)+.12*(soft(v.zy*4.+3.)-.5),f1=soft(v.zy*9.)*.6+soft(v.zy*23.+7.)*.4;c+=vec3(.052,.056,.070)*exp(-w1*w1/.028)*(.25+1.1*f1)*smoothstep(.08,.4,h)*(1.-.75*smoothstep(.45,.7,f1)*exp(-w1*w1/.006));
        // The moon: seas, and the old blow with rings round it.
        vec2 u=vec2(dot(v,${g3(side)}),dot(v,${g3(new V().crossVectors(side,MOON).negate())}))/.041;float r=length(u),w=fwidth(r);
        if(r<1.+w&&m>.9){float q=length(u-vec2(-.3,.24))+.05*soft(u*5.),t=1.-.17*smoothstep(.36,.66,soft(u*2.1+4.)*.65+soft(u*5.3)*.35);t-=.13*smoothstep(.2,.14,q);t+=.07*exp(-pow((q-.24)/.035,2.))+.05*exp(-pow((q-.4)/.05,2.));t*=1.-.16*r*r;
          c=mix(c,vec3(.93,.95,.98)*t,smoothstep(1.+w,1.-w,r));}
        // Thin mist lies in the valleys, brighter under the moon.
        vec3 mist=vec3(.150,.188,.262)+glow*.8;float far=h-.05-.055*ridge(a,3.,1.),mid=h+.03-.06*ridge(a,4.4,3.),near=h+.17-.05*ridge(a,6.1,5.),e=fwidth(h)*.8;
        c=mix(c,mix(vec3(.112,.142,.196)+glow*.35,mist,smoothstep(0.,-.10,far)),smoothstep(e,-e,far));
        c=mix(c,mix(vec3(.072,.094,.135)+glow*.15,mist*1.05,smoothstep(0.,-.13,mid)),smoothstep(e,-e,mid));
        c=mix(c,mix(vec3(.042,.056,.083),mist*.62,smoothstep(-.02,-.35,near)),smoothstep(e,-e,near));
        gl_FragColor=vec4(c*night,1.);}`}));
  sky.frustumCulled=false;sky.renderOrder=9;q.group.add(sky);
  // Each star is a point of its own, never smaller than the dots of the picture: it does not flicker as you turn. Few bright, many faint; none behind the ridges or the moon.
  {const p=[],l=[],v=new V();for(let i=0;i<6500;){v.set(own(-.25,1),own(.02,1),own(-1,1));const r=v.length();if(r>1||r<.05)continue;v.divideScalar(r);if(v.y<.07+.055*RIDGE(Math.atan2(v.z,v.x),3,1)||v.dot(MOON)>.9988||own()>.4+.6*exp(-((v.dot(GALAXY)/.2)**2)))continue;p.push(...v);l.push(min(3.2,.026*own()**-.8*(i<6?2:1)),own());i++;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('kind',new THREE.Float32BufferAttribute(l,2));
    const stars=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{night,fine:U.fine||{value:1}},depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,
      vertexShader:`attribute vec2 kind;uniform float night,fine;varying vec3 c;void main(){gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position*20.,1.)).xyww;
        float b=kind.x*night*mix(.25,1.,smoothstep(.02,.3,position.y))*(1.-.55*smoothstep(.955,.9985,dot(position,${g3(MOON)})));c=(kind.y<.8?mix(vec3(.72,.84,1.),vec3(1.,.98,.95),kind.y):vec3(1.,.84,.66))*b;
        gl_PointSize=max(2.,(1.28+.95*min(1.5,sqrt(kind.x)))*fine);if(b<.002)gl_Position=vec4(0.,0.,3.,1.);}`,
      fragmentShader:'varying vec3 c;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;gl_FragColor=vec4(pow(1.-exp(-c*2.*exp(-r*7.)*(1.-r)),vec3(.59)),1.);}'}));
    stars.frustumCulled=false;stars.renderOrder=10;q.group.add(stars);}
  // Shafts of moonlight in the dust, from the hole down the tunnel: thin sheets that turn to you round their own length, a few beside the drill and over it.
  let flood=0;const beams={value:0};
  {const p=[],u=[],w=[],n=15,to=MOON.clone().multiplyScalar(-1);for(let i=0;i<n;i++){const a=(i+own(.2,.8))/n*PI,r=own(.62,.97),z=P.Z-cos(a)*2.9*r,y=P.Y+.7+sin(a)*3.1*r,l=own(9,15),wide=own(.12,.5),k=own(.5,1);
      for(const [s,e] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){p.push(85+to.x*l*e,y+to.y*l*e+.7,z+to.z*l*e-.5);u.push(s,e);w.push(wide,k);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('kind',new THREE.Float32BufferAttribute(w,2));
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{beams,t:U.t},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
      vertexShader:`attribute vec2 kind;uniform float beams;varying vec2 u;varying float k;void main(){vec3 q=position,e=cameraPosition-q;q+=normalize(cross(${g3(MOON)},e))*uv.x*kind.x*(1.+uv.y);u=uv;k=kind.y*beams*smoothstep(1.,5.,length(e));gl_Position=beams>.004?projectionMatrix*viewMatrix*vec4(q,1.):vec4(0.,0.,3.,1.);}`,
      fragmentShader:'uniform float t;varying vec2 u;varying float k;void main(){float a=1.-u.x*u.x,b=smoothstep(0.,.3,u.y)*(1.-u.y)*(1.-u.y)*1.3;gl_FragColor=vec4(vec3(.42,.58,.92)*a*a*b*k*(.85+.15*sin(u.y*9.-t*.7+k*40.)),1.);}'}));
    m.frustumCulled=false;m.renderOrder=2;q.group.add(m);}
  // dt; tip: the drill's; lights: the machine's; you: the player. (flood: as the rock breaks the moon's light comes in at once, and your eyes take a while to get used to it.)
  function step(dt,{lights,p}){
    fly(dt);shake=max(0,shake-dt*.9);if(dig.state.out&&!night.value)flood=1;night.value=dig.state.out?min(1,night.value+dt/.35):0;flood*=exp(-dt/1.3);
    const [a,b]=lights,k=night.value,m=k*(.8+6*flood);
    // (At rest its lamps are dim: against the night they are bright enough to light the ledge.)
    const rest=1+.8*k*max(0,min(1,(1.4-a.colour[0])/.7));beams.value=k*(.4+2.8*flood);
    light(0,...a.at,...a.colour.map(v=>v*rest),a.reach+2.5*k);light(1,...b.at,...b.colour,b.reach);
    light(2,p.x,p.y+2.1,p.z,.34,.31,.27,8.5);
    light(3,87,P.Y+6,P.Z-3.5,.30*m,.62*m,1.4*m,k?24:.001);
  }
  function view(camera,t){const k=shake*shake;if(k<=0)return;camera.position.x+=sin(t*47)*k*.05;camera.position.y+=sin(t*61+1)*k*.06;camera.rotation.z+=sin(t*37)*k*.025;camera.rotation.x+=sin(t*53+2)*k*.018;}
  // The hall's mouth is shut, for the eye and for all that moves.
  const shut=()=>{const p=pit();if(!p.pit.shut)p.changes.push(p.pit.close());};
  function reset(){whole();const p=pit();if(p&&p.pit.shut){p.pit.reset();p.mesh.whole();}for(const b of bits)b.on=false;busy=.01;fly(.02);busy=shake=flood=night.value=beams.value=0;}
  reset();
  return {mesh:{work,whole,stats,chunks:[],get waiting(){return dirty.length||fresh.length||dig.done&&(!made||!same()||dig.busy);}},want,step,view,cave,shut,reset,night,dress,rocks:bits,stats};
}

// ---------- the play (browser only) ----------
// o: {q: the room, inner: the play under this one, note(title, line), armed(): you have the rifle, over(): starts the part over}.
function drillPlay(scene,p,fight,level,o){
  const P=drillPlace,R=drillRules,{q,inner,note}=o,{dig}=q,{min,max,hypot}=Math,show=q.show,course=R.course();
  const STEP=.12,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const machine=drillMachine(q.group,q.look);show.dress(machine.group);
  let pull=0,vdt=0,clock=0,fall=-1,near=false;
  const ring=dynamoRing({hit(n){pull=n;},miss(){pull=0;},done(){course.start();},close(){pull=0;}});
  const swarm=drillSwarm(scene,p,fight,{F:(x,y,z)=>(x<P.JOIN?level.far[4]:q).at(x,y,z),front:()=>course.front,inner,
    bridge:()=>bridge.fell?'broken':'whole',sway:(x,z)=>{const y=bridge.floorAt(x,z);return y===null?0:y-P.bridgeAt(x);}});
  // The bridge (drill-bridge.js): its floor is the level's, its hand ropes hold you. over.walkers: who else is on it, [x, z, weight] each.
  const pit=level.far[4],over={across:false,walkers:null},puff=(x,y,z,n,k)=>inner.fx.dust({x,y,z},n,{spread:.6,size:1.5,speed:1.5,life:1.7,alpha:.35,...k});
  const bridge=drillBridge(pit.group,p,pit.look,{F:pit.at,on(type,d){
    if(type==='fall')for(let i=0;i<5;i++)puff(P.BRIDGE.B[0]-.4-i*.5,P.Y-.2,P.Z+(Math.random()-.5)*1.6,2);
    else if(type==='slap')puff(...d.at,4,{alpha:.4});}});
  level.bridge=bridge.floorAt;
  {const walk=level.move;level.move=(b,x,z,probing,out)=>{walk(b,x,z,probing,out);bridge.hold(b,out);return out;};}
  // The worm (drill-worm.js): met by the same shots and bombs as the others.
  const worm=drillWorm(q.group,p,fight,{front:()=>course.front,level,inner,look:q.look});
  {const a=swarm.foes,b=worm.foes,blast=swarm.blast;swarm.foes={rayHit(o,d){const m=a.rayHit(o,d),n=b.rayHit(o,d);return n&&(!m||n.dist<m.dist)?n:m;},shoot:(h,how)=>(h.worm?b:a).shoot(h,how)};swarm.blast=at=>{blast(at);worm.blast(at);};}
  // The big one with the legs (drill-legs.js): met by the same shots and bombs as the small ones.
  const legs=drillLegs(scene,p,fight,{F:level.F,front:()=>course.front,level,inner,bridge:()=>bridge.whole?'whole':'broken',links:()=>swarm.links||0,
    deck:(x,z)=>bridge.floorAt(x,z)??(swarm.deckAt?swarm.deckAt(x,z):null)});
  {const a=swarm.foes,b=legs.foes,blast=swarm.blast;swarm.foes={rayHit(o,d){const m=a.rayHit(o,d),n=b.rayHit(o,d);return n&&(!m||n.dist<m.dist)?n:m;},shoot:(h,how)=>(h.part===undefined?a:b).shoot(h,how)};swarm.blast=at=>{blast(at);legs.blast(at);};}
  // The turret's targets: these here, elsewhere what the rooms under this have (climb-foes.js).
  {const under=level.prey;level.prey=()=>game.turret.state.x>P.SEAM?drillPrey(swarm.swarm,legs.pack,(c,part)=>legs.foes.shoot({foe:c,part},'turret')):under?under():[];}
  // It stands on the tunnel's floor or the entry's lip, no foot of it on the bridge.
  level.turretMay=(x,y,z)=>!(z<journeyRules.SEAMS[2]&&x>P.BRIDGE.A[0]-.4&&x<P.BRIDGE.B[0]+.4);
  const css=document.createElement('style');
  css.textContent=`#drillPrompt{position:fixed;left:round(50vw,1px);bottom:round(max(24vh,var(--bars) + var(--u)*35),1px);width:max-content;transform:translateX(round(-50%,1px));pointer-events:none}body:not(.play) #drillPrompt,.reading #drillPrompt,#drillPrompt:empty{display:none}`;
  document.head.appendChild(css);
  const add=(id,text)=>{const e=document.createElement('div');e.id=id;e.textContent=text;document.body.insertBefore(e,document.getElementById('showcase')||document.querySelector('main'));return e;},prompt=add('drillPrompt','');
  let said='';const tell=s=>{if(s!==said)prompt.innerHTML=said=s;};
  // deployed: bubbles made before this fight.
  let deployed=null;
  const helps=()=>{const c=typeof game!=='undefined'&&game?game.crystal:null;if(!c||!course.shut||course.dead||course.phase==='out')return false;deployed??=c.state.deployed;
    return R.hint({on:swarm.on,hp:level.health.hp,stock:c.state.stock,up:!!c.state.bubble,made:c.state.deployed>deployed});};

  function reset(){course.reset();ring.shut();machine.reset();swarm.reset();worm.reset();legs.reset();show.reset();bridge.reset();pull=0;fall=-1;deployed=null;level.tip=P.PRE;tell('');}
  // Stones and dust where the rock falls ('out': in the moonlight).
  function rumble(kind){
    show.cave(kind);say('bombFall',1);say('bombFall',.6);const [x,y]=kind==='shut'?[16.2,P.ENTRY.y]:[81.4,P.Y];
    for(let i=0;i<10;i++)inner.fx.dust({x:x+(Math.random()-.5)*2.4,y:y+.5+Math.random()*3.4,z:P.Z+(Math.random()-.5)*5},3,{spread:.9,size:2.4,speed:2.6,life:2.4,alpha:.5,...kind==='out'&&{tint:[.50,.63,.90]}});
    inner.fx.rubble({x,y:y+2.2,z:P.Z},50,{spread:1.6,speed:4,size:.12,life:7});
  }
  function key(code){
    if(course.dead)return code==='KeyM'?undefined:'eat';
    const r=ring.key(code);if(r)return r;
    if(code==='KeyE'&&near){if(o.armed())ring.open();else{say('click');note('Take the rifle first','It is in the safe room');}return 'eat';}
  }
  // here: you are in the tunnel, or it is under way.
  function update(dt,here){
    vdt+=dt;clock+=dt;if(!here)return tell('');
    near=course.phase==='still'&&!ring.on&&!course.dead&&course.at(p);tell(helps()?'<kbd>Q</kbd> A bubble keeps them off':near?'<kbd>E</kbd> Start the drill':'');
    for(const e of course.step(dt,p,level.health.dead?R.TAKES:swarm.on)){
      if(e==='stop')pull=0;
      else if(e==='shut'){fall=.3;rumble('shut');note('No way back','Stay with the drill');}
      else if(e==='through'){machine.through();show.want.out=true;rumble('out');swarm.flee();worm.flee();legs.flee();}
      // (health.js: dark, and over again)
      else if(e==='dead'){ring.shut();level.health.die(course.fell?'fall':'three');}
    }
    over.across=course.across;over.walkers=[...swarm.walkers(),...legs.walkers()];bridge.step(dt,over);
    // (The rock opens a hand's breadth at a time.)
    level.tip=course.front;show.want.front=course.phase==='runs'?min(P.STOPS[course.next]??P.END,P.PRE+Math.ceil((course.front-P.PRE)/STEP)*STEP):course.front;
    if(fall>=0&&(fall-=dt)<0)show.shut();
    ring.step(dt,course.away(p));
    swarm.update(dt,{phase:course.phase,front:course.front,live:course.shut&&!course.dead});
    worm.update(dt,{phase:course.phase,front:course.front,live:course.shut&&!course.dead,ring:ring.on});
    legs.update(dt,{phase:course.phase,front:course.front,live:course.shut&&!course.dead});
  }
  // The first picture (the menu's) has all of it in view, also what comes later, holes, dust, sparks: drawn first in the middle of
  // the fight, each would stop the game for a moment.
  let made=false,undo=null;
  function view(camera){
    if(undo){undo();undo=null;}
    if(!q.group.visible)return;
    const dt=min(.1,vdt);vdt=0;
    machine.step(dt,{front:course.front,running:course.phase==='runs'||course.phase==='through'&&course.front<P.OUT||course.phase==='out'&&course.front<P.OUT,pull,ear:p});
    show.step(dt,{lights:machine.lights,p});show.view(camera,clock);bridge.view(camera);
    swarm.view(camera);worm.view(camera);legs.view(camera);ring.view();
    if(!made){
      made=true;const l=[],far=[],all=o=>o.traverse(m=>{l.push([m,m.visible]);m.visible=true;});scene.traverse(m=>{if(m.frustumCulled){far.push(m);m.frustumCulled=false;}});
      for(const o of scene.children)if(!o.visible&&(o.isMesh||o.isPoints))all(o);for(const b of swarm.bodies)all(b.frame);
      const none=scene.children.filter(o=>o.isInstancedMesh&&!o.count);for(const o of none)o.count=1;// (the rifle's lines and cases)
      undo=()=>{for(const [m,v] of l)m.visible=v;for(const m of far)m.frustumCulled=true;for(const o of none)if(o.count===1)o.count=0;};
    }
  }
  // Dead: you lie still; who fell goes on falling.
  function lie(dt){p.vx=p.vz=0;p.vy=course.fell?p.vy-20*dt:0;if(course.fell)p.y=max(P.SHAFT.y0+2,p.y+p.vy*dt);}
  return {key,update,view,reset,lie,course,ring,machine,swarm,worm,legs,show,bridge,over,get dead(){return course.dead>0;},
    // For the cards: where to look, or false. (The drill's page would stop you on the bridge: only on firm ground.)
    cards:{drill:()=>{const d=P.dynamo(course.front);return o.armed()&&!course.begun&&p.x>P.BRIDGE.B[0]&&[d.x-.2,d.y,d.z];},
      battle:()=>swarm.alive>0&&[p.x,p.y+(p.eye||1.68),p.z],
      legs:()=>{const c=legs.list.find(c=>c.st!=='off'&&c.hub);return !!c&&c.hub;},
      worm:()=>{const w=worm.worm.w;return !!w&&w.st!=='dead'&&w.at.map((v,i)=>v+w.n[i]*.3);}},
    past:()=>course.phase==='through'||course.phase==='out'?['drill','battle','legs','worm']:course.begun?['drill']:[]};
}
