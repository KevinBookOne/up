'use strict';
// THE DRILL TUNNEL, the tutorial's last part (docs/concepts/ideas-2026-12-23/drill-tunnel.png; where it is and its shape: drill-place.js).
// You start the drill at its dynamo (dynamo.js) and follow it; the way back falls in. It stands still now and then until you
// start it again; meanwhile creatures break out of the rock (drill-swarm.js) and you hold them off with the rifle. Three on
// you: dead, and this part starts over. At the end it breaks through, and you walk out into the light.
// drillRules: the course; drillRock: the rock that opens behind the drill (both pure, Node-tested).
// drillShow: how it looks: the rock's face, light, falling stones, the sky; drillPlay: the play. (Joined on in tutorial-rooms.js.)
const drillRules=(()=>{
  const P=drillPlace,{min}=Math;
  // FOLLOW, AHEAD: the way back falls in once you are this far past it and the drill this far on (m). TAKES: creatures on you that
  // kill. OVER: from death to the new start (s). LIGHT: past the last rock the way ends (x).
  const FOLLOW=2.5,AHEAD=3,TAKES=3,OVER=2.4,LIGHT=P.END+2;
  // C.phase: 'still' (E at the dynamo starts it), 'runs', 'through' (the last rock is out, it rolls on), 'out' (you are too).
  // next: which of STOPS comes, front: the tip, calm: s since it last stopped, dead: s since you died (0: alive).
  function course(){
    const first=()=>({phase:'still',front:P.PRE,next:1,calm:0,begun:false,shut:false,dead:0}),C=first();
    return Object.assign(C,{
      // The dynamo is going.
      start(){if(C.phase!=='still'||C.dead)return false;C.phase='runs';C.begun=true;return true;},
      // p: the player; on: how many creatures are on you. What happened: 'stop', 'shut', 'through', 'out', 'dead', 'over' (now start over).
      step(dt,p,on=0){
        const e=[];
        if(C.dead){const was=C.dead;C.dead+=dt;if(was<OVER&&C.dead>=OVER)e.push('over');return e;}
        if(on>=TAKES&&C.phase!=='out'){C.dead=1e-6;e.push('dead');return e;}
        if(C.phase==='still')C.calm+=dt;
        else if(C.phase==='runs'){
          const to=P.STOPS[C.next]??P.END;C.front=min(to,C.front+P.SPEED*dt);
          if(C.front===to){C.next++;C.calm=0;C.phase=to===P.END?'through':'still';e.push(to===P.END?'through':'stop');}
        }else C.front=min(P.OUT,C.front+P.ROLL*dt);
        if(!C.shut&&C.front>P.PRE+AHEAD&&p.x-Math.max(0,p.y-P.Y)*.4>P.SHUT+FOLLOW){C.shut=true;e.push('shut');}
        if(C.phase==='through'&&p.x>LIGHT){C.phase='out';e.push('out');}
        return e;
      },
      // At the dynamo, looking at it.
      at(p){const d=P.dynamo(C.front),x=d.x-p.x,z=d.z-p.z,l=Math.hypot(x,z);return l<P.REACH&&Math.abs(p.y-P.Y)<1&&(-Math.sin(p.yaw)*x-Math.cos(p.yaw)*z)/(l||1)>.35;},
      away(p){const d=P.dynamo(C.front);return Math.hypot(d.x-p.x,d.z-p.z);},
      reset(){Object.assign(C,first());}});
  }
  return {FOLLOW,AHEAD,TAKES,OVER,LIGHT,course};
})();

// The tunnel's rock on its grid (caveGrid), as drillPlace.open has it for what the grid has reached: front, shut, out. What does not
// change is worked out once (fill), so that the rest is quick. back: closed behind here (x), when the part is played alone.
function drillRock(back=-Infinity){
  const P=drillPlace,B=P.BOX,C=B.cell,{min,max,abs,ceil,fround}=Math,noise=caveNoise(20261226);
  const NX=Math.round((B.x1-B.x0)/C)+1,NY=Math.round((B.y1-B.y0)/C)+1,NZ=Math.round((B.z1-B.z0)/C)+1,ROWS=NY*NZ;
  const V=new Float32Array(NX*ROWS).fill(-1),first=new Float32Array(NX*ROWS),field=caveGrid(V,NX,NY,NZ,B);
  const DEEP=-3,E=Math.round((P.HOLE-B.x0)/C)+1,L=Math.round((P.FROM-B.x0)/C)+1;// (from these on: the hole at the end, its floor)
  const W=new Float32Array(NX*ROWS),G=new Float32Array(NX*ROWS),F=new Float32Array(NX*ROWS),[CUT,AXIS,FALL,BACK]=[0,1,2,3].map(()=>new Float32Array(ROWS)),O=new Float32Array((NX-E)*ROWS),Q=new Float32Array((NX-L)*ROWS);
  const S={front:P.PRE,shut:false,out:false};let row=0,job=null;
  // A row of nodes along x, from l0 to l1. True in touched (by eights): the face there is another one now.
  function line(i,l0,l1,touched){
    const x0=B.x0,c=CUT[i],r=AXIS[i],s=FALL[i],b=back+BACK[i],{front,shut,out}=S;
    for(let l=l0,m=i*NX+l0;l<=l1;l++,m++){
      const x=x0+l*C;let v=P.join(x,front,shut,W[m],c,r,G[m],out&&l>=L?Q[i*(NX-L)+l-L]:F[m],s,out&&l>=E?O[i*(NX-E)+l-E]:-9);
      if(b>x0)v=min(v,(x-b)*.9);
      if(v<DEEP)v=DEEP;// (far in the rock it is all the same)
      const was=V[m];v=fround(v);if(v===was)continue;V[m]=v;if(touched&&(v<.6||was<.6)&&(v>-.6||was>-.6))touched[l>>3]|=l&7?(l&7)>5?5:1:3;
    }
  }
  // Works the grid out, for about ms; true when all of it is there.
  function fill(ms=Infinity){
    const t0=ms===Infinity?0:performance.now();
    while(row<ROWS){
      const k=row%NZ,j=(row-k)/NZ,y=B.y0+j*C,z=B.z0+k*C,i=row;
      CUT[i]=P.cut(y,z);AXIS[i]=P.axis(y,z);FALL[i]=P.fall(y,z);BACK[i]=.3*noise(4,y*.9,z*.9);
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
      if(to.front===S.front&&to.shut===S.shut&&to.out===S.out)return null;
      const at=x=>max(0,min(NX-1,Math.round((x-B.x0)/C))),r=[at(S.front-8.5),at(to.front+3.5)];
      if(to.shut!==S.shut)r[0]=0;if(to.out!==S.out)r[1]=NX-1;
      Object.assign(S,{front:to.front,shut:to.shut,out:to.out});job={i:0,l0:r[0],l1:r[1],touched:new Uint8Array(ceil(NX/8))};
    }
    const t0=ms===Infinity?0:performance.now();
    while(job.i<ROWS){line(job.i++,job.l0,job.l1,job.touched);if(ms!==Infinity&&!(job.i&63)&&performance.now()-t0>ms)return null;}
    const t=job.touched;job=null;return t;
  }
  // As it was at the start, at once.
  function reset(){V.set(first);job=null;Object.assign(S,{front:P.PRE,shut:false,out:false});}
  return {field,at:field.at,V,first,fill,follow,reset,state:S,ROWS,exact:(x,y,z)=>min(P.open(x,y,z,P.PRE),(x-back-.3*noise(4,y*.9,z*.9))*.9),get done(){return row>=ROWS;},get busy(){return !!job;}};
}

// ---------- how it looks (browser only) ----------
// q: the room (tutorial-rooms.js), its group and look made as the other caves'; dig: drillRock. The rock's face is made anew
// from dig a few milliseconds a frame, in slices of 2 m along the tunnel, all those that belong together shown at once: then
// no gap opens between two. (Instead of rockChunks, whose blasts come once in a while: this never stops.)
function drillShow(q,dig){
  const P=drillPlace,V=THREE.Vector3,{min,max,hypot,random,exp,sin,cos,PI}=Math,{field}=dig,{NX,NY,NZ}=field,at=dig.at,U=q.look.U;
  const soft=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
  const mat=q.mesh.chunks.find(c=>c.mesh).mesh.material;for(const c of q.mesh.chunks)if(c.mesh)c.mesh.visible=false;
  // ---------- the rock ----------
  const N=Math.ceil((NX-1)/8),slices=Array.from({length:N},()=>null),first=slices.slice(),stats={most:0,last:0,cycles:0};let made=false,dirty=[...slices.keys()],fresh=[];
  // (Drilled rock is pale and rough, as a blast leaves it; the wide end is as old as the hall. raw: always past -.1: the shader's
  // derivatives give black dots along the line where that begins.)
  function slice(i){
    const m=caveChunk(field,[i*8,i*8+7,0,NY,0,NZ]);if(!m)return null;
    const n=m.pos.length/3,pos=new Float32Array(m.pos),nrm=new Float32Array(n*3),sh=new Float32Array(n*3),raw=new Float32Array(n),mid=new Float32Array(n*2),e=.09,{out,shut}=dig.state;
    for(let k=0,j=0;k<n;k++,j+=3){
      const x=pos[j],y=pos[j+1],z=pos[j+2];let a=at(x+e,y,z)-at(x-e,y,z),b=at(x,y+e,z)-at(x,y-e,z),c=at(x,y,z+e)-at(x,y,z-e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;
      nrm[j]=a;nrm[j+1]=b;nrm[j+2]=c;sh[j]=min(1,.3+.75*max(0,at(x+a*.8,y+b*.8,z+c*.8)));
      if(out&&x>54){sh[j+1]=1.5*soft(56,70,x)*max(.12,a*.8+b*.45+.25);sh[j+2]=soft(66.4,69,x);}
      raw[k]=-.101-max(.085*soft(19,26,x+.8*sin(z*2+y)),shut&&x<21.5?.09*soft(0,.3,a):0);mid[k*2]=0;mid[k*2+1]=-135.5;
    }
    const g=new THREE.BufferGeometry();for(const [name,arr,size] of [['position',pos,3],['normal',nrm,3],['sh',sh,3],['raw',raw,1],['mid',mid,2]])g.setAttribute(name,new THREE.BufferAttribute(arr,size));
    g.setIndex(m.idx);return g;
  }
  function put(i,g){
    let m=slices[i];if(!m){if(!g)return;m=slices[i]=new THREE.Mesh(g,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;q.group.add(m);}
    else if(m.geometry!==g&&m.geometry!==first[i])m.geometry.dispose();
    m.visible=!!g;if(g)m.geometry=g;
  }
  const want={front:P.PRE,shut:false,out:false},same=()=>want.front===dig.state.front&&want.shut===dig.state.shut&&want.out===dig.state.out;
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
    dig.reset();Object.assign(want,{front:P.PRE,shut:false,out:false});for(const [,g] of fresh)if(g)g.dispose();dirty=[];fresh=[];
    for(let i=0;i<N;i++)put(i,first[i]);
  }

  // ---------- stones that fall: the way back, the last rock ----------
  const lump=new THREE.IcosahedronGeometry(1,1),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),A=new V(),B=new V(),NB=84;
  {const p=lump.attributes.position,k=new Map();for(let i=0;i<p.count;i++){const s=[0,1,2].map(j=>p.array[i*3+j].toFixed(2)).join();if(!k.has(s))k.set(s,.66+random()*.5);const f=k.get(s);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.85,p.getZ(i)*f);}lump.computeVertexNormals();}
  const rocks=new THREE.InstancedMesh(lump,new THREE.ShaderMaterial({uniforms:U,
    vertexShader:'varying vec3 p,n,l;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;l=position*2.3+instanceMatrix[3].xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:q.look.common+q.look.lightsGLSL+`varying vec3 p,n,l;void main(){vec3 N=normalize(n);float g=tex(l.xz*.21+l.y*.13).r*.6+tex(l.xy*.6).a*.4;
      gl_FragColor=vec4(haze(vec3(.62,.55,.44)*(.45+.95*g)*(mix(vec3(.23,.25,.225),vec3(.5,.53,.46),N.y*.5+.5)+lamps(p,N)),p),1.);}`}),NB);
  rocks.instanceMatrix.setUsage(THREE.DynamicDrawUsage);rocks.frustumCulled=false;q.group.add(rocks);
  const bits=Array.from({length:NB},()=>({on:false,rest:false,wait:0,p:new V(),v:new V(),q:new THREE.Quaternion(),w:new V(),s:1}));let nb=0,busy=0,shake=0;
  function drop(n,place,speed,size){
    for(let i=0;i<n;i++){const b=bits[nb++%NB];Object.assign(b,{on:true,rest:false,wait:random()*.45,s:size*(.4+random()**2)});place(b.p);speed(b.v);b.w.set(random()-.5,random()-.5,random()-.5).multiplyScalar(9);b.q.setFromAxisAngle(A.set(random()-.5,random()-.5,random()-.5).normalize(),random()*6);}
    busy=7;
  }
  const R=(a,b)=>a+(b-a)*random();
  function cave(kind){
    if(kind==='shut'){shake=1;drop(46,o=>o.set(R(16.6,19.8),P.Y+R(3.6,4.9),P.Z+R(-3,3)),v=>v.set(R(-.4,1.1),R(-2,0),R(-.6,.6)),.42);}
    else{shake=.8;drop(38,o=>o.set(R(66.2,68.6),P.Y+R(.6,4),P.Z+R(-2.2,2.2)),v=>v.set(R(1.5,6),R(-1,2.5),R(-2.6,2.6)),.34);}
  }
  function fly(dt){
    if(busy<=0)return;busy-=dt;
    for(const b of bits){
      if(!b.on||b.rest||(b.wait-=dt)>0)continue;
      b.v.y-=15*dt;b.p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.q.premultiply(Q.setFromAxisAngle(A.copy(b.w).divideScalar(l),l*dt));
      const {x,y,z}=b.p,d=at(x,y,z)-b.s*.6;if(x>76.5||y<23){b.on=false;continue;}
      if(d>=0)continue;
      const e=.1;A.set(at(x+e,y,z)-at(x-e,y,z),at(x,y+e,z)-at(x,y-e,z),at(x,y,z+e)-at(x,y,z-e)).normalize();b.p.addScaledVector(A,min(.3,-d));
      const h=b.v.dot(A);if(h<0){b.v.addScaledVector(A,-1.25*h).multiplyScalar(.66);b.w.multiplyScalar(.55);}
      if(b.v.lengthSq()<.4&&A.y>.45||busy<.5)b.rest=true;
    }
    bits.forEach((b,i)=>{if(b.on)M.compose(b.p,b.q,B.setScalar(b.s));else M.makeScale(0,0,0);rocks.setMatrixAt(i,M);});rocks.instanceMatrix.needsUpdate=true;
  }

  // ---------- light ----------
  // Its places in the room's lamps (journeyRules.FILL): the drill's lamp, the one at its dynamo, a faint one by you, the day outside.
  const lampPos=U.lampPos.value,lampCol=U.lampCol.value,light=(i,x,y,z,r,g,b,far)=>{lampPos[q.live+i].set(x,y,z);lampCol[q.live+i].set(r,g,b,far);};
  // The day: bright mist over far ridges, seen through every hole (black until the last rock is out).
  const day={value:0},sky=new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{day},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.)).xyww;}',
    fragmentShader:`varying vec3 d;uniform float day;
      float ridge(float a,float s,float k){return sin(a*s+k)*.5+sin(a*s*2.3+k*1.7)*.27+sin(a*s*5.1+k*.6)*.13+sin(a*s*11.+k)*.05;}
      void main(){vec3 v=normalize(d);float a=atan(v.z,v.x),h=v.y;
        vec3 c=mix(vec3(1.,.93,.78),vec3(.5,.7,.86),smoothstep(-.02,.55,h));c+=vec3(.5,.36,.16)*exp(-7.*length(vec2(a+.25,h-.2)));
        c=mix(c,vec3(.72,.76,.76),smoothstep(.012,-.012,h-.05-.055*ridge(a,3.,1.)));c=mix(c,vec3(.5,.58,.6),smoothstep(.01,-.01,h+.03-.06*ridge(a,4.4,3.)));
        c=mix(c,vec3(.88,.88,.82),smoothstep(-.06,-.4,h));gl_FragColor=vec4(c*day,1.);}`}));
  sky.frustumCulled=false;sky.renderOrder=9;q.group.add(sky);
  // dt; tip: the drill's; lights: the machine's; you: the player.
  function step(dt,{lights,p}){
    fly(dt);shake=max(0,shake-dt*.9);day.value=dig.state.out?min(1,day.value+dt/.35):0;
    const [a,b]=lights,k=day.value;
    light(0,...a.at,...a.colour,a.reach);light(1,...b.at,...b.colour,b.reach);
    light(2,p.x,p.y+2.1,p.z,.34,.31,.27,8.5);
    // (The wide end's own until the way back is gone.)
    if(dig.state.shut)light(3,69.5,P.Y+3.2,P.Z,2.1*k,2*k,1.75*k,k?17:.001);else light(3,18.4,P.Y+3.5,P.Z,1.25,.82,.42,9);
  }
  function view(camera,t){const k=shake*shake;if(k<=0)return;camera.position.x+=sin(t*47)*k*.05;camera.position.y+=sin(t*61+1)*k*.06;camera.rotation.z+=sin(t*37)*k*.025;camera.rotation.x+=sin(t*53+2)*k*.018;}
  function reset(){whole();for(const b of bits)b.on=false;busy=.01;fly(.02);busy=shake=day.value=0;for(const l of q.lamps)l.whole=true;}
  reset();
  return {mesh:{work,whole,stats,chunks:[],get waiting(){return dirty.length||fresh.length||dig.done&&(!made||!same()||dig.busy);}},want,step,view,cave,reset,day,rocks:bits,stats};
}

// ---------- the play (browser only) ----------
// o: {q: the room, inner: the play under this one, note(title, line), armed(): you have the rifle, over(): starts the part over}.
function drillPlay(scene,p,fight,level,o){
  const P=drillPlace,R=drillRules,{q,inner,note}=o,{dig}=q,{min,max,hypot}=Math,show=q.show,course=R.course();
  const STEP=.12,say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};
  const machine=drillMachine(q.group,q.look);
  let pull=0,vdt=0,clock=0,fall=-1,near=false;
  const ring=dynamoRing({hit(n){pull=n;},miss(){pull=0;},done(){course.start();},close(){pull=0;}});
  const swarm=drillSwarm(scene,p,fight,{F:level.F,front:()=>course.front,inner});
  const css=document.createElement('style');
  css.textContent=`#drillPrompt{position:fixed;left:round(50vw,1px);bottom:round(max(24vh,var(--bars) + var(--u)*43),1px);width:max-content;transform:translateX(round(-50%,1px));pointer-events:none}body:not(.play) #drillPrompt,.reading #drillPrompt,#drillPrompt:empty{display:none}`;
  document.head.appendChild(css);
  const add=(id,text)=>{const e=document.createElement('div');e.id=id;e.textContent=text;document.body.insertBefore(e,document.getElementById('showcase')||document.querySelector('main'));return e;},prompt=add('drillPrompt','');
  let said='';const tell=s=>{if(s!==said)prompt.innerHTML=said=s;};

  function reset(){course.reset();ring.shut();machine.reset();swarm.reset();show.reset();pull=0;fall=-1;level.tip=P.PRE;tell('');}
  // Stones and dust where the rock falls.
  function rumble(kind){
    show.cave(kind);say('bombFall',1);say('bombFall',.6);const x=kind==='shut'?18.4:67.4;
    for(let i=0;i<10;i++)inner.fx.dust({x:x+(Math.random()-.5)*2.4,y:P.Y+.5+Math.random()*3.4,z:P.Z+(Math.random()-.5)*5},3,{spread:.9,size:2.4,speed:2.6,life:2.4,alpha:.5});
    inner.fx.rubble({x,y:P.Y+2.2,z:P.Z},50,{spread:1.6,speed:4,size:.12,life:7});
  }
  function key(code){
    if(course.dead)return code==='KeyM'?undefined:'eat';
    const r=ring.key(code);if(r)return r;
    if(code==='KeyE'&&near){if(o.armed())ring.open();else{say('click');note('Take the rifle first','It is in the safe room');}return 'eat';}
  }
  // here: you are in the tunnel, or it is under way.
  function update(dt,here){
    vdt+=dt;clock+=dt;if(!here)return tell('');
    near=course.phase==='still'&&!ring.on&&!course.dead&&course.at(p);tell(near?'<kbd>E</kbd> Start the drill':'');
    for(const e of course.step(dt,p,level.health.dead?R.TAKES:swarm.on)){
      if(e==='stop')pull=0;
      else if(e==='shut'){fall=.3;rumble('shut');note('No way back','Stay with the drill');}
      else if(e==='through'){machine.through();show.want.out=true;rumble('out');swarm.flee();}
      else if(e==='dead'){ring.shut();level.health.die('three');}// (health.js: dark, and over again)
    }
    // (The rock opens a hand's breadth at a time.)
    level.tip=course.front;show.want.front=course.phase==='runs'?min(P.STOPS[course.next]??P.END,P.PRE+Math.ceil((course.front-P.PRE)/STEP)*STEP):course.front;
    // (Nobody gets back under it.)
    if(course.shut&&!dig.state.shut)p.x=max(p.x,P.SHUT+R.FOLLOW+max(0,p.y-P.Y)*.4);
    if(fall>=0&&(fall-=dt)<0){show.want.shut=true;for(const l of q.lamps)l.whole=false;}
    ring.step(dt,course.away(p));
    swarm.update(dt,{phase:course.phase,front:course.front,live:course.shut&&!course.dead});
  }
  // The first picture (the menu's) has all of it in view, also what comes later, holes, dust, sparks: drawn first in the middle of
  // the fight, each would stop the game for a moment.
  let made=false,undo=null;
  function view(camera){
    if(undo){undo();undo=null;}
    if(!q.group.visible)return;
    const dt=min(.1,vdt);vdt=0;
    machine.step(dt,{front:course.front,running:course.phase==='runs'||course.phase==='through'&&course.front<P.OUT||course.phase==='out'&&course.front<P.OUT,pull,ear:p});
    show.step(dt,{lights:machine.lights,p});show.view(camera,clock);
    swarm.view(camera);ring.view();
    if(!made){
      made=true;const l=[],far=[],all=o=>o.traverse(m=>{l.push([m,m.visible]);m.visible=true;});scene.traverse(m=>{if(m.frustumCulled){far.push(m);m.frustumCulled=false;}});
      for(const o of scene.children)if(!o.visible&&(o.isMesh||o.isPoints))all(o);for(const b of swarm.bodies)all(b.frame);
      const none=scene.children.filter(o=>o.isInstancedMesh&&!o.count);for(const o of none)o.count=1;// (the rifle's lines and cases)
      undo=()=>{for(const [m,v] of l)m.visible=v;for(const m of far)m.frustumCulled=true;for(const o of none)if(o.count===1)o.count=0;};
    }
  }
  return {key,update,view,reset,course,ring,machine,swarm,show,get dead(){return course.dead>0;},
    // For the cards: where to look, or false.
    cards:{drill:()=>{const d=P.dynamo(course.front);return o.armed()&&!course.begun&&[d.x-.2,d.y,d.z];},
      battle:()=>course.shut&&course.phase!=='out'&&[p.x,p.y+(p.eye||1.68),p.z]},
    past:()=>course.phase==='through'||course.phase==='out'?['drill','battle']:course.begun?['drill']:[]};
}
