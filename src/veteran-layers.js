'use strict';
// THE FRAME OF THE VETERAN: how a part of him is hung into the level while it runs, and taken out again (browser only).
// All that stands on him hangs itself into a level by one call before its play begins: NAME(level, list) goes round level.demo, level.surface .. (veteran-foes.js, veteran-bolts.js, veteran-armour.js). Here each part has a layer of its own: what such a call has changed in the level is written down
// for that layer, and put back at once; only one layer is in force at a time (use), so two parts can be there side by side: the one one is on, and the next one, made ready bit by bit.
// (The level editor does the same in its own way, one kind upon another: src/edit/stage.js.)
// frameLayers(level, own: what the level says without any part: {surface, rayHit, mayEdge, bare}) -> {make(part), within(layer, f), stage(layer, f), ready(layer), use(layer), drop(layer), begin({..}), cur, all}.
function frameLayers(level,own){
  const ABSENT={},DOORS=['surface','rayHit','mayEdge','bare'],PULLS=['drag','blow','heave','share'],HOLD=['crabs','bolts','banners','snails'],SKIP=new Set([...DOORS,'demo','tug','walls','body','eye','saplings']),STAY=new Set(['hints','keep','warm']);
  // ground: what a host was before any part: host -> name -> value. hosts: the things such calls change.
  const ground=new Map(),all=[],plain=o=>o!==null&&typeof o==='object';let hosts=[level],cur=null,near=null,world=null,mode='live',P=null,his=null;
  const real={};for(const k of DOORS)real[k]=own[k];
  // ---------- doors ----------
  // Who climbs keeps the functions it was given as the level began (climb-room.js): so these ask what is in force now.
  const now=k=>cur&&cur.doors[k]||real[k],door={surface:(...a)=>now('surface')(...a),rayHit:(...a)=>now('rayHit')(...a),mayEdge:(...a)=>{const f=now('mayEdge');return f?f(...a):true;},
    // (What grows on a place of him: that asks the part it belongs to, wherever one is.)
    bare(n,...a){let r=0,some=false;for(const l of all)if(l.on.has(n)&&l.doors.bare){some=true;const v=l.doors.bare(n,...a);if(v===true)return true;if(v)r=v;}return some?r:real.bare?real.bare(n,...a):0;}};
  // What his moves do to who holds on: the things of a part may take some of it away (level.bolts.holds .., before the storm of the edge is put on top: edge.js), and a crystal's bubble all of it (level.shelter).
  const pulls=()=>({own:null,now:null}),inner=pulls(),outer=pulls(),pull={was:null};
  const hold=D=>({holds(m){const o={};for(const k of PULLS)if(m[k])o[k]=m[k];D.own=o;D.now=o;for(const k in o)m[k]=(...a)=>D.now[k](...a);if(D===inner){o.tires=m.tires||(c=>carryRules.tires(c));m.tires=(...a)=>D.now.tires(...a);m.front=()=>!!(D.now.front&&D.now.front());}}});
  function doors(){for(const k of DOORS)level[k]=door[k];level.tug=was=>{pull.was=was;return ()=>cur&&cur.pull?cur.pull():was?was():[0,0,0];};}
  // How he stands (level.world.walk): a part may tell a piece of him otherwise (the ring round his core swings: veteran-core.js). Whoever asked for his walk as the level began has this one, which goes through all parts that are there.
  function walks(){const W=level.world,own=W.walk,mine=Object.create(own);his={own,mine};mine.pose=(...a)=>{let f=own;for(const l of all)if(l.walk)f=l.walk;return f.pose(...a);};W.walk=mine;}
  // ---------- what is in force ----------
  const get=(l,h,k,v)=>{const m=l&&l.vals.get(h);return m&&m.has(k)?m.get(k):v;};
  // (What was changed since, while it ran: that is its own now, or the level's.)
  function back(){if(mode!=='live')return;for(const [h,G] of ground)for(const [k,v] of G){const d=Object.getOwnPropertyDescriptor(h,k),is=d?d.value:ABSENT,m=cur&&cur.vals.get(h);if(m&&m.has(k)){if(m.get(k)!==is)m.set(k,is);}else if(v!==is)G.set(k,is);}}
  function put(l){for(const [h,G] of ground)for(const [k,v] of G){const x=get(l,h,k,v);if(x===ABSENT){if(k in h)delete h[k];}else if(h[k]!==x)h[k]=x;}}
  function use(l){back();mode='live';cur=l;put(l);doors();inner.now=l&&l.inner||inner.own;outer.now=l&&l.outer||outer.own;stick();}
  // What sticks in him (near.js: S.more, one for each part of him, one after the other): that of the part one is on, then that of the others that are there.
  function stick(){
    if(!near)return;const L=[cur,...all.filter(l=>l!==cur)].filter(l=>l&&l.more);if(L.length<2){near.S.more=L.length?L[0].more:null;}
    else{const l=[];for(const a of L)for(let m=a.more;m;m=m.next){const q=l.find(q=>q.part===m.part),F=m.F.bind(m);if(q){const f=q.F;q.F=(x,y,z,d)=>F(x,y,z,f(x,y,z,d));}else l.push({part:m.part,F,next:null});}l.forEach((m,i)=>{m.next=l[i+1]||null;});near.S.more=l[0];}
    const A=all.flatMap(l=>l.also||[]);if(A.length)near.S.also=A;else if(near.S.also)near.S.also=undefined;
  }
  // ---------- one call, and what it has changed ----------
  const snap=h=>{const m=new Map();for(const k of Object.keys(h)){if(h===level&&SKIP.has(k))continue;const d=Object.getOwnPropertyDescriptor(h,k);if('value' in d)m.set(k,[d.value,Array.isArray(d.value)&&d.value.length<4000?d.value.slice():null]);}return m;};
  function within(l,f){
    const was=cur;back();mode='make';cur=l;put(l);for(const k of DOORS){const v=l.doors[k]||real[k];if(v)level[k]=v;else delete level[k];}if(l.tug)level.tug=l.tug;else delete level.tug;
    if(near){near.S.more=l.more||null;near.S.also=l.also||undefined;}
    if(his)world.walk=his.own;
    // (Lists tell their wall themselves; what does not means the first one.)
    const order=level.walls&&level.walls.slice();if(order){const mine=order.filter(q=>l.walls.includes(q));level.walls.splice(0,order.length,...mine,...order.filter(q=>!mine.includes(q)));}
    const seen=hosts.filter(plain).map(h=>[h,snap(h)]),O=THREE.Object3D.prototype,add=O.add,put1=[],ears=[],ear=window.addEventListener,nodes=new Set([...document.head.children,...document.body.children]),theirs=[...new Set(all.flatMap(o=>[...o.names]))]/* (words other parts have put on the page: off for a moment, so that one sees whether this one wants them, too) */,marks=new Set([...document.body.classList].filter(c=>!theirs.includes(c))),N=typeof giantNoise!=='undefined'?giantNoise:null,on=N&&N.on,lamps=world&&world.world.giant.tech&&world.world.giant.tech.lights,lit=lamps?new Set(lamps):null;
    O.add=function(...a){for(const o of a)if(o&&o!==this)put1.push([this,o]);return add.apply(this,a);};window.addEventListener=function(...a){ears.push(a);return ear.apply(window,a);};if(N&&on)N.on=f=>{const off=on(f);l.undo.push(off);return off;};
    document.body.classList.remove(...theirs);let failed=null;try{f();}catch(e){failed=e;}
    O.add=add;delete window.addEventListener;if(window.addEventListener!==ear)window.addEventListener=ear;if(N&&on)N.on=on;
    for(const [h,m] of seen){const w=l.vals.get(h)||new Map(),G=ground.get(h)||new Map(),keys=new Set([...m.keys(),...Object.keys(h).filter(k=>!(h===level&&SKIP.has(k)))]);
      for(const k of keys){const d=Object.getOwnPropertyDescriptor(h,k);if(d&&!('value' in d))continue;const v=d?d.value:ABSENT,a=m.get(k),b=a?a[0]:ABSENT;if(v!==b){w.set(k,v);if(!G.has(k))G.set(k,b);continue;}
        // (A list: only what came in goes out again.)
        if(a&&a[1]&&(v.length!==a[1].length||v.some((x,i)=>x!==a[1][i]))){const had=new Set(a[1]),came=v.filter(x=>!had.has(x));if(k==='warm'){l.warm.push(...came);v.splice(0,v.length,...a[1]);}else if(!STAY.has(k)&&came.length)l.undo.push(()=>{for(const x of came){const j=v.lastIndexOf(x);if(j>=0)v.splice(j,1);}});}}
      if(w.size)l.vals.set(h,w);if(G.size)ground.set(h,G);}
    for(const k of DOORS)if(level[k]!==real[k])l.doors[k]=level[k];l.tug=level.tug||null;if(near){l.more=near.S.more;l.also=near.S.also||null;}
    if(order)level.walls.splice(0,order.length,...order);if(his){if(world.walk!==his.own)l.walk=world.walk;world.walk=his.mine;}
    const kids=new Set(put1.map(q=>q[1])),top=put1.filter(([a])=>!kids.has(a)&&a!==l.group);l.out.push(...top.map(q=>q[1]));
    const came=[...document.head.children,...document.body.children].filter(e=>!nodes.has(e)),names=[...document.body.classList].filter(c=>!marks.has(c));for(const c of names)l.names.add(c);document.body.classList.add(...theirs);l.undo.push(()=>{for(const e of came)e.remove();document.body.classList.remove(...names.filter(c=>!all.some(o=>o!==l&&o.names.has(c))));for(const a of ears)window.removeEventListener(...a);});
    if(lit)l.undo.push((mine=>()=>{for(let i=lamps.length;i--;)if(mine.has(lamps[i]))lamps.splice(i,1);})(new Set(lamps.filter(x=>!lit.has(x)))));
    mode='made';use(was);if(failed)throw failed;
  }
  // ---------- a layer ----------
  // part: {id, walls, ..}. group: all it puts into the scene.
  function make(part){const group=new THREE.Group();group.name='part '+part.id;const l={part,walls:part.walls,group,vals:new Map(),doors:{},tug:null,more:null,also:null,inner:null,outer:null,pull:null,play:null,undo:[],out:[],warm:[],names:new Set(),on:new Set(part.walls.map(q=>q.part)),made:false,shown:false};all.push(l);return l;}
  // One more thing on top of its play: f(level) hangs it in as ever, round level.demo.
  const stage=(l,f)=>within(l,()=>{const under=l.play;level.demo=()=>under;f(level);const d=level.demo;delete level.demo;const play=d(l.group,P.p,P.fight);if(play)l.play=play;});
  // All of it hangs: what full-room.js asks for as a level begins.
  function ready(l){
    const v=k=>{const x=get(l,level,k,ABSENT);return x===ABSENT?null:x;};l.inner={...inner.own};for(const k of HOLD){const q=v(k);if(q&&q.holds)q.holds(l.inner);}for(const f of v('grips')||[])f(l.inner);
    l.outer={...outer.own};const s=v('shelter');if(s)s(l.outer);l.pull=l.tug?l.tug(pull.was):null;l.made=true;
  }
  // Off again, for good: nothing of it stays in the picture or on the card. (The shaders stay: the next part needs them.)
  function drop(l){
    if(cur===l)use(null);const i=all.indexOf(l);if(i>=0)all.splice(i,1);for(let o=l.play;o&&o!==P.base&&o!==Object.prototype;o=Object.getPrototypeOf(o))if(Object.prototype.hasOwnProperty.call(o,'off'))try{o.off();}catch(e){console.warn('frame: '+e.message);}/* (each of those that lie one upon another) */for(const f of l.undo.reverse())try{f();}catch(e){console.warn('frame: '+e.message);}l.undo.length=0;
    const seen=new Set();for(const o of [l.group,...l.out]){if(!o.traverse)continue;o.removeFromParent();o.traverse(m=>{if(seen.has(m))return;seen.add(m);if(m.geometry&&!m.geometry.keep)m.geometry.dispose();if(m.isInstancedMesh)m.dispose();});}
    l.play=null;l.vals.clear();stick();
  }
  // The level's play is there: from now on parts can come and go while it runs. (Before: only what is said as the level is made.)
  function begin(o){P=o;near=level.body.near;world=level.world;const T=o.base;hosts=[...new Set([level,level.moves,level.auto,T.fx,T.chips,T.sticks,T.arms,o.fight,level.body,level.space,level.space&&level.space.movement])].filter(plain);/* (Not his great core: the ring takes its blades away already as the bird comes in, before its part is the one in force, and gives them back itself: off().) */}
  // As full-room.js makes the level's play it finds these in place of a part's own.
  function gate(f){doors();if(level.world)walks();const was={};for(const k of [...HOLD,'grips','shelter'])if(k in level){was[k]=level[k];delete level[k];}level.bolts=hold(inner);level.shelter=m=>hold(outer).holds(m);try{return f();}finally{delete level.bolts;delete level.shelter;Object.assign(level,was);}}
  return {make,within,stage,ready,use,drop,begin,gate,doors,stick,all,get cur(){return cur;}};
}
