'use strict';
// THE FRAME OF THE VETERAN in play (veteran-frame.js says what it is; veteran-layers.js hangs the parts in; browser only).
// veteranFrame: {on: is it in force (&frame=0, &edit: no), trip(own): veteranTrip with all parts (veteran.js), level(): the level, wall(NAME): the wall of a part, or its stand-in, parts()}.
// level.frame: {id: the part one is on, part(NAME) -> its list, go(NAME, camp), done(NAME, {t, falls}): the ride, the fight is over, next, S, light}.
const veteranFrame=(()=>{
  const R=frameRules,ask=typeof location==='undefined'?'':location.search,on=!/[?&]edit\b/.test(ask)&&!/[?&](frame=0|level=hand)\b/.test(ask)&&typeof editStage==='undefined',{min,max,hypot,abs,exp}=Math;
  let all=null,S=null;
  // (The fight has no wall to measure: its plain floor lies on the ledge of the old giant's climb at his core, half in the rock, half before it.)
  function parts(){
    if(all)return all;const stand={...typeof veteranStand!=='undefined'?veteranStand:{}},c=typeof journeyWalls!=='undefined'&&journeyWalls.find(q=>q.id==='core');
    if(c&&c.ledges){const l=c.ledges[c.ledges.length-1],w=R.smooth(c)(l.u,l.v)+7;stand.core={part:c.part,n:c.n,s:c.s,at:[c.n[0]*w+c.s[0]*l.u,l.v,c.n[1]*w+c.s[1]*l.u]};}
    return all=R.parts({walls:veteranWalls,part:typeof veteranPart!=='undefined'?veteranPart:{},stand});
  }
  // His map, if there is one (the level editor: veteran-map.js): before anybody asks for the rock. What the things of a part write into its wall as they are hung in begins anew each time.
  function prepare(a){
    if(!a.ready){a.ready=true;if(a.kind==='climb'&&typeof veteranMap!=='undefined'){const m=veteranMap.of(a.id);if(m){veteranMap.put(a.q,m);a.map=m;}}for(const q of a.walls)q.origin={burst:q.burst,beds:q.beds};}
    for(const q of a.walls){q.burst=(q.origin.burst||[]).slice();q.beds=(q.origin.beds||[]).slice();}return a;
  }
  const camps=a=>a.q.play?a.walls.reduce((n,q)=>n+q.camps.length,0):a.last.camps.length,/* (play: the climb on his hand: two walls, one after the other, with a play of its own) */pose=(own,q,i)=>q.camps[i].at?R.spot(q,q.camps[i]):own.camp(q,i);
  // ---------- the chain (journey.js: tripRules, veteranTrip) ----------
  function trip(own){
    if(!on)return own;const M=parts(),T=tripRules,keep=R.keep((()=>{try{return localStorage;}catch{return null;}})()),/* (it ends before the first part that is not there yet; &all=1, or a place told by the address: all of them, plain walls in their places) */all=/[?&](all|part|camp|at)=/.test(ask),chain=R.upto(M,all,(/[?&]part=(\w+)/.exec(ask)||[])[1]),begin=R.begins(ask,keep.read(),id=>M.has(id)&&(id==='ride'||chain.includes(id))),first=begin.part==='ride'?'foot':begin.part,a=prepare(M.get(first)),saved=begin.saved?keep.read():null;
    begin.camp=min(begin.camp,camps(a)-1);S={own,keep,begin,chain,first:a,saved,done:new Set(saved?saved.done:[]),lit:new Map(R.CHAIN.map(id=>[id,new Set(saved&&saved.lit[id]||[])])),part:{t:saved?saved.own.t:0,falls:saved?saved.own.falls:0},id:first,ready:false};
    const STEPS=chain.map(id=>{const a=M.get(id);return {id:a.q.id,part:id,climb:a.kind==='climb',moves:true,name:a.title,more:a.q.more||(id==='foot'?'Hold on when he moves, also on a ledge':''),spot:R.about(a.q)};});if(begin.saved)STEPS[chain.indexOf(first)].more='You go on at your last fire: '+(a.q.play?a.walls.flatMap(q=>q.camps):a.q.camps)[begin.camp].name;
    // (At a place without a wall no storm blows.)
    const calm=(q,at)=>{const c=edgeRules.climb({metres:1,way:[[0,-1e5,1],[0,1e5,1]],start:{x:at[0],y:at[1],z:at[2]},out:null,low:-1e9,at:(x,y)=>[0,y]}),none={d:-1e3,k:0,u:0,v:0};c.beyond=()=>-1e3;c.sense=()=>0;c.storm=()=>none;return Object.assign(c,{K:{WIDE:14,shut:()=>-99,uv:(x,y,z)=>[x,y,z]},m:0,belts:[]});};
    // All fine rock in a box.
    const inBox=(q,w)=>{const l=[],[a,b,c,d,e,f]=q.box.map(v=>Math.floor(v/w));for(let i=a;i<=d;i++)for(let j=b;j<=e;j++)for(let k=c;k<=f;k++)l.push([i,j,k]);return l;};
    return {...own,walls:[...a.walls],STEPS,ALL:STEPS.length,names:true,begin:chain.indexOf(first),start:q=>pose(own,q,0),cubes:(q,w)=>q.box?inBox(q,w):q.flat?T.cubes(q,w):own.cubes(q,w),low:q=>q.outline?journeyRock.at(q).LOW-(q.low||own.LOW):-1e9,past:(q,u,v)=>q.outline?own.past(q,u,v):-1,storm:(q,at,o)=>q.outline&&!q.flat?own.storm(q,at,o):calm(q,at)};
  }

  // ---------- the level ----------
  function level(){
    const level=tripLevel(),M=parts(),a=S.first,rayHit=level.rayHit;
    const L=S.L=frameLayers(level,{rayHit,mayEdge:level.mayEdge,bare:level.bare,
      // (Armour only where it is: not in the way behind it.)
      surface(at,n){const B=level.body.S,lean=n.y<-.3;for(const q of level.walls)if(!q.flat&&!q.box&&level.body.part(q.part)===B.here){const K=journeyRock.at(q);if(K.metal&&K.metal(...K.uv(at.x+B.at.x,at.y+B.at.y,at.z+B.at.z)))return {kind:'bronze',tile:-1,lean,rim:true};}return {kind:'stone',tile:-1,lean};}});
    delete level.mayEdge;
    Object.assign(level,{name:'veteran',revolver:true,treeless:true,crystalsCount:true/* (known before the first part hangs its crystals in: game.js asks once) */,sun:R.LIGHT.foot.sun,title:'THE VETERAN',goal:'Climb him',note:'From his foot to his shoulder, while he walks. Three ways up each part; one may leave each of them anywhere. Light the camp fires (E): at the last one you lit you start again. On top a big bird comes for you.',birdWays:[],fresh:[],
      dusk,frame:api(level)});
    // (What wants to be known before anything of him is drawn, a shader of his rock for one.)
    for(const id of S.chain)for(const q of M.get(id).walls)if(typeof q.early==='function')q.early(level);
    // His trees keep off all parts from the beginning (they are made once, as the page loads); told by the numbers alone, for their rock is not made yet.
    for(const q of a.walls)if(q.hand==='raised')for(const k of level.keep)if(k.part===q.part){k.at=handRock.toHand(...k.at);k.part=a.q.part;}/* (his hand is where one begins: the second name of its rock is not known yet as his trees are made) */
    for(const id of S.chain)if(id!==a.id)for(const q of M.get(id).walls)for(const [u,v,w,own] of R.bare(q)){const at=[q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u];level.keep.push(q.hand==='raised'?{part:M.get(id).q.part,at:handRock.toHand(...at),own}/* (nothing that grows on him knows his hand by its second name) */:{part:q.part,at,own});}
    for(const q of a.walls)if(q.outline)q.made=journeyRock.at(q).made;// (so no worker has to work it out again)
    const l=L.make(a);L.within(l,()=>{level.demo=()=>l.inner0();for(const f of things(a,l))f(level);l.demo=level.demo;delete level.demo;});L.doors();level.saplings=saplings;
    level.demo=(scene,p,fight)=>play(scene,p,fight,level,l);S.level=level;
    const r=S.begin.part==='ride'&&M.get('ride');if(r&&typeof r.q.level==='function'){S.riding=true;return r.q.level(level);}return level;
  }
  // What hangs on a part, one call after the other: as his foot has it (veteran.js: veteranFoot).
  function things(a,l){
    const foot=L=>{L.marks=l.marks=l.marks||marks();veteranFoot(L,a.q);delete L.marks;};if(a.id==='foot'&&!a.map)return [foot];
    const of=k=>a.walls.flatMap(q=>(q[k]||[]).map(e=>q===a.q?e:{...e,wall:q.id})),out=[],f=of('sleepers'),b=of('bolts');if(a.id==='foot')out.push(foot);
    else{if(f.length)out.push(L=>giantFoes(L,f));if(b.length)out.push(L=>giantBolts(L,b));for(const q of a.walls)if(q.armour)out.push(L=>tornArmour(L,{wall:q,...q.armour,marks:l.marks=l.marks||marks()}));out.push(L=>giantCrystals(L,of('crystals')));}
    if(a.map)for(const q of a.walls)out.push(L=>veteranMap.hang(L,q));for(const q of a.walls)if(typeof q.hang==='function')out.push(L=>q.hang(L,q));return out;
  }
  // The small trees on the floors of all parts: where their rock is not made yet the places come from a list (veteran-saplings.js: tests/record/ways/frame-saplings.js); is that old, or not there, the rock is made for it (that takes a second).
  function saplings(names){
    const M=parts(),known=typeof veteranSaplings!=='undefined'?veteranSaplings:{};return S.chain.flatMap(id=>M.get(id).walls.flatMap(q=>{if(!q.saplings||!q.saplings.length||!q.outline)return [];if(id===S.first.id)return veteranGarden.saplings(q,names);const k=known[q.id];
      if(k&&k.sum===R.sum(q))return k.l.map(t=>({...t,j:names.indexOf(q.part)}));console.warn('frame: the small trees of '+id+' are worked out anew');prepare(M.get(id));const l=veteranGarden.saplings(q,names);journeyRock.forget(q);return l;}));
  }
  const marks=()=>({wMap:{value:null},wBox:{value:new THREE.Vector4(0,0,1,1)},wHome:{value:new THREE.Vector4(0,0,0,-1)},wOut:{value:new THREE.Vector2()}});

  // ---------- the light: each part's own; on the flight the one goes over into the other ----------
  // (n: night.js; late: false: &night=0: always day.)
  function dusk(n,h,dt,late){
    if(!S.play)return false;const B=S.level.body.S,l=S.play.light();S.now=l;if(n.day)n.day.sun.set(...l.sun);const k=late?l.k:0;
    n.set(B.wait||S.jump?k:n.k+max(-.16*dt,min(.16*dt,k-n.k)));S.jump=false;
    // A storm far off: darker clouds, and now and then the sky behind them lights up. (n.set has just told all these anew.)
    if(l.storm>.02&&n.k>.02){const f=R.sheet(S.sky=(S.sky||0)+dt)*l.storm,U=S.level.world.world.U,q=n.uniforms,low=1-.30*l.storm;U.skyCol.value.multiplyScalar(low*(1+2.6*f));for(const c of [q.skyTop,q.skyLow,q.skyVeil,q.skyMid])if(c)c.value.multiplyScalar(low*(1+6*f));}
    return true;
  }

  // ---------- for others ----------
  function api(level){return {S,parts,get id(){return S.id;},part:id=>parts().get(id).walls,get next(){return S.chain[S.chain.indexOf(S.id)+1]||null;},get light(){return S.now;},go:(id,camp=0)=>S.play&&S.play.go(id,camp),done:(id,q)=>S.play&&S.play.done(id,q),arrived:i=>S.play&&S.play.arrived(i),ready:i=>!S.play||S.play.ready(i)};}

  // ==================== the play ====================
  function play(scene,p,fight,level,l0){
    const L=S.L,M=parts(),chain=S.chain,own=S.own;let boot=null;
    l0.inner0=()=>inner(l0);
    // (What was made for his foot alone goes on being told as his foot's.)
    const T=L.gate(()=>tripPlay(scene,p,fight,level)),J=T.journey,B=level.body.S,near=level.body.near,W=level.world,starts=level.PLACES,U=W.cubes.U,bird=T.bird,layers=new Map([[chain.indexOf(S.first.id),l0]]);
    // (The red sheet behind his core, stone-giant/core.js: tint, is laid 240 of his units farther off than the core. With the core close behind one's back that came out before one's eyes: a red patch on the land as one flies away from it. Behind one it stays behind.)
    for(const m of W.world.giant.core.group.children){const q=m.material,line='v.xyz*=far/v.z;';if(q&&q.vertexShader&&q.vertexShader.includes(line)){q.vertexShader=q.vertexShader.replace(line,'if(v.z<0.)'+line);q.needsUpdate=true;S.tint=true;}}
    starts.forEach((s,i)=>{const a=M.get(chain[i]);s.camp=0;if(a.kind==='fight')s.low=1e5;});J.t=S.saved?S.saved.t:0;J.falls=S.saved?S.saved.falls:0;
    // t, falls: of this part, since from.
    const from={t:J.t-S.part.t,falls:J.falls-S.part.falls},trial=S.begin.trial;let cur=l0,face=null,job=null,old=[],pending=null,quiet=0,hurry=false,shown=0,sure=0;
    const stepOf=l=>chain.indexOf(l.part.id),here=()=>stepOf(cur),ahead=()=>layers.get(here()+1)||null;

    // ---------- the part one is on: its fires, its end ----------
    // The play under a part's things: the journey's, but only while it is the one in force: else two parts would each move the world on.
    function under(l){const u=Object.create(T);for(const k of ['body','hold','update','key','mouse','look','view','halt','drag','landed','render','handless'])if(typeof T[k]==='function')u[k]=(...a)=>cur===l?T[k](...a):undefined;return u;}
    function hooks(l){
      const i=stepOf(l),a=l.part,lit=S.lit.get(a.id),begins=l===l0&&!S.used?S.begin.camp:0,last=camps(a)-1;S.used=true;
      return {start:starts[i],first:l===l0,camp:begins,lit:[...lit].filter(n=>n<=last),done:S.done.has(a.id),
        saved(n,V){lit.add(n);l.camp=V.camp;save();},finish:()=>finish(l),step:(code,V)=>beyond(code,V,l),anew,rock(now){J.rock(i);if(now)J.arrive(starts[i].id);}};
    }
    const inner=l=>{seats(l.part.q);return l.part.q.play?l.part.q.play(under(l),l.group,p,fight,level,hooks(l)):l.part.kind==='climb'?veteranPlay(under(l),p,level,l.part.q,l.group,hooks(l)):fightPlay(under(l),l);};
    // Where its fires stand, worked out beforehand (veteran-saplings.js): else it is searched for as the part is made, half a second and more. (By part: the same numbers may be a camp of two.)
    function seats(q){if(typeof fireSeat==='undefined'||!fireSeat.KNOWN)return;const own=S.seats=S.seats||fireSeat.KNOWN;if(q===veteranWalls[0]){fireSeat.KNOWN=own;return;}const k=typeof veteranSeats!=='undefined'?veteranSeats[q.id]:null,ok=!!k&&k.sum===R.sum(q);if(k&&!ok)console.warn('frame: '+q.id+': the list of its fires is old (tests/record/ways/frame-saplings.js)');fireSeat.KNOWN=ok?k.at:{...own};if(!ok)for(const c of q.camps||[])delete fireSeat.KNOWN[c.u.toFixed(2)+' '+c.v.toFixed(2)];}
    // A place where one fights, not climbs: one's way is saved as one comes to its next camp; the end: the last camp, or, if it says so (won), as the fight is won.
    function fightPlay(T,l){
      const h=hooks(l),q=l.part.q,V={camp:0,met:new Set(h.lit),done:h.done,said:0},P=q.camps.map((c,i)=>R.spot(q,c)),low=min(...P.map(c=>c.at[1]))-12,stand=i=>{V.camp=i;Object.assign(h.start,P[i]);};stand(min(h.camp,P.length-1));
      function update(dt){
        T.update(dt);if(B.wait||J.to!==null||B.here!==level.body.part(q.part)||flying())return;const at=[p.x+B.at.x,p.y+B.at.y,p.z+B.at.z];if(q.fell?q.fell(...at):at[1]<low){J.fall();return;}
        if(!p.ground)return;const i=P.findIndex((c,i)=>i&&!V.met.has(i)&&hypot(...c.at.map((v,j)=>v-at[j]))<3.5);if(i<0)return;V.met.add(i);stand(i);h.saved(i,V);if(i===P.length-1&&!q.won&&!V.done){V.done=true;h.finish();}
      }
      return Object.assign(Object.create(T),{veteran:V,stand,toCamp(i){stand(i);J.go(J.step);},win(){if(!V.done){V.done=true;h.finish();}},update,key(code){if(h.step(code,V))return 'eat';if(/^Item:(next|before)$/.test(code)){if(J.to===null){stand(max(0,min(P.length-1,V.camp+(code==='Item:next'?1:-1))));J.pass(J.step);}return 'eat';}if(code==='Minus')return anew();return T.key(code);}});
    }

    // ---------- saved ----------
    const count=()=>({t:J.t-from.t,falls:J.falls-from.falls});
    function save(){if(trial||S.riding)return;const id=cur.part.id;S.keep.write({v:1,part:id,camp:cur.camp||0,t:J.t,falls:J.falls,own:count(),done:[...S.done],lit:Object.fromEntries([...S.lit].map(([k,v])=>[k,[...v]]))});}
    // From the very beginning: said once, done as it is said again: an hour's way hangs on it.
    function anew(){
      if(performance.now()-sure>4e3){sure=performance.now();say('From the very beginning?','Press <kbd>-</kbd> once more');return 'eat';}
      sure=0;if(!trial)S.keep.clear();S.done.clear();for(const l of S.lit.values())l.clear();if(M.has('ride')&&!trial&&typeof location!=='undefined'){if(typeof game!=='undefined'&&game)game.pause();/* (else the browser asks whether one really wants to leave) */location.reload();return 'eat';}
      J.t=J.falls=0;from.t=from.falls=0;for(const l of layers.values()){const V=l.play.veteran;if(V&&V.met){V.met.clear();V.done=false;}if(l.play.crystals)l.play.crystals.anew();}go('foot',0);return 'eat';
    }

    // ---------- the end of a part ----------
    function finish(l){const a=l.part,c=count(),n=chain[here()+1];S.done.add(a.id);save();calm=CALM;show({id:a.id,title:a.title,...c,end:n?'The bird comes for you':R.next(a.id)?'So far. The way on is still being built.':'So far. His iron head is still to come.'});}
    // The ride is over, or the fight is won.
    function done(id,q={}){
      if(id==='ride'||S.riding){S.riding=false;S.done.add('ride');J.t+=+q.t||0;J.falls+=+q.falls||0;from.t=J.t;from.falls=J.falls;save();after=[1.5,{id:'ride',title:M.has('ride')?M.get('ride').title:R.NAMES.ride,t:+q.t||0,falls:+q.falls||0}];J.said=0;document.body.classList.add('part-card');/* (one thing at a time: first this card, then his gauge and the hands' hints) */S.jump=true;/* (the ride has painted him in its own night: from here on it is the foot's light) */return;}
      if((!id||id===cur.part.id)&&cur.play.win)cur.play.win();
    }

    // ---------- the cards ----------
    const css=document.createElement('style');css.textContent=`#partCard{position:fixed;left:50%;top:15%;width:max-content;transform:translateX(-50%);display:flex;align-items:center;pointer-events:none;background:#0b0705c8;color:#f6ead6;font:400 calc(var(--u,2px)*17)/calc(var(--u,2px)*21) Thin,Arial,sans-serif;opacity:0;transition:opacity .5s}#partCard.on{opacity:1}body.part-card #climbHint,body.part-card #giantGauge{opacity:0!important}
#partCard .him{position:relative;width:calc(var(--u,2px)*84);flex:none}#partCard .him img{display:block;width:100%;opacity:.86}#partCard .him i{position:absolute;box-sizing:border-box;width:calc(var(--u,2px)*11);height:calc(var(--u,2px)*11);margin:calc(var(--u,2px)*-5.5);border:calc(var(--u,2px)*1.5) solid #ffcf7a;border-radius:50%;background:#ff9d3b70;box-shadow:0 0 calc(var(--u,2px)*6) #ffb04a}
#partCard .tell{padding:calc(var(--u,2px)*8) calc(var(--u,2px)*18)}#partCard b{display:block;font-weight:400;font-size:calc(var(--u,2px)*34);line-height:calc(var(--u,2px)*40);color:#fff3e0}#partCard span{display:block}#partCard small{display:block;margin-top:calc(var(--u,2px)*5);font-size:calc(var(--u,2px)*13);line-height:calc(var(--u,2px)*16);color:#e6cfa6}
#partSay{position:fixed;left:0;right:0;top:15%;text-align:center;pointer-events:none;font:400 calc(var(--u,2px)*21)/calc(var(--u,2px)*24) Thin,Arial,sans-serif;color:#fff3e0;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .3s}#partSay.on{opacity:1}#partSay small{display:block;font-size:calc(var(--u,2px)*14);color:#ecd9bb}
#partWait{position:fixed;left:0;right:0;bottom:22%;text-align:center;pointer-events:none;font:400 calc(var(--u,2px)*17)/calc(var(--u,2px)*20) Thin,Arial,sans-serif;color:#d9c7ab;opacity:0}#partWait.on{opacity:1}`;document.head.appendChild(css);
    const div=id=>{const e=document.createElement('div');e.id=id;document.body.insertBefore(e,document.querySelector('main'));return e;},cardE=div('partCard'),sayE=div('partSay'),waitE=div('partWait'),STAYS=8,CALM=6;/* (s the card stays; so long one has for oneself, to look back down, before the bird may call) */let saying=0,calm=0,late=false,after=null;/* (after: [s, card]: the ride's comes only as one has a hold: before that it would hide the leap's end) */{const i=new Image();i.src='assets/veteran-him.jpg';/* (fetched now, not as the card comes) */}
    function show(q){cardE.innerHTML=R.card(q);cardE.classList.add('on');document.body.classList.add('part-card');shown=q.id==='ride'?4.5:STAYS;/* (after the ride one hangs on him and wants to go on) */J.said=min(J.said,.3);late=q.id!==cur.part.id;/* (the small line that says where one is goes: not two texts one over the other; after the ride it comes as the card has gone) */}
    function say(big,small=''){sayE.innerHTML=big+(small?`<small>${small}</small>`:'');sayE.classList.add('on');saying=3.5;}

    // ---------- the next part is made, bit by bit ----------
    const touch=(q)=>(at,w)=>journeyRock.near(q,q.part,at,w);
    function* open(id,quick=()=>hurry){
      const i=chain.indexOf(id),a=prepare(M.get(id)),q=a.q;let l=null;
      // Its rock: the long sums by a worker.
      /* JERKS: his hand's, too: both its walls are made from the sums of one (veteran-hand-rock.js: main) */for(const q of a.walls){const m=q.main||q;if(m.outline&&!m.made){let there=false;W.builders.shape(m,r=>{m.made=r.D?r:undefined;there=true;});while(!there)yield 'wait';}journeyRock.at(q);yield;}
      Object.assign(starts[i],pose(own,q,0),{wall:a.kind==='climb'?q:null});for(const q of a.walls){if(!level.walls.includes(q))level.walls.push(q);const n=level.body.part(q.part);if(q.hand!=='raised'){near.anew(n,touch(q));W.middle.anew(n,touch(q));}if(level.vines&&!q.flat&&!q.box&&!q.hand)level.vines.more(q);yield;}
      // Which of its cubes come first.
      const w=giantSkin.wide(0),cubes=[];if(q.outline)yield* wound(q,w,cubes);else cubes.push(...(q.box?veteranTrip.cubes(q,w):tripRules.cubes(q,w)));J.rock(i,cubes);yield;
      l=L.make(a);scene.add(l.group);l.group.visible=false;l.inner0=()=>inner(l);l.i=i;try{
        // JERKS: the long sums of what is hung in now, a little at a time; each is kept until it is asked for.
        if(a.kind==='climb'&&!q.play){seats(q);if(typeof campFires!=='undefined')yield* campFires.before(q);yield* veteranGarden.before(q);}for(const q of a.walls){if(q.armour&&typeof tornArmour!=='undefined')yield* tornArmour.before({wall:q,...q.armour});if(typeof q.before==='function')yield* q.before(q);}
        // (Each of these is one long bit: 'still': done as one stands still.)
        yield 'still';L.stage(l,lv=>{lv.demo=()=>l.inner0();});for(const f of things(a,l)){yield 'still';L.stage(l,f);}yield 'still';
        L.ready(l);
      }catch(e){console.error('frame: '+id+': '+(e.stack||e));if(!l.play)throw e;}
      layers.set(i,l);
      // Its shaders: those of the night, which look the same by day (night.js: one). They are made before one sees it.
      {const n=W.world.night;for(const o of [l.group,...l.out])if(o.traverse)o.traverse(m=>{for(const t of [].concat(m.material||[]))if(n&&t.isShaderMaterial&&/ifdef DAYLIGHT/.test(t.fragmentShader+t.vertexShader)&&t.defines&&'DAYLIGHT' in t.defines)n.one(t,true);});}
      // Its armour, piece by piece, now: not as the bird comes in.
      for(const a=l.play&&l.play.armour;a&&a.look&&!a.look.S.done;){a.look.run(0);yield;}
      // JERKS: its shapes and pictures go to the card beforehand, some each picture: else all at once in the first one that shows the part, as the bird comes in with you.
      l.lit=false;send([l.group,...l.out],()=>!!l.play,l.marks&&l.marks.wMap.value);for(const o of l.group.children)card.push((r,camera,sc)=>{if(!l.play)return;const see=l.group.visible;l.group.visible=true;try{r.compile(o,camera,sc);}finally{l.group.visible=see;}});card.push(known);yield;
      // (Is each of them ready? One that is not stops the picture for 0.2 to 0.4 s. three.js' own compileAsync asks only for the last one of each material, and a thing seen from both sides has two.)
      let asks=0;function known(r){if(giantFast.settle(r,3)||++asks>900)wear(l);else card.unshift(known);}
      if(i&&bird)yield* route(i);return l;
    }
    const none=new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(0.,0.,2.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}',depthTest:false,depthWrite:false,colorWrite:false});
    // card: what goes to the card for the next part, one thing after the other (make); worn: the shaders that have been drawn with.
    const card=[],worn=new Set();
    // JERKS: what a part is drawn from, handed to the card (three.js does that as it draws a shape the first time: so each is drawn once where nobody sees it, and nothing of it: as giantFast.hand). A few each picture, up to some 400 KB; the large ones alone.
    // roots: the things, may: are they still wanted? also: one picture more.
    function send(roots,may=()=>true,also=null){
      const forms=new Set(),maps=new Set();for(const o of roots)if(o.traverse)o.traverse(m=>{const g=m.geometry;if(m.isMesh&&g){const a=Object.values(g.attributes);if(a.length&&!a.some(b=>b.isGLBufferAttribute)&&!(g.index&&g.index.isGLBufferAttribute))forms.add(g);}for(const t of [].concat(m.material||[])){const own=v=>{if(v&&v.isTexture&&!v.isRenderTargetTexture&&!v.isDepthTexture)maps.add(v);};for(const k in t.uniforms||{})own(t.uniforms[k]&&t.uniforms[k].value);for(const k of ['map','normalMap','roughnessMap','bumpMap','alphaMap','emissiveMap'])own(t[k]);}});if(also)maps.add(also);
      const size=g=>Object.values(g.attributes).reduce((s,a)=>s+(a.array||a.data.array).byteLength,g.index?g.index.array.byteLength:0),lots=[];let lot=[],n=0;for(const g of forms){const s=size(g);if(lot.length&&n+s>4e5){lots.push(lot);lot=[];n=0;}lot.push(g);n+=s;}if(lot.length)lots.push(lot);
      const stage=new THREE.Scene(),eye=new THREE.Camera(),to=new THREE.WebGLRenderTarget(1,1);
      for(const t of maps)card.push(r=>{if(t.image&&t.version>0&&t.image.complete!==false)r.initTexture(t);});
      lots.forEach(lot=>card.push(r=>{if(!may())return;/* (gone again meanwhile) */for(const g of lot){const m=new THREE.Mesh(g,none);m.frustumCulled=m.matrixAutoUpdate=false;stage.add(m);}const was=r.getRenderTarget();r.setRenderTarget(to);r.render(stage,eye);r.setRenderTarget(was);stage.clear();}));card.push(()=>to.dispose());
    }
    // JERKS: and each of its shaders once, on three corners of one thing, into a picture of four dots: the card's driver finishes a shader only as it is used for the first time (all of them in one picture, as the bird comes in: 40-100 ms). One a picture; only then is the part ready to be shown.
    function wear(l){
      const kinds=new Map();l.group.traverse(o=>{if(o.isMesh&&!o.isBatchedMesh)for(const m of [].concat(o.material))if(m&&m.isShaderMaterial&&!m.lights&&!m.fog&&!kinds.has(m))kinds.set(m,o);});let to=null;
      for(const [m,o] of kinds){const f=(r,camera)=>{/* wear */
        const was=r.getRenderTarget(),clear=r.autoClear,g=o.geometry,at=[g.drawRange.start,g.drawRange.count],own=['visible','frustumCulled','material','children','count','onBeforeRender','onAfterRender'].map(k=>[k,Object.prototype.hasOwnProperty.call(o,k),o[k]]),many=g.instanceCount;if(!l.play||!was)return;
        if(!to)to=new THREE.WebGLRenderTarget(4,4,{samples:was.samples,type:was.texture.type,format:was.texture.format,depthTexture:new THREE.DepthTexture(4,4,THREE.UnsignedIntType)});
        try{o.visible=true;o.frustumCulled=false;o.material=m;o.children=[];if(o.isInstancedMesh)o.count=1;o.onBeforeRender=o.onAfterRender=()=>{};g.setDrawRange(0,3);if(g.isInstancedBufferGeometry)g.instanceCount=1;r.autoClear=false;r.setRenderTarget(to);r.render(o,camera);}
        finally{for(const [k,has,v] of own)if(has)o[k]=v;else delete o[k];g.setDrawRange(...at);if(g.isInstancedBufferGeometry)g.instanceCount=many;r.autoClear=clear;r.setRenderTarget(was);}};f.still=!worn.has(m.fragmentShader)&&m.vertexShader.length+m.fragmentShader.length>2e4;/* (one that was not made behind the bar: it may take the card .1 to .3 s: done as one stands still) */worn.add(m.fragmentShader);card.push(f);}
      card.push(()=>{if(to){to.depthTexture.dispose();to.dispose();}l.lit=true;});
    }
    // (veteranTrip.cubes of a wound, a bit at a time.)
    function* wound(q,w,out){
      const K=journeyRock.at(q),l=new Map(),c=q.camps[0],add=(u,v,o)=>{const [x,y,z]=[q.n[0]*o+q.s[0]*u,v,q.n[1]*o+q.s[1]*u],k=[x,y,z].map(a=>Math.floor(a/w)),id=k.join(),d=hypot((u-c.u)*.7,v-c.v),m=l.get(id);if(!m)l.set(id,{k,d});else if(d<m.d)m.d=d;};
      for(let v=K.LOW-4;v<=K.TOP+4;v+=2){for(let u=q.mid-q.half-8;u<=q.mid+q.half+8;u+=2){const b=K.shut(u,v);if(b>6)continue;const m=K.base(u,v);for(let o=min(-6,K.high(u,v)-m-5);o<=6;o+=3)add(u,v,m+o);}yield;}
      for(const h of q.holes||[])for(const [u,v,e,r] of h.pts)for(const a of [-r-1,0,r+1])for(const b of [-r-1,0,r+1])add(u+a,v+b,K.base(u,v)+e-r-1);
      out.push(...[...l.values()].sort((a,b)=>a.d-b.d).map(q=>q.k));
    }
    // The bird sets out only if it will pass, 9.4 s later, between two of his moves: who stands there with the stick in his hand has none to hold on, and as he goes down he throws off whoever does not. (10 s more to wait, at most.)
    const quietly=()=>{const J=level.body.jolts;if(level.body.S.quiet/* CALM: from his hip up he throws nobody */||!(level.body.S.walk.rate>0))return true;/* (he stands: with his hand before his face) */return ['forward','down'].every(n=>{const t=J.until([n])-max(0,bird.S.rest);return t<5||t>11;});};
    // The way of the bird to part i (frameRules.flight).
    function* route(i){
      const id=chain[i],a=M.get(chain[i-1]),b=M.get(id),body=level.body,V4=THREE.Matrix4,known=new Map();if(a.last.outline&&!level.walls.includes(a.last))return;while(!T.clear.shape)yield 'wait';
      const mat=(n,u)=>{const k=n+u;let m=known.get(k);if(!m)known.set(k,m={to:n==='raisedR'?held(n,u):body.rigid(body.part(n),u).clone()});return m.to.elements;},/* (his hand as he holds it before his face) */held=(n,u)=>{const P=handPose.S,t=P.T;P.T=handTurn.SEEN;try{body.rigid(body.part(n),u+1e-4);return body.rigid(body.part(n),u).clone();}finally{P.T=t;body.rigid(body.part(n),u+1e-4);}},inv=(n,u)=>{mat(n,u);const m=known.get(n+u);return (m.back=m.back||new V4().copy(m.to).invert()).elements;},stands=new Map();
      const r=yield* R.flight(a,b,{at:journeyRock.at,F:fullRules,mat,inv,near(u,p,most){let o=stands.get(u);if(!o)stands.set(u,o=journeyClear.stand(T.clear.shape,W.walk,u,W.earth.sink));return journeyClear.near(T.clear.shape,o,...p,most);}});
      bigBirdRules.POINTS['to '+id]=r;S.flights=S.flights||{};S.flights[id]=r;yield;
      if(!(S.ways=S.ways||new Set()).has(id)){S.ways.add(id);bird.opens({name:'to '+id,step:i-1,goal:starts[i],open:()=>J.step===i-1&&J.to===null&&S.done.has(chain[i-1])&&calm<=0&&(bird.S.st!=='away'||quietly())&&here()===i-1&&(layers.get(i)||{}).lit===true/* (all of it is there, also its shaders) */&&pending===null});}
    }

    // ---------- from one part to the next ----------
    const flying=()=>!!bird&&!!bird.S.rider;
    // How much of the next part's light there is.
    function dawn(){if(!flying()||!ahead())return 0;const Q=bird.S;return Q.st==='land'?1:Q.plan?R.dawns(Q.t-bigBirdRules.JOIN,Q.plan.T):0;}
    const light=()=>{const g=dawn(),n=ahead();return g>0&&n?R.between(cur.part.light,n.part.light,g):cur.part.light;};
    // The bird has let one down (journey.js: arrive); a key leads to another part (journey.js: in the dark, until ready says yes).
    function arrived(i){if(i!==here())pending=i;}
    function ready(i){if(i===here()&&pending===null)return true;if(layers.get(i)){pending=i;return false;}hurry=true;waitE.classList.add('on');waitE.textContent=M.get(chain[i]).title+' ..';if(!job)job={i,g:open(chain[i])};/* (what is being made just now is made to its end first) */return false;}
    function change(i){
      const l=layers.get(i),jump=!flying()&&J.to!==null;pending=null;if(!l||l===cur)return;
      cur=l;L.use(l);l.group.visible=true;for(const q of l.walls){const k=level.walls.indexOf(q);if(k>0){level.walls.splice(k,1);level.walls.unshift(q);}}Object.setPrototypeOf(face,l.play);S.id=l.part.id;from.t=J.t;from.falls=J.falls;l.camp=l.play.veteran?l.play.veteran.camp:0;hurry=false;waitE.classList.remove('on');quiet=0;S.jump=jump;
      // What one has left goes, a bit later; what comes next is made.
      S.jumps=(S.jumps||0)+1;
    }
    // One layer less: its picture, its rock, its numbers.
    function leave([k,l]){
      L.drop(l);const a=l.part;for(const q of a.walls){const j=level.walls.indexOf(q);if(j>=0&&!cur.walls.includes(q))level.walls.splice(j,1);if(level.vines&&!q.flat&&!q.box&&!q.hand)level.vines.less(q);W.builders.forget(q);journeyRock.forget(q);}
      if(l.marks&&l.marks.wMap.value)l.marks.wMap.value.dispose();starts[k].wall=null;J.rock(k,[]);S.left=(S.left||0)+1;
    }
    // One stands on firm ground, does nothing and does not look round: a picture that takes longer is not seen then. (Waited for a minute at most.)
    let wall=0,looks=null,rests=0;const still=()=>rests>.25;
    function resting(dt){wall+=dt;const at=p.yaw*7+p.pitch*11,k=p.ground&&hypot(p.vx||0,p.vz||0)<.2&&looks!==null&&abs(at-looks)<.004&&!flying();looks=at;rests=k?rests+dt:0;}
    // JERKS: all this is done at the end of a picture, and only of one that has not taken longer than most: so the usual picture stays as quick as it was, and a long one gets no longer. usual: ms of the middle one, without what is made here; passed: so many were too long, one after the other: each makes it a little less choosy.
    let began=0,usual=5,passed=0,first=false,due=null,target=null;function easy(){if(!began)return true;const ms=performance.now()-began;began=0;const ok=ms<=usual*(1+passed*.04)&&(passed>3||W.builders.idle);usual*=ms>usual?1.01:.99;passed=ok?0:passed+1;return ok;}
    // Once a picture. (Nothing is made while one waits for rock, nor in the first seconds; quick: in the dark: as fast as it goes.)
    function make(dt,renderer,camera){
      resting(dt);quiet=B.wait||J.to!==null||near.left?0:quiet+dt;const ms=hurry?26:B.wait?0:still()?5/* (not seen) */:2,may=easy()||hurry||still();
      if(!flying()&&pending===null&&!wants)for(const [k,o] of layers)if(k!==here()&&k!==here()+1){layers.delete(k);old.push([k,o]);}
      if(old.length&&!flying()&&(quiet>.6||hurry)){const f=old[0][1].play.leaves;/* (his hand sinks first) */if(!hurry&&f&&!f(dt)||!may)return;leave(old.shift());return;}
      // (To the card: every second time, one thing; never with a bit of the part in the same picture.)
      if(card.length&&ms&&may&&target&&(hurry||!job||(first=!first))){const f=card[0];if(f.still&&!hurry&&!still()&&wall-(f.since=f.since||wall)<60)first=false;else{card.shift();const was=renderer.getRenderTarget();renderer.setRenderTarget(target);try{f(renderer,camera,scene);}finally{renderer.setRenderTarget(was);}if(!hurry)return;}}
      if(!job){const i=here()+1;if(i<chain.length&&!layers.get(i)&&quiet>1.5&&!S.riding&&S.hold!==true)job={i,g:open(chain[i])};if(!job)return;}
      if(!ms||!may)return;if(job.still&&!hurry&&!still()&&wall-job.since<60)return;job.still=false;const end=performance.now()+ms;S.bits=S.bits||{n:0,ms:0,most:0,over:0};
      for(;;){const t=performance.now();let r;try{r=job.g.next();}catch(e){console.error('frame: '+chain[job.i]+' cannot be made: '+(e.stack||e));S.hold=true;job=null;break;}const d=performance.now()-t;S.bits.n++;S.bits.ms+=d;if(d>S.bits.most)S.bits.most=d;job.n=(job.n||0)+1;if(d>8){S.bits.over++;(S.bits.long=S.bits.long||[]).push([chain[job.i],job.n,Math.round(d)]);if(S.bits.long.length>40)S.bits.long.shift();}if(r.done){job=null;break;}if(r.value==='still'){job.still=true;job.since=job.since||wall;break;}if(r.value==='wait'||performance.now()>=end)break;}
    }

    // ---------- keys that lead over the end of a part (2, 3: to look at a place at once) ----------
    function go(id,camp=0){const i=chain.indexOf(id);if(i<0||J.to!==null)return false;const l=layers.get(i);wants={i,camp};if(l&&l===cur){stand(l,camp);wants=null;}J.pass(i);return true;}
    let wants=null;const stand=(l,c)=>{if(l.play.stand)l.play.stand(max(0,min(camps(l.part)-1,c<0?camps(l.part)+c:c)));l.camp=l.play.veteran?l.play.veteran.camp:0;};
    function beyond(code,V,l){const i=stepOf(l),n=camps(l.part);if(code==='Item:next'&&V.camp>=n-1&&i<chain.length-1){go(chain[i+1],0);return true;}if(code==='Item:before'&&V.camp<=0&&i>0){go(chain[i-1],-1);return true;}return false;}

    // ---------- each step, each picture ----------
    // (What one has mined goes along from part to part: giant-crystals.js begins with none.)
    function run(l,dt){const c=!l.hooked&&l!==l0&&typeof game!=='undefined'&&game?game.crystal:null,n=c?c.state.stock:0;l.play.update(dt);if(c){c.state.stock=n;l.hooked=true;}}
    function update(dt){
      if(!began)began=performance.now();const c=cur,n=ahead();run(c,dt);
      // (What stands on the next part wakes as the bird comes near it.)
      if(n&&n.play&&n.group.visible)run(n,dt);
      if(pending!==null){const i=pending,l=layers.get(i);if(l){change(i);if(wants&&wants.i===i)stand(l,wants.camp);wants=null;}else pending=null;}
      if(after&&(after[0]-=dt)<=0){show(after[1]);after=null;}if(calm>0)calm-=dt;if(shown>0&&(shown-=dt)<=0){cardE.classList.remove('on');setTimeout(()=>{if(!cardE.classList.contains('on'))document.body.classList.remove('part-card');},550);/* (when it has faded) */if(late){late=false;J.said=tripRules.SAID;}}if(saying>0&&(saying-=dt)<=0)sayE.classList.remove('on');
    }
    // ---------- into his fire, and out of it ----------
    // His real core is 540 m wide; on the ring round it the same machine is there 17 m wide (veteran-core-look.js). The one takes the place of the other as the bird comes through the edge of the real one: behind its fire, which fills the picture for a moment; so, too, as one leaves. Who looks away from it sees no fire and no change.
    // near: the small one is there. (Its look asks only whether one is in his waist: here it is told so only when near.)
    const blaze=(()=>{
      const MID=[0,776,0],IN=460,OUT=300,UP=.8,DOWN=1.4,V=new THREE.Vector3(),S={k:0,near:false,at:1e9};let quad=null;
      function step(dt,camera){
        const l=[cur,ahead()].find(l=>l&&l.play&&l.play.core&&l.play.core.look);if(!l){S.k=0;S.near=false;return;}const look=l.play.core.look,here=B.here===level.body.part(l.part.q.part);
        if(!look.told){const show=look.show;look.told=true;look.show=h=>show(h&&S.near);}
        if(J.to!==null||B.wait){S.near=cur===l;S.k=0;return;}let want=S.near;
        if(flying()){const c=camera.position,d=S.at=here?hypot(c.x+B.at.x-MID[0],c.y+B.at.y-MID[1],c.z+B.at.z-MID[2]):1e9;want=d<(S.near?OUT:IN);
          if(want!==S.near){camera.getWorldDirection(V);const away=d<1e8?-(V.x*(c.x+B.at.x-MID[0])+V.y*(c.y+B.at.y-MID[1])+V.z*(c.z+B.at.z-MID[2]))/d:-1;if(S.k>=1||S.k<=0&&away<-.35)S.near=want;}}
        else if(cur===l)S.near=want=true;else if(!here)S.near=want=false;
        S.k=want!==S.near?min(1,S.k+dt/UP):max(0,S.k-dt/DOWN);
      }
      function draw(renderer,camera){
        if(S.k<=0)return;const G=shaders.uniforms;
        if(!quad){const u={k:{value:0},wide:{value:1},dim:{value:new THREE.Vector3(1,1,1)},t:G.t,tiles:G.tiles},m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
          fragmentShader:`uniform float k,t,wide;uniform vec3 dim;uniform sampler2D tiles;varying vec2 v;float n(vec2 q){return textureLod(tiles,q,0.).r;/* (without: a seam where the angle begins anew) */}void main(){vec2 q=v*vec2(wide,1.);float r=length(q),a=atan(q.y,q.x)/6.2831853,b=n(vec2(a*2.,.16*r-.55*t))*.5+n(vec2(a*5.+.3,.30*r-.95*t))*.32+n(vec2(a*11.+.7,.7*r-1.5*t))*.18,
              // (In the middle, where all rays would meet in a point, it boils.)
              m=n(q*.21+vec2(.13,-.31)*t)*.5+n(q*.47-vec2(.23,.52)*t+.3)*.32+n(q*1.1+vec2(.31,-.8)*t+.7)*.18,s=smoothstep(.22,.78,mix(m,b,smoothstep(.12,.75,r))),
              o=smoothstep(1.-k,1.35-k,.40+.60*s);vec3 c=mix(vec3(.34,.030,.008),vec3(1.,.36,.07),s*s)+vec3(1.,.62,.24)*.35*smoothstep(.72,1.,s)*(1.-.3*r);gl_FragColor=vec4(c*dim*o,o);}`}));
          m.frustumCulled=false;const s=new THREE.Scene();s.add(m);quad={u,s};}
        quad.u.k.value=S.k*S.k*(3-2*S.k);quad.u.wide.value=camera.aspect;if(G.handLight)quad.u.dim.value.set(1,1,1).divide(G.handLight.value);const was=renderer.autoClear;renderer.autoClear=false;renderer.render(quad.s,camera);renderer.autoClear=was;
      }
      return {S,step,draw};
    })();
    let then=performance.now();
    function view(camera){
      const now=performance.now(),dt=min(.1,max(0,now-then)/1000);then=now;const n=ahead(),Q=bird&&bird.S,soon=!!n&&n.lit&&flying()&&(Q.st==='land'||Q.st==='fly'&&!!Q.plan&&Q.t-bigBirdRules.JOIN>Q.plan.T-14);
      blaze.step(dt,camera);if(n){n.group.visible=soon;if(soon)n.play.view(camera);}cur.play.view(camera);
      // What the armour has left on his rock: of the part one is on; on the way over, of the one one comes to.
      const m=(soon&&dawn()>.75?n:cur).marks;if(m!==S.told||m){S.told=m;if(m){for(const k of ['wMap'])U[k].value=m[k].value;U.wBox.value.copy(m.wBox.value);U.wHome.value.copy(m.wHome.value);U.wOut.value.copy(m.wOut.value);}else if(U.wHome)U.wHome.value.w=-1;}
      if(due!==null)make(due,W.world.renderer,camera);due=dt;/* (made as the picture is done: render; if that did not come: now) */
    }
    // ---------- it begins ----------
    // JERKS: shaders that are wanted later are made with all the others, behind the bar: those of the worn edges of the parts still to come (drawn with for the first time each takes the card 80 to 260 ms), the plain one of send, and what glows at a ledge in reach (climb-room.js: its blocks have colours of their own, which giantFast.warm does not see: 20 to 100 ms at the first ledge).
    level.fresh.push(r=>{target=r.getRenderTarget();});/* (what the picture is painted on: the shaders are made for that) */
    if(level.warm){const w=new THREE.Scene(),g=new THREE.BufferGeometry(),next=S.riding?[]/* (not before the ride: who clicks at once would wait for them, .3 to .7 s) */:chain.slice(here()+1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));const show=m=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;w.add(o);};show(none);
      for(const [id,X] of [['shin',typeof shinEdges!=='undefined'&&shinEdges],['knee',typeof kneeEdges!=='undefined'&&kneeEdges],['hip',typeof hipEdges!=='undefined'&&hipEdges]])if(X&&X.stuff&&next.includes(id))show(X.stuff(level));
      // (Begun where neither armour nor a fire is, before his hand: 140 and 350 ms, when the next part has them.)
      const q=l0.part.q,later=f=>next.some(id=>M.get(id).walls.some(f));if(q.n&&q.fires===false&&later(q=>q.fires!==false&&q.camps))campFires(null,q,level.world).concat(veteranGarden.bark(level.world.world.U)).forEach(show);if(q.n&&!l0.walls.some(q=>q.armour)&&later(q=>q.armour)&&typeof tornArmour!=='undefined')show(tornArmour.look(null,level,{q}));
      level.warm.push([w,fight.camera]);for(const o of w.children)worn.add(o.material.fragmentShader);
      if(!S.riding)level.fresh.push((r,camera,sc)=>{const had=new Set();sc.traverse(o=>{if(o.isInstancedMesh&&o.instanceColor&&!had.has(o.material)){had.add(o.material);r.compile(o,camera,sc);}});for(const o of [level.world.cubes.shades])r.compile(o,camera);/* (the near rock's shadow: after the ride it is drawn for the first time as one lands) */});
      // (After the ride one sees the hands for the first time as one lands on him: their pictures took 25 to 40 ms each. They and their shapes hang in the scene, never seen, so that giantFast.hand gives them to the card with all the rest, behind the bar.)
      const hid=new THREE.Group(),maps={};let n=0;hid.visible=false;fight.layer.traverse(o=>{if(!o.isMesh)return;hid.add(new THREE.Mesh(o.geometry,none));for(const m of [].concat(o.material))for(const t of [...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u&&u.value)])if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.isDepthTexture&&!Object.values(maps).some(q=>q.value===t))maps['m'+n++]={value:t};});
      const all=none.clone();all.uniforms=maps;hid.add(new THREE.Mesh(g,all));scene.add(hid);
      // (On the ride, while he is still far, a piece a picture, not as one lands on him: his coarse shape, journey-clear.js, and the cracks round his bolts.)
      if(S.riding){let n=900;const B=level.body,some=()=>{const k=level.bolts&&level.bolts.look,q=B.near.parts.get(B.part(l0.part.q.part)),c=T.clear;let more=false;if(c&&c.make&&!c.shape){c.make(false);more=true;}else if(k&&k.lay&&q&&!k.lay(B.near,q))more=true;if(more&&S.riding&&--n>0)level.fresh.push(some);};level.fresh.push(some);}}
    L.begin({base:T,scene,p,fight});scene.add(l0.group);l0.i=here();l0.group.userData.bubble=scene.userData.bubble;L.within(l0,()=>{l0.play=l0.demo(l0.group,p,fight);});L.ready(l0);if(level.warm)level.warm.push(...l0.warm);/* (its shaders, the bubble's too, with all the others: giant-crystals.js) */l0.lit=true;l0.group.traverse(o=>{for(const m of [].concat(o.material||[]))if(m.fragmentShader)worn.add(m.fragmentShader);});l0.camp=S.begin.camp;L.use(l0);
    S.play={T,blaze,go,done,arrived,ready,light,dawn,flying,layers,get cur(){return cur;},get job(){return job;},open,finish,show,make,card,count,bird,chain,change};
    face=Object.create(l0.play);Object.assign(face,{update,view,frame:level.frame,render(renderer,camera){const o=cur.play;if(o.render)o.render(renderer,camera);blaze.draw(renderer,camera);if(due!==null){const dt=due;due=null;make(dt,renderer,camera);}}});
    // Where one begins: at the camp the address says, or the last fire; or just there.
    if(S.begin.at)just(S.begin.at);if(S.begin.camp||S.begin.at)J.go(here());
    // &at=u,v: on the floor there, or the nearest one under it; if there is none, at the nearest camp.
    function just([u,v]){
      const q=cur.part.q;if(!q.outline)return;const K=journeyRock.at(q),none=()=>9,f=(v,w)=>K.at(q.n[0]*w+q.s[0]*u,v,q.n[1]*w+q.s[1]*u,none);
      for(let y=v+1;y>v-16;y-=.1){const w=K.high(u,y+.7)+.75;if(f(y,w)>-.05&&f(y-.12,w)<0&&f(y+.9,w)>.35&&f(y+1.7,w)>.2&&K.shut(u,y)<-.5){Object.assign(starts[here()],{at:[q.n[0]*w+q.s[0]*u,y+.05,q.n[1]*w+q.s[1]*u],yaw:Math.atan2(q.n[0],q.n[1]),pitch:.3});return;}}
      let b=0;q.camps.forEach((c,i)=>{if(hypot(c.u-u,c.v-v)<hypot(q.camps[b].u-u,q.camps[b].v-v))b=i;});stand(cur,b);
    }
    // (While one rides nobody looks at his foot, and its vines are made as one looks, over some seconds: they would all be there at once a while after the leap. So here, as the page loads.)
    if(S.riding&&level.vines){const t=Date.now();level.vines.make(cur.part.q);S.vines=Date.now()-t;}
    return face;
  }
  return {on,trip,level,parts,wall:id=>{const a=parts().get(id);return a?a.q:null;},prepare,get S(){return S;}};
})();
