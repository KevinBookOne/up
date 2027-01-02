'use strict';
// JERKS: SOUNDS WORKED OUT APART (browser only). Most of the game's sounds are plain arithmetic: a tenth of a second to a whole one for a set of them. A worker does it, one set after the other, so that no picture waits for it and the page is there sooner.
// soundWorker(text, then): text: a program that leaves its samples in `l` (a list of Float32Arrays, or of lists of them); then(l), or then(null): no worker here, or it has failed: whoever asked makes them himself, as before.
const soundWorker=(()=>{
  const line=[];let busy=false;
  function next(){
    const j=line.shift();busy=!!j;if(!j)return;let w=null,url=null;const end=l=>{if(w)w.terminate();w=null;if(url)URL.revokeObjectURL(url);url=null;try{j.then(l);}catch(e){console.error(e);}next();};
    try{url=URL.createObjectURL(new Blob([j.text+';postMessage(l,[...new Set(l.flat().filter(a=>a&&a.buffer).map(a=>a.buffer))]);'],{type:'text/javascript'}));w=new Worker(url);w.onmessage=e=>end(e.data);w.onerror=e=>{console.warn('sounds: no worker: '+(e.message||e.type));end(null);};}catch(e){console.warn('sounds: no worker: '+e.message);end(null);}
  }
  return (text,then)=>{line.push({text,then});if(!busy)next();};
})();
