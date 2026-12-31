'use strict';
// THE LYING WHEEL (?level=carousel; on the giant: carousel(level, list) in src/carousel.js): a great old ferry wheel, its axle upright, over a drop. Its one platform is the heavy side: at rest it hangs on the far side. From outside one shoots a blade on its rim: it turns, each hit faster; the platform comes round, one jumps on, rides, jumps off. Who is on it himself cannot set it going (what he gives the blade, his feet take back).
// carouselRules: how it is made (forms of the kit: kit-shape.js), how it moves, what a shot does. partRooms.carousel: its test room. Pure (Node-tested: tests/parts/carousel.js).
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
const carouselRules=(()=>{
  const {min,max,abs,sin,cos,exp,hypot,sign,PI,floor}=Math,D=PI/180,UP=[0,0,PI/2],ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x);};
  // Its own frame: the middle of its floor; y up; x: where the platform rests; the wall it hangs on lies at z = side*deep.
  // a: how far it has turned (rad): the platform stands at [cos a, -sin a] (x, z): 0: at rest, PI: right opposite, there one waits for it.
  // IN, OUT: where the platform begins and ends (m from the axle), WIDE: how wide it is; RIM: the hoop that carries the blades; HUB; R: where one stands on it; BLADES: at so many degrees from the platform.
  const IN=4.2,OUT=7.6,WIDE=3.6,RIM=4.4,HUB=1.35,R=6.2,BLADES=[34,71,108,145,-145,-108,-71,-34],HIGH=5.7,FENCE=.92;
  // STEPS: how fast it is after one, two, three hits (rad/s): never faster; MORE: a hit gives at least so much, else the next step; KICKS: over so many s; PICK: so much of it by a pickaxe. FALL: how hard the heavy side pulls it down to where it rests (rad/s2), LEAN: so much it hangs askew (rad).
  // AIR: what slows it: so much for each radian: twice the speed, twice as far, and faster than EASY less still; RUB: the last of it; BRAKE: where it rests an old shoe drags on it, once it is slower than SLOW, and falls into its NOTCH: that draws it in: it stands before the gate, not beside it. OVER: a hit always brings it over the top, no slower than this. SHOVE: what his pull does to it as it turns, REST: more where it rests (little: at rest it stands: who shoots from on top sees that nothing turns).
  const Q={STEPS:[.50,.88,1.42],MORE:.14,KICKS:.30,PICK:.5,FALL:.02,LEAN:.055,AIR:.050,EASY:.9,RUB:.003,BRAKE:1.3,SLOW:.40,OVER:.30,SHOVE:.02,REST:.03,NOTCH:.45};
  // It hangs loose in its bearings: it swings (rad/s, how soon it is still), SWING: by his pull aside, NOD: by his steps up and down, TILT: never more (rad).
  // GRIP: so much his feet hold against its turning (m/s2), PULL: how much of the rest he feels.
  const GRIP=3,PULL=1.6,L={W:2.3,CALM:.22,SWING:.0145,NOD:.0060,TILT:.052};

  // ---------- turning ----------
  const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
  const about=(x,y,z,a)=>{const l=hypot(x,y,z)||1,s=sin(a/2)/l;return [x*s,y*s,z*s,cos(a/2)];};
  const turned=(q,[x,y,z])=>{const [a,b,c,w]=q,u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);return [x+w*u+b*t-c*v,y+w*v+c*u-a*t,z+w*t+a*v-b*u];};
  // The way a place at angle f goes as the wheel turns (a grows): [x, z].
  const along=f=>[-sin(f),-cos(f)];
  const fresh=()=>({a:0,w:0,push:0,over:0,sx:0,sz:0,vx:0,vz:0,swing:BLADES.map(()=>0),speed:BLADES.map(()=>0),lit:BLADES.map(()=>0),shots:0,turns:0,creak:0,tick:0,still:true,slips:0,passed:0,rider:false});

  // One step of the wheel q. d: his pull [x, y, z] in its own frame (m/s2).
  function turn(q,d,dt){
    const g=q.push*(1-exp(-dt/Q.KICKS));q.push-=g;if(abs(q.push)<1e-3)q.push=0;
    q.w+=g;
    const [tx,tz]=along(q.a),f=max(-30,min(30,d[0]*tx+d[2]*tz)),near=ease((cos(q.a)-.45)/.4)*(1-ease(abs(q.w)/Q.SLOW))*(abs(q.push)<.03&&!q.over?1:0);
    q.w+=(-(Q.FALL+Q.NOTCH*near)*sin(q.a)+(Q.SHOVE+Q.REST*near)*f/R)*dt;q.w*=exp(-(Q.AIR*min(1,(Q.EASY/max(.1,abs(q.w)))**2)+Q.BRAKE*near)*dt);
    const c=(Q.RUB+.005*near)*dt;q.w=abs(q.w)<=c?0:q.w-sign(q.w)*c;
    // (A shot has set it going: a pawl holds it as it climbs, until the platform is over the top.)
    if(q.over){const s=q.over;if(abs(q.push)<.2&&q.w*s<Q.OVER)q.w=s*min(Q.OVER,max(q.w*s,0)+1.2*dt);}
    const a=q.a;q.a+=q.w*dt;const top=v=>floor((v+PI)/(2*PI));if(top(a)!==top(q.a)){q.over=0;q.passed++;}
    q.turns+=abs(q.w)*dt/(2*PI);
  }
  // It swings in its bearings: sx, sz: how far its upright leans, beside LEAN.
  function sways(q,d,dt){
    const {W,CALM,SWING,NOD,TILT}=L,px=cos(q.a),pz=-sin(q.a),v=-max(-30,min(30,d[1]))*NOD;
    q.vx+=(-W*W*q.sx-2*CALM*W*q.vx+d[0]*SWING+v*px)*dt;q.vz+=(-W*W*q.sz-2*CALM*W*q.vz+d[2]*SWING+v*pz)*dt;q.sx+=q.vx*dt;q.sz+=q.vz*dt;
    const l=hypot(q.sx,q.sz);if(l>TILT){const k=TILT/l,o=(q.vx*q.sx+q.vz*q.sz)/l;q.sx*=k;q.sz*=k;if(o>0){q.vx-=q.sx/TILT*o;q.vz-=q.sz/TILT*o;}}
  }
  // The blades hang on hinges: a hit throws one back, his wind stirs them.
  function flaps(q,d,dt){for(let j=0;j<q.swing.length;j++){const [tx,tz]=along(q.a+BLADES[j]*D),v=(d[0]*tx+d[2]*tz)*.12;q.speed[j]+=(-70*q.swing[j]-4.2*q.speed[j]+v)*dt;q.swing[j]+=q.speed[j]*dt;const m=.62;if(abs(q.swing[j])>m){q.swing[j]=sign(q.swing[j])*m;q.speed[j]*=-.4;}q.lit[j]=max(0,q.lit[j]-dt*1.6);}}
  // A hit from outside (a pickaxe: k<1) at blade j, that way (dx, dz: in its own frame): at rest it turns the way it was hit; once it turns, each hit makes it faster, by one step. -> 1 or -1
  function shot(q,j,dx,dz,k=1){
    const s=struck(q,j,dx,dz,k),v=abs(q.w+q.push),to=Q.STEPS.find(e=>e>=v+Q.MORE)??max(v,Q.STEPS[2]);
    q.push+=s*(to-v)*k;if(k>=1)q.over=s;q.shots++;q.still=false;return s;
  }
  // The blade alone: it rings, swings back on its hinge, shines. Nothing else of the wheel stirs. -> the way it turns, or would turn
  function struck(q,j,dx,dz,k=1){
    const [tx,tz]=along(q.a+BLADES[j]*D),l=hypot(dx,dz)||1,e=(dx*tx+dz*tz)/l,p=abs(e)<.03?1:sign(e),v=q.w+q.push;q.speed[j]=p*(k<1?4:7.5);q.lit[j]=1;return abs(v)>.12?sign(v):p;
  }

  // ---------------- its forms ----------------
  // (Along x a rod lies outwards: turn [0, f, 0]: at angle f. UP: it stands.)
  const out=(r,f,y=0,z=0)=>[r*cos(f)+z*sin(f),y,-r*sin(f)+z*cos(f)],TONE={wood:.50,rope:.62,gold:.62,leather:1.5},tone=(kind,o)=>o.tone??TONE[kind]??1,box=(w,h,d,kind,at,turn=[0,0,0],o={})=>({box:[w,h,d],kind,at,turn,...o,tone:tone(kind,o)}),rod=(r,l,kind,at,turn=[0,0,0],o={})=>({rod:[r,l],kind,at,turn,...o,tone:tone(kind,o)});
  // A rope wound round a post r thick, from y up, n times (under it a plain rod for the hands).
  const coil=(r,x,y,z,n)=>[rod(r+.03,n*.075,'rope',[x,y+n*.0375,z],UP,{seen:false,thin:true}),{ring:[r-.02,r+.055,.068],kind:'rope',at:[x,y+.0375,z],turn:UP,repeat:[n,0,.075,0],ghost:true,tone:.62}];
  // A rag of a banner, ragged at its lower end: z: where it hangs, w wide, h high.
  const rag=(x,y,z,w,h,bend)=>[{plate:[w,h,.02],bend,kind:'cloth',at:[x,y-h/2,z],turn:[0,PI/2,0],ghost:true,rivets:false,tone:1.1},{plate:[w*.62,h*.34,.02],bend,kind:'cloth',at:[x+.01,y-h*1.12,z-w*.12],turn:[0,PI/2,.06],ghost:true,rivets:false,tone:.9}];
  // What one walks on and holds on to: all of it old timber, on iron.
  const under=(w,d,x,y,z)=>({box:[w,.06,d],kind:'wood',at:[x,y-.034,z],seen:false});
  function wheel(){
    const l=[],w=WIDE/2,m=(IN+OUT)/2,MAST=5.65;
    // The hub: a drum with a wooden top; the axle, a rope wound round it where one's hands are.
    l.push(rod(HUB,.10,'wood',[0,-.05,0],UP),rod(HUB+.06,.34,'rust',[0,-.29,0],UP),rod(.95,1.0,'plate',[0,-.95,0],UP),{ring:[.98,1.16,.18],kind:'steel',at:[0,-.75,0],turn:UP},rod(.27,HIGH+2.2,'plate',[0,(HIGH-2.2)/2,0],UP),...coil(.29,0,.85,0,15),{ring:[.27,.46,.16],kind:'gold',at:[0,2.35,0],turn:UP,tone:.7},{ring:[.27,.40,.12],kind:'gold',at:[0,4.1,0],turn:UP,tone:.6});
    // The gangway: boards on two beams. (Under every row of boards a floor that is not seen: what looks for the ground looks straight down, on one line, and a seam let it through: one stood in the deck to one's knees.)
    for(const s of [-1,1])l.push(box(IN-1,.26,.16,'rust',[(IN+1)/2,-.24,s*.36]));l.push(box(.31,.075,1.12,'wood',[1.42,-.0375,0],[0,0,0],{repeat:[9,.334,0,0]}),under(2.94,1.10,2.756,0,0));
    // (Its rails: who is thrown inwards from the platform stays on it.)
    for(const s of [-1,1]){l.push(box(IN-1.75,.11,.09,'wood',[(IN+1.75)/2,.50,s*.60]),box(IN-1.75,.16,.06,'wood',[(IN+1.75)/2,.20,s*.60]));for(const x of [1.8,2.95])l.push(box(.12,.62,.12,'wood',[x,.27,s*.60]));}
    // The platform: broad boards, beams under them.
    l.push(box(.325,.09,WIDE,'wood',[IN+.17,-.045,0],[0,0,0],{repeat:[10,.340,0,0]}),under(3.36,WIDE-.04,IN+1.70,0,0));for(const z of [-w+.3,0,w-.3])l.push(box(OUT-IN+.1,.22,.20,'rust',[m,-.20,z]));for(const x of [IN+.10,OUT-.12])l.push(box(.20,.24,WIDE+.10,'rust',[x,-.34,0]));
    // Round it, on all four sides: a fence (his FORWARD throws one .3 m high, and in the air one gets over .35 m more: carry.js, cave.js), so that nobody is thrown off, whichever way it is turned just then: one jumps over it; a post at both corners where one comes in.
    const T=FENCE,P=.07;for(const x of [OUT-.07,IN+.06])l.push(rod(.06,WIDE-.1,'wood',[x,T-.06,0],[0,PI/2,0]));for(const [y,t] of [[.15,.62],[.44,.54]])for(const x of [OUT-.07,IN+.06])l.push(box(.08,.26,WIDE-.1,'wood',[x,y,0],[0,0,0],{tone:x>6?t:t+.05}));l.push(box(.07,.12,WIDE+.06,'rust',[OUT-.05,-.06,0]));
    for(const s of [-1,1]){
      const z=s*(w-.07);l.push(rod(.065,OUT-IN-.05,'wood',[m,T-.03,z]),box(OUT-IN-.1,.24,.07,'wood',[m,.17,z]),box(OUT-IN-.1,.10,.06,'wood',[m,.46,z],[0,0,.02]));l.push(rod(P,T+.12,'wood',[m,(T+.12)/2,z],UP));
      // (Its tall posts at the inner corners: at the outer ones, where one comes flying in, they knocked one off again.)
      l.push(rod(.085,T+.12,'wood',[OUT-.09,(T+.12)/2,z],UP),rod(.085,2.25,'wood',[IN+.09,1.125,z],UP),...coil(.085,IN+.09,1.45,z,5),rod(.03,.56,'wood',[IN+.09,2.12,z+s*.22],[0,PI/2,0],{ghost:true}),...rag(IN+.09,2.10,z+s*.26,.40,.62,.5*s));
    }
    // The mast in its middle: from everywhere on it one step to a firm hold; the big banner on it: from far away one sees by it where the platform is; it ends 2.7 m over the floor: whoever holds the mast sees out under it.
    l.push(rod(.20,4.5,'wood',[MAST,2.25,0],UP),...coil(.20,MAST,.95,0,13),...coil(.20,MAST,2.75,0,4),rod(.25,.12,'rust',[MAST,4.45,0],UP),rod(.05,2.0,'wood',[MAST,4.18,.78],[0,PI/2,0],{ghost:true}),...rag(MAST,4.14,.93,1.45,.92,.7),...rag(MAST+.03,4.0,.72,.70,1.0,.4));
    for(const s of [-1,1])l.push(rod(.05,1.15,'wood',[MAST,.40,s*.40],[0,PI/2,s*.95],{ghost:true}));
    return l;
  }
  // What carries the blades, and what is left of its other platforms: smooth iron: no pick holds, no foot stays (slips).
  function rim(){
    const l=[{ring:[RIM-.12,RIM+.12,.24],kind:'plate',at:[0,-.16,0],turn:UP},{ring:[RIM-.09,RIM+.09,.14],kind:'plate',at:[0,-1.05,0],turn:UP}];
    for(const g of BLADES)l.push(rod(.06,.9,'plate',out(RIM,g*D,-.6),UP));// (No spoke beside the gangway: between the two nobody would get through.)
    for(const g of BLADES)if(abs(g)>40){const f=g*D;l.push(rod(.075,RIM-HUB+.1,'plate',out((RIM+HUB)/2,f,-.17),[0,f,0]),rod(.055,3.5,'plate',out(2.75,f,-.62),[0,f,-.27]));}
    // (Three arms it had once: two have broken off.)
    for(const [g,n] of [[125,1.5],[-122,1.05]]){const f=g*D;for(const s of [-1,1])l.push(box(n,.26,.15,'rust',out(RIM+n/2,f,-.24-.05*s,s*.36),[0,f+.05*s,-.05],{hold:false}));l.push(box(.14,.2,1.0,'rust',out(RIM+.35,f,-.36),[0,f,0],{hold:false}),box(.5,.06,.24,'wood',out(RIM+.55,f,-.06,.2),[.1,f+.3,.1],{hold:false}));}
    return l;
  }
  // A blade: an old round shield of bronze, on a hinge; in some there still stick the arrows of those who once called the ferry so.
  const TALL=1.52,BROAD=1.52,MID=.88;
  function blade(j){
    const s=j%2?-1:1,FRONT=[0,PI/2*s,0],t=[.40,.32,.36,.30,.35,.41,.31,.38][j],l=[{turned:[[.13,.02],[.105,.34],[0,.70]],thick:.07,kind:'gold',at:[0,MID,0],turn:FRONT,tone:t},{ring:[.66,.76,.13],kind:'gold',at:[0,MID,0],turn:FRONT,tone:.62},{ring:[.36,.41,.30],kind:'gold',at:[0,MID,-.02*s],turn:FRONT,tone:.52},rod(.17,.40,'gold',[0,MID,0],FRONT,{tone:1.05}),rod(.06,1.5,'rust',[0,.03,0],[0,0,0],{hold:false}),box(.13,.34,.10,'rust',[.34,.10,0],[0,0,0],{hold:false}),box(.13,.34,.10,'rust',[-.34,.10,0],[0,0,0],{hold:false}),box(1.30,.10,.05,'rust',[0,MID,-.04*s],[0,0,0],{hold:false}),box(.10,1.34,.05,'rust',[0,MID-.02,-.04*s],[0,0,0],{hold:false})];
    for(const [n,x,y,a,b] of [[0,.34,1.16,.3,.2],[0,-.30,.60,-.2,.35],[2,.40,.66,.25,-.2],[3,-.36,1.14,-.35,.1],[5,.28,1.24,.2,.3],[5,.40,.55,-.3,-.2],[6,-.42,.98,.15,.25]])if(n===j)l.push(rod(.017,.62,'wood',[x,y,.30*s],[0,PI/2+a,b],{ghost:true}),box(.12,.10,.012,'leather',[x+.02*a,y,.56*s],[0,PI/2+a,b],{ghost:true}));
    return l;
  }
  // What stands still: a beam over it, struts under it, back to the wall. deep: how far that is (m).
  // GATE: on both sides, where one waits and where it rests, two posts like those of the platform: as they come together, one jumps. [x, y: where one stands there]. stages: with timber stages to stand on, where the rock has no ledges.
  // Under it, UNDER m below its floor, an old net on beams: whoever misses falls into it; from it boards lead up to both stages.
  const GATE=[[-9.0,.30],[8.7,-.25]],UNDER=5;
  // Three old boards and two ropes, side by side, from low up to top, for the pickaxes: their middle at x, z; front: they look along z, else along x.
  const boards=(x,z,low,top,front)=>{const at=(d,y,o)=>front?[x+d,y,z+o]:[x+o,y,z+d],b=(a,h,t)=>front?[a,h,t]:[t,h,a];return [...[-.60,0,.60].map((d,i)=>({box:b(.57,top-low-.08-.05*i,.11),kind:'wood',at:at(d,(top+low)/2-.04-.025*i,0),tone:[.60,.52,.66][i]})),...[.22,.60].map(k=>({box:b(1.86,.12,.19),kind:'rope',at:at(0,top-(top-low)*k,0),tone:.7}))];};
  // A net, w by d, its middle at x, y, z. Under its ropes a thick mat that is not drawn: whoever falls does not fall through it. On its open sides (all but that by the wall, s) it is drawn up on posts, SIDE high: his FORWARD throws nobody over it.
  const SIDE=1.5,net=(x,y,z,w,d,s=-1)=>{
    const l=[{net:[w,d],mesh:.75,r:.045,at:[x,y,z],kind:'rope',ghost:true},{box:[w,.7,d],kind:'rope',at:[x,y-.30,z],seen:false}],h=y+SIDE/2,Z=z-s*d/2;
    for(const e of [-1,1]){const X=x+e*w/2;l.push({net:[SIDE,d],mesh:.75,r:.035,at:[X,h,z],turn:[0,0,PI/2],kind:'rope',ghost:true},{box:[.16,SIDE,d],kind:'rope',at:[X,h,z],seen:false},rod(.05,d,'rope',[X,y+SIDE,z],[0,PI/2,0],{ghost:true}));for(let i=0;i<=3;i++)l.push(rod(.09,SIDE+.35,'wood',[X,h,Z+s*d*i/3.2],UP));}
    l.push({net:[w,SIDE],mesh:.75,r:.035,at:[x,h,Z],turn:[PI/2,0,0],kind:'rope',ghost:true},{box:[w,SIDE,.16],kind:'rope',at:[x,h,Z],seen:false},rod(.05,w,'rope',[x,y+SIDE,Z],[0,0,0],{ghost:true}));for(let i=1;i<5;i++)l.push(rod(.09,SIDE+.35,'wood',[x-w/2+w*i/5,h,Z],UP));
    return l;};
  function still(deep,s,stages){
    const l=[],H=HIGH-.28,ROCK=1.2,aim=(x,y,z)=>{const n=hypot(x,y,z);return [0,Math.atan2(-z,x),Math.asin(y/n)];};// (its length, x, goes that way)
    l.push({ring:[.40,.70,.40],kind:'rust',at:[0,H,0],turn:UP,hold:false},/* (All beams end ROCK deep in the rock: behind an end that only touches it one was caught.) */box(.40,.50,deep+.7+ROCK,'plate',[0,H+.42,s*(deep/2-.35+ROCK/2)]),box(.58,.10,deep+.4+ROCK,'rust',[0,H+.70,s*(deep/2-.2+ROCK/2)],[0,0,0],{hold:false}));
    // (Timber props it, from the wall up to the beam, and from the axle's foot down to the wall.)
    for(const e of [-1,1]){const x=2.9,y=2.6,z=deep*.62;l.push(rod(.13,hypot(x,y,z)+.5,'wood',[e*(.25+x/2),H+.35-y/2,s*(deep-z/2)],aim(e*x,-y,s*z)));const a=2.6,b=1.9,c=deep-.6;l.push(rod(.14,hypot(a,b,c)+.6,'wood',[e*a/2,-2.55-b/2,s*(.6+c/2)],aim(e*a,-b,s*c)));}
    l.push(rod(.52,.6,'rust',[0,-2.45,0],UP,{hold:false}),box(.7,.4,deep-.1+ROCK,'plate',[0,-2.9,s*(deep/2+.05+ROCK/2)]));
    // (So wide that it catches who is late off the fast wheel, too: 11 m out past the axle, and on along the wall under the leap to a far ledge.)
    if(stages){const o=11,D=deep+1.6,z=s*(D-o)/2,d=D+o,A=-12,B=15;l.push(...net((A+B)/2,-UNDER,z,B-A,d,s),rod(.10,B-A+.4,'wood',[(A+B)/2,-UNDER+.02,-s*o]));for(const X of [A,B]){l.push(rod(.13,d,'wood',[X,-UNDER+.02,z],[0,PI/2,0]));const b=2.4,c=min(deep+3,d*.6);l.push(rod(.10,hypot(b,c)+.4,'wood',[X,-UNDER-b/2,s*(deep-c/2)],aim(1e-4,-b,s*c)));}for(const [x,y] of GATE)l.push(...boards(x-Math.sign(x)*.11,s*4.2,-UNDER,y));}
    for(const [x,y] of GATE){const o=Math.sign(x),P=x+o*.16;for(const z of [-1.73,1.73]){const e=Math.sign(z);l.push(rod(.09,2.5,'wood',[P,y+1.15,z],UP),...coil(.09,P,y+1.45,z,5),rod(.03,.56,'wood',[P,y+2.22,z+e*.22],[0,PI/2,0],{ghost:true}),...rag(P,y+2.20,z+e*.26,.38,.56,.5*e));}
      // (A deck of boards out from the wall, two beams under it, a strut.)
      if(stages){const w=2.8,X=x+o*w/2,L=deep+2.6,n=Math.floor(L/.34);l.push(box(w,.11,.325,'wood',[X,y-.055,-s*2.4],[0,0,0],{repeat:[n,0,0,s*.34]}),under(w-.02,n*.34-.04,X,y,s*(-2.4+(n-1)*.17)));for(const e of [-1,1]){l.push(box(.24,.30,L,'wood',[X+e*(w/2-.3),y-.26,s*(L/2-2.55)]));const b=3.2,c=deep*.72;l.push(box(hypot(b,c)+.5,.22,.22,'wood',[X+e*(w/2-.3),y-.4-b/2,s*(deep-c/2)],aim(1e-4,-b,s*c)));}
        // (A rail on its outer side and its far one: who waits there without a hold is not thrown off by his FORWARD. Open to the wheel and to the rock.)
        const Z=-s*2.45,F=x+o*(w-.08),m=5.4;l.push(rod(.065,w-.1,'wood',[X,y+FENCE-.04,Z]),box(w-.1,.22,.07,'wood',[X,y+.20,Z]),box(w-.1,.10,.06,'wood',[X,y+.52,Z]),rod(.065,m,'wood',[F,y+FENCE-.04,Z+s*m/2],[0,PI/2,0]),box(.07,.22,m,'wood',[F,y+.20,Z+s*m/2]),box(.06,.10,m,'wood',[F,y+.52,Z+s*m/2]));for(const [a,c] of [[x+o*.1,Z],[F,Z],[F,Z+s*m/2],[F,Z+s*m]])l.push(rod(.075,FENCE+.16,'wood',[a,y+(FENCE+.16)/2,c],UP));}}
    return l;
  }

  // ---------- one or more of them as a mechanism of the kit ----------
  // An entry: {at: [x, y, z]: the middle of its floor, turn: rad: which way its x lies, deep: m to the wall, side: 1 or -1: the wall lies there (z), id: a name before those of its bodies}.
  const say=(M,name,v,at,o)=>M.say(name,v,{at,...o});
  function machine(list){
    const all=list.map((e,i)=>({turn:0,deep:8.6,side:-1,id:list.length>1?i+'/':'',...e})),bodies=[];
    for(const e of all){e.wheel=e.id+'wheel';e.rim=e.id+'rim';e.blades=BLADES.map((_,j)=>e.id+'b'+j);bodies.push({id:e.wheel,forms:wheel(),soft:.35},{id:e.rim,forms:rim(),soft:.35},...e.blades.map((id,j)=>({id,forms:blade(j),soft:.35})),{id:e.id+'still',forms:still(e.deep,e.side,e.stages)});}
    // Where all of it is now.
    function lay(M,e,q){
      const base=about(0,1,0,e.turn),lx=Q.LEAN+q.sx,lz=q.sz,A=mul(base,mul(about(lz,0,-lx,hypot(lx,lz)),about(0,1,0,q.a))),[x,y,z]=e.at;for(const id of [e.wheel,e.rim])M.b[id]={x,y,z,q:A};
      e.blades.forEach((id,j)=>{const f=BLADES[j]*D,p=turned(A,out(RIM,f,.02));M.b[id]={x:x+p[0],y:y+p[1],z:z+p[2],q:mul(A,mul(about(0,1,0,f),about(1,0,0,-q.swing[j])))};});
    }
    // A level direction [x, z] in a wheel's own frame.
    const own=(e,x,z)=>{const c=cos(e.turn),s=sin(e.turn);return [x*c-z*s,x*s+z*c];};
    const m={all,bodies,own,
      start(M){M.any.wheels=all.map(fresh);all.forEach((e,i)=>{M.b[e.id+'still']={x:e.at[0],y:e.at[1],z:e.at[2],turn:[0,1,0],a:e.turn};lay(M,e,M.any.wheels[i]);});},
      step(M,dt,you){
        const P=M.walk?M.walk.S.drag:[0,0,0];M.push=null;let far=null;
        all.forEach((e,i)=>{
          const q=M.any.wheels[i],[dx,dz]=own(e,P[0],P[2]),d=[dx,P[1],dz];turn(q,d,dt);sways(q,d,dt);flaps(q,d,dt);lay(M,e,q);
          // Smooth round iron: whoever comes down on it slips off, outwards.
          const on=you.stands===e.rim||e.blades.includes(you.stands);q.slips=on?q.slips+dt:0;if(on){const x=you.x-e.at[0],z=you.z-e.at[2],l=hypot(x,z)||1,k=30+60*min(1,q.slips*3);M.push=[x/l*k,0,z/l*k];}
          // Is he on it, or in the air above it, come from it? Then his shots do not turn it (shoot).
          const its=b=>b===e.wheel||b===e.rim||e.blades.includes(b),px=you.x-e.at[0],pz=you.z-e.at[2],pr=hypot(px,pz),holds=you.on.some(h=>its(h.body));
          if(its(you.stands)||holds)q.rider=true;else if(you.ground||you.hangs||pr>OUT+2||abs(you.y-e.at[1])>6)q.rider=false;
          // The faster, the more he is drawn outwards: on his feet he slides to the fence; far: what his arms and his view tell of it (m).
          if((holds||you.stands===e.wheel)&&pr>1){const g=q.w*q.w*pr,k=min(1,g/11);far=[px/pr*k,pz/pr*k,holds?1:.45];if(!holds&&!on&&g>GRIP)M.push=[px/pr*(g-GRIP)*PULL,0,pz/pr*(g-GRIP)*PULL];}
          // (Caught between two of its irons, in the air and not falling: thrown clear of them.)
          const x=you.x-e.at[0],y=you.y-e.at[1],z=you.z-e.at[2],o=q.was;q.was=[x,y,z];q.caught=o&&!you.ground&&!you.hangs&&!you.on.length&&hypot(x,z)<9&&abs(y)<4&&hypot(x-o[0],y-o[1],z-o[2])<.6*dt?(q.caught||0)+dt:0;
          if(q.caught>.3){q.caught=0;const l=hypot(x,z)||1,k=l>3?3:-3;M.toss([x/l*k,3,z/l*k],e.rim,.6);}
          heard(M,e,q,hypot(...P),dt);
        });
        const F=M.far=M.far||[0,0],c=1-exp(-dt*3.5);for(const i of [0,1])F[i]+=((far?far[i]*far[2]:0)-F[i])*c;
      },
      // The nearest blade before a ray (o: from where, d: a unit long), as they lie now: {dist, i: which wheel, j: which blade}, or null. (A little larger than they are, more so as it turns.)
      hit(X,o,d,far=90){
        let best=null;all.forEach((e,i)=>{const [x,y,z]=[0,1,2].map(k=>e.at[k]-o[k]),t=x*d[0]+y*d[1]+z*d[2];if(t<-8||t>far+8||hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t)>8)return;
          const more=X.M.any.wheels[i].still?.10:.25;e.blades.forEach((id,j)=>{const b=X.by[id],n=b.m,T=b.T,u=[o[0]-T[0],o[1]-T[1],o[2]-T[2]],P=[0,1,2].map(k=>n[k]*u[0]+n[3+k]*u[1]+n[6+k]*u[2]),V=[0,1,2].map(k=>n[k]*d[0]+n[3+k]*d[1]+n[6+k]*d[2]),H=[BROAD/2+more,TALL/2+more,.20],C=[0,MID,0];
            let a=0,c=far;for(let k=0;k<3;k++){if(abs(V[k])<1e-9){if(abs(P[k]-C[k])>H[k])return;continue;}let g=(C[k]-H[k]-P[k])/V[k],h=(C[k]+H[k]-P[k])/V[k];if(g>h)[g,h]=[h,g];a=max(a,g);c=min(c,h);if(a>c)return;}
            if(!best||a<best.dist)best={dist:a,i,j};});});return best;
      },
      // It is hit, that way (d: in the metres of X). how: 'pick': by a pickaxe: half as much. -> which way it turns; 0: he is on it himself: it does not
      shoot(M,{i,j},d,how){const e=all[i],q=M.any.wheels[i],[x,z]=own(e,d[0],d[2]),pick=how==='pick',k=pick?Q.PICK:1,at=e.blades[j];say(M,'bell',pick?.45:.8,at,{pitch:pick?3.1:2.3});say(M,'clack',1,at);
        // (He stands or hangs on it: a ring, sparks, a small shake: no turning.)
        if(q.rider){M.shake(.16);struck(q,j,x,z,k);return 0;}const s=shot(q,j,x,z,k);say(M,'groan',.7,e.wheel,{wait:.12});M.shake(.1);return s;},
      // For level.foes (climb-room.js): what a shot or a pickaxe meets.
      foes:X=>({rayHit(o,d){const h=m.hit(X,o,d);return h&&{dist:h.dist,foe:{...h,d:[...d]},shut:true};},shoot(h,how){m.shoot(X.M,h.foe,h.foe.d,how);return false;}}),
    };
    // It groans as it is set going, grinds, a click for each tooth of its pawl: by these one hears how fast it is; they come from where the platform is: louder and louder as it comes.
    function heard(M,e,q,pull,dt){
      const v=abs(q.w)*R,o=turned(M.b[e.wheel].q,[R,0,0]),there=[e.at[0]+o[0],e.at[1]+o[1],e.at[2]+o[2]];q.creak=max(0,q.creak-dt);say(M,'turn',v<.05?0:min(1,.14+v*.15),there,{pitch:.7+.05*v});
      const k=floor(q.a/(15*D));if(k!==q.tick){q.tick=k;if(v>.15)say(M,'tick',min(1,.36+v*.10),there,{pitch:.8});}
      if(pull>7&&!q.creak){q.creak=1.4;say(M,'groan',.4,e.wheel);}
      if(v>.6)q.still=false;else if(!q.still&&v<.05&&abs(q.push)<.05){q.still=true;say(M,'stop',.6,there);}
    }
    return m;
  }
  return {IN,OUT,WIDE,RIM,HUB,R,BLADES,HIGH,FENCE,GATE,Q,L,TALL,BROAD,MID,fresh,turn,sways,flaps,shot,struck,along,wheel,rim,blade,still,boards,net,machine,mul,about,turned,ease};
})();

// ---------- its test room ----------
partRooms.carousel=(()=>{
  // The wheel's middle: [x, y, z]; the two quays end EDGE m from its axle, NEAR where it rests: the platform passes 1.4 and 1.1 m before them. TOP: how high the first one lies (nobody can stand lower than -4: cave.js). NET: there hangs an old net under it all.
  // FAR: there, along the wall, begins the far ledge, over a gap: whoever leaps off by the wall comes so far after three hits; after two he falls short, into the net.
  const TOP=6.5,AT=[0,TOP-.30,9.1],EDGE=9.0,NEAR=8.7,FAR=12.6,NET=TOP-5.6,W=AT[2],m=carouselRules.machine([{at:AT,deep:W,side:-1}]);
  const {boards}=carouselRules,net=[/* (into the rock, so that nobody is caught between the two) */...carouselRules.net(3.5,NET,W+.9,33,22.4),...[-12.9,19.9].map(x=>({rod:[.10,22.4],kind:'wood',at:[x,NET+.02,W+.9],turn:[0,Math.PI/2,0]})),{rod:[.10,33],kind:'wood',at:[3.5,NET+.02,W+12.0]}];
  return {...m,ready:true,title:'THE LYING WHEEL',walks:true,tires:.3,deep:12,low:-8,moss:.45,
    walk:[['forward',9,5],['up',8,5],['forward',9,5],['down',8,7]],
    ledges:[
      {x:-EDGE-2.6,y:TOP,z:W-2.4,w:5.2,d:14,h:1.7},     // where one waits for it
      {x:NEAR+5.4,y:TOP-.55,z:9.95,w:10.8,d:7.5,h:1.7},   // where it rests: the way on, long; by the wall there is the gap
      {x:FAR+2.9,y:TOP+2.4,z:2.9,w:5.8,d:5.8,h:1.6},{x:FAR+3.1,y:TOP+.9,z:2.85,w:6.0,d:5.7,h:1.5},{x:FAR+3.1,y:TOP-.58,z:6.0,w:5.8,d:1.0,h:1.6},// the far ledge, blocks of rock: the end (the last one stops the crack between it and the quay: one was caught in it)
    ],
    wall:{x0:-17,x1:23,y0:-9,y1:TOP+15,holes:[]},
    rests:[{x:-EDGE-2.0,y:TOP,z:W+3.4,yaw:-Math.PI/2+.17,pitch:-.03},{x:NEAR+2,y:TOP-.55,z:W+1.5,yaw:Math.PI/2,pitch:-.03}],
    end:{x:FAR+3.3,y:TOP+2.4,z:2.6,r:2.3},
    bodies:[...m.bodies,{id:'net',forms:net,drag:false},{id:'boards',forms:[...boards(-EDGE+.11,W-5.2,NET,TOP),...boards(NEAR-.11,W+3.4,NET,TOP-.55),/* (an old boarding net over the far ledge's edge: whoever comes flying catches it) */...boards(FAR+1.6,5.87,TOP-.6,TOP+2.4,true),{net:[5.0,5.6],mesh:.5,r:.035,at:[FAR-.08,TOP-.1,3.2],turn:[0,0,Math.PI/2],kind:'rope'}],drag:false}],
    AT,TOP,EDGE,NEAR,NET,FAR,
    start(M){m.start(M);M.b.net={x:0,y:0,z:0};M.b.boards={x:0,y:0,z:0};},
    // Two lines, no more: where one shoots from, as long as it stands still; on it: to hold the mast, until one does.
    line(M,you){
      const q=M.any.wheels[0],holds=you.on.some(h=>h.body==='wheel');if(holds)M.any.held=true;if(you.stands==='wheel'||holds)return M.any.held?'':'Hold the mast';
      return q.still&&you.ground&&you.x<-EDGE+.3?'Shoot a shield from here: it turns':'';
    },
    look:(scene,M,level)=>typeof carousel!=='undefined'?carousel.room(scene,M,level):null,
  };
})();
if(typeof module!=='undefined')module.exports={carouselRules};
