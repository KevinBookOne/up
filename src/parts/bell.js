'use strict';
// HIS ALARM BELL: a bell of bronze on a beam between two rocks; who hangs on it swings it with his own weight (?level=part-bell). Nobody has rung it since the war.
// It swings to the left and right. Go over to the side it swings to, every time anew: higher each time; let go, and you fly with its speed. Too wide, and the clapper strikes: BOOM: a light pick is shaken off.
// Pure (Node-tested: tests/parts/bell.js); what the fields mean: CONTRACT.md. All heights on the bell: metres from its axle, less than 0: below. a: its angle (rad), more: its mouth to the right.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
partRooms.bell=(()=>{
  const {min,max,abs,sin,cos,exp,hypot,sign,atan2,asin,PI}=Math,D=PI/180,clamp=(v,m)=>max(-m,min(m,v));
  // AT: the axle's middle. OWN: how fast it swings by itself (rad/s: 4 s there and back). LIP: its lowest edge; LOW, HIGH: the two rough bands [from, to]; EYE: where the clapper hangs in it; BALL: from there to the ball, FAT: its radius; TAIL: the rope-bound end below the ball [from, to].
  const AT=[0,12.7,4.4],OWN=1.55,LIP=-7,LOW=[-6.95,-6.2],HIGH=[-5.1,-4.4],EYE=-1.5,BALL=5.2,FAT=.85,TAIL=[-6.02,-7.1];
  // PUSH: what a body does that goes over to one side (rad/s2 for each metre), SOON: how long that counts (s): who only hangs there does nothing; LEAN: the lean to where he hangs. RUB, AIR: what slows it, slowly and fast. END: here it runs onto its stops (rad).
  const PUSH=.14,SOON=1,FAR=1.3,LEAN=.034,RUB=.03,AIR=.082,END=50*D,STOPS=60;
  // The clapper: QUICK: how fast it swings by itself (rad/s), TOW: how little the bell takes it along (so it stays behind, and strikes), STIFF: what slows it in the bell; GAP: so far it can go in there (rad); HEAVY: its share of the bell, WITH: with somebody on it; SPRING: how much of the blow comes back. ITS: as PUSH, for who hangs on it.
  const QUICK=2.1,TOW=.10,STIFF=.22,GAP=17.3*D,HEAVY=.045,WITH=.09,SPRING=.3,ITS=.62;
  // A blow: from this speed on it is a stroke (rad/s): BOOM; below it only hums. REST: s between two; ANSWER: s until something far away answers, and between two answers.
  const STROKE=.46,HUM=.10,REST=.5,ANSWER=[3.4,14],H=1/240;

  // ---------- who hangs on it ----------
  // Where the body is on that part, in its own metres: [across, up], and which side of it he hangs on (-1 left .. 1 right); null: not on it.
  function rider(you,id,x,y,z,a){
    const l=you.on.filter(o=>o.body===id),c=cos(a),s=sin(a);
    if(!l.length){if(you.stands!==id)return null;const u=you.x-x,v=you.y-y;return [u*c+v*s,v*c-u*s,0,1];}
    let px=0,py=0,k=0;for(const o of l){const u=o.x-x,v=o.y-y,w=o.z-z,e=u*c+v*s;px+=o.x;py+=o.y;k+=e/(hypot(e,w)||1);}
    const n=l.length;px/=n;py/=n;k/=n;const u=px-x,v=py-y;
    // (The place of his picks on it, and from there to the body as it hangs, straight down.)
    return [u*c+v*s+you.x-px,v*c-u*s+you.y-py,id==='bell'?k:clamp((px-you.x)/-.5,1),n/you.on.length];
  }
  // What he does to it: r: where he was (it follows slowly), q: where he is. On its front and back going across counts, on its sides going up and down: away from you, W; towards you, S.
  function works(r,q,dt){
    if(!q){r.on=false;return 0;}
    if(!r.on){r.on=true;r.x=q[0];r.y=q[1];r.k=q[2];}
    const e=1-exp(-dt/SOON);r.x+=(q[0]-r.x)*e;r.y+=(q[1]-r.y)*e;r.k+=(q[2]-r.k)*e;
    return (clamp(q[0]-r.x,FAR)-clamp(q[1]-r.y,FAR)*r.k)*q[3];
  }

  // ---------- how they swing ----------
  // One small step. q: {a, w: the bell, b, v: the clapper (upright: 0), bell, clap: who rides them}. -> how hard the clapper struck (rad/s), 0: not.
  function swing(q,on,at,weight,t,dt){
    const p=works(q.bell,on,dt)*weight,u=works(q.clap,at,dt)*weight;
    let f=-OWN*OWN*sin(q.a)-RUB*q.w-AIR*abs(q.w)*q.w+PUSH*p-(on?LEAN*weight*q.bell.x*on[3]:0)+.018*sin(.93*t);
    if(abs(q.a)>END)f-=STOPS*(q.a-sign(q.a)*END)+4*q.w;
    q.w+=f*dt;q.a+=q.w*dt;
    q.v+=(-QUICK*QUICK*sin(q.b)-TOW*(f*cos(q.a-q.b)-q.w*q.w*sin(q.a-q.b))-STIFF*(q.v-q.w)+ITS*u)*dt;q.b+=q.v*dt;
    const r=q.b-q.a,s=sign(r),hit=(q.v-q.w)*s;
    if(abs(r)<GAP)return 0;
    q.b=q.a+s*GAP;if(hit<=0)return 0;
    const j=(1+(hit>HUM?SPRING:0))*hit,m=at?WITH:HEAVY;q.v-=s*j*(1-m);q.w+=s*j*m;return hit;
  }

  // ---------- its forms ----------
  // (turned: a shell round x; UP stands it upright. there(f, r, y, tilt): on the bell, f: how far round it, 0: its front.)
  const UP=[0,0,PI/2],bell=[],clap=[],frame=[];
  const there=(f,r,y,tilt=0)=>{const c=cos(f),s=sin(f),e=cos(tilt),g=sin(tilt);return {at:[r*s,y,r*c],turn:[atan2(g*c,e*c),asin(clamp(s*e,1)),atan2(-s*g,c)]};};
  const nail=(f,r,y)=>({at:[r*sin(f),y,r*cos(f)],turn:[0,f-PI/2,0]});
  // (Its outline, from the crown to the lip.)
  const LINE=[[-1.26,.30],[-1.32,.95],[-1.58,1.40],[-2.10,1.62],[-3.20,1.74],[-4.30,1.86],[-5.20,2.03],[-6.10,2.25],[-6.60,2.42],[LIP,2.58]];
  const wide=y=>{for(let i=1;i<LINE.length;i++)if(y>=LINE[i][0]){const [a,b]=LINE[i-1],[c,d]=LINE[i];return b+(d-b)*(y-a)/(c-a);}return LINE[LINE.length-1][1];};
  const round=(kind,out,thick,...ys)=>({turned:ys.map(y=>[y,wide(y)+out]),thick,kind,turn:UP});
  bell.push({edge:false,turned:LINE,thick:.16,kind:'plate',hold:false,turn:UP});
  bell.push({...round('rust',.05,.18,LOW[0],-6.6,LOW[1]),hold:true,edge:false});
  // (The upper one is a thick collar, nailed round it when it once cracked: it holds the body off the lip, so his feet are free.)
  bell.push({...round('rust',.20,.34,HIGH[0]+.1,HIGH[1]-.1),hold:true,edge:false});for(let i=0;i<20;i++){const f=(i+.5)/20*2*PI;for(const y of [-4.95,-4.55])bell.push({rod:[.07,.12],kind:'rust',hold:true,edge:false,...nail(f,wide(y)+.40,y)});}
  // The thick ring inside, where the ball strikes: worn bright.
  bell.push({turned:[[-6.4,2.30],[-6.95,2.485]],thick:.10,kind:'steel',hold:false,turn:UP});
  // Straps that join the bands; lines of gold and their signs above, where nothing holds.
  for(const f of [-150,-95,-38,38,95,150])bell.push({box:[.42,1.28,.12],kind:'rust',hold:true,edge:false,...there(f*D,wide(-5.65)+.10,-5.65,-.22)});
  for(const y of [-2.35,-3.35])bell.push({...round('gold',.085,.05,y,y-.06),hold:false});
  for(let i=0;i<12;i++){const f=(i+.5)/12*2*PI,g=(x,y,w,h)=>bell.push({box:[w,h,.05],kind:'gold',hold:false,...there(f+x/1.75,wide(y)+.09,y,-.11)}),k=i%4;if(k===0){g(0,-2.72,.09,.38);g(0,-3.05,.12,.12);}if(k===1){g(-.13,-2.85,.09,.55);g(.13,-2.85,.09,.55);}if(k===2){g(0,-2.65,.36,.09);g(0,-2.86,.24,.09);g(0,-3.06,.12,.09);}if(k===3){g(-.12,-2.92,.09,.40);g(.04,-2.64,.36,.09);}}
  // What it hangs from: loops of iron, a block of timber tied with rope, the axle.
  for(const [x,z] of [[-.55,0],[.55,0],[0,-.45],[0,.45]])bell.push({rod:[.11,.75],kind:'rust',at:[x,-1.02,z],turn:UP});
  bell.push({box:[2.3,.62,1.2],kind:'wood',at:[0,-.42,0]},{rod:[.19,2.5],kind:'steel',hold:false,turn:[0,PI/2,0]});
  for(const x of [-.82,.82])bell.push({box:[.34,.70,1.28],kind:'rope',at:[x,-.42,0]});
  // The clapper: a smooth shaft, the ball, below it an end bound with rope.
  clap.push({rod:[.13,4.6],kind:'steel',hold:false,at:[0,-2.25,0],turn:UP},{turned:[[-BALL-.05,0],[-BALL+.05,0]],thick:2*FAT-.1,kind:'steel',hold:false,turn:UP});
  clap.push({rod:[.17,TAIL[0]-TAIL[1]],kind:'rope',hold:true,at:[0,(TAIL[0]+TAIL[1])/2,0],turn:UP},{turned:[[TAIL[1]-.04,0],[TAIL[1]+.04,0]],thick:.5,kind:'rust',hold:true,turn:UP});
  // The beam from rock to rock (its middle is the frame's own place), iron round it; two cheeks carry the axle; struts at its ends.
  const BEAM=1.5,END_X=11.7;// how far its middle is over the axle; where the rock begins
  frame.push({box:[2*END_X+1,1,1],kind:'wood'});
  for(const x of [-9.6,-6.4,-3.2,3.2,6.4,9.6])frame.push({box:[.5,1.1,1.1],kind:'rust',at:[x,0,0]});
  for(const x of [-7.4,4.6])frame.push({box:[.62,1.09,1.09],kind:'rope',at:[x,0,0]});
  for(const z of [-.86,.86])frame.push({box:[.8,2.1,.2],kind:'rust',at:[0,-.9,z]});
  for(const s of [-1,1])frame.push({box:[3.6,.34,.4],kind:'rust',at:[s*(END_X-1.2),-1.7,0],turn:[0,0,s*-.80]});
  // A gilt ring on the wall behind it, with marks: how wide it swings; the two large ones: from here on it strikes.
  frame.push({ring:[8.0,8.12,.06],kind:'gold',hold:false,at:[0,-BEAM,.10-AT[2]],turn:[0,PI/2,0]});
  for(let g=-50;g<=50;g+=5){const big=abs(g)===35,f=g*D,h=big?.8:g%10?.22:.42,r=7.98-h/2;frame.push({box:[big?.2:.08,h,.06],kind:'gold',hold:false,at:[r*sin(f),-r*cos(f)-BEAM,.11-AT[2]],turn:[0,0,f]});}

  // ---------- the room ----------
  const ROCK=8.5;// so far from the middle the two ledges begin
  // (From below they run back into the wall: at the front, where one flies, each is only half as high as h.)
  const ledges=[
    {x:-4.1,y:2,z:6.3,w:5.8,d:11.6,h:2.6},                      // the low one, under the bell: whoever misses the goal comes down here, not in the deep
    {x:ROCK+1.6,y:9.2,z:5.3,w:3.2,d:10.2,h:8},                 // the middle one, right: a small swing takes you to the foot of its rock, a wider one higher up
    {x:END_X+1.7,y:15.8,z:5.3,w:3.4,d:10.2,h:14},              // the rock that carries the beam
    {x:-ROCK-1.6,y:11.7,z:5.3,w:3.2,d:10.2,h:5.2},               // the goal, left: a slab, nothing below it: only a wide swing takes you there
    {x:-END_X-1.7,y:15.8,z:5.3,w:3.4,d:10.2,h:7.5},
  ];
  // ---------- the strokes ----------
  const roof=n=>[[-3.1,2.2],[2.4,6.1],[-.6,5.0],[4.8,3.1],[-5.2,5.6],[1.2,2.0]][n%6];
  function stroke(M,q,hit,you){
    const k=min(1,.5+(hit-STROKE)*2),mine=o=>o.body==='bell'||o.body==='clapper',l=you.on.filter(mine),firm=l.filter(o=>o.firm);
    q.last=M.t;if(!q.strokes++)q.firstAt=q.wide;q.shiver=k;M.say('bell',k,'bell');if(M.shake)M.shake(l.length||mine({body:you.stands})?k:k*.3);
    if(M.dust)for(let i=0;i<3;i++){const [x,z]=roof(q.strokes*2+i);M.dust([x,18.6,z],8+Math.round(10*k));}
    if(M.t-q.answer>ANSWER[1]){q.answer=M.t;M.say('bell',.22,{pitch:.4,wait:ANSWER[0]});M.say('groan',.25,{pitch:.5,wait:ANSWER[0]+.6});}
    // Light picks come out; of two light ones one stays, until the next stroke. One firm pick alone works loose: strike anew before the next.
    if(!l.length)return;
    if(firm.length){if(l.length>firm.length&&M.loose)M.loose(o=>mine(o)&&!o.firm);else if(l.length===1&&M.slack)M.slack(mine);}
    else if(M.loose){const stays=l.length>1?l[1].hand:-1;M.loose(o=>mine(o)&&o.hand!==stays);q.shaken++;}
  }
  function start(M){
    M.any=Object.assign(M.any||{},{a:.012,w:0,b:.012,v:0,bell:{on:false,x:0,y:0,k:0},clap:{on:false,x:0,y:0,k:0},last:-9,answer:-99,strokes:0,shaken:0,shiver:0,most:0,wide:0});
    M.b.beam={x:AT[0],y:AT[1]+BEAM,z:AT[2]};M.b.bell={};M.b.clapper={};set(M);
  }
  function set(M){
    const q=M.any,z=AT[2]+.004*q.shiver*sin(M.t*115);
    Object.assign(M.b.bell,{x:AT[0],y:AT[1],z,turn:[0,0,1],a:q.a});
    Object.assign(M.b.clapper,{x:AT[0]-EYE*sin(q.a),y:AT[1]+EYE*cos(q.a),z,turn:[0,0,1],a:q.b});
  }
  function step(M,dt,you){
    const q=M.any,B=M.b.bell,C=M.b.clapper,on=rider(you,'bell',B.x,B.y,B.z,q.a),at=rider(you,'clapper',C.x,C.y,C.z,q.b),was=q.w,a0=q.a,first=on&&!q.bell.on||at&&!q.clap.on;
    // (Whoever jumps onto it gives it a little of his speed.)
    if(first){const h=you.hit&&(you.hit.bell||you.hit.clapper),v=clamp(h?h[0]:you.vx||0,8);if(on)q.w+=.012*v;else q.v+=.05*v;M.say('clack',.35,on?'bell':'clapper');}
    const n=max(1,Math.ceil(dt/H-1e-6));let hit=0;for(let i=0;i<n;i++)hit=max(hit,swing(q,on,at,you.weight||1,M.t+i*dt/n,dt/n));
    q.shiver*=exp(-dt/.18);if(q.shiver<.02)q.shiver=0;
    // Heard: it groans where it turns back; the axle grinds, and the air rushes the faster it goes.
    if(was*q.w<0){q.wide=abs(q.a);q.most=max(q.most,q.wide);if(q.wide>4*D)M.say('groan',min(.8,.12+q.wide*.8),'bell');if(q.wide>END-.5*D)M.say('stop',.7,'bell');}
    M.say('turn',min(.5,max(0,abs(q.w)-.12)*.5),'bell');M.say('rush',on||at?min(1,max(0,abs(q.w)-.35)*1.1):0);
    if(hit>=STROKE&&M.t-q.last>REST)stroke(M,q,hit,you);else if(hit>HUM&&hit<STROKE)M.say('bell',.05+.12*hit/STROKE,'bell');
    set(M);
  }
  return {
    ready:true,title:'HIS ALARM BELL',goal:'Swing the bell, and fly from it up to the lamp on the left',hint:'Hang on the rust and go with the swing: A, D',
    walks:false,tires:.18,deep:9,ledges,wall:{x0:-15,x1:15,y1:19,holes:[],smooth:[{x0:-END_X,x1:END_X,y0:-12,y1:24}]},
    lamps:[{x:-1.7,y:2.5,z:2.4,far:9},{x:-ROCK-.5,y:12.2,z:8.6,far:8},{x:ROCK+.5,y:9.7,z:8.6,far:8}],
    rests:[{x:-2.6,y:2,z:11.3,yaw:-.12,pitch:.40},{x:ROCK+1.5,y:9.2,z:4.4,yaw:PI/2,pitch:.05}],
    end:{x:-ROCK-1.6,y:11.7,z:4.1,r:2.2},
    bodies:[{id:'beam',forms:frame},{id:'bell',forms:bell},{id:'clapper',forms:clap}],
    start,step,
    // For the tests and the bots.
    AT,OWN,LIP,LOW,HIGH,EYE,BALL,FAT,TAIL,GAP,END,STROKE,ROCK,END_X,BEAM,LINE,wide,swing,rider,works,
  };
})();
if(typeof module!=='undefined')module.exports=partRooms.bell;
