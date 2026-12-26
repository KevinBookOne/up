'use strict';
// What the climber of AUTOPLAY (auto-climb.js, key P) is told of a climb with borders (edge-leg.js): its rests one after the other, and points on the bare rock between them. Pure (Node-tested).
// o.wait(rest): whether it stays there still (to have all its energy again). o.route: [rest's number, or [bearing, height of your feet] of a point on the way, ..].
function edgeAuto(level,o={}){
  const L=level,E=edgeLeg,{hypot,min,max,round}=Math,ROUTE=(o.route||[[8,2.4],[17,7.5],[27,10.6],[42,12],[49,12.4],1,[60,13.2],[72,13.4],[86,13.6],[100,13.6],[113,13.5],2,[127,15.3],[138,15.4],[149,15.8],[160,17.4],[168,19.8],[171,24],3,[171.5,27.2],[178,29],[190,31],[206,31.8],[219,31.9],[226,31.8],4,[239,33.1],[249,33.3],[262,33.6],[277,34],[291,34.4],[305,34.8],[316,35.2],5,[331,38],[337,40.5],6]).map(q=>{
    if(typeof q==='number'){const l=L.LEDGES[q];return {rest:q,f:l.f,x:l.x,y:l.y,z:l.z,w:(L.RESTS[q]||{}).w||.8,i:q,top:q===L.LEDGES.length-1};}
    const w=L.wallAt(...q);return {rest:-1,f:q[0],x:w.x+w.n[0]*.5,y:q[1],z:w.z+w.n[2]*.5,w:.7,by:true};});
  const M=E.M,far=(q,f,y)=>{const d=(q.f-f)*M,r=360*M;return hypot(d-r*round(d/r),q.y-y);},live={},at=p=>Math.atan2(p.x,-p.z)/E.deg;
  // n: which one is next. After a fall: the one after the nearest that is not higher than you are.
  let n=0,fell=false,free=-1;
  function follow(p,stands){
    const f=at(p),y=p.y;let l=L.ledgeAt(p);
    if(l>=0){const i=ROUTE.findIndex(q=>q.rest===l);n=l===0?0:i>=0?i+1:n;fell=false;}
    else if(!stands&&fell){let b=1e9;ROUTE.forEach((q,i)=>{const d=far(q,f,y)+(q.y>y+1.5?3:0);if(d<b){b=d;n=i;}});fell=false;}
    // (A point is behind you once you are abreast of it on the line to it.)
    while(n<ROUTE.length-1&&ROUTE[n].by&&left(n,f,y)<.8)n++;
    n=min(n,ROUTE.length-1);
  }
  const turn=d=>d-360*round(d/360);
  function left(i,f,y){const a=ROUTE[i-1]||L.LEDGES[0],b=ROUTE[i],u=turn(b.f-a.f)*M,v=b.y-a.y,l=hypot(u,v)||1;return (turn(b.f-f)*M*u+(b.y-y)*v)/l;}
  let you=null;
  function next(){if(you)follow(you,!!you.ground);const q=ROUTE[n];for(const k of ['x','y','z','w','top','i'])live[k]=q[k];return live;}
  return {route:ROUTE,live,get n(){return n;},fell(){fell=true;free=-1;},coming:()=>null,task:()=>null,stand:()=>0,
    left(){
      if(!you)return Infinity;next();const l=you.ground?L.ledgeAt(you):-1;if(l<0)free=-1;else if(l!==free){if(o.wait&&o.wait(l))return 0;free=l;}return Infinity;},goal(p){you=p;return next();},
    at(p){const i=L.ledgeAt(p);return i<0?null:{...L.LEDGES[i],i};},done:p=>L.ledgeAt(p)===L.LEDGES.length-1,
    wall(p){const f=at(p),q=E.on(f,p.y);return {x:q.nx,z:q.nz};},
    // (Not close to iron, where a pick would slip off.)
    near(q){const a=L.armour(Math.atan2(q.x,-q.z)/E.deg,q.y);return a.d<.35?1.2:0;}};
}
