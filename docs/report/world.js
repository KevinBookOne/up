// THE REPORT, first page: the plan of the whole game (report.html draws it). Change the plan here. The levels' own pages: giant.js, city.js, flood.js; the items they share: items.js.
// The owner's drawing of the world (1 January 2027): docs/concepts/world/drawing-map.jpg. "no, the giant itself is a level": four levels, he is one of them.
const WORLD={
  head:'One small world, four levels',
  say:'You begin in the mountain in the middle. Big buildings, a big old tree and the bug flood lie round it. The giant walks in a big circle through all three, and he is a level himself.',
  drawing:'docs/concepts/world/drawing-map.jpg',
  living:{page:'docs/concepts/world/index.html',say:'click a level there: it counts as beaten, and the others change',pics:[['docs/concepts/world/map-first.jpg','The start: nothing is beaten'],['docs/concepts/world/map.jpg','The end: all four are beaten']]},
  // id, name, what it is, picture ('': a piece of the map: view), state (r ready, b being built, h half there, x not begun), words for the state, what it gives the world when it is beaten. pages: it has a dev page and a bible.
  levels:[
    {id:'giant',name:'The giant',text:'An old war giant on his round. You climb him while he walks.',pic:'docs/concepts/giant-veteran/new/hand.jpg',state:'b',how:'8 of 10 parts in the game',pages:1},
    {id:'city',name:'The big buildings',text:'A forgotten city. One tower is higher than all the others: you climb it.',pic:'docs/report/pics/city-v2-hill.jpg',state:'h',how:'the fourth version can be climbed',pages:1},
    {id:'tree',name:'The big old tree',text:'As high as a mountain, in the middle of the jungle.',pic:'docs/concepts/world/tree.jpg',view:'935 130 560 315',state:'x',how:'not begun'},
    {id:'flood',name:'The bug flood',text:'Alien bugs rise like water in an old temple. You climb from safe room to safe room, faster than they do.',pic:'docs/report/pics/swarm.jpg',state:'h',how:'half there: no temple yet',pages:1}],
  steps:[['Begin in the mountain','In its cave you learn to climb. Then you come out and see the whole world.','journey','cave'],['Go where you like','Four levels, in any order.'],['Beat one, the others change','So you go back: new ways, new dangers.'],['Return to the mountain','All four beaten: the last level opens where you began.']],
  // What changes: beaten -> [what it gives, in one word; what happens; {level: what is new there}]
  change:{
    giant:['Movement','His steps shake everything now.',{city:'He walks past the tower: you jump from his shoulder onto its broken top.',tree:'Each step bends the tree, and it throws you to the highest branches.',flood:'His steps crack the temple\'s roof: a new way in, from above.'}],
    city:['Darkness','All lights go out.',{giant:'His watch lamps sleep. But the dark ones come out.',tree:'Glowing marks show a hidden way into the trunk.',flood:'No lamp burns in the temple. Only the crystals show the way.'}],
    tree:['Growth','Roots and flowers spread.',{giant:'Roots grow over his iron: you climb where no pickaxe held.',city:'Roots grow up the tower. Vines grab you in the streets.',flood:'Roots break the temple\'s walls: new ways up. Flowers wait there.'}],
    flood:['Flood','The bugs break out.',{giant:'Bugs come up his leg behind you: no long rests.',city:'The streets are a black sea. You go over the roofs.',tree:'They rise inside the hollow trunk: climb faster than they do.'}]},
  order:[['Finish the giant','Creatures and machines come onto his rock, part by part.','b'],['Try going back, small','The bug flood with a few rooms, and one change: bugs come up his leg. Is it fun to go back?','x'],['The bug flood','','h'],['The big buildings','The first version can be climbed. House by house gets better.','b'],['The big old tree','','x'],['The last level','','x']],
  ideas:[['The moon attacks you','Where is open: in the last level, or at night on top of the tower?'],['He carries you','He comes past every land. Climb on, and he takes you to the next one.'],['He can rest','At the very end you tell him that the war is over.'],['Fewer things to carry','You start with little: each rope and each bomb counts.']]
};
// The world from above, as the owner drew it: the mountain in the middle, three lands, the giant on his ring.
// view: a piece of it, without the giant and the words (a level's picture, as long as there is none).
function worldMap(view=''){
  let seed=77;const R=(a=0,b=1)=>{seed=seed*48271%2147483647;return a+(b-a)*seed/2147483647;},f=n=>n.toFixed(1),{sin,cos,PI,max,hypot}=Math;
  const C=[800,452],rx=735,ry=392,T=[800,60],A=[237,704],B=[1363,704],ring=(k=1)=>`M${C[0]},${C[1]-238*k}A${442*k},${238*k} 0 1 1 ${C[0]-.1},${C[1]-238*k}Z`;
  const land=(p,q,s,c)=>`<path d="M${C}L${p}A${rx},${ry} 0 0 ${s} ${q}Z" fill="${c}"/>`;
  // Things stand where they are lowest: the far ones first.
  const things=[],put=(y,s)=>things.push([y,s]),inside=(x,y,k=.93)=>hypot((x-C[0])/rx,(y-C[1])/ry)<k,onRing=(x,y)=>Math.abs(hypot((x-C[0])/442,(y-C[1])/238)-1)<.13,far=(x,y)=>hypot(x-C[0],(y-C[1])*1.5)>190;
  // (Which land: by the three lines.)
  const where=(x,y)=>{const a=Math.atan2((y-C[1])/ry,(x-C[0])/rx)*180/PI;return a>40&&a<140?'flood':a>=140||a<-90?'city':'tree';};
  const house=(x,y,w,h,c,l,lit)=>{let s=`<path d="M${f(x-w/2)},${f(y)}V${f(y-h)}h${f(w)}V${f(y)}Z" fill="${c}"/><path d="M${f(x+w/2)},${f(y)}V${f(y-h)}l${f(w*.34)},${f(-w*.16)}V${f(y-w*.16)}Z" fill="${l}"/><path d="M${f(x-w/2)},${f(y-h)}l${f(w*.34)},${f(-w*.16)}h${f(w)}l${f(-w*.34)},${f(w*.16)}Z" fill="#8795a8"/>`;for(let i=0;i<lit;i++)s+=`<rect x="${f(x-w*.36+R()*w*.6)}" y="${f(y-h*(.15+.75*R()))}" width="5" height="8" fill="#ffd98a" opacity="${f(.5+R()*.5)}"/>`;return s;};
  const tree=(x,y,r,c)=>`<path d="M${f(x-r*.1)},${f(y)}h${f(r*.2)}V${f(y-r)}h${f(-r*.2)}Z" fill="#4a3322"/><ellipse cx="${f(x)}" cy="${f(y-r*1.25)}" rx="${f(r*.72)}" ry="${f(r*.62)}" fill="${c}"/><ellipse cx="${f(x-r*.18)}" cy="${f(y-r*1.42)}" rx="${f(r*.42)}" ry="${f(r*.32)}" fill="#fff" opacity=".09"/>`;
  const bug=(x,y,k)=>`<path d="M${f(x)},${f(y-3*k)}l${f(-4*k)},${f(4*k)}M${f(x)},${f(y-3*k)}l${f(4.2*k)},${f(3.6*k)}M${f(x)},${f(y-3*k)}l${f(.4*k)},${f(5*k)}" stroke="#b9b0c9" stroke-width="${f(1.3*k)}" stroke-linecap="round"/>`;
  for(let i=0;i<900;i++){const x=R(80,1520),y=R(70,840),w=where(x,y);if(!inside(x,y)||onRing(x,y)||!far(x,y))continue;
    if(w==='city'){if(hypot(x-395,(y-395)*1.6)<70||R()>.2)continue;const q=max(.35,1-hypot(x-395,(y-400)*1.5)/420);put(y,house(x,y,R(18,34),R(20,54)+80*q*q*R(.5,1),'#4b586a','#333e4d',R()<.55?2:0));}
    else if(w==='tree'){if(hypot(x-1215,(y-425)*1.6)<86||R()>.5)continue;put(y,tree(x,y,R(17,31),['#2f5a34','#3a6b3a','#27502f','#467a3c'][R(0,4)|0]));}
    else if(hypot(x-800,(y-735)*1.4)>120&&R()<.95)put(y,bug(x,y,R(1,1.9)));}
  // The tower, its top broken.
  put(420,house(395,420,74,262,'#5c6b80','#3c495b',13)+'<path d="M358,158l13,-34 12,22 15,-40 12,30 14,-16 8,38 25,-12v12Z" fill="#5c6b80"/><path d="M432,158l25,-12v-8l-8,-12 -9,8Z" fill="#3c495b"/>');
  // The old tree.
  put(452,'<path d="M1160,456c34,-30 38,-82 34,-132l42,0c-2,56 6,102 40,134c-26,-8 -40,-6 -56,2c-20,-8 -38,-10 -60,-4Z" fill="#5d4129"/><path d="M1212,456c-6,-44 -4,-92 -2,-132l26,0c-2,56 6,102 40,134c-26,-8 -44,-8 -64,-2Z" fill="#46301e"/><g fill="#35683a"><ellipse cx="1215" cy="232" rx="150" ry="86"/><ellipse cx="1118" cy="282" rx="82" ry="50"/><ellipse cx="1316" cy="276" rx="86" ry="52"/></g><g fill="#478247"><ellipse cx="1190" cy="206" rx="112" ry="58"/><ellipse cx="1290" cy="248" rx="66" ry="36"/><ellipse cx="1120" cy="264" rx="54" ry="28"/></g><g fill="#63a257" opacity=".8"><ellipse cx="1172" cy="186" rx="66" ry="28"/><ellipse cx="1262" cy="214" rx="40" ry="16"/></g>');
  // The temple, the bugs coming out of it.
  {let s='';[[150,0],[116,26],[82,52],[48,78]].forEach(([w,h],i)=>{s+=`<path d="M${800-w},${762-h}l16,-26h${2*w-32}l16,26Z" fill="${['#5d6a4a','#697654','#75835e','#82906a'][i]}"/><path d="M${800-w},${762-h}h${2*w}v6h${-2*w}Z" fill="#3c4630"/>`;});s+='<path d="M782,762v-58q18,-20 36,0v58Z" fill="#120d18"/><path d="M782,704q18,-20 36,0" stroke="#b58cff" stroke-width="3" fill="none"/><path d="M786,760q-60,26 -150,24q-60,10 -120,6q140,44 284,40t300,-36q-90,4 -150,-10q-76,4 -130,-24Z" fill="#1b1424" opacity=".93"/>';for(let i=0;i<46;i++)s+=bug(800+R(-250,250),786+R(-8,36),R(1,1.7));put(763,s);}
  // The mountain in the middle, its cave.
  put(520,'<path d="M640,520L700,418L726,436L786,300L812,330L836,312L890,420L914,404L968,520Z" fill="#7a7468"/><path d="M836,312L890,420L914,404L968,520H820L842,430Z" fill="#57524a"/><path d="M786,300L812,330L836,312L862,362L838,352L818,374L796,346L766,362Z" fill="#e8e6df"/><path d="M778,520v-26q22,-34 46,0v26Z" fill="#1b1009"/><path d="M786,520v-20q14,-22 30,0v20Z" fill="#ffb271"/><path d="M792,520v-13q9,-13 18,0v13Z" fill="#ffe7b8"/>');
  things.sort((a,b)=>a[0]-b[0]);
  const back=things.filter(t=>t[0]<458).map(t=>t[1]).join(''),front=things.filter(t=>t[0]>=458).map(t=>t[1]).join('');
  // The giant: his feet are at 0,0. He goes round by himself (behind the mountain, before it).
  const giant='<g stroke-linecap="round" stroke-linejoin="round"><ellipse cx="4" cy="2" rx="46" ry="10" fill="#000" opacity=".35"/><path class="l1" d="M-8,-74L-20,-36L-16,-2" stroke="#8d8574" stroke-width="17" fill="none"/><path class="l2" d="M10,-74L24,-38L22,-2" stroke="#a59c88" stroke-width="18" fill="none"/><path d="M-22,-136Q0,-152 26,-134L18,-72H-14Z" fill="#a59c88"/><path d="M-22,-132L-38,-96L-32,-62" stroke="#8d8574" stroke-width="13" fill="none"/><path d="M26,-130L44,-98L36,-64" stroke="#b5ab95" stroke-width="13" fill="none"/><circle cx="2" cy="-104" r="9" fill="#ff7a2e"/><circle cx="2" cy="-104" r="5" fill="#ffd98a"/><path d="M-12,-148L-8,-172H14L18,-148Z" fill="#b5ab95"/><circle cx="6" cy="-160" r="4" fill="#ffd98a"/><path d="M-22,-134q12,-10 24,-9" stroke="#6f9a4c" stroke-width="5" fill="none"/></g>';
  const word=(x,y,t,c='#fff',s=34)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" fill="${c}" stroke="#0e1114" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  const go=(id,s)=>`<g data-go="${id}">${s}</g>`,ROUND=120,walk=(v,k)=>view?'':`<g visibility="hidden"><animate attributeName="visibility" values="${v}" keyTimes="${k}" calcMode="discrete" dur="${ROUND}s" repeatCount="indefinite"/>${go('giant',`<g transform="scale(1.5)">${giant}</g>`+word(6,-276,'The giant','#ffe08a',36))}<animateMotion dur="${ROUND}s" repeatCount="indefinite" path="${ring()}" calcMode="linear"/></g>`;
  return `<svg viewBox="${view||'0 0 1600 905'}" role="img" aria-label="The world from above: the original mountain in the middle, the big buildings on the left, the big old tree on the right, the bug flood below. The giant walks in a big circle through all three.">
<defs><clipPath id="wl"><ellipse cx="${C[0]}" cy="${C[1]}" rx="${rx}" ry="${ry}"/></clipPath><filter id="wb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter></defs>
<ellipse cx="${C[0]}" cy="${C[1]+30}" rx="${rx}" ry="${ry}" fill="#0a0c0e"/><ellipse cx="${C[0]}" cy="${C[1]+17}" rx="${rx}" ry="${ry}" fill="#3a3226"/>
<g clip-path="url(#wl)"><rect width="1600" height="905" fill="#4c6a3f"/><g filter="url(#wb)">${land(T,A,0,'#56606d')}${land(T,B,1,'#3c6a38')}${land(A,B,0,'#3b2f47')}</g><ellipse cx="${C[0]}" cy="${C[1]+40}" rx="230" ry="112" fill="#6d6a55" filter="url(#wb)"/></g>
<g stroke="#f4ead2" stroke-width="3" stroke-dasharray="16 15" opacity=".5" stroke-linecap="round"><path d="M800,290V62"/><path d="M690,520L240,702"/><path d="M910,520L1360,702"/></g>
<path d="${ring()}" fill="none" stroke="#0e1114" stroke-width="12" opacity=".35"/><path d="${ring()}" fill="none" stroke="#ffe08a" stroke-width="5" stroke-dasharray="20 15" stroke-linecap="round"/>
${[[1242,452,90],[800,690,180],[358,452,270]].map(([x,y,r])=>`<path d="M-13,-17L15,0L-13,17Z" transform="translate(${x},${y}) rotate(${r})" fill="#ffe08a" stroke="#0e1114" stroke-width="3"/>`).join('')}
${back}${walk('visible;hidden;visible','0;.25;.75')}${front}${walk('hidden;visible;hidden','0;.25;.75')}
${view?'':word(800,560,'Original mountain','#ffe3c4',30)+go('city',word(330,92,'Big buildings'))+go('tree',word(1262,118,'Big old tree'))+go('flood',word(800,866,'Bug flood'))}</svg>`;
}
