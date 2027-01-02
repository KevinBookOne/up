'use strict';
// THE FRAME OF THE VETERAN (?level=veteran): all parts of him in one level, one after the other: ride, foot, shin, knee, hip, back, core, hand, shoulder. (His iron head is only a plan.) At the last camp of a part the big bird comes and carries one to the first camp of the next.
// What a part is told in: src/veteran-part-NAME.js (veteranPart.NAME, as veteranWalls is); where there is none yet a plain wall stands (veteran-stand.js). Only the part one is on and the next one are made and kept.
// &part=shin begins there (&camp=2: at its third camp, &at=u,v: just there); then nothing is written over the way one has saved. &frame=0: the foot alone, as before there was a frame.
// frameRules: the order, the light, the stand-ins, what is saved, the way of a flight: pure (Node-tested: tests/veteran-frame-tests.js). frameLayers: how a part is hung into the running level and taken out again; veteranFrame: the level and its play (browser only).
const frameRules=(()=>{
  const {min,max,hypot,sin,cos,atan2,sqrt,PI,floor,ceil,round,abs}=Math,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=(a,b,x)=>{const k=cl((x-a)/(b-a));return k*k*(3-2*k);},mix=(a,b,k)=>a+(b-a)*k;
  // CHAIN: what the bird goes along; the ride comes before it and ends with a leap onto his foot.
  const CHAIN=['foot','shin','knee','hip','back','core','hand','shoulder'],ORDER=['ride',...CHAIN];
  const NAMES={ride:'The ride',foot:'His foot',shin:'His shin',knee:'His knee',hip:'His hip',back:'His back',core:'His core',hand:'His hand',shoulder:'His shoulder'};
  // CALM: from his hip up nothing of his walk reaches the climber (the owner, 1 January 2027: only below the waist; 2 January: "no draggin in hips"): he walks on, one sees the land go by and hears his steps, but nothing pulls one along and nothing throws one up. Below it all is as it was. Who asks: journey.js (rules).
  const CALM=['hip','back','core','hand','shoulder','head'],calm=id=>CALM.includes(id);
  // THE LIGHT of each part. k: 0 day .. .36 the sun goes down .. 1 deep night (night.js: T); sun: [to his left, up, ahead]: where it stands by day; storm: 0..1. A part may tell its own (light).
  const NOON=[.44,.50,.76],LIGHT={foot:{k:0,sun:[-.62,.50,.42]},shin:{k:0,sun:[-.46,.80,.38]},knee:{k:.12},hip:{k:.36},back:{k:.85},core:{k:.9},hand:{k:1},shoulder:{k:.8,storm:.5}};
  const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l);},light=(id,own)=>{const l={...LIGHT[id]||{k:0},...own||{}};return {k:cl(+l.k||0),sun:unit(l.sun||NOON),storm:cl(+l.storm||0)};};
  // Between two of them: s 0..1 of the flight.
  const between=(a,b,s)=>({k:mix(a.k,b.k,s),sun:unit(a.sun.map((v,i)=>mix(v,b.sun[i],s))),storm:mix(a.storm,b.storm,s)});

  // How bright the sky lights up in a storm far off, t s on: 0..1: every 6 to 15 s, two or three times shortly after each other.
  const chance=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x);};
  function sheet(t){const i=floor(t/15),a=t-i*15-(1+8*chance(i));let v=0;for(const [d,s] of [[0,.55+.45*chance(i+.3)],[.16+.2*chance(i+.5),.9*chance(i+.7)],[.62+.4*chance(i+.9),.7*chance(i+.2)]]){const x=a-d;if(x>0)v+=s*min(1,x/.04)*Math.exp(-x/.14);}return min(1,v);}

  // ---------- the parts ----------
  const EMPTY=['sleepers','bolts','crystals','oldRopes','roots','saplings','below','ledges','camps'];
  // A wall as the level wants it: what was left out is empty. (The numbers themselves are not touched.)
  function fill(q,id){for(const k of EMPTY)if(!q[k])q[k]=[];if(!q.id)q.id=id;if(!q.pits)q.pits=[];if(!q.name)q.name=NAMES[id];return q;}
  // A plain wall, 40 m high, with two camps: where a part has no rock of its own yet. b: its place (veteran-stand.js).
  function plain(id,b){
    const {u:X,v:Y}=b,U=l=>l.map(([x,y,...r])=>[X+x,Y+y,...r]),F=(x,y,w,d,o={})=>({u:X+x,v:Y+y,w,d,run:14,...o}),wall={part:b.part,n:b.n,s:b.s,u0:b.u0,v0:b.v0,g:b.g,nu:b.nu,nv:b.nv,H:b.H};
    return fill({id,...wall,standin:true,mid:X,half:18,rim:1.2,over:[.12,.26,X-8,X+8],seed:7,faces:[{size:7,out:.4,tilt:.08,soft:1.6,seed:5},{size:17,out:1.1,tilt:.05,soft:2.4,seed:9}],lines:[{pts:U([[-4,2,3.4,-.6],[-8,9,4,-1.6],[-5,17,4,-1.6],[1,24,4,-1.4],[-2,33,4,-1.2]]),hard:.55}],
      outline:U([[-15,-10],[-9,-12.4],[0,-11],[8,-13.2],[14,-10],[16,-2],[14.4,6],[16.2,14],[13.6,22],[15.2,30],[13,38],[14.2,46],[9,50],[2,48.4],[-5,51],[-12,48],[-15,40],[-13.4,32],[-16,24],[-14,15],[-16.2,6],[-14.4,-2]]),
      ledges:[F(0,0,4.6,3.4,{run:20,keep:2.6}),F(-5,4.4,2.7,2.2),F(-9.5,8.8,2.7,2.2),F(-5.5,13.2,2.7,2.2),F(-1,17.6,2.7,2.2),F(3.5,22,2.7,2.2),F(-1,26.4,2.7,2.2),F(-5.5,30.8,2.7,2.2),F(-1.5,35.2,2.7,2.2),F(0,40,7,3.6,{run:12,keep:3})],
      camps:[{u:X,v:Y,name:'the beginning'},{u:X,v:Y+40,name:'the top'}],spots:[]},id);
  }
  // A place to stand on, for the fight: a flat round floor before him. b: {part, n, s, at}.
  function floor0(id,b){const [x,y,z]=b.at,on=(a,o)=>[x+b.s[0]*a+b.n[0]*o,y,z+b.s[1]*a+b.n[1]*o];return fill({id,kind:'fight',standin:true,part:b.part,n:b.n,s:b.s,flat:[x,y,z,14],fires:false,camps:[{at:on(-9,2),out:b.n,name:'the beginning'},{at:on(9,2),out:b.n,name:'the other end'}]},id);}
  // all: {walls: veteranWalls, part: veteranPart, stand: veteranStand} -> a Map: name -> {id, kind, walls, q: the one where it begins, last: the one where it ends, name, light, standin}, in their order; the ride only if there is one.
  function parts({walls,part={},stand={}}){
    const M=new Map();for(const id of ORDER){
      let l=id==='foot'?walls:part[id]?[].concat(part[id]):null;if(!l&&id==='ride')continue;if(!l){const b=stand[id];if(!b)continue;l=[b.at?floor0(id,b):plain(id,b)];}
      const q=l[0],kind=q.kind||'climb';if(kind!=='ride')for(const w of l)fill(w,id);if(kind==='fight'&&!q.flat){const b=q.box||[0,0,0,1,1,1];q.flat=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2,max(b[3]-b[0],b[5]-b[2])/2];q.fires=false;}/* (no wall: whoever asks for walls passes it over) */M.set(id,{id,kind,walls:l,q,last:l[l.length-1],name:NAMES[id],title:q.name||NAMES[id],light:light(id,q.light),standin:!!q.standin});}
    return M;
  }

  // ---------- what is saved ----------
  // {v: 1, part, camp: the number of the last fire lit there, t, falls: of all so far, own: {t, falls}: of this part, done: [names], lit: {part: [numbers]}}.
  const KEY='up.veteran.way';
  function clean(s){
    if(typeof s==='string')try{s=JSON.parse(s);}catch{return null;}
    if(!s||typeof s!=='object'||s.v!==1||!CHAIN.includes(s.part))return null;const n=v=>Number.isFinite(v)&&v>=0?v:0,i=v=>floor(n(v)),lit={};
    for(const id of CHAIN)if(s.lit&&Array.isArray(s.lit[id]))lit[id]=[...new Set(s.lit[id].filter(v=>Number.isInteger(v)&&v>=0&&v<64))];
    return {v:1,part:s.part,camp:min(63,i(s.camp)),t:n(s.t),falls:i(s.falls),own:{t:n(s.own&&s.own.t),falls:i(s.own&&s.own.falls)},done:ORDER.filter(id=>Array.isArray(s.done)&&s.done.includes(id)),lit};
  }
  function keep(store){return {
    read(){try{return clean(store&&store.getItem(KEY));}catch{return null;}},write(s){try{store.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}},clear(){try{store.removeItem(KEY);}catch{}}};}
  // Where one begins. ask: the address; saved: keep().read(); has(name): is there such a part. -> {part, camp, at: [u, v] or null, trial: the address says where: nothing is saved over one's own way, saved: one goes on}.
  function begins(ask,saved,has=()=>true){
    const g=n=>(new RegExp('[?&]'+n+'=([^&#]*)').exec(ask)||[])[1],part=g('part'),camp=/^\d+$/.test(g('camp')||'')?+g('camp'):0,at=(g('at')||'').split(',').map(Number),spot=at.length===2&&at.every(Number.isFinite)&&g('at')?at:null;
    if(part&&ORDER.includes(part)&&has(part))return {part,camp,at:spot,trial:true,saved:false};
    if(g('camp')!==undefined||spot)return {part:'foot',camp,at:spot,trial:true,saved:false};
    if(saved&&has(saved.part))return {part:saved.part,camp:saved.camp,at:null,trial:false,saved:true};
    return {part:has('ride')&&!saved?'ride':'foot',camp:0,at:null,trial:false,saved:false};
  }
  const next=id=>CHAIN[CHAIN.indexOf(id)+1]||null;
  // As far as one can go: up to the first part that is not there yet (whose place a plain wall holds). M: parts().
  // LATER: these are passed over as long as they are not there: the bird flies on to the next one (31 December: the fight at his core is not chosen yet). As soon as there is one (veteranPart.core) it is on the way by itself: nothing else to change.
  // all: those that are not there, too, as plain walls; at: a part asked for by name.
  const LATER=['core'],upto=(M,all=false,at='')=>{const l=[];for(const id of CHAIN){const a=M.get(id),there=!!a&&!a.standin;if(!there&&LATER.includes(id)&&at!==id)continue;if(!there&&!all)break;if(a)l.push(id);}return l;};

  // ---------- the flights ----------
  // One for each part, called by where it goes TO. round: so many times round him on the way (0: the short way); far: how far it keeps from him at least (m), wide: how far out it goes besides; gift: a crystal hovers there, so far along (0..1).
  // via: a way told by hand: [x, y, z in the metres of `frame`, and how much of the place where one leaves is added, as it goes with him], dive: before the wall: [out from it, up] (that to his hip is the old wind's: journey-fly.js: between his left arm and his waist, behind his back past his core, out between his right arm and his waist, far out before him, and in). ends: up to where of the way (0..1) it goes along with the part one leaves: wholly, a little; from where on with the one it comes to: a little, wholly.
  // past: {part one leaves: another way}, when one in between is passed over (LATER): from his back out behind him, round his right arm, in to his hand from before him.
  // hangs: from the stand-in of his hand, which hangs at his side; the real one is raised before his face as one leaves it.
  // (docs/concepts/giant-veteran/plan.js: a short hop to the shin, to the knee; once round him to his hip; under his arm to the back; round his side to the core; down to his hand; up to the shoulder.)
  const FLY={shin:{gift:.62},knee:{gift:.6},hip:{gift:.62,long:64,frame:'pelvis',dive:[[2000,230],[1050,80],[420,20]],via:[[-700,250,1500,.75],[-608,-993,1838],[134,-444,1499],[796,40,960],[1154,449,307],[1167,757,-346],[899,956,-866],[430,1056,-1136],[-127,1084,-1097],[-635,1075,-743],[-1004,1011,-110],[-1243,896,680],[-1575,765,1473],[-1950,660,2200],[-2060,560,2850],[-1860,480,3250],[-1500,410,3370],[-1180,340,3200]]},back:{gift:.6},core:{gift:.6},hand:{past:{back:{long:58,via:[[-250,0,-800,.8],[-1600,150,-1900],[-3100,0,-1650],[-4200,-250,-600],[-4600,-450,600]]}},gift:.6,long:48,frame:'waist',dive:[[1050,80],[420,20]],via:[[-250,40,950,.8],[-1300,560,2150],[-2650,120,2800],[-3900,-600,2300]]},shoulder:{gift:.6,ends:[.2,.7,.75,.95],hangs:{long:48,frame:'waist',dive:[[1050,80],[420,20]],via:[[-1000,150,500,.8],[-4300,-700,1700],[-3500,300,2800],[-2100,1300,3200],[-500,1900,3100],[700,2200,2500]]}}},FAR=150,LEAST=24,MOST=72;
  // A, B: {at: where one leaves, where one comes down, n: the way out there}, beside him (x to his left, y up, z ahead: m); how: FLY; near(x, y, z, s): metres to him there, s of the way (0..1) on. -> {P: points between them, L: how long (m), T: s}.
  // Round the upright line through his middle; pushed out until he is far enough at every point, then smoothed.
  // (Bit by bit: ways; at once: way.)
  function way(...a){const g=ways(...a);for(;;){const r=g.next();if(r.done)return r.value;}}
  function* ways(A,B,how={},near=()=>1e9){
    const a0=A.at.map((v,i)=>v+A.n[i]*190+(i===1?50:0)),b0=B.at.map((v,i)=>v+B.n[i]*210+(i===1?60:0)),ta=atan2(a0[0],a0[2]),ra=hypot(a0[0],a0[2]),rb=hypot(b0[0],b0[2]);let dt=atan2(b0[0],b0[2])-ta;dt-=2*PI*round(dt/2/PI);if(how.round)dt+=2*PI*how.round*(dt<0?-1:1);
    const wide=how.wide??0,flat=hypot(b0[0]-a0[0],b0[2]-a0[2]),bow=!how.round&&abs(dt)>.9||how.round,rough=hypot(b0[1]-a0[1],bow?abs(dt)*max(ra,rb):flat),n=max(6,min(18,ceil(rough/420))),F=how.far||FAR,R=[],Q=[];
    // (A short hop goes straight; a longer one along a bow.)
    const point=(i,r)=>{const s=i/(n-1),y=mix(a0[1],b0[1],s)+(how.lift||0)*sin(PI*s);if(!bow){const x=mix(a0[0],b0[0],s),z=mix(a0[2],b0[2],s),l=hypot(x,z)||1;return [x+x/l*r,y,z+z/l*r];}const t=ta+dt*(s*s*(3-2*s)*.5+s*.5),l=mix(ra,rb,s)+r;return [sin(t)*l,y,cos(t)*l];};
    for(let i=0;i<n;i++)R.push(i&&i<n-1?wide*sin(PI*i/(n-1)):0);
    for(let k=0;k<5;k++){for(let i=1;i<n-1;i++)for(let g=0;g<70;g++){const p=point(i,R[i]),a=point(i-1,R[i-1]),b=point(i+1,R[i+1]),mid=(q,k)=>near(...p.map((v,j)=>(v+q[j])/2),(i+k)/(n-1));/* (and half way to the points beside it) */if(near(...p,i/(n-1))>=F&&(i<2||mid(a,-.5)>=F*.8)&&(i>n-3||mid(b,.5)>=F*.8))break;R[i]+=40;yield;}if(k<3){const S=R.slice();for(let i=1;i<n-1;i++)R[i]=max(S[i],(S[i-1]+S[i+1])/2-10);}}
    for(let i=0;i<n;i++)Q.push(point(i,R[i]));let L=0;for(let i=1;i<n;i++)L+=hypot(...Q[i].map((v,j)=>v-Q[i-1][j]));return {P:Q,L,T:cl(13+L/150,LEAST,MOST)};
  }
  // Which way round the bird passes there, so that it goes on, or comes, from the side where its way lies: 1 or -1. (bird.js: round.)
  const turn=(at,s,p)=>(p[0]-at[0])*s[0]+(p[2]-at[2])*s[1]>=0?1:-1;
  // Where the bird passes, or stands, at a camp: at the brink of its floor: {part, at, n: away from the rock, s: along it, ledge: how far one may come down to its sides, behind it}. K: the rock there (journeyRock.at), comes: here it lets one down.
  function brink(q,c,comes,K){
    const n=(c.out||q.n).slice(),s=[n[1],-n[0]];if(c.at)return {part:c.part||q.part,at:c.at.map((v,k)=>v+(k===0?n[0]:k===2?n[1]:0)*(comes?1.5:2)),n,s,ledge:{side:[-2.5,2.5],out:[-2.5,.5]}};
    const l=q.ledges.find(l=>{const P=l.pts,a=P?P[0][0]:l.u-l.w,b=P?P[P.length-1][0]:l.u+l.w;return abs((P?P[P.length>>1][1]:l.v)-c.v)<1.6&&c.u>a-.5&&c.u<b+.5;}),w=max(K.high(c.u,c.v-.7),K.high(c.u-1,c.v-.7),K.high(c.u+1,c.v-.7)),a=l?l.pts?l.pts[0][0]:l.u-l.w:c.u-2.5,b=l?l.pts?l.pts[l.pts.length-1][0]:l.u+l.w:c.u+2.5,t=q.s[0]*s[0]+q.s[1]*s[1]>=0?1:-1,e=[(a+.7-c.u)*t,(b-.7-c.u)*t].sort((x,y)=>x-y).map(v=>max(-4,min(4,v)));
    return {part:q.part,at:[q.n[0]*w+q.s[0]*c.u,c.v,q.n[1]*w+q.s[1]*c.u],n,s,ledge:{side:e[1]-e[0]>1?e:[-1,1],out:[-max(1.6,min(2.4,(l&&l.d||2.6)-.6)),-1]}};
  }
  // THE FLIGHT from part a to part b, as bird.js wants it (bigBirdRules.POINTS); bit by bit. Told in the metres of the part it goes to (frame). He walks: its first points go along with the part it leaves, its last ones with the one it comes to, those between with `frame`: by asks where they are as it comes to each.
  const ENDS=[.10,.42,.58,.90],shares=(s,E=ENDS)=>{const a=1-ease(E[0],E[1],s),b=(1-a)*ease(E[2],E[3],s);return [a,1-a-b,b];};
  // o: {at: journeyRock.at, F: fullRules, mat(part, u), inv(part, u): 16 numbers: that part's metres -> beside him, and back, as he stands at the time u of his step, near(u, [x, y, z], most): metres to him then}.
  function* flight(a,b,o){
    const {F}=o,how={...FLY[b.id]||{},...a.last.standin&&(FLY[b.id]||{}).hangs||{},...((FLY[b.id]||{}).past||{})[a.id]||{}/* (another way when a part in between is passed over) */,...b.q.flight||{}},qa=a.last,qb=b.q,A=brink(qa,qa.camps[qa.camps.length-1],false,qa.outline?o.at(qa):null),C=brink(qb,qb.camps[0],true,qb.outline?o.at(qb):null),frame=how.frame||C.part,S6=[0,1,2,3,4,5].map(k=>F.DOWN+2*F.OWN*k/6),u0=S6[0],into=(n,v,way)=>way?F.way(o.inv(frame,u0),F.way(o.mat(n,u0),v)):F.spot(o.inv(frame,u0),F.spot(o.mat(n,u0),v)),back=(n,v)=>F.spot(o.inv(n,u0),F.spot(o.mat(frame,u0),v));
    const NAMES3=[A.part,frame,C.part],thrice=p=>[back(A.part,p),p,back(C.part,p)],blend=(l,s,f)=>{const k=shares(s,how.ends),r=[0,0,0];for(let j=0;j<3;j++)if(k[j]>0){const q=f(NAMES3[j],l[j]);for(let i=0;i<3;i++)r[i]+=q[i]*k[j];}return r;},
      most=(how.far||FAR)+1,close=(x,y,z,s)=>{let d=most;const l=thrice([x,y,z]);for(const u of S6){d=min(d,o.near(u,blend(l,s,(n,p)=>F.spot(o.mat(n,u),p)),d));if(d<most-1)break;}return d;},from=into(A.part,A.at),told=(say,ts,T)=>{const l=how.via.length,N=l+how.dive.length,t=i=>ts?ts[i]:T*(.06+.88*i/N);return [...how.via.map(([x,y,z,k=0],i)=>{const p=say(frame,t(i)).spot([x,y,z]),f=k&&say(A.part,t(i)).spot(A.at);return k?p.map((v,j)=>v+k*f[j]):p;}),...how.dive.map(([d,h],i)=>{const g=say(C.part,t(l+i)),to=g.spot(C.at),n=unit(g.way([C.n[0],0,C.n[1]]));/* (each as that part stands as the bird comes there: a hand swings 1 km in a few seconds) */return [to[0]+n[0]*d,to[1]+h,to[2]+n[2]*d];})];},w=how.via?{P:null,L:0,T:how.long}:yield* ways({at:into(A.part,A.at),n:unit(into(A.part,[A.n[0],0,A.n[1]],true))},{at:into(C.part,C.at),n:unit(into(C.part,[C.n[0],0,C.n[1]],true))},how,close),stood=n=>({spot:p=>into(n,p),way:v=>into(n,v,true)}),P=qb.fly||w.P||told(stood,null,how.long),T=how.long||w.T,L3=P.map(thrice),N=P.length-1,by=how.via&&!qb.fly?told:(say,ts,T)=>L3.map((l,i)=>blend(l,i/N,(n,p)=>say(n,ts?ts[i]:T*(.08+.84*i/N)).spot(p)));
    return {part:frame,long:T,L:w.L,slow:how.gift?[[T*how.gift,2.2,22]]:[],from:{...A,side:0,out:8,turn:turn(A.at,A.s,back(A.part,P[0]))},to:{...C,side:0,out:5.5,turn:-turn(C.at,C.s,back(C.part,P[P.length-1]))},P,by,things:how.gift?[{kind:'gift',t:T*how.gift-.2,side:-2.4,up:.5}]:[]};
  }
  // How much of the light of the next part is there, t s after the bird has taken one, T: how long it flies. (Never at once: from the third second to six before the wall.)
  const dawns=(t,T)=>ease(3,max(9,T-6),t);

  // ---------- the card at the end of a part ----------
  // Where each is on his picture (docs/concepts/giant-veteran/plan.js: map; of 381 x 412).
  const MAP={W:381,H:412,ride:[86,397],foot:[152,381],shin:[146,330],knee:[140,276],hip:[182,214],back:[226,138],core:[187,150],hand:[270,196],shoulder:[262,66]};
  const time=s=>{s=max(0,floor(s));const h=floor(s/3600),m=floor(s/60)%60,p=v=>String(v).padStart(2,'0');return h?`${h}:${p(m)}:${p(s%60)}`:`${m}:${p(s%60)}`;};
  function card({id,title,t,falls,end}){const [x,y]=MAP[id];return `<div class="him"><img src="assets/veteran-him.jpg" alt=""><i style="left:${(x/MAP.W*100).toFixed(1)}%;top:${(y/MAP.H*100).toFixed(1)}%"></i></div><div class="tell"><b>${title}</b><span>Time ${time(t)}</span><span>${falls} ${falls===1?'fall':'falls'}</span>${end?`<small>${end}</small>`:''}</div>`;}

  // ---------- before a part is there ----------
  // Where his trees may not stand on it, told by its numbers alone (its rock is not made yet): [[u, v, w, own] ..]. own 1: only what stands on this part of him, 2: only what other parts bring by (trees.js).
  function bare(q){
    const l=[];if(!q.H||!q.outline)return l;const P=q.outline,u0=min(...P.map(p=>p[0]))-16,u1=max(...P.map(p=>p[0]))+16,v0=min(...P.map(p=>p[1]))-16,v1=max(...P.map(p=>p[1]))+16,at=smooth(q),A=q.armour&&q.armour.rock?smooth(q.armour.rock):at,B=q.armour&&q.armour.area,[a0,a1,b0,b1]=B?[min(u0,B[0]-B[2]*1.4),max(u1,B[0]+B[2]*1.4),min(v0,B[1]-B[3]*1.25),max(v1,B[1]+B[3]*1.15)]:[u0,u1,v0,v1];
    for(let u=a0;u<=a1;u+=9)for(let v=b0;v<=b1;v+=9){const w=(u>u0&&u<u1&&v>v0&&v<v1?at:A)(u,v);for(const o of [-14,0,14])l.push([u,v,w+o,1]);}
    for(let v=v0;v<=v1;v+=22)for(const o of [4,18,32])l.push([q.mid,v,at(q.mid,v)+o,2]);return l;
  }
  // His smooth surface there, straight between its numbers.
  const smooth=({H,u0,v0,g,nu,nv})=>(u,v)=>{const a=cl((u-u0)/g,0,nu-1.001),b=cl((v-v0)/g,0,nv-1.001),i=a|0,j=b|0,x=a-i,y=b-j,o=j*nu+i;return (H[o]*(1-x)+H[o+1]*x)*(1-y)+(H[o+nu]*(1-x)+H[o+nu+1]*x)*y;};
  // One number for all that tells its form (veteran-saplings.js: is that list still true?).
  function sum(q){let h=0x811c9dc5;const t=JSON.stringify(['H','outline','mid','half','rim','over','leans','seed','lines','bumps','pits','tiers','faces','ledges','below','brows','hollows','holes','stones','steps','saplings'].map(k=>q[k]||0));for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return (h>>>0).toString(36);}
  // Where one stands at a camp, about, by the numbers alone.
  function about(q,i=0){const c=q.camps[i];if(c.at)return spot(q,c);const w=smooth(q)(c.u,c.v)-1;return {part:q.part,at:[q.n[0]*w+q.s[0]*c.u,c.v+.05,q.n[1]*w+q.s[1]*c.u],yaw:atan2(q.n[0],q.n[1]),pitch:.42};}
  // A camp that is told as a place: {at, out, yaw}.
  function spot(q,c){const o=c.out||q.n||[0,1];return {part:c.part||q.part,at:[c.at[0],c.at[1]+.05,c.at[2]],yaw:c.yaw??atan2(-o[0],-o[1]),pitch:c.pitch??.05};}
  return {CHAIN,ORDER,LATER,CALM,calm,NAMES,LIGHT,FLY,FAR,MAP,KEY,ease,mix,unit,light,between,sheet,fill,plain,floor0,parts,clean,keep,begins,next,upto,way,brink,flight,turn,dawns,time,card,ways,sum,bare,smooth,about,spot};
})();
if(typeof module!=='undefined')module.exports={frameRules};
