'use strict';
// THE LAST RIVET: a plate of his torn armour hangs on one last rivet (a great one on two). They shine, and the plate shakes on them. Shot off, it groans, tips out from the wall and falls down the giant; behind it is a way that exists only then: a short cut, a cave, a prize. No pick holds in the iron, nobody gets past it while it hangs.
// (Should somebody ever be behind it while it hangs, dropped in from above, it gives way by itself: FREE s.)
// Nobody is ever crushed or shut in: for GROAN s after the last shot it only groans, sheds dust and stays where it is; as it moves it is in nobody's way any more; it tips with its upper edge outwards, away from who hangs under it. And it is hung up again only while nobody is near it, or behind it.
// rivetRules: the numbers; rivetPlate: one plate: its shape as a solid, how it hangs, slips, tips, falls (pure, Node-tested: tests/rivet-tests.js). rivetPlates(level, list, o): hangs them into any level: a room that stands still, the kit's rooms, any part of the walking giant (level-frame.js, level-solid.js). How they look: rivet-plates-look.js; heard: rivet-sound.js.
// list: plain numbers, any number of plates: {u, v (as o.place knows them) or at: [x, y, z] and out: [x, 0, z]: the middle of the plate, turn: about the upright, away from the wall's own way out (degrees; left out: as his rock is there), tilt: how askew it hangs (degrees; left out: as its rivets let it), size: 1: as told, rivets: 1 or 2, w, h: half as wide, half as high (m; left out: a plate, or a great one), out_: farther out than it lies by itself (m), wall: its id, seed}. o: {place, again: s until a new one hangs there (0: never), key: a key that brings all back at once}.
const rivetRules=(()=>{
  // T: how thick the iron is (m); BEND: so far its sides bend back to the wall (m); FILL: earth and rubble have gathered behind it: so deep it is one solid with the wall (m); ROOF: they lie on it as steep as that: nobody stands there.
  // HIT: a shot counts so near to a rivet's middle (m); FAR: from so far (m). HEAD: how large a rivet is, of a plate, of a great one (m).
  // GROAN: after the last rivet, before it moves; SLIP: after the first of two, until it has jammed again (s); SAG: so far it drops then (m), TURN: so far it turns (rad). TIP: it leans out so far before it lets go (rad); PUSH: how fast it goes out from the wall then (m/s). G: how fast it falls. LOST: s after that it is gone; DOWN: or so far below (m).
  const T=.30,BEND=.55,FILL=1.6,ROOF=1.25,HIT=.55,FAR=70,HEAD=[.19,.24],GROAN=.6,SLIP=1.1,SAG=.42,TURN=.13,TIP=1.0,PUSH=5.2,G=15,LOST=8,DOWN=130;
  // It shakes on its rivet: every EACH s for a moment; and as he moves. NEAR: nobody nearer than this as it is hung up again (m); COMES: so long that takes (s).
  const EACH=[2.6,4.4],NEAR=5,COMES=2.4,FREE=2;
  // How large it is if nobody says: a plate; a great one.
  const SIZE=[[2,2.9],[3.3,4.8]];
  return {SIZE,T,BEND,FILL,ROOF,HIT,FAR,HEAD,GROAN,SLIP,SAG,TURN,TIP,PUSH,G,LOST,DOWN,EACH,NEAR,COMES,FREE};
})();
// o: {at, out, w, h, rivets, roll, seed}. All in the metres of what it hangs on. a: aside, b: up, c: out of the wall, on the plate itself.
// step(dt, {tug: [x, y, z]: what he pulls at it, rock(x, y, z): metres to the rock or nothing, clear(F): is there nobody in that solid}): it lives on; events: 'rattle', 'pop' (a rivet flew off), 'groan', 'slip', 'jam', 'tip', 'fall', 'hit' (it strikes him on its way down), 'gone', 'hung'. F(x, y, z, most): metres to it, no more than most. hit(a, d): a ray meets a rivet: {dist, i} or null. shot(i): true: that one is off.
function rivetPlate(o){
  const R=rivetRules,{abs,min,max,hypot,sin,cos,sqrt,sign,PI}=Math,w=o.w,h=o.h,n=o.rivets>1?2:1,out=o.out,side=[out[2],0,-out[0]],at=o.at,rnd=(s=>()=>(s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)((o.seed||7)*7919+13);
  // Where the rivets sit: one: beside the middle, so it hangs askew; two: at both upper corners.
  const roll0=o.roll??(n>1?0:-.085),SPOTS=n>1?[[-w*.62,h*.74],[w*.62,h*.74]]:[[w*.30,h*.74]],head=R.HEAD[n-1];
  // ---------- its form: a shield: its upper corners cut off, straight sides, a blunt point below (rivet-plates-look.js has the same in its shader) ----------
  const LOW=-h*.18,CUT=w*.24,wide=b=>b>=LOW?w-max(0,b-h+CUT)*.8:w*Math.pow(max(0,1-((LOW-b)/(h+LOW))**2),.8),front=a=>-R.BEND*(a/w)**2+R.T/2;
  // Metres to its outline, less than 0 inside it.
  function edge(a,b){const e=.05,s=(wide(b+e)-wide(b-e))/(2*e);return max((abs(a)-wide(b))/sqrt(1+min(9,s*s)),b-h,-h-b);}
  // How it lies: x, y, z: its middle aside, up, out from where it hung at first; roll in its own plane, pitch: its upper edge out, yaw.
  const S={state:'hangs',t:0,x:0,y:0,z:0,roll:roll0,pitch:0,yaw:0,left:Array.from({length:n},()=>true),swing:0,vs:0,next:R.EACH[0],burst:9,hits:0,solid:true,events:[],k:1};
  let v={x:0,y:0,z:0,roll:0,pitch:0,yaw:0},base={x:0,y:0,roll:roll0},from=null,to=null,shut=null;
  const pose=()=>({x:S.x,y:S.y,z:S.z,roll:S.roll,pitch:S.pitch,yaw:S.yaw});
  // From the plate's own metres to those of the place, and back. (roll, then pitch, then yaw.)
  function world([a,b,c],P=S){const r=cos(P.roll),s=sin(P.roll),a1=a*r-b*s,b1=a*s+b*r,p=cos(P.pitch),q=sin(P.pitch),b2=b1*p-c*q,c1=b1*q+c*p,y=cos(P.yaw),z=sin(P.yaw),a2=a1*y+c1*z+P.x,c2=-a1*z+c1*y+P.z,u=b2+P.y;return [at[0]+side[0]*a2+out[0]*c2,at[1]+u,at[2]+side[2]*a2+out[2]*c2];}
  function own([x,y,z],P=S){x-=at[0];y-=at[1];z-=at[2];const a2=x*side[0]+z*side[2]-P.x,c2=x*out[0]+z*out[2]-P.z,b2=y-P.y,k=cos(P.yaw),l=sin(P.yaw),a1=a2*k-c2*l,c1=a2*l+c2*k,p=cos(P.pitch),q=sin(P.pitch),b1=b2*p+c1*q,c=-b2*q+c1*p,r=cos(P.roll),s=sin(P.roll);return [a1*r+b1*s,-a1*s+b1*r,c];}
  const reach=hypot(w,h+R.FILL*R.ROOF)+R.FILL+.3;
  // The solid: from its face back into the wall.
  function form(x,y,z,most,P){
    const dx=x-at[0]-side[0]*P.x,dy=y-at[1]-P.y,dz=z-at[2]-side[2]*P.x,far=hypot(dx,dy,dz)-reach;if(far>=most)return most;if(far>1.5)return min(most,far);
    const [a,b,c]=own([x,y,z],P),f=front(max(-w,min(w,a))),deep=max(0,f-R.T-c),e=max(min(edge(a,b),9),-9),top=b-h-deep*R.ROOF,d2=b>h-.4?max((abs(a)-w),top/sqrt(1+(deep>0?R.ROOF*R.ROOF:0))):e,dc=max(c-f,-R.FILL-c),d=d2<=0&&dc<=0?max(d2,dc):hypot(max(d2,0),max(dc,0));return min(most,d);
  }
  const F=(x,y,z,most=1e3)=>S.solid&&shut?form(x,y,z,most,shut):most;
  const rivet=(i,P=S)=>world([SPOTS[i][0],SPOTS[i][1],front(SPOTS[i][0])+head*.35],P);
  function hit(p,d,r=R.HIT){if(S.state!=='hangs'&&S.state!=='slips')return null;let best=null;for(let i=0;i<n;i++){if(!S.left[i])continue;const q=rivet(i),x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],t=x*d[0]+y*d[1]+z*d[2],e=hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t);if(t>0&&t<R.FAR&&e<r){const D=max(0,t-sqrt(r*r-e*e)*.5);if(!best||D<best.dist)best={dist:D,i};}}return best;}
  const say=(type,more={})=>S.events.push({type,at:world([0,0,0]),...more});
  function shot(i){
    if(!S.left[i]||S.state!=='hangs'&&S.state!=='slips')return false;const q=rivet(i);S.left[i]=false;S.events.push({type:'pop',at:q,i,last:!S.left.some(Boolean)});
    if(S.left.some(Boolean)){S.state='slips';S.t=0;from={y:base.y,roll:base.roll,x:base.x};const s=i?-1:1;/* (down on the side that is free now) */to={y:base.y-R.SAG,roll:base.roll+s*R.TURN,x:base.x+s*.12};}
    else{S.state='groans';S.t=0;say('groan');}return true;
  }
  // Where it hangs just now: turned a little about what still holds it.
  function hang(){const i=S.left.indexOf(true),p=i<0?[0,h*.8]:SPOTS[i],t=S.swing,c=cos(t)-1,s=sin(t),r=cos(base.roll),q=sin(base.roll),a=-(p[0]*r-p[1]*q),b=-(p[0]*q+p[1]*r);S.roll=base.roll+t;S.x=base.x+a*c-b*s;S.y=base.y+a*s+b*c;S.z=0;S.pitch=S.yaw=0;}
  // The solid goes where the plate is, but never onto somebody: then it stays as it was until he has gone.
  function settle(env){const P=pose();if(!env.clear||env.clear((x,y,z,m=1e3)=>form(x,y,z,m,P)))shut=P;}
  shut=pose();
  function step(dt,env={}){
    S.t+=dt;const tug=env.tug||[0,0,0],loose=n-S.left.filter(Boolean).length;
    if(S.state==='hangs'||S.state==='slips'||S.state==='groans'){
      // It shakes on its rivet, now and then of itself, and as he moves; looser once one is off.
      if((S.next-=dt)<=0){S.next=R.EACH[0]+(R.EACH[1]-R.EACH[0])*rnd();S.burst=0;say('rattle',{v:.55+.3*loose});}
      const m=max(1,Math.ceil(dt/.01)),e=dt/m,x=tug[0]*side[0]+tug[2]*side[2];for(let i=0;i<m;i++){S.burst+=e;const q=S.burst<1.1?exp3(S.burst)*sin(S.burst*47)*3.2*(1+loose*.7):0;S.vs+=(-60*S.swing-2.6*S.vs+x*.022+tug[1]*.004+q)*e;S.swing+=S.vs*e;if(abs(S.swing)>.035+.02*loose){S.swing=sign(S.swing)*(.035+.02*loose);S.vs*=-.35;if(abs(S.vs)>.05&&S.burst>.3){S.burst=.25;say('rattle',{v:.8});}}}
    }
    if(S.state==='slips'){const t=S.t/R.SLIP,k=t<.32?.10*sin(t/.32*PI/2):min(1,.10+.90*((t-.32)/.30)**2),q=t>.62?.05*exp3((t-.62)*1.6)*sin((t-.62)*38):0;if(!S.slid){S.slid=true;say('slip');}
      base={x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k,roll:from.roll+(to.roll-from.roll)*(k+q)};if(t>.62&&!S.jam){S.jam=true;S.burst=0;say('jam');}if(t>=1){S.state='hangs';S.t=0;base={...to};S.slid=S.jam=false;}}
    if(S.state==='groans'){const t=S.t/R.GROAN;base.y-=dt*.16*t;S.swing+=.006*sin(S.t*83)*t;if(t>=1){hang();S.state='tips';S.t=0;S.solid=false;S.hinge=[n>1?0:-sign(SPOTS[0][0])*w*.35,-h*.74,0];S.foot=world(S.hinge);v={x:0,y:0,z:0,roll:n>1?.02:-.10*sign(SPOTS[0][0]),pitch:.14,yaw:0};say('tip');}}
    if(S.state==='hangs'||S.state==='slips'||S.state==='groans'){hang();settle(env);return;}
    if(S.state==='tips'){
      // About its lower corner, that still stands in the rock, its upper edge out; the corner slides out, too.
      v.pitch+=(1.1+R.G/(h*1.5)*sin(S.pitch+.12))*dt;S.pitch+=v.pitch*dt;S.roll+=v.roll*dt;const z=.55*S.pitch*S.pitch,q=world(S.hinge,{...S,x:0,y:0,z:0}),f=S.foot,x=[q[0]-at[0],q[1]-at[1],q[2]-at[2]];const g=[f[0]-at[0],f[1]-at[1],f[2]-at[2]];S.x=(g[0]-x[0])*side[0]+(g[2]-x[2])*side[2];S.y=g[1]-x[1];S.z=(g[0]-x[0])*out[0]+(g[2]-x[2])*out[2]+z;
      if(S.pitch>=R.TIP){S.state='falls';S.t=0;const l=h*.74;v.y=-v.pitch*l*sin(S.pitch)*.6;v.z=max(R.PUSH,v.pitch*l*cos(S.pitch)*.7);v.x=v.roll*l*.5;v.pitch=min(1.7,v.pitch);v.yaw=(rnd()-.5)*.5;v.roll*=1.5;say('fall');}
      return;
    }
    if(S.state==='falls'){
      v.y-=R.G*dt;for(const k of ['x','y','z','roll','pitch','yaw'])S[k]+=v[k]*dt;
      // It strikes him on its way: off again, turning another way.
      if(env.rock&&S.t>.5&&S.hits<6){const c=world([0,0,0]),d=env.rock(...c);if(d<w*.55&&v.z<3){S.hits++;v.z=4+2*rnd();v.y*=.55;v.pitch=-v.pitch*.6+(rnd()-.5);v.roll+=(rnd()-.5)*1.2;v.yaw+=(rnd()-.5)*1.2;say('hit',{v:max(.4,1-S.hits*.12)});}}
      if(S.t>R.LOST||S.y<-R.DOWN){S.state='gone';S.t=0;say('gone');}return;
    }
    if(S.state==='comes'){const t=min(1,S.t/R.COMES),k=t*t*(3-2*t);S.y=(1-k)*(h*2.6);S.z=1.6*(1-k*k);S.x=0;S.roll=roll0+.05*sin(S.t*5)*(1-k);S.pitch=S.yaw=0;
      if(t>=1){const P={x:0,y:0,z:0,roll:roll0,pitch:0,yaw:0};if(env.clear&&!env.clear((x,y,z,m=1e3)=>form(x,y,z,m,P)))return;whole();say('hung');}}
  }
  const exp3=t=>Math.exp(-4.2*t);
  function whole(){Object.assign(S,{state:'hangs',t:0,x:0,y:0,z:0,roll:roll0,pitch:0,yaw:0,left:Array.from({length:n},()=>true),swing:0,vs:0,burst:9,hits:0,solid:true,slid:false,jam:false});base={x:0,y:0,roll:roll0};shut=pose();}
  // slow: it is let down from above; else it is there at once.
  function anew(slow){if(!slow){whole();return;}Object.assign(S,{state:'comes',t:0,left:Array.from({length:n},()=>true),solid:false,hits:0,swing:0,vs:0,slid:false,jam:false});base={x:0,y:0,roll:roll0};S.y=h*2.6;}
  // Is a place inside, right behind it?
  const inside=p=>{const [a,b,c]=own(p,shut);return abs(a)<w+.2&&abs(b)<h+.6&&c<-.35&&c>-7;};
  // Is a place behind it, or before it so near that it would hang on somebody (m: how much round it)?
  const behind=(p,m=.6)=>{const [a,b,c]=own(p,{x:0,y:0,z:0,roll:roll0,pitch:0,yaw:0});return abs(a)<w+m&&b<h+m+1.5&&b>-h-m-1&&c<1.2&&c>-9;};
  return Object.assign(S,{o,w,h,n,side,out,at,SPOTS,head,LOW,wide,front,edge,world,own,F,form,rivet,hit,shot,step,anew,behind,inside,pose});
}

// ==================== in a level ====================
function rivetPlates(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls&&level.walls[0],rock=o.rock||((q,u,v)=>journeyRock.at(q).high(u,v)),place=o.place||((q,u,v,w)=>[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u]);
  // How far out it hangs on his uneven rock: so that three quarters of its rim touch it; the rest is sunk in.
  const lies=(q,e,out,w,h)=>{const near=out[2]*q.n[0]-out[0]*q.n[1],along=out[2]*q.s[0]-out[0]*q.s[1],l=[];for(let i=0;i<20;i++){const t=i/20*Math.PI*2,a=Math.sin(t)*w*.96,b=Math.cos(t)*h*.96*(1-.25*Math.sin(t)**2);l.push(rock(q,e.u+a*along,e.v+b)-a*near+rivetRules.BEND*(a/w)**2-.02);}return l.sort((a,b)=>a-b)[14];};
  // How it is turned if nobody says: as his rock is there, from its one side to the other (degrees).
  const turns=(q,e,w,h)=>{let s=0,d=0;const way=q.n[1]*q.s[0]-q.n[0]*q.s[1];for(const b of [-.6,-.3,0,.3,.6])for(const a of [-1,-.85,.85,1]){s+=a*w*rock(q,e.u+a*w*way,e.v+b*h);d+=a*a*w*w;}return Math.max(-35,Math.min(35,-Math.atan(s/d)*180/Math.PI));};
  const plates=level.plates=list.map((e,i)=>{const q=e.at?null:wall(e),n=e.out||[q.n[0],0,q.n[1]],two=e.rivets>1,k=e.size||1,[w,h]=rivetRules.SIZE[two?1:0].map((v,j)=>(e[j?'h':'w']||v)*k),a=(e.turn??(q?turns(q,e,w,h):0))*Math.PI/180,out=[n[0]*Math.cos(a)+n[2]*Math.sin(a),0,n[2]*Math.cos(a)-n[0]*Math.sin(a)],at=e.at||place(q,e.u,e.v,lies(q,e,out,w,h)+(e.out_||0));return Object.assign(rivetPlate({...e,rivets:two?2:1,w,h,...(e.tilt===undefined?{}:{roll:e.tilt*Math.PI/180}),at,out,seed:e.seed||i*3+5}),{entry:e,part:q?q.part:e.part||null,again:e.again??o.again??0,no:i});});
  // One solid with what it hangs on; no pick holds in it, nobody climbs onto it.
  const S=levelSolid(level,plates.map(P=>({part:P.part,F:(x,y,z,d)=>P.solid?P.F(x,y,z,d):d,kind:'bronze'}))),demo=level.demo;
  level.demo=(scene,p,fight)=>{const room=demo(scene,p,fight);S.attach();
    return rivetPlay(scene,p,fight,level,plates,o,room);};
  return level;
}
// For whoever places them by hand (a level editor): how far its rim stands off his rock at the worst place (m), on wall q: up to .6 it looks as if it had always hung there. rock: as in o.
rivetPlates.fit=(q,e,rock)=>{const l={walls:[q],surface(){},rayHit(){},demo(){}},r=rock||((q,u,v)=>journeyRock.at(q).high(u,v));rivetPlates(l,[{...e,wall:undefined}],{rock:r});const P=l.plates[0];let gap=-9;for(let i=0;i<24;i++){const t=i/12*Math.PI,a=Math.sin(t)*P.w*.97,x=P.world([a,Math.cos(t)*P.h*.97*(1-.25*Math.sin(t)**2),P.front(a)-rivetRules.T]);gap=Math.max(gap,x[0]*q.n[0]+x[2]*q.n[1]-r(q,x[0]*q.s[0]+x[2]*q.s[1],x[1]));}return gap;};
// To try them: a plate and a great one beside the first camp of The Veteran (?level=veteran&rivets=1; off by default).
rivetPlates.TRY=[{u:326.75,v:-523,rivets:1},{u:326.75,v:-533,rivets:2,size:.85}];
function rivetPlay(scene,p,fight,level,plates,o,room){
  const R=rivetRules,{hypot,min,max,random,sin}=Math,light=levelLight(level),sound=typeof rivetSound!=='undefined'?rivetSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);};
  for(const P of plates)Object.assign(P,{H:levelFrame(level,P.part),art:rivetArt(scene,P,light,level),slots:light.slots(1),back:v=>frameAt(P.H.fro,v)});
  let spots=0;for(const P of plates){P.first=spots;spots+=P.n;}const shine=shotShine(scene,spots),moved=()=>level.body?level.body.jolts.M:room.play&&room.play.M||room.giant&&room.giant.M||null,tug=()=>level.body?level.body.carry():(M=>M?M.tug():[0,0,0])(moved());
  const v3=a=>({x:a[0],y:a[1],z:a[2]}),fx=()=>room.fx,shake=k=>{if(room.shake)room.shake.k=max(room.shake.k||0,k);};
  // Dust runs down from behind it.
  function dust(P,n,wide=1){const f=fx();if(!f)return;for(let i=0;i<n;i++){const a=(random()*2-1)*P.w*wide,q=P.back(P.world([a,random()<.6?P.h:-P.h*.2,-.35])),d=frameWay(P.H.fro,P.out);f.dust(v3(q),{x:d[0],z:d[2]},1,{size:.35+.5*random(),life:1.4});if(i%2)f.chips(v3(q),{x:d[0],z:d[2]},2,{speed:.8,life:1.5,size:.035});}}
  function heard(P,e){
    const at=P.back(e.at),far=hypot(at[0]-p.x,at[1]-p.y-1,at[2]-p.z),big=P.n>1?1:.8;
    if(e.type==='rattle'){say('rattle',e.v,at,{pitch:P.n>1?.8:1});if(far<40)dust(P,1);}
    else if(e.type==='pop'){say('pop',1,at);say('knock',.9,at,{pitch:P.n>1?.8:1});const f=fx();if(f){const d=frameWay(P.H.fro,P.out);f.chips(v3(at),{x:d[0],z:d[2]},22,{size:.03,speed:5.5,life:1,tint:[1,.62,.22]});}fight.spark(new THREE.Vector3(...at),'rock',14);P.art.pop(e.i);}
    else if(e.type==='groan'){say('groan',big,at,{pitch:P.n>1?.82:1.1});dust(P,P.n>1?12:7);}
    else if(e.type==='slip'){say('groan',.7,at,{pitch:1.15});dust(P,6);}
    else if(e.type==='jam'){say('clang',.8*big,at,{pitch:P.n>1?.8:1.1});dust(P,10);shake(far<20?.5:.2);}
    else if(e.type==='tip'){say('tear',big,at,{pitch:P.n>1?.85:1.1});dust(P,P.n>1?20:12);shake(far<20?.7:.3);}
    else if(e.type==='fall')say('wind',.8*big,at);
    else if(e.type==='hit'){say('clang',e.v,at,{pitch:(P.n>1?.72:.95)*(.9+.2*random())});const f=fx();if(f&&far<80)f.chips(v3(at),{x:P.out[0],z:P.out[2]},16,{size:.06,speed:4,life:1.4});shake(far<30?.5:.15);}
    else if(e.type==='gone')say('deep',.7*big,at);
    else if(e.type==='hung')say('clang',.5,at,{pitch:1.2});
  }
  // Is a body in that solid? (His: the giant's or the room's metres.)
  const clear=P=>F=>{const m=P.H.to;for(const h of [.2,.7,1.2,1.7]){const q=frameAt(m,[p.x,p.y+h,p.z]);if(F(q[0],q[1],q[2],1)<.33)return false;}return true;};
  // ---------- what one can hit ----------
  const other=level.foes;
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const P of plates){if(!P.H.on())continue;const h=P.hit(frameAt(P.H.to,a),frameWay(P.H.to,d));if(h&&h.dist<(b?b.dist:Infinity))b={dist:h.dist,foe:P,plate:P,rivet:h.i,shut:true};}return b;},
    // (A pickaxe only makes it ring: it is a bullet that takes it off.)
    shoot(h,how){if(!h.plate)return other.shoot(h,how);if(how==='pick'){say('knock',.5,h.plate.back(h.plate.rivet(h.rivet)),{pitch:1.3});h.plate.burst=0;return false;}return h.plate.shot(h.rivet);}};
  // ---------- each step ----------
  function update(dt){
    room.update(dt);if(level.body&&level.body.S.wait)return;const T=tug();
    for(const P of plates){P.H.turn();if(!P.H.on())continue;const t=frameWay(P.H.to,T);P.step(dt,{tug:t,rock:P.H.F,clear:clear(P)});
      if(P.state==='hangs'&&P.inside(frameAt(P.H.to,[p.x,p.y+.9,p.z]))){if((P.shutIn=(P.shutIn||0)+dt)>R.FREE)P.left.forEach((on,i)=>{if(on)P.shot(i);});}else P.shutIn=0;
     for(const e of P.events.splice(0))heard(P,e);
      if(P.state==='gone'&&(P.soon?P.t>.3:P.again>0&&P.t>P.again)){const q=frameAt(P.H.to,[p.x,p.y+.9,p.z]);if(!P.behind(q,1.5)&&hypot(q[0]-P.at[0],q[1]-P.at[1],q[2]-P.at[2])>max(P.w,P.h)+R.NEAR){P.anew(true);P.soon=false;say('chain',.7,P.back(P.world([0,P.h,0])));}else P.t=P.soon?-.5:P.again-1;}}
    if(sound)sound.step(dt);
  }
  // (At once: only if nobody is where it is to hang; else as soon as he has gone.)
  const all=()=>{for(const P of plates){const q=frameAt(P.H.to,[p.x,p.y+.9,p.z]);if(P.behind(q,.8)){if(P.state==='gone'||P.state==='falls'||P.state==='tips'){P.state='gone';P.t=0;P.soon=true;/* (as soon as he is away) */}}else P.anew(false);}};
  function key(code){if(o.key&&code===o.key)all();if(code==='Minus')all();return room.key(code);}
  // ---------- each picture ----------
  let then=performance.now(),clock=0;
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;clock+=dt;room.view(camera);light.tick('plates',dt);light.step();camera.updateMatrixWorld();
    for(const P of plates){const on=P.H.on();P.art.draw(on,P.H.fro,dt,camera);const hangs=on&&(P.state==='hangs'||P.state==='slips'||P.state==='comes');for(let i=0;i<P.n;i++)shine.set(P.first+i,P.back(P.rivet(i)),P.head*1.5,hangs&&P.left[i]?1:0);
      // A little light of the last rivets on the iron and the rock round them.
      const i=P.left.indexOf(true);if(hangs&&i>=0){const q=P.rivet(i),e=[q[0]+P.out[0]*.55,q[1],q[2]+P.out[2]*.55],k=.8+.2*sin(clock*3.1+P.no);P.slots.set(0,P.back(e),4.6,[1.5*k,.68*k,.20*k],P.part&&{part:P.part,at:e});}else P.slots.set(0,null);}
    shine.view(camera,clock);
  }
  return Object.assign(Object.create(room),{update,key,view,plates,halt(){room.halt();if(sound)sound.halt();}});
}
if(typeof module!=='undefined')module.exports={rivetRules,rivetPlate,rivetPlates};
