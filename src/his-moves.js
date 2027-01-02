'use strict';
// MOVES: HOW OFTEN HE MOVES AND HOW FAR HE DRAGS YOU, for each part of him (?level=veteran; two bars of the level editor; the owner, 2 January 2027).
// It stands in the map of a part as a thing of its own: {id: 'moves', still, drag}. still: so long he stands still between his DOWN and his next UP (s, as the gauge counts it); drag: so far you slide at UP and DOWN with both picks firm in the rock (m).
// His three pulls are carry.js's: as long and as hard as ever. What goes faster or slower is his walk, and with it when they come; what grows is how far they move you, and, up to twice, what that costs.
const hisMoves=(()=>{
  const {min,max,abs,floor}=Math;
  // FIRST: what a part has as long as its map says nothing; ELSE: his other parts (no bars there), as it was. TODAY: metres with both picks as carry.js alone makes them (UP 1.5, DOWN 2.1).
  const TODAY=1.8,ELSE={still:20,drag:TODAY},FIRST={scar:{still:20,drag:3.5},shin:{still:20,drag:3.5}/* (5 from 2 January 2027, 01:12, until the owner had it set back at 09:38) */,knee:{still:20,drag:3.5}},STILL=[2,30],DRAG=[0,8],cl=(v,[a,b],or)=>Number.isFinite(+v)?min(b,max(a,+v)):or;
  const has=q=>!!q&&!!FIRST[q.id];
  // What holds on the wall q with these things in its map.
  function of(q,things){const f=q&&FIRST[q.id];if(!f)return ELSE;const e=things&&things.find(e=>e.id==='moves');return e?{still:cl(e.still,STILL,f.still),drag:cl(e.drag,DRAG,f.drag)}:f;}

  // A CAMP IS A SAFE PLACE (carry.js: CAMP): its floor, so far aside of the spot one is set down on (its fire stands up to 2.3 m from there), so far under and over it (m).
  const CAMP=[4.5,1.6,2],camp=(q,u,v)=>!!q.camps&&q.camps.some(c=>abs(u-c.u)<=CAMP[0]&&v-c.v>=-CAMP[1]&&v-c.v<=CAMP[2]);

  // ---------- when his moves come ----------
  // AFTER: the gauge's bar begins so long after his DOWN has begun (s). NEXT: never less from UP to FORWARD, from FORWARD to DOWN (s): so the one is over, and the next one is told before it comes (carry.js: tell, WARN).
  const AFTER=4,NEXT=[3.6,4.1],ROUND=6;
  // His walk so that he stands still for so long: {secs(a, b): s from the moment a of his time to b; ahead(u, s): his time s seconds after u}. beats: body.BEATS, own: when that foot comes down (0: the left one, 3: the right one).
  // Between the beginnings of his moves his pace changes softly (a smooth curve through them); where all four stretches are as long as an even walk makes them it is one.
  function tempo(still,beats,own=0){
    const [a,b,c]=beats.map(q=>q[0]),U=[a,b,c,a+ROUND],all=still+AFTER,P=(a+ROUND-c)/all,D=[max((b-a)/P,NEXT[0]),max((c-b)/P,NEXT[1]),all],T=[0,D[0],D[0]+D[1],D[0]+D[1]+D[2]],LONG=T[3],V=D.map((d,i)=>(U[i+1]-U[i])/d),m=[0,1,2].map(i=>{const p=V[(i+2)%3],q=V[i],d=D[(i+2)%3],e=D[i],x=2*e+d,y=e+2*d;return (x+y)/(x/p+y/q);});m.push(m[0]);
    const u1=t=>{const i=t<T[1]?0:t<T[2]?1:2,h=D[i],s=(t-T[i])/h,r=1-s;return U[i]*(1+2*s)*r*r+h*m[i]*s*r*r+U[i+1]*s*s*(3-2*s)-h*m[i+1]*s*s*r;};
    const t1=u=>{const i=u<U[1]?0:u<U[2]?1:2;let x=T[i],y=T[i+1];for(let k=0;k<46;k++){const z=(x+y)/2;if(u1(z)<u)x=z;else y=z;}return (x+y)/2;};
    const t=u=>{const k=floor((u-own-a)/ROUND);return k*LONG+t1(u-own-k*ROUND);},back=s=>{const k=floor(s/LONG);return own+k*ROUND+u1(s-k*LONG);};
    return {still,LONG,D,secs:(a,b)=>t(b)-t(a),ahead:(u,s)=>s?back(t(u)+s):u};
  }
  const even=pace=>({even:true,secs:(a,b)=>(b-a)/pace,ahead:(u,s)=>u+s*pace});
  // From one to the other: k: 0..1 how much of it is done.
  const mixed=(a,b)=>{const o={k:0,secs:(x,y)=>a.secs(x,y)*(1-o.k)+b.secs(x,y)*o.k,ahead:(u,s)=>a.ahead(u,s)*(1-o.k)+b.ahead(u,s)*o.k};return o;};

  // ---------- in the running level ----------
  // body: full-room.js. SOFT: s a change of his pace takes, as one comes to the next part; never while he moves, or is about to.
  const SOFT=1.5;
  function play(level,body){
    const B=body.S,w=B.walk,M=body.jolts.M.S,F=fullRules,C=carryRules,EVEN=even(F.PACE);let id='',last=NaN,to=null,mix=null,at=0;const S={still:ELSE.still,drag:TODAY,changes:0};
    const edits=()=>typeof level.edits!=='undefined'&&level.edits&&level.edits.E||null,things=q=>{const E=edits();return E&&E.part&&E.list&&E.part.wall===q.id?E.list.things:q.movesOf;};
    const made=(q,n)=>abs((body.BEATS[0][0]+ROUND-body.BEATS[2][0])/F.PACE-AFTER-n.still)<.05?EVEN:tempo(n.still,body.BEATS,/R$/.test(q.part)?F.OWN:0);
    const use=t=>{w.tempo=t===EVEN?null:t;mix=null;},next=t=>{let n=1e9;for(const l of [0,F.OWN])for(const [b] of body.BEATS)n=min(n,t.secs(w.u,w.u+(((b+l-w.u)%ROUND)+ROUND)%ROUND));return n;};
    function step(dt){
      const q=B.wall;if(!q)return;const n=of(q,things(q)),key=q.id+'|'+n.still,quiet=!M.moves.length;
      const put=!id||B.wait||!(w.rate>0)||abs(w.u-last)>.5||key!==id&&id.split('|')[0]===q.id;// (set down somewhere, or a bar was moved: at once)
      if(key!==id){id=key;to=made(q,n);if(!put)S.changes++;}
      if(to){const was=w.tempo||EVEN;if(put){use(to);to=null;}else if(to===was||to===EVEN&&!w.tempo&&!mix)to=null;
        else if(!mix){if(quiet&&min(next(was),next(to))>C.WARN+SOFT+.1){mix=mixed(was,to);at=0;w.tempo=mix;}}
        else{at=min(1,at+dt/SOFT);mix.k=at*at*(3-2*at);if(at>=1){use(to);to=null;}}}
      if(quiet||put)B.drag=n.drag/TODAY;S.still=n.still;S.drag=B.drag*TODAY;
    }
    // (Called after his walk, too: so a jump of his time is seen as one.)
    return Object.assign(S,{step(dt){step(dt);last=w.u;},tempo:()=>w.tempo||EVEN});
  }
  return {CAMP,camp,TODAY,ELSE,FIRST,STILL,DRAG,AFTER,NEXT,SOFT,has,of,tempo,even,mixed,play};
})();
