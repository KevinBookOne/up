'use strict';
// HIS WHEEL: a big wheel on an axle before the rock, free to turn; the weight of who hangs on it turns it (?level=part-wheel).
// Beside the axle it sinks under you, right above or below it it stands still. Pure (Node-tested: tests/parts/wheel.js); what the fields mean: CONTRACT.md.
// a: how far it has turned (rad), more: left side down (seen from the front). All numbers for a body of weight 1.
partRooms.wheel=(()=>{
  const {min,max,abs,sin,cos,exp,hypot,sign,PI}=Math,TAU=2*PI,D=PI/180;
  // AT: the axle's middle; ROOT: where its teeth stand, TIP: how far they reach, TEETH of them; R: where a hand holds on its rim (the rough outer band BAND..ROOT); PLATE: the smooth plates between, IN: the rim's inner edge; RING: the rough ring near the axle; HUB; DEEP: how thick it is, FACE: its front (z).
  const AT=[0,9.8,1.0],ROOT=6.6,TIP=7.5,TEETH=16,BAND=6.0,PLATE=5.5,IN=5.05,R=6.3,RING=[2.15,2.85],HUB=1.6,DEEP=1.1,FACE=AT[2]+DEEP/2,SPOKES=5;
  // G: the pull (m/s2); J: how hard the wheel is to turn; DRAG: what slows it with somebody on it, FREE: with nobody (it runs on);
  // HOLD: how far beside the axle you must hang before it lets go (m), RUB: what rubs once it turns (m); GIVE: how far it gives before that (rad); H: its own small step (s).
  const Q={J:160,DRAG:15,FREE:10,KICK:.3},G=9.8,HOLD=.5*G,RUB=.2*G,GIVE=.007,SLOW=.03,H=1/240,MOST=1.2;
  const K=HOLD/GIVE,DAMP=.9*Math.sqrt(K*Q.J);

  // One small step of q {a, w: rad/s, z: how far the bearing is bent (rad)}: pull: what turns it, more: the body's share of what must be moved.
  function turn(q,pull,more,on,dt){
    const g=RUB+(HOLD-RUB)*exp(-((q.w/SLOW)**2)),v=abs(q.w),z0=q.z;
    // (While it only gives, it springs back; near its most it begins to slip.)
    const u=q.z*sign(q.w)*K/g,k=min(1,max(0,(u-.6)/.35)),slip=k*k*(3-2*k);
    if(slip>1e-6){const to=g/K/slip*sign(q.w);q.z=to+(q.z-to)*exp(-slip*K*v/g*dt);}else q.z+=q.w*dt;
    const zd=(q.z-z0)/dt,all=Q.J+more,drag=on*Q.DRAG+(1-on)*Q.FREE;
    q.w=(q.w+(pull-K*q.z-DAMP*exp(-((q.w/SLOW)**2))*zd)/all*dt)/(1+drag/all*dt);
    q.w=max(-MOST,min(MOST,q.w));q.a+=q.w*dt;
  }

  // ---------- its forms ----------
  // (Rings, rods and cogs lie along x: FLAT turns them to the front. A cog's first tooth then points up, the next ones go to the left.)
  const FLAT=[0,-PI/2,0],at=(r,f,z=0)=>[r*cos(f),r*sin(f),z],forms=[],put=(o,kind,hold,p,t=[0,0,0],l=forms)=>l.push({...o,kind,hold,at:p,turn:t});
  const F=DEEP/2;// its front, seen from its middle
  // The rim: one great casting with teeth; smooth plates between its two rough bands, a strap over each joint.
  put({cog:[ROOT,TIP,DEEP-.06,TEETH,IN],wide:[.64,.42]},'rust',true,[0,0,0],FLAT);
  put({ring:[BAND,ROOT-.06,DEEP]},'rust',true,[0,0,0],FLAT);
  put({ring:[PLATE,BAND,DEEP-.04]},'plate',false,[0,0,0],FLAT);
  put({ring:[IN,PLATE,DEEP]},'rust',true,[0,0,0],FLAT);
  // The ring near the axle, a groove in it.
  put({ring:[RING[0],RING[1],DEEP-.10]},'rust',true,[0,0,0],FLAT);
  put({ring:[RING[0]+.02,RING[0]+.16,DEEP]},'rust',true,[0,0,0],FLAT);put({ring:[RING[1]-.16,RING[1]-.02,DEEP]},'rust',true,[0,0,0],FLAT);
  // The hub: a smooth dark drum, a gilt line, nuts, a lamp that still burns.
  put({rod:[HUB,DEEP+.02]},'plate',false,[0,0,0],FLAT);put({rod:[1.18,DEEP+.12]},'plate',false,[0,0,0],FLAT);
  put({ring:[.90,.99,DEEP+.18]},'gold',false,[0,0,0],FLAT);put({ring:[.30,.42,DEEP+.26]},'steel',false,[0,0,0],FLAT);put({lamp:.24},'lamp',false,[0,0,F+.06]);
  for(let i=0;i<10;i++)put({rod:[.085,.10]},'steel',false,at(1.39,(i+.5)*TAU/10,F+.03),FLAT);
  // Five spokes: two rough edges and a smooth dark web; two of them have lost their edges: only the straps hold there; one is mended with timber and rope.
  const L=IN-HUB+.3,MID=(IN+HUB)/2,KIND=['whole','bare','whole','wood','bare'];
  for(let i=0;i<SPOKES;i++){
    const f=i*TAU/SPOKES-PI/2,t=[0,0,f],what=KIND[i],off=(r,s,z)=>[r*cos(f)-s*sin(f),r*sin(f)+s*cos(f),z];
    put({box:[L,what==='bare'?.78:.62,.62]},'plate',false,at(MID,f,F-.42),t);
    if(what!=='bare')for(const s of [-1,1])put({box:[L,.25,.86]},what==='wood'?'wood':'rust',true,off(MID,s*.38,F-.45),t);
    for(const r of what==='bare'?[3.35,4.3]:what==='wood'?[3.2,3.75,4.4]:[3.9])put({box:[.30,what==='wood'?1.10:.98,.94]},what==='wood'?'rope':'rust',true,at(r,f,F-.46),t);
    // Straps over the smooth plates of the rim: at each spoke and twice between them.
    for(const k of [0,1/3,2/3])put({box:[PLATE<BAND?BAND-PLATE+.24:.5,.34,DEEP-.02]},'rust',true,at((PLATE+BAND)/2,f+k*TAU/SPOKES,.012),[0,0,f+k*TAU/SPOKES]);
  }
  // Boards nailed on some of its teeth: there his people stood. A thin line of their light in some of the plates.
  for(const i of [1,5,6,11]){const f=PI/2+i*TAU/TEETH;for(const j of [0,1,2])put({box:[.09,.24,DEEP+.02-.05*(j%2)]},'wood',true,[TIP*cos(f)-(j-1)*.26*sin(f),TIP*sin(f)+(j-1)*.26*cos(f),0],[0,0,f+.02*(j-1)]);}
  for(let i=0;i<15;i++)if(i%4!==2){const f=(i+.5)*TAU/15-PI/2;put({box:[.045,.62,.03]},'lamp',false,at((PLATE+BAND)/2,f,F-.015),[0,0,f]);}
  // The small wheel it once was driven by: smooth and dark: no pick holds. (Thin, low down, close to the rock, and only to be seen: solid, it would catch whoever rides on a tooth between the two.)
  const SMALL={teeth:6,root:1.55,tip:2.35,f:-131*D},far=ROOT+SMALL.root+.86,small=[];SMALL.at=[AT[0]+far*cos(SMALL.f),AT[1]+far*sin(SMALL.f),AT[2]-.42];
  put({cog:[SMALL.root,SMALL.tip,.42,SMALL.teeth],wide:[.56,.34]},'plate',false,[0,0,0],FLAT,small);put({ring:[1.0,1.12,.50]},'steel',false,[0,0,0],FLAT,small);put({ring:[.55,.63,.58]},'gold',false,[0,0,0],FLAT,small);put({rod:[.26,.66]},'steel',false,[0,0,0],FLAT,small);
  for(const f of small)f.ghost=true;
  // What stands still behind them: the frame that carries both.
  const still=[];
  put({rod:[.66,.7]},'steel',false,[0,0,-.75],FLAT,still);
  put({box:[2.5,16.6,.34]},'plate',false,[0,-.2,-.84],[0,0,0],still);for(const x of [-1.12,1.12])put({box:[.20,16.6,.46]},'steel',false,[x,-.2,-.80],[0,0,0],still);
  put({box:[far+1.2,1.3,.30]},'plate',false,[far/2*cos(SMALL.f),far/2*sin(SMALL.f),-.80],[0,0,SMALL.f],still);

  // Old boards tied to the goal's front: they hang down a little way, to the hands of who comes by.
  const board=[],BOARD=[7.15,8.75,12.8,1.5];
  for(let i=0;i<3;i++)put({box:[BOARD[1]-BOARD[0]-.1*(i%2),.40,.13]},'wood',true,[(BOARD[0]+BOARD[1])/2+.04*(i-1),BOARD[2]+.21+i*.41,BOARD[3]-.08],[0,0,.015*(i-1)],board);
  for(const x of [.25,1.35])put({box:[.12,1.95,.05]},'rope',true,[BOARD[0]+x,BOARD[2]+1.05,BOARD[3]+.02],[0,0,0],board);

  // The small wheel's tooth goes into the gap of the great one, where they meet.
  function geared(a){
    // How far the great one's teeth are past the line between the axles (in teeth), the small one's must be half a tooth beside it, going the other way.
    const k=(SMALL.f-PI/2-a)/(TAU/TEETH);return SMALL.f+PI-PI/2+(k+.5)*TAU/SMALL.teeth;
  }

  const room={
    ready:true,title:'HIS WHEEL',goal:'Up to the ledge above the wheel',hint:'Your weight turns it: beside the axle you sink, near the axle only slowly',
    walks:false,tires:.07,// (a ride on it takes a minute without a rest: hanging costs little here)
    ledges:[
      {x:0,y:0,z:2.3,w:5.6,d:4.6,h:1.6},      // the start, under the wheel
      {x:9.3,y:7.6,z:1.5,w:3.2,d:3.0,h:1.8},  // at its right side
      {x:8.7,y:14.6,z:.75,w:3.8,d:1.5,h:.9},  // the goal, above that
    ],
    wall:{x0:-15,x1:18,y1:24,holes:[],smooth:[{x0:-15,x1:18,y0:-9,y1:24}]},// (so wide that nobody gets round the wheel over the rough rock beside it)
    rests:[{x:0,y:0,z:3.8,yaw:0,pitch:.55},{x:8.6,y:7.6,z:2.2,yaw:PI/2,pitch:.15}],
    end:{x:8.7,y:14.6,z:.8,r:2.2},
    bodies:[{id:'wheel',forms},{id:'small',forms:small},{id:'frame',forms:still},{id:'board',forms:board}],
    say:['groan','turn','clack','tick','rush','stop'],
    // For the tests and the climbers.
    wheel:{AT,R,ROOT,TIP,TEETH,IN,BAND,PLATE,RING,HUB,FACE,SPOKES,KIND,SMALL,BOARD,G,Q,HOLD,RUB,GIVE,K,H,turn},
    start(M){
      M.b.frame={x:AT[0],y:AT[1],z:AT[2]};M.b.board={x:0,y:0,z:0};M.b.small={x:SMALL.at[0],y:SMALL.at[1],z:SMALL.at[2],turn:[0,0,1],a:geared(0)};
      M.b.wheel={x:AT[0],y:AT[1],z:AT[2],turn:[0,0,1],a:0};
      M.any={a:0,w:0,z:0,on:0,p:[0,0],creak:0,tick:0,still:true};
    },
    // (Whoever fell need not wait long until it has stopped.)
    back(M){M.any.w*=.25;},
    step(M,dt,you){
      const q=M.any,on=you.load&&you.load.wheel||0,x=you.x-AT[0],y=you.y+1-AT[1],r2=x*x+y*y,m=you.weight||1,hit=you.hit&&you.hit.wheel;
      // Whoever falls or jumps onto it brings his speed along; whoever leaps off it kicks it back.
      if(hit){
        const [vx,vy]=hit,to=(Q.J*q.w+max(-80,min(80,m*(x*vy-y*vx))))/(Q.J+m*r2),d=abs(to-q.w);
        if(d>.03){M.say('clack',min(1,d*3),'wheel');M.shake(min(.5,d*2));}q.w=to;
      }else if(!on&&q.on){
        const [px,py]=q.p,dx=you.vx+q.w*py,dy=you.vy-q.w*px;if(dy>1.5)q.w-=Q.KICK*max(-60,min(60,m*(px*dy-py*dx)))/Q.J;
      }
      q.on=on;q.p=[x,y];
      const b0=abs(q.z),n=max(1,Math.round(dt/H));for(let i=0;i<n;i++)turn(q,-G*m*x*on,m*r2*on,on,dt/n);
      M.b.wheel.a=q.a;M.b.small.a=geared(q.a);
      // ---------- heard ----------
      // It creaks before it goes; it rumbles as it turns, a knock for each peg; the air, when it is fast under you.
      const v=abs(q.w)*ROOT,bent=abs(q.z)/GIVE,k=Math.floor(q.a/(30*D));
      q.creak=max(0,q.creak-dt);
      if(on&&v<.35&&bent>.3&&abs(q.z)>b0+1e-7&&!q.creak){M.say('groan',.25+.6*min(1,bent),'wheel');q.creak=.6;M.shake(.05+.08*min(1,bent));}
      M.say('turn',v<.03?0:min(1,.08+v*.2),'wheel');M.say('rush',on?max(0,min(1,(v-2)*.4)):0);
      if(k!==q.tick&&v>.04){q.tick=k;M.say('tick',min(1,.12+v*.15),'wheel');}
      // (As it lets go, rust falls from the axle.)
      if(v>.25){if(q.still)M.dust([AT[0]+.4*sign(x),AT[1]-HUB,FACE],14);q.still=false;}else if(!q.still&&v<.02){q.still=true;M.say('stop',.35,'wheel');}
    },
  };
  return room;
})();
