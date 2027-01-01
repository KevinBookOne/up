'use strict';
// THE SIEGE BOW (?level=bow; &bow=1 on ?level=veteran): the broken corner of an enemy tower still sticks in him, on it a bow for three men. Nobody is there: a weight swings with his steps and winds it up.
// bow(level, list, o): hangs it into a level, beside whatever stands there, as giantBolts does (veteran-bolts.js): call it once, after giantFoes, giantBolts, tornArmour. How it looks: foe-bow-look.js, sounds: foe-bow-sound.js, its room: foe-bow-room.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js), wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place on the rock and the way out of it (a level that stands still). turn: degrees it is turned about the upright (0).
//   o.covers: armour to hide behind (see below: covers). o.again: s after which a new one hangs there (its room); else a beaten one stays beaten.
//   Is there cover enough? bowCovers (foe-bow-covers.js): from a map alone, quick; level.bow.check(way): by the true rock (tests/foe-bow-tests.js asks both of its room).
// Only the pick stops it: up on its deck three strikes cut the rope of its weight. Bullets ring off. Nobody has to: from cover to cover one gets past it.
// bowRules: when it does what, whom it can hit, how it is stopped, where its arrows stay (pure, Node-tested: foe-bow-tests.js). Its own metres: x along the wall to the right, y up, z out of it, 0 where it goes into the rock.
const bowRules=(()=>{
  const {sin,cos,abs,min,max,hypot,sqrt,exp,PI,atan2,asin,floor,ceil}=Math,D2=PI/180;
  const mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],plus=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},far=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  // ---------- its form, as far as the rules need it ----------
  // (Told in the units of its model, foe-bow-look.js: BIG metres each.) arm(k): the middle line of its right arm, N pieces, drawn k (0 loose .. 1 full): [[x, z] ..]; nut(k): where the string is held.
  const BIG=1.6,LONG=3.35,N=16,HEAD=2.05,arm=k=>{const l=[];let x=.62,z=HEAD+.05;for(let i=0;i<=N;i++){const q=i/N,a=-.16+k*(.22+1.02*q)-.62*q*q*q*(1-.25*k)+.10*q;l.push([x,z]);x+=cos(a)*LONG/N;z-=sin(a)*LONG/N;}return l;};
  const HALF=arm(0)[N][0],nut=k=>{const p=arm(k)[N];return p[1]-sqrt(max(0,HALF*HALF*1.0004-p[0]*p[0]));};
  // PIVOT: what it turns about; TIP: so far before that is the arrow's tip when it is drawn (m); SHAFT: how long an arrow is, THICK: half as thick (m).
  const PIVOT=[0,1.64*BIG,4.2*BIG],TIP=(nut(1)+1.72+2.6)*BIG,SHAFT=4.3*BIG,THICK=.20;

  // ---------- when ----------
  // SIGN: it has turned to you, its shields open, the tip shines, the string creaks: so long before each shot, always (s). NOTCHES: so many pulls until it is drawn.
  // Its arrow is there at once: string, streak and blow in the same moment (the owner, 29 December). Nobody dodges it in flight: the sign is what one answers. While it lasts the bow still sways after you, heavily: its aim creeps no faster than FOLLOW (m/s);
  // FIX s before the shot a pawl falls in and it stands dead still: whoever is half a metre from there then, or gets there, is safe.
  // (Measured in the game, 40 places each: who does nothing is 0 m from its aim as it shoots; who presses a key .4 s after the sign .4 m and more, but once in 80, where a bump of his rock was in the way, only .23 m. So it creeps slowly, and WIDE is narrow: whoever has tried is safe.)
  const SIGN=1,FIX=.3,FOLLOW=.15,NOTCHES=3;
  // It reaches you from NEAR to FAR (m from its pivot), so far down and up, and so far to each side of straight out (rad): who is beside it, or higher, is out of its reach.
  const NEAR=9.5,FAR=32,DOWN=-42*D2,UP=6*D2,ASIDE=124*D2,RIGHT=1.7/* (its wheel is there) */;
  // TURN: how fast it turns (rad/s), PULL: how quickly it gets there; TRUE: so exact before it stands still (rad), SET: and that for so long (s).
  const TURN=1.15,PULL=3.4,TRUE=1.4*D2,SET=.16;
  // After a fall, or a hit, none for CALM s, and only at one who has held on or stood for HELD s. SPARE: his next move is at least so far off when it shoots (s).
  const CALM=2,HELD=.35,SPARE=.35;
  // ---------- whom it hits ----------
  // It shoots at the place where you are as the sign begins (and at most .1 m after you). It hits whoever is still there as it shoots: his middle no farther than WIDE m aside, HIGH m up or down, unless something stood in its way, or he has let go and is in the air.
  // (Whoever moves away from there is missed, whichever way he went: also towards the bow, where the arrow passes behind his back.)
  const WIDE=.16,HIGH=.18,stays=(was,now)=>{const d=[now[0]-was[0],now[1]-was[1],now[2]-was[2]],a=hypot(d[0],d[2])/WIDE,b=d[1]/HIGH;return a*a+b*b<1;};
  // What a hit does: along the arrow's way, out of the wall, up (m/s): he can catch the wall again for about a second.
  const KNOCK=3.1,OFF=1.35,LIFT=2.7;
  // ---------- the weight ----------
  // A pendulum, ROPE m long. His moves swing it (SHARE: so much of what they do to it), every one of them, and each time it turns round after that by more than SWING it pulls once more: so it winds the bow, a notch at a time, and the longer he has stood the calmer it gets.
  const ROPE=5,GRAV=20.5,SHARE=.30,RUB=.105,SWING=.13,LEAST=1.45,NUDGE=.55,MOST=.62;
  // ---------- covers ----------
  // A scale of his torn armour that still stands off the rock, edge on: whoever is behind it, it does not see. OUT_: so far it stands out (m), TALL, THIN (half); a loose one hangs by one bolt, it sees you through its holes and shoots: HOLDS shots, then it is gone.
  // OPEN: from wherever it sees you a place where it does not is no farther than that (m): some four seconds of climbing, one shot at most. CLIMB: that is near (1.5 s). See check, and foe-bow-covers.js for whoever builds a level.
  const OUT_=1.9,TALL=2.5,THIN=.09,HOLDS=2,CLIMB=2,OPEN=5;
  const scale=(c,x,y,z)=>{const a=x-c.m[0],b=y-c.m[1],e=z-c.m[2],l=hypot(a,b,e)-hypot(c.l,c.h/2)-.1;return l>1.5?l:box(a*c.X[0]+e*c.X[2],b,a*c.N[0]+e*c.N[2],THIN,c.h/2,c.l,.03);};
  // An arrow strikes a loose one: true: that was the last.
  const batter=c=>{c.hits++;c.t=0;return c.off=c.hits>=HOLDS;};
  // STRANDS: of the rope it hangs on; each strike of the pick cuts one. That is all that stops it: a bullet does nothing to it, nor to its rope.
  const STRANDS=3;

  // ---------- its arrows stay in the rock ----------
  // STAY: so many; the next one breaks the oldest that nobody is on. IN: so deep it goes in (m). LEAN: however flat it came, its shaft swings out to at least so far off the wall (rad), and lies so that one can stand on it: its tail no higher than RISE, no lower than FALL (sin). SWINGS: that takes so long (s). FLAT: rock that faces more up or down than this keeps none. APART: nearer than that to another one (m) that one gives way, or, if somebody is on it, the new one breaks: so there is always room for a body between two of them (.7 m and two shafts), nobody is shut in; NARROW: nor may they come nearer than that farther out; TIGHT: as near as that to a plate it breaks, too.
  const STAY=4,IN=1.9,LEAN=50*D2,RISE=.30,FALL=-.04,SWINGS=.34,FLAT=.6,APART=1.6,NARROW=1.2,TIGHT=1.1;
  // f: the way it flew, n: the way out of the wall there (level, unit): its own axes as it lies: z along it, out of the rock; y its back.
  function lies(f,n){
    const s=unit(cross([0,1,0],n)),r=[-f[0],-f[1],-f[2]],u=max(FALL,min(RISE,r[1])),o=max(sin(LEAN),dot(r,n)),q=sqrt(max(0,1-u*u)),k=min(o,q),a=sqrt(max(0,q*q-k*k))*(dot(r,s)<0?-1:1),z=[n[0]*k+s[0]*a,u,n[2]*k+s[2]*a],x=unit(cross([0,1,0],z));return {x,y:cross(z,x),z};
  }
  const box=(x,y,z,a,b,c,r)=>{const p=abs(x)-a+r,q=abs(y)-b+r,s=abs(z)-c+r,m=max(p,q,s);return m<=0?m-r:hypot(max(p,0),max(q,0),max(s,0))-r;};
  // Metres to one that stays (a: {at: where it went in, x, y, z}): hewn square, its back level.
  const OUT=SHAFT-IN,shaft=(a,X,Y,Z)=>{const p=X-a.at[0],q=Y-a.at[1],r=Z-a.at[2],z=p*a.z[0]+q*a.z[1]+r*a.z[2]-OUT/2+.3;if(abs(z)>OUT/2+3)return abs(z)-OUT/2-.3;return box(p*a.x[0]+q*a.x[1]+r*a.x[2],p*a.y[0]+q*a.y[1]+r*a.y[2],z,THICK,THICK,OUT/2+.3,.05);};

  // ---------- what is left of the tower: solid ----------
  // Metres to it, in its own metres; what: 'wood' or 'iron'. DECK: its boards: from x0 to x1, z0 to z1, their top at z: top(z). (They go into his rock: whoever comes down the wall must not fall through between.)
  const u=v=>v*BIG,DECK={x0:u(-1.86),x1:u(1.80),z0:u(-.50),z1:u(3.17),top:z=>u(.405)-z*.09};
  const rod=(x,y,z,a,b,r)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],p=x-a[0],q=y-a[1],s=z-a[2],k=max(0,min(1,(e[0]*p+e[1]*q+e[2]*s)/dot(e,e)));return hypot(p-e[0]*k,q-e[1]*k,s-e[2]*k)-r;};
  const U3=l=>l.map(u),RODS=[-1,1].flatMap(s=>[[U3([s*1.35,-3.5,-1.6]),U3([s*1.05,-.42,2.95]),u(.165)],[U3([s*1.35,-.2,-.22]),U3([s*1.55-.1,s<0?1.1:3.2,-.20]),u(.165)]]).concat([[U3([-1.19,-1.59,1.22]),U3([1.19,-1.55,1.22]),u(.115)],[U3([-1.25,-2.27,.22]),U3([1.12,-.88,2.27]),u(.095)]/* (under it, between the stays: up on the deck nothing shuts one in) */]);
  const BEAMS=[-1,1].map(s=>{const a=U3([s*1.25,.35,-2.4]),b=U3([s*1.0,-.05,4.55+s*.2]),z=unit(plus(b,a,-1)),x=unit(cross([0,1,0],z));return {m:a.map((v,i)=>(v+b[i])/2),x,y:cross(z,x),z,l:far(a,b)/2};}),WHEEL=U3([1.95,.75,1.15]);
  let what='wood';
  function tower(x,y,z){
    what='wood';const m=max(abs(x)-5,-7-y,y-6.5,z-9.2);if(m>1.2)return m;let d=9,e;
    {const t=DECK.top(z);d=box(x-(DECK.x0+DECK.x1)/2,y-t+u(.05),z-(DECK.z0+DECK.z1)/2,(DECK.x1-DECK.x0)/2,u(.05),(DECK.z1-DECK.z0)/2,.02)*.98;}
    for(const b of BEAMS){const p=x-b.m[0],q=y-b.m[1],r=z-b.m[2];e=box(p*b.x[0]+q*b.x[1]+r*b.x[2],p*b.y[0]+q*b.y[1]+r*b.y[2],p*b.z[0]+q*b.z[1]+r*b.z[2],u(.21),u(.23),b.l,.04);if(e<d)d=e;}
    for(const [a,b,r] of RODS){e=rod(x,y,z,a,b,r);if(e<d)d=e;}
    // The ring it turns on and the fork over it; the wheel and what carries it.
    const c=hypot(x,z-u(4.15));for(const [r,y0,y1] of [[u(.78),u(.18),u(.52)],[u(.44),u(.3),u(1.5)]]){const p=c-r,q=max(y0-y,y-y1);e=p>0&&q>0?hypot(p,q):max(p,q);if(e<d){d=e;what='iron';}}
    {const p=hypot(y-WHEEL[1],z-WHEEL[2])-u(.90),q=abs(x-WHEEL[0])-u(.10);e=p>0&&q>0?hypot(p,q):max(p,q);if(e<d){d=e;what='iron';}}
    e=box(x-u(1.9),y-u(.42),z-u(1.15),u(.45),u(.5),u(.13),.03);if(e<d){d=e;what='wood';}
    return d;
  }
  // The rope the weight hangs on: from the wheel's rim down; what the pick has to strike. (drop: so far the weight hangs lower as the bow is loose.)
  const HANG=U3([2.02,.75,2.04]),rope=S=>{const l=ROPE-S.shown/NOTCHES*1.35;return [HANG,[HANG[0]+sin(S.a)*l,HANG[1]-cos(S.a)*cos(S.b)*l,HANG[2]+sin(S.b)*l]];};
  // Where a ray (unit d) passes it no farther off than r: metres along the ray, or Infinity.
  function meets(o,d,a,b,r){const e=plus(b,a,-1),w=plus(o,a,-1),A=dot(e,e),B=dot(e,d),C=dot(e,w),D=dot(d,w),q=A-B*B;let s=q>1e-6?max(0,min(1,(C-B*D)/q)):0;const t=max(0,dot(plus(plus(a,e,s),o,-1),d)),p=plus(o,d,t);s=max(0,min(1,dot(plus(p,a,-1),e)/A));return far(p,plus(a,e,s))<r?t:Infinity;}

  // ---------- where it looks ----------
  // From the pivot to a place: yaw (0: straight out, + to the right), pitch, how far.
  const look=p=>{const d=plus(p,PIVOT,-1),l=hypot(...d)||1;return {yaw:atan2(d[0],d[2]),pitch:asin(d[1]/l),far:l};},way=(yaw,pitch)=>[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
  const REST={yaw:-.30,pitch:-.10},reaches=q=>q.far>NEAR&&q.far<FAR&&q.pitch>DOWN&&q.pitch<UP&&q.yaw>-ASIDE&&q.yaw<RIGHT;
  // How it is tilted about its own length: one arm up over the deck, the other down before it, so that none goes through the tower: by the side it looks to.
  const roll=yaw=>.60*ease(.15,.9,abs(yaw))*(yaw<0?-1:1);
  // The tip of the arrow that lies ready: on top of the stock, LIES m over what it turns about.
  const LIES=.36*BIG,muzzle=S=>{const d=way(S.yaw,S.pitch),x=unit(cross([0,1,0],d)),y=cross(d,x),r=roll(S.yaw);return plus(plus(plus(PIVOT,d,TIP),x,-sin(r)*LIES),y,cos(r)*LIES);};
  // ---------- how it ends ----------
  // Its rope is cut: the pull is gone, it shudders; falls over and strikes its ring (BLOWS[0]), catches there, trembling; tears out of its fork on one side and strikes again, harder (BLOWS[1]); springs back, and hangs, for good. s after the cut; its two shields tear off as it strikes: first the left one, then the right one. (Nothing of it comes nearer to who stands on the deck than it was: its nose goes down outside, its tail up.)
  const SHUDDER=.34,BLOWS=[.84,1.76],HALT=1.34,OVER=[-.52,-.79],ASKEW=.30,SAG=.15*BIG,CALMS=3.2,SHEDS=8;
  // S.was: where it looked as it was cut. -> pitch; lean: so far it is rolled besides; sag: so much lower is what it turns about.
  function ends(S){
    const t=S.t,[a,b]=BLOWS,hop=(t0,s,h)=>{const k=(t-t0)/s;return k>0&&k<1?h*4*k*(1-k):0;},p=mix(S.was.pitch,max(S.was.pitch,-.2),ease(0,SHUDDER,t)),q=min(1,max(0,(t-HALT)/(b-HALT)))**2;
    S.pitch=t<SHUDDER?p-.035*sin(PI*t/SHUDDER):t<a?mix(p,OVER[0],((t-SHUDDER)/(a-SHUDDER))**2):t<HALT?OVER[0]+hop(a,.34,.10):mix(OVER[0],OVER[1],q)+hop(b,.52,.19)+hop(b+.52,.28,.05);
    S.lean=(ASKEW-roll(S.yaw))*q+(t<a?.05*exp(-t*7)*sin(t*46):t>a&&t<HALT?.05*exp(-(t-a)*5)*sin((t-a)*24):t>b&&t<CALMS?ASKEW*.35*exp(-(t-b)*2.6)*sin((t-b)*7.5)*(1-ease(b+.9,CALMS,t)):0);S.sag=SAG*q;
    S.yaw+=(max(-.75,min(.45,S.was.yaw))-S.yaw)*ease(0,a,t);
  }
  const torn=(S,right)=>S.st==='cut'&&S.t>=BLOWS[right?1:0];
  // ---------- what a bullet strikes ----------
  // Metres to what of it moves, as it is now: the stock and its head, the arms, the shields, the weight (what: 'wood' or 'iron').
  function moving(S,x,y,z){
    const D=way(S.yaw,S.pitch),U=unit(cross([0,1,0],D)),W=cross(D,U),q=roll(S.yaw)+S.lean,p=[x-PIVOT[0],y-PIVOT[1]+S.sag,z-PIVOT[2]],h=dot(p,U),v=dot(p,W),i=h*cos(q)+v*sin(q),a=abs(i),c=v*cos(q)-h*sin(q),e=dot(p,D);what='wood';
    let d=box(a,c,e-u((HEAD-2.55)/2),u(.21),u(.25),u((HEAD+2.55)/2),.03),k;const l=arm(max(0,min(1,S.shown/NOTCHES)));for(let i=1;i<l.length;i++){k=rod(a,c,e,[u(l[i-1][0]),u(.05),u(l[i-1][1])],[u(l[i][0]),u(.05),u(l[i][1])],u(.13));if(k<d)d=k;}
    k=box(a,c,e-u(HEAD),u(.76),u(.26),u(.26),.04);if(k<d){d=k;what='iron';}
    if(!torn(S,i>0)){const f=1.4*(1-ease(0,1,S.open))+.12,m=a-u(.62),n=e-u(HEAD-.35),X=m*cos(f)-n*sin(f),Z=m*sin(f)+n*cos(f);k=box(X-u(.66),c-u(.04),Z,u(.64),u(1.0),u(.07),.02);if(k<d){d=k;what='iron';}}
    if(S.st!=='cut'){const w=rope(S)[1];k=hypot(x-w[0],y-w[1]+u(1.02),z-w[2])-u(.66);if(k<d){d=k;what='iron';}}
    return d;
  }
  // Where a ray first strikes it (o, unit d: its own metres): {t, what} or null.
  function struck(S,o,d,most=90){
    const p=[o[0],o[1],o[2]-3],b=dot(p,d),k=b*b-dot(p,p)+100;if(k<0)return null;const w=Math.sqrt(k);if(w<b)return null;
    for(let t=max(0,-b-w),i=0;t<min(most,w-b)&&i<400;i++){const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t,e=tower(x,y,z),is=what,m=moving(S,x,y,z);if(min(e,m)<.03)return {t,what:e<m?is:what};t+=max(.03,min(e,m)*.9);}
    return null;
  }

  // ---------- one of them ----------
  // st: 'waits' (it is wound, looks for you), 'sign', 'cut' (beaten). n: notches, shown: as one sees it; a, w: how far the weight has swung along the wall, how fast, b, v: out of it; t: s in this; aim: {you: where it takes you to be, at: the place on the rock behind that, fixed} while it gives its sign; stuck: those that stay.
  const make=(q={})=>({q,st:'waits',t:0,n:0,shown:0,yaw:REST.yaw,pitch:REST.pitch,lean:0,sag:0,was:null,vy:0,vp:0,a:.10,w:0,b:0,v:0,since:9,moved:null,held:0,set:0,open:0,strands:STRANDS,stuck:[],aim:null,seen:false,look:0,shots:0,hits:0,signs:0,gone:0,events:[]});
  const say=(S,type,o)=>S.events.push({type,...o});
  function notch(S,why){if(S.n>=NOTCHES||S.st!=='waits')return;S.n++;S.since=0;say(S,'notch',{n:S.n,why});}
  // The weight swings. pull: what acts on it, in the bow's own ways (carry.js: drag); move: which of his moves is on, or null (a new one each time).
  function swing(S,dt,pull,move){
    S.since+=dt;if(move&&move!==S.moved){S.w+=NUDGE*(S.w<0?-1:1)*(S.st==='cut'?0:1);S.late=.18;}S.moved=move;if(S.late>0&&(S.late-=dt)<=0)notch(S,'his');
    const g=max(6,GRAV-pull[1]*.5),was=S.w;S.w+=(-g/ROPE*sin(S.a)+pull[0]*SHARE/ROPE*cos(S.a)-RUB*S.w)*dt;S.v+=(-g/ROPE*sin(S.b)+pull[2]*SHARE*.5/ROPE-RUB*2*S.v)*dt;S.a+=S.w*dt;S.b+=S.v*dt;
    if(abs(S.a)>MOST){S.a=max(-MOST,min(MOST,S.a));S.w*=-.2;}if(S.b<-.10){S.b=-.10;S.v=abs(S.v)*.3;}if(S.b>.3){S.b=.3;S.v=0;}
    if(!move&&was*S.w<0&&abs(S.a)>SWING&&S.since>LEAST)notch(S,'swing');
  }
  function turn(S,to,dt){
    for(const [k,v] of [['yaw','vy'],['pitch','vp']]){const want=max(-TURN,min(TURN,(to[k]-S[k])*PULL)),a=7*dt;S[v]+=max(-a,min(a,want-S[v]));S[k]+=S[v]*dt;}
    return hypot((to.yaw-S.yaw)*cos(to.pitch),to.pitch-S.pitch);
  }
  // dt; e: {you: your middle or null (nobody to shoot at: in the air, not there), holds: s you have held on or stood, sees(from, to): nothing between, goal(you): the place on the rock behind it that it aims at, land(from, dir): {to, in: 'rock', 'iron', 'wood' or '' (nothing), n: the way out there, stop: a cover, tight: one is right beside it}, calm: s until his next move (0: he moves), move: which is on or null, pull, rest: s without an attack, busy: another danger is at you, at: your middle wherever you are, air: you are in the air}.
  function step(S,dt,e){
    S.t+=dt;swing(S,dt,e.pull||[0,0,0],e.move||null);S.shown+=max(-dt*14,min(dt*5.5,S.n-S.shown));for(const a of S.stuck)a.t+=dt;
    if(S.st==='cut'){S.open=max(0,S.open-dt*1.5);ends(S);const t=S.t;BLOWS.forEach((b,n)=>{if(t>=b&&t-dt<b)say(S,'tips',{n:n+1,at:[sin(S.yaw)*.78*BIG,.50*BIG,(4.15+.78*cos(S.yaw))*BIG]});});/* (rust and dust trickle from it, less and less) */if(t>BLOWS[0]&&t<SHEDS&&(S.look-=dt)<=0){S.look=.10+.05*t;const d=way(S.yaw,S.pitch);S.crumb=(S.crumb||0)+1;const k=[-1.9,.5,-.7,1.9][S.crumb%4];say(S,'sheds',{at:[d[0]*k*BIG,PIVOT[1]-S.sag+(d[1]*k-.35)*BIG,PIVOT[2]+d[2]*k*BIG]});}return;}
    if(S.st==='sign'){
      const fixed=S.t>=SIGN-FIX;S.open=fixed?min(1,S.open+dt/.05):min(.8,S.open+dt/.16);/* (the last of it as the pawl falls in) */
      if(e.move){S.st='waits';S.t=0;S.set=-.6;S.aim=null;say(S,'off',{});return;}// (he moves, sooner than one could know: it does not shoot)
      if(!fixed){if(e.you){const d=plus(e.you,S.aim.you,-1),l=hypot(...d),k=l>.05?min(1,FOLLOW*dt/l):0;if(k){S.aim.you=plus(S.aim.you,d,k);S.aim.at=plus(S.aim.at,d,k);S.aim.went=true;const q=look(S.aim.at);S.yaw=q.yaw;S.pitch=q.pitch;}}}
      else if(!S.aim.fixed){S.aim.fixed=true;if(S.aim.went)S.aim.at=e.goal(S.aim.you);const q=look(S.aim.at);S.yaw=q.yaw;S.pitch=q.pitch;say(S,'fix',{at:muzzle(S)});}
      if(S.t>=SIGN)shoot(S,e);return;
    }
    S.open=max(0,S.open-dt/.5);
    const you=e.you,q=you&&look(you),can=!!q&&reaches(q);if((S.look-=dt)<=0){S.look=.1;S.seen=can&&e.sees(muzzle(q),you);}if(!can)S.seen=false;
    const p=S.seen?e.goal(you):null,to=p?look(p):can?q:REST,off=turn(S,{yaw:max(-ASIDE,min(ASIDE,to.yaw)),pitch:max(DOWN,min(UP,to.pitch))},dt);
    const ready=p&&S.n>=NOTCHES&&S.shown>NOTCHES-.05&&!e.move&&e.rest<=0&&!e.busy&&e.holds>HELD&&e.calm>SIGN+SPARE;
    S.set=ready&&off<TRUE?S.set+dt:min(0,S.set+dt);
    if(S.set>SET){S.st='sign';S.t=0;S.set=0;S.vy=S.vp=0;S.yaw=to.yaw;S.pitch=to.pitch;S.aim={you:[...you],at:p};S.signs++;say(S,'sign',{at:muzzle(S)});}
  }
  function shoot(S,e){
    const from=muzzle(S),a=S.aim,dir=unit(plus(a.at,from,-1)),l=e.land(from,dir);
    // (Something stands before the place where you were: it ends there, and you are safe behind it.)
    const short=far(l.to,from)<(l.stop?far(a.you,from):far(a.at,from)-1.1),hit=!short&&!!e.at&&!e.air&&!e.move&&stays(a.you,e.at);
    Object.assign(S,{st:'waits',t:0,n:0,set:0,since:0,aim:null});S.shots++;say(S,'shot',{at:from,to:hit?e.at:l.to,dir,hit});
    if(hit){S.hits++;say(S,'hit',{at:e.at,dir});return;}
    say(S,'land',{at:l.to,dir,in:l.in});
    if(l.in!=='rock'||l.tight||abs(l.n[1])>FLAT)return say(S,'breaks',{at:l.to,dir});
    const n=unit([l.n[0],0,l.n[2]]);stay(S,{at:l.to,from:dir,...lies(dir,n),t:0,n},e.used||(()=>false));
  }
  // Do two of them come so near to each other farther out that a body beside one touches the other?
  const nears=(a,b)=>{for(let z=.3;z<OUT;z+=.4)if(shaft(b,...plus(a.at,a.z,z))+THICK<NARROW)return true;return false;};
  // One more stays. used(a): somebody is on that one, or holds on to it.
  function stay(S,a,used){
    const goes=b=>{S.stuck.splice(S.stuck.indexOf(b),1);say(S,'gives',{at:b.at,arrow:b});};
    for(const b of [...S.stuck])if(far(a.at,b.at)<APART||nears(a,b)){if(used(b)){say(S,'breaks',{at:a.at,dir:a.from});return false;}goes(b);}
    while(S.stuck.length>=STAY){const b=S.stuck.find(b=>!used(b));if(!b)break;goes(b);}
    S.stuck.push(a);say(S,'stays',{at:a.at,arrow:a});return true;
  }
  // The rope is struck: true: that was the last of it.
  function cut(S){if(S.st==='cut')return false;S.strands--;if(S.strands>0){say(S,'frays',{left:S.strands});return false;}S.strands=0;S.st='cut';S.t=0;S.n=0;S.look=0;S.aim=null;S.was={yaw:S.yaw,pitch:S.pitch};say(S,'cut',{});return true;}
  // Wound anew: as it was at first; all: its arrows are gone, too.
  function again(S,all=true){const l=all?[]:S.stuck,q=S.q;Object.assign(S,make(q),{stuck:l});}
  return {BIG,LONG,N,HEAD,arm,nut,PIVOT,TIP,SHAFT,THICK,SIGN,FIX,FOLLOW,NOTCHES,NEAR,FAR,DOWN,UP,ASIDE,RIGHT,TURN,CALM,HELD,SPARE,WIDE,HIGH,stays,KNOCK,OFF,LIFT,ROPE,SWING,STRANDS,STAY,IN,OUT,LEAN,RISE,FALL,SWINGS,FLAT,APART,NARROW,TIGHT,lies,shaft,DECK,tower,moving,struck,OUT_,TALL,THIN,HOLDS,CLIMB,OPEN,scale,batter,HANG,WHEEL,rope,meets,look,way,REST,reaches,muzzle,roll,LIES,BLOWS,CALMS,SHEDS,torn,make,step,swing,cut,again,stay,ease,mix,dot,plus,cross,unit,far,box,get what(){return what;}};
})();

// ==================== in a level ====================
// It hangs itself round level.demo, level.surface, level.rayHit, level.mayEdge, level.moves; on the walking giant it is one more solid beside what is there (near.js: S.more).
// In shared files one line each, marked // BOW: journey.js (who stands on its deck does not slide off as on iron), level.js, world.js, index.html, veteran.js (the trial word).
function bow(level,list,o={}){
  // (A plate to hide behind may stand in the same list: {cover: true, u, v, ..}: so a map needs one kind of thing only.)
  const plates=[...o.covers||[],...list.filter(q=>q.cover)];list=list.filter(q=>!q.cover);
  const R=bowRules,{hypot,min,max,abs,sin,cos,sqrt,PI,random}=Math,{dot,plus,cross,unit}=R;
  // Where each stands, in his part's metres: at: where it goes into the rock, X, Y, Z: its own ways. out(x, y): how far the rock stands out there, told in its own metres.
  const all=list.map((q,i)=>{
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],S=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),t=(q.turn||0)*PI/180,Z=[n[0]*cos(t)+n[2]*sin(t),0,n[2]*cos(t)-n[0]*sin(t)],X=cross([0,1,0],Z);
    const b={i,q,S:R.make(q),X,Y:[0,1,0],Z,at:[q.x,q.y,q.z],part:w?w.part:null,wood:[]},rock=S?(x,y,z)=>x*w.n[0]+z*w.n[1]-S.high(x*w.s[0]+z*w.s[1],y):level.stone;
    if(S){const l=[];for(const e of [-3,-1.5,0,1.5,3])for(const f of [-3,0,2])l.push(S.high(q.u+e,q.v+f));l.sort((a,c)=>a-c);const h=l[l.length>>1]+(q.out||0);b.at=[w.n[0]*h+w.s[0]*q.u,q.v,w.n[1]*h+w.s[1]*q.u];}
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,Z)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+Z[0]*z,b.at[1]+y,b.at[2]+X[2]*x+Z[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,Z)];b.away=v=>[X[0]*v[0]+Z[0]*v[2],v[1],X[2]*v[0]+Z[2]*v[2]];
    b.out=(x,y)=>{let z=7;for(let k=0;k<90&&z>-6;k++){const d=rock(...b.world([x,y,z]));if(d<.01)break;z-=max(.02,d*.7);}return z;};return b;
  });
  // o.covers: [{u, v, wall} or {x, y, z, n}: where it stands in the rock, its middle; out, h, turn (degrees), loose}]: armour to hide behind, on the same part of him.
  const covers=plates.map((q,i)=>{const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),t=(q.turn||0)*PI/180,N=[n[0]*cos(t)+n[2]*sin(t),0,n[2]*cos(t)-n[0]*sin(t)],out=q.out||R.OUT_,g=J?J.high(q.u,q.v):0,at=J?[w.n[0]*g+w.s[0]*q.u,q.v,w.n[1]*g+w.s[1]*q.u]:[q.x,q.y,q.z];
    return {i,q,part:w?w.part:null,X:cross([0,1,0],N),N,h:q.h||R.TALL,l:(out+.5)/2,out,m:plus(at,N,(out-.5)/2),loose:!!q.loose,hits:0,off:false,t:9,b:0};});
  let last=null;const irons=(x,y,z,most=1e9,firm=false)=>{let d=most;last=null;for(const c of covers){if(c.off||firm&&c.loose)continue;const e=R.scale(c,x,y,z);if(e<d){d=e;last=c;}}return d;};
  const S={fx:null,rung:0,rings:0,hit:0,shake:0,rest:0,holds:0,fell:false,told:0,done:0},say=(k,v=1,at=null,o)=>{if(typeof audio!=='undefined'&&audio.part&&typeof bowSound!=='undefined')audio.part(bowSound.next(k),{...heard(v,at),rate:bowSound.RATE,...o});};
  let body=null,p=null,room=null,mine=-2,near=null,was=null,rocks=null;
  // How loud, from which side: at: a place of his part.
  function heard(v,at){if(!at||!p)return {v,pan:0};const q=here(at),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/22),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const on=()=>!body||body.S.here===mine&&!body.S.wait,at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  // ---------- what is solid ----------
  // Metres to the nearest of them: a place of that part, in its metres. most: what is as far off as that is not asked for. hot: what it was: {b, arrow or null, what}.
  let hot=null;
  function F(x,y,z,most=1e9){
    let d=most;for(const b of all){
      const a=x-b.at[0],c=y-b.at[1],e=z-b.at[2],l=sqrt(a*a+c*c+e*e)-11;if(l<d){if(l>2.5)d=min(d,l);else{const t=R.tower(a*b.X[0]+e*b.X[2],c,a*b.Z[0]+e*b.Z[2]);if(t<d){d=t;hot={b,arrow:null,what:R.what};}}}
      for(const q of b.wood){const r=hypot(x-q.at[0],y-q.at[1],z-q.at[2])-R.SHAFT;if(r>=d)continue;if(r>2){d=r;continue;}const t=R.shaft(q,x,y,z);if(t<d){d=t;hot={b,arrow:q,what:'wood'};}}
    }const e=irons(x,y,z,d);if(e<d){d=e;hot={b:all[0],arrow:null,cover:last,what:'iron'};}return d;
  }
  // What one of them is at a place of yours, or null: none there, or his rock is nearer.
  function whose(q,most=.16){if(!on())return null;const P=at(q);hot=null;const d=F(P[0],P[1],P[2],most);const h=hot;return h&&d<most&&!(rocks&&rocks(P[0],P[1],P[2])<d-.02)?h:null;}
  level.more=level.more||[];level.more.push(F);// (a level that stands still asks these itself: foe-bow-room.js)
  const surface=level.surface,rayHit=level.rayHit,may=level.mayEdge;
  level.surface=(q,n)=>{const w=whose(q);return w?{kind:w.what==='iron'?'bronze':'wood',tile:-1,lean:n.y<-.3}:surface(q,n);};
  // (Held from below: its way out is level, to the side where one is: veteran-bolts.js, under.)
  level.rayHit=(ray,out={})=>{rayHit(ray,out);if(!(out.dist<3)||out.ny>-.5)return out;const a=ray.origin,d=ray.direction,t=out.dist,w=whose({x:a.x+d.x*t,y:a.y+d.y*t,z:a.z+d.z*t});if(!w||w.what!=='wood')return out;const l=hypot(d.x,d.z);if(l<.05)return out;out.nx=-d.x/l;out.ny=0;out.nz=-d.z/l;return out;};
  level.mayEdge=(x,y,z)=>{if(may&&!may(x,y,z))return false;const w=whose({x,y:y-.05,z},.2);if(!w)return true;if(w.what==='iron')return false;const P=at({x,y,z});if(w.arrow){const a=w.arrow,d=plus(P,a.at,-1),l=dot(d,a.z);return abs(dot(d,a.x))<.12&&l>.35&&l<R.OUT-.3;}
    // (Onto the boards, not onto the end of a beam or a post.)
    const q=w.b.own(P),D=R.DECK;return q[0]>D.x0+.15&&q[0]<D.x1-.15&&q[2]>D.z0+.1&&q[2]<D.z1-.15&&abs(q[1]-D.top(q[2]))<.12;};
  // ---------- his moves ----------
  // Wood holds a firm pick fast, whatever he does (veteran-bolts.js: holds). level.moves is made by the play below: it is caught as it is set.
  const STILL=[0,0,0],inWood=()=>{if(!room)return false;for(const h of room.climb.state.hands)if(h.st==='stuck'&&h.deep){if(h.asked!==h.at){h.asked=h.at;const w=whose(h.at,.2);h.bow=!!w&&w.what==='wood';}if(h.bow)return true;}return false;},held=()=>{const s=room&&room.climb.state;return !!s&&s.mode==='hang'&&!s.footed&&inWood();};
  let moves=level.moves;Object.defineProperty(level,'moves',{configurable:true,enumerable:true,get:()=>moves,set(m){moves=m;if(!m||m.bow)return;m.bow=true;for(const [k,none] of [['drag',STILL],['blow',STILL],['heave',0]]){const f=m[k];if(typeof f==='function')m[k]=(...a)=>held()?none:f(...a);}}});

  // ---------- what it sees, where it aims ----------
  // rocks: metres to the bare rock of him (without these here).
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine);if(!q)return 8;const d=near.own(q,x,y,z);return was&&was.part===mine?min(d,was.F(x,y,z,d)):d;}:level.stone);
  const G=[0,0,0],grad=(P,e=.12,f=rocks)=>{const [x,y,z]=P;G[0]=f(x+e,y,z)-f(x-e,y,z);G[1]=f(x,y+e,z)-f(x,y-e,z);G[2]=f(x,y,z+e)-f(x,y,z-e);return unit(G);};
  const march=(a,d,most,firm)=>{for(let t=0;t<most;){const x=a[0]+d[0]*t,y=a[1]+d[1]*t,z=a[2]+d[2]*t,e=irons(x,y,z,rocks(x,y,z),firm);if(e<.02)return t;t+=max(.05,e*.85);}return Infinity;};
  const sees=(b,from,to)=>{const A=b.world(from),B=b.world(to),d=plus(B,A,-1),l=hypot(...d);return march(A,d.map(v=>v/l),l-.6,true)===Infinity;};/* (through a loose one it sees you) */
  // The rock right behind you; none so near: you yourself.
  const goal=(b,you)=>{let P=b.world(you);const d=rocks(...P);if(d>1.05)return you;let q=P;for(let k=0;k<4;k++){const e=rocks(...q);if(abs(e)<.01)break;q=plus(q,grad(q),-e);}const n=grad(q),o=b.own(q);return abs(n[1])<.75&&hypot(q[0]-P[0],q[1]-P[1],q[2]-P[2])<1.3&&sees(b,R.muzzle(R.look(o)),o)?o:you;};/* (a bump before that place: at you yourself, then) */
  function land(b,from,dir){const A=b.world(from),d=b.away(dir),t=march(A,d,70);if(t===Infinity)return {to:b.own(plus(A,d,70)),in:'',n:[0,0,1]};const P=plus(A,d,t),c=irons(...P,.12)<.12?last:null;if(c)return {to:b.own(P),in:'iron',stop:true,n:b.into([-d[0],0,-d[2]])};const n=grad(P,.3),s=surface(here(P),{x:n[0],y:n[1],z:n[2]});return {to:b.own(P),in:s.kind==='bronze'?'iron':s.kind==='wood'?'wood':'rock',n:b.into(n),tight:irons(...plus(P,n),R.TIGHT)<R.TIGHT};}

  // ---------- each step ----------
  const M=()=>body?body.jolts.M:room.giant?room.giant.M:room.course?room.course.M:null;
  // s until he moves; Infinity: he stands and goes on standing.
  function calm(tell){if(o.calm)return o.calm();if(tell)return tell.on?0:max(0,-tell.t);if(body)return body.S.walk.rate>0&&!body.S.calm?body.jolts.until():Infinity;const C=room.course;return C?C.due??0:Infinity;}
  const others=()=>(level.busy||[]).some(f=>f!==busy&&f())||(level.perils||[]).some(q=>q.who!=='bow'&&q.on())/* ALL: the one list of dangers: listener, beetle, mine, vines */||!!(room.cover&&room.cover.onYou&&room.cover.onYou())||!!(room.herds&&room.herds.some(H=>H.pack.list.some(c=>c.st==='crouch'||c.st==='leap'))),busy=()=>all.some(b=>b.S.st==='sign');(level.busy=level.busy||[]).push(busy);(level.perils=level.perils||[]).push({who:'bow',on:busy});
  function you(dt){
    const s=room.climb.state,m=s.mode,hangs=m==='hang'||room.climb.active&&s.footed,stands=p.ground&&m==='free',swings=!!(room.sticks&&room.sticks.swinging),glides=!!(room.chute&&room.chute.open);
    if(!hangs&&!stands){if(p.vy<-6||m==='save'||m==='scrape')S.fell=true;S.holds=0;}else S.holds+=dt;
    if(S.fell){S.rest=R.CALM;if(hangs||stands)S.fell=false;}else S.rest=max(0,S.rest-dt);
    const q=at({x:p.x,y:p.y+(p.crouch?.6:1.05),z:p.z});return {P:q,air:!hangs&&!stands,on:(hangs||stands)&&!swings&&!glides};
  }
  const none={};let puts=null,then=null;
  function step(dt){
    S.shake*=Math.exp(-dt*5);S.rings=max(0,S.rings-dt);S.done=max(0,S.done-dt);if(!on())return;solid();
    if(body&&(near.S.puts||0)!==puts){puts=near.S.puts||0;S.rest=R.CALM;S.holds=0;for(const c of covers)c.hits=0,c.off=false;}
    const y=you(dt),m=M(),tell=m?m.tell():null,pull=m?m.S.drag:STILL,c=calm(tell),other=others();
    // (A loose one that was shot away hangs there again: where it is played over and over, some time later, nobody near.)
    for(const c of covers){c.t+=dt;if(c.hits&&o.again&&c.t>(c.off?o.again:40)&&hypot(...plus(y.P,c.m,-1))>6)c.hits=0,c.off=false,c.t=9;}
    for(const b of all){
      const q=b.own(y.P),e=b.e=b.e||{sees:(a,c)=>sees(b,a,c),goal:a=>goal(b,a),land:(a,d)=>land(b,a,d),used:a=>used(b.wood.find(w=>w.of===a))};
      e.at=q;e.air=y.air;e.you=y.on?q:null;e.holds=S.holds;e.calm=c;e.move=tell&&tell.on?tell.q:null;e.pull=b.into(pull);e.rest=S.rest;e.busy=other||all.some(a=>a!==b&&a.S.st==='sign');R.step(b.S,dt,e);
      // An arrow is solid once it lies still, and nobody is where it lies.
      for(const a of b.S.stuck){if(a.solid||a.t<R.SWINGS)continue;const w={of:a,b,at:b.world(a.at),x:b.away(a.x),y:b.away(a.y),z:b.away(a.z)};let d=9;const P=at(p);for(let h=.1;h<=1.8;h+=.17)d=min(d,R.shaft(w,P[0],P[1]+h,P[2]));if(d>.40){a.solid=true;b.wood.push(w);}}
      for(const v of b.S.events.splice(0))tells(b,v);
      if(o.again&&b.S.st==='cut'&&b.S.t>o.again&&hypot(q[0],q[1]-1,q[2]-3)>9){R.again(b.S,false);say('notch',.6,b.world(R.PIVOT));}
    }
  }
  // Is somebody on that arrow, or holds on to it, or is just being lifted onto it?
  function used(w){if(!w)return false;const s=room.climb.state,l=s.hands.filter(h=>h.st==='stuck').map(h=>at(h.at));if(p.ground)l.push(at({x:p.x,y:p.y-.05,z:p.z}));if(s.mantle)l.push(at({x:s.mantle.x,y:s.mantle.y-.05,z:s.mantle.z}));return l.some(P=>R.shaft(w,...P)<.25);}
  // (The climbing room's chips and dust: a room built on it may have an fx of its own.)
  const chipsOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  function bits(P,n,k,o){const f=S.fx;if(!f)return;const q=here(P);f.chips(q,n,k,o);f.dust(q,n,Math.ceil(k/3),{size:.16,life:1.5});}
  const WOOD=()=>random()<.5?[.46,.40,.31]:[.30,.26,.20];
  const RUST=()=>random()<.6?[.38,.19,.09]:[.24,.13,.08];
  function tells(b,v){
    const P=v.at?b.world(v.at):b.world(R.PIVOT),D=v.dir?b.away(v.dir):[0,0,0],n={x:-D[0],y:0,z:-D[2]};
    if(v.type==='notch')say('notch',.55+.15*v.n,b.world(R.WHEEL),{pitch:.92+.07*v.n});
    else if(v.type==='sign'){say('sign',1,P);S.told++;}
    else if(v.type==='fix')say('fix',1,P);
    else if(v.type==='shot'){say('shot',1,P);S.shake=max(S.shake,.35);}
    else if(v.type==='hit'){S.hit++;knock(b,D);say('hit',1);S.shake=1.4;}
    else if(v.type==='land'){if(v.in==='iron'){say('iron',1,P);if(sparks)sparks(here(P));const c=irons(...P,.4)<.4?last:null;if(c){c.t=0;if(c.loose){if(R.batter(c)){say('falls',.8,null,{wait:1.2});say('crack',1,P);}bits(P,n,12,{size:.05,life:1.1,speed:2,tint:[.30,.17,.09]});}}}else if(v.in){say('land',1,P);bits(P,n,v.in==='rock'?44:0,{size:.075,life:1.5,speed:3.4});if(v.in==='rock'&&S.fx)S.fx.chips(here(P),n,16,{size:.14,life:1.8,speed:4.6,up:1.4});for(let i=0;i<3;i++)bits(P,n,7,{size:.022+.012*i,life:1.2,speed:3.6,tint:WOOD()});}S.shake=max(S.shake,1.25/(1+hypot(here(P).x-p.x,here(P).y-p.y,here(P).z-p.z)*.25));}
    else if(v.type==='breaks')bits(P,n,14,{size:.04,life:1.2,speed:2.6,tint:WOOD()});
    else if(v.type==='gives'){b.wood=b.wood.filter(w=>w.of!==v.arrow);say('crack',.8,P);bits(P,{x:0,z:0},10,{size:.05,life:1.1,speed:1,tint:WOOD()});}
    else if(v.type==='frays'){say('fray',1,b.world(R.HANG));bits(b.world(plus(R.HANG,[0,-.7,0])),{x:0,z:0},10,{size:.02,life:.9,speed:1.2,tint:[.42,.33,.20]});}
    else if(v.type==='cut'){say('cut',1,b.world(R.HANG));say('crack',1,b.world(R.WHEEL),{wait:.12});say('falls',1,null,{wait:1.5});S.shake=max(S.shake,.7);S.done=6;bits(b.world(plus(R.HANG,[0,-.7,0])),{x:0,z:0},22,{size:.025,life:1,speed:1.8,tint:[.42,.33,.20]});}
    // (It tips over, and strikes its ring: with the sounds it has, lower: iron, old wood.)
    else if(v.type==='tips'){const k=v.n>1?1:.5,l=hypot(here(P).x-p.x,here(P).y-p.y,here(P).z-p.z);say('iron',.45+.5*k,P,{pitch:v.n>1?.52:.66});say('crack',.5+.4*k,P,{pitch:.7});if(v.n>1)say('land',.8,P,{pitch:.74});S.shake=max(S.shake,1.5*k/(1+l*.12));bits(P,{x:b.Z[0],z:b.Z[2]},v.n>1?30:14,{size:.05,life:1.4,speed:1.9,tint:RUST()});bits(P,{x:b.Z[0],z:b.Z[2]},6*v.n,{size:.06,life:1.3,speed:1.5,tint:WOOD()});}
    else if(v.type==='sheds'&&S.fx){const q=here([P[0]+(random()-.5)*.6,P[1],P[2]+(random()-.5)*.6]);S.fx.chips(q,{x:0,z:0},3,{size:.034,life:1.5,speed:.4,tint:RUST()});S.fx.dust(q,{x:0,z:0},2,{size:.17,life:1.7,speed:.35,tint:[.44,.33,.22]});}
    if(b.look)b.look.tell(v);
  }
  // Knocked off the wall: along the arrow's way, a little out and up; he can catch it again.
  function knock(b,D){
    const g=grad(at({x:p.x,y:p.y+1,z:p.z}),.3),l=hypot(g[0],g[2])||1,n=[g[0]/l,g[2]/l],k=min(0,D[0]*n[0]+D[2]*n[1]),x=(D[0]-n[0]*k)*R.KNOCK+n[0]*R.OFF,z=(D[2]-n[1]*k)*R.KNOCK+n[1]*R.OFF;
    if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');
    if(room.climb.active)room.climb.fling({x,y:R.LIFT,z});else Object.assign(p,{vx:x,vy:R.LIFT,vz:z,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});
    for(const h of room.climb.state.hands)h.cool=0;S.fell=true;S.rest=R.CALM;
  }
  let sparks=null,scales=null;
  // ---------- the pick: at the rope; bullets: they ring off ----------
  let other=null,shows=null;
  function rayHits(a,d){
    let best=null;if(!on())return null;const A=at({x:a[0],y:a[1],z:a[2]});
    for(const b of all){
      const oA=b.own(A),oD=b.into(d),h=R.struck(b.S,oA,oD);let hit=h?{dist:max(0,h.t-.06),what:h.what,rope:false}:null;
      if(b.S.st!=='cut'){const [c,e]=R.rope(b.S);let t=R.meets(oA,oD,c,e,.24);if(t>2.1)t=R.meets(oA,oD,c,e,.10);if(t<(hit?hit.dist+(t<2.1?.5:0)/* (it runs close by the wheel: in reach of the pick that is not in the way) */:Infinity))hit={dist:t,what:'rope',rope:true};}
      if(hit&&hit.dist<(best?best.dist:Infinity))best={...hit,foe:b,shut:true,bow:true,at:[0,1,2].map(i=>A[i]+d[i]*hit.dist)};
    }
    return best;
  }
  // -> true: it is beaten.
  function strikes(h,how){
    const q=here(h.at),n={x:0,z:0};
    if(how==='pick'){if(h.rope)return R.cut(h.foe.S);if(h.what==='iron'){if(typeof audio!=='undefined'&&audio.climbBounce)audio.climbBounce();if(shows)shows.few(q);}else{say('crack',.5,h.at);if(S.fx)S.fx.chips(q,n,10,{size:.03,speed:1.6,tint:WOOD()});}return false;}
    // A bullet: sparks, a short ring, no mark on the crosshair: it did nothing. And what does is said.
    S.rung++;S.rings=5;if(shows)shows.none();say('ping',1,h.at,{v:max(.5,heard(1,h.at).v)});/* (from afar as well) */if(h.rope&&S.fx)S.fx.chips(q,n,8,{size:.02,speed:1.2,tint:[.42,.33,.20]});if(h.foe.look)h.foe.look.tell({type:'rings',at:h.foe.own(h.at)});return false;
  }
  // ---------- the play ----------
  const demo=level.demo;level.demo=(scene,q,fight)=>{
    room=demo(scene,q,fight);p=q;body=level.body||null;const base=room;
    if(typeof bowSound!=='undefined'&&typeof audio!=='undefined')bowSound.ready();// (all its sounds are worked out now, not as the first one is needed: about .15 s)
    if(body){near=body.near;mine=body.part((all[0]||covers[0]).part);was=near.S.more||null;near.S.more={part:mine,next:was&&was.part===mine?was.next:was/* STICKS: and all the others in the list: near.js */,F:(x,y,z,most=1e9)=>{const d=was&&was.part===mine?min(most,was.F(x,y,z,most)):most;return min(d,F(x,y,z,d));}};}
    const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark?q=>{for(let i=0;i<3;i++)fight.spark(v3.set(q.x,q.y,q.z),'rock',16);}:null;shows={few:q=>sparks&&fight.spark(v3.set(q.x,q.y,q.z),'rock',12),none:()=>{if(fight&&fight.state)fight.state.hit=0;}};
    if(typeof bowLook!=='undefined'&&(level.world||level.outside)){for(const b of all)b.look=bowLook(scene,level,b);if(covers.length)scales=bowScales(scene,level,covers);}
    const fx=S.fx=chipsOf(base);if(fx){const {chips,dust,mark,scratch}=fx,wood=(q,e=.25)=>{const w=q&&q.x!==undefined&&whose(q,e);return !!w&&w.what==='wood';};
      fx.chips=(q,n,c,o)=>o&&o.tint||!wood(q)?chips(q,n,c,o):chips(q,n,c,{size:.03,...o,tint:WOOD()});fx.dust=(q,n,c,o)=>wood(q)?undefined:dust(q,n,c,o);fx.mark=(e,d)=>{if(d&&d.at&&wood(d.at))return;return mark(e,d);};fx.scratch=(i,a,b,n)=>{if(!wood(b))scratch(i,a,b,n);};}
    other=level.foes;level.foes={rayHit(a,d){const x=other?other.rayHit(a,d):null,y=rayHits(a,d);return y&&(!x||y.dist<x.dist)?y:x;},shoot:(h,how)=>h.bow?strikes(h,how):other.shoot(h,how)};
    // (Four lines: the first times it aims at you; as long as you stand at the rope; as you have shot at it; as its rope is cut.)
    const own=level.hints.length-5,part=level.part;level.hints.splice(own,0,'It aims at you: move away from there, or get behind iron','Cut the rope of the weight: strike it, quick clicks','Bullets do nothing to it. Go past it, or climb up and cut the rope of its weight','Its rope is cut: it shoots no more');
    const aims=()=>S.told<3&&on()&&all.some(b=>b.S.st==='sign'),atRope=()=>on()&&all.some(b=>{if(b.S.st==='cut')return false;const q=b.own(at({x:p.x,y:p.y+1,z:p.z}));return hypot(q[0]-R.HANG[0],q[1]-.8,q[2]-R.HANG[2])<3.2;});level.part=a=>atRope()?own+1:S.done>0&&!aims()?own+3:S.rings>0&&!all.some(b=>b.S.st==='sign')?own+2:aims()?own:part(a);
    const urgent=level.urgent;level.urgent=()=>!!(urgent&&urgent())||atRope()||aims()||S.done>0;
    // (As long as that line stands there the sign "Space" of an edge near by is hidden: it lay over the line's first words. The edge still glows.)
    let hides=false;const page=typeof document!=='undefined'&&document.head&&document.body?document.body:null;if(page){const css=document.createElement('style');css.textContent='body.bowAims #ledgeMark{visibility:hidden}';document.head.appendChild(css);}
    const clears=()=>{const a=aims();if(page&&a!==hides)page.classList.toggle('bowAims',hides=a);};
    let clock=0,last=typeof performance!=='undefined'?performance.now():0;
    return Object.assign(Object.create(base),{bow:level.bow,update(dt){base.update(dt);step(dt);},
      key(code){if(code==='Minus'){S.done=0;for(const b of all){R.again(b.S);b.wood=[];}for(const c of covers)c.hits=0,c.off=false;}return base.key(code);},
      view(camera){base.view(camera);clears();const now=performance.now(),dt=min(.1,max(0,now-last)/1000);last=now;clock+=dt;if(S.shake>.01){const k=S.shake,t=clock*47;camera.position.x+=sin(t)*k*.02;camera.position.y+=sin(t*1.31+1)*k*.026;camera.rotation.z+=sin(t*.9)*k*.010;}
        if(scales)scales.view(dt,body?near.parts.get(mine):null,body?on()||body.S.here>=0:true);for(const b of all)if(b.look)b.look.view(camera,dt,body?near.parts.get(mine):null,body?on()||body.S.here>=0:true);}});
  };
  // ---------- for whoever builds a level ----------
  // Is there a place on its way where it sees you and no cover is near enough? way: [[x,y,z] ..]: where the middle of a climber goes (his part's metres), every STEP m looked at. sees(P): one of them sees you there (whether a loose cover is before you or not: loose).
  // -> {length, seen (m), stretches: [{from, to: m along the way, long, worst: m to the nearest cover, at: there, loose: only a loose one, near: 'climb' (CLIMB m or less), 'far' or 'none'}], bare: those of them where it is farther than OPEN}. (By the true rock, metre by metre: some tenths of a second. Quick, and before anything is built: bowCovers, foe-bow-covers.js.)
  const seenAt=(P,firm=true)=>(solid(),all).some(b=>{const y=b.own(P),q=R.look(y);if(!R.reaches(q))return false;const A=b.world(R.muzzle(q)),d=plus(P,A,-1),l=hypot(...d);return march(A,d.map(v=>v/l),l-.6,firm)===Infinity;});
  function check(way,{STEP=.4}={}){
    solid();const both=(x,y,z)=>irons(x,y,z,rocks(x,y,z)),P=[];let run=0;for(let i=1;i<way.length;i++){const a=way[i-1],d=plus(way[i],a,-1),l=hypot(...d);for(let t=0;t<l;t+=STEP)P.push({s:run+t,p:hug(plus(a,d,t/l))});run+=l;}
    // So far off the rock as one hangs there.
    function hug(q){for(let k=0;k<14;k++){const e=rocks(...q);if(abs(e-.72)<.04)break;q=plus(q,grad(q,.3),(.72-e)*.8);}return q;}
    // m to the nearest place it does not see, nothing in between; firm: a loose cover does not count.
    function nearest(q,firm){let best=1e9;const n=grad(q,.3),l=hypot(n[0],n[2])||1,A=[n[2]/l,0,-n[0]/l];for(let r=.4;r<=5&&best>r;r+=.4)for(let a=0;a<6.28;a+=.4/r){const h=hug(plus(plus(q,A,cos(a)*r),[0,1,0],sin(a)*r)),d=plus(h,q,-1),m=hypot(...d);if(m>=best||m<.1||both(...h)<.34||both(h[0],h[1]-.7,h[2])<.2||seenAt(h,firm))continue;let clear=true;for(let t=.2;t<m;t+=.2)if(irons(...plus(q,d,t/m))<.25||rocks(...plus(q,d,t/m))<.15){clear=false;break;}if(clear)best=m;}return best;}
    const out={length:run,seen:0,stretches:[],bare:[]};let w=null;for(const {s,p} of P){if(!seenAt(p)){w=null;continue;}out.seen+=STEP;const d=nearest(p,false),f=d>R.OPEN?d:nearest(p,true);if(!w)out.stretches.push(w={from:s,to:s,long:STEP,worst:0,at:p,loose:false});w.to=s;w.long=s-w.from+STEP;if(d>w.worst){w.worst=d;w.at=p.map(v=>+v.toFixed(1));}if(f>R.OPEN&&d<=R.OPEN)w.loose=true;}
    for(const q of out.stretches){q.near=q.worst<=R.CLIMB?'climb':q.worst<=R.OPEN?'far':'none';if(q.near==='none')out.bare.push(q);}return out;
  }
  return level.bow={covers,irons,check,seenAt,all,S,F,whose,step,held,rayHits,get stands(){return !!p&&p.ground&&!!whose({x:p.x,y:p.y-.05,z:p.z},.22);}};
}
if(typeof module!=='undefined')module.exports={bowRules,bow};
