// THE OWNER'S OWN FILMS, played and recorded by hand (30 December 2026), in the order of the talk: file, what it shows (only for screen readers and as a tip: no titles, the owner's wish).
// For report.html (its videos) and docs/films/index.html. The films: cut from docs/lecture/films, 1280 px wide.
const HAND_FILMS=[['climbing','Climbing, one pickaxe in each hand'],['shooting','Shooting while hanging on the wall'],['giant','The giant'],['ride','The ride after him, and the leap onto his foot'],['stands','He stands: climb'],['up','He lifts his foot'],['forward','His foot swings forward'],['down','His foot comes down: hold on'],['bird','The big bird carries you around him'],['false-stone','The false stone'],['snail','The slime snail'],['war-banner','The war banner'],['harpoon','The harpoon: slide along its rope'],['clock','The clock']];
// Puts them into box; at: where the films lie, seen from the page.
function handFilms(box,at=''){
  for(const [f,what] of HAND_FILMS){const v=document.createElement('video');Object.assign(v,{controls:true,preload:'none',playsInline:true,poster:at+f+'.jpg',src:at+f+'.mp4',title:what});v.setAttribute('aria-label',what);v.addEventListener('play',()=>{for(const o of box.querySelectorAll('video'))if(o!==v)o.pause();});box.append(v);}
}
