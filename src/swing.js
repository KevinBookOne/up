'use strict';
// ON THE ROPE WHILE HE MOVES (the stone giant: giant-room.js, full-room.js). The rope stick's rope (rope-stick.js) hangs from his rock and goes with him: you are a
// weight on it, and all is told in his frame, as in carry.js: the rock stands still, on you acts the opposite of his acceleration, and the wind of his way.
// swingRules: that pendulum (pure, Node-tested); swingLook: what is seen of it (browser only). The other levels keep the plain rope (ropeRules.swing).
const swingRules=(()=>{
  const {min,max,hypot,exp,sqrt,ceil,acos,PI}=Math,G=20.5,clamp=x=>max(0,min(1,x));
  // STEP: the longest step of the pendulum (s). DRAG: the still air (1/s): so a swing dies out slowly; FAST: over this speed (m/s) the air holds you back more and more, THICK (1/m).
  // YIELD: how far a rope gives (its spring: YIELD/length, 1/s2), CALM: how soon that is still, GRIP: over this load (m/s2) it runs through your hands.
  const STEP=1/480,DRAG=.03,FAST=14,THICK=.1,YIELD=420,CALM=.5,GRIP=82,TOP=.8;
  // His way FORWARD: the wind (blow, 0..1) takes you along: WIND: how fast it goes (m/s), HOLDS: how hard it has you (1/s): you hang far behind him as long as he goes; as he stops you fly on (THROW, m/s2, for about AFTER s).
  // UP (heave below 0): HEAVY: so much heavier all the while (m/s2); as he stops, LIGHT: so much lighter (m/s2), for about AFTER s. DOWN (heave over 0): the air bears you: RISE, BEAR: up to this speed (m/s), so hard (1/s), less and less as you come up to where the rope is tied; when he stands it lets you down again within LETS s.
  const WIND=12.5,HOLDS=2.25,THROW=13,HEAVY=19,LIGHT=36,AFTER=.34,RISE=5.3,BEAR=6.4,LETS=.4;
  // The keys: PUSH (m/s2), BRAKE times that against the swing, TURN (1/s): across it; they add nothing over a swing of FULL (rad), and with the flow (FLOW s from the moment he stops) not over MORE.
  const PUSH=13,BRAKE=1.6,TURN=3,FULL=62*PI/180,MORE=76*PI/180,FADE=10*PI/180,FLOW=1.5;
  // Your legs at a wall: from LEG m off it on they take you up (SPRING, 1/s), and push you off again with BACK of the speed you came with; RUBS: along the wall (1/s).
  const LEG=1.15,SPRING=17,BACK=.45,RUBS=.35,OFF=.5;
  // HOP: letting go with Space, up (m/s); WITH: and with the flow so much more of your own speed.
  const HOP=2.5,WITH=1.1;
  // m: what one rope remembers. lag, blown: how heavy it was, which way he went (they follow AFTER s behind); bears: how the air bears you; gone: he is stopping, was: how much wind a moment ago; on: he moves, flow: s that the flow still counts;
  // load: what the rope carries (m/s2), give: how far it is stretched, slack: how far it is not (m); air: how the air goes past you (m/s); came: how fast you came to the wall, feet: at the wall now, begun: there from the start.
  const fresh=()=>({lag:0,bears:0,blown:[0,0,0],flow:0,load:G,give:0,slack:0,came:0,feet:false,air:[0,0,0],begun:true,gone:false,was:0,on:false});
  // What acts on a body with speed v beside its weight. w: {drag, blow, heave} (carryMotion's S), out: [x,y,z] (m/s2).
  function pulls(m,w,v,out,under=9){
    const b=w.blow,H=w.heave,k=hypot(b[0],b[1],b[2]),up=max(0,-H),down=m.bears*clamp(.25+under/2.4),speed=hypot(v.vx,v.vy,v.vz),thick=DRAG+THICK*max(0,speed-FAST);
    out[0]=w.drag[0]-v.vx*thick;out[1]=w.drag[1]-v.vy*thick;out[2]=w.drag[2]-v.vz*thick;
    if(k>.01){out[0]+=HOLDS*(b[0]*WIND-v.vx*k);out[1]+=HOLDS*(b[1]*WIND-v.vy*k);out[2]+=HOLDS*(b[2]*WIND-v.vz*k);}
    for(let i=0;i<3;i++)out[i]-=THROW*(m.blown[i]-b[i])*(m.gone?1:0);
    out[1]+=LIGHT*max(0,m.lag-up)-HEAVY*up+BEAR*down*max(0,RISE-v.vy);
    return out;
  }
  // Another moment of his: before the steps of the body.
  function told(m,w,dt){
    const k=hypot(w.blow[0],w.blow[1],w.blow[2]),up=max(0,-w.heave);m.lag+=(up-m.lag)*(1-exp(-dt/AFTER));m.gone=k<m.was-1e-6||k<.02;m.was=k;for(let i=0;i<3;i++)m.blown[i]+=(w.blow[i]-m.blown[i])*(1-exp(-dt/AFTER));m.bears=max(w.heave,0,m.bears*exp(-dt/LETS));if(m.bears<.01)m.bears=0;
    // (The flow: he has just stopped going, up or ahead; or he bears you.)
    if(k>.3||up>.3||w.heave>.3)m.on=true;if(m.on&&k<.5&&up<.5&&w.heave<.5){m.on=false;m.flow=FLOW;}else m.flow=max(0,m.flow-dt);
  }
  // How much of a push still counts: the swing as high as its speed would carry it.
  function room(b,a,len,most){const e=.5*(b.vx*b.vx+b.vy*b.vy+b.vz*b.vz)+G*(b.y-a.y+len),c=1-e/(G*len),t=c<=-1?PI:acos(min(1,c));return clamp((most-t)/FADE);}
  // One step of the hands b {x,y,z,vx,vy,vz,len} on the rope from a. i: {climb: 1 up, -1 down, push: {x,z} or null, ropeLen: all of it}, w: his moves, wall: {n: [x,y,z] its way out, d: your distance (m)} or null.
  // As ropeRules.swing, but the rope gives, he moves, and your legs meet the wall. No force of its own adds energy: only his moves and your keys do.
  const f=[0,0,0];
  function step(m,b,a,i,w,wall,dt){
    told(m,w,dt);const n=max(1,ceil(dt/STEP-1e-9)),h=dt/n,x0=b.x,y0=b.y,z0=b.z,d0=wall?wall.d:9;let feet=false;
    for(let q=0;q<n;q++){
      let dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dy,dz)||1e-9;
      if(i.climb){
        if(i.climb>0&&d<b.len)b.len=max(min(TOP,b.len),d);
        const rate=i.climb>0?3*(m.load<=G*1.05?1:(G*1.05/m.load)**2):-3,l=max(min(TOP,b.len),min(i.ropeLen,b.len-rate*h));
        // (Drawing yourself up keeps the turn round the anchor, but adds no speed over what your arms can do.)
        if(l!==b.len){if(d>=b.len-.02){const k=(d+l-b.len)/d;b.x=a.x+dx*k;b.y=a.y+dy*k;b.z=a.z+dz*k;dx*=k;dy*=k;dz*=k;d*=k;}b.len=l;}
      }
      const ux=dx/d,uy=dy/d,uz=dz/d;pulls(m,w,b,f,-dy);let ax=f[0],ay=f[1]-G,az=f[2];
      // The keys.
      const P=i.push;
      if(P&&(P.x||P.z)&&d>=b.len-.05&&dy<0){
        const pu=P.x*ux+P.z*uz,px=P.x-pu*ux,py=-pu*uy,pz=P.z-pu*uz,pl=hypot(px,py,pz);
        if(pl>1e-6){
          const along=(b.vx*px+b.vy*py+b.vz*pz)/pl,k=along>=-.5?PUSH*room(b,a,b.len,m.flow>0||m.on?MORE:FULL):PUSH*BRAKE;ax+=px*k;ay+=py*k;az+=pz*k;
          const sx=(uy*pz-uz*py)/pl,sy=(uz*px-ux*pz)/pl,sz=(ux*py-uy*px)/pl,s=(b.vx*sx+b.vy*sy+b.vz*sz)*TURN;ax-=s*sx;ay-=s*sy;az-=s*sz;
        }
      }
      // Your legs.
      if(wall){
        const N=wall.n,e=d0+(b.x-x0)*N[0]+(b.y-y0)*N[1]+(b.z-z0)*N[2],v=b.vx*N[0]+b.vy*N[1]+b.vz*N[2];
        if(e<LEG){
          feet=true;if(!m.feet)m.came=0;m.feet=true;m.came=max(m.came,-v);const top=max(BACK*m.came,m.begun&&e<LEG*.8?OFF:0),k=min(SPRING*SPRING*(LEG-e),max(0,(top-v)/h));
          ax+=N[0]*k;ay+=N[1]*k;az+=N[2]*k;ax-=(b.vx-v*N[0])*RUBS;ay-=(b.vy-v*N[1])*RUBS;az-=(b.vz-v*N[2])*RUBS;
        }else if(e>LEG+.1){m.feet=false;m.begun=false;}
      }
      b.vx+=ax*h;b.vy+=ay*h;b.vz+=az*h;
      // The rope: a spring that only pulls, soft enough to catch you, and past GRIP it runs through your hands.
      const s=d-b.len,vr=b.vx*ux+b.vy*uy+b.vz*uz;let T=0;
      if(s+vr*h>0){const K=YIELD/max(1.5,b.len),C=2*CALM*sqrt(K);T=max(0,(K*s+(C+K*h)*vr)/(1+C*h+K*h*h));if(T>GRIP){T=GRIP;b.len=min(i.ropeLen,b.len+max(0,s+vr*h-GRIP/K));}b.vx-=T*ux*h;b.vy-=T*uy*h;b.vz-=T*uz*h;}
      m.load+=(T-m.load)*(1-exp(-h*30));
      b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
      // (Never longer than a rope can be.)
      {const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,l=hypot(x,y,z),L=b.len+most(b.len);if(l>L){const k=max(L,l-9*h)/l,o=(b.vx*x+b.vy*y+b.vz*z)/l;b.x=a.x+x*k;b.y=a.y+y*k;b.z=a.z+z*k;if(o>0){b.vx-=o*x/l;b.vy-=o*y/l;b.vz-=o*z/l;}}}
    }
    if(!feet)m.feet=wall?m.feet&&wall.d<LEG+.1:false;
    const l=hypot(b.x-a.x,b.y-a.y,b.z-a.z);m.give=max(0,l-b.len);m.slack=max(0,b.len-l);for(let k=0;k<3;k++)m.air[k]=w.blow[k]*WIND-(k===0?b.vx:k===1?b.vy:b.vz);m.air[1]+=w.heave*RISE;
    return b;
  }
  // Hanging still a rope gives this much (m).
  const sag=len=>G*max(1.5,len)/YIELD;
  // Letting go: all your speed is yours, a hop with Space, and more of it with the flow: as he has just stopped, or while he bears you.
  function letGo(m,v,why,w){const k=why==='jump'&&(m.flow>0||w.heave>.3||w.heave<-.3)?WITH:1;return {x:v.x*k,y:v.y*(v.y>0?k:1)+(why==='jump'?HOP:0),z:v.z*k};}
  // Rock beside you: your speed into it is gone, a hard one gives a little back; along it you go on.
  function bump(v,n){const into=v.x*n.x+v.z*n.z;if(into<0){const k=into*(into<-2?1.2:1);v.x-=k*n.x;v.z-=k*n.z;}return v;}
  // The rock holds you off, d from where the rope is tied: how long it is then (it runs through your hands, so that it never pulls you into the rock for long: SPARE m stay); -1: it is not that long.
  const SPARE=.55,most=len=>max(1.2,len*.3),feed=(len,d,full)=>d>full+most(full)+.05?-1:max(len,min(full,d-max(SPARE,2.2*sag(len))));
  const STILL={drag:[0,0,0],blow:[0,0,0],heave:0};
  // What tugs at a rope that only hangs there (m/s2): his tugs (carryMotion.tug), the wind of his way, the air as he goes up and down.
  const idle=[0,0,0];
  function sways(w,tug){for(let k=0;k<3;k++)idle[k]=tug[k]+w.blow[k]*WIND*HOLDS;idle[1]+=w.heave>0?w.heave*(G+7):w.heave*HEAVY;return idle;}
  // How the rope you hang on bends: [x,y,z] (m) out of its middle, for l m of it: behind in the air, and what is slack the way things fall just now.
  const v0={vx:0,vy:0,vz:0},g=[0,0,0];
  function bow(m,w,l,out){
    pulls(m,w,v0,g);g[1]-=G;const n=hypot(g[0],g[1],g[2])||1,s=min(l*.4,sqrt(.375*l*m.slack)),k=l*.0042/max(.6,m.load/G);
    for(let i=0;i<3;i++)out[i]=m.air[i]*k*max(0,1-m.slack)+g[i]/n*s;return out;
  }
  return {sways,bow,bump,feed,most,STILL,G,STEP,DRAG,YIELD,GRIP,WIND,HOLDS,HEAVY,LIGHT,AFTER,RISE,BEAR,LETS,FULL,MORE,FLOW,LEG,BACK,HOP,WITH,TOP,fresh,pulls,told,step,letGo,sag};
})();

// ---------- what is seen of it (browser only) ----------
// level.ride: {S(): carryMotion's S, tell(), tug()}. fx: the climbing room's chips and dust. step(dt), view(camera, dt): the view leans as the rope does, a little wider with speed; thin streaks of
// air; before he moves the rope trembles and dust runs down from where it is tied. shape(r, u, a, b): the rope's bend at u (0..1), for stickView.
function swingLook(scene,p,pouch,level,o){
  const R=swingRules,{min,max,exp,sin,cos,hypot,random,asin}=Math,V=THREE.Vector3,clamp=x=>max(0,min(1,x)),S={roll:0,nod:0,wide:0,added:0,near:0,hum:0,t:0,grit:0,bent:[0,0,0],creak:0,dip:0,dipV:0},want=[0,0,0];
  // ---------- the air: streaks in a box round the eye, that you fly through ----------
  const N=70,BOX=13,at=new Float32Array(N*3),quad=new THREE.PlaneGeometry(1,1),geo=new THREE.InstancedBufferGeometry();for(let i=0;i<N*3;i++)at[i]=random();
  geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('at',new THREE.InstancedBufferAttribute(at,3));geo.instanceCount=N;
  const U={eye:{value:new V()},along:{value:new V(0,1,0)},much:{value:0},tint:{value:new V(.93,.92,.86)}};
  const air=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:`uniform vec3 eye,along;attribute vec3 at;varying float a;void main(){vec3 q=(fract(at-eye/${BOX}.)-.5)*${BOX}.,s=cross(along,q);float d=length(q);a=smoothstep(1.2,3.,d)*(1.-smoothstep(4.5,6.4,d))*(.5-position.y);
      vec3 p=eye+q+along*(position.y+.5)+s/max(1e-4,length(s))*position.x*.011;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float much;uniform vec3 tint;varying float a;void main(){gl_FragColor=vec4(tint,a*much);}'}));
  air.frustumCulled=false;air.visible=false;air.renderOrder=8;scene.add(air);
  const anchor=()=>{const r=pouch.state.rope;return r&&r.swing?r.pins[r.pins.length-1]:null;};
  function step(dt){
    S.t+=dt;const q=level.ride.tell(),r=pouch.state.rope,near=q?q.on?.35:q.near:0;S.near+=(near-S.near)*(1-exp(-dt*9));
    // He is about to move: dust and grit run down from every stick near you.
    if(q&&!q.on&&(S.grit-=dt)<=0&&o.fx()){S.grit=.13;for(const s of pouch.state.sticks)if(s.st==='in'&&hypot(s.at.x-p.x,s.at.y-p.y,s.at.z-p.z)<18){o.fx().dust(s.at,s.n,1+(q.near*2|0));if(random()<.6)o.fx().chips(s.at,s.n,1,{speed:.6});}}
    const m=r&&r.swing&&r.m,load=m?m.load/R.G:1;S.hum+=(clamp((load-1.5)/2.5)-S.hum)*(1-exp(-dt*12));S.creak-=dt;
    if(m&&load>2.1&&S.creak<=0){S.creak=1.1;o.say('ropeCreak',.15*clamp((load-2)/2));}
    if(m){R.bow(m,level.ride.S(),hypot(r.pins[r.pins.length-1].x-p.x,r.pins[r.pins.length-1].y-p.y-ropeRules.HAND,r.pins[r.pins.length-1].z-p.z),want);for(let i=0;i<3;i++)S.bent[i]+=(want[i]-S.bent[i])*(1-exp(-dt*9));}else S.bent.fill(0);
    S.dipV+=(-S.dip*190-S.dipV*16)*dt;S.dip+=S.dipV*dt;
  }
  // You land on your feet at the wall: your knees give.
  function feet(v){S.dipV-=min(1.7,v*.17);}
  // The rope's bend at u of its last piece: into q [x,y,z].
  function shape(u,q){const k=6.75*u*(1-u)*(1-u)/* (hardly at your hand: it would hang before your eyes) */,b=S.bent,w=S.near*.05+S.hum*.022,a=sin(S.t*92)*w*sin(u*9.42),c=sin(S.t*77+1)*w*sin(u*6.28);q[0]+=b[0]*k+a;q[1]+=b[1]*k;q[2]+=b[2]*k+c;return q;}
  function view(camera,dt){
    const a=anchor(),m=a&&pouch.state.rope.m,w=level.ride.S(),c=cos(p.yaw),s=sin(p.yaw),fly=p.swung&&!p.ground,ease=(k,to,r)=>S[k]+=(to-S[k])*(1-exp(-dt*r)),v=hypot(p.vx,p.vy,p.vz);let over=0,ahead=0;
    // As the rope leans, so do you: your head points to where it is tied.
    if(m){const x=a.x-p.x,y=a.y-p.y-ropeRules.HAND,z=a.z-p.z,l=hypot(x,y,z)||1,k=1-clamp(m.slack);over=(x*c-z*s)/l*k;ahead=(-x*s-z*c)/l*k;}
    ease('roll',-asin(max(-.95,min(.95,over)))*.27,m?7:4);ease('nod',-ahead*.07,m?6:4);ease('wide',m||fly?9*clamp((v-5)/11):0,5);
    camera.rotation.z+=S.roll;camera.rotation.x+=S.nod+S.dip*.35;camera.position.y+=S.dip*1.6;const f=Math.abs(S.wide)<.03?0:S.wide;if(f!==S.added){camera.fov+=f-S.added;S.added=f;camera.updateProjectionMatrix();}
    // The air as your own speed takes you through it. (The wind of his way has its own streaks: giant-grow.js, air.js.)
    U.along.value.set(-p.vx,-p.vy,-p.vz).multiplyScalar(.05);U.eye.value.copy(camera.position);const much=m||fly?.42*clamp((v-6.5)/8):0;U.much.value+=(much-U.much.value)*(1-exp(-dt*8));air.visible=U.much.value>.01;
  }
  return {S,step,view,shape,feet,air};
}
