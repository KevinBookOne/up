'use strict';
// THE PARACHUTE: old striped cloth on your back (docs/concepts/parachute, look A). A fall of more than 3 m opens it, no key: you sink
// slowly, W A S D steers, no landing hurts. On the ground, on a wall or with Space it folds away.
// chuteRules: when it opens, how it flies, its shape at each moment, how it gives way to rock (pure, Node-tested); chuteSystem: one on a
// body (no drawing); chuteArt: cloth and cords; chuteRoom: in play, on top of any room that climbs. A level has one if its demo asks for it.
const chuteRules=(()=>{
  const {min,max,exp,sin,cos,PI}=Math;
  // FALL: so deep a fall opens it (m), from the highest you were since you last stood, hung or held on. NEAR: with less air than this
  // under your feet it stays shut (m): you are down before it is out; not if the fall is deeper than SAFE, that would hurt.
  const FALL=3,NEAR=1,SAFE=4.4;
  // OUT: it shoots out for so long, you fall on (s). SINK: down, FLY: along, at most (m/s); BRAKE, STEER: how fast you come to them (1/s).
  const OUT=.1,SINK=2.6,FLY=3.6,BRAKE=9,STEER=2.2,GRAVITY=20.5;
  // The cloth: WIDE: from its middle to its rim, RIM: the rim over your shoulders, HIGH: from there to its top (m).
  const WIDE=1.95,RIM=1.75,HIGH=1.25,TOP=RIM+HIGH;
  // SIDES: it gives way on so many, each by itself; GAP: so far it keeps off the rock (m). RINGS: where that is looked at: [over your
  // shoulders, off the middle] (m): the cords, the rim, the cloth. HALF: with less room than this on all sides together it waits.
  const SIDES=16,GAP=.13,RINGS=[[.5,.56],[.95,1.06],[1.38,1.54],[RIM,WIDE],[2.15,1.8],[2.58,1.49]],LEAST=.08,HALF=.4,TALL=.75;
  const ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);};
  // held: you stand, hang or hold on to something; fell: so deep (m); under: air under your feet (m); room(): whether there is room for it.
  const opens=(held,fell,under,room)=>!held&&fell>FALL&&(under>NEAR||fell>SAFE)&&room();
  // One step of your speed v {vx,vy,vz} under it, q s after it opened. wx, wz: the way the keys push, 0..1 long.
  function fly(v,q,wx,wz,dt){
    const k=min(1,max(0,(q-OUT)/.1)),a=1-exp(-dt*BRAKE*k),b=1-exp(-dt*STEER*k);
    v.vy+=(-SINK-v.vy)*a-GRAVITY*(1-k)*dt;v.vx+=(wx*FLY-v.vx)*b;v.vz+=(wz*FLY-v.vz)*b;
  }
  // Its shape q s after it opened: it shoots up narrow behind your head, fills with a jerk, breathes. f: s since it folds (-1: it does not): on the ground
  // (land) it tips over (tip, 0..1) and falls together behind you, else it goes in as it came out. back: how far it has gone behind you (0..1).
  function shape(q,f=-1,land=false){
    const u=q>.12?1-exp(-(q-.12)*11)*cos((q-.12)*13):0,w=(.06+.94*u)*(1+.018*sin(q*5)),h=ease(0,.14,q)*(1.3-.3*u),o=1-ease(.07,.16,q);
    if(f<0)return {wide:w,tall:h,tip:0,back:o};
    if(land){const g=ease(0,.45,f),z=1-ease(.4,GONE,f);return {wide:w*(1-.75*g)*z,tall:h*(1-.93*g)*z,tip:g,back:max(o,g)};}
    return {wide:w*(1-.88*ease(0,.2,f))*(1-ease(.2,.5,f)),tall:h*(1-ease(.1,.5,f)),tip:0,back:max(o,ease(.12,.35,f))};
  }
  // GONE: folded away after so long (s).
  const GONE=.65;
  // The pull as it fills, 0..1 (your view gives a little), and how far the view looks up by itself at it and back (0..1).
  const jerk=q=>exp(-q*4)*sin(min(PI,q*9)),nod=q=>ease(.05,.6,q)*(1-ease(1,2.1,q));
  // How far the rock lets each side out, 0..1 of what it would be, into out; returns the same of its height. F: metres to rock; e: its
  // matrix (at your shoulders, y up through its middle), without its size.
  function give(F,e,wide,tall,out){
    const at=(x,y,z)=>F(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])-GAP;
    const top=TOP*tall;let h=1;for(let y=.3;y<top;){const d=at(0,y,0);if(d<=0){h=y/top;break;}y+=max(.08,d);}
    for(let i=0;i<SIDES;i++){
      const s=sin(i/SIDES*2*PI),c=cos(i/SIDES*2*PI);let k=1;
      for(const [y,r] of RINGS){const m=r*wide;for(let x=0;x<m*k;){const d=at(s*x,y*tall*h,c*x);if(d<=0){k=x/m;break;}x+=max(.05,d);}const d=at(s*m*k,y*tall*h,c*m*k);if(d<0)k=max(0,k+d/m);}
      out[i]=max(LEAST,k);
    }
    return h;
  }
  // Whether it can open there at all (its height, as give's, and the sides).
  const fits=(h,out)=>{let s=0;for(let i=0;i<SIDES;i++)s+=out[i];return h>=TALL&&s/SIDES>=HALF;};
  return {FALL,NEAR,SAFE,OUT,SINK,FLY,BRAKE,STEER,GRAVITY,WIDE,RIM,HIGH,TOP,SIDES,GAP,RINGS,GONE,ease,opens,fly,shape,jerk,nod,give,fits};
})();

// ---------- one on a body (no drawing; runs in Node) ----------
// o: {F: metres to rock (caveField), or none: it never gives way; space: the level's collision; held(): you hang, hold on, are in the
// bubble ..; keys(): the held keys; on(event, v): 'open', 'fold' (v: 'land', 'wall', 'space'), 'creak' (v: how hard)}.
// game.js calls fly(dt) from its movement step while it is open, as the glider's (glider.js); update(dt) comes after each step.
function chuteSystem(p,o){
  const R=chuteRules,{sin,cos,min,max,abs,hypot,exp}=Math,emit=(e,v)=>{if(o.on)o.on(e,v);};
  // t: s since it opened, f: since it folds (-1: it does not), how: why it folded; top: the highest you were. lean: how it tips off the
  // upright (x, z; rad), swing: how fast; calm: where it would hang still; push: the rock pushes it off; nod: what the view was turned up.
  const S={open:false,t:0,f:R.GONE,how:'',top:p.y,lean:[0,0],swing:[0,0],calm:[0,0],push:[0,0],turn:0,nod:0,up:0,opens:0,state:{roll:0}},at=[p.x,p.y,p.z],e=new Float64Array(16),sides=new Float32Array(R.SIDES).fill(1);
  e[0]=e[5]=e[10]=e[15]=1;
  const shoulders=()=>p.y+(p.eye||1.68)-.18;
  function room(){
    if(!o.F)return true;
    e[12]=p.x;e[13]=shoulders();e[14]=p.z;return R.fits(R.give(o.F,e,1,1,sides),sides);
  }
  function open(){
    const v=hypot(p.vx,p.vz),x=v>.5?p.vx/v:-sin(p.yaw),z=v>.5?p.vz/v:-cos(p.yaw);
    // It stays behind as you fly on: from that it sways.
    Object.assign(S,{open:true,t:0,f:-1,how:'',lean:[0,0],swing:[-.5*x,-.5*z],calm:[0,0],push:[0,0],turn:p.yaw,nod:0,up:max(0,min(.55,.36-p.pitch))});S.opens++;
    p.fling=p.ropeFling=p.skid=p.sliding=p.swung/* SWING */=false;p.boost=0;emit('open',1);
  }
  function fold(how){
    if(!S.open)return;
    S.open=false;S.f=0;S.how=how;S.top=p.y;S.nod=0;if(how==='space')p.fling=true;// (Your speed carries on.)
    emit('fold',how);
  }
  // Gone at once, with nothing left of it (a restart, another place).
  function reset(){Object.assign(S,{open:false,t:0,f:R.GONE,how:'',top:p.y,lean:[0,0],swing:[0,0],calm:[0,0],push:[0,0],nod:0});}
  function fly(dt){
    const k=(o.keys&&o.keys())||new Set(),f=+k.has('KeyW')-k.has('KeyS'),r=+k.has('KeyD')-k.has('KeyA'),n=max(1,hypot(f,r)),s=sin(p.yaw),c=cos(p.yaw);
    R.fly(p,S.t,(r*c-f*s)/n,(-f*c-r*s)/n,dt);
  }
  // How it hangs: drawn along where you fly, never quite still, off the rock; a weight on a string.
  function sway(dt){
    const W=2.7,CALM=1.5,q=S.t,a=.035*(1-exp(-q)),x=sin(p.yaw),z=cos(p.yaw),l=a*sin(q*1.9+.4),m=.5*a*sin(q*1.3+2);
    for(const [i,v,d] of [[0,p.vx,l*z-m*x],[1,p.vz,-l*x-m*z]]){
      S.calm[i]+=(.045*v+S.push[i]-S.calm[i])*(1-exp(-dt*3));const was=S.swing[i];
      S.swing[i]+=(W*W*(S.calm[i]+d-S.lean[i])-CALM*was)*dt;S.lean[i]+=S.swing[i]*dt;
      // A cord creaks each time it turns back.
      if(was*S.swing[i]<0&&S.t>.5)emit('creak',min(1,abs(S.calm[i]+d-S.lean[i])*14));
    }
    let to=p.yaw-S.turn;to-=2*Math.PI*Math.round(to/(2*Math.PI));S.turn+=to*(1-exp(-dt*2.5));
  }
  function update(dt){
    if(hypot(p.x-at[0],p.y-at[1],p.z-at[2])>1.5)reset();
    at[0]=p.x;at[1]=p.y;at[2]=p.z;const held=!!(p.ground||p.sliding||o.held&&o.held());
    if(S.open){
      if(held)return fold(p.ground?'land':'wall');
      S.t+=dt;sway(dt);
      // The view looks up at it, and back down again: what you do with the mouse meanwhile stays.
      const n=S.up*R.nod(S.t);p.pitch=max(-1.54,min(1.54,p.pitch+n-S.nod));S.nod=n;
      return;
    }
    if(S.f<R.GONE){S.f+=dt;S.t+=dt;}
    if(held){S.top=p.y;return;}
    S.top=max(S.top,p.y);const fell=S.top-p.y;
    if(fell>R.FALL&&R.opens(false,fell,o.space?p.y-o.space.floorAt(p.x,p.z,p.y,0):Infinity,room))open();
  }
  return {S,at,state:S.state,sides,fly,wall(){},fold,reset,update,shoulders,get open(){return S.open;},get seen(){return S.open||S.f<R.GONE;}};
}

// ---------- the cloth and the cords (browser only) ----------
// Made once, then only moved by uniforms. look: the level's stone look (stoneScene), F: metres to rock or none. view(camera, dt): each
// frame, before the hands: sways your view a little too.
function chuteArt(scene,p,chute,look,F){
  const R=chuteRules,V=THREE.Vector3,{sin,cos,min,max,exp,PI}=Math,S=chute.S,N=14,ROWS=7;
  let seed=11;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),tone=(c,k)=>{const b=1-k/2+rnd()*k;return c.map(v=>v*b);},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  // pos: where it is when open, from your shoulders; tint; how: how coarse its grain is, light that comes through; rod: a cord's
  // thickness here, and 0 at your shoulder, 1 at the rim (cloth: -1).
  const pos=[],tint=[],how=[],rod=[];
  const tri=(q,c,h,r)=>q.forEach((a,i)=>{pos.push(a.x,a.y,a.z);tint.push(...c);how.push(...h);rod.push(...r?r[i]:[0,0,0,-1]);}),quad=(q,c,h,r)=>{tri([q[0],q[1],q[2]],c,h,r&&[r[0],r[1],r[2]]);tri([q[0],q[2],q[3]],c,h,r&&[r[0],r[2],r[3]]);};
  // f: on a seam, g: between two, a little further out. j: 0 the hole at the top .. ROWS the rim.
  const on=(i,j,k,up)=>{const a=i/N*2*PI,u=j/ROWS,r=R.WIDE*sin(.12+u*1.5)*k;return new V(r*sin(a),R.RIM+R.HIGH*cos(.12+u*1.45)+up,-r*cos(a));},f=(i,j)=>on(i+.5,j,1,0),g=(i,j)=>on(i,j,1.045,.05);
  for(let i=0;i<N;i++){const col=i%2?[.86,.42,.17]:[.9,.82,.62];for(let j=0;j<ROWS;j++){const c=tone(j===ROWS-1?mix(col,[.45,.28,.16],.45):col,.1);quad([f(i-1,j),g(i,j),g(i,j+1),f(i-1,j+1)],c,[.18,.35]);quad([g(i,j),f(i,j),f(i,j+1),g(i,j+1)],c.map(v=>v*.93),[.18,.35]);}}
  for(const [i,j,c] of [[2,3,[.35,.45,.4]],[7,4,[.55,.3,.24]],[11,2,[.42,.5,.3]]]){const q=[f(i-1,j),g(i,j),g(i,j+1),f(i-1,j+1)],m=q.reduce((s,z)=>s.add(z),new V()).multiplyScalar(.25);for(const up of [-.015,.02])quad(q.map(z=>z.clone().lerp(m,.22).add(new V(0,up,0))),c,[.5,.2]);}
  for(let i=0;i<N;i++){
    const b=f(i,ROWS),a=new V(b.x<0?-.2:.2,0,-.02),d=b.clone().sub(a).normalize(),x=d.clone().cross(new V(0,1,0)).normalize(),y=d.clone().cross(x),c=tone([.74,.62,.42],.3);
    const o=(k,r,z)=>{const w=x.clone().multiplyScalar(r*cos(k/4*2*PI)).addScaledVector(y,r*sin(k/4*2*PI));return [w.x,w.y,w.z,z];};
    for(let k=0;k<4;k++)quad([b,b,b,b],c,[.3,0],[o(k,.0044,0),o(k+1,.0044,0),o(k+1,.011,1),o(k,.011,1)]);
  }
  const geo=new THREE.BufferGeometry();for(const [k,a,n] of [['position',pos,3],['tint',tint,3],['how',how,2],['rod',rod,4]])geo.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
  // M: where it hangs; size: how wide, how high; sides: how far each side is let out; sh: your shoulders, left and right.
  const M=new THREE.Matrix4(),sides=new Float32Array(R.SIDES).fill(1),size=new THREE.Vector2(1,1),sh=[new V(),new V()];
  const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:Object.assign({},look.U,{M:{value:M},size:{value:size},sides:{value:sides},sh:{value:sh}}),side:THREE.DoubleSide,
    vertexShader:`uniform mat4 M;uniform vec2 size;uniform float t,sides[${R.SIDES}];uniform vec3 sh[2];attribute vec3 tint;attribute vec2 how;attribute vec4 rod;varying vec3 p,c,q;varying vec2 h;
      void main(){
        q=position;c=tint;h=how;
        float a=mod(atan(q.x,q.z)/6.2831853*${R.SIDES}.+${R.SIDES}.,${R.SIDES}.),i=floor(a),k=a-i,low=clamp((${R.TOP.toFixed(2)}-q.y)/${R.HIGH.toFixed(2)},0.,1.);
        k=mix(sides[int(i)],sides[int(mod(i+1.,${R.SIDES}.))],k*k*(3.-2.*k));
        // Its rim flutters a little.
        vec3 z=vec3(q.x*k,q.y,q.z*k)*size.xyx;z.y+=.022*low*low*sin(t*9.+a*2.4)*size.x;
        p=(M*vec4(z,1.)).xyz;if(rod.w>=0.)p=mix(sh[q.x<0.?0:1],p,rod.w)+mat3(M)*rod.xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:look.common+look.lightsGLSL+`varying vec3 p,c,q;varying vec2 h;
      void main(){
        vec3 E=normalize(cameraPosition-p),N=normalize(cross(dFdx(p),dFdy(p)));if(dot(N,E)<0.)N=-N;
        vec3 a=c*(1.-h.x*.5+h.x*fract(sin(dot(floor(q*30.),vec3(12.9,78.2,37.7)))*43758.5));
        vec3 l=mix(vec3(.34,.33,.31),vec3(.68,.67,.62),N.y*.5+.5)+lamps(p,N)*1.15;if(h.y>0.)l=mix(l,vec3(1.)+lamps(p,-N)*.6,h.y);
        gl_FragColor=vec4(haze(a*min(l,vec3(1.03)),p),1.);
      }`}));
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  const up=new V(0,1,0),Q=new THREE.Quaternion(),B=new THREE.Quaternion(),way=new V(),at=new V(),one=new V(1,1,1),want=new Float32Array(R.SIDES);let tall=1,was=false;
  function view(camera,dt){
    mesh.visible=chute.seen;if(!mesh.visible){was=false;return;}
    // Your view: the pull as it fills, a little of its sway. (What stays, as it is drawn along, does not count.)
    const s=sin(p.yaw),c=cos(p.yaw),x=S.lean[0]-S.calm[0],z=S.lean[1]-S.calm[1],k=S.open?1:max(0,1-S.f*5);
    camera.position.y+=.1*R.jerk(S.t)*k;camera.rotation.x+=max(-.05,min(.05,(x*s+z*c)*.3))*k;camera.rotation.z-=max(-.045,min(.045,(x*c-z*s)*.4))*k;
    const q=R.shape(S.t,S.f,S.how==='land'),g=q.back,l=Math.hypot(...S.lean);
    // Where it hangs: at your shoulders; as it folds, behind and under them, out of your view.
    const y=chute.shoulders()+.1*R.jerk(S.t)*k;at.set(p.x+s*.5*g,y-.4*g,p.z+c*.5*g);
    Q.setFromAxisAngle(up,S.turn);if(q.tip)Q.multiply(B.setFromAxisAngle(way.set(1,0,0),1.1*q.tip));if(l>1e-4)Q.premultiply(B.setFromAxisAngle(way.set(S.lean[1]/l,0,-S.lean[0]/l),l));
    M.compose(at,Q,one);
    // Rock beside it or over it: that side gives way at once, comes back slowly, and all of it leans off.
    let h=1;want.fill(1);if(F&&S.open)h=R.give(F,M.elements,q.wide,q.tall,want);
    tall=was?tall+(h-tall)*(1-exp(-dt*(h<tall?90:3))):h;let px=0,pz=0;
    for(let i=0;i<R.SIDES;i++){const a=S.turn+i/R.SIDES*2*PI;sides[i]=was?sides[i]+(want[i]-sides[i])*(1-exp(-dt*(want[i]<sides[i]?90:3))):want[i];px-=(1-want[i])*sin(a);pz-=(1-want[i])*cos(a);}
    S.push[0]=px/R.SIDES*.9;S.push[1]=pz/R.SIDES*.9;was=true;
    size.set(q.wide,q.tall*tall);for(const i of [0,1])sh[i].set(at.x+(i?.2:-.2)*c-.02*s,at.y,at.z-(i?.2:-.2)*s-.02*c);
  }
  return {mesh,view,sides,size,M,get tall(){return tall;}};
}

// ---------- in play (game.js: chute, key, update, view) ----------
// On top of any room that climbs (climbRoom, ropeStickRoom ..). level: also needs look (its stone look), space; F: its rock.
function chuteRoom(scene,p,fight,level,room){
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);},{min,hypot}=Math,the=()=>typeof game!=='undefined'?game:null;
  // On a wall, a ledge's edge, a rope, in the bubble, dead: it stays shut.
  // (NO PARACHUTES any more, the owner's wish of 28 December: it opens only in its own old room, chute-room.js: level.chute.)
  function held(){
    if(!level.chute)return true;const g=the(),b=g&&g.crystal&&g.crystal.hold;
    return !!(p.borne/* the little flight as he goes down: carry.js */||p.swung&&p.y>p.swung.y-6/* SWING: thrown off a rope you fly on: it opens only when you have fallen clearly below where you let go */||room.climb&&room.climb.active||room.sticks&&room.sticks.swinging||p.onBubble||p.hooked||b&&b.active||g&&(g.pick&&g.pick.hanging||g.rope&&g.rope.holding)||level.health&&level.health.dead);
  }
  const chute=chuteSystem(p,{F:level.F,space:level.space,held,keys:()=>the()&&the().keys,on(e,v){say('chute',e,e==='creak'?v:1);}}),art=level.look&&level.chute?chuteArt(scene,p,chute,level.look,level.F):null;
  function key(code){
    if(!room.frozen){
      if(code==='Space'&&chute.open){chute.fold('space');return 'eat';}
      if(code==='Minus'||code==='KeyT'||code==='BracketLeft'||code==='BracketRight')chute.reset();
    }
    return room.key(code);
  }
  if(level.chute&&typeof chuteSound!=='undefined'&&typeof audio!=='undefined')chuteSound.ready();
  let then=performance.now();
  return Object.assign(Object.create(room),{chute,chuteArt:art,key,
    update(dt){chute.update(dt);room.update(dt);},halt(){room.halt();say('chuteAir',0);},
    view(camera){
      const now=performance.now(),dt=min(.1,(now-then)/1000);then=now;if(art)art.view(camera,dt);room.view(camera);
      say('chuteAir',chute.open?min(1,chute.S.t/.6)*(.7+.3*min(1,hypot(p.vx,p.vz)/chuteRules.FLY)):0);
    }});
}
