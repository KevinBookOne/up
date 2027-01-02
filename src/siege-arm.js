'use strict';
// THE SIEGE ARM (?level=siegearm; &siegearm=1 on ?level=veteran&part=foot): in the war his enemies drove a stone thrower up to him; it stuck in him, and what is left of it, its frame and its long arm, is still pulled tight. Stand (or hang) in its spoon, strike the rope: the arm goes, and one flies, 12 to 21 m up, to where its stones have always struck: a worn, pale place on his rock. Strike it as he RISES, and it throws one higher, to a second one. His own steps wind it again.
// siegeRules: its form as far as the rules need it, its throw, what it does one after the other (pure, Node-tested: siege-arm-tests.js); siegeArm(level, list, o): hangs any number of them into a level, beside whatever stands there: call it once, after giantFoes, giantBolts, tornArmour. How it looks: siege-arm-look.js, sounds: siege-arm-sound.js, its room: siege-arm-room.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js; v: the height of its boards), wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still). Its own numbers: siegeArm.NUMBERS, below: each may be left out.
const siegeRules=(()=>{
  const {abs,min,max,hypot,sin,cos,sqrt,atan2,floor,exp,PI}=Math,DEG=PI/180,G=20.5/* game.js: how fast one falls */,clamp=(x,a,b)=>max(a,min(b,x)),ease=(a,b,t)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k);};
  // ITS OWN METRES: x: the way it throws, y: up from its boards, z: out of the wall; 0: the middle of its spoon, as it lies tight. Tight, the arm lies back: from its axle (AXLE) down to the rim of the spoon; then it turns up and over, by TURN at most: there it strikes the beam.
  // (Its spoon lies sunk into the boards: its rim is no higher than one steps over: cave.js, pushOut; from inside it is higher: it holds one.)
  // LONG: from the axle to the rim, BUTT: so far beyond the axle, LEAN: how it lies, SPOON: its floor, its rim, inside, outside. SEAT: where one stands in it. YOKE: so far from the axle the rope pulls at it, BLOCK: the block on the boards it runs round, SIDE: so far beside the arm; DRUM: what winds it.
  const AXLE=[4.28,2.51],LEAN=36*DEG,LONG=4.15,BUTT=.62,TURN=112*DEG,SPOON={floor:-.15,rim:.12,in:.80,out:.95,under:-.27,lip:1.13},SEAT=[0,-.15],RHO=hypot(AXLE[0]-SEAT[0],AXLE[1]-SEAT[1]),PSI=-atan2(AXLE[1]-SEAT[1],AXLE[0]-SEAT[0]),HOLE=.93,BED=-.29,SIDE=.5,YOKE=2.95,BLOCK=[1.35,.12],DRUM=[2.55,.46],ROLL=.17,OUT=1.8;
  // Its frame. POST: where its two posts stand, how thick (half), how high; BAR: the beam the arm strikes; BOARDS: from, to, along it and across; SILL; BEAMS: what is driven into him, along it.
  const POST={x:4.18,w:.21,d:.15,z:.82,top:5.95},BAR=[4.13,5.57,.19],BOARDS=[-2.35,2.95,-1.75,1.55],BEAMS=[-1.35,1.95,5.7],CHEEK=.62,WEIGHT=1.80/* the stone that swings: so far out */,STONES=[[2.15,.27,-1.30,.27],[1.62,.25,-1.42,.25],[1.93,.66,-1.38,.22]];// (old stones to throw)
  // Turned by d (up and over): where a place of the arm goes that is told as it lies tight; and back.
  const turned=(x,y,d)=>{const c=cos(d),s=sin(d),a=x-AXLE[0],b=y-AXLE[1];return [AXLE[0]+a*c+b*s,AXLE[1]-a*s+b*c];},seat=d=>turned(SEAT[0],SEAT[1],d),on=r=>[AXLE[0]-cos(LEAN)*r,AXLE[1]-sin(LEAN)*r],yoke=d=>turned(...on(YOKE),d);
  // ---------- the throw ----------
  // From where, and how fast, so that one comes down `far` m along and `high` m over the boards, out of an arc that goes `over` m higher than that; size: how large it is. One leaves the spoon square to the arm: so d, how far the arm has turned by then, and the speed belong together.
  const OVER=[2.4,2.0];
  function arc(far,high,over=OVER[0],size=1){
    const A={d:55*DEG,v:0,vx:0,vy:0,T:0,x:0,y:0,over};for(let i=0;i<24;i++){const [x,y]=seat(A.d);A.x=x*size;A.y=y*size;const up=high-A.y,h=max(up,0)+over;A.vy=sqrt(2*G*h);A.T=A.vy/G+sqrt(2*(h-up)/G);A.vx=max(1.2,(far-A.x)/A.T);A.d+=(clamp(90*DEG-atan2(A.vy,A.vx)-PSI,34*DEG,80*DEG)-A.d)*.7;}A.v=hypot(A.vx,A.vy);return A;
  }
  const along=(A,t)=>[A.x+A.vx*t,A.y+A.vy*t-G*t*t/2];
  // ---------- what it does ----------
  // set: tight. cracks: struck: the rope jumps out of its iron, all of it shudders and gives, CRACK s. throws: the arm goes, slowly at first, faster and faster (GROWS). over: it has let go and flies on against the beam. up: it stands there and trembles; each of his steps (jerk) winds it down again by its part, tooth by tooth (WINDS s): after `turns` of them it is tight.
  const CRACK=.32,GROWS=2.2,WINDS=.95,TEETH=5,REST=1.6*DEG;
  function machine({turns=4,size=1}={}){
    const M={st:'set',t:0,d:0,w:0,won:turns,turns,rest:0,from:0,to:0,arc:null,T:0,due:0,stuck:0,dip:0,roll:0,events:[],throws:0},tell=(e,d)=>M.events.push([e,d]);
    const at=n=>(TURN-REST)*(1-n/turns);
    M.hit=()=>{if(M.st!=='set')return false;M.st='cracks';M.t=0;tell('struck');return true;};
    // His step: one more part of it, as soon as it can.
    M.jerk=()=>{if(M.won<turns&&M.st!=='set')M.due=min(2,M.due+1);};
    // i: arc(): which throw it is to be, asked as the arm goes; blocked: somebody is in its way as it comes down.
    M.step=(dt,i={})=>{
      M.t+=dt;
      if(M.st==='cracks'){const u=M.t/CRACK;M.dip=-.028*sin(u*PI)*(1+.35*sin(u*31));M.d=M.dip;if(u>=1){M.arc=i.arc();M.d=M.dip=0;M.st='throws';M.T=GROWS*M.arc.d*RHO*size/M.arc.v;M.t=0;M.throws++;tell('goes',M.arc);}}
      else if(M.st==='throws'){const u=min(1,M.t/M.T);M.d=M.arc.d*u**GROWS;M.w=M.arc.d*GROWS*u**(GROWS-1)/M.T;if(u>=1){M.st='over';M.t=0;tell('lets go',M.arc);}}
      else if(M.st==='over'){const w=M.arc.v/(RHO*size),a=w*w*.62/(2*(TURN-M.arc.d));M.w=max(w*.5,M.w-a*dt);M.d+=M.w*dt;if(M.d>=TURN){M.d=TURN;const hard=M.w/5;M.w*=-.20;M.st='up';M.t=0;M.won=0;M.due=0;M.rest=at(0);tell('bang',hard);}}
      else if(M.st==='up'){
        // (It stands on its spring: struck, it trembles long.)
        M.w+=((M.rest-M.d)*17*17-2*.11*17*M.w)*dt;M.d+=M.w*dt;if(M.d>TURN+.02){M.d=TURN+.02;M.w=min(0,M.w);}
        if(M.due&&M.t>(M.won?.12:1.3)){M.due--;M.won++;M.from=M.d;M.to=at(M.won);if(M.won===turns)M.to=0;M.st='winds';M.t=0;M.tooth=0;tell('winds',M.won);}
      }else if(M.st==='winds'){
        if(i.blocked){M.t-=dt;if(!M.stuck)tell('stuck');M.stuck=.5;}else M.stuck=max(0,M.stuck-dt);
        const k=min(TEETH,M.t/WINDS*TEETH),n=floor(k),u=(n+ease(0,.6,k-n))/TEETH;if(n>M.tooth&&n<TEETH){M.tooth=n;tell('tooth',n);}const was=M.d;M.d=M.from+(M.to-M.from)*min(1,u);M.w=(M.d-was)/dt;
        if(k>=TEETH){M.d=M.to;M.rest=M.to;M.w=0;M.t=0;if(M.won>=turns){M.st='set';M.due=0;tell('set');}else{M.st='up';tell('tooth',TEETH);}}
      }else{M.d=0;M.w=0;}
      return M;
    };
    M.home=()=>Object.assign(M,{st:'set',t:0,d:0,w:0,won:turns,due:0,stuck:0,dip:0,events:[]});
    return M;
  }
  // ---------- what is solid ----------
  const box=(x,y,z,a,b,c,r=.02)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=max(p,q,s);return m<=0?m-r:hypot(max(p,0),max(q,0),max(s,0))-r;},rod=(x,y,z,a,b,r)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=x-a[0],q=y-a[1],s=z-a[2],k=clamp((e[0]*p+e[1]*q+e[2]*s)/(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]),0,1);return hypot(p-e[0]*k,q-e[1]*k,s-e[2]*k)-r;};
  // The arm, told as it lies tight. Its timber: along it from the butt to a little over the rim; the spoon: a bowl, its floor level.
  const CL=cos(LEAN),SL=sin(LEAN);
  function armTight(x,y,z){const a=AXLE[0]-x,b=AXLE[1]-y,r=a*CL+b*SL,h=a*SL-b*CL,q=hypot(x,z);const wood=box(r-(LONG+.12-BUTT)/2,h,z,(LONG+.12+BUTT)/2,.165,.145,.03),flat=(u,v,a,b,r)=>{const p=abs(u)-a+r,q=abs(v)-b+r,m=max(p,q);return (m<=0?m:hypot(max(p,0),max(q,0)))-r;};
    return min(wood,flat(q-(SPOON.in+SPOON.out)/2,y-(SPOON.rim+SPOON.under)/2,(SPOON.out-SPOON.in)/2,(SPOON.rim-SPOON.under)/2,.01),/* (its rim runs out flat over the boards: so one steps in) */max((q-SPOON.out+.02)*.55+(y-SPOON.rim)*.835,q-SPOON.lip,SPOON.in-q,-.03-y),flat(q,y-(SPOON.floor+SPOON.under)/2,SPOON.in+.05,(SPOON.floor-SPOON.under)/2,.02));}
  // (d: how far it has turned.)
  const arm=(x,y,z,d)=>{const [a,b]=turned(x,y,-d);return armTight(a,b,z);};
  function frame(x,y,z,deck=true){
    let d=9;const w=abs(z);
    if(deck){
      // (Round the spoon a hole is sawn into the boards, with a bed under it.)
      d=max(box(x-(BOARDS[0]+BOARDS[1])/2,y+.055,z-(BOARDS[2]+BOARDS[3])/2,(BOARDS[1]-BOARDS[0])/2,.055,(BOARDS[3]-BOARDS[2])/2),HOLE-hypot(x,z));if(hypot(x,z)<1.5)d=min(d,max(hypot(x,z)-HOLE-.15,y-BED,BED-.1-y));if(y<0||z>1){for(const u of BEAMS)d=min(d,box(x-u,y+.60,z+.30,.15,.17,1.95,.03),rod(x,y,z,[u,-3.1,-1.9],[u,-.72,1.05],.13));}
      for(const q of STONES)d=min(d,hypot(x-q[0],y-q[1],z-q[2])-q[3]);}
    // Sills, posts, their stays, the beam, the axle's washers, the drum with its wheel.
    d=min(d,box(x-2.3,y+.27,w-POST.z,4.45,.16,.15,.03));if(x>2.4)d=min(d,box(x-POST.x,y-(POST.top-.3)/2,w-POST.z,POST.w,(POST.top+.3)/2,POST.d,.03),rod(x,y,w,[4.25,4.65,POST.z],[6.45,-.2,POST.z],.15),rod(x,y,w,[4.05,1.75,POST.z],[3.15,-.15,POST.z],.12),rod(x,y,z,[BAR[0],BAR[1],-1.12],[BAR[0],BAR[1],1.12],BAR[2]),rod(x,y,z,[AXLE[0],AXLE[1],-1.08],[AXLE[0],AXLE[1],1.08],.36));
    return min(d,rod(x,y,z,[DRUM[0],DRUM[1],-.62],[DRUM[0],DRUM[1],1.72],ROLL+.03),max(hypot(x-DRUM[0],y-DRUM[1])-.44,abs(z-1.13)-.05));
  }
  // Metres to all of it. d: how far the arm has turned, null: the arm is left out (it is going, or somebody flies with it).
  function solid(x,y,z,d,deck=true){const m=max(-3-x,x-7.2,-4.2-y,y-7.8,-2.7-z,z-2.4);if(m>1.4&&(d===null||hypot(x-AXLE[0],y-AXLE[1])>7.5))return m;const f=m>1.4?m:frame(x,y,z,deck);return d===null||abs(z)>2.5?f:min(f,arm(x,y,z,d));}
  return {G,DEG,AXLE,LEAN,LONG,BUTT,TURN,REST,SPOON,HOLE,BED,SEAT,RHO,PSI,SIDE,YOKE,BLOCK,DRUM,ROLL,OUT,POST,BAR,BOARDS,BEAMS,CHEEK,WEIGHT,STONES,OVER,CRACK,GROWS,WINDS,TEETH,turned,seat,on,yoke,arc,along,machine,armTight,arm,frame,solid,box,rod,ease,clamp};
})();

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.mayEdge; on the walking giant it is one more solid beside what is there (near.js: S.more).
function siegeArm(level,list,o={}){
  if(level.siege){console.warn('siegeArm: call it once');return level.siege;}
  const F=siegeRules,{hypot,min,max,abs,sin,cos,atan2,asin,PI,random,round,exp}=Math,{G,SPOON,SEAT}=F,unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],Y=[0,1,0];
  // ---------- each of them: where it stands, where it throws ----------
  const make=(q,i)=>{
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),s=w?unit([w.s[0],0,w.s[1]]):[n[2],0,-n[0]],k=F.clamp(q.size||1,.8,1.15),b={i,q,k,n,s,part:w?w.part:null,mine:-1,deck:q.deck===undefined||!!q.deck,more:q.more===undefined?8:q.more},rock=b.rock=J?(x,y,z)=>x*w.n[0]+z*w.n[1]-J.high(x*w.s[0]+z*w.s[1],y):level.stone;
    // The wall here: a (along it), y (up), z (out of its face): told from the rock at its spoon.
    const at0=J?[w.n[0]*J.high(q.u,q.v+.5)+w.s[0]*q.u,q.v,w.n[1]*J.high(q.u,q.v+.5)+w.s[1]*q.u]:[q.x,q.y,q.z],wall=(a,y,z)=>[at0[0]+s[0]*a+n[0]*z,at0[1]+y,at0[2]+s[2]*a+n[2]*z];
    // How far his rock stands out there. free: is there room for somebody to stand (a, y, z: his feet)?
    const out=b.out_=(a,y,from=6)=>{let z=from;for(let k=0;k<160&&z>-14;k++){const d=rock(...wall(a,y,z));if(d<.01)break;z-=max(.02,d*.7);}return z;},free=(a,y,z)=>[.6,1,1.7].every(h=>rock(...wall(a,y+h,z))>.33);
    let near=-9;for(const a of [-1.6,-.8,0,.8,1.6,2.4])for(const y of [.4,1.2])near=max(near,min(out(a*(q.aside<0?-1:1),y),out(0,y)+1.2));/* (it stands clear of the rock beside it) */const start=wall(0,0,near+F.OUT*k);
    // Where one lands: on the ledge there, if there is one, as straight on as it goes, never nearer to its edge than .8 m if it is deep enough; else at the rock itself, to be caught with the picks.
    const z1=near+F.OUT*k,flat=(a,y,z)=>{const P=wall(a,y,z),e=.3,d=c=>rock(...plus(P,c,e))-rock(...plus(P,c,-e)),v=[d([1,0,0]),d(Y),d([0,0,1])];return v[1]/(hypot(...v)||1)>.8;}/* (37 degrees at most: steeper, one slides off) */,lands=(a,y)=>{const z0=out(a,y+1.2),l=[],best=[];for(let z=z0+.45;z<max(z0+3.4,z1+2.4);z+=.2){let f=null;for(let h=1.8;h>-2.2;h-=.06)if(rock(...wall(a,y+h,z))<0){f=y+h+.03;break;}if(f!==null&&f<y+1.7&&free(a,f,z)&&flat(a,f,z))l.push([z,f]);}
      for(let i=0;i<l.length;){let j=i;while(j+1<l.length&&l[j+1][0]-l[j][0]<.25&&abs(l[j+1][1]-l[j][1])<.25)j++;if(j-i>1){const c=l.slice(i,j+1),m=max(min(1,c.length-1),c.length-5);for(let u=min(1,m);u<=m;u++)best.push([abs(c[u][0]-z1)-min(1,c.length*.1),c[u]]);}i=j+1;}
      best.sort((a,b)=>a[0]-b[0]);const r=best.length?best[0][1]:null;return r?{P:wall(a,r[1],r[0]),floor:true}:{P:wall(a,y-1,z0+.42),floor:false};},A=q.aside===undefined?16:F.clamp(q.aside,-30,30),H=q.up===undefined?13:q.up;
    b.land=[lands(A,H)];if(b.more>1)b.land.push(lands(A,H+b.more));
    const L=b.land[0].P,X=unit([L[0]-start[0],0,L[2]-start[2]]);let Z=[-X[2],0,X[0]];if(dot(Z,n)<0)Z=Z.map(v=>-v);Object.assign(b,{at:start,X,Z,side:dot(X,s)<0?-1:1});
    b.own=P=>{const d=[(P[0]-start[0])/k,(P[1]-start[1])/k,(P[2]-start[2])/k];return [dot(d,X),d[1],dot(d,Z)];};b.world=([x,y,z])=>[start[0]+(X[0]*x+Z[0]*z)*k,start[1]+y*k,start[2]+(X[2]*x+Z[2]*z)*k];
    // How far out his rock is, seen across the machine (its own metres: x along it, y; -> z).
    b.out=(x,y,from=5)=>{let z=from;for(let h=0;h<140&&z>-14;h++){const d=rock(...b.world([x,y,z]))/k;if(d<.01)break;z-=max(.02,d*.7);}return z;};
    // The second one: its own way, a little beside the first if the ledge lies so.
    b.arcs=b.land.map((l,j)=>{const d=[l.P[0]-start[0],0,l.P[2]-start[2]],far=hypot(d[0],d[2]),a=F.arc(far,l.P[1]-start[1],F.OVER[j],k);a.X=unit(d);return a;});
    // The pale places where its stones struck: on the wall straight on as one comes, or beside one; and the edge of the ledge. scars: [{P, N: the way out, r}].
    const e=.25,scar=(P,r)=>{const [x,y,z]=P;return {P,N:unit([rock(x+e,y,z)-rock(x-e,y,z),rock(x,y+e,z)-rock(x,y-e,z),rock(x,y,z+e)-rock(x,y,z-e)]),r};},meets=(from,d,most)=>{for(let t=0,was=0;t<most;){const c=rock(...plus(from,d,t));if(c<.02){for(let k=0;k<12&&c<-.02;k++){const m=(was+t)/2;if(rock(...plus(from,d,m))<0)t=m;else was=m;}/* (at a steep corner it is told too long: back to its face) */return plus(from,d,t);}was=t;t+=max(.03,min(c*.7,.3));}return null;};
    for(const [j,l] of b.land.entries()){const a=b.arcs[j],from=plus(l.P,Y,l.floor?2.0:1.25),hit=meets(from,a.X,4.2)||meets(from,plus([0,0,0],n,-1),6)||plus(from,n,-.5);l.scars=[scar(hit,1.75*k)];
      if(l.floor){const eye=plus(start,Y,1.8),to=plus(plus(l.P,Y,-.55),a.X,.4),d=plus(to,eye,-1),far=hypot(...d),lip=meets(plus(eye,unit(d),far-6),unit(d),7.5);if(lip&&hypot(...plus(lip,hit,-1))>1.2)l.scars.push(scar(lip,1.25*k));}l.scar=l.scars[0];}
    b.m=F.machine({turns:q.turns||4,size:k});b.weight={a:0,v:0};b.shake=0;b.drum=0;b.rope={slack:0,v:0,whip:0};return b;
  };
  const all=list.map(make);
  let body=null,p=null,room=null,near=null,was=null,rocks=null,fx=null;
  const mine=()=>body?body.S.here:-1,here_=b=>!body||b.mine===body.S.here,on=()=>!body||!body.S.wait&&all.some(here_),at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- sounds, bits ----------
  function heard(v,P,far=26){if(!P||!p)return {v,pan:0};const q=here(P),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/far),pan:l<2?0:.8*(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const say=(k,v=1,P=null,e)=>{if(typeof audio!=='undefined'&&audio.part&&typeof siegeArmSound!=='undefined')audio.part(siegeArmSound.next(k),{...heard(v,P),rate:siegeArmSound.RATE,...e});};
  const noise=(P,loud)=>{if(typeof giantNoise!=='undefined'&&giantNoise.make)giantNoise.make(here(P),loud);};// (noise.js: so many metres off it is heard; without that file: nothing)
  const WOOD=()=>random()<.5?[.46,.40,.31]:[.30,.26,.20],PALE=[.74,.56,.35];
  // ---------- what is solid ----------
  // S.ride: {b, off}: somebody goes with the arm; S.fly: {b, a: the arc, t, from, off, v: what he has steered}.
  const S={ride:null,fly:null,look:null,wide:0,added:0,jolt:0,moved:0,sits:null,E:false,landed:null,told:0,throws:0,strong:0,stats:{throws:0,strong:0,lands:0,caught:0,struck:0,missed:0}};
  const turnOf=b=>b.m.st==='throws'||b.m.st==='over'||b.m.st==='cracks'&&S.ride&&S.ride.b===b?null:b.m.d;
  let hot=null;
  function S3(x,y,z,most=1e9){let d=most;for(const b of all){if(!here_(b))continue;const P=b.own([x,y,z]),t=F.solid(P[0],P[1],P[2],turnOf(b),b.deck)*b.k;if(t<d){d=t;hot=b;}}return d;}
  function whose(q,most=.16){if(!on())return null;const P=at(q);hot=null;const d=S3(P[0],P[1],P[2],most),h=hot;return h&&d<most&&!(rocks&&rocks(P[0],P[1],P[2])<d-.02)?h:null;}
  // Is that a place on its arm (or in its spoon)?
  const onArm=(b,q,most=.2)=>{const P=b.own(at(q));return F.arm(P[0],P[1],P[2],b.m.d)*b.k<most&&F.frame(P[0],P[1],P[2],b.deck)*b.k>F.arm(P[0],P[1],P[2],b.m.d)*b.k;};
  (level.more=level.more||[]).push(S3);// (a level that stands still asks these itself: siege-arm-room.js)
  const surface=level.surface,may=level.mayEdge;
  level.surface=(q,n)=>whose(q)?{kind:'wood',tile:-1,lean:n.y<-.3}:surface(q,n);
  level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const b=whose({x,y:y-.05,z},.2);if(!b)return true;const q=b.own(at({x,y,z}));return b.deck&&abs(q[1])<.12&&q[0]>F.BOARDS[0]+.1&&q[0]<F.BOARDS[1]-.1&&q[2]<F.BOARDS[3]-.1||b.m.st==='set'&&hypot(q[0],q[2])<SPOON.in&&abs(q[1]-SPOON.floor)<.12;};
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine());if(!q)return 8;const d=near.own(q,x,y,z);return was&&was.part===mine()?min(d,was.F(x,y,z,d)):d;}:(x,y,z)=>{let d=level.stone(x,y,z);for(const f of level.more)if(f!==S3)d=min(d,f(x,y,z,d));return d;});
  // ---------- his moves ----------
  const M=()=>body?body.jolts.M:room&&room.giant?room.giant.M:room&&room.course?room.course.M:null,STILL=[0,0,0],NONE={drag:STILL,blow:STILL,heave:0},moves=()=>{const m=M();return m?m.S:NONE;};
  // Does he rise just now, or in a moment? (For who strikes the rope then it throws higher. BEFORE: s before he begins, AFTER: s after, told from when the arm goes: .32 s after the stroke.)
  const BEFORE=.62,AFTER=.9,rises=()=>{const m=M(),q=m&&m.tell?m.tell():null;return !!q&&q.name==='up'&&(q.on?q.t<AFTER:(1-q.near)*(q.q.m.jolts[0].warn||1)<BEFORE);},soon=()=>{const m=M(),q=m&&m.tell?m.tell():null;return !!q&&q.name==='up'&&(!q.on||q.t<AFTER-.35);};
  // A firm pick in its timber holds, whatever he does (level.grips: full-room.js and the frame of the Veteran ask it, one part at a time; giant-room.js: its own room).
  const hands=()=>room.climb.state.hands,held=()=>{const s=room&&room.climb&&room.climb.state;return !!s&&s.mode==='hang'&&!s.footed&&s.hands.some(h=>h.st==='stuck'&&h.deep&&h.siege);};
  function holds(m){const {drag,blow,heave,front}=m;m.drag=()=>held()?STILL:drag();m.blow=()=>held()?STILL:blow();m.heave=()=>held()?0:heave();m.front=()=>{const l=hands().filter(h=>h.st==='stuck');return l.length>0&&l.every(h=>h.siege&&h.siege.arm)||!!front&&front();};}
  // ---------- the climber and it ----------
  const keys=()=>typeof game!=='undefined'&&game?game.keys:o.keys||new Set(),climb=()=>room.climb;
  // In its spoon: standing, or hanging on the end of its arm by a pick.
  const stands=b=>{const s=climb().state;if(!p.ground||s.mode!=='free'&&!s.footed)return false;const q=b.own(at(p));return hypot(q[0],q[2])<SPOON.out&&q[1]>-.25&&q[1]<.75;},hangs=b=>climb().active&&hands().some(h=>{if(h.st!=='stuck'||!h.siege||h.siege.b!==b||!h.siege.arm)return false;const q=b.own(at(h.at));return q[0]<1.9;}),aboard=b=>!!b&&here_(b)&&b.m.st==='set'&&(stands(b)||hangs(b));
  // The rope, from its iron at the arm down to the block. aims: does one look at it, and is it in reach?
  const rope=(b,u=.5,d=b.m.d)=>{const [x,y]=F.yoke(d),e=[F.BLOCK[0]+(x-F.BLOCK[0])*u,F.BLOCK[1]+(y-F.BLOCK[1])*u,F.SIDE];return b.world(e);},REACH=2.75,WIDE=.27;
  function aims(b,wide=WIDE){const e=[p.x,p.y+(p.eye||1.68),p.z],c=cos(p.pitch),d=[-sin(p.yaw)*c,sin(p.pitch),-cos(p.yaw)*c];for(let u=0;u<=1.001;u+=.1){const r=here(rope(b,u)),v=[r.x-e[0],r.y-e[1],r.z-e[2]],t=dot(v,d);if(t>.1&&hypot(...v)<REACH&&hypot(v[0]-d[0]*t,v[1]-d[1]*t,v[2]-d[2]*t)<wide)return true;}return false;}
  function strike(b){
    if(!b.m.hit())return false;S.stats.struck++;noise(rope(b),16);const j=aboard_(b);if(j){const s=climb().state,q=at(p),P=b.world([...F.seat(0),0]);if(climb().active)climb().loosen(()=>true);S.ride={b,off:[q[0]-P[0],q[1]-P[1],q[2]-P[2]]};S.fly=null;p.ground=false;p.vx=p.vy=p.vz=0;p.fling=p.ropeFling=true;p.sliding=p.skid=false;for(const h of s.hands)h.siege=null;S.look={b,k:1,t:0};S.moved=0;}
    return true;
  }
  const aboard_=b=>here_(b)&&(stands(b)||hangs(b));
  // E: a stroke at the rope with a hand that is free.
  function stroke(){const l=hands(),i=l[1].st==='free'&&l[1].cool<.05?1:l[0].st==='free'&&l[0].cool<.05?0:-1;if(i<0)return false;climb().press(i);climb().lift(i);S.E=true;return true;}
  const seen=[{},{}];
  // Has a hand just struck? (climb.js: raised, let go, and now it rests or is in something.)
  function watch(){for(const [i,h] of hands().entries()){const w=seen[i];if(w.st==='wind'&&w.hit>=0&&h.st!=='wind'){for(const b of all)if(here_(b)&&b.m.st==='set'&&(S.E&&aboard_(b)||aims(b))){strike(b);break;}S.E=false;}w.st=h.st;w.hit=h.hit;}}
  // ---------- each step ----------
  // One flies: exactly along its arc, wherever he goes meanwhile; A, D, W, S: a little aside (STEER m/s at most, PULL m/s2).
  const STEER=2.4,PULL=9;
  const place=f=>{const [x,y]=F.along(f.a,f.t);return [f.b.at[0]+f.a.X[0]*x+f.off[0]+f.rest[0],f.b.at[1]+y+f.rest[1],f.b.at[2]+f.a.X[2]*x+f.off[2]+f.rest[2]];};
  function flies(dt){
    const f=S.fly,K=keys(),q0=here(place(f)),miss=hypot(p.x-q0.x,p.y-q0.y,p.z-q0.z);
    if(miss>.35||f.t>f.a.T+.2||!here_(f.b)){const v=f.a.vy-G*f.t;S.fly=null;S.stats.missed++;if(miss>.35){p.vx*=.4;p.vz*=.4;p.vy=min(p.vy,v);}else{p.vx=f.a.X[0]*f.a.vx+f.v[0];p.vz=f.a.X[2]*f.a.vx+f.v[2];p.vy=v;}return;}
    const a=+K.has('KeyW')-K.has('KeyS'),r=+K.has('KeyD')-K.has('KeyA'),n=max(1,hypot(a,r)),x=(r*cos(p.yaw)-a*sin(p.yaw))/n,z=(-a*cos(p.yaw)-r*sin(p.yaw))/n;f.v[0]+=x*PULL*dt;f.v[2]+=z*PULL*dt;if(!a&&!r){const k=exp(-dt*7);f.v[0]*=k;f.v[2]*=k;}/* (a tap is a step aside, not a way to the abyss) */const l=hypot(f.v[0],f.v[2]);if(l>STEER){f.v[0]*=STEER/l;f.v[2]*=STEER/l;}
    f.t+=dt;f.off[0]+=f.v[0]*dt;f.off[2]+=f.v[2]*dt;{const k=exp(-dt*8);f.rest=f.rest.map(v=>v*k);}const q=here(place(f));p.vx=(q.x-p.x)/dt;p.vz=(q.z-p.z)/dt;p.vy=(q.y-p.y)/dt+G*dt;p.fling=p.ropeFling=true;p.swung=p.swung||{y:p.y};/* (chute.js: it does not open) */
    // At its end a floor is right under his feet: he stands on it (a ledge that falls away as steeply as he comes would never be touched).
    if(f.t>=f.a.T){const g=level.space.floorAt(p.x,p.z,p.y,.2);if(g>p.y-.45){p.y=g;p.vx=p.vz=0;p.vy=-.5;}}
  }
  function rides(dt){
    const r=S.ride,b=r.b,P=b.world([...F.seat(b.m.d),0]),k=exp(-dt*11);r.off=r.off.map(v=>v*k);const q=here(plus(P,r.off));p.vx=(q.x-p.x)/dt;p.vy=(q.y-p.y)/dt;p.vz=(q.z-p.z)/dt;p.x=q.x;p.y=q.y;p.z=q.z;p.ground=false;
  }
  function release(b,a){
    const r=S.ride;S.ride=null;if(!r||r.b!==b)return;const P=at(p),Q=b.world([...F.seat(a.d),0]),late=min(.08,hypot(P[0]-Q[0],P[1]-Q[1],P[2]-Q[2])/a.v);S.fly={b,a,t:-late,off:[0,0,0],rest:[0,0,0],v:[0,0,0],strong:a===b.arcs[1]};{const q=place(S.fly);S.fly.rest=[P[0]-q[0],P[1]-q[1],P[2]-q[2]];}/* (the arm has gone one step further than he: he goes on from where he is; rest: what is left over is gone at once) */S.stats.throws++;if(S.fly.strong)S.stats.strong++;
    p.vx=a.X[0]*a.vx;p.vz=a.X[2]*a.vx;p.vy=a.vy;p.ground=false;p.fling=p.ropeFling=true;p.jumpWait=p.grace=0;S.jolt=1.5;S.wide=17;
  }
  // Down again: heavily, down on one knee; his pale dust flies.
  function lands(caught){
    const f=S.fly;S.fly=null;if(!f)return;S.landed={t:0,strong:f.strong,caught};if(caught)S.stats.caught++;else{S.stats.lands++;p.vx*=.1;p.vz*=.1;p.skid=false;p.eyeV=-5.2;S.jolt=1.9;say('land',1);noise(at(p),13);if(fx){const n={x:-f.a.X[0],z:-f.a.X[2]},q={x:p.x,y:p.y+.1,z:p.z};fx.chips(q,n,22,{size:.035,speed:1.8,life:1.4,tint:PALE});fx.dust(q,n,7,{size:.22,life:1.7,tint:PALE});/* (and small bits fall out of the pale place, round the stone that is stuck in it) */const c=here(f.b.land[f.strong&&f.b.land[1]?1:0].scar.P);fx.chips(c,n,14,{size:.03,speed:1.3,life:1.5,tint:PALE});fx.dust(c,n,3,{size:.18,life:1.6,tint:PALE});}}
  }
  let last=null,quiet=0;
  function step(dt){
    if(!on())return;solid();if(S.fly&&p.ground)lands(false);
    if(S.landed&&(S.landed.t+=dt)>9)S.landed=null;S.jolt*=exp(-dt*4.6);S.wide+=((S.fly?9*max(.3,1-S.fly.t/S.fly.a.T):S.ride&&S.ride.b.m.st==='throws'?11*S.ride.b.m.t/S.ride.b.m.T:0)-S.wide)*(1-exp(-dt*(S.fly?2.6:S.ride?16:5)));
    // What a pick is in: once, as it goes in.
    for(const h of hands()){if(h.st!=='stuck'){h.siege=h.siegeAt=null;}else if(h.siegeAt!==h.at){h.siegeAt=h.at;const b=whose(h.at,.2);h.siege=b?{b,arm:onArm(b,h.at)}:null;}}
    watch();
    // His steps: each time he moves, and once in the middle of his rest (his other foot): one part of it is wound.
    const m=M(),q=m&&m.tell?m.tell():null,s=moves();let jerk=false;quiet+=dt;if(q&&q.on){if(last!==q.q){last=q.q;jerk=true;}quiet=0;}else if(quiet>3.6){quiet=0;jerk=true;}
    for(const b of all){
      const at_=b.m.d;if(jerk){b.m.jerk();b.weight.v+=(random()<.5?-1:1)*1.4;}const me=here_(b),winds=b.m.st==='winds',with_=me&&winds?whoRides(b):null;b.shoved=max(0,(b.shoved||0)-dt);if(me&&winds&&!with_)shove(b,dt);
      b.m.step(dt,{arc:()=>S.ride&&S.ride.b===b&&b.arcs[1]&&rises()?b.arcs[1]:b.arcs[0],blocked:me&&winds&&!with_&&inWay(b)});if(with_)carry(b,at_,b.m.d,with_);
      for(const [e,d] of b.m.events.splice(0))event(b,e,d);
      // The stone on its lever swings after his moves, and turns the wheel; the frame gives; the rope whips.
      const x=(s.drag[0]*b.X[0]+s.drag[2]*b.X[2])*.05;b.weight.v+=(-b.weight.a*7-b.weight.v*.55+x)*dt;b.weight.a=max(-.7,min(.7,b.weight.a+b.weight.v*dt));b.shake*=exp(-dt*3.6);const slack=b.m.st==='throws'||b.m.st==='over'?1:b.m.st==='up'?b.m.won?.35:.6:b.m.st==='winds'?.12:0;b.rope.slack+=(slack-b.rope.slack)*(1-exp(-dt*(slack>.9?30:5)));b.rope.whip*=exp(-dt*2.4);b.rope.v+=dt;
      if(me&&(b.m.st==='throws'||b.m.st==='over')&&!(S.ride&&S.ride.b===b)&&!S.fly)tossed(b);
    }
    if(S.look){S.look.t+=dt;guide(dt);}
    if(typeof audio!=='undefined'&&audio.partLoop&&typeof siegeArmSound!=='undefined'){const v=S.fly?hypot(p.vx,p.vy,p.vz):0,k=min(1,v/24);audio.partLoop('siege wind',siegeArmSound.next('wind'),v>3?.95*k*k:0,0,.8+.5*k,siegeArmSound.RATE);}
  }
  // Who stands or hangs on the arm goes with it as it is wound; nobody is pushed into anything: it waits.
  function whoRides(b){const s=climb().state,l=hands().filter(h=>h.st==='stuck'&&h.siege&&h.siege.b===b&&h.siege.arm),foot=p.ground&&s.mode==='free'&&onArm(b,{x:p.x,y:p.y-.05,z:p.z},.16);return l.length||foot?{l,foot}:null;}
  function inWay(b,ahead=.035){const next=max(0,b.m.d-ahead);for(const h of [.3,.9,1.6]){const P=b.own(at({x:p.x,y:p.y+h,z:p.z})),d=F.arm(P[0],P[1],P[2],next)*b.k;if(d<(ahead<.1&&P[0]<-1.5?.25:.34)/* (behind it, it goes by a hand before his face) */&&d<F.arm(P[0],P[1],P[2],b.m.d)*b.k)return true;}return false;}
  // Who waits behind it, where one comes from, is shoved back by its spoon as it comes down (never off the boards, never into anything: then it waits).
  function shove(b,dt){const P=b.own(at(p)),K=level.space;if(!p.ground||climb().state.mode!=='free'||P[0]>-.6||P[0]<-2.2||!inWay(b,.2))return;for(const a of [0,.8,-.8]){const u=[-b.X[0]*cos(a)+b.Z[0]*sin(a),-b.X[2]*cos(a)+b.Z[2]*sin(a)],d=2.6*dt,x=p.x+u[0]*d,z=p.z+u[1]*d,f=K.floorAt(x+u[0]*.06,z+u[1]*.06,p.y,.3);if(!(f>p.y-.3)||K.insideBody(x,p.y+.1,z,1.6))continue;if(!(b.shoved>0)){S.jolt=max(S.jolt,.5);say('tooth',.6,at(p),{pitch:.7});}b.shoved=.4;p.x=x;p.z=z;return;}}
  function carry(b,d0,d1,w){
    if(d0===d1)return;const go=q=>{const P=b.own(at(q)),t=F.turned(P[0],P[1],d1-d0),e=here(b.world([t[0],t[1],P[2]]));return [e.x-q.x,e.y-q.y,e.z-q.z];},v=go(w.l.length?w.l[0].at:{x:p.x,y:p.y,z:p.z}),K=level.space,x=p.x,y=p.y,z=p.z;
    for(const h of w.l){const e=go(h.at);h.at.x+=e[0];h.at.y+=e[1];h.at.z+=e[2];}p.x+=v[0];p.y+=v[1];p.z+=v[2];
    // (Never into the rock: he lets go.)
    if(K.insideBody(p.x,p.y,p.z,1.8)&&!K.insideBody(x,y,z,1.8)){p.x=x;p.y=y;p.z=z;if(w.l.length)climb().loosen(h=>!!h.siege);}
  }
  // It goes without him, and he is in its way: it takes him along a little, aside.
  function tossed(b){const P=b.own(at({x:p.x,y:p.y+.9,z:p.z}));if(b.tossed>0){b.tossed-=.01;return;}if(F.arm(P[0],P[1],P[2],b.m.d)*b.k<.4){const z=P[2]<0?-1:1;b.tossed=1;climb().fling({x:b.Z[0]*z*3.4+b.X[0]*1.5,y:4.2,z:b.Z[2]*z*3.4+b.X[2]*1.5});S.jolt=1.4;say('beam',.5);}}
  // Thrown, he looks where he is going, as long as his own hand does not turn his head.
  function guide(dt){const g=S.look,b=g.b;if(!S.ride&&!S.fly||g.t>1.9||S.moved>90){S.look=null;return;}const a=S.fly?S.fly.a:b.arcs[1]&&rises()?b.arcs[1]:b.arcs[0],l=b.land[b.arcs.indexOf(a)],q=here(l.scar.P),x=q.x-p.x,y=q.y-p.y-1.68,z=q.z-p.z,yaw=atan2(-x,-z),pitch=atan2(y,hypot(x,z)),k=(1-exp(-dt*5.5))*(1-S.moved/90);let e=yaw-p.yaw;e-=2*PI*round(e/(2*PI));p.yaw+=e*k;p.pitch+=(max(-1.2,min(1.3,pitch))-p.pitch)*k;}
  function event(b,e,d){
    const P=b.world([F.BLOCK[0],F.BLOCK[1],F.SIDE]),A=b.world([...F.AXLE,0]),B=b.world([F.BAR[0],F.BAR[1],0]),n={x:b.n[0],z:b.n[2]},f=q=>here(q),me=here_(b);
    if(e==='struck'){say('strike',1,P);say('cracks',.9,A);b.shake=.35;b.rope.whip=1;S.jolt=max(S.jolt,.45);if(fx&&me){fx.chips(f(rope(b)),n,12,{size:.02,speed:2,life:.9,tint:[.45,.35,.22]});fx.chips(f(P),n,6,{size:.02,speed:2.4,life:.6,tint:[.9,.7,.4]});fx.dust(f(A),n,5,{size:.2,life:1.6});}}
    else if(e==='goes'){say('goes',1,P);if(S.ride&&S.ride.b===b)S.jolt=.8;b.strong=d===b.arcs[1];}
    else if(e==='lets go'){release(b,d);}
    else if(e==='bang'){say('beam',1,B,{pitch:.96+.08*random()});b.shake=1.5;noise(B,45);S.jolt=max(S.jolt,(S.fly?1.1:1.5)/(1+hypot(...plus(at(p),B,-1))/16));if(fx&&me){fx.chips(f(B),n,18,{size:.05,speed:2.4,life:1.6,tint:WOOD()});fx.dust(f(B),n,8,{size:.3,life:2});for(const x of [-1,2.2,5])fx.dust(f(b.world([x,-.2,1.2])),n,3,{size:.2,life:1.8});}}
    else if(e==='winds'){say('winds',.9,A);b.shake=max(b.shake,.2);if(fx&&me)fx.dust(f(b.world([F.DRUM[0],F.DRUM[1],.9])),n,2,{size:.12,life:1.1});}
    else if(e==='tooth')say('tooth',.8,b.world([F.DRUM[0],F.DRUM[1],1.1]),{pitch:.94+.12*random()});
    else if(e==='set'){say('set',1,P);b.shake=max(b.shake,.4);b.rope.whip=.5;if(fx&&me)fx.dust(f(b.world([0,.05,.9])),n,4,{size:.16,life:1.3});}
    else if(e==='stuck')say('cracks',.35,A);
  }
  const fxOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  // ---------- what is said ----------
  const K=k=>`<kbd>${k}</kbd>`,N=n=>['no','one','two','three','four','five','six','seven','eight'][n]||n;
  function line(){
    if(!p||!on()||S.ride||S.fly)return S.fly&&S.stats.throws<3?`${K('A')} ${K('D')} a little aside`:'';
    for(const b of all){if(!here_(b))continue;const d=hypot(...plus(at(p),b.at,-1)),l=b.m.turns-b.m.won;
      if(aboard(b))return b.arcs[1]&&soon()?'He rises! Strike it now: it throws you higher':'Strike the rope: it throws you to the pale rock';
      if(d<9*b.k&&b.m.st!=='set'&&b.m.st!=='cracks'&&!climb().active)return b.m.stuck?'You are in its way: step back':`${l===1?'One more of his steps winds':'His steps wind'} it again${l>1?': '+N(l)+' more':''}`;
      if(d<7*b.k&&b.m.st==='set'&&!climb().active&&S.stats.throws<2)return 'Stand in its spoon';}
    if(S.landed&&!S.landed.strong&&S.landed.t>1.2&&S.landed.t<8&&S.stats.strong<1&&!(body&&body.S.quiet)/* CALM: up there he does not rise under one */&&S.landed_b())return 'Strike the rope as he RISES: it throws you higher';
    return '';
  }
  S.landed_b=()=>all.some(b=>here_(b)&&b.arcs[1]);
  // ---------- the play ----------
  const demo=level.demo;level.demo=(sc,q,fight)=>{
    const base=room=demo(sc,q,fight);p=q;body=level.body||null;
    if(body){near=body.near;for(const b of all)b.mine=body.part(b.part);was=near.S.more||null;let end=null;near.S.more={get part(){return mine();},get next(){return !was?end:was.part===mine()?was.next:was;},set next(m){if(was)was.next=m;else end=m;}/* (what was there before stays, and more may be hung on behind) */,F:(x,y,z,most=1e9)=>{const d=was&&was.part===mine()?min(most,was.F(x,y,z,most)):most;return all.some(here_)?min(d,S3(x,y,z,d)):d;}};}
    if(typeof siegeArmLook!=='undefined'&&(level.world||level.outside))for(const b of all)b.look=siegeArmLook(sc,level,b,S);
    fx=level.fxHere=fxOf(base);if(fx&&fx.mark){const {chips,dust,mark}=fx,wood=(a,e=.25)=>!!(a&&a.x!==undefined&&whose(a,e));fx.chips=(a,n,c,e)=>e&&e.tint||!wood(a)?chips(a,n,c,e):chips(a,n,c,{size:.03,...e,tint:WOOD()});fx.mark=(e,d)=>{if(d&&d.at&&wood(d.at))return;return mark(e,d);};}
    const own=level.hints.length-5,part=level.part,urgent=level.urgent;level.hints.splice(own,0,'');level.part=a=>{const l=line();if(l){if(level.hints[own]!==l)level.hints[own]=l;return own;}return part(a);};level.urgent=()=>!!S.fly||all.some(b=>aboard(b))||!!(urgent&&urgent());
    const mark=typeof document!=='undefined'?eMark():null;
    const nav=typeof document!=='undefined'&&document.querySelector('nav.climb');if(nav)nav.insertAdjacentHTML('afterbegin','<span>In the spoon of the siege arm: strike the rope, or <kbd>E</kbd> · in flight <kbd>A</kbd> <kbd>D</kbd> a little aside</span>');
    let inFlight=0;
    return Object.assign(Object.create(base),{siege:level.siege,
      key(code){
        if(S.ride||S.fly&&/^(Space|KeyE|KeyX|KeyB)$/.test(code))return 'eat';
        if(code==='KeyE'&&all.some(b=>aboard(b))){stroke();return 'eat';}
        if(code==='Minus'||code==='KeyT'||code==='BracketLeft'||code==='BracketRight')drop();if(code==='Minus')for(const b of all){b.m.home();b.shake=0;b.rope.slack=0;}
        return base.key(code);
      },
      look(dx,dy){S.moved+=hypot(dx,dy);if(base.look)base.look(dx,dy);},
      body(dt){const b=base.body(dt);if(S.fly&&climb().active)lands(true);if((S.ride||S.fly)&&!on())drop();if(S.fly&&p.ground)lands(false);
        // (Set down somewhere else.)
        if(S.ride){const q=here(S.ride.b.world([...F.seat(S.ride.b.m.d),0]));if(hypot(p.x-q.x,p.y-q.y,p.z-q.z)>3.2)drop();}
        return !!S.ride||b;},
      hold(dt){if(S.ride)rides(dt);else base.hold(dt);},
      // (In the spoon he throws nobody off: its rim holds one. In flight one goes along the arc.)
      drag(dt){if(S.fly)return flies(dt);S.sits=all.find(b=>here_(b)&&b.m.st==='set'&&stands(b))||null;if(S.sits){if(p.load&&p.load.walk!==undefined)p.load=null;return;}if(base.drag)base.drag(dt);},
      update(dt){base.update(dt);step(dt);inFlight=S.fly?inFlight+dt:0;},
      view(camera){
        base.view(camera);const f=S.wide<.05?0:S.wide;if(f!==S.added){camera.fov+=f-S.added;S.added=f;camera.updateProjectionMatrix();}
        const k=S.jolt,t=performance.now()/1000*31;if(k>.01){camera.position.x+=sin(t)*k*.028;camera.position.y+=sin(t*1.27+1)*k*.036;camera.position.z+=sin(t*.83+2)*k*.028;camera.rotation.z+=sin(t*.71)*k*.011;camera.rotation.x+=sin(t*.93+1)*k*.010;if(room.arms)room.arms.pose(climb().state,camera);}
        for(const b of all)if(b.look)b.look.view(camera,body?near.parts.get(b.mine):null,body?body.S.here>=0:true);
        if(mark){const b=S.ride?null:all.find(b=>aboard(b));mark(b?here(rope(b,.52)):null,camera);}
      }});
  };
  const drop=()=>{S.ride=S.fly=S.look=null;S.E=false;};
  // What E strikes: a word at it.
  function eMark(){
    const css=document.createElement('style');css.textContent='#siegeMark{position:fixed;left:0;top:0;pointer-events:none;opacity:0;white-space:nowrap;font:400 calc(var(--u,2px)*14)/calc(var(--u,2px)*13) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 1px 3px #000,0 0 5px #000}.play #siegeMark.on{opacity:1}#siegeMark kbd{display:inline-block;box-sizing:border-box;height:calc(var(--u,2px)*13);margin:0 calc(var(--u,2px)*4) 0 0;padding:var(--u,2px) calc(var(--u,2px)*3) 0 calc(var(--u,2px)*5);border:0;border-radius:0;font:inherit;line-height:calc(var(--u,2px)*12);background:#0b0705d8;box-shadow:0 calc(var(--u,2px)*-1) #b98a5e,calc(var(--u,2px)*-1) 0 #b98a5e,var(--u,2px) 0 #b98a5e,0 var(--u,2px) #b98a5e}';document.head.appendChild(css);
    const e=document.createElement('div');e.id='siegeMark';e.innerHTML='<kbd>E</kbd>the rope';document.body.appendChild(e);const v=new THREE.Vector3(),inv=new THREE.Matrix4();
    return (n,camera)=>{e.classList.toggle('on',!!n);if(!n)return;camera.updateMatrixWorld();v.set(n.x,n.y,n.z).applyMatrix4(inv.copy(camera.matrixWorld).invert());let x=v.x,y=v.y;const back=v.z>-.05;v.applyMatrix4(camera.projectionMatrix);if(back){const l=hypot(x,y)||1;x=x/l*2;y=y/l*2;}else{x=v.x;y=v.y;}
      e.style.transform=`translate(${round((max(-.7,min(.7,x))+1)/2*innerWidth)}px,${round((1-max(-.2,min(.6,y)))/2*innerHeight)}px) translate(-50%,-50%)`;};
  }
  // Is that a good place for number i? For each of its throws: land: is there a ledge, else he must catch the rock himself; room: how much there is beside whoever flies, the least (m; the last m before he lands is left out), at: s after he left the spoon; high, far: how far it throws. (For whoever builds a level.)
  function check(i){
    const b=all[i];solid();return b.arcs.map((a,j)=>{let least=9,when=0;for(let t=0;t<a.T-.12;t+=.02){const [x,y]=F.along(a,t);for(const h of [.3,.9,1.6]){const d=rocks(b.at[0]+a.X[0]*x,b.at[1]+y+h,b.at[2]+a.X[2]*x);if(d<least){least=d;when=t;}}}
      for(let d=0;d<a.d;d+=.05){const P=b.world([...F.seat(d),0]);for(const h of [.3,.9,1.6]){const e=rocks(P[0],P[1]+h,P[2]);if(e<least){least=e;when=-1;}}}
      return {land:b.land[j].floor?'ledge':'rock',room:+least.toFixed(2),at:+when.toFixed(2),far:+hypot(b.land[j].P[0]-b.at[0],b.land[j].P[2]-b.at[2]).toFixed(1),high:+(b.land[j].P[1]-b.at[1]).toFixed(1),speed:+a.v.toFixed(1),flies:+a.T.toFixed(2)};});
  }
  (level.grips=level.grips||[]).push(holds);
  return level.siege={all,S,F:S3,check,whose,step,strike,aboard:aboard_,rope,here,at,holds,rises,drop,get stands(){return !!p&&p.ground&&!!whose({x:p.x,y:p.y-.05,z:p.z},.22);}};
}
// ITS OWN NUMBERS, for whoever places it (the level editor): [name, word, least, most, step, first].
siegeArm.NUMBERS=[['aside','so far along the wall it throws (m; less than 0: to the left)',-26,26,1,16],['up','so high over its boards one lands (m)',7,20,1,13],['more','struck as he rises, so much higher (m; 0: no higher)',0,10,1,8],['turns','so many of his steps wind it again',1,8,1,4],['size','how large it is',.8,1.15,.05,1],['deck','boards of its own (0: it stands on a ledge)',0,1,1,1]];
// To try it on his foot (?level=veteran&part=foot&siegearm=1: veteran.js).
siegeArm.TRY=[{u:308,v:-496,aside:-20,up:10,more:10}];
if(typeof module!=='undefined')module.exports={siegeRules,siegeArm};
