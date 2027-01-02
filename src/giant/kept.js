'use strict';
// KEPT FOR THE NEXT TIME (wherever he stands: ?level=full, journey, hand, veteran): the few things of him that take long to work out and are small: his rocks (before each triangle is cut in four), what grows on him, his head, his footprints. All else is made anew, that is quicker than to fetch it.
// The first time two workers make them while all the other scripts come in; they lie in the browser (IndexedDB) from then on. The last of his own files in index.html; both loaders wait for keptShapes.ready before game.js.
// RECIPES: each thing is made by a text that is whole in itself: his functions as they are written (toString, source), no THREE, no page. The worker runs that text, and the sum of that same text (and of what the worker does with it, the numbers it is given, and the browser) is the thing's name in the store: so nothing it depends on can be forgotten: the worker would not run. One changed letter, and it is made anew. The newest NEW of each stay (two folders of the game, side by side).
// WHO ASKS counts, too: plants and head are made from what giant.js hands to them (rocks, wishes, joints): each keeps a number of what it was made from (from), and is taken only by one who hands over the very same. And what a later file of the page changes in him (a number of his bones, a rock more, another maker): seen() remembers how he was, still() asks at the taking: another one: nothing old is taken. (tests: work it through the real callers.)
// take(name, on, from) -> the thing, once; or null: then whoever asks makes it himself, as ever. ?kept=0: all of this is off.
// It goes wrong: no store, a full one, a forbidden one, one that never answers: the workers make him each time. No workers, a worker that breaks or never answers: what is missing is made as ever. Two starts with kept things that never came to their end: all of it is thrown away.
// Nothing here may end in an error or a long wait: each thing of the browser that is used has its way out, and each is tried (tests/giant-kept-check.js).
var keptShapes=(()=>{
  // LONG: nobody waits longer for all of it than that (ms); OPEN, READ: for the store, HERE: for a worker's first sign. ROOM: with less free space (bytes) nothing is put away.
  const NAME='up-kept',NEW=2,LONG=6e4,OPEN=4e3,READ=15e3,HERE=15e3,ROOM=5e8,TRY='up.kept.try',web=typeof location!=='undefined'&&typeof Worker!=='undefined'&&typeof Blob!=='undefined',S={used:[],made:[],kept:[],not:[],ms:0,why:''},there=new Map();
  const note=(k,v)=>{try{return v===undefined?localStorage.getItem(k):v===null?localStorage.removeItem(k):localStorage.setItem(k,v);}catch{return null;}};
  // ---------- the store: used here and, as text, in the workers ----------
  const store=(NAME,NEW,OPEN,READ)=>{let base=null;
    // soon: waits for p, ms at most. Counted in quarters of a second, one after the other: while a long script works nothing is counted, and what has come meanwhile is heard first. quiet: Firefox tells the whole page of every mistake in the store that nobody has called settled.
    const soon=(p,ms,who)=>new Promise((r,no)=>{let n=ms/250,t=0;const on=()=>{t=n-->0?setTimeout(on,250):no(new Error(who+' does not answer'));};on();p.then(v=>{clearTimeout(t);r(v);},e=>{clearTimeout(t);no(e);});}),quiet=e=>{try{e.preventDefault();}catch{}};
    const wish=q=>new Promise((r,no)=>{q.onsuccess=()=>r(q.result);q.onerror=e=>{quiet(e);no(q.error||new Error('store'));};});
    const open=()=>base=base||soon(new Promise((r,no)=>{const q=indexedDB.open(NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore('shapes');q.onblocked=()=>no(new Error('blocked'));q.onerror=e=>{quiet(e);no(q.error||new Error('store'));};q.onsuccess=()=>{const b=q.result;b.onversionchange=()=>b.close();r(b);};}),OPEN,'the store');
    // (How long each row is and some of its numbers: what comes back must be what was put away.)
    const sum=(v,h=5381)=>{if(ArrayBuffer.isView(v)){const b=new Uint8Array(v.buffer,v.byteOffset,v.byteLength),n=Math.max(1,Math.floor(b.length/4096));h=Math.imul(h,33)^b.length;for(let i=0;i<b.length;i+=n)h=Math.imul(h,33)^b[i];return h;}if(v&&typeof v==='object'){for(const k of Object.keys(v))h=sum(v[k],Math.imul(h,33)^k.length);return h;}const t=String(v);for(let i=0;i<t.length;i++)h=Math.imul(h,33)^t.charCodeAt(i);return h;};
    return {open,sum,soon,
      async get(name,key){const b=await open(),v=await soon(wish(b.transaction('shapes').objectStore('shapes').get(name+'|'+key)),READ,'the store');return v&&v.sum===sum(v.value)?v.value:null;},
      put(b,name,key,value){return new Promise((r,no)=>{const t=b.transaction('shapes','readwrite'),s=t.objectStore('shapes');t.oncomplete=()=>r();t.onabort=()=>no(t.error||new Error('no room'));t.onerror=e=>{quiet(e);no(t.error||e&&e.target&&e.target.error||new Error('no room'));try{t.abort();}catch{}};s.put({value,sum:sum(value)},name+'|'+key);
        const q=s.get('of '+name);q.onsuccess=()=>{const l=[key,...(q.result||[]).filter(k=>k!==key)];for(const old of l.splice(NEW))s.delete(name+'|'+old);s.put(l,'of '+name);};});},
      async clear(){const b=await open();await soon(wish(b.transaction('shapes','readwrite').objectStore('shapes').clear()),OPEN,'the store');}};};
  // ---------- the recipes ----------  (also: what else it depends on: his grain, which the page works out and gives to the worker)
  const own=(n,f)=>`const ${n}=(${f})();\n`,is=(n,f)=>`const ${n}=${f};\n`;
  function recipes(){
    const walk=own('giantHand',giantHand.source)+own('giantWalk',giantWalk.source)+is('giantShapes',giantShapes),rocks=walk+own('giantGap',giantGap.source)+'const giantMore=[];\n'+giantMore.source.map(f=>`(${f})();\n`).join('')+is('giantStones',giantStones),grown=rocks+is('giantFour',giantFour)+is('giantPlants',giantPlants)+is('giantPlants.pack',giantPlants.pack).slice(6)+is('giantPlants.from',giantPlants.from).slice(6),
      first=20261,size=10,kind='D';
    return [
      {name:'stones',on:[first,size],text:rocks},
      {name:'plants',on:[first,size],text:grown,also:THREE.REVISION+giantGrains},
      {name:'head',on:[kind],text:walk+is('giantHead',giantHead)},
      {name:'prints',on:[],text:walk+is('prints',prints)}];
  }
  // What each worker does. (He is asked for the bones of his head before he has a body: giantStones().rest would do, but that is not there yet: bones: where each joint is.)
  const JOBS=[
    {names:['stones','plants'],does:`const [first,size]=on.stones,s=giantStones(first,size,true),four=giantFour(s);give('stones',s);give('plants',giantPlants(null,{...four,wishes:s.wishes,rest:s.rest,PARTS:giantWalk.PARTS,size,big:true,grain,bare:(part,p)=>giantGap.bare(part,...p)}));`,grain:true},
    {names:['head','prints'],does:`give('prints',prints(1,{walk:{only:1}}));const Z=giantWalk.SIZE,h=[0,1,2].map(i=>[[0,Z.pelvis,0],Z.waist,Z.chest,Z.head].reduce((s,v)=>s+v[i],0)),home=[];home[giantWalk.PARTS.indexOf('head')]={x:h[0],y:h[1],z:h[2]};give('head',giantHead(null,{kind:on.head[0],look:{body:{big:true,uniforms:{home:{value:home}}}}}));`}];
  const word=t=>{let a=0x811c9dc5,b=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)+c|0;}return (a>>>0).toString(36)+(b>>>0).toString(36)+t.length.toString(36);};
  let end=null,over=false,list=[];const t0=performance.now();const ready=new Promise(r=>end=r),{soon}=store();
  const done=why=>{if(over)return;over=true;if(why)S.why=why;S.ms=Math.round(performance.now()-t0);if(there.size)note(TRY,String((+note(TRY)||0)+1));end();};
  const gone=e=>{S.not.push(String(e&&e.message||e));};
  // A worker for what is not there. It gives each thing as soon as it has it, and puts it away itself (this page has other things to do). (bad: what breaks in there while it works tells nobody by itself.)
  function make(job,names,save){return new Promise(r=>{
    const all=list.filter(q=>job.names.includes(q.name)),text=all.map(q=>q.text).reduce((a,b)=>b.startsWith(a)?b:a),more=all.filter(q=>!text.startsWith(q.text)).map(q=>q.text.slice(walkOf.length)).join(''),on={},keys={};for(const q of all){on[q.name]=q.on;keys[q.name]=q.key;}
    const code=`'use strict';\n${text}\n${more}const store=(${store})(${JSON.stringify(NAME)},${NEW},${OPEN},${READ});
onmessage=async({data:{on,keys,names,grain,save}})=>{postMessage({here:true});let base=null;if(save)try{base=await store.open();}catch{}const last=[];
  const give=(name,value)=>{if(!names.includes(name))return;if(base)try{last.push(store.put(base,name,keys[name],value).then(()=>postMessage({kept:name}),e=>postMessage({not:name+': '+(e&&e.name||e)})));}catch(e){postMessage({not:name+': '+e.name});}
    const l=new Set(),look=v=>{if(ArrayBuffer.isView(v))l.add(v.buffer);else if(v&&typeof v==='object')for(const k in v)look(v[k]);};look(value);postMessage({name,value},[...l]);};
  try{${job.does}}catch(e){postMessage({bad:String(e&&e.message||e)+' '+String(e&&e.stack||'').slice(0,400)});}
  await Promise.allSettled(last);postMessage({end:true});};`;
    let w,hear;const left=new Set(names),stop=e=>{if(e)gone(e);r();};
    try{const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));w=new Worker(url);setTimeout(()=>w.terminate(),LONG*5);soon(new Promise(r=>hear=r),HERE,'a worker').catch(e=>{w.terminate();stop(e);});w.onmessage=({data})=>{hear();if(data.here)URL.revokeObjectURL(url);else if(data.name){if(!over){there.set(data.name,data.value);S.made.push(data.name);}left.delete(data.name);if(!left.size)r();}else if(data.kept)S.kept.push(data.kept);else if(data.not)gone(data.not);else if(data.bad)stop(data.bad);else if(data.end)w.terminate();};
      w.onerror=e=>{hear();if(e&&e.preventDefault)e.preventDefault();w.terminate();stop(e&&e.message||'a worker broke');};w.onmessageerror=()=>stop('a worker: not to be read');
      w.postMessage({on,keys,names,save,grain:job.grain?grainOf():null});}catch(e){stop(e);}
  });}
  // His grain as numbers, as more-trees.js reads it from the picture on the card.
  const grainOf=()=>{const d=giantGrains(THREE),g=new Float32Array(64**3),f=THREE.DataUtils.fromHalfFloat;for(let i=0;i<g.length;i++)g[i]=f(d[i*4+3]);return g;};
  let walkOf='';const keyOf=q=>word(q.text+(q.also||'')+JOBS.find(j=>j.names.includes(q.name)).does+JSON.stringify(q.on)+navigator.userAgent);
  // How he is: all that hangs on his makers, each function itself, each number as it stands. (giantGap.bare not: levels change it, and more-trees.js asks for that: plain.)
  // (His pose by what it gives, not by who gives it: at the eight moments at which more-trees.js asks where his parts rub; fast.js, his hand .. put more into it.)
  let was=null;const poses=()=>JSON.stringify(Array.from({length:8},(_,i)=>{const a=giantWalk.pose(i*giantWalk.STRIDE/8).at;return giantWalk.PARTS.map(n=>a[n]);})),how=()=>[['',{giantShapes,giantStones,giantFour,giantPlants,giantHead,prints,giantGrains}],['hand',giantHand],['walk',giantWalk],['gap',giantGap],['more',giantMore],['plants',giantPlants]].flatMap(([n,o])=>Object.keys(o).filter(k=>!(n==='gap'&&k==='bare')).flatMap(k=>[n+'.'+k,n+k==='walkpose'?poses():typeof o[k]==='function'?o[k]:JSON.stringify(o[k]),...(o[k]&&typeof o[k].rocks==='function'?[o[k].rocks]:[])])),seen=()=>{was=how();},still=()=>{try{const a=how();return !!was&&a.length===was.length&&a.every((v,i)=>v===was[i]);}catch{return false;}};
  async function begin(){
    if(new URLSearchParams(location.search).get('kept')==='0'){done('off');return;}
    seen();list=recipes();walkOf=own('giantHand',giantHand.source)+own('giantWalk',giantWalk.source)+is('giantShapes',giantShapes);for(const q of list)q.key=keyOf(q);setTimeout(()=>done('too slow'),LONG);
    const s=store(NAME,NEW,OPEN,READ);let save=false,bad=+note(TRY)>1;try{save=!!indexedDB;}catch{}
    if(save)try{if(bad){note(TRY,null);S.bad=true;await s.clear();}await s.open();}catch(e){save=false;gone(e);}
    if(save&&!bad)await Promise.all(list.map(q=>s.get(q.name,q.key).then(v=>{if(v)there.set(q.name,v);},gone)));
    S.had=[...there.keys()];const jobs=JOBS.map(j=>[j,j.names.filter(n=>!there.has(n))]).filter(([,n])=>n.length);
    if(save&&jobs.length)try{const e=await soon(navigator.storage.estimate(),OPEN/2,'the room');if(e.quota-e.usage<ROOM){save=false;gone('little room');}}catch{}
    await Promise.all(jobs.map(([j,n])=>make(j,n,save)));done();
  }
  function take(name,on,from){const q=list.find(q=>q.name===name),v=there.get(name);if(!q||!v||JSON.stringify(q.on)!==JSON.stringify(on))return null;if(!still()){gone(name+': he has been changed since');return null;}if(from&&from()!==v.from){gone(name+': asked for with other numbers');return null;}there.delete(name);S.used.push(name);return v;}
  // begun: he stands there: what was kept was good; what nobody has asked for goes out of the memory.
  const begun=()=>{note(TRY,null);there.clear();S.begun=true;};
  if(!web)done('no page');else{begin().catch(e=>{gone(e);done('broken');});const i=setInterval(()=>{if(typeof game!=='undefined'){clearInterval(i);begun();}},2000);}
  return {S,ready,take,begun,recipes,store,word,keyOf,JOBS,seen,still};
})();
if(typeof module!=='undefined')module.exports={keptShapes};
