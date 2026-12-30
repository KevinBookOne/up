// THE OWNER'S OWN FILMS, played and recorded by hand (30 December 2026), in the order of the talk: file, what it shows (only for screen readers and as a tip: no titles, the owner's wish),
// its number in the talk (upPlay), and the level of the public game that shows the same ('': not online yet, no link there).
// For report.html (its videos) and docs/films/index.html. The films: cut from docs/lecture/films.
const HAND_FILMS=[['climbing','Climbing, one pickaxe in each hand','1a','tutorial'],['shooting','Shooting while hanging on the wall','1b','tutorial'],['giant','The giant','2','journey'],['ride','The ride after him, and the leap onto his foot','2b',''],['stands','He stands: climb','3a','veteran'],['up','He lifts his foot','3b','veteran'],['forward','His foot swings forward','3c','veteran'],['down','His foot comes down: hold on','3d','veteran'],['bird','The big bird carries you around him','4a','bird'],['false-stone','The false stone','4b',''],['snail','The slime snail','4c','snail'],['war-banner','The war banner','4d','banner'],['harpoon','The harpoon: slide along its rope','4e',''],['clock','The clock','4f',''],['defend','The end of the tutorial: hold the bridge','4g','tutorial',true]];// (true: only on the owner's computer, not online yet)
const UP_ROOMS='http://localhost:9700',upHome=location.protocol==='file:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// "for each video, below it also put a link that I can play the level" (30 December 2026): on the owner's computer the level opens in the game's own window and this page stays (tools/rooms.py of the workshop); from the disk, or if the rooms do not answer: a page of its own.
function upPlay(a,id){
  a.href=UP_ROOMS+'/play/'+id;a.target='_blank';
  a.addEventListener('click',e=>{if(location.origin!==UP_ROOMS)return;e.preventDefault();a.blur();if(a.dataset.wait)return;a.dataset.wait=1;setTimeout(()=>delete a.dataset.wait,4000);fetch('/play/'+id,{method:'POST'}).then(r=>{if(!r.ok)throw 0;}).catch(()=>open(a.href,'_blank'));});
}
// Puts them into box; at: where the films lie, seen from the page.
function handFilms(box,at=''){
  for(const [f,what,id,level,home] of HAND_FILMS){if(home&&!upHome)continue;
    const d=document.createElement('div'),v=document.createElement('video');Object.assign(v,{controls:true,preload:'none',playsInline:true,poster:at+f+'.jpg',src:at+f+'.mp4',title:what});v.setAttribute('aria-label',what);v.addEventListener('play',()=>{for(const o of box.querySelectorAll('video'))if(o!==v)o.pause();});d.append(v);
    if(upHome||level){const a=document.createElement('a');a.className='play';a.textContent='▶ Play the level';a.setAttribute('aria-label','Play the level: '+what);if(upHome){upPlay(a,id);a.addEventListener('click',()=>v.pause());}else a.href=(at?'':'../../')+'index.html?level='+level;d.append(a);}
    box.append(d);
  }
}
