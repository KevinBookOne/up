'use strict';
// CLIMBING ON HIS PARTS (kit-shape.js: the mechanism X): how they take you along, throw you, push you aside; where you rest, what a fall is, his walk. partPlay: pure (Node: tests/parts/kit-world.js); the room round it: kit.js.
// Whoever hangs by a pick, or stands, goes along with what his pick or his feet are on; the body stays upright. Nothing ever pushes him into anything: where there is no room for him it lets him go.
// p: the player's body as game.js keeps it. o: {level, X, room, climb(): the climbSystem, put(q): stand there {x,y,z,yaw,pitch}, tell(what, d): 'thrown', 'freed', 'pushed', 'loose', 'knock', 'slack', 'rest', 'fall', 'done'}.
// body(dt): first of all in each step; drag: his walk's pull on who hangs (climb.js: carry); free(dt): what acts on a body that walks or flies; on(e, d): what the climbing tells; dark: 0..1: the short dark after a fall.
function partPlay(p,o){
  const {min,max,abs,hypot,cos,sin,sqrt}=Math,L=o.level,X=o.X,room=o.room,K=L.space,MX=X.M,STILL=[0,0,0],tell=o.tell||(()=>{});
  // MOST: nothing throws you faster (m/s); DEEP: a fall this deep is over (m); DARK, LIGHT: it gets dark and light again (s); TIGHT: so long without room before it lets you go (s); LIFTED: the floor lifts you so far over your pick before that comes out (m); STEEP: a floor that moves and leans more than this (its normal's y) you slip off; SHAKEN: how fast a light pick slides when all shakes (m/s); SOFT: so fast he is moved out of the way of what is suddenly there (m/s), besides its own speed.
  const MOST=room.most||26/* ONETENDON */,DEEP=room.deep||7.5,DARK=.16,LIGHT=.3,TIGHT=.12,LIFTED=.9,STEEP=.88,SHAKEN=.9,SOFT=6.5,H=1.8,C=typeof carryRules!=='undefined'?carryRules:null;
  const M=room.walks&&C?carryMotion():null,rests=room.rests||[{x:0,y:0,z:1}],end=room.end;MX.walk=M;
  // LOW: whoever falls below this has fallen, however deep it was (m).
  const LOW=room.low??Math.min(...[...rests,...(room.ledges||[])].filter(q=>!q.on).map(q=>q.y),1e3)-8;
  const S={t:0,M,rest:0,here:-1,part:'',dark:0,fade:'',held:p.y,falls:0,time:0,runs:false,done:false,tight:0,thrown:0,freed:0,pushed:0,torn:0,pull:1,stood:0,way:[0,0,0],drag:STILL,calm:0,shake:0,shakes:null,floor:null,glide:null,at:[null,null],bites:[null,null],wasOn:null,was:'ground',wasV:[0,0,0],hits:{},jumped:false,last:null,veer:0/* CAROUSEL */};
  const hands=()=>o.climb().state.hands;
  // ---------- his walk ----------
  // (Each move is added so long before that one can tell: carryRules.WARN.)
  const LIST=room.walk||[['up',8,1],['forward',10,1],['down',8,7]];let next=0,due=1.5;
  function walks(dt){
    if(!M)return;due-=dt;if(due<=C.WARN+.3){const [w,m,s=1]=LIST[next%LIST.length],q=C.go(w,m);M.add(q,max(0,due));due+=q.end+s;next++;}M.step(dt);
  }
  // ---------- what the mechanism feels ----------
  const you={on:[],stands:'',x:0,y:0,z:0,vx:0,vy:0,vz:0,weight:1,ground:true,hangs:false,load:{},hit:{},used(){you.hit=S.hits={};}};
  function feel(){
    const s=o.climb().state;you.on=[];you.load={};you.stands='';let n=0;
    s.hands.forEach((h,i)=>{if(h.st!=='stuck')return;n++;const w=S.at[i];if(w)you.on.push(entry(h,i,w));});
    const stands=p.ground&&(s.mode==='free'||s.footed);if(stands){const w=under();if(w){you.stands=w.b.id;you.load[w.b.id]=1;}}else for(const q of you.on)you.load[q.body]=(you.load[q.body]||0)+1/n;
    you.x=p.x;you.y=p.y;you.z=p.z;you.ground=!!p.ground;you.hangs=s.mode!=='free'&&s.mode!=='mantle'&&!s.footed;
    const w=S.way,v=s.mode==='free'?[p.vx+(stands?w[0]:0),(p.ground?0:p.vy)+(stands?w[1]:0),p.vz+(stands?w[2]:0)]:[s.v.x+w[0],s.v.y+w[1],s.v.z+w[2]];
    you.hit=S.hits;const h=Object.values(S.hits)[0];[you.vx,you.vy,you.vz]=h||v;
  }
  const entry=(h,i,w)=>({body:w.b.id,x:h.at.x,y:h.at.y,z:h.at.z,firm:!!h.deep,hand:i});
  // What the feet are on, a pick is in: unless the rock is nearer.
  function under(){const w=X.whose(p.x,p.y-.05,p.z,.35,true);return w&&L.stone(p.x,p.y-.05,p.z)>=X.S.near-.02?w:null;}
  function struck(h){const w=X.whose(h.at.x-h.n.x*.02,h.at.y,h.at.z-h.n.z*.02,.25);return w&&L.stone(h.at.x,h.at.y,h.at.z)>=X.S.near-.02?w:null;}
  // ---------- what it can do to him ----------
  function those(which,f){const h=o.climb().state.hands,t=typeof which==='function'?which:q=>q.body===which;let n=0;h.forEach((q,i)=>{if(q.st==='stuck'&&S.at[i]&&t(entry(q,i,S.at[i]))){n++;f(q,i);}});return n;}
  const told=(how,h,i)=>tell(how,{i,at:{...h.at},n:{...h.n}}),pull=(which,how)=>those(which,(h,i)=>{told(how,h,i);o.climb().loosen(q=>q===h);});
  MX.loose=w=>pull(w,'loose');MX.knock=w=>pull(w,'knock');MX.slack=w=>those(w,(h,i)=>{if(h.deep){h.deep=false;told('slack',h,i);}});
  // The view trembles, k 0..1; of: who hangs by one light pick in one of these bodies slides down.
  MX.press=v=>{p.eyeV=(p.eyeV||0)-v;};/* PISTONS: his knees give as something shoots up under him (m/s) */
  MX.shake=(k,of=null)=>{if(k>=S.shake)S.shake=k;if(of&&k>0)S.shakes={k,of};};
  // Out of it, at that speed; for half a second that body is not in his way.
  MX.toss=(v,id,s=.5)=>{if(!v.every(Number.isFinite))return;const c=o.climb(),b=X.by[id],l=max(1,hypot(...v)/MOST),q={x:v[0]/l,y:v[1]/l,z:v[2]/l};if(b)b.off=s;if(c.active)c.fling(q);else Object.assign(p,{vx:q.x,vy:q.y,vz:q.z,ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});S.wasOn=null;S.at[0]=S.at[1]=null;S.bites[0]=S.bites[1]=null;tell('thrown',{v:hypot(...v)/l});};
  // ---------- letting go: with the speed of what one hung on, or stood on ----------
  function fly(w,jumped,q){
    const W=S.way;let v=[W[0],W[1]>0?W[1]:W[1]*.5,W[2]],own=false;
    if(room.fling){const r=room.fling(MX,{body:w.b.id,x:q.x,y:q.y,z:q.z,v:[...W],jumped});if(r){v=Array.isArray(r)?r:r.v||v;S.calm=r.free||0;own=true;}}
    if(!v.every(Number.isFinite))v=[0,0,0];if(own&&jumped){p.vx=v[0];p.vy=max(p.vy,v[1]);p.vz=v[2];}else{p.vx+=v[0];p.vy+=v[1];p.vz+=v[2];}
    const l=hypot(p.vx,p.vy,p.vz);if(l>MOST){p.vx*=MOST/l;p.vy*=MOST/l;p.vz*=MOST/l;}const e=hypot(...v);if(e>1.2){p.fling=p.ropeFling=true;p.skid=p.sliding=false;}if(e>5)tell('thrown',{v:e});
  }
  // ---------- they take you along ----------
  const q0={x:0,y:0,z:0},n3={x:0,y:0,z:0};
  // How fast a place in it goes (m/s).
  function point(w,q,dt){const a={x:q.x,y:q.y,z:q.z};if(w.b.jumped||!X.go(a,w))return STILL;return [(a.x-q.x)/dt,(a.y-q.y)/dt,(a.z-q.z)/dt];}
  function along(dt){
    const c=o.climb(),s=c.state;let n=0,dx=0,dy=0,dz=0,turn=0,on=null;
    s.hands.forEach((h,i)=>{
      if(h.st!=='stuck'){S.at[i]=S.bites[i]=null;return;}
      // (A new bite: whose; the pick is still where it was before the step.)
      if(!S.bites[i]||S.bites[i]!==h.bite){S.bites[i]=h.bite={};const w=S.at[i]=h.w0||null;h.w0=null;if(w){S.hits[w.b.id]=S.hits[w.b.id]||[...S.wasV];const v=point(w,h.at,dt);if(s.mode==='hang'){s.v.x-=v[0];s.v.y-=v[1];s.v.z-=v[2];}}}
      const w=S.at[i];if(!w){n++;return;}
      const {x,y,z}=h.at;if(w.b.jumped||w.b.gone||w.b.off>0||!X.go(h.at,w)){c.loosen(q=>q===h);S.at[i]=null;return;}
      let slip=w.f.slip;const e=S.shakes;if(e&&!h.deep&&c.stuck===1&&e.of.includes(w.b.id))slip=max(slip,e.k*SHAKEN);
      if(slip&&!s.footed){const a={...h.at};if(w.r||L.F(a.x+h.n.x*.1,a.y-.12,a.z+h.n.z*.1)>0)X.slide(a,w,slip*dt);if(!w.r){const u=X.whose(a.x-h.n.x*.03,a.y,a.z-h.n.z*.03,.12);if(!u||!u.f.hold){told('loose',h,i);c.loosen(q=>q===h);S.at[i]=null;return;}}if(!K.insideBody(p.x,p.y+a.y-h.at.y,p.z,H))Object.assign(h.at,a);}
      // Its way out turns with it; a thin one is held from any side: only round the upright.
      if(w.f.thin){const a=w.b.spin,A=cos(a),B=sin(a),nx=h.n.x*A+h.n.z*B,nz=-h.n.x*B+h.n.z*A;h.n.x=nx;h.n.z=nz;}
      else{const k=sqrt(max(0,1-h.ny*h.ny));n3.x=h.n.x*k;n3.y=h.ny;n3.z=h.n.z*k;X.way(n3,w);const l=hypot(n3.x,n3.z);if(l<.45&&n3.y>0){c.loosen(q=>q===h);S.at[i]=null;return;}if(l>.2){h.n.x=n3.x/l;h.n.z=n3.z/l;}h.ny=n3.y;}
      dx+=h.at.x-x;dy+=h.at.y-y;dz+=h.at.z-z;turn+=w.b.spin;n++;on=w;
    });
    if(n){dx/=n;dy/=n;dz/=n;turn/=n;}
    // On his feet: with the floor. Does he hold on to something else, a pick counts more: the floor goes away under him, or lifts him (lifted).
    let floor=S.floor;if(floor&&floor.b.jumped)floor=null;const holds=n>0&&!!floor&&!s.hands.every((h,i)=>h.st!=='stuck'||S.at[i]&&S.at[i].b===floor.b);
    if(floor&&!holds){
      if(S.was==='air'&&!c.active){S.hits[floor.b.id]=S.hits[floor.b.id]||[...S.wasV];const v=point(floor,p,dt);p.vx-=v[0];p.vz-=v[2];}
      q0.x=p.x;q0.y=p.y;q0.z=p.z;X.go(q0,floor);dx=q0.x-p.x;dy=q0.y-p.y;dz=q0.z-p.z;turn=floor.b.spin;on=floor;
    }else if(!n)dx=dy=dz=turn=0;
    // (Climbing onto it: the edge goes on while one does.)
    const m=s.mode==='mantle'&&s.mantle;if(m&&m.w){const w=m.w;if(!w.b.jumped){q0.x=m.x;q0.y=m.y;q0.z=m.z;X.go(q0,w);dx=q0.x-m.x;dy=q0.y-m.y;dz=q0.z-m.z;m.x=q0.x;m.y=q0.y;m.z=q0.z;turn=w.b.spin;on=w;}}
    S.part=on?on.b.id:floor?floor.b.id:'';if(on&&on.b.soft&&!on.b.jumped){S.veer+=(turn/dt-S.veer)*(1-Math.exp(-dt/on.b.soft));turn=S.veer*dt;}else if(S.veer){S.veer*=Math.exp(-dt/.25);if(abs(S.veer)<.002)S.veer=0;turn+=S.veer*dt;}/* CAROUSEL: a wheel that lies takes the view round softly, and lets it go softly */if(turn)p.yaw+=turn;const x=p.x,y=p.y,z=p.z;
    if(dx||dy||dz){
      p.x+=dx;p.y+=dy;p.z+=dz;if(K.insideBody(p.x,p.y,p.z,H)&&!K.insideBody(x,y,z,H)){
        // No room for him there: a little aside, else he stays behind for a moment.
        if(!(K.pushOut(p.x,p.z,p.y+K.STEP,p.y+H,K.R)<.5&&!K.insideBody(K.pos[0],p.y,K.pos[1],H))){p.x=x;p.y=y;p.z=z;}
        if(p.x===x&&p.y===y&&p.z===z&&on.b.tows&&n&&!floor)tow(dt,x+dx,y,z+dz);// PENDULUM: his feet still on a ledge: the pick pulls him over its edge
      }}
    if(holds){
      const f=K.floorAt(p.x,p.z,p.y);if(f>p.y&&!K.insideBody(p.x,f,p.z,H))p.y=f;
      const e=p.y+1.68;s.hands.forEach((h,i)=>{if(h.st==='stuck'&&(e-h.at.y>LIFTED||hypot(h.at.x-p.x,h.at.y-e,h.at.z-p.z)>1.95)){told('loose',h,i);c.loosen(q=>q===h);}});
    }
    aside(dt,!on);
    // (Pushed away from what he holds: the arm is only so long.)
    if(s.mode!=='free'&&s.mode!=='mantle')s.hands.forEach((h,i)=>{if(h.st==='stuck'&&hypot(h.at.x-p.x,h.at.y-p.y-1.68,h.at.z-p.z)>2.15){told('loose',h,i);c.loosen(q=>q===h);}});
    if(on){S.way[0]=(p.x-x)/dt;S.way[1]=(p.y-y)/dt;S.way[2]=(p.z-z)/dt;}else S.way[0]=S.way[1]=S.way[2]=0;S.wasOn=on;
  }
  // (PENDULUM. A body that says tows: along with it on the level, and by the arm over the edge.)
  function tow(dt,x,y,z){const h=hands().find((q,i)=>q.st==='stuck'&&S.at[i]);if(!h)return;const a=h.at.x-x,b=h.at.z-z,l=hypot(a,b),k=l>.35?min(l-.35,SOFT*dt)/l:0;for(const [u,v] of [[x+a*k,z+b*k],[x,z],[p.x+a*k,p.z+b*k]])if(!K.insideBody(u,y,v,H)){p.x=u;p.z=v;return;}}
  // Before it moves: what the feet stand on, what a new pick is in, which edge he climbs onto: as they lie now.
  function before(){
    const s=o.climb().state;S.floor=p.ground&&(s.mode==='free'||s.footed)?under():null;
    s.hands.forEach((h,i)=>{if(h.st==='stuck'&&(!S.bites[i]||S.bites[i]!==h.bite))h.w0=struck(h);});const m=s.mantle;if(s.mode==='mantle'&&m&&!('w' in m))m.w=X.whose(m.x,m.y-.05,m.z,.3,true);
  }
  // Out of something, a few steps long: straight to a place that is free, then off with speed v.
  function gliding(dt){
    const g=S.glide,x=g.x-p.x,y=g.y-p.y,z=g.z-p.z,d=hypot(x,y,z),k=min(1,(SOFT+2)*dt/(d||1));p.x+=x*k;p.y+=y*k;p.z+=z*k;p.vx=p.vy=p.vz=0;p.ground=false;S.held=p.y;if(k<1&&(g.t-=dt)>0)return;
    S.glide=null;Object.assign(p,{vx:g.v.x,vy:g.v.y,vz:g.v.z,ground:false,fling:true,ropeFling:true});
  }
  // It has come where he is: aside with him, up or down, step by step; without room it lets him go.
  function aside(dt,free){
    L.soft=SOFT*dt;if(!K.insideBody(p.x,p.y,p.z,H)){S.tight=0;return;}const x=p.x,y=p.y,z=p.z,s=o.climb().state;S.pushed++;let to=null;
    const go=f=>{if(!K.insideBody(x,f,z,H))to=[x,f,z];else if(K.pushOut(x,z,f+K.STEP,f+H,K.R)<.6&&!K.insideBody(K.pos[0],f,K.pos[1],H))to=[K.pos[0],f,K.pos[1]];return to;};
    for(const d of [0,-.06,.06,-.15,.15,-.3,.3])if(!(d<0&&p.ground)&&go(y+d))break;
    if(to){
      S.tight=0;const a=to[0]-x,c=to[1]-y,b=to[2]-z,l=hypot(a,b),e=hypot(a,b,c),w=l<1e-5?null:X.whose(x-a/l*.3,y+1,z-b/l*.3,.8,true)||X.whose(x,y+.5,z,.9,true),v=w?point(w,{x,y:y+1,z},dt):STILL;
      // (As fast as it comes, and SOFT more: he is out of its way in a few steps.)
      const soft=L.soft=SOFT*dt+hypot(...v)*dt*1.1,k=min(1,soft/(e||1));p.x+=a*k;p.y+=c*k;p.z+=b*k;L.soft=max(0,soft-e*k);if(!free||s.mode!=='free'||!w)return;
      // In the air, on his feet: it gives him its speed, that way.
      const u=min(14,(v[0]*a+v[2]*b)/l),now=(p.vx*a+p.vz*b)/l;if(u>now+.1){p.vx+=a/l*(u-now);p.vz+=b/l*(u-now);if(u>3){p.fling=p.ropeFling=true;p.ground=false;p.vy=max(p.vy,1.5);tell('pushed',{v:u});}}
      return;
    }
    if((S.tight+=dt)<TIGHT)return;S.tight=0;S.freed++;const c=o.climb(),q={x,y,z};
    if(K.free(q,H)&&hypot(q.x-x,q.y-y,q.z-z)<2){const a=q.x-x,b=q.z-z,e=hypot(a,b)||1,v={x:a/e*3,y:1,z:b/e*3};if(c.active)c.fling(v);S.glide={x:q.x,y:q.y,z:q.z,v,t:.4};S.wasOn=null;S.at[0]=S.at[1]=null;tell('freed',{});}
    else if(!S.fade){S.falls++;S.fade='out';tell('freed',{});}
  }
  // ---------- his walk, on who hangs ----------
  // Wood, rope and a body that says so hold a firm pick fast; on iron half of the pull is left along it, and never over the edge of what holds; on rock all of it, as on his leg.
  const v3=[0,0,0];
  function pulls(){
    if(!M){S.drag=STILL;return;}const d=M.S.drag,q=o.climb().state,c=q.carry,goes=c&&(c.u||c.w);S.drag=S.calm>0?STILL:d;if(!goes&&!d[0]&&!d[1]&&!d[2]||q.mode==='free'||q.mode==='mantle')return;let n=0,iron=null,stop=false;
    for(let i=0;i<2;i++){
      const h=q.hands[i],w=S.at[i];if(h.st!=='stuck'||!h.deep)continue;if(!w){n++;continue;}if(!w.b.drag||w.r||w.f.kind==='wood'||w.f.kind==='rope'){S.drag=STILL;if(goes)c.u=c.w=0;return;}iron=h;
      const nx=h.n.x,nz=h.n.z,a=d[0]*nx+d[2]*nz,s=q.n||h.n;let x=d[0]-a*nx,y=d[1],z=d[2]-a*nz;if(goes){x=s.z*c.u;y=c.w;z=-s.x*c.u;}const e=hypot(x,y,z);if(e<.02)continue;const k=(.17+(goes?.10*e:0))/e,u=X.whose(h.at.x+x*k,h.at.y+y*k,h.at.z+z*k,.12);if(!u||!u.f.hold)stop=true;
    }
    if(!iron||n)return;const nx=iron.n.x,nz=iron.n.z,a=d[0]*nx+d[2]*nz,k=stop?0:.5;if(stop&&goes)c.u=c.w=0;v3[0]=a*nx+(d[0]-a*nx)*k;v3[1]=d[1]*k;v3[2]=a*nz+(d[2]-a*nz)*k;S.drag=v3;
  }
  // On your feet, in the air: a floor that leans, what the mechanism pushes (M.push), his walk, as carryPlay.free (carry.js).
  function free(dt){
    if(p.ground&&S.floor){const g=K.grad(p.x,p.y+.03,p.z);if(g[1]>.3&&g[1]<STEEP){p.vx+=g[0]*36*dt;p.vz+=g[2]*36*dt;}}
    const u=MX.push;if(u&&u.every(Number.isFinite)){p.vx+=u[0]*dt;p.vz+=u[2]*dt;if(!p.ground){p.vy+=u[1]*dt;p.fling=p.ropeFling=true;}else if(u[1]>20.5){p.ground=false;p.grace=0;p.fling=p.ropeFling=true;p.vy=max(0,p.vy)+u[1]*dt;}}
    if(!M||S.calm>0)return;const d=M.S.drag,k=S.torn>0?S.pull:1;S.torn-=dt;
    if(!p.ground){for(const [a,i] of [['vx',0],['vy',1],['vz',2]])p[a]+=d[i]*k*.6*dt;return;}
    p.eyeV=(p.eyeV||0)+d[1]*C.BOB*dt;const e=hypot(d[0],d[2]);if(e<=C.FEET)return;const x=d[0]/e,z=d[2]/e;
    // (Where one rests his step throws nobody.)
    if(e>C.OFF&&S.stood>C.BALANCE&&S.here<0&&!K.insideBody(p.x+x*.3,p.y+.25,p.z+z*.3,1.5)){Object.assign(p,{vx:x*C.TOSS+S.way[0],vy:C.HOP,vz:z*C.TOSS+S.way[2],ground:false,grace:0,fling:true,ropeFling:true,skid:false,sliding:false});S.wasOn=null;S.torn=C.CATCH;S.pull=C.AWAY;S.thrown++;tell('thrown',{v:C.TOSS});return;}
    if(K.floorAt(p.x+x*C.EDGE,p.z+z*C.EDGE,p.y)>p.y-.5){const q=(e-C.FEET)*C.STAGGER*.6*dt;p.vx+=x*q;p.vz+=z*q;}else{const v=p.vx*x+p.vz*z;if(v>0){p.vx-=x*v;p.vz-=z*v;}}
  }
  function on(e,d){if(e==='swept'&&C){S.torn=d.why==='edge'?0:C.CATCH;S.pull=C.NEAR;}if(e==='launch'||e==='hop')S.jumped=true;}
  // ---------- where you rest ----------
  const spot=q=>{const e={...q,yaw:q.yaw||0,pitch:q.pitch||0};if(q.on)[e.x,e.y,e.z]=X.world(q.on,[q.x,q.y,q.z]);return e;};
  const place=i=>{const q=spot(rests[i]),f=K.floorAt(q.x,q.z,q.y+.5,.3);return {...q,y:f>q.y-1.2?f:q.y};};
  // (A rest on a ledge counts all over that ledge, unless it says how wide: r.)
  const over=(q,x,z,g)=>abs(x-q.x)<=q.w/2+g&&abs(z-q.z)<=q.d/2+g,LEDGE=rests.map(q=>q.on||q.r?null:(room.ledges||[]).find(l=>abs(l.y-q.y)<.5&&over(l,q.x,q.z,0))||null);
  function at(){if(p.ground)for(let i=rests.length-1;i>=0;i--){const q=spot(rests[i]),l=LEDGE[i];if(abs(p.y-q.y)<.7&&(l?over(l,p.x,p.z,.25):hypot(p.x-q.x,p.z-q.z)<(q.r||1.2)))return i;}return -1;}
  // (M.home: the mechanism itself sends him back there: a fall, as he counts it.)
  const back=()=>{S.fade=S.fade||'out';};MX.home=()=>{if(S.fade)return;S.falls++;back();};
  function lay(){
    o.climb().reset();Object.assign(S,{wasOn:null,was:'ground',stood:0,torn:0,calm:0,tight:0,drag:STILL,hits:{},jumped:false,shakes:null,floor:null,glide:null,veer:0});L.gliding=false;S.at[0]=S.at[1]=S.bites[0]=S.bites[1]=null;S.way=[0,0,0];S.wasV=[0,0,0];MX.push=null;X.focus(p.x,p.y+1,p.z);
    if(room.back){room.back(MX,S.rest);X.again();}
    // (Something stands there just now: beside it.)
    const q=place(S.rest);if(K.insideBody(q.x,q.y,q.z,H))K.free(q,H);o.put(q);S.held=p.y;
  }
  function step(dt){
    S.t+=dt;walks(dt);if(S.calm>0)S.calm-=dt;S.shake*=Math.exp(-dt*5);if(S.shake<.01)S.shake=0;
    if(S.fade==='out'){S.dark=min(1,S.dark+dt/DARK);if(S.dark>=1){S.fade='in';if(S.anew){S.anew=false;X.start();}lay();}}
    else if(S.fade==='in'){S.dark=max(0,S.dark-dt/LIGHT);if(!S.dark)S.fade='';}
    L.gliding=!!S.glide;if(S.glide){feel();X.focus(p.x,p.y+1,p.z);X.advance(dt,you);if(!S.fade)gliding(dt);return;}
    const c=o.climb(),s=c.state;
    // Since the last step he has let go, or has jumped off it, or walked over its edge.
    const left=()=>{
      // (Dragged along on his feet: let go he runs on.)
      if(S.wasOn&&s.mode==='free'&&p.ground&&S.was==='hang'){const v=S.way;if(hypot(v[0],v[2])>2&&!(S.floor&&S.floor.b===S.wasOn.b)){p.vx+=v[0];p.vz+=v[2];p.skid=true;}S.wasOn=null;}
      if(S.wasOn&&s.mode==='free'&&!p.ground){fly(S.wasOn,S.jumped||p.vy>3,S.last||p);S.wasOn=null;}};left();S.jumped=false;
    X.focus(p.x,p.y+1,p.z);feel();before();S.shakes=null;X.advance(dt,you);left();along(dt);pulls();
    const h=s.hands.find(q=>q.st==='stuck');S.last=h?{...h.at}:{x:p.x,y:p.y,z:p.z};S.was=c.active?'hang':p.ground?'ground':'air';S.wasV=s.mode==='free'?[p.vx,p.vy,p.vz]:[s.v.x,s.v.y,s.v.z];
    S.stood=p.ground&&!c.active?S.stood+dt:0;S.held=p.ground||c.active?p.y:max(S.held,p.y);
    const i=S.fade==='out'?-1:at();S.here=i;if(i>S.rest){S.rest=i;if(room.reached)room.reached(MX,i);tell('rest',{i});}
    if(!S.fade&&(S.held-p.y>DEEP||p.y<LOW&&!p.ground&&!c.active)){S.falls++;S.fade='out';tell('fall',{});}
    // The clock runs from your first move to the end.
    if(!S.runs&&!S.done&&!S.fade&&(hypot(p.vx,p.vz)>.5||c.active))S.runs=true;if(S.runs&&!S.done)S.time+=dt;
    if(end&&!S.done&&!S.fade&&p.ground){const e=spot(end);if(hypot(p.x-e.x,p.z-e.z)<(e.r||1.2)&&abs(p.y-e.y)<1){S.done=true;S.runs=false;tell('done',{});}}
  }
  function restart(){Object.assign(S,{rest:0,falls:0,time:0,runs:false,done:false,anew:true});S.fade='out';if(M){M.clear();next=0;due=1.5;}}
  return Object.assign(S,{body:step,free,on,back,restart,place,spot,rests,you,under,struck,front:()=>{const h=hands();return (S.at[0]||S.at[1])&&h.every((q,i)=>q.st!=='stuck'||S.at[i])?true:false;},share(d){const h=hands().findIndex((q,i)=>q.st==='stuck'&&S.at[i]);if(h>=0&&room.share){const q=room.share(MX,entry(hands()[h],h,S.at[h]));if(q>=0)return min(1,q);}return C&&M?C.share(M.throws(d)):1;},tires:()=>room.tires??.4,go(i){S.rest=max(0,min(rests.length-1,i));S.fade='out';}});
}
if(typeof module!=='undefined')module.exports={partPlay};
