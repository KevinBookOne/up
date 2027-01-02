'use strict';
// THE LOADING BAR, on the web only (opened from the disk, the scripts of index.html run as plain tags, as ever).
// index.html has the list of scripts (#scripts) and the bar's picture (#loading). start() fetches them all at once, counts
// their bytes as they come in, and runs each one as soon as it and all before it are there. Then it has the shaders made, waits
// for the first view of the cave, and goes. If anything in here breaks, the scripts that are left run as plain tags.
const loadingRules = (() => {
  const {max,min,floor,log}=Math;
  // DOWN: the download's part of the bar; the rest is the work after it. GUESS: bytes of a script whose size nobody has told
  // yet. EACH: about how many ms a script works, HEAVY: the long ones; SHADERS, VIEW: the shaders, the first view. WIDE: the
  // bar in letter pixels.
  const DOWN=.7,GUESS=4e4,EACH=10,HEAVY={'src/world.js':1000,'src/game.js':3000},SHADERS=2500,VIEW=800,WIDE=176;
  // (HEAVY.shaders: in place of SHADERS, for a level that has many: the giant, index.html.)
  const cost=src=>HEAVY[src]||EACH;
  // files: [{src, size (0: not known), got, here}]. How much of them is here, by bytes: 1 only when all are.
  function down(files){
    let got=0,all=0;for(const f of files){got+=f.got;all+=f.here?f.got:max(f.size||GUESS,f.got+1);}
    return files.every(f=>f.here)?1:got/all;
  }
  // The bar, 0..1; work: ms of work done, before: where it was. It never goes back, and is not full before the end.
  const bar=(files,work,before=0)=>max(before,min(.99,DOWN*down(files)+(1-DOWN)*work/files.reduce((s,f)=>s+cost(f.src),(HEAVY.shaders||SHADERS)+VIEW)));
  const pixels=v=>v>=1?WIDE:floor(WIDE*v);
  // While a long script works the page cannot draw, so the way of the bar is told before: from pixel a to just before b, one
  // by one, ever slower, most of it in ms. -> [[pixel, at ms]...]
  const glide=(a,b,ms)=>Array.from({length:max(0,b-a)},(_,i)=>[a+i,-log(1-i/(b-a))*ms/1.6]);
  return {DOWN,GUESS,HEAVY,SHADERS,VIEW,WIDE,cost,down,bar,pixels,glide};
})();

const loading = (() => {
  const R=loadingRules;
  // TRIES: so often a script is asked for before the page says so; STALL: ms without a single byte, then it says so too.
  const TRIES=3,STALL=20e3;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  // Waits for p, ms at most.
  const atMost=(ms,p)=>{let t;return Promise.race([p,new Promise(r=>t=setTimeout(r,ms))]).finally(()=>clearTimeout(t));};
  // The next picture on the screen.
  const frame=ms=>atMost(ms,new Promise(r=>requestAnimationFrame(()=>setTimeout(r))));

  // The picture. What goes wrong in it must not stop the game.
  function view(){
    const box=document.getElementById('loading'),rail=box.querySelector('[role=progressbar]'),fill=rail.firstElementChild,main=document.querySelector('main');
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,at=n=>`translateX(${100*(n-R.WIDE)/R.WIDE}%)`;let way=null;
    main.inert=true;
    const all={
      set(v){if(way)way.cancel();way=null;fill.style.transform=at(R.pixels(v));rail.setAttribute('aria-valuenow',Math.floor(100*v));},
      glide(v,to,ms){
        const l=R.glide(R.pixels(v),R.pixels(to),ms);if(calm||l.length<2)return;const end=l[l.length-1][1];
        way=fill.animate(l.map(([n,t])=>({transform:at(n),offset:t/end,easing:'step-end'})),{duration:end,fill:'forwards'});
      },
      // again: what its button does.
      fail(again){
        const p=box.querySelector('p'),b=box.querySelector('button'),was=p.textContent;box.classList.add('stuck');p.textContent='Some files did not arrive.';
        b.onclick=()=>{box.classList.remove('stuck');p.textContent=was;again();};b.focus();
      },
      gone(){main.inert=false;box.classList.add('gone');if(calm)box.remove();else setTimeout(()=>box.remove(),400);}
    };
    for(const k in all){const f=all[k];all[k]=(...a)=>{try{f(...a);}catch(e){console.warn('loading bar: ',e);}};}
    return all;
  }

  // The game's shaders, all asked for at once: the graphics card makes them while the page can still draw, and tells which are
  // ready (part: 0..1). Else the first picture would make them one by one, and nothing would move.
  async function shade(part){
    const {renderer,scene,camera}=game,frameOf=new THREE.WebGLRenderTarget(1,1),end=Date.now()+2e4;
    // (Into a frame, as the game draws: for the screen itself they would be others.)
    renderer.setRenderTarget(frameOf);renderer.compile(scene,camera);renderer.setRenderTarget(null);frameOf.dispose();
    const all=renderer.info.programs;
    for(let n;(n=all.filter(q=>q.isReady()).length)<all.length&&Date.now()<end;){part(n/all.length);await frame(100);}
  }

  // AHEAD. How far the giant is with the shaders of his first picture (src/giant/fast.js), 0..1; 1: it is there, and in every other level.
  // (45 s without one step: something broke: the bar goes all the same.)
  let told=-1,stood=0,last=0;const making=()=>{let k=1;try{k=(typeof cityAhead!=='undefined'?cityAhead/* CITY */:giantFast).making();}catch{}const t=Date.now();stood=k===told?stood+Math.min(1e3,t-last):0;told=k;last=t;return stood>45e3?1:k;};
  // From the disk (index.html), once all scripts have run: the bar shows this last part alone; then over().
  function until(over){
    if(making()>=1)return over();
    const see=view(),look=()=>{const k=making();if(k>=1){document.querySelector('main').inert=false;return over();}see.set(k);requestAnimationFrame(look);};look();
  }

  // false: not here, use the plain tags.
  function start(){
    if(location.protocol==='file:'||!window.fetch||!window.TextDecoder||!window.AbortController||!('body' in Response.prototype))return false;
    const files=[...document.getElementById('scripts').content.querySelectorAll('script')].map(t=>({src:t.getAttribute('src'),size:+t.dataset.size||0,got:0,here:false}));
    const see=view();let next=0,work=0,v=0,pace=1,held=false,last=Date.now(),stop=new AbortController(),asked=null;
    // Some scripts wait for the page's 'load': it comes when all is there, not before.
    const hold=e=>{held=true;e.stopImmediatePropagation();},free=()=>{removeEventListener('load',hold);if(held)dispatchEvent(new Event('load'));};
    addEventListener('load',hold);
    const show=()=>{try{see.set(v=R.bar(files,work,v));}catch{}};
    const watch=setInterval(()=>{if(!asked&&Date.now()-last>STALL){stop.abort();stop=new AbortController();last=Date.now();}},1000);
    // Asks once for all that are missing. A new try shows the bar as it really is.
    const ask=()=>asked=asked||new Promise(r=>see.fail(()=>{asked=null;last=Date.now();v=0;show();r();}));
    async function bring(f){
      for(let n=1;;n++){
        try{
          const r=await fetch(f.src,{signal:stop.signal,cache:n>1?'no-cache':'default'});if(!r.ok)throw new Error(r.status);
          // (Packed on the way: the header tells the packed size.)
          if(!f.size&&!r.headers.get('content-encoding'))f.size=+r.headers.get('content-length')||0;
          const read=r.body.getReader(),text=new TextDecoder();let s='';
          for(let q;!(q=await read.read()).done;){s+=text.decode(q.value,{stream:true});f.got+=q.value.length;last=Date.now();show();}
          f.here=true;show();return s+text.decode();
        }catch(e){
          console.warn('not here yet: '+f.src+' ('+e.message+')');f.got=0;
          if(n>=TRIES||e.name==='AbortError'){await ask();n=0;}else await wait(700*n);
        }
      }
    }
    // One step of the work: do it, and learn from a long one how quick this machine is.
    async function step(ms,job){
      const long=ms>R.cost(''),t=Date.now();
      if(long){see.glide(v,R.bar(files,work+ms,v),ms*pace);await frame(100);}
      await job();
      if(long)pace=(Date.now()-t)/ms;work+=ms;show();
    }
    // Runs a script. What it asks to draw waits (draws) until draw(): the game's first picture, till the shaders are there.
    const draws=[],draw=()=>{for(const q of draws.splice(0))requestAnimationFrame(q);};
    function run(f,text){
      const e=document.createElement('script'),ask=window.requestAnimationFrame;e.text=text+'\n//# sourceURL='+new URL(f.src,location.href);
      window.requestAnimationFrame=q=>draws.push(q);try{next++;document.body.append(e);}finally{window.requestAnimationFrame=ask;}e.remove();
    }
    (async()=>{
      const texts=files.map(bring);let pictures=null,loader=null,rest=Date.now();
      while(next<files.length){
        const f=files[next],s=await texts[next];texts[next]=null;
        await step(R.cost(f.src),async()=>{if(f.src==='src/game.js'&&typeof keptShapes!=='undefined')await keptShapes.ready;/* KEEP: him, kept or made by the workers (giant/kept.js) */run(f,s);});
        if(!loader&&window.THREE){loader=THREE.DefaultLoadingManager;loader.onStart=()=>pictures=new Promise(r=>loader.onLoad=r);}
        // A moment for the page to draw the bar.
        if(Date.now()-rest>50){await frame(100);rest=Date.now();}
      }
      clearInterval(watch);
      const from=work,all=R.HEAVY.shaders||R.SHADERS,part=q=>{work=from+q*all;show();};
      // (AHEAD: the giant begins his own, and tells: what he asks to draw waits by itself.)
      if(making()<1){draw();for(let k;(k=making())<1;){part(k);await frame(1e3);}}
      else{try{await shade(part);}catch(e){console.warn('loading bar: ',e);}draw();}
      part(1);
      // (A page in the background draws nothing.)
      if(document.hidden)await new Promise(r=>document.addEventListener('visibilitychange',r,{once:true}));
      await step(R.VIEW,async()=>{await frame(2e4);await atMost(2e4,pictures);free();await frame(2e4);await frame(2e4);});
      if(loader)loader.onStart=loader.onLoad=undefined;
      see.set(1);see.gone();
    })().catch(e=>{
      console.warn('loading bar: ',e);clearInterval(watch);draw();
      const end=()=>{free();see.gone();},rest=files.slice(next).map(f=>{const s=document.createElement('script');s.src=f.src;s.async=false;return s;});
      if(rest.length){rest[rest.length-1].onload=rest[rest.length-1].onerror=end;document.body.append(...rest);}else end();
    });
    return true;
  }
  return {start,until};
})();
