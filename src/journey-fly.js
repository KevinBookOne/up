'use strict';
// THE TWO FLIGHTS OF THE JOURNEY (?level=journey): from the ring at the end of the knee once all round him to his hip; from his shoulder round his head to his chin. Pure (Node-tested: journey-walk-tests.js); the ring itself: ring-play.js.
// All is told in the frame of one part of him (frame), and asked again at each step: he walks on meanwhile. The ways go near him, but at least 60 m clear of all of him in every moment of his step (journey-clear.js, tests/record/ways/flight.js), and come in from straight ahead of him.
const journeyFly=(()=>{
  const {hypot,min,abs,sin,cos,exp,PI,atan2}=Math,unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l);};
  // from: the wall at whose end the ring stands, or a place (part, at: its stone's top); to: the wall at whose start one comes down. out: which way it throws one (of the frame). by: what one flies through: [part, x to his left, y up, z ahead, k] (m from its joint) ..; k: so much of it (0..1) goes round with his look (NECK: about there) 
  // dive: [how far before the landing, how high over it] ..; long: s; look: what one looks at (part, place), gaze: how much of the look it gets.
  const WAYS={
    // From before his right knee up across his front, in between his left arm and his waist, behind his back past the stones of his core, out between his right arm and his waist, far out before him: there he is as a whole; and in.
    hip:{frame:'pelvis',from:'knee',to:'hip',out:[-.5,.35,.79],by:[['ring',-330,60,1000,0.75],['pelvis',-608,-993,1838],['pelvis',134,-444,1499],['pelvis',796,40,960],['pelvis',1154,449,307],['pelvis',1167,757,-346],['pelvis',899,956,-866],['pelvis',430,1056,-1136],['pelvis',-127,1084,-1097],['pelvis',-635,1075,-743],['pelvis',-1004,1011,-110],['pelvis',-1243,896,680],['pelvis',-1575,765,1473],['pelvis',-1950,660,2200],['pelvis',-2060,560,2850],['pelvis',-1860,480,3250],['pelvis',-1500,410,3370],['pelvis',-1180,340,3200]],dive:[[2000,230],[1050,80],[420,20]],long:52,look:['pelvis',0,1000,0],gaze:.72},
    // From his left shoulder behind his head, in between it and the high machines on his back, past his face, round once more and higher, far out before him, and in to his chin, wherever he looks then.
    head:{frame:'chest',from:{part:'chest',at:[903.5,1847,-428]},to:'head',out:[-.2,.3,-.93],by:[['chest',619,2010,-663],['chest',17,2136,-746],['chest',-550,2283,-649],['chest',-960,2370,-309],['chest',-1087,2383,215],['chest',-928,2388,747],['chest',-518,2448,1114],['chest',9,2552,1219],['chest',505,2664,1036],['chest',835,2755,647],['chest',924,2805,158],['chest',748,2799,-308],['chest',339,2783,-624],['chest',-190,2787,-702,0.2],['chest',-676,2783,-462,0.45],['chest',-1038,2761,88,0.7],['chest',-1289,2745,802,0.88],['chest',-1416,2720,1500,1],['chest',-1416,2590,1950,1],['chest',-1291,2470,2340,1],['chest',-956,2370,2570,1],['chest',-576,2290,2570,1],['chest',-241,2210,2340,1]],dive:[[1200,150],[700,55],[330,14]],long:46,look:['head',-60,420,120],gaze:.72},
  };
  const HIGH=2.3,STONE=.3,NECK=[0,1960,120],WITH=[.5,.4,.9,.6];
  // Where the ring stands: [x, y, z], in its part's metres.
  const stand=(q,W,JR)=>typeof q.from==='string'?(()=>{const w=W.find(o=>o.id===q.from),S=JR.at(w),o=S.door.out+2.5,{u,v}=w.door;return {part:w.part,at:[w.n[0]*o+w.s[0]*u,v+STONE,w.n[1]*o+w.s[1]*u]};})():{part:q.from.part,at:[q.from.at[0],q.from.at[1]+STONE,q.from.at[2]]};
  // The points of a way. at(t): {inC(part, place), dirC(part, way)}: told in the frame, as he stands t s after the throw; ts: when one comes to each point: there it is as he stands THEN (null: all as he stands now).
  // go, end: the moments (s after the throw) its first and its last points are of. -> {P: the points, out, into, a: the ring's stone, e: where one comes down, turn: how far round him (degrees, to his left: more than 0)}.
  function course(which,W,JR,at,start,ts=null,go=0,end=ts?ts[ts.length-1]:0){
    const q=WAYS[which],s=stand(q,W,JR),when=i=>at(ts?ts[i]:0),last=at(end),f=last.dirC('head',[0,0,1]),g=last.dirC('chest',[0,0,1]),look=atan2(f[0],f[2])-atan2(g[0],g[2]);
    const by=([part,x,y,z,k],{inC})=>{if(part==='ring'){const r=inC(s.part,s.at);return [x+k*r[0],y+k*r[1],z+k*r[2]];}if(!k)return inC(part,[x,y,z]);const c=cos(k*look),d=sin(k*look),X=x-NECK[0],Z=z-NECK[2];return inC(part,[NECK[0]+X*c+Z*d,y,NECK[2]+Z*c-X*d]);};
    const A=first(which,W,JR,at(go)),E=landed(which,W,JR,at(end),start),P=[A.p,...q.by.map((p,i)=>by(p,when(i+1))),...E.P];
    let turn=0;for(let i=1;i<P.length;i++){const d=atan2(P[i][0],P[i][2])-atan2(P[i-1][0],P[i-1][2]);turn+=d-2*PI*Math.round(d/(2*PI));}
    return {P,out:unit(q.out),into:E.into,a:A.a,e:E.e,turn:turn*180/PI};
  }
  // Its first point; its last ones, before the wall one comes down at.
  const first=(which,W,JR,{inC})=>{const s=stand(WAYS[which],W,JR),a=inC(s.part,s.at);return {a,p:[a[0],a[1]+HIGH,a[2]]};};
  const landed=(which,W,JR,{inC,dirC},start)=>{const q=WAYS[which],w=W.find(o=>o.id===q.to),v=dirC(w.part,[w.n[0],0,w.n[1]]),n=unit([v[0],0,v[2]])/* (level, however he holds his head) */,e=inC(w.part,start?start.at:landing(w,JR));return {e,P:[...q.dive.map(([o,h])=>[e[0]+n[0]*o,e[1]+h,e[2]+n[2]*o]),[e[0],e[1]+HIGH,e[2]]],into:unit([-n[0],-.06,-n[2]])};};
  // The way as it will be flown from now on: he walks meanwhile, so each point is where it will be as one comes to it. RR: ringRules. -> {ts, now(t): as course, t s after the throw}.
  // WITH: at first one goes along with his leg, for so long wholly, then ever less (s); in the last seconds with what one comes down on, in the same way: so nothing of it comes near sideways.
  function plan(which,W,JR,see,start,RR){
    // (How he stands at one moment is asked for several times while the way is made: found out once.)
    const M=new Map(),at=t=>{let s=M.get(t);if(!s)M.set(t,s=see(t));return s;};
    const T=WAYS[which].long,all=RR.come(T,T),soft=(t,a,b)=>t<a?t:a+b*(1-exp(-(t-a)/b)),go=t=>soft(t,WITH[0],WITH[1]),end=t=>T-soft(T-t,WITH[2],WITH[3]);let ts=null,c=course(which,W,JR,at,start);
    for(let r=0;r<4;r++){const S=[0];for(let i=1;i<c.P.length;i++)S.push(S[i-1]+hypot(...c.P[i].map((v,k)=>v-c.P[i-1][k])));const L=S[S.length-1];ts=S.map(s=>{let a=0,b=T;for(let i=0;i<22;i++){const m=(a+b)/2;if(RR.come(m,T)/all<s/L)a=m;else b=m;}return (a+b)/2;});ts[0]=0;ts[ts.length-1]=T;if(r<3)c=course(which,W,JR,at,start,ts,go(9),end(0));}
    const n=WAYS[which].by.length+1;let g0=go(9),e0=end(0);
    return {...c,ts,now(t){const g=go(t),e=end(t);if(abs(g-g0)>1e-5){g0=g;const f=first(which,W,JR,see(g));c.P[0]=f.p;c.a=f.a;}if(abs(e-e0)>1e-5){e0=e;const l=landed(which,W,JR,see(e),start);for(let i=0;i<l.P.length;i++)c.P[n+i]=l.P[i];c.e=l.e;c.into=l.into;}return c;}};
  }
  // Where one comes down: on the first ledge of a wall (journey.js: tripRules.start).
  function landing(w,JR){const S=JR.at(w),l=w.ledges[0],at=S.place(l.u,l.v+.5,min(1.5,l.d*.5));at[1]=l.v+.05;return at;}
  return {WAYS,course,plan,stand,landing,STONE,HIGH};
})();
if(typeof module!=='undefined')module.exports={journeyFly};
