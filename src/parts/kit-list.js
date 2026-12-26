'use strict';
// HIS PARTS, the list at the right edge of the start and pause screen (index.html, #partLevels): those whose file says `ready:true` can be opened, the others are grey. Runs in every level.
// To know it each file is run once, one after another, after the game has loaded (pure rules, some ms each). One that is just being worked on and breaks stays grey, and nothing else notices it.
var partRooms=typeof partRooms==='undefined'?{}:partRooms;
(()=>{
  if(typeof document==='undefined')return;const box=document.getElementById('partLevels');if(!box)return;
  const all=[...box.querySelectorAll('b[data-level]')],name=b=>b.dataset.level.slice(5),mine=typeof LEVEL==='string'?LEVEL:'';let trying='';
  function show(b){const ok=!!(partRooms[name(b)]&&partRooms[name(b)].ready)||b.dataset.level===mine;b.classList.toggle('off',!ok);b.tabIndex=ok?0:-1;b.setAttribute('aria-disabled',String(!ok));b.title=ok?'':'Not ready yet';}
  // A grey one does nothing, not even start the game behind it.
  for(const e of ['click','keydown'])box.addEventListener(e,q=>{const b=q.target.closest('b');if(b?!b.classList.contains('off'):e!=='click')return;q.stopPropagation();if(b)q.preventDefault();},true);
  addEventListener('error',q=>{if(trying&&String(q.filename||'').includes('/src/parts/'+trying+'.js')){q.preventDefault();q.stopImmediatePropagation();}},true);
  const left=all.filter(b=>{show(b);return b.dataset.level!==mine;});
  function next(){const b=left.shift();trying='';if(!b)return;if(partRooms[name(b)]){show(b);return next();}const s=document.createElement('script');trying=name(b);s.src='src/parts/'+trying+'.js';s.onload=s.onerror=()=>{show(b);setTimeout(next,60);};document.body.append(s);}
  const go=()=>setTimeout(next,300);if(document.readyState==='complete')go();else addEventListener('load',go,{once:true});
})();
