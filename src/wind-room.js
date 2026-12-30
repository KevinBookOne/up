'use strict';
// WIND WALL (?level=wind): a piece of the plain the stone giant walks on, to meet the wind that keeps you near him (wind-wall.js): grass, rocks, old
// stones; in the middle a broken stone foot in his place, with the machine's red heart in it. The circle has a radius of 45 m.
// windLevel: the place (pure but for buildScene: buildPlain, wind-plain.js); windRoom: its play: bombs, rope sticks, the handgun, the parachute, all without end;
// G: the circle walks and comes back; E: the machine stops and starts.
function windLevel(){
  const {abs,min,max,hypot,sin,cos,floor,ceil,round,PI}=Math,{smin,smax}=caveMath,noise=caveNoise(20261226),K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],R=45;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // ---------- the ground ----------
  // Hardly a wave near, low hills from 170 m on. (GROUND: the same for the graphics card.)
  function ground(x,z){
    const r=hypot(x,z),h=(.62*sin(x*.045+1)*sin(z*.038+.4)+.24*sin(x*.11+z*.07)+.07*sin(x*.31-z*.27))*ease(8,26,r);if(r<170)return h;
    return h+ease(170,520,r)*(10+10*sin(x*.013+.7)*sin(z*.011+2.1)+4*sin(x*.031+z*.027));
  }
  const GROUND=`float ground(vec2 q){float r=length(q),h=(.62*sin(q.x*.045+1.)*sin(q.y*.038+.4)+.24*sin(q.x*.11+q.y*.07)+.07*sin(q.x*.31-q.y*.27))*smoothstep(8.,26.,r);
    return h+smoothstep(170.,520.,r)*(10.+10.*sin(q.x*.013+.7)*sin(q.y*.011+2.1)+4.*sin(q.x*.031+q.y*.027));}`;

  // ---------- the stones ----------
  const {KINDS,STONES,stone,A,rnd,from,about,FAR}=plainStones(4242,ground,noise);
  // A ring of old stones, half of it gone, and one alone; the rocks: near you a few you will meet, more farther off, in groups.
  for(const [i,k,s] of [[0,4,1],[1,5,1.05],[2,4,.86],[4,5,1.15],[5,6,1],[7,4,1.1]]){const a=.4+i/9*2*PI;stone(k,-24+6.2*sin(a),13+6.2*cos(a),s*1.12,a+A(-.3,.3),k===6?.5:.6,k===6?0:A(-.12,.12));}
  stone(5,37,-13,1.5,.7,.6,.1);stone(4,-13,-39,1.45,2.1,.6,-.09);
  for(const [x,z,s] of [[16,15,1.5],[-15,30,1.2],[31,22,1.9],[-35,-12,2.1],[14,-29,1.7],[40,5,1.3],[-6,40,1.6],[-41,14,1],[22,-37,1.2]]){stone(floor(rnd()*4),x,z,s,A(0,6.3),A(.6,.85));for(let i=0;i<3;i++){const a=A(0,6.3),d=s*A(1.1,1.9);stone(floor(rnd()*4),x+d*sin(a),z+d*cos(a),s*A(.16,.42),A(0,6.3),A(.5,.8));}}
  for(let i=0;i<46;i++){const a=A(0,6.3),d=48+92*rnd()**.8,x=d*sin(a),z=d*cos(a),s=A(.5,2.3);stone(floor(rnd()*4),x,z,s,A(0,6.3),A(.6,.9));if(i%2)stone(floor(rnd()*4),x+s*A(1,1.6),z+A(-.6,.6),s*A(.2,.45),A(0,6.3),.7);}
  const stonesAt=about();

  // ---------- the foot ----------
  // Toes to the south (z). TOP: where the leg is broken off; HEART: the hollow with the machine's heart, open to the front.
  const TOP=9.6,HEART={x:.2,y:6.1,z:-.6,r:1.75},FOOT={x0:-7.5,x1:7.5,y0:-1.5,y1:12,z0:-8.25,z1:11.25,cell:.25};
  const block=(x,y,z,cx,cy,cz,hx,hy,hz,tilt,k)=>{const c=y-cy-(z-cz)*tilt,a=abs(x-cx)-hx+k,b=abs(c)-hy+k,d=abs(z-cz)-hz+k;return hypot(max(a,0),max(b,0),max(d,0))+min(0,max(a,b,d))-k;};
  // [middle, half sizes, tilt, how round]: five toes with their nails, the ball of the foot, the slope up to the leg, the heel, broken blocks beside it.
  const TOES=[[-2.95,.95,8.7,1.4,1.35,1.8],[-.5,.85,8.5,.93,1.1,1.75],[1.4,.75,8,.85,1,1.65],[3.05,.65,7.2,.78,.9,1.5],[4.45,.55,6.1,.7,.8,1.35]];
  const BLOCKS=[...TOES.map(([x,y,z,a,b,c])=>[x,y,z,a,b,c,-.13,.62]),...TOES.map(([x,y,z,a,b,c])=>[x,y+b-.17,z+c*.5,a*.66,.2,c*.36,-.22,.12]),
    [-2,1.35,5,2.45,1.5,2.1,-.2,.6],[2.3,1.1,4.4,2.2,1.35,2,-.18,.6],[-.7,2.55,1.7,3.1,1.8,2.9,-.42,.5],[2.3,1.95,1,1.85,1.75,2.7,-.36,.5],[0,1.7,-4.3,3.1,2.5,2.9,.12,.8],[-2.6,1.5,-1.4,1.6,2.3,2.9,0,.6],[2.8,1.3,-1.6,1.5,2.1,2.7,0,.6],
    [6.1,.2,3.6,.85,.7,.9,.2,.2],[-6,.15,5.2,.8,.9,1,-.15,.2],[-5.6,.3,-3,.9,1.05,1.1,.1,.2]];
  function foot(y){
    const wobble=.22*sin(y*1.3),near=BLOCKS.filter(q=>abs(y-q[1])<q[4]+abs(q[6])*(q[5]+1)+1.6),h=HEART;
    return (x,z)=>{
      const g=y-ground(x,z);let a=9;
      for(const [cx,cy,cz,hx,hy,hz,t,k] of near)if(abs(x-cx)<hx+1.4&&abs(z-cz)<hz+1.4)a=smin(a,block(x,y,z,cx,cy,cz,hx,hy,hz,t,k),.12);
      // The leg: seven-sided, in drums a little off each other, broken slantwise at its top.
      if(hypot(x,z+1.9)<5){
        const v=y/1.55+.3*sin(x*.4),q=floor(v),dx=x-.16*sin(q*2.7),dz=z-.16*cos(q*3.9)+1.9;let leg=-9;for(let i=0;i<7;i++){const f=i/7*2*PI+.3+q*.11;leg=max(leg,dx*sin(f)+dz*cos(f)-(3.25-.09*y+.1*sin(i*5+q)));}
        leg=smax(leg+.14*max(0,1-abs(v-round(v))*9),y-TOP+x*.18+(y>7?.55*noise(x*.7,3,z*.7):0)+.3*sin(z*1.7),.2);a=smin(a,leg*.92,.25);
      }
      a=min(a,2);
      // The hollow, and the break in front of it.
      const b=hypot(x-h.x,(y-h.y)*.9,z-h.z)-h.r;
      if(b<3&&a<1){const slot=max(abs(x-h.x-.25*wobble)-(.75+.28*abs(y-h.y))*.9,abs(y-h.y+.3)-2.15,h.z-z);a=smax(a,-smin(b-.12*noise(x*1.2,y*1.2,z*1.2),slot*.9+.12*noise(x*1.6,y*1.6,z*1.6),.4),.12);}
      if(abs(a)<1.2)a+=.18*noise(x*.55,y*.55,z*.55)+.07*noise(x*1.5,y*1.5,z*1.5);
      return smin(a,g,.35)*.92;
    };
  }
  const footField=caveField(foot,FOOT),inFoot=(x,y,z)=>x>FOOT.x0+.3&&x<FOOT.x1-.3&&z>FOOT.z0+.3&&z<FOOT.z1-.3&&y<FOOT.y1-.3;

  // ---------- all of it: metres to the nearest stone or the ground ----------
  function rock(x,y,z){
    const g=(y-ground(x,z))*.96;let d=min(g,max(FAR,y-6.5));
    const far=hypot(max(0,abs(x)-7.2),max(0,abs(z-1.5)-9.4),max(0,y-11.6));
    if(far>.01)d=min(d,far+.2);else if(inFoot(x,y,z))d=min(footField.at(x,y,z),max(d,g>0?-9:g));
    const l=y<9&&stonesAt(x,z);if(l)for(const q of l){if(hypot(x-q.x,z-q.z)-q.reach<d)d=min(d,from(q,x,y,z));}
    return d;
  }
  const kit=caveKit(rock,{top:60,bottom:-3}),M=kit.movement;
  function normal(x,y,z,e=.1){const a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;return [a/l,b/l,c/l];}
  const at=(x,z,yaw,pitch,y=2)=>({x,z,y:kit.floorAt(x,z,y),yaw,pitch});
  const START=at(7,24,.33,.09),LEDGES=[START,at(-.9,4.2,0,.1,5),at(0,-2,PI,-.1,12)];
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const level={
    name:'wind',title:'WIND WALL',goal:'Try to leave',note:'Test room: a circle of wind around a broken stone foot. You cannot walk out, and nothing you throw gets out.',
    live:false,bloomLuma:false,kit:[],noCrystals:true,egg:null,start:START,SNAP:kit.SNAP,hazardY:-Infinity,holes:[],solids:[],stats:kit.stats,space:kit,
    R,LAND:99,TOP,FOOT,HEART,LEDGES,LEANS:-.3,GROUND,KINDS,STONES,footField,ground,normal,rock,F:rock,centre:()=>[0,0],from,
    clusters:[],jars:[],ropes:[],tiles:[],pieces:[],beams:[],lamps:[],jarTint:()=>[1,1,1],surface:(q,n)=>({kind:'stone',tile:-1,lean:n.y<-.3}),
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>ground(x,z),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // The room's own; the last five are the arms' (climbRoom), before them the bomb's and the stick's.
    hints:['Walk in any direction: you will meet the wind','It pushes you back. Throw something at it · <kbd>B</kbd> bomb, <kbd>X</kbd> rope stick, <kbd>F</kbd> revolver','<kbd>G</kbd>: the circle walks, the wind takes you along',
      'Only the circle walks here: the ring of dust is its middle · <kbd>G</kbd>: back','<kbd>E</kbd>: the machine stops','It dies down: you can walk out · <kbd>E</kbd>: it starts again','First back into the circle: the wind comes once you are inside',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on','<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    part:()=>0,ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.5&&hypot(p.x-q.x,p.z-q.z)<1.9):-1,
    demo:(scene,p,fight)=>windRoom(scene,p,fight,level),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,shared)=>buildPlain(scene,shared,level),
  };
  return level;
}

// ---------- the stones of a plain ----------
// seed, ground(x, z), noise. KINDS: each kind once, STONES: those that lie about, stone(kind, x, z, size, turn, how deep it is sunk, lean): one more, A(a, b), rnd: its dice; from(q, x, y, z): metres from one; about(): which are near, once all lie:
// (x, z) -> list or undefined, FAR m round each. (The rooms wind and horse have them.)
function plainStones(seed,ground,noise){
  const {abs,min,max,hypot,sin,cos,floor}=Math,{smax}=caveMath,CELL=6,FAR=3;
  // Each kind once, about 1 m: cut by planes, a little uneven. n: planes, flat, tall: its proportions, big: half the size of its box.
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),A=(a,b)=>a+(b-a)*rnd();
  function kind(n,wide,tall,deep,rough=1){
    const P=[];for(let i=0;i<n;i++){const y=1-2*(i+.5)/n+A(-.12,.12),a=i*2.39996+A(-.3,.3),s=Math.sqrt(max(0,1-y*y));P.push([s*cos(a),y,s*sin(a),A(.72,1)]);}
    const big=max(wide,tall,deep)*1.12,box={x0:-wide*1.2,x1:wide*1.2,y0:-tall*1.2,y1:tall*1.2,z0:-deep*1.2,z1:deep*1.2,cell:min(big/9,min(wide,tall,deep)/2.6)},least=min(wide,tall,deep);
    return {box,field:caveField(y=>(x,z)=>{const a=x/wide,b=y/tall,c=z/deep;let d=-9;for(const q of P){const e=a*q[0]+b*q[1]+c*q[2]-q[3]*.86;if(e>d-.1)d=smax(d,e,.1);}d*=least;if(abs(d)<.3)d+=rough*(.05*noise(x*2.1,y*2.1+n,z*2.1)+.02*noise(x*5,y*5,z*5));return d*.8;},box)};
  }
  const KINDS=[kind(15,1,.8,.85),kind(11,1.25,.5,.95),kind(18,.8,1,.75),kind(13,1,.62,.6),
    // The old stones: tall, a little tilted; and one that has fallen.
    kind(9,.5,1.75,.42,.5),kind(10,.52,1.45,.44,.5),kind(9,1.6,.36,.42,.6)];
  const STONES=[];
  const stone=(k,x,z,s,turn,sink,lean=0)=>{
    const b=KINDS[k].box,q={k,x,z,s,turn,lean,c:cos(turn),n:sin(turn),y:ground(x,z)+b.y1/1.2*s*(1-sink)};q.reach=hypot(max(b.x1,b.y1*abs(lean)*1.5),b.z1)*s;STONES.push(q);return q;};
  // Metres from stone q, right in its box, roughly outside it.
  function from(q,x,y,z){
    const a=x-q.x,c=z-q.z,h=(y-q.y)/q.s,u=(a*q.c-c*q.n)/q.s-h*q.lean,w=(a*q.n+c*q.c)/q.s,b=KINDS[q.k].box,o=hypot(max(0,abs(u)-b.x1),max(0,abs(h)-b.y1),max(0,abs(w)-b.z1));
    return (o>.25?o:max(o*.8,KINDS[q.k].field.at(u,h,w)))*q.s*.94;
  }
  function about(){
    const cells=new Map(),key=(i,j)=>i*4096+j;
    for(const q of STONES){const r=q.reach+FAR;for(let i=floor((q.x-r)/CELL);i<=floor((q.x+r)/CELL);i++)for(let j=floor((q.z-r)/CELL);j<=floor((q.z+r)/CELL);j++){const k=key(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q);}}
    return (x,z)=>cells.get(key(floor(x/CELL),floor(z/CELL)));
  }
  return {KINDS,STONES,stone,A,rnd,from,about,FAR};
}

// ---------- the play (game.js: body, hold, mouse, key, look, view, update, halt) ----------
// The climbing room's, with bombs that blow nothing away here (bombRoom), rope sticks (ropeStickRoom), the parachute (chuteRoom) and the wind (windPlay).
function windRoom(scene,p,fight,level){
  const R=windRules,{min,max,sin,cos,hypot,PI}=Math,own=level.hints.length-5,K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'];
  // The bombs' lines come after the room's own.
  level.hints.splice(own,0,...K.flatMap(k=>[k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': throw it at the wind']),'It comes back! Get clear');
  Object.assign(level,{hint:0,WAVE:0,bombs:Infinity,blast:()=>({box:null,pieces:[],props:[],lamps:[]}),drop:()=>[],restore(){},follow(){},kill:()=>[],base:(...a)=>climbRoom(...a)});
  // met: it has shoved you; thrown: something came back or a shot ended in it; walks: the circle walks (1), comes back (2) or stands (0); walked: s of it.
  let met=false,thrown=false,walks=0,walked=0,way=0,line=0,wait=0,clock=0;
  // (What is new here goes before how the handgun works.)
  level.urgent=()=>line>1;
  level.part=()=>level.hint>0&&level.hint<6?own+level.hint-1:line;
  const room=windPlay(scene,p,fight,level,chuteRoom(scene,p,fight,level,ropeStickRoom(scene,p,fight,level,bombRoom)),{r:level.R,ground:level.ground,sun:[.60,.60,.53]}),W=room.wind,C=W.circle,plain=level.plain;
  W.told=e=>{if(e==='shove')met=true;else thrown=true;};
  // A faint ring of dust goes with the middle of the circle, for as long as it walks.
  const middle=scene&&typeof shaders!=='undefined'?windMiddle(scene,level):null;
  // What to do next, one line at a time.
  function next(){
    if(!C.up)return wait>0?6:5;
    if(walks)return 3;
    return !met?0:!thrown?1:walked<3?2:4;
  }
  function engine(){
    if(C.up){W.calm();wait=0;}
    else if(!W.wake())wait=3;
  }
  const nav=document.querySelector('nav.climb');
  if(nav){for(const q of [...nav.children])if(/Ledge down|Empty stamina/.test(q.textContent))q.remove();nav.insertAdjacentHTML('afterbegin','<span><kbd>G</kbd> The circle walks / comes back</span><span><kbd>E</kbd> The machine stops / starts</span>');}
  function again(){Object.assign(C,{x:0,z:0,vx:0,vz:0,k:1,up:true});walks=0;way=walked=wait=0;met=thrown=false;}
  function key(code){
    if(code==='KeyG'){walks=walks===1?2:1;return 'eat';}
    // (A rope in reach goes first.)
    if(code==='KeyE'&&!room.sticks.state.near){engine();return 'eat';}
    if(code==='Minus'||code==='KeyT')again();
    return room.key(code);
  }
  function update(dt){
    clock+=dt;wait=max(0,wait-dt);
    // Its way: a wide curve, 40 m round; back: straight to the middle, slower as it comes there.
    if(walks===1){way+=dt*hypot(C.vx,C.vz)/40;walked+=dt;R.walk(C,2.5*cos(way),-2.5*sin(way),dt,1.6);}
    else if(walks===2){const d=hypot(C.x,C.z),v=min(4,.12+d*.9);if(d<.02){C.x=C.z=C.vx=C.vz=0;walks=0;way=0;}else R.walk(C,-C.x/d*v,-C.z/d*v,dt,3.5);}
    line=next();room.update(dt);
    plain.life+=((C.up?1:0)-plain.life)*(1-Math.exp(-dt*(C.up?1.6:1)));
  }
  let then=performance.now();
  return Object.assign(Object.create(room),{key,update,get walks(){return walks;},get line(){return line;},
    view(camera){const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;room.view(camera);plain.view(camera,dt);if(middle)middle.view(C,dt);}});
}
// The ring of dust at the circle's middle: low soft clouds that go round, some 6 m wide.
function windMiddle(scene,level){
  const n=40,g=new THREE.InstancedBufferGeometry(),a=new Float32Array(n*4);g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,1,3,2]);for(let i=0;i<n;i++)a.set([i/n*6.283,.38+.42*(i*.618%1),i*.377%1,2.7+.9*(i*.731%1)],i*4);g.setAttribute('a',new THREE.InstancedBufferAttribute(a,4));g.instanceCount=n;
  const at={value:new THREE.Vector4(0,0,0,0)},turn={value:0},m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...level.look.U,at,turn},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:level.look.common+'uniform vec4 at;uniform float turn;attribute vec4 a;varying vec2 u;varying vec3 p;varying float s;void main(){float n=a.x+turn;vec3 c=vec3(at.x+cos(n)*a.w,0.,at.z+sin(n)*a.w);c.y=ground(c.xz)+a.y*.55;vec3 v=normalize(c-cameraPosition),x=normalize(vec3(-v.z,0.,v.x));u=position.xy;s=a.z;p=c+(x*u.x*1.4+cross(x,v)*u.y)*a.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:level.look.common+'uniform vec4 at;uniform float turn;varying vec2 u;varying vec3 p;varying float s;void main(){float r=dot(u,u);if(r>1.)discard;float k=tex(u*.13+s*9.+turn*.03).r*.6+tex(u*.4+s*5.).r*.4,e=smoothstep(.36,.60,k+.12-.3*r)*(1.-r)*.62*at.w*smoothstep(0.,.35,p.y-ground(p.xz));gl_FragColor=vec4(haze(mix(vec3(.58,.52,.42),vec3(.92,.86,.70),.4+.4*u.y+.3*(k-.4)),p),e);}'}));
  m.frustumCulled=false;m.renderOrder=3;m.visible=false;scene.add(m);let k=0;
  return {view(C,dt){const v=Math.hypot(C.vx,C.vz);k+=((v>.1?1:0)-k)*(1-Math.exp(-dt*1.5));m.visible=k>.02;turn.value+=dt*1.7;at.value.set(C.x,0,C.z,k);}};
}
