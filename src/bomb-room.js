'use strict';
// BOMB ROOM (?level=bomb): a wide natural hall whose whole face is dark metal, half a metre thick, that no pick bites.
// Bombs (bomb.js) blow holes through it; the stone laid bare holds the picks, and a hole is big enough to stand in.
// Everything breaks: walls, floor, ceiling, pillars, the bridge, the standing stone, crates, barrels, lamps. What is cut
// off from the rest falls and crumbles. Only a shell 2 m thick at the grid's edge stays.
// The swarm (crystal.js) comes on foot out of four burrows, over the ground as it is now.
// bombLevel: the room (pure); buildBombScene: its meshes; bombRoom: its play, on top of climbRoom (climb-room.js).
function bombLevel(){
  const {abs,min,max,hypot,sin,cos,sqrt,atan2,PI}=Math,{smin,smax}=caveMath,B=bombRules;
  // HALF: the hall's half width; TOP: its height; METAL: the face's thickness (m).
  const HALF=11,TOP=16,METAL=.5,BOX={x0:-18,x1:18,y0:-7,y1:23,z0:-18,z1:18,cell:.25};
  const noise=caveNoise(20261224);
  const PILLARS=[{x:-3.6,z:-3.4,r:1.25},{x:5.4,z:1.2,r:1.1}],STONE={x:.9,z:-4.6,r:1,h:6.6};
  const BRIDGE={z:5.8,w:.95,y:4.45,rise:.75},LEDGE={x:3.2,w:3,y:8.6,z:-9.4,back:-13.2};
  const bridgeZ=x=>BRIDGE.z+.7*sin(x*.3+.4),bridgeTop=x=>BRIDGE.y+BRIDGE.rise*cos(min(1,abs(x)/11)*PI/2);
  // Blocks to jump up to the bridge's west end.
  const STEPS=[{x:-8.2,z:-1.6,h:1.15},{x:-9,z:.9,h:2.3},{x:-8.9,z:3.4,h:3.45}];
  // The burrows: a point on the wall's line and the way out of it.
  const BURROWS=[{x:-7,z:-HALF,dx:0,dz:1},{x:-HALF,z:-6.6,dx:1,dz:0},{x:HALF,z:-5.4,dx:-1,dz:0},{x:HALF,z:4,dx:-1,dz:0}];
  // The rock as first made, at height y (metres to rock, roughly; positive in the open).
  function layer(y){
    const flare=.95*(max(0,abs(y-8.2)-3)/5)**2;
    return (x,z)=>{
      const r=sqrt(sqrt(x*x*x*x+z*z*z*z)),wall=HALF-r;
      let a=smin(wall,TOP-y,3);
      if(min(a,y)<-3)return min(a,y)*.9;
      const near=max(0,1-abs(a)/2.8);
      if(near>0)a+=near*(.95*noise(x*.17,y*.17,z*.17)+.4*noise(x*.42+7,y*.42,z*.42)+.1*noise(x*1.05,y*1.05,z*1.05));
      a*=.9;if(y<4)a=smin(a,y-.1*noise(x*.3,3,z*.3)-.05*noise(x*.8,5,z*.8)-.5*max(0,(r-8.6)/2.4)**2,1);
      for(const q of PILLARS){const d=hypot(x-q.x-.35*sin(y*.4+q.x),z-q.z-.35*cos(y*.35+q.z))-q.r-flare;if(d<2.5)a=smin(a,(d+.3*noise(x*.5,y*.4,z*.5)+.08*noise(x*1.3,y*1.3,z*1.3))*.88,.8);}
      if(y<STONE.h+2){const q=STONE,d=hypot(x-q.x-.05*y,z-q.z)-q.r*(1.12-.35*y/q.h);if(d<2)a=smin(a,smax(d+.2*noise(x*.7,y*.6,z*.7),y-q.h+.2*noise(x,1,z),.5)*.9,.35);}
      if(y>2&&y<7){const d=abs(z-bridgeZ(x))-BRIDGE.w-.25*(abs(x)/11)**3;if(d<2.5){const t=bridgeTop(x),n=.16*noise(x*.6,y*.6,z*.6),bot=t-.75-1.7*(abs(x)/11)**4;a=smin(a,smax(d+n,max(y-t,bot-y+n),.4)*.92,.35);}}
      if(y<5)for(const q of STEPS){const d=hypot(x-q.x,z-q.z)-1.3;if(d<2)a=smin(a,smax(d+.2*noise(x*.7,y*.7,z*.7),y-q.h,.35)*.92,.3);}
      if(z<-6&&y>5.5&&y<13){
        const L=LEDGE,d=abs(x-L.x)-L.w-.3*noise(y*.4,2,z*.4);
        a=smin(a,smax(smax(d-.35,z-L.z-.35*noise(x*.6,y*.6,4),.4),max(y-L.y,L.y-1.5-y+.25*noise(x*.7,8,z*.7)),.35)*.92,.4);
        a=smax(a,-smax(smax(d,z-L.z-2,.4),max(L.y-y,y-L.y-2.7,L.back-z),.5)*.95,.25);
      }
      if(y<4)for(const q of BURROWS){
        const s=(x-q.x)*q.dx+(z-q.z)*q.dz,t=abs((x-q.x)*q.dz-(z-q.z)*q.dx);
        if(t<3&&s<4)a=smax(a,-max(smax(t-1.15,y-1.25,.4),-y,-2.7-s,s-2.4)*.95,.12);
      }
      // Further off than this some of the things above are left out: no distance claims more.
      return min(a,1.5);
    };
  }
  const field=caveField(layer,BOX),carver=caveCarver(field,{shell:2,seed:4242}),rock=field.at,before=carver.before;

  // ---------- things that stand about ----------
  // Crates and barrels stand in the way and break; without ground under them they fall and break.
  const props=[];
  function prop(kind,x,z,w,h,yaw=0){const y=max(0,ground0(x,z));props.push({kind,x,y,z,w,h,yaw,y0:y,vy:0,whole:true});}
  function ground0(x,z){let y=2.6;while(y>-2&&rock(x,y,z)>.004)y-=max(.004,rock(x,y,z)*.7);return y;}
  for(const q of [['crate',4.6,-7.2,.5,.95,.3],['crate',5.9,-7.6,.42,.8,1],['barrel',3.4,-7.7,.34,.95],['barrel',7.6,6.9,.34,.95],['crate',6.7,7.9,.5,.95,.5],['barrel',-5.8,-6.1,.34,.95],['crate',-5.7,2.1,.45,.85,.2],['barrel',.5,2,.34,.95],['barrel',1.2,2.5,.34,.95]])prop(...q);
  const inProp=(q,x,y,z)=>{
    let a;if(q.kind==='barrel')a=hypot(x-q.x,z-q.z)-q.w;else{const c=cos(q.yaw),s=sin(q.yaw),X=abs((x-q.x)*c-(z-q.z)*s)-q.w,Z=abs((x-q.x)*s+(z-q.z)*c)-q.w;a=X>0&&Z>0?hypot(X,Z):max(X,Z);}
    const b=max(q.y-y,y-q.y-q.h);return a>0&&b>0?hypot(a,b):max(a,b);
  };
  // Everything solid.
  function F(x,y,z){
    let d=rock(x,y,z);
    if(y<3.2&&d>0)for(const q of props)if(q.whole&&abs(x-q.x)<2&&abs(z-q.z)<2){const e=inProp(q,x,y,z);if(e<d)d=e;}
    return d;
  }
  // Lamps: on the walls and hanging from above. at: the flame; mount: the rock that holds it.
  const lamps=[];
  function wallLamp(a,y,k=1){
    const dx=sin(a),dz=-cos(a);let t=5;while(rock(dx*t,y+.5,dz*t)>.01&&t<17)t+=max(.02,rock(dx*t,y+.5,dz*t)*.6);
    lamps.push({x:dx*(t-.75),y,z:dz*(t-.75),mount:[dx*(t+.12),y+.5,dz*(t+.12)],yaw:-a,k,r:12,whole:true});
  }
  function hanging(x,z,y,k=1.5){let t=y+1;while(rock(x,t,z)>.01&&t<20)t+=max(.02,rock(x,t,z)*.6);lamps.push({x,y,z,mount:[x,t+.12,z],hang:t,k,r:16,whole:true});}
  hanging(-6.3,3.2,9.2);hanging(.8,-1.2,10.4,1.7);hanging(7.2,-5.6,8.8);hanging(2.4,7.4,9.6);
  for(const [a,y] of [[-.55,3.1],[.75,3.3],[1.9,3.4],[2.9,3],[-2.4,3.6],[-1.45,3.3]])wallLamp(a,y);
  lamps.push({x:LEDGE.x,y:LEDGE.y+2,z:-12.2,mount:[LEDGE.x,LEDGE.y+3.1,-12.2],hang:LEDGE.y+2.75,k:1.2,r:9,whole:true});

  // ---------- body, rays, surfaces ----------
  const kit=caveKit(F,{top:20.9,bottom:-5.2}),M=kit.movement;
  // The first METAL m of the room as it was made is metal: a pick bounces. Deeper rock, laid bare, holds.
  const isMetal=(x,y,z)=>before(x,y,z)>-METAL;
  const surface=(p,n)=>({kind:isMetal(p.x,p.y,p.z)?'bronze':'stone',tile:-1,lean:n.y<-.3});

  // ---------- the blast ----------
  let seed=0;
  // changes: the boxes of nodes the mesh still has to follow. chunks of 4 m are remade (buildBombScene).
  const changes=[];
  // Blows a hole at c. {box, pieces: cut off and falling (caveCarver.detach), props, lamps: the ones it broke}.
  function blast(c){
    const box=carver.blast(c.x,c.y,c.z,B.HOLE,++seed),out={box,pieces:[],props:[],lamps:[]};
    if(box){changes.push(box);out.pieces=carver.detach(box);for(const q of out.pieces)changes.push(q.box);flowAge=9;}
    for(const q of props)if(q.whole&&hypot(q.x-c.x,q.y+q.h/2-c.y,q.z-c.z)<B.HOLE+1.4){q.whole=false;out.props.push(q);}
    for(const q of lamps)if(q.whole&&(hypot(q.x-c.x,q.y-c.y,q.z-c.z)<B.HOLE+1.2||rock(...q.mount)>.1)){q.whole=false;out.lamps.push(q);}
    return out;
  }
  // Crates and barrels without ground fall; the ones that broke on landing.
  function drop(dt){
    const out=[];
    for(const q of props){
      if(!q.whole)continue;
      const d=rock(q.x,q.y-.02,q.z);
      if(!q.vy&&d<.12)continue;
      q.vy-=18*dt;q.y+=q.vy*dt;
      if(rock(q.x,q.y,q.z)<.05){if(q.vy<-3){q.whole=false;out.push(q);}q.vy=0;}
    }
    return out;
  }
  function restore(){
    carver.reset();changes.length=0;seed=0;flowAge=9;
    for(const q of props)Object.assign(q,{whole:true,y:q.y0,vy:0});for(const q of lamps)q.whole=true;
  }

  // ---------- the swarm's ground ----------
  // The first solid thing below (x,top,z), whatever its slope; null when that point is in rock.
  function ground(x,z,top){
    let y=top,d=F(x,y,z);if(d<=.02)return null;
    while(d>.012){y-=max(.012,d*.8);if(y<-6)return null;d=F(x,y,z);}
    return y;
  }
  // The way to the player from everywhere: a grid of G m, filled outward from the ground under the player.
  const G=.5,GN=64,way=new Int16Array(GN*GN),high=new Float32Array(GN*GN),queue=new Int16Array(GN*GN);let flowAge=9;
  const cell=v=>max(0,min(GN-1,Math.floor(v/G)+GN/2)),mid=i=>(i-GN/2+.5)*G;
  const NEXT=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  function flow(p){
    way.fill(-1);const y=ground(p.x,p.z,p.y+.6);if(y===null)return 0;
    const s=cell(p.z)*GN+cell(p.x);let a=0,b=0;queue[b++]=s;way[s]=s;high[s]=y;
    while(a<b){
      const q=queue[a++],i=q%GN,j=q/GN|0,h=high[q];
      for(const [u,v] of NEXT){
        const k=i+u,l=j+v;if(k<0||l<0||k>=GN||l>=GN)continue;
        const r=l*GN+k;if(way[r]>=0)continue;
        if(u&&v&&(way[j*GN+k]<0||way[l*GN+i]<0))continue;// (not round a corner)
        const g=ground(mid(k),mid(l),h+.9);if(g===null||h-g>.55)continue;
        way[r]=q;high[r]=g;queue[b++]=r;
      }
    }
    return b;
  }
  // A creature's travel: along the way, straight at the player when near or when there is no way.
  function travel(c,m,pl){
    const dx=pl[0]-m[0],dz=pl[2]-m[1],d=hypot(dx,dz);if(d<1e-6)return null;
    let q=cell(m[1])*GN+cell(m[0]);
    if(d<1.6||way[q]<0)return [dx/d,dz/d];
    for(let i=0;i<3&&way[q]!==q;i++)q=way[q];
    const x=mid(q%GN)-m[0],z=mid(q/GN|0)-m[1],l=hypot(x,z);return l>.05?[x/l,z/l]:[dx/d,dz/d];
  }
  const swarmAt={walkable:(x,z,y=0)=>ground(x,z,y+.6)!==null,groundAt:(x,z,y=1)=>ground(x,z,y+.2)??ground(x,z,y+1.5)??-6,
    solid(q){if(rock(q[0],q[1]+.2,q[2])>.1)return null;const g=kit.grad(q[0],q[1]+.2,q[2]),k=.12-rock(q[0],q[1]+.2,q[2]);return [q[0]+g[0]*k,q[1]+g[1]*k,q[2]+g[2]*k];}};
  // After the swarm's own step: every walker's height follows the ground under it; past an edge it falls.
  function follow(swarm,dt,p){
    if((flowAge+=dt)>.4){flowAge=0;flow(p);}
    for(const c of swarm.list){
      if(c.mode!=='walk')continue;
      const f=c.w.feet,x=(f[0][0]+f[1][0]+f[2][0])/3,z=(f[0][1]+f[1][1]+f[2][1])/3,g=ground(x,z,c.fy+.6)??ground(x,z,c.fy+1.5);
      if(g===null)continue;
      if(g<c.fy-.7){
        const h=c.w.heading,a=[-sin(h),0,-cos(h)];
        Object.assign(c,{mode:'fly',layer:-1,p:[x,c.fy,z],v:[a[0]*1.6,.5,a[2]*1.6],axis:[a[2],0,-a[0]],spin:5,ang:0,basis:[[-a[2],0,a[0]],[0,1,0],[-a[0],0,-a[2]]],recover:.25,since:swarm.clock});
      }else c.fy+=(g-c.fy)*min(1,dt*12);
    }
  }
  // Takes creatures out: those that hit(their middle) names. Where they were.
  function kill(swarm,hit){
    const at=[];
    for(let i=swarm.list.length-1;i>=0;i--){const q=swarm.hub(swarm.list[i]);if(hit(q)){at.push(q);swarm.die(swarm.list.splice(i,1)[0]);}}
    if(at.length)swarm.setCap(max(0,swarm.cap-at.length));// (no new ones for the dead)
    return at;
  }

  const START={x:1.6,z:9,yaw:.12,pitch:.02,y:0};START.y=kit.floorAt(START.x,START.z,1.5);
  const LEDGES=[START,{x:-8.6,z:bridgeZ(-8.6),y:0,yaw:-PI/2,pitch:-.1},{x:LEDGE.x,z:-11.2,y:0,yaw:PI,pitch:-.25}];
  LEDGES[1].y=kit.floorAt(LEDGES[1].x,LEDGES[1].z,6);LEDGES[2].y=kit.floorAt(LEDGES[2].x,LEDGES[2].z,LEDGE.y+.5);
  let tex=null,ts=31337;const grain=()=>((ts=Math.imul(1664525,ts)+1013904223>>>0)/4294967296);
  const K=['<kbd>LMB</kbd>','<kbd>RMB</kbd>'],own=[];
  for(const k of K)own.push(k+': light the bomb · it goes off after 3 s · <kbd>B</kbd>: put it away',k+': THROW IT! It bounces off walls');
  const level={
    name:'bomb',title:'BOMB ROOM',goal:'Blow it up',note:'Test room: the dark metal bounces your picks. Bombs without end; the stone behind the metal holds. Everything breaks.',
    live:false,bloomLuma:true,kit:['crystal'],egg:null,start:START,SNAP:kit.SNAP,hazardY:-Infinity,solids:[],stats:kit.stats,space:kit,
    holes:BURROWS.map(q=>({mouth:[q.x-q.dx*.6,q.z-q.dz*.6],dir:[q.dx,q.dz]})),
    // WAVE: creatures in one wave.
    WAVE:50,bombs:Infinity,swarm:{...swarmAt,travel,half:15.5,cap:50},
    HALF,TOP,METAL,BOX,BRIDGE,LEDGE,STONE,PILLARS,STEPS,LAND:LEDGE.y,LEDGES,field,carver,rock,before,F,isMetal,surface,props,lamps,changes,blast,drop,restore,
    ground,flow,follow,kill,bridgeZ,bridgeTop,jars:[],ropes:[],tiles:[],jarTint:()=>[1,1,1],
    floorAt:kit.floorAt,ceilingAt:kit.ceilingAt,slideCircle:kit.slideCircle,insideBody:kit.insideBody,solidAt:kit.solidAt,rayDistance:kit.rayDistance,rayHit:kit.rayHit,beside:kit.beside,
    hazard:()=>false,height:(x,z)=>max(0,kit.floorAt(x,z,1)),walkable:()=>false,
    move:M.move,floor:M.floor,rise:M.rise,cap:M.cap,slope:M.slope,settle:M.settle,
    isHazard:()=>false,hazardTop:()=>-Infinity,groundBelow:(x,y,z)=>kit.floorAt(x,z,y,0),placeAt:()=>null,
    // Which hint: bombRoom keeps `hint`; the last five are the arms' (climbRoom).
    hint:0,part:()=>level.hint,
    hints:['<kbd>B</kbd>: take out a bomb · dark metal bounces your picks',...own,'Get clear! The blast throws you, but does not hurt you',
      'Bare stone holds your picks: hold ½ s to grip it · a hole is big enough to stand in',
      'Left arm at full reach: click '+K[0]+' to let go','Right arm at full reach: click '+K[1]+' to let go','As far as you reach: grip further on',
      '<kbd>F</kbd> shoot · '+K[0]+' pickaxe back','<kbd>F</kbd> shoot · '+K[1]+' pickaxe back'],
    ledgeAt:p=>p.ground?LEDGES.findIndex(q=>abs(p.y-q.y)<.6&&hypot(p.x-q.x,p.z-q.z)<1.7):-1,
    demo:(scene,p,fight)=>bombTeach(p,fight,level,bombRoom(scene,p,fight,level)),
    get map(){return tex||(tex=stoneNoise(grain));},
    buildScene:(scene,uniforms)=>buildBombScene(scene,uniforms,level),
  };
  return level;
}

// ---------- the room's meshes (browser only) ----------
// The rock in chunks of 4 m, so a blast remakes only the ones it touched: level.mesh {work(ms, near): remakes waiting
// chunks for about that long, waiting, whole(): the room as it was}. pieceMesh(q): a cut-off piece on its own.
function buildBombScene(scene,shared,level){
  const V=THREE.Vector3,L=level,{field,rock,before}=L,{min,max,hypot,floor,PI}=Math;
  let seed=911;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const lights=[...L.lamps.map(q=>[q.x,q.y,q.z,1.25*q.k,.88*q.k,.52*q.k,q.r]),...Array.from({length:L.spare||0},()=>[0,-500,0,0,0,0,.001])],FOG=new V(.1,.115,.135);
  const {U,common,lightsGLSL}=stoneScene(scene,shared,{boxes:[],lights,fog:FOG,fogDensity:.008,sun:new V(0,0,0),shaftDir:new V(0,1,0),
    hole:{x0:900,z0:900,x1:901,z1:901},roof:60,egg:new V(0,-1000,0),bounce:[.24,.24,.26],floorStep:1000,cull:{xz:99,y0:-9,y1:99},rand});
  level.look={U,common,lightsGLSL};
  // boom: the last blast's light: where, how strong.
  U.boom={value:new THREE.Vector4(0,0,0,0)};
  // k: [the field as first made (more than -METAL: metal), how open 0..1].
  const face=(moving)=>new THREE.ShaderMaterial({uniforms:U,side:moving?THREE.DoubleSide:THREE.FrontSide,
    vertexShader:`attribute vec2 k;varying vec3 p,q,nrm;varying vec2 h;void main(){q=position;h=k;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:common+lightsGLSL+`
      uniform sampler2D colorMap;uniform vec4 boom;varying vec3 p,q,nrm;varying vec2 h;
      vec3 tri(vec3 a,vec3 w){return texture2D(colorMap,a.zy).rgb*w.x+texture2D(colorMap,a.xz).rgb*w.y+texture2D(colorMap,a.xy).rgb*w.z;}
      vec4 trit(vec3 a,vec3 w){return tex(a.zy)*w.x+tex(a.xz)*w.y+tex(a.xy)*w.z;}
      void main(){
        vec3 N=normalize(nrm),E=normalize(cameraPosition-p),w=pow(abs(N),vec3(4.));w/=w.x+w.y+w.z;
        vec4 big=trit(q*.07,w),mid=trit(q*.31,w);vec3 a,spec=vec3(0.);
        if(h.x>-${L.METAL.toFixed(2)}){
          // Dark metal, polished smooth; where a blast cut through it, bright raw steel.
          float cut=1.-smoothstep(-.17,-.11,h.x);
          N=normalize(N+(big.rgb-.5)*.16+(mid.rgb-.5)*.05);
          a=mix(vec3(.15,.175,.225)*(.8+.4*big.g),vec3(.62,.66,.72)*(.6+.7*trit(q*vec3(1.,7.,1.),w).r),cut);
          vec3 R=reflect(-E,N);
          spec=mix(vec3(.05,.065,.085),vec3(.2,.23,.27),smoothstep(-.3,.9,R.y))*(.5+pow(1.-max(dot(N,E),0.),3.)*1.2);
          for(int i=0;i<NL;i++){vec3 d=lampPos[i]-p;float l=length(d);if(l<lampCol[i].w*1.3){float f=1.-l/(lampCol[i].w*1.3);spec+=lampCol[i].rgb*f*pow(max(dot(R,d/l),0.),26.)*.8;}}
        }else{
          // Rough pale stone: every facet of the break shows.
          vec3 G=normalize(cross(dFdx(p),dFdy(p)));if(dot(G,N)<0.)G=-G;
          N=normalize(mix(N,G,.8)+(mid.rgb-.5)*.7+(trit(q*.9,w).rgb-.5)*.5);
          a=mix(vec3(1.3,1.08,.76),vec3(1.05,.95,.8),smoothstep(.35,.65,big.g))*(.5+1.25*dot(tri(q*.45,w),vec3(.333)));
          a*=.8+.45*dot(tri(q*1.4,w),vec3(.333));a*=1.-.35*(1.-smoothstep(0.,.08,trit(q*.27,w).b));
          a*=mix(.45,1.,smoothstep(0.,.12,-${L.METAL.toFixed(2)}-h.x));
        }
        vec3 l=mix(vec3(.25,.27,.31),vec3(.46,.48,.52),N.y*.5+.5)*mix(.5,1.,h.y)+lamps(p,N)*mix(.5,1.,h.y);
        vec3 b=boom.xyz-p;float r=length(b);l+=vec3(3.,1.7,.7)*boom.w*max(0.,1.-r/16.)*(.35+.65*max(0.,dot(N,b/r)));
        gl_FragColor=vec4(haze(a*l+spec*mix(.3,1.,h.y),p),1.);
      }`});
  const mat=face(false),loose=face(true);
  // Normals from the field, the old field's value and how open it is there.
  function shape(m){
    const n=m.pos.length/3,pos=new Float32Array(m.pos),nrm=new Float32Array(n*3),k=new Float32Array(n*2),e=.09;
    for(let i=0;i<n;i++){
      const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],a=rock(x+e,y,z)-rock(x-e,y,z),b=rock(x,y+e,z)-rock(x,y-e,z),c=rock(x,y,z+e)-rock(x,y,z-e),l=hypot(a,b,c)||1;
      const u=a/l,v=b/l,w=c/l;nrm[i*3]=u;nrm[i*3+1]=v;nrm[i*3+2]=w;
      k[i*2]=before(x,y,z);
      k[i*2+1]=max(0,min(1,.12+.4*rock(x+u*.45,y+v*.45,z+w*.45)/.45+.3*rock(x+u*1.2,y+v*1.2,z+w*1.2)/1.2+.25*rock(x+u*2.8,y+v*2.8,z+w*2.8)/1.5));
    }
    return geometry(pos,nrm,k,m.idx);
  }
  function geometry(pos,nrm,k,idx){
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nrm,3));g.setAttribute('k',new THREE.BufferAttribute(k,2));
    g.setIndex(idx);g.boundingSphere=null;return g;
  }
  level.mesh=rockChunks(scene,L,mat,shape,[0,1,2,3].flatMap(i=>[{x:i*2-3,y:5,z:-10.5},{x:9,y:4.5,z:6}]));
  // A cut-off piece, its corners round its own middle.
  level.pieceMesh=q=>{
    const f=q.field,m=caveChunk(f,[0,f.NX,0,f.NY,0,f.NZ],false);if(!m)return null;
    const n=m.pos.length/3,k=new Float32Array(n*2);
    for(let i=0;i<n;i++){k[i*2]=before(m.pos[i*3],m.pos[i*3+1],m.pos[i*3+2]);k[i*2+1]=1;m.pos[i*3]-=q.at.x;m.pos[i*3+1]-=q.at.y;m.pos[i*3+2]-=q.at.z;}
    const g=geometry(new Float32Array(m.pos),new Float32Array(n*3),k,m.idx);g.computeVertexNormals();
    const o=new THREE.Mesh(g,loose);o.position.set(q.at.x,q.at.y,q.at.z);return o;
  };

  // ---------- crates, barrels, lamps ----------
  const thing=new THREE.ShaderMaterial({uniforms:U,vertexColors:true,
    vertexShader:'varying vec3 p,q,nrm,c;void main(){c=color;q=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:common+lightsGLSL+`varying vec3 p,q,nrm,c;
      void main(){if(c.r>1.5){gl_FragColor=vec4(c*(.9+.1*sin(t*9.+p.x*5.)),1.);return;}
        vec3 N=normalize(nrm);float g=tex(vec2(q.x+q.z,q.y)*vec2(3.,.5)).r;gl_FragColor=vec4(haze(c*(.65+.7*g)*(mix(vec3(.28),vec3(.5),N.y*.5+.5)+lamps(p,N)),p),1.);}`});
  const join=list=>{// [geometry, colour] into one
    const P=[],N=[],c=[],I=[];for(const [g,k] of list){const b=P.length/3;P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(...k);for(const i of g.index.array)I.push(b+i);g.dispose();}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(I);return new THREE.Mesh(g,thing);};
  const box=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z),WOOD=[.55,.37,.2],DARK=[.34,.22,.12],IRON=[.16,.16,.18];
  const props=L.props.map(q=>{
    const w=q.w,h=q.h,list=[];
    if(q.kind==='crate'){
      list.push([box(w*1.9,h*.97,w*1.9,0,h/2,0),WOOD]);
      for(const s of [-1,1])for(const t of [-1,1]){list.push([box(.1,h,.1,s*(w-.05),h/2,t*(w-.05)),DARK],[box(w*2,.1,.1,0,s>0?h-.05:.05,t*(w-.05)),DARK],[box(.1,.1,w*2,t*(w-.05),s>0?h-.05:.05,0),DARK]);}
    }else{
      list.push([new THREE.LatheGeometry([[0,0],[w*.82,0],[w,h*.35],[w,h*.65],[w*.82,h],[0,h]].map(v=>new THREE.Vector2(...v)),12),WOOD]);
      for(const y of [.18,.5,.82])list.push([new THREE.CylinderGeometry(w*1.03-.06*Math.abs(y-.5),w*1.03-.06*Math.abs(y-.5),.06,12,1,true).translate(0,y*h,0),IRON]);
    }
    const m=join(list);m.rotation.y=q.yaw;scene.add(m);return m;
  });
  const lamps=L.lamps.map(q=>{
    const list=[[box(.17,.24,.17,0,0,0),[2.6,1.8,.85]],[box(.27,.05,.27,0,.15,0),IRON],[box(.27,.05,.27,0,-.15,0),IRON]];
    for(const s of [-1,1])for(const t of [-1,1])list.push([box(.025,.3,.025,s*.11,0,t*.11),IRON]);
    if(q.hang)list.push([box(.035,q.hang-q.y,.035,0,(q.hang-q.y)/2+.15,0),IRON]);
    else list.push([box(.03,.36,.03,0,.33,0),IRON],[box(.07,.07,.85,0,.5,-.36),IRON]);
    const m=join(list);m.position.set(q.x,q.y,q.z);if(!q.hang)m.rotation.y=q.yaw;scene.add(m);return m;
  });
  // What is broken is gone, its light with it.
  level.drawThings=()=>{
    L.props.forEach((q,i)=>{props[i].visible=q.whole;props[i].position.set(q.x,q.y,q.z);});
    L.lamps.forEach((q,i)=>{lamps[i].visible=q.whole;U.lampCol.value[i].w=q.whole?q.r:.001;});
  };
  level.drawThings();
  const {corners,triangles,chunks}=level.mesh;level.sceneStats={corners,triangles,chunks:chunks.length,lights:lights.length};
}

// A field's rock in chunks, for blasts (BOMB ROOM, STAGE 1). L: {field, changes, blast, restore}; shape(m): caveChunk's mesh as a
// geometry; tries: where a blast is done once for nothing at the start.
function rockChunks(scene,L,mat,shape,tries=[]){
  const {field}=L,{min,max,hypot,floor}=Math;
  const CH=16,NX=Math.ceil((field.NX-1)/CH),NY=Math.ceil((field.NY-1)/CH),NZ=Math.ceil((field.NZ-1)/CH),chunks=[];
  const boxOf=c=>[c.l*CH,c.l*CH+CH-1,c.j*CH,c.j*CH+CH-1,c.k*CH,c.k*CH+CH-1];
  let corners=0,triangles=0;
  for(let j=0;j<NY;j++)for(let k=0;k<NZ;k++)for(let l=0;l<NX;l++){
    const c={l,j,k,mesh:null,first:null,wait:false,dirty:false},m=caveChunk(field,boxOf(c));
    if(m){c.first=shape(m);corners+=m.pos.length/3;triangles+=m.idx.length/3;c.mesh=new THREE.Mesh(c.first,mat);c.mesh.matrixAutoUpdate=false;scene.add(c.mesh);}
    chunks.push(c);
  }
  const waiting=[],C=field.C,stats={remade:0,most:0,last:0};
  function put(c,g){
    if(!c.mesh){if(!g)return;c.mesh=new THREE.Mesh(g,mat);c.mesh.matrixAutoUpdate=false;scene.add(c.mesh);return;}
    if(c.mesh.geometry!==c.first&&c.mesh.geometry!==g)c.mesh.geometry.dispose();
    c.mesh.visible=!!g;if(g)c.mesh.geometry=g;
  }
  const remake=c=>{const m=caveChunk(field,boxOf(c));put(c,m?shape(m):null);c.dirty=true;stats.remade++;};
  // Chunks a changed box touches: their corners also look at the nodes next to it.
  function touch(b){
    const f=(v,n)=>max(0,min(n-1,floor(v/CH)));
    for(let j=f(b[2]-2,NY);j<=f(b[3]+2,NY);j++)for(let k=f(b[4]-2,NZ);k<=f(b[5]+2,NZ);k++)for(let l=f(b[0]-2,NX);l<=f(b[1]+2,NX);l++){
      const c=chunks[(j*NZ+k)*NX+l];if(!c.wait){c.wait=true;waiting.push(c);}
    }
  }
  function work(ms,near){
    const t0=performance.now();
    if(L.changes.length){
      for(const b of L.changes.splice(0))touch(b);
      const far=c=>hypot((c.l+.5)*CH*C+field.box.x0-near.x,(c.j+.5)*CH*C+field.box.y0-near.y,(c.k+.5)*CH*C+field.box.z0-near.z);
      waiting.sort((a,b)=>far(b)-far(a));
    }
    if(!waiting.length)return 0;
    while(waiting.length&&performance.now()-t0<ms){const c=waiting.pop();c.wait=false;remake(c);}
    stats.last=performance.now()-t0;stats.most=max(stats.most,stats.last);return stats.last;
  }
  function whole(){for(const c of waiting)c.wait=false;waiting.length=0;L.changes.length=0;for(const c of chunks)if(c.dirty){put(c,c.first);c.dirty=false;}}
  // A blast and a remake done once for nothing, so that the first real one is not slower than the rest.
  for(const c of tries)L.blast(c);
  for(const b of L.changes.splice(0))touch(b);while(waiting.length){const c=waiting.pop();c.wait=false;caveChunk(field,boxOf(c));}
  L.restore();stats.most=0;
  return {work,whole,stats,chunks,corners,triangles,get waiting(){return waiting.length+L.changes.length;}};
}

// ---------- the room's play (game.js: body, hold, mouse, key, look, view, update, halt) ----------
// climbRoom does the picks, the handgun, stamina and hints; this adds the bombs, the blast, falling rock and the waves.
function bombRoom(scene,p,fight,level){
  const B=bombRules,V=THREE.Vector3,{sin,cos,min,max,hypot,exp,sqrt,random}=Math;
  const play=(name,...a)=>{if(typeof audio!=='undefined'&&audio[name])audio[name](...a);};
  const swarm=()=>typeof game!=='undefined'&&game&&game.crystal?game.crystal.swarm:null;
  // Any creature the handgun or a pick meets dies of it.
  level.foes={
    rayHit(o,d){
      const s=swarm();let b=null;if(!s)return null;
      for(const c of s.list){const q=s.hub(c),x=q[0]-o[0],y=q[1]-o[1],z=q[2]-o[2],t=x*d[0]+y*d[1]+z*d[2];if(t<0||x*x+y*y+z*z-t*t>.1)continue;if(!b||t<b.dist)b={dist:t,foe:c};}
      return b;
    },
    shoot(h){const s=swarm();let q=null;level.kill(s,x=>s.hub(h.foe).every((v,i)=>v===x[i])&&!q&&(q=x));if(q)gore([q]);return true;}};
  // (level.base: another room's play under the bombs, stage-room.js: its own creatures and HUD, no waves.)
  const base=level.base,room=(base||climbRoom)(scene,p,fight,level),climb=room.climb,fx=bombFx(scene,level.F,()=>level.wind),hand=bombHand(fight.layer);
  if(!base)document.body.classList.add('bomb-room');
  // The black backs combat.js puts in the burrows would hang in the air after a blast.
  scene.traverse(o=>{if(o.geometry&&o.geometry.type==='ShapeGeometry')o.visible=false;});
  // The crystal is only here for its swarm: its [ and ] would change the wave.
  setTimeout(()=>{if(window.__swarmKeys)removeEventListener('keydown',window.__swarmKeys);},0);
  const events=[],shake={k:0},stats={carve:0,frame:0,kills:0};
  const eye=()=>p.y+(p.eye||1.68);
  const pouch=bombPouch({stock:level.bombs,F:level.F,wind:()=>level.wind,hands:()=>climb.state.hands,mode:()=>climb.state.mode,on,
    aim:()=>({x:p.x,y:eye(),z:p.z,dx:-sin(p.yaw)*cos(p.pitch),dy:sin(p.pitch),dz:-cos(p.yaw)*cos(p.pitch)})});
  const S=pouch.state,near=at=>1/(1+hypot(at.x-p.x,at.y-p.y-1,at.z-p.z)*.09);
  function on(e,d){
    events.push(e);if(events.length>200)events.shift();
    if(e==='out'||e==='away')play('bombTake');
    else if(e==='none')play('click');
    else if(e==='light')play('bombLight');
    else if(e==='tick')play('bombTick',d.k,d.at?near(d.at):1);
    else if(e==='throw')play('pickWhiff');
    else if(e==='bounce')play('bombBounce',near(d.at)*Math.min(1,d.v/9));
    else if(e==='boom'){boom(d.at);if(typeof giantNoise!=='undefined')giantNoise.yours(p,giantNoise.LOUD.blast,'blast');}// NOISE (noise.js): they come to who threw it
  }
  // ---------- the explosion ----------
  let blown=false;
  const falling=[];// {m: its mesh or null, q: the piece, y, v, drop: how far it falls, spin}
  function boom(at){
    const t0=performance.now(),r=level.blast(at);stats.carve=performance.now()-t0;blown=true;
    const far=hypot(at.x-p.x,at.y-p.y-1,at.z-p.z);
    play('bombBoom',near(at));fx.boom(at,{flash:max(.25,1.25-far/22)});shake.k=max(shake.k,min(1.6,14/(4+far)));
    // Dust and stone out of the wall.
    for(const q of r.props)smash(q);
    for(const q of r.lamps)fx.rubble(q,14,{size:.05,speed:4,spread:.2,tint:[.3,.25,.18]});
    const s=swarm();if(s){const dead=level.kill(s,q=>B.kills(at,q));gore(dead,at);}
    for(const q of r.pieces)fall(q);
    if(level.blown)level.blown(at,r);
    climb.loosen(h=>level.F(h.at.x,h.at.y,h.at.z)>.12);
    const v=B.push(at,{x:p.x,y:p.y+1,z:p.z});
    if(v){climb.fling({x:p.vx*.3+v[0],y:max(v[1],p.vy*.3+v[1]),z:p.vz*.3+v[2]});}
  }
  const smash=q=>{play('bombSmash',near(q));fx.rubble({x:q.x,y:q.y+q.h/2,z:q.z},26,{size:.1,speed:6,spread:q.w*.8,tint:[.55,.37,.2],life:4});};
  function gore(list,at){
    if(!list.length)return;
    // (They swell and burst by themselves: burst.js.)
    stats.kills+=list.length;play('hit');
    for(const q of list){const a={x:q[0],y:q[1]+.1,z:q[2]},o=at&&new V(a.x-at.x,1.5,a.z-at.z).normalize();fx.rubble(a,3,{size:.05,speed:5,spread:.1,n:o,tint:[.42,.05,.07],life:3});}
  }
  // ---------- rock cut off ----------
  function fall(q){
    if(q.n<10){fx.rubble(q.at,4,{spread:.15,speed:2});return;}
    const m=level.pieceMesh(q);if(!m)return;
    // How far down the first of its corners meets rock.
    const P=m.geometry.attributes.position,st=max(1,Math.floor(P.count/70));let d=30;
    for(let i=0;i<P.count;i+=st){const x=P.getX(i)+q.at.x,y=P.getY(i)+q.at.y,z=P.getZ(i)+q.at.z;let t=0;while(t<d){const e=level.rock(x,y-t,z);if(e<.03)break;t+=max(.05,e*.8);}d=min(d,t);}
    scene.add(m);falling.push({m,q,y:0,v:0,drop:d,t:0,ax:new V(random()-.5,0,random()-.5).normalize()});
    fx.dust(q.at,8,{spread:1,size:1.6});
  }
  function drop(dt){
    for(let i=falling.length-1;i>=0;i--){
      const f=falling[i];f.t+=dt;if(f.t<.12)continue;// it hangs a moment
      f.v+=17*dt;f.y+=f.v*dt;
      f.m.position.y=f.q.at.y-min(f.y,f.drop);f.m.quaternion.setFromAxisAngle(f.ax,min(.35,f.y*f.y*.012));
      if(f.y<f.drop)continue;
      const b=f.q.box,C=level.field.C,wx=(b[1]-b[0])*C/2,wy=(b[3]-b[2])*C/2,wz=(b[5]-b[4])*C/2,at={x:f.q.at.x,y:f.q.at.y-f.drop,z:f.q.at.z},n=min(110,18+f.q.n*.05);
      // It crumbles: stones all through it. What it lands on dies.
      for(let k=0;k<n;k+=4)fx.rubble({x:at.x+(random()-.5)*1.7*wx,y:at.y+(random()-.5)*1.7*wy,z:at.z+(random()-.5)*1.7*wz},4,{spread:.3,speed:2+f.v*.3,size:.17,life:7});
      for(let k=0;k<min(30,n/3);k++)fx.dust({x:at.x+(random()-.5)*1.7*wx,y:at.y-wy*.6*random(),z:at.z+(random()-.5)*1.7*wz},1,{spread:.4,size:2,speed:3,life:2.2});
      play('bombFall',near(at)*min(1,.3+f.q.n/900));shake.k=max(shake.k,min(.7,f.q.n/2500)*near(at)*2);
      const s=swarm();if(s)gore(level.kill(s,q=>Math.abs(q[0]-at.x)<wx+.2&&Math.abs(q[2]-at.z)<wz+.2&&q[1]<at.y+wy&&q[1]>at.y-wy-1));
      scene.remove(f.m);f.m.geometry.dispose();falling.splice(i,1);
    }
  }

  // ---------- HUD ----------
  const css=document.createElement('style');
  css.textContent=`/* (Over the cards: teach.js.) */
#bombWave{position:fixed;left:calc(var(--u,2px)*14);bottom:calc(var(--bars) + var(--u,2px)*34);font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*16) Thin,Arial,sans-serif;color:#ffd08a;text-shadow:0 0 2px #000,0 0 5px #000}.play #bombWave{opacity:1}#bombWave{opacity:0}#bombWave kbd{font:inherit;letter-spacing:0;padding:0 calc(var(--u,2px)*3) 0 calc(var(--u,2px)*4);border:var(--u,2px) solid #ffd08a88;border-radius:0;background:#0b0705d8;color:#fff3e0}
#boom{position:fixed;inset:0;pointer-events:none;background:#fff1cf;opacity:0}`;
  document.head.appendChild(css);
  const waveEl=base?null:document.createElement('aside');if(waveEl){waveEl.id='bombWave';document.body.appendChild(waveEl);}
  screenHud.item('bomb',()=>({n:S.left+(S.lit?1:0),hand:S.hand>=0}));
  const flash=document.createElement('div');flash.id='boom';document.body.insertBefore(flash,document.querySelector('main'));
  const nav=document.querySelector('nav.climb');
  if(nav&&!(level.span&&level.span[1]<2))nav.insertAdjacentHTML('afterbegin','<span><kbd>B</kbd> Bomb: out / away · click its hand\'s button: light it, again: throw it</span>'+(base?'':'<span><kbd>G</kbd> Next wave</span>'));
  let wave='',calm=9;
  function hud(){
    const s=swarm(),n=s?s.list.length:0,w=!waveEl?'':s&&(n||s.cap)?'Enemies '+n:'<kbd>G</kbd> call enemies';if(w!==wave){wave=w;waveEl.innerHTML=w;}
    level.hint=S.hand>=0?1+2*S.hand+(S.lit?1:0):S.air.length?5:blown&&calm<14?6:0;
  }

  // ---------- keys ----------
  function again(){
    level.restore();if(level.mesh)level.mesh.whole();
    for(const f of falling){scene.remove(f.m);f.m.geometry.dispose();}falling.length=0;
    pouch.reset();fx.clear();shake.k=0;blown=false;calm=9;
    const s=swarm();if(s){s.reset();s.setCap(level.WAVE);}
    if(level.drawThings)level.drawThings();
  }
  function key(code){
    if(code==='KeyB'){pouch.key();return 'eat';}
    if(code==='Digit1'&&S.hand>=0&&!S.lit)pouch.key();// (then the pickaxes)
    if(code==='KeyG'){const s=swarm();if(s&&!s.list.length)s.setCap(level.WAVE);return 'eat';}
    if(code==='Minus'){pouch.reset();const r=room.key(code);again();return r;}
    if(code==='KeyT'||code==='BracketLeft'||code==='BracketRight'){if(S.hand>=0&&!S.lit)pouch.key();return room.key(code);}
    return room.key(code);
  }
  function mouse(button,down){
    const i=button===0?0:button===2?1:-1;
    if(i>=0&&i===S.hand){if(down)pouch.click();return true;}
    return room.mouse(button,down);
  }
  function update(dt){
    pouch.step(dt);
    for(const q of level.drop(dt))smash(q);
    drop(dt);calm=S.air.length||S.lit?0:calm+dt;
    const s=swarm();if(s)level.follow(s,dt,p);
    room.update(dt);hud();
  }
  // ---------- the frame ----------
  const thrown=Array.from({length:12},()=>{const a=bombArt();a.group.visible=false;scene.add(a.group);return a;}),nv=new V();
  let vdt=performance.now(),clock=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,(now-vdt)/1000);vdt=now;clock+=dt;
    fight.state.weapon=fight.state.from='none';
    room.view(camera);
    if(level.mesh)stats.frame=level.mesh.work(4,p);
    shake.k*=exp(-dt*3.2);const k=shake.k,t=clock*47;
    camera.position.x+=sin(t)*k*.05;camera.position.y+=sin(t*1.37+1)*k*.06;camera.rotation.z+=sin(t*.79)*k*.03;camera.rotation.x+=sin(t*1.13+2)*k*.02;
    fx.step(dt);flash.style.opacity=fx.flash.toFixed(3);
    level.look.U.boom.value.set(fx.light.at.x,fx.light.at.y,fx.light.at.z,fx.light.k);
    hand.step(S,sin(p.step||0)*(p.bob||0)*.0025,clock,dt);
    thrown.forEach((a,i)=>{
      const b=S.air[i];a.group.visible=!!b;if(!b)return;
      a.group.position.set(b.x,b.y,b.z);{const s=Math.hypot(b.vx,b.vz);if(s>.05)a.group.rotateOnWorldAxis(nv.set(b.vz/s,0,-b.vx/s),min(14,s/B.SIZE)*dt);}
      a.group.scale.setScalar(1+(B.flashes(b.t)?.12:0));a.set(b.t);
    });
    if(level.drawThings)level.drawThings();
  }
  return Object.assign(Object.create(room),{key,mouse,update,view,pouch,fx,chips:room.fx,falling,stats,again,boom,bombEvents:events,hand});
}
// What the room teaches (teach.js).
function bombTeach(p,fight,level,room){
  const S=room.pouch.state;
  return teachRoom(p,fight,level,room,seen=>({near:{bomb:()=>S.hand<0&&!S.air.length,creature:()=>{const s=game.crystal.swarm;return seen('creature',s.list.map(c=>s.hub(c)));}},
    past:()=>S.hand<0?[]:['bomb']}));
}
