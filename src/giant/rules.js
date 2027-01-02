'use strict';
// CLIMBING THE WHOLE GIANT (?level=full): the numbers, pure (Node-tested). His walk while you are on him, going over from one part of him to the next, the origin that comes along with you, the readout, the places.
const giantMore=[];   // what the files of his rocks (more-*.js) put into him, read by giant.js
const fullRules=(()=>{
  const {min,max,abs,floor,ceil,sqrt,round,hypot}=Math;
  // HIGH: how high he is by his measure (m), PEAK: the top of his head as he stands upright (his rock there, measured). STEP: one step while you are on him (s); his own walk has 3 of his seconds for it (giantWalk.STEP).
  const HIGH=10000,PEAK=9871,STEP=17.6/* STAND18: was 14: between DOWN and the next UP he now stands still for 18 s (was 13.5), a whole step is 35.2 s; the three pulls are as strong as they were (carry.js) */,OWN=3,PACE=OWN/STEP;

  // ---------- he walks, he stops ----------
  // He can only stop with both feet down: DOWN: so long after a heel lands (his seconds) that foot lies flat, and the leg over it stands straight. BRAKE: he slows down over so much of his time; START: s to be back at his pace.
  const DOWN=.115*2*OWN,BRAKE=.9,START=5;
  // walk: {u: his time, rate: 0 .. 1, go: he shall walk, to: where he stops, or null}. leg: 'L', 'R': only on that foot, '': on either (his left heel lands at 0, 6 .., the right one at 3, 9 ..).
  const stop=(u,leg='')=>{const T=leg?2*OWN:OWN,o=DOWN+(leg==='R'?OWN:0);return o+T*ceil((u+BRAKE*.8-o)/T);};
  const goes=(w,dt)=>w.tempo?w.tempo.ahead(w.u,w.rate*dt):w.u+PACE*w.rate*dt;// MOVES: w.tempo: his walk of this part (his-moves.js)
  function walk(w,dt,leg=''){
    if(w.go){w.to=null;w.rate=min(1,w.rate+dt/START);w.u=goes(w,dt);return w;}
    if(w.rate<=0){w.to=null;return w;}
    if(w.to===null)w.to=stop(w.u,leg);
    const left=w.to-w.u;w.rate=left>BRAKE?min(1,w.rate+dt/START):min(w.rate,max(.012,sqrt(max(0,left)/BRAKE)));w.u=goes(w,dt);
    if(w.to-w.u<2e-4){w.u=w.to;w.rate=0;w.to=null;}
    return w;
  }
  // s until he stands, as he goes now.
  const until=w=>w.rate<=0?0:w.to===null?NaN:max(0,(w.to-w.u-BRAKE)/PACE)+2*min(BRAKE,w.to-w.u)/PACE;

  // ---------- where his next foot comes down ----------
  // His sole on the ground: a line round it, metres from where that ankle stands (x to his left, z ahead), for his left foot; the right one is its mirror. (Heel, outer side, small toes .. great toe, inner side.)
  const SOLE=[[0,-620],[250,-560],[430,-400],[480,-150],[500,150],[530,500],[560,900],[570,1200],[460,1290],[320,1390],[110,1480],[-120,1560],[-380,1590],[-590,1540],[-620,1200],[-560,800],[-460,400],[-440,100],[-450,-200],[-400,-420],[-230,-570]];
  // u: his time (walk.u); n: 0 the next one, 1 the one after it .. (-1: the last one). Of a foot: {leg, x, z: where its ankle comes to stand (his place on the plain as he is now, metres: z ahead of him), turn: which way it looks (rad to his left), outline: [[x, z]..] on the plain,
  // lands: s until the heel touches (below 0: ago), flat: s until all of it lies there, lifts: s until its heel goes up, off: s until it leaves the ground; stands: how long it lies flat (s)}. Seconds as he walks at his full pace.
  function footfall(u,n=0){
    const W=giantWalk,j=floor(u/OWN)+1+n,left=((j%2)+2)%2===0,m=left?1:-1,K=HIGH/1000,x=W.SIZE.hip[0]*m*K,z=(j*W.LENGTH+W.LEAD-W.gone(u))*K,at=k=>(j*OWN+k*2*OWN-u)/PACE;
    return {leg:left?'L':'R',step:j,x,z,turn:0,outline:SOLE.map(([a,b])=>[x+a*m,z+b]),lands:at(0),flat:at(W.FLAT),lifts:at(W.LIFT),off:at(W.STANCE),stands:(W.LIFT-W.FLAT)*2*STEP};
  }
  // ---------- under the parachute ----------
  // Kilometres of air: with nothing within DEEP m below you, you sink SINK m/s faster; the last SOFT m as in any room. air: m of air below (as far as one can tell).
  const SOFT=14,DEEP=36,SINK=17,sink=air=>{const k=max(0,min(1,(air-SOFT)/(DEEP-SOFT)));return SINK*k*k*(3-2*k);};
  // ---------- the origin comes along ----------
  // Your place in the frame is kept near the middle of LOW .. TOP upwards and within SIDE sideways, by whole steps of GRID m; null: stay.
  const LOW=40,TOP=220,SIDE=96,GRID=64;
  function shift(p){
    const near=(v,mid,lo,hi)=>v<lo||v>hi?GRID*round((v-mid)/GRID):0,d=[near(p.x,0,-SIDE,SIDE),near(p.y,(LOW+TOP)/2,LOW,TOP),near(p.z,0,-SIDE,SIDE)];
    return d[0]||d[1]||d[2]?d:null;
  }
  // ---------- going over ----------
  // m: old frame -> new frame, 16 numbers by columns (THREE.Matrix4.elements). A place, a direction.
  const spot=(m,[x,y,z])=>[m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]],way=(m,[x,y,z])=>[m[0]*x+m[4]*y+m[8]*z,m[1]*x+m[5]*y+m[9]*z,m[2]*x+m[6]*y+m[10]*z];
  // A view (yaw, pitch, roll as the camera's 'YXZ') in the new frame: the same picture.
  function view(m,yaw,pitch,roll){
    const {sin,cos,atan2,asin}=Math,sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch),sr=sin(roll),cr=cos(roll);
    // The camera's axes, turned: x right, y up, z back.
    const X=way(m,[cy*cr+sy*sp*sr,cp*sr,-sy*cr+cy*sp*sr]),Y=way(m,[-cy*sr+sy*sp*cr,cp*cr,sy*sr+cy*sp*cr]),Z=way(m,[sy*cp,-sp,cy*cp]);
    return {pitch:asin(max(-1,min(1,-Z[1]))),yaw:atan2(Z[0],Z[2]),roll:atan2(X[1],Y[1])};
  }

  // ---------- the places ----------
  // title: what the screen says, name: after 'since'; part ('': the plain), at: your feet, in that part's metres (the plain: in front of him as he stands); yaw, pitch: where you look; high: how high it is on him (m).
  const PLACES=[
    {id:'grass',title:'The grass before his foot',name:'the grass',part:'',at:[772,1,2575],yaw:.1,pitch:.62,high:0},
    {id:'foot',title:'On his foot',name:'the foot',part:'footL',at:[9.3,55.4,584.3],yaw:3.1,pitch:-.05,high:775},
    {id:'shin',title:'His shin',name:'the shin',part:'shinL',at:[185.6,-1491.1,548.6],yaw:.35,pitch:.1,high:1590},
    {id:'knee',title:'Below his knee',name:'the knee',part:'shinL',at:[-186.8,479.4,453.7],yaw:.8,pitch:.3,high:3560},
    {id:'thigh',title:'His thigh',name:'the thigh',part:'thighL',at:[-276.1,-1005.4,493],yaw:1.2,pitch:.3,high:4494},
    {id:'hip',title:'The long stone at his hip',name:'the hip',part:'pelvis',at:[835.6,725.6,149.1],yaw:6.6,pitch:.3,high:6376},
    {id:'core',title:'The old root over his open middle',name:'the open middle',part:'chest',at:[757.3,-75.3,140.8],yaw:1.2,pitch:.35,high:6794},
    {id:'chest',title:'His chest',name:'the chest',part:'chest',at:[295.9,1063.4,690.6],yaw:1.6,pitch:.25,high:7933},
    {id:'shoulder',title:'His shoulder',name:'the shoulder',part:'chest',at:[903.5,1846.9,-428],yaw:4.4,pitch:.3,high:8717},
    {id:'neck',title:'Where neck and head meet',name:'the neck',part:'head',at:[681.5,281.2,52.6],yaw:2.9,pitch:.3,high:9111},
    {id:'head',title:'His head',name:'the head',part:'head',at:[624.7,513.9,51.3],yaw:2.9,pitch:.3,high:9343},
    {id:'top',title:'The top of his head',name:'the top',part:'head',at:[89.6,1041,-211.3],yaw:3.14,pitch:-.1,high:9871},
  ];

  // ---------- the readout ----------
  const time=s=>{s=max(0,floor(s));const h=floor(s/3600),m=floor(s/60)%60,q=s%60,two=v=>String(v).padStart(2,'0');return h?h+':'+two(m)+':'+two(q):m+':'+two(q);};
  const many=v=>{const n=round(v);return n>=1000?floor(n/1000)+' '+String(n%1000).padStart(3,'0'):String(n);};
  const long=s=>!isFinite(s)?'':s<90?'1 min':s<5400?round(s/60)+' min':floor(s/3600)+' h '+String(round(s%3600/60)%60).padStart(2,'0')+' min';
  // One stretch: from where a key put you on. {name, from: height there, top: the highest since, t: s climbed}.
  const stretch=(name,h)=>({name,from:h,top:h,t:0});
  // m a minute over a stretch (null: too short to say).
  const pace=q=>q.t<20||q.top-q.from<3?null:(q.top-q.from)/q.t*60;
  // h: how high you are on him; t: s climbed, all in all; q: this stretch.
  function tell(h,t,q){const v=pace(q);return {high:many(h),of:many(PEAK),time:time(t),pace:v===null?'':v.toFixed(v<10?1:0),left:v===null?'':long(max(0,PEAK-h)/v*60),since:q.name,up:many(q.top-q.from),took:time(q.t)};}
  return {sink,PLACES,SOLE,footfall,HIGH,PEAK,STEP,OWN,PACE,DOWN,BRAKE,START,walk,stop,until,LOW,TOP,SIDE,GRID,shift,spot,way,view,time,many,long,stretch,pace,tell};
})();
if(typeof module!=='undefined')module.exports={fullRules};
