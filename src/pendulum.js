'use strict';
// THE PENDULUM in a level (its rules and forms: src/parts/pendulum.js; its look on him: pendulum-look.js).
// pendulum(level, list, o): hangs it on the walking giant, beside whatever stands there: call it once, as the level is made, after giantBolts, giantFoes and tornArmour. It puts itself round level.demo, level.surface, level.rayHit, level.mayEdge. Nothing else to call.
//   An entry, in the wall's own numbers (journey-rock.js): u, v: where the middle of the weight hangs at rest; and pendulumRules.NUMBERS: long, wide, more, out, size, from; wall: 'id', if not level.walls[0]. All of one list hang on the same part of him.
//   level.pendulum: {set(list): another list, at once (the level editor), reach(entry): [[u, v], ..]: where its middle turns by itself, and at its widest, whose, m, X}.
// pendulum.level(): its test room (?level=pendulum). pendulum.tilts: what the eye tells of the swing. How one goes along with it is the kit's (parts/kit-play.js).
// In shared files one line each, marked PENDULUM: index.html, level.js, world.js, veteran.js, kit-art.js (a form of one's own may bring its uv).
function pendulum(level,list,o={}){
  const R=pendulumRules,{max,hypot,atan2}=Math,wall=q=>q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0];
  // Its own frame lies in the wall's: x to the right for who looks at the wall, z out of it (turned by skew). Its way lies `out` before what stands out farthest where the weight goes by, and 1 m before what the chain passes.
  function place(q,i){
    const w=wall(q),S=journeyRock.at(w),n=R.own(q),L=R.length(n),D=Math.PI/180,{sin,cos,min}=Math,t=n.skew*D,c=cos(t),k=sin(t),side=w.s[0]*w.n[1]-w.s[1]*w.n[0]>0?1:-1,high=(x,y)=>S.high(q.u+side*x*c,q.v+L+y);let far=-1e9;
    for(let a=-1;a<=1.001;a+=.125){const g=a*(n.wide+n.more)*D,x=L*sin(g),y=-L*cos(g);for(let b=-3.4;b<=2.4;b+=1.1)for(const e of [-1.5,0,1.5])far=max(far,high(x+e,y+b)+x*k+(n.out+R.R*n.size)/c);for(const h of [.15,.4,.65,.85])far=max(far,high(x*h,y*h)+x*h*k+1/c);}
    const back=(x,y)=>(far-x*k-high(x,y))*c,T=R.floorY(n),o=n.back>.5?-1:1,[a,b]=R.ends(n).map(v=>v[0]),turn0=atan2(w.n[0],w.n[1]);
    return {...n,at:[w.n[0]*far+w.s[0]*q.u,q.v+L,w.n[1]*far+w.s[1]*q.u],turn:turn0+t,deep:max(3,back(0,.9)+.5),da:max(back(-o*(a+b)/2,T),-R.lip(n)+1),db:max(back(o*(R.over(n)+2.8),T-R.DROP),1),id:'pendulum'+i+'/',part:w.part,q};
  }
  let m,X,SIZE;const make=l=>{m=R.machine(l.map(place));X=partShape(m);X.start();SIZE=max(4,...m.all.map(e=>3.2*e.size));for(const e of m.all)Object.assign(e,{cos:Math.cos(e.turn),sin:Math.sin(e.turn),way:e.back>.5?-1:1,stages:e.decks>.5?R.stages(e,e.da,e.db):null});};make(list.length?list:[{u:0,v:-1e6}]);let empty=!list.length;
  let body=null,near=null,p=null,mine=-2,G=null,base=null,off=false,on=false,sound=null;
  // NEAR: so near one is among its iron: then his own surroundings are looked at closely (kit-shape.js: focus).
  const NEAR=6,A=()=>body?body.S.at:{x:0,y:0,z:0};
  // Metres to the nearest weight (its middle less SIZE), or to a chain, an arm.
  // (And to the boxes round its two stages: masts, struts and all.)
  const gap=(x,y,z)=>{let d=1e9;for(const e of m.all){if(e.stages){const X=x-e.at[0],Z=z-e.at[2],a=(X*e.cos-Z*e.sin)*e.way,h=y-e.at[1],c=X*e.sin+Z*e.cos;for(const s of e.stages)d=Math.min(d,hypot(max(s.x0-.3-a,0,a-s.x1-.3),max(s.y-4.8-h,0,h-s.y-2.8),max(s.z0-.5-c,0,c-s.z1-.3)));}const c=e.mid,b=e.at,u=c[0]-b[0],v=c[1]-b[1],w=c[2]-b[2],t=max(0,Math.min(1,((x-b[0])*u+(y-b[1])*v+(z-b[2])*w)/(u*u+v*v+w*w)));d=Math.min(d,hypot(x-c[0],y-c[1],z-c[2])-SIZE,hypot(x-b[0]-u*t,y-b[1]-v*t,z-b[2]-w*t)-1,hypot(x-b[0],y-b[1],z-b[2])-e.deep-6);}return d;};
  // Metres to it: a place of that part of him, in its metres. (As far off as d it is not asked for.)
  function F(x,y,z,d=1e9){if(off||empty)return d;const g=gap(x,y,z);if(g>=d)return d;if(g>1.5)return g;return X.F(x,y,z,d);}
  // The kit told in your frame: its metres less the origin you carry along.
  const add=q=>{const a=A();q.x+=a.x;q.y+=a.y;q.z+=a.z;},sub=q=>{const a=A();q.x-=a.x;q.y-=a.y;q.z-=a.z;},here=v=>{const a=A();return [v[0]-a.x,v[1]-a.y,v[2]-a.z];};
  const Y={get M(){return X.M;},get S(){return X.S;},get by(){return X.by;},get B(){return X.B;},start(){},again:()=>X.again(),whose(x,y,z,...a){const o=A();return off||empty?null:X.whose(x+o.x,y+o.y,z+o.z,...a);},go(q,w){add(q);const r=X.go(q,w);sub(q);return r;},slide(q,w,d){add(q);const r=X.slide(q,w,d);sub(q);return r;},way:(...a)=>X.way(...a),axis:w=>X.axis(w),
    world:(id,v)=>here(X.world(id,v)),own(id,v){const a=A();return X.own(id,[v[0]+a.x,v[1]+a.y,v[2]+a.z]);},focus(x,y,z){const a=A();X.focus(x+a.x,y+a.y,z+a.z);},
    advance(dt,you){const a=A();X.advance(dt,Object.assign(Object.create(you),{x:you.x+a.x,y:you.y+a.y,z:you.z+a.z}));}};
  // What is at a place of yours, if his rock is not nearer: {b, f} or null.
  const stone=(x,y,z)=>{off=true;const d=body.F(x,y,z);off=false;return d;};
  function whose(q,most=.2){if(!on)return null;const w=Y.whose(q.x,q.y,q.z,most);return w&&X.S.near<=stone(q.x,q.y,q.z)+.02?w:null;}
  // ---------- what a pick meets ----------
  const surface=level.surface,rayHit=level.rayHit,may=level.mayEdge;
  level.surface=(q,n)=>{const w=whose(q,.3);return w?{kind:!w.f.hold?'bronze':w.f.kind==='rust'?'stone':'wood',tile:-1,lean:n.y<-.3}:surface(q,n);};
  // (A thin thing is held from any side: its way out is towards you: kit.js.)
  level.rayHit=(ray,r={})=>{rayHit(ray,r);if(!on||!(r.dist<3))return r;const a=ray.origin,b=ray.direction,t=r.dist,w=whose({x:a.x+b.x*t,y:a.y+b.y*t,z:a.z+b.z*t},.12);if(!w||!w.f.thin||!w.f.hold)return r;
    let x=-b.x,z=-b.z,l=hypot(x,z);if(l<.05)return r;x/=l;z/=l;const q=X.axis(w),e=hypot(...q)||1,u=q[0]/e,v=q[2]/e,h=u*u+v*v;if(h>.3){const k=(x*u+z*v)/h,c=x-u*k,d=z-v*k,n=hypot(c,d);if(n>.35){x=c/n;z=d/n;}}r.nx=x;r.ny=0;r.nz=z;return r;};
  level.mayEdge=(x,y,z)=>{const w=whose({x,y:y-.05,z},.3);return w?w.f.edge&&level.space.grad(x,y+.03,z)[1]>.88:!may||may(x,y,z);};
  // ---------- his moves ----------
  // It hangs free: whatever he does, a firm pick in it holds, and nothing drags one off.
  const STILL=[0,0,0],picks=()=>base?base.climb.state.hands.filter(h=>h.st==='stuck'):[],held=()=>picks().some(h=>h.deep&&h.swings);
  (level.grips=level.grips||[]).push(v=>{const {drag,blow,heave,front}=v;v.drag=()=>held()?STILL:drag();v.blow=()=>held()?STILL:blow();v.heave=()=>held()?0:heave();v.front=()=>{const l=picks();return l.length>0&&l.every(h=>h.swings)||!!front&&front();};});
  // ---------- the play ----------
  const say=(k,...a)=>{if(typeof audio!=='undefined'&&audio[k])audio[k](...a);};let look=null,scene=null,moves=null;
  // What the mechanism itself may ask for: his walk, sounds, dust.
  function wire(){X.M.walk=moves;X.M.say=(name,v=1,how)=>{if(!sound||empty)return;const h=Array.isArray(how)||typeof how==='string'?{at:how}:how||{},b=typeof h.at==='string'?X.by[h.at]:null;sound.say(name,v,b?here(b.T):h.at?here(h.at):null,h);};
    if(look)look.gone();look=level.pendulum.look=!empty&&typeof pendulumLook!=='undefined'&&level.world?pendulumLook(scene,level,m,X,mine):null;}
  const demo=level.demo;level.demo=(sc,q,fight)=>{
    base=demo(sc,q,fight);p=q;scene=sc;body=level.body;near=body.near;mine=body.part(m.all[0].part);moves=body.jolts.M;sound=typeof partSound!=='undefined'?partSound(p):null;
    // (One solid with what sticks there already; what sticks in other parts of him: before it, near.js: next.)
    {let m=near.S.more||null,z=null;while(m&&m.part!==mine){z=m;m=m.next;}if(m){const f=m.F.bind(m);m.F=(x,y,z,d)=>F(x,y,z,f(x,y,z,d));}else{const q={part:mine,F};if(z)z.next=q;else near.S.more=q;}}if(typeof wheelSound!=='undefined')wheelSound.ready();
    // How one goes along, slips, is pushed aside, lets go: the kit's; its falls, its rests and its walk are not wanted here.
    const L={space:level.space,F:(x,y,z)=>body.F(x,y,z),stone,soft:0,gliding:false};
    G=partPlay(p,{level:L,X:Y,room:{rests:[{x:0,y:-1e7,z:0}],deep:1e9,low:-1e12,walks:false,fling:(M,h)=>m.fling(M,h)},climb:()=>base.climb,put(){},tell(e,d){if(e==='pushed'||e==='freed')say('ropeBump',.8);else if(e==='loose')say('climbOut');else if(e==='thrown')say('climbLaunch',Math.min(1,d.v/12));}});wire();
    if(level.moves){const old=level.moves.on;level.moves.on=(e,d)=>{G.on(e,d);return old(e,d);};}
    // (No scar of a pick stays where the iron goes on swinging: only some chips.)
    const fx=base.fx;if(fx){const {mark,scratch,chips}=fx;fx.mark=(e,d)=>{const w=d&&d.at&&whose(d.at,.3);if(!w)return mark(e,d);if(['bite','chip','bounce'].includes(e))chips(d.at,d.n,6,{speed:1.4,life:.7,size:.014,tint:['wood','rope','hawser'].includes(w.f.kind)?[.40,.33,.24]:[.34,.17,.08]});};fx.scratch=(i,a,b,n)=>{if(!whose(b,.3))scratch(i,a,b,n);};}
    // He goes DOWN: whoever hangs on it is not thrown up. (One DOWN counts once: carry.js, had.)
    const sinks=()=>moves.S.moves.find(q=>q.m.heave>0&&q.t0<=moves.S.t&&moves.S.t-q.t0<q.m.lands)||null,view=pendulum.tilts(p,(x,y,z)=>body.F(x,y,z));
    function step(dt){
      on=!empty&&body.S.here===mine&&!body.S.wait;const a=A(),d=on?gap(p.x+a.x,p.y+a.y,p.z+a.z):1e9;
      if(d>NEAR){G.calm=max(0,G.calm-dt);if(G.wasOn){G.wasOn=null;G.at[0]=G.at[1]=G.bites[0]=G.bites[1]=null;}for(const h of base.climb.state.hands)h.swings=false;X.focus(0,-1e6,0);X.advance(dt,{x:0,y:-1e6,z:0,on:[],load:{},hit:{},stands:''});if(sound)sound.step(dt);return;}
      G.body(dt);for(const [i,h] of base.climb.state.hands.entries())h.swings=h.st==='stuck'&&!!G.at[i];
      if((G.floor||G.part||G.calm>0)&&sinks())body.jolts.had=sinks();if(sound)sound.step(dt);
    }
    return Object.assign(Object.create(base),{pendulum:level.pendulum,swing:G,body(dt){step(dt);return base.body(dt);},drag(dt){if(on&&!p.ground&&G.calm>0)return;/* (thrown by it: his moves do not reach one till one lands: so the leap is the same whatever he does) */if(on&&(G.floor||X.M.push))G.free(dt);if(base.drag)base.drag(dt);},
      halt(){base.halt();if(sound)sound.halt();},view(camera){view(camera,on?X.M.ride:null);base.view(camera);if(look)look.view(body,!body.S.wait&&body.S.here===mine);}});
  };
  return level.pendulum={get m(){return m;},get X(){return X;},F,whose,look:null,get on(){return on;},get play(){return G;},
    set(l){if(G){for(const h of base.climb.state.hands)h.swings=false;G.wasOn=null;G.at[0]=G.at[1]=G.bites[0]=G.bites[1]=null;}empty=!l.length;if(!empty)make(l);if(base)wire();},
    reach(q){const n=R.own(q),L=R.length(n),c=Math.cos(n.skew*Math.PI/180);return R.ends(n).flatMap(([x,y])=>[[q.u-x*c,q.v+L+y],[q.u+x*c,q.v+L+y]]);}};
}

// ---------- what the eye tells of it ----------
// Whoever hangs on it hangs in ITS upright, not in the world's: the view leans with it, half as far; where it is heaviest his arms grow long. (Only round the way he looks: where he aims, he strikes.) ride: M.ride (parts/pendulum.js).
// F: metres to whatever is there: the eye goes only so far aside as there is room for it.
pendulum.tilts=(p,F=null)=>{
  const {sin,cos,min,max,exp}=Math,S={lean:0,down:0,aside:[0,0],room:1};let then=performance.now();
  return (camera,ride)=>{
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;const k=ride?ride.k*(ride.hangs?1:.45):0,q=1-exp(-dt*14),c=cos(p.pitch),f=[-sin(p.yaw)*c,sin(p.pitch),-cos(p.yaw)*c];
    const to=ride?-ride.a*k*(ride.axis[0]*f[0]+ride.axis[1]*f[1]+ride.axis[2]*f[2])*.52:0;S.lean+=(to-S.lean)*q;S.down+=((ride?max(-.4,min(.9,ride.load-1))*k*.11:0)-S.down)*q;for(const i of [0,1])S.aside[i]+=((ride?ride.along[i*2]*sin(ride.a)*k*.24:0)-S.aside[i])*q;
    if(!S.lean&&!S.down)return;camera.rotation.z+=S.lean;const e=camera.position;let r=min(1,S.room+dt*3);if(F)while(r>0&&F(e.x+S.aside[0]*r,e.y-S.down*r,e.z+S.aside[1]*r)<.12)r=max(0,r-.2);S.room=r;e.x+=S.aside[0]*r;e.y-=S.down*r;e.z+=S.aside[1]*r;
  };
};

// ---------- its test room ----------
pendulum.level=()=>{
  const level=partLevel('pendulum'),demo=level.demo;level.name='pendulum';
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight),tilt=pendulum.tilts(p,(x,y,z)=>level.F(x,y,z));return Object.assign(Object.create(room),{view(camera){tilt(camera,level.X.M.ride);room.view(camera);}});};return level;
};
// What the room adds to the kit's: where it has come for hundreds of years, the edge of the first ledge is worn pale: there one waits for it.
pendulum.room=(scene,M,level,sky)=>{
  const {T,e}=level.room,R=pendulumRules,pos=[],nor=[],uv=[],idx=[],[a,b]=R.ends(e).map(v=>-v[0]),x0=b-2.1,x1=a+2.3,NX=64,rows=[];
  // (Over the edge of its slab: from the top down its face.)
  const edge=2.84;for(let i=0;i<=8;i++)rows.push([T+.012,edge-1.05+i/8*1.0,0,1]);rows.push([T-.004,edge-.012,.7,.7]);for(let i=0;i<=5;i++)rows.push([T-.05-i/5*.33,edge+.012,1,0]);
  for(const [j,[y,z,nz,ny]] of rows.entries())for(let i=0;i<=NX;i++){const x=x0+(x1-x0)*i/NX;pos.push(x,y,z);nor.push(0,ny,nz);uv.push((x-(a+b)/2)/((x1-x0)/2),j/(rows.length-1));if(i&&j){const c=j*(NX+1)+i,d=c-1,f=c-NX-1,g=f-1;idx.push(g,d,f,f,d,c);}}
  const g=new THREE.BufferGeometry();for(const [k,l,n] of [['position',pos,3],['normal',nor,3],['uv',uv,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(l,n));g.setIndex(idx);
  const mat=new THREE.ShaderMaterial({uniforms:sky.U,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide,vertexShader:'varying vec3 p,n;varying vec2 w;void main(){p=position;n=normal;w=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:sky.glsl+`varying vec3 p,n;varying vec2 w;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-p);float g=tex(vec2(p.x*.05,(p.z-p.y)*1.7)).r,h=tex(vec2(p.x*.21+.3,(p.z-p.y)*4.1)).g,f=tex(p.xz*.37+p.y*.4).r,q=tex(p.xy*1.3+p.z).r;
      float k=(1.-smoothstep(.35,.95,abs(w.x)+(f-.47)*.9))*smoothstep(.10,.80,w.y+(g-.47)*1.3)*smoothstep(.34,.60,g*.5+f*.3+q*.25+.05);vec3 c=mix(vec3(.19,.155,.115),vec3(.37,.315,.24),smoothstep(.3,.7,h*.6+q*.5));c=mix(c,vec3(.20,.085,.03),smoothstep(.58,.70,tex(vec2(p.x*.09+.6,(p.z-p.y)*2.3)).r)*.6);
      gl_FragColor=vec4(develop(air(shine(p,normalize(N+vec3(0.,g-.47,h-.33)*.35),v,c,.9,0.,.95,sunlit(p,N)),p)),k*.80);}`});
  const e1=new THREE.Mesh(g,mat);e1.frustumCulled=false;e1.renderOrder=1;scene.add(e1);return null;
};
// To try it: over the great scar (?level=veteran&pendulum=1).
pendulum.TRY=[{u:313,v:-533,skew:-10,back:1}];
if(typeof module!=='undefined')module.exports={pendulum};
