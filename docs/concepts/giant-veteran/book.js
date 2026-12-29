// THE ONE PAGE: 1 the plan, 2 all creatures, 3 all mechanisms. Opens in the level editor (src/edit/book.js) and by itself (book.html). What there is stands in plan.js (veteranData); only the pictures are chosen here.
// veteranBook(host, base, {close, can, take}) -> {show(tab, name)}: base: the way to docs/concepts/; can(id): the editor can place it now; take(id): puts it into his hand (or null: nothing can be placed just now).
function veteranBook(host,base,{close=null,can=()=>false,take=null}={}){
  const H=base+'giant-veteran/',R=base+'../../recordings/',N=H+'new/',I=H+'ideas/',T=H+'things/',Z=H+'enemies/';
  // name -> [the editor's word for it, clip, picture, a page where he has to choose]
  const M={'Small three-legged ones':['foes',R+'sleeping-creatures.mp4',T+'sleeping-creatures.jpg'],'Grabbing vines':['vines',N+'vines.mp4',N+'vines.jpg'],'Slime snail':['snail',N+'snail.mp4',N+'snail.jpg'],'Man-eating flower':['',R+'flower.mp4',T+'flower.jpg'],
    'Shield beetle':['',base+'beetle-looks/2.mp4',base+'beetle-looks/board.jpg',base+'beetle-looks/index.html'],'Old mine':['',N+'mine.mp4',N+'mine.jpg'],'Siege bow':['',N+'bow.mp4',N+'bow.jpg'],'False stone':['',N+'stone.mp4',N+'stone.jpg'],'Spikes':['',R+'spikes.mp4',T+'spikes.jpg'],
    'Bronze mouth':['',Z+'Gun-B.mp4',T+'Gun-B.jpg'],'The dark ones':['','',I+'4.jpg'],'Worm':['',R+'worm-room.mp4',T+'worm-room.jpg'],'The listener':['listener',N+'listener.mp4',N+'listener.jpg'],'The sail':['',Z+'Flyer-C.mp4',T+'Flyer-C.jpg'],'Watch lamp':['','',I+'14.jpg'],'The nest mother':['','',I+'6.jpg'],
    'Iron tick':['',Z+'Gun-C.mp4',T+'Gun-C.jpg'],'Thief bird':['','',I+'15.jpg'],'The moth':['',Z+'Flyer-A.mp4',T+'Flyer-A.jpg'],
    'Giant bolts, rope swing':['bolts',R+'giant-bolts.mp4',T+'giant-bolts.jpg'],'Pistons':['pistons',N+'pistons.mp4',N+'pistons.jpg'],'Siege ladders':['ladders',N+'ladders.mp4',N+'ladders.jpg'],'Slide rope':['',N+'slide.mp4',N+'slide.jpg'],'Tendons':['',R+'his-parts/tendon.mp4',T+'his-parts_tendon.jpg'],'Siege arm':['','',I+'9.jpg'],
    'His waterfall':['','',I+'12.jpg'],'Bucket chain, great wheel':['',R+'his-parts/buckets.mp4',T+'his-parts_buckets.jpg'],'Lying wheel':['carousel','',T+'lying-wheel.jpg'],'Armour crab':['crab',N+'crab.mp4',N+'crab.jpg'],'Tipping plate':['','',I+'17.jpg'],'Great screw, bellows, weights':['',R+'his-parts/screw.mp4',T+'his-parts_screw.jpg'],
    'Jam the wheels':['','',I+'11.jpg'],'Clock hands, great bell':['',R+'his-parts/clock.mp4',T+'his-parts_clock.jpg'],'His hand and fingers':['',N+'hand.mp4',N+'hand.jpg'],"His eye's light":['',N+'hand.mp4',N+'hand.jpg'],'Harpoon':['harpoon',N+'harpoon.mp4',N+'harpoon.jpg'],
    'The last rivet':['rivet',N+'rivet.mp4',N+'rivet.jpg'],'Oil lamp':['oil',N+'vines.mp4',T+'oil-lamp.jpg'],'War banner':['',N+'banner.mp4',N+'banner.jpg'],'Blue crystals, bubble':['crystals',N+'crystals.mp4',N+'crystals.jpg'],'The big bird':['',N+'bird.mp4',N+'bird.jpg'],'Camps':['camps','',T+'part-1.jpg']};
  const D=veteranData,ST={r:'ready',b:'being built',x:'not begun'},PARTS=D.L(base).map(q=>q[0].split(':')[0]),COL=['#7fc96b','#ff9d3b','#b58cff'];
  // In the order in which one meets them.
  const first=q=>{const i=q[2].indexOf('n');return i<0?9:i;};
  const creatures=D.F.map(q=>({q,group:''})).sort((a,b)=>first(a.q)-first(b.q)),mechanisms=[];{let g='';for(const q of D.O)if(q.length<2)g=q[0];else mechanisms.push({q,group:g});}
  const root=host.attachShadow({mode:'open'});root.innerHTML=`<style>
:host{color-scheme:dark;display:block;height:100%}*{box-sizing:border-box;margin:0}
#b{height:100%;display:flex;flex-direction:column;background:#14171a;color:#e9e2d4;font:clamp(16px,1.75vh,25px)/1.38 "Segoe UI",Ubuntu,system-ui,sans-serif;letter-spacing:0;user-select:text}
button,a.b{font:inherit;color:inherit;border:0;cursor:pointer;background:#2b3138;border-radius:.55em;padding:.45em .95em;font-weight:700;text-decoration:none;display:inline-block}button:hover,a.b:hover{background:#3a424b}button:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:2px}
header{display:flex;gap:.6em;align-items:center;padding:.8em 1.4em;border-bottom:1px solid #2b3138;flex:none}header .t{font-size:1.25em;padding:.5em 1.1em}header .t small{font-weight:600;opacity:.65;margin-left:.45em;font-size:.8em}header .t.on{background:#ffb271;color:#1b1510}header span{flex:1}
main{flex:1;overflow:hidden auto;padding:1.3em 1.4em 3em;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#59636e transparent}main[hidden]{display:none}
.dim{color:#a79f90}h2{font-size:1.45em;margin:1.2em 0 .5em;color:#ffe08a}h2:first-child{margin-top:0}
.plan{display:grid;grid-template-columns:minmax(18em,27%) 1fr;gap:1.4em;align-items:start}.him{position:sticky;top:0}.him div{position:relative;border-radius:.7em;overflow:hidden}.him img,.him svg{display:block;width:100%}.him svg{position:absolute;inset:0;height:100%}.him p{margin-top:.8em}
.parts{display:grid;grid-template-columns:repeat(auto-fit,minmax(27em,1fr));gap:1em}.p{background:#1d2125;border-radius:.7em;padding:.9em 1.1em 1em;display:grid;gap:.6em;align-content:start}
.p h3{display:flex;gap:.55em;align-items:center;font-size:1.25em;line-height:1.15}.p h3 i{flex:none;width:1.7em;height:1.7em;border-radius:50%;background:#ffb271;color:#1b1510;font-style:normal;font-size:.95em;display:grid;place-items:center}.p h3 u{margin-left:auto;text-decoration:none;font-size:.6em;color:#e2574c;letter-spacing:.09em;white-space:nowrap}.p h3 s{color:#4a4540;text-decoration:none}
.w b{display:block;font-weight:400}.w b:before{content:"";display:inline-block;width:.6em;height:.6em;border-radius:50%;background:var(--c);margin-right:.6em}
.k{display:grid;grid-template-columns:6.6em 1fr;gap:.4em .7em}.k>span{color:#a79f90;padding-top:.2em}.c{display:flex;flex-wrap:wrap;gap:.35em}.c button{padding:.16em .7em;border-radius:1em;font-weight:600;background:#4a3422;color:#ffd9b5}.c button.a{background:none;box-shadow:inset 0 0 0 1.5px #59636e;color:#c4bcad}.c button:hover{background:#6b4a2e;color:#fff}
.bird{color:#ffe08a}.key{display:flex;gap:.5em 1.4em;flex-wrap:wrap;align-items:center}.key .c button{cursor:default;pointer-events:none}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(19em,1fr));gap:1.1em}figure{background:#1d2125;border-radius:.7em;overflow:hidden;display:flex;flex-direction:column;scroll-margin:1em;outline:0 solid #ffb271;transition:outline-width .15s}figure.hit{outline-width:4px}
.m{position:relative;aspect-ratio:16/9;background:#0c0e10;padding:0;border-radius:0;width:100%;display:block;overflow:hidden}.m img,.m video{width:100%;height:100%;object-fit:cover;display:block}.m:hover{background:#0c0e10}.m i{position:absolute;left:50%;top:50%;width:3.2em;height:3.2em;margin:-1.6em;background:#ffb271;clip-path:polygon(22% 8%,92% 50%,22% 92%);opacity:.92}.m.none{display:grid;place-items:center;color:#6c757e;cursor:default;font-weight:600}.m.still{cursor:default}
figcaption{padding:.7em .95em .9em;display:grid;gap:.45em;flex:1;align-content:start}figcaption b{font-size:1.2em;line-height:1.2}.r{display:flex;gap:.5em;align-items:center;flex-wrap:wrap}.st{border-radius:1em;padding:.1em .75em;font-weight:700;font-size:.9em}.st.r1{background:#2c4a2a;color:#a9e39a}.st.b1{background:#4b3a16;color:#ffd97a}.st.x1{background:#2b3138;color:#a79f90}
.at{display:flex;gap:.25em;margin-left:auto}.at i{width:1.55em;height:1.55em;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:.82em;font-weight:800;color:#c4bcad;box-shadow:inset 0 0 0 1.5px #59636e}.at i.n{background:#ffb271;color:#1b1510;box-shadow:none}
.go{background:#ffb271;color:#1b1510}.go:hover{background:#ffc896}
@media(max-width:1100px){.plan{grid-template-columns:1fr}.him{position:static}}
</style><div id="b"><header></header><main id="t0"></main><main id="t1" hidden></main><main id="t2" hidden></main></div>`;
  const $=q=>root.querySelector(q),el=(t,h='',c='')=>{const e=document.createElement(t);e.innerHTML=h;if(c)e.className=c;return e;},where=new Map();
  // ---------- the cards ----------
  let playing=null;function stop(){if(playing){const {b,was}=playing;playing=null;b.replaceChildren(...was);}}
  function card({q}){
    const [n,w,at,st]=q,m=M[n]||['','',''],now=!!m[0]&&can(m[0]),f=el('figure'),b=el('button',m[2]?`<img src="${m[2]}" alt="${n}" loading="lazy" draggable="false">${m[1]?'<i></i>':''}`:'no picture yet','m'+(m[2]?m[1]?'':' still':' none')),c=el('figcaption',`<b>${n}</b>${w?`<div class="dim">${w[0].toUpperCase()+w.slice(1)}.</div>`:''}`),r=el('div','','r');
    b.type='button';if(m[1]){b.setAttribute('aria-label',n+': play the clip');b.onclick=()=>{if(playing&&playing.b===b)return;stop();const v=el('video');v.src=m[1];v.controls=v.autoplay=true;v.playsInline=true;v.poster=m[2];const was=[...b.childNodes];b.replaceChildren(v);playing={b,was};v.onended=stop;};}else b.tabIndex=-1;
    r.append(el('span',now?'in the editor':ST[st],'st '+(now?'r':st)+'1'),el('div',[...at].map((k,i)=>k==='.'?'':`<i class="${k}" title="${PARTS[i]}">${i+1}</i>`).join(''),'at'));c.append(r);
    if(m[3]){const a=el('a','Choose its look and sound','b go');a.href=m[3];a.target='_blank';c.append(a);}
    if(now&&take){const g=el('button','Put it on him','go');g.onclick=()=>{stop();take(m[0]);};c.append(g);}
    f.append(b,c);where.set(n,f);return f;}
  function shelf(host,list){let g=null,box=null;for(const e of list){if(e.group!==g||!box){g=e.group;if(g)host.append(el('h2',g));box=el('div','','g');host.append(box);}box.append(card(e));}}
  const dots='<span class="key dim"><span class="at" style="margin:0"><i class="n">3</i></span> you meet it first in that part <span class="at" style="margin:0"><i>5</i></span> it comes again there</span>';
  $('#t1').append(el('p',dots+'','dim'));$('#t1').lastChild.style.marginBottom='1em';shelf($('#t1'),creatures);$('#t2').append(el('p',dots,'dim'));$('#t2').lastChild.style.marginBottom='1em';shelf($('#t2'),mechanisms);
  // ---------- the plan ----------
  const plan=el('div','','plan'),parts=el('div','','parts');plan.append(el('div',`<div><img src="${base}giant-journey/giant.jpg" alt="The giant and his eight parts"><svg viewBox="0 0 381 412" preserveAspectRatio="none">${D.map()}</svg></div><p>About one hour in all, eight parts. A big old bird takes you from one to the next.</p><p class="key"><span class="c"><button tabindex="-1">new</button></span> you meet it here first</p><p class="key" style="margin-top:.4em"><span class="c"><button class="a" tabindex="-1">again</button></span> it comes again, harder</p>`,'him'),parts);$('#t0').append(plan);
  D.L(base).forEach(([n,d,w,,,bird],i)=>{const p=el('section',`<h3><i>${i+1}</i>${n}<u title="How hard it is">${'■'.repeat(d)}<s>${'■'.repeat(10-d)}</s></u></h3><div class="w">${w.map((t,k)=>`<b style="--c:${COL[k]}">${t}</b>`).join('')}</div>`,'p'),k=el('div','','k');
    for(const [words,list,tab] of [['Creatures',creatures,1],['Mechanisms',mechanisms,2]]){const c=el('div','','c'),l=list.filter(e=>e.q[2][i]!=='.').sort((a,b)=>(a.q[2][i]==='a')-(b.q[2][i]==='a'));for(const {q} of l){const b=el('button',q[0],q[2][i]==='a'?'a':'');b.onclick=()=>show(tab,q[0]);c.append(b);}if(!l.length)c.append(el('span','none','dim'));k.append(el('span',words),c);}
    p.append(k,el('div','The bird: '+bird[0].toLowerCase()+bird.slice(1).replace(/^HE |^HE SECOND/,m=>m.toLowerCase()),'bird'));parts.append(p);});
  // ---------- the three tabs ----------
  const head=$('header'),tabs=[['1','The plan',''],['2','Creatures',creatures.length],['3','Mechanisms',mechanisms.length]].map(([k,w,n],i)=>{const b=el('button',`${k}&ensp;${w}${n?`<small>${n}</small>`:''}`,'t');b.type='button';b.onclick=()=>show(i);head.append(b);return b;});head.append(el('span'));
  if(close){const x=el('button','Close&ensp;<small>Esc</small>');x.onclick=()=>{stop();close();};head.append(x);}
  function show(i,name){stop();tabs.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-pressed',k===i);$('#t'+k).hidden=k!==i;});const f=name&&where.get(name);if(f){f.scrollIntoView({block:'center'});f.classList.add('hit');setTimeout(()=>f.classList.remove('hit'),1600);}}
  show(0);return {show,stop,names:[...where.keys()],M};
}
