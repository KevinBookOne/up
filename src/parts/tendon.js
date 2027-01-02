'use strict';
// HIS TENDONS (?level=part-tendon): five cables of twisted rope and wire behind the knee of the giant. While he stands they hang slack; whenever he moves they snap tight, and shoot you up like a bowstring.
// Climb out to the middle while it hangs low (there it is frayed), feel it hum and tremble, let go as it snaps. Near its ends hardly anything happens. Who misses falls onto a net of old ropes, or grabs the cable below.
// Pure (Node-tested: tests/parts/tendon.js). x to the right, y up, z out of the rock; its face is z=0. (Its picture: tendon-look.js.)
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
// EDIT: made anew with fewer of them, and with other nets, when they hang outside on him (big-iron-on-him.js): partRooms.tendon.of({count, net: what is other at the lowest net}).
// ONETENDON: of({one: {long, turn, up, aside, z: [how far out it runs, from end to end]}}): a single cable, its middle at 0, 0, and nothing else: no net, no grease, no ledge; it throws you `up` metres over its middle, to where `aside` degrees from straight up point (one-tendon.js). The room itself knows nothing of it.
{const tendonRoom=({count=5,net={},one=null}={})=>{
  const {min,max,abs,sin,cos,exp,sqrt,hypot,atan2,ceil,PI}=Math,clamp=(v,a,b)=>max(a,min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k);};

  // ---------- when ----------
  // SNAP: from slack to tight (s). TIGHT: it stays so until then, SLACK: and hangs deep again after so long more (s from the snap; the next cable has just come down as you arrive at it).
  // From his move on you can let go: from OPEN to SHUT (s) with all of its force, until LATE with less and less. BEST: just then a bell rings, and the last one throws you BONUS as fast. SLIPS: then a light grip is torn out, and who only stands on it flies.
  const SNAP=.28,TIGHT=.6,SLACK=.9,OPEN=-.12,SHUT=.55,LATE=.95,BEST=[.14,.42],BONUS=1.08,SLIPS=.2;
  // His walk here: [way, metres, s he rests after it]. Three moves, one after the other: three shots, for whoever is quick. Then he stands.
  const WALK=[['up',5,1],['forward',8,1],['down',5,5]];

  // ---------- where ----------
  // SAG: how deep it hangs (m), DENT: and so much more under you, R: half as thick as it is. V: how fast it throws you (m/s), LAST: the last one. WIDE: all of its force so far from its middle (share of its length), and none any more from NONE on.
  // Z: so far out of the rock they run: nobody fits in behind them. OUT: so far out you fly by, MOST: no throw is faster.
  const R=.45,Z=.78,SAG=one?clamp(one.long*.2,1.8,4.4):3.2/* ONETENDON */,DENT=.95,V=20.6,LAST=23.4,MOST=25.6,WIDE=.17,NONE=.42,OUT=1.75,G=20.5;
  // From a to b, a on the left. They lean in turns: each throws you square to itself, to the middle of the next one. slick: greased from, to (share of its length): there no pick holds.
  const lean=(n,x,y,side,slick,v=V)=>{const a=[x-8,y+2.05*side,Z],b=[x+8,y-2.05*side,Z],l=hypot(b[0]-a[0],b[1]-a[1]);return {id:'c'+n,n,a,b,l,v,mid:[x,y],up:[(a[1]-b[1])/l,(b[0]-a[0])/l],slick,phase:n*1.7};};
  const alone=o=>{const t=(o.turn||0)*PI/180,x=o.long/2*cos(t),y=o.long/2*sin(t);return Object.assign(lean(1,0,0,1,[]),{a:[-x,-y,Z],b:[x,y,Z],l:o.long,up:[-sin(t),cos(t)]});};// ONETENDON
  const deep=one&&one.z?s=>{const l=one.z,k=clamp(s,0,1)*(l.length-1),i=min(l.length-2,Math.floor(k));return l[i]+(l[i+1]-l[i])*(k-i);}:()=>Z;// ONETENDON
  const C=one?[alone(one)]:[
    lean(1,-3,9,1,[[.74,.88]]),
    lean(2,3,20.8,-1,[[.22,.29],[.71,.78]]),
    lean(3,-3,32.6,1,[[.24,.30],[.72,.84]]),
    lean(4,3,44.4,-1,[[.14,.26],[.70,.76]]),
    lean(5,-3,56.2,1,[[.22,.28],[.74,.90]])].slice(0,count);C[C.length-1].v=LAST;
  // Where each of them throws you: the middle of the next one, or the ledge at the top; GOAL: x, s until you are there, and how high your eyes come (m): just over the next one as it hangs again, so that you float beside it for a moment.
  const GOAL=C.map((c,i)=>C[i+1]?[C[i+1].mid[0],1.05,C[i+1].mid[1]-SAG+.75]:[c.mid[0]+(c.n%2?11.2:-11.2),1.5,c.mid[1]+7.8+1.68+2.6]);
  // Each is cut into pieces where the grease begins and ends: {name, from, to, slick, n: how many points}.
  for(const c of C){
    const cuts=[0,...c.slick.flat(),1];c.pieces=[];for(let i=0;i+1<cuts.length;i++)c.pieces.push({name:c.id+'_'+i,from:cuts[i],to:cuts[i+1],slick:i%2===1,n:ceil((cuts[i+1]-cuts[i])*c.l/(one?.45:.7))+1});
    // Broken strands: at: where, long (m), way: how they stand out [x,y,z]. All where it is worn: in its middle.
    const S=[[.36,1.1,[-.5,.7,.35]],[.42,1.4,[-.35,-.8,.4]],[.47,1.0,[.2,.85,.45]],[.53,1.5,[.15,-.85,.4]],[.58,1.1,[.5,.7,.4]],[.65,1.2,[.4,-.75,.3]]];
    c.frays=S.map(([at,long,w],i)=>{const l=hypot(...w),q=.02*sin(c.phase*3+i*2.1);return {name:c.id+'_f'+i,at:at+q,long:long*(1+.15*sin(c.phase+i)),way:w.map(v=>v/l)};});
  }
  // Nets of old ropes, each under a cable: middle, how wide, how deep. They give under you; and they hang on his tendons too: as he moves they toss who stands on them (not at the rough rock beside it), up to the cable he has missed (TOSS: when, s after the snap: it has come down again as he gets there).
  const TOSS=[.5,.85];
  const NETS=one?[]/* ONETENDON */:[{id:'net1',x:0,y:1.2,z:4.9,w:38,d:9.4,...net},...C.slice(1).map((c,i)=>({id:'net'+(i+2),x:c.n%2?-9.3:9.3,y:c.mid[1]-9.2,z:2.2,w:13.6,d:3.8}))];
  // A ledge under the upper end of each cable: there it runs by at the height of your chest, and down over the edge. Outside of it the rock is rough, from the net up, and over it: up there, across, and down onto it. All the rest of the wall is worn smooth by the cables. The last ledge: the top.
  const ledge=(x,y,w=2.8,d=3,h=1.1)=>({x,y,z:d/2,w,d,h}),strip=(x0,x1,y0,y1)=>({x0,x1,y0,y1});
  const LEDGES=[...C.map(c=>ledge(c.n%2?-11.95:11.95,c.mid[1]+.4,3.9,2.8,1)),ledge(9.2,64,7.6,4.2,1.4)];
  const ROUGH=C.flatMap((c,i)=>{const y0=i?NETS[i].y-.4:0,y=LEDGES[i].y,q=c.n%2?(a,b,...l)=>strip(a,b,...l):(a,b,...l)=>strip(-b,-a,...l);return [q(-16.3,-14.1,y0,y+3.4),q(-14.1,-11.9,y+1,y+3.4)];});

  // ---------- one cable ----------
  // What it is like: k: 1 slack, 0 tight. Two waves of it, up (q1, q2) and one out of the wall (o1): [how far (m), how fast]; dent: under you, at: where. All of them are springs, taken a whole step at once, exactly: never too much, whatever the step.
  const wave=(q,to,w,calm,dt)=>{const x=q[0]-to,d=w*sqrt(1-calm*calm),e=exp(-calm*w*dt),c=cos(d*dt),s=sin(d*dt)/d,v=q[1];q[0]=to+e*(x*(c+calm*w*s)+v*s);q[1]=e*(v*(c-calm*w*s)-x*w*w*s);};
  const snap=u=>1-(1.5*u*u-.5*u*u*u),slackness=t=>t<0?1:t<SNAP?snap(t/SNAP):t<TIGHT?0:ease((t-TIGHT)/SLACK);
  const cable=()=>({k:1,q1:[0,0],q2:[0,0],o1:[0,0],dent:[0,0],at:.5,rides:false,tight:true,near:0});
  // Its place at the share s of its length: hanging, dented where you hang, swinging, trembling just before it snaps.
  const tent=(s,at)=>{const a=clamp(at,.06,.94),r=.05,d=abs(s-a),v=s<a?s/a:(1-s)/(1-a);return d<r?v-(r-d)*(r-d)/(4*r)/(a*(1-a)):v;};
  const hangs=(q,s)=>q.k*SAG*4*s*(1-s)+q.dent[0]*max(q.k,.1)*tent(s,q.at);
  function place(c,q,s,t,o=[0,0,0]){
    const u=sin(PI*s),down=hangs(q,s),shiver=q.near*q.near*(.030*sin(3*PI*s)*sin(t*97+c.phase)+.022*sin(5*PI*s)*sin(t*131)),up=q.q1[0]*u+q.q2[0]*sin(2*PI*s)+shiver;
    o[0]=c.a[0]+(c.b[0]-c.a[0])*s+c.up[0]*up;o[1]=c.a[1]+(c.b[1]-c.a[1])*s-down+c.up[1]*up;o[2]=deep(s)+q.o1[0]*u+shiver*.6;return o;
  }
  // t: s since his last move began, at the end of this step dt. s: where you hang on it, or -1; w: how heavy you are, hit: how fast you came down on it, in this step only; his: what his move does to it, in or out of the wall (m/s2): slack, it swings with him.
  function pull(q,t,dt,s,w=1,hit=0,his=0){
    const go=h=>{const f=(1-q.k)*(1-q.k),w1=2.9+11.6*f;wave(q.q1,0,w1,.13,h);wave(q.q2,0,w1*2,.14,h);wave(q.o1,clamp(his*.55*q.k/6.3,-.18,.8),2.5+7*f,.12,h);wave(q.dent,s>=0?w*(DENT*4*q.at*(1-q.at)+.12):0,5.6,.34,h);};
    if(s>=0){if(!q.rides){if(q.dent[0]<.15)q.at=s;q.dent[1]+=clamp(-hit*.4,0,4);q.o1[1]-=.5;}q.at+=(s-q.at)*(1-exp(-dt*14));}q.rides=s>=0;
    if(t<SNAP)q.tight=false;
    // It has come tight: what is left of its speed goes on as a wave.
    if(!q.tight&&t>=SNAP){
      q.tight=true;const rest=min(dt,t-SNAP),v=.42*1.5/SNAP,d=max(0,q.dent[0]),a=clamp(q.at,.1,.9),part=n=>2*sin(n*PI*a)/(n*n*PI*PI*a*(1-a));
      q.k=0;go(dt-rest);q.q1[1]+=v*(SAG*1.03+d*part(1));q.q2[1]+=v*(d*part(2)+.35);q.o1[1]+=1.1;q.dent[1]=0;go(rest);return;
    }
    q.k=slackness(t);go(dt);
  }

  // ---------- how it throws ----------
  // How much of its force at s, and t seconds after it began to snap (less than 0: before).
  const where01=s=>1-ease((abs(s-.5)-WIDE)/(NONE-WIDE)),when01=t=>t<OPEN||t>LATE?0:t<=SHUT?1:1-.65*ease((t-SHUT)/(LATE-SHUT));
  const share=(c,x)=>clamp((x-c.a[0])/(c.b[0]-c.a[0]),0,1);
  // Letting go of cable c at s, t: {v: the speed you fly with, free: so long his moves leave you alone, best} or null: it does nothing for you. x, z: where your body is, eye: how high your eyes are; low: so far it still hangs under its straight line (m): it takes you along up there first.
  // ONETENDON: the middle of your body comes `up` metres over the middle of the cable, wherever it is as you let go (top: how high that is); less near its ends and late; aside: its highest place lies there.
  function alone1(c,s,t,eye){const f=where01(s)*when01(t),h=one.up*f*f,T=sqrt(2*max(1,c.mid[1]+h-eye+.78)/G);return f<.3||h<1.5?null:{v:[h*Math.tan((one.aside||0)*PI/180)/T,G*T,0],free:T,best:t>=BEST[0]&&t<=BEST[1]&&abs(s-.5)<.12,top:c.mid[1]+h};}
  function shot(c,s,t,x,z=OUT,low=0,eye=0){
    if(one)return alone1(c,s,t,eye);// ONETENDON
    const best=t>=BEST[0]&&t<=BEST[1]&&abs(s-.5)<.12,full=where01(s)*when01(t),[goal,T,top]=GOAL[c.n-1],need=top&&eye?sqrt(2*G*clamp(top-eye+(best&&c.n===C.length?1.2:0),8,16))/c.up[1]:sqrt((c.v*(best&&c.n===C.length?BONUS:1))**2+2*G*max(0,low)),v=min(MOST,need*full);if(v<3)return null;
    // (It helps a little: so that you come by the middle of the next one, and at arm's length from it. A weak one takes you nowhere: rather up and back down onto your own net.)
    const vy=c.up[1]*v,vx=c.up[0]*v,back=2*vy/G+.6;
    return {v:[full>.75?vx+clamp((goal-x)/T-vx,-1.7,1.7):clamp((c.mid[0]*1.6-x)/back,-3,3),vy,clamp((OUT-z)/1.1,-1.2,1.2)],free:max(.3,2*vy/G),best};
  }


  // ---------- the whole room ----------
  function start(M){
    const A=M.any=Object.assign(M.any||{},{c:C.map(cable),nets:NETS.map(()=>({y:[0,0],on:false,done:true})),tips:C.map(c=>c.frays.map(()=>({e:[[0,0],[0,0]],at:null}))),t:9,move:null,near:0,ticks:0,shots:0,best:0,loose:false,cable:-1,me:[0,0,OUT]});
    for(const c of C)M.b[c.id]={x:0,y:0,z:0};M.b.clamps={x:0,y:0,z:0};M.b.stays={x:0,y:0,z:0};for(const n of NETS)M.b[n.id]={x:n.x,y:n.y,z:n.z};
    // (For the bots: the front of cable n at the share s of its length, as it is now.)
    A.at=(n,s)=>{const o=place(C[n-1],A.c[n-1],s,M.t);o[2]+=R;return o;};
    M.rope=M.rope||{};ropes(M,1/120);stays(M);return A;
  }
  // The points of all the ropes.
  const P=[0,0,0],points=(M,name,n)=>M.rope[name]||(M.rope[name]=Array.from({length:n},()=>[0,0,0]));
  function ropes(M,dt){
    const A=M.any;C.forEach((c,i)=>{
      const q=A.c[i];
      for(const p of c.pieces){const l=points(M,p.name,p.n);for(let j=0;j<p.n;j++)place(c,q,p.from+(p.to-p.from)*j/(p.n-1),M.t,l[j]);}
      // A strand: its root goes with the cable, its tip comes after, and stands up stiff before the snap.
      c.frays.forEach((f,j)=>{
        const T=A.tips[i][j],l=points(M,f.name,5);place(c,q,f.at,M.t,P);
        if(T.at)for(let a=0;a<2;a++){const e=T.e[a];e[0]=clamp(e[0]-(P[a]-T.at[a])*.7,-.8*f.long,.8*f.long);wave(e,0,11+9*q.near,.16,dt);}T.at=[P[0],P[1]];
        const stiff=q.near*.05*sin(M.t*83+j*2);for(let n=0;n<5;n++){const u=n/4,b=u*u;l[n][0]=P[0]+f.way[0]*u*f.long+T.e[0][0]*b;l[n][1]=P[1]+f.way[1]*u*f.long+(T.e[1][0]-.28*f.long*(1-q.near)+stiff)*b;l[n][2]=P[2]+f.way[2]*u*f.long;}
      });
    });
  }
  function stays(M){for(const q of STAYS){const l=points(M,q.name,6),b=M.b[NETS[q.i].id].y;for(let j=0;j<6;j++){const u=j/5;l[j][0]=q.x;l[j][1]=b+(q.y+q.up-b)*u-.35*4*u*(1-u)*(1+(b-q.y));l[j][2]=q.z+(.1-q.z)*u;}}}
  const his=M=>M.walk?(M.walk.his?M.walk.his()/* CALM: from his hip up the climber feels nothing of his walk, his tendons do: full-room.js */:M.walk).tell():null,say=(M,...a)=>{if(M.say)M.say(...a);};
  function step(M,dt,you){
    const A=M.any,m=his(M),on=you.on||[],w=you.weight||1,hit=you.hit||{},ear=A.cable>=0?C[A.cable].id:'c1';
    A.me=[you.x,you.y,you.z];
    // His next move begins, just between two steps: all of them snap.
    A.t+=dt;if(m&&m.on&&m.q!==A.move){A.move=m.q;A.t=m.t;A.loose=false;say(M,'clack',1,{at:ear,pitch:.6});}
    // Told before: a groan, and three ticks, faster and faster.
    const near=m&&!m.on?m.near:0;if(near>0){if(!A.near){A.ticks=0;say(M,'groan',.7,ear);}[.02,.5,.8].forEach((at,k)=>{if(A.ticks===k&&near>=at){A.ticks++;say(M,'tick',.4+.25*k,ear);}});}A.near=near;
    A.cable=-1;{const a=one?null/* ONETENDON */:drawn(you),b=off(M,you);M.push=a&&b?[a[0],a[1],b[2]]:a||b;}
    C.forEach((c,i)=>{
      const q=A.c[i],mine=on.filter(h=>h.body===c.id),stood=you.stands===c.id,rides=mine.length>0||stood,s=mine.length?mine.reduce((a,h)=>a+share(c,h.x),0)/mine.length:stood?share(c,you.x):-1;
      q.near=near;pull(q,A.t,dt,s,w,hit[c.id]?hit[c.id][1]:0,M.walk?M.walk.S.drag[2]:0);if(!rides)return;A.cable=i;
      // A light grip does not hold what comes now, nor do your feet: you fly, like it or not.
      if(!A.loose&&A.t>=SLIPS&&A.t<SHUT&&where01(s)>.3&&!mine.some(h=>h.firm)){A.loose=true;if(mine.length){if(M.loose)M.loose(c.id);}else{const r=shot(c,s,A.t,you.x,you.z,hangs(q,s),you.y+1.68);if(r&&M.toss){A.flies=r;/* ONETENDON */M.toss(r.v,c.id);}}}
    });
    // The nets give, and swing you up again.
    NETS.forEach((n,i)=>{const q=A.nets[i],s=you.stands===n.id||on.some(h=>h.body===n.id);if(s&&!q.on)q.y[1]-=clamp(hit[n.id]?-hit[n.id][1]*.45:.6,.6,6.5);q.on=s;if(A.t<dt){q.done=false;q.y[1]-=2.4;}if(!q.done&&A.t>=TOSS[0]){if(A.t<TOSS[1]&&you.stands===n.id&&!on.length&&abs(you.x-C[i].mid[0])<8){q.done=true;q.y[1]=7;say(M,'groan',.5,n.id);if(M.toss){const left=m&&m.on?max(.3,m.q.m.end-m.t):0,V=M.walk?M.walk.S.v:null;M.toss(toss(i,you,left?V.map(v=>.6*v/left):undefined),n.id);};}else if(A.t>=TOSS[1])q.done=true;}wave(q.y,s?-.35*w:0,6.6,.2,dt);q.y[0]=clamp(q.y[0],-1.1,.6);M.b[n.id].y=n.y+q.y[0];});
    // Your eyes tremble with it, crumbs fall where it is held.
    if(A.cable>=0&&M.shake){const k=A.t<.5?.85*(1-A.t):near*near*.22;if(k>.02)M.shake(k);}if(A.t<dt&&M.dust){const c=C[max(0,A.cable)];M.dust(c.a,10);M.dust(c.b,10);}
    ropes(M,dt);stays(M);
  }
  // You let go (the kit asks): {body, x,y,z: where the pick was, v, jumped}.
  function fling(M,q){
    const c=C.find(c=>c.id===q.body);if(!c)return null;const A=M.any,m=his(M),t=m&&!m.on&&A.t>LATE?-(1-m.near)*carryRules.WARN:A.t,s=share(c,q.x),r=shot(c,s,t,A.me[0],A.me[2],hangs(A.c[c.n-1],s),A.me[1]+1.68);
    if(!r)return null;A.flies=r;/* ONETENDON */A.shots++;if(r.best){A.best++;say(M,'bell',.8,c.id);}return r;
  }

  // Who falls past is drawn to the first net under him that he can still reach, so much (m/s2; at most DRAWN): the holes between them are for flying up through, not for falling down. null: he falls onto one, or there is none.
  // And nobody falls faster than FALL (m/s).
  const DRAWN=22,FALL=26;
  function drawn(you){
    if(you.ground||you.hangs||!(you.vy<-.2))return null;let best=null,least=99;
    for(let i=NETS.length-1;i>=0&&least>DRAWN;i--){const n=NETS[i];const h=you.y-n.y;if(h<.3||h>15)continue;const t=(you.vy+sqrt(you.vy*you.vy+2*G*h))/G,need=(p,v,m,w)=>{const d=clamp(p+v*t,m-w,m+w)-p-v*t;return 2*d/(t*t);},x=need(you.x,you.vx,n.x,n.w/2-.7),z=need(you.z,you.vz,n.z-.2,n.d/2-.9),l=hypot(x,z);if(l<least){least=l;best=[x,0,z];}}
    const slow=you.vy<-FALL?G+(-FALL-you.vy)*12:0;if(!best||least<.05||least>60)return slow?[0,slow,0]:null;const k=min(1,DRAWN/least);return [best[0]*k,slow,best[2]*k];
  }
  // The cables are round: whoever comes down on one, or beside it at the wall, slides off to the front. (Nobody gets in behind them.)
  function off(M,you){
    if(you.hangs||!one&&you.z>OUT-.1)return null;for(let i=0;i<C.length;i++){const c=C[i],s=(you.x-c.a[0])/(c.b[0]-c.a[0]);if(s<.08||s>.92)continue;const far=OUT-Z+deep(s);if(you.z>far-.1)continue;const y=place(c,M.any.c[i],s,M.t,P)[1]-you.y;if(y>(one?-.15:-1)/* ONETENDON: whoever comes down on top of it stands there */&&y<2.4)return [0,0,16+30*(far-you.z)];}return null;
  }
  // Off net i, from where you stand: the speed that brings your eyes beside cable i, a little nearer to its middle.
  // (his [x,y,z]: what his move does to you on the way, m/s2: it is counted in.)
  function toss(i,you,his=[0,0,0]){
    const c=C[i];let s=clamp(share(c,you.x+clamp(c.mid[0]-you.x,-2.4,2.4)),.12,.88);for(const [a,b] of c.slick)if(s>a-.05&&s<b+.05)s=s<.5?b+.05:a-.05;// (not where it is greased)
    const x=c.a[0]+(c.b[0]-c.a[0])*s,y=c.a[1]+(c.b[1]-c.a[1])*s-SAG*4*s*(1-s),g=G-his[1],vy=sqrt(2*g*clamp(y+.5-you.y-1.68,2,11)),T=vy/g;
    return [clamp((x-you.x)/T,-7,7),vy,clamp((OUT-you.z)/T-his[2]*T/2,-5,5)];
  }
  // What a jump off it costs of itself: as it throws you, it does the work.
  function cost(M,q){const c=q&&C.find(c=>c.id===q.body),A=M.any;return c&&A.t>=0&&A.t<=LATE&&where01(share(c,q.x))>.3?.15:undefined;}

  // ---------- its forms ----------
  const bodies=C.map(c=>({id:c.id,drag:false,forms:[...c.pieces.map(p=>({rope:p.name,r:p.slick?R+.02:R,kind:p.slick?'plate':'rope',hold:!p.slick,seen:false})),...c.frays.map(f=>({rope:f.name,r:.11,kind:'rope',hold:true,seen:false}))]}));
  // Where they end: a collar of bronze and iron round the cable, on a block that sticks in the rock.
  const clamps=[];for(const c of C){const a=atan2(c.b[1]-c.a[1],c.b[0]-c.a[0]);for(const [p,s] of [[c.a,1],[c.b,-1]]){const at=k=>[p[0]+cos(a)*k*s,p[1]+sin(a)*k*s,Z],turn=[0,0,a];clamps.push({ring:[R-.02,R+.27,.5],at:at(-.12),turn,kind:'rust'},{ring:[R-.02,R+.15,.16],at:at(.22),turn,kind:'gold'},{box:[.7,1.25,1.4],at:[p[0]-.6*s*cos(a),p[1]-sin(a)*.6*s,.6],turn,kind:'rust'});}}
  // (Each net hangs by three ropes from iron eyes in the rock; they are only seen.)
  const STAYS=NETS.flatMap((n,i)=>[-1,0,1].map(k=>({name:n.id+'_s'+k,i,x:n.x+k*n.w*.49,y:n.y,z:n.z+n.d/2-.05,up:3.4})));
  for(const q of STAYS)clamps.push({ring:[.07,.13,.06],at:[q.x,q.y+q.up,.1],turn:[0,0,PI/2],kind:'rust',ghost:true});
  bodies.push({id:'stays',forms:STAYS.map(q=>({rope:q.name,r:.045,kind:'rope',ghost:true}))},{id:'clamps',forms:clamps},...NETS.map(n=>({id:n.id,forms:[{net:[n.w,n.d],mesh:.7,r:.05,kind:'rope'}]})));

  // ---------- how it looks (in the page only) ----------
  // Eight strands laid round each other, two of them of wire, looser where it is worn; the grease on them; yarns that stand out. One mesh, laid anew as it moves; its surfaces are the kit's (looks.metal; how: which + half its tone, edge, how open, dice).
  function look(scene,M,level){
    const N=8,PITCH=2.6,ARC=6,X=level.X,rope=n=>X.ROPES.find(r=>r.name===n),rnd=(k=>()=>(k=k*16807%2147483647)/2147483647)(77),mix=(a,b,k)=>a+(b-a)*k,parts=[];let mesh=null,pos,nor,verts=0;let tone=.5;const how=[],uv=[],idx=[];
    // (light: its colour times that: old rope, each strand its own; torn yarn is paler. The kit keeps it behind the point of how.x, half of it.)
    const grid=(rows,cols,light=1)=>{tone=.5*light;const v=verts;for(let i=1;i<rows;i++)for(let j=1;j<cols;j++){const a=v+(i-1)*cols+j-1,b=a+1,c=a+cols,d=c+1;idx.push(a,b,c,b,d,c);}verts+=rows*cols;return v;};
    for(const c of C){
      const q={c,ropes:c.pieces.map(p=>rope(p.name)),s:[],was:[],at:0,strands:[],grease:[],yarns:[]};for(const p of c.pieces)for(let j=p===c.pieces[0]?0:1;j<p.n;j++)q.s.push(p.from+(p.to-p.from)*j/(p.n-1));
      const worn=s=>1-ease((abs(s-.5)-.07)/.13),rows=ceil(c.l/.19)+1;
      for(let k=0;k<N;k++){const wire=k===2||k===5,v=grid(rows,ARC+1,wire?.75:.42+.3*rnd()),dice=rnd(),off=[];let w=0;for(let i=0;i<rows;i++){const s=i/(rows-1);w=mix(w,rnd()-.35,.45);off.push(max(0,w)*.16*worn(s));for(let j=0;j<=ARC;j++){const e=abs(j/ARC*2-1);how.push((wire?3:5)+tone,.2*(1-e),mix(.95,.22,e*e),dice);uv.push(s*c.l*3.4,j/ARC*1.5);}}q.strands.push({v,rows,k,off,r:wire?.112:.128});}
      for(const p of c.pieces)if(p.slick){const a=p.from-.018,b=p.to+.018,n=ceil((b-a)*c.l/.13)+1,v=grid(n,15,.75),lump=[],dice=rnd();for(let i=0;i<n;i++)for(let j=0;j<15;j++){const u=i/(n-1),e=min(u,1-u)*(b-a)*c.l,f=j/14*2*PI,low=max(0,-cos(f));lump.push(.375+.105*min(1,e/.22*(1+.5*sin(f*3+p.from*40)))+.012*sin(f*2+i*.9)+low*.05*max(0,sin(i*1.9+p.from*60)));how.push(1+tone,.06,.9,dice);uv.push(u,j/14);}q.grease.push({v,n,a,b,lump});}
      // Yarns: of the broken strands (they follow the points of the form), and short ones all round its middle.
      for(const f of c.frays)for(let k=0;k<6;k++){const wire=k===4,v=grid(6,5,wire?.9:.95),a=k*1.05+rnd(),dice=rnd();for(let i=0;i<6;i++)for(let j=0;j<5;j++){how.push((wire?3:5)+tone,.2,.85-.35*(1-i/5),dice);uv.push(i*.3,j/4);}q.yarns.push({v,rope:rope(f.name),a,spread:.05+.17*rnd(),r:wire?.013:.030+.012*rnd(),end:.72+.3*rnd()});}
      q.fuzz=[];for(let k=0;k<56;k++){const s=.5+(rnd()+rnd()-1)*.19,v=grid(3,4,1.2),dice=rnd();for(let i=0;i<3;i++)for(let j=0;j<4;j++){how.push(5+tone,0,.8,dice);uv.push(i*.2,j/3);}q.fuzz.push({v,s,f:rnd()*2*PI,l:.10+.26*rnd(),lean:(rnd()-.5)*1.6,r:.006+.007*rnd()});}
      q.first=q.strands[0].v;q.last=verts;parts.push(q);
    }
    // The middle line at s: its place, the way it runs, what is up and out there.
    const O=[0,0,0],T=[0,0,0],U=[0,0,0],W=[0,0,0];
    function line(q,s){
      const L=q.line,S=q.s;let i=q.at;while(i>0&&S[i]>s)i--;while(i<S.length-2&&S[i+1]<s)i++;q.at=i;const k=clamp((s-S[i])/(S[i+1]-S[i]),0,1),h=S[i+1]-S[i],a=L[i],b=L[i+1],p=L[max(0,i-1)],n=L[min(L.length-1,i+2)],h0=S[i+1]-S[max(0,i-1)],h1=S[min(S.length-1,i+2)]-S[i],k2=k*k,k3=k2*k;
      for(let d=0;d<3;d++){const m0=(b[d]-p[d])/h0*h,m1=(n[d]-a[d])/h1*h;O[d]=(2*k3-3*k2+1)*a[d]+(k3-2*k2+k)*m0+(3*k2-2*k3)*b[d]+(k3-k2)*m1;T[d]=(6*k2-6*k)*(a[d]-b[d])+(3*k2-4*k+1)*m0+(3*k2-2*k)*m1;}
      let l=hypot(...T)||1;for(let d=0;d<3;d++)T[d]/=l;U[0]=-T[1]*T[0];U[1]=1-T[1]*T[1];U[2]=-T[1]*T[2];l=hypot(...U)||1;for(let d=0;d<3;d++)U[d]/=l;W[0]=T[1]*U[2]-T[2]*U[1];W[1]=T[2]*U[0]-T[0]*U[2];W[2]=T[0]*U[1]-T[1]*U[0];
    }
    const put=(i,x,y,z,a,b,c)=>{i*=3;pos[i]=x;pos[i+1]=y;pos[i+2]=z;nor[i]=a;nor[i+1]=b;nor[i+2]=c;};
    function thin(v,P,r,n,cols,out=put){for(let i=0;i<n;i++){const a=P[max(0,i-1)],b=P[min(n-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],l=hypot(tx,ty,b[2]-a[2])||1,z=(b[2]-a[2])/l,ux=ty/l,uy=-tx/l,m=hypot(ux,uy)||1,wx=-z*uy/m,wy=z*ux/m,wz=(tx*uy-ty*ux)/l/m,g=r*(1-.55*i/(n-1));for(let j=0;j<cols;j++){const f=j/(cols-1)*2*PI,c=cos(f),s=sin(f),x=ux/m*c+wx*s,y=uy/m*c+wy*s,w=wz*s;out(v+i*cols+j,P[i][0]+x*g,P[i][1]+y*g,P[i][2]+w*g,x,y,w);}}}
    // What keeps its shape as the cable bends: rings [s, first point, how many], each point once and for all along, up, out of the middle line.
    function shape(q){
      const c=q.c,S=q.skin=new Float32Array((q.last-q.first)*6),R3=q.rings=[],set=(i,...v)=>S.set(v,(i-q.first)*6);
      for(const t of q.strands)for(let i=0;i<t.rows;i++){const s=i/(t.rows-1),f=t.k/N*2*PI+s*c.l/PITCH*2*PI,e=R-.128+t.off[i],ca=cos(f),sa=sin(f);R3.push([s,t.v+i*(ARC+1),ARC+1]);for(let j=0;j<=ARC;j++){const g=(j/ARC*2-1)*1.95,x=cos(g),y=sin(g);set(t.v+i*(ARC+1)+j,0,ca*(e+x*t.r)-sa*y*t.r,sa*(e+x*t.r)+ca*y*t.r,0,ca*x-sa*y,sa*x+ca*y);}}
      for(const g of q.grease)for(let i=0;i<g.n;i++){R3.push([g.a+(g.b-g.a)*i/(g.n-1),g.v+i*15,15]);for(let j=0;j<15;j++){const f=j/14*2*PI,r=g.lump[i*15+j],m=cos(f),n=sin(f);set(g.v+i*15+j,0,m*r,n*r,0,m,n);}}
      for(const y of q.fuzz){const m=cos(y.f),n=sin(y.f),l=[0,1,2].map(i=>{const u=i/2*y.l,r=R-.05+u;return [y.lean*u*(.4+i*.5),m*r-u*u*.8,n*r];});R3.push([y.s,y.v,12]);thin(y.v,l,y.r,3,4,set);}
      R3.sort((a,b)=>a[0]-b[0]);
    }
    function lay(q){
      const S=q.skin;let s=-1;
      for(const [at,v,n] of q.rings){
        if(at!==s)line(q,s=at);const t0=T[0],t1=T[1],t2=T[2],u0=U[0],u1=U[1],u2=U[2],w0=W[0],w1=W[1],w2=W[2];
        for(let i=v,k=(v-q.first)*6;i<v+n;i++,k+=6){const o=i*3,a=S[k],b=S[k+1],c=S[k+2],d=S[k+3],e=S[k+4],f=S[k+5];pos[o]=O[0]+t0*a+u0*b+w0*c;pos[o+1]=O[1]+t1*a+u1*b+w1*c;pos[o+2]=O[2]+t2*a+u2*b+w2*c;nor[o]=t0*d+u0*e+w0*f;nor[o+1]=t1*d+u1*e+w1*f;nor[o+2]=t2*d+u2*e+w2*f;}
      }
      for(const y of q.yarns){const L=y.rope.P,l=[];for(let i=0;i<6;i++){const u=i/5*y.end*4,j=min(3,u|0),k=u-j,b=(i/5)**1.6*y.spread;l.push([mix(L[j][0],L[j+1][0],k)+cos(y.a)*b,mix(L[j][1],L[j+1][1],k)+sin(y.a)*b*.7,mix(L[j][2],L[j+1][2],k)+sin(y.a)*b]);}thin(y.v,l,y.r,6,5);}
    }
    function build(){
      pos=new Float32Array(verts*3);nor=new Float32Array(verts*3);parts.forEach(shape);const g=new THREE.BufferGeometry(),dyn=a=>new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',dyn(pos));g.setAttribute('normal',dyn(nor));g.setAttribute('how',new THREE.Float32BufferAttribute(how,4));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
      mesh=new THREE.Mesh(g,level.outside.looks.metal({moss:0}));mesh.material.side=THREE.DoubleSide;mesh.frustumCulled=false;scene.add(level.cables=mesh);level.outside.sky.cast(mesh);
    }
    let turn=0;return {view(camera){
      if(!mesh)build();let moved=false;turn++;
      for(const q of parts){
        // (Far ones only every third time.)
        if(q.was.length&&camera&&abs(camera.position.y-q.c.mid[1])>19&&(turn+q.c.n)%3)continue;
        q.line=[];q.ropes.forEach((r,i)=>{for(let j=i?1:0;j<r.P.length;j++)q.line.push(r.P[j]);});const all=[...q.line,...q.c.frays.map(f=>rope(f.name).P[4])];
        // (Only what has moved.)
        if(q.was.length&&all.every((p,i)=>abs(p[0]-q.was[i][0])+abs(p[1]-q.was[i][1])+abs(p[2]-q.was[i][2])<.004))continue;q.was=all.map(p=>[...p]);lay(q);moved=true;
      }
      if(moved){mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.attributes.normal.needsUpdate=true;}
    }};
  }

  return {title:'HIS TENDONS',goal:'Let the cables shoot you up to the ledge',hint:'Hang in the middle, where it is frayed. As it snaps tight, let go: <kbd>Space</kbd>',ready:true,walks:true,walk:WALK,deep:21.8,low:-3,tires:.2,
    ledges:LEDGES,wall:{x0:-16.6,x1:16.6,y1:74,holes:[],rough:ROUGH},
    rests:C.map((c,i)=>({x:c.n%2?-10.6:10.6,y:LEDGES[i].y,z:2.4,r:2.6,yaw:c.n%2?-.95:.95,pitch:-.2})),
    end:{x:9.2,y:64,z:2.1,r:3.6},bodies,start,step,fling,share:cost,look,
    // For its tests, its bots and its picture.
    C,NETS,SNAP,TIGHT,SLACK,OPEN,SHUT,LATE,BEST,SAG,OUT,R,shot,toss,drawn,place,at01:share,where01,when01,cable,pull,hangs};
};
partRooms.tendon=Object.assign(tendonRoom(),{of:tendonRoom});}
if(typeof module!=='undefined')module.exports=partRooms.tendon;
