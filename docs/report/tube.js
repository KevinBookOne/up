// THE OLD FILMS ARE ON YOUTUBE (channel "Up Game", the owner's): film -> [YouTube's id, the second where it begins there].
// On the public page their places show the picture and open YouTube; on the owner's own computer (file:, localhost) all plays from the disk.
// tools/publish.py reads this list: what stands here is not put online. One more: add its line, that is all.
const TUBE={
  // 1: old gadgets and creatures
  'recordings/before-after/climbing-room.mp4':['bgZsd7NSCqQ',0],
  'recordings/climbing-room-old-controls.mp4':['bgZsd7NSCqQ',63], 'recordings/pickaxe.mp4':['bgZsd7NSCqQ',114], 'recordings/rope.mp4':['bgZsd7NSCqQ',136], 'recordings/swing.mp4':['bgZsd7NSCqQ',174],
  'recordings/glider.mp4':['bgZsd7NSCqQ',197], 'recordings/sack.mp4':['bgZsd7NSCqQ',224], 'recordings/chalk.mp4':['bgZsd7NSCqQ',247], 'recordings/bottles-skeletons.mp4':['bgZsd7NSCqQ',268],
  'recordings/before-after/pillar-swarm.mp4':['bgZsd7NSCqQ',291], 'recordings/before-after/rising-mass.mp4':['bgZsd7NSCqQ',312], 'recordings/before-after/gliding-alien.mp4':['bgZsd7NSCqQ',333],
  'recordings/before-after/alien-lasso.mp4':['bgZsd7NSCqQ',348],
  // 2: old rooms, levels and machines
  'recordings/before-after/sliding-wall.mp4':['2k086gBFZWA',0], 'recordings/before-after/safe-room-old.mp4':['2k086gBFZWA',18], 'recordings/before-after/safe-room.mp4':['2k086gBFZWA',60],
  'recordings/before-after/level-1-throat.mp4':['2k086gBFZWA',103],
  'recordings/level-1-throat-full-run.mp4':['2k086gBFZWA',251],
  'recordings/before-after/tutorial.mp4':['2k086gBFZWA',450],
  'recordings/his-parts/buckets.mp4':['2k086gBFZWA',549], 'recordings/his-parts/wheel.mp4':['2k086gBFZWA',586], 'recordings/his-parts/screw.mp4':['2k086gBFZWA',611],
  'recordings/his-parts/bellows.mp4':['2k086gBFZWA',651], 'recordings/his-parts/weights.mp4':['2k086gBFZWA',692],
  'recordings/pistons.mp4':['2k086gBFZWA',732], 'recordings/chute.mp4':['2k086gBFZWA',775],
  'recordings/before-after/no-parachutes.mp4':['2k086gBFZWA',789],
  // 3: how we chose sounds and looks
  'docs/concepts/horse/horse-A.mp4':['pp2W8fN4TW0',0], 'docs/concepts/horse/horse-B.mp4':['pp2W8fN4TW0',8], 'docs/concepts/horse/horse-C.mp4':['pp2W8fN4TW0',16],
  'docs/concepts/horse/horse-D.mp4':['pp2W8fN4TW0',25],
  'docs/concepts/giant-roar/5.mp4':['pp2W8fN4TW0',33], 'docs/concepts/giant-roar/6.mp4':['pp2W8fN4TW0',39], 'docs/concepts/giant-roar/7.mp4':['pp2W8fN4TW0',45],
  'docs/concepts/giant-roar/8.mp4':['pp2W8fN4TW0',50], 'docs/concepts/giant-roar/9.mp4':['pp2W8fN4TW0',56], 'docs/concepts/giant-roar/A.mp4':['pp2W8fN4TW0',62],
  'docs/concepts/giant-roar/B.mp4':['pp2W8fN4TW0',72], 'docs/concepts/giant-roar/C.mp4':['pp2W8fN4TW0',82], 'docs/concepts/giant-roar/D.mp4':['pp2W8fN4TW0',91],
  'docs/concepts/giant-roar/E.mp4':['pp2W8fN4TW0',101], 'docs/concepts/giant-roar/F.mp4':['pp2W8fN4TW0',111], 'docs/concepts/giant-roar/G.mp4':['pp2W8fN4TW0',120],
  'docs/concepts/giant-roar/now.mp4':['pp2W8fN4TW0',130], 'docs/concepts/giant-roar/step-now.mp4':['pp2W8fN4TW0',140],
  'docs/concepts/gun-sounds/A.mp4':['pp2W8fN4TW0',146], 'docs/concepts/gun-sounds/B.mp4':['pp2W8fN4TW0',150], 'docs/concepts/gun-sounds/C.mp4':['pp2W8fN4TW0',155],
  'docs/concepts/gun-sounds/D.mp4':['pp2W8fN4TW0',159], 'docs/concepts/gun-sounds/E.mp4':['pp2W8fN4TW0',164], 'docs/concepts/gun-sounds/F.mp4':['pp2W8fN4TW0',168],
  'docs/concepts/gun-sounds/G.mp4':['pp2W8fN4TW0',173], 'docs/concepts/gun-sounds/H.mp4':['pp2W8fN4TW0',179], 'docs/concepts/gun-sounds/I.mp4':['pp2W8fN4TW0',184],
  'docs/concepts/gun-sounds/J.mp4':['pp2W8fN4TW0',189], 'docs/concepts/gun-sounds/now-gun.mp4':['pp2W8fN4TW0',195], 'docs/concepts/gun-sounds/now-rifle.mp4':['pp2W8fN4TW0',199],
  'docs/concepts/pop-sounds/A.mp4':['pp2W8fN4TW0',204], 'docs/concepts/pop-sounds/B.mp4':['pp2W8fN4TW0',211], 'docs/concepts/pop-sounds/C.mp4':['pp2W8fN4TW0',217],
  'docs/concepts/pop-sounds/D.mp4':['pp2W8fN4TW0',223], 'docs/concepts/pop-sounds/E.mp4':['pp2W8fN4TW0',230], 'docs/concepts/pop-sounds/F.mp4':['pp2W8fN4TW0',236],
  'docs/concepts/pop-sounds/G.mp4':['pp2W8fN4TW0',243], 'docs/concepts/pop-sounds/H.mp4':['pp2W8fN4TW0',249], 'docs/concepts/pop-sounds/I.mp4':['pp2W8fN4TW0',255],
  'docs/concepts/pop-sounds/J.mp4':['pp2W8fN4TW0',262], 'docs/concepts/pop-sounds/K.mp4':['pp2W8fN4TW0',268], 'docs/concepts/pop-sounds/L.mp4':['pp2W8fN4TW0',275],
  'docs/concepts/pop-sounds/M.mp4':['pp2W8fN4TW0',281], 'docs/concepts/pop-sounds/N.mp4':['pp2W8fN4TW0',287], 'docs/concepts/pop-sounds/now.mp4':['pp2W8fN4TW0',294],
  'docs/concepts/slide-sounds/L1.mp4':['pp2W8fN4TW0',300], 'docs/concepts/slide-sounds/L2.mp4':['pp2W8fN4TW0',309], 'docs/concepts/slide-sounds/L3.mp4':['pp2W8fN4TW0',318],
  'docs/concepts/slide-sounds/L4.mp4':['pp2W8fN4TW0',327], 'docs/concepts/slide-sounds/L5.mp4':['pp2W8fN4TW0',335], 'docs/concepts/slide-sounds/L6.mp4':['pp2W8fN4TW0',344],
  'docs/concepts/slide-sounds/now.mp4':['pp2W8fN4TW0',353],
  'docs/concepts/turret-sounds/A.mp4':['pp2W8fN4TW0',362], 'docs/concepts/turret-sounds/B.mp4':['pp2W8fN4TW0',369], 'docs/concepts/turret-sounds/C.mp4':['pp2W8fN4TW0',376],
  'docs/concepts/turret-sounds/D.mp4':['pp2W8fN4TW0',383], 'docs/concepts/turret-sounds/E.mp4':['pp2W8fN4TW0',390], 'docs/concepts/turret-sounds/now.mp4':['pp2W8fN4TW0',397],
  'docs/concepts/parachute/cap.mp4':['pp2W8fN4TW0',404], 'docs/concepts/parachute/cloth.mp4':['pp2W8fN4TW0',412], 'docs/concepts/parachute/leaf.mp4':['pp2W8fN4TW0',420],
  'docs/concepts/parachute/seed.mp4':['pp2W8fN4TW0',428], 'docs/concepts/parachute/wing.mp4':['pp2W8fN4TW0',436],
  'docs/concepts/ledge-mark/arrow.mp4':['pp2W8fN4TW0',444], 'docs/concepts/ledge-mark/chalk.mp4':['pp2W8fN4TW0',448], 'docs/concepts/ledge-mark/edge.mp4':['pp2W8fN4TW0',452],
  'docs/concepts/ledge-mark/hand.mp4':['pp2W8fN4TW0',456], 'docs/concepts/ledge-mark/key.mp4':['pp2W8fN4TW0',460], 'docs/concepts/ledge-mark/old.mp4':['pp2W8fN4TW0',464],
  'docs/concepts/ledge-mark/sparks.mp4':['pp2W8fN4TW0',468],
  'docs/concepts/burst/blocks.mp4':['pp2W8fN4TW0',472], 'docs/concepts/burst/fire.mp4':['pp2W8fN4TW0',478], 'docs/concepts/burst/pop.mp4':['pp2W8fN4TW0',484], 'docs/concepts/burst/splat.mp4':['pp2W8fN4TW0',490],
  'docs/concepts/burst/spores.mp4':['pp2W8fN4TW0',496],
  'docs/concepts/revolver-moves/K-final.mp4':['pp2W8fN4TW0',502], 'docs/concepts/revolver-moves/Rev-A.mp4':['pp2W8fN4TW0',514], 'docs/concepts/revolver-moves/Rev-B.mp4':['pp2W8fN4TW0',523],
  'docs/concepts/revolver-moves/Rev-C.mp4':['pp2W8fN4TW0',532], 'docs/concepts/revolver-moves/Rev-final-sound.mp4':['pp2W8fN4TW0',540], 'docs/concepts/revolver-moves/Rev-final.mp4':['pp2W8fN4TW0',552],
};
// Films that stay on the owner's computer: publish.py writes them in, for the public page only. onlyHome(address of a film): it is one of them: there only its picture is shown.
const HOME=['docs/concepts/giant-veteran/new/bounce.mp4', 'docs/concepts/giant-veteran/new/carousel2.mp4', 'docs/concepts/giant-veteran/new/chain.mp4', 'docs/concepts/giant-veteran/new/dark.mp4', 'docs/concepts/giant-veteran/new/ledge.mp4', 'docs/concepts/giant-veteran/new/mother.mp4', 'docs/concepts/giant-veteran/new/mouth.mp4', 'docs/concepts/giant-veteran/new/pendulum.mp4', 'docs/concepts/giant-veteran/new/pieces.mp4', 'docs/concepts/giant-veteran/new/thief.mp4', 'docs/concepts/giant-veteran/new/tip.mp4', 'docs/concepts/giant-veteran/new/whole.mp4', 'docs/films/defend.mp4'];
function onlyHome(src){if(!src||!HOME.length)return false;const p=decodeURI(new URL(src,document.baseURI).pathname);return HOME.some(f=>p.endsWith('/'+f));}
// onTube(address of a film, seconds into it) -> its link, or '' (not in the list, or at home).
function onTube(src,from=0){
  if(!src||!/^http/.test(location.protocol)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))return '';
  const m=/(?:docs\/concepts|recordings)\/[^?#]+$/.exec(new URL(src,document.baseURI).pathname),q=m&&TUBE[m[0]];return q?`https://youtu.be/${q[0]}?t=${q[1]+Math.floor(from)}`:'';
}
// The word on the picture. px: how large.
function tubeTag(px=16){const e=document.createElement('span');e.textContent='YouTube';e.style.cssText=`position:absolute;left:0;bottom:0;top:auto;width:auto;margin:0;padding:.3em .75em .4em;background:#15110be6;color:#ffd9b5;font:700 ${px}px/1.2 "Segoe UI",Ubuntu,system-ui,sans-serif;letter-spacing:0;pointer-events:none`;return e;}
// The pages of the choices: publish.py writes data-tube in place of src there, so that nothing is asked for that is not online.
for(const v of document.querySelectorAll('video[data-tube]')){
  const src=v.dataset.tube,to=onTube(src);if(!to){v.src=src;continue;}
  const b=v.closest('button'),f=v.closest('figure'),t=f&&f.querySelector('h2,.t'),a=document.createElement('a'),p=document.createElement('img'),was=getComputedStyle(v);
  a.href=to;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',((b||v).getAttribute('aria-label')||'Play: '+(t?t.textContent.trim():'the film'))+', on YouTube');
  p.alt='';p.src=v.getAttribute('poster')||(/slide-sounds/.test(location.pathname)?'slide.jpg':src.replace(/mp4$/,'jpg'));
  a.style.cssText='position:relative;display:block;color:inherit;text-decoration:none';p.style.cssText=`display:block;width:100%;aspect-ratio:${was.aspectRatio};clip-path:${was.clipPath};object-fit:cover`;
  let i=b&&b.querySelector('i');if(!i){i=document.createElement('i');i.style.cssText='position:absolute;left:50%;top:50%;width:72px;height:72px;margin:-36px;background:#ffb271;clip-path:polygon(22% 8%,92% 50%,22% 92%)';}
  if(b)a.className=b.className;a.append(p,i,tubeTag());(b||v).replaceWith(a);
}
// (A button that let all films of its page play at once: nothing left to play.)
if(document.querySelector('video[data-tube]')===null&&document.querySelector('a[href^="https://youtu.be/"]'))for(const b of document.querySelectorAll('main>button'))b.remove();
