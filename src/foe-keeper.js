'use strict';
// THE LEDGE KEEPER, the guardian (?level=ledge; &ledge=1 on ?level=veteran): one of the giant's own watchmen, worn stone and iron, three metres tall. The war is long over; he still guards his ledge. He stands in a niche of the rock behind it, and his great stone shield closes the niche: it looks like a part of the wall.
// Whoever looks well finds it: a seam round a slab, a worn sign on it, rust. As one comes near it grinds, dust runs. Then a sign (the shield breaks loose, light in the seam), and he bursts out behind it and rams you: far. He comes straight: to where you stand, or to where you run; so at the sign: change what you do, and get out of his way.
// Then he comes at you, slowly, without a stop, his shield always towards you: he turns slowly, who is quick gets behind him. Is he at arm's length, his free hand comes out from behind the shield (that is the sign: jump away): he grabs you and throws you off the ledge. Distance is your life.
// THE SHIELD (the owner's drawing: docs/concepts/ledge-keeper/drawing-shield.jpg) stops every bullet, but it hangs on his arm like a door: each one swings it a step round, back past him; after some (three) it stands edge-on beside him, and one sees HIM; then a bullet knocks him back, the way it goes; into his back even farther. Then he brings his shield before him again, and comes on; also if nobody hits it for a while. At the edge he staggers: one more, and he falls. In the wall everything rings off. Are you gone, he goes back into it.
// ledgeKeeper(level, list, o): hangs any number of him into a level, beside whatever stands there (as ironTick, foe-tick.js): call it once, after giantFoes, giantBolts, tornArmour. How he looks: foe-keeper-form.js, foe-keeper-moves.js, foe-keeper-look.js; sounds: foe-keeper-sound.js; his room: foe-keeper-room.js.
//   list: {u, v} in the wall's own numbers (journey-rock.js): v: as high as the floor of his ledge, wall: its id if not the first one; or {x, y, z, n: [x, z]}: a place at the foot of the rock behind his ledge, and the way out of it (a level that stands still). Any level ledge, 3 to 6 m deep, with rock behind it, 3.4 m high. His own numbers: keeperRules.OWN.
// The long way up never needs a shot (the owner): so he belongs on the quick way or before a prize, never on the only way.
// keeperRules: how he hides, bursts out, is pushed, goes back, falls (pure, Node-tested: foe-keeper-tests.js). His own metres: x along the rock to the right, z out of it, y up from his floor.
const keeperRules=(()=>{
  const {sin,cos,abs,min,max,hypot,atan2,PI,sqrt}=Math,mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,t)=>{const k=min(1,max(0,(t-a)/(b-a)));return k*k*(3-2*k);},wrap=a=>a-2*PI*Math.round(a/(2*PI)),clamp=(v,a,b)=>max(a,min(b,v));
  // SIZE: so many times as large as his form is told (foe-keeper-form.js: two metres).
  const SIZE=1.5;
  // ---------- how hard he is ----------
  // FAR: what the owner tunes by itself; it does not hang on `hard`: three distances in metres, and hits: so many bullets until his shield is open. [least, most, first, steps]: push: so far he pushes you on flat rock; step: so far one bullet pushes him (never his shield); back: so much farther, if it goes into his back.
  // (step is the one that goes with hard as long as nobody has said it: STEP3 up to 3, as it was first, then up to the owner's own 2.1 at 10.)
  const STEP3=.9,FAR={push:[.5,20,7.5,.5],step:[.05,4,2.1,.05],back:[0,4,.55,.05],hits:[1,6,3,1]};
  // His entry in a list: [least, most, first]: wide, deep: how much of the ledge he guards (m along it, m out of the rock); near: so near you may come before he breaks out (m); hard: how hard he is (who was placed before there was this number: 3); then what the owner tunes by itself (FAR); moves: 1: he knows more (MORE).
  const OWN={hard:[0,10,3],push:FAR.push.slice(0,3),step:[FAR.step[0],FAR.step[1],STEP3],back:FAR.back.slice(0,3),hits:FAR.hits.slice(0,3),moves:[0,1,0],wide:[2.4,16,8],deep:[2.4,9,4.8],near:[2,14,4.6]},SAYS=[...Object.keys(FAR),'moves'];
  const said=(q,k)=>!!q&&q[k]!==undefined&&q[k]!==null&&Number.isFinite(+q[k]),own=q=>{const o={};for(const k in OWN){const [a,b,c]=OWN[k],v=+q[k];o[k]=q[k]===undefined||q[k]===null||!Number.isFinite(v)?c:clamp(v,a,b);}return o;};
  // hard: 0 to 10. Each number at 0, at 3, at 10 (in between in a straight line), then the least and the most it may be, its steps.
  // pace: m/s he comes at you (you walk 4.65); sign: s you see and hear him break loose; grab: s his hand is out before it closes; hold: s without a hit, and his shield comes back by itself; open: s one sees him, once it is aside; up: s after he was knocked back until he brings it back; again: s in the wall before he may come again; edge: s he staggers at the edge.
  const TUNE={pace:[.8,1.1,4.6,.2,8,.1],sign:[1.2,.85,.45,.25,2,.05],grab:[1.25,1.0,.50,.2,2,.05],hold:[4.0,3.2,2.6,.3,6,.1],open:[5.0,3.8,2.8,.3,6,.1],up:[2.2,1.8,1.5,.1,4,.05],again:[5,3.2,1.2,.2,10,.1],edge:[3.0,1.9,.75,.3,4,.05]};
  // (Goes with it, without a bar. lead: does he come to where you stand (0) or to where you will be if you go on like that (1); lurk: up to so many s he lets you wait; still: s out of breath after his attack; spin: how fast he turns to you (rad/s); whirl: and after a hit into his back or side; rim: so far before a drop his attack ends; wary: so much farther from a drop than he must he keeps, as he comes: his hand reaches you there all the same. HARDER ONLY ABOVE 3: rush: shut again, he comes so much faster for RUSH s; aside: shot open, he steps out of the line to the drop, so fast (m/s); charge: over .5 he rams again out there, when you stand still or load for STILL s, AGAIN s after the last time; bash: over .5 his shield strikes whoever stands close before it as it swings shut; arm: so much farther his hand reaches.)
  const ALONG={lead:[0,.4,1],lurk:[.2,.5,1],still:[1.1,.9,.45],spin:[.8,1.0,1.35],whirl:[1.8,2.4,5],rim:[1.75,1.75,1.75],wary:[0,0,0],rush:[0,0,0],aside:[0,0,0],charge:[0,0,0],bash:[0,0,0],arm:[0,0,0]};
  // (MORE: what rim to arm are at 10 with `moves`, the tick "Harder moves". Off at first: the owner has tuned him without it.)
  const MORE={rim:2.5,wary:.9,rush:.9,aside:.75,charge:1,bash:1,arm:.15};
  const along=(l,h,bend=1)=>h<=3?mix(l[0],l[1],h/3):mix(l[1],l[2],((h-3)/7)**bend);/* (pace: slowly at first: at 7 about half as fast as at 10) */
  // -> all his numbers; mine: those the owner has set himself.
  function numbers(hard=10,mine={}){const h=clamp(+hard||0,0,10),n={hard:h},set=(k,v,a,b)=>{const m=mine&&mine[k];n[k]=clamp(m!==null&&m!==undefined&&m!==''&&Number.isFinite(+m)?+m:v,a,b);};n.moves=mine&&+mine.moves>0?1:0;for(const k in ALONG)n[k]=along(n.moves&&k in MORE?[ALONG[k][0],ALONG[k][1],MORE[k]]:ALONG[k],h);for(const k in TUNE)set(k,along(TUNE[k],h,k==='pace'?1.8:undefined),TUNE[k][3],TUNE[k][4]);for(const k in FAR)set(k,k==='step'?along([STEP3,STEP3,FAR.step[2]],h):FAR[k][2],FAR[k][0],FAR[k][1]);return n;}
  // TALL, BODY: how high, how thick he is; HEEL: his heels stand so far behind his middle: no floor there, and he staggers; HALF: half as wide as his feet stand; LEN, ASIDE, SWING, PAUSE: a step ahead, a step sideways (m), how long one takes, how long he stands between two (s); PACE: how much quicker than that he goes home; STRIDE: m/s he makes of such steps (measured).
  const TALL=2.05*SIZE,BODY=.46*SIZE,HEEL=.27*SIZE,HALF=.21*SIZE,LEN=.52*SIZE,ASIDE=.36*SIZE,SWING=.46,PAUSE=.06,PACE=.9,STRIDE=1.43;
  // SLIDE: s a push takes, and so much more for each metre; CATCH: s until he stands again after he staggered.
  const SLIDE=[.22,.09],CATCH=.8;
  // HIS SHIELD (m): half as wide, as high, half as thick, so far before his middle; from WAIST down it runs to a point. outline: (x, y) on it: metres to its rim, < 0: on it.
  const WIDTH=.95,HIGH=3.24,THICK=.13,GAP=.80,WAIST=1.95;
  const wide_=y=>y>=WAIST?WIDTH:y<=0?0:WIDTH*(1-(1-y/WAIST)**1.9),outline=(x,y)=>{x=abs(x);const s=y<WAIST?1/hypot(1,WIDTH*1.9/WAIST*max(0,1-y/WAIST)**.9):1;return max((x-wide_(y))*s,y-HIGH+.20*abs(sin(PI*min(x,WIDTH)/WIDTH))+.05*max(0,1-x*4),-y);};
  // Where it is: f: 0 before him, 1 open: a quarter turn about the upright, round his arm and back past him, so that it stands edge-on beside him. -> {c: the middle of its foot (his metres), n: the way its face looks, x, y: along it}
  function shield(S,f=S.sh){const a=S.a-1.62*f,k=f>0?f*f:0,n=[sin(a),0,cos(a)],r=GAP+.06*k-.15*(S.jolt||0),b=-.30*k;return {c:[S.x+n[0]*r+sin(S.a)*b,S.y+.03,S.z+n[2]*r+cos(S.a)*b],n,x:[cos(a),0,-sin(a)],y:[0,1,0]};}
  // How far along a line from o the way d it is met (m), or null. (From behind too: stone is stone.)
  function plate(S,o,d){const q=shield(S),v=d[0]*q.n[0]+d[2]*q.n[2];if(abs(v)<1e-4)return null;const r=[o[0]-q.c[0],o[1]-q.c[1],o[2]-q.c[2]],s=r[0]*q.n[0]+r[2]*q.n[2],t=((v<0?THICK:-THICK)-s)/v;if(t<0)return null;return outline((r[0]+d[0]*t)*q.x[0]+(r[2]+d[2]*t)*q.x[2],r[1]+d[1]*t)>0?null:t;}
  // HIS ATTACK. LOCK: so much of the sign is over when he has chosen where to come (then his stones lean there); REACH: you are met so far before his middle (m: his shield, and you); WIDE: so far beside his way it still meets you (half his shield, and you); SHORT: he stops so far before the place he aims at; GO: s he needs, and so much more for each metre; BACK: seen from behind within this (cosine) a shot goes into his back; CALM: s of peace after a fall; UP: s he needs to swing his shield shut again; ARM: so near (m, his middle to yours) his hand comes out, before him (FRONT: cosine); GRIP: and so near it gets you; HOLDS: s he has you, MISSED: s he needs when he has not; GONE: s without you, and he goes home; ENTER: s he needs to get into it; HUM: s between two times one hears him; LONGEST: s he falls where there is no ground.
  const LOCK=.3,REACH=GAP+THICK+.34,WIDE=WIDTH+.30,SHORT=.9,GO=[.19,.035],BACK=.35,CALM=1.6,UP=.45,ARM=1.85,GRIP=1.95,FRONT=.35,HOLDS=.26,MISSED=.65,GONE=2.2,ENTER=.75,HUM=1.1,LONGEST=5,OUTSIDE=.75,WIDEST=45,AHEAD=.55,PATIENT=2.5,PASSING=.6,DRIVES=.66,BLOW=.60,RUSH=1.8,STILL=.55,AGAIN=3.4,CLOSE=1.95;
  // HOW YOU FLY. so far (m) on flat rock: a little up, then you slide on: game.js: in the air nothing brakes you, on the ground 30 m/s2 above 8.6 m/s, 12 below. -> [m/s, m/s up]
  const G=20.5,RUN=8.6,slid=v=>v>RUN?(v*v-RUN*RUN)/60+RUN*RUN/24:v*v/24;
  function launch(far){const up=min(3.9,1.0+.4*far);let a=0,b=60;for(let i=0;i<40;i++){const v=(a+b)/2;if(v*2*up/G+slid(v)<far)a=v;else b=v;}return [(a+b)/2,up];}
  // floor(x, z): how high the floor is there, null: none (the drop), Infinity: rock in the way, undefined: not known yet. face(x, y): how far out the skin of the rock is there behind his ledge (z), undefined: not known.
  function make(q,floor,face=floor.face){
    const o=own(q),mine={...q.mine};for(const k of SAYS)if(mine[k]===undefined&&said(q,k))mine[k]=o[k];
    const n=numbers(o.hard,mine),S={q,o,n,floor,face:face||(()=>0),luck:20270101+Math.round(abs((q.x||q.u||0)*977+(q.y||q.v||0)*131)),x:0,z:0,y:0,a:0,va:0,vx:0,vz:0,st:'hides',t:0,feet:[],swing:null,wait:0,stir:0,hum:0,cool:0,until:0,u:[0,1],aim:null,out:[0,1],d:[0,1],lip:false,leans:0,rammed:0,idles:0,rushes:0,asides:null,bashed:false,sh:0,shv:0,jolt:0,found:false,dents:0,idle:0,alone:0,hurt:0,struck:false,bare:false,struck_:false,turned:0,signs:n.sign,T:.3,L:0,
      pushes:0,hits:0,edges:0,shoves:0,grabs:0,throws:0,backs:0,rings:0,torn:0,bursts:0,walks:0,events:[],clock:0,gone:false,look:[0,0,0],v:[0,0]};
    // (Where he stands in the rock: behind its skin, as it is at his chest; and where he comes out: the first place with room for him.)
    // (His shield closes the niche: its face lies on the skin of the rock, where that stands out most, but for a bump or two.)
    const f=[];for(const x of [-.8,-.4,0,.4,.8])for(const y of [.4,1,1.6,2.2,2.8]){const v=S.face(x,y);if(Number.isFinite(v))f.push(v);}f.sort((a,b)=>a-b);const skin=f.length?f[Math.floor(f.length*.62)]:0,most=f.length?f[Math.floor(f.length*.93)]:0;let z=.6;while(z<o.deep-.6&&!good(S,0,z))z+=.1;
    S.skin=skin;S.home=[0,most-GAP-THICK+.05,0];S.door=[0,z];S.y=has(floor(0,z))?floor(0,z):0;S.x=0;S.z=S.home[1];S.lurk=lurks(S);plant(S);return S;
  }
  // (hard, mine: from now on; what is not said stays as his entry has it.)
  const tune=(S,hard,mine={})=>{const m={...mine};for(const k of SAYS)if(m[k]===undefined&&said(S.q,k))m[k]=S.o[k];S.n=numbers(hard,m);},luck=S=>((S.luck=Math.imul(1664525,S.luck)+1013904223|0)>>>0)/4294967296,lurks=S=>.15+luck(S)*S.n.lurk;
  const has=f=>typeof f==='number'&&f<1e3,say=(S,type,e={})=>S.events.push({type,...e}),go=(S,st)=>{S.st=st;S.t=0;},inside=S=>S.st==='hides'||S.st==='enters'||S.st==='sign'&&S.z<S.skin;
  const side=(a,i)=>{const s=i?1:-1;return [cos(a)*HALF*s,-sin(a)*HALF*s];},fwd=a=>[sin(a),cos(a)];
  function plant(S,wide=1){S.feet=[0,1].map(i=>{const [x,z]=side(S.a,i),[fx,fz]=fwd(S.a),k=(i?.09:-.08)*wide;return {x:S.x+x*(.8+.2*wide)+fx*k,z:S.z+z*(.8+.2*wide)+fz*k,a:S.a+(i?.16:-.16),up:0,y:S.y};});S.swing=null;S.wait=.2;S.vx=S.vz=0;}
  // May he walk there? Not onto the brink, nor into the rock, nor away from what he guards.
  function good(S,x,z){const o=S.o;if(abs(x)>o.wide/2||z>o.deep||z<0)return false;if(!has(S.floor(x,z)))return false;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const f=S.floor(x+a*.60,z+b*.60);if(!has(f)||abs(f-S.y)>.5)return false;}return true;}
  // The nearest place to (x, z) he may stand on.
  function nearest(S,x,z){if(good(S,x,z))return [x,z];let b=null,m=1e9;const o=S.o;for(let i=-o.wide/2;i<=o.wide/2+1e-6;i+=.3)for(let j=.3;j<=o.deep+1e-6;j+=.3){const d=hypot(i-x,j-z);if(d<m&&good(S,i,j)){m=d;b=[i,j];}}return b||[S.x,S.z];}
  // Which way the drop is from there: none, if there is none near.
  function drop(S,x,z,r=.8){let a=0,b=0,n=0;for(let i=0;i<20;i++){const t=i*PI/10,f=S.floor(x+sin(t)*r,z+cos(t)*r);if(f===null){a+=sin(t);b+=cos(t);n++;}}const l=hypot(a,b);return n&&l>.2?[a/l,b/l]:null;}
  // How far it is to the edge from (x, z) along d: Infinity: farther than most, -1: rock comes first.
  function brink(S,x,z,d,most=4){for(let r=.12;r<=most+.01;r+=.12){const f=S.floor(x+d[0]*r,z+d[1]*r);if(f===null)return r;if(!has(f)||f>S.y+.6)return -1;}return Infinity;}
  const turned=(d,a)=>[d[0]*cos(a)+d[1]*sin(a),d[1]*cos(a)-d[0]*sin(a)];
  // ---------- your flight ----------
  // Thrown off you fall along the rock, so near that a pick reaches it: over the drop your way out is braked. And what sticks out below you pass clear, or come down on it: nobody falls down through the edge of a ledge.
  // p: the body (x, y, z its feet, vx ..), D: [x, z] the way he threw you, over: no floor of his under you any more, rocks(x, y, z): metres to the rock.
  // LOOK: so far ahead (s); CLEAR: your middle passes the rock at so many metres (you are .3 thick); ASIDE_: no faster aside than this (m/s); HOLD: how hard your way out is braked (1/s).
  const LOOK=[.03,.07,.12,.18,.25,.33,.42],CLEAR=.40,ASIDE_=4,HOLD=13;
  function glide(p,D,over,rocks,dt){
    const v=p.vx*D[0]+p.vz*D[1];if(v>.25&&over){const k=(v-.25)*(1-Math.exp(-dt*HOLD));p.vx-=D[0]*k;p.vz-=D[1]*k;}
    for(const s of LOOK){const x=p.x+p.vx*s,z=p.z+p.vz*s,y=p.y+p.vy*s-10.25*s*s;let least=CLEAR,h=0;for(const a of [.3,.9,1.5]){const d=rocks(x,y+a,z);if(d<least){least=d;h=a;}}
      if(!h)continue;if(least<=0)return;/* (over it: you come down on it) */
      const e=.06,a=rocks(x+e,y+h,z)-rocks(x-e,y+h,z),b=rocks(x,y+h,z+e)-rocks(x,y+h,z-e),c=rocks(x,y+h+e,z)-rocks(x,y+h-e,z),l=hypot(a,b);if(l<1e-4||l<abs(c)*.5)continue;
      const u=a/l,w=b/l,want=min(ASIDE_,(CLEAR-least)/s),have=p.vx*u+p.vz*w,more=min(want-have,90*dt);if(more>0){p.vx+=u*more;p.vz+=w*more;}return;}
  }
  // ---------- a bullet ----------
  // Out of the wall he can be hit: his shield, then himself. bare: his shield is aside: one sees him.
  const out=S=>!inside(S)&&!S.gone&&S.st!=='falls',open=S=>out(S)&&S.bare;
  // Does it go into his back? d: the way the shot goes, flat.
  // How much he staggers, just now: 0..1, for REEL s after he has struck the rock.
  const REEL=.95,reels=S=>{const t=S.slam?S.clock-S.slam.at:REEL;return t<REEL?S.slam.k*ease(0,.14,t)*(1-ease(.45,REEL,t)):0;};
  const behind=(S,d)=>d[0]*sin(S.a)+d[1]*cos(S.a)>BACK*hypot(d[0],d[1]);
  // part: what it met: 'shield' or 'him'. -> what it did: 'rings' (nothing: he is in the wall), 'dent' (his shield goes aside a little), 'torn' (that was the last one: one sees him), 'push', 'back' (into his back: farther), 'edge' (now he stands at it), 'leans' (rock behind him), 'falls', '' (he is gone).
  function hit(S,d,part='him'){
    if(S.st==='falls'||S.gone)return '';const l=hypot(d[0],d[1])||1;d=[d[0]/l,d[1]/l];S.hits++;
    // (In the wall: he is found. His shield is knocked askew, and he breaks out at once: step(). The last hit, that lays him bare, he keeps for outside.)
    if(!out(S)){S.found=true;S.idle=0;S.jolt=1;S.dents=max(S.dents,min(S.n.hits-1,Math.floor(S.dents+.5)+1));say(S,'dent',{d,n:S.dents,of:S.n.hits,inside:true});return 'dent';}
    if(part==='shield'){S.idle=0;S.jolt=1;if(S.bare){/* (aside already: it swings farther, and back) */S.rings++;S.shv+=3.2;say(S,'dent',{d,n:S.n.hits,of:S.n.hits});return 'rings';}
      S.dents=min(S.n.hits,Math.floor(S.dents+.5)+1);if(S.dents<S.n.hits){say(S,'dent',{d,n:S.dents,of:S.n.hits});return 'dent';}
      S.torn++;S.bare=true;S.until=S.clock+S.n.open;if(['stands','comes','reaches','missed','goes','lifts','sign'].includes(S.st)){S.swing=null;S.va=0;plant(S);go(S,'open');}say(S,'torn',{d});return 'torn';}
    if(S.lip&&(S.st==='edge'||S.st==='slides')&&d[0]*S.out[0]+d[1]*S.out[1]>.25){S.d=d;fall(S);return 'falls';}
    const back=behind(S,d),most=S.n.step+(back?S.n.back:0),from=S.st==='slides'?S.to:[S.x,S.z];let x=from[0],z=from[1],lip=false,wall=false,m=0;S.lip=false;
    for(;m<most-1e-6;m+=.04){const nx=x+d[0]*.04,nz=z+d[1]*.04,f=S.floor(nx+d[0]*HEEL,nz+d[1]*HEEL),w=S.floor(nx+d[0]*(BODY-.06),nz+d[1]*(BODY-.06));if(w===Infinity||f===Infinity||f===undefined||has(f)&&f>S.y+.6){wall=true;break;}if(f===null||f<S.y-.8){lip=true;break;}x=nx;z=nz;}
    // (He may stop just before it: the last hand's breadth counts as the edge.)
    if(!lip&&!wall&&S.floor(x+d[0]*(HEEL+.10),z+d[1]*(HEEL+.10))===null)lip=true;
    S.swing=null;S.d=d;S.from=[S.x,S.z];S.to=[x,z];S.slid=0;S.pushes++;if(back)S.backs++;if(!S.bare)S.hurt=.75;if(S.bare&&!S.struck_){S.struck_=true;S.until=min(S.until,S.clock+S.n.up);}S.leans=wall?1:0;S.T=SLIDE[0]+SLIDE[1]*hypot(x-S.x,z-S.z);if(lip){S.lip=true;const o=drop(S,x+d[0]*.1,z+d[1]*.1)||d;S.out=o[0]*d[0]+o[1]*d[1]>0?o:d;}
    // (What the rock takes of the push goes through him: he strikes it and staggers, his feet stay. due: when he is there.)
    S.due=wall?{k:.6+.4*clamp((most-m)/most,0,1),t:m<.1?.02:S.T*.5,d}:null;
    go(S,'slides');say(S,'push',{d,wall,lip,back,m});return wall&&m<.1?'leans':lip?'edge':back?'back':'push';
  }
  function fall(S){go(S,'falls');S.F={tip:.16,w:.60,vx:0,vz:0,vy:0,x:S.x,z:S.z,y:S.y,free:false,spin:0};const o=S.out,k=.35;S.F.d=(()=>{const a=o[0]+S.d[0]*k,b=o[1]+S.d[1]*k,l=hypot(a,b)||1;return [a/l,b/l];})();say(S,'tips',{});}
  function falls(S,dt,e){
    const F=S.F;if(!F.free){// (Over his heels, slowly at first: a heavy thing.)
      F.w+=(4.6*sin(F.tip)+.12)*dt;F.tip+=F.w*dt;F.tip=min(F.tip,2);if(F.tip>1.22){F.free=true;const v=F.w*SIZE;F.vx=F.d[0]*max(2.2,v*.55);F.vz=F.d[1]*max(2.2,v*.55);F.vy=-v*.75;say(S,'falls',{});}}
    else{F.vy-=14*dt;F.y+=F.vy*dt;F.x+=F.vx*dt;F.z+=F.vz*dt;F.w=mix(F.w,1.3,min(1,dt*.8));F.tip+=F.w*dt;F.spin+=dt*.5;// (His own ledge is not what he breaks on: only what lies well below it. Is there nothing, one hears him break after a while.)
      const b=e.bottom&&F.y<S.y-4?e.bottom(F.x+F.d[0]*.8,F.y,F.z+F.d[1]*.8):null,hit=b!==null&&F.y<b+.2;if(hit||S.t>LONGEST){if(hit)F.y=b;S.gone=true;say(S,'breaks',{seen:hit,x:F.x,y:F.y,z:F.z});}}
  }
  // ---------- his feet ----------
  // One foot is in the air, the other stands; his weight goes over the one that stands. to: where to; face: which way he turns.
  function walk(S,dt,to,face,p=PACE,spin=2.3){
    const dx=to?to[0]-S.x:0,dz=to?to[1]-S.z:0,d=hypot(dx,dz),far=wrap(face-S.a),L_=sqrt(p),q=L_/p,t=clamp(far*3.2,-spin,spin);S.va+=(t-S.va)*min(1,dt*7);S.a=wrap(S.a+S.va*dt);
    if(!S.swing){S.wait-=dt;S.still=(S.still||0)+dt;if(S.wait<=0){
      const m=[(S.feet[0].x+S.feet[1].x)/2,(S.feet[0].z+S.feet[1].z)/2],turned=S.feet.some((f,i)=>abs(wrap(S.a+(i?.16:-.16)-f.a))>.34),go_=d>.14;
      if(go_||turned){// (Sideways the foot on that side goes first and far, the other one only follows: his legs never cross.)
        const ux=d>1e-3?dx/d:0,uz=d>1e-3?dz/d:0,A=S.a+S.va*.2,[fx,fz]=fwd(A),on_=abs(ux*fx+uz*fz),right=ux*fz-uz*fx;let i=S.last?0:1;if(go_&&S.still>.3&&abs(right)>.5)i=right>0?1:0;
        const [sx,sz]=side(A,i),b=S.feet[1-i],c=go_?(i?1:-1)*right:0,l=go_?min(mix(ASIDE,LEN,on_)*L_,d*1.2)*(1+c):0;let x=go_?b.x+2*sx+ux*l:m[0]+sx,z=go_?b.z+2*sz+uz*l:m[1]+sz;
        if(!has(S.floor(x,z))){x=m[0]+sx;z=m[1]+sz;}S.last=i;S.way=go_?[ux,uz]:[0,0];S.swing={i,t:0,x0:S.feet[i].x,z0:S.feet[i].z,a0:S.feet[i].a,x,z,a:S.a+S.va*.2+(i?.16:-.16),go:go_};S.wait=PAUSE*q;}
    }}
    else{const w=S.swing,f=S.feet[w.i];w.t+=dt/(SWING*(w.go?q:.8));const k=ease(.06,.92,w.t);f.x=mix(w.x0,w.x,k);f.z=mix(w.z0,w.z,k);f.a=w.a0+wrap(w.a-w.a0)*k;f.up=.22*sin(PI*min(1,max(0,(w.t-.04)/.93)))*(w.t<1?1:0);
      if(w.t>=1){f.up=0;S.swing=null;S.still=0;S.walks++;const y=S.floor(f.x,f.z);if(has(y))f.y=y;say(S,'foot',{i:w.i,x:f.x,z:f.z});}}
    carry(S,dt,8.5*max(1,sqrt(p)));
  }
  function carry(S,dt,k=8.5){const a=S.feet[0],b=S.feet[1],w=S.swing;let x=(a.x+b.x)/2,z=(a.z+b.z)/2;if(w){const s=S.feet[1-w.i];x=mix(x,s.x,.22);z=mix(z,s.z,.22);}
    // (After them like a weight on a spring: a little late, a little too far.)
    S.vx+=((x-S.x)*k*k-S.vx*k*1.7)*dt;S.vz+=((z-S.z)*k*k-S.vz*k*1.7)*dt;{/* (He runs, he brakes: his weight swings neither out over the drop nor into the rock.) */const on_=(x,z)=>has(S.floor(x,z));if(on_(S.x,S.z)){if(!on_(S.x+S.vx*dt,S.z))S.vx=0;if(!on_(S.x+S.vx*dt,S.z+S.vz*dt))S.vz=0;}}S.x+=S.vx*dt;S.z+=S.vz*dt;const y=S.floor(S.x,S.z);if(has(y)&&abs(y-S.y)<.9)S.y+=(y-S.y)*min(1,dt*9);for(const f of S.feet)if(!w||S.feet[w.i]!==f){const y=S.floor(f.x,f.z);if(has(y)&&abs(y-S.y)<.5)f.y+=(y-f.y)*min(1,dt*20);}}
  // (All of him with his feet: out of the wall, pushed, into it again.)
  function shift(S,x,z){const a=x-S.x,b=z-S.z;S.x=x;S.z=z;for(const f of S.feet){f.x+=a;f.z+=b;}}
  const turnBy=(S,t)=>{const c=cos(t),s=sin(t);S.a=wrap(S.a+t);for(const f of S.feet){const a=f.x-S.x,b=f.z-S.z;f.x=S.x+a*c+b*s;f.z=S.z+b*c-a*s;f.a+=t;}};
  // ---------- his attack ----------
  function signs(S,twice){const T=inside(S)?S.n.sign:max(S.n.sign,OUTSIDE);S.signs=T*(twice||1);S.lock=S.signs-T*(1-LOCK);S.sure=!!twice;/* (He chooses as late in a long sign as in a short one.) */S.drove=inside(S);S.aim=null;S.locked=false;go(S,'sign');say(S,'sign',{});}
  // Where he comes: to you, or to where you will be when he is there, if you go on like that; never past what he guards, never nearer to the drop than n.rim.
  function aims(S,y){const o=S.o,T=S.signs-S.t+GO[0]+.1,k=S.sure?1:S.n.lead,x=clamp(y.x+S.v[0]*k*T,-o.wide/2-.6,o.wide/2+.6),z=clamp(y.z+S.v[1]*k*T,.5,o.deep+.6);S.aim=[x,z];const dx=x-S.x,dz=inside(S)?max(.15,z-S.z):z-S.z,l=hypot(dx,dz)||1;S.u=[dx/l,dz/l];}
  function bursts(S){S.bursts++;S.found=false;S.shoves++;S.struck=false;const u=S.u,x=S.x,z=S.z,far=S.aim?hypot(S.aim[0]-x,S.aim[1]-z):2.4,from=max(0,(S.door[1]-z)/max(.25,u[1]));let l=clamp(far-SHORT,max(1.3,min(from+.2,3.2)),9);
    const ok=s=>{const a=x+u[0]*s,b=max(z+u[1]*s,way(S,z,s));if(!good(S,a,b))return false;const e=brink(S,a,b,u,S.n.rim);return !(e>0&&e<S.n.rim);};while(l>1.0&&!ok(l))l-=.1;S.L=l;S.T=GO[0]+GO[1]*l;S.from=[x,z];go(S,'bursts');say(S,'shove',{u,inside:z<S.skin});S.rammed=S.clock;}
  // (Out of the rock first, then along it: so that he never goes through the wall aslant.)
  const way=(S,z,s)=>mix(z,S.door[1],min(1,s/1.1));
  // Which way you fly: as he comes; never into the rock: then along it.
  const clear=(S,y,u)=>{if(brink(S,y.x,y.z,u,2)===-1)for(const a of [.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6]){const t=turned(u,a);if(brink(S,y.x,y.z,t,2)!==-1)return t;}return u.slice();};
  // His shield before him: does it meet you?
  const meetsYou=(S,dx,dz)=>{const l=dx*S.u[0]+dz*S.u[1],r=dx*S.u[1]-dz*S.u[0];return l>-.35&&l<REACH+.25&&abs(r)<WIDE;};
  // Where he throws you: off the nearest edge, never into the rock. -> [the way, how far it is to the edge: Infinity: there is none]
  function edge(S,x,z){let b=null,m=1e9;for(let i=0;i<32;i++){const t=i*PI/16,d=[sin(t),cos(t)],e=brink(S,x,z,d,12);if(e>0&&e<1e3){const c=e-.4*(d[0]*sin(S.a)+d[1]*cos(S.a));if(c<m){m=c;b=[d,e];}}}return b||[fwd(S.a),Infinity];}
  // One step nearer to (x, z), as far as he may; along his bounds, if straight on he may not. (Shot out of them, along a path: first back in.)
  const safe=(S,x,z,w=S.n.wary+.6)=>S.n.wary<.05||[[1,0],[-1,0],[0,1],[.7,.7],[-.7,.7]].every(([a,b])=>S.floor(x+a*w,z+b*w)!==null);
  function nearer(S,x,z,d){
    if(!good(S,S.x,S.z)){const q=S.home_=S.home_||nearest(S,S.x,S.z),f=hypot(q[0]-S.x,q[1]-S.z)||1,k=min(1,1.1/f);return f>.05?[mix(S.x,q[0],k),mix(S.z,q[1],k)]:null;}S.home_=null;
    const now=safe(S,S.x,S.z),l=min(d,1.1),u=[(x-S.x)/(hypot(x-S.x,z-S.z)||1),(z-S.z)/(hypot(x-S.x,z-S.z)||1)];for(const [a,b] of [[u[0]*l,u[1]*l],[u[0]*l,0],[0,u[1]*l],[u[0]*l*.4,u[1]*l*.4]])if(hypot(a,b)>.2&&good(S,S.x+a,S.z+b)&&(!now||safe(S,S.x+a,S.z+b)))return [S.x+a,S.z+b];return null;}
  // His shield before him again: all begins anew.
  const lift=S=>{S.bare=S.struck_=false;S.dents=S.idle=0;say(S,'lifts',{});};
  // ---------- one step in time ----------
  // e: {you: {x, y, z: your feet in his metres, on: 'stands', 'hangs' or '' (in the air), beside: so many degrees he lies beside the middle of your view}, sees: he can see you, rest: s of peace (after a fall; while the giant steps, while another one strikes), bottom(x, y, z): the ground below}.
  // In so many s one who goes on like that is out of his reach (9: he goes nowhere).
  const leaves=(S,y)=>{const [a,b]=S.v,g=a*a+b*b;if(g<.36)return 9;const x=y.x-S.door[0],z=y.z-S.door[1]*.5,q=x*a+z*b;return (sqrt(max(0,q*q-g*(x*x+z*z-S.o.near**2)))-q)/g;};
  function step(S,dt,e){const n=max(1,Math.ceil(dt*90-1e-6));for(let i=0;i<n&&!S.gone;i++)one(S,dt/n,e,i?0:dt);}
  function one(S,dt,e,pic=dt/* s since you moved last; 0: not yet again */){
    S.t+=dt;S.clock+=dt;S.cool=max(0,S.cool-dt);if(S.st==='falls'){falls(S,dt,e);return;}const n=S.n,o=S.o,y=e.you,on=y&&y.on,dx=on?y.x-S.x:0,dz=on?y.z-S.z:0,d=on?hypot(dx,dz):1e9,face=on?atan2(dx,dz):0;
    const here=on==='stands'&&abs(y.y-S.y)<1.2&&abs(y.x)<o.wide/2+1.2&&y.z<o.deep+1.2&&y.z>-.6,from=on?hypot(y.x-S.door[0],y.z-S.door[1]*.5):1e9,rest=e.rest>0;
    if(on)S.look=[dx,dz,y.y-S.y];if(here){const k=min(1,pic*16);if(S.had&&pic)for(const i of [0,1])S.v[i]=mix(S.v[i],clamp(((i?y.z:y.x)-S.had[i])/pic,-9,9),k);S.had=[y.x,y.z];}else{S.had=null;S.v=[0,0];}
    // How much he stirs: one comes near (on his ledge, or up to it).
    const want=on&&abs(y.y-S.y)<3.5&&from<o.near+2.6?clamp((o.near+2.6-from)/2.6,.25,1):0;S.stir+=(want-S.stir)*min(1,dt*3);
    // (His shield swings to where the hits have pushed it, at once; half aside, when his hand comes out past it; back, when nobody hits it for a while, slowly; and quickly, when he brings it back.)
    S.idle+=dt;if(!S.bare&&S.dents&&S.idle>n.hold)S.dents=max(0,S.dents-dt*n.hits/(n.hold*1.2));{/* (It is heavy: it swings a little too far, and back.) */const hand=/reaches|holds/.test(S.st)?.46:0,g=S.bare?1:max(hand,S.dents/n.hits*.94),up=!S.bare&&!S.dents&&!hand,w=up?9:17;S.shv+=((g-S.sh)*w*w-2*(up?.9:.50)*w*S.shv)*dt;S.jolt*=Math.exp(-dt*9);S.sh+=S.shv*dt;if(S.sh<0){S.sh=0;S.shv=max(0,S.shv);}S.sh=min(1.2,S.sh);}
    if(S.st==='hides'){
      if(S.found&&!rest){signs(S);return;}
      if(S.stir>.18&&(S.hum-=dt)<=0){S.hum=HUM*(.7+.6*luck(S));say(S,'stirs',{much:S.stir});}
      if(here&&from<o.near&&!rest&&S.cool<=0&&e.sees!==false){
        // (The sign is there to be SEEN. One who comes along his ledge: he begins while he still lies before that one, not when one has passed him. One who does not look his way: he waits for the look, PATIENT s at most; then he comes all the same, and his sign is twice as long, if there is the time: one hears it.)
        S.lurk-=dt;const v=S.v[0],by=y.x*v<0?abs(y.x/v):9,seen=!(y.beside>WIDEST);if(!seen)S.unseen=(S.unseen||0)+dt;
        // (But that wait is no way round him: one who walks past him so, backwards or with his eyes elsewhere, has no longer than it takes to be met before he is out of reach; and him he always comes to meet, however easy he is: lead.)
        if(seen?S.lurk<=0||by<n.sign+AHEAD:S.unseen>PATIENT||leaves(S,y)<2*n.sign+PASSING){S.lurk=lurks(S);signs(S,!seen&&clamp((leaves(S,y)-PASSING)/n.sign,1,2));S.unseen=0;}}return;}
    if(S.st==='sign'){
      // (First he chooses where to, then he leans there.)
      if(rest){if(!inside(S)){S.wait=0;S.rammed=S.clock;go(S,'comes');return;}go(S,'hides');S.cool=max(S.cool,.5);say(S,'stays',{});return;}
      // (Out on the ledge: he has heaved his shield up, and drives it into the ground.)
      if(!S.drove&&S.t>=S.signs*DRIVES){S.drove=true;say(S,'drives',{});}
      if(!S.locked){if(here)aims(S,y);else if(!S.aim)S.u=[sin(S.a),cos(S.a)];if(S.t>=S.lock){S.locked=true;say(S,'locks',{u:S.u});}}
      {const a=atan2(S.u[0],S.u[1]);turnBy(S,clamp(wrap((inside(S)?clamp(a,-.10,.10):a)-S.a)*9*dt,-6*dt,6*dt));}if(S.t>=S.signs)bursts(S);return;}
    if(S.st==='bursts'){
      const k=min(1,S.t/S.T),s=S.L*(1-(1-k)**1.5);turnBy(S,wrap(atan2(S.u[0],S.u[1])-S.a)*(k<1?min(1,dt*18):1));shift(S,S.from[0]+S.u[0]*s,max(S.from[1]+S.u[1]*s,way(S,S.from[1],s)));S.feet.forEach((f,i)=>{f.up=.26*sin(PI*min(1,k*(i?1:1.15)))*(k<1?1:0);});const g=S.floor(S.x,S.z);if(has(g))S.y+=(g-S.y)*min(1,dt*20);
      if(!S.struck&&here&&!rest&&meetsYou(S,y.x-S.x,y.z-S.z)){S.struck=true;const q=clear(S,y,S.u),E=brink(S,y.x,y.z,q,n.push+1);say(S,'hit',{d:q,how:'shove',e:E,far:n.push});}
      if(k>=1){plant(S,2);S.alone=0;S.cool=0;go(S,S.bare?'open':'stands');say(S,'lands',{x:S.x,z:S.z});}return;}
    // (Hit without his shield between you: he whirls round to you. So his back is good for a shot, seldom for two.)
    S.hurt=max(0,S.hurt-dt);if(S.hurt&&here&&!S.lip&&/slides|stands|comes/.test(S.st)){const t=clamp(wrap(face-S.a)*5,-n.whirl,n.whirl);S.va+=(t-S.va)*min(1,dt*9);turnBy(S,S.va*dt);}
    if(S.st==='slides'){// (Fast at first, then his heels hold.)
      if(S.due&&S.t>=S.due.t){S.slam={at:S.clock,k:S.due.k,d:S.due.d};S.due=null;S.slams=(S.slams||0)+1;S.shv+=2.6*S.slam.k;say(S,'slam',{d:S.slam.d,much:S.slam.k});}
      const k=min(1,S.t/S.T),p=1-(1-k)**2.6;S.vx=S.vz=0;shift(S,mix(S.from[0],S.to[0],p),mix(S.from[1],S.to[1],p));for(const f of S.feet)f.up=max(0,f.up-dt*2.5);S.slid=p;const g=S.floor(S.x,S.z);if(has(g))S.y+=(g-S.y)*min(1,dt*12);
      if(k>=1){if(S.lip){go(S,'edge');S.edges++;S.bare=true;S.until=1e9;say(S,'edge',{out:S.out});}else{if(!S.bare)S.wait=.1;go(S,S.bare?'open':'stands');S.t=max(0,n.still-.35);}}return;}
    S.alone=here?0:S.alone+dt;
    if(S.st==='stands'){if(S.t>=n.still){S.wait=0;go(S,'comes');}return;}// (Out of breath behind his shield.)
    // (You stand still, or load, well away from him: he plants his feet, shakes, and rams, as out of the wall. His shield shot open stops him.)
    S.idles=here&&(y.load||hypot(...S.v)<.7)?S.idles+dt:0;
    if(n.charge>.5&&S.st==='comes'&&here&&!rest&&!S.swing&&S.idles>STILL&&d>2.9&&d<7.5&&S.clock-S.rammed>AGAIN/n.charge&&(dx*sin(S.a)+dz*cos(S.a))/d>.8){plant(S);signs(S);return;}
    if(S.st==='comes'){// At you, slowly, his shield towards you. (While you rest from a fall he keeps so far off that you see his hand come.)
      S.rushes=max(0,S.rushes-dt);
      if(S.alone>GONE){go(S,'goes');return;}if(!here){walk(S,dt,null,S.a,1,n.spin);return;}
      if(d<ARM+n.arm&&!rest&&(dx*sin(S.a)+dz*cos(S.a))/(d||1)>FRONT){plant(S);go(S,'reaches');S.grabs++;say(S,'reaches',{});return;}
      walk(S,dt,d>(rest?2.9:1.45)?nearer(S,y.x,y.z,d-(rest?2.7:1.3)):null,face,n.pace*(1+.055*(n.pace-1.1))*(S.rushes>0?1+n.rush:1)/STRIDE,n.spin);return;}
    if(S.st==='reaches'){// (His hand is out; it closes: are you still there?)
      if(here)turnBy(S,clamp(wrap(face-S.a)*3,-.8,.8)*dt);if(S.t<n.grab)return;
      if(here&&!rest&&d<GRIP+n.arm&&(dx*sin(S.a)+dz*cos(S.a))/(d||1)>FRONT-.2){const [q,E]=edge(S,y.x,y.z);S.D=q;S.E=E;go(S,'holds');say(S,'holds',{});}else{go(S,'missed');say(S,'missed',{});}return;}
    if(S.st==='holds'){// (No way out: round with you, and off.)
      turnBy(S,clamp(wrap(atan2(S.D[0],S.D[1])-S.a)*14*dt,-9*dt,9*dt));if(S.t>=HOLDS){S.throws++;say(S,'hit',{d:S.D,how:'throw',e:S.E,far:max(n.push,S.E<1e3?S.E+1.6:0)});plant(S,1.6);go(S,'stands');}return;}
    if(S.st==='missed'){if(S.t>=MISSED){S.wait=0;go(S,'comes');}return;}
    // (One sees him, until he has his shield before him again.)
    if(S.st==='open'){if(S.clock>=S.until){lift(S);S.bashed=false;go(S,'lifts');return;}
      // (Not where you want him: a slow step aside, out of the line from you to the drop.)
      if(n.aside>.05&&here&&!rest){if(!S.asides||S.clock>S.asides.t){const u=[-dx/(d||1),-dz/(d||1)];let b=null;for(const s of [1,-1]){const w=[u[1]*s,-u[0]*s],x=S.x+w[0]*.9,z=S.z+w[1]*.9;if(!good(S,x,z))continue;const e=brink(S,x,z,u,6),c=(e>0?min(e,6):6)-(brink(S,x,z,w,3)>0?max(0,1.6-brink(S,x,z,w,3)):0);if(!b||c>b.c)b={c,w};}S.asides={t:S.clock+.9,w:b&&b.w};}
        const w=S.asides.w;walk(S,dt,w&&good(S,S.x+w[0]*.6,S.z+w[1]*.6)?[S.x+w[0],S.z+w[1]]:null,face,n.aside/STRIDE*1.3,.6);}return;}
    if(S.st==='lifts'){const T=n.bash>.5?max(UP,n.sign,BLOW):UP;S.winds=T;
      // (It swings shut with all its weight: who still stands close before it is struck. The sign: the grinding as it begins, and that one sees it come round.)
      if(n.bash>.5&&!S.bashed&&S.t>=T){S.bashed=true;S.bashAt=S.clock;say(S,'bashes',{});if(here&&!rest&&d<CLOSE&&(dx*sin(S.a)+dz*cos(S.a))/(d||1)>.5){S.u=[dx/(d||1),dz/(d||1)];const q=clear(S,y,S.u);say(S,'hit',{d:q,how:'shield',e:brink(S,y.x,y.z,q,n.push+1),far:n.push});}}
      if(S.t>=T){S.wait=0;S.rushes=RUSH;go(S,'comes');}return;}
    if(S.st==='edge'){if(S.t>=n.edge){go(S,'catches');S.lip=false;lift(S);S.from=[S.x,S.z];say(S,'catches',{});}return;}
    if(S.st==='catches'){// (One long step in.)
      const k=min(1,S.t/CATCH),p=ease(.05,.9,k),x=S.from[0]-S.out[0]*.70*p,z=S.from[1]-S.out[1]*.70*p;if(has(S.floor(x,z))){shift(S,x,z);S.feet.forEach((f,i)=>{f.up=.15*max(0,sin(PI*min(1,max(0,k*2-i))));});}if(k>=1){plant(S);say(S,'foot',{i:0,x:S.x,z:S.z});go(S,'comes');}return;}
    if(S.st==='goes'){// Nobody there any more: back to his place in the wall.
      if(here){S.wait=0;go(S,'comes');return;}const D=S.door,f=hypot(D[0]-S.x,D[1]-S.z);
      if(f<.2&&abs(wrap(S.a))<.30||S.t>25){go(S,'enters');S.swing=null;S.bare=false;S.dents=0;for(const q of S.feet)q.up=0;S.from=[S.x,S.z,S.a];say(S,'enters',{});return;}
      walk(S,dt,f>.14?D:null,0);return;}
    if(S.st==='enters'){const k=min(1,S.t/ENTER),p=ease(0,1,k);shift(S,mix(S.from[0],S.home[0],p),mix(S.from[1],S.home[1],p));turnBy(S,wrap(-S.a)*min(1,dt*8));S.feet.forEach((f,i)=>{f.up=.10*max(0,sin(PI*min(1,max(0,k*2-i))));});if(k>=1){S.x=S.home[0];S.z=S.home[1];S.a=0;plant(S);go(S,'hides');S.cool=n.again;S.lurk=lurks(S);S.hum=HUM;say(S,'hides',{});}return;}
  }
  // ---------- how thick he is: for whoever stands beside him, a pick, a bullet ----------
  const PARTS=[[0,.10,.86,.30],[0,1.0,1.52,.42],[0,1.72,1.92,.17]].map(l=>l.map(v=>v*SIZE));
  // metres to him (his own metres).
  function skin(S,x,y,z){const X=x-S.x,Y=y-S.y,Z=z-S.z,r=hypot(X,Z);let b=1e9;for(const [,a,c,w] of PARTS){const q=Y<a?a-Y:Y>c?Y-c:0;b=min(b,q>0?hypot(q,max(0,r-w*.6))-w*.4:r-w);}return b;}
  function body(S,x,y,z){const q=shield(S),r=[x-q.c[0],y-q.c[1],z-q.c[2]],o=outline(r[0]*q.x[0]+r[2]*q.x[2],r[1]),Z=abs(r[0]*q.n[0]+r[2]*q.n[2])-THICK,m=max(o,Z);return min(skin(S,x,y,z),m<0?m:hypot(max(o,0),max(Z,0)));}
  // A shot from o the way d meets him: {t: how far (m), part: 'shield' or 'him'}, or null. (A little generous: a hand's breadth. From before him it is always his shield's, as long as that is not aside.)
  function meets(S,o,d,wide=.05){if(S.gone||S.st==='falls')return null;let p=plate(S,o,d);if(p===null&&inside(S)&&S.sh>.02)p=plate({...S,sh:0,jolt:0},o,d);/* (in the wall, his shield knocked askew: a shot into his niche counts as well) */let t=0,him=null;const far=hypot(o[0]-S.x,o[2]-S.z);if(!inside(S))for(let i=0;i<70&&t<far+4;i++){const e=skin(S,o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t)-wide-min(.07,far*.004);if(e<.01){him=t;break;}t+=max(.02,e*.95);}
    if(p!==null&&(him===null||p<him))return {t:p,part:'shield'};return him===null?null:{t:him,part:!S.bare&&d[0]*sin(S.a)+d[2]*cos(S.a)<-.5*hypot(d[0],d[2])?'shield':'him'};}
  function again(S){const n=make(S.q,S.floor,S.face);for(const k of Object.keys(S))delete S[k];Object.assign(S,n);}
  return {SIZE,WIDTH,HIGH,THICK,GAP,WAIST,outline,UP,out,shield,plate,body,glide,launch,OWN,FAR,own,TUNE,ALONG,MORE,numbers,reels,tune,open,behind,inside,TALL,BODY,HEEL,HALF,LEN,SWING,PAUSE,CATCH,REACH,WIDE,LOCK,DRIVES,GO,SHORT,CALM,RUN,brink,make,good,nearest,drop,hit,step,skin,meets,again,plant,ease,mix,wrap,clamp,has};
})();
// ---------- in the game ----------
function ledgeKeeper(level,list,o={}){
  const R=keeperRules,K=R.SIZE,{hypot,min,max,abs,sin,cos,random}=Math,CELL=.12,NONE=7.5,kit=!level.walls&&!level.trip&&!!level.crag,bare=kit?level.crag.at:level.stone;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=a=>{const l=hypot(...a)||1;return a.map(v=>v/l);};
  // Where each one's ledge is, in his part's metres (or the room's): at: at the foot of the rock behind it; X, Z: along the rock, out of it.
  function one(q,i){
    const w=q.n?null:q.wall?level.walls.find(w=>w.id===q.wall):level.walls[0],J=w?journeyRock.at(w):null,n=unit([(q.n||w.n)[0],0,(q.n||w.n)[1]]),X=[n[2],0,-n[0]],b={i,q,X,Z:n,part:w?w.part:null,memo:new Map(),S:null};
    // (The rock behind him: a little over the floor, as his great shape has it; the fine cubes correct the floor itself.)
    if(J){const g=min(J.high(q.u,q.v+1.2),J.high(q.u,q.v+2.0));b.at=[w.n[0]*g+w.s[0]*q.u,q.v,w.n[1]*g+w.s[1]*q.u];}else b.at=[q.x,q.y,q.z];
    b.own=P=>{const d=[P[0]-b.at[0],P[1]-b.at[1],P[2]-b.at[2]];return [dot(d,X),d[1],dot(d,n)];};b.world=([x,y,z])=>[b.at[0]+X[0]*x+n[0]*z,b.at[1]+y,b.at[2]+X[2]*x+n[2]*z];b.into=v=>[dot(v,X),v[1],dot(v,n)];b.away=v=>[X[0]*v[0]+n[0]*v[2],v[1],X[2]*v[0]+n[2]*v[2]];
    // How high the floor is there: from a man's height down.
    const probe=(x,z)=>{let y=1.25,d=rocks(...b.world([x,y,z]));if(d>=NONE)return undefined;if(d<.12)return Infinity;for(let k=0;k<40;k++){y-=max(.02,d*.85);if(y<-.95)return null;d=rocks(...b.world([x,y,z]));if(d<.02)return y>.75?Infinity:y;}return y;};
    b.floor=(x,z)=>{if(!rocks)return undefined;const i=Math.round(x/CELL),j=Math.round(z/CELL),k=i*8192+j;let y=b.memo.get(k);if(y===undefined&&!b.memo.has(k)){y=probe(i*CELL,j*CELL);if(y!==undefined)b.memo.set(k,y);}return y;};
    // How far out the skin of the rock is at (x, y): from 2.6 m before it inwards. (Hung on his floor: whoever makes him from the floor alone, as the level editor does, has it too.)
    const skins=new Map();b.face=b.floor.face=(x,y)=>{if(!rocks)return undefined;const k=Math.round(x*8)*4096+Math.round(y*8);let z=skins.get(k);if(z!==undefined)return z;z=2.6;for(let i=0;i<70;i++){const d=rocks(...b.world([x,y,z]));if(d>=NONE)return undefined;if(d<.015)break;z-=max(.012,d*.85);if(z<-2)break;}skins.set(k,z);return z;};
    return b;
  }
  let all=[];const S={fx:null,shake:0,rest:0,fell:false,rung:0,pushed:0,thrown:0,downs:0,list:list.slice()};
  let body=null,p=null,room=null,mine=-2,near=null,mute=false,rocks=null,scene_=null,sparks=null,noMark=()=>{};
  const on=()=>!body||body.S.here===mine&&!body.S.wait,at=q=>body?[q.x+body.S.at.x,q.y+body.S.at.y,q.z+body.S.at.z]:[q.x,q.y,q.z],here=P=>body?{x:P[0]-body.S.at.x,y:P[1]-body.S.at.y,z:P[2]-body.S.at.z}:{x:P[0],y:P[1],z:P[2]};
  function heard(v,P){if(!P||!p)return {v,pan:0};const q=here(P),d=[q.x-p.x,q.y-p.y-1.6,q.z-p.z],l=hypot(...d)||1;return {v:v/(1+max(0,l-4)/15),pan:l<2?0:(d[0]*cos(p.yaw)-d[2]*sin(p.yaw))/l};}
  const say=(k,v=1,P=null,e)=>{if(typeof audio!=='undefined'&&audio.part&&typeof keeperSound!=='undefined')audio.part(keeperSound.next(k),{...heard(v,P),rate:keeperSound.RATE,...e});};
  // ---------- what is solid ----------
  const stands=b=>b.S&&!b.S.gone&&b.S.st!=='falls';
  function F(x,y,z,most=1e9){let d=most;for(const b of all)if(stands(b)){const q=b.own([x,y,z]),l=hypot(q[0]-b.S.x,q[1]-b.S.y-K,q[2]-b.S.z)-1.35*K;if(l<d)d=min(d,l>.6?l:R.body(b.S,...q));}return d;}
  function whose(q,most=.16){if(!on())return null;const P=at(q);for(const b of all)if(stands(b)){const e=R.body(b.S,...b.own(P));if(e<most&&!(rocks&&rocks(...P)<e-.02))return b;}return null;}
  if(kit)level.crag.at=(x,y,z)=>{const d=bare(x,y,z);return mute?d:F(x,y,z,d);};
  const surface=level.surface,may=level.mayEdge;level.surface=(q,n)=>whose(q)?{kind:'bronze',tile:-1,lean:n.y<-.3}:surface(q,n);level.mayEdge=(x,y,z)=>!(may&&!may(x,y,z))&&!whose({x,y:y-.05,z},.3);
  const solid=()=>rocks=rocks||(body?(x,y,z)=>{const q=near.parts.get(mine);if(!q)return 99;const d=near.own(q,x,y,z);let e=d;mute=true;for(let m=near.S.more;m;m=m.next)if(m.part===mine)e=min(e,m.F(x,y,z,e));mute=false;return e;}:bare);
  const march=(a,d,most)=>{for(let t=0;t<most;){const e=rocks(a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t);if(e<.02)return t;t+=max(.05,min(4,e*.85));}return Infinity;},sees=(b,from,to)=>{const A=b.world(from),B=b.world(to),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=hypot(...d)||1;return march(A,d.map(v=>v/l),l-.45)===Infinity;};
  // Never two dangers at once (level.perils), and no blow while the giant takes a step or is just about to.
  const perils=level.perils=level.perils||[],others=()=>perils.some(q=>q.who!=='keeper'&&q.on())||!!(room.herds&&room.herds.some(h=>h.busy&&h.busy()>0));perils.push({who:'keeper',on:()=>all.some(b=>b.S&&['sign','bursts','reaches','holds'].includes(b.S.st))});
  const moves=()=>{const M=body&&body.jolts&&body.jolts.M;if(!M)return false;const t=M.S.t;return M.S.moves.some(q=>q.t0<=t)||!!M.tell();};
  // ---------- each step ----------
  function you(dt){
    const s=room.climb.state,m=s.mode,hangs=m==='hang'||room.climb.active&&!s.footed,stands=p.ground&&(m==='free'||s.footed);
    if(!hangs&&!stands){if(p.vy<-6)S.fell=true;}if(S.fell&&(hangs||stands)){S.fell=false;S.rest=R.CALM;}S.rest=max(0,S.rest-dt);
    // (Over the edge your flight is braked: you fall along the rock, so near that a pick reaches it.)
    if(S.fly&&(hangs||stands&&S.rest<R.CALM-.1))S.fly=null;if(S.fly){const {b,D}=S.fly,P=b.own(at(p)),o=at({x:0,y:0,z:0});R.glide(p,[D[0],D[2]],b.floor(P[0],P[2])===null,(x,y,z)=>rocks(x+o[0],y+o[1],z+o[2]),dt);}
    return {P:at({x:p.x,y:p.y,z:p.z}),on:stands?'stands':hangs?'hangs':'',pick:hangs||s.hands.some(h=>h.st==='stuck'),load:s.gun&&s.gun.load>0};
  }
  function step(dt){
    S.shake*=Math.exp(-dt*5);if(!on())return;solid();const wait=others()||moves(),y=you(dt);
    for(const b of all){
      const P=b.own(y.P),far=hypot(P[0],P[2])+abs(P[1])*.6;if(!b.S){if(far>40||b.floor(0,1.2)===undefined)continue;b.memo.clear();b.S=R.make(b.q,b.floor,b.face);if(b.look)b.look.begin();b.todo=null;}
      // (His ledge is felt out a little in each step, while he is still hidden: else it would be all at once as he comes.)
      if(!b.todo){const o=b.S.o,l=b.todo=[];for(let x=-o.wide/2-1.2;x<o.wide/2+1.2;x+=CELL)for(let z=0;z<o.deep+1;z+=CELL)l.push([x,z]);}if(b.todo.length)for(const [x,z] of b.todo.splice(-12))b.floor(x,z);
      const T=b.S;if(T.gone||T.st==='hides'&&far>24){T.events.length=0;continue;}
      const e=b.e=b.e||{bottom:(x,y,z)=>rocks(...b.world([x,y,z]))<.30?y:null};b.look_=(b.look_||0)-dt;if(b.look_<=0){b.look_=.2;e.sees=far<20&&sees(b,[T.door[0],T.y+1.9,T.door[1]+.3],[P[0],P[1]+1.5,P[2]]);}
      {const q=here(b.world([0,1.6,T.skin])),a=Math.atan2(-(q.x-p.x),-(q.z-p.z))-p.yaw;e.you={x:P[0],y:P[1],z:P[2],on:y.on,load:y.load,beside:abs(Math.atan2(sin(a),cos(a)))*180/Math.PI};}e.rest=wait?max(S.rest,.1):S.rest;R.step(T,dt,e);for(const v of T.events.splice(0))tells(b,v);if(T.st==='holds')held(b,dt);
      // (As long as he is pushed his heels draw sparks out of the rock, now the one, now the other.)
      if(T.st==='slides'&&T.slid<.85&&hypot(T.to[0]-T.from[0],T.to[1]-T.from[1])>.1){b.spark=(b.spark||0)+dt;if(b.spark>.028){b.spark=0;const i=b.heel=1-(b.heel||0),f=T.feet[i],H=b.world([f.x-sin(f.a)*.17*K,f.y+.03,f.z-cos(f.a)*.17*K]);if(S.sparks)S.sparks(here(H),1);bits(H,b.away([T.d[0]*.6,.5,T.d[1]*.6]),2,0,{size:.026,life:.6,speed:2.4});}}
      // (He breaks loose: dust and crumbs run out of the seams round him, more and more; while he only stirs: a little, now and then.)
      // (About to ram out on the ledge: his feet grind, dust and stones fly from under him and his shield, more and more.)
      if(T.st==='sign'&&T.z>=T.skin){b.dust=(b.dust||0)-dt;if(b.dust<=0){b.dust=.04;const k=.4+.6*min(1,T.t/T.signs),s=random()<.5?-1:1,P=[T.x+cos(T.a)*s*.55+sin(T.a)*.25,T.y+.06,T.z-sin(T.a)*s*.55+cos(T.a)*.25];bits(b.world(P),b.away([cos(T.a)*s-sin(T.a)*.5,.7,-sin(T.a)*s-cos(T.a)*.5]),4,3,{size:.05,life:.9,speed:3.4*k});}S.shake=max(S.shake,.25);}
      if(T.st==='sign'&&T.z<T.skin||T.st==='hides'&&T.stir>.3){b.dust=(b.dust||0)-dt;if(b.dust<=0){const s=T.st==='sign';b.dust=s?.03:.55/T.stir*(.6+.8*random());const i=random()<.5?-1:1,x=i*(.9+.15*random()),h=.3+2.9*random(),z=b.face(x,h);if(z!==undefined)bits(b.world([x,T.y+h,z+.15]),b.away([s?i*.5*random():0,s?-.1:-.4,s?1:.3]),s?5:2,s?3:1,{size:s?.04+.07*random():.03,life:1.2,speed:s?4.2:.7});}}
    }
    // Nobody stands on him: he shrugs, and one slides off.
    const w=p.ground?whose({x:p.x,y:p.y-.05,z:p.z},.2):null;if(w){const q=w.own(at(p)),d=[q[0]-w.S.x,0,q[2]-w.S.z],l=hypot(...d)||1,a=w.away([d[0]/l||1,0,d[2]/l]);Object.assign(p,{vx:a[0]*3,vy:2,vz:a[2]*3,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});}
  }
  const chipsOf=r=>{for(;r;r=Object.getPrototypeOf(r))if(Object.prototype.hasOwnProperty.call(r,'fx')&&r.fx&&r.fx.chips)return r.fx;return null;};
  function bits(P,D,n,k,e){const f=S.fx;if(!f)return;const q=here(P),m={x:D[0],y:D[1],z:D[2]};if(n)f.chips(q,m,n,e);if(k)f.dust(q,m,k,{size:.18,life:1.4});}
  const dist=P=>{const q=here(P);return hypot(q.x-p.x,q.y-p.y-1,q.z-p.z);},UP=[0,1,0];
  // (LOW: all his sounds lie so much lower than they are told: a heavier body.)
  const LOW=.74;
  function tells(b,v){
    const T=b.S,P=b.world(v.x!==undefined?[v.x,v.y??T.y+.05,v.z]:[T.x,T.y+1.5,T.z]),d=dist(P),D3=v.d?b.away([v.d[0],.3,v.d[1]]):null;
    if(v.type==='foot'){say('step',1,P,{pitch:LOW*(.94+.12*random())});if(d<24)bits(P,UP,4,3,{size:.04,life:.9,speed:1.2});S.shake=max(S.shake,.65/(1+d*.28));}
    else if(v.type==='stirs')say('stirs',.25+.75*v.much,P,{pitch:.92+.16*random()});
    // (Always the same sign before he comes, as long as the sign is: it rises and breaks off just as he bursts out.)
    else if(v.type==='sign'){say('loose',1,P,{pitch:min(1.7,max(.3,.5/T.signs))});S.shake=max(S.shake,.5/(1+d*.15));}
    else if(v.type==='stays')say('thud',.6,P,{pitch:LOW});
    else if(v.type==='shove'){say('burst',v.inside?1:.5,P);say('shove',1,P,{pitch:LOW});S.shake=max(S.shake,(v.inside?2.2:.9)/(1+d*.15));if(v.inside){const A=b.away([v.u[0],.35,v.u[1]]);for(let i=0;i<7;i++){const x=(random()-.5)*1.7,h=.3+2.6*random();bits(b.world([x,T.y+h,T.skin+.2]),A,5,4,{size:.10,life:1.5,speed:5.5});}}}
    else if(v.type==='lands'){say('stamp',.9,P,{pitch:LOW});say('plants',.9,P,{pitch:LOW});bits(P,UP,14,8,{size:.05,life:1.1,speed:2.4});S.shake=max(S.shake,1.5/(1+d*.2));}
    else if(v.type==='lifts')say('wake',.5,P,{pitch:1.1});
    else if(v.type==='drives'){say('plants',1,P,{pitch:LOW});say('thud',.8,P,{pitch:LOW});S.shake=max(S.shake,1.1/(1+d*.15));for(const s of [-1,0,1])bits(b.world([T.x+sin(T.a)*.95+cos(T.a)*s*.4,T.y+.06,T.z+cos(T.a)*.95-sin(T.a)*s*.4]),b.away([sin(T.a)*.5+cos(T.a)*s*.7,.9,cos(T.a)*.5-sin(T.a)*s*.7]),7,5,{size:.06,life:1.1,speed:3.2});}
    else if(v.type==='bashes'){say('shove',.6,P,{pitch:LOW*1.1});S.shake=max(S.shake,.9/(1+d*.25));bits(b.world([T.x+sin(T.a)*.9,T.y+.1,T.z+cos(T.a)*.9]),UP,6,5,{size:.05,life:1,speed:1.8});}
    else if(v.type==='reaches')say('reach',1,P);
    else if(v.type==='holds'){if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');if(room.climb.active)room.climb.fling({x:0,y:1,z:0});say('catch',1,null,{pitch:1.05});S.shake=1.2;}
    else if(v.type==='missed')say('thud',.6,P,{pitch:1});
    // (A hit on his shield: each one a tone higher, it grinds aside; the last one: it swings away.)
    else if(v.type==='dent')say('dent',1,P,{pitch:.84*(1+.16*(v.n-1))});
    else if(v.type==='torn'){say('torn',1,P);S.shake=max(S.shake,.7/(1+d*.2));bits(b.world([T.x-v.d[0]*.8,T.y+1.7,T.z-v.d[1]*.8]),b.away([-v.d[0],.5,-v.d[1]]),12,6,{size:.06,life:1.2,speed:3});}
    // (He strikes the rock: stones break out behind his shoulders and run down it, dust stands round him.)
    else if(v.type==='slam'){say('thud',1,P,{pitch:LOW*.8});say('plants',.8*v.much,P,{pitch:LOW*.85});S.shake=max(S.shake,1.1*v.much/(1+d*.2));const A=b.away([-v.d[0],.15,-v.d[1]]),side=[-v.d[1],v.d[0]];/* (beside him and over his head: behind him one would not see them) */for(let i=0;i<14;i++){const top=i%4===3,r=top?(random()-.5)*1.6:(i%2?1:-1)*(.80+.55*random()),h=top?3.1+.4*random():.6+2.5*random(),B=R.BODY*.95;bits(b.world([T.x+v.d[0]*B+side[0]*r,T.y+h,T.z+v.d[1]*B+side[1]*r]),A,i%3?6:4,5,{size:i%3?.06:.15,life:1.7,speed:i%3?3.2:1.9});}}
    else if(v.type==='push'){S.pushed++;say('scrape',1,P,{pitch:LOW*(.95+.1*random())});const n=v.back?2:1;if(v.back){say('split',1,P,{pitch:.95+.1*random()});bits(b.world([T.x-v.d[0]*.5,T.y+1.9,T.z-v.d[1]*.5]),b.away([-v.d[0],.4,-v.d[1]]),18,9,{size:.07,life:1.3,speed:3.6});S.shake=max(S.shake,.8/(1+d*.2));}for(const f of T.feet)bits(b.world([f.x,f.y+.03,f.z]),D3,8*n,4*n,{size:.035,life:.9,speed:2.6});}
    else if(v.type==='edge'){say('edge',1,P,{pitch:LOW});bits(b.world([T.x+T.out[0]*.5,T.y,T.z+T.out[1]*.5]),b.away([T.out[0],-.2,T.out[1]]),18,4,{size:.06,life:1.6,speed:1.6});}
    else if(v.type==='catches')say('catch',1,P,{pitch:LOW});
    else if(v.type==='enters'){say('wake',.9,P,{pitch:LOW*1.1});bits(b.world([0,T.y+1.4,T.skin+.3]),UP,8,8,{size:.05,life:1.4,speed:.9});}
    else if(v.type==='hides'){say('thud',1,P,{pitch:LOW});bits(b.world([0,T.y+.3,T.skin+.3]),UP,10,8,{size:.05,life:1.2,speed:1.2});S.shake=max(S.shake,.8/(1+d*.2));}
    else if(v.type==='tips'){say('tip',1,P,{pitch:LOW});S.downs++;}
    else if(v.type==='falls')say('fall',1,P,{pitch:LOW});
    else if(v.type==='breaks'){say('breaks',1,null,{v:v.seen?min(1,16/(8+d)):.4,pitch:.86});if(v.seen){bits(P,UP,60,24,{size:.17,life:2.4,speed:6});S.shake=max(S.shake,2.6/(1+d*.12));}}
    else if(v.type==='hit'){S.thrown++;knock(b,v);say('hit',1,null,{pitch:.86});S.shake=2.4;}
    if(b.look)b.look.tell(v);
  }
  // In his grip: before his chest, a little off the ground; no key helps.
  function held(b,dt){const T=b.S,a=b.world([T.x+sin(T.a+.35)*1.15,T.y+.55,T.z+cos(T.a+.35)*1.15]),q=here(a),k=1/max(dt,.004)*.22,l=min(1,9/(hypot(q.x-p.x,q.y-p.y,q.z-p.z)*k||1));Object.assign(p,{vx:(q.x-p.x)*k*l,vy:(q.y-p.y)*k*l,vz:(q.z-p.z)*k*l,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});}
  // Pushed: the way he comes, a little up, as far as his number says on flat rock; over the edge one can catch the wall again.
  function knock(b,v){
    const D=b.away([v.d[0],0,v.d[1]]),[k,up]=R.launch(v.far),q={x:D[0]*k,y:up,z:D[2]*k},over=v.e>0&&v.e<99;
    if(room.sticks&&room.sticks.swinging&&room.sticks.letGo)room.sticks.letGo('hit');
    if(room.climb.active)room.climb.fling(q);else Object.assign(p,{vx:q.x,vy:q.y,vz:q.z,ground:false,grace:0,jumpWait:0,fling:true,ropeFling:true,skid:false,sliding:false});
    for(const h of room.climb.state.hands)h.cool=0;S.rest=R.CALM;S.how=v.how;if(over){S.fell=true;S.fly={b,D};}
  }
  // ---------- bullets push him, a pick rings on him ----------
  function rayHits(a,d){
    if(!on())return null;let best=null;const A=at({x:a[0],y:a[1],z:a[2]});
    for(const b of all)if(stands(b)){const oA=b.own(A),oD=b.into(d),m=R.meets(b.S,oA,oD),t=m?m.t:1e9;if(t<(best?best.dist:1e9))best={dist:max(0,t-(R.inside(b.S)?.6:.05)/* (in the wall: a knob of rock before his shield does not take the shot) */),foe:b,part:m.part,shut:true,keeper:true,a:oA,d:oD,at:[0,1,2].map(i=>A[i]+d[i]*max(0,t-.05))};}
    return best;
  }
  function strikes(h,how){
    const b=h.foe,T=b.S,q=here(h.at);if(sparks)sparks(q,how==='pick'?1:3);
    if(how==='pick'){S.rung++;say('ring',.7,h.at);noMark();return false;}
    // (Straight down or up a shot has no way along the ledge: then from you to him.)
    let d=[h.d[0],h.d[2]];if(hypot(...d)<.2)d=[T.x-h.a[0],T.z-h.a[2]];if(hypot(...d)<.05)d=[...T.out];S.rest=0;/* (who shoots at him has ended the peace after a fall) */const r=R.hit(T,d,h.part);
    // (His shield: a deep clang, dust flies off it. Himself: lead on stone; his back: that tells() says.)
    const iron=h.part==='shield';say(iron?'clang':'ping',1,h.at,{pitch:(iron?.62:.85)*(.94+.12*random())});if(iron){if(sparks)sparks(q,5);bits(h.at,[-h.d[0]*.7,.45,-h.d[2]*.7],12,7,{size:.05,life:1.1,speed:3.2});S.shake=max(S.shake,.35);}for(const v of T.events.splice(0))tells(b,v);return false;
  }
  // ---------- the play ----------
  const demo=level.demo,joined=new Set();
  function raise(){
    for(const b of all)if(b.look)b.look.gone();all=S.list.map(one);for(const b of all)if(scene_&&typeof keeperLook!=='undefined'&&(level.world||level.outside))b.look=keeperLook(scene_,level,b);
    if(body&&all[0]){mine=body.part(all[0].part);const n=mine;if(!joined.has(n)){joined.add(n);const e={part:n,F:(x,y,z,most=1e9)=>mine===n&&!mute?F(x,y,z,most):most};let m=near.S.more;if(!m)near.S.more=e;else{while(m.next)m=m.next;m.next=e;}}}
  }
  function anew(){for(const b of all){b.S=null;if(b.look)b.look.begin();}S.rest=R.CALM;}
  level.demo=(scene,q,fight)=>{
    room=demo(scene,q,fight);p=q;scene_=scene;body=level.body||null;near=body&&body.near;const base=room;if(typeof keeperSound!=='undefined'&&typeof audio!=='undefined')keeperSound.ready();raise();
    const v3=typeof THREE!=='undefined'?new THREE.Vector3():null;sparks=fight&&fight.spark?(q,n=1)=>{for(let i=0;i<n;i++)fight.spark(v3.set(q.x,q.y,q.z),'rock',14);}:null;noMark=()=>{if(fight&&fight.state)fight.state.hit=0;};S.fx=chipsOf(base);S.sparks=sparks;
    const other=level.foes;level.foes={rayHit(a,d){const x=other?other.rayHit(a,d):null,y=rayHits(a,d);return y&&(!x||y.dist<x.dist)?y:x;},shoot:(h,how)=>h.keeper?strikes(h,how):other.shoot(h,how)};
    let last=typeof performance!=='undefined'?performance.now():0,clock=0;
    return Object.assign(Object.create(base),{keepers:level.keepers,update(dt){base.update(dt);step(dt);},key(code){if(code==='Minus')anew();return base.key(code);},
      view(camera){base.view(camera);const now=performance.now(),dt=min(.1,max(0,now-last)/1000);last=now;clock+=dt;if(S.shake>.01){const k=S.shake,t=clock*41;camera.position.x+=sin(t)*k*.016;camera.position.y+=sin(t*1.31+1)*k*.026;camera.rotation.z+=sin(t*.9)*k*.008;}
        const part=body?near.parts.get(mine):null,shown=body?on()||body.S.here>=0:true;for(const b of all)if(b.look)b.look.view(camera,dt,part,shown,here);}});
  };
  // For the level editor: may he stand there? '' yes; 'far': the rock is not made there yet; 'ledge': no floor; 'narrow': too small, or not level. (The editor's words: src/edit/newer.js, SAYS.)
  function fits(q){solid();const b=one(q,0),f=b.floor(0,1.2);if(f===undefined)return 'far';const T=R.make(q,b.floor,b.face),[x,z]=T.door;if(!R.has(b.floor(x,z)))return R.has(f)?'narrow':'ledge';if(!R.good(T,x,z)||!R.good(T,x,z+.8))return 'narrow';
    // (Rock to hide in, as high as he is.)
    for(const h of [.6,1.6,2.9])for(const a of [-.8,0,.8]){const s=b.face(a,h);if(s===undefined||abs(s-T.skin)>1.1)return 'wall';}return '';}
  return level.keepers={get all(){return all;},S,F,whose,step,rayHits,strikes,fits,anew,noise(){},/* how hard they all are, from now on (his room's panel) */tune(hard,mine){for(const q of S.list)Object.assign(q,{hard,mine});for(const b of all)if(b.S)R.tune(b.S,hard,mine);},set(l){S.list=l.slice();if(room)raise();}};
}
// To try him out (?level=veteran&part=foot&ledge=1): on the quick way up, before its second half (the long way passes 20 m beside him). Under its edge, 3 to 5 m lower, is the way's own last ledge: there one lands. Farther right (u 316 on) the fall is deep and the rock recedes: he keeps away from there. From his first camp.
ledgeKeeper.try=(level,n,id,at=[[-4.5,46,5,4.8]])=>{const q=level.walls.find(w=>w.id===id)||level.walls[0],c=q.camps[0];return ledgeKeeper(level,at.slice(0,n).map(([du,dv,wide,deep])=>({u:c.u+du,v:c.v+dv,wall:q.id,hard:10,wide,deep,near:4.6})));};
if(typeof module!=='undefined')module.exports={keeperRules,ledgeKeeper};
