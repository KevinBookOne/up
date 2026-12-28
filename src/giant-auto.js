'use strict';
// What the climber of AUTOPLAY (auto-climb.js) is told of the giant's leg (giant-leg.js): its rests and its top, when he moves, and what each situation asks for
// (carryCourse). Pure (Node-tested); giant-room.js gives it to the game as level.auto.
// play: carryPlay (carry.js). o.side: keep to this bearing (rad), o.calm: as if he stood still.
function giantAuto(level,play,o={}){
  const L=level,C=play.course,M=C.M,{abs,hypot,max,min,atan2,sin,cos,PI}=Math,turn=a=>a-2*PI*Math.round(a/(2*PI)),SIDE=.65;
  const where=q=>{const i=L.RESTS.indexOf(q),l=L.LEDGES[4+i];return {x:l.x,y:l.y,z:l.z,w:q.w||.8,kind:q.kind,i:4+i};},RESTS=L.RESTS.map(q=>({a:q.a,at:where(q)})),speed=()=>hypot(...M.S.v);
  let T=null,key='';
  const coming=()=>{const j=M.jolts(.1).find(j=>j.wait<j.warn);if(!j)return null;const l=hypot(...j.dv)||1;return {name:j.name,wait:j.wait,on:j.wait<=0,pull:j.dv.map(v=>-v/l)};};
  // (The gauge shows how long he still stands: giant-gauge.js. Between two parts of a step there is no time for anything.)
  function left(){
    if(o.calm)return Infinity;const w=coming(),short=C.walking&&C.rest<1.5;if(w)return w.on||short?0:w.wait;if(short||speed()>.3)return 0;
    return C.due??0;
  }
  // What a situation asks for, by its own words.
  function task(){
    if(C.walking)return null;const k=C.i+'|'+C.part;
    if(k!==key){
      key=k;const S=C.LIST[C.i],q=S.parts[C.part],at=L.LEDGES[L.SPOTS[S.spot]],say=q.say,hang={do:'hang',picks:/one pick/i.test(say)?1:2,high:q.high?q.high+.1:.5,y:at.y};
      T=q.flies?{do:'jump',with:q.move,up:true,goal:{x:at.x,y:at.y,z:at.z,w:1.5,only:true}}/* LIFT */:/light grip/.test(say)?{do:'light'}:/^Jump/.test(S.name)?q.stand?{do:'jump',with:q.move,loose:true}:{...hang,do:'jump',hang:true,with:q.move,high:.4}:q.also?{do:'rest',goal:{only:true,...RESTS.filter(r=>r.at.kind===q.also&&abs(turn(r.a-atan2(at.x,-at.z)))<SIDE&&abs(r.at.y-at.y)<4)[0].at}}:
        q.stand?{do:'stand',hold:/one pick/.test(say),goal:{x:at.x,y:at.y,z:at.z,w:1.5,only:true}}:S.spot==='hole'?{...hang,from:{x:at.x,z:max(at.z,.5)},loose:true}:hang;
    }
    // (Told, he has a moment to read it.)
    T.ok=C.ok[C.i];return T;
  }
  return {
    coming,now(){const q=M.tell();return q&&q.on?{name:q.name,pull:q.to}:null;},left,task,stand:()=>o.calm?0:C.walking?carryCourse.STAND:2,
    goal(p,k=0){
      const f=atan2(p.x,-p.z),side=o.side??f,low=p.y+(p.ground?1.3:.35),l=RESTS.filter(r=>r.at.y>low&&r.at.y<p.y+9.5&&abs(turn(r.a-side))<SIDE).sort((a,b)=>a.at.y-b.at.y);if(l.length)return l[k%l.length].at;
      const r=hypot(p.x,p.z)||1;return {x:p.x/r*7,y:L.WAY_UP,z:p.z/r*7,w:9,top:true};
    },
    at(p){const i=L.ledgeAt(p);return i<4?null:{...L.LEDGES[i],i};},
    done:p=>C.walking&&p.ground&&p.y>L.WAY_UP-.5,
    wall(p){const r=hypot(p.x,p.z)||1;return {x:p.x/r,z:p.z/r};},
    // The side of this ledge where he pulls you off the wall as he goes ahead: his rear; null: not on this one.
    worst(p){const q=L.LEDGES[2];return p.ground&&abs(p.y-q.y)<1&&p.z<6?q:null;},
    // Not within a slide of the walls that stab, nor before the hole: he goes ahead, it goes back.
    near(q){
      let k=0;if(L.spiked&&L.spikes)for(const s of L.spikes)k=max(k,2.2-hypot(q.x-s.c[0],(q.y-s.c[1])*.8,q.z-s.c[2]));
      const h=L.HOLE;if(h&&q.x<h.x+2&&q.y>h.y0-.5&&q.y<h.y1+.5&&q.z<h.z1)k=max(k,min(2,(q.z-h.z0+3)*.8));return k;
    },
    next(){C.go();}};
}
