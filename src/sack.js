'use strict';
// The counterweight sack. Heavy stone-filled sacks lie on a few pegs; walking over one
// picks it up. With the rope in hand (ready, a rope and a sack in stock) E ties a sack onto the loop; E
// again unties it. A tied loop is whirled and thrown like the plain rope but heavier: a slower whirl, at
// most 12 m of rope and a steeper arc. When it catches, the sack comes to rest on top of the peg's end and
// the rope hangs down to the player (one rope and one sack used); a miss reels back with the sack still
// tied. Holding that rope, E tips the sack off the side of the peg: the rope runs over the peg like a
// pulley, the sack (much heavier than the body) falls and hauls the player up toward the peg fast. At the
// peg the rope goes slack and the player flies on up, about TOSS above it. The rope stays on the peg with
// the sack hanging at its low end, an ordinary rope from then on.
// sackRules: the constants and pure decisions; the throw, the catch and the ride act on the rope's own
// state and live in rope.js (its "counterweight sack" section), which uses these rules.
const sackRules = (() => {
  const R=ropeRules,{min,max,abs,hypot,sqrt}=Math,GRAVITY=R.GRAVITY;
  const clamp01=x=>min(1,max(0,x));
  // START: sacks in stock at the start; TIE: tying one on or off (s).
  const START=0,TIE=.5;
  // The weighted throw: CHARGE_W: whirl to full charge (s, slower than the plain loop's 1 s); MAX_W: rope
  // paid out at full charge (m); SPEED_K_W: launch speed over sqrt(g*range), lower than the plain loop's
  // 1.4, so the arc is steeper (full range only up to about 25 deg up). THROW: the profile ropeRules takes.
  const CHARGE_W=1.2,MAX_W=12,SPEED_K_W=1.2,THROW={MAX:MAX_W,SPEED_K:SPEED_K_W};
  // The haul, a rope over the peg as a pulley: RATIO: the sack's mass over the body's; FRIC: the rope's
  // friction running over the wood (m/s², per unit of the body's mass and the sack's together); A0: the
  // drive from rest on a straight-down rope, g(M-m)/(M+m) less FRIC; V_T: the speed the drive dies away
  // toward (the wood's drag rises steeply with speed, as A0*(u/V_T)^4), so a long haul peaks near HAUL
  // (m/s). TOSS: how high the body flies on after the rope goes slack at the peg (m); EXIT: the speed
  // that gives; BRAKE: over the last metre or so the haul is braked at up to this (m/s²) so it leaves at
  // EXIT however long the rope; R_END: the hands this far from the pulley: the player is at the peg.
  // SWAY: the swing across the rope is held under SWAY rad/s about the pulley (it dies away near the peg).
  const RATIO=8,FRIC=.5,V_T=14.5,HAUL=14,TOSS=3,BRAKE=30,R_END=.3,SWAY=2.5;
  const A0=GRAVITY*(RATIO-1)/(RATIO+1)-FRIC,EXIT=sqrt(2*GRAVITY*TOSS);
  // The sack on a peg: OUT: the pulley (where the rope leaves the peg for the hands) this far past the
  // peg's end, so a body hanging under it clears the end (body radius 0.35); SIDE: the sack's line beside
  // the peg (m from its middle); IN: the sack's line this far in from the end (m); TIP: the sack slides
  // off the top over its first TIP metres of fall; SACK_H: the sack's height (m); KNOT: the rope's free
  // end jams at the peg this close to it (m).
  const OUT=.45,SIDE=.47,IN=.25,TIP=.4,SACK_H=.5,KNOT=.3;

  // ---------- stock and tying ----------
  // s: {stock, tied: a sack is on the loop, busy: tying time left (s), act: 'tie' | 'untie' | ''}.
  const fresh=()=>({stock:START,tied:false,busy:0,act:''});
  const pickup=s=>{s.stock++;return s;};
  // What E does: i = {inHand: the rope in hand, swap: an item change under way, mode: the rope's mode,
  // ropes, sacks: in stock, tied, busy: tying, armed: holding a rope whose sack sits armed on its peg}.
  // 'drop' (tip the sack: the ride), 'tie', 'untie' or null.
  function action(i){
    if(!i.inHand||i.swap||i.busy)return null;
    if(i.mode==='hold')return i.armed?'drop':null;
    if(i.mode!=='ready')return null;
    if(i.tied)return 'untie';
    return i.ropes>0&&i.sacks>0?'tie':null;
  }
  // Starts tying a sack on (act 'tie', one leaves the stock at the end) or off. False if it cannot.
  function begin(s,act){
    if(s.busy>0)return false;
    if(act==='tie'&&(s.tied||s.stock<=0))return false;
    if(act==='untie'&&!s.tied)return false;
    s.act=act;s.busy=TIE;return true;
  }
  // One step of tying; returns the act on the step it finishes, else null.
  function tick(s,dt){
    if(s.busy<=0)return null;
    s.busy-=dt;
    if(s.busy>1e-9)return null;
    s.busy=0;const a=s.act;s.act='';
    if(a==='tie'){s.stock--;s.tied=true;}else if(a==='untie'){s.stock++;s.tied=false;}
    return a;
  }
  // A weighted throw caught a peg: one rope from the rope stock rs and the tied sack are used. False if
  // there was none of either.
  function caught(rs,ss){if(!ss.tied||rs.stock<=0)return false;R.use(rs);ss.tied=false;return true;}
  // A weighted throw missed: nothing is used, the sack stays tied.
  function missed(){return false;}

  // ---------- the weighted throw ----------
  const charge=held=>R.charge(held,CHARGE_W);
  const range=c=>R.range(c,THROW);
  const speed=c=>R.speed(c,THROW);

  // ---------- the haul ----------
  // The two sides of the rope moving together after a jerk (inelastic, through the pulley): the sack at
  // u (m/s down), the hands at w (m/s in toward the pulley); both then move at the result.
  const couple=(u,w)=>(RATIO*u+w)/(RATIO+1);
  const drag=u=>u>0?A0*(u/V_T)**4:0;
  // The most the haul may run with the hands len from the pulley: EXIT at R_END, braked at BRAKE before.
  const exitCap=len=>sqrt(EXIT*EXIT+2*BRAKE*max(0,len-R_END));
  // One step of the ride. b: the hands {x,y,z,vx,vy,vz}; P: the pulley; k: {len: the rope from the pulley
  // to the hands (m), s: the sack's side (m, grows as it falls), u: the rope's speed over the peg (m/s,
  // toward the sack)}. Both bodies first move freely under gravity; then, if the rope to the hands is taut,
  // the rope joins them (couple) — this gives the Atwood drive g(M-m)/(M+m) on a straight rope, less when
  // the rope slants or the body swings (the swing's pull on the rope) — and the friction, the wood's drag
  // and the brake near the peg take speed off both. The across-rope speed is kept, under SWAY times the
  // length. A slack rope lets the sack fall alone (friction only). Then the rope runs (len - s is
  // constant), the hands move and are held within len of the pulley. Returns {taut, top: the hands have
  // reached the peg (len at R_END)}.
  function rideStep(b,P,k,dt){
    b.vy-=GRAVITY*dt;
    let u=k.u+GRAVITY*dt;
    let dx=b.x-P.x,dy=b.y-P.y,dz=b.z-P.z,d=hypot(dx,dy,dz);
    const taut=d>=k.len-1e-6&&d>1e-9;
    if(taut){
      const nx=dx/d,ny=dy/d,nz=dz/d,vr=b.vx*nx+b.vy*ny+b.vz*nz;
      let c=couple(u,-vr);
      c=c>0?max(0,c-(FRIC+drag(c))*dt):min(0,c+FRIC*dt);
      c=min(c,exitCap(k.len));
      // The swing across the rope: taking in rope does not speed up its turning about the pulley (the
      // across speed shrinks with the length), and it never turns faster than SWAY.
      const q=max(0,1-max(0,c)*dt/k.len)**2;
      let ax=(b.vx-vr*nx)*q,ay=(b.vy-vr*ny)*q,az=(b.vz-vr*nz)*q;
      const al=hypot(ax,ay,az),cap=SWAY*k.len;
      if(al>cap){const f=cap/al;ax*=f;ay*=f;az*=f;}
      b.vx=ax-c*nx;b.vy=ay-c*ny;b.vz=az-c*nz;u=c;
    }else u=max(0,u-(FRIC+drag(u))*dt);
    // The rope runs: the hands' side shortens as much as the sack's lengthens.
    let ds=u*dt;
    if(k.len-ds<R_END)ds=k.len-R_END;
    if(k.s+ds<0)ds=-k.s;
    k.len-=ds;k.s+=ds;k.u=ds===u*dt?u:ds/dt;
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
    dx=b.x-P.x;dy=b.y-P.y;dz=b.z-P.z;d=hypot(dx,dy,dz);
    const top=k.len<=R_END+1e-9;
    // Held within the rope's length; arriving at the peg, the hands stop where the rope does.
    if((d>k.len||top&&taut)&&d>1e-9){const f=k.len/d;b.x=P.x+dx*f;b.y=P.y+dy*f;b.z=P.z+dz*f;}
    return {taut,top};
  }
  // The sack falling with nobody on the rope (let go mid-ride): its side lengthens under gravity less the
  // friction and drag, until the hands' side is down to KNOT (the free end jams at the peg). k as rideStep,
  // with len the hands' side. Returns true when the end jams.
  function runStep(k,dt){
    k.u=max(0,k.u+(GRAVITY-FRIC-drag(k.u))*dt);
    let ds=k.u*dt;
    if(k.len-ds<=KNOT){ds=max(0,k.len-KNOT);k.len=KNOT;k.s+=ds;k.u=0;return true;}
    k.len-=ds;k.s+=ds;return false;
  }
  // Why the ride ends this step, in this order: the peg snapped, rock blocked the body (or the rope), the
  // hands reached the peg, the sack landed on something; else null.
  const rideEnd=i=>i.snapped?'snap':i.blocked?'blocked':i.top?'top':i.landed?'landed':null;
  // The sack's bottom at y has landed on a floor at f.
  const landed=(y,f)=>y<=f+.05;
  // E can drop the sack only with the hands at least DROP_BELOW (m) under the pulley: level with it or
  // above (standing on the peg's top or a ledge beside it) the sack would only drag the body down to it.
  const DROP_BELOW=1;
  const canDrop=(handsY,pulleyY)=>handsY<=pulleyY-DROP_BELOW+1e-9;

  // ---------- where things are on a peg ----------
  // For peg g (pegs.js: end, n, y1, x0..z1) with the sack going off side (+1 or -1, across the peg): P the
  // pulley (OUT past the end, at the top), E the end's top edge where the drawn rope leaves the peg,
  // S the top edge on the sack's side, line {x,z} the sack's line beside the peg, rest the sack's centre
  // sitting on the peg's end, top the pulley's height.
  function frame(g,side){
    const n=g.n,tx=-n.z*side,tz=n.x*side,y=g.y1;
    return {P:{x:g.end.x+n.x*OUT,y,z:g.end.z+n.z*OUT},E:{x:g.end.x+n.x*.03,y:y+.02,z:g.end.z+n.z*.03},
      S:{x:g.end.x-n.x*IN+tx*.27,y:y+.02,z:g.end.z-n.z*IN+tz*.27},line:{x:g.end.x-n.x*IN+tx*SIDE,z:g.end.z-n.z*IN+tz*SIDE},
      rest:{x:g.end.x-n.x*IN,y:y+SACK_H*.45,z:g.end.z-n.z*IN},side,tx,tz};
  }
  // The side the sack goes off: away from the body at p, across the peg (+1 if p is on the -1 side).
  function side(g,p){const off=(p.x-g.end.x)*-g.n.z+(p.z-g.end.z)*g.n.x;return off>0?-1:1;}
  // The sack's centre with s metres of rope on its side: sliding off the top over TIP, then hanging down
  // its line (its top SACK_H/2 under the rope's end at the edge).
  function sackAt(f,s){
    const k=clamp01(s/TIP),hang={x:f.line.x,y:f.S.y-max(0,s)-SACK_H*.5,z:f.line.z};
    if(k>=1)return hang;
    const e=k*k*(3-2*k);
    return {x:f.rest.x+(hang.x-f.rest.x)*e,y:f.rest.y+(max(hang.y,f.rest.y-.3)-f.rest.y)*e,z:f.rest.z+(hang.z-f.rest.z)*e};
  }
  return {START,TIE,CHARGE_W,MAX_W,SPEED_K_W,THROW,GRAVITY,RATIO,FRIC,V_T,HAUL,TOSS,BRAKE,R_END,SWAY,A0,EXIT,
    OUT,SIDE,IN,TIP,SACK_H,KNOT,DROP_BELOW,
    fresh,pickup,action,begin,tick,caught,missed,charge,range,speed,couple,drag,exitCap,rideStep,runStep,rideEnd,landed,canDrop,
    frame,side,sackAt};
})();

// The sacks in the game: the stock, the pickups lying on the pegs, tying on and off, the E key, the HUD
// and every sack's mesh (lying there, on the loop in flight, on the pegs, falling). The rope system does
// the throw, the catch and the ride (rope.js, "the counterweight sack") and keeps each caught sack's state
// on its rope (r.sack). scene may be null (then nothing is drawn). game.js calls key() on E, update(dt)
// every step after the rope's, draw() before each frame and reset(). state: the rules' state, plus spots
// (pickups still lying there) and stats. motion: the tying gesture for the first-person loop.
function sackSystem(scene,player,fight,rope){
  const S=sackRules,R=ropeRules,{sin,cos,min,max,abs,atan2,PI}=Math;
  const fresh=()=>Object.assign(S.fresh(),{spots:world.sacks.map(()=>true),stats:{pickups:0,ties:0,unties:0,drops:0,dry:0,cancels:0}});
  const state=fresh();
  const motion={tied:false,act:'',k:0};
  const $=id=>typeof document!=='undefined'?document.getElementById(id):null;
  let clock=0,hudKey='';
  const inputs=()=>{const rs=rope.state;return {inHand:fight.state.weapon==='rope',swap:!!fight.state.swap,mode:rs.mode,ropes:rs.stock,
    sacks:state.stock,tied:state.tied,busy:state.busy>0,armed:!!(rs.mode==='hold'&&rs.hold&&rs.hold.sack&&rs.hold.sack.phase==='armed')};};
  // E: drop the sack (holding an armed rope), tie one on, untie it; nothing otherwise. Returns what it did.
  function key(){
    const a=S.action(inputs());
    if(a==='drop'){if(rope.dropSack()){state.stats.drops++;return a;}}
    else if(a&&S.begin(state,a)){state.stats[a==='tie'?'ties':'unties']++;audio.sackTie&&audio.sackTie(a==='untie');return a;}
    state.stats.dry++;return null;
  }
  function update(dt){
    clock+=dt;
    const p=player;
    // Tying needs the rope in hand and ready the whole time; anything else stops it (nothing changes).
    if(state.busy>0){const i=inputs();if(!i.inHand||i.swap||i.mode!=='ready'){state.busy=0;state.act='';state.stats.cancels++;}}
    if(S.tick(state,dt))audio.sackKnot&&audio.sackKnot();
    for(let i=0;i<state.spots.length;i++)if(state.spots[i]&&R.reach(p,world.sacks[i])){
      state.spots[i]=false;S.pickup(state);state.stats.pickups++;
      if(art)art.spots[i].visible=false;
      audio.sackPickup&&audio.sackPickup();
    }
    motion.tied=state.tied;motion.act=state.act;motion.k=state.busy>0?min(1,1-state.busy/S.TIE):0;
    hud();
  }
  function hud(){
    const box=$('sackRow');if(!box)return;
    const key=state.stock+'|'+state.tied+'|'+state.act;
    if(key===hudKey)return;hudKey=key;
    $('sackCount').textContent='× '+state.stock;
    box.classList.toggle('empty',state.stock<=0&&!state.tied);
    box.classList.toggle('tied',state.tied);
    $('sackTied').textContent=state.tied?'TIED ON':state.act==='tie'?'TYING…':state.act==='untie'?'UNTYING…':'';
  }

  // ---------- meshes ----------
  // A lumpy sack of stones: a squashed ball pressed out by the stones inside, a flat bottom, gathered into
  // a neck tied with rope and a tuft above; coarse burlap with two patches stitched on. Pickups shimmer
  // faintly, as the coils do. About 0.47 m tall, its centre at the origin.
  const look=scene&&world.look;
  const art=scene&&(()=>{
    const geo=(()=>{
      const body=new THREE.SphereGeometry(.2,14,10),pos=body.attributes.position;
      for(let i=0;i<pos.count;i++){
        let x=pos.getX(i),y=pos.getY(i)*1.15,z=pos.getZ(i);
        const a=atan2(z,x),lump=.02*sin(a*3+y*9)+.015*sin(a*5-y*13+1.3)+.01*cos(a*7+y*5);
        let k=1+lump/.2;
        if(y<-.13){y=-.13-(y+.13)*.35;k*=1.06;}
        if(y>.08){const t=min(1,(y-.08)/.15);k*=1-.62*t*t;}
        pos.setXYZ(i,x*k,y-.07,z*k);
      }
      body.computeVertexNormals();
      const band=new THREE.TorusGeometry(.055,.018,5,10).rotateX(PI/2).translate(0,.12,0);
      const tuft=new THREE.ConeGeometry(.06,.09,7,1,true).rotateX(PI).translate(0,.2,0);
      const p=[],n=[],idx=[];
      for(const g of [body,band,tuft]){
        const base=p.length/3;p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);
        for(const i of g.index.array)idx.push(base+i);
      }
      const out=new THREE.BufferGeometry();
      out.setAttribute('position',new THREE.Float32BufferAttribute(p,3));out.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
      out.setIndex(idx);return out;
    })();
    const mat=glint=>new THREE.ShaderMaterial({uniforms:look.U,side:THREE.DoubleSide,
      vertexShader:`varying vec3 p,nrm,lp;void main(){lp=position;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;nrm=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:look.common+look.lightsGLSL+`
        varying vec3 p,nrm,lp;
        void main(){
          vec3 N=normalize(nrm);
          float ang=atan(lp.z,lp.x);
          vec2 q=vec2(ang*.2,lp.y);
          vec2 c=q*38.;
          float weave=mod(floor(c.x)+floor(c.y),2.);
          vec3 col=mix(vec3(.5,.39,.23),vec3(.4,.3,.17),weave);
          col*=.9+.2*fract(sin(dot(floor(c*.25),vec2(12.9,78.2)))*43758.5);
          // two patches with dashed stitches round them
          vec2 d1=abs(q-vec2(.1,-.04)),d2=abs(q-vec2(-.38,.0));
          float p1=step(d1.x,.075)*step(d1.y,.06),p2=step(d2.x,.06)*step(d2.y,.05);
          col=mix(col,vec3(.31,.35,.27)*(.9+.1*weave),p1);
          col=mix(col,vec3(.5,.26,.16)*(.9+.1*weave),p2);
          float e1=p1*step(.062,max(d1.x-.013,d1.y)),e2=p2*step(.039,max(d2.x-.011,d2.y));
          float dash=step(.5,fract((q.x+q.y)*60.));
          col=mix(col,vec3(.82,.76,.6),max(e1,e2)*dash);
          // the tie and the neck: rope colour
          if(lp.y>.095&&lp.y<.145)col=mix(vec3(.5,.38,.21),vec3(.3,.21,.11),step(.5,fract(ang*3.)));
          col*=.75+.25*smoothstep(-.25,.0,lp.y);
          vec3 amb=mix(vec3(.22,.24,.2),vec3(.5,.54,.45),N.y*.5+.5);
          vec3 o=col*(amb+lamps(p,N))+vec3(.45,.36,.18)*${glint?'(.1+.08*sin(t*3.+p.x*2.))':'0.'};
          gl_FragColor=vec4(haze(o,p),1.);
        }`});
    const lying=mat(true),used=mat(false);
    const spots=world.sacks.map((c,i)=>{
      const m=new THREE.Mesh(geo,lying);m.position.set(c.x,c.y+.235,c.z);m.rotation.y=c.x*2.3+c.z+i;
      scene.add(m);return m;
    });
    const pool=[];
    const get=i=>{while(pool.length<=i){const m=new THREE.Mesh(geo,used);m.visible=false;scene.add(m);pool.push(m);}return pool[i];};
    return {spots,get,pool,geo,lying};
  })();
  function draw(){
    if(!art)return;
    const rs=rope.state;let n=0;
    for(const r of rs.ropes){
      if(!r.sack)continue;
      const k=r.sack,m=art.get(n++);
      m.visible=true;m.position.set(k.pos.x,k.pos.y,k.pos.z);
      const tilt=k.phase==='ride'||k.phase==='run'?.25*sin(k.spin*3):k.phase==='lost'?k.spin:0;
      m.rotation.set(tilt*.6,r.phase+k.spin,tilt);
    }
    const lp=rs.loop;
    if(lp&&lp.weighted&&(rs.mode==='fly'||rs.mode==='reel')){
      const m=art.get(n++);m.visible=true;m.position.set(lp.at.x,lp.at.y-.22,lp.at.z);m.rotation.set(.3*sin(clock*9),clock*6,.3*cos(clock*9));
    }
    for(let i=n;i<art.pool.length;i++)art.pool[i].visible=false;
  }
  function reset(){
    Object.assign(state,fresh());
    Object.assign(motion,{tied:false,act:'',k:0});
    if(art){art.spots.forEach(m=>m.visible=true);art.pool.forEach(m=>m.visible=false);}
    hudKey='';hud();
  }
  // A sack found in a bottle or on a skeleton (loot.js) and walked over: one more in stock.
  function collect(){S.pickup(state);state.stats.pickups++;audio.sackPickup&&audio.sackPickup();hud();}
  // The lying sack's mesh, for the ones loot.js drops: its centre is 0.235 m above where it lies.
  const dropLook=art?{geo:art.geo,mat:art.lying,dy:.235}:null;
  const sys={state,motion,key,update,draw,reset,collect,look:dropLook};
  rope.setSack(sys);
  return sys;
}
