'use strict';
// A PART OF THE GIANT: THE WEIGHTS (?level=part-weights; the owner's drawing: docs/concepts/giant-parts/drawing-weights.png). Pure (runs in Node: tests/parts/weights.js).
// A great wheel between two toothed rails. A rope lies over it, a weight on each end. Whatever turns the wheel, this way or that, the whole of it climbs, and only while it turns.
// How that can be: behind the wheel sit two toothed rings on the same axle, one behind the other. The front one runs up the left rail, the back one up the right rail, so they turn against each other.
// The wheel takes along the one that turns its way: left weight down: the front ring; right weight down: the back one. The other is only dragged up. Two claws, half a tooth apart, keep it from running back.
// In between sit the small cogs of its hub: 24 teeth inside the wheel, 12 on the axle, which stands still, three of 6 between them: what carries those goes round twice for the wheel's three times, and that drives the rings.
// No two rides are alike: first a plain one; then a tooth is missing in the rail; then a chain of the left weight breaks and it tips; then the right weight swings; then on the tipped one, or on the wheel's own side;
// at last the other weight tears off, and the whole of it shoots up to the gate.
// Axes: x right, y up, z out of the wall. A turn a > 0: counterclockwise for the climber: the left side goes down.
if(typeof partRooms==='undefined')globalThis.partRooms={};
partRooms.weights=(()=>{
  const {PI,sin,cos,abs,min,max,hypot,floor,ceil,sign,atan2}=Math,Q=PI/2;
  // ROPE: from the axle to the rope (m), COG: to where the rings run on the rails, TEETH: of a ring, PITCH: from tooth to tooth, CLAW: from hold to hold of the two claws, HUB: turns of the rings for one of the wheel, GEAR: metres it climbs for each metre of rope.
  const ROPE=3.2,COG=3.5,TEETH=26,PITCH=2*PI*COG/TEETH,CLAW=PITCH/2,HUB=2/3,GEAR=HUB*COG/ROPE;
  // SHORT: rope from the axle's height to the end of it, with that weight all the way up; TRAVEL: how far a weight goes down from there; EYE: from the rope's end to the weight's deck; DECK: from the axle to the deck.
  const SHORT=2.2,TRAVEL=5.5,EYE=.7,DECK=SHORT+EYE;
  // The middle of the back ring, the front ring, the wheel and its rope (z).
  const ZB=.45,ZF=1.10,ZW=2.95;
  // FLOOR: where you start, START: the axle's height then, TOP: where it stops for good (a whole number of claws higher), GOAL: the ledge over it.
  const FLOOR=10,START=FLOOR+DECK,TOP=START+CLAW*49,GOAL=TOP+4.25;
  // PULL: what a whole climber on the rope does to it (m/s2), RUB: the share of him that it takes to move it at all, T: how soon it runs out (s); FAST: how fast the rope gets under a whole climber.
  const PULL=4.6,RUB=.1,T=.66,FAST=PULL*(1-RUB)*T,G=20.5;
  // Where teeth are missing: rail (-1: left), which tooth, its height. Past that place it falls back onto its claws, once.
  const tooth=n=>START+n*PITCH,GAPS=[{s:1,n:6},{s:1,n:14},{s:-1,n:18}].map(g=>({...g,y:tooth(g.n)})),LOW=3.4,HIGH=TOP+7.6;
  // PINCH: how near to where the teeth meet a pick is caught (m), from which rope speed on, and how far out on the wheel.
  const PINCH={r:.42,v:.35,rim:2.5};
  // CHAIN: a chain of the left weight breaks when he rides it from this height on (y), with so much rope run (l; the warning: warn); TIP: how far it tips (rad), ARM: where its two chains hold it (x).
  // WILD: between these heights the right weight swings, so far (m). LAST: when the other weight has torn off: how fast the rope gets (m/s), how quickly, and how much further it can run (m): nothing stops it under the wheel.
  const ARM=.5,CHAIN={y:START+5.8,warn:.35,l:1.9},TIP=.52,WILD={y0:START+9.2,y1:START+13.6,far:1.15},LAST={v:6.2,a:9,more:1.6};

  // ---------- the forms ----------
  const to=[0,Q,0];// (rings and rods lie along x: this turns them out of the wall)
  const wheel=[
    {ring:[2.55,3.05,.80],turn:to,kind:'rust',hold:true},
    {ring:[3.02,3.30,.14],at:[0,0,.33],turn:to,kind:'rust',hold:true},{ring:[3.02,3.30,.14],at:[0,0,-.33],turn:to,kind:'rust',hold:true},
    {ring:[1.52,1.88,.66],turn:to,kind:'rust',hold:true}];
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;wheel.push({box:[.86,.42,.44],at:[2.20*cos(a),2.20*sin(a),0],turn:[0,0,a],kind:'wood',hold:true});}
  for(let i=0;i<24;i++){const a=i*PI/12;wheel.push({box:[.22,.17,.34],at:[1.45*cos(a),1.45*sin(a),.12],turn:[0,0,a],kind:'steel',ghost:true});}
  // The hub: what carries the three small cogs, and one of those.
  const star=[{rod:[.52,.5],at:[0,0,-.22],turn:to,kind:'plate',hold:false}];for(let i=0;i<3;i++){const a=Q+i*2*PI/3;star.push({box:[1.1,.26,.12],at:[.6*cos(a),.6*sin(a),-.16],turn:[0,0,a],kind:'gold',hold:false});}
  const small=()=>[{cog:[.27,.46,.34,6],turn:to,kind:'steel',hold:false},{rod:[.10,.46],turn:to,kind:'gold',hold:false}];
  // A toothed ring with its cross. (It is turned so that a tooth of the rail stands in its gap.)
  const ring=()=>[{cog:[3.24,3.76,.5,TEETH,2.62],turn:to,kind:'steel',hold:false},{box:[5.4,.36,.26],kind:'plate',hold:false},{box:[.36,5.4,.26],kind:'plate',hold:false}];
  // What carries it all: the axle with its 12 teeth, an arm to each claw. CLAWS: where they are hung up, over the rings.
  const CLAWS=[2.62,3.02];
  const arm=(s,z)=>{const [x,y]=[CLAWS[0]*s,CLAWS[1]];return {box:[hypot(x,y),.26,.12],at:[x/2,y/2,z],turn:[0,0,atan2(y,x)],kind:'plate',hold:false};};
  const frame=[{rod:[.24,3.1],at:[0,0,1.62],turn:to,kind:'steel',hold:false},{cog:[.63,.82,.34,12],at:[0,0,ZW+.12],turn:to,kind:'steel',hold:false},{rod:[.30,.44],at:[0,0,ZW+.14],turn:to,kind:'gold',hold:false},{lamp:.10,at:[0,0,ZW+.42],ghost:true},arm(-1,1.62),arm(1,1.62)];
  const claw=(s,z)=>[{box:[.86,.20,.42],at:[.38*s,-.12,0],turn:[0,0,-.30*s],kind:'steel',hold:false},{rod:[.12,z],at:[0,0,z/2-.24],turn:to,kind:'steel',hold:false}];
  // A weight, from the rope's end down: the deck (two chains carry it), a stone with iron round it.
  const weight=()=>[
    {box:[2.0,.12,2.5],at:[0,-EYE-.06,0],kind:'wood',hold:true},
    {box:[1.70,1.20,1.80],at:[0,-EYE-.72,0],kind:'stone',hold:true},
    {box:[.22,1.26,1.90],at:[-.5,-EYE-.73,0],kind:'rust',hold:true},{box:[.22,1.26,1.90],at:[.5,-EYE-.73,0],kind:'rust',hold:true},
    {box:[1.80,.18,1.90],at:[0,-EYE-1.28,0],kind:'rust',hold:true}];
  // The rails: a post, its teeth but for the missing ones, what ties them to the wall. No pick holds there: up only with the wheel.
  const rails=[];
  for(const [s,z] of [[-1,ZF],[1,ZB]]){
    const h=HIGH-LOW;rails.push({box:[.50,h,.62],at:[4.01*s,LOW+h/2,z],kind:'plate',hold:false});
    let from=ceil((LOW+.3-START)/PITCH);const end=floor((HIGH-.3-START)/PITCH),cut=GAPS.filter(g=>g.s===s).map(g=>g.n);
    for(const n of [...cut,end+1]){const c=n-from;if(c>0)rails.push({box:[.56,.37,.60],at:[3.51*s,tooth(from),z],repeat:[c,0,PITCH,0],kind:'steel',hold:false});from=n+1;}
    for(let y=LOW+1.2;y<HIGH-1;y+=4.6)rails.push({box:[.42,.56,z],at:[4.01*s,y,z/2],kind:'plate',hold:false});
  }
  const gate=[{box:[9.4,.7,.9],at:[0,HIGH+.2,.95],kind:'rust',hold:true}];// (from rail to rail over the goal)
  // Boards on the ledges, out to the weight: x of their end, their top.
  const boards=[[-4.42,FLOOR],[-4.72,FLOOR+7.4],[-4.72,FLOOR+14.4]].flatMap(([x,y],k)=>[0,1,2,3,4].map(i=>({box:[1.7-.13*((i*3+k)%4),.10,.46],at:[x-.85+.065*((i*3+k)%4),y+.01-.05,2.08+i*.49],turn:[0,.02*((i*2+k)%3-1),0],kind:'wood',hold:true})));
  // LONG: the whole rope (m). KNOTS: wooden blocks on it, metres from the left weight, and as many from the right one: there a pick does not slip.
  const LONG=2*SHORT+TRAVEL+PI*ROPE,KNOTS=[.95,2.05,3.15,4.25,5.35].flatMap(s=>[s,LONG-s]),N=ceil(LONG/.4);

  // ---------- the state (M.any) ----------
  // h: the axle's height, l: how far the left weight is down (0..TRAVEL; the right one: the rest), w: the rope's speed (left down: > 0), turned: how much rope ran in all,
  // fall: null, or {to, v}: it drops back onto a claw, still: s without turning, gaps: so many of them are behind it, done: it stands at the top; alone: s on a ledge that it has left behind;
  // tip: null, or {k, v}: the left weight hangs by one chain: how far it has tipped (0..1); torn: null, or {i, x, y, v, a}: that weight has torn off and falls;
  // side: [left, right]: {a, c: swing along the wall and out of it (rad), va, vc, s, vs: how far the rope is stretched}, kept: how it stood as each rest began to count.
  const fresh=()=>({h:START,l:0,w:0,turned:0,fall:null,still:1,gaps:0,done:false,warned:false,alone:0,tip:null,torn:null,side:[0,1].map(()=>({a:0,c:0,va:0,vc:0,s:0,vs:0})),kept:[]});
  const copy=S=>({...S,fall:S.fall&&{...S.fall},tip:S.tip&&{...S.tip},torn:S.torn&&{...S.torn},side:S.side.map(q=>({...q})),kept:null});
  const free=(S,i)=>SHORT+(i?TRAVEL-S.l:S.l),hold=h=>START+floor((h-START)/CLAW+1e-6)*CLAW;
  // How it stands beside rest i for who has not come there by himself (the keys [ and ]): the left weight up, next to the ledge.
  const beside0=i=>{const S=fresh();if(!i)return S;S.h=hold(LEDGES[i].y+DECK-.6);S.gaps=GAPS.filter(g=>g.y<S.h).length;if(S.h>CHAIN.y+4)Object.assign(S,{warned:true,tip:{k:1,v:0}});return S;};
  // A place on the rope, s metres from the left weight: [x,y,z, how it lies: turned round z].
  function along(S,s){
    const L=free(S,0),R=free(S,1),down=(i,d)=>{const q=S.side[i],r=d*(1+q.s/(i?R:L));return [(i?ROPE:-ROPE)+r*sin(q.a),S.h-r*cos(q.a),ZW+r*sin(q.c),q.a];};
    if(s<=L)return down(0,L-s);const b=(s-L)/ROPE;if(b>=PI)return down(1,s-L-PI*ROPE);
    return [-ROPE*cos(b),S.h+ROPE*sin(b),ZW,-b];
  }
  // Every body where it belongs. jump: all at once somewhere else, nobody goes along.
  const Z=[0,0,1];
  function place(M,jump=false){
    const S=M.any,set=(id,x,y,z,a=0,q=null)=>{const o=M.b[id]||(M.b[id]={});o.x=x;o.y=y;o.z=z;o.turn=Z;o.a=a;o.q=q;o.jump=jump;return o;};
    const up=S.h-START,half=TEETH%4?0:PI/TEETH,a=S.l/ROPE,put=(name,i,p)=>{const l=M.rope[name]||(M.rope[name]=[]),o=l[i]||(l[i]=[0,0,0]);o[0]=p[0];o[1]=p[1];o[2]=p[2];};
    set('wheel',0,S.h,ZW,a);set('front',0,S.h,ZF,up/COG+half);set('back',0,S.h,ZB,-up/COG+half);set('frame',0,S.h,0);
    set('star',0,S.h,ZW+.12,a*HUB);for(let i=0;i<3;i++){const f=Q+i*2*PI/3+a*HUB;set('small'+i,1.08*cos(f),S.h+1.08*sin(f),ZW+.12,PI/6+3*a*HUB);}
    // The claws ride up over each tooth and drop behind it, one half a tooth after the other.
    for(const [i,s,z] of [[0,-1,ZF],[1,1,ZB]]){const u=up/PITCH+i/2,k=u-floor(u+1e-6);set(i?'clawB':'clawF',CLAWS[0]*s,S.h+CLAWS[1],z,s*.42*(k<.86?k/.86:1-(k-.86)/.14));}
    S.side.forEach((q,i)=>{
      const id=i?'right':'left',e=along(S,i?LONG:0),t=hypot(q.a,q.c),n=t>1e-6?sin(t/2)/t:.5,o=S.torn&&S.torn.i===i?S.torn:null;
      // How it hangs: the swing, then the tip round the chain that still holds (the one next to the wheel).
      const k=!i&&S.tip?S.tip.k:0,f=k*TIP,w=[-q.c*n,0,q.a*n,cos(t/2)],c=cos(f/2),s=sin(f/2),u=[w[0]*c+w[1]*s,w[1]*c-w[0]*s,w[2]*c+w[3]*s,w[3]*c-w[2]*s];
      const E=[ARM*(1-k),-EYE-k*(hypot(ARM,EYE)-EYE)],x=e[0]+(k?E[0]-ARM*cos(f)-EYE*sin(f):0),y=e[1]+(k?E[1]-ARM*sin(f)+EYE*cos(f):0);
      const b=o?set(id,o.x,o.y,ZW+.3,o.a):set(id,x,y,e[2],0,u);b.gone=!!o&&o.y<S.h-40;
      // Its chains, from the rope's end to the deck: inner, outer. A broken one hangs down.
      const L=[2*(u[0]*u[1]-u[2]*u[3]),1-2*(u[0]*u[0]+u[2]*u[2]),2*(u[1]*u[2]+u[0]*u[3])],X=[1-2*(u[1]*u[1]+u[2]*u[2]),2*(u[0]*u[1]+u[2]*u[3]),2*(u[0]*u[2]-u[1]*u[3])],m=i?-1:1;
      for(const [j,g] of [[0,m],[1,-m]]){const broke=o||j&&!i&&S.tip;put('chain'+i+j,0,e);put('chain'+i+j,1,broke?[e[0]+.05*g,e[1]-.36,e[2]+.05]:[x+X[0]*ARM*g-L[0]*EYE,y+X[1]*ARM*g-L[1]*EYE,e[2]+X[2]*ARM*g-L[2]*EYE]);}
    });
    for(let i=0;i<=N;i++)put('rope',i,along(S,LONG*i/N));
    KNOTS.forEach((s,i)=>{const e=along(S,s);set('knot'+i,e[0],e[1],e[2],e[3]);});
    for(const id of ['rope','chains','rails','gate','boards'])set(id,0,0,0);
  }

  // ---------- how it moves ----------
  // How he pulls: turn: -1..1 (left down: > 0), on: [left, right]: his share on each side of the rope. On the wheel it counts how far from the axle he hangs.
  const ON={left:0,right:1};
  function pull(you){
    const r={turn:0,on:[0,0]};if(!you)return r;const list=you.on||[],W=you.weight||1;
    const at=(id,x,k)=>{const i=ON[id]??(id==='rope'||id==='chains'||id.startsWith('knot')?(x<0?0:1):-1);if(i<0&&id!=='wheel')return;r.turn+=(id in ON?(i?-1:1):max(-1,min(1,-x/ROPE)))*k;if(i>=0)r.on[i]+=k;};
    if(you.stands)at(you.stands,you.x,W);else for(const p of list)at(p.body,p.x,W/list.length);
    return r;
  }
  const pinched=(S,q)=>q.body==='wheel'&&abs(abs(q.x)-COG)<PINCH.r+.3&&abs(q.y-S.h)<PINCH.r&&hypot(q.x,q.y-S.h)>PINCH.rim;
  function tick(M,S,p,dt){
    const say=(n,l,id)=>M.say&&M.say(n,l,id),shake=k=>M.shake&&M.shake(k),dust=(i,n)=>{if(M.dust){const e=along(S,i?LONG:0);M.dust([e[0],e[1]-.5,e[2]],n);}};
    // The rope: it takes a little to start it, then it runs on for a moment by itself.
    const rush=S.torn&&!S.done&&!S.torn.over;
    if(S.done)S.w=0;
    else if(rush){const v=(S.torn.i?1:-1)*LAST.v;S.w+=sign(v-S.w)*min(abs(v-S.w),LAST.a*dt);}
    else if(abs(S.w)<.03&&abs(p.turn)<=RUB)S.w=0;
    else{const way=abs(S.w)<.03?sign(p.turn):sign(S.w),was=S.w;S.w+=((p.turn-way*RUB)*PULL-S.w/T)*dt;if(was&&sign(S.w)!==sign(was)&&abs(p.turn)<=RUB)S.w=0;}
    const l=S.l,to=l+S.w*dt;S.l=max(S.torn&&!S.torn.i?-LAST.more:0,min(TRAVEL+(S.torn&&S.torn.i?LAST.more:0),to));const d=abs(S.l-l);S.turned+=d;
    // One weight is all the way down, the other one under the wheel: a hard stop.
    if(S.l!==to){
      const v=abs(S.w),i=S.w>0?0:1;if(v>.25){say('stop',min(1,v/FAST),i?'right':'left');shake(min(.8,v*.18));S.side[i].vs+=v*.4;S.side[1-i].vs-=v*.25;S.side[0].va-=v*.05;S.side[1].va+=v*.05;}
      S.w=0;if(S.torn)S.torn.over=true;
    }
    // It climbs as far as it turned, and never runs back further than to the claw that holds.
    if(S.fall){
      const f=S.fall;f.v+=G*dt;S.h-=f.v*dt;
      if(S.h<=f.to){S.h=f.to;S.fall=null;say('clack',min(1,.4+f.v*.2),'wheel');if(f.v>3)shake(.8);for(const q of S.side){q.vs+=f.v*.4;q.va+=f.v*.02*(sign(q.va)||1);}}
    }else if(d>0){
      const n=floor((S.h-START)/CLAW+1e-6);S.h+=d*GEAR;
      if(floor((S.h-START)/CLAW+1e-6)>n)say('clack',.2+.3*min(1,abs(S.w)/FAST),'wheel');
      const g=GAPS[S.gaps];if(g&&S.h>=g.y+.2){S.gaps++;S.fall={to:hold(g.y-CLAW*.5),v:0};say('groan',1,'wheel');}
      if(S.h>=TOP){S.h=TOP;S.done=true;S.w=0;S.fall=null;say('stop',1,'wheel');say('bell',1,'wheel');shake(1);for(const q of S.side)q.vs+=.8;}
    }
    S.still=S.w?0:S.still+dt;
    if(!S.done&&!S.fall&&S.still>.1&&S.h>hold(S.h)+1e-4)S.fall={to:hold(S.h),v:0};
    // A chain of the left weight breaks under him: first it creaks, then it tips.
    if(!S.tip&&S.h>CHAIN.y&&S.w>.5&&p.on[0]>.6&&S.l<TRAVEL-1){
      if(!S.warned&&S.l>CHAIN.warn){S.warned=true;say('groan',.8,'left');dust(0,4);}
      if(S.warned&&S.l>CHAIN.l){S.tip={k:0,v:1.2};say('chain',1,'left');say('stop',.6,'left');shake(.7);dust(0,14);}
    }
    if(S.tip){const q=S.tip;q.v+=(30*(1-q.k)-9*q.v)*dt;q.k+=q.v*dt;if(abs(1-q.k)<1e-4&&abs(q.v)<1e-4){q.k=1;q.v=0;}}
    // The last ride: what is left of the rope is enough for the rest of the way: the other weight tears off.
    if(!S.torn&&!S.done){const i=S.w>1?0:S.w<-1?1:-1,rest=i?S.l:TRAVEL-S.l;if(i>=0&&p.on[i]>.6&&(rest>2.5?rest+LAST.more:rest)*GEAR>=TOP-S.h+.05){const o=1-i,b=M.b[o?'right':'left'];S.torn={i:o,x:b.x,y:b.y,v:0,a:!o&&S.tip?TIP:0};say('chain',1,o?'right':'left');say('rush',1,'wheel');shake(1);dust(o,20);}}
    if(S.torn){const q=S.torn;if(q.y>S.h-45){q.v+=G*dt;q.y-=q.v*dt;q.a+=.35*dt;}}
    // The weights swing: wider while their rope gets shorter. They give a little under him.
    S.side.forEach((q,i)=>{
      const L=free(S,i)+1,v=(i?-1:1)*S.w,w=G/L,rub=.35+2*v/L;
      q.va-=(w*sin(q.a)+rub*q.va)*dt;q.vc-=(w*sin(q.c)+rub*q.vc)*dt;
      // (The right one does not come to rest between these heights, unless he is on it.)
      if(i&&S.h>WILD.y0&&S.h<WILD.y1&&!p.on[1]){const A=WILD.far/L,e=hypot(q.a,q.va/Math.sqrt(w));q.va+=(q.va>=0?1:-1)*max(-.4,min(1,(A-e)*6))*.9*dt;}
      q.a+=q.va*dt;q.c+=q.vc*dt;q.vs-=(150*(q.s-.14*p.on[i])+5*q.vs)*dt;q.s+=q.vs*dt;
      // Not into a ledge beside it, nor under the wheel, nor into the rail behind it: there it knocks and comes back.
      const y=S.h-free(S,i)-EYE,s=i?1:-1,near=LEDGES.some(e=>e.x*s>3.6&&y>e.y-e.h-.5&&y-1.6<e.y+.2),out=min(.4,(near?.2:1.3)/L),inn=(.12+.4*max(0,min(1,S.h-DECK-y)))/L;
      const lim=(k,vk,a,b)=>{if(q[k]>=a&&q[k]<=b)return;const e=max(a,min(b,q[k]))-q[k];q[k]+=sign(e)*min(abs(e),2.5/L*dt);if(q[vk]*e<0){if(abs(q[vk])>.12)say('chain',min(.7,abs(q[vk])*1.5),i?'right':'left');q[vk]*=-.5;}};
      lim('a','va',s>0?-inn:-out,s>0?out:inn);lim('c','vc',-.2/L,.7/L);
    });
  }

  // ---------- the room ----------
  // Ledges beside the left weight's way: the start, two to rest; the goal over the wheel.
  const beside=(s,y,w=2.7,at=4.9)=>({x:s*(at+w/2),y,z:2.05,w,d:4.1,h:.9});
  const LEDGES=[beside(-1,FLOOR,3.2,4.5),beside(-1,FLOOR+7.4),beside(-1,FLOOR+14.4),{x:0,y:GOAL,z:1.6,w:4.6,d:3.2,h:.36}];
  const RESTS=LEDGES.slice(0,3).map((e,i)=>({x:e.x+.35,y:e.y,z:3.2,yaw:-1.35,pitch:i?.12:.05}));
  const all={x0:-11,x1:11,y0:0,y1:GOAL+7};

  return {
    title:'HIS WEIGHTS',ready:true,goal:'Turn the wheel: it climbs, up to the gate',hint:'Step onto the weight',walks:false,tires:.2,
    ledges:LEDGES,wall:{x0:all.x0,x1:all.x1,y1:all.y1,holes:[{x0:-1.1,x1:1.1,y0:GOAL,y1:GOAL+2.7,d:1.4}],smooth:[all]},rests:RESTS,end:{x:0,y:GOAL,z:.95,r:1.3},
    lamps:[{x:-2.9,y:GOAL+1.7,z:.8,far:16},{x:2.9,y:GOAL+1.7,z:.8,far:16}],
    bodies:[{id:'rails',forms:rails},{id:'gate',forms:gate},{id:'boards',forms:boards},{id:'back',forms:ring()},{id:'front',forms:ring()},{id:'frame',forms:frame},{id:'clawF',forms:claw(-1,.9)},{id:'clawB',forms:claw(1,1.55)},{id:'wheel',forms:wheel},
      {id:'star',forms:star},...[0,1,2].map(i=>({id:'small'+i,forms:small()})),{id:'left',forms:weight()},{id:'right',forms:weight()},{id:'rope',forms:[{rope:'rope',r:.17,slip:.35,kind:'rope',hold:true}]},
      {id:'chains',forms:['00','01','10','11'].map(n=>({rope:'chain'+n,r:.06,kind:'rust',links:.26,hold:true}))},...KNOTS.map((s,i)=>({id:'knot'+i,forms:[{box:[.58,.24,.48],kind:'wood',hold:true}]}))],
    start(M){M.any=fresh();M.rope=M.rope||{};M.b=M.b||{};place(M);M.any.kept[0]=copy(M.any);},
    step(M,dt,you){
      const S=M.any,p=pull(you),n=max(1,ceil(dt*240-1e-6));
      // Whoever lands on a weight sets it swinging, and gives the rope a push: the higher he comes from, the more.
      if(you&&you.hit)for(const id in ON){const v=you.hit[id];if(!v)continue;const i=ON[id],q=S.side[i],L=free(S,i)+1;q.va+=.3*v[0]/L;q.vc+=.3*v[2]/L;q.vs+=min(1.2,.3+.12*abs(v[1]));if(!S.done)S.w+=(i?-1:1)*.14*max(0,min(12,-v[1]));if(M.say)M.say('groan',.5,id);}
      // On an old ledge, and all of it far above: there is no way on from here: back to the last rest.
      const e=you&&you.ground&&!you.stands&&!(you.on||[]).length&&!S.done?LEDGES.findIndex(e=>abs(e.y-you.y)<.3&&abs(e.x-you.x)<e.w/2+.4):-1;
      S.alone=e>=0&&e<3&&S.h-free(S,0)-EYE-LEDGES[e].y>2.4?S.alone+dt:0;if(S.alone>1&&M.home){S.alone=0;M.home();}
      if(e>0&&e<3&&!S.kept[e]&&abs(S.h-free(S,0)-EYE-LEDGES[e].y)>2.4){this.back(M,e);return;}
      for(let i=0;i<n;i++)tick(M,S,p,dt/n);
      if(M.say){M.say('turn',min(1,abs(S.w)/FAST),'wheel');M.say('rush',S.torn&&!S.torn.over&&!S.done?min(1,abs(S.w)/LAST.v):0,'wheel');}
      // The teeth pinch: a pick on the wheel's rim that comes through where they meet the rail.
      if(abs(S.w)>PINCH.v&&M.knock&&you&&you.on)if(you.on.some(q=>pinched(S,q)))M.knock(q=>pinched(S,q));
      place(M);
    },
    // A rest that counts keeps how the machine stands; who comes back there finds it so.
    reached(M,i){M.any.kept[i]=copy(M.any);},
    back(M,i){const kept=M.any.kept,q=kept[i]||beside0(i);M.any={...copy(q),w:0,alone:0,kept,side:fresh().side};place(M,true);},
    say:['groan','turn','rush','clack','chain','stop','bell'],
    rules:{ZB,ZF,TEETH,HUB,ROPE,COG,PITCH,CLAW,GEAR,SHORT,TRAVEL,EYE,DECK,START,TOP,GOAL,FAST,GAPS,CHAIN,WILD,LAST,TIP,LEDGES,LONG,KNOTS,FLOOR,ZW,PINCH,free,along,pull,hold},
  };
})();
if(typeof module!=='undefined')module.exports=partRooms.weights;
