'use strict';
// CLIMBING HIS MACHINES (wheel-rules.js) WHILE HE WALKS: how they take you along, what his step does to you, where you rest, what a fall is. wheelPlay: pure (Node-tested: wheel-tests.js); the room round it: wheel-room.js.
// Whoever hangs by a pick, or stands, goes along with the part his pick or his feet are on; the body stays upright. Nothing ever pushes him into anything: where there is no room for him it lets him go.
// p: the player's body as game.js keeps it. o: {level: space, F, machine, RESTS, still(q): it is rock there; climb(): the climbSystem; put(q): stand there {x,y,z,yaw,pitch}; from: which rest to begin at, t: when in his step}.
// body(dt): first of all in each step; drag: what acts on you now (climb.js: carry); free(dt): that, on a body that walks or flies; on(e, d): what the climbing tells; dark: 0..1: the short dark after a fall, or as you go to another place.
function wheelPlay(p,o){
  const R=wheelRules,C=carryRules,L=o.level,X=L.machine,{min,max,abs,hypot,exp,floor}=Math,M=carryMotion(),STILL=[0,0,0];
  // DEEP: a fall this deep is over (m); DARK, LIGHT: it gets dark and light again (s). SNUG: between two teeth, so near to the rim (m from the axle), nothing throws you off.
  const DEEP=7.5,DARK=.16,LIGHT=.3,SNUG=24.4,REST=['start','ledge','deck','wheel','roof'];
  const S={t:o.t??-5,M,rest:o.from||0,part:'',dark:0,fade:'',held:p.y,falls:0,time:0,runs:false,done:false,squeezed:0,aboard:0,was:true,gave:[0,0,0],air:0,here:0,torn:0,pull:C.NEAR,stood:0,thrown:0,freed:0,way:[0,0,0],parts:['',''],n3:[null,null],drag:STILL,next:0,landed:0,said:''};
  const hands=()=>o.climb().state.hands,hangs=()=>{const m=o.climb().state.mode;return m!=='free'&&m!=='mantle';};
  // ---------- his step: the moves come when wheelRules has them ----------
  // (Added so long before that they can be told: carryRules.WARN.)
  const LIST=R.MOVES,before=C.WARN+.35;
  function walks(dt){
    const i=S.next,n=floor(i/3),k=((i%3)+3)%3,at=n*R.AT.all+R.AT[LIST[k].name];
    if(at-S.t<before){if(at-S.t>-.5)M.add(LIST[k].q,max(0,at-S.t+dt));S.next++;}M.step(dt);
  }
  {let i=3*floor(S.t/R.AT.all);while(floor(i/3)*R.AT.all+R.AT[LIST[((i%3)+3)%3].name]<S.t+.02)i++;S.next=i;}
  // ---------- which part ----------
  const part=(x,y,z,near=.22)=>{const w=X.part(x,y,z);if(X.S.near>near)return 'rock';return L.stone(x,y,z)<X.S.near?'rock':w;};
  // ---------- they take you along ----------
  const q0={x:0,y:0,z:0};
  function along(dt){
    const c=o.climb(),s=c.state,t0=S.t-dt,t1=S.t;let n=0,dx=0,dy=0,dz=0;S.way[0]=S.way[1]=S.way[2]=0;S.part='';
    s.hands.forEach((h,i)=>{
      if(h.st!=='stuck'){S.parts[i]='';return;}
      // (A new bite: which part, and its way out in all three directions.)
      if(!S.parts[i]){S.parts[i]=part(h.at.x-h.n.x*.03,h.at.y,h.at.z-h.n.z*.03);}
      const w=S.parts[i];const {x,y,z}=h.at;
      if(w==='wheel'){const k=Math.sqrt(max(0,1-h.ny*h.ny)),v={x:h.n.x*k,y:h.ny,z:h.n.z*k};X.way(v,w,t0,t1);const l=hypot(v.x,v.z);if(l<.45){c.loosen(q=>q===h);S.parts[i]='';return;}h.n.x=v.x/l;h.n.z=v.z/l;h.ny=v.y;}
      X.go(h.at,w,t0,t1);dx+=h.at.x-x;dy+=h.at.y-y;dz+=h.at.z-z;n++;S.part=w;
    });
    const stands=p.ground&&(s.mode==='free'||s.footed);
    if(stands||s.mode==='mantle'){const w=part(p.x,p.y-.05,p.z,.35);if(stands||w!=='rock'&&w!=='still'){S.part=w;q0.x=p.x;q0.y=p.y;q0.z=p.z;X.go(q0,w,t0,t1);dx=q0.x-p.x;dy=q0.y-p.y;dz=q0.z-p.z;n=1;}if(s.mode==='mantle'&&s.mantle&&w===S.part){s.mantle.x+=dx;s.mantle.y+=dy;s.mantle.z+=dz;}}
    if(!n)return;dx/=n;dy/=n;dz/=n;S.way[0]=dx/dt;S.way[1]=dy/dt;S.way[2]=dz/dt;if(!dx&&!dy&&!dz){S.squeezed=0;return;}
    const K=L.space,x=p.x,y=p.y,z=p.z;p.x+=dx;p.y+=dy;p.z+=dz;if(!K.insideBody(p.x,p.y,p.z,1.8)){S.squeezed=0;return;}
    // No room for him there: a little aside, else it lets him go.
    if(K.pushOut(p.x,p.z,p.y+K.STEP,p.y+1.8,K.R)<.5&&!K.insideBody(K.pos[0],p.y,K.pos[1],1.8)){p.x=K.pos[0];p.z=K.pos[1];return;}
    p.x=x;p.y=y;p.z=z;if(!K.insideBody(x,y,z,1.8))return;if(S.squeezed>.12){S.freed++;S.squeezed=0;out();}else S.squeezed+=dt;
  }
  function out(){const c=o.climb();if(c.active)c.fling({x:3.2,y:1,z:0});else Object.assign(p,{vx:3.2,vy:1,vz:0,ground:false,fling:true,ropeFling:true});L.space.free(p,1.8);}
  // ---------- what his step does to you ----------
  // Wood, rope and chain hold a firm pick fast. On iron the pick sits behind an edge or a rivet: IRON: so much of the pull is left along it; and at the end of a hold it catches. On rock: all of it, as on his leg.
  const v3=[0,0,0],IRON=.5;
  function pulls(){
    const d=M.S.drag,q=o.climb().state,c=q.carry,goes=c&&(c.u||c.w);S.drag=d;if(!goes&&!d[0]&&!d[1]&&!d[2]||!hangs())return;let n=0,iron=false,stop=false,h0=null;
    for(let i=0;i<2;i++){
      const h=q.hands[i],w=S.parts[i];if(h.st!=='stuck'||!h.deep)continue;h0=h;
      if(w==='chain'||w==='still'&&fast(h)){S.drag=STILL;if(goes)c.u=c.w=0;return;}
      if(w==='rock'||!w){n++;continue;}iron=true;
      // Where it goes to next: with what it slides already, or as it is pulled.
      const nx=h.n.x,nz=h.n.z,a=d[0]*nx+d[2]*nz,s=q.n||h.n;let x=d[0]-a*nx,y=d[1],z=d[2]-a*nz;if(goes){x=s.z*c.u;y=c.w;z=-s.x*c.u;}const e=hypot(x,y,z);if(e<.02)continue;const k=(.17+(goes?.10*e:0))/e;x=h.at.x+x*k;y=h.at.y+y*k;z=h.at.z+z*k;
      if(abs(X.F(x,y,z))>.12||!X.holds(x+nx*.02,y,z+nz*.02,h.n))stop=true;
    }
    if(!iron||n)return;const nx=h0.n.x,nz=h0.n.z,a=d[0]*nx+d[2]*nz,k=stop?0:IRON;if(stop&&goes)c.u=c.w=0;v3[0]=a*nx+(d[0]-a*nx)*k;v3[1]=d[1]*k;v3[2]=a*nz+(d[2]-a*nz)*k;S.drag=v3;
  }
  const fast=h=>{X.still(h.at.x,h.at.y,h.at.z);return X.S.piece&&X.S.piece.mat==='wood';};
  // On your feet, in the air: as carryPlay.free (carry.js). Safe without a hold: the ledge you begin on, the planks over the wheel, and well in between two teeth.
  // (Where one rests his step throws nobody: the ledges, the planks before the rod, those at the top, and between two teeth.)
  const safe=()=>S.part==='rock'||S.part==='still'||S.part==='wheel'&&hypot(p.y-R.AXLE[1],p.z-R.AXLE[2])<SNUG;
  function free(dt){
    const d=M.S.drag,k=S.torn>0?S.pull:1;S.torn-=dt;
    if(!p.ground){for(const [a,i] of [['vx',0],['vy',1],['vz',2]])p[a]+=d[i]*k*.6*dt;return;}
    p.eyeV+=d[1]*C.BOB*dt;const e=hypot(d[0],d[2]);if(e<=C.FEET)return;const x=d[0]/e,z=d[2]/e,K=L.space;
    if(e>C.OFF&&S.stood>C.BALANCE&&!safe()&&!K.insideBody(p.x+x*.3,p.y+.25,p.z+z*.3,1.5)){Object.assign(p,{vx:x*C.TOSS+S.way[0],vy:C.HOP,vz:z*C.TOSS+S.way[2],ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});S.torn=C.CATCH;S.pull=C.AWAY;S.thrown++;if(o.thrown)o.thrown();return;}
    if(K.floorAt(p.x+x*C.EDGE,p.z+z*C.EDGE,p.y)>p.y-.5){const q=(e-C.FEET)*C.STAGGER*.6*dt;p.vx+=x*q;p.vz+=z*q;}else{const v=p.vx*x+p.vz*z;if(v>0){p.vx-=x*v;p.vz-=z*v;}}
  }
  // From the climbing: torn off, a jump: what it stood on or hung from still gives it its speed.
  function on(e,d){
    if(e==='swept'){S.torn=d.why==='edge'?0:C.CATCH;S.pull=C.NEAR;if(d.why==='stand')S.stood=C.BALANCE+1;}
    if(e==='launch'||e==='hop'||e==='swept'){p.vx+=S.way[0];p.vy+=max(0,S.way[1])*.6;p.vz+=S.way[2];}
  }
  // ---------- where you rest ----------
  // On the wheel: between two teeth, beside the rod, wherever these are just now.
  const W=wheelShape.W;
  function tooth(k=0){
    let f=X.S.turn+R.FIRST;f-=R.STEP*Math.floor((f-R.FIRST+.02)/R.STEP);f+=k*R.STEP;const r=22.9,a=1.75,c=Math.cos(f),s=Math.sin(f),z=R.AXLE[2]+r*c-a*s,y=R.AXLE[1]+r*s+a*c;return {x:5,y:L.space.floorAt(5,z,y+.4,.3),z,yaw:Math.PI/2,pitch:.05};
  }
  const place=i=>i===3?tooth(0):L.LEDGES[i];
  // Which rest is under your feet, or -1.
  function at(){
    if(!p.ground)return -1;const w=S.part;if(w==='rock'||w==='still'){for(const i of [0,1,2,4]){const q=L.LEDGES[i];if(abs(p.y-q.y)<.7&&hypot(p.x-q.x,p.z-q.z)<q.wide)return i;}return -1;}
    if(w==='wheel'&&hypot(p.y-R.AXLE[1],p.z-R.AXLE[2])>W.ROOT-.4&&p.z>0)return 3;return -1;
  }
  const back=()=>{S.fade=S.fade||'out';};
  function step(dt){
    S.t+=dt;X.set(S.t);walks(dt);
    if(S.fade==='out'){S.dark=min(1,S.dark+dt/DARK);if(S.dark>=1){S.fade='in';S.parts[0]=S.parts[1]='';S.stood=S.air=0;S.torn=0;S.way=[0,0,0];S.drag=STILL;o.put(place(S.rest));S.held=p.y;S.air=0;}}
    else if(S.fade==='in'){S.dark=max(0,S.dark-dt/LIGHT);if(!S.dark)S.fade='';}
    const was=p.ground;along(dt);pulls();
    // (A jump from the ground of a part that moves.)
    const c=o.climb();if(S.was&&!was&&p.vy>3&&!c.active&&!p.fling){p.vx+=S.gave[0];p.vy+=max(0,S.gave[1])*.6;p.vz+=S.gave[2];}S.was=p.ground;S.gave=[...S.way];
    S.stood=p.ground&&!c.active?S.stood+dt:0;
    if(p.ground||c.active)S.held=p.y;const i=at();if(i>=0&&S.fade!=='out'){if(i>S.rest||i<S.rest&&i<3&&S.stood>1)S.rest=i;S.here=i;}else S.here=-1;
    // (Once you hang on the wheel, that is where you begin again.)
    S.aboard=S.part==='wheel'?S.aboard+dt:0;if(S.aboard>1.5&&S.rest<3)S.rest=3;
    if(!S.fade&&S.held-p.y>DEEP){S.falls++;S.fade='out';}
    // The clock runs from your first move until you are through the door.
    if(!S.runs&&!S.done&&(hypot(p.vx,p.vz)>.5||c.active))S.runs=true;if(S.runs&&!S.done)S.time+=dt;
    const D=L.DOOR,a=(p.x-D.x)*D.n[0]+(p.z-D.z)*D.n[1],b=abs(-(p.x-D.x)*D.n[1]+(p.z-D.z)*D.n[0]);if(!S.done&&p.ground&&p.y>R.AXLE[1]+20&&a<.3&&b<1.4){S.done=true;S.runs=false;}
  }
  // ---------- for the small picture of his legs (giant-gauge.js) ----------
  const G={name:'',near:0,on:false,to:null,left:1,soft:false};
  function sign(){
    const q=M.tell(),{s}=R.when(S.t),k=s<R.AT.stand?1:0;Object.assign(G,{name:q?q.name:'',near:q?q.near:0,on:!!q&&q.on,to:q?q.to:null,left:0});
    if(!G.name){if(k)G.name=s<R.AT.forward?'forward':'down';else G.left=max(0,min(1,(R.AT.all-s-C.WARN)/(R.STAND-C.WARN)));}return G;
  }
  // His feet: y: how high the one on this side is, ahead: before the other, y2: the other's (m).
  function feet(){
    const {s}=R.when(S.t),e=R.ease,f=e(R.AT.forward,R.AT.forward+2,s),b=e(R.IN.at,R.IN.at+R.IN.T,s),up=e(0,1.9,s)*(1-e(R.AT.down,R.AT.lands,s)),k=(s-R.IN.at)/R.IN.T;return {y:up*11,ahead:-6+12*f-12*b,y2:k>0&&k<1?8*Math.sin(Math.PI*k):0};
  }
  function restart(){Object.assign(S,{rest:0,falls:0,time:0,runs:false,done:false});S.fade='out';}
  X.set(S.t);
  return Object.assign(S,{body:step,free,on,sign,feet,back,restart,place,at,partAt:part,share:d=>C.share(M.throws(d)),REST,go(i){S.rest=max(0,min(4,i));S.fade='out';}});
}
