'use strict';
// The sinking wall: panels of a shaft's wall whose stone keeps sliding down, coming out of a slot at the
// top and grinding away into one at the bottom. A pickaxe bite in one rides down with the stone while the
// grip runs; a hop off it keeps the downward speed; carried to the bottom edge the bite tears out.
// Standing on a ledge against a panel does nothing: only bites are carried. sinkRules: the rules, pure;
// sinkSystem: the game side (the panels' meshes, dust, sound, the mark). Level 1's chimney has them.

// ---------- rules (pure, Node-testable) ----------
const sinkRules = (() => {
  const {abs,max,min,hypot}=Math;
  // SPEED: the stone's default sinking speed (m/s); FACE: how far off a panel's face plane a hit still
  // counts as on it (m); LOW: a bite that would tear out sooner than this shows the warning mark (s);
  // RANGE: the grinding is heard within this distance of a panel (m).
  const SPEED=1,FACE=.06,LOW=1,RANGE=9;
  // A panel on a wall face. o: {axis: 'x' or 'z', the axis the face is a plane across; c: the face's
  // coordinate on it; n: +1 or -1, the face's outward normal along it; u0, u1: the extent along the
  // other horizontal axis; y0, y1: bottom and top edge; speed (m/s, SPEED if none)}.
  function panel(o){
    const speed=o.speed==null?SPEED:o.speed;
    return {axis:o.axis,c:o.c,n:o.n>0?1:-1,u0:min(o.u0,o.u1),u1:max(o.u0,o.u1),y0:min(o.y0,o.y1),y1:max(o.y0,o.y1),speed,
      nx:o.axis==='x'?(o.n>0?1:-1):0,nz:o.axis==='z'?(o.n>0?1:-1):0};
  }
  // Whether the point p ({x,y,z}) on a face with outward normal nrm ({x,z}) is on panel q.
  function on(q,p,nrm){
    if((nrm.x||0)*q.nx+(nrm.z||0)*q.nz<.9)return false;
    const w=q.axis==='x'?p.x:p.z,u=q.axis==='x'?p.z:p.x;
    return abs(w-q.c)<=FACE&&u>=q.u0-1e-9&&u<=q.u1+1e-9&&p.y>=q.y0-1e-9&&p.y<=q.y1+1e-9;
  }
  // The index of the panel the point is on, or -1 (still stone).
  function at(panels,p,nrm){
    for(let i=0;i<panels.length;i++)if(on(panels[i],p,nrm))return i;
    return -1;
  }
  // A bite at height y in panel q, dt seconds on: {y, tear}. It tears out on reaching the bottom edge.
  function carry(y,q,dt){
    const n=y-q.speed*dt;
    return n<=q.y0+1e-9?{y:q.y0,tear:true}:{y:n,tear:false};
  }
  // The vertical speed on letting go (hop, slip or tear) of a bite in panel q (none: unchanged).
  const inherit=(vy,q)=>q?vy-q.speed:vy;
  // Seconds until a bite at height y in panel q tears out.
  const left=(y,q)=>q.speed>0?max(0,y-q.y0)/q.speed:Infinity;
  // The landing mark's state: 'none' (no bite there), 'still' (ordinary wall), 'sink' (sliding stone) or
  // 'low' (sliding stone that would tear out within LOW seconds). ok: the pick could bite there now.
  function mark(panels,ok,p,nrm){
    if(!ok)return {kind:'none',i:-1,speed:0};
    const i=at(panels,p,nrm);
    if(i<0)return {kind:'still',i,speed:0};
    const q=panels[i];
    return {kind:left(p.y,q)<LOW?'low':'sink',i,speed:q.speed};
  }
  // Distance from (x,y,z) to the panel's rectangle (m).
  function dist(q,x,y,z){
    const w=q.axis==='x'?x:z,u=q.axis==='x'?z:x;
    const du=u<q.u0?q.u0-u:u>q.u1?u-q.u1:0,dy=y<q.y0?q.y0-y:y>q.y1?y-q.y1:0;
    return hypot(w-q.c,du,dy);
  }
  // The grinding's loudness 0..1 from panels at distance d sinking at speed s.
  function loud(d,s){const k=max(0,1-d/RANGE);return min(1,k*k*(.6+.4*min(2,s/SPEED)));}
  return {SPEED,FACE,LOW,RANGE,panel,on,at,carry,inherit,left,mark,dist,loud};
})();

// ---------- the game side (browser; scene may be null in checks) ----------
// The panels come from world.sinks. pickSystem calls bite(at, n) on each bite, carry(state, body, dt)
// from its hold, hop(body) and slip(body) on letting go, and mark(show, at, n, its mark) before each
// frame; game.js calls update(dt) every step, draw() before each frame and reset().
function sinkSystem(scene,player,fight,pick,level=world){
  const S=sinkRules,{max,min,random,sin,cos}=Math,panels=level.sinks||[];
  // cur: the panel the hanging bite is in (-1: none); kind: the mark's state; clock: the stone's travel
  // time (s), advanced with the game.
  const state={cur:-1,kind:'none',i:-1,clock:0,tears:0,level:0};
  const $=id=>typeof document!=='undefined'?document.getElementById(id):null;

  function bite(at,n){
    state.cur=S.at(panels,at,{x:n.x,z:n.z});
    return state.cur;
  }
  // While hanging: the bite rides down with the stone. It tears out at the panel's bottom edge, or when
  // the body it carries comes down onto a floor. True if it tore out (the pick has let go).
  function carry(s,p,dt){
    if(state.cur<0||s.mode!=='hang')return false;
    const q=panels[state.cur],c=S.carry(s.at.y,q,dt),dy=c.y-s.at.y;
    const before=pickRules.hangAt(s.at,s.n).y;
    s.at.y=c.y;s.from.y+=dy;
    const to=pickRules.hangAt(s.at,s.n),f=level.floor?level.floor(to.x,to.z,{y:max(p.y,before)}):-Infinity;
    if(!c.tear&&!(before>f&&to.y<=f))return false;
    pickRules.release(s,'tear');
    p.vx=p.vz=0;p.vy=S.inherit(0,q);
    state.cur=-1;state.tears++;
    if(pick&&pick.motion)pick.motion.slip=true;
    if(typeof audio!=='undefined'&&audio.pickSlip)audio.pickSlip();
    if(fight&&fight.spark&&typeof THREE!=='undefined')fight.spark(new THREE.Vector3(s.at.x+s.n.x*.05,c.y,s.at.z+s.n.z*.05),'rock',10);
    return true;
  }
  // Letting go with the hop: the hop's speed plus the stone's.
  function hop(p){
    if(state.cur>=0)p.vy=S.inherit(p.vy,panels[state.cur]);
    state.cur=-1;
  }
  // The grip running out: the body falls away with the stone's speed.
  function slip(p){
    if(state.cur>=0)p.vy=S.inherit(p.vy,panels[state.cur]);
    state.cur=-1;
  }

  // ---------- meshes ----------
  const look=scene&&level.look;
  let mat=null,markMesh=null,dust=null;
  if(look){
    // One merged mesh: a quad just off each panel's face. rect: the panel's extent (u0, u1, y0, y1);
    // spd: its speed.
    const pos=[],nrm=[],rect=[],spd=[],idx=[];
    for(const q of panels){
      const b=pos.length/3,w=q.c+q.n*.006;
      const corners=[[q.u0,q.y0],[q.u1,q.y0],[q.u1,q.y1],[q.u0,q.y1]];
      for(const [u,y] of corners){
        if(q.axis==='x')pos.push(w,y,u);else pos.push(u,y,w);
        nrm.push(q.nx,0,q.nz);rect.push(q.u0,q.u1,q.y0,q.y1);spd.push(q.speed);
      }
      // Wound to face out of the wall.
      const flip=q.axis==='x'?q.n<0:q.n>0;
      if(flip)idx.push(b,b+1,b+2,b,b+2,b+3);else idx.push(b,b+2,b+1,b,b+3,b+2);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new THREE.Float32BufferAttribute(nrm,3));
    geo.setAttribute('rect',new THREE.Float32BufferAttribute(rect,4));
    geo.setAttribute('spd',new THREE.Float32BufferAttribute(spd,1));
    geo.setIndex(idx);
    mat=new THREE.ShaderMaterial({uniforms:{...look.U,clock:{value:0}},polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
      vertexShader:`attribute vec4 rect;attribute float spd;varying vec3 p,nrm;varying vec4 r;varying float v;
        void main(){p=position;nrm=normal;r=rect;v=spd;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
      fragmentShader:look.common+look.lightsGLSL+`
        uniform sampler2D colorMap;uniform float clock;
        varying vec3 p,nrm;varying vec4 r;varying float v;
        float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
        void main(){
          vec3 N=normalize(nrm);
          float u=abs(N.x)>.5?p.z:p.x;
          // s: height on the stone itself, which slides down at v m/s.
          float s=p.y+clock*v;
          float rowH=.5,len=1.05;
          float row=floor(s/rowH),uu=u/len+fract(row*.37)*.9,col=floor(uu);
          vec2 f=vec2(fract(uu)*len,fract(s/rowH)*rowH);
          vec2 fw=fwidth(vec2(u,s));float blur=smoothstep(.015,.08,max(fw.x,fw.y));
          float course=1.-smoothstep(.03,.07,min(f.y,rowH-f.y));
          float joint=(1.-smoothstep(.02,.05,min(f.x,len-f.x)))*(1.-blur);
          float id=hash(vec2(col,row));
          vec3 albedo=vec3(.33,.36,.375)*(.72+.5*id);
          float grain=dot(texture2D(colorMap,vec2(u,s)*.42+.3).rgb,vec3(.333));
          albedo*=.66+.8*grain;
          albedo*=.8+.36*tex(vec2(u*.05,s*.021)).g;
          albedo*=1.-.4*(1.-smoothstep(.0,.06,tex(vec2(u,s)*.21+.7).b))*(1.-blur);
          // Each course's top edge catches light, its foot is in shadow: they read as slabs.
          float lip=smoothstep(rowH-.09,rowH-.03,f.y)*(1.-blur);
          albedo*=1.-.62*course;
          albedo*=.6+.4*smoothstep(.0,.12,f.y);
          albedo*=1.-.35*joint;
          // Scoring cut by the slot as the stone goes by: fine vertical lines that stay put.
          float score=step(.86,hash(vec2(floor(u*22.),3.)))*(1.-blur);
          albedo*=1.-.25*score;
          // The slots the stone comes out of and grinds into, the grooves down its sides.
          float ey0=p.y-r.z,ey1=r.w-p.y,eu=min(u-r.x,r.y-u);
          float edge=smoothstep(.0,.22,ey0)*smoothstep(.0,.16,ey1)*smoothstep(.0,.07,eu);
          vec3 amb=vec3(.2,.22,.235)*(.86+.24*smoothstep(0.,30.,p.y));
          vec3 L=lamps(p,N);
          vec3 c=albedo*(amb+L)*(1.+.8*lip);
          // Wet: a cold sheen that comes and goes in streaks carried with the stone.
          vec3 V=normalize(cameraPosition-p);
          float wet=smoothstep(.35,.75,tex(vec2(u*.35,s*.06)).r)+.8*smoothstep(.62,.9,tex(vec2(u*.9,s*.012)+.4).r);
          float fres=pow(1.-max(dot(N,V),0.),2.5);
          c+=vec3(.42,.55,.62)*(.06+.5*fres)*wet*(.35+length(L));
          c*=mix(.04,1.,edge);
          gl_FragColor=vec4(haze(c,p),1.);
        }`});
    const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);
    // The mark on sliding stone: the pick's diamond in cold blue with chevrons running down its middle;
    // red when the bite would tear out within LOW seconds.
    markMesh=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.ShaderMaterial({
      uniforms:{clock:{value:0},low:{value:0}},polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,
      vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float clock,low;varying vec2 u;
        void main(){
          float d=abs(u.x)+abs(u.y);
          vec3 lit=mix(vec3(.45,.85,1.),vec3(1.,.3,.18),low)*(.9+.15*sin(clock*9.));
          vec3 dark=vec3(.01,.03,.05);
          float chev=fract((u.y-abs(u.x))*2.2+clock*2.5);
          if(d<.5){if(chev<.42)gl_FragColor=vec4(lit,1.);else if(d<.44)gl_FragColor=vec4(dark,1.);else discard;}
          else if(d<.56)gl_FragColor=vec4(dark,1.);
          else if(d<.8)gl_FragColor=vec4(lit,1.);
          else if(d<.96)gl_FragColor=vec4(dark,1.);
          else discard;
        }`}));
    markMesh.visible=false;markMesh.frustumCulled=false;scene.add(markMesh);
    // Grinding dust spilling out of each bottom slot: a fixed pool of points, more for wider, faster panels.
    const list=[];
    for(let i=0;i<panels.length;i++){const q=panels[i],n=min(90,Math.round((q.u1-q.u0)*8*min(2,q.speed)));for(let k=0;k<n;k++)list.push(i);}
    const N=list.length,dp=new Float32Array(N*3),da=new Float32Array(N);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(dp,3));g.setAttribute('alpha',new THREE.BufferAttribute(da,1));
    const pm=new THREE.ShaderMaterial({uniforms:{fogColor:look.U.fogColor,fogDensity:look.U.fogDensity,scale:{value:1},fine:typeof shaders!=='undefined'&&shaders.uniforms.fine||{value:1}},transparent:true,depthWrite:false,
      vertexShader:`attribute float alpha;varying float a;varying float fd;uniform float scale,fogDensity,fine;
        void main(){a=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
          float dist=-mv.z;fd=1.-exp(-dist*fogDensity);gl_PointSize=clamp(scale*.03/max(dist,.1),fine,5.*fine);}`,
      fragmentShader:`uniform vec3 fogColor;varying float a;varying float fd;
        void main(){vec2 c=gl_PointCoord-.5;if(dot(c,c)>.25)discard;gl_FragColor=vec4(mix(vec3(.58,.54,.47),fogColor,fd*.6),a);}`});
    const pts=new THREE.Points(g,pm);pts.frustumCulled=false;scene.add(pts);
    const life=new Float32Array(N),age=new Float32Array(N),vel=new Float32Array(N*3);
    for(let k=0;k<N;k++){age[k]=1;life[k]=1;}
    dust={list,N,dp,da,g,pm,life,age,vel,spawned:false};
  }
  function spawn(k){
    const d=dust,q=panels[d.list[k]],u=q.u0+random()*(q.u1-q.u0),out=.04+random()*.06;
    const w=q.c+q.n*out,x=q.axis==='x'?w:u,z=q.axis==='x'?u:w;
    d.dp[k*3]=x;d.dp[k*3+1]=q.y0+.02+random()*.06;d.dp[k*3+2]=z;
    const o=.15+random()*.5*min(2,q.speed),side=(random()-.5)*.3;
    d.vel[k*3]=q.nx*o+(q.axis==='z'?side:0);d.vel[k*3+1]=-(.2+random()*.7)*q.speed;d.vel[k*3+2]=q.nz*o+(q.axis==='x'?side:0);
    d.life[k]=.8+random()*1.4;d.age[k]=0;
  }
  function dustStep(dt){
    const d=dust;
    for(let k=0;k<d.N;k++){
      // Spread the first spawns over their lives so the stream is steady from the start.
      if(!d.spawned){spawn(k);d.age[k]=random()*d.life[k];}
      d.age[k]+=dt;
      if(d.age[k]>=d.life[k])spawn(k);
      const i=k*3;
      d.vel[i+1]-=1.2*dt;d.vel[i]*=1-.8*dt;d.vel[i+2]*=1-.8*dt;
      d.dp[i]+=d.vel[i]*dt;d.dp[i+1]+=d.vel[i+1]*dt;d.dp[i+2]+=d.vel[i+2]*dt;
      const t=d.age[k]/d.life[k];d.da[k]=.75*min(1,t*8)*(1-t);
    }
    d.spawned=true;
    d.g.attributes.position.needsUpdate=true;d.g.attributes.alpha.needsUpdate=true;
  }

  // The HUD's one hint line, under the goal.
  const hint=scene&&$('goal')&&(()=>{
    const el=document.createElement('div');el.id='sinkHint';
    el.textContent='BLUE MARK = SINKING STONE: IT CARRIES YOU DOWN · R RESTART';
    el.style.cssText='margin-top:6px;font:600 9px Arial,sans-serif;letter-spacing:.12em;color:#9fdcff;text-shadow:0 2px 4px #000';
    $('goal').appendChild(el);return el;
  })();

  // Every step: the stone's clock, the dust, the grinding (louder while riding a panel).
  function update(dt){
    state.clock+=dt;
    if(dust)dustStep(dt);
    const p=player,y=p.y+(p.eye||1.68);
    let l=0;
    for(const q of panels)l=max(l,S.loud(S.dist(q,p.x,y,p.z),q.speed));
    if(state.cur>=0)l=max(l,.9);
    state.level=l;
  }
  // The pick's mark sits on sliding stone (show: the pick's mark is up for a wall bite at at, normal n):
  // the blue mark takes its place there.
  function mark(show,at,n,pickMark){
    const m=S.mark(panels,show,at,{x:n.x,z:n.z});
    state.kind=m.kind;state.i=m.i;
    const sinking=m.kind==='sink'||m.kind==='low';
    if(markMesh){
      markMesh.visible=sinking;
      if(sinking&&pickMark){
        pickMark.visible=false;
        markMesh.position.copy(pickMark.position);markMesh.quaternion.copy(pickMark.quaternion);markMesh.scale.copy(pickMark.scale);
        markMesh.material.uniforms.low.value=m.kind==='low'?1:0;
      }
    }
    return m.kind;
  }
  function draw(){
    if(mat)mat.uniforms.clock.value=state.clock;
    if(markMesh)markMesh.material.uniforms.clock.value=state.clock;
    if(dust&&typeof shaders!=='undefined')dust.pm.uniforms.scale.value=shaders.uniforms.pixelScale.value/.019*1.2;
    if(typeof audio!=='undefined'&&audio.sinkGrind)audio.sinkGrind(state.level);
  }
  function reset(){
    state.cur=-1;state.kind='none';state.i=-1;
    if(markMesh)markMesh.visible=false;
  }
  const sys={state,panels,bite,carry,hop,slip,mark,update,draw,reset,
    // For checks: whether the blue mark is up, and how many dust grains are drawn.
    get markShown(){return !!markMesh&&markMesh.visible;},get grains(){return dust?dust.N:0;}};
  if(pick&&pick.setSink)pick.setSink(sys);
  return sys;
}
