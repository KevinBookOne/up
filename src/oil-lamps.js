'use strict';
// THE OIL LAMP: a great round lamp of thick glass in a net of bronze, full of oil, on a long chain over vines that grab you (grab-vines.js), out of a pickaxe's reach. One shot breaks it: burning oil pours down the rock, the vines burn away, and the way is black, warm and free. It carries the sign of all that one can shoot (shot-shine.js).
// The fire takes its time, so that nobody is ever caught by it unwarned: it breaks and flares; POUR s later the oil touches the rock; from there it goes on as fast as grabRules.when says; the light, the roar and the smoke go before it. It lights up the dark round it; its ash glows on.
// oilRules: the numbers; oilLamp: one lamp, how it hangs and swings, breaks and comes back (pure, Node-tested: tests/grab-vines-tests.js). oilLamps(level, list, o): hangs them into any level, after grabVines; how they look: oil-lamps-look.js.
// list: {u, v (as o.place knows them) or at: [x, y, z] and out: the middle of the lamp, chain: how long (m), out_: how far before the wall it hangs (m, with u, v), size: 1: as it is, over: the id of the vines under it (else the nearest under it), arm: false: it hangs from something of yours, not from an iron arm out of the wall, clears: creatures asleep so near to where the oil runs burn, too (m)}. o: {place, again: s until a new one hangs there (0: never), key: a key that brings it back at once}.
const oilRules=(()=>{
  const {min,max}=Math;
  // R: how large (m); HIT: a shot counts so near to its middle (m); POUR: from the shot until the oil touches the rock (s); DOWN: a new one is let down on its chain in so many s; G: how heavy it swings, CALM: how soon it is still; WIDE: it never swings farther than this (rad).
  const R=.42,HIT=.60,POUR=1.1,DOWN=2.2,G=8.2,CALM=.42,WIDE=.20,FAR=60;
  return {R,HIT,POUR,DOWN,G,CALM,WIDE,FAR};
})();
// o: {at: [x, y, z]: its middle at rest, chain, side: [x, 0, z], out: [x, 0, z]}. step(dt, tug: [x, y, z] what he pulls at it): it swings; hit(a, d): a ray meets it: metres or Infinity; smash(): true: now it is broken; where(): its middle now; t: s in this state; state: 'whole', 'broken', 'gone', 'new'.
function oilLamp(o){
  const R=oilRules,{hypot,min,max,sin,cos}=Math,S={state:'whole',t:0,x:0,z:0,vx:0,vz:0,k:1},top=[o.at[0],o.at[1]+o.chain,o.at[2]];
  const where=()=>{const L=o.chain*S.k,a=S.x*L,b=S.z*L,h=Math.sqrt(max(0,L*L-a*a-b*b));return [top[0]+o.side[0]*a+o.out[0]*b,top[1]-h,top[2]+o.side[2]*a+o.out[2]*b];};
  function step(dt,tug=[0,0,0]){
    S.t+=dt;const n=max(1,Math.ceil(dt/.02)),h=dt/n,ax=tug[0]*o.side[0]+tug[2]*o.side[2],az=tug[0]*o.out[0]+tug[2]*o.out[2],L=max(.8,o.chain);
    for(let i=0;i<n;i++){S.vx+=(-R.G/L*S.x-R.CALM*S.vx+ax*.08/L)*h;S.vz+=(-R.G/L*S.z-R.CALM*S.vz+az*.08/L)*h;S.x+=S.vx*h;S.z+=S.vz*h;for(const [q,v] of [['x','vx'],['z','vz']])if(Math.abs(S[q])>R.WIDE){S[q]=Math.sign(S[q])*R.WIDE;S[v]*=-.3;}}
    if(S.state==='new'){const k=min(1,S.t/R.DOWN);S.k=.12+.88*k*k*(3-2*k);if(k>=1){S.state='whole';S.t=0;S.k=1;}}
  }
  function hit(a,d,r=R.HIT*(o.size||1)){if(S.state!=='whole'&&S.state!=='new')return Infinity;const c=where(),x=c[0]-a[0],y=c[1]-a[1],z=c[2]-a[2],t=x*d[0]+y*d[1]+z*d[2],e=hypot(x-d[0]*t,y-d[1]*t,z-d[2]*t);return t>0&&e<r&&t<R.FAR?max(0,t-Math.sqrt(r*r-e*e)*.6):Infinity;}
  function smash(){if(S.state!=='whole'&&S.state!=='new')return false;S.state='broken';S.t=0;S.vx+=.35;S.vz-=.25;return true;}
  function anew(slow=true){S.state=slow?'new':'whole';S.t=0;S.k=slow?.12:1;S.x=S.z=S.vx=S.vz=0;}
  return Object.assign(S,{o,top,step,hit,smash,anew,where});
}

// ==================== in a level ====================
function oilLamps(level,list,o={}){
  const wall=e=>e.wall?level.walls.find(w=>w.id===e.wall):level.walls&&level.walls[0],demo=level.demo;
  level.demo=(scene,p,fight)=>oilPlay(scene,p,fight,level,list,{...o,wall},demo(scene,p,fight));return level;
}
function oilPlay(scene,p,fight,level,list,o,room){
  const R=oilRules,{hypot,min,max,sin,exp,random}=Math,light=levelLight(level),sound=typeof vinesSound!=='undefined'?vinesSound.voice(p):null,say=(k,v,at,q)=>{if(sound)sound.say(k,v,at,q);},place=o.place||((q,u,v,w)=>journeyRock.at(q).place(u,v,w)),vines=()=>room.vines?room.vines.patches:[];
  // So far straight under c the vines P begin (m); Infinity: not under it.
  const falls=(P,c)=>{for(let d=.4;d<14;d+=.1){const [a,b,w]=P.uv([c[0],c[1]-d,c[2]]);if(Math.abs(a)<P.W&&Math.abs(b)<P.H&&Math.abs(w)<4.5)return d;}return Infinity;};
  const lamps=list.map((e,i)=>{const q=e.at?null:o.wall(e),H=levelFrame(level,q&&q.part),out=e.out||[q.n[0],0,q.n[1]],at=e.at||place(q,e.u,e.v,e.out_??1.5),L=oilLamp({at,chain:e.chain||3,size:e.size,out,side:[out[2],0,-out[0]]});
    // (The vines straight under it: where its oil comes down on them; the nearest.)
    let P=e.over&&vines().find(P=>P.id===e.over)||null;if(!P){let low=14;for(const Q of vines())if(Q.host.part===H.part){const d=falls(Q,at);if(d<low){low=d;P=Q;}}}
    return Object.assign(L,{entry:e,H,P,i,out,art:oilArt(scene,L,light),fire:oilFire(scene,light),lit:false,bare:e.arm??e.u!==undefined,again:e.again??o.again??0,back:v=>frameAt(H.fro,v)});});
  const shine=shotShine(scene,lamps.length),moved=()=>level.body?level.body.jolts.M:room.play&&room.play.M||room.giant&&room.giant.M||null,tug=()=>level.body?level.body.carry():(M=>M?M.tug():[0,0,0])(moved());
  // Where its oil comes down: straight under it on the vines' upper edge; without vines: on the rock under it.
  function lands(L){const c=L.where();if(L.P){const P=L.P,d=falls(P,c),[a,b]=P.uv([c[0],c[1]-(d<14?d+.15:0),c[2]]),f=P.face(max(.1-P.W,min(P.W-.1,a)),max(.1-P.H,min(P.H-.15,b)));return f?f.p:P.place(0,P.H,0);}for(let y=c[1]-.6;y>c[1]-14;y-=.3){let w=0;for(;w<6;w+=.15){const q=[c[0]-L.out[0]*w,y,c[2]-L.out[2]*w];if(L.H.F(...q)<.06)return q;}}return [c[0],c[1]-4,c[2]];}
  // On a wall its chain hangs from an iron arm: from there straight in to the rock, as soon as that is there.
  function hang(L){for(let w=.1;w<7;w+=.05){const d=L.H.F(L.top[0]-L.out[0]*w,L.top[1],L.top[2]-L.out[2]*w);if(d>=L.H.FAR-.01)return;if(d<.03){L.bare=false;L.art.arm(w);return;}}L.bare=false;}
  function smash(L){
    const at=L.where();if(!L.smash())return false;const g=L.back(at);L.land=lands(L);L.lit=false;L.from=at;say('smash',1,g);say('pour',1,g,{wait:.12});
    if(room.fx){room.fx.chips({x:g[0],y:g[1],z:g[2]},{x:0,z:0},26,{size:.05,speed:3.4,life:1.4,tint:[1,.72,.30]});room.fx.chips({x:g[0],y:g[1],z:g[2]},{x:0,z:0},14,{size:.03,speed:4.2,life:1.1,tint:[.9,.95,.85]});}
    if(room.shake)room.shake.k=max(room.shake.k||0,.4);L.fire.begin(L);return true;
  }
  // Creatures asleep where it burns.
  function burnNests(L){const l=room.foes&&room.foes.herds;if(!l||!L.entry.clears)return;for(const H of l)if(H.q&&H.q.part===L.H.part)for(const c of H.pack.list){if(c.st==='off'||c.dead||c.st==='dead')continue;const d=hypot(...c.pos.map((v,i)=>v-L.land[i]));const t=L.P?L.P.burns(c.pos):L.t-R.POUR-d/2;if((t===null?L.t-R.POUR-d/2:t)>.1&&d<L.entry.clears){H.pack.kill(c,[L.out[0]*2,1.5,L.out[2]*2]);say('singe',.8,L.back(c.pos));}}}
  function anew(L,slow){L.anew(slow);L.lit=false;L.fire.end();if(slow)say('chain',.8,L.back(L.where()));}
  // ---------- what one can hit ----------
  const other=level.foes,to=(L,v)=>frameAt(L.H.to,v),way=(L,v)=>frameWay(L.H.to,v);
  level.foes={...other,
    rayHit(a,d){let b=other?other.rayHit(a,d):null;for(const L of lamps){if(!L.H.on())continue;const t=L.hit(to(L,a),way(L,d));if(t<(b?b.dist:Infinity))b={dist:t,foe:L,lamp:L,shut:true};}return b;},
    shoot(h,how){return h.lamp?smash(h.lamp):other.shoot(h,how);}};
  // ---------- each step ----------
  function update(dt){
    room.update(dt);if(level.body&&level.body.S.wait)return;const T=tug();let roar=0,where=null;
    for(const L of lamps){
      L.H.turn();if(!L.H.on())continue;if(L.bare)hang(L);const v0=L.vx;L.step(dt,T);if(L.state==='whole'&&v0*L.vx<0&&Math.abs(L.x)>.05)say('squeak',min(1,Math.abs(L.x)*5),L.back(L.where()));
      if(L.state==='broken'){
        if(!L.lit&&L.t>=R.POUR){L.lit=true;if(L.P)L.P.light(L.land);say('catchfire',1,L.back(L.land));}
        if(L.lit){burnNests(L);const f=L.P&&L.P.fire,t=L.t-R.POUR,end=f?f.long+grabRules.BURN:6,k=min(1,t/.6)*(1-min(1,max(0,t-end+1.5)/1.5));if(k>roar){roar=k;where=L.back(f?L.P.place(f.a,max(-L.P.H*.6,f.b-t*grabRules.DOWN*.6),.5):L.land);}if(t>end&&L.state==='broken')L.burnt=true;
          // (A new one comes with the new vines.)
          if(L.again>0&&(L.P?!L.P.burnt&&!L.P.fire&&L.P.grown>=1:t>end+L.again))anew(L,true);}
      }
    }
    if(sound){sound.level('fire',roar,where);sound.step(dt);}
  }
  const all=slow=>{for(const L of lamps)anew(L,slow);};
  function key(code){if(o.key&&code===o.key)all(false);if(code==='Minus')all(false);return room.key(code);}
  // ---------- each picture ----------
  // (Four lights for all of them: the nearest to your eye, those that burn first.)
  const fires=[7.2,2.7,.62],warm=[1.05,.46,.13],LIGHTS=4,slots=light.slots(LIGHTS),want=[],eye=new THREE.Vector3(),shines=(at,far,rgb,where,more=1)=>want.push({at,far,rgb,where,d:hypot(at[0]-eye.x,at[1]-eye.y,at[2]-eye.z)/more});let then=performance.now();
  function view(camera){
    const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;room.view(camera);light.tick('lamps',dt);light.step();camera.updateMatrixWorld();eye.setFromMatrixPosition(camera.matrixWorld);want.length=0;const t=light.time.value;
    lamps.forEach((L,i)=>{
      const on=L.H.on(),c=L.where(),g=L.back(c),part=L.H.part;L.art.draw(on,L.H.fro,t);L.fire.draw(on,L.H.fro,L.state==='broken'?L.t:-1,L.P,t);
      const whole=on&&(L.state==='whole'||L.state==='new');shine.set(i,g,R.R*(L.o.size||1),whole?1:0);
      const flick=.9+.07*sin(t*9.1+i)+.05*sin(t*23.7+i*3);
      if(whole)shines(g,7.5,warm.map(v=>v*flick),part&&{part,at:c});
      else if(on&&L.state==='broken'){const k=max(0,1-L.t/9);if(k>0)shines(g,6+4*k,fires.map(v=>v*flick*(L.t<.5?1.1:.55)*k),part&&{part,at:c},2);}
      // The fire's own light goes down with it, and stays a while as a glow.
      if(on&&L.state==='broken'&&L.lit){const f=L.P&&L.P.fire,s=L.t-R.POUR,B=grabRules.BURN,end=(f?f.long:3)+B,up=min(1,s/.7),down=1-min(1,max(0,s-end+2)/2.5),glow=max(0,1-(s-end)/grabRules.GLOW),k=up*max(down,.10*glow),y=f?max(-L.P.H*.45,f.b-s*1.5):-s*.4,q=L.P?add3(L.P.place(f?f.a*max(.2,1-s*.2):0,y,0),L.out,1.1):add3(L.land,L.out,1);if(k>.004)shines(L.back(q),9+6*down,fires.map((v,j)=>v*k*flick*(down<.3&&j?.75:1)),part&&{part,at:q},3);}
    });
    if(want.length>LIGHTS)want.sort((a,b)=>a.d-b.d);for(let i=0;i<LIGHTS;i++){const w=want[i];if(w)slots.set(i,w.at,w.far,w.rgb,w.where);else slots.set(i,null);}
    shine.view(camera,t);
  }
  const add3=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
  return Object.assign(Object.create(room),{update,key,view,lamps,smash,hold:room.hold,halt(){room.halt();if(sound)sound.halt();}});
}
if(typeof module!=='undefined')module.exports={oilRules,oilLamp};
