'use strict';
// HIS BUCKETS: an endless chain round two cog wheels; fourteen old buckets hang on it, up on the left, over the top, down on the right (?level=part-buckets). Once they carried ore and oil to his heart.
// Three places to be on it: IN a bucket, on its FRONT (the arm that carries it), on the CHAIN above it. Each has something that sweeps it clean: a fallen beam and a claw at the top tip out whoever is in;
// the catch that stops the chain knocks at whoever is on the chain; the girder before the upper wheel at whoever is in front. Pure (Node-tested: tests/parts/buckets.js); what the fields mean: CONTRACT.md.
// s: metres along the chain, 0: on the left at the height of the lower axle, up, over, down, under. A bucket's angle: more: it leans to the left (its right side up).
partRooms.buckets=(()=>{
  const {min,max,abs,sin,cos,exp,hypot,floor,round,PI}=Math,TAU=2*PI;
  // The chain: R: the wheels' radius to its middle; LINK: one link (m), 28 of them round a wheel; H: from axle to axle; LOW, TOP: their heights; ZC: how far before the rock; LOOP: all of it.
  const R=3.4,ROUND=28,LINK=TAU*R/ROUND,UP=35,H=UP*LINK,LOW=-1,TOP=LOW+H,ZC=1.2,LINKS=2*UP+ROUND,LOOP=LINKS*LINK,ARC=PI*R;
  // N buckets, GAP apart; ZB: their middle (z), ZP: of the one on a single pin.
  const N=14,GAP=LOOP/N,ZB=2.48,ZP=2.75;
  // Which is which, as they come: whole, floor: all of its floor gone but one plank, rim: nothing left but the rim, pin: it hangs by one pin.
  const KINDS=['whole','whole','floor','whole','whole','pin','rim','whole','whole','floor','whole','whole','pin','rim'];

  // ---------- how it runs ----------
  // A bucket passes the catch, the catch drops behind it, the chain sinks back onto it (BACK m) and stands: HOLD s; then it goes on, GAP m, in RUN s. FROM: where the buckets stand while it holds (s of one of them).
  const HOLD=.7,RUN=4.6,BACK=.035,SOFT=.55,HARD=.15,FROM=20.6-LOW,TURN=HOLD+RUN,FAST=(GAP+BACK)/(RUN-SOFT/2-HARD/2);
  // How far it has gone at u (s of its own clock; 0: it has just stopped).
  function run(u){
    const n=floor(u/TURN),t=u-n*TURN;let d;
    if(t<HOLD){const k=min(1,t/.16);d=-BACK*k*k*(3-2*k);}
    else{const a=t-HOLD,b=RUN-a;d=-BACK+(a<SOFT?FAST*(a/2-SOFT/TAU*sin(PI*a/SOFT)):b<HARD?GAP+BACK-FAST*(b/2-HARD/TAU*sin(PI*b/HARD)):FAST*(a-SOFT/2));}
    return n*GAP+d;
  }
  // Your weight: going up it runs SLOW slower, going down QUICK faster; EASE: how soon it feels you (s).
  const SLOW=.16,QUICK=.24,EASE=.35;

  // Where a place of the chain is: [x,y].
  function at(s){
    s-=LOOP*floor(s/LOOP);if(s<H)return [-R,LOW+s];s-=H;if(s<ARC)return [-R*cos(s/R),TOP+R*sin(s/R)];s-=ARC;if(s<H)return [R,TOP-s];s-=H;return [R*cos(s/R),LOW-R*sin(s/R)];
  }

  // ---------- a bucket ----------
  // Its middle is its pin. Half as wide W, half as deep D, its floor, its rim (m from the pin), its walls so thick.
  const W=1,D=.88,FLOOR=-.78,RIM=.30,T=.08;
  // The one on a single pin hangs from the middle of its left rim: LEAN: so far it has rolled.
  const LEAN=-(PI/2-Math.atan((RIM-FLOOR)/2/W));
  // [left, right, bottom, top] of what the beam and the claw can push at; CARRY: the arms that carry it.
  const BODY={whole:[-W,W,FLOOR,RIM],floor:[-W,W,FLOOR,RIM],rim:[-W,W,RIM-.24,RIM],pin:[0,2*W,FLOOR-RIM,0]},CARRY=[-.17,.17,-1.49,.25],SHORT=[-.17,.17,-.25,.25];
  // How it sways: OWN: its own swing (rad/s), RUB: what stills it, GIVE: how far it leans under you, a metre beside the pin (rad); TIP: leaning so far it is emptied (rad).
  const OWN=2.3,RUB=.13,GIVE=.27,TIP=.95;

  // ---------- what is in the way ----------
  // Boxes seen from the front: tip: the end that touches, w long, h thick, a: slope, dir: which way they turn a bucket; z0..z1.
  const lie=(x,y,w,h,a,dir,z0,z1)=>({x:x-dir*w/2*cos(a),y:y-dir*w/2*sin(a),w,h,a,dir,z0,z1,tip:[x,y]});
  const BEAM=lie(-2.9,12.05,3.7,.5,.15,-1,2.30,3.12),CLAW=lie(-3.9,TOP-1.05,2.5,.42,-.15,1,2.05,2.90);
  // The catch: a tongue on a hinge left of the chain; the buckets lift it, then it drops. REST: how it lies.
  const HINGE=[-5.15,17.8],TONGUE=1.95,THICK=.26,REST=-.05,FALL=7;
  const tongue=a=>({x:HINGE[0]+TONGUE/2*cos(a),y:HINGE[1]+TONGUE/2*sin(a),w:TONGUE,h:THICK,a});
  // Does a bucket's box q, turned by a round its pin (x, y), touch the box o?
  const P=[[0,0],[0,0],[0,0],[0,0]],Q=[[0,0],[0,0],[0,0],[0,0]];
  function touches(x,y,q,a,o,gap=.02){
    const c=cos(a),s=sin(a),C=cos(o.a),S=sin(o.a);
    for(let i=0;i<4;i++){const u=q[i===0||i===3?0:1],v=q[i<2?2:3],e=(i===0||i===3?-1:1)*o.w/2,f=(i<2?-1:1)*o.h/2;P[i][0]=x+u*c-v*s;P[i][1]=y+u*s+v*c;Q[i][0]=o.x+e*C-f*S;Q[i][1]=o.y+e*S+f*C;}
    for(let k=0;k<4;k++){const u=k===0?c:k===1?-s:k===2?C:-S,v=k===0?s:k===1?c:k===2?S:C;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let i=0;i<4;i++){const d=P[i][0]*u+P[i][1]*v,e=Q[i][0]*u+Q[i][1]*v;if(d<a0)a0=d;if(d>a1)a1=d;if(e<b0)b0=e;if(e>b1)b1=e;}if(a1<b0-gap||b1<a0-gap)return false;}
    return true;
  }
  // From angle a on, the first one the way dir at which free(a) holds.
  function clear(a,dir,free){if(free(a))return a;let b=a;for(let i=0;i<200;i++){b+=dir*.02;if(free(b))break;}let c=b-dir*.02;for(let i=0;i<7;i++){const m=(b+c)/2;if(free(m))b=m;else c=m;}return b;}

  // ---------- its forms ----------
  const FLAT=[0,PI/2,0];// (rods and wheels lie along x: so they point to the front)
  function bucket(kind){
    const l=[],h=RIM-FLOOR,m=(RIM+FLOOR)/2,put=(o,k,p,t)=>l.push({...o,kind:k,at:p,edge:false,...(t?{turn:t}:{})});// (edge: Space jumps off it and does not climb onto it)
    // The rim: a heavy band, brown and bitten: here one hangs.
    for(const s of [-1,1]){put({box:[2*W+.10,.20,.15]},'rust',[0,RIM-.10,s*(D-.045)]);put({box:[.15,.20,2*D+.10]},'rust',[s*(W-.045),RIM-.10,0]);}
    if(kind==='rim'){
      // Straps that hang down, torn off.
      for(const [x,z,y] of [[-.55,D-.03,.42],[.62,D-.03,.26],[.35,-D+.03,.36]])put({box:[.14,y,.05]},'rust',[x,RIM-.20-y/2,z]);
    }else{
      for(const s of [-1,1]){put({box:[2*W,h-.16,T]},'rust',[0,m-.08,s*(D-T/2)]);put({box:[T,h-.16,2*D-2*T]},'rust',[s*(W-T/2),m-.08,0]);}
      // Worn bands of steel, edges at the corners.
      for(const s of [-1,1])put({box:[2*W+.05,.09,.03],hold:false},'steel',[0,m-.18,s*(D+.012)]);
      for(const s of [-1,1])for(const q of [-1,1])put({box:[.13,h-.18,.13]},'rust',[s*(W-.03),m-.07,q*(D-.03)]);
      if(kind==='floor'){put({box:[2*W-.1,.09,.42]},'wood',[0,FLOOR+.045,.30]);put({box:[.34,.07,.62]},'wood',[-.62,FLOOR+.035,-.46]);}
      else for(let i=0;i<4;i++)put({box:[2*W-.1,.08,(2*D-.1)/4-.012]},'wood',[0,FLOOR+.04,-D+.05+(i+.5)*(2*D-.1)/4]);
    }
    if(kind!=='pin'){for(const s of [-1,1])put({rod:[.13,.10],hold:false},'steel',[0,0,s*(D+.03)],FLAT);return l;}
    // (Hung up by the middle of its left rim, and rolled.)
    const c=cos(LEAN),s=sin(LEAN);return l.map(f=>{const x=f.at[0]+W,y=f.at[1]-RIM;return {...f,at:[x*c-y*s,x*s+y*c,f.at[2]],turn:[0,0,LEAN]};}).concat([{ring:[.07,.16,.07],kind:'steel',at:[0,.03,0],turn:FLAT}]);
  }
  // What carries it: an arm behind, a bar under it, an arm in front with a grip of old rope: it never tips.
  function carrier(kind){
    const l=[{rod:[.13,.36],kind:'steel',hold:false,at:[0,0,ZC-ZB+.16],turn:FLAT}];
    if(kind==='pin')return l.concat([{box:[.34,.50,.12],kind:'rust',at:[0,0,1.48-ZB]},{rod:[.075,ZP-1.42],kind:'rust',at:[0,.02,(1.48+ZP+.06)/2-ZB],turn:FLAT}]);
    const f=D+.17;return l.concat([{box:[.34,1.74,.12],kind:'rust',at:[0,-.62,1.48-ZB]},{box:[.34,.14,f+1.06],kind:'rust',at:[0,-1.42,(f-1.0)/2]},{box:[.34,1.74,.14],kind:'rust',at:[0,-.62,f]},
      {box:[.40,.10,.20],kind:'rope',at:[0,-.36,f]},{box:[.40,.10,.20],kind:'rope',at:[0,-.50,f]},{box:[.40,.10,.20],kind:'rope',at:[0,-.94,f]},{rod:[.10,.10],kind:'steel',hold:false,at:[0,0,f+.09],turn:FLAT}]);
  }
  function wheel(){
    const l=[{cog:[3.08,3.62,.34,ROUND/2,2.42],kind:'rust',turn:FLAT,edge:false},{rod:[.86,.62],kind:'plate',hold:false,turn:FLAT},{ring:[.92,1.16,.44],kind:'rust',turn:FLAT},{ring:[.30,.40,.70],kind:'gold',hold:false,turn:FLAT}];
    for(let i=0;i<6;i++){const f=i*PI/3;l.push({box:[1.62,.40,.30],kind:'rust',at:[1.72*cos(f),1.72*sin(f),0],turn:[0,0,f]});}
    return l;
  }
  const slab=(o,z0,z1,kind,edge)=>({box:[o.w,o.h,z1-z0],kind,edge,at:[o.x,o.y,(z0+z1)/2],turn:[0,0,o.a]});
  const from=(x0,x1,y0,y1,z0,z1,kind,o={})=>({box:[x1-x0,y1-y0,z1-z0],kind,at:[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],...o});
  // The rib between the two sides: his old armour, smooth and dark; and what does not move.
  const rib=[];for(let y=-7,i=0;y<27;y+=3.4,i++){rib.push(from(-1.72+.05*(i%2),1.72-.05*(i%2),y,y+3.34,-.4,.94,'plate',{hold:false}));if(i>2&&i<9)rib.push(from(-.05,.05,y+.6,y+2.7,.9,.965,'gold',{hold:false}));}
  const frame=[
    // The girder before the upper wheel, what holds it, the axles.
    from(-6.5,9.7,TOP-.27,TOP+.27,4.05,4.55,'rust'),from(-6.5,-5.95,TOP-.30,TOP+.30,-.3,4.1,'rust'),from(9.15,9.7,TOP-.30,TOP+.30,-.3,4.1,'rust'),
    {rod:[.24,4.4],kind:'steel',hold:false,at:[0,TOP,2.2],turn:FLAT},{rod:[.24,1.9],kind:'steel',hold:false,at:[0,LOW,.85],turn:FLAT},{ring:[.24,.52,.5],kind:'rust',at:[0,TOP,4.3],turn:FLAT},
    // The claw that tips them out before the upper wheel, on its post.
    slab(CLAW,CLAW.z0,CLAW.z1,'rust',false),from(-6.5,-6.0,TOP-2.2,TOP+.2,1.9,3.05,'rust',{edge:false}),from(-6.45,-6.05,TOP-1.9,TOP-1.4,-.3,2.1,'rust'),
    // The hinge of the catch.
    from(HINGE[0]-.36,HINGE[0]+.12,HINGE[1]-.5,HINGE[1]+.5,-.3,1.42,'rust'),{rod:[.13,.66],kind:'steel',hold:false,at:[HINGE[0],HINGE[1],1.62],turn:FLAT},
    {lamp:.11,at:[HINGE[0]-.1,HINGE[1]+.85,1.2]},{lamp:.11,at:[-6.25,TOP-2.45,2.5]},{lamp:.11,at:[1.35,12.33,3.15]},{lamp:.17,at:[7.2,28.7,-1.5]},
    // The door: dark jambs, a lintel, a thin line of their gold.
    from(5.72,6.12,26.4,29.5,-.3,.34,'plate',{hold:false}),from(8.28,8.68,26.4,29.5,-.3,.34,'plate',{hold:false}),from(5.5,8.9,29.3,29.85,-.3,.46,'rust',{edge:false}),from(5.88,5.95,26.8,29.0,.3,.37,'gold',{hold:false}),from(8.45,8.52,26.8,29.0,.3,.37,'gold',{hold:false})];
  // The beam fell long ago; somebody tied it down where it lies.
  const beam=[slab(BEAM,BEAM.z0,BEAM.z1,'wood',true)];{const c=cos(BEAM.a),s=sin(BEAM.a);for(const [u,w] of [[1.28,.34],[2.35,.20]])beam.push({box:[w,BEAM.h+.09,BEAM.z1-BEAM.z0+.09],kind:'rope',at:[BEAM.tip[0]+u*c,BEAM.tip[1]+u*s,(BEAM.z0+BEAM.z1)/2],turn:[0,0,BEAM.a]});beam.push({box:[.16,BEAM.h+.05,BEAM.z1-BEAM.z0+.05],kind:'rust',at:[BEAM.tip[0]+.10*c,BEAM.tip[1]+.10*s,(BEAM.z0+BEAM.z1)/2],turn:[0,0,BEAM.a]});}

  const ids=KINDS.map((k,i)=>['bucket'+i,'arm'+i]);
  const bodies=[...KINDS.flatMap((k,i)=>[{id:ids[i][0],forms:bucket(k)},{id:ids[i][1],forms:carrier(k)}]),{id:'chain',forms:[{rope:'chain',r:.17,kind:'rust',links:LINK,edge:false}]},
    {id:'high',forms:wheel()},{id:'low',forms:wheel()},{id:'catch',forms:[{box:[TONGUE+.16,THICK,.30],kind:'rust',at:[TONGUE/2-.08,0,0]},{box:[.30,THICK+.03,.33],kind:'steel',hold:false,at:[TONGUE-.14,0,0]}]},{id:'rib',forms:rib},{id:'frame',forms:frame},{id:'beam',forms:beam}];

  // ---------- it moves ----------
  // Where bucket i is on the chain, when the chain has gone d.
  const spot=(i,d)=>FROM+d-i*GAP;
  // (It begins as if it had always run: the first two come up to where you stand.)
  const FIRST=2*TURN+2.2;
  function set(M){
    const q=M.any,d=run(q.u),b=M.b;
    KINDS.forEach((k,i)=>{const [x,y]=at(spot(i,d)),e=q.k[i],one=k==='pin',a=e.a/2,f=e.f/2;b[ids[i][0]]={x,y,z:one?ZP:ZB,q:[sin(f)*sin(a),sin(f)*cos(a),cos(f)*sin(a),cos(f)*cos(a)]};b[ids[i][1]]={x,y,z:ZB,turn:[0,0,1],a:e.c};});
    // A tooth stands in the middle of every second link.
    const w=-(d+FROM)/R+(LINK*((UP+ROUND/4)%2)+LINK/2)/R;b.high={x:0,y:TOP,z:ZC,turn:[0,0,1],a:w};b.low={x:0,y:LOW,z:ZC,turn:[0,0,1],a:w-H/R};
    b.catch={x:HINGE[0],y:HINGE[1],z:1.60,turn:[0,0,1],a:q.t};
    const l=M.rope.chain=M.rope.chain||[];for(let i=0;i<=LINKS;i++){const [x,y]=at(FROM+d+(i%LINKS)*LINK);l[i]=[x,y,ZC];}
  }
  function start(M){
    // k: each bucket: a: how it leans, v: how fast (rad/s), f, w: how far the one on a single pin has turned round, c: its arms, on: how long you are on it (s), hit: it is being pushed.
    M.any={said:-1,at:0,times:[0,0],u:FIRST,rate:1,t:REST,tv:0,n:floor(FIRST/TURN),k:KINDS.map(()=>({a:0,v:0,f:0,w:0,c:0,on:0,hit:0}))};for(const id of ['chain','rib','frame','beam'])M.b[id]={x:0,y:0,z:0};
    for(let i=0;i<240;i++)sway(M,1/120,null);set(M);
  }
  // What you weigh on: up, down: on which side; on[i]: how far beside the pin of bucket i (m), or undefined.
  function load(you){
    const l={up:0,down:0,on:{},arm:{}};if(!you)return l;const h=you.weight??1,n=you.on.length,put=(body,x,share)=>{const m=/^(bucket|arm)(\d+)$/.exec(body);if(!m&&body!=='chain')return;if(x<0)l.up+=share;else l.down+=share;if(m){const o=m[1]==='bucket'?l.on:l.arm;(o[m[2]]=o[m[2]]||[]).push([x,share]);}};
    if(you.stands)put(you.stands,you.x,h);else for(const o of you.on)put(o.body,o.x,h/n);return l;
  }
  // What it did to him, in one line, the first times: what to do about it.
  const LINES=['It tips: be up on the chain by then','The catch knocks you off the chain: down into the bucket first'];
  const tell=(M,i)=>{const q=M.any;q.times[i]++;if(q.times[i]<4){q.said=i;q.at=M.t;}},line=M=>M.any.said>=0&&M.t-M.any.at<7?LINES[M.any.said]:'';
  // In bucket i: he stands in it, or hangs in it with nothing but it to hold on to.
  const within=(you,i,x,y)=>{const id=ids[i][0];if(!you.on.every(o=>o.body===id))return false;if(you.stands===id)return true;return !you.stands&&you.on.length>0&&KINDS[i]!=='pin'&&abs((you.z||0)-ZB)<D-.1&&abs(you.x-x)<W+.2&&you.y<y+.5&&you.y>y-2;};
  function sway(M,dt,you){
    const q=M.any,l=load(you),d=run(q.u),by=[];
    KINDS.forEach((kind,i)=>{
      const e=q.k[i],one=kind==='pin',[x,y]=at(spot(i,d)),on=l.on[i],lean=one?LEAN:0;let to=0;
      if(on){for(const [ox,h] of on)to-=GIVE*h*max(-1.2,min(1.2,ox-x))*(one?1.5:1);const v=you.hit&&you.hit[ids[i][0]];if(!e.on||v)e.v+=max(-.9,min(.9,to*(1.6+.35*(v?abs(v[1]):0))));e.on+=dt;}else e.on=0;
      e.v+=(-OWN*OWN*sin(e.a-to)-2*OWN*(RUB+.62*abs(e.a))*e.v)*dt;let a=e.a+e.v*dt;
      // The beam and the claw turn it over; behind them it swings back.
      let hit=0,o0=x<0&&y<TOP-6?BEAM.tip:CLAW.tip;for(const o of [BEAM,CLAW])if(abs(x-o.tip[0])<2.2&&abs(y-o.tip[1])<3){const b=clear(a,o.dir,k=>!touches(x,y,BODY[kind],k+lean,o));if(b!==a){hit=1;a=b;}}
      if(hit){if(!e.hit&&you)M.say('groan',.8,ids[i][0]);e.v=max(-4,min(4,(a-e.a)/dt));e.hit=.12;}else if(e.hit>0){e.hit-=dt;if(e.hit<=0){e.hit=0;e.v*=.4;if(you){M.say('clack',.8,{at:ids[i][0],pitch:.8});M.dust([o0[0],o0[1],ZB],6);}}}
      e.a=a;if(!e.hit)e.out=0;if(hit&&abs(a)>TIP&&!e.out&&you&&within(you,i,x,y)){e.out=1;tell(M,0);for(const id of ids[i])M.toss(a<0?[2.2,.6,3.6]:[-2.2,.8,3.4],id);}
      // By one pin: it turns under you, slowly, one way and the other; before the beam and the claw it hangs still.
      if(one){const calm=[BEAM,CLAW].some(o=>x<0&&y>o.tip[1]-2.2&&y<o.tip[1]+2.6),g=e.on&&!calm?1.05*sin(.62*e.on):0,o=calm?3.2:1.5;e.w+=(o*o*(g-e.f)-2*o*(calm?1:.35)*e.w)*dt;e.f+=e.w*dt;}
      // Its arms hang still, but for a little.
      e.c+=(.10*e.a*(e.hit?0:1)-e.c)*min(1,dt*3);
      if(x<-2&&abs(y-HINGE[1])<4)by.push([x,y,one?SHORT:CARRY,e.c]);if(x<-2&&abs(y-HINGE[1])<4&&!one)by.push([x,y,BODY[kind],e.a]);
    });
    // The catch: they lift it as they come, behind them it drops.
    const t=q.t;q.tv-=FALL*max(.25,cos(t))*dt;let c=t+q.tv*dt;
    if(c<REST){if(q.tv<-1&&you){M.say('clack',.9,{at:'catch',pitch:.7});M.dust([-3.6,HINGE[1],1.6],8);}q.tv=q.tv<-.6?-.16*q.tv:0;c=REST;}
    const u=clear(c,1,k=>{const o=tongue(k);return by.every(b=>!touches(b[0],b[1],b[2],b[3],o));});if(u!==c){q.tv=max(-3,min(3,(u-t)/dt));c=min(1.52,u);}q.t=c;
    // Whoever hangs on the chain there: it knocks his picks out as it drops, and while it lies every pick the chain brings up under it.
    if(you){const hits=y=>t>.45&&c<=.45&&q.tv<0?y>HINGE[1]-.35&&y<HINGE[1]+1.1:c<.45&&abs(y-HINGE[1]+.20)<.10,mine=o=>o.body==='chain'&&o.x<-3&&hits(o.y);if(you.on.some(mine)){tell(M,1);M.knock(mine);M.say('clack',.8,{at:'catch',pitch:1.3});}}
  }
  function step(M,dt,you){
    const q=M.any,l=load(you),to=1-SLOW*min(1,l.up)+QUICK*min(1,l.down);q.rate+=(to-q.rate)*min(1,dt/EASE);q.u+=dt*q.rate;
    const n=floor(q.u/TURN);if(n!==q.n){q.n=n;M.say('stop',.7,[0,TOP,ZC]);M.say('stop',.35,{at:[-R,max(LOW,min(TOP,you.y)),ZC],pitch:1.2});q.go=true;}else if(q.go&&q.u-n*TURN>HOLD){q.go=false;M.say('chain',.55,[-R,max(LOW,min(TOP,you.y)),ZC]);}
    // The wheels grind as they turn.
    M.say('turn',.5*min(1,abs(run(q.u+.01)-run(q.u))/.01/FAST),you.y>(LOW+TOP)/2?'high':'low');
    sway(M,dt,you);set(M);
  }

  // ---------- the rock ----------
  // LEDGE: where one begins, under the beam, on what carries the beam, over it, under the upper wheel, before the door.
  const LEDGE=[[-6.8,0,2.3,3.7,4.6,1.4],[0,9.2,2.45,3.8,4.9,.9],[.4,12.2,1.75,2.6,3.5,3.05],[-.35,15.6,1.1,3.1,2.2,3.5],[0,20.85,1.75,3.8,3.5,.75],[7.1,26.5,1.8,4.3,3.6,1.0]].map(([x,y,z,w,d,h])=>({x,y,z,w,d,h}));
  return {
    ready:true,title:'HIS BUCKETS',goal:'Ride over the top to the lit door',hint:'Before the beam, climb onto the chain',walks:false,
    ledges:LEDGE,wall:{x0:-12.5,x1:12.5,y1:34,y0:-10,smooth:[{x0:-12.5,x1:12.5,y0:-12,y1:36}],holes:[{x0:6.1,x1:8.3,y0:26.5,y1:29.3,d:2.4}]},
    rests:[{x:-6.3,y:0,z:2.6,yaw:-1.25,pitch:.12},{x:.3,y:9.2,z:4.1,yaw:.75,pitch:.3},{x:-.6,y:15.6,z:1.6,yaw:1.2,pitch:.1},{x:.2,y:20.85,z:2.5,yaw:1.0,pitch:.35}],
    end:{x:7.2,y:26.5,z:1.0,r:1.6},bodies,start,step,line,lamps:[{x:7.2,y:28.5,z:-1.2,far:9},{x:-4.9,y:HINGE[1]+.85,z:1.9,far:5},{x:-5.4,y:TOP-2.3,z:3.0,far:6}],
    // (For the tests and the bots.)
    R,LINK,LINKS,H,LOW,TOP,ZC,ZB,ZP,N,GAP,LOOP,TURN,HOLD,FROM,KINDS,LEDGE,BEAM,CLAW,HINGE,BODY,W,D,FLOOR,RIM,run,at,spot,touches,FAST
  };
})();
